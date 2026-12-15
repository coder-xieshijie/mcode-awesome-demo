/* verify.mjs — live page + capture mode + deliverable constraints
   run: node verify.mjs  (from tools/) */
import { chromium } from 'playwright-core';
import path from 'node:path';
import fs from 'node:fs';
import { spawnSync } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const url = pathToFileURL(path.join(root, 'index.html')).href;
const checks = [];
const ok = (name, pass, info = '') => { checks.push({ name, pass, info }); console.log((pass ? 'PASS' : 'FAIL') + '  ' + name + (info ? '  — ' + info : '')); };
const near = (a, b, eps) => Math.abs(a - b) <= eps;

// ---- deliverable files ----
const mp4 = path.join(root, 'docs', 'demo.mp4');
const gif = path.join(root, 'docs', 'preview.gif');
const mp4Size = fs.statSync(mp4).size, gifSize = fs.statSync(gif).size;
ok('demo.mp4 under 20 MB', mp4Size < 20 * 1024 * 1024, (mp4Size / 1048576).toFixed(2) + ' MiB');
ok('preview.gif under 5 MB', gifSize < 5 * 1024 * 1024, (gifSize / 1048576).toFixed(2) + ' MiB');
const probe = JSON.parse(spawnSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration,size,bit_rate:stream=codec_name,codec_type,width,height,r_frame_rate,pix_fmt,channels,sample_rate', '-of', 'json', mp4], { encoding: 'utf8' }).stdout);
const v = probe.streams.find(s => s.codec_type === 'video'), a = probe.streams.find(s => s.codec_type === 'audio');
ok('video 1920x1080 24fps h264', v.width === 1920 && v.height === 1080 && v.r_frame_rate === '24/1' && v.codec_name === 'h264' && v.pix_fmt === 'yuv420p', v.width + 'x' + v.height + ' ' + v.r_frame_rate + ' ' + v.codec_name);
ok('audio aac stereo 48 kHz', a && a.codec_name === 'aac' && a.channels === 2 && a.sample_rate === '48000', a ? a.codec_name + ' ' + a.channels + 'ch ' + a.sample_rate : 'missing');
ok('duration 18.0 s', near(parseFloat(probe.format.duration), 18.0, 0.03), parseFloat(probe.format.duration).toFixed(3) + ' s');
const dec = spawnSync('ffmpeg', ['-v', 'error', '-i', mp4, '-f', 'null', '-'], { encoding: 'utf8' });
ok('full decode without errors', dec.status === 0 && !dec.stderr.trim(), dec.stderr.trim().slice(0, 120));

const browser = await chromium.launch({ channel: 'chrome', headless: true, args: ['--autoplay-policy=no-user-gesture-required'] });

// ---- live page ----
{
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  const errs = [];
  page.on('pageerror', e => errs.push(String(e)));
  page.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  await page.goto(url, { waitUntil: 'load' });
  await page.waitForFunction('window.__ready === true', null, { timeout: 30000 });
  await page.waitForTimeout(600);
  const t0 = await page.evaluate(() => parseFloat(document.getElementById('tCur').textContent));
  await page.waitForTimeout(800);
  const t1 = await page.evaluate(() => parseFloat(document.getElementById('tCur').textContent));
  ok('muted autoplay advances', t1 > t0 + 0.4, t0.toFixed(2) + ' → ' + t1.toFixed(2));
  const s0 = await page.evaluate(() => window.__audioState());
  ok('embedded audio decodes (18 s)', near(s0.duration, 18, 0.1) && s0.readyState >= 2, 'duration=' + s0.duration + ' ready=' + s0.readyState);
  await page.click('#startChip');
  await page.waitForTimeout(1500);
  const [tA, aA] = await page.evaluate(() => [parseFloat(document.getElementById('tCur').textContent), window.__audioState()]);
  ok('click starts sound and restarts from 0', aA.soundOn && !aA.paused && aA.currentTime > 0.8, 'audio=' + aA.currentTime.toFixed(2) + ' film=' + tA.toFixed(2));
  ok('film clock follows audio clock', near(tA, aA.currentTime, 0.12), 'Δ=' + (tA - aA.currentTime).toFixed(3));
  // seek via scrub
  await page.evaluate(() => { const s = document.getElementById('scrub'); s.value = '13.2'; s.dispatchEvent(new Event('input', { bubbles: true })); });
  await page.waitForTimeout(500);
  const tB = await page.evaluate(() => parseFloat(document.getElementById('tCur').textContent));
  ok('scrub seek to 13.2 s', near(tB, 13.7, 0.4), 'film=' + tB.toFixed(2));
  // chapter jump 6
  await page.click('.chap:nth-child(6)');
  await page.waitForTimeout(400);
  const tC = await page.evaluate(() => parseFloat(document.getElementById('tCur').textContent));
  ok('chapter 6 jumps to 15.0 s+', tC >= 15.0 && tC < 16.2, 'film=' + tC.toFixed(2));
  // loop wrap
  await page.evaluate(() => { const s = document.getElementById('scrub'); s.value = '17.75'; s.dispatchEvent(new Event('input', { bubbles: true })); });
  await page.waitForTimeout(900);
  const tD = await page.evaluate(() => parseFloat(document.getElementById('tCur').textContent));
  ok('loops back to start after 18 s', tD < 1.6, 'film=' + tD.toFixed(2));
  // pause
  await page.click('#btnPlay');
  await page.waitForTimeout(300);
  const tE = await page.evaluate(() => parseFloat(document.getElementById('tCur').textContent));
  await page.waitForTimeout(400);
  const tF = await page.evaluate(() => parseFloat(document.getElementById('tCur').textContent));
  ok('pause freezes film clock', near(tE, tF, 0.02), tE.toFixed(2) + ' → ' + tF.toFixed(2));
  ok('no console / page errors (live)', errs.length === 0, errs.slice(0, 2).join(' | '));
  await page.close();
}

// ---- capture mode ----
{
  const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } });
  const errs = [];
  page.on('pageerror', e => errs.push(String(e)));
  await page.goto(url + '?capture=1', { waitUntil: 'load' });
  await page.waitForFunction('window.__ready === true', null, { timeout: 30000 });
  const hidden = await page.evaluate(() => getComputedStyle(document.querySelector('.topbar')).display === 'none' && getComputedStyle(document.querySelector('.transport')).display === 'none');
  ok('capture mode hides chrome', hidden);
  const dims = await page.evaluate(() => { window.__render(16.7); const c = document.getElementById('film'); return { w: c.width, h: c.height, cw: c.clientWidth, ch: c.clientHeight, errs: window.__errors.length }; });
  ok('capture canvas 1920x1080 full-bleed', dims.w === 1920 && dims.h === 1080 && dims.cw === 1920 && dims.ch === 1080 && dims.errs === 0, JSON.stringify(dims));
  for (const t of [0.5, 2.9, 3.2, 5.9, 6.8, 9.4, 11.9, 12.2, 14.9, 15.4, 16.6, 17.9]) {
    const e = await page.evaluate(tt => { window.__render(tt); return window.__errors.length; }, t);
    if (e > 0) { ok('render t=' + t, false); }
  }
  ok('all timeline probes render with zero errors', (await page.evaluate(() => window.__errors.length)) === 0, 'errs=' + (await page.evaluate(() => window.__errors.length)));
  ok('no page errors (capture)', errs.length === 0, errs.slice(0, 2).join(' | '));
  await page.close();
}
await browser.close();
const failed = checks.filter(c => !c.pass);
console.log('\n' + (checks.length - failed.length) + '/' + checks.length + ' checks passed');
process.exit(failed.length ? 1 : 0);
