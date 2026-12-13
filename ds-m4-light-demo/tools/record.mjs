#!/usr/bin/env node
// Records a ~60 s gameplay showcase through CDP screencast, then assembles mp4.
import { chromium } from 'playwright-core';
import { createServer } from 'node:http';
import { readFile, mkdir, writeFile, rm } from 'node:fs/promises';
import { extname, join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, '..');
const argv = process.argv.slice(2);
const arg = (n, d) => { const i = argv.indexOf('--' + n); return i >= 0 ? argv[i + 1] : d; };
const SECS = parseInt(arg('secs', '60'), 10);
const W = parseInt(arg('w', '1280'), 10);
const H = parseInt(arg('h', '720'), 10);
const OUT = arg('out', 'docs/demo.mp4');
const FRAMES = join(root, '.shots/frames');

await rm(FRAMES, { recursive: true, force: true });
await mkdir(FRAMES, { recursive: true });

const types = { '.html': 'text/html; charset=utf-8' };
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
  args: ['--use-angle=metal', '--hide-scrollbars', '--force-device-scale-factor=1', '--disable-infobars']
});
const context = await browser.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 1 });
const page = await context.newPage();
const client = await context.newCDPSession(page);

let frames = 0;
const t0 = Date.now();
client.on('Page.screencastFrame', async (ev) => {
  const n = String(frames++).padStart(5, '0');
  try { await writeFile(join(FRAMES, 'f' + n + '.jpg'), Buffer.from(ev.data, 'base64')); } catch {}
  try { await client.send('Page.screencastFrameAck', { sessionId: ev.sessionId }); } catch {}
});

await page.goto('http://127.0.0.1:' + port + '/', { waitUntil: 'load' });
await page.waitForFunction(() => window.__LL && window.__LL.ready, null, { timeout: 30000 });
await client.send('Page.startScreencast', { format: 'jpeg', quality: 92, maxWidth: W, maxHeight: H, everyNthFrame: 2 });

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const move = async (x, y, steps = 24, ms = 0) => { await page.mouse.move(x, y, { steps }); if (ms) await sleep(ms); };
const T = () => (Date.now() - t0) / 1000;
const waitUntil = async (t) => { const d = t * 1000 - (Date.now() - t0); if (d > 0) await sleep(d); };

// ---- the performance: a keeper who is only human -------------------------
await waitUntil(2.8);
await page.click('#startBtn');
await waitUntil(3.9);
const started = await page.evaluate(() => window.__LL.state());
console.log('after start: ' + started.state + ' ships=' + started.ships);
await move(W * 0.26, H * 0.56, 34, 1400);
await move(W * 0.68, H * 0.50, 40, 1400);

while (T() < 58.5) {
  const plan = await page.evaluate(() => {
    const G = window.__LL.G;
    const W = window.innerWidth, H = window.innerHeight;
    const barrel = G.barrels[0];
    if (barrel) {
      const v = new (G.camera.position.constructor)(barrel.x, (barrel.lastY || 0) + 0.5, barrel.z).project(G.camera);
      const x = (v.x * 0.5 + 0.5) * W, y = (-v.y * 0.5 + 0.5) * H;
      if (x > 60 && x < W - 60 && y > 90 && y < H - 80) return { kind: 'barrel', x, y };
    }
    const L = G.uniforms.lampPos.value;
    let best = null, bestD = 1e9;
    for (const s of G.ships) {
      if (s.state !== 'sailing' || s.ambient) continue;
      const d = Math.hypot(s.pos.x - G.harbor.dock.x, s.pos.y - G.harbor.dock.z);
      if (d < bestD) { bestD = d; best = s; }
    }
    if (!best) return null;
    let ang = Math.atan2(best.pos.x - L.x, best.pos.y - L.z);
    if (ang < 0) ang += Math.PI * 2;
    const mx = Math.max(0.02, Math.min(0.98, (ang - Math.PI) / 3.4 + 0.5));
    return { kind: 'ship', x: mx * W, y: H * (0.47 + 0.05 * Math.sin(ang * 3.0)) };
  });

  if (plan && plan.kind === 'barrel') {
    await move(plan.x, plan.y, 26, 400);
    await page.mouse.click(plan.x, plan.y);
    await sleep(600);
  } else if (plan && plan.kind === 'ship') {
    await move(plan.x, plan.y, 26, 1000);
  } else {
    await move(W * (0.5 + Math.sin(T() * 0.7) * 0.22), H * 0.5, 24, 800);
  }
  await sleep(380);
}

try { await client.send('Page.stopScreencast'); } catch {}
console.log('frames: ' + frames + ' in ' + ((Date.now() - t0) / 1000).toFixed(1) + 's');

await page.screenshot({ path: join(root, '.shots/record-last.png') });
await browser.close();
server.close();

// ---- assemble ------------------------------------------------------------
const fps = Math.max(24, Math.min(32, frames / Math.max(1, (Date.now() - t0) / 1000)));
const outPath = join(root, OUT);
execFileSync('ffmpeg', ['-y', '-loglevel', 'error',
  '-framerate', String(fps), '-i', join(FRAMES, 'f%05d.jpg'),
  '-vf', 'scale=1280:720:flags=lanczos,format=yuv420p',
  '-c:v', 'libx264', '-preset', 'slow', '-crf', '23',
  '-movflags', '+faststart', outPath
], { stdio: 'inherit' });
const size = (await import('node:fs')).statSync(outPath).size;
console.log('wrote ' + outPath + ' ' + (size / 1024 / 1024).toFixed(2) + ' MB');
