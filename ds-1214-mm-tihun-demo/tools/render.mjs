// 逐帧渲染成片：浏览器按 1/30 秒推进，JPEG 帧直接管道给 FFmpeg，再与 out/score.wav 合成。
// 用法：node tools/audio.mjs out/score.wav    # 先离线合成配乐（约 40–60 秒）
//       node tools/render.mjs docs/demo.mp4   # 逐帧渲染 1800 帧并合成（约 5–8 分钟）
// 环境变量：START / COUNT（只渲染一段，无音轨）、CRF（默认 21）、QUALITY（默认 94）、AUDIO（音轨路径）
import { startServer, openApp, renderAt, ROOT } from './lib.mjs';
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { once } from 'node:events';

const out = path.resolve(process.argv[2] || path.join(ROOT, 'docs', 'demo.mp4'));
const audio = path.resolve(process.env.AUDIO || path.join(ROOT, 'out', 'score.wav'));
const FPS = 30, TOTAL = 1800;
const START = +(process.env.START || 0), COUNT = +(process.env.COUNT || TOTAL);
const f0 = Math.round(START * FPS), f1 = Math.min(TOTAL, f0 + Math.round(COUNT * FPS));
const withAudio = f0 === 0 && f1 === TOTAL && fs.existsSync(audio);
const crf = process.env.CRF || '23', quality = +(process.env.QUALITY || 94);
fs.mkdirSync(path.dirname(out), { recursive: true });

const server = await startServer(0);
const { browser, page, errors } = await openApp(server, 0);
const args = ['-v', 'error', '-y', '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'mjpeg', '-i', '-'];
if (withAudio) args.push('-i', audio);
args.push('-c:v', 'libx264', '-preset', 'slow', '-crf', String(crf), '-pix_fmt', 'yuv420p', '-r', String(FPS));
if (withAudio) args.push('-c:a', 'aac', '-b:a', '192k', '-ar', '48000', '-shortest');
args.push('-movflags', '+faststart', out);
const ff = spawn('ffmpeg', args, { stdio: ['pipe', 'inherit', 'inherit'] });
const closed = new Promise((res, rej) => ff.on('close', (c) => c === 0 ? res() : rej(new Error('ffmpeg exit ' + c))));
const t0 = Date.now();
for (let f = f0; f < f1; f++) {
  await renderAt(page, f / FPS);
  const buf = await page.screenshot({ type: 'jpeg', quality });
  if (!ff.stdin.write(buf)) await once(ff.stdin, 'drain');
  if ((f - f0) % 120 === 119) console.log('frame', f + 1, '/', f1, ((Date.now() - t0) / 1000).toFixed(1) + 's');
}
ff.stdin.end();
await closed;
const runtime = await page.evaluate(() => ({ errors: window.__errors ? window.__errors() : [], scenes: window.__meta ? window.__meta().scenes.length : 0 }));
console.log(JSON.stringify({ out: path.relative(ROOT, out), frames: f1 - f0, withAudio, crf, bytes: fs.statSync(out).size, seconds: +((Date.now() - t0) / 1000).toFixed(1), pageErrors: errors.slice(0, 5), runtimeErrors: runtime.errors, scenes: runtime.scenes }));
await browser.close(); await server.close();
if (errors.length || runtime.errors.length) process.exitCode = 1;
