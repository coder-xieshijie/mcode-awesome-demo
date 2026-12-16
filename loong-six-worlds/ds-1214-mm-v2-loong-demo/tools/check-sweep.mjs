import { chromium } from 'playwright-core';
import { pathToFileURL } from 'node:url';
import path from 'node:path';
const browser = await chromium.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: true, args: ['--allow-file-access-from-files'] });
const page = await browser.newPage({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 1 });
let errors = 0;
page.on('pageerror', e => { errors++; console.log('[pageerror]', e.message); });
page.on('console', m => { if (m.type() === 'error') { errors++; console.log('[console]', m.text()); } });
await page.goto(pathToFileURL(path.resolve('index.html')).href + '?capture=1');
await page.waitForFunction('window.__LOONG_READY__ === true', null, { timeout: 30000 });
const res = await page.evaluate(() => {
  const bad = [];
  for (let i = 0; i <= 2060; i++) {
    const t = i * 0.025;
    if (t > 51.5) break;
    try { window.__loong.renderAt(t); } catch (e) { bad.push(t + ': ' + e.message); if (bad.length > 5) break; }
  }
  return { bad, worlds: WORLDS.length, duration: window.__loong.duration };
});
console.log(JSON.stringify(res), 'pageErrors', errors);
await browser.close();