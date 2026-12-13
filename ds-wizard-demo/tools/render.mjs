import { chromium } from 'playwright-core';
import fs from 'fs';
import path from 'path';

// Deterministic frame renderer: drives the page's fixed-step clock, one
// screenshot per output frame.
//   node render.mjs <outDir> [startSec] [frames] [scale] [fps]
const outDir = path.resolve(process.argv[2] || '../out/frames');
const startSec = parseFloat(process.argv[3] || '0');
const frames = parseInt(process.argv[4] || '1800', 10);
const scale = parseInt(process.argv[5] || '10', 10);
const fps = parseInt(process.argv[6] || '30', 10);
const stepsPerFrame = Math.round(60 / fps);

fs.mkdirSync(outDir, { recursive: true });

const browser = await chromium.launch({ channel: 'chrome', headless: true });
const page = await browser.newPage({
  viewport: { width: 128 * scale, height: 96 * scale },
  deviceScaleFactor: 1
});
const errs = [];
page.on('console', m => { if (m.type() === 'error') errs.push(m.text().slice(0, 300)); });
page.on('pageerror', e => errs.push('PAGEERROR ' + String(e).slice(0, 400)));
await page.goto('file://' + path.resolve('../index.html') + '?capture=1&scale=' + scale, { waitUntil: 'load' });
await page.waitForFunction('window.__ready === true', { timeout: 20000 });

// fast-forward to the requested start
if (startSec > 0) {
  const n = Math.round(startSec * 60);
  const chunk = 600;
  for (let i = 0; i < n; i += chunk) {
    await page.evaluate('window.__step(' + Math.min(chunk, n - i) + ')');
  }
}

const t0 = Date.now();
for (let i = 0; i < frames; i++) {
  if (i > 0) await page.evaluate('window.__step(' + stepsPerFrame + ')');
  const file = path.join(outDir, 'f' + String(i).padStart(5, '0') + '.png');
  await page.screenshot({ path: file });
  if (i % 120 === 0) {
    const el = ((Date.now() - t0) / 1000).toFixed(1);
    console.log('frame', i, '/', frames, 't=' + (startSec + i / fps).toFixed(2), 'elapsed', el + 's');
  }
}
console.log('done', frames, 'frames in', ((Date.now() - t0) / 1000).toFixed(1) + 's');
if (errs.length) console.log('errors:', JSON.stringify(errs.slice(0, 5)));
await browser.close();
