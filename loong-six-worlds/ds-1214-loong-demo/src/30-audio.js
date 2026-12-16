/* =====================================================================
   Web Audio — one pentatonic motif, re-instrumented in every world, and
   a woodblock + bell at every frame border. All sounds are synthesised
   here; there are no sample files.
   ===================================================================== */
const AUD = {
  ctx: null, master: null, input: null, comp: null, noise: null,
  events: [], next: 0, active: new Set(), ready: false
};
const AUD_LOOK = 0.36;
const AUD_MASTER = 2.2;

const AUD_PENTA = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24, 26];
const AUD_MOTIF = [0, 3, 2, 1, 0, 2, 4, 3, 2, 1, 0, 2, 3, 5, 4, 2, 1, 0, 2, 3, 4, 5, 4, 2];
const AUD_D2 = 73.4162, AUD_D3 = 146.8324, AUD_D4 = 293.6648;

function audFreq(base, degree) {
  return base * Math.pow(2, AUD_PENTA[degree % AUD_PENTA.length] / 12);
}

function buildAudioEvents() {
  const ev = [];
  const add = (t, inst, f, dur, vol) => {
    if (t >= 0 && t < DURATION + 0.05) ev.push({ t, inst, f, dur, vol });
  };
  // --- title -----------------------------------------------------------
  add(0.05, 'pad', AUD_D3, 0.92, .028);
  add(0.05, 'bell', AUD_D4, 0.9, .048);
  add(0.33, 'stone', audFreq(AUD_D4, 3), 0.8, .036);
  add(0.62, 'stone', audFreq(AUD_D4, 5), 0.9, .03);

  // --- world 1: Han stone chimes and a low drum ------------------------
  for (let n = 0; n < 14; n++) {
    const t = 1.32 + n * 0.42;
    add(t, 'stone', audFreq(AUD_D4, AUD_MOTIF[n % AUD_MOTIF.length]), 0.95, .072);
    if (n % 4 === 0) add(t, 'drum', AUD_D2, 0.5, .082);
  }
  // --- world 2: guqin in a wide low register ---------------------------
  add(8.15, 'pad', AUD_D3 * .5, 6.3, .034);
  add(8.15, 'pad', AUD_D3 * .75, 6.3, .018);
  for (let n = 0; n < 12; n++) {
    add(8.34 + n * 0.54, 'guqin', audFreq(AUD_D3, AUD_MOTIF[n % AUD_MOTIF.length]), 1.9, .060);
  }
  // --- world 3: bright paper plucks at a twelve-frame pulse ------------
  for (let n = 0; n < 19; n++) {
    const t = 15.32 + n * 0.333;
    add(t, 'paper', audFreq(AUD_D4, AUD_MOTIF[n % AUD_MOTIF.length]), 0.24, .050);
    if (n % 2 === 0) add(t + .02, 'snip', 0, 0.045, .022);
  }
  // --- world 4: mechanical saws, ticks and thumps ----------------------
  for (let n = 0; n < 22; n++) {
    const t = 22.28 + n * 0.28;
    add(t, 'mech', audFreq(AUD_D3, AUD_MOTIF[n % AUD_MOTIF.length]), 0.34, .056);
    add(t + .14, 'tick', 0, 0.04, .016);
    if (n % 8 === 0) add(t, 'drum', 55, 0.42, .06);
  }
  // --- world 5: wide cyber leads with echoes and a sub-bass ------------
  add(29.1, 'pad', AUD_D3, 6.5, .024);
  add(29.1, 'pad', audFreq(AUD_D3, 3), 6.5, .015);
  for (let n = 0; n < 18; n++) {
    const t = 29.34 + n * 0.37;
    const f = audFreq(AUD_D4, AUD_MOTIF[n % AUD_MOTIF.length]);
    add(t, 'cyber', f, .75, .038);
    add(t + .37, 'cyber', f, .75, .016);
    add(t + .74, 'cyber', f, .75, .008);
    if (n % 4 === 0) add(t, 'cyberbass', AUD_D2, .9, .078);
    if (n % 4 === 2) add(t, 'cyberbass', 110, .9, .058);
  }
  // --- world 6: chiptune lead, triangle bass, rapid arpeggio -----------
  for (let n = 0; n < 24; n++) {
    const t = 36.14 + n * 0.25;
    const f = audFreq(AUD_D4, AUD_MOTIF[n % AUD_MOTIF.length]);
    add(t, 'pixellead', f, .17, .045);
    if (n % 2 === 0) add(t, 'pixelbass', n % 4 === 0 ? AUD_D3 : 110, .2, .065);
    if (n % 4 === 2) add(t + .125, 'pixellead', f * 2, .09, .016);
  }
  // --- gallery: a final quiet chord and a slow guqin phrase ------------
  add(43.65, 'pad', AUD_D3, 5.2, .036);
  add(43.65, 'pad', audFreq(AUD_D3, 3), 5.2, .022);
  add(43.65, 'pad', AUD_D4, 5.2, .014);
  add(44.2, 'guqin', audFreq(AUD_D4, 0), 1.8, .034);
  add(45.5, 'guqin', audFreq(AUD_D4, 3), 1.8, .034);
  add(46.8, 'guqin', audFreq(AUD_D4, 2), 1.8, .03);
  add(48.0, 'guqin', audFreq(AUD_D4, 0), 1.8, .03);

  // --- a woodblock and a bell on every frame crossing -------------------
  BOUNDS.forEach((b, i) => {
    add(b, 'woodblock', 0, 0.16, i === 0 || i === BOUNDS.length - 1 ? .080 : .066);
    add(b, 'bell', i === 0 || i === BOUNDS.length - 1 ? 110 : AUD_D3, 1.75, i === 0 || i === BOUNDS.length - 1 ? .060 : .040);
  });
  ev.sort((a, b) => a.t - b.t);
  AUD.events = ev;
}

