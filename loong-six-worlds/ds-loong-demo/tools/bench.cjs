const { chromium } = require('playwright-core');
const path = require('path');
(async () => {
  const browser = await chromium.launch({ channel: 'chrome', headless: true });
  const page = await browser.newPage({ viewport: { width: 1600, height: 900 }, deviceScaleFactor: 1 });
  const errs = [];
  page.on('pageerror', e => errs.push(String(e).slice(0, 200)));
  await page.goto('file://' + path.resolve(__dirname, '..', 'index.html') + '?capture=1&t=0', { waitUntil: 'load' });
  await page.waitForFunction('window.__ready === true');
  const res = [];
  for (let i = 0; i < 6; i++) {
    const ms = await page.evaluate(([t0]) => window.__bench(t0, 90, 1 / 60), [1 + i * 7.5 + 1.2]);
    res.push({ world: i, ms: +ms.toFixed(2), fps: +(1000 / ms).toFixed(1) });
  }
  const tr = await page.evaluate(() => window.__bench(8.35, 40, 1 / 60));
  const end = await page.evaluate(() => window.__bench(46.4, 60, 1 / 60));
  console.log(JSON.stringify({ res, transition: +tr.toFixed(2), ending: +end.toFixed(2), errs }));
  await browser.close();
})();
