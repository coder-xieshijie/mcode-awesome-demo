// The three music loops and the night ambience.
//
// Loops are rendered "twice through" (see loopTrack): the event list plays into a buffer twice as long with
// all effect state carried across, and the second pass is kept. Reverb, echo and ringing notes that run past
// the end of the loop are therefore already sounding at the start, exactly as on the second time round, and
// every loop length is a whole number of samples at a tempo that divides it exactly.
import { SR, TAU, hz, makeRng, tone, note, noise, filter, perc, sweep, echo, reverb, softLimit, dcBlock, add, normalize, normalizeRms, rmsOf, gainToDb } from "./dsp.mjs";

// Chord tones (arps, pads) and bass roots, voiced so the common tones stay put from chord to chord.
const CH = {
  Am: { bass: "A2", tones: ["A3", "C4", "E4", "A4"] },
  F: { bass: "F2", tones: ["A3", "C4", "F4", "A4"] },
  C: { bass: "C3", tones: ["G3", "C4", "E4", "G4"] },
  G: { bass: "G2", tones: ["G3", "B3", "D4", "G4"] },
  Dm: { bass: "D3", tones: ["A3", "D4", "F4", "A4"] },
  Em: { bass: "E2", tones: ["G3", "B3", "E4", "G4"] },
};

/** Play the events twice into a buffer twice as long, then hand back the whole thing. */
function loopTrack(N, play) {
  const two = new Float32Array(N * 2);
  play(two, 0);
  play(two, N / SR);
  return two;
}

/** Mix a track into the master and report its RMS (dBFS) for the balance printout. */
function place(master, track, stems, name, gain = 1) {
  add(master, track, gain);
  stems[name] = gainToDb(rmsOf(track));
}

/** Sum tracks into a bus and put the bus through the reverb. */
function wetBus(N, tracks, opts) {
  const bus = new Float32Array(N * 2);
  for (const t of tracks) add(bus, t);
  return reverb(bus, opts);
}

// ── title: calm night, A minor, 72 BPM, 16 bars ──────────────────────────────

export function music_title() {
  const BPM = 72, BARS = 16, BEATS = BARS * 4, N = BEATS * ((SR * 60) / BPM); // 2,352,000 samples = 53.333 s
  const beat = 60 / BPM, sec = (b) => Math.round((b * N) / BEATS) / SR;
  const chords = ["Am", "Am", "F", "F", "C", "C", "G", "G", "Am", "Am", "F", "F", "Dm", "Dm", "Em", "Em"];
  // Sparse pentatonic melody: [beat, note]. Long notes are left to ring.
  const MEL = [
    [0, "E5"], [1.5, "D5"], [2, "C5"], [3.5, "A4"],
    [9, "C5"], [10, "A4"], [11, "G4"], [12, "A4"],
    [16, "G5"], [17.5, "E5"], [18, "D5"], [19, "E5"], [20, "G4"],
    [24, "D5"], [26, "B4"], [27, "D5"], [28, "G4"],
    [32, "E5"], [33, "A5"], [35, "G5"], [36, "E5"], [37, "C5"],
    [40, "A4"], [41.5, "C5"], [42, "F5"], [44, "E5"], [45, "C5"],
    [48, "D5"], [49.5, "F5"], [50, "E5"], [51, "D5"], [52, "A4"],
    [56, "E5"], [58, "B4"], [59, "G4"], [60, "E4"],
  ];
  const STARS = [[3, "E6"], [11, "A6"], [19, "G6"], [30, "C7"], [38, "E6"], [46, "A6"], [54, "D7"], [61, "B6"]];
  const stems = {};

  const bass = loopTrack(N, (o, t0) => {
    for (let bar = 0; bar < BARS; bar++)
      note(o, { at: t0 + sec(bar * 4), hold: 3.6 * beat, freq: hz(CH[chords[bar]].bass), shape: "tri", gain: 0.5, a: 0.1, d: 0.5, s: 0.8, r: 0.5 });
  });
  const pulse = loopTrack(N, (o, t0) => {
    for (let bar = 0; bar < BARS; bar++) tone(o, { at: t0 + sec(bar * 4), dur: 0.6, freq: sweep(72, 44, 0.05), env: perc(0.16, 0.012), gain: 0.3 });
  });
  const pad = loopTrack(N, (o, t0) => {
    for (let k = 0; k < BARS / 2; k++)
      for (const n of CH[chords[k * 2]].tones.slice(0, 3))
        note(o, { at: t0 + sec(k * 8), hold: 7.4 * beat, freq: hz(n), shape: "tri", gain: 0.09, a: 1.0, d: 1.0, s: 0.85, r: 1.6 });
  });
  const pluck = loopTrack(N, (o, t0) => {
    for (const [b, n] of MEL) {
      tone(o, { at: t0 + sec(b), dur: 1.6, freq: hz(n), shape: "tri", env: perc(0.5, 0.004), gain: 0.5 });
      tone(o, { at: t0 + sec(b), dur: 0.5, freq: hz(n), shape: "pulse", duty: 0.5, env: perc(0.07, 0.003), gain: 0.1 });
    }
  });
  filter(pluck, "lp", 3000);
  echo(pluck, beat * 0.75, 0.35, 0.3);
  const stars = loopTrack(N, (o, t0) => {
    for (const [b, n] of STARS) tone(o, { at: t0 + sec(b), dur: 2.5, freq: hz(n), env: perc(0.55, 0.01), gain: 0.08 });
  });

  const master = new Float32Array(N * 2);
  place(master, bass, stems, "bass");
  place(master, pulse, stems, "pulse");
  place(master, wetBus(N, [pad, pluck, stars], { mix: 0.3, feedback: 0.82, damp: 0.4 }), stems, "pad+pluck+stars");
  dcBlock(master);
  return { audio: normalize(master.subarray(N), -10), stems };
}

