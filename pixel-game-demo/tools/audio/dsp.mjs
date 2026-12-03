// Shared synthesis kit for the game's audio: seeded noise, band-limited oscillators, envelopes, filters,
// a soft limiter and file output. Deterministic by construction: no Math.random, no clock.
import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";

export const SR = 44100;
export const TAU = Math.PI * 2;
export const FFMPEG =
  process.env.FFMPEG || (existsSync("/opt/homebrew/bin/ffmpeg") ? "/opt/homebrew/bin/ffmpeg" : "ffmpeg");

export const dbToGain = (db) => 10 ** (db / 20);
export const gainToDb = (g) => 20 * Math.log10(Math.max(Math.abs(g), 1e-12));
export const buffer = (seconds) => new Float32Array(Math.round(seconds * SR));

/** Seeded PRNG (mulberry32): the same seed gives the same noise on every run. */
export function makeRng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Note name ("A3", "F#4", "Bb2") or MIDI number -> frequency in Hz. */
export function hz(note) {
  if (typeof note === "number") return 440 * 2 ** ((note - 69) / 12);
  const m = /^([A-G])([#b]?)(-?\d)$/.exec(note);
  if (!m) throw new Error("bad note: " + note);
  const semis = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }[m[1]] + (m[2] === "#" ? 1 : m[2] === "b" ? -1 : 0);
  return 440 * 2 ** ((semis + 12 * (Number(m[3]) + 1) - 69) / 12);
}

// ── oscillators ──────────────────────────────────────────────────────────────

/** PolyBLEP residual: spreads the step of a naive saw/pulse over the two samples around it. */
function polyBlep(t, dt) {
  if (t < dt) {
    t /= dt;
    return t + t - t * t - 1;
  }
  if (t > 1 - dt) {
    t = (t - 1) / dt;
    return t * t + t + t + 1;
  }
  return 0;
}

/**
 * One sample of an oscillator. `phase` runs 0..1, `dt` is the phase step per sample.
 * pulse and saw are PolyBLEP-corrected (their steps would otherwise alias); tri is naive, its harmonics
 * fall off as 1/n^2 so what folds back is inaudible. The pulse is zero-mean, so narrow duties carry no DC.
 */
export function osc(shape, phase, dt, duty = 0.5) {
  switch (shape) {
    case "sine":
      return Math.sin(TAU * phase);
    case "tri":
      return 1 - 4 * Math.abs(((phase + 0.25) % 1) - 0.5);
    case "pulse": {
      let v = phase < duty ? 1 : -1;
      v += polyBlep(phase, dt);
      v -= polyBlep((phase - duty + 1) % 1, dt);
      return v - (2 * duty - 1);
    }
    case "saw":
      return 2 * phase - 1 - polyBlep(phase, dt);
    default:
      throw new Error("unknown shape: " + shape);
  }
}

// ── envelopes and frequency curves ───────────────────────────────────────────

/** Percussive: `attack` seconds up to full level, then exponential decay with time constant `tau`. */
export const perc = (tau, attack = 0.002) => (t) => Math.min(1, t / attack) * Math.exp(-t / tau);

/** ADSR for a note held `hold` seconds; the caller must let it ring for `hold + r`. */
export const adsr = (hold, { a = 0.005, d = 0.08, s = 0.6, r = 0.06 } = {}) => {
  const rel = Math.max(1e-4, r);
  return (t) => {
    if (t < a) return t / a;
    const level = s + (1 - s) * Math.exp(-(t - a) / d);
    if (t < hold) return level;
    const x = (t - hold) / rel;
    return x >= 1 ? 0 : level * (1 - x) * (1 - x);
  };
};

/** One rise and fall over `dur` seconds (raised sine; `power` > 1 makes it more peaked). */
export const swell = (dur, power = 1) => (t) => Math.sin(Math.PI * Math.min(1, Math.max(0, t / dur))) ** power;

/** Exponential approach from f0 to f1 with time constant tau (pitch drops of thumps and kicks). */
export const sweep = (f0, f1, tau) => (t) => f1 + (f0 - f1) * Math.exp(-t / tau);

/** Exponential glide from f0 to f1 over dur seconds, then held. */
export const glide = (f0, f1, dur) => (t) => f0 * (f1 / f0) ** Math.min(1, t / dur);

// ── sources (they add into `out`) ───────────────────────────────────────────

/**
 * Add an oscillator to `out`.
 *   at    start (s)              dur   length (s)
 *   freq  Hz, or fn(t) -> Hz     shape sine | tri | pulse | saw      duty  pulse width 0..1
 *   env   fn(t) -> amplitude     gain  linear level
 */
export function tone(out, { at = 0, dur, freq, shape = "sine", duty = 0.5, env = null, gain = 1 }) {
  const start = Math.round(at * SR), n = Math.round(dur * SR), N = out.length;
  const f = typeof freq === "function" ? freq : () => freq;
  let phase = 0;
  for (let i = 0; i < n; i++) {
    const j = start + i;
    if (j >= N) break;
    const t = i / SR, dt = f(t) / SR, a = env ? env(t) * gain : gain;
    if (a !== 0) out[j] += osc(shape, phase, dt, duty) * a;
    phase += dt;
    if (phase >= 1) phase -= 1;
  }
  return out;
}

/**
 * A held note with an ADSR envelope: `hold` seconds at the sustain level, then `r` seconds of release.
 *   vib  { rate, depth }: vibrato fading in after 0.1 s (depth is a fraction of the frequency)
 */
export function note(out, { at = 0, hold, freq, shape = "tri", duty = 0.5, gain = 1, a, d, s, r = 0.06, vib = null }) {
  const env = adsr(hold, { a, d, s, r });
  const f = vib
    ? (t) => freq * (1 + vib.depth * Math.min(1, Math.max(0, (t - 0.1) / 0.15)) * Math.sin(TAU * vib.rate * t))
    : freq;
  return tone(out, { at, dur: hold + r, freq: f, shape, duty, env, gain });
}

/**
 * Add filtered noise to `out`. lp / hp / bp are cutoffs in Hz (number or fn(t)); bp is a band-pass with
 * unity peak gain and resonance q; lp2 cascades the low-pass twice for a steeper roll-off.
 */
export function noise(out, { at = 0, dur, seed = 1, env = null, gain = 1, lp = null, lp2 = false, hp = null, bp = null, q = 1 }) {
  const n = Math.round(dur * SR), tmp = new Float32Array(n), rand = makeRng(seed);
  for (let i = 0; i < n; i++) tmp[i] = rand() * 2 - 1;
  if (bp) filter(tmp, "bp", bp, q);
  if (lp) {
    filter(tmp, "lp", lp);
    if (lp2) filter(tmp, "lp", lp);
  }
  if (hp) filter(tmp, "hp", hp);
  const start = Math.round(at * SR), N = out.length;
  for (let i = 0; i < n; i++) {
    const j = start + i;
    if (j >= N) break;
    out[j] += tmp[i] * gain * (env ? env(i / SR) : 1);
  }
  return out;
}

/** dst += src * gain, starting at `at` seconds. */
export function add(dst, src, gain = 1, at = 0) {
  const start = Math.round(at * SR);
  for (let i = 0; i < src.length; i++) {
    const j = start + i;
    if (j >= dst.length) break;
    dst[j] += src[i] * gain;
  }
  return dst;
}

// ── effects (in place) ───────────────────────────────────────────────────────

/** State-variable filter (TPT form, stable under fast cutoff sweeps). type: "lp" | "hp" | "bp". */
export function filter(buf, type, cutoff, q = 0.707) {
  const fn = typeof cutoff === "function" ? cutoff : null, k = 1 / q, top = SR * 0.45;
  let ic1 = 0, ic2 = 0, g = 0, a1 = 0, a2 = 0, a3 = 0;
  const set = (f) => {
    g = Math.tan((Math.PI * Math.min(f, top)) / SR);
    a1 = 1 / (1 + g * (g + k));
    a2 = g * a1;
    a3 = g * a2;
  };
  set(fn ? fn(0) : cutoff);
  for (let i = 0; i < buf.length; i++) {
    if (fn && (i & 15) === 0) set(fn(i / SR));
    const v0 = buf[i], v3 = v0 - ic2, v1 = a1 * ic1 + a2 * v3, v2 = ic2 + a2 * ic1 + a3 * v3;
    ic1 = 2 * v1 - ic1;
    ic2 = 2 * v2 - ic2;
    buf[i] = type === "lp" ? v2 : type === "bp" ? k * v1 : v0 - k * v1 - v2;
  }
  return buf;
}

/** Feedback echo. */
export function echo(buf, timeSec, feedback = 0.3, mix = 0.25) {
  const d = Math.max(1, Math.round(timeSec * SR)), line = new Float32Array(d);
  let p = 0;
  for (let i = 0; i < buf.length; i++) {
    const o = line[p];
    line[p] = buf[i] + o * feedback;
    buf[i] += o * mix;
    if (++p >= d) p = 0;
  }
  return buf;
}

/** Schroeder reverb: four damped combs into two all-passes, wet mixed into the dry signal. */
export function reverb(buf, { mix = 0.25, feedback = 0.8, damp = 0.35 } = {}) {
  const combs = [1557, 1617, 1491, 1422].map((d) => ({ b: new Float32Array(d), i: 0, lp: 0 }));
  const aps = [225, 556].map((d) => ({ b: new Float32Array(d), i: 0 }));
  for (let i = 0; i < buf.length; i++) {
    const x = buf[i];
    let y = 0;
    for (const c of combs) {
      const o = c.b[c.i];
      c.lp = o + damp * (c.lp - o);
      c.b[c.i] = x + c.lp * feedback;
      if (++c.i >= c.b.length) c.i = 0;
      y += o;
    }
    y *= 0.25;
    for (const a of aps) {
      const o = a.b[a.i];
      a.b[a.i] = y + o * 0.5;
      if (++a.i >= a.b.length) a.i = 0;
      y = o - 0.5 * y;
    }
    buf[i] = x + y * mix;
  }
  return buf;
}

/** Soft-clip above `knee` (linear below it), so stacked layers never reach the rails. */
export function softLimit(buf, knee = 0.6) {
  const span = 1 - knee;
  for (let i = 0; i < buf.length; i++) {
    const x = buf[i], ax = Math.abs(x);
    if (ax > knee) buf[i] = Math.sign(x) * (knee + span * Math.tanh((ax - knee) / span));
  }
  return buf;
}

/** One-pole DC blocker. */
export function dcBlock(buf, fc = 12) {
  const R = 1 - (TAU * fc) / SR;
  let x1 = 0, y1 = 0;
  for (let i = 0; i < buf.length; i++) {
    const x = buf[i];
    y1 = x - x1 + R * y1;
    x1 = x;
    buf[i] = y1;
  }
  return buf;
}

// ── finishing ────────────────────────────────────────────────────────────────

/** Raised-cosine fades at both ends, so a sound starts and ends at zero. */
export function fadeEdges(buf, inSec = 0.003, outSec = 0.012) {
  const ni = Math.min(Math.round(inSec * SR), buf.length), no = Math.min(Math.round(outSec * SR), buf.length);
  for (let i = 0; i < ni; i++) buf[i] *= 0.5 - 0.5 * Math.cos((Math.PI * i) / ni);
  for (let i = 0; i < no; i++) buf[buf.length - 1 - i] *= 0.5 - 0.5 * Math.cos((Math.PI * i) / no);
  return buf;
}

export const peakOf = (buf) => {
  let p = 0;
  for (let i = 0; i < buf.length; i++) {
    const a = Math.abs(buf[i]);
    if (a > p) p = a;
  }
  return p;
};

export const rmsOf = (buf) => {
  let s = 0;
  for (let i = 0; i < buf.length; i++) s += buf[i] * buf[i];
  return Math.sqrt(s / Math.max(1, buf.length));
};

/** Scale so the largest sample sits at `peakDb` dBFS. */
export function normalize(buf, peakDb) {
  const g = dbToGain(peakDb) / Math.max(peakOf(buf), 1e-9);
  for (let i = 0; i < buf.length; i++) buf[i] *= g;
  return buf;
}

/** Scale to an RMS level in dBFS. */
export function normalizeRms(buf, rmsDb) {
  const g = dbToGain(rmsDb) / Math.max(rmsOf(buf), 1e-9);
  for (let i = 0; i < buf.length; i++) buf[i] *= g;
  return buf;
}

// ── file output ──────────────────────────────────────────────────────────────

/** Mono 16-bit PCM WAV at SR. */
export function encodeWav(samples) {
  const n = samples.length, b = Buffer.alloc(44 + n * 2);
  b.write("RIFF", 0);
  b.writeUInt32LE(36 + n * 2, 4);
  b.write("WAVEfmt ", 8);
  b.writeUInt32LE(16, 16);
  b.writeUInt16LE(1, 20);
  b.writeUInt16LE(1, 22);
  b.writeUInt32LE(SR, 24);
  b.writeUInt32LE(SR * 2, 28);
  b.writeUInt16LE(2, 32);
  b.writeUInt16LE(16, 34);
  b.write("data", 36);
  b.writeUInt32LE(n * 2, 40);
  for (let i = 0; i < n; i++) b.writeInt16LE(Math.round(Math.max(-1, Math.min(1, samples[i])) * 32767), 44 + i * 2);
  return b;
}

export function writeWav(path, samples) {
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, encodeWav(samples));
  return path;
}

