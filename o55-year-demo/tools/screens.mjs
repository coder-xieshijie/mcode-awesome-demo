// 按视口逐屏截图（规避整页截图超过 16384px 时的拼接错位），用于人工逐屏检查。
// 用法：node tools/screens.mjs [宽] [高] [前缀]   → out/screens/<前缀>-NN.jpg
import { chromium } from 'playwright-core';
import { mkdirSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import path from 'node:path';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const [w = 390, h = 844, prefix = 'm'] = process.argv.slice(2);
const dir = path.join(root, 'out', 'screens');
mkdirSync(dir, { recursive: true });
const browser = await chromium.launch({ channel: 'chrome' });
const ctx = await browser.newContext({ viewport: { width: +w, height: +h }, deviceScaleFactor: 1, isMobile: +w < 700, hasTouch: +w < 700 });
const page = await ctx.newPage();
await page.goto(pathToFileURL(path.join(root, 'index.html')).href, { waitUntil: 'networkidle' });
await page.evaluate(() => document.fonts.ready);
await page.evaluate(() => {
  document.querySelectorAll('.rv').forEach(e => e.classList.add('in'));
  document.getElementById('hours').classList.add('on');
  document.querySelectorAll('.exc').forEach(e => e.classList.add('on'));
});
await page.click('#bigBtn');
await page.waitForTimeout(2500);
const total = await page.evaluate(() => document.documentElement.scrollHeight);
let i = 0;
for (let y = 0; y < total; y += +h - 60) {
  await page.evaluate(y => window.scrollTo(0, y), y);
  await page.waitForTimeout(120);
  await page.screenshot({ path: path.join(dir, `${prefix}-${String(i++).padStart(2, '0')}.jpg`), quality: 70, type: 'jpeg' });
}
console.log('screens', i, 'height', total);
await browser.close();
