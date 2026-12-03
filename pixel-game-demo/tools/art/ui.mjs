// UI atlas: nine-slice panels, buttons and small icons. Writes assets/sprites/ui/ui.png + ui.json
// (regions by name; panels carry a "margin" for nine-slicing).
import { join } from "node:path";
import { writeFileSync } from "node:fs";
import { ROOT, hex, mix, clamp } from "./lib.mjs";

const OUT = join(ROOT, "assets", "sprites", "ui");
const K = hex("#0a0b12");

class Img {
  constructor(w, h) { this.w = w; this.h = h; this.d = new Uint8ClampedArray(w * h * 4); }
  set(x, y, c, a = 1) {
    if (x < 0 || y < 0 || x >= this.w || y >= this.h) return;
    const i = (y * this.w + x) * 4;
    this.d[i] = c & 255; this.d[i + 1] = (c >>> 8) & 255; this.d[i + 2] = (c >>> 16) & 255; this.d[i + 3] = a * 255;
  }
  blit(src, ox, oy) {
    for (let y = 0; y < src.h; y++) for (let x = 0; x < src.w; x++) {
      const i = (y * src.w + x) * 4;
      if (!src.d[i + 3]) continue;
      this.set(ox + x, oy + y, src.d[i] | (src.d[i + 1] << 8) | (src.d[i + 2] << 16), src.d[i + 3] / 255);
    }
  }
}

// ── panels ───────────────────────────────────────────────────────────────────
/** A nine-slice frame: fill, outer ink line, inner border, a lit top edge and a shaded bottom edge; corners nicked. */
function panel({ size = 16, fill, border, hi, lo, ink = K, nick = true, margin = 5 }) {
  const g = new Img(size, size);
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    const edge = Math.min(x, y, size - 1 - x, size - 1 - y);
    if (nick && (x === 0 || x === size - 1) && (y === 0 || y === size - 1)) continue;
    let c = fill;
    if (edge === 0) c = ink;
    else if (edge === 1) c = border;
    else if (y === 2) c = hi;
    else if (y === size - 3) c = lo;
    g.set(x, y, c);
  }
  return { img: g, margin };
}

