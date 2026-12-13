import { chromium } from 'playwright-core';
import path from 'path';
const browser = await chromium.launch({ channel: 'chrome', headless: true });
const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2 });
const errs = [];
page.on('console', m => { if (m.type() === 'error') errs.push(m.text().slice(0, 200)); });
page.on('pageerror', e => errs.push('PAGEERROR ' + String(e).slice(0, 300)));
await page.goto('file://' + path.resolve('../index.html'), { waitUntil: 'load' });
await page.waitForFunction('window.__ready === true');
const info = await page.evaluate(() => {
  const c = document.getElementById('screen');
  return {
    css: [c.style.width, c.style.height],
    backing: [c.width, c.height],
    dpr: window.devicePixelRatio,
    smoothing: document.getElementById('screen').getContext('2d').imageSmoothingEnabled
  };
});
const frames = await page.evaluate(() => new Promise(res => {
  let n = 0; const t0 = performance.now();
  function tick(){ n++; if (performance.now() - t0 < 2000) requestAnimationFrame(tick); else res({ n, ms: performance.now() - t0 }); }
  requestAnimationFrame(tick);
}));
await page.waitForTimeout(500);
console.log('layout', JSON.stringify(info));
console.log('rAF over 2s', JSON.stringify(frames));
console.log('state', await page.evaluate('window.__state()'));
console.log('palette', JSON.stringify(await page.evaluate('window.__checkPalette()')));
console.log('errors', JSON.stringify(errs));
await page.screenshot({ path: '/tmp/live.png' });
await browser.close();
