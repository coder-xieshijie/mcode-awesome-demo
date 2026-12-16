import { chromium } from 'playwright-core';
import { pathToFileURL } from 'node:url';
import path from 'node:path';
const dpr = parseFloat(process.argv[2] || '1');
const browser = await chromium.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: true, args: ['--allow-file-access-from-files'] });
const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: dpr });
page.on('console', m => { if (m.type() === 'error') console.log('[console]', m.text()); });
page.on('pageerror', e => console.log('[pageerror]', e.message));
await page.goto(pathToFileURL(path.resolve('index.html')).href + '?t=0.0');
await page.waitForFunction('window.__LOONG_READY__ === true', null, { timeout: 30000 });
const res = await page.evaluate(async () => {
  const out = [];
  window.__loong.pause();
  const cases = [['title', 0.1], ['han', 2.0], ['t-hs', 8.9], ['song-small', 11.5], ['song-big', 14.3], ['t-sp', 16.4], ['paper', 19.0], ['t-pm', 23.9], ['mech', 26.5], ['t-mc', 31.4], ['cyber', 34.5], ['t-cp', 38.9], ['pixel', 42.0], ['t-pg', 46.4], ['gallery', 49.0]];
  for (const [name, t] of cases) {
    window.__loong.seek(t);
    // JS render cost avg over 30 pure renders
    const a = performance.now();
    for (let i = 0; i < 30; i++) window.__loong.renderAt(t + i * 0.01);
    const jsMs = (performance.now() - a) / 30;
    // real playback fps over ~1.6s
    window.__loong.seek(t);
    window.__loong.play();
    let frames = 0, start = 0, last = 0, maxGap = 0;
    await new Promise(res => {
      function tick(ts) {
        if (!start) { start = ts; last = ts; frames = 1; requestAnimationFrame(tick); return; }
        frames++; const gap = ts - last; if (gap > maxGap) maxGap = gap; last = ts;
        if (ts - start < 1600) requestAnimationFrame(tick); else res();
      }
      requestAnimationFrame(tick);
    });
    const fps = frames / ((last - start) / 1000);
    const endT = window.__loong.getTime();
    out.push({ name, jsMs: +jsMs.toFixed(2), fps: +fps.toFixed(1), maxGap: +maxGap.toFixed(1), adv: +(endT - t).toFixed(2) });
    window.__loong.pause();
  }
  return out;
});
console.log('DPR', dpr, 'canvas', await page.evaluate(() => { const c = document.getElementById('film'); return c.width + 'x' + c.height; }));
for (const r of res) console.log(r.name.padEnd(12), 'js', String(r.jsMs).padStart(5) + 'ms', 'fps', String(r.fps).padStart(5), 'maxGap', String(r.maxGap).padStart(5), 'adv', r.adv);
await browser.close();