// 把每个时代的中段帧拼成一张联系表：node tools/sheet.mjs [输出名]
import { chromium } from 'playwright-core';
import path from 'node:path';
import fs from 'node:fs';

const out = path.resolve(process.argv[2] ?? '.work/sheet');
fs.mkdirSync(path.dirname(out), { recursive: true });
const dir = path.dirname(out) + '/sheetframes';
fs.rmSync(dir, { recursive: true, force: true });
fs.mkdirSync(dir, { recursive: true });

const browser = await chromium.launch({ channel: 'chrome', headless: true });
const page = await browser.newPage({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 1 });
const errs = [];
page.on('pageerror', e => errs.push(e.message));
page.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
await page.goto('file://' + path.resolve(import.meta.dirname, '..', 'index.html') + '?capture=1&t=0');
await page.waitForFunction('window.__film && window.__film.ready', null, { timeout: 300000 });
const n = await page.evaluate(() => window.__film.panels);
const times = await page.evaluate(() => window.__film.switches);
for (let i = 0; i < n; i++) {
  const t = i * 3 + 0.2;
  const dur = await page.evaluate(() => window.__film.DURATION);
  await page.evaluate((tt) => window.__film.seek(tt), Math.min(t, dur - .3));
  await page.waitForTimeout(120);
  await page.screenshot({ path: path.join(dir, String(i).padStart(2, '0') + '.png') });
}
console.log(JSON.stringify({ n, times, errs }, null, 1));
await browser.close();
