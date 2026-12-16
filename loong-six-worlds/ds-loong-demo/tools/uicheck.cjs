const { chromium } = require('playwright-core');
const path = require('path');
(async () => {
  const browser = await chromium.launch({ channel: 'chrome', headless: true });
  const page = await browser.newPage({ viewport: { width: 1600, height: 900 }, deviceScaleFactor: 1 });
  const errs = [];
  page.on('pageerror', e => errs.push(String(e).slice(0, 300)));
  page.on('console', m => { if (m.type() === 'error') errs.push(m.text().slice(0, 200)); });
  await page.goto('file://' + path.resolve(__dirname, '..', 'index.html'), { waitUntil: 'load' });
  await page.waitForFunction('window.__ready === true');
  await page.waitForTimeout(2500);
  await page.hover('#stage');
  await page.waitForTimeout(400);
  await page.screenshot({ path: path.join(__dirname, '..', 'out', 'ui.png') });
  const st = await page.evaluate(() => ({ t: S.t.toFixed(2), playing: S.playing, q: document.querySelector('canvas').width }));
  console.log(JSON.stringify({ st, errs }));
  await browser.close();
})();
