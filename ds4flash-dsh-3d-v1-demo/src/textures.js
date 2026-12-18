import * as THREE from 'three';
import { rng, clamp } from './util.js';

const FONT_SANS = '"Helvetica Neue", Helvetica, Arial, sans-serif';
const FONT_BLACK = '"Arial Black", "Helvetica Neue", Arial, sans-serif';
const FONT_SERIF = 'Georgia, "Times New Roman", serif';
const FONT_MONO = 'Menlo, Consolas, monospace';

export function cv(w, h) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; return c;
}
export function ctex(c, opts = {}) {
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = opts.linear ? THREE.NoColorSpace : THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = opts.clamp ? THREE.ClampToEdgeWrapping : THREE.RepeatWrapping;
  t.anisotropy = opts.aniso ?? 8;
  t.needsUpdate = true;
  return t;
}
function rr(ctx, x, y, w, h, r) {
  r = Math.min(r, w / 2, h / 2);
  ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
}
function fillRR(ctx, x, y, w, h, r, fill) { rr(ctx, x, y, w, h, r); ctx.fillStyle = fill; ctx.fill(); }
function drawSpaced(ctx, text, cx, cy, spacing, fill, glowColor, glowBlur) {
  const chars = [...text]; let total = 0; for (const c of chars) total += ctx.measureText(c).width + spacing; total -= spacing;
  let x = cx - total / 2;
  for (const c of chars) {
    if (glowColor) { ctx.shadowColor = glowColor; ctx.shadowBlur = glowBlur ?? 18; }
    ctx.fillStyle = fill; ctx.fillText(c, x, cy); x += ctx.measureText(c).width + spacing;
  }
  ctx.shadowBlur = 0;
}
function fitFont(ctx, text, maxW, basePx, family, weight = '800') {
  let px = basePx;
  do { ctx.font = `${weight} ${px}px ${family}`; if (ctx.measureText(text).width <= maxW) break; px -= 2; } while (px > 10);
  return px;
}
function noise(ctx, w, h, count, alpha, r, colors = ['#000', '#fff']) {
  for (let i = 0; i < count; i++) {
    ctx.globalAlpha = alpha * (.25 + r() * .75); ctx.fillStyle = colors[Math.floor(r() * colors.length)];
    const s = .5 + r() * 2.2; ctx.fillRect(r() * w, r() * h, s, s);
  }
  ctx.globalAlpha = 1;
}

