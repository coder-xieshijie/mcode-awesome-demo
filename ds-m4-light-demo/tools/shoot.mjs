#!/usr/bin/env node
// Screenshot harness: serves the demo over http and drives the game in Chrome.
// usage: node tools/shoot.mjs --scenario review --w 1440 --h 900 --out .shots
import { chromium } from 'playwright-core';
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { mkdir } from 'node:fs/promises';

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, '..');

const argv = process.argv.slice(2);
const arg = (name, def) => {
  const i = argv.indexOf('--' + name);
  return i >= 0 ? argv[i + 1] : def;
};
const flag = (name) => argv.includes('--' + name);

const W = parseInt(arg('w', '1440'), 10);
const H = parseInt(arg('h', '900'), 10);
const OUT = join(root, arg('out', '.shots'));
const SCENARIO = arg('scenario', 'review');
const EXEC = arg('exec', '');
const WAIT = parseInt(arg('wait', '0'), 10);
const PAGE = arg('page', 'last-light.html');

await mkdir(OUT, { recursive: true });

const types = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.png': 'image/png', '.css': 'text/css' };
const server = createServer(async (req, res) => {
  try {
    const url = decodeURIComponent((req.url || '/').split('?')[0]);
    const file = join(root, url === '/' ? PAGE : url);
    if (!file.startsWith(root)) { res.writeHead(403); res.end(); return; }
    const body = await readFile(file);
    res.writeHead(200, { 'content-type': types[extname(file)] || 'application/octet-stream', 'cache-control': 'no-store' });
    res.end(body);
  } catch (e) {
    res.writeHead(404); res.end('not found');
  }
});
await new Promise((r) => server.listen(0, '127.0.0.1', r));
const port = server.address().port;

const browser = await chromium.launch({
  executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  headless: true,
  args: ['--use-angle=metal', '--enable-unsafe-swiftshader', '--hide-scrollbars', '--force-device-scale-factor=1']
});
const context = await browser.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 1 });
const page = await context.newPage();

const logs = [];
page.on('console', (m) => logs.push('[' + m.type() + '] ' + m.text()));
page.on('pageerror', (e) => logs.push('[pageerror] ' + e.message));
page.on('requestfailed', (r) => logs.push('[reqfail] ' + r.url() + ' ' + (r.failure() && r.failure().errorText)));

await page.goto('http://127.0.0.1:' + port + '/' + PAGE, { waitUntil: 'load' });
const ready = await page.waitForFunction(() => window.__LL && window.__LL.ready, null, { timeout: 30000 }).catch(() => null);

async function shot(name) {
  const p = join(OUT, name + '.png');
  await page.screenshot({ path: p });
  console.log('shot ' + p);
}
async function mouse(x, y, steps = 12) {
  await page.mouse.move(x, y, { steps });
}
async function state() {
  return page.evaluate(() => (window.__LL ? window.__LL.state() : null));
}

console.log('ready=' + !!ready + ' viewport=' + W + 'x' + H);

if (EXEC) {
  await page.evaluate(EXEC).catch((e) => console.log('exec failed: ' + e.message));
  if (WAIT) await page.waitForTimeout(WAIT);
  await shot(arg('name', 'custom'));
} else if (SCENARIO === 'title') {
  await page.waitForTimeout(2600);
  await shot('title-' + W);
} else if (SCENARIO === 'review') {
  await page.waitForTimeout(2600);
  await shot('01-title');
  await page.evaluate(() => window.__LL.start());
  await page.waitForTimeout(500);
  await mouse(W * 0.28, H * 0.62, 20);
  await page.waitForTimeout(3200);
  await shot('02-play-left');
  await mouse(W * 0.62, H * 0.55, 24);
  await page.waitForTimeout(2600);
  await shot('03-play-right');
  await page.evaluate(() => window.__LL.spawnBarrel());
  await page.waitForTimeout(1200);
  await page.keyboard.press('e');
  await page.waitForTimeout(500);
  await shot('04-eval');
  console.log('state', JSON.stringify(await state()));
} else if (SCENARIO === 'over') {
  await page.waitForTimeout(2200);
  await page.evaluate(() => window.__LL.start());
  await page.waitForTimeout(1200);
  await page.evaluate(() => { window.__LL.forceWreck(); window.__LL.forceWreck(); window.__LL.forceWreck(); });
  await page.waitForTimeout(2600);
  await shot('05-over');
  console.log('state', JSON.stringify(await state()));
} else if (SCENARIO === 'dark') {
  await page.waitForTimeout(2000);
  await page.evaluate(() => window.__LL.start());
  await page.waitForTimeout(1500);
  await page.evaluate(() => window.__LL.killOil());
  await page.waitForTimeout(3200);
  await shot('06-dark');
  console.log('state', JSON.stringify(await state()));
}

if (logs.length) console.log('--- console ---\n' + logs.join('\n'));
const st = await state();
console.log('final ' + JSON.stringify(st));

await browser.close();
server.close();
