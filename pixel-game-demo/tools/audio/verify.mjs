#!/usr/bin/env node
// Measures every generated file and renders spectrograms into assets/audio/_report. Nothing here listens:
// it reports duration, rate, channels, peak, RMS, DC, full-scale samples, loop seams and loudness, and
// fails when a number is outside what the game expects.
//
//   node tools/audio/verify.mjs               all files
//   node tools/audio/verify.mjs music_battle  one file
import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { SR, FFMPEG, decode, gainToDb } from "./dsp.mjs";
import { SFX } from "./sfx.mjs";
import { MUSIC, AMBIENCE } from "./music.mjs";

const HERE = dirname(fileURLToPath(import.meta.url));
const OUT = join(HERE, "..", "..", "assets", "audio"), REPORT = join(OUT, "_report"), CACHE = join(HERE, ".cache");
const FFPROBE = process.env.FFPROBE || FFMPEG.replace(/ffmpeg$/, "ffprobe");
const only = process.argv.slice(2).filter((a) => !a.startsWith("--")).map((a) => a.replace(/\.(wav|ogg)$/, ""));
const wanted = (name) => only.length === 0 || only.includes(name);
const pad = (s, n) => String(s).padEnd(n);
const fails = [];
const check = (ok, msg) => {
  if (!ok) fails.push(msg);
  return ok ? "" : "  <- FAIL";
};

function probe(path) {
  const r = spawnSync(FFPROBE, ["-v", "error", "-select_streams", "a:0", "-show_entries", "stream=codec_name,sample_rate,channels,bits_per_sample", "-of", "json", path], { encoding: "utf8" });
  if (r.status !== 0) throw new Error("ffprobe failed: " + r.stderr);
  return JSON.parse(r.stdout).streams[0];
}

/** Integrated loudness (EBU R128) as reported by ffmpeg's ebur128 filter. */
function lufs(path) {
  const r = spawnSync(FFMPEG, ["-hide_banner", "-nostats", "-i", path, "-filter_complex", "ebur128", "-f", "null", "-"], { encoding: "utf8" });
  const m = [...r.stderr.matchAll(/\bI:\s*(-?[\d.]+) LUFS/g)].pop();
  return m ? Number(m[1]) : NaN;
}

function spectrogram(path, out) {
  spawnSync(FFMPEG, ["-y", "-hide_banner", "-loglevel", "error", "-i", path, "-lavfi", "showspectrumpic=s=1200x400:legend=1", out]);
}

/** The last `sec` seconds of `x` followed by the first `sec` seconds, so the loop point sits in the middle. */
function wrapSpectrogram(x, out, sec) {
  const w = Math.round(sec * SR), joined = new Float32Array(w * 2);
  joined.set(x.subarray(x.length - w), 0);
  joined.set(x.subarray(0, w), w);
  spawnSync(FFMPEG, ["-y", "-hide_banner", "-loglevel", "error", "-f", "f32le", "-ar", String(SR), "-ac", "1", "-i", "-", "-lavfi", "showspectrumpic=s=1200x400:legend=1", out], { input: Buffer.from(joined.buffer) });
}

function stats(x) {
  const n = x.length, diffs = new Float32Array(Math.max(0, n - 1));
  let peak = 0, sum = 0, sq = 0, fs = 0, maxD = 0;
  for (let i = 0; i < n; i++) {
    const v = x[i], a = Math.abs(v);
    if (a > peak) peak = a;
    if (a >= 32767 / 32768) fs++;
    sum += v;
    sq += v * v;
    if (i) {
      const d = Math.abs(v - x[i - 1]);
      diffs[i - 1] = d;
      if (d > maxD) maxD = d;
    }
  }
  const sorted = diffs.slice().sort();
  const w = Math.min(Math.round(0.05 * SR), n >> 1);
  let local = 0;
  for (let i = 1; i < w; i++) local = Math.max(local, diffs[i - 1], diffs[n - 1 - i]);
  return {
    n, peak, rms: Math.sqrt(sq / Math.max(1, n)), dc: sum / Math.max(1, n), fs, maxD, local,
    p999: sorted.length ? sorted[Math.floor(sorted.length * 0.999)] : 0,
    seam: n ? Math.abs(x[n - 1] - x[0]) : 0,
    first: n ? Math.abs(x[0]) : 0, last: n ? Math.abs(x[n - 1]) : 0,
  };
}

const row = (file, st, info, extra = "") =>
  console.log(`${pad(file, 20)} ${pad((st.n / SR).toFixed(3), 8)} ${pad(info.sample_rate, 6)} ${pad(info.channels, 3)} ${pad(info.bits_per_sample ?? "-", 5)} ${pad(gainToDb(st.peak).toFixed(1), 7)} ${pad(gainToDb(st.rms).toFixed(1), 7)} ${pad(st.dc.toExponential(1), 9)} ${pad(st.fs, 3)} ${extra}`);

