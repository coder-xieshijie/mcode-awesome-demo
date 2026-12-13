#!/usr/bin/env node
// verify/audit.mjs
//
// Checks index.html without a browser:
//   1. static  - one inline script, no external resources, no smoothing / vector APIs
//   2. dynamic - runs the page script in a vm against a mock Canvas 2D that records every
//                call, then checks integer coordinates, palette purity, the state machine,
//                loop periodicity, integer scaling at several window sizes, and whether
//                the loop allocates
//   3. renders frames from the recorded calls to PNG contact sheets for visual review
//
// usage: node --expose-gc verify/audit.mjs [--no-bench] [--sheet=1,30,100] [--zoom=1,30]
//                                       [--crop=x,y,w,h] [--scale=N] [--cols=N] [--out=name.png]

import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import zlib from 'node:zlib';
import inspector from 'node:inspector';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUT = path.join(ROOT, 'verify', 'out');
fs.mkdirSync(OUT, { recursive: true });
const args = Object.fromEntries(process.argv.slice(2).map((a) => {
  const m = a.match(/^--([^=]+)(?:=(.*))?$/);
  return m ? [m[1], m[2] ?? true] : [a, true];
}));

const LW = 128, LH = 96, STEP = 1000 / 60;
const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const results = [];
const ok = (name, pass, detail = '') => results.push({ name, pass: !!pass, detail });

/* ───────────── 1. static ───────────── */

