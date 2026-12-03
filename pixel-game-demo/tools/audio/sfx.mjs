// Every sound effect, one function each. Each returns a mono Float32Array at its final level
// (DC-free, faded at both ends, peak-normalised), ready for encodeWav().
import { TAU, buffer, hz, makeRng, tone, note, noise, filter, perc, adsr, swell, sweep, glide, softLimit, dcBlock, fadeEdges, normalize } from "./dsp.mjs";

/** Common last steps: remove DC, fade the edges so nothing clicks, set the peak level. */
function finish(o, peakDb, fadeIn = 0.003, fadeOut = 0.012) {
  dcBlock(o);
  fadeEdges(o, fadeIn, fadeOut);
  return normalize(o, peakDb);
}

// ── interface ────────────────────────────────────────────────────────────────

export function ui_hover() {
  const o = buffer(0.05);
  tone(o, { dur: 0.05, freq: hz("A6"), shape: "tri", env: perc(0.008), gain: 1 });
  tone(o, { dur: 0.05, freq: hz("E7"), env: perc(0.005), gain: 0.3 });
  return finish(o, -8);
}

export function ui_click() {
  const o = buffer(0.08);
  tone(o, { dur: 0.08, freq: sweep(920, 640, 0.02), shape: "pulse", duty: 0.5, env: perc(0.014), gain: 0.8 });
  tone(o, { dur: 0.08, freq: sweep(1840, 1280, 0.02), env: perc(0.008), gain: 0.25 });
  filter(o, "lp", 3200);
  return finish(o, -7);
}

/** Two soft blips, one function for the rising pair (confirm) and one for the falling pair (back). */
function twoNote(len, pair, peakDb) {
  const o = buffer(len);
  pair.forEach(([at, n], i) => {
    const dur = i === 0 ? 0.15 : len - at;
    tone(o, { at, dur, freq: hz(n), shape: "pulse", duty: 0.5, env: perc(0.045), gain: 0.7 });
    tone(o, { at, dur, freq: hz(n) / 2, shape: "tri", env: perc(0.05), gain: 0.3 });
  });
  filter(o, "lp", 3600);
  return finish(o, peakDb);
}

export function ui_confirm() {
  return twoNote(0.25, [[0, "E5"], [0.1, "A5"]], -6);
}

export function ui_back() {
  return twoNote(0.2, [[0, "A5"], [0.085, "E5"]], -7);
}

export function ui_error() {
  const o = buffer(0.25);
  for (const [at, n] of [[0, "C3"], [0.12, "A2"]]) {
    const env = adsr(0.085, { a: 0.004, d: 0.02, s: 0.8, r: 0.025 });
    tone(o, { at, dur: 0.11, freq: hz(n), shape: "pulse", duty: 0.25, env, gain: 0.6 });
    tone(o, { at, dur: 0.11, freq: hz(n) * 1.012, shape: "saw", env, gain: 0.3 });
  }
  filter(o, "lp", 1500);
  return finish(o, -6);
}

// ── towers ───────────────────────────────────────────────────────────────────

export function place_tower() {
  const o = buffer(0.35);
  tone(o, { dur: 0.3, freq: sweep(190, 82, 0.045), env: perc(0.07, 0.003), gain: 1 }); // thunk
  noise(o, { dur: 0.08, seed: 11, bp: 650, q: 1.4, env: perc(0.018, 0.001), gain: 0.7 }); // wood knock
  ["C7", "E7", "G7"].forEach((n, i) => tone(o, { at: 0.1 + i * 0.05, dur: 0.2, freq: hz(n), env: perc(0.035, 0.003), gain: 0.1 }));
  return finish(o, -5);
}

export function upgrade() {
  const o = buffer(0.6);
  ["C5", "E5", "G5", "C6", "E6"].forEach((n, i) => {
    const at = i * 0.075, last = i === 4, dur = last ? 0.3 : 0.16;
    tone(o, { at, dur, freq: hz(n), shape: "pulse", duty: 0.5, env: perc(last ? 0.12 : 0.06), gain: 0.5 });
    tone(o, { at, dur, freq: hz(n) * 2, env: perc(0.04), gain: 0.12 });
  });
  tone(o, { at: 0.3, dur: 0.3, freq: hz("G6"), env: perc(0.1, 0.02), gain: 0.12 });
  filter(o, "lp", 4200);
  return finish(o, -5);
}

