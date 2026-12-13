#!/usr/bin/env node
// Autopilot soak test: plays for N seconds and prints a timeline.
import { chromium } from 'playwright-core';
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, '..');
const argv = process.argv.slice(2);
const arg = (n, d) => { const i = argv.indexOf('--' + n); return i >= 0 ? argv[i + 1] : d; };
const SECS = parseInt(arg('secs', '70'), 10);
const W = parseInt(arg('w', '1280'), 10);
const H = parseInt(arg('h', '720'), 10);
const SHOT = arg('shot', '');

const types = { '.html': 'text/html; charset=utf-8', '.png': 'image/png' };
const server = createServer(async (req, res) => {
  try {
    const file = join(root, (req.url || '/').split('?')[0] === '/' ? 'last-light.html' : (req.url || '').split('?')[0]);
    const body = await readFile(file);
    res.writeHead(200, { 'content-type': types[extname(file)] || 'application/octet-stream' });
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
const page = await (await browser.newContext({ viewport: { width: W, height: H } })).newPage();
const errors = [];
page.on('pageerror', (e) => errors.push(e.message));
page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
await page.goto('http://127.0.0.1:' + port + '/', { waitUntil: 'load' });
await page.waitForFunction(() => window.__LL && window.__LL.ready, null, { timeout: 30000 });
await page.evaluate(() => window.__LL.start());
await page.waitForTimeout(600);

// autopilot: aim the beam at the most endangered blind ship, and grab barrels
await page.evaluate(() => {
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  window.__auto = setInterval(() => {
    const G = window.__LL.G;
    const L = G.uniforms.lampPos.value;
    const ships = G.ships.filter((s) => s.state === 'sailing' && !s.ambient);
    let best = null, bestScore = -1e9;
    for (const s of ships) {
      const dx = s.pos.x - L.x, dz = s.pos.y - L.z;
      let ang = Math.atan2(dx, dz);
      if (ang < 0) ang += Math.PI * 2;
      const diff = Math.abs(((ang - G.beam.angle + Math.PI * 3) % (Math.PI * 2)) - Math.PI);
      const dist = Math.hypot(dx, dz);
      // prefer ships far from the beam and close to a rock
      let danger = 0;
      for (const h of G.hazards) danger = Math.max(danger, 60 - Math.hypot(h.x - s.pos.x, h.z - s.pos.y));
      const score = danger + dist * 0.2 - diff * 30;
      if (score > bestScore) { bestScore = score; best = { ang, dist }; }
    }
    if (best) {
      const mx = (best.ang - Math.PI) / 3.4 + 0.5;
      G.mouse.x = clamp(mx, 0.02, 0.98);
      G.mouse.y = 0.48;
    }
    if (G.barrels.length && Math.random() < 0.35) window.__LL.collectFirst();
  }, 120);
});

const t0 = Date.now();
for (let i = 0; i < SECS / 5; i++) {
  await page.waitForTimeout(5000);
  const s = await page.evaluate(() => window.__LL.state());
  console.log(((Date.now() - t0) / 1000).toFixed(0).padStart(3) + 's ' + JSON.stringify(s));
  if (s.state !== 'playing') break;
}
if (SHOT) await page.screenshot({ path: join(root, SHOT) });
await page.evaluate(() => clearInterval(window.__auto));
console.log('errors: ' + JSON.stringify(errors.slice(0, 5)));
await browser.close();
server.close();