const scripts = [...html.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/g)];
ok('one inline <script>, no src', scripts.length === 1 && !/<script[^>]+src=/.test(html));
const forbidden = [
  ['network / external resource', /https?:\/\/|<link\b|<img\b|<video\b|<audio\b|<iframe\b|@import|\bimport\s*\(|require\s*\(|fetch\s*\(|XMLHttpRequest|new\s+Image\b|url\s*\(/],
  ['gradients', /Gradient\b/],
  ['shadowBlur / shadowColor', /shadow(Blur|Color)/],
  ['paths, strokes, arcs', /\.arc\s*\(|\.arcTo\s*\(|\.stroke\s*\(|\.fill\s*\(|bezierCurveTo|quadraticCurveTo|ellipse\s*\(/],
  ['transforms', /setTransform|\.rotate\s*\(|\.scale\s*\(|\.translate\s*\(/],
  ['alpha / filters', /globalAlpha|\.filter\b|createPattern/],
  ['Math.random (non-deterministic loop)', /Math\.random/]
];
for (const [name, re] of forbidden) ok('no ' + name, !re.test(html), (html.match(re) || [''])[0]);

const code = scripts[0][1];
const PAL = [...html.match(/const PAL = \[([\s\S]*?)\];/)[1].matchAll(/#[0-9a-fA-F]{6}\b/g)].map((m) => m[0].toLowerCase());
const RGB = PAL.map((h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)]);
const BLEED = +html.match(/const BLEED = (\d+)/)[1];
ok('palette is 24 distinct hex colours', PAL.length === 24 && new Set(PAL).size === 24, PAL.length + ' colours');

/* ───────────── 2. dynamic ───────────── */

function run({ record, probe, w = 1024, h = 768, dpr = 1 }) {
  const palIndex = new Map(PAL.map((c, i) => [c, i]));
  const violations = [];
  const stats = { nonInt: 0, offPalette: 0, usedColors: new Set() };
  const calls = { fill: 0, blit: 0 };
  const canvases = [];

  function ctxFor(canvas) {
    const raw = {
      fillStyle: '#000000',
      imageSmoothingEnabled: true,
      fillRect(x, y, rw, rh) {
        calls.fill++;
        if (!record) return;
        if (!Number.isInteger(x) || !Number.isInteger(y) || !Number.isInteger(rw) || !Number.isInteger(rh)) stats.nonInt++;
        const ci = palIndex.get(this.fillStyle);
        if (ci === undefined) stats.offPalette++; else stats.usedColors.add(ci);
        canvas.log.push(0, x, y, rw, rh, ci === undefined ? -1 : ci);
      },
      drawImage(img, a, b, c, d, e, f, g2, h2) {
        calls.blit++;
        if (!record) return;
        if (c === undefined) {                            // (image, dx, dy)
          if (!Number.isInteger(a) || !Number.isInteger(b)) stats.nonInt++;
          canvas.log.push(1, img.id, 2, a, b);
        } else {                                          // (image, sx, sy, sw, sh, dx, dy, dw, dh)
          if (!Number.isInteger(a) || !Number.isInteger(b) || !Number.isInteger(c) || !Number.isInteger(d) ||
              !Number.isInteger(e) || !Number.isInteger(f) || !Number.isInteger(g2) || !Number.isInteger(h2)) stats.nonInt++;
          canvas.log.push(1, img.id, 8, a, b, c, d, e, f, g2, h2);
        }
      }
    };
    const allowed = new Set(['fillStyle', 'imageSmoothingEnabled', 'fillRect', 'drawImage']);
    return new Proxy(raw, {
      get(t, k) { if (typeof k === 'string' && !allowed.has(k)) violations.push('read ctx.' + k); return t[k]; },
      set(t, k, v) { if (!allowed.has(k)) violations.push('write ctx.' + k); t[k] = v; return true; }
    });
  }
  function makeCanvas() {
    const c = { id: canvases.length, width: 300, height: 150, style: {}, log: [], ctx: null };
    c.ctx = ctxFor(c);
    c.getContext = () => c.ctx;
    canvases.push(c);
    return c;
  }
  const screen = makeCanvas();
  const listeners = {};
  const win = {
    innerWidth: w, innerHeight: h, devicePixelRatio: dpr,
    addEventListener(type, fn) { listeners[type] = fn; }
  };
  const document = {
    getElementById(id) { return id === 'screen' ? screen : null; },
    createElement() { return makeCanvas(); }
  };
  let raf = null;
  const probeLog = [];
  const sandbox = {
    window: win, document, console,
    requestAnimationFrame(cb) { raf = cb; return 1; },
    __probe: probe ? (tick, state, stateTick, pcount) => probeLog.push(tick, state, stateTick, pcount) : undefined
  };
  vm.createContext(sandbox);
  const src = probe ? code.replace('function update() {', 'function update() { __probe(loopTick, state, stateTick, pcount);') : code;
  if (probe && src === code) throw new Error('probe anchor not found');
  vm.runInContext(src, sandbox, { filename: 'wizard.js' });
  return { win, listeners, canvases, calls, violations, stats, probeLog, step(ts) { raf(ts); } };
}

function raster(log, w, h, srcs) {
  const img = new Uint8Array(w * h * 4);
  for (let i = 0; i < log.length;) {
    if (log[i] === 0) {
      const x = log[i + 1], y = log[i + 2], rw = log[i + 3], rh = log[i + 4], c = RGB[log[i + 5]] || [255, 0, 255];
      i += 6;
      for (let yy = Math.max(0, y); yy < Math.min(h, y + rh); yy++) {
        for (let xx = Math.max(0, x); xx < Math.min(w, x + rw); xx++) {
          const o = (yy * w + xx) * 4;
          img[o] = c[0]; img[o + 1] = c[1]; img[o + 2] = c[2]; img[o + 3] = 255;
        }
      }
    } else {
      const id = log[i + 1], n = log[i + 2], a = log.slice(i + 3, i + 3 + n);
      i += 3 + n;
      const src = srcs[id];
      const sx = n === 2 ? 0 : a[0], sy = n === 2 ? 0 : a[1], sw = n === 2 ? src.w : a[2], sh = n === 2 ? src.h : a[3];
      const dx = n === 2 ? a[0] : a[4], dy = n === 2 ? a[1] : a[5], dw = n === 2 ? sw : a[6], dh = n === 2 ? sh : a[7];
      for (let yy = 0; yy < dh; yy++) {
        const Y = dy + yy;
        if (Y < 0 || Y >= h) continue;
        const syy = sy + Math.floor(yy * sh / dh);
        for (let xx = 0; xx < dw; xx++) {
          const X = dx + xx;
          if (X < 0 || X >= w) continue;
          const so = (syy * src.w + sx + Math.floor(xx * sw / dw)) * 4, o = (Y * w + X) * 4;
          img[o] = src.img[so]; img[o + 1] = src.img[so + 1]; img[o + 2] = src.img[so + 2]; img[o + 3] = 255;
        }
      }
    }
  }
  return { w, h, img };
}

function crc32(buf) {
  let crc = 0xffffffff;
  for (let n = 0; n < buf.length; n++) {
    let c = (crc ^ buf[n]) & 0xff;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    crc = (crc >>> 8) ^ c;
  }
  return (crc ^ 0xffffffff) >>> 0;
}
function png(w, h, rgba) {
  const stride = w * 4 + 1, raw = Buffer.alloc(stride * h);
  for (let y = 0; y < h; y++) Buffer.from(rgba.buffer, rgba.byteOffset + y * w * 4, w * 4).copy(raw, y * stride + 1);
  const chunk = (type, data) => {
    const len = Buffer.alloc(4), td = Buffer.concat([Buffer.from(type), data]), crc = Buffer.alloc(4);
    len.writeUInt32BE(data.length); crc.writeUInt32BE(crc32(td));
    return Buffer.concat([len, td, crc]);
  };
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(w, 0); ihdr.writeUInt32BE(h, 4); ihdr[8] = 8; ihdr[9] = 6;
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', ihdr), chunk('IDAT', zlib.deflateSync(raw)), chunk('IEND', Buffer.alloc(0))]);
}
function sheet(frames, scale, cols, gap) {
  const fw = frames[0].w, fh = frames[0].h, rows = Math.ceil(frames.length / cols);
  const W = cols * fw * scale + (cols + 1) * gap, H = rows * fh * scale + (rows + 1) * gap;
  const out = new Uint8Array(W * H * 4);
  for (let i = 0; i < W * H; i++) { out[i * 4] = 48; out[i * 4 + 1] = 48; out[i * 4 + 2] = 56; out[i * 4 + 3] = 255; }
  frames.forEach((f, n) => {
    const ox = gap + (n % cols) * (fw * scale + gap), oy = gap + Math.floor(n / cols) * (fh * scale + gap);
    for (let y = 0; y < fh * scale; y++) {
      for (let x = 0; x < fw * scale; x++) {
        const so = (Math.floor(y / scale) * fw + Math.floor(x / scale)) * 4, o = ((oy + y) * W + ox + x) * 4;
        out[o] = f.img[so]; out[o + 1] = f.img[so + 1]; out[o + 2] = f.img[so + 2]; out[o + 3] = 255;
      }
    }
  });
  return png(W, H, out);
}
function crop(f, x, y, w, h) {
  const img = new Uint8Array(w * h * 4);
  for (let yy = 0; yy < h; yy++) for (let xx = 0; xx < w; xx++) {
    const so = ((y + yy) * f.w + x + xx) * 4, o = (yy * w + xx) * 4;
    img[o] = f.img[so]; img[o + 1] = f.img[so + 1]; img[o + 2] = f.img[so + 2]; img[o + 3] = 255;
  }
  return { w, h, img };
}

/* ── run two full loops, recording everything ── */

const r = run({ record: true, probe: true });
const scr = r.canvases[0], bufC = r.canvases.find((c) => c.width === LW), bgC = r.canvases.find((c) => c.width === LW + BLEED * 2);
const srcs = { [bgC.id]: raster(bgC.log, bgC.width, bgC.height, {}) };

const wantSheet = args.sheet ? String(args.sheet).split(',').map(Number) : [1, 30, 100, 151, 201, 241, 252, 255, 257, 259, 262, 266, 274, 290, 327, 396];
const wantZoom = args.zoom ? String(args.zoom).split(',').map(Number) : [1, 30, 201, 252, 256, 261, 270, 357];
const cropBox = args.crop ? String(args.crop).split(',').map(Number) : [18, 34, 60, 52];
const want = new Set([...wantSheet, ...wantZoom]);
const frames = new Map();
const hash = [], shake = [], fills = [];
let ts = 1000, tick = 0;

function step() {
  const start = bufC.log.length;
  r.step(ts); ts += STEP; tick++;
  const log = bufC.log.slice(start);
  let hsh = 2166136261;
  for (let i = 0; i < log.length; i++) hsh = Math.imul(hsh ^ log[i], 16777619) >>> 0;
  hash.push(hsh);
  let sx = 0, sy = 0, n = 0;
  for (let i = 0; i < log.length;) {
    if (log[i] === 0) { n++; i += 6; }
    else {
      if (log[i + 1] === bgC.id) { sx = log[i + 3] + BLEED; sy = log[i + 4] + BLEED; }
      i += 3 + log[i + 2];
    }
  }
  shake.push([sx, sy]);
  fills.push(n);
  if (want.has(tick)) frames.set(tick, raster(log, LW, LH, srcs));
}

// state machine: state durations come from the source, the probe logs what actually ran
const DUR = html.match(/const DUR = new Int16Array\(\[([^\]]*)\]\)/)[1].split(',').map(Number);
const loopLen = DUR.reduce((a, b) => a + b, 0);
for (let i = 0; i < loopLen * 2 + 8; i++) step();
const probeCount = r.probeLog.length / 4;               // one sample per update, plus the pre-roll sample
const pr = r.probeLog.slice(4), seq = [];               // drop the pre-roll sample (stateTick = -1)
for (let i = 0; i < pr.length; i += 4) {
  if (seq.length && seq[seq.length - 1][0] === pr[i + 1]) seq[seq.length - 1][1]++;
  else seq.push([pr[i + 1], 1]);
}
ok('state machine loops IDLE → CHARGE → CAST → RECOVER → IDLE',
  seq.length >= 8 && seq.slice(0, 8).every((s, i) => s[0] === (i & 3) && s[1] === DUR[i & 3]) && probeCount === loopLen * 2 + 8,
  seq.slice(0, 4).map((s) => ['IDLE', 'CHARGE', 'CAST', 'RECOVER'][s[0]] + ' ' + s[1]).join(' → ') + ' ticks = ' + (loopLen / 60).toFixed(2) + ' s');
let same = 0;
for (let t = 0; t < loopLen; t++) if (hash[t] === hash[t + loopLen]) same++;
ok('loop is periodic: every frame repeats exactly one loop later', same === loopLen, same + '/' + loopLen + ' frames identical');
ok('all draw calls use integer coordinates', r.stats.nonInt === 0, r.stats.nonInt + ' non-integer arguments');
ok('every fill colour is in the palette', r.stats.offPalette === 0, r.stats.usedColors.size + ' of ' + PAL.length + ' palette colours used');
ok('only fillRect / drawImage / fillStyle / imageSmoothingEnabled are touched', r.violations.length === 0, [...new Set(r.violations)].join(', '));
const HIT = +html.match(/const CAST_HIT = (\d+)/)[1];
const shTicks = shake.map((s, i) => (s[0] || s[1] ? i + 1 : 0)).filter(Boolean);
const shMax = Math.max(...shake.map((s) => Math.max(Math.abs(s[0]), Math.abs(s[1]))));
ok('screen shake is 1–2 px and only during the first 16 ticks of CAST',
  shMax >= 1 && shMax <= 2 && shTicks.length % 2 === 0 && shTicks.every((t) => { const u = (t - 1) % loopLen; return u >= DUR[0] + DUR[1] + HIT && u < DUR[0] + DUR[1] + HIT + 16; }),
  shTicks.length / 2 + ' shaken frames per loop, max ' + shMax + ' px, first at loop tick ' + ((shTicks[0] - 1) % loopLen));
const pc = [];
for (let i = 0; i < pr.length; i += 4) pc.push(pr[i + 3]);
const pcLoop = pc.slice(0, loopLen), pcMax = Math.max(...pcLoop);
ok('particle pool is empty at the loop seam, active in CHARGE and CAST',
  pcLoop[0] === 0 && pcLoop[pcLoop.length - 1] === 0 && pcMax > 30 && pcMax <= 256,
  'max ' + pcMax + ' live, 0 at tick 1 and tick ' + loopLen);

/* ── integer scaling at several window sizes ── */
const sizes = [[1024, 768, 1], [1920, 1080, 1], [1280, 800, 1], [800, 600, 1], [777, 555, 1], [300, 200, 1], [100, 80, 1], [1440, 900, 2], [2560, 1440, 1]];
const scaleReport = [];
let scaleOk = true;
for (const [w, h, dpr] of sizes) {
  r.win.innerWidth = w; r.win.innerHeight = h; r.win.devicePixelRatio = dpr;
  r.listeners.resize();
  step();
  const W = Math.round(w * dpr), H = Math.round(h * dpr), k = Math.max(1, Math.floor(Math.min(W / LW, H / LH)));
  const l = scr.log, i = l.length - 11, a = l.slice(i + 3);
  const good = l[i] === 1 && l[i + 1] === bufC.id && l[i + 2] === 8 &&
    a[0] === 0 && a[1] === 0 && a[2] === LW && a[3] === LH && a[4] === (W - LW * k) >> 1 && a[5] === (H - LH * k) >> 1 &&
    a[6] === LW * k && a[7] === LH * k && scr.width === W && scr.height === H && scr.ctx.imageSmoothingEnabled === false;
  scaleOk = scaleOk && good;
  scaleReport.push(w + '×' + h + (dpr !== 1 ? '@' + dpr + 'x' : '') + '→' + k + '×');
}
ok('display blit: largest integer scale that fits, centred, smoothing off', scaleOk, scaleReport.join('  '));

/* ── final display image contains nothing but palette colours ── */
{
  r.win.innerWidth = 1024; r.win.innerHeight = 768; r.win.devicePixelRatio = 1;
  r.listeners.resize();
  step();
  const shot = raster(scr.log, scr.width, scr.height, { [bufC.id]: raster(bufC.log.slice(-(fills[fills.length - 1] * 6 + 5)), LW, LH, srcs) });
  const seen = new Set();
  for (let i = 0; i < shot.img.length; i += 4) seen.add((shot.img[i] << 16) | (shot.img[i + 1] << 8) | shot.img[i + 2]);
  const palSet = new Set(RGB.map((c) => (c[0] << 16) | (c[1] << 8) | c[2]));
  const stray = [...seen].filter((c) => !palSet.has(c)).map((c) => '#' + c.toString(16).padStart(6, '0'));
  ok('display canvas (1024×768) holds only palette colours', stray.length === 0, seen.size + ' distinct colours on screen' + (stray.length ? ', off-palette: ' + stray.join(' ') : ''));
}

/* ── 3. contact sheets ── */
if (frames.size) {
  const s1 = sheet(wantSheet.map((t) => frames.get(t)).filter(Boolean), +(args.sheet_scale || 3), +(args.sheet_cols || 4), 4);
  fs.writeFileSync(path.join(OUT, args.out || 'sheet.png'), s1);
  const s2 = sheet(wantZoom.map((t) => frames.get(t)).filter(Boolean).map((f) => crop(f, ...cropBox)), +(args.scale || 6), +(args.cols || 4), 4);
  fs.writeFileSync(path.join(OUT, 'zoom.png'), s2);
}
const fillAvg = fills.reduce((a, b) => a + b, 0) / fills.length;
ok('draw-call budget', fillAvg < 600, 'avg ' + fillAvg.toFixed(0) + ' fillRect per frame, max ' + Math.max(...fills));

/* ── allocation, 1: sampling heap profiler — good at pointing at the function that allocates ── */
if (!args['no-bench']) {
  const b = run({ record: false, probe: false });
  let t2 = 1000;
  const spin = (n) => { for (let i = 0; i < n; i++) { b.step(t2); t2 += STEP; } };
  spin(4000);                                             // let the JIT settle
  const session = new inspector.Session();
  session.connect();
  const post = (m, p) => new Promise((res, rej) => session.post(m, p, (e, x) => (e ? rej(e) : res(x))));
  await post('HeapProfiler.startSampling', { samplingInterval: +(args.interval || 1), includeObjectsCollectedByMajorGC: true, includeObjectsCollectedByMinorGC: true });
  const N = 6000;
  spin(N);
  const { profile } = await post('HeapProfiler.stopSampling');
  const agg = new Map();
  (function walk(n) {
    const f = n.callFrame, k = (f.functionName || '(anonymous)') + ' @ ' + (f.url || 'harness') + ':' + f.lineNumber;
    agg.set(k, (agg.get(k) || 0) + n.selfSize);
    n.children.forEach(walk);
  })(profile.head);
  // page code: keep the line number so the detail points at the allocating statement
  const page = [...agg].filter(([k]) => k.includes('@ wizard.js')).map(([k, v]) => [k.replace('@ wizard.js:', '@'), v]);
  const harness = [...agg].filter(([k]) => !k.includes('@ wizard.js'));
  const pageBytes = page.reduce((a, [, v]) => a + v, 0), harnessBytes = harness.reduce((a, [, v]) => a + v, 0);
  console.log('info  sampling heap profiler, ' + N + ' frames: page ' + pageBytes + ' B, harness ' + harnessBytes + ' B' +
    (page.length ? ' | ' + page.map(([k, v]) => k.split(' @')[0] + ' ' + v + ' B').join(', ') : '') +
    '  (over-reports: it also attributes bytes to no-op harness functions; the heap-growth check is the measurement)');
  session.disconnect();
}

/* ── the measurement: heap growth across 60 000 frames after a long warm-up, against the same
      loop with frozen timestamps (no update, no render) as the engine's own baseline ── */
if (typeof globalThis.gc === 'function') {
  const measure = (frozen) => {
    const c = run({ record: false, probe: false });
    let t3 = 1000;
    const go = (n) => { for (let i = 0; i < n; i++) { c.step(t3); if (!frozen) t3 += 17; } };
    go(300000);                                           // warm-up: every code path has been through the JIT
    globalThis.gc(); globalThis.gc();
    const h0 = process.memoryUsage().heapUsed;
    go(60000);                                            // 1 000 s of animation
    return process.memoryUsage().heapUsed - h0;
  };
  const active = measure(false), idle = measure(true);
  ok('loop allocates nothing beyond an idle frame loop (60 000 frames)', active - idle < 8192,
    'running loop +' + active + ' B, idle loop +' + idle + ' B in 1 000 s of animation; needs --expose-gc');
} else {
  console.log('note: run with --expose-gc for the heap-growth check');
}

let failed = 0;
for (const x of results) {
  if (!x.pass) failed++;
  console.log((x.pass ? 'PASS  ' : 'FAIL  ') + x.name + (x.detail ? '  —  ' + x.detail : ''));
}
console.log(failed ? '\n' + failed + ' check(s) failed' : '\nall ' + results.length + ' checks passed');
process.exit(failed ? 1 : 0);
