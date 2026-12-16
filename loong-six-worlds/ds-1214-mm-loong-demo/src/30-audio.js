/* ==========================================================================
   30-audio.js — synthesized score (Web Audio, no samples)
   One 8-note pentatonic motif, re-instrumented in each of the six worlds.
   A woodblock + bell hit lands on every frame crossing.
   ========================================================================== */
const AUDIO_SR = 44100;
const BEAT = 0.6;
const MOTIF_OFF = [0, 3, 5, 7, 10, 7, 5, 3];
const MOTIF_BEAT = [0, 1, 1.5, 2, 3, 4, 4.5, 5];
const MOTIF_DUR = [.9, .45, .45, .9, .9, .45, .45, 1.1];
const CROSSINGS = [1.0, 8.2, 15.4, 22.6, 29.8, 37.0, 44.2];
const CROSS_BELL = [74, 77, 79, 81, 84, 86, 74];

const AUDIO = {
  ctx: null, master: null, graph: null, buffer: null, ready: false, preparing: false, live: false,
  on: false, startedTL: 0, startAt: 0, renderPromise: null, offlinePromise: null, onReady: null
};
function midiHz(m) { return 440 * Math.pow(2, (m - 69) / 12); }

/* ---------- generic synth helpers ---------- */
function RAW_tone(ctx, dest, o) {
  const t = Math.max(0, o.t), dur = Math.max(.04, o.dur || .25);
  const osc = ctx.createOscillator();
  if (o.wave) osc.setPeriodicWave(o.wave); else osc.type = o.type || 'sine';
  osc.frequency.setValueAtTime(Math.max(10, o.freq), t);
  if (o.to) osc.frequency.exponentialRampToValueAtTime(Math.max(10, o.to), t + Math.min(dur, o.glide || dur));
  if (o.detune) osc.detune.setValueAtTime(o.detune, t);
  if (o.vib) {
    const lfo = ctx.createOscillator(); lfo.frequency.value = o.vib.f; const lg = ctx.createGain(); lg.gain.value = o.vib.c;
    lfo.connect(lg); lg.connect(osc.detune); lfo.start(t); lfo.stop(t + dur + .08);
  }
  const g = ctx.createGain(), pk = Math.max(.0003, o.gain === undefined ? .1 : o.gain);
  const a = Math.min(Math.max(.004, o.a === undefined ? .008 : o.a), dur * .5);
  const r = Math.min(Math.max(.02, o.r === undefined ? .06 : o.r), dur * .6);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(pk, t + a);
  if (o.sustain !== undefined) {
    const sus = Math.max(.0003, pk * o.sustain), d = Math.min(dur - a - r, Math.max(.02, o.d === undefined ? .12 : o.d));
    g.gain.exponentialRampToValueAtTime(sus, t + a + d);
    g.gain.setValueAtTime(sus, t + dur - r);
  } else {
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  }
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur + .01);
  let last = osc;
  if (o.lp || o.hp || o.bp) {
    const f = ctx.createBiquadFilter();
    f.type = o.lp ? 'lowpass' : o.hp ? 'highpass' : 'bandpass';
    f.frequency.setValueAtTime(o.lp || o.hp || o.bp, t);
    if (o.f2) f.frequency.exponentialRampToValueAtTime(o.f2, t + Math.min(dur, o.glide || dur));
    f.Q.value = o.q === undefined ? .7 : o.q;
    last.connect(f); last = f;
  }
  last.connect(g);
  if (o.pan !== undefined && ctx.createStereoPanner) { const p = ctx.createStereoPanner(); p.pan.value = o.pan; g.connect(p); p.connect(dest); }
  else g.connect(dest);
  osc.start(t); osc.stop(t + dur + .08);
}
function RAW_noise(ctx, dest, noiseBuf, o) {
  const t = Math.max(0, o.t), dur = Math.max(.015, o.dur || .08);
  const src = ctx.createBufferSource(); src.buffer = noiseBuf; src.loop = true;
  const f = ctx.createBiquadFilter();
  f.type = o.lp ? 'lowpass' : o.hp ? 'highpass' : o.bp ? 'bandpass' : 'bandpass';
  f.frequency.setValueAtTime(o.lp || o.hp || o.bp || 1200, t);
  if (o.f2) f.frequency.exponentialRampToValueAtTime(o.f2, t + dur);
  f.Q.value = o.q === undefined ? 1 : o.q;
  const g = ctx.createGain(), pk = Math.max(.0003, o.gain === undefined ? .1 : o.gain);
  const a = Math.min(Math.max(.002, o.a === undefined ? .004 : o.a), dur * .5);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(pk, t + a);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  src.connect(f); f.connect(g);
  if (o.pan !== undefined && ctx.createStereoPanner) { const p = ctx.createStereoPanner(); p.pan.value = o.pan; g.connect(p); p.connect(dest); }
  else g.connect(dest);
  const off = mod((t * 0.731 + (o.seed || 0) * 0.217), 1.5);
  src.start(t, off); src.stop(t + dur + .04);
}
function RAW_bell(ctx, dest, noiseBuf, t, freq, dur, gain, partials, pan) {
  partials = partials || [[1, 1], [2.01, .44], [2.76, .28], [4.07, .18], [5.4, .11], [8.93, .06]];
  partials.forEach((p, i) => {
    RAW_tone(ctx, dest, { type: 'sine', t: t + i * .002, freq: freq * p[0] * (1 + (i % 2 ? .0009 : -.0006)), dur: dur * (1 - i * .085), gain: gain * p[1], a: .006, pan: pan === undefined ? (i % 2 ? .14 : -.14) : pan });
  });
}
function RAW_woodblock(ctx, dest, noiseBuf, t, gain, high) {
  const f = high ? 1180 : 880;
  RAW_tone(ctx, dest, { type: 'sine', t, freq: f * 1.12, to: f * .82, glide: .045, dur: .085, gain: gain * .85, a: .003, pan: high ? .18 : -.12 });
  RAW_noise(ctx, dest, noiseBuf, { bp: high ? 2300 : 1650, q: 5.5, t, dur: .055, gain: gain * .85, pan: high ? .18 : -.12 });
  RAW_tone(ctx, dest, { type: 'triangle', t, freq: f * 2.04, dur: .03, gain: gain * .28, a: .002 });
}
function makeNoiseBuffer(ctx, seconds) {
  const len = Math.floor(ctx.sampleRate * (seconds || 2));
  const buf = ctx.createBuffer(1, len, ctx.sampleRate), d = buf.getChannelData(0), rnd = mulberry32(4242);
  for (let i = 0; i < len; i++) d[i] = rnd() * 2 - 1;
  return buf;
}
function makeReverbImpulse(ctx, seconds) {
  const sr = ctx.sampleRate, len = Math.floor(sr * seconds), buf = ctx.createBuffer(2, len, sr);
  for (let ch = 0; ch < 2; ch++) {
    const d = buf.getChannelData(ch), rnd = mulberry32(700 + ch * 13); let lp = 0, energy = 0;
    for (let i = 0; i < len; i++) {
      const u = i / len, env = Math.pow(1 - u, 2.8) * (i < sr * .012 ? i / (sr * .012) : 1);
      const w = rnd() * 2 - 1; lp = lp + .32 * (w - lp);
      d[i] = lp * env; energy += d[i] * d[i];
    }
    const norm = 1 / Math.sqrt(energy || 1);
    for (let i = 0; i < len; i++) d[i] *= norm;
  }
  return buf;
}
function makePluckBuffer(ctx, freq, dur, decayDur, bright, seed, key) {
  const cache = makePluckBuffer.cache || (makePluckBuffer.cache = new Map());
  if (cache.has(key)) return cache.get(key);
  const sr = ctx.sampleRate, N = Math.max(2, Math.round(sr / freq)), len = Math.floor(sr * dur);
  const buf = ctx.createBuffer(1, len, sr), d = buf.getChannelData(0), rnd = mulberry32(seed || 1);
  const ring = new Float32Array(N); let prev = 0, mean = 0;
  const k = .12 + bright * .78;
  for (let i = 0; i < N; i++) { const w = rnd() * 2 - 1; prev += k * (w - prev); ring[i] = prev; mean += prev; }
  mean /= N; for (let i = 0; i < N; i++) { ring[i] -= mean; }
  const fb = Math.exp(Math.log(.005) / Math.max(1, decayDur * freq));
  let idx = 0;
  for (let i = 0; i < len; i++) {
    const cur = ring[idx], nxt = ring[(idx + 1) % N];
    d[i] = cur; ring[idx] = fb * .5 * (cur + nxt); idx = (idx + 1) % N;
  }
  const fade = Math.min(1500, Math.floor(len * .1));
  for (let i = 0; i < fade; i++) d[len - 1 - i] *= i / fade;
  let pk = 0; for (let i = 0; i < len; i++) { const a = Math.abs(d[i]); if (a > pk) pk = a; }
  const sc = pk > .0001 ? .9 / pk : 0; for (let i = 0; i < len; i++) d[i] *= sc;
  /* tiny attack softener */
  for (let i = 0; i < Math.min(32, len); i++) d[i] *= i / 32;
  cache.set(key, buf);
  return buf;
}
function RAW_pluck(ctx, dest, t, midi, dur, o) {
  o = o || {};
  const freq = midiHz(midi), key = ctx.sampleRate + '|' + midi + '|' + dur + '|' + (o.decay || 1.5) + '|' + (o.bright || .4) + '|' + (o.seed || 3);
  const buf = makePluckBuffer(ctx, freq, dur, o.decay || 1.5, o.bright === undefined ? .4 : o.bright, o.seed || 3, key);
  const src = ctx.createBufferSource(); src.buffer = buf;
  const g = ctx.createGain(); g.gain.value = o.gain === undefined ? .3 : o.gain;
  src.connect(g);
  if (o.pan !== undefined && ctx.createStereoPanner) { const p = ctx.createStereoPanner(); p.pan.value = o.pan; g.connect(p); p.connect(dest); }
  else g.connect(dest);
  src.start(Math.max(0, t));
}
function makePulseWave(ctx, duty) {
  const n = 32, real = new Float32Array(n), imag = new Float32Array(n);
  for (let i = 1; i < n; i++) real[i] = (2 / (i * Math.PI)) * Math.sin(i * Math.PI * duty);
  return ctx.createPeriodicWave(real, imag, { disableNormalization: false });
}

