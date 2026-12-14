
/* ===================== 配乐：Web Audio 现场合成 ===================== */
const BELL = [1, 2.41, 4.17, 6.2];

function makeNoiseBuffer(ac, sec) {
  const n = Math.floor(ac.sampleRate * sec);
  const buf = ac.createBuffer(1, n, ac.sampleRate);
  const d = buf.getChannelData(0);
  const rnd = mulberry32(17);
  for (let i = 0; i < n; i++) d[i] = rnd() * 2 - 1;
  return buf;
}

function buildScore() {
  const ev = [];
  const roots = [130.81, 146.83, 164.81, 174.61, 196.0, 220.0];
  const penta = [0, 3, 5, 7, 10];
  const melody = [0, 2, 3, 1, 4, 3, 2, 0, 1, 3];
  ev.push({ t: 0.04, k: 'bell', f: 392, g: .18 });
  ev.push({ t: 0.04, k: 'wood', g: .12 });
  for (let i = 0; i < NW; i++) {
    const st = TITLE + i * DUR;
    if (i > 0) {
      ev.push({ t: st, k: 'bell', f: roots[i] * 2, g: .22 });
      ev.push({ t: st, k: 'wood', g: .16 });
    }
    for (let n = 0; n < 8; n++) {
      const t = st + 0.22 + n * 0.86;
      const deg = melody[(n + i * 2) % melody.length];
      const semi = penta[deg % 5] + (deg >= 5 ? 12 : 0);
      ev.push({ t, k: 'note', w: i, f: roots[i] * Math.pow(2, semi / 12), dur: .8, g: .1 });
    }
    // 世界内部的小鼓点
    for (let n = 0; n < 4; n++) {
      if (i % 2 === 0) ev.push({ t: st + 1.4 + n * 1.7, k: 'wood', g: .07 });
    }
  }
  ev.push({ t: WORLDS_END, k: 'bell', f: 523.25, g: .2 });
  ev.push({ t: WORLDS_END + .35, k: 'bell', f: 659.25, g: .16 });
  ev.sort((a, b) => a.t - b.t);
  return ev;
}
const SCORE = buildScore();

function playEvent(ac, dest, e, when) {
  const t = when;
  if (e.k === 'bell') {
    BELL.forEach((mul, i) => {
      const o = ac.createOscillator(), g = ac.createGain();
      o.type = 'sine';
      o.frequency.value = e.f * mul;
      const peak = (e.g || .18) * (i === 0 ? 1 : .42 / (i + 1));
      const dur = 2.2 / (1 + i * .5);
      g.gain.setValueAtTime(0, t);
      g.gain.linearRampToValueAtTime(peak, t + .006);
      g.gain.exponentialRampToValueAtTime(.0001, t + dur);
      o.connect(g); g.connect(dest);
      o.start(t); o.stop(t + dur + .05);
    });
    return;
  }
  if (e.k === 'wood') {
    const nb = ac.createBufferSource();
    if (!ac.__noise) ac.__noise = makeNoiseBuffer(ac, 1);
    nb.buffer = ac.__noise;
    const bp = ac.createBiquadFilter();
    bp.type = 'bandpass'; bp.frequency.value = 1450; bp.Q.value = 2.4;
    const g = ac.createGain();
    g.gain.setValueAtTime(e.g || .1, t);
    g.gain.exponentialRampToValueAtTime(.0001, t + .07);
    nb.connect(bp); bp.connect(g); g.connect(dest);
    nb.start(t); nb.stop(t + .09);
    return;
  }
  const w = e.w, f = e.f, dur = e.dur || .6, g0 = e.g || .1;
  const mk = (type, freq, gain, atk, dec, det, filt) => {
    const o = ac.createOscillator(), g = ac.createGain();
    o.type = type;
    o.frequency.value = freq;
    if (det) o.detune.value = det;
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(gain, t + atk);
    g.gain.exponentialRampToValueAtTime(.0001, t + atk + dec);
    let node = o;
    if (filt) {
      const fl = ac.createBiquadFilter();
      fl.type = 'lowpass';
      fl.frequency.value = filt;
      o.connect(fl); node = fl;
    }
    node.connect(g); g.connect(dest);
    o.start(t); o.stop(t + atk + dec + .05);
  };
  if (w === 0) {
    mk('triangle', f, g0 * 1.2, .01, .5);
    mk('sine', f * 2, g0 * .4, .02, .3);
    const nb = ac.createBufferSource();
    if (!ac.__noise) ac.__noise = makeNoiseBuffer(ac, 1);
    nb.buffer = ac.__noise;
    const bp = ac.createBiquadFilter();
    bp.type = 'bandpass'; bp.frequency.value = f * 3; bp.Q.value = 1.2;
    const g = ac.createGain();
    g.gain.setValueAtTime(g0 * .5, t);
    g.gain.exponentialRampToValueAtTime(.0001, t + .28);
    nb.connect(bp); bp.connect(g); g.connect(dest);
    nb.start(t); nb.stop(t + .3);
  } else if (w === 1) {
    mk('sine', f, g0 * 1.1, .18, 1.4);
    mk('sine', f * 2.005, g0 * .18, .3, 1.2);
    mk('triangle', f * .5, g0 * .3, .25, 1.6, 0, 700);
  } else if (w === 2) {
    mk('triangle', f, g0 * 1.3, .004, .32);
    mk('square', f * 2, g0 * .18, .004, .18, 0, 2600);
  } else if (w === 3) {
    mk('sawtooth', f, g0 * .9, .006, .24, 0, 620);
    mk('square', f * 3.02, g0 * .16, .004, .06, 0, 3200);
    mk('sine', f * .5, g0 * .5, .01, .5);
  } else if (w === 4) {
    mk('sawtooth', f, g0 * .55, .06, .7, -7, 1400);
    mk('sawtooth', f, g0 * .55, .06, .7, 8, 1400);
    mk('sine', f * 4, g0 * .1, .1, .4);
  } else {
    mk('square', f, g0 * .9, .003, .17);
    mk('square', f * 2, g0 * .25, .003, .1);
    mk('triangle', f * .5, g0 * .35, .003, .22);
  }
}

