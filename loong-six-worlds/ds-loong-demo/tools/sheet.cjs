const { chromium } = require('playwright-core');
const path = require('path');
(async () => {
  const browser = await chromium.launch({ channel: 'chrome', headless: true });
  const page = await browser.newPage({ viewport: { width: 1600, height: 900 }, deviceScaleFactor: 1 });
  const errs = [];
  page.on('pageerror', e => errs.push('PAGEERROR ' + String(e).slice(0, 300)));
  page.on('console', m => { if (m.type() === 'error') errs.push(m.text().slice(0, 200)); });
  const url = 'file://' + path.resolve(__dirname, '..', 'index.html') + '?capture=1&t=0';
  await page.goto(url, { waitUntil: 'load' });
  await page.waitForFunction('window.__ready === true');
  const times = process.argv.slice(2).map(Number);
  for (const t of times) {
    await page.evaluate((tt) => window.__seek(tt), t);
    await page.screenshot({ path: path.join(__dirname, '..', 'out', 's' + String(t).replace('.', '_') + '.png') });
  }
  console.log('errors', JSON.stringify(errs.slice(0, 5)));
  await browser.close();
})();