/* ---------- synthesis helpers ----------------------------------------- */
function audEnv(param, when, attack, decay, peak) {
  const t = Math.max(when, AUD.ctx.currentTime + .002);
  param.setValueAtTime(Math.max(0.0001, 0.0001), t);
  param.exponentialRampToValueAtTime(Math.max(0.0002, peak), t + attack);
  param.exponentialRampToValueAtTime(0.0001, t + attack + Math.max(.02, decay));
}

function audAdd(source) {
  AUD.active.add(source);
  source.onended = () => AUD.active.delete(source);
}

function audOsc(type, f, when, stop, dest, gainValue, opt = {}) {
  const c = AUD.ctx;
  const o = c.createOscillator();
  o.type = type;
  o.frequency.setValueAtTime(Math.max(1, f), when);
  if (opt.endFreq) {
    o.frequency.exponentialRampToValueAtTime(Math.max(1, opt.endFreq), when + (opt.glide || .14));
  }
  if (opt.detune) o.detune.value = opt.detune;
  const g = c.createGain();
  g.gain.value = gainValue;
  o.connect(g); g.connect(dest);
  o.start(when); o.stop(stop);
  audAdd(o);
  return o;
}

function audNoise(when, dur, vol, type, freq, q) {
  const c = AUD.ctx;
  const src = c.createBufferSource();
  src.buffer = AUD.noise;
  const filt = c.createBiquadFilter();
  filt.type = type; filt.frequency.value = freq; filt.Q.value = q;
  const g = c.createGain();
  audEnv(g.gain, when, .003, dur, vol);
  src.connect(filt); filt.connect(g); g.connect(AUD.input);
  src.start(when); src.stop(when + dur + .08);
  audAdd(src);
}

function audFilter(type, freq, q, dest, when, cutoffTo, sweep) {
  const c = AUD.ctx;
  const f = c.createBiquadFilter();
  f.type = type; f.frequency.setValueAtTime(freq, when); f.Q.value = q;
  if (cutoffTo) {
    f.frequency.exponentialRampToValueAtTime(cutoffTo, when + (sweep || .2));
  }
  f.connect(dest);
  return f;
}

