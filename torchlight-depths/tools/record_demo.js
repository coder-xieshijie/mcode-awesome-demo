
// 录制 TORCHLIGHT DEPTHS 演示素材：接管页面时钟（固定 1/60 秒一帧）、固定 Math.random 种子、
// 用 OfflineAudioContext 离线渲染游戏的 Web Audio 声音，按 30 fps 截图。
// 用法：node tools/record_demo.js [输出目录] [full|test]，输出 frames/*.jpg、frames.jsonl（每帧游戏状态）、audio.wav。
// 第一段从开局录到下到第 2 层后 5 秒（第 44–50 秒用键盘接管），中间快进，第二段从第 3 层录到 Boss 击杀后 4 秒。
const { chromium } = require('playwright-core');
const fs = require('fs');
const path = require('path');
const OUT = path.resolve(process.argv[2] || path.join(__dirname, '..', 'out', 'rec'));
const MODE = process.argv[3] || 'full';          // 'test' = short sample
const AUDIO_SEC = MODE === 'test' ? 20 : 600;
const W = 1280, H = 720, DT = 1000 / 60;

const init = (AUDIO_SEC) => {
  let vnow = 1000;
  window.__vnow = vnow;
  performance.now = () => vnow;
  let rafQ = [], rafId = 0;
  window.requestAnimationFrame = cb => { rafQ.push([++rafId, cb]); return rafId; };
  window.cancelAnimationFrame = id => { rafQ = rafQ.filter(x => x[0] !== id); };
  let timers = [], tid = 0;
  const add = (fn, ms, a, iv) => { timers.push({ id: ++tid, t: vnow + (+ms || 0), fn, a, iv }); return tid; };
  window.setTimeout = (fn, ms, ...a) => add(fn, ms, a, 0);
  window.setInterval = (fn, ms, ...a) => add(fn, ms, a, Math.max(1, +ms || 1));
  window.clearTimeout = window.clearInterval = id => { timers = timers.filter(x => x.id !== id); };
  window.__step = (n, dt) => {
    for (let i = 0; i < n; i++) {
      vnow += dt; window.__vnow = vnow;
      for (;;) {
        timers.sort((a, b) => a.t - b.t);
        if (!timers.length || timers[0].t > vnow) break;
        const x = timers.shift();
        if (x.iv) { x.t += x.iv; timers.push(x); }
        try { if (typeof x.fn === 'function') x.fn(...x.a); } catch (e) { console.error(e); }
      }
      const q = rafQ; rafQ = [];
      for (const [, cb] of q) cb(vnow);
    }
  };
  let s = 20261203;
  Math.random = () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const SR = 48000;
  class VCtx extends OfflineAudioContext {
    constructor() { super(2, SR * AUDIO_SEC, SR); window.__vctx = this; }
    get currentTime() { return (vnow - 1000) / 1000; }
    get state() { return 'running'; }
    resume() { return Promise.resolve(); }
    suspend() { return Promise.resolve(); }
  }
  window.AudioContext = VCtx; window.webkitAudioContext = VCtx;
  window.__renderAudio = async (endSec) => {
    const buf = await window.__vctx.startRendering();
    const n = Math.min(buf.length, Math.round(endSec * SR));
    const L = buf.getChannelData(0), R = buf.getChannelData(1);
    const pcm = new Int16Array(n * 2);
    for (let i = 0; i < n; i++) {
      pcm[2 * i] = Math.max(-1, Math.min(1, L[i])) * 32767;
      pcm[2 * i + 1] = Math.max(-1, Math.min(1, R[i])) * 32767;
    }
    window.__pcm = new Uint8Array(pcm.buffer);
    return window.__pcm.length;
  };
  window.__pcmChunk = (off, len) => {
    const a = window.__pcm.subarray(off, off + len);
    let s = ''; for (let i = 0; i < a.length; i += 0x8000) s += String.fromCharCode.apply(null, a.subarray(i, i + 0x8000));
    return btoa(s);
  };
};

function wavHeader(bytes, sr = 48000, ch = 2) {
  const b = Buffer.alloc(44);
  b.write('RIFF', 0); b.writeUInt32LE(36 + bytes, 4); b.write('WAVE', 8); b.write('fmt ', 12);
  b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20); b.writeUInt16LE(ch, 22); b.writeUInt32LE(sr, 24);
  b.writeUInt32LE(sr * ch * 2, 28); b.writeUInt16LE(ch * 2, 32); b.writeUInt16LE(16, 34); b.write('data', 36); b.writeUInt32LE(bytes, 40);
  return b;
}

