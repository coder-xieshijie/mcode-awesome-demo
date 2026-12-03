#!/usr/bin/env node
// Lets the Web export run on a plain-HTTP host (such as a LAN IP address).
//
// Godot's web loader requires a secure context (HTTPS or localhost) because it uses AudioWorklet,
// which browsers only expose in a secure context. When served over plain HTTP on an IP address,
// the stock export stops at "Secure Context - Check web server configuration (use HTTPS)".
//
// Three edits to index.js:
//   1. the secure-context feature check always passes;
//   2. the audio-position worklet module is loaded only when AudioWorklet exists;
//   3. sample playback still starts when the position worklet is unavailable.
// With AudioWorklet missing the engine falls back to its ScriptProcessor audio driver, so the
// game keeps its sound (higher output latency). Same wasm, same pck, same game.
//
// Usage: node tools/patch_web.mjs [export-dir=build/web]
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const dir = process.argv[2] ?? 'build/web';
const file = join(dir, 'index.js');

const PATCHES = [
  {
    what: 'secure-context feature check',
    from: "return window['isSecureContext'] === true;",
    to: 'return true; /* patched: allow plain-HTTP hosting */',
  },
  {
    what: 'audio position worklet module load',
    from: 'GodotAudio.audioPositionWorkletPromise=ctx.audioWorklet.addModule(path);',
    to: 'GodotAudio.audioPositionWorkletPromise=ctx.audioWorklet?ctx.audioWorklet.addModule(path):null;',
  },
  {
    what: 'sample playback without position worklet',
    from: 'async connectPositionWorklet(start){await GodotAudio.audioPositionWorkletPromise;',
    to: 'async connectPositionWorklet(start){if(!GodotAudio.ctx.audioWorklet){if(start){this.start()}return}await GodotAudio.audioPositionWorkletPromise;',
  },
];

let src = readFileSync(file, 'utf8');
let changed = 0;
for (const p of PATCHES) {
  const n = src.split(p.from).length - 1;
  if (n === 0 && src.includes(p.to)) {
    console.log('already patched:', p.what);
    continue;
  }
  if (n !== 1) {
    console.error(`expected exactly 1 occurrence of "${p.what}" in ${file}, found ${n}`);
    process.exit(1);
  }
  src = src.replace(p.from, p.to);
  changed++;
  console.log('patched:', p.what);
}
if (changed) {
  writeFileSync(file, src);
  console.log('wrote', file);
}
