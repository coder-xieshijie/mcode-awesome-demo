// Gameplay checks for Last Light. The page is driven through its read-only hook and a virtual-time
// `advance()` call, so a two-minute watch takes a second. Usage: node test_logic.js [outDir]
const { chromium } = require('playwright-core');
const path = require('path');
const fs = require('fs');

const OUT = path.resolve(process.argv[2] || path.join(__dirname, '..', 'out', 'test'));
const results = [];
const check = (name, ok, detail) => { results.push({ name, ok }); console.log((ok ? 'PASS ' : 'FAIL ') + name + (detail ? '  ' + detail : '')); };

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const browser = await chromium.launch({ channel: 'chrome', headless: true, args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] });
  const problems = [];
  const open = async (seed) => {
    const page = await browser.newPage({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 1 });
    page.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') problems.push(m.text().slice(0, 300)); });
    page.on('pageerror', (e) => problems.push('pageerror: ' + String(e).slice(0, 300)));
    await page.goto('file://' + path.resolve(__dirname, '..', 'last-light.html') + '?seed=' + seed);
    await page.waitForFunction('window.__lastLight', null, { timeout: 30000 });
    return page;
  };
  const st = (page) => page.evaluate(() => window.__lastLight.state());
  const adv = (page, s) => page.evaluate((x) => window.__lastLight.advance(x), s);

  // a small player: sweep the beam onto the least-guided ship, click barrels that are close in
  const play = async (page, seconds, { guide = true, click = true } = {}) => {
    const W = 1280, H = 720;
    let mx = W / 2, my = H * 0.35, n = Math.round(seconds * 10);
    for (let i = 0; i < n; i++) {
      const s = await st(page);
      if (s.mode !== 'playing') return s;
      const barrel = click && s.barrels.find((b) => b.stage !== 3 && b.sx > 0);
      const ship = guide && s.ships.filter((x) => x.state === 0 && x.sx > 0).sort((a, b) => a.bearing - b.bearing || b.z - a.z)[0];
      let tx = mx, ty = my;
      if (barrel && (!ship || barrel.z > -25)) { tx = barrel.sx; ty = barrel.sy; }
      else if (ship) { tx = ship.sx; ty = ship.sy; }
      mx += (tx - mx) * 0.4; my += (ty - my) * 0.4;
      await page.mouse.move(mx, my);
      if (barrel && Math.hypot(barrel.sx - mx, barrel.sy - my) < 16) { await page.mouse.down(); await page.mouse.up(); }
      await adv(page, 0.1);
    }
    return st(page);
  };

  // 1. nobody at the lamp: ships drift onto the reef and three wrecks end the watch
  let page = await open(11);
  let s = await st(page);
  check('start screen is shown first', s.mode === 'start' && await page.isVisible('#start'));
  await page.keyboard.press('Enter');
  s = await adv(page, 0.5);
  check('Enter starts the watch', s.mode === 'playing' && s.oil > 99 && s.score === 0, JSON.stringify({ mode: s.mode, oil: s.oil }));
  s = await adv(page, 150);
  check('idle watch ends with three wrecks', s.mode === 'over' && s.overReason === 'wrecks' && s.wrecks === 3 && s.score === 0, JSON.stringify({ mode: s.mode, reason: s.overReason, wrecks: s.wrecks, score: s.score, t: s.t }));
  check('game-over screen appears', await page.isVisible('#over') && (await page.textContent('#overTitle')).includes('Three wrecks'));
  await page.screenshot({ path: path.join(OUT, 'over-wrecks.png') });
  await page.click('#btnAgain');
  s = await adv(page, 0.5);
  check('restart button resets the watch', s.mode === 'playing' && s.score === 0 && s.wrecks === 0 && s.oil > 99 && s.t < 1 && s.ships.length === 0, JSON.stringify({ mode: s.mode, oil: s.oil, t: s.t }));
  await page.close();

  // 2. a player who guides ships but never collects oil runs the lamp dry
  page = await open(7);
  await page.keyboard.press('Enter');
  s = await play(page, 130, { guide: true, click: false });
  check('no barrels clicked: the lamp runs dry', s.mode === 'over' && s.overReason === 'oil' && s.oil === 0, JSON.stringify({ mode: s.mode, reason: s.overReason, oil: s.oil, t: s.t, score: s.score, wrecks: s.wrecks }));
  check('oil game-over title', (await page.textContent('#overTitle')).includes('light is out'));
  await page.keyboard.press('r');
  s = await adv(page, 0.3);
  check('R restarts after game over', s.mode === 'playing' && s.t < 1);
  await page.close();

  // 3. a player who does both: ships dock, oil holds, the storm rises
  page = await open(7);
  await page.keyboard.press('Enter');
  s = await play(page, 60);
  check('guiding ships scores docks', s.score >= 3, JSON.stringify({ score: s.score, wrecks: s.wrecks, oil: s.oil, storm: s.storm, t: s.t }));
  check('collecting barrels keeps the lamp lit', s.oil > 30 && s.mode === 'playing', 'oil ' + s.oil);
  check('the storm escalates with time', s.storm === 3, 'storm ' + s.storm + ' at t=' + s.t);
  check('few wrecks for a careful player', s.wrecks <= 1, 'wrecks ' + s.wrecks);
  await page.screenshot({ path: path.join(OUT, 'play-60s.png') });

  // 4. eval panel toggles with E and shows live numbers
  await page.keyboard.press('e');
  await page.waitForTimeout(600);
  const panel = await page.evaluate(() => ({ open: !document.getElementById('eval').classList.contains('hidden'), text: document.getElementById('eval').innerText }));
  const rows = ['FPS now / avg', 'Frame time p95', 'Draw calls', 'Triangles', 'Runtime errors', 'Active entities', 'featuresImplemented', 'knownLimitations'];
  check('E opens the eval panel with every row', panel.open && rows.every((r) => panel.text.toLowerCase().includes(r.toLowerCase())), panel.text.slice(0, 80).replace(/\n/g, ' | '));
  const nums = panel.text.match(/\d+\.\d \/ \d+\.\d|\d+ ms|\d{2},\d{3}|\d+ fps/gi) || [];
  check('eval numbers are present', nums.length >= 3, nums.join(', '));
  await page.screenshot({ path: path.join(OUT, 'eval.png') });
  const t1 = await page.textContent('#eval');
  await page.waitForTimeout(900);
  const t2 = await page.textContent('#eval');
  check('eval values keep updating', t1 !== t2);
  await page.keyboard.press('e');
  check('E closes the eval panel', await page.evaluate(() => document.getElementById('eval').classList.contains('hidden')));
  s = await st(page);
  check('no runtime errors after three watches', s.errors === 0, s.lastError);
  await page.close();

  // 5. other window sizes
  page = await open(3);
  await page.keyboard.press('Enter');
  for (const [w, h] of [[1920, 1080], [900, 700], [700, 900]]) {
    await page.setViewportSize({ width: w, height: h });
    await page.waitForTimeout(700);
    const c = await page.evaluate(() => { const c = document.getElementById('stage'); return { cw: c.clientWidth, ch: c.clientHeight, bw: c.width, bh: c.height }; });
    check(`canvas follows the window at ${w}x${h}`, c.cw === w && c.ch === h && Math.abs(c.bw / c.bh - w / h) < 0.02, JSON.stringify(c));
    await page.screenshot({ path: path.join(OUT, `size-${w}x${h}.png`) });
  }
  s = await st(page);
  check('no runtime errors after resizing', s.errors === 0, s.lastError);
  await page.close();

  const quiet = problems.length;      // the CDN checks below block requests on purpose, so count console noise before them
  // 6. three.js: first mirror down falls back to the second; both down shows a readable message
  const url = 'file://' + path.resolve(__dirname, '..', 'last-light.html') + '?seed=3';
  page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
  await page.route('**/cdn.jsdelivr.net/**', (r) => r.abort());
  await page.goto(url);
  const viaFallback = await page.waitForFunction('window.__lastLight', null, { timeout: 30000 }).then(() => true, () => false);
  check('falls back to the second CDN when the first is unreachable', viaFallback && (await page.evaluate(() => window.__lastLight.three)) === '0.187.0');
  await page.close();
  page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
  await page.route('**/cdn.jsdelivr.net/**', (r) => r.abort());
  await page.route('**/unpkg.com/**', (r) => r.abort());
  await page.goto(url);
  await page.waitForTimeout(2500);
  const fatal = await page.evaluate(() => ({ shown: !document.getElementById('fatal').classList.contains('hidden'), text: document.getElementById('fatal').textContent }));
  check('both CDNs down: a readable message instead of a blank page', fatal.shown && fatal.text.includes('0.187.0'), fatal.text);
  await page.close();

  check('no console errors or warnings while playing', quiet === 0, problems.slice(0, 3).join(' | '));
  await browser.close();
  const failed = results.filter((r) => !r.ok).length;
  console.log(`\n${results.length - failed}/${results.length} checks passed`);
  process.exit(failed ? 1 : 0);
})().catch((e) => { console.error('TEST FAILED', e); process.exit(1); });
