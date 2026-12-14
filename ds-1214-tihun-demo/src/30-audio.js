/* 配乐：96 BPM，1.25s 片头 + 19×2.5s + 11.25s 尾段 = 60.0s。
   每幅画是 4 拍（8 个八分音符），同一条主题换音阶、换音色；全部用 Web Audio 合成，没有采样。 */
(function () {
  const T = window.T;
  const BEAT = 0.625, EIGHTH = 0.3125;
  const N = 20;

  const mtof = (m) => 440 * Math.pow(2, (m - 69) / 12);
  const SCALE = {
    pentaMin: [0, 3, 5, 7, 10],
    pentaMaj: [0, 2, 4, 7, 9],
    egypt: [0, 2, 3, 5, 7, 8, 10],
    phryg: [0, 1, 3, 5, 7, 8, 10],
    dorian: [0, 2, 3, 5, 7, 9, 10],
    ionian: [0, 2, 4, 5, 7, 9, 11],
    lydian: [0, 2, 4, 6, 7, 9, 11],
    jap: [0, 1, 5, 7, 8],
    whole: [0, 2, 4, 6, 8, 10],
    dim: [0, 2, 3, 5, 6, 8, 9, 11],
    quart: [0, 5, 7, 10, 14],
  };
  const THEME = [0, 2, 4, 3, 5, 4, 2, 1];
  const degreeFreq = (root, scale, d, oct) => {
    const n = scale.length, o = Math.floor(d / n), i = ((d % n) + n) % n;
    return mtof(root + 12 * (oct || 0) + 12 * o + scale[i]);
  };

  // ---------- 合成器 ----------
  function addTone(ctx, bus, t, f, d, g, o) {
    o = o || {};
    const osc = ctx.createOscillator();
    osc.type = o.type || 'sine';
    osc.frequency.setValueAtTime(f, t);
    if (o.detune) osc.detune.setValueAtTime(o.detune, t);
    if (o.slide) osc.frequency.exponentialRampToValueAtTime(Math.max(20, o.slide), t + (o.slideT || d));
    const filt = ctx.createBiquadFilter();
    filt.type = o.filterType || 'lowpass';
    filt.frequency.setValueAtTime(o.lp || 6000, t);
    filt.Q.setValueAtTime(o.q || 0.7, t);
    const env = ctx.createGain();
    const a = o.a == null ? 0.012 : o.a, r = o.r == null ? 0.18 : o.r;
    env.gain.setValueAtTime(0.0001, t);
    env.gain.exponentialRampToValueAtTime(Math.max(0.0002, g), t + a);
    if (o.dcy != null) {
      env.gain.exponentialRampToValueAtTime(Math.max(0.0001, g * (o.decayAmt == null ? 0.25 : o.decayAmt)), t + a + o.dcy);
      env.gain.setValueAtTime(Math.max(0.0001, g * (o.decayAmt == null ? 0.25 : o.decayAmt)), t + Math.max(a + o.dcy + 0.01, d));
    } else {
      env.gain.setValueAtTime(Math.max(0.0001, g), t + Math.max(a + 0.01, d));
    }
    env.gain.exponentialRampToValueAtTime(0.0001, t + d + r);
    osc.connect(filt); filt.connect(env);
    let tail = env;
    if (o.pan != null && ctx.createStereoPanner) {
      const p = ctx.createStereoPanner(); p.pan.value = o.pan; env.connect(p); tail = p;
    }
    tail.connect(bus);
    if (o.vib) {
      const lfo = ctx.createOscillator(), lg = ctx.createGain();
      lfo.frequency.setValueAtTime(o.vib, t);
      lg.gain.setValueAtTime(f * (o.vibDepth == null ? 0.006 : o.vibDepth), t);
      lfo.connect(lg); lg.connect(osc.frequency);
      lfo.start(t); lfo.stop(t + d + r + 0.1);
    }
    osc.start(t); osc.stop(t + d + r + 0.2);
    return env;
  }
  function pluckOsc(ctx, bus, t, f, d, g, o) {
    o = o || {};
    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, t);
    env.gain.exponentialRampToValueAtTime(Math.max(0.0002, g), t + (o.a || 0.004));
    env.gain.exponentialRampToValueAtTime(0.0001, t + d);
    const filt = ctx.createBiquadFilter();
    filt.type = 'lowpass'; filt.frequency.setValueAtTime(o.lp || 3200, t); filt.Q.value = o.q || 0.6;
    const oscs = [];
    for (const [mul, amt, type] of [[1, 1, o.type || 'triangle'], [2, o.harm || 0.16, 'sine']]) {
      const osc = ctx.createOscillator();
      osc.type = type; osc.frequency.setValueAtTime(f * mul, t);
      const gg = ctx.createGain(); gg.gain.value = amt;
      osc.connect(gg); gg.connect(filt); oscs.push(osc);
    }
    filt.connect(env);
    if (o.pan != null && ctx.createStereoPanner) { const p = ctx.createStereoPanner(); p.pan.value = o.pan; env.connect(p); p.connect(bus); } else env.connect(bus);
    for (const osc of oscs) { osc.start(t); osc.stop(t + d + 0.15); }
  }
  function bellTone(ctx, bus, t, f, d, g, o) {
    o = o || {};
    const ratios = o.partials || [1, 2.01, 3.02, 4.18, 5.43];
    ratios.forEach((rr, i) => {
      const osc = ctx.createOscillator(); osc.type = 'sine';
      osc.frequency.setValueAtTime(f * rr, t);
      const env = ctx.createGain();
      const ga = g * (i === 0 ? 1 : 0.4 / i);
      env.gain.setValueAtTime(0.0001, t);
      env.gain.exponentialRampToValueAtTime(Math.max(0.0002, ga), t + 0.006);
      env.gain.exponentialRampToValueAtTime(0.0001, t + d / (1 + i * 0.35));
      osc.connect(env); env.connect(bus);
      osc.start(t); osc.stop(t + d + 0.1);
    });
  }
  function noise(ctx, bus, noiseBuf, t, d, g, o) {
    o = o || {};
    const src = ctx.createBufferSource(); src.buffer = noiseBuf;
    const filt = ctx.createBiquadFilter();
    filt.type = o.type || 'bandpass';
    filt.frequency.setValueAtTime(o.f || 2200, t);
    if (o.f2) filt.frequency.exponentialRampToValueAtTime(o.f2, t + d);
    filt.Q.value = o.q || 0.9;
    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, t);
    env.gain.exponentialRampToValueAtTime(Math.max(0.0002, g), t + (o.a || 0.004));
    env.gain.exponentialRampToValueAtTime(0.0001, t + d);
    src.connect(filt); filt.connect(env);
    if (o.pan != null && ctx.createStereoPanner) { const p = ctx.createStereoPanner(); p.pan.value = o.pan; env.connect(p); p.connect(bus); } else env.connect(bus);
    src.start(t, o.offset || 0); src.stop(t + d + 0.03);
  }
  function kick(ctx, bus, t, g, o) {
    o = o || {};
    const osc = ctx.createOscillator(); osc.type = 'sine';
    const f0 = o.f0 || 135, f1 = o.f1 || 45;
    osc.frequency.setValueAtTime(f0, t);
    osc.frequency.exponentialRampToValueAtTime(f1, t + (o.d || 0.16));
    const env = ctx.createGain();
    env.gain.setValueAtTime(Math.max(0.0002, g), t);
    env.gain.exponentialRampToValueAtTime(0.0001, t + (o.d || 0.16) + (o.r || 0.18));
    osc.connect(env); env.connect(bus); osc.start(t); osc.stop(t + (o.d || 0.16) + (o.r || 0.18) + 0.08);
  }
  function addPadChord(ctx, bus, t, root, scale, type, gain, dur) {
    if (!gain) return;
    const notes = [root, root + scale[2], root + scale[4], root + 12];
    for (const m of notes) {
      const f = mtof(m);
      const opt = {
        type: type === 'soft' || type === 'low' ? 'triangle' : 'sawtooth',
        lp: type === 'strings' ? 1500 : type === 'choir' ? 1200 : type === 'saw' ? 1000 : 800,
        a: type === 'strings' ? 0.22 : 0.35, r: type === 'strings' ? 0.5 : 0.7,
        vib: type === 'choir' ? 4.3 : 0, vibDepth: type === 'choir' ? 0.012 : 0, pan: (m % 2 ? 0.2 : -0.2),
      };
      addTone(ctx, bus, t, f, dur, gain * 0.32, opt);
      if (type !== 'low') addTone(ctx, bus, t, f, dur, gain * 0.22, Object.assign({}, opt, { detune: 7, pan: -0.2 }));
    }
  }

  // ---------- 配器 ----------
  function lead(ctx, bus, noiseBuf, kind, t, f, g, o) {
    o = o || {};
    const d = o.dur == null ? 0.32 : o.dur;
    switch (kind) {
      case 'flute':
        addTone(ctx, bus, t, f, d, g, { type: 'sine', a: 0.045, r: 0.16, vib: 5.1, vibDepth: 0.006, pan: 0.08 });
        noise(ctx, bus, noiseBuf, t, 0.10, g * 0.22, { f: 2400, q: 1.6, a: 0.03 });
        break;
      case 'reed':
        addTone(ctx, bus, t, f, d, g, { type: 'sawtooth', lp: 1900, a: 0.02, r: 0.09, vib: 5.6, vibDepth: 0.005 });
        break;
      case 'harp': pluckOsc(ctx, bus, t, f, d + 0.35, g, { type: 'triangle', lp: 3000, harm: 0.2 }); break;
      case 'lute': pluckOsc(ctx, bus, t, f, d + 0.2, g, { type: 'triangle', lp: 2200, harm: 0.18 }); break;
      case 'pipa':
        pluckOsc(ctx, bus, t, f, d + 0.12, g, { type: 'sawtooth', lp: 3000, harm: 0.22 });
        noise(ctx, bus, noiseBuf, t, 0.03, g * 0.3, { f: 3200, q: 2 });
        break;
      case 'guqin': pluckOsc(ctx, bus, t, f, d + 0.55, g, { type: 'triangle', lp: 1500, harm: 0.1 }); break;
      case 'shamisen':
        pluckOsc(ctx, bus, t, f, d + 0.10, g, { type: 'square', lp: 2800, harm: 0.26 });
        noise(ctx, bus, noiseBuf, t, 0.025, g * 0.35, { f: 3900, q: 3 });
        break;
      case 'piano': pluckOsc(ctx, bus, t, f, d + 0.5, g, { type: 'triangle', lp: 2400, harm: 0.2 }); break;
      case 'marimba': pluckOsc(ctx, bus, t, f, d + 0.3, g, { type: 'sine', lp: 4000, harm: 0.28 }); break;
      case 'celesta': bellTone(ctx, bus, t, f, d + 0.7, g, { partials: [1, 2.01, 3.02, 4.2] }); break;
      case 'bell': bellTone(ctx, bus, t, f, d + 0.95, g, { partials: [1, 2.42, 3.1, 4.6, 5.7] }); break;
      case 'strings': addTone(ctx, bus, t, f, d, g, { type: 'sawtooth', lp: 1600, a: 0.09, r: 0.18, vib: 5.2, vibDepth: 0.004 }); break;
      case 'choir':
        addTone(ctx, bus, t, f, d, g, { type: 'sawtooth', lp: 1300, a: 0.12, r: 0.2, vib: 4.3, vibDepth: 0.009 });
        addTone(ctx, bus, t, f * 1.005, d, g * 0.35, { type: 'triangle', lp: 900, a: 0.15, r: 0.2 });
        break;
      case 'synth': addTone(ctx, bus, t, f, d, g, { type: 'sawtooth', lp: 2800, a: 0.012, r: 0.12, vib: 4.7, vibDepth: 0.005 }); break;
      case 'saw': addTone(ctx, bus, t, f, d, g, { type: 'sawtooth', lp: 2100, a: 0.016, r: 0.1 }); break;
      case 'sine': addTone(ctx, bus, t, f, d, g, { type: 'sine', a: 0.02, r: 0.12 }); break;
      case 'chip':
        pluckOsc(ctx, bus, t, f, d + 0.1, g, { type: 'square', lp: 5000, harm: 0.25, q: 0.4 });
        break;
      case 'vapor':
        addTone(ctx, bus, t, f, d, g, { type: 'triangle', lp: 1900, a: 0.07, r: 0.22, vib: 5.2, vibDepth: 0.009 });
        addTone(ctx, bus, t, f * 1.006, d, g * 0.4, { type: 'triangle', lp: 1900, a: 0.1, r: 0.22 });
        break;
      default: addTone(ctx, bus, t, f, d, g, { type: 'sine', a: 0.01, r: 0.1 });
    }
  }
  function theme(ctx, bus, noiseBuf, s0, cfg) {
    for (let i = 0; i < 8; i++) {
      const f = degreeFreq(cfg.root, cfg.scale, THEME[i], cfg.oct || 0);
      lead(ctx, bus, noiseBuf, cfg.lead, s0 + i * EIGHTH, f, cfg.gain, { dur: cfg.dur });
    }
  }
  function bass(ctx, bus, t, f, d, g) {
    addTone(ctx, bus, t, f, d, g, { type: 'sawtooth', lp: 250, a: 0.02, r: 0.16, q: 1.2 });
    addTone(ctx, bus, t, f / 2, d, g * 0.35, { type: 'sine', a: 0.02, r: 0.16 });
  }
  function drums(ctx, bus, noiseBuf, kind, s0, gain) {
    const g = gain || 1;
    const hit = (fn, off, gg) => fn(s0 + off, gg == null ? g : gg);
    switch (kind) {
      case 'frame':
        for (const b of [0, 1.5, 2, 3.5]) hit((t, q) => kick(ctx, bus, t, 0.35 * q, { f0: 120, f1: 48, d: 0.2 }), b * BEAT);
        for (let i = 0; i < 16; i++) noise(ctx, bus, noiseBuf, s0 + i * EIGHTH / 2, 0.035, 0.022 * g, { type: 'highpass', f: 6000, pan: i % 2 ? 0.25 : -0.25 });
        for (const b of [1, 3]) noise(ctx, bus, noiseBuf, s0 + b * BEAT, 0.08, 0.06 * g, { f: 1900, q: 1.5 });
        break;
      case 'sistrum':
        for (const b of [0, 2]) kick(ctx, bus, s0 + b * BEAT, 0.3 * g, { f0: 100, f1: 50, d: 0.18 });
        for (let i = 0; i < 16; i++) noise(ctx, bus, noiseBuf, s0 + i * EIGHTH / 2, 0.05, (i % 4 === 2 ? 0.035 : 0.018) * g, { type: 'highpass', f: 7000, pan: i % 2 ? -0.18 : 0.18 });
        break;
      case 'hand':
        for (const b of [0, 1, 2, 3]) kick(ctx, bus, s0 + b * BEAT, 0.26 * g, { f0: 115, f1: 55, d: 0.14 });
        for (const b of [1.5, 3.5]) noise(ctx, bus, noiseBuf, s0 + b * BEAT, 0.12, 0.08 * g, { f: 2400, q: 1.2 });
        break;
      case 'taiko':
        for (const b of [0, 1.5, 2, 3.5]) kick(ctx, bus, s0 + b * BEAT, 0.43 * g, { f0: 92, f1: 44, d: 0.22, r: 0.3 });
        for (const b of [1, 2.75]) noise(ctx, bus, noiseBuf, s0 + b * BEAT, 0.06, 0.07 * g, { f: 1200, q: 2.4 });
        break;
      case 'bell': bellTone(ctx, bus, s0, mtof(48), 1.2, 0.07 * g, { partials: [1, 2.4, 3.3] }); break;
      case 'strings': kick(ctx, bus, s0, 0.2 * g, { f0: 90, f1: 42, d: 0.24 }); kick(ctx, bus, s0 + 2 * BEAT, 0.16 * g, { f0: 90, f1: 42, d: 0.24 }); break;
      case 'soft':
        for (let i = 0; i < 8; i++) noise(ctx, bus, noiseBuf, s0 + i * EIGHTH, 0.02, 0.012 * g, { type: 'highpass', f: 5200, pan: i % 2 ? 0.16 : -0.16 });
        break;
      case 'tambourine':
        for (const b of [0, 2]) kick(ctx, bus, s0 + b * BEAT, 0.26 * g, { f0: 110, f1: 48, d: 0.16 });
        for (const b of [0.5, 1.5, 2.5, 3.5]) noise(ctx, bus, noiseBuf, s0 + b * BEAT, 0.07, 0.045 * g, { type: 'highpass', f: 5800, pan: 0.12 });
        break;
      case 'gamelan':
        for (const b of [0, 0.75, 1.5, 2, 2.75, 3.5]) bellTone(ctx, bus, s0 + b * BEAT, mtof(72 + (b * 3 % 5)), 0.45, 0.045 * g, { partials: [1, 2.3, 3.6] });
        break;
      case 'brush':
        for (const b of [0, 1, 2, 3]) noise(ctx, bus, noiseBuf, s0 + b * BEAT, 0.22, 0.035 * g, { type: 'bandpass', f: 3800, q: 0.6 });
        kick(ctx, bus, s0, 0.16 * g, { f0: 85, f1: 45, d: 0.2 }); kick(ctx, bus, s0 + 2 * BEAT, 0.12 * g, { f0: 85, f1: 45, d: 0.2 });
        break;
      case 'heart':
        for (const b of [0, 1.65, 2.5, 3.55]) kick(ctx, bus, s0 + b * BEAT, 0.38 * g, { f0: 70, f1: 34, d: 0.2, r: 0.3 });
        break;
      case 'wood':
        for (const b of [0.75, 1.5, 2.75, 3.5]) noise(ctx, bus, noiseBuf, s0 + b * BEAT, 0.05, 0.07 * g, { f: 1300, q: 5, pan: 0.15 });
        break;
      case 'clave':
        for (const b of [0, 1.5, 2.5, 3.25]) noise(ctx, bus, noiseBuf, s0 + b * BEAT, 0.04, 0.07 * g, { f: 2100, q: 6 });
        break;
      case 'pop':
        for (const b of [0, 1, 2, 3]) kick(ctx, bus, s0 + b * BEAT, 0.34 * g, { f0: 125, f1: 48, d: 0.16 });
        for (const b of [1, 3]) noise(ctx, bus, noiseBuf, s0 + b * BEAT, 0.12, 0.09 * g, { f: 1900, q: 0.9 });
        for (let i = 0; i < 8; i++) noise(ctx, bus, noiseBuf, s0 + i * EIGHTH, 0.03, 0.026 * g, { type: 'highpass', f: 7000 });
        break;
      case 'synth':
        for (const b of [0, 2]) kick(ctx, bus, s0 + b * BEAT, 0.38 * g, { f0: 125, f1: 48, d: 0.18 });
        for (const b of [1, 3]) { noise(ctx, bus, noiseBuf, s0 + b * BEAT, 0.16, 0.08 * g, { f: 1700, q: 1.1 }); noise(ctx, bus, noiseBuf, s0 + b * BEAT + 0.02, 0.08, 0.04 * g, { f: 3100, q: 1.8 }); }
        for (let i = 0; i < 8; i++) noise(ctx, bus, noiseBuf, s0 + i * EIGHTH, 0.025, 0.021 * g, { type: 'highpass', f: 6500 });
        break;
      case 'scope':
        for (const b of [0, 1, 2, 3]) noise(ctx, bus, noiseBuf, s0 + b * BEAT, 0.04, 0.05 * g, { f: 3100, q: 4 });
        break;
      case 'chip':
        for (const b of [0, 2]) kick(ctx, bus, s0 + b * BEAT, 0.3 * g, { f0: 110, f1: 50, d: 0.12 });
        for (let i = 0; i < 8; i++) noise(ctx, bus, noiseBuf, s0 + i * EIGHTH, 0.025, 0.03 * g, { type: 'highpass', f: 7200, pan: i % 2 ? 0.2 : -0.2 });
        break;
      case 'vapor':
        for (const b of [0, 2]) kick(ctx, bus, s0 + b * BEAT, 0.24 * g, { f0: 95, f1: 42, d: 0.22 });
        for (const b of [1, 3]) noise(ctx, bus, noiseBuf, s0 + b * BEAT, 0.18, 0.055 * g, { f: 1700, q: 0.9, pan: 0.14 });
        break;
      default: break;
    }
  }

  const CFG = [
    { root: 50, scale: SCALE.pentaMin, lead: 'flute', gain: 0.12, oct: 1, dur: 0.39, pad: 'low', padGain: 0.034, drums: 'frame' },
    { root: 48, scale: SCALE.egypt, lead: 'reed', gain: 0.10, oct: 1, dur: 0.34, pad: 'soft', padGain: 0.032, drums: 'sistrum' },
    { root: 52, scale: SCALE.phryg, lead: 'reed', gain: 0.10, oct: 1, dur: 0.3, pad: 'strings', padGain: 0.03, drums: 'hand' },
    { root: 43, scale: SCALE.pentaMaj, lead: 'bell', gain: 0.09, oct: 2, dur: 0.75, pad: 'low', padGain: 0.03, drums: 'taiko' },
    { root: 50, scale: SCALE.dorian, lead: 'choir', gain: 0.10, oct: 1, dur: 0.52, pad: 'choir', padGain: 0.038, drums: 'bell' },
    { root: 45, scale: SCALE.pentaMaj, lead: 'pipa', gain: 0.11, oct: 1, dur: 0.28, pad: 'strings', padGain: 0.028, drums: 'gamelan' },
    { root: 43, scale: SCALE.pentaMaj, lead: 'guqin', gain: 0.13, oct: 1, dur: 0.75, pad: 'soft', padGain: 0.03, drums: 'soft' },
    { root: 53, scale: SCALE.ionian, lead: 'lute', gain: 0.11, oct: 1, dur: 0.38, pad: 'strings', padGain: 0.03, drums: 'tambourine' },
    { root: 45, scale: SCALE.jap, lead: 'shamisen', gain: 0.11, oct: 1, dur: 0.28, pad: 'strings', padGain: 0.026, drums: 'taiko' },
    { root: 60, scale: SCALE.whole, lead: 'harp', gain: 0.11, oct: 0, dur: 0.58, pad: 'soft', padGain: 0.034, drums: 'brush' },
    { root: 52, scale: SCALE.ionian, lead: 'celesta', gain: 0.10, oct: 1, dur: 0.72, pad: 'strings', padGain: 0.034, drums: 'soft' },
    { root: 47, scale: SCALE.dim, lead: 'strings', gain: 0.085, oct: 1, dur: 0.38, pad: 'low', padGain: 0.034, drums: 'heart' },
    { root: 55, scale: SCALE.dim, lead: 'piano', gain: 0.095, oct: 0, dur: 0.34, pad: 'low', padGain: 0.028, drums: 'wood' },
    { root: 60, scale: SCALE.pentaMaj, lead: 'marimba', gain: 0.11, oct: 0, dur: 0.28, pad: 'none', padGain: 0, drums: 'clave' },
    { root: 57, scale: SCALE.ionian, lead: 'synth', gain: 0.085, oct: 0, dur: 0.31, pad: 'saw', padGain: 0.032, drums: 'pop' },
    { root: 50, scale: SCALE.phryg, lead: 'saw', gain: 0.085, oct: 1, dur: 0.3, pad: 'saw', padGain: 0.032, drums: 'synth' },
    { root: 45, scale: SCALE.quart, lead: 'sine', gain: 0.12, oct: 1, dur: 0.38, pad: 'low', padGain: 0.025, drums: 'scope' },
    { root: 60, scale: SCALE.pentaMaj, lead: 'chip', gain: 0.06, oct: 0, dur: 0.2, pad: 'none', padGain: 0, drums: 'chip' },
    { root: 53, scale: SCALE.lydian, lead: 'vapor', gain: 0.10, oct: 1, dur: 0.52, pad: 'saw', padGain: 0.036, drums: 'vapor' },
  ];

  function schedule(ctx, noiseBuf, destination) {
    const master = ctx.createGain(); master.gain.value = 0.9;
    const comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -18; comp.knee.value = 18; comp.ratio.value = 3; comp.attack.value = 0.004; comp.release.value = 0.22;
    master.connect(comp); comp.connect(destination);
    const ir = makeIR(ctx, 2.4, 2.6);
    const conv = ctx.createConvolver(); conv.buffer = ir;
    const wet = ctx.createGain(); wet.gain.value = 0.22;
    const dry = ctx.createGain(); dry.gain.value = 0.92;
    const bus = ctx.createGain(); bus.gain.value = 1;
    bus.connect(dry); dry.connect(master);
    bus.connect(conv); conv.connect(wet); wet.connect(master);
    // 片头、片尾和换幅的衰减
    bus.gain.setValueAtTime(0.0001, 0);
    bus.gain.exponentialRampToValueAtTime(1, 0.35);
    bus.gain.setValueAtTime(1, 59.0);
    bus.gain.exponentialRampToValueAtTime(0.0001, 60.0);
    // 片头
    addPadChord(ctx, bus, 0.05, 50, SCALE.pentaMin, 'soft', 0.07, 1.1);
    bass(ctx, bus, 0.05, mtof(38), 1.1, 0.07);
    [0, 2, 4, 3].forEach((d, i) => lead(ctx, bus, noiseBuf, 'celesta', 0.18 + i * BEAT * 0.42, degreeFreq(50, SCALE.pentaMin, d, 1), 0.08, { dur: 0.6 }));
    // 每幅画
    for (let i = 0; i < 19; i++) {
      const c = CFG[i], s0 = T.sceneStart(i);
      theme(ctx, bus, noiseBuf, s0, c);
      if (c.padGain) addPadChord(ctx, bus, s0, c.root, c.scale, c.pad, c.padGain, 2.5);
      bass(ctx, bus, s0, mtof(c.root - 12), 1.1, i === 15 || i === 18 ? 0.12 : 0.075);
      bass(ctx, bus, s0 + 2 * BEAT, mtof(c.root - 12), 1.0, 0.055);
      drums(ctx, bus, noiseBuf, c.drums, s0, 0.95);
      // 一点点每个时代的颜色
      if (i === 0) { noise(ctx, bus, noiseBuf, s0 + 1.2, 0.4, 0.028, { f: 700, q: 0.8, f2: 2400 }); }
      if (i === 1) { for (let k = 0; k < 4; k++) pluckOsc(ctx, bus, s0 + k * BEAT + 0.15, mtof(72 + k * 2), 0.3, 0.035, { type: 'triangle', lp: 2500 }); }
      if (i === 2) { for (let k = 0; k < 4; k++) pluckOsc(ctx, bus, s0 + k * BEAT, mtof(64 + k * 2), 0.35, 0.032, { type: 'triangle', lp: 2200 }); }
      if (i === 3) { bellTone(ctx, bus, s0 + 0.02, mtof(43), 1.1, 0.05, { partials: [1, 2.2, 3.0] }); }
      if (i === 4) { for (let k = 0; k < 4; k++) addTone(ctx, bus, s0 + k * BEAT, mtof(62 + k * 2), 0.55, 0.025, { type: 'sawtooth', lp: 1200, a: 0.15, r: 0.3 }); }
      if (i === 5) { for (let k = 0; k < 5; k++) bellTone(ctx, bus, s0 + k * 0.5, mtof(79 + (k % 3) * 2), 0.45, 0.021, { partials: [1, 2.4, 3.7] }); }
      if (i === 6) { pluckOsc(ctx, bus, s0 + 0.08, mtof(55), 1.2, 0.06, { type: 'triangle', lp: 900, harm: 0.05 }); }
      if (i === 7) { for (let k = 0; k < 4; k++) addTone(ctx, bus, s0 + k * BEAT + 0.3, mtof(65 + k * 2), 0.35, 0.025, { type: 'sine', a: 0.03, r: 0.2, vib: 5.5, vibDepth: 0.006 }); }
      if (i === 8) { for (let k = 0; k < 4; k++) pluckOsc(ctx, bus, s0 + k * BEAT + 0.15, mtof(69 + (k % 2) * 5), 0.26, 0.032, { type: 'square', lp: 2400 }); }
      if (i === 9) { for (let k = 0; k < 4; k++) bellTone(ctx, bus, s0 + k * BEAT, mtof(72 + k * 4), 0.6, 0.022, { partials: [1, 2.01, 3.02] }); }
      if (i === 10) { for (let k = 0; k < 4; k++) bellTone(ctx, bus, s0 + k * BEAT + 0.2, mtof(84 + (k % 3) * 2), 0.55, 0.018, { partials: [1, 2.4, 4.0] }); }
      if (i === 11) { for (let k = 0; k < 4; k++) addTone(ctx, bus, s0 + k * BEAT, mtof(47 + k), 0.52, 0.055, { type: 'sawtooth', lp: 700, a: 0.1, r: 0.2 }); }
      if (i === 12) { for (const b of [0.5, 1.5, 2.5, 3.5]) noise(ctx, bus, noiseBuf, s0 + b * BEAT, 0.05, 0.05, { f: 900, q: 3 }); }
      if (i === 13) { for (let k = 0; k < 4; k++) pluckOsc(ctx, bus, s0 + k * BEAT + 0.2, mtof(72 + k * 2), 0.35, 0.032, { type: 'triangle', lp: 3000 }); }
      if (i === 14) { for (const b of [1, 3]) noise(ctx, bus, noiseBuf, s0 + b * BEAT, 0.1, 0.055, { f: 2200, q: 1 }); }
      if (i === 15) { for (let k = 0; k < 4; k++) addTone(ctx, bus, s0 + k * BEAT, mtof(62 + k * 5), 0.25, 0.02, { type: 'sawtooth', lp: 2100, a: 0.01, r: 0.12 }); }
      if (i === 16) { addTone(ctx, bus, s0, 330, 2.3, 0.018, { type: 'sine', slide: 660, slideT: 2.2, a: 0.4, r: 0.2 }); addTone(ctx, bus, s0 + 0.8, 440, 0.8, 0.025, { type: 'square', a: 0.01, r: 0.06 }); }
      if (i === 17) { for (let k = 0; k < 8; k++) addTone(ctx, bus, s0 + k * EIGHTH, mtof(72 + (k % 3) * 4), 0.12, 0.018, { type: 'square', a: 0.002, r: 0.04 }); }
      if (i === 18) { for (let k = 0; k < 6; k++) bellTone(ctx, bus, s0 + k * 0.4, mtof(81 + (k % 3) * 2), 0.8, 0.022, { partials: [1, 2.01, 3.02] }); }
      // 画框处的换场气声
      noise(ctx, bus, noiseBuf, s0 - 0.12, 0.36, 0.06, { f: 450, q: 0.8, f2: 2800, a: 0.08 });
    }
    // 连续的车链声：每一拍一个非常轻的八分音符
    for (let k = 0; k < Math.floor(60 / EIGHTH); k++) {
      const t = k * EIGHTH;
      if (t > 0.6 && t < 59.2) noise(ctx, bus, noiseBuf, t, 0.03, 0.015 * (k % 2 ? 0.8 : 1), { type: 'highpass', f: 6800, q: 0.5, pan: k % 2 ? 0.2 : -0.2 });
    }
    // 结尾的最后一幅：代码编辑器
    const s = T.sceneStart(19);
    const chords = [
      { t: s, root: 50, notes: [50, 54, 57, 62], top: 62 },
      { t: s + 4 * BEAT, root: 47, notes: [47, 50, 54, 59], top: 59 },
      { t: s + 8 * BEAT, root: 43, notes: [43, 47, 50, 55], top: 55 },
      { t: s + 12 * BEAT, root: 45, notes: [45, 49, 52, 57], top: 57 },
    ];
    for (const c of chords) {
      addPadChord(ctx, bus, c.t, c.root, SCALE.ionian, 'choir', 0.075, 2.5);
      bass(ctx, bus, c.t, mtof(c.root - 12), 2.3, 0.075);
      for (let k = 0; k < 8; k++) {
        const offs = [0, 4, 7, 12, 7, 4, 7, 4];
        const m = c.root + offs[k] + 12;
        lead(ctx, bus, noiseBuf, 'celesta', c.t + k * EIGHTH, mtof(m), 0.08, { dur: 0.6 });
        if (k % 2 === 0) lead(ctx, bus, noiseBuf, 'harp', c.t + k * EIGHTH, mtof(m - 12), 0.035, { dur: 0.5 });
      }
      kick(ctx, bus, c.t, 0.12, { f0: 75, f1: 38, d: 0.3 });
    }
    // 打字的细碎声，和画面里那几秒对应
    for (let k = 0; k < 48; k++) {
      const t = s + 0.55 + k * 0.085;
      noise(ctx, bus, noiseBuf, t, 0.012, 0.014 + (k % 3) * 0.003, { type: 'highpass', f: 3400 + (k % 5) * 280, q: 1.2, pan: Math.sin(k * 0.9) * 0.25 });
    }
    // 最后一个 D 大调和弦，落在代码完成之后
    const ft = s + 16 * BEAT;
    addPadChord(ctx, bus, ft, 50, SCALE.ionian, 'choir', 0.09, 2.2);
    bass(ctx, bus, ft, mtof(38), 2.2, 0.09);
    for (const [i, m] of [62, 66, 69, 74, 78, 86].entries()) {
      lead(ctx, bus, noiseBuf, 'celesta', ft + i * 0.085, mtof(m), 0.07 - i * 0.005, { dur: 1.1 });
    }
    bellTone(ctx, bus, ft + 0.4, mtof(86), 1.5, 0.05, { partials: [1, 2.01, 3.02, 4.2] });
    noise(ctx, bus, noiseBuf, 59.35, 1.0, 0.02, { type: 'highpass', f: 3000, a: 0.2, q: 0.6 });
    // 最后一个换场气声
    noise(ctx, bus, noiseBuf, s - 0.12, 0.36, 0.06, { f: 450, q: 0.8, f2: 2800, a: 0.08 });
  }

  function makeIR(ctx, seconds, decay) {
    const sr = ctx.sampleRate, len = Math.floor(sr * seconds);
    const buf = ctx.createBuffer(2, len, sr);
    const R = T.rng(0x1a2b);
    for (let ch = 0; ch < 2; ch++) {
      const data = buf.getChannelData(ch);
      for (let i = 0; i < len; i++) {
        const t = i / sr;
        data[i] = (R() * 2 - 1) * Math.pow(1 - t / seconds, decay) * 0.5;
      }
      // 一点早期反射
      for (let k = 1; k < 9; k++) { const idx = Math.floor(sr * (0.018 + k * 0.031)); if (idx < len) data[idx] += (ch ? -1 : 1) * 0.16 / k; }
    }
    return buf;
  }
  function makeNoise(ctx) {
    const sr = ctx.sampleRate, len = Math.floor(sr * 2.0);
    const buf = ctx.createBuffer(1, len, sr), d = buf.getChannelData(0);
    const R = T.rng(0x9e3779b9);
    for (let i = 0; i < len; i++) d[i] = R() * 2 - 1;
    return buf;
  }

  // 归一化：避免离线渲染削波
  function normalize(buf, peak) {
    let p = 0;
    for (let ch = 0; ch < buf.numberOfChannels; ch++) { const d = buf.getChannelData(ch); for (let i = 0; i < d.length; i++) if (Math.abs(d[i]) > p) p = Math.abs(d[i]); }
    if (p <= 0.0001) return buf;
    const gain = peak / p;
    for (let ch = 0; ch < buf.numberOfChannels; ch++) { const d = buf.getChannelData(ch); for (let i = 0; i < d.length; i++) d[i] *= gain; }
    return buf;
  }
  function stats(buf) {
    let peak = 0, sum = 0, n = 0;
    for (let ch = 0; ch < buf.numberOfChannels; ch++) {
      const d = buf.getChannelData(ch);
      for (let i = 0; i < d.length; i++) { const v = d[i]; if (Math.abs(v) > peak) peak = Math.abs(v); sum += v * v; n++; }
    }
    return { peak, rms: Math.sqrt(sum / Math.max(1, n)) };
  }

  let noiseBuf = null;

  async function render(sr) {
    sr = sr || 48000;
    const len = Math.ceil(sr * T.DUR);
    const ctx = new OfflineAudioContext(2, len, sr);
    noiseBuf = makeNoise(ctx);
    schedule(ctx, noiseBuf, ctx.destination);
    const buf = await ctx.startRendering();
    normalize(buf, 0.94);
    return buf;
  }

  function wavBase64(buf) {
    const sr = buf.sampleRate, chs = buf.numberOfChannels, len = buf.length;
    const bytes = 44 + len * chs * 2;
    const ab = new ArrayBuffer(bytes), v = new DataView(ab);
    const ws = (o, s) => { for (let i = 0; i < s.length; i++) v.setUint8(o + i, s.charCodeAt(i)); };
    ws(0, 'RIFF'); v.setUint32(4, bytes - 8, true); ws(8, 'WAVE'); ws(12, 'fmt ');
    v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, chs, true);
    v.setUint32(24, sr, true); v.setUint32(28, sr * chs * 2, true); v.setUint16(32, chs * 2, true); v.setUint16(34, 16, true);
    ws(36, 'data'); v.setUint32(40, len * chs * 2, true);
    let o = 44;
    const chans = [];
    for (let c = 0; c < chs; c++) chans.push(buf.getChannelData(c));
    for (let i = 0; i < len; i++) for (let c = 0; c < chs; c++) {
      const s = Math.max(-1, Math.min(1, chans[c][i]));
      v.setInt16(o, s < 0 ? s * 0x8000 : s * 0x7fff, true); o += 2;
    }
    return ab;
  }
  function abToB64(ab) {
    const bytes = new Uint8Array(ab);
    let s = '';
    const step = 0x8000;
    for (let i = 0; i < bytes.length; i += step) s += String.fromCharCode.apply(null, bytes.subarray(i, i + step));
    return btoa(s);
  }

  T.audio = {
    BEAT, EIGHTH, CFG,
    _cache: null,
    async renderBuffer(sr) {
      if (this._cache && this._cache.sr === sr) return this._cache.buf;
      const buf = await render(sr);
      this._cache = { sr, buf };
      return buf;
    },
    async stats(sr) {
      const buf = await this.renderBuffer(sr || 48000);
      return stats(buf);
    },
    async wavBase64(sr) {
      const buf = await this.renderBuffer(sr || 48000);
      return abToB64(wavBase64(buf));
    },
    async wavBytes(sr) {
      const buf = await this.renderBuffer(sr || 48000);
      return Array.from(new Uint8Array(wavBase64(buf)));
    },
    render,
  };
})();