// ── battle: steady, A minor, ~104 BPM, 32 bars ───────────────────────────────

export function music_battle() {
  const BARS = 32, BEATS = BARS * 4, SPB = 25456, N = BEATS * SPB; // 3,258,368 samples = 73.886 s, 103.9 BPM
  const beat = SPB / SR, sec = (b) => Math.round((b * N) / BEATS) / SR;
  const A = ["Am", "F", "C", "G", "Am", "F", "C", "G"], B = ["F", "G", "Am", "Am", "F", "G", "Am", "G"];
  const chords = [...A, ...B, ...A, ...B];
  const section = (bar) => Math.floor(bar / 8); // 0 A, 1 B, 2 A', 3 C
  // Lead: [beat, note, length in beats]. Chord tones on the beats, passing notes only on off-beats.
  const LEAD = [
    [0, "A4", 1], [1, "C5", 1], [2, "E5", 1.5], [3.5, "D5", 0.5], [4, "C5", 2], [6, "A4", 2],
    [8, "E5", 1], [9, "G5", 1], [10, "E5", 1.5], [11.5, "D5", 0.5], [12, "D5", 2], [14, "B4", 2],
    [16, "A5", 1.5], [17.5, "G5", 0.5], [18, "E5", 1], [19, "C5", 1], [20, "A4", 1], [21, "C5", 1], [22, "F5", 2],
    [24, "E5", 1], [25, "G5", 1], [26, "C6", 2], [28, "D5", 1], [29, "G5", 1], [30, "D5", 2],
    [32, "F5", 1.5], [33.5, "E5", 0.5], [34, "C5", 2], [36, "D5", 1.5], [37.5, "B4", 0.5], [38, "G4", 2],
    [41, "A4", 1], [42, "C5", 1], [43, "E5", 1], [44, "A5", 3],
    [48, "C5", 1], [49, "A4", 1], [50, "C5", 1], [51, "F5", 1], [52, "G5", 1.5], [53.5, "D5", 0.5], [54, "B4", 2],
    [56, "C5", 1], [57, "E5", 1], [58, "A5", 2], [60, "G5", 2], [62, "D5", 1], [63, "B4", 1],
    [64, "E5", 0.5], [64.5, "A5", 1], [65.5, "G5", 0.5], [66, "E5", 2], [68, "F5", 1], [69, "C5", 1], [70, "A4", 2],
    [72, "G5", 0.5], [72.5, "E5", 1], [73.5, "C5", 0.5], [74, "E5", 2], [76, "D5", 1], [77, "B4", 1], [78, "D5", 2],
    [80, "A5", 1.5], [81.5, "G5", 0.5], [82, "E5", 1], [83, "C5", 1], [84, "A4", 1], [85, "C5", 1], [86, "F5", 1], [87, "A5", 1],
    [88, "G5", 2], [90, "E5", 1], [91, "C5", 1], [92, "D5", 2], [94, "G5", 2],
    [96, "A5", 2], [98, "F5", 2], [100, "G5", 2], [102, "D5", 2], [104, "E5", 1], [105, "C5", 1], [106, "A4", 2],
    [108, "C5", 1], [109, "E5", 1], [110, "A5", 2], [112, "A5", 1.5], [113.5, "G5", 0.5], [114, "F5", 2],
    [116, "G5", 1.5], [117.5, "D5", 0.5], [118, "B4", 2], [120, "A4", 1], [121, "C5", 1], [122, "E5", 1], [123, "A5", 1],
    [124, "G5", 2], [126, "D5", 2],
  ];
  const ARP = [0, 2, 1, 2, 3, 2, 1, 2];
  const stems = {};

  const bass = loopTrack(N, (o, t0) => {
    for (let bar = 0; bar < BARS; bar++) {
      const r = hz(CH[chords[bar]].bass);
      [r, r, r, r * 1.5].forEach((f, i) => {
        const at = t0 + sec(bar * 4 + i), hold = 0.8 * beat;
        note(o, { at, hold, freq: f, shape: "tri", gain: 0.55, a: 0.006, d: 0.12, s: 0.85, r: 0.07 });
        note(o, { at, hold, freq: f, shape: "pulse", duty: 0.5, gain: 0.07, a: 0.006, d: 0.1, s: 0.6, r: 0.07 });
      });
    }
  });
  filter(bass, "lp", 900);
  const arp = loopTrack(N, (o, t0) => {
    for (let bar = 0; bar < BARS; bar++)
      for (let i = 0; i < 8; i++)
        note(o, { at: t0 + sec(bar * 4 + i * 0.5), hold: 0.3 * beat, freq: hz(CH[chords[bar]].tones[ARP[i]]), shape: "pulse", duty: 0.5, gain: 0.14, a: 0.004, d: 0.06, s: 0.5, r: 0.05 });
  });
  filter(arp, "lp", 2000);
  const lead = loopTrack(N, (o, t0) => {
    for (const [b, n, len] of LEAD)
      note(o, { at: t0 + sec(b), hold: len * beat * 0.95, freq: hz(n), shape: "pulse", duty: 0.5, gain: 0.2, a: 0.012, d: 0.1, s: 0.8, r: 0.09, vib: { rate: 5.5, depth: 0.005 } });
  });
  filter(lead, "lp", 2800);
  echo(lead, beat * 0.5, 0.3, 0.2);
  const pad = loopTrack(N, (o, t0) => {
    for (let bar = 0; bar < BARS; bar++) {
      if (section(bar) === 0) continue; // the pad joins from the B section
      for (const n of CH[chords[bar]].tones.slice(0, 3))
        note(o, { at: t0 + sec(bar * 4), hold: 3.7 * beat, freq: hz(n), shape: "tri", gain: 0.07, a: 0.25, d: 0.4, s: 0.8, r: 0.3 });
    }
  });
  const kick = loopTrack(N, (o, t0) => {
    for (let bar = 0; bar < BARS; bar++)
      for (const b of section(bar) === 2 ? [0, 2, 3.5] : [0, 2])
        tone(o, { at: t0 + sec(bar * 4 + b), dur: 0.3, freq: sweep(120, 46, 0.035), env: perc(0.11, 0.003), gain: 0.5 });
  });
  const hat = loopTrack(N, (o, t0) => {
    let k = 0;
    for (let bar = 0; bar < BARS; bar++)
      for (let i = 0; i < 8; i++, k++)
        noise(o, { at: t0 + sec(bar * 4 + i * 0.5), dur: 0.07, seed: 1000 + k, hp: 7000, env: perc(0.016, 0.001), gain: i % 2 ? 0.13 : 0.08 });
  });

  const master = new Float32Array(N * 2);
  place(master, bass, stems, "bass");
  place(master, arp, stems, "arp");
  place(master, kick, stems, "kick");
  place(master, hat, stems, "hat");
  place(master, wetBus(N, [lead, pad], { mix: 0.2, feedback: 0.78, damp: 0.4 }), stems, "lead+pad");
  softLimit(master, 0.75);
  dcBlock(master);
  return { audio: normalize(master.subarray(N), -8), stems };
}

