// Record Last Light for the demo video. The page clock is taken over (performance.now, requestAnimationFrame,
// timers) and stepped at a fixed 1/60 s; every second step is captured as a JPEG, which gives 30 fps without
// dropped frames. The run is deterministic for a given seed: the game's own random generator is seeded from
// the URL and the player below is a script.
// Usage: node record_demo.js [outDir] [seed]      (DRY=1 skips the screenshots and only prints the timeline)
const { chromium } = require('playwright-core');
const fs = require('fs');
const path = require('path');

const OUT = path.resolve(process.argv[2] || path.join(__dirname, '..', 'out', 'rec'));
const SEED = process.argv[3] || '7';
const DRY = !!process.env.DRY;
const W = 1280, H = 720, DT = 1000 / 60;
// virtual seconds after page load: start the watch, show and hide the eval panel, then stop guiding
const PLAN = [[4.0, 'start'], [40.0, 'eval'], [46.0, 'eval'], [48.0, 'giveup']];

const init = () => {
  let vnow = 1000;
  window.__vnow = vnow;
  performance.now = () => vnow;
  let rafQ = [], rafId = 0;
  window.requestAnimationFrame = (cb) => { rafQ.push([++rafId, cb]); return rafId; };
  window.cancelAnimationFrame = (id) => { rafQ = rafQ.filter((x) => x[0] !== id); };
  let timers = [], tid = 0;
  const add = (fn, ms, a, iv) => { timers.push({ id: ++tid, t: vnow + (+ms || 0), fn, a, iv }); return tid; };
  window.setTimeout = (fn, ms, ...a) => add(fn, ms, a, 0);
  window.setInterval = (fn, ms, ...a) => add(fn, ms, a, Math.max(1, +ms || 1));
  window.clearTimeout = window.clearInterval = (id) => { timers = timers.filter((x) => x.id !== id); };
  window.__step = (n, dt) => {
    for (let i = 0; i < n; i++) {
      vnow += dt; window.__vnow = vnow;
      for (;;) {
        timers.sort((a, b) => a.t - b.t);
        if (!timers.length || timers[0].t > vnow) break;
        const x = timers.shift();
        if (x.iv) { x.t += x.iv; timers.push(x); }
        try { if (typeof x.fn === 'function') x.fn(...x.a); } catch (e) { console.error(e); }
      }
      const q = rafQ; rafQ = [];
      for (const [, cb] of q) cb(vnow);
    }
  };
};

(async () => {
  if (!DRY) fs.mkdirSync(path.join(OUT, 'frames'), { recursive: true });
  const browser = await chromium.launch({ channel: 'chrome', headless: true, args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] });
  const page = await browser.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: 1 });
  const errors = [];
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text().slice(0, 300)); });
  page.on('pageerror', (e) => errors.push(String(e).slice(0, 300)));
  await page.addInitScript(init);
  await page.goto('file://' + path.resolve(__dirname, '..', 'last-light.html') + '?seed=' + SEED);
  // the page's requestAnimationFrame is taken over, so poll from here instead of waiting on frames
  for (let i = 0; i < 150 && !(await page.evaluate(() => !!(window.__lastLight && window.__step))); i++) await new Promise((r) => setTimeout(r, 200));
  const log = DRY ? null : fs.createWriteStream(path.join(OUT, 'frames.jsonl'));
  const events = [];
  let frame = 0, step = 0, mx = W * 0.5, my = H * 0.35, giveUp = false, overAt = null, restartAt = null, prev = {};
  const t0 = Date.now();
  for (;;) {
    const vt = step * DT / 1000;
    while (PLAN.length && vt >= PLAN[0][0]) {
      const [, act] = PLAN.shift();
      events.push([vt, act]);
      if (act === 'start') await page.keyboard.press('Enter');
      else if (act === 'eval') await page.keyboard.press('e');
      else if (act === 'giveup') giveUp = true;
    }
    const s = await page.evaluate(() => window.__lastLight.state());
    for (const k of ['mode', 'score', 'wrecks', 'storm', 'evalOpen']) if (s[k] !== prev[k]) { if (prev[k] !== undefined) events.push([vt, k + '=' + s[k]]); prev[k] = s[k]; }
    if (s.mode === 'over' && overAt === null) overAt = vt;
    if (overAt !== null && restartAt === null && vt >= overAt + 3.6) { await page.keyboard.press('Enter'); restartAt = vt; events.push([vt, 'restart']); }
    if (restartAt !== null && vt >= restartAt + 2.2) break;
    if (vt > 170) { events.push([vt, 'timeout']); break; }
    // the player: sweep the beam onto the least-guided ship, click barrels that are close in
    let tx = mx, ty = my;
    const barrel = s.mode === 'playing' && !giveUp && s.barrels.find((b) => b.stage !== 3 && b.sx > 0);
    const ship = s.mode === 'playing' && !giveUp && s.ships.filter((x) => x.state === 0 && x.sx > 0).sort((a, b) => a.bearing - b.bearing || b.z - a.z)[0];
    if (barrel && (!ship || barrel.z > -25)) { tx = barrel.sx; ty = barrel.sy; }
    else if (ship) { tx = ship.sx; ty = ship.sy; }
    else if (giveUp) { tx = W * 0.46; ty = H * 0.80; }
    const dx = tx - mx, dy = ty - my, d = Math.hypot(dx, dy);
    if (d > 0.5) { const k = Math.min(1, 26 / d); mx += dx * k; my += dy * k; }
    await page.mouse.move(mx, my);
    if (barrel && Math.hypot(barrel.sx - mx, barrel.sy - my) < 12) { await page.mouse.down(); await page.mouse.up(); }
    await page.evaluate(([n, dt]) => window.__step(n, dt), [2, DT]);
    step += 2;
    if (!DRY) {
      await page.screenshot({ path: path.join(OUT, 'frames', 'f' + String(frame).padStart(5, '0') + '.jpg'), type: 'jpeg', quality: 92 });
      log.write(JSON.stringify({ frame, vt: +(step * DT / 1000).toFixed(3), mode: s.mode, score: s.score, wrecks: s.wrecks, oil: s.oil, storm: s.storm, ships: s.ships.length, evalOpen: s.evalOpen, errors: s.errors }) + '\n');
      if (frame % 300 === 0) console.log('frame', frame, 'vt', (step * DT / 1000).toFixed(1), 'real', ((Date.now() - t0) / 1000).toFixed(0) + 's');
    }
    frame++;
  }
  if (log) log.end();
  for (const [t, e] of events) console.log(t.toFixed(2).padStart(7), e);
  console.log('frames', frame, 'overAt', overAt, 'restartAt', restartAt, 'console errors', errors.length, errors.slice(0, 4));
  await browser.close();
})().catch((e) => { console.error('RECORD FAILED', e); process.exit(1); });