export function sell() {
  const o = buffer(0.35);
  [["B6", "E7"], ["D7", "G7"], ["E7", "A7"]].forEach(([a, b], i) => {
    const at = i * 0.075;
    tone(o, { at, dur: 0.18, freq: hz(a), env: perc(0.03, 0.001), gain: 0.5 });
    tone(o, { at, dur: 0.18, freq: hz(b), env: perc(0.02, 0.001), gain: 0.3 });
    noise(o, { at, dur: 0.01, seed: 21 + i, hp: 5000, env: perc(0.003, 0.0005), gain: 0.2 });
  });
  return finish(o, -6);
}

// ── shooting ─────────────────────────────────────────────────────────────────

/** Played constantly: quiet and soft. */
export function shoot_arrow() {
  const o = buffer(0.15);
  noise(o, { dur: 0.15, seed: 31, bp: glide(900, 2600, 0.08), q: 1.2, env: (t) => Math.min(1, t / 0.012) * Math.exp(-t / 0.04), gain: 1 });
  tone(o, { dur: 0.1, freq: sweep(520, 300, 0.03), shape: "tri", env: perc(0.025), gain: 0.3 });
  return finish(o, -12);
}

export function shoot_cannon() {
  const o = buffer(0.3);
  tone(o, { dur: 0.3, freq: sweep(150, 48, 0.05), env: perc(0.09, 0.003), gain: 1 });
  noise(o, { dur: 0.25, seed: 41, lp: sweep(900, 200, 0.06), env: perc(0.05, 0.002), gain: 0.6 });
  softLimit(o, 0.7);
  return finish(o, -5);
}

export function explosion_small() {
  const o = buffer(0.5);
  noise(o, { dur: 0.5, seed: 51, lp: sweep(3500, 180, 0.12), lp2: true, env: perc(0.13, 0.004), gain: 1 });
  tone(o, { dur: 0.45, freq: sweep(95, 40, 0.08), env: perc(0.12, 0.003), gain: 0.7 });
  softLimit(o, 0.6);
  return finish(o, -4);
}

export function explosion_big() {
  const o = buffer(1.0);
  noise(o, { dur: 1.0, seed: 52, lp: sweep(2800, 90, 0.3), lp2: true, env: perc(0.3, 0.005), gain: 1 });
  tone(o, { dur: 0.9, freq: sweep(75, 30, 0.15), env: perc(0.28, 0.004), gain: 0.8 });
  // Rumble: very low noise with a slow wobble on its level.
  noise(o, { dur: 1.0, seed: 53, lp: 150, env: (t) => Math.min(1, t / 0.02) * Math.exp(-t / 0.4) * (0.55 + 0.45 * Math.sin(TAU * 7 * t + 2 * Math.sin(TAU * 1.7 * t))), gain: 0.6 });
  softLimit(o, 0.6);
  return finish(o, -3.5);
}

// ── frost ────────────────────────────────────────────────────────────────────

export function frost_pulse() {
  const o = buffer(0.6);
  ["G6", "C7", "D7", "G7", "C8"].forEach((n, i) => {
    for (const det of [0.9985, 1.0015]) // slight detune so the cluster shimmers
      tone(o, { dur: 0.6, freq: hz(n) * det, env: perc(0.2 - i * 0.02, 0.03), gain: 0.16 / (1 + i * 0.25) });
  });
  noise(o, { dur: 0.5, seed: 61, bp: 6500, q: 2, env: perc(0.14, 0.05), gain: 0.1 });
  return finish(o, -7);
}

export function freeze() {
  const o = buffer(0.4);
  noise(o, { dur: 0.05, seed: 71, bp: 2800, q: 1, env: perc(0.006, 0.001), gain: 0.9 }); // crack
  tone(o, { dur: 0.1, freq: sweep(180, 90, 0.02), env: perc(0.03, 0.002), gain: 0.5 });
  ["C7", "E7", "G7", "A7", "C8", "E8"].forEach((n, i) => tone(o, { at: 0.012 + i * 0.028, dur: 0.25, freq: hz(n), env: perc(0.05, 0.002), gain: 0.28 - i * 0.02 }));
  return finish(o, -6);
}