/* ---------- instruments ----------------------------------------------- */
function audVoiceStone(e, when) {
  const c = AUD.ctx;
  const main = c.createGain(); main.connect(AUD.input);
  audEnv(main.gain, when, .004, Math.max(.32, e.dur), e.vol);
  audOsc('sine', e.f, when, when + e.dur + .16, main, .78);
  audOsc('sine', e.f * 2.756, when, when + e.dur + .16, main, .21);
  audOsc('triangle', e.f * 2.02, when, when + e.dur + .16, main, .10);
  audNoise(when, .04, e.vol * .36, 'bandpass', 3600, 2.2);
}

function audVoiceDrum(e, when) {
  const c = AUD.ctx;
  const main = c.createGain(); main.connect(AUD.input);
  audEnv(main.gain, when, .003, Math.max(.2, e.dur * .8), e.vol);
  audOsc('sine', e.f * 1.6, when, when + e.dur + .2, main, .95, { endFreq: e.f, glide: .16 });
  audOsc('triangle', e.f, when, when + e.dur + .2, main, .22);
  audNoise(when, .12, e.vol * .25, 'lowpass', 180, .8);
}

function audVoiceGuqin(e, when) {
  const c = AUD.ctx;
  const main = c.createGain(); main.connect(AUD.input);
  audEnv(main.gain, when, .012, Math.max(.5, e.dur), e.vol);
  const filt = audFilter('lowpass', 1250, .8, main, when);
  audOsc('triangle', e.f * 1.008, when, when + e.dur + .2, filt, .54, { endFreq: e.f, glide: .09 });
  audOsc('sine', e.f * 2, when, when + e.dur + .2, filt, .15);
  audOsc('sine', e.f * .5, when, when + e.dur + .2, filt, .28);
  audNoise(when, .035, e.vol * .22, 'bandpass', 1450, 1.4);
}

function audVoicePaper(e, when) {
  const c = AUD.ctx;
  const main = c.createGain(); main.connect(AUD.input);
  audEnv(main.gain, when, .0018, Math.max(.12, e.dur), e.vol);
  const filt = audFilter('highpass', 330, .6, main, when);
  audOsc('square', e.f, when, when + e.dur + .08, filt, .30);
  audOsc('triangle', e.f, when, when + e.dur + .08, filt, .76);
  audOsc('triangle', e.f * 2, when, when + e.dur + .08, filt, .20);
  audNoise(when + .005, .03, e.vol * .55, 'bandpass', 2700, 2.2);
}

function audVoiceMech(e, when) {
  const c = AUD.ctx;
  const main = c.createGain(); main.connect(AUD.input);
  audEnv(main.gain, when, .004, Math.max(.2, e.dur), e.vol);
  const filt = audFilter('lowpass', 1500, 4.2, main, when);
  audOsc('sawtooth', e.f, when, when + e.dur + .1, filt, .40);
  audOsc('square', e.f * .5, when, when + e.dur + .1, filt, .27);
  audOsc('square', e.f * 1.005, when, when + e.dur + .1, filt, .13);
  audNoise(when, .035, e.vol * .45, 'bandpass', 2400, 2.4);
}

function audVoiceCyber(e, when) {
  const c = AUD.ctx;
  const main = c.createGain(); main.connect(AUD.input);
  audEnv(main.gain, when, .008, Math.max(.3, e.dur), e.vol);
  const filt = audFilter('lowpass', 480, 3.0, main, when, 2600, .16);
  audOsc('sawtooth', e.f * 1.005, when, when + e.dur + .2, filt, .34);
  audOsc('sawtooth', e.f * .995, when, when + e.dur + .2, filt, .34);
  audOsc('square', e.f * .5, when, when + e.dur + .2, filt, .16);
}

function audVoiceCyberbass(e, when) {
  const c = AUD.ctx;
  const main = c.createGain(); main.connect(AUD.input);
  audEnv(main.gain, when, .008, Math.max(.3, e.dur), e.vol);
  const filt = audFilter('lowpass', 420, 1.3, main, when);
  audOsc('sine', e.f, when, when + e.dur + .2, filt, .92);
  audOsc('triangle', e.f * 2, when, when + e.dur + .2, filt, .20);
  audOsc('sawtooth', e.f, when, when + e.dur + .1, filt, .08, { detune: 5 });
}

