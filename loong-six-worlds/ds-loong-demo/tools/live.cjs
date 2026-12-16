const { chromium } = require('playwright-core');
const path = require('path');
(async () => {
  const browser = await chromium.launch({ channel: 'chrome', headless: true });
  const page = await browser.newPage({ viewport: { width: 1600, height: 900 }, deviceScaleFactor: 1 });
  const errs = [];
  page.on('pageerror', e => errs.push(String(e).slice(0, 200)));
  await page.goto('file://' + path.resolve(__dirname, '..', 'index.html') + '?t=1.2', { waitUntil: 'load' });
  await page.waitForFunction('window.__ready === true');
  const out = await page.evaluate(async () => {
    const res = {};
    const grab = (label, ms) => new Promise(resolve => {
      const t0 = performance.now();
      let last = t0, n = 0, worst = 0;
      const arr = [];
      function f(now) {
        const d = now - last; last = now;
        if (d > 0 && n > 2) { arr.push(d); worst = Math.max(worst, d); }
        n++;
        if (now - t0 < ms) requestAnimationFrame(f);
        else {
          arr.sort((a, b) => a - b);
          res[label] = {
            frames: n, avg: +(arr.reduce((a, b) => a + b, 0) / arr.length).toFixed(2),
            p95: +arr[Math.floor(arr.length * .95)].toFixed(2), worst: +worst.toFixed(2)
          };
          resolve();
        }
      }
      requestAnimationFrame(f);
    });
    await grab('w1', 2200);
    window.__seek2 = null;
    return res;
  });
  // 逐界实时
  const worlds = [];
  for (let i = 0; i < 6; i++) {
    await page.evaluate((t) => { S.t = t; S.playing = true; }, 1 + i * 7.5 + 0.6);
    const r = await page.evaluate(async () => {
      return await new Promise(resolve => {
        const t0 = performance.now(); let last = t0; const arr = [];
        function f(now) {
          const d = now - last; last = now;
          if (d > 0 && d < 200) arr.push(d);
          if (now - t0 < 1600) requestAnimationFrame(f);
          else { arr.sort((a, b) => a - b); resolve({ avg: +(arr.reduce((a, b) => a + b, 0) / arr.length).toFixed(2), p95: +arr[Math.floor(arr.length * .95)].toFixed(2) }); }
        }
        requestAnimationFrame(f);
      });
    });
    worlds.push({ i, ...r });
  }
  console.log(JSON.stringify({ first: out, worlds, errs }));
  await browser.close();
})();