export function shatter() {
  const o = buffer(0.5), rand = makeRng(81);
  noise(o, { dur: 0.2, seed: 82, bp: 5000, q: 0.8, env: perc(0.06, 0.002), gain: 0.5 });
  noise(o, { dur: 0.08, seed: 83, lp: 1200, env: perc(0.02, 0.001), gain: 0.4 });
  for (let i = 0; i < 22; i++) {
    const at = 0.3 * rand() ** 1.6; // shards: dense at first, thinning out
    tone(o, { at, dur: 0.2, freq: 2400 + 4600 * rand(), env: perc(0.02 + 0.04 * rand(), 0.001), gain: (0.1 + 0.2 * rand()) * (1 - at / 0.4) });
  }
  return finish(o, -6);
}

// ── tesla / arcane / holy ────────────────────────────────────────────────────

export function zap() {
  const o = buffer(0.2), rand = makeRng(91);
  const steps = Array.from({ length: 50 }, () => 1500 + 3500 * rand()); // band jumps every 4 ms
  noise(o, { dur: 0.2, seed: 92, bp: (t) => steps[Math.min(steps.length - 1, Math.floor(t / 0.004))], q: 2.5, env: perc(0.05, 0.001), gain: 1 });
  tone(o, { dur: 0.2, freq: 120, shape: "saw", env: (t) => perc(0.06, 0.002)(t) * (Math.sin(TAU * 60 * t) > 0 ? 1 : 0.25), gain: 0.5 });
  filter(o, "lp", 6000);
  return finish(o, -6);
}

export function arcane_shot() {
  const o = buffer(0.25), warble = (n) => (t) => hz(n) * (1 + 0.05 * Math.sin(TAU * 8 * t));
  const env = (t) => Math.min(1, t / 0.03) * Math.exp(-t / 0.11);
  tone(o, { dur: 0.25, freq: warble("E5"), env, gain: 0.8 });
  tone(o, { dur: 0.25, freq: warble("B5"), env, gain: 0.35 });
  tone(o, { dur: 0.25, freq: warble("E6"), env, gain: 0.15 });
  return finish(o, -7);
}

export function arcane_hit() {
  const o = buffer(0.3), vib = (t) => 1 + 0.03 * Math.sin(TAU * 11 * t), env = perc(0.09, 0.004);
  tone(o, { dur: 0.3, freq: (t) => sweep(880, 392, 0.1)(t) * vib(t), env, gain: 0.8 });
  tone(o, { dur: 0.3, freq: (t) => sweep(1320, 587, 0.1)(t) * vib(t), env, gain: 0.3 });
  noise(o, { dur: 0.15, seed: 101, bp: 1600, q: 1.5, env: perc(0.035, 0.002), gain: 0.3 });
  return finish(o, -6);
}

export function shrine_buff() {
  const o = buffer(0.7), env = swell(0.7, 1.3);
  ["C4", "E4", "G4", "C5"].forEach((n, i) => {
    tone(o, { dur: 0.7, freq: hz(n), shape: "tri", env, gain: 0.5 - i * 0.05 });
    tone(o, { dur: 0.7, freq: hz(n), env, gain: 0.3 });
  });
  tone(o, { at: 0.3, dur: 0.35, freq: hz("G6"), env: perc(0.09, 0.02), gain: 0.1 });
  filter(o, "lp", 3000);
  return finish(o, -6);
}

// ── hits and enemies ─────────────────────────────────────────────────────────

/** Played constantly: quiet and soft. */
export function hit() {
  const o = buffer(0.07);
  tone(o, { dur: 0.07, freq: sweep(240, 120, 0.012), env: perc(0.014, 0.002), gain: 1 });
  noise(o, { dur: 0.03, seed: 111, lp: 1800, env: perc(0.005, 0.001), gain: 0.4 });
  return finish(o, -14);
}