// ── boss: same key, faster, 128 BPM, 28 bars ─────────────────────────────────

export function music_boss() {
  const BPM = 128, BARS = 28, BEATS = BARS * 4, N = Math.round((BEATS * SR * 60) / BPM); // 2,315,250 samples = 52.5 s
  const beat = 60 / BPM, sec = (b) => Math.round((b * N) / BEATS) / SR;
  const A = ["Am", "Am", "F", "G"], B = ["Dm", "Am", "Dm", "Am", "F", "G", "Am", "G"];
  const chords = [...A, ...A, ...A, ...B, ...A, ...A]; // intro 4 bars, A 8, B 8, A' 8
  const section = (bar) => (bar < 4 ? 0 : bar < 12 ? 1 : bar < 20 ? 2 : 3); // intro, A, B, A'
  // Lead (enters after the 4-bar intro): mostly quavers, climbing higher than the battle theme.
  const LEAD = [
    [16, "A5", 0.5], [16.5, "A5", 0.5], [17, "E5", 0.5], [17.5, "A5", 0.5], [18, "C6", 1], [19, "G5", 0.5], [19.5, "A5", 0.5],
    [20, "E5", 1], [21, "A5", 1], [22, "G5", 1], [23, "E5", 1],
    [24, "F5", 0.5], [24.5, "F5", 0.5], [25, "C5", 0.5], [25.5, "F5", 0.5], [26, "A5", 1], [27, "G5", 0.5], [27.5, "F5", 0.5],
    [28, "G5", 1], [29, "D5", 1], [30, "G5", 1], [31, "B5", 1],
    [32, "A5", 0.5], [32.5, "A5", 0.5], [33, "E5", 0.5], [33.5, "A5", 0.5], [34, "C6", 1], [35, "E6", 1],
    [36, "D6", 1], [37, "C6", 1], [38, "A5", 2],
    [40, "C6", 1], [41, "A5", 1], [42, "F5", 1], [43, "A5", 1], [44, "B5", 1], [45, "G5", 1], [46, "D5", 2],
    [48, "D5", 0.5], [48.5, "F5", 0.5], [49, "A5", 1], [50, "D6", 2], [52, "C6", 1], [53, "A5", 1], [54, "E5", 2],
    [56, "D5", 0.5], [56.5, "F5", 0.5], [57, "A5", 1], [58, "D6", 1], [59, "F6", 1], [60, "E6", 2], [62, "C6", 1], [63, "A5", 1],
    [64, "A5", 1], [65, "C6", 1], [66, "F6", 2], [68, "G6", 1], [69, "D6", 1], [70, "B5", 2],
    [72, "A5", 0.5], [72.5, "C6", 0.5], [73, "E6", 1], [74, "A5", 1], [75, "C6", 1], [76, "B5", 1], [77, "D6", 1], [78, "G5", 2],
    [80, "A5", 0.5], [80.5, "A5", 0.5], [81, "E5", 0.5], [81.5, "A5", 0.5], [82, "C6", 1], [83, "G5", 0.5], [83.5, "A5", 0.5],
    [84, "E5", 1], [85, "A5", 1], [86, "C6", 1], [87, "E6", 1],
    [88, "F5", 0.5], [88.5, "F5", 0.5], [89, "C5", 0.5], [89.5, "F5", 0.5], [90, "A5", 1], [91, "G5", 0.5], [91.5, "F5", 0.5],
    [92, "G5", 1], [93, "B5", 1], [94, "D6", 2],
    [96, "A5", 0.5], [96.5, "A5", 0.5], [97, "E5", 0.5], [97.5, "A5", 0.5], [98, "C6", 1], [99, "E6", 1],
    [100, "D6", 1], [101, "C6", 1], [102, "A5", 1], [103, "E5", 1],
    [104, "F5", 1], [105, "A5", 1], [106, "C6", 1], [107, "A5", 1], [108, "G5", 1], [109, "B5", 1], [110, "D6", 2],
  ];
  const BASS = [0, 0, 12, 0, 0, 0, 12, 7]; // semitones above the root: driving quavers
  const ARP = [0, 1, 2, 1, 3, 1, 2, 1, 0, 1, 2, 1, 3, 1, 2, 1]; // semiquavers
  const stems = {};

  const bass = loopTrack(N, (o, t0) => {
    for (let bar = 0; bar < BARS; bar++) {
      const r = hz(CH[chords[bar]].bass);
      for (let i = 0; i < 8; i++)
        note(o, { at: t0 + sec(bar * 4 + i * 0.5), hold: 0.42 * beat, freq: r * 2 ** (BASS[i] / 12), shape: "tri", gain: 0.55, a: 0.005, d: 0.08, s: 0.85, r: 0.05 });
    }
  });
  filter(bass, "lp", 1100);
  const arp = loopTrack(N, (o, t0) => {
    for (let bar = 0; bar < BARS; bar++) {
      const tones = CH[chords[bar]].tones;
      for (let i = 0; i < 16; i++)
        note(o, { at: t0 + sec(bar * 4 + i * 0.25), hold: 0.14 * beat, freq: hz(tones[ARP[i]]), shape: "pulse", duty: 0.25, gain: 0.1, a: 0.003, d: 0.04, s: 0.5, r: 0.03 });
    }
  });
  filter(arp, "lp", 2200);
  const lead = loopTrack(N, (o, t0) => {
    for (const [b, n, len] of LEAD)
      note(o, { at: t0 + sec(b), hold: len * beat * 0.92, freq: hz(n), shape: "pulse", duty: 0.5, gain: 0.2, a: 0.008, d: 0.08, s: 0.8, r: 0.06, vib: { rate: 6, depth: 0.005 } });
  });
  filter(lead, "lp", 3200);
  echo(lead, beat * 0.5, 0.25, 0.18);
  const drone = loopTrack(N, (o, t0) => {
    for (let bar = 0; bar < BARS; bar++)
      for (const n of [CH[chords[bar]].bass, CH[chords[bar]].tones[1]])
        note(o, { at: t0 + sec(bar * 4), hold: 3.7 * beat, freq: hz(n), shape: "tri", gain: 0.11, a: 0.2, d: 0.4, s: 0.85, r: 0.25 });
  });
  const kick = loopTrack(N, (o, t0) => {
    for (let bar = 0; bar < BARS; bar++)
      for (let i = 0; i < 4; i++) tone(o, { at: t0 + sec(bar * 4 + i), dur: 0.28, freq: sweep(125, 46, 0.03), env: perc(0.1, 0.003), gain: 0.5 });
  });
  const snare = loopTrack(N, (o, t0) => {
    for (let bar = 0; bar < BARS; bar++)
      for (const b of [1, 3]) {
        noise(o, { at: t0 + sec(bar * 4 + b), dur: 0.2, seed: 2000 + bar * 2 + b, bp: 1900, q: 0.9, env: perc(0.06, 0.002), gain: 0.4 });
        tone(o, { at: t0 + sec(bar * 4 + b), dur: 0.12, freq: 190, shape: "tri", env: perc(0.035, 0.002), gain: 0.2 });
      }
  });
  const hat = loopTrack(N, (o, t0) => {
    let k = 0;
    for (let bar = 0; bar < BARS; bar++)
      for (let i = 0; i < 8; i++, k++) {
        noise(o, { at: t0 + sec(bar * 4 + i * 0.5), dur: 0.07, seed: 3000 + k, hp: 7000, env: perc(0.016, 0.001), gain: i % 2 ? 0.13 : 0.07 });
        if (section(bar) === 3) // ghost semiquavers in the last section
          noise(o, { at: t0 + sec(bar * 4 + i * 0.5 + 0.25), dur: 0.05, seed: 4000 + k, hp: 8000, env: perc(0.01, 0.001), gain: 0.04 });
      }
  });

  const master = new Float32Array(N * 2);
  place(master, bass, stems, "bass");
  place(master, arp, stems, "arp");
  place(master, kick, stems, "kick");
  place(master, snare, stems, "snare");
  place(master, hat, stems, "hat");
  place(master, wetBus(N, [lead, drone], { mix: 0.2, feedback: 0.78, damp: 0.4 }), stems, "lead+drone");
  softLimit(master, 0.75);
  dcBlock(master);
  return { audio: normalize(master.subarray(N), -8), stems };
}

