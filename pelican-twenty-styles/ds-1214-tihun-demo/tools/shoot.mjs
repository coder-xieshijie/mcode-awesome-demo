// 截单帧：node tools/shoot.mjs <秒> <输出.png> [宽]
import { chromium } from 'playwright-core';
import path from 'node:path';
import fs from 'node:fs';

const t = +(process.argv[2] || 2);
const out = path.resolve(process.argv[3] || 'out/shot.png');
const W = +(process.argv[4] || 1280), H = Math.round(W * 9 / 16);
fs.mkdirSync(path.dirname(out), { recursive: true });
const browser = await chromium.launch({ channel: 'chrome', headless: true });
const page = await browser.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: 1 });
const errs = [];
page.on('console', (m) => { if (m.type() === 'error') errs.push(m.text().slice(0, 500)); });
page.on('pageerror', (e) => errs.push('PAGEERROR ' + String(e.stack || e).slice(0, 800)));
await page.goto('http://127.0.0.1:8787/?capture=1&t=' + t, { waitUntil: 'load' });
await page.waitForFunction('window.__ready === true', { timeout: 30000 });
await page.evaluate((tt) => window.__render(tt), t);
await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
await page.waitForTimeout(150);
await page.screenshot({ path: out });
console.log(JSON.stringify({ out: path.relative(process.cwd(), out), errors: errs }));
await browser.close();
