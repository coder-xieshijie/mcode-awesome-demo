import { chromium } from 'playwright-core';
import fs from 'fs';
import path from 'path';
const W = +(process.env.W || 800), H = Math.round(W * 9 / 16);
const outDir = process.env.OUT || 'sheet';
fs.mkdirSync(outDir, { recursive: true });
const browser = await chromium.launch({ channel: 'chrome', headless: true });
const page = await browser.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: 1 });
const errs = [];
page.on('console', m => { if (m.type() === 'error') errs.push(m.text().slice(0, 200)); });
page.on('pageerror', e => errs.push('PAGEERROR ' + String(e).slice(0, 300)));
await page.goto('http://127.0.0.1:8766/?capture=1&t=0', { waitUntil: 'load' });
await page.waitForFunction('window.__ready === true', { timeout: 20000 });
const n = await page.evaluate('window.__meta().scenes.length');
const names = await page.evaluate('window.__meta().scenes.map(s=>s.zh)');
const only = process.env.ONLY ? process.env.ONLY.split(',').map(Number) : null;
const list = only || Array.from({ length: n }, (_, i) => i);
for (const i of list) {
  const t = i * 2.8 + 1.35;
  await page.evaluate((tt) => window.__render(tt), t);
  await page.waitForTimeout(120);
  await page.screenshot({ path: path.join(outDir, 'f' + String(i).padStart(2, '0') + '.png') });
}
console.log('scenes', n, JSON.stringify(names));
console.log('errors', JSON.stringify(errs.slice(0, 6)));
await browser.close();
