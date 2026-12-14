/* 配乐：100 BPM，60.0 秒，20 段。全部由 Web Audio 合成，没有任何采样或录音。
   结构：片头 2 拍 + 19 幅画各 4 拍 + 代码编辑器 22 拍。同一主题动机在每一幅里换音阶、换主奏、换配器。
   提供离线渲染（OfflineAudioContext）给成片音轨，也提供实时播放（AudioBufferSourceNode）。 */
(function () {
  const T = window.T;
  const DUR = 60.0, BPM = 100, BEAT = 0.6, EIGHTH = 0.3, SIXT = 0.15;
  const mtof = (m) => 440 * Math.pow(2, (m - 69) / 12);
  const clamp = T.clamp;
  const THEME = [0, 2, 3, 5, 4, 3, 2, 1];
  function degFreq(base, scale, deg) { const n = scale.length, o = Math.floor(deg / n), i = ((deg % n) + n) % n; return mtof(base + 12 * o + scale[i]); }
  function sceneStart(i) { return 1.2 + i * 2.4; }
  const EDIT_T0 = sceneStart(19); // 46.8

  // ---------- 基础：包络、路由、噪声、混响 ----------
  function adsr(ctx, t, dur, peak, a, r, decay, sus) {
    const g = ctx.createGain(); const pk = Math.max(0.0003, peak);
    a = Math.max(0.002, a == null ? 0.01 : a); r = Math.max(0.02, r == null ? 0.12 : r);
    const t1 = t + a, tEnd = Math.max(t + dur, t1 + 0.004);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(pk, t1);
    if (decay) {
      const hold = Math.max(0.0002, pk * (sus == null ? 0.45 : sus));
      const dEnd = Math.min(tEnd, t1 + Math.max(0.015, decay));
      g.gain.exponentialRampToValueAtTime(hold, dEnd);
      if (tEnd > dEnd + 0.002) g.gain.setValueAtTime(hold, tEnd);
    } else g.gain.setValueAtTime(pk, tEnd);
    g.gain.exponentialRampToValueAtTime(0.0001, tEnd + r);
    return g;
  }
  function route(ctx, node, o) {
    o = o || {}; const b = ctx._buses; let last = node;
    const pan = o.pan || 0;
    if (pan) { const p = ctx.createStereoPanner(); p.pan.value = clamp(pan, -1, 1); last.connect(p); last = p; }
    const dry = o.dry == null ? 1 : o.dry;
    if (dry >= 0.999) last.connect(b.dry); else if (dry > 0) { const d = ctx.createGain(); d.gain.value = dry; last.connect(d); d.connect(b.dry); }
    const wet = o.wet == null ? 0.2 : o.wet;
    if (wet > 0) { const w = ctx.createGain(); w.gain.value = wet; last.connect(w); w.connect(b.rev); }
  }
  function noiseSource(ctx, t, dur, off, rate) {
    const s = ctx.createBufferSource(); s.buffer = ctx._noise; s.loop = true; if (rate) s.playbackRate.value = rate;
    s.start(t, (off || 0) % 1.8); s.stop(t + dur + 0.04); return s;
  }
  function noiseHit(ctx, t, dur, g, o) {
    o = o || {}; const src = noiseSource(ctx, t, dur, o.off || 0, o.rate);
    const flt = ctx.createBiquadFilter(); flt.type = o.type || 'bandpass'; flt.frequency.setValueAtTime(o.f || 2000, t);
    if (o.f2) flt.frequency.exponentialRampToValueAtTime(Math.max(40, o.f2), t + dur); flt.Q.value = o.q == null ? 0.8 : o.q;
    const a = o.a == null ? 0.003 : o.a;
    const env = ctx.createGain(); env.gain.setValueAtTime(0.0001, t); env.gain.linearRampToValueAtTime(Math.max(0.0003, g), t + a); env.gain.exponentialRampToValueAtTime(0.0001, t + Math.max(dur, a + 0.01));
    src.connect(flt); flt.connect(env); route(ctx, env, o);
  }
  function whoosh(ctx, t, dur, g, o) {
    o = o || {}; const src = noiseSource(ctx, t, dur, o.off || 0.3);
    const flt = ctx.createBiquadFilter(); flt.type = 'bandpass'; flt.Q.value = o.q || 0.85;
    flt.frequency.setValueAtTime(o.f0 || 320, t); flt.frequency.exponentialRampToValueAtTime(o.f1 || 2300, t + dur * 0.55); flt.frequency.exponentialRampToValueAtTime(o.f2 || 760, t + dur);
    const env = ctx.createGain(); env.gain.setValueAtTime(0.0001, t); env.gain.linearRampToValueAtTime(Math.max(0.0003, g), t + dur * 0.46); env.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    const pan = ctx.createStereoPanner(); pan.pan.setValueAtTime(o.pan0 == null ? -0.55 : o.pan0, t); pan.pan.linearRampToValueAtTime(o.pan1 == null ? 0.55 : o.pan1, t + dur);
    src.connect(flt); flt.connect(env); env.connect(pan);
    const d = ctx.createGain(); d.gain.value = 0.9; pan.connect(d); d.connect(ctx._buses.dry);
    const w = ctx.createGain(); w.gain.value = o.wet == null ? 0.5 : o.wet; pan.connect(w); w.connect(ctx._buses.rev);
  }

  // ---------- 合成器音色 ----------
  function tone(ctx, t, f, dur, g, o) {
    o = o || {}; const osc = ctx.createOscillator(); osc.type = o.type || 'sine';
    const tEndAbs = t + Math.max(0.01, dur);
    osc.frequency.setValueAtTime(f, t);
    if (o.f2) osc.frequency.exponentialRampToValueAtTime(Math.max(20, o.f2), t + (o.glide || dur));
    if (o.detune) osc.detune.setValueAtTime(o.detune, t);
    let last = osc;
    if (o.lp) {
      const flt = ctx.createBiquadFilter(); flt.type = o.ft || 'lowpass'; flt.Q.value = o.q == null ? 0.8 : o.q;
      flt.frequency.setValueAtTime(o.lp, t); if (o.lp2) flt.frequency.exponentialRampToValueAtTime(Math.max(80, o.lp2), t + dur);
      osc.connect(flt); last = flt;
    }
    const r = o.r == null ? 0.12 : o.r;
    const env = adsr(ctx, t, dur, g, o.a == null ? 0.01 : o.a, r, o.decay, o.sus);
    last.connect(env); route(ctx, env, o);
    if (o.vib) {
      const lfo = ctx.createOscillator(), lg = ctx.createGain(); lfo.frequency.setValueAtTime(o.vib, t);
      lg.gain.setValueAtTime(f * (o.vibDepth == null ? 0.006 : o.vibDepth), t); lfo.connect(lg); lg.connect(osc.frequency);
      lfo.start(t); lfo.stop(t + dur + r + 0.08);
    }
    osc.start(t); osc.stop(t + dur + r + 0.06);
    return env;
  }
  function fm(ctx, t, f, dur, g, o) {
    o = o || {}; const car = ctx.createOscillator(), mod = ctx.createOscillator(), mg = ctx.createGain();
    car.type = o.type || 'sine'; mod.type = o.modType || 'sine'; car.frequency.setValueAtTime(f, t); mod.frequency.setValueAtTime(f * (o.ratio || 2.01), t);
    const idx = o.index == null ? 2.2 : o.index;
    mg.gain.setValueAtTime(f * idx, t); mg.gain.exponentialRampToValueAtTime(Math.max(0.5, f * (o.indexEnd == null ? 0.03 : o.indexEnd)), t + Math.min(dur + 0.1, o.idxT || dur * 0.7));
    mod.connect(mg); mg.connect(car.frequency);
    const env = ctx.createGain(); const a = o.a == null ? 0.004 : o.a;
    env.gain.setValueAtTime(0.0001, t); env.gain.linearRampToValueAtTime(Math.max(0.0003, g), t + a); env.gain.exponentialRampToValueAtTime(0.0001, t + Math.max(dur, a + 0.02));
    car.connect(env); route(ctx, env, o);
    mod.start(t); car.start(t); mod.stop(t + dur + 0.1); car.stop(t + dur + 0.12);
  }
  function pluck(ctx, t, f, dur, g, o) {
    o = o || {}; const flt = ctx.createBiquadFilter(); flt.type = 'lowpass'; flt.Q.value = o.q == null ? 1.0 : o.q;
    const br = o.bright || 3200;
    flt.frequency.setValueAtTime(br, t); flt.frequency.exponentialRampToValueAtTime(Math.max(140, o.lpEnd || 480), t + Math.max(0.06, dur * 0.72));
    const types = o.types || ['triangle', 'sawtooth']; const mix2 = o.mix2 == null ? 0.22 : o.mix2;
    for (let i = 0; i < types.length; i++) {
      const osc = ctx.createOscillator(); osc.type = types[i]; osc.frequency.setValueAtTime(f, t); osc.detune.setValueAtTime(i ? (o.detune || 5) : 0, t);
      if (o.bend) { osc.frequency.setValueAtTime(f * Math.pow(2, o.bend / 12), t); osc.frequency.exponentialRampToValueAtTime(f, t + (o.bendT || 0.07)); }
      const og = ctx.createGain(); og.gain.value = i ? mix2 : 1; osc.connect(og); og.connect(flt); osc.start(t); osc.stop(t + dur + 0.08);
    }
    const env = ctx.createGain(); const a = o.a == null ? 0.004 : o.a;
    env.gain.setValueAtTime(0.0001, t); env.gain.linearRampToValueAtTime(Math.max(0.0003, g), t + a); env.gain.exponentialRampToValueAtTime(0.0001, t + Math.max(dur, a + 0.03));
    flt.connect(env); route(ctx, env, o);
    if (o.noise) noiseHit(ctx, t, 0.02, g * 0.25, { type: 'highpass', f: 3200, wet: 0 });
  }
  function pad(ctx, t, midis, dur, g, o) {
    o = o || {}; const flt = ctx.createBiquadFilter(); flt.type = o.ft || 'lowpass'; flt.Q.value = o.q == null ? 0.6 : o.q;
    flt.frequency.setValueAtTime(o.lp || 1100, t); if (o.lp2) flt.frequency.linearRampToValueAtTime(o.lp2, t + dur);
    const env = adsr(ctx, t, dur, g, o.a == null ? 0.24 : o.a, o.r == null ? 0.4 : o.r, 0);
    flt.connect(env); route(ctx, env, { pan: o.pan || 0, wet: o.wet == null ? 0.38 : o.wet, dry: o.dry });
    const voices = o.voices || 2, det = o.detune == null ? 7 : o.detune, n = midis.length;
    for (let k = 0; k < n; k++) for (let v = 0; v < voices; v++) {
      const osc = ctx.createOscillator(); osc.type = o.type || 'sawtooth'; osc.frequency.setValueAtTime(mtof(midis[k]), t);
      osc.detune.setValueAtTime((v - (voices - 1) / 2) * det, t);
      const og = ctx.createGain(); og.gain.value = 0.9 / (n * voices); osc.connect(og); og.connect(flt);
      osc.start(t); osc.stop(t + dur + (o.r == null ? 0.4 : o.r) + 0.08);
    }
    if (o.sub) for (const m of midis.slice(0, 1)) tone(ctx, t, mtof(m - 12), dur, g * 0.6, { type: 'sine', a: o.a == null ? 0.24 : o.a, r: o.r == null ? 0.4 : o.r, wet: 0.1 });
  }
  function bass(ctx, t, f, dur, g, o) {
    o = o || {};
    tone(ctx, t, f, dur, g, { type: o.type || 'sine', a: o.a == null ? 0.012 : o.a, r: o.r == null ? 0.1 : o.r, decay: o.decay, sus: o.sus, wet: o.wet == null ? 0.05 : o.wet, pan: 0, f2: o.f2 });
    if (o.click !== false) tone(ctx, t, f * 2, Math.min(dur, 0.09), g * 0.22, { type: 'triangle', lp: 480, a: 0.004, r: 0.08, wet: 0 });
  }
  function tremoloPad(ctx, t, midis, dur, g, o) {
    o = o || {}; const flt = ctx.createBiquadFilter(); flt.type = 'lowpass'; flt.frequency.value = o.lp || 1400; flt.Q.value = 1.2;
    const env = adsr(ctx, t, dur, g, o.a == null ? 0.08 : o.a, o.r == null ? 0.2 : o.r, 0);
    const trem = ctx.createGain(); trem.gain.value = 0.55;
    const lfo = ctx.createOscillator(), lg = ctx.createGain(); lfo.frequency.value = o.rate || 11.5; lg.gain.value = 0.5; lfo.connect(lg); lg.connect(trem.gain); lfo.start(t); lfo.stop(t + dur + 0.5);
    flt.connect(trem); trem.connect(env); route(ctx, env, o);
    for (const m of midis) for (const d of [-8, 6]) { const osc = ctx.createOscillator(); osc.type = 'sawtooth'; osc.frequency.value = mtof(m); osc.detune.value = d; const og = ctx.createGain(); og.gain.value = 0.8 / (midis.length * 2); osc.connect(og); og.connect(flt); osc.start(t); osc.stop(t + dur + 0.55); }
  }

  // 常用音色包装
  function flute(ctx, t, f, dur, g, o) { o = o || {}; tone(ctx, t, f, dur, g, { type: 'sine', a: o.a || 0.045, r: 0.14, vib: o.vib || 5.1, vibDepth: 0.006, wet: o.wet == null ? 0.32 : o.wet, pan: o.pan || 0.05 }); tone(ctx, t, f * 2, dur, g * 0.16, { type: 'triangle', a: o.a || 0.045, r: 0.14, wet: 0.2, pan: o.pan || 0.05 }); noiseHit(ctx, t, Math.min(0.12, dur * 0.5), g * 0.2, { type: 'bandpass', f: Math.min(6000, f * 2.2), q: 1.6, a: 0.03, wet: 0.15, pan: o.pan || 0.05 }); }
  function reed(ctx, t, f, dur, g, o) { o = o || {}; tone(ctx, t, f, dur, g, { type: 'sawtooth', lp: 1550, a: o.a || 0.022, r: 0.1, vib: o.vib || 5.4, vibDepth: 0.006, wet: o.wet == null ? 0.26 : o.wet, pan: o.pan || 0 }); tone(ctx, t, f, dur, g * 0.42, { type: 'square', lp: 2000, a: 0.022, r: 0.1, wet: 0.2, pan: o.pan || 0 }); noiseHit(ctx, t, 0.06, g * 0.12, { type: 'bandpass', f: f * 2, q: 1.4, a: 0.02, wet: 0.1 }); }
  function brass(ctx, t, f, dur, g, o) { o = o || {}; tone(ctx, t, f, dur, g, { type: 'sawtooth', lp: o.lp || 2200, q: 1.1, a: o.a || 0.03, r: 0.12, vib: 4.6, vibDepth: 0.004, wet: o.wet == null ? 0.28 : o.wet, pan: o.pan || 0 }); tone(ctx, t, f, dur, g * 0.4, { type: 'square', lp: 1500, a: 0.04, r: 0.12, wet: 0.2, pan: o.pan || 0 }); }
  function theremin(ctx, t, f, dur, g, o) { o = o || {}; tone(ctx, t, f, dur, g, { type: 'sawtooth', lp: 1700, q: 1.4, a: 0.025, r: 0.14, vib: 6.3, vibDepth: 0.016, wet: o.wet == null ? 0.36 : o.wet, pan: o.pan || 0, f2: o.f2 }); tone(ctx, t, f * 2, dur, g * 0.15, { type: 'sine', a: 0.03, r: 0.14, wet: 0.3 }); }
  function glassBell(ctx, t, f, dur, g, o) { o = o || {}; fm(ctx, t, f, dur, g, { ratio: o.ratio || 3.5, index: o.index == null ? 1.8 : o.index, indexEnd: 0.02, a: 0.003, wet: o.wet == null ? 0.4 : o.wet, pan: o.pan || 0 }); tone(ctx, t, f, dur * 0.8, g * 0.35, { type: 'sine', a: 0.006, r: 0.2, wet: 0.35, pan: o.pan || 0 }); }
  function harpsi(ctx, t, f, dur, g, o) { o = o || {}; pluck(ctx, t, f, dur, g, { types: ['sawtooth', 'square'], mix2: 0.18, bright: 4200, lpEnd: 700, q: 1.3, wet: 0.22, pan: o.pan || 0, noise: true }); }
  function marimba(ctx, t, f, dur, g, o) { o = o || {}; fm(ctx, t, f, dur, g, { ratio: 4.0, index: 1.2, indexEnd: 0.02, idxT: dur * 0.3, a: 0.004, wet: o.wet == null ? 0.2 : o.wet, pan: o.pan || 0 }); }
  function chip(ctx, t, f, dur, g, o) { o = o || {}; tone(ctx, t, f, dur, g, { type: o.type || 'square', a: 0.004, r: 0.03, wet: o.wet == null ? 0.08 : o.wet, pan: o.pan || 0, decay: o.decay, sus: o.sus, f2: o.f2 }); }

  // ---------- 打击乐 ----------
  function kick(ctx, t, g, o) { o = o || {}; tone(ctx, t, o.f0 || 132, 0.1, g, { type: 'sine', f2: o.f1 || 44, glide: 0.11, a: 0.004, decay: 0.12, sus: 0.16, r: 0.12, wet: 0.03 }); noiseHit(ctx, t, 0.014, g * 0.2, { type: 'bandpass', f: 1300, q: 0.8, wet: 0 }); }
  function snare(ctx, t, g, o) { o = o || {}; noiseHit(ctx, t, 0.15, g, { type: 'bandpass', f: 1850, q: 0.7, wet: o.wet == null ? 0.15 : o.wet, pan: o.pan || 0 }); noiseHit(ctx, t, 0.08, g * 0.55, { type: 'highpass', f: 5200, wet: 0.12, pan: o.pan || 0 }); tone(ctx, t, 190, 0.05, g * 0.4, { type: 'triangle', f2: 130, glide: 0.05, a: 0.003, decay: 0.05, sus: 0.12, r: 0.06, wet: 0.08 }); }
  function hat(ctx, t, g, open, o) { o = o || {}; noiseHit(ctx, t, open ? 0.22 : 0.042, g, { type: 'highpass', f: open ? 7200 : 8200, q: 0.7, wet: 0.04, pan: o.pan || 0.12 }); }
  function clap(ctx, t, g, o) { o = o || {}; for (const [dt, d, k] of [[0, 0.022, 0.6], [0.013, 0.024, 0.7], [0.027, 0.026, 0.8], [0.034, 0.15, 1]]) noiseHit(ctx, t + dt, d, g * k, { type: 'bandpass', f: 1300, q: 1.2, wet: 0.22, pan: o.pan || 0 }); }
  function tom(ctx, t, f, g, dur, o) { o = o || {}; dur = dur || 0.2; tone(ctx, t, f, dur * 0.5, g, { type: 'sine', f2: f * 0.52, glide: dur * 0.7, a: 0.004, decay: dur * 0.7, sus: 0.2, r: 0.14, wet: 0.14, pan: o.pan || 0 }); noiseHit(ctx, t, 0.03, g * 0.2, { type: 'lowpass', f: 420, wet: 0.05 }); }
  function rim(ctx, t, g, o) { o = o || {}; tone(ctx, t, o.f || 1680, 0.025, g, { type: 'triangle', f2: (o.f || 1680) * 0.7, glide: 0.03, a: 0.002, decay: 0.03, sus: 0.1, r: 0.035, wet: 0.1, pan: o.pan || -0.15 }); noiseHit(ctx, t, 0.018, g * 0.5, { type: 'bandpass', f: (o.f || 1680) * 1.4, q: 2, wet: 0.05, pan: o.pan || -0.15 }); }
  function shaker(ctx, t, g, o) { o = o || {}; noiseHit(ctx, t, o.dur || 0.075, g, { type: 'bandpass', f: 6200, q: 1.1, a: o.a || 0.012, wet: 0.06, pan: o.pan || 0.25 }); }
  function woodblock(ctx, t, f, g, o) { o = o || {}; tone(ctx, t, f, 0.03, g, { type: 'triangle', f2: f * 0.72, glide: 0.035, a: 0.002, decay: 0.04, sus: 0.1, r: 0.045, wet: 0.1, pan: o.pan || -0.2 }); noiseHit(ctx, t, 0.014, g * 0.4, { type: 'bandpass', f: f * 1.6, q: 2, wet: 0.04, pan: o.pan || -0.2 }); }
  function brush(ctx, t, g, dur, o) { o = o || {}; noiseHit(ctx, t, dur || 0.18, g, { type: 'bandpass', f: 3200, q: 0.6, a: 0.025, wet: 0.12, pan: o.pan || 0.2 }); }
  function crackle(ctx, t0, dur, g, seed) { const R = T.rng(seed || 77); const n = Math.floor(dur * 18); for (let i = 0; i < n; i++) { const tt = t0 + R() * dur, k = 0.3 + R() * 0.7; noiseHit(ctx, tt, 0.006 + R() * 0.01, g * k, { type: 'highpass', f: 2500 + R() * 3000, wet: 0.02, pan: R() * 1.4 - 0.7 }); } }
  function tapKey(ctx, t, g, pan) { noiseHit(ctx, t, 0.022, g, { type: 'bandpass', f: 2400 + (Math.abs(Math.sin(t * 91.7)) * 900), q: 1.6, a: 0.002, wet: 0.05, pan }); tone(ctx, t, 280 + (Math.abs(Math.cos(t * 57.3)) * 70), 0.012, g * 0.5, { type: 'sine', a: 0.002, decay: 0.02, sus: 0.1, r: 0.02, wet: 0.02, pan }); }

  // ---------- 20 段配乐 ----------
  function theme(base, scale, oct, t0, step, fn) { THEME.forEach((d, i) => fn(i, t0 + i * step, degFreq(base + 12 * oct, scale, d), d)); }
  const PENT_MIN = [0, 3, 5, 7, 10], PENT_MAJ = [0, 2, 4, 7, 9], PENT_GONG = [0, 2, 4, 7, 9], DORIAN = [0, 2, 3, 5, 7, 9, 10], IONIAN = [0, 2, 4, 5, 7, 9, 11], MIXO = [0, 2, 4, 5, 7, 9, 10], LYDIAN = [0, 2, 4, 6, 7, 9, 11], AEOLIAN = [0, 2, 3, 5, 7, 8, 10], WHOLE = [0, 2, 4, 6, 8, 10];
  const HIRA = [0, 1, 5, 7, 8];

  const SCORE = [];
  // 片头：2 拍
  SCORE.push((ctx) => {
    pad(ctx, 0.0, [50, 57, 62, 66, 69], 0.9, 0.06, { type: 'sawtooth', lp: 900, a: 0.22, r: 0.35, wet: 0.4 });
    whoosh(ctx, 0.25, 0.95, 0.09, { f0: 260, f1: 1800, f2: 900 });
    glassBell(ctx, 0.32, mtof(78), 0.5, 0.055, { pan: -0.2 }); glassBell(ctx, 0.56, mtof(81), 0.5, 0.05, { pan: 0.2 });
    bass(ctx, 0.45, mtof(38), 0.55, 0.08, {});
    tone(ctx, 0.86, mtof(74), 0.2, 0.06, { type: 'sine', f2: mtof(69), glide: 0.22, a: 0.02, r: 0.12, wet: 0.3 });
  });
  // 01 撒哈拉岩画
  SCORE.push((ctx, t0) => {
    whoosh(ctx, t0 - 0.16, 0.5, 0.07, { f0: 220, f1: 900, f2: 420 });
    noiseHit(ctx, t0, 2.35, 0.028, { type: 'bandpass', f: 520, f2: 300, q: 0.5, a: 0.5, wet: 0.25, pan: -0.2 });
    tone(ctx, t0, mtof(38), 2.2, 0.06, { type: 'sine', a: 0.2, r: 0.35, wet: 0.2 }); tone(ctx, t0, mtof(45), 2.2, 0.028, { type: 'triangle', a: 0.25, r: 0.35, wet: 0.2 });
    [[0, 74, 0.15], [0.45, 66, 0.1], [1.2, 72, 0.14], [1.65, 64, 0.1], [2.1, 70, 0.11]].forEach(([dt, f, g]) => tom(ctx, t0 + dt, f, g, 0.22, { pan: -0.1 }));
    [0.3, 0.75, 1.5, 1.95].forEach((dt, i) => woodblock(ctx, t0 + dt, i % 2 ? 760 : 610, 0.045, { pan: 0.3 }));
    for (let i = 0; i < 8; i++) shaker(ctx, t0 + i * EIGHTH, 0.022 * (i % 2 ? 0.7 : 1), { pan: 0.35 });
    theme(50, PENT_MIN, 1, t0, EIGHTH, (i, t, f) => flute(ctx, t, f, 0.22, i === 0 || i === 4 ? 0.105 : 0.085, { vib: 4.8 }));
    glassBell(ctx, t0 + 2.2, mtof(81), 0.25, 0.025, { pan: 0.35 });
  });
  // 02 古埃及壁画
  SCORE.push((ctx, t0) => {
    whoosh(ctx, t0 - 0.16, 0.5, 0.06, { f0: 260, f1: 1200, f2: 500 });
    tone(ctx, t0, mtof(40), 2.3, 0.055, { type: 'sine', a: 0.15, r: 0.3, wet: 0.2 }); tone(ctx, t0, mtof(47), 2.3, 0.03, { type: 'triangle', a: 0.2, r: 0.3, wet: 0.2 });
    const drum = [[0, 82, 0.13], [0.3, 0, 0], [0.6, 0, 0], [0.9, 76, 0.11], [1.2, 0, 0], [1.5, 82, 0.12], [1.8, 0, 0], [2.1, 76, 0.1]];
    drum.forEach(([dt, f, g]) => { if (f) tom(ctx, t0 + dt, f, g, 0.2, {}); else rim(ctx, t0 + dt, 0.04, { f: 1480, pan: 0.2 }); });
    [0.3, 0.9, 1.5, 2.1].forEach((dt, i) => glassBell(ctx, t0 + dt, mtof(86 - (i % 2) * 2), 0.25, 0.022, { pan: 0.45, ratio: 2.8, index: 1.2 }));
    [0, 2, 4, 2, 3, 5, 4, 2].forEach((d, i) => pluck(ctx, t0 + i * EIGHTH, degFreq(52, [0, 1, 4, 5, 7, 8, 10], d), 0.42, 0.065, { types: ['triangle', 'sine'], mix2: 0.3, bright: 2800, lpEnd: 500, wet: 0.24, pan: i % 2 ? 0.3 : -0.3 }));
    theme(52, [0, 1, 4, 5, 7, 8, 10], 1, t0, EIGHTH, (i, t, f) => reed(ctx, t, f, 0.23, 0.085, { vib: 5.6 }));
  });
  // 03 希腊黑绘陶
  SCORE.push((ctx, t0) => {
    whoosh(ctx, t0 - 0.16, 0.5, 0.06, { f0: 300, f1: 1400, f2: 600 });
    pad(ctx, t0, [38, 45, 50], 2.2, 0.06, { type: 'sawtooth', lp: 520, a: 0.18, r: 0.35, wet: 0.24 });
    [0, 0.6, 1.2, 1.8].forEach((dt, i) => tom(ctx, t0 + dt, i % 2 ? 86 : 78, 0.1, 0.2, { pan: -0.1 }));
    [[0.3, 0.045], [0.9, 0.035], [1.5, 0.045], [2.1, 0.04]].forEach(([dt, g]) => { rim(ctx, t0 + dt, g, { f: 1760, pan: 0.25 }); glassBell(ctx, t0 + dt + 0.02, mtof(88), 0.22, 0.02, { pan: -0.35, ratio: 2.5, index: 1.4 }); });
    [0, 2, 4, 2, 0, 2, 4, 5].forEach((d, i) => pluck(ctx, t0 + i * EIGHTH, degFreq(50, DORIAN, d + 7), 0.32, 0.05, { types: ['triangle', 'sawtooth'], mix2: 0.2, bright: 3600, lpEnd: 700, wet: 0.22, pan: i % 2 ? 0.4 : -0.4 }));
    theme(50, DORIAN, 1, t0, EIGHTH, (i, t, f) => { reed(ctx, t, f, 0.22, 0.08, { vib: 5.2, pan: -0.1 }); if (i === 0) tone(ctx, t, f * 1.5, 0.22, 0.028, { type: 'sawtooth', lp: 1500, a: 0.03, r: 0.1, wet: 0.2, pan: 0.2 }); });
  });
  // 04 汉画像石
  SCORE.push((ctx, t0) => {
    whoosh(ctx, t0 - 0.16, 0.5, 0.06, { f0: 220, f1: 800, f2: 380 });
    tone(ctx, t0, mtof(43), 2.25, 0.055, { type: 'sine', a: 0.25, r: 0.35, wet: 0.24 }); tone(ctx, t0, mtof(50), 2.25, 0.03, { type: 'sawtooth', lp: 480, a: 0.3, r: 0.35, wet: 0.24 });
    fm(ctx, t0, mtof(43), 0.8, 0.055, { ratio: 2.76, index: 2.6, indexEnd: 0.15, idxT: 0.5, wet: 0.5, pan: -0.2 });
    fm(ctx, t0 + 1.2, mtof(50), 0.8, 0.05, { ratio: 2.76, index: 2.2, indexEnd: 0.12, idxT: 0.5, wet: 0.5, pan: 0.2 });
    tom(ctx, t0 + 0.0, 70, 0.11, 0.24, {}); tom(ctx, t0 + 1.2, 78, 0.08, 0.2, {});
    [[0.6, 640], [1.8, 760], [2.15, 640]].forEach(([dt, f], i) => woodblock(ctx, t0 + dt, f, 0.04, { pan: i % 2 ? 0.3 : -0.3 }));
    [0, 3, 5, 3, 2, 4, 2, 0].forEach((d, i) => { if (i % 2 === 0) pluck(ctx, t0 + i * EIGHTH, degFreq(55, PENT_GONG, d), 0.65, 0.05, { types: ['triangle', 'sine'], mix2: 0.25, bright: 2600, lpEnd: 420, wet: 0.3, pan: 0.25, bend: i === 0 ? 1.5 : 0 }); });
    theme(55, PENT_GONG, 1, t0, EIGHTH, (i, t, f) => pluck(ctx, t, f, i === 3 || i === 5 ? 0.75 : 0.5, i === 0 || i === 4 ? 0.1 : 0.082, { types: ['sawtooth', 'triangle'], mix2: 0.35, bright: 3000, lpEnd: 460, q: 1.3, wet: 0.3, pan: -0.08, bend: i === 2 ? -1.2 : (i === 4 ? 1.6 : 0), bendT: 0.09, noise: i === 0 }));
    pluck(ctx, t0 + 0.02, mtof(43), 1.1, 0.075, { types: ['triangle', 'sine'], mix2: 0.3, bright: 2200, lpEnd: 360, wet: 0.3, pan: 0.1 });
  });
  // 05 拜占庭镶嵌画
  SCORE.push((ctx, t0) => {
    whoosh(ctx, t0 - 0.16, 0.6, 0.065, { f0: 260, f1: 1600, f2: 520 });
    pad(ctx, t0, [38, 45, 50, 57, 62], 2.25, 0.075, { type: 'sawtooth', lp: 1000, a: 0.22, r: 0.45, wet: 0.5, sub: true });
    pad(ctx, t0, [50, 57, 62, 65], 2.0, 0.045, { type: 'triangle', lp: 1600, a: 0.3, r: 0.4, wet: 0.55, voices: 3, detune: 5 });
    fm(ctx, t0, mtof(38), 1.5, 0.05, { ratio: 2.4, index: 3.2, indexEnd: 0.08, idxT: 0.7, wet: 0.55, pan: -0.25 });
    fm(ctx, t0 + 1.2, mtof(45), 1.2, 0.045, { ratio: 2.4, index: 2.8, indexEnd: 0.08, idxT: 0.6, wet: 0.55, pan: 0.25 });
    tom(ctx, t0 + 0.0, 66, 0.12, 0.24, {}); tom(ctx, t0 + 1.2, 72, 0.09, 0.22, {});
    glassBell(ctx, t0 + 0.42, mtof(86), 0.6, 0.024, { pan: 0.3, wet: 0.5 });
    theme(50, [0, 1, 4, 5, 7, 8, 10], 1, t0, EIGHTH, (i, t, f) => reed(ctx, t, f, 0.24, 0.075, { vib: 5.0, wet: 0.42, pan: -0.08 }));
    theme(50, [0, 1, 4, 5, 7, 8, 10], 0, t0, BEAT, (i, t, f) => { if (i < 4) tone(ctx, t, f, 0.5, 0.036, { type: 'triangle', a: 0.05, r: 0.15, vib: 4.5, vibDepth: 0.005, wet: 0.45, pan: 0.15 }); });
  });
  // 06 敦煌壁画
  SCORE.push((ctx, t0) => {
    whoosh(ctx, t0 - 0.16, 0.55, 0.065, { f0: 280, f1: 1500, f2: 600 });
    tone(ctx, t0, mtof(45), 2.25, 0.05, { type: 'sine', a: 0.2, r: 0.35, wet: 0.25 }); pad(ctx, t0, [57, 64, 69], 2.1, 0.04, { type: 'triangle', lp: 1400, a: 0.3, r: 0.4, wet: 0.45 });
    tone(ctx, t0, mtof(69), 2.2, 0.022, { type: 'sine', a: 0.4, r: 0.4, vib: 4.8, vibDepth: 0.006, wet: 0.4 });
    [[0, 84, 0.11], [0.3, 0, 0], [0.6, 78, 0.09], [0.9, 0, 0], [1.2, 84, 0.11], [1.5, 0, 0], [1.8, 80, 0.09], [2.1, 76, 0.09]].forEach(([dt, f, g]) => { if (f) tom(ctx, t0 + dt, f, g, 0.19, { pan: -0.1 }); else rim(ctx, t0 + dt, 0.04, { f: 1560, pan: 0.25 }); });
    [0.9, 2.1].forEach((dt) => glassBell(ctx, t0 + dt, mtof(86), 0.5, 0.024, { pan: 0.35, wet: 0.42 }));
    [0, 2, 4, 5, 4, 2, 5, 4].forEach((d, i) => pluck(ctx, t0 + i * EIGHTH, degFreq(81, PENT_MAJ, d), 0.4, 0.038, { types: ['triangle', 'sine'], mix2: 0.35, bright: 3400, lpEnd: 900, wet: 0.32, pan: i % 2 ? 0.4 : -0.35 }));
    theme(57, PENT_MAJ, 1, t0, EIGHTH, (i, t, f) => { pluck(ctx, t, f, i === 4 ? 0.5 : 0.36, i === 0 || i === 4 ? 0.1 : 0.085, { types: ['sawtooth', 'triangle'], mix2: 0.4, bright: 3900, lpEnd: 800, q: 1.5, wet: 0.3, pan: -0.05, bend: i === 2 ? 1.2 : 0, noise: true }); if (i === 4) pluck(ctx, t + 0.075, f, 0.3, 0.06, { types: ['sawtooth', 'triangle'], mix2: 0.4, bright: 3600, lpEnd: 800, wet: 0.3, noise: true }); });
    [0, 2, 4, 7, 9].forEach((d, i) => glassBell(ctx, t0 + 1.75 + i * 0.11, degFreq(81, PENT_MAJ, d + 4), 0.35, 0.018, { pan: -0.4 + i * 0.2, wet: 0.45 }));
  });
  // 07 宋代山水
  SCORE.push((ctx, t0) => {
    whoosh(ctx, t0 - 0.16, 0.7, 0.05, { f0: 200, f1: 800, f2: 300, wet: 0.6 });
    pad(ctx, t0, [36, 43, 50, 55, 60], 2.3, 0.055, { type: 'triangle', lp: 900, a: 0.4, r: 0.5, wet: 0.5, voices: 3, detune: 4 });
    tone(ctx, t0, mtof(36), 2.2, 0.055, { type: 'sine', a: 0.3, r: 0.4, wet: 0.2 });
    pluck(ctx, t0 + 0.0, mtof(36), 1.6, 0.095, { types: ['triangle', 'sine'], mix2: 0.25, bright: 1800, lpEnd: 280, wet: 0.35, pan: 0.1, bend: -1.0, bendT: 0.12 });
    pluck(ctx, t0 + 1.2, mtof(43), 1.2, 0.075, { types: ['triangle', 'sine'], mix2: 0.25, bright: 1800, lpEnd: 280, wet: 0.35, pan: -0.15 });
    pluck(ctx, t0 + 2.1, mtof(48), 0.9, 0.06, { types: ['triangle', 'sine'], mix2: 0.25, bright: 1700, lpEnd: 300, wet: 0.35, pan: 0.2 });
    [0, 4, 2, 4].forEach((d, i) => pluck(ctx, t0 + 0.3 + i * 0.56, degFreq(48, PENT_GONG, d + 5), 0.7, 0.038, { types: ['triangle', 'sine'], mix2: 0.2, bright: 2200, lpEnd: 500, wet: 0.4, pan: i % 2 ? 0.35 : -0.3 }));
    theme(48, PENT_GONG, 1, t0, EIGHTH, (i, t, f) => { if (i !== 3 && i !== 6) { flute(ctx, t, f, 0.38, i === 0 || i === 4 ? 0.085 : 0.07, { vib: 4.6, a: 0.065, wet: 0.42 }); } });
    glassBell(ctx, t0 + 0.95, mtof(84), 0.6, 0.018, { pan: 0.35, wet: 0.55 }); glassBell(ctx, t0 + 2.05, mtof(86), 0.5, 0.016, { pan: -0.3, wet: 0.55 });
    fm(ctx, t0 + 1.2, mtof(55), 0.9, 0.028, { ratio: 2.76, index: 1.8, indexEnd: 0.08, wet: 0.55 });
  });
  // 08 文艺复兴手稿
  SCORE.push((ctx, t0) => {
    whoosh(ctx, t0 - 0.16, 0.5, 0.06, { f0: 320, f1: 1400, f2: 600 });
    pad(ctx, t0, [41, 48, 53, 57, 60], 2.15, 0.05, { type: 'sawtooth', lp: 650, a: 0.2, r: 0.35, wet: 0.3 });
    [0, 2, 4, 2, 5, 4, 2, 4].forEach((d, i) => pluck(ctx, t0 + i * EIGHTH, degFreq(53, DORIAN, d + 5), 0.34, 0.052, { types: ['triangle', 'sawtooth'], mix2: 0.18, bright: 3000, lpEnd: 600, wet: 0.26, pan: i % 2 ? 0.35 : -0.35 }));
    [0, 2, 4, 5, 4, 2, 4, 2].forEach((d, i) => { if (i % 2 === 0) harpsi(ctx, t0 + i * SIXT, degFreq(53, DORIAN, d + 7), 0.2, 0.032, { pan: 0.3 }); else harpsi(ctx, t0 + i * SIXT, degFreq(53, DORIAN, d + 4), 0.2, 0.022, { pan: -0.3 }); });
    [[0.6, 0.045], [1.2, 0.035], [1.8, 0.045], [2.1, 0.03]].forEach(([dt, g], i) => { brush(ctx, t0 + dt, g, 0.16, { pan: 0.2 }); if (i % 2 === 0) tom(ctx, t0 + dt, 92, 0.06, 0.16, {}); });
    theme(53, DORIAN, 1, t0, EIGHTH, (i, t, f) => { flute(ctx, t, f, 0.21, i === 0 || i === 4 ? 0.082 : 0.068, { vib: 4.8, a: 0.03 }); });
    for (let i = 0; i < 8; i++) noiseHit(ctx, t0 + 0.15 + i * SIXT, 0.028, 0.014, { type: 'bandpass', f: 4200, q: 2.2, wet: 0.04, pan: i % 2 ? 0.42 : -0.42 });
  });
  // 09 浮世绘
  SCORE.push((ctx, t0) => {
    whoosh(ctx, t0 - 0.2, 0.85, 0.075, { f0: 200, f1: 1000, f2: 360, wet: 0.45, q: 0.6 });
    tone(ctx, t0, mtof(38), 2.25, 0.055, { type: 'sine', a: 0.18, r: 0.35, wet: 0.25 }); pad(ctx, t0, [50, 57], 2.15, 0.035, { type: 'triangle', lp: 1100, a: 0.3, r: 0.4, wet: 0.4 });
    [[0, 64, 0.15], [1.2, 68, 0.11], [1.65, 60, 0.08]].forEach(([dt, f, g]) => tom(ctx, t0 + dt, f, g, 0.24, { pan: -0.15 }));
    [[0.6, 980], [1.8, 1120], [2.1, 880]].forEach(([dt, f], i) => woodblock(ctx, t0 + dt, f, 0.045, { pan: 0.28 }));
    pluck(ctx, t0 + 0.98, mtof(62), 0.9, 0.042, { types: ['triangle', 'sine'], mix2: 0.2, bright: 2400, lpEnd: 500, wet: 0.4, pan: 0.3, bend: 1.2 });
    pluck(ctx, t0 + 2.0, mtof(57), 0.9, 0.036, { types: ['triangle', 'sine'], mix2: 0.2, bright: 2200, lpEnd: 500, wet: 0.4, pan: -0.3, bend: -1.0 });
    theme(50, HIRA, 1, t0, EIGHTH, (i, t, f) => { pluck(ctx, t, f, i === 4 ? 0.6 : 0.42, i === 0 || i === 4 ? 0.105 : 0.085, { types: ['sawtooth', 'triangle'], mix2: 0.32, bright: 3500, lpEnd: 700, q: 1.4, wet: 0.3, pan: -0.05, bend: i === 2 ? 1.4 : (i === 5 ? -1.2 : 0), noise: true }); if (i === 0) tone(ctx, t, f * 0.5, 0.5, 0.035, { type: 'triangle', a: 0.02, r: 0.2, wet: 0.3 }); });
    glassBell(ctx, t0 + 2.15, mtof(86), 0.4, 0.018, { pan: 0.35, wet: 0.45, ratio: 2.8 });
  });
  // 10 印象派
  SCORE.push((ctx, t0) => {
    whoosh(ctx, t0 - 0.16, 0.6, 0.055, { f0: 320, f1: 1600, f2: 700 });
    pad(ctx, t0, [41, 46, 53, 57, 64, 69], 2.2, 0.07, { type: 'sawtooth', lp: 1150, a: 0.28, r: 0.45, wet: 0.42, voices: 3, detune: 6 });
    [0, 2, 4, 6, 5, 4, 2, 4].forEach((d, i) => pluck(ctx, t0 + i * EIGHTH, degFreq(53, LYDIAN, d + 7), 0.45, 0.04, { types: ['triangle', 'sine'], mix2: 0.25, bright: 3600, lpEnd: 900, wet: 0.35, pan: i % 2 ? 0.42 : -0.42 }));
    [0, 6, 4, 2, 5, 4, 6, 4].forEach((d, i) => { if (i % 2 === 0) fm(ctx, t0 + i * EIGHTH, degFreq(53, LYDIAN, d + 7), 0.45, 0.026, { ratio: 2.0, index: 1.0, indexEnd: 0.03, wet: 0.45, pan: 0.3 }); });
    theme(53, LYDIAN, 1, t0, EIGHTH, (i, t, f) => { flute(ctx, t, f, 0.25, i === 0 || i === 4 ? 0.085 : 0.07, { vib: 4.7, a: 0.03 }); fm(ctx, t, f * 2, 0.3, 0.02, { ratio: 3.0, index: 0.8, indexEnd: 0.02, wet: 0.45, pan: 0.2 }); });
    glassBell(ctx, t0 + 0.9, mtof(88), 0.4, 0.02, { pan: 0.4 }); glassBell(ctx, t0 + 1.55, mtof(90), 0.35, 0.018, { pan: -0.35 }); glassBell(ctx, t0 + 2.12, mtof(93), 0.35, 0.016, { pan: 0.1 });
    noiseHit(ctx, t0 + 1.5, 0.8, 0.025, { type: 'highpass', f: 5200, a: 0.5, wet: 0.3, pan: 0.25 });
  });
  // 11 星月夜
  SCORE.push((ctx, t0) => {
    whoosh(ctx, t0 - 0.2, 0.75, 0.07, { f0: 260, f1: 1900, f2: 600, wet: 0.5 });
    pad(ctx, t0, [43, 50, 55, 62, 67], 2.25, 0.08, { type: 'sawtooth', lp: 1050, a: 0.3, r: 0.5, wet: 0.48, voices: 3, detune: 7, sub: true });
    tone(ctx, t0, mtof(31), 2.2, 0.055, { type: 'sine', a: 0.2, r: 0.35, wet: 0.15 });
    // 旋转的竖琴
    const arp = [0, 2, 4, 6, 8, 6, 4, 2, 3, 5, 7, 8, 7, 5, 4, 2];
    arp.forEach((d, i) => pluck(ctx, t0 + i * SIXT, degFreq(55, AEOLIAN, d + 7), 0.42, 0.036, { types: ['triangle', 'sine'], mix2: 0.3, bright: 3400, lpEnd: 800, wet: 0.38, pan: i % 2 ? 0.42 : -0.42 }));
    theme(55, AEOLIAN, 1, t0, EIGHTH, (i, t, f) => { glassBell(ctx, t, f, 0.36, i === 0 || i === 4 ? 0.062 : 0.05, { pan: i % 2 ? 0.18 : -0.18, wet: 0.45, ratio: 3.2 }); tone(ctx, t, f, 0.24, 0.03, { type: 'sawtooth', lp: 1500, a: 0.03, r: 0.12, vib: 5, vibDepth: 0.006, wet: 0.35 }); });
    tom(ctx, t0 + 0.0, 58, 0.1, 0.3, {}); tom(ctx, t0 + 1.2, 64, 0.075, 0.28, {});
    noiseHit(ctx, t0 + 1.4, 0.95, 0.032, { type: 'highpass', f: 4800, a: 0.7, wet: 0.4, pan: -0.2 });
    [0.9, 1.5, 2.1].forEach((dt, i) => glassBell(ctx, t0 + dt, mtof(88 + i * 2), 0.4, 0.022, { pan: i % 2 ? 0.4 : -0.4, wet: 0.55, ratio: 4.1 }));
  });
  // 12 呐喊
  SCORE.push((ctx, t0) => {
    whoosh(ctx, t0 - 0.18, 0.55, 0.09, { f0: 500, f1: 3800, f2: 900, q: 1.3, wet: 0.4 });
    // 颤音弦乐群：两簇不协和
    tremoloPad(ctx, t0, [48, 49, 54, 55], 2.2, 0.07, { lp: 1500, rate: 12, a: 0.06, r: 0.25, wet: 0.35 });
    tremoloPad(ctx, t0 + 0.9, [60, 61, 66, 67], 1.2, 0.045, { lp: 2200, rate: 13.5, a: 0.15, r: 0.25, wet: 0.4 });
    // 低音与大鼓
    tone(ctx, t0, mtof(36), 0.5, 0.11, { type: 'sawtooth', lp: 520, a: 0.02, r: 0.15, wet: 0.25, f2: mtof(35) });
    tone(ctx, t0 + 1.2, mtof(36), 0.9, 0.1, { type: 'sawtooth', lp: 600, a: 0.02, r: 0.25, wet: 0.25 });
    [0, 0.3, 0.9, 1.2, 2.1].forEach((dt, i) => tom(ctx, t0 + dt, i % 2 ? 52 : 58, i % 2 ? 0.1 : 0.15, 0.28, {}));
    noiseHit(ctx, t0 + 1.5, 0.9, 0.04, { type: 'highpass', f: 4200, a: 0.7, wet: 0.45 });
    // 尖叫似的滑音主题
    theme(48, [0, 1, 3, 4, 6, 7, 9, 10], 1, t0, EIGHTH, (i, t, f) => {
      const gl = i % 2 ? 0.88 : 1.06;
      theremin(ctx, t, f, 0.24, i === 0 || i === 4 ? 0.09 : 0.075, { f2: f * gl, wet: 0.42, pan: i % 2 ? 0.18 : -0.18 });
    });
    tone(ctx, t0 + 2.18, mtof(76), 0.28, 0.055, { type: 'sawtooth', lp: 2400, a: 0.02, r: 0.15, f2: mtof(86), vib: 6.5, vibDepth: 0.02, wet: 0.45 });
    fm(ctx, t0 + 0.6, mtof(72), 0.5, 0.035, { ratio: 1.41, index: 3.5, indexEnd: 0.1, wet: 0.45, pan: 0.3 });
  });
  // 13 立体主义
  SCORE.push((ctx, t0) => {
    whoosh(ctx, t0 - 0.16, 0.45, 0.055, { f0: 380, f1: 1800, f2: 800 });
    pad(ctx, t0, [58, 64, 70], 1.1, 0.04, { type: 'sawtooth', lp: 1000, a: 0.04, r: 0.2, wet: 0.3 });
    pad(ctx, t0 + 1.2, [56, 62, 68], 1.1, 0.04, { type: 'sawtooth', lp: 1000, a: 0.04, r: 0.2, wet: 0.3 });
    // 拼贴式的主题：每个音换一件乐器、换一个声像
    const voices = [
      (t, f, g) => marimba(ctx, t, f, 0.25, g, { pan: -0.5, wet: 0.2 }),
      (t, f, g) => tone(ctx, t, f, 0.2, g, { type: 'square', lp: 950, q: 1.5, a: 0.012, r: 0.08, wet: 0.22, pan: 0.4 }),
      (t, f, g) => pluck(ctx, t, f, 0.3, g, { types: ['triangle', 'sawtooth'], mix2: 0.2, bright: 2600, lpEnd: 500, wet: 0.22, pan: -0.2 }),
      (t, f, g) => fm(ctx, t, f * 2, 0.28, g * 0.6, { ratio: 3.0, index: 2.2, indexEnd: 0.03, wet: 0.3, pan: 0.55 }),
      (t, f, g) => harpsi(ctx, t, f, 0.22, g * 0.8, { pan: 0.1 }),
      (t, f, g) => tone(ctx, t, f, 0.22, g, { type: 'triangle', lp: 900, a: 0.01, r: 0.1, wet: 0.25, pan: -0.55 }),
    ];
    theme(58, WHOLE, 1, t0, EIGHTH, (i, t, f, d) => { voices[i % voices.length](t + (i % 2 ? 0.02 : 0), f, i === 0 || i === 4 ? 0.085 : 0.07); });
    // 断奏低音与木鱼
    [[0, 34, 0.11], [0.45, 41, 0.09], [0.6, 36, 0.08], [1.2, 34, 0.11], [1.65, 41, 0.09], [1.8, 43, 0.08], [2.1, 40, 0.08]].forEach(([dt, m, g]) => pluck(ctx, t0 + dt, mtof(m), 0.3, g, { types: ['triangle', 'sine'], mix2: 0.15, bright: 900, lpEnd: 200, wet: 0.12, pan: 0.15 }));
    [[0.25, 760], [0.55, 940], [0.9, 760], [1.5, 980], [1.75, 760], [2.1, 880]].forEach(([dt, f], i) => rim(ctx, t0 + dt, 0.04, { f, pan: i % 2 ? 0.4 : -0.4 }));
    [0.6, 1.8].forEach((dt, i) => { fm(ctx, t0 + dt, mtof(64 + i * 5), 0.3, 0.035, { ratio: 4, index: 1.2, wet: 0.22, pan: 0.3 }); });
  });
  // 14 装饰艺术
  SCORE.push((ctx, t0) => {
    whoosh(ctx, t0 - 0.18, 0.55, 0.075, { f0: 260, f1: 1900, f2: 600 });
    const sw = (i, step) => (i % 2 ? step + 0.045 : step);
    // 大乐队和弦
    pad(ctx, t0, [48, 52, 55, 59, 62], 1.15, 0.06, { type: 'sawtooth', lp: 1250, a: 0.06, r: 0.25, wet: 0.32, voices: 3, detune: 5 });
    pad(ctx, t0 + 1.2, [45, 52, 55, 59, 60], 1.05, 0.06, { type: 'sawtooth', lp: 1300, a: 0.06, r: 0.3, wet: 0.32, voices: 3, detune: 5 });
    // 铜管主题（摇摆八分）
    theme(48, IONIAN, 1, t0, EIGHTH, (i, t, f) => brass(ctx, t0 + sw(i, i * EIGHTH), f, 0.24, i === 0 || i === 4 ? 0.105 : 0.088, { lp: 2500, wet: 0.3, pan: i % 2 ? 0.12 : -0.1 }));
    // 行走低音：C E G A | B
    [[0, 36], [0.6, 40], [1.2, 43], [1.8, 45], [2.1, 47]].forEach(([dt, m], i) => pluck(ctx, t0 + dt, mtof(m), 0.5, 0.105, { types: ['triangle', 'sine'], mix2: 0.22, bright: 900, lpEnd: 240, wet: 0.12, pan: 0.05 }));
    // 鼓刷与踩镲
    [[0, 0.07], [0.3, 0.07], [0.6, 0.085], [0.9, 0.07], [1.2, 0.07], [1.5, 0.07], [1.8, 0.085], [2.1, 0.07]].forEach(([dt, g], i) => hat(ctx, t0 + sw(i, dt), g, false, { pan: 0.25 }));
    [0.6, 1.8].forEach((dt) => { brush(ctx, t0 + dt, 0.1, 0.22, { pan: 0.15 }); rim(ctx, t0 + dt, 0.035, { f: 1500, pan: 0.3 }); });
    [0, 1.2].forEach((dt, i) => kick(ctx, t0 + dt, 0.1, { f0: 112, f1: 42 }));
    [[0.45, 88], [1.05, 91], [1.65, 93], [2.25, 96]].forEach(([dt, m], i) => glassBell(ctx, t0 + dt, mtof(m), 0.35, 0.026, { pan: 0.4, ratio: 2.4 }));
    noiseHit(ctx, t0 + 1.7, 0.7, 0.026, { type: 'highpass', f: 5000, a: 0.55, wet: 0.35 });
  });
  // 15 波普艺术
  SCORE.push((ctx, t0) => {
    whoosh(ctx, t0 - 0.16, 0.46, 0.08, { f0: 320, f1: 2200, f2: 800 });
    // 强力和弦
    pad(ctx, t0, [45, 52, 57, 64, 69], 1.15, 0.065, { type: 'sawtooth', lp: 1800, a: 0.02, r: 0.15, wet: 0.25, voices: 3, detune: 6 });
    pad(ctx, t0 + 1.2, [50, 57, 62, 69], 1.1, 0.065, { type: 'sawtooth', lp: 1800, a: 0.02, r: 0.18, wet: 0.25, voices: 3, detune: 6 });
    theme(57, MIXO, 1, t0, EIGHTH, (i, t, f) => { brass(ctx, t, f * 2, 0.2, i === 0 || i === 4 ? 0.092 : 0.078, { lp: 3000, a: 0.015, wet: 0.24, pan: i % 2 ? 0.14 : -0.14 }); });
    [45, 45, 45, 45, 50, 50, 52, 52].forEach((m, i) => bass(ctx, t0 + i * EIGHTH, mtof(m), 0.22, 0.095, { decay: 0.18, sus: 0.5, click: true }));
    [0, 0.6, 1.2, 1.8].forEach((dt) => kick(ctx, t0 + dt, 0.14, {}));
    [0.6, 1.8].forEach((dt) => { snare(ctx, t0 + dt, 0.13, {}); clap(ctx, t0 + dt, 0.07, {}); });
    for (let i = 0; i < 8; i++) hat(ctx, t0 + i * EIGHTH, 0.05, false, { pan: 0.22 });
    [0.6, 1.8].forEach((dt) => noiseHit(ctx, t0 + dt, 0.14, 0.04, { type: 'highpass', f: 6800, wet: 0.12, pan: -0.2 }));
    noiseHit(ctx, t0, 0.35, 0.055, { type: 'highpass', f: 4200, wet: 0.3, pan: 0.15 });
    // 波普音效
    chip(ctx, t0 + 0.6, mtof(93), 0.06, 0.035, { pan: -0.4 }); chip(ctx, t0 + 0.68, mtof(98), 0.07, 0.032, { pan: -0.4 });
    chip(ctx, t0 + 1.8, mtof(93), 0.06, 0.035, { pan: -0.4 }); chip(ctx, t0 + 1.88, mtof(100), 0.09, 0.032, { pan: -0.4 });
  });
  // 16 欧普艺术
  SCORE.push((ctx, t0) => {
    whoosh(ctx, t0 - 0.14, 0.4, 0.055, { f0: 500, f1: 2600, f2: 1200, q: 1.2 });
    // 马林巴主题：乒乓回声
    theme(54, LYDIAN, 1, t0, EIGHTH, (i, t, f) => {
      const pan = i % 2 ? 0.55 : -0.55, g = i === 0 || i === 4 ? 0.09 : 0.075;
      marimba(ctx, t, f, 0.25, g, { pan, wet: 0.16 });
      marimba(ctx, t + SIXT, f, 0.2, g * 0.36, { pan: -pan, wet: 0.2 });
    });
    // 16 分音符的脉冲琶音
    const arp = [0, 4, 2, 5, 0, 4, 2, 6, 0, 4, 2, 5, 1, 4, 2, 5];
    arp.forEach((d, i) => tone(ctx, t0 + i * SIXT, degFreq(54, LYDIAN, d + 7), 0.11, 0.032, { type: 'sawtooth', lp: 1300 + (i % 4) * 160, a: 0.006, decay: 0.08, sus: 0.35, r: 0.05, wet: 0.12, pan: i % 2 ? 0.28 : -0.28 }));
    // 拍点
    [0, 0.6, 1.2, 1.8].forEach((dt, i) => { kick(ctx, t0 + dt, 0.1, { f0: 112, f1: 46 }); bass(ctx, t0 + dt, mtof(i === 3 ? 45 : 42), 0.35, 0.085, { decay: 0.3, sus: 0.5 }); });
    [0.3, 0.9, 1.5, 2.1].forEach((dt, i) => rim(ctx, t0 + dt, 0.045, { f: 1800, pan: i % 2 ? 0.35 : -0.35 }));
    for (let i = 0; i < 16; i++) shaker(ctx, t0 + i * SIXT, 0.018 * (i % 4 === 2 ? 1.25 : 0.8), { pan: 0.35, dur: 0.05 });
    pad(ctx, t0, [54, 58, 61, 66], 2.1, 0.03, { type: 'sawtooth', lp: 950, a: 0.3, r: 0.35, wet: 0.35, voices: 3, detune: 9 });
  });
  // 17 示波器
  SCORE.push((ctx, t0) => {
    whoosh(ctx, t0 - 0.14, 0.4, 0.05, { f0: 600, f1: 3000, f2: 1400, q: 1.4 });
    tone(ctx, t0, 100, 2.2, 0.02, { type: 'sine', a: 0.1, r: 0.2, wet: 0 }); // 电源哼声
    pad(ctx, t0, [50, 57, 62, 64], 2.15, 0.035, { type: 'sawtooth', lp: 850, a: 0.2, r: 0.3, wet: 0.3 });
    // 纯音主题：正弦 + 低八度方波
    theme(50, DORIAN, 1, t0, EIGHTH, (i, t, f) => {
      tone(ctx, t, f, 0.2, i === 0 || i === 4 ? 0.085 : 0.07, { type: 'sine', a: 0.006, decay: 0.16, sus: 0.55, r: 0.08, wet: 0.3, pan: i % 2 ? 0.16 : -0.16 });
      tone(ctx, t, f * 0.5, 0.18, 0.024, { type: 'square', lp: 1300, a: 0.004, r: 0.05, wet: 0.1, pan: i % 2 ? -0.16 : 0.16 });
    });
    const pwm = [0, 0, 0, 0, 1, 1, 1, 1];
    pwm.forEach((hi, i) => tone(ctx, t0 + i * EIGHTH, mtof(hi ? 45 : 38), 0.24, 0.075, { type: 'sawtooth', lp: 420, q: 1.5, a: 0.008, decay: 0.2, sus: 0.45, r: 0.06, wet: 0.06 }));
    [0, 0.6, 1.2, 1.8].forEach((dt, i) => kick(ctx, t0 + dt, i % 2 ? 0.075 : 0.1, { f0: 120, f1: 48 }));
    [[0.3, 0.04], [0.9, 0.035], [1.5, 0.04], [2.1, 0.035]].forEach(([dt, g], i) => rim(ctx, t0 + dt, g, { f: 1900, pan: i % 2 ? 0.3 : -0.3 }));
    // 读数提示音
    [[0.12, 1320, 0.05], [0.42, 1760, 0.04], [1.32, 1568, 0.04], [2.16, 2093, 0.05]].forEach(([dt, f, d], i) => tone(ctx, t0 + dt, f, d, 0.032, { type: 'sine', a: 0.003, r: 0.03, wet: 0.2, pan: 0.3 - i * 0.2 }));
    noiseHit(ctx, t0 + 0.9, 0.3, 0.025, { type: 'bandpass', f: 600, f2: 2800, q: 2.5, a: 0.05, wet: 0.25, pan: 0.2 });
    glassBell(ctx, t0 + 1.92, mtof(86), 0.4, 0.022, { pan: 0.4, wet: 0.4 });
  });
  // 18 8-bit 游戏
  SCORE.push((ctx, t0) => {
    whoosh(ctx, t0 - 0.14, 0.4, 0.05, { f0: 400, f1: 2600, f2: 1000, q: 1.2 });
    // 主题：方波主旋律
    theme(48, IONIAN, 1, t0, EIGHTH, (i, t, f) => { chip(ctx, t, f * 2, 0.2, i === 0 || i === 4 ? 0.067 : 0.056, { pan: -0.12, decay: 0.14, sus: 0.5, wet: 0.12 }); });
    // 16 分音符琶音伴奏
    const chords = [[60, 64, 67], [60, 64, 67], [65, 69, 72], [65, 69, 72], [62, 66, 69], [62, 66, 69], [64, 67, 71], [64, 67, 71]];
    for (let i = 0; i < 16; i++) { const ch = chords[Math.floor(i / 2) % 8], m = ch[i % 3]; chip(ctx, t0 + i * SIXT, mtof(m), 0.11, 0.024, { pan: 0.3, wet: 0.06, decay: 0.1, sus: 0.4 }); }
    // 三角波低音
    [36, 43, 36, 43, 36, 43, 43, 43].forEach((m, i) => tone(ctx, t0 + i * EIGHTH, mtof(m), 0.2, 0.09, { type: 'triangle', a: 0.005, decay: 0.16, sus: 0.6, r: 0.05, wet: 0.05 }));
    // 噪声鼓
    [0, 0.6, 1.2, 1.8].forEach((dt) => { tone(ctx, t0 + dt, 150, 0.05, 0.12, { type: 'square', f2: 48, glide: 0.07, a: 0.003, decay: 0.06, sus: 0.1, r: 0.04, wet: 0.04 }); noiseHit(ctx, t0 + dt, 0.03, 0.035, { type: 'lowpass', f: 300, wet: 0 }); });
    [0.6, 1.8].forEach((dt) => { noiseHit(ctx, t0 + dt, 0.12, 0.085, { type: 'bandpass', f: 1600, q: 0.8, wet: 0.08, pan: 0.1 }); noiseHit(ctx, t0 + dt, 0.06, 0.04, { type: 'highpass', f: 5600, wet: 0.05 }); });
    for (let i = 0; i < 16; i++) noiseHit(ctx, t0 + i * SIXT, 0.025, i % 2 ? 0.022 : 0.014, { type: 'highpass', f: 7800, wet: 0.03, pan: 0.25 });
    // 金币与跳跃音效
    [[0.16, 988], [0.22, 1319]].forEach(([dt, f]) => chip(ctx, t0 + dt, f, 0.09, 0.04, { pan: 0.4, wet: 0.1 }));
    chip(ctx, t0 + 1.22, mtof(72), 0.07, 0.036, { pan: 0.35, f2: mtof(84) });
    chip(ctx, t0 + 2.26, mtof(84), 0.06, 0.03, { pan: 0.4 });
  });
  // 19 蒸汽波
  SCORE.push((ctx, t0) => {
    whoosh(ctx, t0 - 0.2, 0.75, 0.07, { f0: 240, f1: 1500, f2: 480, wet: 0.55 });
    crackle(ctx, t0, 2.4, 0.028, 1995);
    // 慢速梦幻大七和弦
    pad(ctx, t0, [42, 49, 54, 58, 61, 65, 70], 2.25, 0.095, { type: 'sawtooth', lp: 980, a: 0.3, r: 0.5, wet: 0.55, voices: 3, detune: 10, sub: true });
    // 主题：玻璃钟 + 柔和的合成主奏
    theme(54, IONIAN, 1, t0, EIGHTH, (i, t, f) => { glassBell(ctx, t, f, 0.45, i === 0 || i === 4 ? 0.07 : 0.056, { pan: i % 2 ? 0.25 : -0.25, wet: 0.55, ratio: 2.8 }); tone(ctx, t, f, 0.3, 0.04, { type: 'sawtooth', lp: 1300, a: 0.05, r: 0.2, vib: 4.2, vibDepth: 0.008, wet: 0.45, pan: -0.1 }); });
    // 滑音贝斯
    bass(ctx, t0, mtof(30), 1.15, 0.1, { a: 0.03, r: 0.18, wet: 0.05 });
    bass(ctx, t0 + 1.2, mtof(37), 1.1, 0.095, { a: 0.03, r: 0.18, wet: 0.05 });
    // 门限混响鼓
    [0, 1.2].forEach((dt) => kick(ctx, t0 + dt, 0.13, { f0: 108, f1: 42 }));
    [0.6, 1.8].forEach((dt) => snare(ctx, t0 + dt, 0.1, { wet: 0.65 }));
    for (let i = 0; i < 8; i++) hat(ctx, t0 + i * EIGHTH, 0.03, false, { pan: -0.22 });
    noiseHit(ctx, t0 + 1.7, 0.75, 0.028, { type: 'highpass', f: 4600, a: 0.6, wet: 0.4 });
  });
  // 20 代码编辑器（时间与打字进度对齐）
  SCORE.push((ctx, t0) => {
    const E = T.editor;
    const typeStart = t0 + 0.85;
    let typeEnd = t0 + 8.37, fillStart = typeEnd + 0.1, endStart = t0 + 11.0;
    try { if (E && E.schedule && E.schedule.length) { typeEnd = t0 + E.typeEnd; fillStart = t0 + E.fillStart; } } catch (e) {}
    whoosh(ctx, t0 - 0.16, 0.5, 0.07, { f0: 300, f1: 1600, f2: 600 });
    // 和弦：D → Bm → G → A → D（落点对齐填色开始）
    const segs = [
      { t: t0, d: 2.4, chord: [50, 57, 62, 66, 69] },
      { t: t0 + 2.4, d: 2.4, chord: [47, 54, 57, 62, 66] },
      { t: t0 + 4.8, d: 2.4, chord: [43, 50, 55, 59, 62] },
      { t: t0 + 7.2, d: Math.max(0.8, fillStart - (t0 + 7.2)), chord: [45, 52, 57, 62, 64] },
      { t: fillStart, d: Math.max(1.6, endStart - fillStart + 0.4), chord: [50, 57, 62, 66, 69, 76] },
      { t: endStart, d: 1.45, chord: [50, 57, 62, 64, 69, 74] },
    ];
    const roots = [38, 35, 43, 45, 38, 38];
    segs.forEach((sg, k) => {
      const last = k >= 4;
      pad(ctx, sg.t, sg.chord, sg.d, last ? 0.085 : 0.06, { type: 'sawtooth', lp: last ? 1300 : 950, a: 0.16, r: 0.45, wet: 0.45, voices: 3, detune: 6, sub: true });
      bass(ctx, sg.t, mtof(roots[k]), Math.min(sg.d, 1.15) - 0.08, 0.085, { a: 0.02, r: 0.16 });
      if (k < 4) bass(ctx, sg.t + 1.2, mtof(roots[k]), 0.95, 0.06, { a: 0.02, r: 0.16 });
    });
    // 柔和节拍
    const beats = Math.floor((fillStart - t0) / BEAT) + 1;
    for (let b = 0; b < beats; b++) {
      const tt = t0 + b * BEAT;
      if (b % 2 === 0) kick(ctx, tt, 0.075, { f0: 105, f1: 46 });
      if (b % 2 === 1) rim(ctx, tt, 0.03, { f: 1500, pan: 0.25 });
      hat(ctx, tt + EIGHTH, 0.022, false, { pan: -0.25 });
      if (b % 4 === 3) shaker(ctx, tt + EIGHTH * 1.5, 0.024, { pan: 0.3 });
    }
    // 轻柔的钟琴琶音
    const arp = [0, 4, 2, 5, 1, 4, 2, 6];
    for (let i = 0; i < 16; i++) {
      const tt = t0 + i * EIGHTH; if (tt > fillStart - 0.1) break;
      const ch = segs[Math.min(3, Math.floor(i / 4))].chord;
      fm(ctx, tt, mtof(ch[arp[i % 8] % ch.length] + 12), 0.4, 0.032, { ratio: 3.0, index: 1.1, indexEnd: 0.03, wet: 0.4, pan: i % 2 ? 0.3 : -0.3 });
    }
    // 键盘敲击声：按编辑器的打字时间表来
    let taps = 0;
    try {
      if (E && E.schedule && E.schedule.length) {
        const R = T.rng(4312);
        for (let li = 0; li < E.schedule.length; li++) {
          const sc = E.schedule[li], stepChars = 2.6;
          for (let c = 1; c < sc.len; c += stepChars) {
            const tt = t0 + sc.start + (c / sc.len) * (sc.end - sc.start) + (R() - 0.5) * 0.02;
            if (tt > typeEnd) continue;
            tapKey(ctx, tt, 0.022 + R() * 0.016, -0.45 + (R() - 0.5) * 0.25); taps++;
          }
        }
      }
    } catch (e) {}
    if (!taps) { const R = T.rng(99); for (let tt = typeStart; tt < typeEnd; tt += 0.135) tapKey(ctx, tt + R() * 0.03, 0.03, -0.4 + R() * 0.2); }
    // 每完成一组 SVG 路径时的一点轻响
    try {
      if (E && E.schedule && E.groups) {
        const ids = ['gWheels', 'gFrame', 'gBasket', 'gLegs', 'gTailBody', 'gWing', 'gScarf', 'gNeckHead', 'gBillPouch', 'gEye'];
        ids.forEach((id, k) => { const rec = E.groups[id]; if (rec && rec.line >= 0) { const sc = E.schedule[rec.line]; const tt = t0 + T.lerp(sc.start, sc.end, 0.82); glassBell(ctx, tt, mtof(86 + (k % 5) * 2), 0.3, 0.02, { pan: 0.1 + (k % 3) * 0.12, wet: 0.35 }); } });
      }
    } catch (e) {}
    // 填色开始：上行琶音 + 渐强镲片
    const gl = [50, 54, 57, 62, 66, 69, 74, 78, 81, 86];
    gl.forEach((m, i) => fm(ctx, fillStart + i * 0.08, mtof(m), 0.6, 0.04, { ratio: 3.0, index: 1.3, indexEnd: 0.03, wet: 0.45, pan: -0.45 + i * 0.1 }));
    noiseHit(ctx, fillStart, 1.1, 0.045, { type: 'highpass', f: 4600, a: 0.7, wet: 0.45, pan: 0.1 });
    whoosh(ctx, fillStart - 0.1, 0.75, 0.055, { f0: 300, f1: 2000, f2: 700 });
    // 尾声：落在大调上的主题与钟声
    theme(50, IONIAN, 1, endStart - 0.05, EIGHTH, (i, t, f) => { glassBell(ctx, t, f, 0.6, i === 0 || i === 4 ? 0.075 : 0.06, { pan: i % 2 ? 0.24 : -0.24, wet: 0.55, ratio: 3.2 }); flute(ctx, t, f, 0.32, 0.045, { vib: 4.8, wet: 0.45 }); });
    fm(ctx, endStart, mtof(50), 1.6, 0.07, { ratio: 2.0, index: 2.0, indexEnd: 0.06, idxT: 0.9, wet: 0.55 });
    bass(ctx, endStart, mtof(38), 1.5, 0.1, { a: 0.03, r: 0.4 });
    kick(ctx, endStart, 0.1, { f0: 100, f1: 40 });
    noiseHit(ctx, endStart, 1.4, 0.035, { type: 'highpass', f: 5000, a: 0.5, wet: 0.5 });
  });

  // ---------- 全片：链条声、过框气声、分段音量 ----------
  // 各段相对音量微调（由离线渲染测得 RMS 后按下表压平），下标 0 为片头、1..19 为第 1..19 幅、20 为编辑器
  const TRIMS = [1.0, 0.96, 0.74, 1.25, 1.22, 1.0, 1.22, 0.93, 1.55, 1.3, 1.4, 0.75, 0.92, 1.78, 1.06, 0.92, 1.3, 1.3, 1.28, 0.62, 0.72];

  function withSceneTrim(ctx, trim, fn) {
    if (!trim || Math.abs(trim - 1) < 0.01) { fn(); return; }
    const b = ctx._buses, dry = ctx.createGain(), rev = ctx.createGain();
    dry.gain.value = trim; rev.gain.value = trim; dry.connect(b.dry); rev.connect(b.rev);
    ctx._buses = Object.assign({}, b, { dry, rev });
    try { fn(); } finally { ctx._buses = b; }
  }

  // mode: { intro:boolean, firstScene:0..19 }。intro=true 时从片头（t=0）开始，否则从 firstScene 的画面开头开始
  function scheduleParts(ctx, mode) {
    if (mode.intro) withSceneTrim(ctx, TRIMS[0], () => SCORE[0](ctx, 0));
    const first = mode.intro ? 0 : mode.firstScene;
    const fromSec = mode.intro ? 0 : sceneStart(first);
    for (let k = first; k < 20; k++) {
      const idx = k + 1, t0 = sceneStart(k);
      withSceneTrim(ctx, TRIMS[idx], () => SCORE[idx](ctx, t0));
    }
    // 自行车链条：每幅里轻轻的八分音符
    for (let i = first; i < 19; i++) {
      const t0 = sceneStart(i);
      for (let k = 0; k < 4; k++) {
        const tt = t0 + k * BEAT;
        noiseHit(ctx, tt, 0.024, 0.014, { type: 'bandpass', f: 4300, q: 2.2, wet: 0.03, pan: k % 2 ? 0.32 : -0.32 });
        noiseHit(ctx, tt + EIGHTH, 0.02, 0.011, { type: 'bandpass', f: 5200, q: 2.4, wet: 0.03, pan: k % 2 ? -0.28 : 0.28 });
      }
    }
    // 过框：每次换幅的合拢/展开
    for (let i = first; i < 20; i++) {
      const b = sceneStart(i);
      if (b - 0.2 >= fromSec - 1e-6) whoosh(ctx, b - 0.2, 0.52, i === 0 ? 0.085 : 0.06, { f0: 280 + (i % 5) * 40, f1: 1900 + (i % 3) * 300, f2: 680, q: 0.9, wet: 0.42 });
      if (i > 0) tom(ctx, b, 58 + (i % 4) * 5, 0.055, 0.26, {});
      fm(ctx, b + 0.02, mtof(74 + (i % 7) * 2), 0.45, 0.024, { ratio: 3.0, index: 1.2, indexEnd: 0.03, wet: 0.45, pan: i % 2 ? 0.32 : -0.32 });
    }
  }

  function buildGraph(ctx) {
    const R = T.rng(20261214);
    // 噪声
    const nlen = Math.floor(ctx.sampleRate * 2.0), nb = ctx.createBuffer(1, nlen, ctx.sampleRate), nd = nb.getChannelData(0);
    for (let i = 0; i < nlen; i++) nd[i] = R() * 2 - 1;
    ctx._noise = nb;
    // 混响脉冲响应
    const rlen = Math.floor(ctx.sampleRate * 2.1), rb = ctx.createBuffer(2, rlen, ctx.sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const d = rb.getChannelData(ch); let lp = 0;
      for (let i = 0; i < rlen; i++) { const t = i / rlen, n = R() * 2 - 1; lp = lp * 0.55 + n * 0.45; d[i] = lp * Math.pow(1 - t, 2.6) * (ch ? 0.96 : 1); }
      for (let k = 0; k < 7; k++) { const idx = Math.floor(ctx.sampleRate * (0.011 + k * 0.019 + ch * 0.005)); if (idx < rlen) d[idx] += 0.45 * (1 - k / 9); }
    }
    const revGain = ctx.createGain(); revGain.gain.value = 0.85;
    const rev = ctx.createConvolver(); rev.buffer = rb; rev.connect(revGain);
    const dry = ctx.createGain(); dry.gain.value = 0.9;
    const fade = ctx.createGain(); fade.gain.value = 1;
    const comp = ctx.createDynamicsCompressor(); comp.threshold.value = -16; comp.knee.value = 18; comp.ratio.value = 2.8; comp.attack.value = 0.005; comp.release.value = 0.22;
    const post = ctx.createGain(); post.gain.value = 1.0;
    dry.connect(fade); revGain.connect(fade); fade.connect(comp); comp.connect(post); post.connect(ctx.destination);
    ctx._buses = { dry, rev, fade, comp, post };
  }

  function analyze(L, R) {
    let peak = 0, sum = 0, n = L.length;
    for (let i = 0; i < n; i++) { const a = Math.abs(L[i]), b = Math.abs(R[i]); if (a > peak) peak = a; if (b > peak) peak = b; sum += L[i] * L[i] + R[i] * R[i]; }
    return { peak, rms: Math.sqrt(sum / (2 * n)) };
  }
  function postProcess(L, R, sr) {
    // 首尾保险淡入淡出，防咔哒
    const fi = Math.floor(0.03 * sr), fo = Math.floor(0.25 * sr), n = L.length;
    for (let i = 0; i < fi; i++) { const k = i / fi; L[i] *= k; R[i] *= k; }
    for (let i = 0; i < fo; i++) { const k = i / fo; L[n - 1 - i] *= k; R[n - 1 - i] *= k; }
    let a = analyze(L, R);
    const gain = Math.min(3.2, 0.93 / Math.max(0.0001, a.peak));
    for (let i = 0; i < n; i++) { L[i] *= gain; R[i] *= gain; }
    a = analyze(L, R);
    // 各段 RMS
    const sections = [];
    for (let i = 0; i < 19; i++) { const s = Math.floor(sceneStart(i) * sr), e = Math.floor((sceneStart(i) + 2.4) * sr); const seg = analyze(L.subarray(s, e), R.subarray(s, e)); sections.push(+seg.rms.toFixed(4)); }
    { const s = Math.floor(EDIT_T0 * sr), e = n; const seg = analyze(L.subarray(s, e), R.subarray(s, e)); sections.push(+seg.rms.toFixed(4)); }
    return { peak: +a.peak.toFixed(4), rms: +a.rms.toFixed(4), gain: +gain.toFixed(3), sections };
  }

  async function renderRaw(sampleRate) {
    const sr = sampleRate || 48000;
    const OAC = window.OfflineAudioContext || window.webkitOfflineAudioContext;
    const ctx = new OAC(2, Math.round(DUR * sr), sr);
    buildGraph(ctx);
    scheduleAll(ctx);
    const buf = await ctx.startRendering();
    const L = buf.getChannelData(0), R = buf.getChannelData(1);
    const stats = postProcess(L, R, sr);
    return { buf, stats, sampleRate: sr };
  }
  function encodeWav(buf) {
    const ch = 2, n = buf.length, sr = buf.sampleRate;
    const L = buf.getChannelData(0), R = buf.getChannelData(1);
    const bytes = 44 + n * ch * 2, ab = new ArrayBuffer(bytes), dv = new DataView(ab);
    const wr = (o, s) => { for (let i = 0; i < s.length; i++) dv.setUint8(o + i, s.charCodeAt(i)); };
    wr(0, 'RIFF'); dv.setUint32(4, bytes - 8, true); wr(8, 'WAVE'); wr(12, 'fmt '); dv.setUint32(16, 16, true); dv.setUint16(20, 1, true); dv.setUint16(22, ch, true); dv.setUint32(24, sr, true); dv.setUint32(28, sr * ch * 2, true); dv.setUint16(32, ch * 2, true); dv.setUint16(34, 16, true); wr(36, 'data'); dv.setUint32(40, n * ch * 2, true);
    let off = 44;
    for (let i = 0; i < n; i++) {
      dv.setInt16(off, Math.max(-1, Math.min(1, L[i])) * 32767, true); off += 2;
      dv.setInt16(off, Math.max(-1, Math.min(1, R[i])) * 32767, true); off += 2;
    }
    const u8 = new Uint8Array(ab); let bin = ''; const CH = 0x8000;
    for (let i = 0; i < bytes; i += CH) bin += String.fromCharCode.apply(null, u8.subarray(i, Math.min(bytes, i + CH)));
    return btoa(bin);
  }

  // ---------- 离线渲染 ----------
  async function renderRaw(sampleRate) {
    const sr = sampleRate || 48000;
    const OAC = window.OfflineAudioContext || window.webkitOfflineAudioContext;
    const ctx = new OAC(2, Math.round(DUR * sr), sr);
    buildGraph(ctx);
    scheduleParts(ctx, { intro: true, firstScene: 0 });
    // 整片首尾淡入淡出
    const fb = ctx._buses.fade.gain;
    fb.setValueAtTime(0.0001, 0); fb.linearRampToValueAtTime(1, 0.05); fb.setValueAtTime(1, 58.9); fb.linearRampToValueAtTime(0.0001, 60.0);
    const buf = await ctx.startRendering();
    const L = buf.getChannelData(0), R = buf.getChannelData(1);
    const stats = postProcess(L, R, sr);
    return { buf, stats, sampleRate: sr };
  }
  function encodeWav(buf) {
    const ch = 2, n = buf.length, sr = buf.sampleRate;
    const L = buf.getChannelData(0), R = buf.getChannelData(1);
    const bytes = 44 + n * ch * 2, ab = new ArrayBuffer(bytes), dv = new DataView(ab);
    const wr = (o, s) => { for (let i = 0; i < s.length; i++) dv.setUint8(o + i, s.charCodeAt(i)); };
    wr(0, 'RIFF'); dv.setUint32(4, bytes - 8, true); wr(8, 'WAVE'); wr(12, 'fmt '); dv.setUint32(16, 16, true); dv.setUint16(20, 1, true); dv.setUint16(22, ch, true); dv.setUint32(24, sr, true); dv.setUint32(28, sr * ch * 2, true); dv.setUint16(32, ch * 2, true); dv.setUint16(34, 16, true); wr(36, 'data'); dv.setUint32(40, n * ch * 2, true);
    let off = 44;
    for (let i = 0; i < n; i++) {
      dv.setInt16(off, Math.max(-1, Math.min(1, L[i])) * 32767, true); off += 2;
      dv.setInt16(off, Math.max(-1, Math.min(1, R[i])) * 32767, true); off += 2;
    }
    const u8 = new Uint8Array(ab); let bin = ''; const CH = 0x8000;
    for (let i = 0; i < bytes; i += CH) bin += String.fromCharCode.apply(null, u8.subarray(i, Math.min(bytes, i + CH)));
    return btoa(bin);
  }

  // ---------- 实时播放：不用等 40 秒离线渲染，点下声音就按当前这幅画现场排程 ----------
  let live = null, actx = null;
  function closeLive() {
    if (actx) { try { actx.close(); } catch (e) {} }
    actx = null; live = null;
  }
  function patchTimeMap(startAt, fromSec) {
    const map = (t) => startAt + Math.max(0, t - fromSec);
    const saved = [];
    const hook = (obj, name, wrap) => { saved.push([obj, name, obj[name]]); obj[name] = wrap(obj[name]); };
    const AP = AudioParam.prototype;
    hook(AP, 'setValueAtTime', (o) => function (v, t) { return o.call(this, v, map(t)); });
    hook(AP, 'linearRampToValueAtTime', (o) => function (v, t) { return o.call(this, v, map(t)); });
    hook(AP, 'exponentialRampToValueAtTime', (o) => function (v, t) { return o.call(this, v, map(t)); });
    hook(AP, 'setTargetAtTime', (o) => function (v, t, c) { return o.call(this, v, map(t), c); });
    for (const Proto of [OscillatorNode.prototype, AudioBufferSourceNode.prototype]) {
      hook(Proto, 'start', (o) => function (when, ...rest) { return o.call(this, map(when == null ? fromSec : when), ...rest); });
      hook(Proto, 'stop', (o) => function (when) { return o.call(this, map(when == null ? 60 : when)); });
    }
    return () => { for (let i = saved.length - 1; i >= 0; i--) { const [obj, name, orig] = saved[i]; obj[name] = orig; } };
  }
  function scheduleLive(intro, firstScene) {
    closeLive();
    const AC = window.AudioContext || window.webkitAudioContext;
    actx = new AC({ latencyHint: 'interactive' });
    const ctx = actx, fromSec = intro ? 0 : sceneStart(firstScene);
    buildGraph(ctx);
    const startAt = ctx.currentTime + 0.06;
    const restore = patchTimeMap(startAt, fromSec);
    try { scheduleParts(ctx, { intro: !!intro, firstScene: firstScene }); }
    catch (e) { console.warn('live audio schedule', e); }
    finally { restore(); }
    const fb = ctx._buses.fade.gain;
    fb.setValueAtTime(1, startAt);
    const fadeA = startAt + Math.max(0, 58.9 - fromSec), fadeZ = startAt + (60 - fromSec);
    if (fadeZ > fadeA) { fb.setValueAtTime(1, fadeA + 0.001); fb.linearRampToValueAtTime(0.0001, Math.max(fadeA + 0.02, fadeZ)); }
    if (ctx.state === 'suspended') ctx.resume();
    live = { ctx, startAt, fromSec };
  }

  T.audio = {
    get sections() { return 20; },
    async renderBuffer(sr) { const r = await renderRaw(sr || 48000); return r.buf; },
    async wavBase64(sr) { const r = await renderRaw(sr || 48000); return { b64: encodeWav(r.buf), stats: r.stats, sampleRate: sr || 48000, duration: r.buf.duration }; },
    async stats(sr) { const r = await renderRaw(sr || 48000); return r.stats; },
    startIntroCycle() { scheduleLive(true, 0); },
    startAtScene(k) { scheduleLive(false, clamp(k | 0, 0, 19)); },
    stopLive() { closeLive(); },
    pauseLive() { if (actx && actx.state === 'running') actx.suspend(); },
    resumeLive() { if (actx && actx.state === 'suspended') actx.resume(); },
    liveOn() { return !!actx && !!live; },
    _encodeWav: encodeWav,
  };
})();
