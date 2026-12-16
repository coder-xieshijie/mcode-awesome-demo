const { chromium } = require('playwright-core');
const path = require('path'); const fs = require('fs');
(async () => {
  const out = path.resolve(__dirname, '..', 'out', 'score.wav'); fs.mkdirSync(path.dirname(out), { recursive: true });
  const browser = await chromium.launch({ channel: 'chrome', headless: true });
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
  const errs = []; page.on('pageerror', e => errs.push(String(e).slice(0, 500))); page.on('console', m => { if (m.type() === 'error') errs.push(m.text().slice(0, 300)); });
  await page.goto('file://' + path.resolve(__dirname, '..', 'index.html') + '?capture=1&t=0', { waitUntil: 'load' });
  await page.waitForFunction('window.__ready === true', null, { timeout: 30000 });
  const t0 = Date.now();
  const b64 = await page.evaluate('window.__renderAudio()');
  fs.writeFileSync(out, Buffer.from(b64, 'base64'));
  console.log('audio bytes', fs.statSync(out).size, 'ms', Date.now() - t0, 'errors', JSON.stringify(errs.slice(0, 3)));
  await browser.close();
})();
