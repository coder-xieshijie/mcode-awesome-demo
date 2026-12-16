const { chromium } = require('playwright-core');
const path = require('path'); const fs = require('fs');
(async () => {
  const times = (process.argv[2] || '0.5,3,8.2,15.4,22.6,29.8,37.0,44.5,47.5').split(',').map(Number);
  const vw = +(process.argv[3] || 640), vh = Math.round(vw * 9 / 16);
  const dir = path.resolve(__dirname, '..', 'out', 'sheet'); fs.mkdirSync(dir, { recursive: true });
  const browser = await chromium.launch({ channel: 'chrome', headless: true });
  const page = await browser.newPage({ viewport: { width: vw, height: vh }, deviceScaleFactor: 1 });
  const errs = []; page.on('pageerror', e => errs.push(String(e).slice(0, 300))); page.on('console', m => { if (m.type() === 'error') errs.push(m.text().slice(0, 200)); });
  await page.goto('file://' + path.resolve(__dirname, '..', 'index.html') + '?capture=1&t=0', { waitUntil: 'load' });
  await page.waitForFunction('window.__ready === true', null, { timeout: 30000 });
  let i = 0;
  for (const t of times) {
    await page.evaluate(t => window.__render(t), t); await page.waitForTimeout(90);
    await page.screenshot({ path: path.join(dir, 's' + String(i).padStart(2, '0') + '.png') });
    i++;
  }
  fs.writeFileSync(path.join(dir, 'times.txt'), times.join('\n'));
  console.log('captured', times.length, 'frames errors:', JSON.stringify(errs.slice(0, 3)));
  await browser.close();
})();