export function crit() {
  const o = buffer(0.3), scoop = (n) => (t) => hz(n) * (1 - 0.1 * Math.exp(-t / 0.012)); // quick scoop up into the note
  tone(o, { dur: 0.3, freq: scoop("E6"), shape: "pulse", duty: 0.25, env: perc(0.07, 0.002), gain: 0.5 });
  tone(o, { dur: 0.3, freq: scoop("B6"), shape: "pulse", duty: 0.25, env: perc(0.06, 0.002), gain: 0.35 });
  tone(o, { dur: 0.3, freq: scoop("E5"), shape: "tri", env: perc(0.08, 0.002), gain: 0.4 });
  noise(o, { dur: 0.03, seed: 121, hp: 4000, env: perc(0.005, 0.001), gain: 0.4 });
  filter(o, "lp", 6500);
  return finish(o, -5);
}

export function enemy_die() {
  const o = buffer(0.3);
  noise(o, { dur: 0.3, seed: 131, lp: sweep(3200, 350, 0.07), lp2: true, env: perc(0.07, 0.004), gain: 1 });
  tone(o, { dur: 0.2, freq: sweep(620, 260, 0.06), shape: "tri", env: perc(0.05, 0.003), gain: 0.5 });
  return finish(o, -7);
}

export function enemy_spawn() {
  const o = buffer(0.35), rise = (t) => Math.min(1, t / 0.31) ** 2.5; // reverse-swell shape
  noise(o, { dur: 0.35, seed: 141, lp: glide(180, 1100, 0.33), env: rise, gain: 0.8 });
  tone(o, { dur: 0.35, freq: glide(70, 105, 0.33), shape: "tri", env: rise, gain: 0.7 });
  filter(o, "lp", 1500);
  return finish(o, -6, 0.003, 0.03);
}

export function coin() {
  const o = buffer(0.2);
  [[0, "B5", 0.07, 0.03], [0.07, "E6", 0.13, 0.05]].forEach(([at, n, dur, tau]) => {
    tone(o, { at, dur, freq: hz(n), shape: "pulse", duty: 0.5, env: perc(tau), gain: 0.6 });
    tone(o, { at, dur, freq: hz(n) * 2, env: perc(tau * 0.7), gain: 0.2 });
  });
  filter(o, "lp", 4500);
  return finish(o, -7);
}

// ── waves, relics, levels ────────────────────────────────────────────────────

export function wave_start() {
  const o = buffer(1.0);
  for (const [at, n, hold] of [[0, "D4", 0.38], [0.44, "A4", 0.46]]) {
    const env = adsr(hold, { a: 0.045, d: 0.1, s: 0.8, r: 0.1 }), vib = (t) => 1 + 0.006 * Math.sin(TAU * 5 * t);
    tone(o, { at, dur: hold + 0.1, freq: (t) => hz(n) * vib(t), shape: "saw", env, gain: 0.5 });
    tone(o, { at, dur: hold + 0.1, freq: (t) => hz(n) * vib(t), shape: "tri", env, gain: 0.5 });
    tone(o, { at, dur: hold + 0.1, freq: hz(n) / 2, shape: "tri", env, gain: 0.3 });
  }
  filter(o, "lp", (t) => 700 + 900 * Math.min(1, t / 0.15) - 300 * Math.min(1, Math.max(0, t - 0.6) / 0.4)); // horn "brass"
  return finish(o, -5, 0.003, 0.03);
}

export function wave_clear() {
  const o = buffer(0.9);
  ["C5", "E5", "G5"].forEach((n, i) => tone(o, { at: i * 0.12, dur: 0.25, freq: hz(n), shape: "pulse", duty: 0.5, env: perc(0.09), gain: 0.5 }));
  const env = adsr(0.3, { a: 0.005, d: 0.1, s: 0.6, r: 0.22 });
  for (const n of ["C6", "G5", "E5", "C4"]) {
    const top = n === "C6";
    tone(o, { at: 0.36, dur: 0.54, freq: hz(n), shape: top ? "pulse" : "tri", duty: 0.5, env, gain: top ? 0.5 : 0.3 });
  }
  filter(o, "lp", 4000);
  return finish(o, -5);
}

