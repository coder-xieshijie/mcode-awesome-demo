// 离线渲染配乐：node tools/audio.mjs [输出 wav]
import { chromium } from 'playwright-core';
import path from 'node:path';
import fs from 'node:fs';

const out = path.resolve(process.argv[2] ?? 'docs/score.wav');
const browser = await chromium.launch({ channel: 'chrome', headless: true });
const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
const errs = [];
page.on('pageerror', e => errs.push(e.message));
page.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
await page.goto('file://' + path.resolve(import.meta.dirname, '..', 'index.html') + '?capture=1&t=0');
await page.waitForFunction('window.__film && window.__film.ready', null, { timeout: 300000 });
const b64 = await page.evaluate(() => window.__film.audio(44100));
fs.mkdirSync(path.dirname(out), { recursive: true });
fs.writeFileSync(out, Buffer.from(b64, 'base64'));
console.log(JSON.stringify({ out, bytes: Buffer.from(b64, 'base64').length, errs }, null, 1));
await browser.close();
