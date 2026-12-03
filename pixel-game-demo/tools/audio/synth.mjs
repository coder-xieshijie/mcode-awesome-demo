#!/usr/bin/env node
// Regenerates every audio file in assets/audio. Deterministic: the same bytes on every run.
//
//   node tools/audio/synth.mjs              everything
//   node tools/audio/synth.mjs shoot_arrow  one file (with or without extension)
//   node tools/audio/synth.mjs --keep-wav   keep the intermediate music WAVs in tools/audio/.cache
import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { SR, encodeWav, encodeOgg, peakOf, rmsOf, gainToDb } from "./dsp.mjs";
import { SFX } from "./sfx.mjs";
import { MUSIC, AMBIENCE } from "./music.mjs";

const HERE = dirname(fileURLToPath(import.meta.url));
const OUT = join(HERE, "..", "..", "assets", "audio"), CACHE = join(HERE, ".cache");
const args = process.argv.slice(2), keepWav = args.includes("--keep-wav");
const only = args.filter((a) => !a.startsWith("--")).map((a) => a.replace(/\.(wav|ogg)$/, ""));

const pad = (s, n) => String(s).padEnd(n);
const report = (file, audio) =>
  console.log(`${pad(file, 20)} ${pad((audio.length / SR).toFixed(3) + " s", 10)} peak ${pad(gainToDb(peakOf(audio)).toFixed(1), 6)} dBFS   rms ${gainToDb(rmsOf(audio)).toFixed(1)} dBFS`);

const unknown = only.filter((n) => !(n in SFX) && !(n in MUSIC) && !(n in AMBIENCE));
if (unknown.length) {
  console.error("unknown sound(s): " + unknown.join(", "));
  process.exit(1);
}
const wanted = (name) => only.length === 0 || only.includes(name);
const failed = [];
mkdirSync(OUT, { recursive: true });

for (const [name, def] of Object.entries(SFX)) {
  if (!wanted(name)) continue;
  const audio = def.render();
  writeFileSync(join(OUT, name + ".wav"), encodeWav(audio));
  report(name + ".wav", audio);
}

// Music is synthesised to WAV first, then encoded to OGG; the WAV goes to .cache unless --keep-wav.
for (const [name, def] of Object.entries({ ...MUSIC, ...AMBIENCE })) {
  if (!wanted(name)) continue;
  const { audio, stems } = def.render();
  if (audio.length !== def.samples) throw new Error(`${name}: ${audio.length} samples, expected ${def.samples}`);
  const isMusic = name in MUSIC, wav = join(isMusic ? CACHE : OUT, name + ".wav");
  mkdirSync(dirname(wav), { recursive: true });
  writeFileSync(wav, encodeWav(audio));
  let file = name + ".wav";
  if (isMusic) {
    try {
      encodeOgg(wav, join(OUT, name + ".ogg"));
      file = name + ".ogg";
      if (!keepWav) rmSync(wav);
    } catch (e) {
      // Keep the WAV so the file can be encoded later without re-synthesising.
      failed.push(`${name}: ${e.message} (WAV kept at ${wav})`);
    }
  }
  report(file, audio);
  const seam = Math.abs(audio[audio.length - 1] - audio[0]);
  console.log(`    loop seam (before encoding) ${seam.toExponential(2)}   stems rms dBFS: ` + Object.entries(stems).map(([k, v]) => `${k} ${v.toFixed(1)}`).join(", "));
}

if (failed.length) {
  console.error("\nnot written:\n  " + failed.join("\n  "));
  process.exit(1);
}