(async () => {
  fs.mkdirSync(path.join(OUT, 'frames'), { recursive: true });
  const browser = await chromium.launch({ channel: 'chrome', headless: true, args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] });
  const page = await browser.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: 1 });
  const errors = [];
  page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
  page.on('pageerror', e => errors.push(String(e)));
  await page.addInitScript(init, AUDIO_SEC);
  await page.goto('file://' + path.resolve(__dirname, '..', 'index.html'));
  await page.waitForFunction('window.__td && window.__step');
  const gl = await page.evaluate(() => { const g = document.createElement('canvas').getContext('webgl2'); const e = g.getExtension('WEBGL_debug_renderer_info'); return e ? g.getParameter(e.UNMASKED_RENDERER_WEBGL) : 'n/a'; });
  console.log('renderer', gl);

  const btn = await page.evaluate(() => { const r = document.getElementById('snd').getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2 }; });
  const log = fs.createWriteStream(path.join(OUT, 'frames.jsonl'));
  let frame = 0, step = 0, phase = 'A', t0 = Date.now(), clicked = false;
  const keyPlan = [ // virtual seconds: [t, action, key]
    [44.0, 'down', 'KeyD'], [44.4, 'press', 'Space'], [44.9, 'press', 'Space'], [45.3, 'up', 'KeyD'],
    [45.3, 'down', 'KeyW'], [45.8, 'press', 'Space'], [46.3, 'press', 'Space'], [46.7, 'up', 'KeyW'],
    [46.7, 'down', 'KeyA'], [47.2, 'press', 'Space'], [47.7, 'press', 'Space'], [48.2, 'up', 'KeyA'],
    [48.2, 'down', 'KeyS'], [48.7, 'press', 'Space'], [49.2, 'press', 'Space'], [49.8, 'up', 'KeyS'],
  ];
  let kp = 0, depth2At = null, bossDeadAt = null, maxT = MODE === 'test' ? 8 : 580;
  for (;;) {
    const vt = step * DT / 1000;
    if (!clicked && vt >= 3.0) { await page.mouse.click(btn.x, btn.y); clicked = true; }
    while (kp < keyPlan.length && vt >= keyPlan[kp][0]) {
      const [, act, key] = keyPlan[kp++];
      if (act === 'press') await page.keyboard.press(key); else await page.keyboard[act](key);
    }
    const capture = phase === 'A' || phase === 'C';
    await page.evaluate(([n, dt]) => window.__step(n, dt), [capture ? 2 : 30, DT]);
    step += capture ? 2 : 30;
    const s = await page.evaluate(() => window.__td.state());
    if (capture) {
      const f = path.join(OUT, 'frames', 'f' + String(frame).padStart(5, '0') + '.jpg');
      await page.screenshot({ path: f, type: 'jpeg', quality: 92 });
      log.write(JSON.stringify({ frame, vt: +(step * DT / 1000).toFixed(3), phase, ...s }) + '\n');
      frame++;
    }
    const vt2 = step * DT / 1000;
    if (phase === 'A' && s.depth >= 2) { if (depth2At === null) depth2At = vt2; if (vt2 - depth2At > 5) phase = 'B'; }
    if (phase === 'B' && s.depth >= 3) { phase = 'C'; console.log('phase C at', vt2); }
    if (phase === 'C') {
      if (s.depth >= 4 && bossDeadAt === null) bossDeadAt = vt2;
    }
    if (bossDeadAt !== null && vt2 - bossDeadAt > 4) break;
    if (vt2 >= maxT) break;
    if (frame % 300 === 0 && capture) console.log('frame', frame, 'vt', vt2.toFixed(1), 'depth', s.depth, 'hp', s.hp, 'real', ((Date.now() - t0) / 1000).toFixed(0) + 's');
  }
  log.end();
  const endSec = step * DT / 1000;
  console.log('end vt', endSec.toFixed(2), 'frames', frame, 'real', ((Date.now() - t0) / 1000).toFixed(0) + 's');
  const bytes = await page.evaluate(e => window.__renderAudio(e), endSec);
  const fd = fs.openSync(path.join(OUT, 'audio.wav'), 'w');
  fs.writeSync(fd, wavHeader(bytes));
  for (let off = 0; off < bytes; off += 1 << 20) fs.writeSync(fd, Buffer.from(await page.evaluate(([o, l]) => window.__pcmChunk(o, l), [off, 1 << 20]), 'base64'));
  fs.closeSync(fd);
  console.log('audio bytes', bytes, 'errors', JSON.stringify(errors.slice(0, 10)), 'errorCount', errors.length);
  await browser.close();
})();