const PAL = {
  K, ".": 0,
  g: ["#4a2c08", "#86520c", "#c48412", "#f0b424", "#ffe066", "#fff6c4"],     // gold
  f: ["#8a1f17", "#c9281f", "#f2561d", "#ff8a2a", "#ffc23d", "#fff3a6"],     // fire
  i: ["#1f4f94", "#2f7fcc", "#58b4ec", "#9bdcff", "#d8f4ff", "#ffffff"],     // ice
  s: ["#2e3648", "#4a5468", "#6e7a90", "#9aa6ba", "#d0d8e6", "#ffffff"],     // steel
  r: ["#6a101c", "#a01824", "#d42a30", "#ff5a50", "#ff9a8a", "#ffd0cc"],     // red
  n: ["#1d6e3a", "#2f9a45", "#5cc654", "#a0e46c", "#dcffb4", "#ffffff"],     // green
  p: ["#481c88", "#6b2cc0", "#9a48ec", "#c684ff", "#ecc8ff", "#ffffff"],     // purple
  b: ["#5e5648", "#8a806c", "#b8ad96", "#e4dcc8", "#fffaf0", "#ffffff"],     // bone
  u: ["#1f3a7a", "#2f66c4", "#5aa0f0", "#a6d4ff", "#d8ecff", "#ffffff"],     // ui blue
};
const ICONS = {
  coin: ["..KKKK...", ".K4554K..", "K456664K.", "K456664K.", "K456664K.", "K456654K.", "K45654K..", ".K444K...", "..KKKK..."],
  flame: ["....K....", "...K4K...", "..K45K...", ".K4564K..", ".K4665K..", "K456654K.", "K35653K..", ".K3553K..", "..KKKK..."],
  skull: ["..KKKKK..", ".K45554K.", "K4555554K", "K4KK4KK4K", "K4555554K", ".K4K4K4K.", "..KKKKK.."],
  play: ["KK.......", "K4K......", "K45K.....", "K456K....", "K4566K...", "K456K....", "K45K.....", "K4K......", "KK......."],
  ff: ["KK...KK....", "K4K..K4K...", "K45K.K45K..", "K456KK456K.", "K4566K4566K", "K456KK456K.", "K45K.K45K..", "K4K..K4K...", "KK...KK...."],
  pause: ["KKK...KKK", "K4K...K4K", "K45K.K45K", "K45K.K45K", "K45K.K45K", "K45K.K45K", "K45K.K45K", "K4K...K4K", "KKK...KKK"],
  upgrade: ["....K....", "...K4K...", "..K45K...", ".K456K...", "K45665K..", "..K45K...", "..K45K...", "..K45K...", "..KKKK..."],
  target: ["...KKK...", "..K444K..", ".K4K.K4K.", "K4K...K4K", "K4K.K.K4K", "K4K...K4K", ".K4K.K4K.", "..K444K..", "...KKK..."],
  star: ["....K....", "....K....", "...K4K...", "KKKK4KKKK", "K4555554K", ".K45554K.", ".K45554K.", "K45K.K54K", "KK.....KK"],
  check: ["........K", ".......K4", "......K45", "K....K455", "K4..K455.", "K45K455..", ".K4555...", "..K45....", "...K....."],
  cross: ["K.......K", "K4K...K4K", ".K4K.K4K.", "..K4K4K..", "...K4K...", "..K4K4K..", ".K4K.K4K.", "K4K...K4K", "K.......K"],
  back: ["....K....", "...K4K...", "..K45K...", ".K455K...", "K45555KKK", ".K455K444", "..K45K...", "...K4K...", "....K...."],
  refresh: ["..KKKK...", ".K4..4K..", "K4K..K4K.", "K4K...K4K", "K4K...K4K", "K4K..K4KK", ".K4.K444K", "..KKKKKK."],
  sound: ["...KK....", "..K4K.K..", ".K44K..K.", "K444K..K.", "K444K..K.", "K444K..K.", ".K44K..K.", "..K4K.K..", "...KK...."],
  mute: ["...KK....", "..K4K....", ".K44K.K.K", "K444K.K4K", "K444K..K.", "K444K.K4K", ".K44K.K.K", "..K4K....", "...KK...."],
  gear: ["...KKK...", ".KK444KK.", ".K45554K.", "KK45K54KK", "K45K.K54K", "KK45K54KK", ".K45554K.", ".KK444KK.", "...KKK..."],
  book: [".KKKKKKK.", "K455K455K", "K455K455K", "K455K455K", "K455K455K", "K455K455K", "K455K455K", "K444K444K", ".KKKKKKK."],
  heart: [".KK...KK.", "K45K.K54K", "K455K554K", "K4555554K", ".K45554K.", "..K454K..", "...K4K...", "....K...."],
  lock: ["..KKKK...", ".K4..4K..", ".K4..4K..", "KKKKKKKKK", "K4555554K", "K455K554K", "K455K554K", "K4555554K", "KKKKKKKKK"],
  bolt: ["....KK...", "...K45K..", "..K455K..", ".K4555K..", "K4555KK..", "..K55K...", ".K55K....", ".K5K.....", ".KK......"],
  snow: ["....K....", ".K.K4K.K.", "..K454K..", "KKK454KKK", ".K45554K.", "KKK454KKK", "..K454K..", ".K.K4K.K.", "....K...."],
  orb: ["..KKKK...", ".K3443K..", "K345543K.", "K345543K.", "K345543K.", "K344443K.", ".K3333K..", "..KKKK..."],
  sword: [".......KK", "......K5K", ".....K54K", "....K54K.", "K..K54K..", "K4K54K...", ".K44K....", "K44K.....", "KKK......"],
  shield: ["KKKKKKKKK", "K4555554K", "K4555554K", "K455K554K", "K455K554K", ".K45K54K.", ".K45554K.", "..K454K..", "...KKK..."],
  bomb: ["...KKK...", "..K444K..", ".K34443K.", "K3444443K", "K3444443K", "K3444443K", ".K34443K.", "..KKKKK.."],
};
function icon(rows, ramp = null) {
  const w = Math.max(...rows.map((r) => r.length)), h = rows.length, g = new Img(w, h);
  for (let y = 0; y < h; y++) for (let x = 0; x < rows[y].length; x++) {
    const ch = rows[y][x];
    if (ch === "." || ch === " ") continue;
    if (ch === "K") { g.set(x, y, K); continue; }
    const fam = ramp ?? ch, idx = parseInt(ch, 10) - 1;
    const list = PAL[fam];
    g.set(x, y, hex(list[clamp(idx, 0, list.length - 1)]));
  }
  return g;
}