function audVoicePixelLead(e, when) {
  const c = AUD.ctx;
  const main = c.createGain(); main.connect(AUD.input);
  audEnv(main.gain, when, .0015, Math.max(.1, e.dur), e.vol);
  const filt = audFilter('highpass', 210, .7, main, when);
  audOsc('square', e.f, when, when + e.dur + .04, filt, .62);
  audOsc('triangle', e.f * 1.5, when, when + e.dur + .04, filt, .14);
  audOsc('triangle', e.f * 2, when, when + e.dur + .04, filt, .08);
}

function audVoicePixelBass(e, when) {
  const c = AUD.ctx;
  const main = c.createGain(); main.connect(AUD.input);
  audEnv(main.gain, when, .003, Math.max(.12, e.dur), e.vol);
  const filt = audFilter('lowpass', 700, 1.2, main, when);
  audOsc('triangle', e.f, when, when + e.dur + .06, filt, .92);
  audOsc('square', e.f * .5, when, when + e.dur + .06, filt, .18);
}

function audVoiceBell(e, when) {
  const c = AUD.ctx;
  const ratios = [0.5, 1, 1.2, 1.5, 2.01, 2.76];
  const amps = [.28, .44, .24, .17, .10, .07];
  for (let i = 0; i < ratios.length; i++) {
    const g = c.createGain(); g.connect(AUD.input);
    audEnv(g.gain, when + i * .004, .003, e.dur * (1 - i * .10), e.vol * amps[i]);
    audOsc('sine', e.f * ratios[i], when + i * .004, when + e.dur + .25, g, .95);
  }
  audNoise(when, .045, e.vol * .7, 'bandpass', 1900, 2.0);
}

function audVoiceWoodblock(e, when) {
  const c = AUD.ctx;
  for (const [f, amp, dur] of [[920, .75, .075], [1380, .42, .06], [2240, .18, .035]]) {
    const g = c.createGain(); g.connect(AUD.input);
    audEnv(g.gain, when, .0015, dur, e.vol * amp);
    audOsc('sine', f, when, when + dur + .06, g, .95);
  }
  audNoise(when, .025, e.vol * .8, 'highpass', 2000, .8);
}

function audVoicePad(e, when) {
  const c = AUD.ctx;
  const g = c.createGain(); g.connect(AUD.input);
  const peak = e.vol;
  g.gain.setValueAtTime(0.0001, when);
  g.gain.linearRampToValueAtTime(peak, when + .65);
  g.gain.setValueAtTime(peak, when + Math.max(.8, e.dur - .6));
  g.gain.exponentialRampToValueAtTime(0.0001, when + e.dur + .5);
  audOsc('sine', e.f, when, when + e.dur + .55, g, .55);
  audOsc('triangle', e.f * 1.002, when, when + e.dur + .55, g, .25);
  audOsc('sine', e.f * 2, when, when + e.dur + .55, g, .10);
}

function audVoiceTick(e, when) {
  audNoise(when, .035, e.vol, 'bandpass', 3300, 1.8);
}
function audVoiceSnip(e, when) {
  audNoise(when, .04, e.vol, 'highpass', 2400, .8);
}

const AUD_VOICES = {
  stone: audVoiceStone,
  drum: audVoiceDrum,
  guqin: audVoiceGuqin,
  paper: audVoicePaper,
  snip: audVoiceSnip,
  mech: audVoiceMech,
  tick: audVoiceTick,
  cyber: audVoiceCyber,
  cyberbass: audVoiceCyberbass,
  pixellead: audVoicePixelLead,
  pixelbass: audVoicePixelBass,
  bell: audVoiceBell,
  woodblock: audVoiceWoodblock,
  pad: audVoicePad
};

