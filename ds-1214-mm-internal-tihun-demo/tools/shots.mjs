// 一次打开页面，批量截图：node shots.mjs <outDir> <t1,t2,...>
import { chromium } from 'playwright-core';
import path from 'node:path';
import fs from 'node:fs';
const outDir = path.resolve(process.argv[2] || '../out');
const times = String(process.argv[3] || '2').split(',').map(Number);
fs.mkdirSync(outDir, { recursive: true });
const browser = await chromium.launch({ channel: 'chrome', headless: true });
const page = await browser.newPage({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 1 });
const errs = [];
page.on('pageerror', (e) => errs.push('PAGEERROR ' + String(e.stack || e).slice(0, 700)));
page.on('console', (m) => { if (m.type() === 'error' && !/favicon/.test(m.text())) errs.push(m.text().slice(0, 400)); });
await page.goto('http://127.0.0.1:8791/?capture=1&t=0', { waitUntil: 'load' });
await page.waitForFunction('window.__ready === true', { timeout: 30000 });
const info = [];
for (const t of times) {
  const t0 = Date.now();
  await page.evaluate((tt) => window.__render(tt), t);
  await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
  const name = 't' + String(Math.round(t * 100) / 100).replace('.', '_') + '.png';
  await page.screenshot({ path: path.join(outDir, name) });
  info.push({ t, ms: Date.now() - t0, name });
}
const res = await page.evaluate(() => ({ errors: T.errors.slice(), n: T.scenes.length }));
console.log(JSON.stringify({ errs, runtime: res, info }));
await browser.close();
