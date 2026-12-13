import { chromium } from 'playwright-core';
import path from 'path';

// Screenshot one deterministic frame.
// node shoot.mjs <t> <out.png> [scale] [x y w h]   (x,y,w,h in logical pixels)
const t = process.argv[2] || '1.0';
const out = process.argv[3] || 'shot.png';
const scale = parseInt(process.argv[4] || '6', 10);
const clip = process.argv.length >= 9 ? {
  x: parseInt(process.argv[5], 10) * scale,
  y: parseInt(process.argv[6], 10) * scale,
  width: parseInt(process.argv[7], 10) * scale,
  height: parseInt(process.argv[8], 10) * scale
} : undefined;

const browser = await chromium.launch({ channel: 'chrome', headless: true });
const page = await browser.newPage({
  viewport: { width: 128 * scale, height: 96 * scale },
  deviceScaleFactor: 1
});
const errs = [];
page.on('console', m => { if (m.type() === 'error') errs.push(m.text().slice(0, 300)); });
page.on('pageerror', e => errs.push('PAGEERROR ' + String(e).slice(0, 400)));
const url = 'file://' + path.resolve('../index.html') + '?scale=' + scale + '&t=' + t;
await page.goto(url, { waitUntil: 'load' });
await page.waitForFunction('window.__ready === true', { timeout: 20000 });
await page.waitForTimeout(120);
await page.screenshot({ path: path.resolve(out), clip });
console.log('t=' + t, 'state:', await page.evaluate('window.__state()'));
console.log('palette:', JSON.stringify(await page.evaluate('window.__checkPalette()')));
if (errs.length) console.log('errors:', JSON.stringify(errs));
await browser.close();