/**
 * The ffmpeg used for OGG output: the first candidate that was built with the libvorbis encoder
 * (ffmpeg's own "vorbis" encoder is experimental, stereo-only and not an option for mono files).
 * Candidates: $FFMPEG, /opt/homebrew/bin/ffmpeg, ffmpeg on PATH. Returns "" when none has it.
 */
let vorbisFfmpeg = null;
export function findVorbisFfmpeg() {
  if (vorbisFfmpeg !== null) return vorbisFfmpeg;
  const candidates = [...new Set([process.env.FFMPEG, "/opt/homebrew/bin/ffmpeg", "ffmpeg"].filter(Boolean))];
  for (const bin of candidates) {
    const r = spawnSync(bin, ["-hide_banner", "-encoders"], { encoding: "utf8" });
    if (r.status === 0 && /^\s*A\S*\s+libvorbis\b/m.test(r.stdout)) return (vorbisFfmpeg = bin);
  }
  return (vorbisFfmpeg = "");
}

/** Encode a WAV to OGG Vorbis (libvorbis, q5, mono, SR). */
export function encodeOgg(wavPath, oggPath) {
  const bin = findVorbisFfmpeg();
  if (!bin) throw new Error("no ffmpeg with the libvorbis encoder found (tried $FFMPEG, /opt/homebrew/bin/ffmpeg, ffmpeg on PATH)");
  const r = spawnSync(bin, ["-y", "-hide_banner", "-loglevel", "error", "-i", wavPath, "-c:a", "libvorbis", "-q:a", "5", "-ar", String(SR), "-ac", "1", oggPath], { encoding: "utf8" });
  if (r.status !== 0) throw new Error("ffmpeg failed: " + r.stderr);
  return oggPath;
}

/** Decode any audio file to mono float samples at SR (used by verify). */
export function decode(path) {
  const r = spawnSync(FFMPEG, ["-hide_banner", "-loglevel", "error", "-i", path, "-f", "f32le", "-acodec", "pcm_f32le", "-ac", "1", "-ar", String(SR), "-"], { maxBuffer: 1 << 30 });
  if (r.status !== 0) throw new Error("ffmpeg failed: " + r.stderr.toString());
  const b = r.stdout;
  return new Float32Array(b.buffer.slice(b.byteOffset, b.byteOffset + b.length));
}