/* ---------- scheduler -------------------------------------------------- */
function audLowerBound(t) {
  let lo = 0, hi = AUD.events.length;
  while (lo < hi) {
    const m = (lo + hi) >> 1;
    if (AUD.events[m].t < t) lo = m + 1; else hi = m;
  }
  return lo;
}

function audCancel() {
  for (const n of AUD.active) {
    try { n.stop(0); } catch (e) {}
  }
  AUD.active.clear();
}

function initAudio() {
  const Ctx = window.AudioContext || window.webkitAudioContext;
  if (!Ctx) return false;
  if (!AUD.events.length) buildAudioEvents();
  const c = new Ctx();
  AUD.ctx = c;
  AUD.input = c.createGain(); AUD.input.gain.value = 1;
  AUD.comp = c.createDynamicsCompressor();
  AUD.comp.threshold.value = -18; AUD.comp.knee.value = 18;
  AUD.comp.ratio.value = 4; AUD.comp.attack.value = .005; AUD.comp.release.value = .22;
  AUD.master = c.createGain(); AUD.master.gain.value = 0;
  AUD.input.connect(AUD.comp);
  AUD.comp.connect(AUD.master);
  AUD.master.connect(c.destination);
  // a small filtered echo send, so the room is never completely dry
  const send = c.createGain(); send.gain.value = .10;
  const delay = c.createDelay(1.2); delay.delayTime.value = .37;
  const fb = c.createGain(); fb.gain.value = .20;
  const ef = c.createBiquadFilter(); ef.type = 'lowpass'; ef.frequency.value = 1700;
  AUD.input.connect(send); send.connect(delay); delay.connect(ef);
  ef.connect(fb); fb.connect(delay); ef.connect(AUD.comp);
  // one second of deterministic white noise for chimes, clicks and snips
  const len = Math.floor(c.sampleRate * 1.0);
  const buf = c.createBuffer(1, len, c.sampleRate);
  const dat = buf.getChannelData(0);
  const rr = rnd(12345);
  for (let i = 0; i < len; i++) dat[i] = rr() * 2 - 1;
  AUD.noise = buf;
  AUD.ready = true;
  return true;
}

function audioSync(t) {
  if (!AUD.ready) return;
  audCancel();
  AUD.next = audLowerBound(Math.max(0, t + .015));
  if (S.sound && S.playing && AUD.ctx.state === 'running') audSchedule();
}

function audSchedule() {
  if (!AUD.ready || !S.sound || !S.playing) return;
  const c = AUD.ctx;
  if (c.state !== 'running') return;
  const now = c.currentTime;
  while (AUD.next < AUD.events.length) {
    const ev = AUD.events[AUD.next];
    if (ev.t < S.t - .06) { AUD.next++; continue; }
    if (ev.t > S.t + AUD_LOOK) break;
    const when = Math.max(now + .01, now + (ev.t - S.t));
    const voice = AUD_VOICES[ev.inst];
    if (voice) {
      try { voice(ev, when); } catch (err) { console.warn('audio voice', ev.inst, err); }
    }
    AUD.next++;
  }
}

async function setSound(on) {
  if (on) {
    if (!AUD.ready && !initAudio()) return false;
    const c = AUD.ctx;
    const now = c.currentTime;
    AUD.master.gain.cancelScheduledValues(now);
    AUD.master.gain.setTargetAtTime(AUD_MASTER, now, .04);
    audioSync(S.t);
    if (S.playing) {
      try { await c.resume(); } catch (e) {}
      audSchedule();
    }
  } else if (AUD.ready) {
    const c = AUD.ctx;
    const now = c.currentTime;
    AUD.master.gain.cancelScheduledValues(now);
    AUD.master.gain.setTargetAtTime(0, now, .025);
    audCancel();
    try { await c.suspend(); } catch (e) {}
  }
  return true;
}

function audioPause() {
  if (AUD.ready && AUD.ctx.state === 'running') {
    try { AUD.ctx.suspend(); } catch (e) {}
  }
}
function audioResume() {
  if (AUD.ready && S.sound) {
    AUD.ctx.resume().then(() => audSchedule()).catch(() => {});
  }
}
