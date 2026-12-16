import { chromium } from 'playwright-core';
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const out = process.argv[2] || 'docs/demo.mp4';
const fps = 30, duration = 51.5, totalFrames = Math.round(fps * duration);
const audio = fs.existsSync('out/score.wav') ? 'out/score.wav' : null;
const browser = await chromium.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: true, args: ['--allow-file-access-from-files'] });
const page = await browser.newPage({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 1 });
page.on('pageerror', e => console.log('[pageerror]', e.message));
await page.goto(pathToFileURL(path.resolve('index.html')).href + '?capture=1');
await page.waitForFunction('window.__LOONG_READY__ === true', null, { timeout: 30000 });
const client = await page.context().newCDPSession(page);

const vf = '[0:v]scale=in_color_matrix=auto:out_color_matrix=bt709:out_range=tv,format=yuv420p[v]';
const args = ['-y', '-hide_banner', '-loglevel', 'error', '-f', 'image2pipe', '-vcodec', 'mjpeg', '-framerate', String(fps), '-i', '-'];
if (audio) {
  args.push('-i', audio, '-filter_complex', vf + ';[1:a]loudnorm=I=-16:TP=-1.5:LRA=11,aresample=48000,afade=t=out:st=50.6:d=0.9[a]', '-map', '[v]', '-map', '[a]');
} else {
  args.push('-filter_complex', vf, '-map', '[v]');
}
args.push('-c:v', 'libx264', '-preset', 'medium', '-crf', '22', '-pix_fmt', 'yuv420p',
  '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-movflags', '+faststart');
if (audio) args.push('-c:a', 'aac', '-b:a', '192k', '-ar', '48000');
args.push('-t', String(duration), '-shortest', out);
const ff = spawn('ffmpeg', args, { stdio: ['pipe', 'inherit', 'inherit'] });
ff.stdin.on('error', e => console.log('ffmpeg stdin', e.message));
const ffDone = new Promise((res, rej) => { ff.on('close', code => code === 0 ? res() : rej(new Error('ffmpeg exit ' + code))); });

const t0 = Date.now();
for (let i = 0; i < totalFrames; i++) {
  const t = i / fps;
  await page.evaluate(t => window.__loong.renderAt(t), t);
  const shot = await client.send('Page.captureScreenshot', { format: 'jpeg', quality: 95, fromSurface: true });
  const buf = Buffer.from(shot.data, 'base64');
  if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r));
  if (i % 150 === 0) console.log('frame', i, '/', totalFrames, 't=' + t.toFixed(2), 'elapsed', ((Date.now() - t0) / 1000).toFixed(0) + 's');
}
ff.stdin.end();
await ffDone;
await browser.close();
console.log('rendered', out, 'frames', totalFrames, 'in', ((Date.now() - t0) / 1000).toFixed(1) + 's', 'size', (fs.statSync(out).size / 1048576).toFixed(2) + ' MB');