// ── ambience: 20 s of night ──────────────────────────────────────────────────

export function amb_night() {
  const N = 20 * SR, wind = new Float32Array(N * 2), rand = makeRng(7);
  // Wind: brown-ish noise through a low-pass, swelling twice per loop (the swell is periodic over N, and
  // the noise and filter run on through the second pass, so the loop point carries no seam).
  let b = 0;
  for (let i = 0; i < wind.length; i++) {
    b = 0.996 * b + 0.06 * (rand() * 2 - 1);
    wind[i] = b * (0.65 + 0.35 * Math.sin((TAU * 2 * i) / N + 1));
  }
  filter(wind, "lp", 420);
  filter(wind, "hp", 70);
  normalizeRms(wind, -46);

  // Crickets: three "individuals", each a train of short high sine pulses, at their own pitch and rate.
  const crickets = loopTrack(N, (o, t0) => {
    const voices = [
      { f: 4300, every: 0.62, pulses: 3, pulse: 0.013, gap: 0.019, gain: 1.0, phase: 0.1, seed: 11 },
      { f: 4750, every: 1.05, pulses: 4, pulse: 0.011, gap: 0.016, gain: 0.7, phase: 0.45, seed: 12 },
      { f: 5050, every: 1.9, pulses: 2, pulse: 0.02, gap: 0.03, gain: 0.5, phase: 1.3, seed: 13 },
    ];
    for (const v of voices) {
      const r = makeRng(v.seed), len = v.pulse + 0.01;
      for (let t = v.phase; t < N / SR; t += v.every * (0.9 + 0.2 * r())) {
        const f = v.f * (0.99 + 0.02 * r());
        for (let p = 0; p < v.pulses; p++)
          tone(o, { at: t0 + t + p * (v.pulse + v.gap), dur: len, freq: f, env: (x) => Math.sin(Math.PI * Math.min(1, x / len)) ** 2, gain: v.gain * (0.8 + 0.2 * r()) });
      }
    }
  });
  reverb(crickets, { mix: 0.25, feedback: 0.7, damp: 0.3 });
  normalize(crickets, -19);

  const two = new Float32Array(N * 2);
  add(two, wind);
  add(two, crickets);
  return { audio: normalize(two.subarray(N), -18), stems: { wind: gainToDb(rmsOf(wind)), crickets: gainToDb(rmsOf(crickets)) } };
}

export const MUSIC = {
  music_title: { samples: 2352000, render: music_title },
  music_battle: { samples: 3258368, render: music_battle },
  music_boss: { samples: 2315250, render: music_boss },
};

export const AMBIENCE = { amb_night: { samples: 20 * SR, render: amb_night } };