console.log(`${pad("file", 20)} ${pad("dur s", 8)} ${pad("rate", 6)} ${pad("ch", 3)} ${pad("bits", 5)} ${pad("peak", 7)} ${pad("rms", 7)} ${pad("dc", 9)} ${pad("FS", 3)} extra`);
mkdirSync(REPORT, { recursive: true });

// ── sound effects ────────────────────────────────────────────────────────────
for (const [name, def] of Object.entries(SFX)) {
  if (!wanted(name)) continue;
  const path = join(OUT, name + ".wav"), info = probe(path), st = stats(decode(path));
  row(name + ".wav", st, info);
  const quiet = def.peak < -9; // shoot_arrow and hit are meant to sit below the -9 dBFS window
  check(info.codec_name === "pcm_s16le" && info.sample_rate === String(SR) && info.channels === 1, `${name}: format ${info.codec_name} ${info.sample_rate} Hz ${info.channels} ch`);
  check(Math.abs(st.n - def.dur * SR) <= 1, `${name}: ${st.n} samples, expected ${Math.round(def.dur * SR)}`);
  check(quiet ? Math.abs(gainToDb(st.peak) - def.peak) < 1 : gainToDb(st.peak) >= -9 && gainToDb(st.peak) <= -3, `${name}: peak ${gainToDb(st.peak).toFixed(2)} dBFS (target ${def.peak})`);
  check(st.fs === 0, `${name}: ${st.fs} samples at full scale`);
  check(Math.abs(st.dc) < 0.002, `${name}: DC offset ${st.dc.toExponential(2)}`);
  check(st.first <= 2 / 32768 && st.last <= 2 / 32768, `${name}: first ${st.first} / last ${st.last} sample not at zero`);
}

// ── loops ────────────────────────────────────────────────────────────────────
for (const [name, def] of Object.entries({ ...MUSIC, ...AMBIENCE })) {
  if (!wanted(name)) continue;
  const isMusic = name in MUSIC;
  let file = name + (isMusic ? ".ogg" : ".wav"), path = join(OUT, file), encoded = true;
  if (isMusic && !existsSync(path)) {
    // No OGG yet (no libvorbis encoder on this machine): measure the synthesised WAV instead.
    file = name + ".wav (not encoded)";
    path = join(CACHE, name + ".wav");
    encoded = false;
    if (!existsSync(path)) {
      console.log(`${pad(file, 20)} missing`);
      fails.push(`${name}: neither assets/audio/${name}.ogg nor tools/audio/.cache/${name}.wav exists`);
      continue;
    }
  }
  const info = probe(path), x = decode(path), st = stats(x), loud = isMusic ? lufs(path) : NaN;
  row(file, st, info, `seam ${st.seam.toExponential(2)}  maxΔ ${st.maxD.toFixed(4)}  p99.9Δ ${st.p999.toFixed(4)}  ±50msΔ ${st.local.toFixed(4)}${isMusic ? `  ${loud.toFixed(1)} LUFS` : ""}`);
  check(info.sample_rate === String(SR) && info.channels === 1, `${name}: ${info.sample_rate} Hz ${info.channels} ch`);
  check(encoded ? (isMusic ? info.codec_name === "vorbis" : info.codec_name === "pcm_s16le") : info.codec_name === "pcm_s16le", `${name}: codec ${info.codec_name}`);
  check(st.n === def.samples, `${name}: ${st.n} samples, expected ${def.samples} (loop length not preserved)`);
  check(st.seam <= st.maxD, `${name}: loop seam ${st.seam.toExponential(2)} exceeds the file's largest sample step ${st.maxD.toFixed(4)}`);
  check(st.fs === 0, `${name}: ${st.fs} samples at full scale`);
  check(Math.abs(st.dc) < 0.002, `${name}: DC offset ${st.dc.toExponential(2)}`);
  if (name === "music_battle") {
    check(Math.abs(gainToDb(st.peak) + 8) < 1, `${name}: peak ${gainToDb(st.peak).toFixed(2)} dBFS, expected about -8`);
    check(loud >= -20 && loud <= -16, `${name}: ${loud} LUFS, expected -20..-16`);
  }
  if (name === "amb_night") check(Math.abs(gainToDb(st.peak) + 18) < 1.5, `${name}: peak ${gainToDb(st.peak).toFixed(2)} dBFS, expected about -18`);
  spectrogram(path, join(REPORT, name + ".png"));
  wrapSpectrogram(x, join(REPORT, name + "_wrap.png"), 4);
}

console.log(fails.length ? `\n${fails.length} check(s) failed:\n  ` + fails.join("\n  ") : "\nall checks passed");
process.exit(fails.length ? 1 : 0);
