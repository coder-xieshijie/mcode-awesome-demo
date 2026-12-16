/* 配乐：60 秒，20 段，全部由 Web Audio 合成；离线渲染成 WAV 用于合成视频 */
(function () {
  const T = window.T;
  const SR = 48000, LEN = 60;

  const midi = (m) => 440 * Math.pow(2, (m - 69) / 12);

  // 每个画风的根音、和弦、主音色、打击乐
  const SC = [
    { root: 45, chord: [57, 60, 64], inst: 'flute', perc: 'frame', tempo: 0.7 },   // 撒哈拉
    { root: 50, chord: [62, 65, 69], inst: 'lyre', perc: 'sistrum', tempo: 0.7 },  // 埃及
    { root: 50, chord: [62, 65, 69, 72], inst: 'reed', perc: 'frame', tempo: 0.7 },// 希腊
    { root: 45, chord: [57, 60, 62, 64], inst: 'bell', perc: 'drum', tempo: 0.7 }, // 汉
    { root: 50, chord: [62, 65, 69, 74], inst: 'choir', perc: 'bell', tempo: 0.7 },// 拜占庭
    { root: 52, chord: [64, 67, 71], inst: 'pipa', perc: 'bell', tempo: 0.7 },     // 敦煌
    { root: 48, chord: [60, 64, 67], inst: 'guqin', perc: 'wind', tempo: 0.7 },    // 宋
    { root: 53, chord: [65, 69, 72], inst: 'lute', perc: 'frame', tempo: 0.7 },    // 文艺复兴
    { root: 50, chord: [62, 65, 69, 72], inst: 'santur', perc: 'frame', tempo: 0.35 }, // 波斯
    { root: 55, chord: [67, 71, 74], inst: 'koto', perc: 'wood', tempo: 0.7 },     // 浮世绘
    { root: 53, chord: [65, 69, 72, 76], inst: 'piano', perc: 'harp', tempo: 0.7 },// 印象派
    { root: 55, chord: [67, 71, 74, 79], inst: 'pizz', perc: 'celesta', tempo: 0.35 }, // 点彩
    { root: 45, chord: [57, 60, 64, 67], inst: 'warmpad', perc: 'soft', tempo: 0.7 }, // 星月夜
    { root: 48, chord: [60, 63, 66, 69], inst: 'dissonant', perc: 'timpani', tempo: 0.7 }, // 呐喊
    { root: 50, chord: [62, 66, 69, 73], inst: 'prepared', perc: 'wood', tempo: 0.7 }, // 立体主义
    { root: 55, chord: [67, 71, 74], inst: 'motorik', perc: 'click', tempo: 0.35 }, // 包豪斯
    { root: 45, chord: [57, 64, 69], inst: 'sine', perc: 'blip', tempo: 0.7 },     // 示波器
    { root: 52, chord: [64, 67, 71], inst: 'chip', perc: 'chipdrum', tempo: 0.35 },// 8-bit
    { root: 48, chord: [60, 63, 67, 70], inst: 'vapor', perc: 'gate', tempo: 0.7 },// 蒸汽波
    { root: 45, chord: [57, 60, 64, 69], inst: 'softpad', perc: 'type', tempo: 0.7 }, // 代码
  ];

  function makeNoise(ctx) {
    const len = SR * 2;
    const buf = ctx.createBuffer(1, len, SR);
    const d = buf.getChannelData(0);
    let seed = 1234567;
    for (let i = 0; i < len; i++) {
      seed = (seed * 1103515245 + 12345) & 0x7fffffff;
      d[i] = (seed / 0x7fffffff) * 2 - 1;
    }
    return buf;
  }
  function impulse(ctx, sec, decay) {
    const len = Math.floor(SR * sec);
    const buf = ctx.createBuffer(2, len, SR);
    let seed = 987654;
    for (let c = 0; c < 2; c++) {
      const d = buf.getChannelData(c);
      for (let i = 0; i < len; i++) {
        seed = (seed * 1103515245 + 12345) & 0x7fffffff;
        const n = (seed / 0x7fffffff) * 2 - 1;
        d[i] = n * Math.pow(1 - i / len, decay);
      }
    }
    return buf;
  }

  async function renderScore() {
    const ctx = new OfflineAudioContext(2, SR * LEN, SR);
    const noiseBuf = makeNoise(ctx);
    const rnd = T.rng(0xA0D10);

    const master = ctx.createGain(); master.gain.value = 0.82;
    const comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -20; comp.knee.value = 16; comp.ratio.value = 3;
    comp.attack.value = 0.008; comp.release.value = 0.3;
    master.connect(comp); comp.connect(ctx.destination);
    const rev = ctx.createConvolver(); rev.buffer = impulse(ctx, 2.8, 2.6);
    const wet = ctx.createGain(); wet.gain.value = 0.34; rev.connect(wet); wet.connect(master);

    const bus = (pan, send) => {
      const g = ctx.createGain();
      const p = ctx.createStereoPanner(); p.pan.value = pan || 0;
      g.connect(p); p.connect(master);
      if (send !== 0) { const s = ctx.createGain(); s.gain.value = send == null ? 0.3 : send; p.connect(s); s.connect(rev); }
      return g;
    };
    const noise = (t, dur) => {
      const s = ctx.createBufferSource(); s.buffer = noiseBuf; s.loop = true;
      s.start(t); s.stop(t + dur + 0.05); return s;
    };
    const env = (g, t, a, d, peak) => {
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(peak, t + a);
      g.gain.exponentialRampToValueAtTime(0.0001, t + a + d);
    };

    // ---------- 乐器 ----------
    function pluck(t, m, dur, gain, pan, bright) {
      const o = ctx.createOscillator(); o.type = 'sawtooth'; o.frequency.value = midi(m);
      const o2 = ctx.createOscillator(); o2.type = 'triangle'; o2.frequency.value = midi(m) * 2.002;
      const f = ctx.createBiquadFilter(); f.type = 'lowpass';
      f.frequency.setValueAtTime(bright || 2600, t);
      f.frequency.exponentialRampToValueAtTime(420, t + dur);
      const g = ctx.createGain(); env(g, t, 0.004, dur, gain);
      const g2 = ctx.createGain(); g2.gain.value = 0.25; o2.connect(g2); g2.connect(f);
      o.connect(f); f.connect(g); g.connect(bus(pan, 0.28));
      o.start(t); o.stop(t + dur + 0.1); o2.start(t); o2.stop(t + dur + 0.1);
    }
    function bell(t, m, dur, gain, pan) {
      const g = bus(pan, 0.4);
      for (const [mult, amp, dec] of [[1, 1, 1], [2.76, 0.45, 0.6], [5.4, 0.2, 0.35]]) {
        const o = ctx.createOscillator(); o.type = 'sine'; o.frequency.value = midi(m) * mult;
        const gg = ctx.createGain(); env(gg, t, 0.002, dur * dec, gain * amp);
        o.connect(gg); gg.connect(g); o.start(t); o.stop(t + dur + 0.1);
      }
    }
    function pad(t, notes, dur, gain, pan, type) {
      const g = bus(pan, 0.45);
      const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 900; f.Q.value = 0.7;
      f.connect(g);
      const gg = ctx.createGain();
      gg.gain.setValueAtTime(0.0001, t); gg.gain.linearRampToValueAtTime(gain, t + 0.5);
      gg.gain.setValueAtTime(gain, t + dur - 0.4); gg.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      gg.connect(f);
      for (const m of notes) for (const det of [-7, 0, 7]) {
        const o = ctx.createOscillator(); o.type = type || 'sawtooth';
        o.frequency.value = midi(m); o.detune.value = det;
        o.connect(gg); o.start(t); o.stop(t + dur + 0.05);
      }
    }
    function choir(t, notes, dur, gain) {
      const g = bus(0, 0.6);
      const f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 720; f.Q.value = 3.2;
      const f2 = ctx.createBiquadFilter(); f2.type = 'bandpass'; f2.frequency.value = 1180; f2.Q.value = 4;
      const gg = ctx.createGain();
      gg.gain.setValueAtTime(0.0001, t); gg.gain.linearRampToValueAtTime(gain, t + 0.7);
      gg.gain.setValueAtTime(gain, t + dur - 0.5); gg.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      gg.connect(f); gg.connect(f2); f.connect(g); f2.connect(g);
      for (const m of notes) {
        const o = ctx.createOscillator(); o.type = 'sawtooth'; o.frequency.value = midi(m);
        const lfo = ctx.createOscillator(); lfo.frequency.value = 4.6;
        const lg = ctx.createGain(); lg.gain.value = 4; lfo.connect(lg); lg.connect(o.frequency);
        o.connect(gg); o.start(t); o.stop(t + dur); lfo.start(t); lfo.stop(t + dur);
      }
    }
    function flute(t, m, dur, gain) {
      const o = ctx.createOscillator(); o.type = 'sine'; o.frequency.value = midi(m);
      const g = ctx.createGain(); env(g, t, 0.09, dur, gain);
      const n = noise(t, dur); const nf = ctx.createBiquadFilter(); nf.type = 'bandpass'; nf.frequency.value = 2400; nf.Q.value = 1.2;
      const ng = ctx.createGain(); ng.gain.value = 0.02;
      o.connect(g); n.connect(nf); nf.connect(ng); ng.connect(g); g.connect(bus(0.1, 0.5));
      o.start(t); o.stop(t + dur + 0.1);
    }
    function reed(t, m, dur, gain) {
      const o = ctx.createOscillator(); o.type = 'square'; o.frequency.value = midi(m);
      const f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 1100; f.Q.value = 2.5;
      const g = ctx.createGain(); env(g, t, 0.06, dur, gain);
      o.connect(f); f.connect(g); g.connect(bus(-0.1, 0.4));
      o.start(t); o.stop(t + dur + 0.1);
    }
    function hit(t, kind, gain) {
      if (kind === 'kick' || kind === 'frame' || kind === 'timpani') {
        const o = ctx.createOscillator(); o.type = 'sine';
        const base = kind === 'timpani' ? 90 : (kind === 'frame' ? 110 : 140);
        o.frequency.setValueAtTime(base, t); o.frequency.exponentialRampToValueAtTime(base * 0.4, t + 0.25);
        const g = ctx.createGain(); env(g, t, 0.004, 0.3, gain);
        o.connect(g); g.connect(bus(0, 0.1)); o.start(t); o.stop(t + 0.35);
      }
      if (kind === 'drum' || kind === 'timpani') {
        const n = noise(t, 0.2); const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 800;
        const g = ctx.createGain(); env(g, t, 0.002, 0.18, gain * 0.5);
        n.connect(f); f.connect(g); g.connect(bus(0, 0.2));
      }
      if (kind === 'sistrum' || kind === 'click' || kind === 'wood' || kind === 'type') {
        const n = noise(t, 0.06); const f = ctx.createBiquadFilter();
        f.type = 'highpass'; f.frequency.value = kind === 'wood' ? 1400 : 3500;
        const g = ctx.createGain(); env(g, t, 0.001, kind === 'type' ? 0.03 : 0.05, gain * 0.55);
        n.connect(f); f.connect(g); g.connect(bus(0.1, 0.12));
      }
      if (kind === 'gate') {
        const n = noise(t, 0.16); const f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 1800; f.Q.value = 0.8;
        const g = ctx.createGain();
        g.gain.setValueAtTime(gain * 0.6, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.16);
        n.connect(f); f.connect(g); g.connect(bus(0, 0.3));
      }
    }
    function whoosh(t, dur, gain) {
      const n = noise(t, dur);
      const f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.Q.value = 1.2;
      f.frequency.setValueAtTime(300, t); f.frequency.exponentialRampToValueAtTime(5200, t + dur * 0.7);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(gain, t + dur * 0.6);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      n.connect(f); f.connect(g); g.connect(bus(0, 0.5));
    }
    function sweep(t, dur, f0, f1, gain) {
      const o = ctx.createOscillator(); o.type = 'sine';
      o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + dur);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(gain, t + 0.05);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.connect(g); g.connect(bus(0, 0.2)); o.start(t); o.stop(t + dur + 0.05);
    }

    // ---------- 铺底：自行车的链条 ----------
    for (let t = 0.25; t < 58.4; t += 0.6) {
      const idx = Math.min(19, Math.floor(t / 2.8));
      const kind = ['frame', 'sistrum', 'frame', 'drum', 'bell', 'wood', 'wind', 'frame', 'frame', 'wood', 'harp', 'celesta', 'soft', 'timpani', 'wood', 'click', 'blip', 'chipdrum', 'gate', 'type'][idx];
      if (kind === 'wind' || kind === 'soft') continue;
      hit(t, kind === 'harp' || kind === 'celesta' || kind === 'blip' ? 'type' : kind, 0.035);
    }

    // ---------- 每段 ----------
    for (let i = 0; i < 20; i++) {
      const t0 = i * 2.8, sc = SC[i];
      const dur = i === 19 ? 5.2 : 2.7;
      const c = sc.chord.map((m) => m + 0);
      // 低音与和声
      const bass = ctx.createOscillator(); bass.type = 'sine'; bass.frequency.value = midi(sc.root - 12);
      const bg = ctx.createGain();
      bg.gain.setValueAtTime(0.0001, t0); bg.gain.linearRampToValueAtTime(0.14, t0 + 0.25);
      bg.gain.setValueAtTime(0.14, t0 + dur - 0.4); bg.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
      bass.connect(bg); bg.connect(bus(0, 0.1)); bass.start(t0); bass.stop(t0 + dur + 0.05);

      if (['choir', 'warmpad', 'softpad', 'vapor', 'dissonant'].indexOf(sc.inst) >= 0) {
        if (sc.inst === 'choir') choir(t0, c, dur + 0.2, 0.09);
        else pad(t0, c, dur + 0.25, sc.inst === 'dissonant' ? 0.10 : 0.085, 0, sc.inst === 'vapor' ? 'sawtooth' : 'sawtooth');
      } else {
        pad(t0, [c[0]], dur + 0.1, 0.03, 0, 'triangle');
      }

      // 主旋律：每段 4 个音，围绕和弦
      const pattern = [0, 1, 2, 1];
      const step = 0.7;
      for (let k = 0; k < 4; k++) {
        const tt = t0 + k * step;
        const m = c[pattern[k]] + (k === 3 ? 12 : 0);
        switch (sc.inst) {
          case 'flute': flute(tt, m + 12, 0.7, 0.10); break;
          case 'lyre': pluck(tt, m, 0.9, 0.14, -0.1, 2200); break;
          case 'reed': reed(tt, m, 0.5, 0.07); break;
          case 'bell': bell(tt, m + 12, 1.6, 0.10, 0.1); break;
          case 'choir': break;
          case 'pipa': pluck(tt, m + 12, 0.6, 0.13, 0.1, 3800); break;
          case 'guqin': pluck(tt, m, 1.4, 0.10, -0.1, 1400); break;
          case 'lute': pluck(tt, m, 0.7, 0.12, 0.1, 3000); break;
          case 'santur': for (let q = 0; q < 3; q++) pluck(tt + q * 0.06, m + 12, 0.35, 0.06, 0.1, 4200); break;
          case 'koto': pluck(tt, m + 12, 0.8, 0.12, 0.1, 3200); break;
          case 'piano': pluck(tt, m, 1.2, 0.13, -0.1, 2400); pluck(tt + 0.02, m + 12, 0.9, 0.06, 0.1, 2600); break;
          case 'pizz': pluck(tt, m, 0.4, 0.14, 0, 2000); break;
          case 'warmpad': break;
          case 'dissonant': reed(tt, m + 1, 0.9, 0.05); reed(tt, m + 6, 0.9, 0.04); break;
          case 'prepared': pluck(tt, m + 1, 0.5, 0.10, 0, 900); break;
          case 'motorik': for (let q = 0; q < 4; q++) sweep(tt + q * 0.15, 0.12, midi(m), midi(m) * 1.5, 0.05); break;
          case 'sine': sweep(tt, 0.6, midi(m), midi(m) * 2, 0.05); break;
          case 'chip': {
            const o = ctx.createOscillator(); o.type = 'square'; o.frequency.value = midi(m + 12);
            const g = ctx.createGain(); env(g, tt, 0.005, 0.22, 0.06);
            o.connect(g); g.connect(bus(0.1, 0.1)); o.start(tt); o.stop(tt + 0.25);
            break;
          }
          case 'vapor': pluck(tt, m, 1.1, 0.06, 0, 1600); break;
          case 'softpad': break;
        }
      }
      // 打击
      hit(t0, sc.perc === 'harp' ? 'type' : sc.perc, 0.06);
      for (let k = 1; k < 4; k++) hit(t0 + k * sc.tempo, sc.perc, 0.035);
      // 每段的装饰
      if (sc.inst === 'pipa' || sc.inst === 'santur') {
        for (let k = 0; k < 5; k++) pluck(t0 + 1.8 + k * 0.08, c[2] + 12 + (k % 2) * 2, 0.3, 0.05, 0.2, 4200);
      }
    }

    // 片头：上升 + 纸张滑开
    sweep(0.0, 1.4, midi(45), midi(57), 0.10);
    whoosh(1.24, 0.55, 0.12);
    // 每道画框：whoosh + 低频
    for (let i = 1; i < 20; i++) {
      const t = i * 2.8;
      whoosh(t - 0.14, 0.42, 0.075);
      hit(t, 'frame', 0.05);
    }
    // 代码段：打字声
    for (let t = 53.5; t < 57.4; t += 0.12) {
      if (rnd() < 0.22) continue;
      hit(t + rnd() * 0.03, 'type', 0.03 + rnd() * 0.02);
    }
    // 尾声
    pad(58.4, [57, 60, 64, 69], 1.5, 0.10, 0, 'sine');
    bell(58.55, 81, 1.4, 0.07, 0.2);
    master.gain.setValueAtTime(0.82, 59.15);
    master.gain.linearRampToValueAtTime(0.0001, 60);

    const buf = await ctx.startRendering();
    return buf;
  }

  function encodeWav(buf) {
    const ch = 2, len = buf.length;
    const data = new DataView(new ArrayBuffer(44 + len * ch * 2));
    const ws = (o, s) => { for (let i = 0; i < s.length; i++) data.setUint8(o + i, s.charCodeAt(i)); };
    ws(0, 'RIFF'); data.setUint32(4, 36 + len * ch * 2, true); ws(8, 'WAVE'); ws(12, 'fmt ');
    data.setUint32(16, 16, true); data.setUint16(20, 1, true); data.setUint16(22, ch, true);
    data.setUint32(24, SR, true); data.setUint32(28, SR * ch * 2, true);
    data.setUint16(32, ch * 2, true); data.setUint16(34, 16, true); ws(36, 'data');
    data.setUint32(40, len * ch * 2, true);
    const l = buf.getChannelData(0), r = buf.getChannelData(1);
    let o = 44;
    for (let i = 0; i < len; i++) {
      for (const c of [l[i], r[i]]) {
        const v = Math.max(-1, Math.min(1, c));
        data.setInt16(o, v < 0 ? v * 0x8000 : v * 0x7fff, true);
        o += 2;
      }
    }
    return data.buffer;
  }
  function toBase64(ab) {
    const bytes = new Uint8Array(ab);
    let s = '';
    const chunk = 0x8000;
    for (let i = 0; i < bytes.length; i += chunk) s += String.fromCharCode.apply(null, bytes.subarray(i, i + chunk));
    return btoa(s);
  }

  T.renderScore = renderScore;
  T.renderAudio = async () => {
    const buf = await renderScore();
    return toBase64(encodeWav(buf));
  };

  let liveCtx = null, liveBuf = null, liveSrc = null;
  T.playLive = async (offset) => {
    if (!liveCtx) liveCtx = new (window.AudioContext || window.webkitAudioContext)();
    if (liveCtx.state === 'suspended') await liveCtx.resume();
    if (!liveBuf) {
      const b = await renderScore();
      liveBuf = liveCtx.createBuffer(2, b.length, SR);
      liveBuf.copyToChannel(b.getChannelData(0), 0);
      liveBuf.copyToChannel(b.getChannelData(1), 1);
    }
    if (liveSrc) { try { liveSrc.stop(); } catch (e) {} }
    liveSrc = liveCtx.createBufferSource();
    liveSrc.buffer = liveBuf; liveSrc.loop = true;
    liveSrc.connect(liveCtx.destination);
    liveSrc.start(0, offset % LEN);
    T.audioStarted = true;
  };
})();
