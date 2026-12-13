// 录制演示视频：无头 Chrome 按 1/30 秒逐帧推进影片，PNG 帧直接管道给 FFmpeg，再与离线渲染的配乐合成。
// 用法：node tools/record.js [输出 mp4]
// 环境变量：FROM / TO（秒，只录一段时不带音轨）、CRF（默认 26）、AUDIO（配乐 wav，默认 out/audio.wav）
const { chromium } = require('playwright-core');
const { spawn } = require('child_process');
const fs = require('fs');
const path = require('path');

(async () => {
  const root = path.resolve(__dirname, '..');
  const out = path.resolve(process.argv[2] || path.join(root, 'docs', 'demo.mp4'));
  const audio = path.resolve(process.env.AUDIO || path.join(root, 'out', 'audio.wav'));
  const crf = process.env.CRF || '26';
  fs.mkdirSync(path.dirname(out), { recursive: true });
  const browser = await chromium.launch({ channel: 'chrome', headless: true });
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 1 });
  const logs = [], requests = [];
  page.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') logs.push(m.type() + ': ' + m.text()); });
  page.on('pageerror', e => logs.push('pageerror: ' + (e.stack || e)));
  page.on('request', r => requests.push(r.url()));
  const t0 = Date.now();
  await page.goto('file://' + path.join(root, 'index.html') + '?capture');
  await page.waitForFunction('window.__film && (window.__film.ready || window.__film.failed)', null, { timeout: 120000 });
  const info = await page.evaluate(() => ({ W: __film.W, H: __film.H, FPS: __film.FPS, TOTAL: __film.TOTAL, failed: __film.failed || null }));
  if (info.failed) throw new Error('page failed: ' + info.failed);
  const from = +(process.env.FROM || 0), to = +(process.env.TO || info.TOTAL);
  const f0 = Math.round(from * info.FPS), f1 = Math.round(to * info.FPS);
  const withAudio = from === 0 && to === info.TOTAL && fs.existsSync(audio);
  const args = ['-v', 'error', '-y', '-f', 'image2pipe', '-framerate', String(info.FPS), '-c:v', 'png', '-i', '-'];
  if (withAudio) args.push('-i', audio, '-c:a', 'aac', '-b:a', '160k', '-shortest');
  args.push('-c:v', 'libx264', '-preset', 'slow', '-crf', crf, '-pix_fmt', 'yuv420p', '-movflags', '+faststart', '-r', String(info.FPS), out);
  const ff = spawn('ffmpeg', args, { stdio: ['pipe', 'inherit', 'inherit'] });
  const done = new Promise((res, rej) => ff.on('close', c => c === 0 ? res() : rej(new Error('ffmpeg exit ' + c))));
  let slow = 0, worst = 0;
  for (let f = f0; f < f1; f++) {
    const t1 = Date.now();
    const url = await page.evaluate(T => window.__film.frame(T, 'image/png'), f / info.FPS);
    const buf = Buffer.from(url.slice(url.indexOf(',') + 1), 'base64');
    if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r));
    const ms = Date.now() - t1; if (ms > 400) slow++; worst = Math.max(worst, ms);
    if ((f - f0) % 300 === 299) console.log('frame', f + 1, '/', f1, 'elapsed', ((Date.now() - t0) / 1000).toFixed(0) + 's');
  }
  ff.stdin.end();
  await done;
  const errs = await page.evaluate(() => window.__film.errors.slice());
  console.log(JSON.stringify({ out: path.relative(process.cwd(), out), frames: f1 - f0, withAudio, crf, bakeAndRenderSec: +((Date.now() - t0) / 1000).toFixed(1), slowFrames: slow, worstFrameMs: worst, logs, errs, requests: requests.map(u => u.replace(/^file:\/\/.*\/m4-tihun-demo\//, '')) }));
  await browser.close();
})().catch(e => { console.error('FAILED', e); process.exit(1); });
