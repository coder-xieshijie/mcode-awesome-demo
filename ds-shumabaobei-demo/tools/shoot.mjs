import { chromium } from 'playwright-core';
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const times = (process.argv[2] || '0.5,1.8,2.7').split(',').map(Number);
const prefix = process.argv[3] || path.join(root, 'out', 'shot');
const VW = +(process.argv[4] || 1280), VH = Math.round(VW * 9 / 16);
const fmt = process.env.FORMAT || 'jpg';
const quality = +(process.env.QUALITY || 88);

fs.mkdirSync(path.dirname(prefix), { recursive: true });
const browser = await chromium.launch({ channel: 'chrome', headless: true });
const page = await browser.newPage({ viewport: { width: VW, height: VH }, deviceScaleFactor: 1 });
const errs = [];
page.on('pageerror', e => errs.push(String(e).slice(0, 500)));
page.on('console', m => { if (m.type() === 'error') errs.push(m.text().slice(0, 300)); });
const fileUrl = pathToFileURL(path.join(root, 'index.html')).href + '?capture=1';
await page.goto(fileUrl, { waitUntil: 'load' });
await page.waitForFunction('window.__ready === true', null, { timeout: 30000 });
for (const t of times) {
  await page.evaluate(async tt => {
    window.__render(tt);
    await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(() => r())));
  }, t);
  const file = prefix + '-' + t.toFixed(2) + '.' + fmt;
  await page.screenshot({ path: file, type: fmt === 'png' ? 'png' : 'jpeg', ...(fmt === 'png' ? {} : { quality }) });
  console.log('shot', file);
}
console.log('errors:', JSON.stringify(errs.slice(0, 6)));
await browser.close();
