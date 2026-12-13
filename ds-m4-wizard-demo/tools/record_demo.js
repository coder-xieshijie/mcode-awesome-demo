// Renders one PNG per frame by seeking the page clock: ?t= is deterministic, so
// the mp4 is reproducible frame for frame. 30 fps, 27 s = exactly five 5.4 s loops.
const { chromium } = require('playwright-core');
const path = require('path');
const fs = require('fs');

const ROOT = path.resolve(__dirname, '..');
const OUT = path.join(ROOT, 'out', 'video');
const FPS = 30;
const SECONDS = 27;

(async () => {
  fs.rmSync(OUT, { recursive: true, force: true });
  fs.mkdirSync(OUT, { recursive: true });
  const browser = await chromium.launch({
    executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    headless: true,
  });
  // 1280x960 is exactly 10x the 128x96 grid: no letterbox at all in the video.
  const page = await browser.newPage({ viewport: { width: 1280, height: 960 }, deviceScaleFactor: 1 });
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  // ?t=0 boots the page in frozen mode, so the rAF loop never runs and every
  // seek() paints exactly one frame on screen when the screenshot is taken.
  await page.goto('file://' + path.join(ROOT, 'index.html') + '?t=0');
  await page.waitForTimeout(300);

  const total = FPS * SECONDS;
  for (let i = 0; i < total; i++) {
    await page.evaluate((t) => window.__wizard.seek(t), i / FPS);
    await page.screenshot({ path: path.join(OUT, 'f' + String(i).padStart(5, '0') + '.png') });
    if (i % 90 === 0) process.stdout.write('frame ' + i + '/' + total + '\n');
  }
  console.log('done', total, 'frames,', errors.length, 'errors');
  await browser.close();
})();
