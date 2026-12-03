#!/usr/bin/env node
// Export pixelfx effects as cropped sprite sheets for the game.
//
//   node tools/export_fx.mjs            export everything in tools/fx_manifest.mjs
//   node tools/export_fx.mjs hit-spark  export one key
//   node tools/export_fx.mjs --preview  also write a contact sheet of every exported effect
//
// The pixelfx checkout is found through PIXELFX_DIR, then a few usual places next to this project.
import { writeFileSync, mkdirSync, existsSync, statSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = join(HERE, "..");
const OUT = join(ROOT, "assets", "fx");

function findPixelfx() {
  const tries = [
    process.env.PIXELFX_DIR,
    join(ROOT, "..", "pixelfx"),
    join(ROOT, "..", "..", "patch-gg", "pixelfx"),
  ].filter(Boolean);
  for (const d of tries) if (existsSync(join(d, "src", "core", "index.js"))) return d;
  console.error("pixelfx checkout not found. Set PIXELFX_DIR to a clone of https://github.com/patch-gg/pixelfx");
  process.exit(1);
}

const PX = findPixelfx();
const load = (p) => import(pathToFileURL(join(PX, p)).href);
const { createFrame: CF, clearFrame: CLF, createFx: CFX, composite: CMP } = await load("src/core/index.js");
const { edgeFade: EF, upscale: UP } = await load("tools/lib/fxlib.mjs");
const { encodePNG: PNG } = await load("tools/lib/png.mjs");
const { MANIFEST } = await import(new URL("./fx_manifest.mjs", import.meta.url).href);

const cache = new Map();
async function loadEffect(id) {
  if (cache.has(id)) return cache.get(id);
  const file = join(PX, "src", "fx", id + ".js");
  const mod = await import(pathToFileURL(file).href + `?v=${statSync(file).mtimeMs}`);
  const meta = { fps: 30, bg: "dark", loop: false, duration: 1, tags: [], options: {}, ...mod.meta };
  const fx = { id, mod: { ...mod, meta }, meta };
  cache.set(id, fx);
  return fx;
}

/** Render an effect to transparent RGBA frames. */
function render(fx, e) {
  const { meta } = fx, [W, H] = meta.size, [OX, OY] = meta.origin;
  const fps = e.fps ?? meta.fps, t0 = e.t0 ?? 0, t1 = e.t1 ?? meta.duration;
  const frame = CF(W, H, 0, 0);
  const inst = CFX(fx.mod, { x: OX, y: OY, ...(e.seed !== undefined ? { seed: e.seed } : {}), ...(e.opts ?? {}) });
  if (t0 > 0) inst.update(t0);
  const n = Math.max(1, Math.round((t1 - t0) * fps) + (meta.loop ? 0 : 1));
  const frames = [];
  for (let i = 0; i < n; i++) {
    if (i > 0) inst.update(1 / fps);
    CLF(frame);
    inst.draw(frame);
    EF(frame);
    frames.push(CMP(frame, new Uint8ClampedArray(W * H * 4), null));
  }
  return { w: W, h: H, fps, frames, pivot: [OX, OY], loop: !!meta.loop };
}

/** Union bounding box of everything drawn (alpha > 0), with a little padding. */
function bbox(frames, w, h, pad = 1) {
  let x0 = w, y0 = h, x1 = -1, y1 = -1;
  for (const f of frames)
    for (let y = 0; y < h; y++)
      for (let x = 0; x < w; x++)
        if (f[(y * w + x) * 4 + 3] >= 12) {
          if (x < x0) x0 = x;
          if (x > x1) x1 = x;
          if (y < y0) y0 = y;
          if (y > y1) y1 = y;
        }
  if (x1 < 0) return { x: 0, y: 0, w: 1, h: 1, empty: true };
  x0 = Math.max(0, x0 - pad); y0 = Math.max(0, y0 - pad);
  x1 = Math.min(w - 1, x1 + pad); y1 = Math.min(h - 1, y1 + pad);
  return { x: x0, y: y0, w: x1 - x0 + 1, h: y1 - y0 + 1 };
}

function crop(f, w, b) {
  const out = new Uint8ClampedArray(b.w * b.h * 4);
  for (let y = 0; y < b.h; y++)
    for (let x = 0; x < b.w; x++) {
      const s = ((b.y + y) * w + b.x + x) * 4, d = (y * b.w + x) * 4;
      out[d] = f[s]; out[d + 1] = f[s + 1]; out[d + 2] = f[s + 2]; out[d + 3] = f[s + 3];
    }
  return out;
}

const args = process.argv.slice(2);
const preview = args.includes("--preview");
const only = args.filter((a) => !a.startsWith("--"));
mkdirSync(OUT, { recursive: true });

let totalPx = 0, failed = 0;
const report = [], previews = [];
for (const e of MANIFEST) {
  if (only.length && !only.includes(e.key)) continue;
  try {
    const fx = await loadEffect(e.id);
    const r = render(fx, e);
    const b = bbox(r.frames, r.w, r.h, e.pad ?? 1);
    const frames = r.frames.map((f) => crop(f, r.w, b));
    const n = frames.length, cols = Math.min(n, Math.max(1, Math.ceil(Math.sqrt((n * b.h) / b.w)))), rows = Math.ceil(n / cols);
    const SW = cols * b.w, SH = rows * b.h;
    const sheet = new Uint8ClampedArray(SW * SH * 4);
    frames.forEach((f, i) => {
      const ox = (i % cols) * b.w, oy = Math.floor(i / cols) * b.h;
      for (let y = 0; y < b.h; y++) sheet.set(f.subarray(y * b.w * 4, (y + 1) * b.w * 4), ((oy + y) * SW + ox) * 4);
    });
    const info = {
      name: e.key, id: e.id, w: b.w, h: b.h, fps: r.fps, frames: n, loop: r.loop,
      pivot: e.center ? [Math.floor(b.w / 2), Math.floor(b.h / 2)] : [r.pivot[0] - b.x, r.pivot[1] - b.y], cols, rows,
      duration: n / r.fps, sheet: [SW, SH],
    };
    writeFileSync(join(OUT, e.key + ".png"), PNG(SW, SH, sheet));
    writeFileSync(join(OUT, e.key + ".json"), JSON.stringify(info));
    totalPx += SW * SH;
    report.push(`${e.key.padEnd(18)} ${String(n).padStart(4)}f ${String(b.w).padStart(4)}x${String(b.h).padEnd(4)} @${r.fps} ${r.loop ? "loop" : "once"} ${(SW * SH / 1000).toFixed(0).padStart(6)}k px  (${e.id})`);
    if (preview) previews.push({ info, sheet, SW, SH });
  } catch (err) {
    failed++;
    console.error(`${e.key} (${e.id}) FAILED: ${err.stack ?? err}`);
  }
}
console.log(report.join("\n"));
console.log(`\n${report.length} sheets, ${(totalPx * 4 / 1048576).toFixed(1)} MB uncompressed, ${failed} failed -> assets/fx/`);

if (preview) {
  // one contact sheet: one frame of each effect, 2x, on the game's night background
  const K = 2, cellW = 160, cellH = 150, cols = 6, rows = Math.ceil(previews.length / cols);
  const W = cols * cellW, H = rows * cellH, img = new Uint8ClampedArray(W * H * 4);
  for (let i = 0; i < W * H; i++) { img[i * 4] = 22; img[i * 4 + 1] = 34; img[i * 4 + 2] = 32; img[i * 4 + 3] = 255; }
  previews.forEach((p, i) => {
    const f = Math.floor(p.info.frames * (p.info.loop ? 0.37 : 0.3)), fx = (f % p.info.cols) * p.info.w, fy = Math.floor(f / p.info.cols) * p.info.h;
    const ox = (i % cols) * cellW + Math.floor((cellW - p.info.w * K) / 2), oy = Math.floor(i / cols) * cellH + cellH - 8 - p.info.h * K;
    for (let y = 0; y < p.info.h * K; y++)
      for (let x = 0; x < p.info.w * K; x++) {
        const sx = fx + Math.floor(x / K), sy = fy + Math.floor(y / K);
        if (sx >= p.SW || sy >= p.SH) continue;
        const d = ((oy + y) * W + ox + x) * 4;
        if (oy + y < 0 || oy + y >= H || ox + x < 0 || ox + x >= W) continue;
        const s = (sy * p.SW + sx) * 4, a = p.sheet[s + 3] / 255;
        for (let c = 0; c < 3; c++) img[d + c] = p.sheet[s + c] * a + img[d + c] * (1 - a);
      }
  });
  mkdirSync(join(ROOT, "build"), { recursive: true });
  writeFileSync(join(ROOT, "build", "fx_preview.png"), PNG(W, H, img));
  console.log("preview -> build/fx_preview.png");
}
