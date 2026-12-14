const { chromium } = require('playwright-core');
const path = require('path'); const fs = require('fs');
(async () => {
  const FPS = +(process.env.FPS || 30), TOTAL = 50.0;
  const VW = +(process.env.VW || 1440), VH = Math.round(VW * 9 / 16);
  const QUALITY = +(process.env.QUALITY || 93);
  const start = +(process.env.START || 0);
  const count = +(process.env.COUNT || Math.round(TOTAL * FPS));
  const outDir = path.resolve(__dirname, '..', 'out', 'frames'); fs.mkdirSync(outDir, { recursive: true });
  const browser = await chromium.launch({ channel: 'chrome', headless: true });
  const page = await browser.newPage({ viewport: { width: VW, height: VH }, deviceScaleFactor: 1 });
  const cdp = await page.context().newCDPSession(page);
  const errs = [];
  page.on('pageerror', e => errs.push(String(e).slice(0, 400)));
  page.on('console', m => { if (m.type() === 'error') errs.push(m.text().slice(0, 250)); });
  await page.goto('file://' + path.resolve(__dirname, '..', 'index.html') + '?capture=1&t=0', { waitUntil: 'load' });
  await page.waitForFunction('window.__ready === true', null, { timeout: 30000 });
  const t0 = Date.now(), end = Math.min(Math.round(TOTAL * FPS), start + count);
  for (let k = start; k < end; k++) {
    await page.evaluate(async t => { window.__render(t); await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(() => r()))); }, k / FPS);
    const shot = await cdp.send('Page.captureScreenshot', { format: 'jpeg', quality: QUALITY, fromSurface: true });
    fs.writeFileSync(path.join(outDir, 'f' + String(k).padStart(5, '0') + '.jpg'), Buffer.from(shot.data, 'base64'));
    if ((k - start) % 150 === 0) console.log('frame', k, '/', end, ((Date.now() - t0) / (k - start + 1)).toFixed(0) + 'ms/frame');
  }
  console.log('done', end - start, 'frames in', ((Date.now() - t0) / 1000).toFixed(1) + 's', 'errors:', JSON.stringify(errs.slice(0, 4)));
  await browser.close();
})();
