// 出静帧：无头 Chrome 加载影片，按给定时间点逐帧渲染并存成 PNG。
// 用法：node tools/shots.js <输出目录> <时间点,逗号分隔>   环境变量 ONLY=0,1 只烘焙指定场景
const { chromium } = require('playwright-core');
const fs = require('fs');
const path = require('path');

(async () => {
  const out = path.resolve(process.argv[2] || path.join(__dirname, '..', 'out', 'shots'));
  const times = (process.argv[3] || '1.6').split(',').filter(Boolean).map(Number);
  const only = process.env.ONLY ? '&only=' + process.env.ONLY : '';
  fs.mkdirSync(out, { recursive: true });
  const browser = await chromium.launch({ channel: 'chrome', headless: true });
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 1 });
  const logs = [], requests = [];
  page.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') logs.push(m.type() + ': ' + m.text()); });
  page.on('pageerror', e => logs.push('pageerror: ' + (e.stack || e)));
  page.on('request', r => requests.push(r.url()));
  const t0 = Date.now();
  await page.goto('file://' + path.resolve(__dirname, '..', 'index.html') + '?capture' + only);
  await page.waitForFunction('window.__film && (window.__film.ready || window.__film.failed)', null, { timeout: 120000 }).catch(() => {});
  const ready = await page.evaluate(() => !!(window.__film && window.__film.ready));
  const failed = await page.evaluate(() => (window.__film && window.__film.failed) || null);
  console.log('ready', ready, 'bakeMs', Date.now() - t0, failed ? 'FAILED ' + failed : '');
  if (ready) for (const t of times) {
    const t1 = Date.now();
    const url = await page.evaluate(T => window.__film.frame(T, 'image/png'), t);
    fs.writeFileSync(path.join(out, 't' + t.toFixed(2).padStart(6, '0') + '.png'), Buffer.from(url.split(',')[1], 'base64'));
    console.log('t=' + t, (Date.now() - t1) + 'ms');
  }
  const errs = await page.evaluate(() => (window.__film && window.__film.errors) || []);
  console.log(JSON.stringify({ logs, errs, requests: requests.map(u => u.replace(/^file:\/\/.*\/m4-tihun-demo\//, '')) }));
  await browser.close();
})().catch(e => { console.error('FAILED', e); process.exit(1); });
