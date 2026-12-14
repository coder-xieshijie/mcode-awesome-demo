// 离线合成 60 秒配乐并写成 WAV：node audio.mjs ../out/score.wav
// 需要先在 demo 目录起本地服务：python3 -m http.server 8791 --bind 127.0.0.1
import { chromium } from 'playwright-core';
import path from 'node:path';
import fs from 'node:fs';

const out = path.resolve(process.argv[2] || '../out/score.wav');
fs.mkdirSync(path.dirname(out), { recursive: true });
const browser = await chromium.launch({ channel: 'chrome', headless: true });
const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
const errs = [];
page.on('pageerror', (e) => errs.push(String(e.stack || e).slice(0, 600)));
page.on('console', (m) => { if (m.type() === 'error') errs.push(m.text().slice(0, 300)); });
await page.goto('http://127.0.0.1:8791/?capture=1&t=0', { waitUntil: 'load' });
await page.waitForFunction('window.__ready === true', { timeout: 30000 });
const t0 = Date.now();
const info = await page.evaluate(() => window.__renderWav());
const CHUNK = 1200000;
const parts = [];
for (let a = 0; a < info.bytes; a += CHUNK) {
  parts.push(Buffer.from(await page.evaluate(([x, y]) => window.__wavChunk(x, y), [a, Math.min(info.bytes, a + CHUNK)]), 'base64'));
}
fs.writeFileSync(out, Buffer.concat(parts));
console.log(JSON.stringify({ out: path.relative(process.cwd(), out), ...info, secRms: undefined, renderSeconds: +((Date.now() - t0) / 1000).toFixed(1), errs }));
await browser.close();
