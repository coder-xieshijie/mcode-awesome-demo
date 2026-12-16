const path = require('path');
const fs = require('fs');
const { chromium } = require('playwright-core');
const ROOT = path.resolve(__dirname, '..');
const FILE = 'file://' + path.join(ROOT, 'index.html');

async function installCursor(page) {
  await page.evaluate(() => {
    const c = document.createElement('div');
    c.id = '__demo_cursor';
    c.style.cssText = 'position:fixed;left:-50px;top:-50px;width:20px;height:20px;margin:-10px 0 0 -10px;border:2.5px solid #cf321c;background:rgba(255,248,232,.92);border-radius:50%;z-index:2147483647;pointer-events:none;box-shadow:0 2px 6px rgba(0,0,0,.35)';
    document.body.appendChild(c);
    window.addEventListener('mousemove', e => {
      c.style.left = e.clientX + 'px';
      c.style.top = e.clientY + 'px';
    }, true);
  });
}

function makeDriver(page) {
  const t0 = Date.now();
  const now = () => (Date.now() - t0) / 1000;
  const hold = async (sec) => { const d = sec * 1000 - (Date.now() - t0); if (d > 0) await page.waitForTimeout(d); };
  const wait = (ms) => page.waitForTimeout(ms);
  async function scrollToY(y, dur, offset) {
    await page.evaluate(({ y, dur, offset }) => new Promise(res => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const target = Math.max(0, Math.min(max, y - offset));
      const start = window.scrollY, t = performance.now();
      function step(ts) {
        const p = Math.min(1, (ts - t) / dur);
        const e = p < .5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
        window.scrollTo({ top: start + (target - start) * e, left: 0, behavior: 'instant' });
        if (p < 1) requestAnimationFrame(step); else res();
      }
      requestAnimationFrame(step);
    }), { y, dur, offset });
  }
  async function scrollToSel(sel, dur, offset, nth) {
    const y = await page.evaluate(({ sel, nth }) => {
      const el = document.querySelectorAll(sel)[nth || 0];
      if (!el) throw new Error('missing ' + sel);
      return el.getBoundingClientRect().top + window.scrollY;
    }, { sel, nth: nth || 0 });
    await scrollToY(y, dur, offset || 0);
  }
  async function glide(sel, nth) {
    const box = await page.locator(sel).nth(nth || 0).boundingBox();
    if (!box) throw new Error('no box for ' + sel);
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2, { steps: 20 });
    await wait(140);
    return box;
  }
  async function click(sel, nth) {
    const box = await glide(sel, nth);
    await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
  }
  return { hold, wait, scrollToY, scrollToSel, glide, click, now };
}
module.exports = { FILE, installCursor, makeDriver };