// ---------- surfaces ----------
function asphalt() {
  const c = cv(512, 512), x = c.getContext('2d'), r = rng(11);
  let g = x.createLinearGradient(0, 0, 512, 512); g.addColorStop(0, '#1b1e24'); g.addColorStop(.5, '#252931'); g.addColorStop(1, '#181b20');
  x.fillStyle = g; x.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 9000; i++) {
    x.globalAlpha = .08 + r() * .22; x.fillStyle = r() > .5 ? '#69707b' : '#07090c';
    const s = .5 + r() * 2.4; x.fillRect(r() * 512, r() * 512, s, s);
  }
  x.globalAlpha = .12; x.strokeStyle = '#05070a'; x.lineWidth = 1.2;
  for (let i = 0; i < 9; i++) { x.beginPath(); let px = r() * 512, py = r() * 512; x.moveTo(px, py); for (let k = 0; k < 9; k++) { px += (r() - .5) * 60; py += (r() - .5) * 60; x.lineTo(px, py); } x.stroke(); }
  for (let i = 0; i < 16; i++) { const px = r() * 512, py = r() * 512, rr2 = 16 + r() * 60; const gg = x.createRadialGradient(px, py, 0, px, py, rr2); gg.addColorStop(0, 'rgba(80,95,120,.15)'); gg.addColorStop(1, 'rgba(80,95,120,0)'); x.fillStyle = gg; x.fillRect(px - rr2, py - rr2, rr2 * 2, rr2 * 2); }
  x.globalAlpha = 1;
  return ctex(c, { clamp: false });
}
function pavers() {
  const c = cv(512, 512), x = c.getContext('2d'), r = rng(21);
  x.fillStyle = '#34363b'; x.fillRect(0, 0, 512, 512);
  const n = 4, s = 512 / n;
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
    const off = r() * 10;
    x.fillStyle = `rgb(${78 + off},${82 + off},${88 + off})`; x.fillRect(i * s + 2, j * s + 2, s - 4, s - 4);
    const g = x.createLinearGradient(i * s, j * s, i * s + s, j * s + s); g.addColorStop(0, 'rgba(255,255,255,.06)'); g.addColorStop(1, 'rgba(0,0,0,.12)');
    x.fillStyle = g; x.fillRect(i * s + 2, j * s + 2, s - 4, s - 4);
  }
  for (let i = 0; i < 160; i++) { x.globalAlpha = .25; x.fillStyle = r() > .5 ? '#0c0d10' : '#a1a6ad'; const q = 1 + r() * 3; x.beginPath(); x.arc(r() * 512, r() * 512, q, 0, 6.3); x.fill(); }
  x.globalAlpha = .22; x.strokeStyle = '#17191d'; x.lineWidth = 2.6;
  for (let i = 0; i < 4; i++) { x.beginPath(); x.moveTo(r() * 512, 0); x.bezierCurveTo(r() * 512, 170, r() * 512, 340, r() * 512, 512); x.stroke(); }
  x.globalAlpha = 1;
  return ctex(c);
}
function brick(base = [92, 54, 44]) {
  const c = cv(256, 256), x = c.getContext('2d'), r = rng(31 + base[0]);
  x.fillStyle = `rgb(${base[0]},${base[1]},${base[2]})`; x.fillRect(0, 0, 256, 256);
  const bh = 16, bw = 42;
  for (let row = 0; row < 16; row++) for (let col = -1; col < 7; col++) {
    const bx = col * bw + (row % 2 ? bw / 2 : 0), by = row * bh, v = (r() - .5) * 32;
    x.fillStyle = `rgb(${clamp(base[0] + v, 0, 255) | 0},${clamp(base[1] + v * .65, 0, 255) | 0},${clamp(base[2] + v * .55, 0, 255) | 0})`;
    x.fillRect(bx + 1.5, by + 1.5, bw - 3, bh - 3);
  }
  x.globalAlpha = .34; x.strokeStyle = '#161211'; x.lineWidth = 1.5;
  for (let row = 0; row <= 16; row++) { x.beginPath(); x.moveTo(0, row * bh); x.lineTo(256, row * bh); x.stroke(); }
  x.globalAlpha = .16; noise(x, 256, 256, 1200, .5, r, ['#000', '#fff']);
  x.globalAlpha = 1;
  return ctex(c);
}
function concrete() {
  const c = cv(512, 512), x = c.getContext('2d'), r = rng(41);
  x.fillStyle = '#6d7176'; x.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 14; i++) {
    const px = r() * 512, py = r() * 512, rad = 30 + r() * 120;
    const g = x.createRadialGradient(px, py, 0, px, py, rad); g.addColorStop(0, r() > .5 ? 'rgba(20,22,25,.2)' : 'rgba(200,205,210,.12)'); g.addColorStop(1, 'rgba(0,0,0,0)');
    x.fillStyle = g; x.fillRect(px - rad, py - rad, rad * 2, rad * 2);
  }
  noise(x, 512, 512, 5000, .2, r, ['#15171a', '#e3e7eb']);
  for (let i = 0; i < 12; i++) { x.globalAlpha = .14; x.strokeStyle = '#111'; x.lineWidth = 1; x.beginPath(); x.moveTo(r() * 512, r() * 512); x.lineTo(r() * 512, r() * 512); x.stroke(); }
  x.globalAlpha = .4; x.strokeStyle = '#3b3e42'; x.lineWidth = 2;
  for (let i = 0; i <= 2; i++) { x.beginPath(); x.moveTo(0, i * 256); x.lineTo(512, i * 256); x.stroke(); x.beginPath(); x.moveTo(i * 256, 0); x.lineTo(i * 256, 512); x.stroke(); }
  x.globalAlpha = 1;
  return ctex(c);
}
function tiles({ base = '#d8dde0', grout = '#8d969e', cols = 8, rows = 10, accent = null, accentEvery = 4, seed = 51 } = {}) {
  const c = cv(512, 512), x = c.getContext('2d'), r = rng(seed);
  x.fillStyle = grout; x.fillRect(0, 0, 512, 512);
  const tw = 512 / cols, th = 512 / rows;
  for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) {
    let col = accent && j % accentEvery === accentEvery - 1 ? accent : base;
    const v = (r() - .5) * 12;
    x.fillStyle = col; x.fillRect(i * tw + 1.5, j * th + 1.5, tw - 3, th - 3);
    x.fillStyle = `rgba(${v > 0 ? '255,255,255' : '0,0,0'},${Math.abs(v) / 130})`; x.fillRect(i * tw + 1.5, j * th + 1.5, tw - 3, th - 3);
    const g = x.createLinearGradient(i * tw, j * th, (i + 1) * tw, (j + 1) * th); g.addColorStop(0, 'rgba(255,255,255,.18)'); g.addColorStop(.5, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(0,0,0,.1)');
    x.fillStyle = g; x.fillRect(i * tw + 1.5, j * th + 1.5, tw - 3, th - 3);
  }
  x.globalAlpha = .08; noise(x, 512, 512, 1800, .6, r, ['#000', '#fff']);
  x.globalAlpha = 1;
  return ctex(c);
}
function terrazzo() {
  const c = cv(512, 512), x = c.getContext('2d'), r = rng(61);
  x.fillStyle = '#5d6065'; x.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 3800; i++) {
    x.globalAlpha = .22 + r() * .35; x.fillStyle = ['#b7bdc3', '#8d939a', '#d8dce0', '#3d4045', '#6e6a5f', '#a3987f'][Math.floor(r() * 6)];
    const s = .8 + r() * 3.5; x.beginPath(); x.ellipse(r() * 512, r() * 512, s * 1.5, s, r() * 3, 0, 6.3); x.fill();
  }
  x.globalAlpha = .16; x.strokeStyle = '#262a2e'; x.lineWidth = 2;
  for (let i = 0; i < 3; i++) { x.beginPath(); x.moveTo(0, i * 171); x.lineTo(512, i * 171 + 20); x.stroke(); }
  x.globalAlpha = 1;
  return ctex(c);
}
function tactile() {
  const c = cv(256, 256), x = c.getContext('2d'), r = rng(71);
  x.fillStyle = '#b48c25'; x.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) {
    const px = i * 32 + 16, py = j * 32 + 16;
    x.fillStyle = '#6e5312'; x.beginPath(); x.arc(px + 1.5, py + 2.5, 9, 0, 6.3); x.fill();
    x.fillStyle = '#e6bd48'; x.beginPath(); x.arc(px, py, 8.5, 0, 6.3); x.fill();
    x.fillStyle = 'rgba(255,255,255,.25)'; x.beginPath(); x.arc(px - 2, py - 2, 4, 0, 6.3); x.fill();
  }
  x.globalAlpha = .2; noise(x, 256, 256, 800, .5, r, ['#000', '#fff']);
  x.globalAlpha = 1;
  return ctex(c);
}
function soilStrata() {
  const c = cv(1024, 1024), x = c.getContext('2d'), r = rng(81);
  const layers = [
    [0.00, '#4c392b'], [0.07, '#5d4633'], [0.22, '#7b583c'], [0.38, '#8c6742'], [0.52, '#9b7b54'],
    [0.64, '#6e5944'], [0.74, '#52504c'], [0.86, '#48494d'], [0.94, '#36393f'], [1.0, '#282a30'],
  ];
  x.fillStyle = layers[0][1]; x.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < layers.length; i++) {
    const y0 = layers[i][0] * 1024, y1 = (i + 1 < layers.length ? layers[i + 1][0] : 1) * 1024;
    x.fillStyle = layers[i][1]; x.fillRect(0, y0, 1024, y1 - y0 + 2);
    // wavy overlap band
    x.globalAlpha = .35; x.fillStyle = i % 2 ? '#2c2119' : '#1f1914';
    x.beginPath(); x.moveTo(0, y0 + 5); for (let px = 0; px <= 1024; px += 64) x.lineTo(px, y0 + 5 + Math.sin(px * .021 + i) * 7 + (r() - .5) * 8); x.lineTo(1024, y0 + 20); x.lineTo(0, y0 + 20); x.fill(); x.globalAlpha = 1;
  }
  // strata bands
  for (let i = 0; i < 28; i++) {
    const y = 40 + r() * 950, h = 2 + r() * 16, l = 80 + r() * 700;
    x.globalAlpha = .1 + r() * .18; x.fillStyle = ['#16110d', '#c69b66', '#8f5e3d', '#3e3228', '#d8b988'][Math.floor(r() * 5)];
    x.beginPath(); x.ellipse(80 + r() * 860, y, l, h, (r() - .5) * .08, 0, 6.3); x.fill();
  }
  // stones, bricks and roots
  for (let i = 0; i < 260; i++) {
    const px = r() * 1024, py = 70 + r() * 930, rad = 3 + r() * 18, col = ['#8e8d88', '#b8b2a4', '#5c5955', '#a07a55', '#6d5a48'][Math.floor(r() * 5)];
    x.globalAlpha = .35 + r() * .4; x.fillStyle = col;
    x.beginPath(); x.ellipse(px, py, rad * (1 + r()), rad * (.5 + r() * .5), r() * 3, 0, 6.3); x.fill();
    x.globalAlpha = .35; x.fillStyle = '#16110e'; x.beginPath(); x.ellipse(px + 2.5, py + 2.5, rad * 1.05, rad * .55, r() * 3, 0, 6.3); x.fill();
  }
  for (let i = 0; i < 14; i++) {
    x.strokeStyle = '#2e2117'; x.globalAlpha = .55; x.lineWidth = 1.5 + r() * 2; x.beginPath();
    let px = r() * 1024, py = 40 + r() * 300; x.moveTo(px, py);
    for (let k = 0; k < 7; k++) { px += (r() - .5) * 70; py += 20 + r() * 40; x.lineTo(px, py); }
    x.stroke();
  }
  for (let i = 0; i < 12; i++) { x.save(); x.translate(r() * 1024, 180 + r() * 700); x.rotate((r() - .5) * .7); x.globalAlpha = .3; x.fillStyle = '#6b4b3a'; x.fillRect(-18, -8, 36 + r() * 20, 10 + r() * 8); x.restore(); }
  x.globalAlpha = .15; noise(x, 1024, 1024, 7000, .6, r, ['#000', '#d9c5a6']);
  x.globalAlpha = 1;
  return ctex(c);
}
function soilTop() {
  const c = cv(512, 512), x = c.getContext('2d'), r = rng(91);
  x.fillStyle = '#3a2c20'; x.fillRect(0, 0, 512, 512);
  noise(x, 512, 512, 4000, .35, r, ['#17110c', '#8a6b4c', '#5b4632']);
  for (let i = 0; i < 80; i++) { x.globalAlpha = .35; x.fillStyle = ['#8e8d88', '#5c5955', '#a07a55'][Math.floor(r() * 3)]; x.beginPath(); x.ellipse(r() * 512, r() * 512, 3 + r() * 12, 2 + r() * 7, r() * 3, 0, 6.3); x.fill(); }
  x.globalAlpha = 1;
  return ctex(c);
}

