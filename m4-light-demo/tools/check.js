// Load Last Light in headless Chrome, let a small bot play, save screenshots and report state and console errors.
// Usage: node check.js [outDir] [query] [seconds]
const { chromium } = require('playwright-core');
const path = require('path');
const fs = require('fs');

const OUT = path.resolve(process.argv[2] || path.join(__dirname, '..', 'out', 'check'));
const QUERY = process.argv[3] || '?seed=7';
const SECONDS = parseFloat(process.argv[4] || '20');
const W = 1280, H = 720;

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const browser = await chromium.launch({ channel: 'chrome', headless: true, args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] });
  const page = await browser.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: 1 });
  const logs = [];
  page.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') logs.push(m.type() + ': ' + m.text().slice(0, 600)); });
  page.on('pageerror', (e) => logs.push('pageerror: ' + String(e).slice(0, 600)));
  await page.goto('file://' + path.resolve(__dirname, '..', 'last-light.html') + QUERY);
  await page.waitForFunction('window.__lastLight', null, { timeout: 30000 });
  const gl = await page.evaluate(() => { const g = document.createElement('canvas').getContext('webgl2'); const e = g && g.getExtension('WEBGL_debug_renderer_info'); return e ? g.getParameter(e.UNMASKED_RENDERER_WEBGL) : 'n/a'; });
  console.log('renderer:', gl);
  await page.waitForTimeout(2500);
  await page.screenshot({ path: path.join(OUT, '01-start.png') });
  console.log('start:', JSON.stringify(await page.evaluate(() => { const s = window.__lastLight.state(); return { mode: s.mode, errors: s.errors, lastError: s.lastError, calls: s.calls, triangles: s.triangles, fps: s.fps }; })));

  await page.keyboard.press('Enter');
  await page.waitForTimeout(1200);
  await page.screenshot({ path: path.join(OUT, '02-begin.png') });

  let mx = W / 2, my = H * 0.35, shot = 0;
  const t0 = Date.now();
  while ((Date.now() - t0) / 1000 < SECONDS) {
    const s = await page.evaluate(() => window.__lastLight.state());
    if (s.mode !== 'playing') break;
    const barrel = s.barrels.find((b) => b.stage !== 3 && b.sx > 0);
    const ship = s.ships.filter((x) => x.state === 0 && x.sx > 0).sort((a, b) => a.bearing - b.bearing || b.z - a.z)[0];
    let tx = mx, ty = my;
    if (barrel && (!ship || barrel.z > -20)) { tx = barrel.sx; ty = barrel.sy; }
    else if (ship) { tx = ship.sx; ty = ship.sy; }
    mx += (tx - mx) * 0.35; my += (ty - my) * 0.35;
    await page.mouse.move(mx, my);
    if (barrel && Math.hypot(barrel.sx - mx, barrel.sy - my) < 14) { await page.mouse.down(); await page.mouse.up(); }
    const el = (Date.now() - t0) / 1000;
    if (el > (shot + 1) * 5) { shot++; await page.screenshot({ path: path.join(OUT, `1${shot}-play.png`) }); console.log(`t=${el.toFixed(1)}`, JSON.stringify({ score: s.score, wrecks: s.wrecks, oil: s.oil, storm: s.storm, ships: s.ships.length, barrels: s.barrels.length, fps: s.fps, calls: s.calls, triangles: s.triangles, errors: s.errors })); }
    await page.waitForTimeout(60);
  }
  await page.keyboard.press('e');
  await page.waitForTimeout(700);
  await page.screenshot({ path: path.join(OUT, '20-eval.png') });
  const end = await page.evaluate(() => window.__lastLight.state());
  console.log('end:', JSON.stringify({ mode: end.mode, t: end.t, score: end.score, wrecks: end.wrecks, oil: end.oil, storm: end.storm, ships: end.ships.length, errors: end.errors, lastError: end.lastError, fps: end.fps, calls: end.calls, triangles: end.triangles }));
  console.log('console problems:', logs.length); for (const l of logs.slice(0, 12)) console.log('  ' + l);
  await browser.close();
})().catch((e) => { console.error('CHECK FAILED', e); process.exit(1); });
