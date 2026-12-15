/* ============================================================
   build-audio.mjs — offline 18.0 s master track
   sources: assets/audio/bgm-rock.mp3, assets/audio/vo-straight-boy.mp3
   output:  assets/audio/final-mix.wav (48 kHz / 16-bit stereo)
            assets/audio/final-mix.mp3 (192 kbps for embedding)
   ============================================================ */
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const audioDir = path.join(root, 'assets', 'audio');
const SR = 48000, DUR = 18.0, N = Math.round(SR * DUR);
const TAU = Math.PI * 2;

const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
const lerp = (a, b, t) => a + (b - a) * t;
const sstep = (a, b, t) => { const x = clamp((t - a) / (b - a)); return x * x * (3 - 2 * x); };
function rng(seed) { let s = seed >>> 0; return () => { s = (s + 0x6D2B79F5) >>> 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

function decode(file) {
  const abs = path.join(audioDir, file);
  const r = spawnSync('ffmpeg', ['-v', 'error', '-i', abs, '-f', 'f32le', '-ac', '2', '-ar', String(SR), 'pipe:1'], { maxBuffer: 1 << 30 });
  if (r.status !== 0) throw new Error('ffmpeg decode failed: ' + r.stderr.toString());
  const ab = r.stdout.buffer.slice(r.stdout.byteOffset, r.stdout.byteOffset + r.stdout.byteLength);
  const f = new Float32Array(ab);
  const len = f.length / 2;
  const L = new Float32Array(len), R = new Float32Array(len);
  for (let i = 0; i < len; i++) { L[i] = f[i * 2]; R[i] = f[i * 2 + 1]; }
  return { L, R, len };
}

const L = new Float32Array(N), R = new Float32Array(N);
const SFX_ENV = [[0, 1.14], [2.55, 1.12], [3.0, 1.0], [5.9, 1.02], [6.3, 1.0], [8.9, 1.0], [9.2, 1.0], [11.85, 1.02], [12.3, 0.92], [13.35, 0.92], [13.85, 0.62], [14.2, 0.56], [14.42, 0.85], [14.75, 1.04], [14.95, 0.95], [15.02, 0.72], [15.25, 0.68], [15.88, 0.74], [16.0, 0.98], [16.24, 1.12], [17.68, 1.16], [17.86, 1.02], [18, 0.92]];
function sfxEnvAt(t) {
  for (let k = 0; k < SFX_ENV.length - 1; k++) {
    const a = SFX_ENV[k], b = SFX_ENV[k + 1];
    if (t >= a[0] && t <= b[0]) return lerp(a[1], b[1], sstep(a[0], b[0], t));
  }
  return SFX_ENV[SFX_ENV.length - 1][1];
}
function panGains(p) { p = clamp(p, -1, 1); return [p <= 0 ? 1 : 1 - p, p >= 0 ? 1 : 1 + p]; }
function put(i, v, gl, gr) { if (i < 0 || i >= N) return; const g = sfxEnvAt(i / SR); L[i] += v * gl * g; R[i] += v * gr * g; }

/* ---------- 1. rock bed (source 7.2 → 25.2 s) ---------- */
const bgm = decode('bgm-rock.mp3');
{
  const start = Math.round(7.6 * SR); // source 7.6 → 25.6 s: breakdown lands at 15.1–16.4, final tutti blooms at 16.4–17.8
  let lpL = 0, lpR = 0; const a = 1 - Math.exp(-TAU * 620 / SR);
  const duck = t => sstep(12.42, 12.62, t) * (1 - sstep(14.42, 14.68, t)) + sstep(15.0, 15.1, t) * (1 - sstep(15.95, 16.15, t));
  for (let i = 0; i < N; i++) {
    const t = i / SR;
    const l = bgm.L[start + i] || 0, r = bgm.R[start + i] || 0;
    lpL += a * (l - lpL); lpR += a * (r - lpR);
    const open = sstep(2.82, 3.28, t);
    const introG = lerp(0.82, 1.04, open) * (1 + 0.22 * sstep(16.2, 16.5, t));
    let g = introG * (1 - 0.44 * clamp(duck(t), 0, 1));
    const fade = sstep(0, 0.28, t) * (1 - 0.45 * sstep(17.74, 18.0, t));
    L[i] += lerp(lpL, l, open) * g * fade;
    R[i] += lerp(lpR, r, open) * g * fade;
  }
}

/* ---------- 2. narration ---------- */
const vo = decode('vo-straight-boy.mp3');
function addVoice(s0, s1, dst, gain) {
  const i0 = Math.round(s0 * SR), i1 = Math.round(s1 * SR), n = i1 - i0, d0 = Math.round(dst * SR);
  const tmpL = new Float32Array(n), tmpR = new Float32Array(n);
  // normalise peak of selected segment
  let pk = 0.0001;
  for (let i = 0; i < n; i++) pk = Math.max(pk, Math.abs(vo.L[i0 + i]), Math.abs(vo.R[i0 + i]));
  const ng = gain / pk;
  for (let i = 0; i < n; i++) {
    const tr = i / SR;
    const edge = sstep(0, 0.014, tr) * (1 - sstep(n / SR - 0.03, n / SR, tr));
    const l = vo.L[i0 + i], r = vo.R[i0 + i];
    const sat = v => 0.55 * v + 0.45 * Math.tanh(v * 1.6) / Math.tanh(1.6);
    const vL = sat(l * ng * 0.92) * edge, vR = sat(r * ng * 0.92) * edge;
    tmpL[i] = vL; tmpR[i] = vR;
  }
  // dry + short stereo echo (arena)
  for (let i = 0; i < n; i++) {
    const v = (tmpL[i] + tmpR[i]) * 0.5;
    const d1 = i - Math.round(0.085 * SR), d2 = i - Math.round(0.17 * SR);
    const e1 = d1 >= 0 ? (tmpL[d1] * 0.14) : 0, e1r = d1 >= 0 ? (tmpR[d1] * 0.14) : 0;
    const e2 = d2 >= 0 ? (v * 0.07) : 0;
    const pos = d0 + i;
    if (pos >= 0 && pos < N) { L[pos] += tmpL[i] + e1 + e2; R[pos] += tmpR[i] + e1r + e2; }
    // tail spill
    if (i + Math.round(0.17 * SR) >= n) {
      const tl = d0 + i + Math.round(0.17 * SR);
      if (tl >= 0 && tl < N) { L[tl] += e2 * 0.6; R[tl] += e2 * 0.6; }
    }
  }
}
addVoice(0.25, 2.47, 12.52, 1.02);
addVoice(2.61, 3.82, 15.02, 1.08);

/* ---------- 3. synthesis helpers ---------- */
function tone(wave, t0, dur, f0, f1, gain, opt = {}) {
  const { attack = 0.006, release = 0.08, pan = 0, panEnd = null, curve = 'lin', decay = 0, vib = null, fm = null } = opt;
  const n = Math.round(dur * SR), i0 = Math.round(t0 * SR);
  let ph = opt.phase || 0;
  for (let i = 0; i < n; i++) {
    const tr = i / SR, u = i / n;
    let f = curve === 'exp' ? f0 * Math.pow(Math.max(f1, 1) / f0, u) : lerp(f0, f1, u);
    if (vib) f *= 1 + vib[1] * Math.sin(TAU * vib[0] * tr);
    let s;
    if (fm) s = Math.sin(TAU * ph + fm[1] * Math.sin(TAU * fm[0] * tr));
    else if (wave === 'sine') s = Math.sin(TAU * ph);
    else if (wave === 'saw') s = 2 * (ph - Math.floor(ph + 0.5));
    else if (wave === 'square') s = ph % 1 < 0.5 ? 1 : -1;
    else if (wave === 'tri') s = 1 - 4 * Math.abs((ph % 1) - 0.5);
    else s = 0;
    ph += f / SR;
    let env = sstep(0, attack, tr) * (1 - sstep(dur - release, dur, tr));
    if (decay) env *= Math.exp(-tr * decay);
    const p = panEnd === null ? pan : lerp(pan, panEnd, u);
    const [gl, gr] = panGains(p);
    put(i0 + i, s * env * gain, gl, gr);
  }
}

function noise(t0, dur, gain, opt = {}) {
  const { mode = 'low', f0 = 1200, f1 = null,  q = 0.8, attack = 0.005, release = 0.1, decay = 0, pan = 0, panEnd = null, seed = 123, shape = null, am = null } = opt;
  const n = Math.round(dur * SR), i0 = Math.round(t0 * SR);
  const r = rng(seed);
  let lp = 0, lp2 = 0, hp = 0, hpPrev = 0;
  let ac = 0, bc = 0;
  for (let i = 0; i < n; i++) {
    const tr = i / SR, u = i / n;
    const fc = f1 === null ? f0 : (opt.curve === 'lin' ? lerp(f0, f1, u) : f0 * Math.pow(f1 / f0, u));
    if ((i & 31) === 0) {
      const w0 = TAU * clamp(fc, 40, 18000) / SR, alpha = Math.sin(w0) / (2 * q);
      ac = alpha / (1 + alpha); // simple smoothing coefficient substitute
      bc = 1 - Math.exp(-TAU * clamp(fc, 20, 18000) / SR);
    }
    const x = r() * 2 - 1;
    let s;
    if (mode === 'low') { lp += bc * (x - lp); s = lp; }
    else if (mode === 'low2') { lp += bc * (x - lp); lp2 += bc * (lp - lp2); s = lp2; }
    else if (mode === 'high') { lp += bc * (x - lp); s = x - lp; }
    else { // band: highpass at f0, lowpass at f1 (or f0*ratio)
      lp += bc * (x - lp); const h = x - lp;
      hp += ac * 0.5 * (h - hp); // gentle smoothing; combined with f1 sweep
      s = h * 0.55 + hp * 0.8;
    }
    let env = sstep(0, attack, tr) * (1 - sstep(dur - release, dur, tr));
    if (decay) env *= Math.exp(-tr * decay);
    if (shape) env *= shape(tr, u);
    if (am) env *= 0.65 + 0.35 * Math.sin(TAU * am[0] * tr);
    const p = panEnd === null ? pan : lerp(pan, panEnd, u);
    const [gl, gr] = panGains(p);
    put(i0 + i, s * env * gain * 1.15, gl, gr);
  }
}

function ping(t0, freq, gain, decay = 8, pan = 0, opt = {}) {
  const dur = opt.dur || Math.min(2.2, 7 / decay + 0.15), n = Math.round(dur * SR), i0 = Math.round(t0 * SR);
  const [gl, gr] = panGains(pan);
  for (let i = 0; i < n; i++) {
    const tr = i / SR;
    const env = Math.min(1, tr / 0.004) * Math.exp(-tr * decay) * (1 - sstep(dur - 0.03, dur, tr));
    let s = Math.sin(TAU * freq * tr) + 0.32 * Math.sin(TAU * freq * 2.01 * tr) * Math.exp(-tr * decay * 1.6) + 0.15 * Math.sin(TAU * freq * 3.02 * tr) * Math.exp(-tr * decay * 2.4);
    put(i0 + i, s * env * gain, gl, gr);
  }
}

function thump(t0, f0, f1, dur, gain, pan = 0) {
  const n = Math.round(dur * SR), i0 = Math.round(t0 * SR), [gl, gr] = panGains(pan);
  let ph = 0;
  for (let i = 0; i < n; i++) {
    const tr = i / SR, u = i / n;
    const f = f1 + (f0 - f1) * Math.pow(1 - u, 1.6);
    ph += f / SR;
    const env = Math.min(1, tr / 0.004) * Math.pow(1 - u, 1.8) * (1 - sstep(dur - 0.04, dur, tr));
    const s = Math.sin(TAU * ph) * 0.9 + Math.sin(TAU * ph * 0.5) * 0.25;
    put(i0 + i, s * env * gain, gl, gr);
  }
}

function clank(t0, base, gain, pan = 0, decay = 7, seed = 1) {
  const r = rng(seed);
  const partials = [1, 1.58, 2.41, 3.67, 5.26].map((k, j) => ({ f: base * k * (0.985 + r() * 0.03), a: 1 / (j + 1.2), d: decay * (1 + j * 0.55) }));
  const dur = 0.9, n = Math.round(dur * SR), i0 = Math.round(t0 * SR), [gl, gr] = panGains(pan);
  for (let i = 0; i < n; i++) {
    const tr = i / SR;
    let s = 0;
    for (const p of partials) { if (p.f < 16000) s += Math.sin(TAU * p.f * tr) * p.a * Math.exp(-tr * p.d); }
    s += (r() * 2 - 1) * Math.exp(-tr * 55) * 0.8;
    put(i0 + i, s * gain * Math.min(1, tr / 0.002), gl, gr);
  }
}

function riser(t0, dur, f0, f1, gain0, gain1, opt = {}) {
  const { wave = 'saw', pan = 0, panEnd = 0, release = 0.04, vib = null, curve = 'exp' } = opt;
  const n = Math.round(dur * SR), i0 = Math.round(t0 * SR);
  let ph = 0, ph2 = 0.37;
  for (let i = 0; i < n; i++) {
    const tr = i / SR, u = i / n;
    let f = curve === 'exp' ? f0 * Math.pow(f1 / f0, u) : lerp(f0, f1, u);
    if (vib) f *= 1 + vib[1] * Math.sin(TAU * vib[0] * tr);
    ph += f / SR; ph2 += f * 1.006 / SR;
    let s;
    if (wave === 'saw') s = (2 * (ph - Math.floor(ph + 0.5))) * 0.5 + (2 * (ph2 - Math.floor(ph2 + 0.5))) * 0.5;
    else if (wave === 'sine') s = Math.sin(TAU * ph);
    else s = Math.sin(TAU * ph) * 0.6 + Math.sin(TAU * ph * 2) * 0.2;
    const g = lerp(gain0, gain1, Math.pow(u, 1.25));
    const env = sstep(0, 0.03, tr) * (1 - sstep(dur - release, dur, tr));
    const [gl, gr] = panGains(lerp(pan, panEnd, u));
    put(i0 + i, s * g * env, gl, gr);
  }
}

function crash(t0, dur, gain, pan = 0, decay = 3.2) {
  noise(t0, dur, gain, { mode: 'high', f0: 2200, attack: 0.004, release: 0.25, decay, pan, seed: Math.floor(t0 * 1000) + 7 });
  noise(t0, dur * 0.8, gain * 0.6, { mode: 'high', f0: 5200, attack: 0.002, release: 0.2, decay: decay * 1.6, pan: -pan, seed: Math.floor(t0 * 1000) + 9 });
}

/* ---------- 4. SFX score ---------- */

/* 0–3 s meadow: wind, soft digital chimes, crest charge */
noise(0.0, 3.1, 0.032, { mode: 'low2', f0: 520, attack: 0.4, release: 0.3, am: [0.35, 1], seed: 11 });
noise(0.0, 3.1, 0.016, { mode: 'band', f0: 1400, f1: 2400, attack: 0.5, release: 0.3, pan: -0.5, seed: 12, curve: 'lin' });
// meadow chimes
[[0.25, 659.3, 0.05, -0.35], [0.62, 987.8, 0.045, 0.4], [0.95, 880.0, 0.045, -0.2], [1.28, 1318.5, 0.05, 0.3]].forEach(([t, f, g, p]) => ping(t, f, g, 4.2, p, { dur: 0.9 }));
// charge hum 1.05 → 3.0
riser(1.05, 1.95, 98, 196, 0.006, 0.085, { wave: 'sine', vib: [5.2, 0.02] });
tone('sine', 1.05, 1.95, 196, 392, 0.028, { attack: 1.2, release: 0.25, curve: 'exp' });
// crest reveal sparkles
[[1.32, 1174.7, 0.075, 0.25], [1.58, 1568.0, 0.065, -0.3], [1.86, 1760.0, 0.07, 0.35], [2.12, 2349.3, 0.06, -0.2], [2.38, 2637.0, 0.065, 0.3], [2.62, 3136.0, 0.07, 0.1]].forEach(([t, f, g, p]) => ping(t, f, g, 5.5, p, { dur: 1.1 }));
// rising shimmer 2.25 → 3.0
noise(2.2, 0.82, 0.085, { mode: 'high', f0: 1200, f1: 6500, attack: 0.45, release: 0.05, pan: -0.2, panEnd: 0.2, seed: 31 });

/* electronic startup sound 2.70 → 3.16 */
[[2.70, 1174.7], [2.755, 1760.0], [2.81, 1568.0], [2.865, 2349.3], [2.92, 1760.0], [2.975, 2637.0]].forEach(([t, f], i) => {
  tone('square', t, 0.055, f, f, 0.075, { attack: 0.002, release: 0.02, pan: i % 2 ? 0.35 : -0.35 });
  ping(t, f * 2, 0.035, 20, i % 2 ? 0.35 : -0.35, { dur: 0.3 });
});
tone('sine', 2.78, 0.25, 420, 3400, 0.12, { curve: 'exp', attack: 0.01, release: 0.04 });
// flash-out whoosh 2.8 → 3.05
noise(2.78, 0.27, 0.16, { mode: 'high', f0: 900, f1: 8000, attack: 0.2, release: 0.04, seed: 41 });

/* 3.0 impact + entry into evolution space */
thump(3.0, 150, 44, 0.7, 0.40);
crash(3.0, 1.1, 0.22, 0.1, 3.4);
noise(3.0, 0.7, 0.16, { mode: 'band', f0: 300, f1: 3800, attack: 0.01, release: 0.2, decay: 4, seed: 42 });
// data stream bed 3.05 → 6.1
noise(3.08, 3.02, 0.045, { mode: 'band', f0: 1700, f1: 3200, attack: 0.15, release: 0.25, am: [3.2, 1], seed: 51, curve: 'lin' });
// 16th-note data blips (150 BPM → 0.1 s)
{
  const scale = [587.3, 698.5, 880.0, 1174.7, 880.0, 698.5, 1318.5, 987.8];
  for (let k = 0; k < 30; k++) {
    const t = 3.12 + k * 0.1;
    if (t > 6.05) break;
    const f = scale[k % scale.length] * (k % 8 === 7 ? 2 : 1);
    const acc = k % 4 === 0 ? 1.0 : 0.62;
    tone('square', t, 0.045, f, f, 0.042 * acc, { attack: 0.002, release: 0.03, pan: Math.sin(k * 1.7) * 0.55 });
    tone('sine', t, 0.06, f * 2, f * 2, 0.022 * acc, { attack: 0.002, release: 0.04, pan: -Math.sin(k * 1.7) * 0.55 });
  }
}
// flowing arpeggio pad 3.25 → 5.95
{
  const arp = [293.7, 349.2, 440.0, 587.3, 440.0, 349.2, 392.0, 523.3];
  for (let k = 0; k < 27; k++) {
    const t = 3.25 + k * 0.1;
    tone('tri', t, 0.09, arp[k % 8], arp[k % 8], 0.035, { attack: 0.005, release: 0.05, pan: Math.cos(k * 0.9) * 0.4, decay: 5 });
  }
}
// orbiting ring whooshes 3.2 → 5.9
for (let k = 0; k < 5; k++) {
  const t = 3.22 + k * 0.58;
  noise(t, 0.5, 0.05, { mode: 'band', f0: 400, f1: 1800, attack: 0.22, release: 0.2, pan: k % 2 ? 0.6 : -0.6, panEnd: k % 2 ? -0.65 : 0.65, seed: 60 + k, curve: 'lin' });
  tone('sine', t + 0.04, 0.42, 320, 760, 0.03, { attack: 0.18, release: 0.18, pan: k % 2 ? 0.5 : -0.5, panEnd: k % 2 ? -0.5 : 0.5 });
}
// subtle heartbeat pulses
for (let k = 0; k < 5; k++) thump(3.1 + k * 0.6, 84, 48, 0.28, 0.12);
// late charge 5.3 → 6.0
noise(5.25, 0.85, 0.13, { mode: 'high', f0: 600, f1: 5200, attack: 0.6, release: 0.06, seed: 71 });
riser(5.25, 0.84, 140, 420, 0.02, 0.10, { wave: 'saw' });

/* 6.0 silhouette hit */
thump(6.0, 140, 40, 0.75, 0.40);
crash(6.0, 1.2, 0.2, -0.1, 3.2);
noise(6.0, 0.8, 0.14, { mode: 'band', f0: 200, f1: 2600, attack: 0.01, release: 0.25, decay: 3.5, seed: 72 });

/* 6.0–9.0 energy accumulation */
riser(6.05, 2.9, 52, 96, 0.10, 0.26, { wave: 'saw', vib: [4.2, 0.03] });
riser(6.1, 2.9, 104, 192, 0.035, 0.085, { wave: 'sine', vib: [4.2, 0.03] });
noise(6.1, 2.85, 0.11, { mode: 'high', f0: 280, f1: 3800, attack: 2.3, release: 0.08, seed: 81 });
// continuing fast data ticks
{
  const scale = [587.3, 698.5, 880.0, 1174.7, 1396.9, 1174.7, 880.0, 698.5];
  for (let k = 0; k < 30; k++) {
    const t = 6.08 + k * 0.066;
    if (t > 8.9) break;
    const f = scale[k % 8];
    tone('square', t, 0.03, f, f, (k % 4 === 0 ? 0.05 : 0.03), { attack: 0.002, release: 0.02, pan: Math.sin(k * 2.1) * 0.6 });
  }
}
// electric crackles
for (const [t, p] of [[6.55, -0.5], [7.02, 0.55], [7.62, -0.3], [8.2, 0.4], [8.62, -0.45], [8.82, 0.5]]) {
  noise(t, 0.12, 0.10, { mode: 'high', f0: 2500, attack: 0.002, release: 0.06, decay: 14, pan: p, seed: Math.floor(t * 97) });
  tone('saw', t, 0.1, 1800 * (1 + ((t * 10) % 1) * 0.6), 420, 0.045, { curve: 'exp', attack: 0.002, release: 0.04, pan: p });
}
// Greymon growl (7.05–7.75) and second deeper growl (8.35–8.95)
function growl(t0, dur, f0, f1, gain, pan = 0) {
  const n = Math.round(dur * SR), i0 = Math.round(t0 * SR), r = rng(Math.floor(t0 * 100) + 3);
  let ph = 0; let lp = 0;
  for (let i = 0; i < n; i++) {
    const tr = i / SR, u = i / n;
    const f = lerp(f0, f1, u) * (1 + 0.05 * Math.sin(TAU * 6 * tr));
    ph += f / SR;
    let saw = 2 * (ph - Math.floor(ph + 0.5));
    let x = saw * 0.6 + (r() * 2 - 1) * 0.5;
    lp += (1 - Math.exp(-TAU * 420 / SR)) * (x - lp);
    let s = Math.tanh((saw * 0.5 + lp * 1.6) * 1.8) * (0.7 + 0.3 * Math.sin(TAU * 24 * tr));
    const env = sstep(0, 0.12, tr) * (1 - sstep(dur - 0.22, dur, tr));
    put(i0 + i, s * env * gain, 1 - Math.max(0, pan), 1 + Math.min(0, pan));
  }
}
growl(7.05, 0.75, 78, 62, 0.11, -0.25);
growl(8.32, 0.66, 68, 54, 0.16, 0.2);

/* 9.0 metal scene hit */
thump(9.0, 130, 38, 0.8, 0.40);
crash(9.0, 1.2, 0.22, 0.15, 3.0);
// machine hum + riser
riser(9.05, 2.9, 58, 112, 0.10, 0.24, { wave: 'saw', vib: [6, 0.025] });
riser(9.05, 2.85, 116, 224, 0.03, 0.08, { wave: 'sine' });
noise(9.05, 2.85, 0.11, { mode: 'high', f0: 300, f1: 4600, attack: 2.4, release: 0.06, seed: 91 });
// mechanical clanks + servo whirs
const clankTimes = [[9.12, 260, -0.4, 0.16], [9.56, 320, 0.35, 0.13], [9.95, 220, -0.2, 0.15], [10.32, 390, 0.45, 0.12], [10.7, 280, -0.5, 0.15], [11.04, 440, 0.25, 0.12], [11.36, 310, -0.3, 0.14], [11.66, 520, 0.4, 0.13], [11.86, 360, -0.1, 0.13]];
clankTimes.forEach(([t, f, p, g], i) => {
  clank(t, f, g, p, 7 + i * 0.3, 300 + i);
  noise(t, 0.16, 0.07, { mode: 'band', f0: 500, f1: 2400, attack: 0.01, release: 0.1, pan: p, seed: 310 + i });
  if (i < clankTimes.length - 1) tone('saw', t + 0.05, 0.28, 150 + i * 8, 320 + i * 10, 0.045, { attack: 0.05, release: 0.09, pan: -p, vib: [18, 0.03], curve: 'lin' });
});
// servo hiss
for (const [t, p] of [[9.78, 0.45], [10.5, -0.4], [11.25, 0.35], [11.72, -0.3]]) noise(t, 0.3, 0.055, { mode: 'high', f0: 3200, attack: 0.04, release: 0.16, pan: p, seed: Math.floor(t * 13) + 5 });
// digital blueprint sparkle
for (let k = 0; k < 16; k++) {
  const t = 9.25 + k * 0.16;
  ping(t, [1760, 2349, 2093, 2637, 3136, 2637][k % 6], 0.03 * (k % 4 === 0 ? 1.3 : 0.8), 14, Math.sin(k * 1.3) * 0.6, { dur: 0.45 });
}
noise(11.35, 0.65, 0.14, { mode: 'high', f0: 500, f1: 6000, attack: 0.55, release: 0.05, seed: 95 });

/* 12.0 rings burst into golden pillars */
thump(12.0, 160, 34, 0.95, 0.44);
crash(12.0, 1.5, 0.27, -0.15, 2.7);
noise(12.0, 0.9, 0.18, { mode: 'band', f0: 280, f1: 5200, attack: 0.008, release: 0.3, decay: 3.2, seed: 121 });
// glass shards
for (let k = 0; k < 12; k++) {
  const t = 12.02 + k * 0.032;
  ping(t, 2400 + (k * 733) % 3600, 0.05, 13, Math.sin(k * 2.1) * 0.7, { dur: 0.45 });
}
// golden pillar drone 12.1 → 15.0
riser(12.08, 2.85, 146.8, 293.7, 0.012, 0.042, { wave: 'saw', vib: [5, 0.012] });
riser(12.08, 2.85, 220, 440, 0.010, 0.036, { wave: 'sine', vib: [5, 0.012] });
tone('sine', 12.08, 2.85, 293.7, 587.3, 0.022, { attack: 0.8, release: 0.1, curve: 'exp' });
tone('tri', 12.08, 2.85, 440.0, 880.0, 0.014, { attack: 1.0, release: 0.1, curve: 'exp' });
// choir-like pad (D major) rising 12.5 → 14.9
for (const [f, g, p] of [[146.8, 0.022, -0.25], [220.0, 0.019, 0.25], [293.7, 0.017, -0.1], [370.0, 0.013, 0.15]]) {
  const n = Math.round(2.5 * SR), i0 = Math.round(12.42 * SR); let ph = 0, ph2 = 0.3; let lp = 0;
  for (let i = 0; i < n; i++) {
    const tr = i / SR, u = i / n;
    ph += f / SR; ph2 += f * 1.005 / SR;
    const x = (2 * (ph % 1) - 1 + 2 * (ph2 % 1) - 1) * 0.5;
    lp += (1 - Math.exp(-TAU * 900 / SR)) * (x - lp);
    const env = sstep(0, 1.3, tr) * (1 - sstep(2.28, 2.5, tr)) * (0.5 + 0.5 * u);
    const [gl, gr] = panGains(p);
    put(i0 + i, lp * env * g * 1.2, gl, gr);
  }
}
// golden shimmer bells
for (let k = 0; k < 8; k++) {
  const t = 12.25 + k * 0.32;
  ping(t, [1174.7, 1480.0, 1760.0, 2349.3, 1760.0, 2960.0, 2349.3, 3520.0][k], 0.045, 8, Math.sin(k * 1.9) * 0.5, { dur: 1.0 });
}
// rising tension 13.2 → 15.0
riser(13.2, 1.72, 146.8, 587.3, 0.006, 0.030, { wave: 'saw', vib: [6.5, 0.02], release: 0.05 });
noise(13.2, 1.76, 0.065, { mode: 'high', f0: 260, f1: 5200, attack: 1.5, release: 0.05, seed: 131 });
noise(14.05, 0.88, 0.075, { mode: 'high', f0: 450, f1: 6500, attack: 0.8, release: 0.03, seed: 135 });
riser(14.05, 0.88, 220, 880, 0.03, 0.46, { wave: 'saw', vib: [7, 0.02], release: 0.02 });
riser(14.1, 0.84, 110, 440, 0.03, 0.28, { wave: 'sine', vib: [7, 0.02], release: 0.02 });
noise(14.42, 0.56, 0.09, { mode: 'high', f0: 700, f1: 8500, attack: 0.5, release: 0.03, seed: 132 });
// rapid snare-ish pulses 14.2 → 14.95
for (let k = 0; k < 10; k++) {
  const t = 14.18 + k * 0.075;
  noise(t, 0.07, 0.035 + k * 0.004, { mode: 'band', f0: 700, f1: 2600, attack: 0.002, release: 0.04, pan: k % 2 ? 0.25 : -0.25, seed: 140 + k, curve: 'lin' });
  thump(t, 130, 70, 0.08, 0.045);
}

/* 15.0 light burst + descent */
thump(15.0, 165, 30, 1.0, 0.46);
crash(15.0, 1.8, 0.24, 0.1, 2.4);
noise(15.0, 1.1, 0.15, { mode: 'band', f0: 220, f1: 4800, attack: 0.008, release: 0.35, decay: 2.8, seed: 151 });
noise(15.0, 0.55, 0.14, { mode: 'high', f0: 3000, attack: 0.005, release: 0.3, decay: 5, pan: -0.3, seed: 152 });
for (let k = 0; k < 8; k++) ping(15.02 + k * 0.04, 2000 + (k * 811) % 3400, 0.05, 11, Math.sin(k * 2.3) * 0.7, { dur: 0.6 });
// descent whoosh
noise(15.02, 0.44, 0.13, { mode: 'band', f0: 2600, f1: 380, attack: 0.15, release: 0.05, pan: 0, seed: 153, curve: 'lin' });
tone('sine', 15.02, 0.42, 900, 240, 0.08, { curve: 'exp', attack: 0.1, release: 0.03 });

/* 15.44 landing impact */
thump(15.44, 105, 36, 0.55, 0.42);
noise(15.44, 0.5, 0.18, { mode: 'low2', f0: 420, f1: 90, attack: 0.005, release: 0.2, decay: 5, seed: 161, curve: 'lin' });
noise(15.44, 0.34, 0.13, { mode: 'band', f0: 900, f1: 280, attack: 0.004, release: 0.16, seed: 162, curve: 'lin' });
crash(15.44, 0.7, 0.10, -0.1, 5.5);
// rock debris clatter
{
  const r = rng(1633);
  for (let k = 0; k < 16; k++) {
    const t = 15.5 + r() * 0.75;
    noise(t, 0.05, 0.03 + r() * 0.045, { mode: 'band', f0: 1000 + r() * 2200, f1: 700 + r() * 1200, attack: 0.002, release: 0.03, pan: (r() - 0.5) * 1.5, seed: 170 + k, curve: 'lin' });
    clank(t, 300 + r() * 600, 0.025 + r() * 0.03, (r() - 0.5) * 1.4, 20, 180 + k);
  }
}
// ground shockwave swell
noise(15.46, 0.9, 0.085, { mode: 'band', f0: 110, f1: 800, attack: 0.05, release: 0.6, seed: 164, curve: 'lin' });

/* storm ambience 15.4 → 18.0 */
noise(15.4, 2.6, 0.04, { mode: 'low2', f0: 360, attack: 0.4, release: 0.3, am: [0.5, 1], seed: 165 });
noise(15.4, 2.6, 0.03, { mode: 'band', f0: 900, f1: 1500, attack: 0.5, release: 0.3, seed: 166, curve: 'lin' });

/* 15.55–16.24 tension bed (fills the quiet bar after landing) */
for (const [tt, g] of [[15.64, 0.16], [15.83, 0.20], [16.0, 0.24], [16.12, 0.27]]) thump(tt, 96, 46, 0.22, g);
riser(15.56, 0.68, 55, 110, 0.12, 0.52, { wave: 'saw', vib: [5.5, 0.025], release: 0.04 });
riser(15.56, 0.68, 110, 220, 0.08, 0.30, { wave: 'sine', vib: [5.5, 0.025], release: 0.04 });
noise(15.58, 0.66, 0.11, { mode: 'high', f0: 300, f1: 4200, attack: 0.55, release: 0.05, seed: 168 });
for (const [f, g, p] of [[146.8, 0.085, -0.3], [174.6, 0.07, 0.3], [220.0, 0.078, -0.1], [261.6, 0.058, 0.15]]) {
  const n = Math.round(0.72 * SR), i0 = Math.round(15.54 * SR); let ph = 0, ph2 = 0.31; let lp = 0;
  for (let i = 0; i < n; i++) {
    const tr = i / SR, u = i / n;
    ph += f / SR; ph2 += f * 1.006 / SR;
    const x = (2 * (ph % 1) - 1 + 2 * (ph2 % 1) - 1) * 0.5;
    lp += (1 - Math.exp(-TAU * 1100 / SR)) * (x - lp);
    const env = sstep(0, 0.42, tr) * (1 - sstep(0.62, 0.72, tr)) * (0.45 + 0.75 * u);
    const [gl, gr] = panGains(p);
    put(i0 + i, lp * env * g * 1.2, gl, gr);
  }
}
/* 16.0 windup → 16.22 roar */
riser(16.0, 0.25, 90, 176, 0.02, 0.12, { wave: 'saw', vib: [10, 0.03], release: 0.02 });
noise(16.0, 0.24, 0.12, { mode: 'high', f0: 700, f1: 4800, attack: 0.2, release: 0.02, seed: 171 });

function addRoar(t0, dur, gain) {
  const n = Math.round(dur * SR), i0 = Math.round(t0 * SR);
  const r = rng(424242);
  // biquad bandpass helper (RBJ)
  function makeBP(fc, q) {
    const w0 = TAU * fc / SR, al = Math.sin(w0) / (2 * q);
    const b0 = al, b1 = 0, b2 = -al, a0 = 1 + al, a1 = -2 * Math.cos(w0), a2 = 1 - al;
    let x1 = 0, x2 = 0, y1 = 0, y2 = 0;
    return x => { const y = (b0 * x + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2) / a0; x2 = x1; x1 = x; y2 = y1; y1 = y; return y; };
  }
  const bp1 = makeBP(430, 3.2), bp2 = makeBP(980, 4.6), bp3 = makeBP(1900, 5.5), bpS = makeBP(2600, 3);
  let ph = 0, ph2 = 0, phS = 0;
  const temp = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const tr = i / SR, u = i / n;
    // pitch contour: strong mid roar falling from ~126 Hz to ~78 Hz, with growl wobble
    let f = 126 - 46 * Math.pow(u, 0.62) + 3.2 * Math.sin(TAU * 5.6 * tr) + 1.8 * Math.sin(TAU * 11.2 * tr + 0.7);
    if (tr > dur - 0.32) f *= 1 - 0.16 * sstep(dur - 0.32, dur, tr);
    ph += f / SR; ph2 += f * 0.502 / SR;
    const saw = 2 * (ph - Math.floor(ph + 0.5));
    const sub = Math.sin(TAU * ph2);
    const nz = r() * 2 - 1;
    // scratchy noise component modulated by pitch
    const raw = saw * 0.75 + sub * 0.32 + nz * 0.42;
    const f1 = bp1(raw), f2 = bp2(raw), f3 = bp3(raw);
    let sig = f1 * 0.9 + f2 * 1.35 + f3 * 0.7 + raw * 0.22;
    // second screech layer (higher, rough)
    const fS = 232 - 62 * Math.pow(u, 0.75) + 4 * Math.sin(TAU * 7.2 * tr);
    phS += fS / SR;
    const sawS = 2 * (phS - Math.floor(phS + 0.5));
    sig += bpS(sawS + nz * 0.25) * 0.55;
    // growl AM + distortion
    const am = 0.70 + 0.30 * Math.sin(TAU * 28 * tr + 0.8 * Math.sin(TAU * 3.1 * tr));
    sig = Math.tanh(sig * 2.6) * am;
    const env = sstep(0, 0.07, tr) * (1 - sstep(dur - 0.34, dur, tr)) * (0.86 + 0.14 * Math.sin(TAU * 2.6 * tr + 0.3));
    temp[i] = sig * env;
  }
  // normalise peak then add with reverb-ish echoes
  let pk = 0.0001; for (let i = 0; i < n; i++) pk = Math.max(pk, Math.abs(temp[i]));
  const ng = gain / pk;
  for (let i = 0; i < n; i++) {
    const v = temp[i] * ng;
    const sway = 0.94 + 0.06 * Math.sin(TAU * 0.9 * i / SR);
    put(i0 + i, v * 0.92, sway, 1.0);
  }
  // delayed tails
  const echoes = [[0.11, 0.22, -0.25], [0.21, 0.15, 0.3], [0.34, 0.09, -0.1], [0.49, 0.05, 0.15]];
  for (const [d, g, p] of echoes) {
    const di = Math.round(d * SR); const [gl, gr] = panGains(p);
    const lpG = g * 0.72;
    let lp = 0;
    for (let i = 0; i < n + di && i0 + i < N; i++) {
      if (i < di) { put(i0 + i, 0, 0, 0); continue; }
      const v = temp[i - di] * ng;
      lp += 0.22 * (v - lp);
      const pos = i0 + i;
      if (pos >= 0 && pos < N) { L[pos] += lp * lpG * gl; R[pos] += lp * lpG * gr; }
    }
  }
}
addRoar(16.22, 1.74, 1.04);
// aura fire whoosh under the roar
noise(16.14, 1.7, 0.065, { mode: 'low2', f0: 620, f1: 900, attack: 0.25, release: 0.4, am: [6.5, 1], seed: 181, curve: 'lin' });
noise(16.22, 0.5, 0.12, { mode: 'high', f0: 600, f1: 5500, attack: 0.08, release: 0.28, decay: 3, seed: 182 });
// energy cracks during roar
for (const [t, p] of [[16.38, -0.5], [16.72, 0.45], [17.08, -0.35], [17.38, 0.4]]) {
  noise(t, 0.11, 0.075, { mode: 'high', f0: 2800, attack: 0.002, release: 0.06, decay: 14, pan: p, seed: Math.floor(t * 91) });
  tone('saw', t, 0.09, 1600, 320, 0.035, { curve: 'exp', attack: 0.002, release: 0.04, pan: p });
}
// final accent 17.55 + sustained closing chord 17.7 → 18.0
thump(17.55, 120, 42, 0.5, 0.3);
noise(17.55, 0.45, 0.07, { mode: 'high', f0: 700, f1: 4600, attack: 0.02, release: 0.25, seed: 191 });
thump(17.7, 150, 40, 0.3, 0.34);
crash(17.7, 0.32, 0.1, 0.05, 4.5);
for (const [f, g, p] of [[146.8, 0.1, -0.25], [220.0, 0.075, 0.25], [293.7, 0.065, -0.1], [370.0, 0.05, 0.15]]) {
  const n = Math.round(0.3 * SR), i0 = Math.round(17.69 * SR); let ph = 0, ph2 = 0.33;
  for (let i = 0; i < n; i++) {
    const tr = i / SR; ph += f / SR; ph2 += f * 1.007 / SR;
    const x = ((2 * (ph % 1) - 1) + (2 * (ph2 % 1) - 1)) * 0.5;
    const env = Math.min(1, tr / 0.008) * (1 - sstep(0.2, 0.3, tr)) * (0.78 + 0.22 * Math.sin(TAU * 9 * tr));
    const [gl, gr] = panGains(p);
    put(i0 + i, Math.tanh(x * 1.5) * env * g * 1.25, gl, gr);
  }
}

/* ---------- 5. master bus ---------- */
// gentle fade at the end, bus compression (tanh), RMS target and true-peak-safe ceiling
let peak = 0, sumSq = 0;
for (let i = 0; i < N; i++) {
  const t = i / SR;
  const g = 1 - sstep(17.955, 18.0, t) * 0.22;
  let l = L[i] * g, r = R[i] * g;
  L[i] = l; R[i] = r;
  sumSq += (l * l + r * r) * 0.5;
}
const rmsIn = Math.sqrt(sumSq / N);
const dbIn = 20 * Math.log10(rmsIn + 1e-9);
// choose a linear pre-gain so post-limiter RMS lands near -15.2 dBFS
const targetRms = Math.pow(10, -16.1 / 20);
let gain = targetRms / (rmsIn + 1e-9);
if (dbIn > -12) gain = Math.min(gain, 1.0);
// soft-knee limiter around 0.86 (≈ -1.3 dBFS)
const lim = 0.80, knee = 0.20;
function soft(x) { const a = Math.abs(x); if (a <= lim) return x; const y = lim + knee * Math.tanh((a - lim) / knee); return Math.sign(x) * y; }
sumSq = 0; peak = 0;
for (let i = 0; i < N; i++) {
  const l = soft(L[i] * gain), r = soft(R[i] * gain);
  L[i] = l; R[i] = r;
  sumSq += (l * l + r * r) * 0.5; peak = Math.max(peak, Math.abs(l), Math.abs(r));
}
const rmsOut = Math.sqrt(sumSq / N);
// if limiter left headroom, scale up to RMS target without exceeding 0.86
const outGain = Math.min(Math.pow(10, -16.1 / 20) / (rmsOut + 1e-9), 0.86 / (peak + 1e-9));
for (let i = 0; i < N; i++) { L[i] *= outGain; R[i] *= outGain; }
peak *= outGain;
const norm = gain * outGain;

/* ---------- 6. write WAV ---------- */
const wav = Buffer.alloc(44 + N * 4);
wav.write('RIFF', 0); wav.writeUInt32LE(36 + N * 4, 4); wav.write('WAVE', 8); wav.write('fmt ', 12);
wav.writeUInt32LE(16, 16); wav.writeUInt16LE(1, 20); wav.writeUInt16LE(2, 22); wav.writeUInt32LE(SR, 24);
wav.writeUInt32LE(SR * 4, 28); wav.writeUInt16LE(4, 32); wav.writeUInt16LE(16, 34); wav.write('data', 36); wav.writeUInt32LE(N * 4, 40);
for (let i = 0; i < N; i++) {
  wav.writeInt16LE(Math.round(clamp(L[i], -1, 1) * 32767), 44 + i * 4);
  wav.writeInt16LE(Math.round(clamp(R[i], -1, 1) * 32767), 46 + i * 4);
}
const wavPath = path.join(audioDir, 'final-mix.wav');
fs.writeFileSync(wavPath, wav);
const mp3Path = path.join(audioDir, 'final-mix.mp3');
const enc = spawnSync('ffmpeg', ['-y', '-v', 'error', '-i', wavPath, '-ar', '44100', '-b:a', '192k', mp3Path], { stdio: 'inherit' });
if (enc.status !== 0) throw new Error('mp3 encode failed');
console.log('wrote', wavPath, (wav.length / 1024 / 1024).toFixed(2) + ' MB', 'peak', peak.toFixed(3), 'inRMSdB', dbIn.toFixed(1), 'gain', norm.toFixed(3));
console.log('wrote', mp3Path, (fs.statSync(mp3Path).size / 1024).toFixed(0) + ' KB');
