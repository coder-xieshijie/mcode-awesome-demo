const { chromium } = require('playwright-core');
const path = require('path'); const fs = require('fs');
(async () => {
  const browser = await chromium.launch({ channel: 'chrome', headless: true });
  const page = await browser.newPage({ viewport: { width: 1600, height: 900 }, deviceScaleFactor: 1 });
  const errs = [], reqs = [];
  page.on('pageerror', e => errs.push(String(e).slice(0, 500)));
  page.on('console', m => { if (m.type() === 'error') errs.push(m.text().slice(0, 300)); });
  page.on('request', r => { if (!r.url().startsWith('file://')) reqs.push(r.url()); });
  await page.goto('file://' + path.resolve(__dirname, '..', 'index.html'), { waitUntil: 'load' });
  await page.waitForFunction('window.__ready === true', null, { timeout: 30000 });
  const out = {};
  await page.waitForTimeout(1200);
  out.autoplay = await page.evaluate(() => ({ s: window.__state(), sr: document.getElementById('film').width + 'x' + document.getElementById('film').height, chapters: document.querySelectorAll('.chap').length }));
  /* sound via chip */
  await page.click('#soundChip');
  await page.waitForTimeout(500);
  out.soundOn = await page.evaluate(() => ({ sound: window.__state().sound, label: document.getElementById('soundLbl').textContent, ctx: AUDIO.ctx && AUDIO.ctx.state, hasGraph: !!AUDIO.graph, audioLag: +(AUDIO.startedTL + (AUDIO.ctx.currentTime - AUDIO.startAt) - window.__state().time).toFixed(3), startDelayMs: Math.round((AUDIO.startAt - AUDIO.ctx.currentTime) * 1000) }));
  /* pause / play via button */
  await page.click('#playBtn'); await page.waitForTimeout(350);
  const p1 = await page.evaluate(() => window.__state());
  await page.waitForTimeout(350);
  const p2 = await page.evaluate(() => window.__state());
  out.pause = { playing: p1.playing, drift: +(p2.time - p1.time).toFixed(3), label: await page.getAttribute('#playBtn', 'aria-label'), graphStopped: await page.evaluate(() => !AUDIO.graph) };
  await page.click('#playBtn'); await page.waitForTimeout(300);
  out.resume = await page.evaluate(() => ({ playing: window.__state().playing, hasGraph: !!AUDIO.graph }));
  /* keyboard space */
  await page.keyboard.press('Space'); await page.waitForTimeout(120);
  const k1 = await page.evaluate(() => window.__state().playing);
  await page.keyboard.press('Space'); await page.waitForTimeout(120);
  const k2 = await page.evaluate(() => window.__state().playing);
  out.space = { paused: !k1, resumed: k2 };
  /* chapter click & scrub */
  await page.locator('.chap').nth(2).click(); await page.waitForTimeout(160);
  out.chapterClick = await page.evaluate(() => ({ t: +window.__state().time.toFixed(2), ch: window.__state().chapter }));
  await page.evaluate(() => { const r = document.getElementById('range'); r.value = '25.5'; r.dispatchEvent(new Event('input', { bubbles: true })); });
  await page.waitForTimeout(160);
  out.scrub = await page.evaluate(() => ({ t: +window.__state().time.toFixed(2), ch: window.__state().chapter }));
  await page.keyboard.press('ArrowLeft'); await page.waitForTimeout(80);
  const al = await page.evaluate(() => +window.__state().time.toFixed(1));
  await page.keyboard.press('ArrowRight'); await page.waitForTimeout(80);
  const ar = await page.evaluate(() => +window.__state().time.toFixed(1));
  out.arrows = { left: al, right: ar };
  /* sound toggle via key M */
  await page.keyboard.press('m'); await page.waitForTimeout(150);
  const m1 = await page.evaluate(() => ({ sound: window.__state().sound, graph: !!AUDIO.graph }));
  await page.keyboard.press('m'); await page.waitForTimeout(250);
  const m2 = await page.evaluate(() => ({ sound: window.__state().sound, graph: !!AUDIO.graph }));
  out.muteKey = { afterOff: m1, afterOn: m2 };
  /* replay */
  await page.click('#replayBtn'); await page.waitForTimeout(250);
  out.replay = await page.evaluate(() => ({ t: +window.__state().time.toFixed(2), playing: window.__state().playing, ch: window.__state().chapter }));
  /* fps per world while playing */
  out.fps = {};
  const names = ['han', 'song', 'paper', 'mech', 'cyber', 'pixel'];
  const starts = [1.0, 8.2, 15.4, 22.6, 29.8, 37.0];
  for (let i = 0; i < 6; i++) {
    const res = await page.evaluate(async ({ t0 }) => {
      window.__render(t0); window.__play();
      return await new Promise(resolve => {
        const ds = []; let last = 0, start = 0, first = true;
        function f(now) {
          if (first) { first = false; last = now; start = now; requestAnimationFrame(f); return; }
          ds.push(now - last); last = now;
          if (now - start < 1700) requestAnimationFrame(f);
          else {
            ds.shift(); ds.sort((a, b) => a - b);
            const sum = ds.reduce((a, b) => a + b, 0), avg = sum / ds.length;
            resolve({ frames: ds.length, avgFps: +(1000 / avg).toFixed(2), p95ms: +ds[Math.floor(ds.length * .95)].toFixed(2), maxMs: +ds[ds.length - 1].toFixed(2) });
          }
        }
        requestAnimationFrame(f);
      });
    }, { t0: starts[i] + 2.0 });
    out.fps[names[i]] = res;
  }
  out.errors = errs.slice(0, 8); out.requests = reqs;
  fs.mkdirSync(path.resolve(__dirname, '..', 'out'), { recursive: true });
  fs.writeFileSync(path.resolve(__dirname, '..', 'out', 'live_result.json'), JSON.stringify(out, null, 2));
  console.log(JSON.stringify(out, null, 1));
  await browser.close();
})();