const items = [];
const add = (name, img, extra = {}) => items.push({ name, img, ...extra });
add("panel", panel({ fill: hex("#161b2c"), border: hex("#3d4870"), hi: hex("#2a3352"), lo: hex("#0f1320") }).img, { margin: 5 });
add("panel_dark", panel({ fill: hex("#0d1019"), border: hex("#2a3152"), hi: hex("#171c2e"), lo: hex("#080a11") }).img, { margin: 5 });
add("panel_light", panel({ fill: hex("#232b47"), border: hex("#56639a"), hi: hex("#36406a"), lo: hex("#161b2e") }).img, { margin: 5 });
add("btn", panel({ size: 12, margin: 4, fill: hex("#2a3352"), border: hex("#4a5a8c"), hi: hex("#3a4670"), lo: hex("#1a2038") }).img, { margin: 4 });
add("btn_hover", panel({ size: 12, margin: 4, fill: hex("#3a4870"), border: hex("#7080c0"), hi: hex("#52629a"), lo: hex("#232c4a") }).img, { margin: 4 });
add("btn_press", panel({ size: 12, margin: 4, fill: hex("#1c2238"), border: hex("#2e3a5e"), hi: hex("#141828"), lo: hex("#28304e") }).img, { margin: 4 });
add("btn_disabled", panel({ size: 12, margin: 4, fill: hex("#191b26"), border: hex("#2a2d3c"), hi: hex("#20232f"), lo: hex("#11121a") }).img, { margin: 4 });
add("btn_gold", panel({ size: 12, margin: 4, fill: hex("#7a5418"), border: hex("#e0a83a"), hi: hex("#a8782a"), lo: hex("#4a320e") }).img, { margin: 4 });
add("btn_gold_hover", panel({ size: 12, margin: 4, fill: hex("#9a6c20"), border: hex("#ffd25e"), hi: hex("#c8963a"), lo: hex("#5e4012") }).img, { margin: 4 });
add("btn_red", panel({ size: 12, margin: 4, fill: hex("#6a1c24"), border: hex("#d42a30"), hi: hex("#8c2a32"), lo: hex("#3a0e14") }).img, { margin: 4 });
add("card_common", panel({ size: 18, margin: 6, fill: hex("#151a2b"), border: hex("#6a7290"), hi: hex("#242b44"), lo: hex("#0d1019") }).img, { margin: 6 });
add("card_rare", panel({ size: 18, margin: 6, fill: hex("#121a30"), border: hex("#3f8cff"), hi: hex("#1c2a4e"), lo: hex("#0a0f1e") }).img, { margin: 6 });
add("card_epic", panel({ size: 18, margin: 6, fill: hex("#1a1230"), border: hex("#c684ff"), hi: hex("#2c1e50"), lo: hex("#0f0a1e") }).img, { margin: 6 });
add("slot", panel({ size: 12, margin: 4, fill: hex("#0b0d15"), border: hex("#262c48"), hi: hex("#141828"), lo: hex("#1c2136") }).img, { margin: 4 });
const FAMILY = { coin: "g", flame: "f", skull: "b", play: "u", ff: "u", pause: "u", upgrade: "n", target: "r", star: "g", check: "n", cross: "r", back: "u", refresh: "u", sound: "u", mute: "u", gear: "s", book: "b", heart: "r", lock: "s", bolt: "g", snow: "i", orb: "p", sword: "s", shield: "u", bomb: "s" };
for (const [name, rows] of Object.entries(ICONS)) add(name, icon(rows, FAMILY[name]));

// pack: shelves, 2 px apart
const AW = 256;
let x = 2, y = 2, rowH = 0;
const regions = {};
for (const it of items) {
  if (x + it.img.w + 2 > AW) { x = 2; y += rowH + 2; rowH = 0; }
  regions[it.name] = { x, y, w: it.img.w, h: it.img.h, ...(it.margin ? { margin: it.margin } : {}) };
  x += it.img.w + 2;
  rowH = Math.max(rowH, it.img.h);
}
const atlas = new Img(AW, y + rowH + 2);
for (const it of items) { const r = regions[it.name]; atlas.blit(it.img, r.x, r.y); }
import { mkdirSync } from "node:fs";
mkdirSync(OUT, { recursive: true });
const { encodePNG } = await import((await import("node:url")).pathToFileURL(join((await import("./lib.mjs")).findPixelfx(), "tools", "lib", "png.mjs")).href);
writeFileSync(join(OUT, "ui.png"), encodePNG(atlas.w, atlas.h, atlas.d));
writeFileSync(join(OUT, "ui.json"), JSON.stringify({ size: [atlas.w, atlas.h], regions }, null, 1));

// preview at 8x on the night colour
const Sc = 8, PW = atlas.w * Sc, PH = atlas.h * Sc, out = new Uint8ClampedArray(PW * PH * 4);
for (let i = 0; i < PW * PH; i++) { out[i * 4] = 20; out[i * 4 + 1] = 32; out[i * 4 + 2] = 30; out[i * 4 + 3] = 255; }
for (let y = 0; y < PH; y++) for (let x = 0; x < PW; x++) {
  const si = (Math.floor(y / Sc) * atlas.w + Math.floor(x / Sc)) * 4, a = atlas.d[si + 3] / 255, di = (y * PW + x) * 4;
  for (let c = 0; c < 3; c++) out[di + c] = atlas.d[si + c] * a + out[di + c] * (1 - a);
}
writeFileSync(join(ROOT, "build", "ui_preview.png"), encodePNG(PW, PH, out));
console.log("ui atlas", atlas.w, "x", atlas.h, Object.keys(regions).length, "regions");
