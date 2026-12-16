// 截取指定时间的静帧：node tools/shot.mjs 12.5 out.png [宽 高]
import { chromium } from 'playwright-core';
import path from 'node:path';

const t = parseFloat(process.argv[2] ?? '0');
const out = path.resolve(process.argv[3] ?? `.work/still-${t}.png`);
const w = +(process.argv[4] ?? 1920), h = +(process.argv[5] ?? 1080);

const browser = await chromium.launch({ channel: 'chrome', headless: true });
const page = await browser.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: 1 });
const errs = [];
page.on('pageerror', e => errs.push('pageerror: ' + e.message));
page.on('console', m => { if (m.type() === 'error') errs.push('console: ' + m.text()); });
page.on('request', r => { if (!r.url().startsWith('file:')) errs.push('network: ' + r.url()); });
await page.goto('file://' + path.resolve(import.meta.dirname, '..', 'index.html') + '?capture=1&t=' + t);
await page.waitForFunction('window.__film && window.__film.ready', null, { timeout: 240000 });
await page.waitForTimeout(600);
await page.screenshot({ path: out });
console.log(JSON.stringify({ out, t, errs }, null, 1));
await browser.close();
