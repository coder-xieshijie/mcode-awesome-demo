// 离线渲染配乐并写成 WAV，同时统计每一段的响度（用于校准各段增益）。
// 用法：node tools/audio.js [输出 wav]      环境变量 SR=48000
const { chromium } = require('playwright-core');
const fs = require('fs');
const path = require('path');

(async () => {
  const out = path.resolve(process.argv[2] || path.join(__dirname, '..', 'out', 'audio.wav'));
  const sr = +(process.env.SR || 48000);
  fs.mkdirSync(path.dirname(out), { recursive: true });
  const browser = await chromium.launch({ channel: 'chrome', headless: true });
  const page = await browser.newPage();
  const logs = [];
  page.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') logs.push(m.text()); });
  page.on('pageerror', e => logs.push('pageerror: ' + (e.stack || e)));
  await page.goto('file://' + path.resolve(__dirname, '..', 'index.html') + '?capture&only=none');
  await page.waitForFunction('window.__film && (window.__film.ready || window.__film.failed)', null, { timeout: 60000 });
  const t0 = Date.now();
  const info = await page.evaluate(sr => window.FilmAudio.renderOffline(sr), sr);
  const parts = [];
  for (const c of info.chunks) parts.push(Buffer.from(c, 'base64'));
  const pcm = Buffer.concat(parts), n = pcm.length / 4;
  const h = Buffer.alloc(44);
  h.write('RIFF', 0); h.writeUInt32LE(36 + pcm.length, 4); h.write('WAVEfmt ', 8); h.writeUInt32LE(16, 16); h.writeUInt16LE(1, 20); h.writeUInt16LE(2, 22);
  h.writeUInt32LE(sr, 24); h.writeUInt32LE(sr * 4, 28); h.writeUInt16LE(4, 32); h.writeUInt16LE(16, 34); h.write('data', 36); h.writeUInt32LE(pcm.length, 40);
  fs.writeFileSync(out, Buffer.concat([h, pcm]));
  const s = new Int16Array(pcm.buffer, pcm.byteOffset, n * 2), scene = 3, per = Math.round(sr * scene), rms = [], peak = [];
  for (let k = 0; k < 20; k++) {
    let sum = 0, pk = 0;
    for (let i = k * per; i < (k + 1) * per && i < n; i++) { const l = s[i * 2] / 32768, r = s[i * 2 + 1] / 32768; sum += l * l + r * r; pk = Math.max(pk, Math.abs(l), Math.abs(r)); }
    rms.push(+(10 * Math.log10(sum / (2 * per) + 1e-12)).toFixed(1)); peak.push(+pk.toFixed(2));
  }
  console.log(JSON.stringify({ out: path.relative(process.cwd(), out), seconds: +(n / sr).toFixed(2), events: info.events, rawPeak: +info.peak.toFixed(3), renderMs: Date.now() - t0, rmsDb: rms, peak, logs }));
  await browser.close();
})().catch(e => { console.error('FAILED', e); process.exit(1); });