/* ---------- the 50-second score ---------- */
function buildScore(ctx, master, opt) {
  opt = opt || {};
  const _start = opt.start === undefined ? -1e9 : opt.start;
  const _end = opt.end === undefined ? 1e9 : opt.end;
  const _shift = opt.shift || 0;
  const _floor = opt.floor === undefined ? .008 : opt.floor;
  const _ok = t => t >= _start - .02 && t <= _end + .02;
  const _st = t => Math.max(_floor, t + _shift);
  /* time-shifting / windowing facades: the same score code drives the offline bounce and realtime playback */
  function aTone(c, d, o) { if (!o || !_ok(o.t)) return; RAW_tone(c, d, Object.assign({}, o, { t: _st(o.t) })); }
  function aNoise(c, d, buf, o) { if (!o || !_ok(o.t)) return; RAW_noise(c, d, buf, Object.assign({}, o, { t: _st(o.t) })); }
  function aBell(c, d, buf, t, freq, dur, gain, partials, pan) {
    if (!_ok(t)) return;
    partials = partials || [[1, 1], [2.01, .44], [2.76, .28], [4.07, .18], [5.4, .11], [8.93, .06]];
    const tt = _st(t);
    partials.forEach((p, i) => RAW_tone(c, d, { type: 'sine', t: tt + i * .002, freq: freq * p[0] * (1 + (i % 2 ? .0009 : -.0006)), dur: dur * (1 - i * .085), gain: gain * p[1], a: .006, pan: pan === undefined ? (i % 2 ? .14 : -.14) : pan }));
  }
  function aWoodblock(c, d, buf, t, gain, high) { if (!_ok(t)) return; RAW_woodblock(c, d, buf, _st(t), gain, high); }
  function aPluck(c, d, t, midi, dur, o) { if (!_ok(t)) return; RAW_pluck(c, d, _st(t), midi, dur, o); }
  const noiseBuf = makeNoiseBuffer(ctx, 2), reverbIn = ctx.createGain();
  const conv = ctx.createConvolver(); conv.buffer = makeReverbImpulse(ctx, 2.7);
  const wet = ctx.createGain(); wet.gain.value = .62;
  reverbIn.connect(conv); conv.connect(wet); wet.connect(master);
  function bus(wetSend, gain) {
    const b = ctx.createGain(); b.gain.value = gain === undefined ? 1 : gain; b.connect(master);
    const s = ctx.createGain(); s.gain.value = wetSend; b.connect(s); s.connect(reverbIn);
    return b;
  }
  const wave25 = makePulseWave(ctx, .25), wave12 = makePulseWave(ctx, .125), wave50 = makePulseWave(ctx, .5);
  const NO = 0.01;

  /* ---- 0 · intro swell (title card) ---- */
  {
    const b = bus(.5, 2.0);
    aNoise(ctx, b, noiseBuf, { bp: 380, f2: 1900, q: .7, t: .02, dur: 1.05, gain: .075, a: .35 });
    aTone(ctx, b, { type: 'sine', t: .02, freq: midiHz(50), dur: 1.05, gain: .07, a: .25 });
    aTone(ctx, b, { type: 'sine', t: .02, freq: midiHz(57), dur: 1.05, gain: .045, a: .3 });
  }

  /* ---- 1 · 汉画像石拓片 — bronze chime, plucked se, stone drum ---- */
  {
    const ws = WORLD_START[0], b = bus(.46, 1.78);
    for (let r = 0; r < 2; r++) {
      const base = ws + NO + r * 3.6;
      for (let i = 0; i < 8; i++) {
        const t = base + MOTIF_BEAT[i] * BEAT, m = 50 + MOTIF_OFF[i], dur = MOTIF_DUR[i] * BEAT;
        aPluck(ctx, b, t, m, 1.5, { decay: 1.35, bright: .24, gain: .26, pan: -.1, seed: 11 + i });
        if (i === 0 || i === 3 || i === 4) aBell(ctx, b, noiseBuf, t + .01, midiHz(m + 12), 1.5, .045, [[1, 1], [2.38, .35], [3.9, .22], [5.1, .12]], i % 2 ? .18 : -.18);
      }
      aTone(ctx, b, { type: 'sine', t: base, freq: 86, to: 48, glide: .22, dur: .5, gain: .30, a: .006 });
      aNoise(ctx, b, noiseBuf, { bp: 240, q: 1.1, t: base, dur: .22, gain: .09 });
      aTone(ctx, b, { type: 'sine', t: base + 1.8, freq: 78, to: 44, glide: .22, dur: .48, gain: .23, a: .006 });
      aNoise(ctx, b, noiseBuf, { bp: 210, q: 1.1, t: base + 1.8, dur: .2, gain: .07 });
      aNoise(ctx, b, noiseBuf, { bp: 1650, q: 4.5, t: base + 2 * BEAT, dur: .06, gain: .085 });
      aNoise(ctx, b, noiseBuf, { bp: 1850, q: 4.5, t: base + 5 * BEAT, dur: .06, gain: .07 });
    }
  }

  /* ---- 2 · 宋代水墨 — guqin plucks + bamboo flute, long reverb ---- */
  {
    const ws = WORLD_START[1], b = bus(.68, 1.55);
    for (let r = 0; r < 2; r++) {
      const base = ws + .025 + r * 3.6;
      for (let i = 0; i < 8; i++) {
        const t = base + MOTIF_BEAT[i] * BEAT, m = 50 + MOTIF_OFF[i], dur = MOTIF_DUR[i] * BEAT;
        aPluck(ctx, b, t, m, 2.7, { decay: 2.3, bright: .15, gain: .25, pan: -.08, seed: 21 + i });
        if (i === 0) aPluck(ctx, b, t + .015, m - 12, 2.8, { decay: 2.2, bright: .12, gain: .16, seed: 31 });
        const fm = 62 + MOTIF_OFF[i];
        aTone(ctx, b, { type: 'sine', t: t + .012, freq: midiHz(fm), dur: Math.max(.34, dur + .16), gain: .085, a: .085, r: .14, sustain: .82, d: .1, vib: { f: 4.8, c: 5 }, lp: 2500, pan: .16 });
        aTone(ctx, b, { type: 'triangle', t: t + .012, freq: midiHz(fm), dur: Math.max(.3, dur + .1), gain: .022, a: .1, r: .14, lp: 1600, pan: .12 });
        aNoise(ctx, b, noiseBuf, { bp: 2400, q: 1.2, t: t + .02, dur: Math.min(.5, dur * .8), gain: .013, a: .08, pan: .16, seed: i });
      }
      aBell(ctx, b, noiseBuf, base, midiHz(50), 2.2, .05, [[1, 1], [2.0, .3], [3.0, .16], [4.1, .08]], -.1);
      aTone(ctx, b, { type: 'sine', t: base + 3 * BEAT, freq: 92, to: 58, dur: .35, gain: .08, a: .02 });
    }
    /* soft wind bed */
    aNoise(ctx, b, noiseBuf, { bp: 520, f2: 720, q: .5, t: ws, dur: 7.1, gain: .022, a: 1.4, pan: -.2, seed: 55 });
  }

  /* ---- 3 · 北方剪纸 — bright pipa plucks, glock, crisp clappers ---- */
  {
    const ws = WORLD_START[2], b = bus(.26, 3.25);
    for (let r = 0; r < 2; r++) {
      const base = ws + NO + r * 3.6;
      for (let i = 0; i < 8; i++) {
        const t = base + MOTIF_BEAT[i] * BEAT, m = 62 + MOTIF_OFF[i], dur = MOTIF_DUR[i] * BEAT;
        aPluck(ctx, b, t, m, 1.05, { decay: .95, bright: .66, gain: .27, pan: .1, seed: 41 + i });
        aPluck(ctx, b, t + .004, m + 12, .58, { decay: .52, bright: .78, gain: .10, pan: -.22, seed: 51 + i });
        aTone(ctx, b, { type: 'sine', t: t + .008, freq: midiHz(m + 24), dur: .28, gain: .03, a: .003, pan: .25 });
      }
      for (let k = 0; k < 6; k++) {
        const t = base + k * BEAT;
        aWoodblock(ctx, b, noiseBuf, t, k % 2 === 0 ? .125 : .07, k % 2 === 1);
        if (k % 2 === 0) aNoise(ctx, b, noiseBuf, { bp: 2100, q: 3.2, t: t + .3, dur: .035, gain: .055, pan: -.2 });
      }
    }
  }

  /* ---- 4 · 机关机械龙 — filtered saw lead, sub pulses, anvils, ratchets ---- */
  {
    const ws = WORLD_START[3], b = bus(.24, 1.25);
    for (let r = 0; r < 2; r++) {
      const base = ws + NO + r * 3.6;
      /* clockwork ratchet: 24 sixteenths per phrase */
      for (let i = 0; i < 24; i++) {
        const t = base + i * .15;
        aNoise(ctx, b, noiseBuf, { hp: 6200, q: 1.1, t, dur: .026, gain: i % 4 === 0 ? .05 : .022, a: .002, pan: i % 2 ? .22 : -.22, seed: i });
      }
      for (let i = 0; i < 8; i++) {
        const t = base + MOTIF_BEAT[i] * BEAT, m = 50 + MOTIF_OFF[i], dur = Math.max(.2, MOTIF_DUR[i] * BEAT * .9);
        aTone(ctx, b, { type: 'sawtooth', t, freq: midiHz(m), dur, gain: .115, a: .012, r: .07, sustain: .58, d: .1, lp: 1380, f2: 620, q: 3.8, pan: -.06 });
        aTone(ctx, b, { type: 'square', t, freq: midiHz(m - 12), dur, gain: .055, a: .012, r: .07, sustain: .6, d: .1, lp: 560, q: 1.2, pan: .08 });
      }
      const bassSeq = [38, 38, 45, 38, 43, 45];
      for (let k = 0; k < 6; k++) {
        const t = base + k * BEAT, f = midiHz(bassSeq[k]);
        aTone(ctx, b, { type: 'triangle', t, freq: f, dur: .31, gain: k === 0 || k === 3 ? .21 : .14, a: .008, r: .05, sustain: .72, d: .08, lp: 300 });
        aTone(ctx, b, { type: 'sine', t, freq: f * 2, dur: .22, gain: .04, a: .006 });
      }
      /* steam puff + anvils + piston thumps */
      aNoise(ctx, b, noiseBuf, { bp: 3100, f2: 1700, q: .9, t: base, dur: .42, gain: .06, a: .02, pan: -.2, seed: 9 });
      [1.5, 2.7, 4.8].forEach((bt, idx) => {
        const t = base + bt, f = midiHz(50 + [0, 7, 3][idx] + 36);
        aNoise(ctx, b, noiseBuf, { bp: 2500, q: 8, t, dur: .11, gain: .13, pan: idx === 1 ? .25 : -.25 });
        aTone(ctx, b, { type: 'sine', t, freq: f, dur: .26, gain: .055, a: .002, pan: idx === 1 ? .25 : -.25 });
      });
      [0, 1.8].forEach(bt => { aTone(ctx, b, { type: 'sine', t: base + bt, freq: 82, to: 44, glide: .16, dur: .3, gain: .22, a: .005 }); });
    }
  }

  /* ---- 5 · 赛博霓虹夜 — detuned saws, arp, sub, delay + wet street pads ---- */
  {
    const ws = WORLD_START[4], b = bus(.28, 1.2);
    /* dotted-eighth delay network */
    const dl = ctx.createDelay(1.0); dl.delayTime.value = .45;
    const fb = ctx.createGain(); fb.gain.value = .30;
    const dlp = ctx.createBiquadFilter(); dlp.type = 'lowpass'; dlp.frequency.value = 2300;
    const dlw = ctx.createGain(); dlw.gain.value = .5;
    b.connect(dl); dl.connect(dlp); dlp.connect(fb); fb.connect(dl); dlp.connect(dlw); dlw.connect(master);
    /* pad bed */
    [50, 57, 62, 65, 69].forEach((m, i) => aTone(ctx, b, { type: 'sawtooth', t: ws + .02, freq: midiHz(m), dur: 7.0, gain: .026, a: 1.1, r: .9, sustain: .8, d: .8, lp: 760, q: 1.1, detune: i % 2 ? 6 : -6, pan: (i - 2) * .16 }));
    for (let r = 0; r < 2; r++) {
      const base = ws + NO + r * 3.6;
      for (let i = 0; i < 8; i++) {
        const t = base + MOTIF_BEAT[i] * BEAT, m = 62 + MOTIF_OFF[i], dur = Math.max(.22, MOTIF_DUR[i] * BEAT * .82);
        aTone(ctx, b, { type: 'sawtooth', t, freq: midiHz(m), dur, gain: .072, a: .012, r: .09, sustain: .55, d: .11, lp: 3100, q: 1.4, detune: -8, pan: -.26 });
        aTone(ctx, b, { type: 'sawtooth', t: t + .004, freq: midiHz(m), dur, gain: .07, a: .012, r: .09, sustain: .55, d: .11, lp: 3200, q: 1.4, detune: 8, pan: .26 });
        aTone(ctx, b, { type: 'square', t, freq: midiHz(m - 12), dur: dur * .9, gain: .025, a: .01, r: .08, sustain: .5, d: .1, lp: 1400, pan: 0 });
      }
    }
    /* running 16th arpeggio */
    const arp = [0, 7, 12, 15, 12, 10, 7, 12, 0, 7, 12, 15, 17, 15, 12, 10];
    for (let i = 0; i < 48; i++) {
      const t = ws + NO + i * .15, m = 62 + arp[i % arp.length];
      aTone(ctx, b, { type: 'square', t, freq: midiHz(m), dur: .105, gain: i % 4 === 0 ? .033 : .024, a: .004, r: .03, lp: 3800, q: 1.6, pan: i % 2 ? -.38 : .38 });
    }
    for (let k = 0; k < 12; k++) {
      const t = ws + NO + k * BEAT;
      aTone(ctx, b, { type: 'sine', t, freq: midiHz(38), dur: .46, gain: k % 4 === 0 ? .18 : .125, a: .012, r: .07, sustain: .7, d: .1 });
      aTone(ctx, b, { type: 'triangle', t, freq: midiHz(50), dur: .3, gain: .055, a: .012, r: .07, sustain: .6, d: .1 });
    }
    for (let k = 0; k < 24; k++) aNoise(ctx, b, noiseBuf, { hp: 7600, q: 1.2, t: ws + NO + k * .3, dur: .03, gain: k % 4 === 2 ? .034 : .02, a: .002, pan: k % 2 ? .3 : -.3, seed: k });
    for (let r = 0; r < 2; r++) {
      const base = ws + NO + r * 3.6;
      [1.2, 2.4].forEach((bt, i) => {
        aNoise(ctx, b, noiseBuf, { bp: 1850, q: .9, t: base + bt, dur: .13, gain: .07, pan: i ? .18 : -.18, seed: 20 + i });
        aTone(ctx, b, { type: 'sine', t: base + bt, freq: 172, to: 120, dur: .09, gain: .05, a: .003 });
      });
      aTone(ctx, b, { type: 'sine', t: base, freq: 128, to: 44, glide: .16, dur: .26, gain: .19, a: .006 });
      aTone(ctx, b, { type: 'sine', t: base + 1.8, freq: 118, to: 42, glide: .16, dur: .25, gain: .15, a: .006 });
    }
  }

  /* ---- 6 · 8-bit 像素 — pulse leads, triangle bass, noise drums, 1UP jingle ---- */
  {
    const ws = WORLD_START[5], b = bus(.16, 1.4);
    const bassSeq = [38, 38, 45, 38, 43, 45];
    for (let r = 0; r < 2; r++) {
      const base = ws + NO + r * 3.6;
      for (let i = 0; i < 8; i++) {
        const t = base + MOTIF_BEAT[i] * BEAT, m = 74 + MOTIF_OFF[i], dur = Math.max(.1, MOTIF_DUR[i] * BEAT * .82);
        aTone(ctx, b, { wave: wave25, t, freq: midiHz(m), dur, gain: .085, a: .003, r: .025, sustain: .82, d: .03, pan: -.08 });
        if (i === 0 || i === 4) aTone(ctx, b, { wave: wave12, t: t + .15, freq: midiHz(m - 12), dur: .18, gain: .035, a: .003, r: .02, pan: .22 });
      }
      for (let k = 0; k < 6; k++) {
        const t = base + k * BEAT;
        aTone(ctx, b, { type: 'triangle', t, freq: midiHz(bassSeq[k]), dur: .26, gain: .17, a: .005, r: .04, sustain: .75, d: .05 });
        if (k % 2 === 0) aTone(ctx, b, { type: 'sine', t, freq: 148, to: 48, glide: .08, dur: .11, gain: .21, a: .003 });
        else { aNoise(ctx, b, noiseBuf, { bp: 1700, q: .8, t, dur: .085, gain: .085, a: .003, seed: k }); aTone(ctx, b, { type: 'triangle', t, freq: 190, to: 120, glide: .05, dur: .06, gain: .045, a: .003 }); }
      }
      for (let k = 0; k < 12; k++) aNoise(ctx, b, noiseBuf, { hp: 7200, q: 1, t: base + k * .3, dur: .022, gain: k % 2 ? .018 : .03, a: .002, pan: .12, seed: k });
    }
    /* 1UP pearl jingle, exactly at COLLECT_T */
    const jt = COLLECT_T, seq = [86, 89, 91, 93, 96, 98];
    seq.forEach((m, i) => aTone(ctx, b, { wave: wave25, t: jt + i * .068, freq: midiHz(m), dur: i === seq.length - 1 ? .36 : .105, gain: i === seq.length - 1 ? .095 : .10, a: .003, r: .03, sustain: .7, d: .04, pan: i % 2 ? .1 : -.1 }));
    aTone(ctx, b, { wave: wave12, t: jt + .41, freq: midiHz(86), dur: .3, gain: .06, a: .003, r: .08, sustain: .7, d: .05 });
    aTone(ctx, b, { wave: wave12, t: jt + .41, freq: midiHz(93), dur: .3, gain: .055, a: .003, r: .08, sustain: .7, d: .05 });
    aNoise(ctx, b, noiseBuf, { hp: 6500, q: 1, t: jt, dur: .3, gain: .048, a: .004, seed: 71 });
  }

  /* ---- crossing hits: woodblock + bell on every frame border ---- */
  CROSSINGS.forEach((ct, i) => {
    const b = bus(.42), last = i === CROSSINGS.length - 1;
    const g = last ? 1.15 : 1;
    aWoodblock(ctx, b, noiseBuf, ct, .30 * g, i % 2 === 0);
    aBell(ctx, b, noiseBuf, ct + .006, midiHz(CROSS_BELL[i]), last ? 3.8 : 2.3, .145 * g);
    if (last) aBell(ctx, b, noiseBuf, ct + .02, midiHz(50), 4.4, .17, [[1, 1], [2.01, .38], [2.76, .22], [4.07, .13], [5.4, .07]]);
    if (!last) aNoise(ctx, b, noiseBuf, { bp: 900, f2: 2800, q: .8, t: ct - .24, dur: .5, gain: .055, a: .16 });
  });

  /* ---- ending chord under the gallery wall ---- */
  {
    const b = bus(.6, 1.3), t0 = WORLDS_END + .02;
    [50, 57, 62, 65, 69, 72].forEach((m, i) => {
      aTone(ctx, b, { type: 'triangle', t: t0, freq: midiHz(m), dur: 5.35, gain: .046, a: 1.1, r: 1.0, sustain: .85, d: .8, pan: (i - 2.5) * .12 });
      aTone(ctx, b, { type: 'sine', t: t0, freq: midiHz(m), dur: 5.35, gain: .05, a: 1.3, r: 1.2, pan: (2.5 - i) * .10 });
    });
    for (let i = 0; i < 6; i++) {
      const t = t0 + 1.2 + i * .55, m = [74, 77, 79, 81, 84, 86][i];
      aPluck(ctx, b, t, m, 1.4, { decay: 1.2, bright: .5, gain: .06, pan: (i % 2 ? .2 : -.2), seed: 80 + i });
    }
  }
}