export function relic_pick() {
  const o = buffer(0.8);
  ["A4", "C5", "E5", "G5", "A5", "C6", "E6"].forEach((n, i) => {
    const at = i * 0.085;
    tone(o, { at, dur: 0.8 - at, freq: hz(n), env: perc(0.16, 0.012), gain: 0.4 });
    tone(o, { at, dur: 0.8 - at, freq: hz(n) * 2, shape: "tri", env: perc(0.08, 0.012), gain: 0.12 });
  });
  noise(o, { dur: 0.7, seed: 151, bp: glide(4000, 8000, 0.6), q: 3, env: swell(0.7, 2), gain: 0.12 });
  return finish(o, -6);
}

export function level_up() {
  const o = buffer(0.6), env = adsr(0.22, { a: 0.005, d: 0.08, s: 0.7, r: 0.18 }), trem = (t) => 0.8 + 0.2 * Math.sin(TAU * 9 * t);
  for (const [at, n] of [[0, "G4"], [0.1, "C5"]]) tone(o, { at, dur: 0.14, freq: hz(n), shape: "pulse", duty: 0.5, env: perc(0.05), gain: 0.5 });
  for (const n of ["E5", "G5", "C6"]) tone(o, { at: 0.2, dur: 0.4, freq: hz(n), shape: "pulse", duty: 0.5, env: (t) => env(t) * trem(t), gain: 0.4 });
  tone(o, { at: 0.2, dur: 0.4, freq: hz("C4"), shape: "tri", env, gain: 0.4 });
  filter(o, "lp", 4200);
  return finish(o, -5);
}

// ── skills ───────────────────────────────────────────────────────────────────

export function skill_meteor() {
  const o = buffer(1.4), fall = glide(2600, 260, 1.0), rise = (t) => Math.min(1, t / 1.0) ** 1.5;
  tone(o, { dur: 1.0, freq: fall, env: rise, gain: 0.5 }); // falling whistle
  noise(o, { dur: 1.0, seed: 161, bp: fall, q: 3, env: rise, gain: 0.3 });
  noise(o, { at: 1.0, dur: 0.4, seed: 162, lp: sweep(3000, 120, 0.1), lp2: true, env: perc(0.13, 0.003), gain: 1 }); // impact
  tone(o, { at: 1.0, dur: 0.4, freq: sweep(90, 35, 0.08), env: perc(0.12, 0.003), gain: 0.9 });
  softLimit(o, 0.65);
  return finish(o, -3.5, 0.003, 0.04);
}

export function skill_frost() {
  const o = buffer(1.2), env = swell(1.2, 1.2);
  noise(o, { dur: 1.2, seed: 171, bp: (t) => 700 + 4300 * Math.sin(Math.PI * Math.min(1, t / 1.2)) ** 1.5, q: 1.2, env, gain: 1 });
  ["C7", "G7", "C8"].forEach((n, i) => tone(o, { dur: 1.2, freq: hz(n) * (1 + 0.002 * i), env: swell(1.2, 2), gain: 0.07 }));
  noise(o, { dur: 1.2, seed: 172, hp: 7000, env: swell(1.2, 3), gain: 0.06 });
  return finish(o, -5, 0.01, 0.06);
}

export function skill_storm() {
  const o = buffer(1.3), rand = makeRng(181);
  noise(o, { dur: 1.3, seed: 182, lp: sweep(280, 110, 0.5), lp2: true, env: (t) => perc(0.5, 0.03)(t) * (0.6 + 0.4 * Math.sin(TAU * 9 * t + 3 * Math.sin(TAU * 2.3 * t))), gain: 1.4 });
  tone(o, { dur: 0.9, freq: sweep(60, 34, 0.2), env: perc(0.3, 0.004), gain: 0.7 });
  noise(o, { at: 0.02, dur: 0.12, seed: 183, bp: 2000, q: 0.8, env: perc(0.03, 0.001), gain: 0.9 }); // first crack
  for (let i = 0; i < 8; i++) {
    const at = 0.06 + 0.55 * rand(); // crackles
    noise(o, { at, dur: 0.03, seed: 184 + i, hp: 2500, env: perc(0.004 + 0.008 * rand(), 0.0005), gain: 0.25 + 0.45 * rand() });
  }
  softLimit(o, 0.6);
  return finish(o, -3.5, 0.003, 0.05);
}

