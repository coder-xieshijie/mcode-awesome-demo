// Small sprites the game draws itself: projectiles, cursor, contact shadow, the build cursor.
import { join } from "node:path";
import { PAL, R, Sheet, ROOT, canvas, frame, merge, layer, orb, box, ink, hex, preview } from "./lib.mjs";

const OUT = join(ROOT, "assets", "sprites", "misc");
const METAL = PAL.metal, ARCANE = PAL.arcane, ICE = PAL.ice;
const K = hex("#0a0b12");

function cannonball() {
  const g = canvas(10, 10, 5, 5);
  const L = layer(g);
  orb(L, 0, 0, 3.6, ["#0c0e14", "#1c2230", "#2e3648", "#4a5468", "#6e7a90", "#9aa6ba"], { t: 0.5 });
  L.outline(ink());
  merge(g, L);
  return g;
}

function arcaneOrb(f) {
  const g = canvas(12, 12, 6, 6), r = [3.2, 3.6, 4, 3.6][f];
  const L = layer(g);
  orb(L, 0, 0, r, ARCANE, { t: 0.55 });
  L.outline(ink());
  merge(g, L);
  return { g, glow: (p) => { p.glow(0, 0, 9, R(ARCANE, 0.62), 0.6); p.glow(0, 0, 4, R(ARCANE, 0.95), 0.7); } };
}

function frostShard(f) {
  const g = canvas(10, 10, 5, 5), L = layer(g);
  const w = [2.2, 2.6, 2.2, 1.8][f];
  L.shade(-4, -4, 4, 4, (x, y) => {
    const nx = x / w, ny = y / 4.4;
    if (Math.abs(nx) + Math.abs(ny) > 1) return 0;
    return R(ICE, nx < -0.1 ? 0.9 : 0.6 - nx * 0.1);
  });
  L.outline(ink());
  merge(g, L);
  return g;
}

/** A dithered contact shadow, used under flying enemies and lobbed shots. */
function contactShadow(w, h) {
  const g = canvas(w, h, w / 2, h / 2);
  g.shade(-w / 2, -h / 2, w / 2, h / 2, (x, y, o) => {
    const nx = x / (w / 2), ny = y / (h / 2), d = nx * nx + ny * ny;
    if (d > 1) return 0;
    o.a = d < 0.45 ? 0.5 : d < 0.75 ? 0.32 : 0.16;
    return hex("#05040a");
  });
  return g;
}

function cursor() {
  const rows = [
    "K...........",
    "KK..........",
    "K4K.........",
    "K45K........",
    "K455K.......",
    "K4555K......",
    "K45555K.....",
    "K455555K....",
    "K4555555K...",
    "K45555555K..",
    "K45555KKKKK.",
    "K45K45K.....",
    "K4K.K45K....",
    "KK..K45K....",
    "K....K45K...",
    ".....KKKK...",
  ];
  const g = canvas(12, 16, 0, 0), pal = { K, 4: hex("#f2f0fa"), 5: hex("#b8b6cc") };
  g.sprite(rows, pal, 0, 0);
  return g;
}

/** Corner brackets shown on the tile under the mouse while placing a tower. */
function buildCursor(ok) {
  const g = canvas(24, 24, 0, 0), c = ok ? hex("#7ee84c") : hex("#ff5a50"), d = ok ? hex("#2f9a45") : hex("#a01824");
  for (const [x0, y0, sx, sy] of [[0, 0, 1, 1], [23, 0, -1, 1], [0, 23, 1, -1], [23, 23, -1, -1]]) {
    for (let i = 0; i < 6; i++) { g.set(x0 + sx * i, y0, c); g.set(x0, y0 + sy * i, c); }
    g.set(x0 + sx, y0 + sy, d);
  }
  return g;
}

const sheets = [];
const mk = (name, g, glow = null) => { const s = new Sheet(name, g.w, g.h, [-g.x0, -g.y0]); s.add(frame(g, g.w, g.h, -g.x0, -g.y0, glow)); s.save(OUT); sheets.push(s); };
mk("cannonball", cannonball());
{ const s = new Sheet("orb", 12, 12, [6, 6]); s.fps = 10; for (let f = 0; f < 4; f++) { const { g, glow } = arcaneOrb(f); s.add(frame(g, 12, 12, 6, 6, glow)); } s.save(OUT); sheets.push(s); }
{ const s = new Sheet("shard", 10, 10, [5, 5]); s.fps = 12; for (let f = 0; f < 4; f++) s.add(frame(frostShard(f), 10, 10, 5, 5)); s.save(OUT); sheets.push(s); }
mk("shadow", contactShadow(18, 7));
mk("cursor", cursor());
mk("build_ok", buildCursor(true));
mk("build_bad", buildCursor(false));
preview(sheets, join(ROOT, "build", "misc_preview.png"), { K: 8 });
console.log("misc written");
