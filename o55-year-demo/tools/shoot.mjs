// 用本机 Chrome 打开 index.html，截桌面与手机整页图，并做布局体检：
// 1) 页面横向溢出；2) 文本元素被裁切（scrollWidth > clientWidth）；3) 同一容器内文本块互相重叠。
// 用法：node tools/shoot.mjs   → 输出到 out/
import { chromium } from 'playwright-core';
import { mkdirSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import path from 'node:path';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const url = pathToFileURL(path.join(root, 'index.html')).href;
mkdirSync(path.join(root, 'out'), { recursive: true });

const browser = await chromium.launch({ channel: 'chrome' });
const views = [
  { name: 'desktop', width: 1440, height: 900, dpr: 1 },
  { name: 'tablet', width: 820, height: 1180, dpr: 1 },
  { name: 'mobile', width: 390, height: 844, dpr: 1, mobile: true },
  { name: 'mobile-sm', width: 360, height: 740, dpr: 1, mobile: true },
];
for (const v of views) {
  const ctx = await browser.newContext({ viewport: { width: v.width, height: v.height }, deviceScaleFactor: v.dpr, isMobile: !!v.mobile, hasTouch: !!v.mobile });
  const page = await ctx.newPage();
  const errs = [];
  page.on('pageerror', e => errs.push(String(e)));
  page.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  await page.goto(url, { waitUntil: 'networkidle' });
  await page.evaluate(() => document.fonts.ready);
  // 触发所有入场动画
  await page.evaluate(async () => {
    for (let y = 0; y < document.body.scrollHeight; y += 500) { window.scrollTo(0, y); await new Promise(r => setTimeout(r, 30)); }
    window.scrollTo(0, 0);
    document.querySelectorAll('.rv').forEach(e => e.classList.add('in'));
    document.getElementById('hours').classList.add('on');
  });
  await page.waitForTimeout(1200);
  const report = await page.evaluate(() => {
    const out = { hOverflow: document.documentElement.scrollWidth - innerWidth, clipped: [], overlaps: [] };
    const textEls = [...document.querySelectorAll('h1,h2,h3,p,li,dt,dd,q,cite,.n,.k,.c,.q,.src,.tag,.exhibit,.note,.chip,.btn,.card-stats b,.card-stats span,.famkey li,.week span,.fam div')]
      .filter(e => e.offsetParent && !e.closest('.shot-layer') && !e.closest('.face.back') && !e.closest('.ruling'));
    for (const e of textEls) {
      const cs = getComputedStyle(e);
      if (e.scrollWidth > e.clientWidth + 2 && cs.overflow !== 'visible' ) out.clipped.push(e.className + ' | ' + e.textContent.trim().slice(0, 30));
      const r = e.getBoundingClientRect();
      if (r.right > innerWidth + 1 || r.left < -1) out.clipped.push('OUT ' + e.tagName + '.' + e.className + ' | ' + e.textContent.trim().slice(0, 30) + ` [${Math.round(r.left)},${Math.round(r.right)}]`);
    }
    // 叶子文本块之间的重叠（行内 q 跨行时包围盒天然相交，用 getClientRects 逐行比较）
    const leaves = textEls.filter(e => ![...e.children].some(c => textEls.includes(c)));
    const rects = leaves.flatMap(e => [...e.getClientRects()].map(r => [e, r]));
    for (let i = 0; i < rects.length; i++) for (let j = i + 1; j < rects.length; j++) {
      const [a, ra] = rects[i], [b, rb] = rects[j];
      if (a === b || a.contains(b) || b.contains(a)) continue;
      const ix = Math.min(ra.right, rb.right) - Math.max(ra.left, rb.left);
      const iy = Math.min(ra.bottom, rb.bottom) - Math.max(ra.top, rb.top);
      if (ix > 4 && iy > 4) out.overlaps.push(`${a.tagName}.${a.className}「${a.textContent.trim().slice(0, 14)}」 × ${b.tagName}.${b.className}「${b.textContent.trim().slice(0, 14)}」`);
    }
    out.overlaps = out.overlaps.slice(0, 30);
    out.fonts = [...document.fonts].filter(f => f.status === 'loaded').map(f => f.family).filter((x, i, s) => s.indexOf(x) === i);
    return out;
  });
  console.log(`== ${v.name}`, JSON.stringify({ ...report, errs }, null, 1));
  await page.screenshot({ path: path.join(root, 'out', `${v.name}.png`), fullPage: true });
  // 交互态截图：翻面、驳回、复读机、截屏模式
  if (v.name === 'desktop' || v.name === 'mobile') {
    await page.click('#truthSwitch');
    await page.evaluate(() => document.querySelectorAll('.exc').forEach(e => e.classList.add('on')));
    await page.click('#bigBtn');
    await page.waitForTimeout(2600);
    await page.screenshot({ path: path.join(root, 'out', `${v.name}-interact.png`), fullPage: true });
    const flipOk = await page.evaluate(() => {
      // 背面文字在翻面后是否被裁切
      return [...document.querySelectorAll('.face.back .q,.ruling')].filter(e => e.scrollWidth > e.clientWidth + 2).length;
    });
    console.log('back-face clipped:', flipOk);
    await page.click('#shotBtn');
    await page.waitForTimeout(400);
    await page.screenshot({ path: path.join(root, 'out', `${v.name}-shot.png`) });
  }
  await ctx.close();
}
await browser.close();
