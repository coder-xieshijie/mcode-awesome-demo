// 逐帧渲染整部片子：无头 Chrome 按 1/30 秒推进，JPEG 帧经管道送入 FFmpeg，与 out/score.wav 合成。
// 用法（先在 demo 目录运行 python3 -m http.server 8791 --bind 127.0.0.1）：
//   node audio.mjs ../out/score.wav
//   node render.mjs ../docs/demo.mp4
// 环境变量：START / COUNT（只渲染一段，不带音轨）、CRF（默认 22）、QUALITY（默认 92）
import { chromium } from 'playwright-core';
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { once } from 'node:events';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const out = path.resolve(process.argv[2] || path.join(root, 'docs', 'demo.mp4'));
const audio = path.resolve(process.env.AUDIO || path.join(root, 'out', 'score.wav'));
const FPS = 30, TOTAL = 1800;
const START = +(process.env.START || 0);
const COUNT = +(process.env.COUNT || TOTAL);
const f0 = Math.round(START * FPS), f1 = Math.min(TOTAL, f0 + Math.round(COUNT * FPS));
const withAudio = f0 === 0 && f1 === TOTAL && fs.existsSync(audio);
const crf = process.env.CRF || '22';
const quality = +(process.env.QUALITY || 92);
fs.mkdirSync(path.dirname(out), { recursive: true });

const browser = await chromium.launch({ channel: 'chrome', headless: true });
const page = await browser.newPage({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 1 });
const errs = [];
page.on('pageerror', (e) => errs.push(String(e.stack || e).slice(0, 600)));
page.on('console', (m) => { if (m.type() === 'error' && !/favicon/.test(m.text())) errs.push(m.text().slice(0, 300)); });
await page.goto('http://127.0.0.1:8791/?capture=1&t=0', { waitUntil: 'load' });
await page.waitForFunction('window.__ready === true', { timeout: 30000 });

const args = ['-v', 'error', '-y', '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'mjpeg', '-i', '-'];
if (withAudio) args.push('-i', audio);
args.push('-c:v', 'libx264', '-preset', 'slow', '-crf', String(crf), '-pix_fmt', 'yuv420p', '-r', String(FPS));
if (withAudio) args.push('-c:a', 'aac', '-b:a', '192k', '-shortest');
args.push('-movflags', '+faststart', out);
const ff = spawn('ffmpeg', args, { stdio: ['pipe', 'inherit', 'inherit'] });
const closed = new Promise((resolve, reject) => ff.on('close', (c) => (c === 0 ? resolve() : reject(new Error('ffmpeg exit ' + c)))));
const t0 = Date.now();
for (let f = f0; f < f1; f++) {
  await page.evaluate((t) => window.__render(t), f / FPS);
  await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
  const buf = await page.screenshot({ type: 'jpeg', quality });
  if (!ff.stdin.write(buf)) await once(ff.stdin, 'drain');
  if ((f - f0) % 90 === 89) console.log('frame', f + 1, '/', f1, ((Date.now() - t0) / 1000).toFixed(1) + 's');
}
ff.stdin.end();
await closed;
const info = await page.evaluate(() => ({ scenes: T.scenes.length, errors: T.errors.slice() }));
console.log(JSON.stringify({ out: path.relative(process.cwd(), out), frames: f1 - f0, withAudio, crf, seconds: +((Date.now() - t0) / 1000).toFixed(1), errs, runtimeErrors: info.errors, scenes: info.scenes }));
await browser.close();
