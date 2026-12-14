const { chromium } = require('playwright-core');
const path = require('path'); const fs = require('fs');
(async () => {
  const [tArg, outArg, wArg, hArg, extraArg] = process.argv.slice(2);
  const t = +(tArg || 0); const out = outArg || path.resolve(__dirname, '..', 'out', 'shot.png');
  const vw = +(wArg || 1280), vh = +(hArg || Math.round(vw * 9 / 16));
  fs.mkdirSync(path.dirname(out), { recursive: true });
  const browser = await chromium.launch({ channel: 'chrome', headless: true });
  const page = await browser.newPage({ viewport: { width: vw, height: vh }, deviceScaleFactor: 1 });
  const errs = [];
  page.on('pageerror', e => errs.push(String(e).slice(0, 800)));
  page.on('console', m => { if (m.type() === 'error') errs.push(m.text().slice(600)); });
  const url = 'file://' + path.resolve(__dirname, '..', 'index.html') + '?capture=1&t=' + t + (extraArg ? '&' + extraArg : '');
  await page.goto(url, { waitUntil: 'load' });
  await page.waitForFunction('window.__ready === true || !!window.__err', null, { timeout: 25000 });
  const err = await page.evaluate('window.__err || null');
  if (err) { console.log('INIT ERROR', err); await browser.close(); process.exit(1); }
  await page.evaluate(t => window.__render(t), t);
  await page.waitForTimeout(140);
  await page.screenshot({ path: out, type: 'png' });
  console.log('shot', t, '->', out, 'errors:', JSON.stringify(errs.slice(0, 5)));
  await browser.close();
})();