function normalizeBuffer(buf, target) {
  let peak = 0;
  for (let ch = 0; ch < buf.numberOfChannels; ch++) { const d = buf.getChannelData(ch); for (let i = 0; i < d.length; i++) { const a = Math.abs(d[i]); if (a > peak) peak = a; } }
  if (peak > .0001) { const g = (target || .86) / peak; for (let ch = 0; ch < buf.numberOfChannels; ch++) { const d = buf.getChannelData(ch); for (let i = 0; i < d.length; i++) d[i] *= g; } }
  return peak;
}
async function renderScoreBuffer() {
  const OAC = window.OfflineAudioContext || window.webkitOfflineAudioContext;
  const ctx = new OAC(2, Math.ceil(TOTAL * AUDIO_SR), AUDIO_SR);
  const master = ctx.createGain(); master.gain.value = 1;
  const comp = ctx.createDynamicsCompressor();
  comp.threshold.value = -15; comp.knee.value = 10; comp.ratio.value = 3.2; comp.attack.value = .006; comp.release.value = .18;
  master.connect(comp); comp.connect(ctx.destination);
  buildScore(ctx, master);
  const buf = await ctx.startRendering();
  normalizeBuffer(buf, .90);
  return buf;
}
function getOfflineScore() {
  if (!AUDIO.offlinePromise) AUDIO.offlinePromise = renderScoreBuffer().then(buf => { AUDIO.buffer = buf; return buf; });
  return AUDIO.offlinePromise;
}
function audioBufferToWavBase64(buf) {
  const ch = buf.numberOfChannels, len = buf.length, bytes = 44 + len * ch * 2;
  const ab = new ArrayBuffer(bytes), v = new DataView(ab);
  const wr = (o, s) => { for (let i = 0; i < s.length; i++) v.setUint8(o + i, s.charCodeAt(i)); };
  wr(0, 'RIFF'); v.setUint32(4, bytes - 8, true); wr(8, 'WAVE'); wr(12, 'fmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, ch, true);
  v.setUint32(24, buf.sampleRate, true); v.setUint32(28, buf.sampleRate * ch * 2, true); v.setUint16(32, ch * 2, true); v.setUint16(34, 16, true); wr(36, 'data'); v.setUint32(40, len * ch * 2, true);
  const chans = []; for (let c = 0; c < ch; c++) chans.push(buf.getChannelData(c));
  let off = 44;
  for (let i = 0; i < len; i++) for (let c = 0; c < ch; c++) { let s = Math.max(-1, Math.min(1, chans[c][i])); v.setInt16(off, s < 0 ? s * 0x8000 : s * 0x7FFF, true); off += 2; }
  const u8 = new Uint8Array(ab); let bin = ''; const CH = 0x8000;
  for (let i = 0; i < u8.length; i += CH) bin += String.fromCharCode.apply(null, u8.subarray(i, Math.min(u8.length, i + CH)));
  return btoa(bin);
}

/* ---------- realtime ensemble: the same score code is scheduled straight into a live AudioContext ---------- */
function audioEnsureCtx() {
  if (!AUDIO.ctx) {
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return null;
    AUDIO.ctx = new AC();
  }
  if (AUDIO.ctx.state === 'suspended') { try { AUDIO.ctx.resume(); } catch (e) { } }
  return AUDIO.ctx;
}
function audioStopGraph() {
  if (AUDIO.graph) {
    const g = AUDIO.graph;
    try { g.input.gain.cancelScheduledValues(0); g.input.gain.value = 0; } catch (e) { }
    try { g.input.disconnect(); } catch (e) { }
    try { g.out.disconnect(); } catch (e) { }
    try { g.comp.disconnect(); } catch (e) { }
    AUDIO.graph = null;
  }
}
function audioStartLive(t) {
  if (!AUDIO.on) return;
  const ctx = audioEnsureCtx(); if (!ctx) return;
  audioStopGraph();
  const now = ctx.currentTime, lead = .055;
  const start = clamp(t, 0, TOTAL - .06);
  const input = ctx.createGain(); input.gain.value = .82;
  const comp = ctx.createDynamicsCompressor();
  comp.threshold.value = -16; comp.knee.value = 10; comp.ratio.value = 3.2; comp.attack.value = .005; comp.release.value = .18;
  const out = ctx.createGain(); out.gain.value = 2.1;
  input.connect(comp); comp.connect(out); out.connect(ctx.destination);
  try { buildScore(ctx, input, { start, end: TOTAL, shift: now + lead - start, floor: now + .018 }); }
  catch (e) { console.warn('live audio scheduling', e); }
  AUDIO.graph = { input, comp, out };
  AUDIO.startedTL = start; AUDIO.startAt = now + lead; AUDIO.ready = true;
}
function audioSync(t, playing, scrubbing) {
  if (!AUDIO.on) { audioStopGraph(); return; }
  if (!playing || scrubbing) { audioStopGraph(); return; }
  const ctx = AUDIO.ctx;
  if (!ctx || !AUDIO.graph) { audioStartLive(t); return; }
  const exp = AUDIO.startedTL + Math.max(0, ctx.currentTime - AUDIO.startAt);
  if (Math.abs(exp - t) > .30 || exp > TOTAL + .05) audioStartLive(t);
}
function audioResync(t) { if (AUDIO.on) { audioEnsureCtx(); audioStartLive(t); } }
function audioSetOn(on) {
  AUDIO.on = !!on;
  if (!AUDIO.on) { audioStopGraph(); return; }
  audioEnsureCtx();
  AUDIO.ready = true;
}
window.__renderAudio = async function () {
  const buf = await getOfflineScore();
  return audioBufferToWavBase64(buf);
};
