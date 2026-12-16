const { chromium } = require('playwright-core');
const path = require('path');
const fs = require('fs');
(async () => {
  const times = (process.argv[2] || '2,5.2,10.6,12.5,18.3,25.5,31.5,38.1,46').split(',').map(Number);
  const outDir = path.join(__dirname, '..', 'out', 'contact');
  fs.mkdirSync(outDir, { recursive: true });
  const browser = await chromium.launch({ channel: 'chrome', headless: true });
  const page = await browser.newPage({ viewport: { width: 1600, height: 900 }, deviceScaleFactor: 1 });
  const errs = [];
  page.on('pageerror', e => errs.push('PAGEERROR ' + String(e.stack || e).slice(0, 1200)));
  page.on('console', m => { if (m.type() === 'error') errs.push(m.text().slice(0, 500)); });
  await page.goto('file://' + path.resolve(__dirname, '..', 'index.html') + '?capture=1', { waitUntil: 'load' });
  await page.waitForFunction('window.__ready === true', { timeout: 30000 });
  for (const t of times) {
    await page.evaluate((tt) => {
      S.t = tt; S.playing = false; S.fixed = true; S.scrubbing = false;
      paint(FILM.ctx, tt); updateUI();
    }, t);
    await page.screenshot({ path: path.join(outDir, 'f-' + String(t).replace('.', '_') + '.png') });
  }
  console.log('captured', times.length, 'errors', JSON.stringify(errs.slice(0, 4)));
  await browser.close();
})();