// ── fire, healing, boss, endings ──────────────────────────────────────────────

export function flame_lost() {
  const o = buffer(0.5);
  tone(o, { dur: 0.45, freq: sweep(170, 55, 0.09), env: perc(0.12, 0.006), gain: 1 }); // fwump
  noise(o, { dur: 0.2, seed: 191, lp: 500, env: perc(0.07, 0.004), gain: 0.5 });
  noise(o, { dur: 0.5, seed: 192, bp: 4500, q: 0.7, env: (t) => Math.min(1, t / 0.02) * Math.exp(-t / 0.16), gain: 0.3 }); // hiss
  return finish(o, -6);
}

export function heal() {
  const o = buffer(0.6);
  ["C5", "E5", "G5", "C6"].forEach((n, i) => {
    const at = i * 0.09, env = (t) => Math.min(1, t / 0.04) * Math.exp(-t / 0.2);
    tone(o, { at, dur: 0.6 - at, freq: hz(n), env, gain: 0.4 - i * 0.04 });
    tone(o, { at, dur: 0.6 - at, freq: hz(n) / 2, shape: "tri", env, gain: 0.15 });
  });
  filter(o, "lp", 3000);
  return finish(o, -7);
}

export function boss_roar() {
  const o = buffer(1.5);
  const pitch = (t) => 58 + 16 * Math.sin(Math.PI * Math.min(1, t / 1.3)) + 3 * Math.sin(TAU * 5.5 * t); // rise, then fall, with vibrato
  const env = adsr(0.95, { a: 0.14, d: 0.2, s: 0.85, r: 0.5 }), rough = (t) => 0.7 + 0.3 * Math.sin(TAU * 27 * t + 1.5 * Math.sin(TAU * 3.1 * t));
  tone(o, { dur: 1.45, freq: pitch, shape: "saw", env: (t) => env(t) * rough(t), gain: 0.8 });
  tone(o, { dur: 1.45, freq: (t) => pitch(t) * 1.5, shape: "saw", env: (t) => env(t) * rough(t), gain: 0.3 });
  noise(o, { dur: 1.45, seed: 202, bp: (t) => 320 + 260 * Math.sin(Math.PI * Math.min(1, t / 1.3)), q: 1.2, env: (t) => env(t) * rough(t), gain: 0.6 });
  tone(o, { dur: 1.45, freq: (t) => pitch(t) / 2, env, gain: 0.5 });
  filter(o, "lp", (t) => 500 + 500 * Math.sin(Math.PI * Math.min(1, t / 1.3)));
  softLimit(o, 0.6);
  return finish(o, -4, 0.01, 0.05);
}

/** G G G C, E G, C: the classic three-pickup fanfare, harmonised on the held notes. */
export function victory() {
  const o = buffer(3.5);
  const play = (at, n, hold, gain = 0.5) => note(o, { at, hold, freq: hz(n), shape: "pulse", duty: 0.5, gain, a: 0.008, d: 0.08, s: 0.75, r: 0.07 });
  play(0, "G4", 0.1);
  play(0.15, "G4", 0.1);
  play(0.3, "G4", 0.1);
  play(0.45, "C5", 0.5);
  play(0.45, "E4", 0.5, 0.3);
  play(1.05, "E5", 0.18);
  play(1.28, "G5", 0.18);
  for (const n of ["C6", "G5", "E5", "C5"]) play(1.52, n, 1.5, n === "C6" ? 0.5 : 0.3);
  for (const [at, n, hold] of [[0.45, "C3", 0.5], [1.05, "G2", 0.4], [1.52, "C3", 1.5]])
    note(o, { at, hold, freq: hz(n), shape: "tri", gain: 0.5, a: 0.01, d: 0.15, s: 0.7, r: 0.3 });
  for (const at of [0.45, 1.52]) tone(o, { at, dur: 0.5, freq: sweep(98, 65, 0.05), env: perc(0.18, 0.003), gain: 0.4 }); // timpani
  filter(o, "lp", 3800);
  return finish(o, -4, 0.003, 0.08);
}

