// Shared drawing kit for the game's own sprites. Uses the pixelfx core (ramps, painter, PNG encoder) and the
// critters' Grid (sprite from strings, per-side outline, depth), so hand-made sprites sit in the same style as
// the library's effects.
import { writeFileSync, mkdirSync, existsSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const HERE = dirname(fileURLToPath(import.meta.url));
export const ROOT = join(HERE, "..", "..");

export function findPixelfx() {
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
const core = await load("src/core/index.js");
const { Grid } = await load("src/fx/critters/_lib.js");
const { encodePNG } = await load("tools/lib/png.mjs");

export const { PAL, fit, at, hex, mix, scale, luma, WHITE, BLACK, INK, createFrame, clearFrame, composite, painterFor, TAU, clamp, lerp, smooth, ease, Rng, rand, noise, fbm, tileNoise, sparkle } = core;
export { Grid };

/** Ramp lookup: t 0 dark .. 1 bright, hard steps. */
export const R = (C, t) => { const c = at(C, clamp(t)); return typeof c === "string" ? hex(c) : c; };

/** A sprite sheet in the same JSON format as assets/fx. */
export class Sheet {
  constructor(name, w, h, pivot, cols) {
    this.name = name; this.w = w; this.h = h; this.pivot = pivot; this.frames = []; this.cols = cols ?? 0; this.fps = 10; this.loop = true;
  }
  add(rgba) { this.frames.push(rgba); return this.frames.length - 1; }
  save(dir, extra = {}) {
    const n = this.frames.length, { w, h } = this;
    const cols = this.cols || Math.min(n, Math.max(1, Math.ceil(Math.sqrt((n * h) / w)))), rows = Math.ceil(n / cols);
    const SW = cols * w, SH = rows * h, sheet = new Uint8ClampedArray(SW * SH * 4);
    this.frames.forEach((f, i) => {
      const ox = (i % cols) * w, oy = Math.floor(i / cols) * h;
      for (let y = 0; y < h; y++) sheet.set(f.subarray(y * w * 4, (y + 1) * w * 4), ((oy + y) * SW + ox) * 4);
    });
    mkdirSync(dir, { recursive: true });
    writeFileSync(join(dir, this.name + ".png"), encodePNG(SW, SH, sheet));
    writeFileSync(join(dir, this.name + ".json"), JSON.stringify({ name: this.name, w, h, fps: this.fps, frames: n, loop: this.loop, pivot: this.pivot, cols, rows, duration: n / this.fps, sheet: [SW, SH], ...extra }));
    return { SW, SH, px: SW * SH };
  }
}

/** A canvas grid in local coordinates: (0, 0) is the anchor (feet), x right, y down. */
export function canvas(w, h, ax = Math.floor(w / 2), ay = h - 4) {
  return new Grid(-ax, -ay, w, h);
}

/** Draw a grid (and optional painter extras such as glow) into an RGBA frame. */
export function frame(g, w, h, ax = Math.floor(w / 2), ay = h - 4, extra = null) {
  const f = createFrame(w, h, 0, 0), p = painterFor(f);
  p.place(ax, ay, false, 0);
  g.draw(p);
  if (extra) extra(p);
  return composite(f, new Uint8ClampedArray(w * h * 4), null);
}

/** Copy every filled cell of src over dst. */
export function merge(dst, src) {
  for (let i = 0; i < src.c.length; i++) if (src.c[i]) { dst.c[i] = src.c[i]; dst.a[i] = src.a[i]; dst.tag[i] = src.tag[i]; }
  dst.d = null;
  return dst;
}

/** A separate layer with the same coordinates as g, so a part can get its own outline before it is merged. */
export function layer(g) {
  return new Grid(g.x0, g.y0, g.w, g.h);
}

// ── shading primitives ───────────────────────────────────────────────────────
// Light comes from the top left. Every primitive takes a ramp C (dark -> bright).

/** Vertical cylinder from y0 (top) to y1 (bottom), w wide, centred on cx, with an elliptical top cap. */
export function cyl(g, cx, y0, y1, w, C, { cap = true, capH = null, t0 = 0.22, t1 = 0.78, band = null } = {}) {
  const hw = w / 2, ry = capH ?? Math.max(1.5, w * 0.17);
  g.shade(cx - hw, y0 - ry, cx + hw, y1 + 1, (x, y) => {
    const nx = (x - cx) / hw;
    if (Math.abs(nx) > 1) return 0;
    const inCap = cap && y < y0 && ((x - cx) / hw) ** 2 + ((y - y0) / ry) ** 2 > 1;
    if (inCap) return 0;
    if (!cap && y < y0) return 0;
    if (y > y1) return 0;
    let t = t0 + (t1 - t0) * (0.5 - 0.5 * nx) + (y < y0 ? 0.12 : 0);
    if (band && ((y - band.y) % band.every + band.every) % band.every < band.w) t += band.d ?? 0.14;
    return R(C, t);
  });
}

/** A box with a lit top-left edge and a shaded bottom-right edge. */
export function box(g, x0, y0, x1, y1, C, { t = 0.5, bevel = 0.2 } = {}) {
  g.shade(x0, y0, x1, y1, (x, y) => {
    if (x < x0 || x > x1 || y < y0 || y > y1) return 0;
    let k = t;
    if (x === x0 || y === y0) k += bevel;
    if (x === x1 || y === y1) k -= bevel;
    return R(C, k);
  });
}

/** An elliptical slab seen in perspective: a top face and a side wall th pixels deep. */
export function slab(g, cx, cy, rx, ry, th, C, { t = 0.5, rim = 0.14, side = 0.3, trim = null, planks = 0 } = {}) {
  g.shade(cx - rx, cy - ry, cx + rx, cy + ry + th, (x, y) => {
    const nx = (x - cx) / rx, q = 1 - nx * nx;
    if (q < 0) return 0;
    const s = Math.sqrt(q) * ry;
    if (y < cy - s) return 0;
    if (y <= cy + s) {
      const d = Math.hypot(nx, (y - cy) / ry);
      let k = t - nx * 0.1 - ((y - cy) / ry) * 0.08;
      if (d > 0.86) k += nx < 0.25 ? rim : -rim * 1.4;
      if (planks && (((x - cx + 200) % planks) === 0)) k -= 0.14;
      return R(C, k);
    }
    if (y > cy + s + th) return 0;
    if (trim && y - cy - s < 1) return R(trim, 0.5 - nx * 0.2);
    return R(C, side - nx * 0.14 + (y - cy - s) * 0.03);
  });
}

/** Rotate everything in src by angle (radians) into a new grid of the same size, sampling the source inversely so there are no holes. */
export function rotateGrid(src, angle) {
  const out = new Grid(src.x0, src.y0, src.w, src.h), cs = Math.cos(angle), sn = Math.sin(angle);
  for (let y = src.y0; y < src.y0 + src.h; y++)
    for (let x = src.x0; x < src.x0 + src.w; x++) {
      const u = Math.round(x * cs + y * sn), v = Math.round(-x * sn + y * cs), i = src.idx(u, v);
      if (i < 0 || !src.c[i]) continue;
      out.set(x, y, src.c[i], src.a[i], src.tag[i]);
    }
  return out;
}

/** A faceted crystal spike standing at (x, base), h tall, w wide, leaning by lean px per px of height. */
export function crystal(g, x, base, h, w, lean, C, { t = 0.6, tip = 0.72 } = {}) {
  g.shade(x - w - Math.abs(lean) * h - 2, base - h - 2, x + w + Math.abs(lean) * h + 2, base, (px, py) => {
    const v = (base - py) / h;
    if (v < 0 || v > 1) return 0;
    const cx = x + lean * (base - py), hw = (w / 2) * (v < tip ? 1 : (1 - v) / (1 - tip));
    const nx = (px - cx) / Math.max(0.5, hw);
    if (Math.abs(nx) > 1) return 0;
    let k = nx < -0.15 ? t + 0.24 - (nx + 0.15) * 0.12 : t - 0.18 - nx * 0.14;
    if (Math.abs(nx + 0.15) < 0.2 && v < 0.92) k = 0.98;
    if (v > tip) k += 0.1;
    return R(C, k);
  });
}

/** A flame teardrop standing on (x, y): h tall, w wide, tip leaning by lean px. heat is bright-first. */
export function flame(g, x, y, h, w, lean, heat) {
  g.shade(x - w - 2, y - h - 1, x + w + 2, y, (px, py) => {
    const v = (y - py) / h;
    if (v < 0 || v > 1) return 0;
    const cx = x + lean * v * v, hw = (w / 2) * Math.sin(Math.min(1, v * 1.15 + 0.12) * Math.PI) ** 0.8 * (1 - v * 0.35);
    const nx = (px - cx) / Math.max(0.4, hw);
    if (Math.abs(nx) > 1) return 0;
    const d = Math.abs(nx) + v * 0.55;
    return heat[Math.min(heat.length - 1, Math.floor(d * heat.length))];
  });
}

/** A sphere with a highlight up-left and a dark rim down-right. */
export function orb(g, cx, cy, r, C, { t = 0.55, gloss = true } = {}) {
  g.shade(cx - r, cy - r, cx + r, cy + r, (x, y) => {
    const nx = (x - cx) / r, ny = (y - cy) / r, d = nx * nx + ny * ny;
    if (d > 1) return 0;
    const l = -(nx * 0.55 + ny * 0.75);
    let k = t + l * 0.42 - (d > 0.72 ? 0.16 : 0);
    if (gloss && nx * nx * 1.6 + (ny + 0.42) ** 2 * 3 < 0.16) k = 0.98;
    return R(C, k);
  });
}

/** A cone / roof: base at y, apex at y - h, w wide at the base. */
export function cone(g, cx, y, w, h, C, { t0 = 0.25, t1 = 0.8 } = {}) {
  g.shade(cx - w / 2, y - h, cx + w / 2, y, (x, yy) => {
    const v = (yy - (y - h)) / h, hw = (w / 2) * v;
    const nx = (x - cx) / Math.max(0.5, hw);
    if (Math.abs(nx) > 1 || v < 0 || v > 1) return 0;
    return R(C, t0 + (t1 - t0) * (0.5 - 0.5 * nx) + (v < 0.2 ? 0.1 : 0) - v * 0.12);
  });
}

/** An ellipse lying on the ground (a floor disc seen in perspective). */
export function floor(g, cx, cy, rx, ry, C, { t = 0.5, rim = 0.16 } = {}) {
  g.shade(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
    const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
    if (d > 1) return 0;
    return R(C, t - nx * 0.12 - ny * 0.1 + (d > 0.8 ? rim : 0));
  });
}

/** Outline a layer: near-black on the shadow side, a touch lighter where the light hits. */
export function ink(C = null) {
  const dark = C ? C[0] : INK;
  return (x, y, nx, ny) => {
    // nx > 0: filled neighbour on the left (so the outline is on the right, in shadow)
    if (nx < 0 || ny < 0) return mix(dark, hex("#3a3a4c"), 0.35);
    return dark;
  };
}

/** A soft contact shadow under a standing thing. */
export function shadow(g, cx, cy, rx, ry, a = 0.4) {
  g.ellipse(cx, cy, rx, ry, BLACK, a);
}

/** Write a preview PNG: each sheet's frames in a row, scaled Kx, on the game's night colour. */
export function preview(rows, file, { K = 6, bg = [20, 32, 30], gap = 6 } = {}) {
  const W = Math.max(...rows.map((s) => gap + s.frames.length * (s.w + 1) * K));
  const H = rows.reduce((a, s) => a + s.h * K + gap, gap);
  const out = new Uint8ClampedArray(W * H * 4);
  for (let i = 0; i < W * H; i++) { out[i * 4] = bg[0]; out[i * 4 + 1] = bg[1]; out[i * 4 + 2] = bg[2]; out[i * 4 + 3] = 255; }
  let y0 = gap;
  for (const s of rows) {
    s.frames.forEach((f, fi) => {
      const bx = gap + fi * (s.w + 1) * K;
      for (let y = 0; y < s.h * K; y++)
        for (let x = 0; x < s.w * K; x++) {
          if (bx + x >= W) continue;
          const si = (Math.floor(y / K) * s.w + Math.floor(x / K)) * 4, di = ((y0 + y) * W + bx + x) * 4, a = f[si + 3] / 255;
          for (let c = 0; c < 3; c++) out[di + c] = f[si + c] * a + out[di + c] * (1 - a);
        }
    });
    y0 += s.h * K + gap;
  }
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, encodePNG(W, H, out));
  return file;
}
