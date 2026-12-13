// 录制成片：逐帧确定性渲染 60 秒，配乐离线渲染后合成 mp4 与预览 gif
// 用法：node tools/record.mjs [--limit N] [--fps 30] [--w 1920] [--h 1080]
import { chromium } from 'playwright-core';
import path from 'node:path';
import fs from 'node:fs';
import { execFileSync } from 'node:child_process';

const args = process.argv.slice(2);
const opt = (k, d) => { const i = args.indexOf('--' + k); return i >= 0 ? args[i + 1] : d; };
const root = path.resolve(import.meta.dirname, '..');
const FPS = +opt('fps', 30), W = +opt('w', 1600), H = +opt('h', 900);
const LIMIT = +opt('limit', 0);
const framesDir = path.join(root, '.work/frames');
fs.rmSync(framesDir, { recursive: true, force: true });
fs.mkdirSync(framesDir, { recursive: true });

const browser = await chromium.launch({ channel: 'chrome', headless: true });
const page = await browser.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: 1 });
const errs = [];
page.on('pageerror', e => errs.push(e.message));
page.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
page.on('request', r => { if (!r.url().startsWith('file:')) errs.push('NET ' + r.url()); });

await page.goto('file://' + path.join(root, 'index.html') + '?capture=1&t=0');
await page.waitForFunction('window.__film && window.__film.ready', null, { timeout: 600000 });
const dur = await page.evaluate(() => window.__film.DURATION);
const total = LIMIT || Math.round(dur * FPS);
const t0 = Date.now();
for (let i = 0; i < total; i++) {
  await page.evaluate((tt) => window.__film.seek(tt), i / FPS);
  const b64 = await page.evaluate(() => document.getElementById('film').toDataURL('image/jpeg', 0.96).slice(23));
  fs.writeFileSync(path.join(framesDir, String(i).padStart(5, '0') + '.jpg'), Buffer.from(b64, 'base64'));
  if (i % 150 === 0) process.stdout.write(`frame ${i}/${total}  ${((Date.now() - t0) / 1000).toFixed(0)}s\n`);
}
console.log('frames', total, 'in', ((Date.now() - t0) / 1000).toFixed(0) + 's');

const b64 = await page.evaluate(() => window.__film.audio(44100));
const wav = path.join(root, '.work/score.wav');
fs.writeFileSync(wav, Buffer.from(b64, 'base64'));
await browser.close();

fs.mkdirSync(path.join(root, 'docs'), { recursive: true });
const mp4 = path.join(root, 'docs/demo.mp4');
execFileSync('ffmpeg', ['-y', '-v', 'error', '-framerate', String(FPS), '-i', path.join(framesDir, '%05d.jpg'),
  '-i', wav, '-c:v', 'libx264', '-preset', 'slow', '-crf', '26', '-maxrate', '2200k', '-bufsize', '4400k', '-pix_fmt', 'yuv420p',
  '-c:a', 'aac', '-b:a', '192k', '-shortest', '-movflags', '+faststart', mp4], { stdio: 'inherit' });

// 预览 gif：第 6–12 秒
const gif = path.join(root, 'docs/preview.gif');
execFileSync('ffmpeg', ['-y', '-v', 'error', '-ss', '4.5', '-t', '6', '-i', mp4,
  '-vf', 'fps=11,scale=512:-1:flags=lanczos,split[s0][s1];[s0]palettegen=max_colors=160[p];[s1][p]paletteuse=dither=bayer',
  gif], { stdio: 'inherit' });

const stat = (f) => (fs.statSync(f).size / 1048576).toFixed(2) + ' MB';
console.log(JSON.stringify({ mp4, mp4Size: stat(mp4), gif, gifSize: stat(gif), errs }, null, 1));
