const { chromium } = require('playwright-core');
const fs = require('fs');
const path = require('path');
(async () => {
  const OUT = path.resolve(__dirname, '..', 'out');
  fs.mkdirSync(path.join(OUT, 'frames'), { recursive: true });
  const browser = await chromium.launch({ channel: 'chrome', headless: true });
  const page = await browser.newPage({ viewport: { width: 1600, height: 900 }, deviceScaleFactor: 1 });
  const errs = [];
  page.on('pageerror', e => errs.push(String(e).slice(0, 300)));
  page.on('console', m => { if (m.type() === 'error') errs.push(m.text().slice(0, 200)); });
  await page.goto('file://' + path.resolve(__dirname, '..', 'index.html') + '?capture=1&t=0', { waitUntil: 'load' });
  await page.waitForFunction('window.__ready === true');
  if (process.env.AUDIO !== '0') {
    const b64 = await page.evaluate('window.__renderAudio()');
    fs.writeFileSync(path.join(OUT, 'score.wav'), Buffer.from(b64, 'base64'));
    console.log('audio', fs.statSync(path.join(OUT, 'score.wav')).size);
  }
  const FPS = 30, TOTAL = 52.5;
  const start = +(process.env.START || 0);
  const count = +(process.env.COUNT || Math.round(TOTAL * FPS));
  const t0 = Date.now();
  for (let k = start; k < Math.min(Math.round(TOTAL * FPS), start + count); k++) {
    await page.evaluate((t) => window.__seek(t), k / FPS);
    await page.screenshot({ path: path.join(OUT, 'frames', 'f' + String(k).padStart(5, '0') + '.jpg'), type: 'jpeg', quality: 93 });
    if (k % 150 === 0) console.log('frame', k, ((Date.now() - t0) / (k - start + 1)).toFixed(1) + 'ms/f');
  }
  console.log('done', ((Date.now() - t0) / 1000).toFixed(1) + 's', 'errors', JSON.stringify(errs.slice(0, 4)));
  await browser.close();
})();