// ---------- facades ----------
export function makeFacade({ width, height, wall = '#5b3b30', kind = 'brick', seed = 1, trim = '#2a2522', lit = 0.42, shopBase = '#15161a', accent = '#d8a25c', side = false }) {
  const W = 512, H = 1024;
  const c = cv(W, H), x = c.getContext('2d'), e = cv(W, H), ex = e.getContext('2d'), r = rng(seed);
  ex.fillStyle = '#000'; ex.fillRect(0, 0, W, H);
  x.fillStyle = wall; x.fillRect(0, 0, W, H);
  // wall texture
  if (kind === 'brick') {
    const bh = H / 90, bw = W / 18;
    for (let row = 0; row < 95; row++) for (let col = -1; col < 20; col++) {
      const bx = col * bw + (row % 2 ? bw / 2 : 0), by = row * bh, v = (r() - .5) * 26;
      x.globalAlpha = .28; x.fillStyle = v > 0 ? `rgba(255,215,180,${v / 300})` : `rgba(0,0,0,${-v / 200})`; x.fillRect(bx + 1, by + 1, bw - 2, bh - 2);
    }
    x.globalAlpha = .2; x.strokeStyle = '#1a1210'; x.lineWidth = 1.2;
    for (let row = 0; row < 95; row++) { x.beginPath(); x.moveTo(0, row * bh); x.lineTo(W, row * bh); x.stroke(); }
  } else if (kind === 'panel') {
    for (let i = 0; i < 30; i++) { x.globalAlpha = .1; x.fillStyle = r() > .5 ? '#fff' : '#000'; x.fillRect(r() * W, r() * H, 20 + r() * 90, 1 + r() * 3); }
    x.globalAlpha = .28; x.strokeStyle = '#0e1012'; x.lineWidth = 2;
    for (let y = 0; y < H; y += H / 12) { x.beginPath(); x.moveTo(0, y); x.lineTo(W, y); x.stroke(); }
  } else {
    for (let i = 0; i < 18; i++) { const px = r() * W, py = r() * H, rad = 60 + r() * 150; const g = x.createRadialGradient(px, py, 0, px, py, rad); g.addColorStop(0, r() > .5 ? 'rgba(255,238,212,.11)' : 'rgba(0,0,0,.17)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(px - rad, py - rad, rad * 2, rad * 2); }
    x.globalAlpha = .15; noise(x, W, H, 5000, .5, r, ['#000', '#fff']);
  }
  // dark ground floor backing (3D shop front sits in front of it)
  const scale = H / height;
  const groundH = 5.0 * scale;
  x.fillStyle = shopBase; x.fillRect(0, H - groundH, W, groundH);
  // soot / rain streaks
  for (let i = 0; i < 22; i++) {
    const px = r() * W, len = 60 + r() * 240; const g = x.createLinearGradient(0, 0, 0, len);
    g.addColorStop(0, 'rgba(0,0,0,.35)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.save(); x.translate(px, r() * H * .5 + 20); x.fillRect(0, 0, 2 + r() * 6, len); x.restore();
  }
  // upper floors
  const upperH = height - 5.0;
  const floorH = 3.05;
  const floors = Math.max(2, Math.floor(upperH / floorH));
  const cols = Math.max(3, Math.round(width / 1.72));
  const left = W * .08, usableW = W * .84, colW = usableW / cols;
  const winW = Math.min(colW * .56, .82 * scale), winH = 1.42 * scale;
  for (let f = 0; f < floors; f++) {
    const floorY = H - groundH - (f + 1) * (upperH * scale / floors);
    const floorTop = floorY, floorBottom = floorY + (upperH * scale / floors);
    // ledge
    x.globalAlpha = .7; x.fillStyle = trim; x.fillRect(0, floorBottom - 3, W, 5);
    x.globalAlpha = .35; x.fillStyle = 'rgba(255,235,205,.25)'; x.fillRect(0, floorBottom - 6, W, 2);
    ex.globalAlpha = .25; ex.fillStyle = '#6b5a40'; ex.fillRect(0, floorBottom - 4, W, 3);
    x.globalAlpha = 1;
    for (let cidx = 0; cidx < cols; cidx++) {
      const cx = left + colW * (cidx + .5);
      const wy = floorTop + (floorBottom - floorTop) * .18;
      const wx = cx - winW / 2;
      // trim surround
      x.fillStyle = trim; x.fillRect(wx - 7, wy - 8, winW + 14, winH + 17);
      x.fillStyle = 'rgba(255,255,255,.07)'; x.fillRect(wx - 7, wy - 8, winW + 14, 2);
      // glass
      let litWin = r() < lit;
      const warm = r() < .68;
      const glass = x.createLinearGradient(wx, wy, wx + winW, wy + winH);
      if (litWin) {
        const colA = warm ? '#ffb45c' : '#a9dcff', colB = warm ? '#c16b2a' : '#4f8cbb';
        glass.addColorStop(0, '#ffe3ad'); glass.addColorStop(.5, colA); glass.addColorStop(1, colB);
      } else { glass.addColorStop(0, '#141b25'); glass.addColorStop(.55, '#25313e'); glass.addColorStop(1, '#0b1016'); }
      x.fillStyle = glass; x.fillRect(wx, wy, winW, winH);
      if (litWin) {
        // curtains and silhouettes
        x.fillStyle = warm ? 'rgba(255,236,190,.35)' : 'rgba(220,242,255,.35)';
        x.fillRect(wx, wy, winW * (.18 + r() * .2), winH);
        if (r() < .4) { x.fillStyle = warm ? 'rgba(110,60,20,.65)' : 'rgba(30,60,85,.65)'; x.fillRect(wx + winW * .45, wy + winH * .55, winW * .28, winH * .45); x.beginPath(); x.arc(wx + winW * .59, wy + winH * .48, winW * .095, 0, 6.3); x.fill(); }
        // blinds
        if (r() < .3) { x.fillStyle = 'rgba(30,20,14,.4)'; for (let yy = wy; yy < wy + winH * .5; yy += 5) x.fillRect(wx, yy, winW, 2); }
        // emissive copy
        ex.fillStyle = warm ? '#ffb055' : '#8ccfff'; ex.globalAlpha = .95;
        ex.fillRect(wx + 4, wy + 4, winW - 8, winH - 8);
        ex.fillStyle = warm ? '#ffe0a2' : '#d7eeff'; ex.globalAlpha = .5;
        ex.fillRect(wx + 4, wy + 4, winW - 8, winH * .32);
        if (r() < .5) { ex.fillStyle = 'rgba(25,18,12,.7)'; ex.fillRect(wx + winW * .2, wy + winH * .58, winW * .25, winH * .42); }
      } else {
        x.fillStyle = 'rgba(170,205,230,.08)'; x.beginPath(); x.moveTo(wx, wy + winH); x.lineTo(wx + winW * .55, wy); x.lineTo(wx + winW * .82, wy); x.lineTo(wx + winW * .27, wy + winH); x.fill();
      }
      // mullions
      x.fillStyle = trim; x.fillRect(cx - 2, wy, 4, winH); x.fillRect(wx, wy + winH * .48, winW, 3.5);
      x.fillStyle = 'rgba(240,240,240,.15)'; x.fillRect(wx, wy, winW, 2);
      // sill
      x.fillStyle = trim; x.fillRect(wx - 10, wy + winH + 8, winW + 20, 5);
      // occasional AC unit
      if (r() < .15) { x.fillStyle = '#8b9094'; x.fillRect(wx + winW * .25, wy + winH + 13, winW * .5, 22); x.fillStyle = '#40454a'; for (let yy = 0; yy < 3; yy++) x.fillRect(wx + winW * .3, wy + winH + 17 + yy * 5, winW * .4, 2); }
    }
    // floor division / noise
    x.globalAlpha = .45; x.fillStyle = trim; x.fillRect(0, floorBottom - 2, W, 4); x.globalAlpha = 1;
  }
  // vertical drainpipes
  x.fillStyle = trim; x.fillRect(W * .035, 0, 6, H - groundH); x.fillRect(W * .955, 0, 5, H - groundH);
  x.fillStyle = 'rgba(255,255,255,.08)'; x.fillRect(W * .035, 0, 2, H - groundH);
  // top parapet
  x.fillStyle = trim; x.fillRect(0, 0, W, 12);
  ex.fillStyle = '#000'; ex.fillRect(0, H - groundH, W, groundH);
  // bottom fade/grime
  x.globalAlpha = .45; const gg = x.createLinearGradient(0, H - groundH - 80, 0, H - groundH); gg.addColorStop(0, 'rgba(0,0,0,0)'); gg.addColorStop(1, 'rgba(0,0,0,.7)'); x.fillStyle = gg; x.fillRect(0, H - groundH - 80, W, 80); x.globalAlpha = 1;
  // neon strip accent on some buildings
  if (accent) {
    x.shadowColor = accent; x.shadowBlur = 18; x.fillStyle = accent; x.fillRect(W * .08, H - groundH - 8, W * .84, 3);
    ex.shadowColor = accent; ex.shadowBlur = 18; ex.fillStyle = accent; ex.fillRect(W * .08, H - groundH - 8, W * .84, 3);
    x.shadowBlur = 0; ex.shadowBlur = 0;
  }
  return { map: ctex(c), emissive: ctex(e) };
}

// ---------- shop windows ----------
export function makeShopInterior(type = 'ramen') {
  const W = 512, H = 300, c = cv(W, H), x = c.getContext('2d'), r = rng(type.length * 17 + 3);
  const palettes = {
    ramen: ['#2a1209', '#ff8a3a', '#ffd08a', '#8e2f12', '#ffe8c2'],
    cinema: ['#110d2b', '#ff4b9d', '#6fd8ff', '#e2bbff', '#ffe8a8'],
    books: ['#22170d', '#ffb04b', '#ffe0a0', '#6b3d1e', '#fff0cc'],
    mart: ['#0b1a18', '#8fffe0', '#e8fff8', '#2d7d66', '#ffffff'],
    bar: ['#130b1b', '#ff3f8e', '#59d7ff', '#ffc76a', '#ffe2b0'],
    news: ['#1a1410', '#ffd56a', '#ff6b5f', '#e7e2d8', '#ffffff'],
  };
  const [bg, a, b, d, light] = palettes[type] || palettes.ramen;
  let g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#08080b'); g.addColorStop(.2, bg); g.addColorStop(1, '#050506');
  x.fillStyle = g; x.fillRect(0, 0, W, H);
  // ceiling strip lights
  for (let i = 0; i < 2; i++) {
    x.shadowColor = light; x.shadowBlur = 26; x.fillStyle = light; x.fillRect(40, 18 + i * 22, 430, 7); x.shadowBlur = 0;
    x.fillStyle = 'rgba(255,255,255,.35)'; x.fillRect(60, 10 + i * 22, 390, 18);
  }
  if (type === 'ramen') {
    x.fillStyle = '#7a3a17'; x.fillRect(0, 180, W, 120);
    x.fillStyle = '#b55a24'; x.fillRect(0, 214, W, 86);
    x.fillStyle = '#2a130a'; x.fillRect(0, 204, W, 10);
    for (let i = 0; i < 4; i++) { const px = 70 + i * 125; x.fillStyle = '#3a1a0c'; x.fillRect(px - 6, 235, 12, 55); x.fillStyle = '#9c4217'; x.beginPath(); x.ellipse(px, 233, 34, 9, 0, 0, 6.3); x.fill(); }
    for (let i = 0; i < 9; i++) { const px = 50 + i * 55; x.shadowColor = '#ffb45c'; x.shadowBlur = 22; x.fillStyle = '#ffe1ad'; x.beginPath(); x.arc(px, 70 + (i % 2) * 16, 13, 0, 6.3); x.fill(); x.shadowBlur = 0; x.fillStyle = '#3e1a0b'; x.fillRect(px - 1, 18, 2, 44); }
    for (let i = 0; i < 5; i++) { x.fillStyle = 'rgba(30,14,8,.85)'; const px = 60 + r() * 400; x.beginPath(); x.arc(px, 170, 14, 0, 6.3); x.fill(); x.fillRect(px - 22, 184, 44, 60); }
    x.strokeStyle = 'rgba(255,226,190,.22)'; x.lineWidth = 9; for (let i = 0; i < 3; i++) { x.beginPath(); x.moveTo(120 + i * 110, 150); x.bezierCurveTo(160 + i * 110, 110, 80 + i * 110, 100, 140 + i * 110, 60); x.stroke(); }
  } else if (type === 'cinema') {
    g = x.createLinearGradient(0, 0, W, H); g.addColorStop(0, '#1d1044'); g.addColorStop(.5, '#0d1a42'); g.addColorStop(1, '#300b2c'); x.fillStyle = g; x.fillRect(0, 50, W, H - 50);
    for (let i = 0; i < 4; i++) { x.fillStyle = i % 2 ? a : b; x.globalAlpha = .85; x.fillRect(38 + i * 114, 95, 90, 136); x.globalAlpha = 1; x.fillStyle = 'rgba(10,5,20,.6)'; x.fillRect(48 + i * 114, 150, 70, 80); x.fillStyle = 'rgba(255,255,255,.7)'; x.fillRect(48 + i * 114, 216, 70, 4); }
    for (let i = 0; i < 17; i++) { x.shadowColor = light; x.shadowBlur = 15; x.fillStyle = light; x.beginPath(); x.arc(18 + i * 30, 76, 5.5, 0, 6.3); x.fill(); }
    x.shadowBlur = 0; x.fillStyle = 'rgba(255,255,255,.06)'; for (let i = 0; i < 7; i++) x.fillRect(0, 235 + i * 10, W, 2);
  } else if (type === 'books') {
    for (let row = 0; row < 4; row++) {
      const ry = 96 + row * 45; x.fillStyle = '#3b2312'; x.fillRect(22, ry + 34, W - 44, 6);
      for (let i = 0; i < 45; i++) { const px = 28 + i * 10.5, hgt = 18 + r() * 22; x.fillStyle = ['#c99855', '#8d4f2b', '#e2c07a', '#4f6b52', '#6f3c3c', '#b2874a', '#e6d9bd', '#3f5264'][Math.floor(r() * 8)]; x.fillRect(px, ry + 34 - hgt, 7, hgt); }
    }
    x.fillStyle = '#1d120a'; x.fillRect(300, 190, 190, 100); x.fillStyle = '#5e3a1e'; x.fillRect(292, 182, 206, 14);
    x.shadowColor = '#ffc36b'; x.shadowBlur = 26; x.fillStyle = '#ffe3ae'; x.beginPath(); x.arc(362, 158, 16, 0, 6.3); x.fill(); x.fillRect(357, 160, 10, 34);
    x.shadowBlur = 0; x.fillStyle = 'rgba(20,12,7,.85)'; x.beginPath(); x.arc(462, 152, 13, 0, 6.3); x.fill(); x.fillRect(443, 165, 38, 35);
  } else if (type === 'mart') {
    x.fillStyle = '#17372f'; x.fillRect(0, 108, W, 192);
    for (let row = 0; row < 3; row++) {
      x.fillStyle = '#d7f5ec'; x.fillRect(22, 128 + row * 52, W - 44, 5);
      for (let i = 0; i < 60; i++) { x.fillStyle = ['#ff6b6b', '#ffd166', '#7ae582', '#74c0fc', '#f8f9fa', '#ff9f43', '#cd84f1'][Math.floor(r() * 7)]; x.globalAlpha = .9; x.fillRect(28 + i * 7.6, 104 + row * 52 + r() * 10, 5.5, 18 + r() * 12); }
    }
    x.globalAlpha = 1; x.fillStyle = '#effffa'; x.fillRect(0, 50, W, 8); x.fillStyle = '#0c1c19'; x.fillRect(0, 60, W, 38);
    x.shadowColor = '#8fffe0'; x.shadowBlur = 22; x.fillStyle = '#b8fff0'; x.font = `800 30px ${FONT_BLACK}`; x.textAlign = 'center'; x.fillText('OPEN 24H', W / 2, 92); x.shadowBlur = 0;
    for (let i = 0; i < 3; i++) { x.fillStyle = 'rgba(10,20,18,.8)'; x.beginPath(); x.arc(110 + i * 140, 165, 12, 0, 6.3); x.fill(); x.fillRect(94 + i * 140, 177, 32, 50); }
  } else if (type === 'bar') {
    g = x.createLinearGradient(0, 0, W, H); g.addColorStop(0, '#190c24'); g.addColorStop(.55, '#240b2c'); g.addColorStop(1, '#071824'); x.fillStyle = g; x.fillRect(0, 50, W, H - 50);
    for (let row = 0; row < 2; row++) { x.fillStyle = '#3a2030'; x.fillRect(36, 114 + row * 58, 270, 5); for (let i = 0; i < 22; i++) { x.fillStyle = ['#ffd166', '#ff6b9d', '#73d2de', '#c084fc', '#faedcd'][Math.floor(r() * 5)]; x.fillRect(42 + i * 12, 82 + row * 58, 7, 30); } }
    x.shadowColor = a; x.shadowBlur = 28; x.fillStyle = a; x.font = `800 42px ${FONT_SERIF}`; x.textAlign = 'center'; x.fillText('after hours', 370, 106);
    x.shadowColor = b; x.fillStyle = b; x.fillRect(322, 122, 150, 5); x.shadowBlur = 0;
    x.fillStyle = '#291019'; x.fillRect(0, 220, W, 80); x.fillStyle = '#713a4f'; x.fillRect(0, 212, W, 12);
    for (let i = 0; i < 5; i++) { const px = 64 + i * 92; x.fillStyle = '#8a4a5f'; x.beginPath(); x.ellipse(px, 246, 22, 7, 0, 0, 6.3); x.fill(); x.fillRect(px - 4, 248, 8, 32); x.fillStyle = 'rgba(23,10,18,.85)'; x.beginPath(); x.arc(px, 192, 13, 0, 6.3); x.fill(); x.fillRect(px - 22, 205, 44, 43); }
  } else {
    // newsstand
    x.fillStyle = '#3a2b1e'; x.fillRect(0, 120, W, 180);
    for (let row = 0; row < 3; row++) for (let i = 0; i < 25; i++) { x.fillStyle = ['#e9dfc9', '#d04a3c', '#e6b44a', '#4d7a9e', '#ece7dd', '#2d353d'][Math.floor(r() * 6)]; x.fillRect(16 + i * 20, 136 + row * 45 + (r() * 6), 15, 28); x.fillStyle = 'rgba(0,0,0,.35)'; x.fillRect(19 + i * 20, 141 + row * 45, 9, 3); }
    x.shadowColor = '#ffd56a'; x.shadowBlur = 22; x.fillStyle = '#ffe9ac'; x.font = `800 34px ${FONT_BLACK}`; x.textAlign = 'center'; x.fillText('CITY NEWS', W / 2, 90); x.shadowBlur = 0;
    x.fillStyle = 'rgba(255,255,255,.16)'; x.fillRect(0, 100, W, 4);
  }
  // reflections + dust
  x.globalAlpha = .12; const gl = x.createLinearGradient(0, 0, W, H); gl.addColorStop(.3, 'rgba(255,255,255,0)'); gl.addColorStop(.45, 'rgba(255,255,255,.55)'); gl.addColorStop(.52, 'rgba(255,255,255,0)'); x.fillStyle = gl; x.fillRect(0, 0, W, H);
  x.globalAlpha = .2; noise(x, W, H, 700, .6, r, ['#000', '#fff']);
  x.globalAlpha = 1;
  return ctex(c, { clamp: true });
}

// ---------- signs ----------
export function makeSign({ text, sub = '', color = '#ffcf87', bg = '#0a0b10', vertical = false, font = FONT_SERIF, border = true, seed = 1, icon = '' }) {
  const W = vertical ? 192 : 640, H = vertical ? 640 : 170;
  const c = cv(W, H), x = c.getContext('2d');
  x.fillStyle = bg; x.fillRect(0, 0, W, H);
  x.strokeStyle = 'rgba(255,255,255,.12)'; x.lineWidth = 3; x.strokeRect(6, 6, W - 12, H - 12);
  if (border) { x.strokeStyle = color; x.globalAlpha = .5; x.shadowColor = color; x.shadowBlur = 12; x.lineWidth = 2; x.strokeRect(13, 13, W - 26, H - 26); x.globalAlpha = 1; x.shadowBlur = 0; }
  x.textAlign = 'center'; x.textBaseline = 'middle';
  if (vertical) {
    const chars = [...text];
    const step = Math.min(70, (H - 90) / chars.length);
    const px = Math.min(78, step * .82);
    x.font = `800 ${px}px ${font}`;
    chars.forEach((ch, i) => { const cy = H / 2 + (i - (chars.length - 1) / 2) * step; x.shadowColor = color; x.shadowBlur = 26; x.fillStyle = '#fff7ea'; x.fillText(ch, W / 2, cy); x.shadowBlur = 0; x.fillStyle = color; x.globalAlpha = .5; x.fillText(ch, W / 2, cy + px * .06); x.globalAlpha = 1; });
    if (sub) { x.font = `600 16px ${FONT_SANS}`; x.fillStyle = color; x.globalAlpha = .8; x.fillText(sub, W / 2, H - 26); x.globalAlpha = 1; }
  } else {
    const maxW = W - 70;
    let fs = sub ? 66 : 78;
    fs = fitFont(x, text, maxW, fs, font, '800');
    x.font = `800 ${fs}px ${font}`;
    const ty = sub ? H * .43 : H * .5;
    x.shadowColor = color; x.shadowBlur = 30; x.fillStyle = '#fff9ef'; x.fillText(text, W / 2, ty);
    x.shadowBlur = 0; x.fillStyle = color; x.globalAlpha = .55; x.fillText(text, W / 2, ty + fs * .055); x.globalAlpha = 1;
    if (sub) { x.font = `600 22px ${FONT_SANS}`; x.fillStyle = color; x.globalAlpha = .9; drawSpaced(x, sub, W / 2, H * .8, 5, color); x.globalAlpha = 1; }
    if (icon) { x.font = `700 32px ${FONT_SANS}`; x.fillStyle = color; x.fillText(icon, 50, H / 2); }
  }
  // subtle scanline + edge vignette
  x.globalAlpha = .08; for (let i = 0; i < H; i += 3) { x.fillStyle = '#000'; x.fillRect(0, i, W, 1); } x.globalAlpha = 1;
  const vg = x.createRadialGradient(W / 2, H / 2, 10, W / 2, H / 2, Math.max(W, H) * .7); vg.addColorStop(.6, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,.5)'); x.fillStyle = vg; x.fillRect(0, 0, W, H);
  return ctex(c, { clamp: true });
}

export function makePoster({ title, sub, colors = ['#102030', '#ff5f8f', '#55d6ff'], seed = 1 }) {
  const W = 256, H = 384, c = cv(W, H), x = c.getContext('2d'), r = rng(seed);
  const [bg, a, b] = colors;
  let g = x.createLinearGradient(0, 0, W, H); g.addColorStop(0, bg); g.addColorStop(1, '#07080d'); x.fillStyle = g; x.fillRect(0, 0, W, H);
  x.globalAlpha = .8;
  for (let i = 0; i < 5; i++) { x.strokeStyle = i % 2 ? a : b; x.lineWidth = 2 + r() * 3; x.beginPath(); const y = 80 + i * 36; x.moveTo(-10, y + r() * 20); x.bezierCurveTo(80, y - 60, 170, y + 80, 266, y - 20); x.stroke(); }
  for (let i = 0; i < 2; i++) { x.fillStyle = i ? a : b; x.globalAlpha = .3; x.beginPath(); x.arc(i ? 178 : 80, i ? 170 : 140, 55 + r() * 30, 0, 6.3); x.fill(); }
  x.globalAlpha = 1; x.fillStyle = '#05060a'; x.fillRect(0, 0, W, 78);
  x.textAlign = 'center'; x.fillStyle = a; x.shadowColor = a; x.shadowBlur = 14; x.font = `800 16px ${FONT_SANS}`; x.fillText('MIDNIGHT LINE', W / 2, 32);
  x.fillStyle = '#fff4e0'; x.shadowColor = b; x.font = `800 46px ${FONT_SERIF}`; x.fillText(title, W / 2, 68); x.shadowBlur = 0;
  x.fillStyle = '#f3eadb'; x.font = `700 19px ${FONT_SANS}`; drawSpaced(x, sub, W / 2, H - 56, 4, '#f3eadb');
  x.strokeStyle = 'rgba(255,255,255,.35)'; x.lineWidth = 2; x.strokeRect(12, 92, W - 24, H - 150);
  x.fillStyle = '#f6e8d2'; x.font = `600 14px ${FONT_MONO}`; x.fillText('NIGHT SERVICE · 00:00—05:30', W / 2, H - 26);
  x.globalAlpha = .16; noise(x, W, H, 800, .6, r, ['#000', '#fff']); x.globalAlpha = 1;
  return ctex(c, { clamp: true });
}

export function makeTrainInterior() {
  const W = 512, H = 256, c = cv(W, H), x = c.getContext('2d');
  let g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#fff3d8'); g.addColorStop(.22, '#e7e2d6'); g.addColorStop(.55, '#9a9b97'); g.addColorStop(.55, '#3f4750'); g.addColorStop(1, '#222930'); x.fillStyle = g; x.fillRect(0, 0, W, H);
  // ceiling lights
  x.shadowColor = '#fff0c8'; x.shadowBlur = 20; x.fillStyle = '#fff5dd'; x.fillRect(50, 18, 410, 11); x.shadowBlur = 0;
  // windows and far wall
  for (let i = 0; i < 4; i++) { x.fillStyle = '#0a1520'; x.fillRect(40 + i * 120, 60, 86, 64); x.fillStyle = 'rgba(255,210,140,.4)'; x.fillRect(52 + i * 120, 80, 24, 40); x.fillStyle = '#22303f'; x.fillRect(100 + i * 120, 60, 10, 64); }
  // bench seats
  x.fillStyle = '#ab4c20'; x.fillRect(0, 150, W, 32); x.fillStyle = '#713016'; x.fillRect(0, 182, W, 22); x.fillStyle = 'rgba(255,255,255,.15)'; x.fillRect(0, 150, W, 3);
  for (let i = 0; i < 5; i++) { x.fillStyle = 'rgba(0,0,0,.3)'; x.fillRect(60 + i * 100, 150, 3, 54); }
  // poles
  for (let i = 0; i < 4; i++) { x.fillStyle = '#d8d8d8'; x.fillRect(120 + i * 100, 36, 6, 200); x.fillStyle = 'rgba(255,255,255,.5)'; x.fillRect(121 + i * 100, 36, 2, 200); }
  // passengers standing
  for (let i = 0; i < 4; i++) { const px = 90 + i * 120; x.fillStyle = ['#1c2633', '#4a2e2e', '#243b33', '#2d2b46'][i]; x.beginPath(); x.arc(px, 106, 17, 0, 6.3); x.fill(); x.fillRect(px - 25, 121, 50, 76); x.fillStyle = '#d9ad84'; x.beginPath(); x.arc(px, 100, 11, 0, 6.3); x.fill(); x.fillStyle = '#121212'; x.beginPath(); x.arc(px, 92, 12, 3.14, 6.3); x.fill(); }
  // floor
  x.fillStyle = '#1b2229'; x.fillRect(0, 210, W, 46); x.fillStyle = 'rgba(255,255,255,.1)'; x.fillRect(0, 210, W, 2);
  x.globalAlpha = .18; const gl = x.createLinearGradient(0, 0, W, H); gl.addColorStop(.25, 'rgba(255,255,255,0)'); gl.addColorStop(.42, 'rgba(255,255,255,.5)'); gl.addColorStop(.55, 'rgba(255,255,255,0)'); x.fillStyle = gl; x.fillRect(0, 0, W, H); x.globalAlpha = 1;
  return ctex(c, { clamp: true });
}

export function makeSignalLamp(kind, lit) {
  const c = cv(128, 128), x = c.getContext('2d');
  x.clearRect(0, 0, 128, 128);
  const col = kind === 'red' ? ['#ff3a2a', '#ffe1d5', '#4a0b08'] : kind === 'yellow' ? ['#ffc02e', '#fff2bd', '#4c3608'] : kind === 'green' ? ['#42ff97', '#dcffee', '#073a1d'] : kind === 'walk' ? ['#f4f4ee', '#ffffff', '#2a2a2a'] : kind === 'stop' ? ['#ff5b3d', '#ffd9cf', '#3a0d08'] : ['#999', '#eee', '#111'];
  x.fillStyle = '#07090d'; x.beginPath(); x.arc(64, 64, 58, 0, 6.3); x.fill();
  if (kind === 'walk' || kind === 'stop') {
    x.fillStyle = '#0c0c0c'; x.fillRect(10, 10, 108, 108);
    x.shadowColor = col[0]; x.shadowBlur = lit ? 26 : 0;
    x.fillStyle = lit ? col[1] : col[2]; x.strokeStyle = lit ? col[1] : col[2]; x.lineWidth = 12; x.lineCap = 'round';
    x.beginPath(); x.arc(64, 34, 11, 0, 6.3); x.fill();
    x.beginPath(); x.moveTo(64, 48); x.lineTo(64, 82); x.moveTo(64, 82); x.lineTo(46, 108); x.moveTo(64, 82); x.lineTo(84, 104); x.moveTo(64, 58); x.lineTo(42, 76); x.moveTo(64, 58); x.lineTo(86, 70); x.stroke();
    x.shadowBlur = 0;
  } else {
    const g = x.createRadialGradient(56, 52, 3, 64, 64, 54); g.addColorStop(0, lit ? col[1] : col[2]); g.addColorStop(.35, lit ? col[0] : col[2]); g.addColorStop(1, lit ? col[0] : '#050607'); x.fillStyle = g; x.beginPath(); x.arc(64, 64, 50, 0, 6.3); x.fill();
    if (lit) { x.shadowColor = col[0]; x.shadowBlur = 22; x.fillStyle = 'rgba(255,255,255,.25)'; x.beginPath(); x.arc(64, 64, 20, 0, 6.3); x.fill(); x.shadowBlur = 0; }
    x.strokeStyle = 'rgba(0,0,0,.7)'; x.lineWidth = 4; x.beginPath(); x.arc(64, 64, 50, 0, 6.3); x.stroke();
  }
  return ctex(c, { clamp: true });
}

export function makeLineIcon(text, color = '#53e0e6', bg = '#070b10') {
  const c = cv(128, 128), x = c.getContext('2d');
  x.fillStyle = bg; x.fillRect(0, 0, 128, 128);
  x.fillStyle = color; x.beginPath(); x.arc(64, 64, 50, 0, 6.3); x.fill();
  x.fillStyle = '#05090c'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = `800 58px ${FONT_BLACK}`; x.fillText(text, 64, 68);
  return ctex(c, { clamp: true });
}

export function makeStationSign({ text = 'MIDNIGHT LINE', sub = 'PLATFORM 1', color = '#63e3ea', dark = true } = {}) {
  const W = 640, H = 170, c = cv(W, H), x = c.getContext('2d');
  x.fillStyle = dark ? '#0a0f16' : '#e9eef2'; x.fillRect(0, 0, W, H);
  x.fillStyle = color; x.fillRect(0, 0, 18, H);
  x.fillStyle = dark ? '#effaff' : '#0c141c'; x.textBaseline = 'middle'; x.textAlign = 'left';
  x.font = `800 54px ${FONT_SANS}`; x.fillText(text, 46, H * .42);
  x.fillStyle = color; x.font = `600 24px ${FONT_MONO}`; drawSpaced(x, sub, 48, H * .78, 4, color, color, 12);
  return ctex(c, { clamp: true });
}

export function makeBillboard({ title = 'MIDNIGHT LINE', sub = 'THE CITY, BELOW', colors = ['#ff3f7e', '#61e4ff'] } = {}) {
  const W = 768, H = 320, c = cv(W, H), x = c.getContext('2d'), r = rng(17);
  let g = x.createLinearGradient(0, 0, W, H); g.addColorStop(0, '#070a12'); g.addColorStop(.5, '#12152b'); g.addColorStop(1, '#05070c'); x.fillStyle = g; x.fillRect(0, 0, W, H);
  for (let i = 0; i < 5; i++) { x.strokeStyle = colors[i % 2]; x.globalAlpha = .25; x.lineWidth = 4; x.beginPath(); x.moveTo(-20, 80 + i * 42); x.bezierCurveTo(200, 10 + i * 60, 420, 280 - i * 30, 790, 60 + i * 36); x.stroke(); }
  x.globalAlpha = 1; x.fillStyle = colors[0]; x.shadowColor = colors[0]; x.shadowBlur = 30; x.beginPath(); x.arc(130, 160, 70, 0, 6.3); x.fill(); x.shadowBlur = 0;
  x.fillStyle = colors[1]; x.globalAlpha = .8; x.beginPath(); x.arc(130, 160, 47, 0, 6.3); x.fill(); x.globalAlpha = 1;
  x.textAlign = 'left'; x.fillStyle = '#fff8eb'; x.shadowColor = colors[1]; x.shadowBlur = 22; fitFont(x, title, W - 270, 74, FONT_SERIF, '800'); x.fillText(title, 238, 152); x.shadowBlur = 0;
  x.fillStyle = colors[1]; x.font = `600 28px ${FONT_MONO}`; drawSpaced(x, sub, 244, 220, 6, colors[1], colors[1], 14);
  x.fillStyle = '#fff'; x.globalAlpha = .85; x.font = `600 18px ${FONT_SANS}`; x.fillText('NIGHT SERVICE · EVERY 12 MINUTES', 246, 270); x.globalAlpha = 1;
  x.strokeStyle = 'rgba(255,255,255,.2)'; x.lineWidth = 6; x.strokeRect(3, 3, W - 6, H - 6);
  return ctex(c, { clamp: true });
}

// ---------- assembly ----------
export function createTextures() {
  const T = {};
  T.asphalt = asphalt();
  T.pavers = pavers();
  T.brickRed = brick([96, 55, 44]);
  T.brickDark = brick([54, 47, 45]);
  T.brickCream = brick([132, 119, 100]);
  T.brickTeal = brick([45, 80, 78]);
  T.concrete = concrete();
  T.tileWhite = tiles({ base: '#dfe4e7', grout: '#7e8b94', cols: 8, rows: 10, accent: '#2f6f86', accentEvery: 4, seed: 51 });
  T.tileTeal = tiles({ base: '#c8dadd', grout: '#525f66', cols: 6, rows: 9, accent: '#1c6078', accentEvery: 5, seed: 58 });
  T.tilePlatform = tiles({ base: '#c9d1d6', grout: '#68747d', cols: 10, rows: 10, accent: '#3f6c83', accentEvery: 6, seed: 67 });
  T.terrazzo = terrazzo();
  T.platformFloor = terrazzo();
  T.tactile = tactile();
  T.soil = soilStrata();
  T.soilTop = soilTop();
  // facades are built per building in city.js because they need dimensions
  T.shopRamen = makeShopInterior('ramen');
  T.shopCinema = makeShopInterior('cinema');
  T.shopBooks = makeShopInterior('books');
  T.shopMart = makeShopInterior('mart');
  T.shopBar = makeShopInterior('bar');
  T.shopNews = makeShopInterior('news');
  T.signs = {
    ramen: makeSign({ text: 'RAMEN', sub: '深夜拉面 · OPEN LATE', color: '#ff9646', font: FONT_SERIF }),
    cinema: makeSign({ text: 'KINO', sub: 'CINEMA · 4 SCREENS', color: '#ff5c9f', font: FONT_BLACK }),
    books: makeSign({ text: 'NIGHT OWL', sub: 'BOOKS & COFFEE', color: '#ffce7a', font: FONT_SERIF }),
    mart: makeSign({ text: 'MART 24', sub: 'OPEN ALL NIGHT', color: '#8fffe0', font: FONT_BLACK }),
    bar: makeSign({ text: 'AFTER HOURS', sub: 'COCKTAILS · MUSIC', color: '#ff5fb2', font: FONT_SERIF }),
    news: makeSign({ text: 'CITY NEWS', sub: 'MAGAZINES · LOTTO', color: '#ffd56a', font: FONT_SANS }),
  };
  T.vSigns = {
    bar: makeSign({ text: 'BAR', sub: 'OPEN', color: '#ff4f9f', vertical: true, font: FONT_SANS }),
    cinema: makeSign({ text: 'KINO', sub: '24H', color: '#65e0ff', vertical: true, font: FONT_BLACK }),
    ramen: makeSign({ text: '拉面', sub: 'RAMEN', color: '#ff8b42', vertical: true, font: FONT_SERIF }),
    mart: makeSign({ text: 'OPEN', sub: '24H', color: '#8fffe0', vertical: true, font: FONT_BLACK }),
  };
  T.posterA = makePoster({ title: 'Night', sub: 'A CITY AFTER DARK', colors: ['#0f1c2c', '#ff4d86', '#5ee0ff'], seed: 3 });
  T.posterB = makePoster({ title: 'Orbit', sub: 'EVERY 12 MINUTES', colors: ['#1c1030', '#ffb44f', '#8f7bff'], seed: 9 });
  T.posterC = makePoster({ title: 'Coffee', sub: 'LAST STOP BEFORE DAWN', colors: ['#2c1a10', '#ffbf6b', '#53e0e6'], seed: 14 });
  T.posterD = makePoster({ title: 'Line 2', sub: 'CROSS THE CITY BELOW', colors: ['#0b1b1c', '#b58cff', '#63ffe1'], seed: 5 });
  T.trainInterior = makeTrainInterior();
  T.lamps = {
    red: makeSignalLamp('red', true), yellow: makeSignalLamp('yellow', true), green: makeSignalLamp('green', true),
    off: makeSignalLamp('off', false), walk: makeSignalLamp('walk', true), stop: makeSignalLamp('stop', true),
    walkOff: makeSignalLamp('walk', false), stopOff: makeSignalLamp('stop', false),
  };
  T.stationSign = makeStationSign({ text: 'MIDNIGHT LINE', sub: 'PLATFORM 1 · CITY CENTRE', color: '#62e5ec' });
  T.concourseSign = makeStationSign({ text: 'TICKET HALL', sub: 'PLATFORM 1 →  ·  EXIT ↑', color: '#ffc66e', dark: true });
  T.line2Sign = makeStationSign({ text: 'LINE 2', sub: 'NIGHT CROSSING · DAWN PARK', color: '#b58cff', dark: true });
  T.line1Icon = makeLineIcon('1', '#5de0e8');
  T.line2Icon = makeLineIcon('2', '#b58cff');
  T.billboard = makeBillboard();
  const basic = (map, mul = 1) => new THREE.MeshBasicMaterial({ map, toneMapped: false, color: new THREE.Color(mul, mul, mul) });
  T.lampMats = {
    off: basic(T.lamps.off, .55),
    red: basic(T.lamps.red, 1.5), yellow: basic(T.lamps.yellow, 1.45), green: basic(T.lamps.green, 1.5),
    stopOn: basic(T.lamps.stop, 1.3), stopOff: basic(T.lamps.stopOff, .42),
    walkOn: basic(T.lamps.walk, 1.45), walkOff: basic(T.lamps.walkOff, .42),
  };
  T.kiosk = makeKiosk();
  T.clockFace = (() => {
    const c = cv(256, 256), x = c.getContext('2d');
    x.fillStyle = '#0a0d10'; x.beginPath(); x.arc(128, 128, 120, 0, 6.3); x.fill();
    x.strokeStyle = '#e2edf2'; x.lineWidth = 6; x.beginPath(); x.arc(128, 128, 108, 0, 6.3); x.stroke();
    for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; x.strokeStyle = '#f2f4f5'; x.lineWidth = i % 3 === 0 ? 8 : 4; x.beginPath(); x.moveTo(128 + Math.cos(a) * 86, 128 + Math.sin(a) * 86); x.lineTo(128 + Math.cos(a) * 102, 128 + Math.sin(a) * 102); x.stroke(); }
    x.strokeStyle = '#fff'; x.lineWidth = 7; x.beginPath(); x.moveTo(128, 128); x.lineTo(128 + 38, 128 - 52); x.stroke();
    x.lineWidth = 5; x.beginPath(); x.moveTo(128, 128); x.lineTo(128 - 16, 128 - 82); x.stroke();
    x.fillStyle = '#ffc45c'; x.beginPath(); x.arc(128, 128, 9, 0, 6.3); x.fill();
    return ctex(c, { clamp: true });
  })();
  T.glow = (() => { const c = cv(128, 128), x = c.getContext('2d'); const g = x.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.25, 'rgba(255,255,255,.55)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); return ctex(c, { clamp: true, linear: true, aniso: 1 }); })();
  T.cone = (() => { const c = cv(128, 256), x = c.getContext('2d'); const g = x.createLinearGradient(0, 0, 0, 256); g.addColorStop(0, 'rgba(255,255,255,.85)'); g.addColorStop(.5, 'rgba(255,255,255,.18)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.beginPath(); x.moveTo(64, 0); x.lineTo(128, 256); x.lineTo(0, 256); x.fill(); return ctex(c, { clamp: true, linear: true, aniso: 1 }); })();
  T.poolWarm = (() => { const c = cv(256, 256), x = c.getContext('2d'); const g = x.createRadialGradient(128, 128, 0, 128, 128, 128); g.addColorStop(0, 'rgba(255,190,110,.8)'); g.addColorStop(.4, 'rgba(255,160,80,.35)'); g.addColorStop(1, 'rgba(255,140,60,0)'); x.fillStyle = g; x.fillRect(0, 0, 256, 256); return ctex(c, { clamp: true, linear: true, aniso: 1 }); })();
  T.poolCool = (() => { const c = cv(256, 256), x = c.getContext('2d'); const g = x.createRadialGradient(128, 128, 0, 128, 128, 128); g.addColorStop(0, 'rgba(150,225,255,.7)'); g.addColorStop(.4, 'rgba(90,190,255,.28)'); g.addColorStop(1, 'rgba(60,150,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 256, 256); return ctex(c, { clamp: true, linear: true, aniso: 1 }); })();
  // wet neon reflection streaks
  const streak = (color) => {
    const c = cv(64, 512), x = c.getContext('2d');
    const g = x.createLinearGradient(0, 0, 0, 512); g.addColorStop(0, color); g.addColorStop(.35, color); g.addColorStop(1, 'rgba(0,0,0,0)');
    x.fillStyle = g; x.fillRect(0, 0, 64, 512);
    for (let i = 0; i < 600; i++) { x.globalAlpha = Math.random() * .35; x.fillStyle = '#000'; x.fillRect(Math.random() * 64, Math.random() * 512, 1 + Math.random() * 3, 4 + Math.random() * 24); }
    x.globalAlpha = 1;
    return ctex(c, { clamp: true, linear: true, aniso: 1 });
  };
  T.streakWarm = streak('rgba(255,152,70,.55)');
  T.streakCool = streak('rgba(90,215,255,.45)');
  T.streakPink = streak('rgba(255,70,155,.45)');
  T.streakGold = streak('rgba(255,195,95,.4)');
  return T;
}

export function makeKiosk({ title = 'TICKETS', color = '#57e1ea', bg = '#07131b' } = {}) {
  const c = cv(256, 384), x = c.getContext('2d');
  let g = x.createLinearGradient(0, 0, 0, 384); g.addColorStop(0, bg); g.addColorStop(1, '#03070c'); x.fillStyle = g; x.fillRect(0, 0, 256, 384);
  x.fillStyle = color; x.fillRect(0, 0, 256, 10); x.fillRect(0, 0, 10, 384);
  x.fillStyle = '#dffbff'; x.font = `800 34px ${FONT_SANS}`; x.fillText(title, 24, 64);
  x.fillStyle = 'rgba(120,225,240,.8)'; x.fillRect(24, 82, 208, 2);
  x.fillStyle = '#0a2a34'; x.fillRect(24, 100, 208, 78); x.fillStyle = color; x.font = `700 22px ${FONT_MONO}`; x.fillText('SINGLE  ¥4', 36, 134); x.fillText('DAY PASS ¥12', 36, 162);
  for (let i = 0; i < 4; i++) { x.fillStyle = i === 0 ? color : 'rgba(255,255,255,.12)'; x.beginPath(); x.arc(52 + i * 52, 226, 16, 0, 6.3); x.fill(); x.fillStyle = i === 0 ? '#032026' : '#c9e9ee'; x.font = `700 16px ${FONT_MONO}`; x.textAlign = 'center'; x.fillText(String(i + 1), 52 + i * 52, 231); x.textAlign = 'left'; }
  x.fillStyle = 'rgba(255,255,255,.08)'; for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) { x.fillRect(32 + i * 52, 270 + j * 26, 36, 20); }
  x.fillStyle = color; x.globalAlpha = .75; x.font = `600 14px ${FONT_SANS}`; x.fillText('TAP · CARD · CASH', 28, 366); x.globalAlpha = 1;
  return ctex(c, { clamp: true });
}
export function makeBoardCanvas() {
  const c = cv(512, 160), x = c.getContext('2d');
  x.fillStyle = '#05090c'; x.fillRect(0, 0, 512, 160);
  return { canvas: c, ctx: x, texture: ctex(c, { clamp: true }) };
}
