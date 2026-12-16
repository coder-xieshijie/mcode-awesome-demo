const { chromium } = require('playwright-core');
const path = require('path');
(async () => {
  const browser = await chromium.launch({ channel: 'chrome', headless: true });
  const page = await browser.newPage({ viewport: { width: 1600, height: 900 }, deviceScaleFactor: 1 });
  const errs = [];
  page.on('pageerror', e => errs.push(String(e)));
  await page.goto('file://' + path.resolve(__dirname, '..', 'index.html') + '?capture=1&t=1.2', { waitUntil: 'load' });
  await page.waitForFunction('window.__ready === true', { timeout: 30000 });
  const res = await page.evaluate(() => {
    const out = {};
    const ranges = [
      ['Han', 2, 7.7], ['Song', 8.4, 14.7], ['Cut', 15.4, 21.7],
      ['Mech', 22.4, 28.7], ['Cyber', 29.4, 34.7], ['Pixel', 36.4, 42.7],
      ['Title', 0.1, 0.95], ['Gallery', 44, 49.5], ['Cross', 7.8, 8.2]
    ];
    for (const [name, a, b] of ranges) {
      const n = name === 'Title' || name === 'Gallery' ? 10 : 8;
      let best = 1e9, sum = 0, max = 0;
      for (let i = 0; i < n; i++) {
        const t = a + (b - a) * i / (n - 1);
        const t0 = performance.now();
        paint(FILM.ctx, t);
        const dt = performance.now() - t0;
        sum += dt; best = Math.min(best, dt); max = Math.max(max, dt);
      }
      out[name] = { avg: +(sum / n).toFixed(2), best: +best.toFixed(2), max: +max.toFixed(2) };
    }
    return out;
  });
  console.log(JSON.stringify(res, null, 2));
  console.log('errors', JSON.stringify(errs.slice(0, 3)));
  await browser.close();
})();
