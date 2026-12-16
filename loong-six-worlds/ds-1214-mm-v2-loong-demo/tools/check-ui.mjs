import { chromium } from 'playwright-core';
import { pathToFileURL } from 'node:url';
import path from 'node:path';
const browser = await chromium.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: true, args: ['--allow-file-access-from-files', '--autoplay-policy=no-user-gesture-required'] });
const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 });
page.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') console.log('[console]', m.type(), m.text()); });
page.on('pageerror', e => console.log('[pageerror]', e.stack || e.message));
// 1) paused frame with UI, to inspect the live shell
await page.goto(pathToFileURL(path.resolve('index.html')).href + '?t=27.5');
await page.waitForFunction('window.__LOONG_READY__ === true', null, { timeout: 30000 });
await page.waitForTimeout(350);
await page.screenshot({ path: 'out/ui-mech.png' });
// 2) autoplay test
await page.goto(pathToFileURL(path.resolve('index.html')).href);
await page.waitForFunction('window.__LOONG_READY__ === true', null, { timeout: 30000 });
await page.waitForTimeout(2000);
const t1 = await page.evaluate(() => window.__loong.getTime());
const st1 = await page.evaluate(() => document.getElementById('playBtn').dataset.state);
await page.keyboard.press('Space');
await page.waitForTimeout(300);
const t2 = await page.evaluate(() => window.__loong.getTime());
await page.waitForTimeout(500);
const t3 = await page.evaluate(() => window.__loong.getTime());
const st2 = await page.evaluate(() => document.getElementById('playBtn').dataset.state);
console.log('autoplay: t after 2s =', t1.toFixed(2), st1, '| paused:', t2.toFixed(2), t3.toFixed(2), st2);
// 3) click sound button, play, test audio for a few seconds
await page.evaluate(() => { window.__loong.seek(7.5); });
await page.click('#soundBtn');
await page.waitForTimeout(900);
console.log('sound class:', await page.evaluate(() => document.getElementById('soundBtn').className));
await page.keyboard.press('Space');
await page.waitForTimeout(3000);
console.log('playing after 3s, t=', (await page.evaluate(() => window.__loong.getTime())).toFixed(2), 'state', await page.evaluate(() => document.getElementById('playBtn').dataset.state));
await page.screenshot({ path: 'out/ui-playing.png' });
// 4) scrub input
const scrubInfo = await page.evaluate(() => {
  const s = document.getElementById('scrub'); s.value = '43.2'; s.dispatchEvent(new Event('input', { bubbles: true })); return window.__loong.getTime();
});
console.log('seek via scrub input ->', scrubInfo);
await page.waitForTimeout(500);
await page.screenshot({ path: 'out/ui-pixel.png' });
// 5) let it run to ending and check final state
await page.evaluate(() => { window.__loong.seek(50.2); });
await page.waitForTimeout(1800);
console.log('end state:', await page.evaluate(() => ({ t: window.__loong.getTime(), state: document.getElementById('playBtn').dataset.state, cur: document.getElementById('curTime').textContent })));
await page.screenshot({ path: 'out/ui-gallery.png' });
await browser.close();