/** A G F E over A, F, E: a slow fall that comes to rest on an open fifth. */
export function defeat() {
  const o = buffer(3.0);
  const lead = (at, n, hold) => {
    note(o, { at, hold, freq: hz(n), shape: "tri", gain: 0.6, a: 0.04, d: 0.2, s: 0.8, r: 0.3 });
    note(o, { at, hold, freq: hz(n), shape: "pulse", duty: 0.5, gain: 0.2, a: 0.04, d: 0.2, s: 0.8, r: 0.3 });
  };
  lead(0, "A4", 0.5);
  lead(0.6, "G4", 0.5);
  lead(1.2, "F4", 0.5);
  lead(1.8, "E4", 0.85);
  for (const [at, n, hold] of [[0, "A2", 1.1], [1.2, "F2", 0.5], [1.8, "E2", 0.85]])
    note(o, { at, hold, freq: hz(n), shape: "tri", gain: 0.5, a: 0.03, d: 0.3, s: 0.8, r: 0.3 });
  for (const n of ["B3", "E3"]) note(o, { at: 1.8, hold: 0.85, freq: hz(n), shape: "tri", gain: 0.2, a: 0.1, d: 0.3, s: 0.8, r: 0.3 });
  filter(o, "lp", 2000);
  return finish(o, -6, 0.003, 0.1);
}

// name -> target duration (s), target peak (dBFS) and renderer. Peaks sit in the -9..-3 dBFS window the
// game expects, except the two sounds that play constantly (arrow, hit), which are kept deliberately low.
export const SFX = {
  ui_hover: { dur: 0.05, peak: -8, render: ui_hover },
  ui_click: { dur: 0.08, peak: -7, render: ui_click },
  ui_confirm: { dur: 0.25, peak: -6, render: ui_confirm },
  ui_back: { dur: 0.2, peak: -7, render: ui_back },
  ui_error: { dur: 0.25, peak: -6, render: ui_error },
  place_tower: { dur: 0.35, peak: -5, render: place_tower },
  upgrade: { dur: 0.6, peak: -5, render: upgrade },
  sell: { dur: 0.35, peak: -6, render: sell },
  shoot_arrow: { dur: 0.15, peak: -12, render: shoot_arrow },
  shoot_cannon: { dur: 0.3, peak: -5, render: shoot_cannon },
  explosion_small: { dur: 0.5, peak: -4, render: explosion_small },
  explosion_big: { dur: 1.0, peak: -3.5, render: explosion_big },
  frost_pulse: { dur: 0.6, peak: -7, render: frost_pulse },
  freeze: { dur: 0.4, peak: -6, render: freeze },
  shatter: { dur: 0.5, peak: -6, render: shatter },
  zap: { dur: 0.2, peak: -6, render: zap },
  arcane_shot: { dur: 0.25, peak: -7, render: arcane_shot },
  arcane_hit: { dur: 0.3, peak: -6, render: arcane_hit },
  shrine_buff: { dur: 0.7, peak: -6, render: shrine_buff },
  hit: { dur: 0.07, peak: -14, render: hit },
  crit: { dur: 0.3, peak: -5, render: crit },
  enemy_die: { dur: 0.3, peak: -7, render: enemy_die },
  enemy_spawn: { dur: 0.35, peak: -6, render: enemy_spawn },
  coin: { dur: 0.2, peak: -7, render: coin },
  wave_start: { dur: 1.0, peak: -5, render: wave_start },
  wave_clear: { dur: 0.9, peak: -5, render: wave_clear },
  relic_pick: { dur: 0.8, peak: -6, render: relic_pick },
  level_up: { dur: 0.6, peak: -5, render: level_up },
  skill_meteor: { dur: 1.4, peak: -3.5, render: skill_meteor },
  skill_frost: { dur: 1.2, peak: -5, render: skill_frost },
  skill_storm: { dur: 1.3, peak: -3.5, render: skill_storm },
  flame_lost: { dur: 0.5, peak: -6, render: flame_lost },
  heal: { dur: 0.6, peak: -7, render: heal },
  boss_roar: { dur: 1.5, peak: -4, render: boss_roar },
  victory: { dur: 3.5, peak: -4, render: victory },
  defeat: { dur: 3.0, peak: -6, render: defeat },
};
