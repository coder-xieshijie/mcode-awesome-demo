const { chromium } = require('playwright-core');
const path = require('path');
(async () => {
  const browser = await chromium.launch({ channel: 'chrome', headless: true });
  const page = await browser.newPage({ viewport: { width: 1440, height: 810 }, deviceScaleFactor: 2 });
  const errs = [], warns = [], reqs = [];
  page.on('pageerror', e => errs.push('PAGEERROR ' + String(e.stack || e).slice(0, 1000)));
  page.on('console', m => { if (m.type() === 'error') errs.push('CONSOLE ' + m.text().slice(0, 700)); if (m.type() === 'warning') warns.push(m.text().slice(0, 300)); });
  page.on('request', r => reqs.push(r.url()));

  // 1) normal autoplay page: warm up, then verify the clock runs
  await page.goto('file://' + path.resolve(__dirname, '..', 'index.html'), { waitUntil: 'load' });
  await page.waitForFunction('window.__ready === true', { timeout: 30000 });
  await page.waitForTimeout(3500);
  const a = await page.evaluate(() => ({ t: S.t, playing: S.playing, q: FILM.Q }));
  await page.waitForTimeout(1200);
  const b = await page.evaluate(() => ({ t: S.t, playing: S.playing, chapter: document.getElementById('chapter').textContent }));
  console.log('autoplay', b.playing && b.t - a.t > .9, { a: +a.t.toFixed(2), b: +b.t.toFixed(2), q: a.q, chapter: b.chapter });

  // 2) UI pause / scrub / play / sound
  await page.click('#playBtn');
  const p0 = await page.evaluate(() => ({ t: S.t, playing: S.playing }));
  await page.waitForTimeout(350);
  const p1 = await page.evaluate(() => S.t);
  console.log('pause', p0.playing === false && Math.abs(p1 - p0.t) < .03);
  await page.locator('#seek').evaluate(el => { el.value = '12.4'; el.dispatchEvent(new Event('input', { bubbles: true })); });
  const sk = await page.evaluate(() => ({ t: S.t, playing: S.playing, chapter: document.getElementById('chapter').textContent }));
  console.log('seek', Math.abs(sk.t - 12.4) < .02, sk);
  await page.click('#playBtn');
  await page.waitForTimeout(700);
  console.log('play', await page.evaluate(() => ({ playing: S.playing, t: +S.t.toFixed(2) })));
  await page.click('#soundBtn');
  await page.waitForTimeout(900);
  console.log('audio on', await page.evaluate(() => ({ sound: S.sound, state: AUD.ctx && AUD.ctx.state, active: AUD.active.size, next: AUD.next })));
  await page.waitForTimeout(700);
  console.log('audio advanced', await page.evaluate(() => ({ sound: S.sound, state: AUD.ctx && AUD.ctx.state, active: AUD.active.size, next: AUD.next, t: +S.t.toFixed(2) })));
  await page.click('#soundBtn');
  await page.waitForTimeout(200);
  console.log('audio off', await page.evaluate(() => ({ sound: S.sound, state: AUD.ctx && AUD.ctx.state })));

  // 3) exhaustive paint check
  const errList = await page.evaluate(() => {
    const errs = [];
    for (let t = 0; t <= 50; t += 0.05) {
      try { S.t = t; S.playing = false; paint(FILM.ctx, t); }
      catch (e) { errs.push(t.toFixed(2) + ': ' + String(e)); break; }
    }
    return errs;
  });
  console.log('exhaustive paint errors', errList);

  // 4) end + replay state, using a controlled timeline
  await page.evaluate(() => { S.t = 49.96; S.playing = false; paint(FILM.ctx, S.t); });
  await page.click('#playBtn');
  await page.waitForFunction('S.t >= DURATION - 0.001', { timeout: 3000 }).catch(() => {});
  await page.waitForTimeout(120);
  console.log('end', await page.evaluate(() => ({ t: S.t, playing: S.playing, replay: document.getElementById('replayBtn').classList.contains('show'), letter: document.getElementById('chapter').textContent })));
  await page.click('#replayBtn');
  await page.waitForTimeout(300);
  console.log('replay', await page.evaluate(() => ({ t: +S.t.toFixed(2), playing: S.playing })));

  // 5) palette, crisp scaling, cut stepping, label suppress in thumbnails
  const pixelMeta = await page.evaluate(() => {
    S.t = 38.4; paint(FILM.ctx, 38.4);
    const d = PIX.lctx.getImageData(0, 0, 320, 180).data;
    const set = new Set();
    for (let i = 0; i < d.length; i += 4) set.add((d[i] << 16) | (d[i + 1] << 8) | d[i + 2]);
    return set.size;
  });
  console.log('pixel palette colours', pixelMeta);
  const step = await page.evaluate(() => {
    function snap(t) { S.t = t; S.playing = false; paint(FILM.ctx, t); return FILM.canvas.toDataURL(); }
    const a = snap(18.00), b = snap(18.04), c = snap(18.10);
    return { sameSlot: a === b, nextSlot: a !== c };
  });
  console.log('cut 12fps', step);
  const labelInfo = await page.evaluate(() => {
    // thumbnails are generated without labels/cartouches by passing showLabel=false;
    // spot-check by rendering a 1:1 Han world without labels and comparing a label-area pixel
    const c = document.createElement('canvas'); c.width = 1600; c.height = 900;
    const g = c.getContext('2d');
    const rig = buildRig(worldStart(0) + 4.2);
    drawHan(g, rig, worldStart(0) + 4.2, 4.2, false);
    const px = g.getImageData(70, 55, 1, 1).data;
    return { pixelAtLabelCorner: [px[0], px[1], px[2]] };
  });
  console.log('thumbnail label suppression sample', labelInfo);

  // 6) audio metadata
  const audioMeta = await page.evaluate(() => {
    if (!AUD.events.length) buildAudioEvents();
    return {
      total: AUD.events.length,
      crosses: BOUNDS.map(b => [b, AUD.events.filter(e => e.abs) ]),
      hitCheck: BOUNDS.every(b => AUD.events.some(e => e.inst === 'woodblock' && Math.abs(e.t - b) < 1e-6) && AUD.events.some(e => e.inst === 'bell' && Math.abs(e.t - b) < 1e-6)),
      instruments: [...new Set(AUD.events.map(e => e.inst))]
    };
  });
  console.log('audio meta', audioMeta);
  console.log('requests', [...new Set(reqs)]);
  console.log('errors', errs.slice(0, 6));
  console.log('warnings', warns.slice(0, 3));
  await browser.close();
})();
