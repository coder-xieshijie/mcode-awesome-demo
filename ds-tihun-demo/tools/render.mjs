import { chromium } from 'playwright-core';
import fs from 'fs';
import path from 'path';

const OUT = path.resolve(process.env.OUT || 'out');
const FPS = 30;
const TOTAL = 1800;
const START = +(process.env.START || 0);
const COUNT = +(process.env.COUNT || TOTAL);
const AUDIO_ONLY = process.env.AUDIO_ONLY === '1';
const FRAMES_ONLY = process.env.FRAMES_ONLY === '1';

fs.mkdirSync(path.join(OUT, 'frames'), { recursive: true });
const browser = await chromium.launch({ channel: 'chrome', headless: true });
const page = await browser.newPage({ viewport: { width: 1600, height: 900 }, deviceScaleFactor: 1 });
const errs = [];
page.on('console', m => { if (m.type() === 'error') errs.push(m.text().slice(0, 300)); });
page.on('pageerror', e => errs.push('PAGEERROR ' + String(e).slice(0, 400)));
await page.goto('http://127.0.0.1:8766/?capture=1&t=0', { waitUntil: 'load' });
await page.waitForFunction('window.__ready === true', { timeout: 30000 });

if (!FRAMES_ONLY) {
  const t0 = Date.now();
  const b64 = await page.evaluate('window.T.renderAudio()');
  fs.writeFileSync(path.join(OUT, 'score.wav'), Buffer.from(b64, 'base64'));
  console.log('audio bytes', fs.statSync(path.join(OUT, 'score.wav')).size, 'ms', Date.now() - t0);
}

if (!AUDIO_ONLY) {
  const t0 = Date.now();
  for (let k = START; k < Math.min(TOTAL, START + COUNT); k++) {
    const t = k / FPS;
    await page.evaluate((tt) => window.__render(tt), t);
    await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
    await page.screenshot({ path: path.join(OUT, 'frames', 'f' + String(k).padStart(5, '0') + '.jpg'), type: 'jpeg', quality: 94 });
    if (k % 60 === 0) {
      const el = (Date.now() - t0) / 1000;
      console.log('frame', k, 'of', Math.min(TOTAL, START + COUNT), (el / (k - START + 1) * 1000).toFixed(1) + 'ms/f');
    }
  }
  console.log('frames ms', Date.now() - t0);
}
console.log('errors', JSON.stringify(errs.slice(0, 8)));
await browser.close();
