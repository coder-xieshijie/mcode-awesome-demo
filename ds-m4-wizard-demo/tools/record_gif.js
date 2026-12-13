// 640x480 window: 128x96 lands on exactly 5x, so the GIF stays on the pixel grid.
// One full 5.4 s loop starting at the charge, i.e. the GIF loops seamlessly too.
const { chromium } = require('playwright-core');
const path = require('path');
const fs = require('fs');

const ROOT = path.resolve(__dirname, '..');
const OUT = path.join(ROOT, 'out', 'gif');
const FPS = 12;
const START = 1.0;
const SECONDS = 5.4;

(async () => {
  fs.rmSync(OUT, { recursive: true, force: true });
  fs.mkdirSync(OUT, { recursive: true });
  const browser = await chromium.launch({
    executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    headless: true,
  });
  const page = await browser.newPage({ viewport: { width: 640, height: 480 }, deviceScaleFactor: 1 });
  await page.goto('file://' + path.join(ROOT, 'index.html') + '?t=0');
  await page.waitForTimeout(250);

  const total = Math.round(FPS * SECONDS);
  for (let i = 0; i < total; i++) {
    await page.evaluate((t) => window.__wizard.seek(t), START + i / FPS);
    await page.screenshot({ path: path.join(OUT, 'g' + String(i).padStart(3, '0') + '.png') });
  }
  console.log('done', total, 'gif frames');
  await browser.close();
})();
