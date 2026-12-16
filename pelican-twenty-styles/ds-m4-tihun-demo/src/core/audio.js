/* ---------- 音乐：一段 60 秒的 Web Audio 乐谱，20 个时代各一枚音色 ---------- */
const AudioEngine = (() => {
  let ctx = null, master = null, started = false, startAt = 0, muted = false, noiseBuf = null, startedT = -1;
  const SR = 44100;

  function noise(context) {
    if (noiseBuf && noiseBuf.sampleRate === context.sampleRate) return noiseBuf;
    const b = context.createBuffer(1, context.sampleRate * 2, context.sampleRate);
    const d = b.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    noiseBuf = b;
    return b;
  }

  function impulse(context, seconds = 2.4, decay = 2.6) {
    const len = Math.floor(context.sampleRate * seconds);
    const b = context.createBuffer(2, len, context.sampleRate);
    for (let c = 0; c < 2; c++) {
      const d = b.getChannelData(c);
      for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, decay);
    }
    return b;
  }

  function bus(context, dest) {
    const comp = context.createDynamicsCompressor();
    comp.threshold.value = -18; comp.ratio.value = 3.4; comp.attack.value = .004; comp.release.value = .2;
    const rev = context.createConvolver();
    rev.buffer = impulse(context);
    const wet = context.createGain(); wet.gain.value = .26;
    const dry = context.createGain(); dry.gain.value = .82;
    const lp = context.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 14000;
    comp.connect(lp); lp.connect(dry); dry.connect(dest);
    lp.connect(rev); rev.connect(wet); wet.connect(dest);
    return comp;
  }

  /* ---------- 音色 ---------- */
  const V = {
    pluck(ctx, out, t, f, dur, o = {}) {
      const g = ctx.createGain(), flt = ctx.createBiquadFilter();
      flt.type = 'lowpass'; flt.frequency.value = o.cutoff ?? 3200; flt.Q.value = 1.2;
      const osc = ctx.createOscillator(); osc.type = o.type ?? 'triangle'; osc.frequency.value = f;
      const osc2 = ctx.createOscillator(); osc2.type = 'sine'; osc2.frequency.value = f * 2.01;
      const g2 = ctx.createGain(); g2.gain.value = .3;
      g.gain.setValueAtTime(0, t);
      g.gain.linearRampToValueAtTime(o.amp ?? .3, t + .006);
      g.gain.exponentialRampToValueAtTime(.0008, t + dur);
      flt.frequency.setValueAtTime(o.cutoff ?? 3200, t);
      flt.frequency.exponentialRampToValueAtTime(Math.max(200, (o.cutoff ?? 3200) * .25), t + dur);
      osc.connect(flt); osc2.connect(g2); g2.connect(flt); flt.connect(g); g.connect(out);
      osc.start(t); osc2.start(t); osc.stop(t + dur + .05); osc2.stop(t + dur + .05);
    },
    pad(ctx, out, t, freqs, dur, o = {}) {
      const g = ctx.createGain(), flt = ctx.createBiquadFilter();
      flt.type = 'lowpass'; flt.frequency.value = o.cutoff ?? 1400; flt.Q.value = .8;
      g.gain.setValueAtTime(0, t);
      g.gain.linearRampToValueAtTime(o.amp ?? .12, t + (o.attack ?? .5));
      g.gain.setValueAtTime(o.amp ?? .12, t + dur - .5);
      g.gain.linearRampToValueAtTime(0, t + dur);
      freqs.forEach((f, i) => {
        const osc = ctx.createOscillator();
        osc.type = o.type ?? 'sawtooth';
        osc.frequency.value = f;
        osc.detune.value = (i - freqs.length / 2) * (o.detune ?? 6);
        const p = ctx.createGain(); p.gain.value = 1 / freqs.length;
        osc.connect(p); p.connect(flt); osc.start(t); osc.stop(t + dur + .05);
      });
      flt.connect(g); g.connect(out);
    },
    bell(ctx, out, t, f, dur = 1.6, amp = .18) {
      [1, 2.76, 5.4].forEach((m, i) => {
        const osc = ctx.createOscillator(), g = ctx.createGain();
        osc.type = 'sine'; osc.frequency.value = f * m;
        g.gain.setValueAtTime(0, t);
        g.gain.linearRampToValueAtTime(amp / (i + 1), t + .004);
        g.gain.exponentialRampToValueAtTime(.0006, t + dur * (1 - i * .22));
        osc.connect(g); g.connect(out); osc.start(t); osc.stop(t + dur + .05);
      });
    },
    drum(ctx, out, t, o = {}) {
      const osc = ctx.createOscillator(), g = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(o.f0 ?? 140, t);
      osc.frequency.exponentialRampToValueAtTime(o.f1 ?? 48, t + (o.dur ?? .22));
      g.gain.setValueAtTime(o.amp ?? .5, t);
      g.gain.exponentialRampToValueAtTime(.001, t + (o.dur ?? .22));
      osc.connect(g); g.connect(out); osc.start(t); osc.stop(t + (o.dur ?? .22) + .05);
    },
    noiseHit(ctx, out, t, o = {}) {
      const src = ctx.createBufferSource(); src.buffer = noise(ctx);
      const flt = ctx.createBiquadFilter(); flt.type = o.type ?? 'bandpass';
      flt.frequency.value = o.freq ?? 2400; flt.Q.value = o.q ?? 1.2;
      const g = ctx.createGain();
      g.gain.setValueAtTime(o.amp ?? .2, t);
      g.gain.exponentialRampToValueAtTime(.0008, t + (o.dur ?? .14));
      src.connect(flt); flt.connect(g); g.connect(out);
      src.start(t); src.stop(t + (o.dur ?? .14) + .05);
    },
    key(ctx, out, t) {
      V.noiseHit(ctx, out, t, { type: 'bandpass', freq: 3200 + Math.random() * 1800, amp: .1, dur: .05, q: 3 });
      V.pluck(ctx, out, t, 180 + Math.random() * 120, .09, { amp: .08, cutoff: 1400 });
    },
  };

  /* ---------- 乐谱：每 3 秒一格 ---------- */
  const DUR = () => (typeof DURATION !== 'undefined' ? DURATION : 60);
  const CHORDS = [
    { root: 146.83, notes: [293.66, 349.23, 440.00] },   // Dm
    { root: 116.54, notes: [233.08, 293.66, 349.23] },   // Bb
    { root: 174.61, notes: [349.23, 440.00, 523.25] },   // F
    { root: 130.81, notes: [261.63, 329.63, 392.00] },   // C
  ];
  const SCALE = [293.66, 349.23, 392.00, 440.00, 523.25, 587.33, 698.46];

  const INSTR = {
    rock: (c, o, t, k) => {
      V.noiseHit(c, o, t, { type: 'bandpass', freq: 900, amp: .16, dur: .08, q: 2.4 });
      V.noiseHit(c, o, t + .5, { type: 'bandpass', freq: 1400, amp: .1, dur: .06, q: 3 });
      V.pluck(c, o, t, 196, 1.2, { amp: .12, type: 'sine', cutoff: 1200 });
    },
    egypt: (c, o, t, k) => {
      V.drum(c, o, t, { f0: 120, f1: 60, amp: .34, dur: .3 });
      V.drum(c, o, t + .75, { f0: 90, f1: 52, amp: .18, dur: .22 });
      V.pluck(c, o, t + .5, 392, .8, { amp: .1, type: 'sine', cutoff: 2200 });
    },
    greek: (c, o, t, k) => {
      for (let i = 0; i < 4; i++) V.pluck(c, o, t + i * .75, CHORDS[k].notes[i % 3] * 2, .5, { amp: .12, cutoff: 4200 });
      V.pluck(c, o, t, CHORDS[k].root, .9, { amp: .16, type: 'sine' });
    },
    han: (c, o, t, k) => {
      V.bell(c, o, t, 523.25, 2.2, .12);
      V.bell(c, o, t + .75, 392, 1.8, .08);
      V.drum(c, o, t, { f0: 80, f1: 44, amp: .26, dur: .5 });
    },
    manuscript: (c, o, t, k) => {
      V.pad(c, o, t, CHORDS[k].notes.map(f => f * 2), 3, { amp: .1, type: 'triangle', attack: .6, cutoff: 2400 });
      V.bell(c, o, t + .25, CHORDS[k].notes[2] * 2, 2.4, .1);
    },
    song: (c, o, t, k) => {
      V.pluck(c, o, t, CHORDS[k].root * 2, 1.6, { amp: .14, type: 'triangle', cutoff: 2600 });
      V.pluck(c, o, t + 1.5, CHORDS[k].notes[1] * 2, 1.2, { amp: .08, cutoff: 1800 });
      V.noiseHit(c, o, t + 2.2, { type: 'bandpass', freq: 3200, amp: .04, dur: .3, q: 4 });
    },
    engraving: (c, o, t, k) => {
      for (let i = 0; i < 6; i++) V.pluck(c, o, t + i * .25, CHORDS[k].notes[(i + k) % 3] * 2, .22, { amp: .09, cutoff: 5200, type: 'square' });
    },
    baroque: (c, o, t, k) => {
      V.pad(c, o, t, CHORDS[k].notes, 3, { amp: .13, type: 'sawtooth', attack: .25, cutoff: 1200 });
      V.pluck(c, o, t, CHORDS[k].root, 1.4, { amp: .2, type: 'triangle', cutoff: 800 });
      V.pluck(c, o, t + 1.2, CHORDS[k].root * 1.5, 1.2, { amp: .1, cutoff: 900 });
    },
    ukiyoe: (c, o, t, k) => {
      for (let i = 0; i < 3; i++) V.pluck(c, o, t + i * .4 + .2, CHORDS[k].notes[i] * 2, .35, { amp: .13, type: 'triangle', cutoff: 3600 });
      V.noiseHit(c, o, t, { type: 'highpass', freq: 5200, amp: .12, dur: .06 });
    },
    impression: (c, o, t, k) => {
      [0, 1, 2, 1, 0].forEach((n, i) => V.bell(c, o, t + i * .3, CHORDS[k].notes[n] * 2, 1.4, .07));
      V.pad(c, o, t, CHORDS[k].notes.map(f => f * 2), 3, { amp: .05, type: 'sine', attack: .8 });
    },
    starry: (c, o, t, k) => {
      V.pad(c, o, t, CHORDS[k].notes, 3, { amp: .1, type: 'triangle', attack: .9, cutoff: 1800 });
      [0, 2, 4, 2].forEach((n, i) => V.bell(c, o, t + i * .45, SCALE[n] * 2, 1.6, .06));
    },
    scream: (c, o, t, k) => {
      V.pad(c, o, t, [CHORDS[k].root * 2 * 1.06, CHORDS[k].root * 2], 3, { amp: .11, type: 'sawtooth', attack: .1, cutoff: 2600 });
      V.drum(c, o, t + .6, { f0: 70, f1: 40, amp: .4, dur: .6 });
      V.noiseHit(c, o, t + .2, { type: 'highpass', freq: 3000, amp: .08, dur: .5 });
    },
    cubism: (c, o, t, k) => {
      [0, 1, 2, 3].forEach(i => V.pluck(c, o, t + i * .5 + (i % 2) * .1, CHORDS[k].notes[i % 3] * (i % 2 ? 2 : 1), .3, { amp: .14, type: 'square', cutoff: 2400 }));
      V.noiseHit(c, o, t + .25, { type: 'bandpass', freq: 1800, amp: .12, dur: .07 });
    },
    construct: (c, o, t, k) => {
      for (let i = 0; i < 8; i++) V.pluck(c, o, t + i * .375, CHORDS[k].root * 2, .12, { amp: .1, type: 'square', cutoff: 3200 });
      V.drum(c, o, t, { f0: 110, f1: 55, amp: .3, dur: .18 });
      V.drum(c, o, t + 1.5, { f0: 110, f1: 55, amp: .24, dur: .18 });
    },
    pop: (c, o, t, k) => {
      V.pad(c, o, t, CHORDS[k].notes, .5, { amp: .16, type: 'square', attack: .01, cutoff: 3600 });
      V.noiseHit(c, o, t + .02, { type: 'highpass', freq: 6000, amp: .16, dur: .12 });
      V.drum(c, o, t, { f0: 150, f1: 60, amp: .36, dur: .2 });
      V.pluck(c, o, t + .75, CHORDS[k].notes[2] * 2, .3, { amp: .12, type: 'square', cutoff: 4200 });
    },
    scope: (c, o, t, k) => {
      const osc = c.createOscillator(), g = c.createGain();
      osc.type = 'sine'; osc.frequency.setValueAtTime(220, t);
      osc.frequency.exponentialRampToValueAtTime(880, t + 1.4);
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.08, t + .1);
      g.gain.linearRampToValueAtTime(0, t + 1.6);
      osc.connect(g); g.connect(o); osc.start(t); osc.stop(t + 1.7);
      V.noiseHit(c, o, t + 1.9, { type: 'bandpass', freq: 4200, amp: .06, dur: .1 });
    },
    '8bit': (c, o, t, k) => {
      [0, 2, 4, 2, 0, 4].forEach((n, i) => V.pluck(c, o, t + i * .25, SCALE[n] * 2, .16, { amp: .12, type: 'square', cutoff: 8000 }));
      V.noiseHit(c, o, t, { type: 'highpass', freq: 2000, amp: .1, dur: .05 });
      V.noiseHit(c, o, t + .75, { type: 'highpass', freq: 2000, amp: .07, dur: .05 });
    },
    wireframe: (c, o, t, k) => {
      const osc = c.createOscillator(), g = c.createGain();
      osc.type = 'triangle'; osc.frequency.setValueAtTime(1320, t);
      osc.frequency.exponentialRampToValueAtTime(180, t + .5);
      g.gain.setValueAtTime(.1, t); g.gain.exponentialRampToValueAtTime(.001, t + .5);
      osc.connect(g); g.connect(o); osc.start(t); osc.stop(t + .55);
      V.pad(c, o, t, CHORDS[k].notes, 3, { amp: .06, type: 'sawtooth', attack: .3, cutoff: 900 });
    },
    vaporwave: (c, o, t, k) => {
      V.pad(c, o, t, CHORDS[k].notes.map(f => f * .5), 3, { amp: .12, type: 'triangle', attack: .5, cutoff: 1200 });
      const osc = c.createOscillator(), g = c.createGain(), lfo = c.createOscillator(), lg = c.createGain();
      osc.type = 'sine'; osc.frequency.value = CHORDS[k].notes[1] * 2;
      lfo.frequency.value = 5; lg.gain.value = 4; lfo.connect(lg); lg.connect(osc.frequency);
      g.gain.setValueAtTime(0, t + .4); g.gain.linearRampToValueAtTime(.07, t + 1);
      g.gain.linearRampToValueAtTime(0, t + 2.9);
      osc.connect(g); g.connect(o); osc.start(t); lfo.start(t); osc.stop(t + 3); lfo.stop(t + 3);
    },
    code: (c, o, t, k) => {
      for (let i = 0; i < 9; i++) V.key(c, o, t + .1 + i * .16 + Math.random() * .05);
      V.pad(c, o, t, CHORDS[0].notes, 3, { amp: .07, type: 'sine', attack: .8, cutoff: 1800 });
      V.bell(c, o, t + 2.1, 587.33, 2.2, .09);
      V.bell(c, o, t + 2.35, 440, 2.0, .06);
    },
  };
  const ORDER = ['rock', 'egypt', 'greek', 'han', 'manuscript', 'song', 'engraving', 'baroque', 'ukiyoe', 'impression', 'starry', 'scream', 'cubism', 'construct', 'pop', 'scope', '8bit', 'wireframe', 'vaporwave', 'code'];

  /* 每个时代从它上画框的时刻开始；第一个从 0 开始 */
  function cellTimes() {
    const n = Math.max(1, ERAS.length);
    const out = [];
    for (let i = 0; i < n; i++) out.push(i === 0 ? 0 : Math.max(0, 3 * i - 1.125));
    return out;
  }

  function score(context, out, offset = 0) {
    const cells = cellTimes();
    const end = DUR();
    cells.forEach((start, i) => {
      const rel = start - offset;          // 相对播放起点的位置
      if (rel + 3 <= 0 || rel > end) return;  // 已经过去的格子不再补响
      const partial = rel < 0;             // 跨在起点上的格子：只留长音，不补打点
      const t = Math.max(0, rel);
      const era = ERAS[i];
      const k = i % 4;
      const dur = Math.min(start + 3 - offset - t, end - t);
      if (dur <= 0) return;
      const fn = INSTR[era.id] || INSTR.pop;
      V.pad(context, out, t, CHORDS[k].notes, dur, { amp: .05, type: 'sine', attack: .35, cutoff: 1600 });
      if (partial) return;
      V.pluck(context, out, t, CHORDS[k].root, Math.min(1.4, dur), { amp: .16, type: 'sine', cutoff: 700 });
      fn(context, out, t, k, dur);
      if (i > 1) {
        const n = SCALE[(i * 3) % SCALE.length];
        V.pluck(context, out, t + 1.5, n * 2, .5, { amp: .07, cutoff: 3000 });
      }
    });
  }

  function ensureLive() {
    if (ctx) return ctx;
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    master = ctx.createGain(); master.gain.value = muted ? 0 : .9;
    const b = bus(ctx, ctx.destination);
    b.connect(master); master.connect(ctx.destination);
    return ctx;
  }

  function unlock() {
    try {
      ensureLive();
      if (ctx.state === 'suspended') ctx.resume();
    } catch (e) { /* 静音环境 */ }
  }

  function playFrom(t) {
    const c = ensureLive();
    if (started) { try { started.disconnect(); } catch (e) {} }
    started = bus(c, c.destination);
    started.connect(master);
    score(c, started, t);
    startedT = t;
  }

  function seek(t, playing) {
    if (!ctx) return;
    if (started) { try { started.disconnect(); } catch (e) {} started = null; }
    if (playing) playFrom(t);
  }

  function sync(t, playing) {
    if (!ctx || muted) return;
    if (!playing) return;
    if (startedT < 0) { playFrom(t); return; }
    if (t - startedT > 3.2) playFrom(t);   // 掉帧或跳转后重新对齐
  }

  function pause() { if (ctx && ctx.state === 'running') ctx.suspend(); }
  function resume() { if (ctx && ctx.state === 'suspended') ctx.resume(); }
  function toggleMute() {
    muted = !muted;
    if (master) master.gain.value = muted ? 0 : .9;
  }

  /* 离线渲染成 WAV（16-bit PCM），供视频合成 */
  async function renderWav(sr = 44100) {
    const dur = DUR();
    const off = new OfflineAudioContext(2, Math.ceil(sr * dur), sr);
    const gain = off.createGain(); gain.gain.value = .72;   // 留 3dB 余量，避免转码削顶
    gain.connect(off.destination);
    const b = bus(off, gain);
    const ctx2 = off;
    score(ctx2, b, 0);
    const buf = await off.startRendering();
    const n = buf.length, ch = 2;
    const data = new DataView(new ArrayBuffer(44 + n * ch * 2));
    const w = (o, s) => { for (let i = 0; i < s.length; i++) data.setUint8(o + i, s.charCodeAt(i)); };
    w(0, 'RIFF'); data.setUint32(4, 36 + n * ch * 2, true); w(8, 'WAVE');
    w(12, 'fmt '); data.setUint32(16, 16, true); data.setUint16(20, 1, true);
    data.setUint16(22, ch, true); data.setUint32(24, sr, true);
    data.setUint32(28, sr * ch * 2, true); data.setUint16(32, ch * 2, true); data.setUint16(34, 16, true);
    w(36, 'data'); data.setUint32(40, n * ch * 2, true);
    const L = buf.getChannelData(0), R = buf.getChannelData(1);
    let o = 44;
    for (let i = 0; i < n; i++) {
      data.setInt16(o, clamp(L[i], -1, 1) * 32767, true); o += 2;
      data.setInt16(o, clamp(R[i], -1, 1) * 32767, true); o += 2;
    }
    const bytes = new Uint8Array(data.buffer);
    let bin = '';
    const CH = 0x8000;
    for (let i = 0; i < bytes.length; i += CH) bin += String.fromCharCode.apply(null, bytes.subarray(i, i + CH));
    return btoa(bin);
  }

  return { sync, seek, pause, resume, unlock, toggleMute, renderWav };
})();
