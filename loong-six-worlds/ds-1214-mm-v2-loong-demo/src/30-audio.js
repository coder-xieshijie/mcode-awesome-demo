/* ==========================================================================
   30-audio.js — fully synthesized score (Web Audio, zero sample files)
   One 16-step motif is re-instrumented for each world; a woodblock + bronze
   bell hit lands on every frame crossing; the pixel world adds coin / 1UP blips.
   Audio starts muted-off until the viewer presses the sound button.
   ========================================================================== */
const LoongAudio = (() => {
  const STEP = 7.5 / 32;
  const BOUNDS = [1.0, 8.5, 16.0, 23.5, 31.0, 38.5, 46.0];
  const ROOTS = [293.66, 146.83, 392.00, 164.81, 185.00, 261.63];
  const SCALES = [
    [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24],
    [0, 3, 5, 7, 10, 12, 15, 17, 19, 22, 24],
    [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24],
    [0, 3, 5, 7, 10, 12, 15, 17, 19, 22, 24],
    [0, 3, 5, 7, 10, 12, 15, 17, 19, 22, 24],
    [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24]
  ];
  const MOTIF = [0, 2, 4, 3, 2, 4, 5, 4, 3, 2, 1, 2, 0, 2, 3, 0];
  const COIN_T = [1.15, 1.95, 2.75, 3.55, 4.35], PC_T = 5.25, PIX_T0 = 38.5;
  const OUTRO = [
    { t: GALLERY_T0 + 0.10, kind: 'padChord' },
    { t: GALLERY_T0 + 0.55, kind: 'note', deg: 0 },
    { t: GALLERY_T0 + 1.35, kind: 'note', deg: 3 },
    { t: GALLERY_T0 + 2.15, kind: 'note', deg: 4 },
    { t: GALLERY_T0 + 2.95, kind: 'note', deg: 5 },
    { t: GALLERY_T0 + 3.55, kind: 'chime' },
    { t: GALLERY_T0 + 4.10, kind: 'padSmall' }
  ];

  let ctx = null, master = null, comp = null, conv = null, noiseBuf = null, bus = null;
  let enabled = false, cursor = 0, lastT = 0;
  const LOOK = 0.16;

  function midiToFreq(m) { return 440 * Math.pow(2, (m - 69) / 12); }
  function freqOf(world, deg, oct = 0) {
    const sc = SCALES[world], d = Math.max(0, Math.min(sc.length - 1, deg));
    return ROOTS[world] * Math.pow(2, (sc[d] + oct * 12) / 12);
  }

  function initCtx() {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return false;
    ctx = new AC();
    master = ctx.createGain(); master.gain.value = 0.9;
    comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -18; comp.knee.value = 14; comp.ratio.value = 6; comp.attack.value = 0.004; comp.release.value = 0.22;
    master.connect(comp); comp.connect(ctx.destination);
    // generated stereo reverb impulse (no sample files)
    const len = Math.floor(ctx.sampleRate * 2.6);
    const imp = ctx.createBuffer(2, len, ctx.sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const d = imp.getChannelData(ch); let lp = 0;
      for (let i = 0; i < len; i++) {
        const t = i / len, env = Math.pow(1 - t, 2.4);
        lp = lp * 0.62 + (Math.random() * 2 - 1) * 0.38;
        d[i] = lp * env * (i < 600 ? i / 600 : 1);
      }
    }
    conv = ctx.createConvolver(); conv.buffer = imp;
    const rg = ctx.createGain(); rg.gain.value = 0.85; conv.connect(rg); rg.connect(master);
    // white noise buffer for percussion / breath
    noiseBuf = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
    const nd = noiseBuf.getChannelData(0); for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1;
    return true;
  }

  function killBus(fade = 0.04) {
    if (!ctx || !bus) { bus = null; return; }
    const old = bus, now = ctx.currentTime;
    try {
      old.gain.cancelScheduledValues(now); old.gain.setValueAtTime(Math.max(0.0001, old.gain.value), now);
      old.gain.exponentialRampToValueAtTime(0.0001, now + fade);
    } catch (e) {}
    setTimeout(() => { try { old.disconnect(); } catch (e) {} }, Math.max(260, fade * 1000 + 200));
    bus = null;
  }
  function makeBus() {
    const now = ctx.currentTime;
    bus = ctx.createGain(); bus.gain.setValueAtTime(0.0001, now); bus.gain.linearRampToValueAtTime(1, now + 0.03);
    bus.connect(master);
    const send = ctx.createGain(); send.gain.value = 0.34; bus.connect(send); send.connect(conv);
  }
  function resync(t) {
    if (!ctx) return;
    killBus(0.035); makeBus();
    cursor = t; lastT = t;
  }
  function out(node, pan) {
    if (!bus) return;
    if (pan && ctx.createStereoPanner) { const p = ctx.createStereoPanner(); p.pan.value = clamp(pan, -1, 1); node.connect(p); p.connect(bus); }
    else node.connect(bus);
  }

  /* ------------------------------------------------------------- primitives */
  function tone(w, type, freq, dur, gain, opt = {}) {
    if (!ctx || !bus) return;
    const osc = ctx.createOscillator(); osc.type = type;
    osc.frequency.setValueAtTime(Math.max(20, freq), w);
    if (opt.f1) osc.frequency.exponentialRampToValueAtTime(Math.max(20, opt.f1), w + (opt.glide || dur));
    if (opt.detune) osc.detune.setValueAtTime(opt.detune, w);
    let node = osc;
    if (opt.cutoff) {
      const f = ctx.createBiquadFilter(); f.type = opt.ftype || 'lowpass'; f.Q.value = opt.q == null ? 0.8 : opt.q;
      f.frequency.setValueAtTime(opt.cutoff, w);
      if (opt.cutoff2) f.frequency.exponentialRampToValueAtTime(Math.max(40, opt.cutoff2), w + dur);
      node.connect(f); node = f;
    }
    const g = ctx.createGain(); node.connect(g);
    const att = Math.min(opt.attack == null ? 0.006 : opt.attack, dur * 0.45);
    g.gain.setValueAtTime(0.0001, w);
    g.gain.exponentialRampToValueAtTime(Math.max(0.0002, gain), w + Math.max(0.001, att));
    if (opt.hold) g.gain.setValueAtTime(Math.max(0.0002, gain), w + Math.min(dur * 0.9, att + opt.hold));
    g.gain.exponentialRampToValueAtTime(0.0001, w + Math.max(dur, att + 0.01));
    out(g, opt.pan);
    if (opt.vib) {
      const lfo = ctx.createOscillator(); lfo.frequency.value = opt.vibRate || 5.4;
      const lg = ctx.createGain(); lg.gain.value = opt.vib; lfo.connect(lg); lg.connect(osc.frequency);
      lfo.start(w); lfo.stop(w + dur + 0.03);
    }
    osc.start(w); osc.stop(w + dur + 0.04);
  }
  function noise(w, dur, gain, opt = {}) {
    if (!ctx || !bus) return;
    const src = ctx.createBufferSource(); src.buffer = noiseBuf; src.loop = true;
    let node = src;
    if (opt.type) {
      const f = ctx.createBiquadFilter(); f.type = opt.type; f.frequency.setValueAtTime(opt.freq || 1000, w);
      if (opt.f1) f.frequency.exponentialRampToValueAtTime(opt.f1, w + dur);
      f.Q.value = opt.q == null ? 1 : opt.q; node.connect(f); node = f;
    }
    const g = ctx.createGain(); node.connect(g);
    const att = Math.min(opt.attack == null ? 0.002 : opt.attack, dur * 0.45);
    g.gain.setValueAtTime(0.0001, w); g.gain.exponentialRampToValueAtTime(Math.max(0.0002, gain), w + Math.max(0.001, att));
    if (opt.hold) g.gain.setValueAtTime(Math.max(0.0002, gain), w + Math.min(dur * 0.9, att + opt.hold));
    g.gain.exponentialRampToValueAtTime(0.0001, w + Math.max(dur, att + 0.01));
    out(g, opt.pan);
    src.start(w, Math.random() * 0.9); src.stop(w + dur + 0.04);
  }
  function bell(w, freq, dur, gain, partials, pan = 0) {
    if (!ctx || !bus) return;
    const ps = partials || [[1, 1, 1], [2.0, 0.45, 0.65], [2.76, 0.32, 0.5], [4.1, 0.18, 0.34], [5.43, 0.11, 0.24]];
    for (let i = 0; i < ps.length; i++) {
      const [ratio, amp, dec] = ps[i];
      const osc = ctx.createOscillator(); osc.type = 'sine';
      const f = freq * ratio; osc.frequency.setValueAtTime(f, w);
      if (ratio > 1.5) osc.detune.setValueAtTime((i % 2 ? 1 : -1) * 3, w);
      const g = ctx.createGain();
      const d = Math.max(0.06, dur * dec);
      g.gain.setValueAtTime(0.0001, w);
      g.gain.exponentialRampToValueAtTime(Math.max(0.0002, gain * amp), w + 0.004 + i * 0.0015);
      g.gain.exponentialRampToValueAtTime(0.0001, w + d);
      osc.connect(g); out(g, pan);
      osc.start(w); osc.stop(w + d + 0.05);
    }
  }
  function pluck(w, freq, dur, gain, opt = {}) {
    if (!ctx || !bus) return;
    const cut = opt.bright ? 3200 : 1700;
    tone(w, 'triangle', freq * 1.008, dur, gain, { f1: freq, glide: 0.035, cutoff: cut, cutoff2: cut * 0.45, q: 1.2, attack: 0.004, hold: 0.01, pan: opt.pan });
    tone(w, 'sawtooth', freq, dur * 0.62, gain * 0.22, { cutoff: cut * 0.7, cutoff2: 500, q: 1.0, attack: 0.003 });
    noise(w, 0.025, gain * 0.16, { type: 'bandpass', freq: 2600, q: 1.4, attack: 0.001 });
  }
  function reed(w, freq, dur, gain) {
    if (!ctx || !bus) return;
    tone(w, 'sawtooth', freq, dur, gain, { cutoff: 2300, q: 2.2, attack: 0.02, hold: dur * 0.45, vib: freq * 0.012, vibRate: 6.2, pan: 0.12 });
    tone(w, 'square', freq * 0.5, dur, gain * 0.26, { cutoff: 1500, q: 1.2, attack: 0.02, hold: dur * 0.4, pan: -0.1 });
  }
  function pad(w, freq, dur, gain, type = 'sawtooth', cutoff = 900) {
    if (!ctx || !bus) return;
    for (const det of [-7, 6]) {
      const osc = ctx.createOscillator(); osc.type = type; osc.frequency.setValueAtTime(freq, w); osc.detune.setValueAtTime(det, w);
      const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.setValueAtTime(cutoff, w); f.frequency.linearRampToValueAtTime(cutoff * 1.5, w + dur * 0.5); f.Q.value = 0.8;
      const g = ctx.createGain(); osc.connect(f); f.connect(g);
      g.gain.setValueAtTime(0.0001, w); g.gain.linearRampToValueAtTime(gain * 0.5, w + Math.min(0.9, dur * 0.25));
      g.gain.setValueAtTime(gain * 0.5, w + dur * 0.62); g.gain.linearRampToValueAtTime(0.0001, w + dur);
      out(g, 0); osc.start(w); osc.stop(w + dur + 0.05);
    }
  }

  /* ---------------------------------------------------------- special events */
  function titleGong(w) {
    bell(w, 110, 2.3, 0.2, [[1, 1, 1], [1.48, 0.42, 0.82], [2.02, 0.5, 0.68], [2.67, 0.3, 0.52], [3.54, 0.2, 0.36], [4.9, 0.12, 0.24]], 0);
    noise(w, 0.9, 0.05, { type: 'bandpass', freq: 380, f1: 180, q: 0.8, attack: 0.25 });
    bell(w, 880, 1.4, 0.035, [[1, 1, 1], [2.0, 0.3, 0.6]], 0.25);
  }
  function frameHit(w, idx) {
    // woodblock: dry "tok"
    const f = 760 + (idx % 3) * 70;
    tone(w, 'sine', f, 0.075, 0.24, { f1: f * 0.62, attack: 0.0015, pan: -0.15 });
    noise(w, 0.045, 0.16, { type: 'bandpass', freq: 1250 + idx * 75, q: 5.5, attack: 0.001, pan: -0.15 });
    // bronze bell of the crossing
    const note = [523.25, 587.33, 659.25, 783.99, 880.0, 987.77, 1046.5][idx % 7];
    bell(w, note, 1.7, 0.115, [[1, 1, 1], [2.0, 0.42, 0.62], [2.76, 0.32, 0.48], [4.1, 0.18, 0.32], [5.43, 0.11, 0.22]], idx % 2 ? 0.22 : -0.22);
    // low frame thump
    tone(w, 'sine', 88, 0.32, 0.22, { f1: 44, attack: 0.004 });
    noise(w, 0.14, 0.05, { type: 'lowpass', freq: 180, attack: 0.004 });
  }
  function coinBlip(w, n) {
    const f = 987.77 * (n % 2 ? 1.122 : 1);
    tone(w, 'square', f, 0.07, 0.055, { attack: 0.002, hold: 0.025 });
    tone(w + 0.055, 'square', f * 1.335, 0.13, 0.055, { attack: 0.002, hold: 0.05 });
  }
  function oneUp(w) {
    const seq = [523.25, 659.25, 783.99, 1046.5, 1318.5, 1567.98];
    seq.forEach((f, i) => {
      tone(w + i * 0.065, 'square', f, 0.11, 0.06, { attack: 0.002, hold: 0.045 });
      tone(w + i * 0.065, 'triangle', f * 0.5, 0.12, 0.05, { attack: 0.002, hold: 0.04 });
    });
    tone(w + 6 * 0.065, 'square', 2093.0, 0.32, 0.055, { attack: 0.002, hold: 0.12 });
    bell(w + 6 * 0.065, 1046.5, 1.2, 0.05, [[1, 1, 0.8], [2.0, 0.4, 0.6]], 0.1);
  }

  /* ------------------------------------------------------- per-world scoring */
  function worldNote(i, k, w) {
    const deg = MOTIF[k % 16];
    const base = k % 16;
    if (i === 0) {
      // Han: bronze bianzhong chimes, frame drum, faint chisel ticks
      if (k % 2 === 0 || base % 4 === 3) bell(w, freqOf(0, deg, 0), 1.15, 0.105, [[1, 1, 1], [2.02, 0.5, 0.7], [2.76, 0.38, 0.55], [4.08, 0.22, 0.4], [5.4, 0.14, 0.3]], (base % 3 - 1) * 0.2);
      if (k % 8 === 0) { tone(w, 'sine', 92, 0.36, 0.2, { f1: 48, attack: 0.004 }); noise(w, 0.16, 0.05, { type: 'lowpass', freq: 190, attack: 0.004 }); }
      if (k % 4 === 2) noise(w, 0.035, 0.028, { type: 'bandpass', freq: 2800, q: 3, attack: 0.001 });
    } else if (i === 1) {
      // Song: guqin plucks on even steps, a breath of xiao, low drone
      if (k === 0) { pad(w, 73.42, 7.4, 0.05, 'sine', 300); pad(w, 110.0, 7.4, 0.036, 'triangle', 420); }
      if (k % 2 === 0) {
        const f = freqOf(1, deg, 0);
        pluck(w, f, 1.55, 0.16, { pan: (base % 4 - 1.5) * 0.12 });
        tone(w, 'sine', f, 0.95, 0.038, { attack: 0.07, hold: 0.28, vib: 2.6, vibRate: 5.0, pan: 0.2 });
        noise(w, 0.5, 0.017, { type: 'bandpass', freq: f * 2.05, q: 1.2, attack: 0.09, pan: 0.2 });
      }
      if (k % 8 === 0) bell(w, freqOf(1, 5, 1), 2.2, 0.028, [[1, 1, 1], [2.0, 0.3, 0.6]], 0.3);
    } else if (i === 2) {
      // Paper-cut: suona-like reed lead, pipa off-beats, drum + woodblock
      if (k % 2 === 0) reed(w, freqOf(2, deg, 0), 0.17, 0.185);
      else {
        const od = [0, 2, 4, 2, 3, 1, 4, 2][(base >> 1) % 8];
        pluck(w, freqOf(2, od, 1), 0.3, 0.06, { bright: true, pan: 0.25 });
      }
      if (k % 4 === 0) { tone(w, 'sine', 190, 0.115, 0.19, { f1: 95, attack: 0.003 }); noise(w, 0.04, 0.06, { type: 'bandpass', freq: 1250, q: 4, attack: 0.001 }); }
      if (k % 8 === 2) noise(w, 0.055, 0.032, { type: 'highpass', freq: 5200, attack: 0.001 });
      if (k % 16 === 0) bell(w, freqOf(2, 0, 1), 0.9, 0.035, [[1, 1, 1], [2.7, 0.35, 0.5], [5.1, 0.15, 0.3]], -0.2);
    } else if (i === 3) {
      // Mech: metallic mallet motif, pulse bass, ratchets and clanks
      if (k % 16 === 0 && k === 0) { /* no long pad: keep engine dry */ }
      bell(w, freqOf(3, deg, 0), 0.45, 0.08, [[1, 1, 0.85], [2.76, 0.42, 0.5], [5.4, 0.2, 0.32]], (base % 4 - 1.5) * 0.15);
      if (k % 2 === 0) {
        const bd = [0, 0, 3, 0, 4, 0, 3, 2][(base >> 1) % 8];
        const bf = freqOf(3, bd, 0) * 0.5;
        tone(w, 'sawtooth', bf, 0.2, 0.11, { cutoff: 420, cutoff2: 170, q: 2.4, attack: 0.006, hold: 0.02 });
        tone(w, 'sine', bf * 0.5, 0.22, 0.1, { attack: 0.006, hold: 0.04 });
      } else {
        noise(w, 0.04, 0.028, { type: 'bandpass', freq: 2300 + ((k * 137) % 700), q: 6, attack: 0.001, pan: 0.2 });
      }
      if (k % 8 === 0) { noise(w, 0.13, 0.075, { type: 'bandpass', freq: 680, q: 2.2, attack: 0.002, pan: -0.15 }); tone(w, 'sine', 62, 0.2, 0.16, { f1: 44, attack: 0.004 }); }
    } else if (i === 4) {
      // Cyber: detuned saw arp with echoes, synth bass, soft pad, gated snare
      if (k === 0) { pad(w, 92.5, 7.3, 0.05, 'sawtooth', 760); pad(w, 110.0, 7.3, 0.038, 'sawtooth', 760); pad(w, 138.59, 7.3, 0.034, 'sawtooth', 900); }
      const f = freqOf(4, deg, 0);
      const lead = (ww, g, cut) => {
        tone(ww, 'sawtooth', f, 0.25, g, { cutoff: cut, cutoff2: cut * 0.36, q: 2.2, attack: 0.009, hold: 0.025, vib: 3, vibRate: 5.6, pan: 0.08 });
        tone(ww, 'square', f, 0.22, g * 0.34, { cutoff: cut * 0.7, q: 1.2, attack: 0.008, hold: 0.02, pan: -0.12 });
      };
      lead(w, 0.056, 2100);
      lead(w + STEP * 2, 0.018, 1200);
      lead(w + STEP * 4, 0.008, 800);
      if (k % 4 === 0) {
        const bd = [0, 0, 3, 2, 0, 4, 3, 2][(k / 4) % 8];
        const bf = freqOf(4, bd, 0) * 0.5;
        tone(w, 'sawtooth', bf, 0.44, 0.105, { cutoff: 330, cutoff2: 150, q: 1.8, attack: 0.012, hold: 0.08 });
        tone(w, 'sine', bf * 0.5, 0.45, 0.085, { attack: 0.012, hold: 0.08 });
      }
      if (k % 8 === 4) noise(w, 0.13, 0.048, { type: 'bandpass', freq: 1900, q: 0.9, attack: 0.002, pan: 0.1 });
      if (k % 2 === 1) noise(w, 0.028, 0.02, { type: 'highpass', freq: 6500, attack: 0.001, pan: -0.2 });
    } else {
      // Pixel: square-wave melody on even steps, triangle harmony/bass, noise hats & snare
      if (k % 2 === 0) {
        const f = freqOf(5, deg, 0);
        tone(w, 'square', f, 0.2, 0.05, { cutoff: 3600, q: 0.8, attack: 0.003, hold: 0.04 });
        tone(w, 'square', f * 0.5, 0.16, 0.022, { cutoff: 2400, q: 0.8, attack: 0.003, hold: 0.03 });
      } else {
        const hd = [2, 4, 1, 3][(base >> 1) % 4];
        tone(w, 'triangle', freqOf(5, hd, -1), 0.16, 0.032, { attack: 0.003, hold: 0.035 });
      }
      if (k % 4 === 0) {
        const bd = [0, 0, 3, 2][(k / 4) % 4];
        tone(w, 'triangle', freqOf(5, bd, -1) * 0.5, 0.24, 0.15, { attack: 0.004, hold: 0.06 });
      }
      if (k % 8 === 4) { noise(w, 0.07, 0.05, { type: 'highpass', freq: 1600, attack: 0.001 }); tone(w, 'triangle', 150, 0.07, 0.06, { f1: 75, attack: 0.002 }); }
      if (k % 4 === 2) noise(w, 0.025, 0.018, { type: 'highpass', freq: 6000, attack: 0.001 });
      if (k === 0) bell(w, freqOf(5, 0, 1), 0.8, 0.04, [[1, 1, 1], [2, 0.4, 0.5]], 0);
    }
  }
  function outroEvent(ev, w) {
    if (ev.kind === 'padChord') {
      pad(w, 146.83, 5.3, 0.06, 'sawtooth', 600); pad(w, 220.0, 5.3, 0.045, 'sawtooth', 650);
      pad(w, 293.66, 5.3, 0.045, 'triangle', 900); pad(w, 369.99, 5.3, 0.034, 'triangle', 1000);
    } else if (ev.kind === 'padSmall') {
      pad(w, 110.0, 1.5, 0.045, 'sine', 420); pad(w, 146.83, 1.5, 0.04, 'triangle', 500);
    } else if (ev.kind === 'note') {
      const f = midiToFreq([62, 66, 69, 71, 74, 78][Math.min(5, Math.max(0, ev.deg))]);
      pluck(w, f, 2.0, 0.15, { pan: 0.12 });
      bell(w, f, 1.9, 0.055, [[1, 1, 1], [2.0, 0.4, 0.6], [2.76, 0.28, 0.45]], -0.12);
    } else if (ev.kind === 'chime') {
      bell(w, 1174.66, 2.2, 0.06, [[1, 1, 1], [2.0, 0.4, 0.55], [2.76, 0.25, 0.4]], 0.2);
      bell(w + 0.12, 1479.98, 2.0, 0.045, [[1, 1, 1], [2.0, 0.35, 0.5]], -0.2);
    }
  }

  /* ------------------------------------------------------------- scheduler */
  function update(filmT) {
    if (!enabled || !ctx) return;
    if (filmT < lastT - 0.06 || filmT > lastT + 0.45) resync(filmT);
    lastT = filmT;
    const horizon = filmT + LOOK;
    if (horizon <= cursor) return;
    const now = ctx.currentTime;
    const at = (ts) => now + Math.max(0, ts - filmT);
    // opening gong
    if (0.03 >= cursor - 1e-6 && 0.03 < horizon - 1e-6) titleGong(at(0.03));
    // frame-crossing woodblock + bell
    for (let b = 0; b < BOUNDS.length; b++) {
      const B = BOUNDS[b];
      if (B >= cursor - 1e-6 && B < horizon - 1e-6) frameHit(at(B), b);
    }
    // per-world steps
    for (let i = 0; i < N_WORLDS; i++) {
      const s = worldStart(i);
      let k0 = Math.ceil((cursor - s) / STEP - 1e-7);
      if (k0 < 0) k0 = 0;
      for (let k = k0; k < 32; k++) {
        const ts = s + k * STEP;
        if (ts >= horizon - 1e-6) break;
        worldNote(i, k, at(ts));
      }
    }
    // pixel coin blips + 1UP
    for (const ct of COIN_T) {
      const ts = PIX_T0 + ct;
      if (ts >= cursor - 1e-6 && ts < horizon - 1e-6) coinBlip(at(ts), Math.round(ct * 100));
    }
    const pt = PIX_T0 + PC_T;
    if (pt >= cursor - 1e-6 && pt < horizon - 1e-6) oneUp(at(pt));
    // gallery outro
    for (const ev of OUTRO) {
      if (ev.t >= cursor - 1e-6 && ev.t < horizon - 1e-6) outroEvent(ev, at(ev.t));
    }
    cursor = horizon;
  }

  async function enable(filmT) {
    if (!ctx) { if (!initCtx()) return false; }
    try { await ctx.resume(); } catch (e) {}
    enabled = true;
    resync(filmT);
    return true;
  }
  function disable() { enabled = false; killBus(0.06); }
  function pause() { if (enabled) killBus(0.04); }
  function resume(filmT) { if (enabled) resync(filmT); }
  function isEnabled() { return enabled; }

  /* -------------------------------------------- offline render for the video */
  async function renderOfflineBuffer(sr = 48000) {
    const durSec = TOTAL + 2.0;
    const OAC = window.OfflineAudioContext || window.webkitOfflineAudioContext;
    if (!OAC) throw new Error('OfflineAudioContext unavailable');
    const off = new OAC(2, Math.ceil(sr * durSec), sr);
    const saved = { ctx, master, comp, conv, noiseBuf, bus, enabled };
    ctx = off; enabled = false; bus = null;
    master = ctx.createGain(); master.gain.value = 0.82;
    comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -15; comp.knee.value = 16; comp.ratio.value = 5; comp.attack.value = 0.004; comp.release.value = 0.22;
    master.connect(comp); comp.connect(ctx.destination);
    // generated reverb impulse
    const len = Math.floor(sr * 2.6), imp = ctx.createBuffer(2, len, sr);
    for (let ch = 0; ch < 2; ch++) {
      const d = imp.getChannelData(ch); let lp = 0;
      for (let i = 0; i < len; i++) { const t = i / len; lp = lp * 0.62 + (Math.random() * 2 - 1) * 0.38; d[i] = lp * Math.pow(1 - t, 2.4) * (i < 600 ? i / 600 : 1); }
    }
    conv = ctx.createConvolver(); conv.buffer = imp;
    const rg = ctx.createGain(); rg.gain.value = 0.85; conv.connect(rg); rg.connect(master);
    noiseBuf = ctx.createBuffer(1, sr * 2, sr);
    const nd = noiseBuf.getChannelData(0); for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1;
    bus = ctx.createGain(); bus.gain.value = 1; bus.connect(master);
    const send = ctx.createGain(); send.gain.value = 0.34; bus.connect(send); send.connect(conv);

    // absolute-time schedule of the complete score
    titleGong(0.03);
    for (let b = 0; b < BOUNDS.length; b++) frameHit(BOUNDS[b], b);
    for (let i = 0; i < N_WORLDS; i++) for (let k = 0; k < 32; k++) worldNote(i, k, worldStart(i) + k * STEP);
    for (const ct of COIN_T) coinBlip(PIX_T0 + ct, Math.round(ct * 100));
    oneUp(PIX_T0 + PC_T);
    for (const ev of OUTRO) outroEvent(ev, ev.t);

    const rendered = await off.startRendering();
    ctx = saved.ctx; master = saved.master; comp = saved.comp; conv = saved.conv; noiseBuf = saved.noiseBuf; bus = saved.bus; enabled = saved.enabled;
    return rendered;
  }

  function bufferToWavBase64(ab, targetPeak = 0.92) {
    const ch0 = ab.getChannelData(0), ch1 = ab.numberOfChannels > 1 ? ab.getChannelData(1) : ch0;
    const n = ab.length, sr = ab.sampleRate;
    let peak = 0;
    for (let i = 0; i < n; i++) { const a = Math.abs(ch0[i]), b = Math.abs(ch1[i]); if (a > peak) peak = a; if (b > peak) peak = b; }
    const gain = peak > 0.0001 ? targetPeak / peak : 1;
    const buf = new ArrayBuffer(44 + n * 4), dv = new DataView(buf);
    const wr = (off, s) => { for (let i = 0; i < s.length; i++) dv.setUint8(off + i, s.charCodeAt(i)); };
    wr(0, 'RIFF'); dv.setUint32(4, 36 + n * 4, true); wr(8, 'WAVE'); wr(12, 'fmt '); dv.setUint32(16, 16, true);
    dv.setUint16(20, 1, true); dv.setUint16(22, 2, true); dv.setUint32(24, sr, true); dv.setUint32(28, sr * 4, true);
    dv.setUint16(32, 4, true); dv.setUint16(34, 16, true); wr(36, 'data'); dv.setUint32(40, n * 4, true);
    let off = 44;
    for (let i = 0; i < n; i++) {
      let l = Math.max(-1, Math.min(1, ch0[i] * gain)), r = Math.max(-1, Math.min(1, ch1[i] * gain));
      dv.setInt16(off, l < 0 ? l * 32768 : l * 32767, true); off += 2;
      dv.setInt16(off, r < 0 ? r * 32768 : r * 32767, true); off += 2;
    }
    const bytes = new Uint8Array(buf); let bin = '';
    const chunk = 0x8000;
    for (let i = 0; i < bytes.length; i += chunk) bin += String.fromCharCode.apply(null, bytes.subarray(i, i + chunk));
    return { base64: btoa(bin), peak, rms: Math.sqrt((() => { let s = 0; for (let i = 0; i < n; i++) { s += ch0[i] * ch0[i] + ch1[i] * ch1[i]; } return s / (2 * n); })()), seconds: n / sr, sampleRate: sr };
  }

  return { enable, disable, pause, resume, update, isEnabled, renderOfflineBuffer, bufferToWavBase64 };
})();
