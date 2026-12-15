import { chromium } from 'playwright-core';
import path from 'node:path';
import fs from 'node:fs';
import { spawn } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const outRel = process.argv[2] || 'docs/demo.mp4';
const outFile = path.resolve(root, outRel);
const FPS = +(process.env.FPS || 24), TOTAL = +(process.env.TOTAL || 18.0);
const start = +(process.env.START || 0), count = +(process.env.COUNT || Math.round((TOTAL - start) * FPS));
const CRF = +(process.env.CRF || 18);
const QUALITY = +(process.env.QUALITY || 95);
const VW = +(process.env.VW || 1920), VH = Math.round(VW * 9 / 16);
const AUDIO = path.resolve(root, process.env.AUDIO || 'assets/audio/final-mix.wav');
fs.mkdirSync(path.dirname(outFile), { recursive: true });

const browser = await chromium.launch({ channel: 'chrome', headless: true, args: ['--force-color-profile=srgb', '--disable-lcd-text'] });
const page = await browser.newPage({ viewport: { width: VW, height: VH }, deviceScaleFactor: 1 });
const errs = [];
page.on('pageerror', e => errs.push(String(e).slice(0, 500)));
page.on('console', m => { if (m.type() === 'error') errs.push(m.text().slice(0, 300)); });
const url = pathToFileURL(path.join(root, 'index.html')).href + '?capture=1';
await page.goto(url, { waitUntil: 'load' });
await page.waitForFunction('window.__ready === true', null, { timeout: 30000 });
await page.evaluate(() => document.fonts && document.fonts.ready);
const cdp = await page.context().newCDPSession(page);

const withAudio = start === 0 && count >= Math.round(TOTAL * FPS) && fs.existsSync(AUDIO);
const args = ['-y', '-hide_banner', '-loglevel', 'error',
  '-f', 'image2pipe', '-vcodec', 'mjpeg', '-framerate', String(FPS), '-i', 'pipe:0',
  ...(withAudio ? ['-i', AUDIO] : []),
  '-vf', 'scale=in_color_matrix=bt601:in_range=full:out_color_matrix=bt709:out_range=tv,format=yuv420p',
  '-c:v', 'libx264', '-preset', 'slow', '-crf', String(CRF), '-pix_fmt', 'yuv420p', '-profile:v', 'high', '-level', '4.2',
  '-color_range', 'tv', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709',
  ...(withAudio ? ['-c:a', 'aac', '-b:a', '192k', '-ar', '48000', '-shortest'] : []),
  '-movflags', '+faststart', outFile];
const ff = spawn('ffmpeg', args, { stdio: ['pipe', 'inherit', 'pipe'] });
let ffErr = '';
ff.stderr.on('data', d => { ffErr += d.toString(); });
const ffDone = new Promise((res, rej) => { ff.on('close', c => c === 0 ? res() : rej(new Error('ffmpeg exit ' + c + ': ' + ffErr))); });

const t0 = Date.now();
for (let k = 0; k < count; k++) {
  const fi = Math.round(start * FPS) + k;
  const t = fi / FPS;
  await page.evaluate(async tt => {
    window.__render(tt);
    await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(() => r())));
  }, t);
  const shot = await cdp.send('Page.captureScreenshot', { format: 'jpeg', quality: QUALITY, fromSurface: true });
  const buf = Buffer.from(shot.data, 'base64');
  if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r));
  if (k % 48 === 0 || k === count - 1) console.log('frame', k + 1, '/', count, 't=' + t.toFixed(2), ((Date.now() - t0) / 1000).toFixed(1) + 's', ((Date.now() - t0) / (k + 1)).toFixed(0) + 'ms/frame');
}
ff.stdin.end();
await ffDone;
await browser.close();
if (errs.length) console.log('page errors:', JSON.stringify(errs.slice(0, 5)));
if (withAudio) console.log('muxed audio:', AUDIO);
console.log('wrote', outFile, (fs.statSync(outFile).size / 1024 / 1024).toFixed(2) + ' MB in', ((Date.now() - t0) / 1000).toFixed(1) + 's');
