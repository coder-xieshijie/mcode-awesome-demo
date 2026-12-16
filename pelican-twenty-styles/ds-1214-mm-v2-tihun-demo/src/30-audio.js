/* 60 秒配乐：Web Audio 离线合成（96 BPM，片头 2 拍 + 19 段各 4 拍 + 代码编辑器 18 拍）
   同一个 8 音动机在每一幕换音阶、换主奏音色；另有链条声、过框气声与打字声。 */
(function () {
  const T = window.T;
  const SR = 48000, DUR = 60, BPM = 96, BEAT = 60 / BPM, EIGHTH = BEAT / 2, SIXTEENTH = BEAT / 4;
  let ctx = null, bus = null, revIn = null, noiseBuf = null, nseed = 0;

  const mtof = (m) => 440 * Math.pow(2, (m - 69) / 12);
  const sf = (root, scale, deg) => {
    const n = scale.length, o = Math.floor(deg / n), i = ((deg % n) + n) % n;
    return mtof(root + scale[i] + 12 * o);
  };
  const SC = {
    minPent: [0, 3, 5, 7, 10], majPent: [0, 2, 4, 7, 9], minor: [0, 2, 3, 5, 7, 8, 10],
    dorian: [0, 2, 3, 5, 7, 9, 10], major: [0, 2, 4, 5, 7, 9, 11], whole: [0, 2, 4, 6, 8, 10],
    hira: [0, 2, 3, 7, 8], phryg: [0, 1, 3, 5, 6, 8, 10], blues: [0, 1, 3, 6, 7, 9, 10], egypt: [0, 2, 3, 5, 7, 8, 10],
  };

  function makeNoise() {
    const len = SR * 2, b = ctx.createBuffer(1, len, SR), d = b.getChannelData(0);
    const r = T.rng(20261214);
    for (let i = 0; i < len; i++) d[i] = r() * 2 - 1;
    return b;
  }
  function makeImpulse() {
    const len = Math.floor(SR * 2.6), b = ctx.createBuffer(2, len, SR);
    const r = T.rng(9090);
    for (let ch = 0; ch < 2; ch++) {
      const d = b.getChannelData(ch);
      for (let i = 0; i < len; i++) {
        const t = i / len;
        d[i] = (r() * 2 - 1) * Math.pow(1 - t, 2.8) * (1 - Math.exp(-i / (SR * 0.012)));
      }
    }
    return b;
  }
  function out(node, rev) {
    node.connect(bus);
    if (rev) { const g = ctx.createGain(); g.gain.value = rev; node.connect(g); g.connect(revIn); }
  }

  // ---------- 基础音色 ----------
  function tone(t, freq, dur, o) {
    o = o || {};
    const osc = ctx.createOscillator();
    osc.type = o.type || 'sine';
    osc.frequency.setValueAtTime(freq, t);
    if (o.detune) osc.detune.value = o.detune;
    if (o.dropTo) osc.frequency.exponentialRampToValueAtTime(Math.max(20, o.dropTo), t + (o.dropTime || dur * 0.7));
    if (o.glideTo) osc.frequency.exponentialRampToValueAtTime(o.glideTo, t + dur);
    let node = osc;
    if (o.filter) { const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = o.filter; f.Q.value = o.q || 0.7; node.connect(f); node = f; }
    const g = ctx.createGain();
    const gain = o.gain != null ? o.gain : 0.14;
    const attack = o.attack != null ? o.attack : 0.006;
    g.gain.setValueAtTime(0.0001, t);
    if (o.swell) {
      const rel = o.release != null ? o.release : Math.min(0.6, dur * 0.4);
      const hold = Math.max(attack, dur - rel);
      g.gain.linearRampToValueAtTime(gain, t + attack);
      g.gain.setValueAtTime(gain, t + hold);
      g.gain.exponentialRampToValueAtTime(0.0001, t + Math.max(hold + 0.02, dur));
    } else {
      const decay = o.decay != null ? o.decay : dur;
      if (attack > 0.0003) g.gain.linearRampToValueAtTime(gain, t + attack); else g.gain.setValueAtTime(gain, t);
      g.gain.exponentialRampToValueAtTime(0.0001, t + Math.max(attack + 0.02, decay));
    }
    node.connect(g);
    if (o.pan) { const pn = ctx.createStereoPanner(); pn.pan.value = o.pan; g.connect(pn); out(pn, o.rev || 0); }
    else out(g, o.rev || 0);
    if (o.vib) {
      const lfo = ctx.createOscillator(); lfo.frequency.value = o.vibRate || 5;
      const lg = ctx.createGain(); lg.gain.value = freq * o.vib;
      lfo.connect(lg); lg.connect(osc.frequency);
      lfo.start(t); lfo.stop(t + dur + 0.08);
    }
    const end = t + Math.max(dur, o.decay || dur) + 0.08;
    osc.start(t); osc.stop(end);
  }

  function noise(t, dur, o) {
    o = o || {};
    const src = ctx.createBufferSource(); src.buffer = noiseBuf; src.loop = true;
    const f = ctx.createBiquadFilter(); f.type = o.type || 'bandpass'; f.Q.value = o.q != null ? o.q : 1;
    f.frequency.setValueAtTime(o.freq || 2000, t);
    if (o.freqEnd) f.frequency.exponentialRampToValueAtTime(o.freqEnd, t + dur);
    const g = ctx.createGain(); const gain = o.gain != null ? o.gain : 0.1;
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(gain, t + (o.attack || 0.003));
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    src.connect(f); f.connect(g);
    if (o.pan) { const pn = ctx.createStereoPanner(); pn.pan.value = o.pan; g.connect(pn); out(pn, o.rev || 0); } else out(g, o.rev || 0);
    src.start(t, (nseed++ * 0.137) % 1.6); src.stop(t + dur + 0.03);
  }

  function bell(t, freq, dur, o) {
    o = o || {};
    const gain = o.gain != null ? o.gain : 0.08, rev = o.rev != null ? o.rev : 0.42, ratio = o.ratio || 3.5, index = o.index != null ? o.index : 2.2;
    const car = ctx.createOscillator(); car.type = 'sine'; car.frequency.value = freq;
    const mod = ctx.createOscillator(); mod.type = 'sine'; mod.frequency.value = freq * ratio;
    const mg = ctx.createGain(); mg.gain.setValueAtTime(freq * index, t); mg.gain.exponentialRampToValueAtTime(0.01, t + dur * 0.55);
    mod.connect(mg); mg.connect(car.frequency);
    const g = ctx.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(gain, t + 0.004); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    car.connect(g); out(g, rev);
    mod.start(t); car.start(t); mod.stop(t + dur + 0.05); car.stop(t + dur + 0.05);
  }

  function pluck(t, freq, o) {
    o = o || {};
    const g = o.gain != null ? o.gain : 0.1, dur = o.dur || 0.28, rev = o.rev != null ? o.rev : 0.24;
    tone(t, freq, dur, { type: o.type || 'triangle', gain: g, decay: dur, attack: o.attack || 0.004, filter: o.filter || null, rev: rev, pan: o.pan || 0 });
    if (o.sine) tone(t, freq, dur, { type: 'sine', gain: g * 0.7, decay: dur * 0.9, attack: 0.003, rev: rev });
    if (o.oct) tone(t, freq * 2, dur * 0.6, { type: 'sine', gain: g * 0.22, decay: dur * 0.55, attack: 0.003, rev: rev });
  }
  function flute(t, freq, dur, o) {
    o = o || {};
    const g = o.gain != null ? o.gain : 0.1;
    tone(t, freq, dur + 0.1, { type: 'sine', gain: g, swell: true, attack: o.attack || 0.055, release: 0.1, vib: o.vib != null ? o.vib : 0.004, vibRate: 5.2, rev: o.rev != null ? o.rev : 0.36 });
    tone(t, freq, dur + 0.08, { type: 'triangle', gain: g * 0.16, swell: true, attack: 0.06, release: 0.1, rev: 0.3 });
    noise(t, Math.min(0.5, dur), { type: 'bandpass', freq: freq * 2.4, q: 2.5, gain: (o.breath != null ? o.breath : 0.05), attack: 0.05, rev: 0.3 });
  }
  function reed(t, freq, dur, o) {
    o = o || {};
    const g = o.gain != null ? o.gain : 0.08;
    if (o.swell) tone(t, freq, dur, { type: 'sawtooth', filter: o.filter || 1200, q: 1.4, gain: g, swell: true, attack: o.attack || 0.08, release: o.release || 0.12, rev: o.rev != null ? o.rev : 0.3, vib: 0.004, vibRate: 4.8, detune: -5 });
    else tone(t, freq, dur, { type: 'sawtooth', filter: o.filter || 1300, q: 1.4, gain: g, attack: 0.03, decay: dur, rev: o.rev != null ? o.rev : 0.28, vib: 0.003, vibRate: 4.8, detune: -5 });
    tone(t, freq, dur, { type: 'triangle', gain: g * 0.5, swell: !!o.swell, attack: o.swell ? (o.attack || 0.08) : 0.04, release: 0.12, decay: dur, rev: 0.25 });
  }
  function padChord(t, freqs, dur, o) {
    o = o || {};
    const g = (o.gain != null ? o.gain : 0.05) / Math.sqrt(freqs.length);
    freqs.forEach((f, i) => {
      tone(t, f, dur, {
        type: o.type || 'triangle', gain: g, swell: true, attack: o.attack != null ? o.attack : 0.35,
        release: o.release != null ? o.release : 0.5, filter: o.filter || 1200, q: 0.7,
        rev: o.rev != null ? o.rev : 0.42, detune: (i % 2 ? 5 : -5) + (o.detune || 0),
        vib: 0.0015, vibRate: 4.2 + i * 0.23,
      });
    });
  }
  function bassNote(t, freq, dur, o) {
    o = o || {};
    const g = o.gain != null ? o.gain : 0.14;
    tone(t, freq, dur, { type: o.type || 'triangle', gain: g, decay: dur, attack: 0.012, filter: o.filter || 420, rev: 0.05 });
    tone(t, freq, dur, { type: 'sine', gain: g * 0.55, decay: dur * 0.95, attack: 0.01, rev: 0.02 });
  }

  // ---------- 打击乐 ----------
  const kick = (t, g) => tone(t, 128, 0.24, { type: 'sine', dropTo: 42, dropTime: 0.13, gain: g == null ? 0.4 : g, decay: 0.22, attack: 0.002, rev: 0.04 });
  const frameDrum = (t, g) => { g = g == null ? 0.28 : g; tone(t, 92, 0.26, { type: 'sine', dropTo: 50, dropTime: 0.12, gain: g, decay: 0.24, rev: 0.16 }); noise(t, 0.14, { type: 'lowpass', freq: 240, gain: g * 0.5, rev: 0.12 }); };
  const hat = (t, g, len) => noise(t, len || 0.045, { type: 'highpass', freq: 7200, gain: g == null ? 0.055 : g, rev: 0.04 });
  const snare = (t, g) => { g = g == null ? 0.18 : g; noise(t, 0.15, { type: 'bandpass', freq: 1800, q: 0.8, gain: g, rev: 0.14 }); tone(t, 188, 0.1, { type: 'triangle', gain: g * 0.45, decay: 0.08, rev: 0.08 }); };
  const clap = (t, g) => { g = g == null ? 0.15 : g; [0, 0.012, 0.026].forEach((d, i) => noise(t + d, i === 2 ? 0.13 : 0.03, { type: 'bandpass', freq: 1200, q: 1.3, gain: g * [0.6, 0.7, 1][i], rev: 0.16 })); };
  const wood = (t, g, f) => { g = g == null ? 0.11 : g; tone(t, f || 980, 0.07, { type: 'triangle', gain: g, decay: 0.05, attack: 0.002, rev: 0.14 }); noise(t, 0.02, { type: 'bandpass', freq: 3200, q: 2, gain: g * 0.4, rev: 0.05 }); };
  const shaker = (t, g) => noise(t, 0.065, { type: 'bandpass', freq: 5200, q: 1.4, gain: g == null ? 0.045 : g, rev: 0.08 });
  const tick = (t, g) => noise(t, 0.026, { type: 'highpass', freq: 5200, gain: g == null ? 0.018 : g, rev: 0.02 });
  const click = (t, g, f) => { g = g == null ? 0.05 : g; noise(t, 0.022, { type: 'bandpass', freq: f || 2400, q: 3, gain: g, rev: 0.03 }); tone(t, f ? 190 : 340, 0.028, { type: 'square', gain: g * 0.22, decay: 0.014, attack: 0.001, filter: 1100, rev: 0.02 }); };

  function arp(t0, root, sc, steps, stepDur, fn) {
    steps.forEach((d, i) => { if (d != null) fn(t0 + i * stepDur, sf(root, sc, d), i); });
  }

  // ---------- 二十段编曲 ----------
  function compose() {
    // 片头（2 拍）
    padChord(0, [mtof(50), mtof(57), mtof(62), mtof(66)], 1.25, { type: 'sawtooth', gain: 0.075, filter: 1200, attack: 0.22, release: 0.35, detune: -4 });
    [62, 66, 69, 74].forEach((m, i) => bell(i * EIGHTH, mtof(m), 1.1, { gain: 0.065, ratio: 2.5, index: 1.8 }));

    // 01 撒哈拉岩画：骨笛 + 框鼓 + 低频持续音
    {
      const t0 = 1.25, root = 62, sc = SC.minPent;
      arp(t0, root, sc, [0, 2, 4, 2, 5, 4, 2, 1], EIGHTH, (t, f) => flute(t, f, 0.3, { gain: 0.12, breath: 0.075, attack: 0.035 }));
      padChord(t0, [mtof(38), mtof(45), mtof(50)], 2.5, { type: 'sawtooth', gain: 0.075, filter: 260, attack: 0.3, release: 0.6 });
      frameDrum(t0, 0.32); frameDrum(t0 + 0.9375, 0.24); frameDrum(t0 + 1.5625, 0.28);
      for (let k = 0; k < 8; k++) shaker(t0 + k * EIGHTH, k % 2 ? 0.032 : 0.048);
    }
    // 02 古埃及壁画：竖琴拨弦 + 沙锤
    {
      const t0 = 3.75, root = 65, sc = SC.egypt;
      arp(t0, root, sc, [0, 2, 4, 2, 5, 4, 2, 1], EIGHTH, (t, f, i) => pluck(t, f, { type: 'triangle', gain: 0.1, dur: 0.34, oct: true, pan: i % 2 ? 0.22 : -0.22 }));
      padChord(t0, [mtof(41), mtof(48), mtof(53)], 2.5, { type: 'triangle', gain: 0.05, filter: 720 });
      bassNote(t0, mtof(41), 0.9, { gain: 0.1 }); bassNote(t0 + 1.25, mtof(48), 0.9, { gain: 0.09 });
      frameDrum(t0, 0.25); frameDrum(t0 + 1.25, 0.2);
      for (let k = 0; k < 8; k++) shaker(t0 + k * EIGHTH, k % 2 ? 0.035 : 0.05);
    }
    // 03 希腊黑绘陶：里拉琴 + 阿夫洛斯管
    {
      const t0 = 6.25, root = 62, sc = SC.dorian;
      arp(t0, root, sc, [0, 2, 4, 2, 5, 4, 2, 0], EIGHTH, (t, f, i) => pluck(t, f, { type: 'triangle', gain: 0.1, dur: 0.26, filter: 2600, oct: true, pan: i % 2 ? 0.2 : -0.2 }));
      reed(t0, sf(root + 12, sc, 2), 0.55, { gain: 0.06, swell: true, attack: 0.06, filter: 1400 });
      reed(t0 + 1.25, sf(root + 12, sc, 5), 0.55, { gain: 0.055, swell: true, attack: 0.06, filter: 1400 });
      frameDrum(t0, 0.22); frameDrum(t0 + 0.9375, 0.16); wood(t0 + 1.5625, 0.08, 1100);
      bassNote(t0, mtof(38), 0.8, { gain: 0.09 });
    }
    // 04 拜占庭镶嵌画：管风琴合唱 + 钟
    {
      const t0 = 8.75, root = 62, sc = SC.minor;
      padChord(t0, [mtof(38), mtof(45), mtof(50), mtof(57), mtof(62)], 2.5, { type: 'sawtooth', gain: 0.08, filter: 680, attack: 0.5, release: 0.6, detune: -8 });
      arp(t0, root + 12, sc, [0, 2, 4, 2, 5, 4, 2, 0], EIGHTH, (t, f) => reed(t, f, 0.3, { gain: 0.06, swell: true, attack: 0.05, filter: 900 }));
      bell(t0, sf(root + 12, sc, 0), 1.7, { gain: 0.065, ratio: 2, index: 1.4 });
      bell(t0 + 1.25, sf(root + 12, sc, 4), 1.5, { gain: 0.05, ratio: 2, index: 1.4 });
    }
    // 05 汉画像石：古琴 + 箫 + 木鱼
    {
      const t0 = 11.25, root = 67, sc = SC.majPent;
      arp(t0, root, sc, [0, 2, 4, 3, 1, 2, 0, null], EIGHTH, (t, f, i) => pluck(t, f, { type: 'triangle', gain: 0.11, dur: 0.48, filter: 1500, pan: i % 2 ? 0.15 : -0.15 }));
      flute(t0 + 0.3, sf(root + 12, sc, 4), 0.7, { gain: 0.06, breath: 0.07 });
      flute(t0 + 1.35, sf(root + 12, sc, 2), 0.75, { gain: 0.055, breath: 0.07 });
      padChord(t0, [mtof(43), mtof(50)], 2.5, { type: 'triangle', gain: 0.05, filter: 520, attack: 0.4 });
      frameDrum(t0, 0.27); frameDrum(t0 + 1.25, 0.22); wood(t0 + 0.625, 0.1, 820); wood(t0 + 1.875, 0.09, 760);
    }
    // 06 敦煌壁画：琵琶 + 笛 + 小铃
    {
      const t0 = 13.75, root = 69, sc = SC.majPent;
      arp(t0, root, sc, [0, 2, 4, 5, 4, 3, 2, 1], EIGHTH, (t, f, i) => { pluck(t, f, { type: 'sawtooth', gain: 0.05, dur: 0.22, filter: 2400, oct: true, pan: i % 2 ? 0.2 : -0.2 }); pluck(t, f, { type: 'sine', gain: 0.055, dur: 0.24 }); });
      flute(t0, sf(root + 12, sc, 2), 0.55, { gain: 0.06, breath: 0.06 });
      flute(t0 + 1.25, sf(root + 12, sc, 4), 0.55, { gain: 0.055, breath: 0.06 });
      bell(t0 + 0.625, sf(root + 12, sc, 4), 1.2, { gain: 0.045, ratio: 2, index: 1.2 });
      frameDrum(t0, 0.22); frameDrum(t0 + 1.25, 0.2);
      for (let k = 0; k < 8; k++) shaker(t0 + k * EIGHTH, 0.03);
    }
    // 07 宋代山水：古琴散音 + 箫 + 留白
    {
      const t0 = 16.25, root = 60, sc = SC.majPent;
      pluck(t0, sf(root, sc, 0), { type: 'triangle', gain: 0.13, dur: 0.8, filter: 1100 });
      pluck(t0 + 0.625, sf(root, sc, 2), { type: 'triangle', gain: 0.11, dur: 0.7, filter: 1100 });
      pluck(t0 + 1.25, sf(root, sc, 4), { type: 'triangle', gain: 0.105, dur: 0.75, filter: 1300 });
      flute(t0 + 0.28, sf(root + 12, sc, 3), 0.8, { gain: 0.065, breath: 0.09 });
      flute(t0 + 1.4, sf(root + 12, sc, 2), 0.72, { gain: 0.06, breath: 0.09 });
      padChord(t0, [mtof(36), mtof(43)], 2.5, { type: 'sine', gain: 0.055, filter: 480, attack: 0.6 });
      wood(t0 + 1.56, 0.075, 660);
    }
    // 08 文艺复兴手稿：羽管键琴 + 竖笛
    {
      const t0 = 18.75, root = 65, sc = SC.major;
      arp(t0, root, sc, [0, 2, 4, 3, 5, 4, 2, 1], EIGHTH, (t, f, i) => pluck(t, f, { type: 'sawtooth', gain: 0.045, dur: 0.2, filter: 2600, oct: true, pan: i % 2 ? 0.18 : -0.18 }));
      flute(t0, sf(root + 12, sc, 2), 0.55, { gain: 0.06, breath: 0.05 });
      flute(t0 + 1.25, sf(root + 12, sc, 1), 0.55, { gain: 0.055, breath: 0.05 });
      pluck(t0, sf(root - 12, sc, 0), { type: 'triangle', gain: 0.09, dur: 0.5 });
      pluck(t0 + 1.25, sf(root - 12, sc, 2), { type: 'triangle', gain: 0.085, dur: 0.5 });
      for (let k = 0; k < 8; k++) shaker(t0 + k * EIGHTH, k % 2 ? 0.03 : 0.042);
      wood(t0 + 0.9375, 0.07, 1150);
    }
    // 09 浮世绘：筝 + 尺八
    {
      const t0 = 21.25, root = 69, sc = SC.hira;
      arp(t0, root, sc, [0, 1, 2, 3, 4, 3, 2, 1], EIGHTH, (t, f, i) => { pluck(t, f, { type: 'sawtooth', gain: 0.045, dur: 0.26, filter: 3000, oct: true, pan: i % 2 ? 0.2 : -0.2 }); pluck(t, f, { type: 'sine', gain: 0.055, dur: 0.28 }); });
      flute(t0, sf(root, sc, 2), 0.9, { gain: 0.075, breath: 0.095 });
      flute(t0 + 1.25, sf(root, sc, 3), 0.85, { gain: 0.07, breath: 0.095 });
      wood(t0 + 0.9375, 0.09, 1200); wood(t0 + 1.875, 0.075, 900);
    }
    // 10 印象派：全音阶竖琴与钟琴
    {
      const t0 = 23.75, root = 60, sc = SC.whole;
      arp(t0, root, sc, [0, 1, 2, 3, 4, 3, 2, 1], EIGHTH, (t, f, i) => {
        bell(t, f * 2, 0.8, { gain: 0.05, ratio: 2, index: 1.2 });
        pluck(t, f * 2, { type: 'triangle', gain: 0.055, dur: 0.4, oct: true, pan: i % 2 ? 0.25 : -0.25 });
      });
      padChord(t0, [mtof(48), mtof(52), mtof(56), mtof(60)], 2.5, { type: 'triangle', gain: 0.08, filter: 1500, attack: 0.5, release: 0.6 });
      shaker(t0 + 0.625, 0.025); shaker(t0 + 1.875, 0.022);
    }
    // 11 星月夜：弦乐垫 + 钢片琴
    {
      const t0 = 26.25, root = 62, sc = SC.minor;
      padChord(t0, [mtof(38), mtof(45), mtof(50), mtof(57), mtof(62), mtof(65)], 2.5, { type: 'sawtooth', gain: 0.085, filter: 900, attack: 0.4, release: 0.55 });
      arp(t0, root + 12, sc, [0, 2, 4, 5, 4, 2, 3, 1], EIGHTH, (t, f) => bell(t, f, 1.1, { gain: 0.05, ratio: 2.5, index: 1.6 }));
      flute(t0, sf(root + 24, sc, 0), 1.0, { gain: 0.05, breath: 0.06 });
      bell(t0 + 1.25, sf(root + 12, sc, 2), 1.2, { gain: 0.04, ratio: 2, index: 1.3 });
    }
    // 12 呐喊：不协和音簇 + 滑音
    {
      const t0 = 28.75, root = 64, sc = SC.phryg;
      padChord(t0, [mtof(52), mtof(53), mtof(58), mtof(64), mtof(70)], 2.5, { type: 'sawtooth', gain: 0.095, filter: 850, attack: 0.08, release: 0.4, detune: -14 });
      tone(t0, 720, 2.4, { type: 'sawtooth', gain: 0.05, dropTo: 470, dropTime: 2.2, attack: 0.15, swell: true, release: 0.5, filter: 1800, vib: 0.012, vibRate: 6.5, rev: 0.4 });
      arp(t0, root, sc, [0, 1, 2, 1, 5, 2, 1, 0], EIGHTH, (t, f) => reed(t, f, 0.24, { gain: 0.07, filter: 1500, swell: true, attack: 0.03, release: 0.06 }));
      kick(t0, 0.36); kick(t0 + 0.31, 0.22); kick(t0 + 1.25, 0.34); kick(t0 + 1.56, 0.2);
    }
    // 13 立体主义：马林巴碎片 + 木鱼
    {
      const t0 = 31.25, root = 67, sc = SC.blues;
      const offs = [0, 0.47, 0.78125, 1.25, 1.5625, 1.875, 2.1875], degs = [0, 4, 2, 5, 1, 4, 2];
      offs.forEach((o, i) => { const f = sf(root, sc, degs[i]); pluck(t0 + o, f, { type: 'triangle', gain: 0.1, dur: 0.2, filter: 1800, pan: i % 2 ? 0.3 : -0.3 }); tone(t0 + o, f, 0.16, { type: 'sine', gain: 0.07, decay: 0.15, rev: 0.25 }); });
      [0.3125, 0.9375, 1.40625, 1.71875].forEach((o) => wood(t0 + o, 0.09, 900 + (o * 1000) % 400));
      bassNote(t0, mtof(43), 0.3, { gain: 0.1, filter: 500 }); bassNote(t0 + 0.9375, mtof(46), 0.3, { gain: 0.09, filter: 500 }); bassNote(t0 + 1.5625, mtof(43), 0.3, { gain: 0.09, filter: 500 });
    }
    // 14 包豪斯：方波琶音 + 机械滴答
    {
      const t0 = 33.75, root = 60, sc = SC.major;
      const degs = [0, 2, 4, 2, 5, 4, 2, 4, 0, 2, 4, 7, 5, 4, 2, 0];
      degs.forEach((d, i) => tone(t0 + i * SIXTEENTH, sf(root + 12, sc, d), 0.11, { type: 'square', filter: 1700, gain: 0.045, decay: 0.1, attack: 0.003, rev: 0.2 }));
      for (let b = 0; b < 4; b++) bassNote(t0 + b * BEAT, mtof(36), 0.35, { type: 'square', gain: 0.06, filter: 380 });
      for (let i = 0; i < 16; i++) click(t0 + i * SIXTEENTH, i % 4 === 0 ? 0.035 : 0.02, 1800);
      kick(t0, 0.22); kick(t0 + 1.25, 0.22);
    }
    // 15 波普艺术：明亮主音 + 鼓组
    {
      const t0 = 36.25, root = 69, sc = SC.major;
      padChord(t0, [mtof(45), mtof(52), mtof(57), mtof(61)], 2.5, { type: 'sawtooth', gain: 0.07, filter: 1800, attack: 0.05, release: 0.2 });
      arp(t0, root, sc, [0, 2, 4, 2, 5, 4, 2, 1], EIGHTH, (t, f) => { pluck(t, f, { type: 'sawtooth', gain: 0.06, dur: 0.28, filter: 3400, oct: true }); pluck(t, f, { type: 'square', gain: 0.025, dur: 0.26, filter: 2600 }); });
      bassNote(t0, mtof(45), 0.3, { type: 'sawtooth', gain: 0.1, filter: 600 }); bassNote(t0 + 0.625, mtof(45), 0.26, { type: 'sawtooth', gain: 0.09, filter: 600 });
      bassNote(t0 + 1.25, mtof(45), 0.3, { type: 'sawtooth', gain: 0.1, filter: 600 }); bassNote(t0 + 1.875, mtof(52), 0.26, { type: 'sawtooth', gain: 0.09, filter: 600 });
      kick(t0, 0.36); kick(t0 + 1.25, 0.34); snare(t0 + 0.625, 0.19); snare(t0 + 1.875, 0.2); clap(t0 + 1.875, 0.13);
      for (let k = 0; k < 8; k++) hat(t0 + k * EIGHTH, k % 2 ? 0.05 : 0.035);
    }
    // 16 示波器：纯正弦测试音 + 扫频 + 时钟
    {
      const t0 = 38.75, root = 74, sc = SC.major;
      arp(t0, root, sc, [0, 2, 4, 2, 5, 4, 2, 1], EIGHTH, (t, f) => { tone(t, f, 0.3, { type: 'sine', gain: 0.1, decay: 0.26, attack: 0.005, rev: 0.15 }); tone(t, f, 0.3, { type: 'square', gain: 0.018, decay: 0.22, attack: 0.004, filter: 2200, rev: 0.1 }); });
      tone(t0 + 1.25, 320, 0.5, { type: 'sine', gain: 0.075, glideTo: 1600, attack: 0.02, swell: true, release: 0.12 });
      bassNote(t0, mtof(50), 0.3, { type: 'square', gain: 0.05, filter: 900 }); bassNote(t0 + 1.25, mtof(50), 0.3, { type: 'square', gain: 0.05, filter: 900 });
      padChord(t0, [mtof(38), mtof(50)], 2.5, { type: 'sine', gain: 0.075, filter: 300, attack: 0.2, release: 0.3 });
      for (let i = 0; i < 16; i++) tick(t0 + i * SIXTEENTH, 0.022);
    }
    // 17 8-bit 游戏：方波琶音 + 三角波低音 + 噪声鼓
    {
      const t0 = 41.25, root = 72, sc = SC.major;
      const degs = [0, 2, 4, 5, 7, 5, 4, 2, 0, 2, 4, 7, 9, 7, 4, 2];
      degs.forEach((d, i) => { tone(t0 + i * SIXTEENTH, sf(root, sc, d), 0.1, { type: 'square', filter: 3000, gain: 0.04, decay: 0.085, attack: 0.002, rev: 0.12 }); });
      for (let b = 0; b < 4; b++) bassNote(t0 + b * BEAT, mtof(b % 2 ? 43 : 48), 0.24, { type: 'triangle', gain: 0.11, filter: 600 });
      kick(t0, 0.24); kick(t0 + 1.25, 0.24); snare(t0 + 0.625, 0.12); snare(t0 + 1.875, 0.12);
      for (let i = 0; i < 16; i++) hat(t0 + i * SIXTEENTH, i % 4 === 2 ? 0.045 : 0.02, 0.03);
    }
    // 18 蒸汽波：慢放感的合唱垫 + 钟琴 + 拍手
    {
      const t0 = 43.75, root = 65, sc = SC.major;
      padChord(t0, [mtof(53), mtof(60), mtof(64), mtof(67), mtof(69), mtof(72)], 2.5, { type: 'sawtooth', gain: 0.085, filter: 1150, attack: 0.28, release: 0.5, detune: -10 });
      arp(t0, root + 12, sc, [0, 2, 4, 3, 5, 4, 2, 1], EIGHTH, (t, f) => { bell(t, f, 0.9, { gain: 0.05, ratio: 2, index: 1.8 }); pluck(t, f, { type: 'sine', gain: 0.05, dur: 0.35 }); });
      bassNote(t0, mtof(41), 0.9, { gain: 0.12, filter: 300 }); bassNote(t0 + 1.25, mtof(48), 0.85, { gain: 0.11, filter: 300 });
      clap(t0 + 1.25, 0.12);
      for (let k = 0; k < 8; k++) hat(t0 + k * EIGHTH, 0.03);
      noise(t0, 2.5, { type: 'highpass', freq: 5000, gain: 0.012, attack: 0.2, rev: 0.1 });
    }
    // 19 矢量蓝图：干净的拨弦 + 刻度声
    {
      const t0 = 46.25, root = 62, sc = SC.majPent;
      arp(t0, root, sc, [0, 2, 4, 2, 5, 4, 2, 4], EIGHTH, (t, f, i) => { pluck(t, f, { type: 'triangle', gain: 0.08, dur: 0.22, oct: true, pan: i % 2 ? 0.22 : -0.22 }); });
      padChord(t0, [mtof(38), mtof(50)], 2.5, { type: 'triangle', gain: 0.05, filter: 700, attack: 0.3 });
      bassNote(t0, mtof(38), 0.8, { gain: 0.09 });
      for (let i = 0; i < 16; i++) tick(t0 + i * SIXTEENTH, i % 4 === 0 ? 0.028 : 0.016);
      bell(t0 + 1.875, sf(root + 12, sc, 4), 1.1, { gain: 0.05, ratio: 2, index: 1.5 });
    }
    // 20 代码编辑器（18 拍）：D – Bm – G – A – D
    {
      const t0 = 48.75;
      const chords = [
        { t: t0, dur: 2.5, notes: [50, 57, 62, 66], bass: 38 },
        { t: t0 + 2.5, dur: 2.5, notes: [47, 54, 59, 62], bass: 35 },
        { t: t0 + 5.0, dur: 2.5, notes: [43, 50, 55, 59, 62], bass: 31 },
        { t: t0 + 7.5, dur: 2.5, notes: [45, 52, 57, 61], bass: 33 },
        { t: t0 + 10.0, dur: 1.25, notes: [38, 50, 57, 62, 66, 69], bass: 38 },
      ];
      chords.forEach((c, ci) => {
        padChord(c.t, c.notes.map(mtof), c.dur, { type: 'sawtooth', gain: 0.07, filter: 1300, attack: 0.25, release: 0.4, detune: -4 });
        bassNote(c.t, mtof(c.bass), 0.8, { gain: 0.11, filter: 320 });
        if (ci < 4) bassNote(c.t + 1.25, mtof(c.bass), 0.8, { gain: 0.1, filter: 320 });
        // 分解和弦
        if (ci < 4) {
          for (let k = 0; k < 8; k++) {
            const n = c.notes[(k * 2 + ci) % c.notes.length] + (k % 4 === 3 ? 12 : 0);
            pluck(c.t + k * EIGHTH, mtof(n), { type: 'triangle', gain: 0.05, dur: 0.34, oct: true, pan: k % 2 ? 0.22 : -0.22 });
          }
          bell(c.t, mtof(c.notes[c.notes.length - 1] + 12), 1.2, { gain: 0.04, ratio: 2.5, index: 1.5 });
        }
        kick(c.t, ci === 4 ? 0.26 : 0.2);
        if (ci < 4) kick(c.t + 1.25, 0.16);
      });
      // 收束和弦：D 大调琶音
      [62, 66, 69, 74, 78].forEach((m, i) => bell(t0 + 10.0 + i * EIGHTH, mtof(m), 1.6, { gain: 0.055, ratio: 2.5, index: 1.6 }));
      // 打字声：0.55 → 7.95 秒
      const r = T.rng(77);
      for (let i = 0; i < 48; i++) {
        const tt = t0 + 0.55 + i * SIXTEENTH;
        if (tt > t0 + 7.95) break;
        if (r() < 0.68) click(tt + r() * 0.012, 0.024 + r() * 0.022, r() < 0.14 ? 1300 : 2400 + r() * 900);
      }
      // 后半段轻鼓与沙锤
      for (let b = 0; b < 16; b++) {
        const tt = t0 + b * BEAT;
        if (tt < t0 + 2.5) continue;
        if (b % 2 === 1) hat(tt, 0.035); else hat(tt, 0.022);
      }
    }

    // 每幕过框的气声
    for (let k = 0; k <= 19; k++) {
      const tt = 1.25 + k * 2.5;
      noise(tt - 0.04, 0.42, { type: 'bandpass', freq: 520, freqEnd: 2400, q: 1.2, gain: 0.022, attack: 0.06, rev: 0.2, pan: (k % 2 ? 0.35 : -0.35) });
    }
    // 贯穿全片的自行车链条声
    for (let tt = 0.0; tt < 59.4; tt += EIGHTH) tick(tt + 0.04, 0.012);
  }

  async function renderBuffer() {
    const len = Math.floor(SR * DUR);
    ctx = new OfflineAudioContext(2, len, SR);
    const master = ctx.createGain();
    master.gain.setValueAtTime(0.0001, 0);
    master.gain.linearRampToValueAtTime(1, 0.04);
    master.gain.setValueAtTime(1, DUR - 1.1);
    master.gain.linearRampToValueAtTime(0.0001, DUR - 0.05);
    const comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -16; comp.knee.value = 14; comp.ratio.value = 3.2; comp.attack.value = 0.006; comp.release.value = 0.18;
    const mix = ctx.createGain(); mix.gain.value = 0.62;
    mix.connect(comp); comp.connect(master); master.connect(ctx.destination);
    bus = ctx.createGain(); bus.gain.value = 1; bus.connect(mix);
    revIn = ctx.createGain(); revIn.gain.value = 1;
    const conv = ctx.createConvolver(); conv.buffer = makeImpulse();
    const wet = ctx.createGain(); wet.gain.value = 0.85;
    revIn.connect(conv); conv.connect(wet); wet.connect(mix);
    noiseBuf = makeNoise();
    nseed = 0;
    compose();
    const buf = await ctx.startRendering();
    ctx = null;
    // 母带：按幕把 RMS 拉到同一水平，再过软限幅
    const L = buf.getChannelData(0), R = buf.getChannelData(1);
    const segs = [[0, 1.25]];
    for (let k = 0; k < 19; k++) segs.push([1.25 + k * 2.5, 1.25 + (k + 1) * 2.5]);
    segs.push([48.75, 60]);
    const TARGET = 0.105, LIM = 0.72, CEIL = 0.88;
    const gains = segs.map(([a, b], i) => {
      let s = 0; const i0 = Math.floor(a * SR), i1 = Math.min(L.length, Math.floor(b * SR));
      for (let j = i0; j < i1; j++) s += L[j] * L[j] + R[j] * R[j];
      const rms = Math.sqrt(s / (2 * (i1 - i0))) || 1e-4;
      let g = TARGET / rms;
      g = Math.max(0.7, Math.min(4.8, g));
      if (i === 12) g = Math.min(g, 1.35);
      if (i === 16) g = Math.min(g, 1.9);
      return g;
    });
    const lim = (x) => { const a = Math.abs(x); if (a <= LIM) return x; return Math.sign(x) * (LIM + (CEIL - LIM) * Math.tanh((a - LIM) / (CEIL - LIM))); };
    const rampN = Math.floor(SR * 0.05);
    for (let si = 0; si < segs.length; si++) {
      const i0 = Math.floor(segs[si][0] * SR), i1 = Math.min(L.length, Math.floor(segs[si][1] * SR));
      const g = gains[si], gp = si > 0 ? gains[si - 1] : g, gn = si < segs.length - 1 ? gains[si + 1] : g;
      for (let j = i0; j < i1; j++) {
        let k = g;
        if (si > 0 && j < i0 + rampN) k = gp + (g - gp) * ((j - i0) / rampN);
        else if (si < segs.length - 1 && j > i1 - rampN) k = g + (gn - g) * ((j - (i1 - rampN)) / rampN);
        L[j] = lim(L[j] * k); R[j] = lim(R[j] * k);
      }
    }
    return buf;
  }

  function encodeWav(buf) {
    const nCh = 2, n = buf.length, bytes = 44 + n * nCh * 2;
    const ab = new ArrayBuffer(bytes), v = new DataView(ab);
    const wr = (o, s) => { for (let i = 0; i < s.length; i++) v.setUint8(o + i, s.charCodeAt(i)); };
    wr(0, 'RIFF'); v.setUint32(4, bytes - 8, true); wr(8, 'WAVE'); wr(12, 'fmt '); v.setUint32(16, 16, true);
    v.setUint16(20, 1, true); v.setUint16(22, nCh, true); v.setUint32(24, SR, true); v.setUint32(28, SR * nCh * 2, true);
    v.setUint16(32, nCh * 2, true); v.setUint16(34, 16, true); wr(36, 'data'); v.setUint32(40, n * nCh * 2, true);
    const L = buf.getChannelData(0), R = buf.getChannelData(1);
    let o = 44;
    for (let i = 0; i < n; i++) {
      const a = Math.max(-1, Math.min(1, L[i])), b = Math.max(-1, Math.min(1, R[i]));
      v.setInt16(o, a < 0 ? a * 0x8000 : a * 0x7fff, true); o += 2;
      v.setInt16(o, b < 0 ? b * 0x8000 : b * 0x7fff, true); o += 2;
    }
    return new Uint8Array(ab);
  }
  function b64(u8) { let s = ''; const CH = 0x8000; for (let i = 0; i < u8.length; i += CH) s += String.fromCharCode.apply(null, u8.subarray(i, i + CH)); return btoa(s); }

  let wavCache = null;
  window.__renderWav = async () => {
    const buf = await renderBuffer();
    wavCache = encodeWav(buf);
    const L = buf.getChannelData(0), R = buf.getChannelData(1);
    let peak = 0, sum = 0;
    for (let i = 0; i < L.length; i++) { const a = Math.abs(L[i]), b = Math.abs(R[i]); if (a > peak) peak = a; if (b > peak) peak = b; sum += L[i] * L[i] + R[i] * R[i]; }
    const secRms = [];
    for (let k = 0; k < 60; k++) { let s = 0; const a = k * SR, b = a + SR; for (let i = a; i < b; i++) s += L[i] * L[i] + R[i] * R[i]; secRms.push(+Math.sqrt(s / (2 * SR)).toFixed(4)); }
    return { bytes: wavCache.length, peak: +peak.toFixed(4), rms: +Math.sqrt(sum / (2 * L.length)).toFixed(4), seconds: buf.duration, secRms };
  };
  window.__wavChunk = (a, b) => b64(wavCache.subarray(a, b));

  // 实时页面播放
  T.sound = {
    buffer: null, actx: null, src: null, gain: null, on: false, busy: false,
    setBtn(txt, pulse) { const b = document.getElementById('soundBtn'); if (b) { b.textContent = txt; b.classList.toggle('pulse', !!pulse); } },
    async toggle() {
      if (this.busy) return;
      if (!this.buffer) {
        this.busy = true; this.setBtn('♪ 合成配乐…', false);
        try { this.buffer = await renderBuffer(); this.busy = false; this.start(); }
        catch (e) { this.busy = false; this.setBtn('♪ 开启声音', true); }
      } else if (this.on) this.stop(); else this.start();
    },
    start() {
      if (!this.actx) this.actx = new (window.AudioContext || window.webkitAudioContext)();
      if (this.actx.resume) this.actx.resume();
      const src = this.actx.createBufferSource(); src.buffer = this.buffer; src.loop = true;
      const g = this.actx.createGain(); g.gain.value = 0.9;
      src.connect(g); g.connect(this.actx.destination);
      src.start(0, T.mod(T.time || 0, T.DUR));
      this.src = src; this.gain = g; this.on = true; this.setBtn('♪ 关闭声音', false);
    },
    stop() {
      if (this.src) { try { this.src.stop(); } catch (e) {} try { this.src.disconnect(); } catch (e) {} }
      this.on = false; this.setBtn('♪ 开启声音', true);
    },
    resync() {
      if (!this.on || !this.buffer || !this.actx) return;
      if (this.src) { try { this.src.stop(); } catch (e) {} try { this.src.disconnect(); } catch (e) {} }
      const src = this.actx.createBufferSource(); src.buffer = this.buffer; src.loop = true;
      src.connect(this.gain); src.start(0, T.mod(T.time || 0, T.DUR));
      this.src = src;
    },
    setPaused(paused) {
      if (!this.on || !this.actx) return;
      if (paused) { if (this.actx.suspend) this.actx.suspend(); }
      else if (this.actx.resume) this.actx.resume();
    },
  };
  T._renderAudioBuffer = renderBuffer;
})();
