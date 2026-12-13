#!/usr/bin/env node
// Headless acceptance checks: real input, both end states, restart, live panel.
import { chromium } from 'playwright-core';
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, '..');
const server = createServer(async (req, res) => {
  try {
    const file = join(root, (req.url || '/').split('?')[0] === '/' ? 'last-light.html' : (req.url || '').split('?')[0]);
    const body = await readFile(file);
    res.writeHead(200, { 'content-type': 'text/html; charset=utf-8' });
    res.end(body);
  } catch { res.writeHead(404); res.end(); }
});
await new Promise((r) => server.listen(0, '127.0.0.1', r));
const port = server.address().port;
const browser = await chromium.launch({
  executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  headless: true,
  args: ['--use-angle=metal', '--hide-scrollbars', '--force-device-scale-factor=1']
});
const W = 1440, H = 900;
const page = await (await browser.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 1 })).newPage();
const errors = [];
page.on('pageerror', (e) => errors.push(e.message));
page.on('console', (m) => { if (m.type() === 'error' && !m.text().includes('404')) errors.push(m.text()); });
await page.goto('http://127.0.0.1:' + port + '/', { waitUntil: 'load' });
await page.waitForFunction(() => window.__LL && window.__LL.ready, null, { timeout: 30000 });

const results = [];
const check = (name, ok, detail = '') => { results.push((ok ? 'PASS ' : 'FAIL ') + name + (detail ? ' — ' + detail : '')); };
const st = () => page.evaluate(() => window.__LL.state());

await page.waitForTimeout(1500);
check('title state', (await st()).state === 'title');

// eval panel with real numbers
await page.keyboard.press('e');
await page.waitForTimeout(700);
const evalVisible = await page.evaluate(() => !document.getElementById('evalPanel').hidden);
const metrics = await page.evaluate(() => ({
  fps: document.getElementById('mFpsNow').textContent,
  p95: document.getElementById('mP95').textContent,
  calls: document.getElementById('mCalls').textContent,
  tris: document.getElementById('mTris').textContent,
  errs: document.getElementById('mErrors').textContent,
  ents: document.getElementById('mEntities').textContent,
  features: document.getElementById('mFeatures').children.length,
  limits: document.getElementById('mLimits').children.length
}));
check('eval panel toggles', evalVisible);
check('eval metrics live', parseFloat(metrics.fps) > 20 && parseInt(metrics.calls) > 50 && parseFloat(metrics.tris) > 10, JSON.stringify(metrics));
check('model report lists', metrics.features > 8 && metrics.limits > 5, 'features=' + metrics.features + ' limits=' + metrics.limits);
await page.keyboard.press('e');

// start
await page.click('#startBtn');
await page.waitForTimeout(1200);
check('playing after start', (await st()).state === 'playing');
check('cursor hidden in play', await page.evaluate(() => getComputedStyle(document.body).cursor === 'none'));

// a real barrel click
await page.evaluate(() => { window.__LL.spawnBarrel(); });
await page.waitForTimeout(900);
const bp = await page.evaluate(() => {
  const G = window.__LL.G;
  const b = G.barrels[0];
  if (!b) return null;
  const v = new (G.camera.position.constructor)(b.x, (b.lastY || 0) + 0.4, b.z).project(G.camera);
  return { x: (v.x * 0.5 + 0.5) * innerWidth, y: (-v.y * 0.5 + 0.5) * innerHeight };
});
const oilBefore = (await st()).oil;
if (bp) {
  await page.mouse.move(bp.x, bp.y, { steps: 18 });
  await page.waitForTimeout(300);
  const hot = await page.evaluate(() => document.getElementById('reticle').classList.contains('hot'));
  await page.mouse.click(bp.x, bp.y);
  await page.waitForTimeout(700);
  const oilAfter = (await st()).oil;
  check('barrel hover highlight', hot);
  check('barrel click adds oil', oilAfter > oilBefore, oilBefore.toFixed(1) + ' -> ' + oilAfter.toFixed(1));
} else {
  check('barrel spawn', false);
}

// three wrecks end the run
await page.evaluate(() => { window.__LL.forceWreck(); window.__LL.forceWreck(); window.__LL.forceWreck(); });
await page.waitForTimeout(2200);
const over = await st();
check('3 wrecks end the game', over.state === 'over' && over.wrecks >= 3, 'wrecks=' + over.wrecks);
const overVisible = await page.evaluate(() => !document.getElementById('overScreen').hidden);
check('game over screen shown', overVisible);
const kanji = await page.textContent('#overKanji');
check('wreck ending is 座礁', kanji.trim() === '座礁', kanji);

// restart
await page.click('#againBtn');
await page.waitForTimeout(1600);
const restarted = await st();
check('restart resets the run', restarted.state === 'playing' && restarted.wrecks === 0 && restarted.oil > 90, JSON.stringify({ state: restarted.state, wrecks: restarted.wrecks, oil: restarted.oil }));

// oil-out end
await page.evaluate(() => { window.__LL.G.oil = 0.4; });
await page.waitForTimeout(2600);
const dark = await st();
check('empty lamp ends the game', dark.state === 'over', 'oil=' + dark.oil);
const kanji2 = await page.textContent('#overKanji');
check('oil ending is 灯尽', kanji2.trim() === '灯尽', kanji2);

// R restarts
await page.keyboard.press('r');
await page.waitForTimeout(1400);
check('R restarts', (await st()).state === 'playing');

await page.waitForTimeout(800);
const final = await st();
check('no runtime errors', final.errors === 0 && errors.length === 0, 'panel=' + final.errors + ' page=' + JSON.stringify(errors.slice(0, 3)));
console.log(results.join('\n'));
console.log('FINAL ' + JSON.stringify(final));
await page.screenshot({ path: join(root, '.shots/qa-final.png') });
await browser.close();
server.close();
