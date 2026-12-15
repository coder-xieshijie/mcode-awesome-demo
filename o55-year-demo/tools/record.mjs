// 录制约 60 秒的演示视频：滚动浏览全卷 + 三个交互机关 + 判词卡截屏模式。
// 用法：node tools/record.mjs  → out/video/*.webm，随后用 README 里的 ffmpeg 命令转成 docs/demo.mp4 与 docs/preview.gif
import { chromium } from 'playwright-core';
import { mkdirSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import path from 'node:path';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const vdir = path.join(root, 'out', 'video');
mkdirSync(vdir, { recursive: true });
const W = 1440, H = 900;
const browser = await chromium.launch({ channel: 'chrome' });
const ctx = await browser.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 1, recordVideo: { dir: vdir, size: { width: W, height: H } } });
const page = await ctx.newPage();
await page.goto(pathToFileURL(path.join(root, 'index.html')).href, { waitUntil: 'networkidle' });
await page.evaluate(() => document.fonts.ready);
const wait = ms => page.waitForTimeout(ms);
// 平滑滚动到某元素顶部（偏移 off），用时 dur
async function glide(sel, off = 40, dur = 1600) {
  await page.evaluate(async ([sel, off, dur]) => {
    const el = document.querySelector(sel);
    const y0 = scrollY, y1 = el.getBoundingClientRect().top + scrollY - off;
    const t0 = performance.now();
    await new Promise(res => {
      const step = t => { const r = Math.min(1, (t - t0) / dur), e = r < .5 ? 2 * r * r : 1 - Math.pow(-2 * r + 2, 2) / 2;
        scrollTo(0, y0 + (y1 - y0) * e); r < 1 ? requestAnimationFrame(step) : res(); };
      requestAnimationFrame(step);
    });
  }, [sel, off, dur]);
}
async function scrollBy(dy, dur = 1800) {
  await page.evaluate(async ([dy, dur]) => {
    const y0 = scrollY, t0 = performance.now();
    await new Promise(res => { const step = t => { const r = Math.min(1, (t - t0) / dur); scrollTo(0, y0 + dy * (r < .5 ? 2 * r * r : 1 - Math.pow(-2 * r + 2, 2) / 2)); r < 1 ? requestAnimationFrame(step) : res(); }; requestAnimationFrame(step); });
  }, [dy, dur]);
}

await wait(3200);                                   // 刊头
await glide('#v1', 20, 1800); await wait(2600);     // 卷一数据
await scrollBy(560, 1500); await wait(2400);        // 时间分布与模型
await glide('#v2', 20, 1600); await wait(1800);     // 卷二
await scrollBy(700, 2200); await wait(1000);
await glide('#v3', 20, 1600); await wait(1800);     // 卷三
await scrollBy(780, 2000); await wait(1600);
await scrollBy(780, 2000); await wait(1200);
await glide('#v4', 20, 1800); await wait(1200);     // 卷四：翻面
await page.click('#truthSwitch'); await wait(2800);
await page.click('#truthSwitch'); await wait(900);
await page.click('#truthSwitch'); await wait(1400);
await glide('#v5', 20, 1500); await wait(700);      // 卷五：复读机
for (let i = 0; i < 4; i++) { await page.click('#bigBtn'); await wait(2300); }
await glide('#v6', 20, 1500); await wait(800);      // 卷六：驳回
const exc = await page.$$('.exc');
for (const e of exc) { await e.click(); await wait(650); }
await wait(1800);
await glide('#v7', 20, 1600); await wait(2200);     // 卷七
await scrollBy(640, 1800); await wait(1500);
await glide('#share', 120, 1500); await wait(1200); // 判词卡
for (let i = 0; i < 3; i++) { await page.click('#reroll'); await wait(1500); }
await page.click('#shotBtn'); await wait(1600);
await page.click('#shotReroll'); await wait(2000);
await page.click('#shotReroll'); await wait(2400);
await ctx.close();
await browser.close();
console.log('recorded to', vdir);
