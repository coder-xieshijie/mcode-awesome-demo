const { chromium } = require('playwright-core');
const path = require('path'); const fs = require('fs');
(async () => {
  const browser = await chromium.launch({ channel: 'chrome', headless: true });
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 1 });
  const errs = [], reqs = [];
  page.on('pageerror', e => errs.push(String(e).slice(0, 500)));
  page.on('console', m => { if (m.type() === 'error') errs.push(m.text().slice(0, 300)); });
  page.on('request', r => { if (!r.url().startsWith('file://')) reqs.push(r.url()); });
  await page.goto('file://' + path.resolve(__dirname, '..', 'index.html') + '?capture=1&t=0', { waitUntil: 'load' });
  await page.waitForFunction('window.__ready === true', null, { timeout: 30000 });
  const res = await page.evaluate(() => {
    const out = {};
    const rig = buildRig(20);
    out.rig = { nodes: rig.nodes.length, legs: rig.legs.length, clawsPerLeg: rig.legs.map(l => l.claws.length), whiskers: rig.whiskers.length, mane: rig.mane.length, tail: rig.tail.length, fins: rig.fins.length, antlerBeamsNear: rig.antlerNear.length, antlerBeamsFar: rig.antlerFar.length, beard: rig.beard.length };
    out.timeline = window.__timeline;
    /* Song camera must be identity through both seam windows (including a 1/12 s quantisation step) */
    const seamLts = [-0.32, -0.1, 0, 0.32, 7.2 - 0.32, 7.2 - 0.24, 7.2 - 0.1, 7.2, 7.45];
    out.songSeamIdentity = seamLts.every(lt => { const c = songCam(lt); return c.z === 1 && c.b === 0 && c.mist === 0 && c.detail === 1; });
    out.songSmall = +(songCam(1.1).z).toFixed(3);
    out.songReveal = +(songCam(5.4).z).toFixed(3);
    /* frame hash helper */
    const hashCanvas = () => { const d = FILM_CANVAS.toDataURL('image/png'); let h = 2166136261; for (let i = 0; i < d.length; i += 7) { h ^= d.charCodeAt(i); h = Math.imul(h, 16777619); } return (h >>> 0).toString(16); };
    const H = t => { window.__render(t); return hashCanvas(); };
    /* six worlds are distinct frames */
    const worldT = [3.0, 11.2, 18.52, 25.2, 32.4, 41.2];
    const hs = worldT.map(H);
    out.worldHashes = hs; out.worldsDistinct = new Set(hs).size === 6;
    /* paper-cut world: 12 fps stepping (two times in one 1/12 s bucket are pixel-identical; next bucket differs) */
    const pA = H(18.52), pB = H(18.58), pC = H(18.62);
    out.paper12 = { sameBucketIdentical: pA === pB, nextBucketDiffers: pA !== pC, bucketTimes: [18.52, 18.58, 18.62] };
    /* a second 12 fps bucket check deep inside the paper-cut world */
    const pS1 = H(20.04), pS2 = H(20.06), pS3 = H(20.10);
    out.paper12b = { sameBucketIdentical: pS1 === pS2, nextBucketDiffers: pS1 !== pS3 };
    /* title, worlds and gallery all render distinct states */
    out.sections = { title: H(0.45), reveal: H(1.12), seam82: H(8.2), seam154: H(15.4), seam226: H(22.6), seam298: H(29.8), seam370: H(37.0), galleryA: H(44.5), galleryB: H(48.0) };
    /* pixel HUD state and collected flag derived from time */
    out.collectT = COLLECT_T; out.upEarlier = H(41.7) !== H(42.3);
    return out;
  });
  res.errors = errs.slice(0, 5); res.requests = reqs;
  fs.writeFileSync(path.resolve(__dirname, '..', 'out', 'verify_result.json'), JSON.stringify(res, null, 2));
  const fails = [];
  if (res.rig.nodes !== 48 || res.rig.legs !== 4 || !res.rig.clawsPerLeg.every(n => n === 4) || res.rig.whiskers !== 2 || res.rig.mane !== 7) fails.push('rig anatomy');
  if (!res.songSeamIdentity) fails.push('song seam identity');
  if (!res.worldsDistinct) fails.push('world distinctness');
  if (!(res.paper12.sameBucketIdentical && res.paper12.nextBucketDiffers)) fails.push('paper 12fps');
  if (!(res.paper12b.sameBucketIdentical && res.paper12b.nextBucketDiffers)) fails.push('paper 12fps (second bucket)');
  if (res.errors.length) fails.push('console errors');
  if (res.requests.length) fails.push('network requests');
  console.log(JSON.stringify({ fails, rig: res.rig, songSmall: res.songSmall, songReveal: res.songReveal, paper12: res.paper12, paper12b: res.paper12b, worldsDistinct: res.worldsDistinct, errors: res.errors, requests: res.requests }, null, 1));
  await browser.close();
  process.exit(fails.length ? 1 : 0);
})();