const AUDIO = {
  ac: null, master: null, enabled: false, started: false,
  ensure() {
    if (!this.ac) {
      const AC = window.AudioContext || window.webkitAudioContext;
      this.ac = new AC();
      this.master = this.ac.createGain();
      this.master.gain.value = 1.3;
      this.master.connect(this.ac.destination);
    }
    return this.ac;
  },
  schedule(fromT) {
    const ac = this.ensure();
    const now = ac.currentTime + .08;
    this.stopAll();
    this.master = ac.createGain();
    this.master.gain.value = 1.3;
    this.master.connect(ac.destination);
    for (const e of SCORE) {
      if (e.t < fromT - .02) continue;
      const when = now + (e.t - fromT);
      if (when > ac.currentTime + 90) break;
      playEvent(ac, this.master, e, when);
    }
    this.started = true;
  },
  stopAll() {
    if (this.master) {
      try { this.master.disconnect(); } catch (err) { }
    }
  },
  setEnabled(on) {
    this.enabled = on;
    if (on) {
      const ac = this.ensure();
      ac.resume();
      this.schedule(S.t);
    } else {
      this.stopAll();
    }
  },
  pause() { if (this.ac && this.enabled) this.ac.suspend(); },
  resume(t) { if (this.ac && this.enabled) { this.ac.resume(); this.schedule(t); } },
  seek(t) { if (this.ac && this.enabled) { this.ac.resume(); this.schedule(t); } }
};

function encodeWav(buf) {
  const ch = buf.numberOfChannels, len = buf.length, sr = buf.sampleRate;
  const data = new DataView(new ArrayBuffer(44 + len * ch * 2));
  const wstr = (o, s) => { for (let i = 0; i < s.length; i++) data.setUint8(o + i, s.charCodeAt(i)); };
  wstr(0, 'RIFF'); data.setUint32(4, 36 + len * ch * 2, true); wstr(8, 'WAVE');
  wstr(12, 'fmt '); data.setUint32(16, 16, true); data.setUint16(20, 1, true);
  data.setUint16(22, ch, true); data.setUint32(24, sr, true);
  data.setUint32(28, sr * ch * 2, true); data.setUint16(32, ch * 2, true); data.setUint16(34, 16, true);
  wstr(36, 'data'); data.setUint32(40, len * ch * 2, true);
  const chans = [];
  for (let c = 0; c < ch; c++) chans.push(buf.getChannelData(c));
  let o = 44;
  for (let i = 0; i < len; i++) {
    for (let c = 0; c < ch; c++) {
      let v = Math.max(-1, Math.min(1, chans[c][i]));
      data.setInt16(o, v < 0 ? v * 0x8000 : v * 0x7fff, true);
      o += 2;
    }
  }
  let bin = '';
  const bytes = new Uint8Array(data.buffer);
  const chunk = 0x8000;
  for (let i = 0; i < bytes.length; i += chunk) {
    bin += String.fromCharCode.apply(null, bytes.subarray(i, i + chunk));
  }
  return btoa(bin);
}

async function renderScoreWav() {
  const sr = 44100, dur = TOTAL + .8;
  const ac = new OfflineAudioContext(2, Math.ceil(sr * dur), sr);
  const m = ac.createGain();
  m.gain.value = 1.3;
  m.connect(ac.destination);
  for (const e of SCORE) playEvent(ac, m, e, e.t);
  const buf = await ac.startRendering();
  return encodeWav(buf);
}
window.__renderAudio = renderScoreWav;
