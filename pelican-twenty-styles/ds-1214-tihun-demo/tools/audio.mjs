// 离线渲染 60 秒配乐：node tools/audio.mjs out/score.wav
import { chromium } from 'playwright-core';
import fs from 'node:fs';
import path from 'node:path';
const out = path.resolve(process.argv[2] || 'out/score.wav');
fs.mkdirSync(path.dirname(out), { recursive: true });
const browser = await chromium.launch({ channel: 'chrome', headless: true });
const page = await browser.newPage({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 1 });
const errs = [];
page.on('pageerror', e => errs.push(String(e.stack || e).slice(0, 600)));
page.on('console', m => { if (m.type() === 'error') errs.push(m.text().slice(0, 300)); });
await page.goto('http://127.0.0.1:8787/?capture=1&t=0', { waitUntil: 'load' });
await page.waitForFunction('window.__ready === true', { timeout: 30000 });
const t0 = Date.now();
const b64 = await page.evaluate(() => window.T.audio.wavBase64(48000));
const stats = await page.evaluate(() => window.T.audio.stats(48000));
fs.writeFileSync(out, Buffer.from(b64, 'base64'));
console.log(JSON.stringify({ out, bytes: fs.statSync(out).size, ...stats, ms: Date.now() - t0, errors: errs }));
await browser.close();
