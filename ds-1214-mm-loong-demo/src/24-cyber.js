/* ==========================================================================
   伍 · 赛博霓虹夜 — wet streets, glyph signage, holographic fins & whiskers,
   emissive seams on a dark serpentine silhouette
   ========================================================================== */
const CYB = {
  cyan: '#5ff5ff', mag: '#ff3fa4', yel: '#ffd166', vio: '#9b6bff', hot: '#ff7ad1',
  white: '#eafcff', streetY: 592, dark: '#070b17', deep: '#05060f'
};
let CYBER_BG = null;

function neonSign(g, x, y, w, h, col, txt, o) {
  o = o || {};
  const fs = o.size || 44, vert = !!o.vertical;
  g.save();
  if (o.fill) { g.fillStyle = o.fill; roundRectPath(g, x, y, w, h, o.radius === undefined ? 6 : o.radius); g.fill(); }
  g.shadowColor = col; g.shadowBlur = o.blur || 22;
  g.strokeStyle = col; g.lineWidth = o.lw || 2.6; g.lineJoin = 'round';
  roundRectPath(g, x, y, w, h, o.radius === undefined ? 6 : o.radius); g.stroke();
  if (o.glowOnly) { g.restore(); return; }
  g.fillStyle = o.textCol || col; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.font = (o.weight || 800) + ' ' + fs + 'px ' + (o.font || FONT_SANS);
  const chars = Array.from(txt);
  g.shadowBlur = 16;
  if (vert) {
    const n = chars.length, step = o.step || (h - 14) / n;
    chars.forEach((ch, i) => g.fillText(ch, x + w / 2, y + 7 + step * (i + .5) + (n * step < h - 10 ? (h - 10 - n * step) / 2 : 0)));
  } else {
    g.fillText(txt, x + w / 2, y + h / 2 + (o.dy || 1));
  }
  g.restore();
}
function neonHalo(g, x, y, r, col, a) {
  const gr = g.createRadialGradient(x, y, 0, x, y, r);
  gr.addColorStop(0, col.replace('rgb(', 'rgba(').replace(')', ',' + a + ')')); g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2);
}
function hexA(hex, a) { return rgba(hex, a); }
function towerBlock(g, b, rnd) {
  const top = b.top, h = CYB.streetY - top;
  const gr = g.createLinearGradient(0, top, 0, CYB.streetY);
  gr.addColorStop(0, b.topCol || '#171236'); gr.addColorStop(1, b.botCol || '#070613');
  g.fillStyle = gr; g.fillRect(b.x, top, b.w, h + 30);
  /* roof silhouette details */
  g.fillStyle = '#0b0a20';
  if (b.roof === 'antenna') {
    g.fillRect(b.x + b.w * .28, top - 8, b.w * .44, 8); g.fillRect(b.x + b.w * .48, top - 46, 3, 42); g.fillRect(b.x + b.w * .22, top - 18, 2, 14);
    g.fillStyle = 'rgba(255,80,120,.9)'; g.beginPath(); g.arc(b.x + b.w * .48 + 1.5, top - 48, 2.6, 0, TAU); g.fill();
  } else if (b.roof === 'tank') {
    g.fillRect(b.x + b.w * .12, top - 22, 28, 22); g.fillRect(b.x + b.w * .12 + 4, top - 30, 20, 9); g.fillRect(b.x + b.w * .12 + 6, top - 8, 2, 8); g.fillRect(b.x + b.w * .12 + 20, top - 8, 2, 8);
    g.fillRect(b.x + b.w * .58, top - 10, b.w * .28, 10);
  } else if (b.roof === 'step') {
    g.fillRect(b.x + b.w * .18, top - 16, b.w * .64, 16); g.fillRect(b.x + b.w * .34, top - 28, b.w * .34, 14);
  }
  if (b.ac) { g.fillStyle = '#0a0918'; for (let i = 0; i < 4; i++) g.fillRect(b.x + 10 + i * 22, top + 12, 14, 9); }
  /* window grid */
  const cw = b.cw || 10, ch = b.ch || 13;
  const lit = b.lit === undefined ? .30 : b.lit;
  for (let yy = top + 16; yy < CYB.streetY - 26; yy += ch) {
    for (let xx = b.x + 8; xx < b.x + b.w - 8; xx += cw) {
      const r = rnd();
      if (r > lit) continue;
      const r2 = rnd();
      g.fillStyle = r2 > .88 ? 'rgba(255,209,102,.62)' : r2 > .66 ? 'rgba(95,245,255,.46)' : 'rgba(255,63,164,.44)';
      g.fillRect(xx, yy, Math.min(5, cw - 4), Math.min(6, ch - 5));
    }
  }
  /* horizontal floor slabs & vertical service strips */
  g.fillStyle = 'rgba(0,0,0,.28)';
  for (let yy = top + 12; yy < CYB.streetY; yy += 46) g.fillRect(b.x, yy, b.w, 2);
  /* neon vertical trims */
  if (b.trim) {
    g.save(); g.shadowColor = b.trim; g.shadowBlur = 14; g.fillStyle = b.trim;
    g.fillRect(b.x + (b.trimSide === 'r' ? b.w - 5 : 4), top + 12, 2.4, h * .72);
    g.restore();
  }
  /* fire escape zig-zag */
  if (b.fire) {
    g.strokeStyle = 'rgba(110,100,150,.32)'; g.lineWidth = 1.6;
    for (let yy = top + 80; yy < CYB.streetY - 70; yy += 58) {
      g.beginPath(); g.moveTo(b.x + b.w - 40, yy); g.lineTo(b.x + b.w - 14, yy); g.lineTo(b.x + b.w - 40, yy + 58); g.stroke();
      g.beginPath(); g.moveTo(b.x + b.w - 44, yy); g.lineTo(b.x + b.w - 10, yy); g.stroke();
    }
  }
}
function initCyber() {
  const L = makeLayer(); const g = L.g;
  const SY = CYB.streetY;
  /* sky */
  const sky = g.createLinearGradient(0, 0, 0, SY);
  sky.addColorStop(0, '#04030d'); sky.addColorStop(.24, '#0c0822'); sky.addColorStop(.48, '#241040');
  sky.addColorStop(.68, '#571a54'); sky.addColorStop(.84, '#8e2a60'); sky.addColorStop(1, '#d0586f');
  g.fillStyle = sky; g.fillRect(0, 0, W, SY + 4);
  /* stars */
  const rndS = mulberry32(8);
  for (let i = 0; i < 70; i++) { g.fillStyle = 'rgba(210,225,255,' + (.12 + rndS() * .3) + ')'; g.fillRect(rndS() * W, rndS() * 290, 1 + rndS() * 1.6, 1 + rndS() * 1.6); }
  /* giant neon holo-ring in the open sky */
  g.save();
  const rx = 790, ry = 228;
  const disc = g.createRadialGradient(rx, ry, 10, rx, ry, 130);
  disc.addColorStop(0, 'rgba(95,245,255,.12)'); disc.addColorStop(.55, 'rgba(255,63,164,.10)'); disc.addColorStop(.9, 'rgba(255,63,164,.02)'); disc.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = disc; g.beginPath(); g.arc(rx, ry, 132, 0, TAU); g.fill();
  g.shadowColor = CYB.mag; g.shadowBlur = 26; g.strokeStyle = 'rgba(255,90,190,.86)'; g.lineWidth = 5; g.beginPath(); g.arc(rx, ry, 122, 0, TAU); g.stroke();
  g.shadowColor = CYB.cyan; g.shadowBlur = 16; g.strokeStyle = 'rgba(120,245,255,.78)'; g.lineWidth = 2; g.beginPath(); g.arc(rx, ry, 110, 0, TAU); g.stroke();
  g.setLineDash([5, 9]); g.lineWidth = 2; g.beginPath(); g.arc(rx, ry, 134, 0, TAU); g.stroke(); g.setLineDash([]);
  for (let i = 0; i < 24; i++) { const a = i / 24 * TAU; g.strokeStyle = 'rgba(120,245,255,.45)'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(rx + Math.cos(a) * 96, ry + Math.sin(a) * 96); g.lineTo(rx + Math.cos(a) * (i % 3 ? 104 : 112), ry + Math.sin(a) * (i % 3 ? 104 : 112)); g.stroke(); }
  /* stylised dragon-glyph inside the ring, faint */
  g.shadowBlur = 18; g.shadowColor = CYB.cyan; g.fillStyle = 'rgba(150,248,255,.30)'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '900 104px ' + FONT_KAI; g.fillText('龍', rx, ry + 4);
  g.restore();

  /* cables across the upper sky */
  g.save(); g.strokeStyle = 'rgba(7,6,18,.85)'; g.lineWidth = 2.4;
  [[-20, 96, 480, 150, 700, 76, 1300, 124], [-20, 132, 420, 190, 760, 118, 1300, 166]].forEach(c => { g.beginPath(); g.moveTo(c[0], c[1]); g.bezierCurveTo(c[2], c[3] + 40, c[4], c[5] - 30, c[6], c[7]); g.stroke(); });
  g.restore();

  /* far towers */
  const rndF = mulberry32(2025);
  for (let x = -50; x < W + 40; x += 48 + rndF() * 44) {
    const w = 54 + rndF() * 74, h = 150 + rndF() * 250, top = SY - h + 14;
    const gr = g.createLinearGradient(0, top, 0, SY);
    gr.addColorStop(0, 'rgba(30,20,62,.92)'); gr.addColorStop(1, 'rgba(20,12,42,.94)');
    g.fillStyle = gr; g.fillRect(x, top, w, h + 30);
    for (let yy = top + 10; yy < SY - 6; yy += 12) for (let xx = x + 6; xx < x + w - 6; xx += 9) {
      const r = rndF(); if (r > .24) continue;
      g.fillStyle = r > .84 ? 'rgba(255,209,102,.34)' : r > .54 ? 'rgba(255,63,164,.34)' : 'rgba(95,245,255,.34)';
      g.fillRect(xx, yy, 3.4, 4.6);
    }
    if (rndF() > .58) { g.fillRect(x + w * .5, top - 28, 2, 28); g.fillStyle = 'rgba(255,70,110,.8)'; g.beginPath(); g.arc(x + w * .5 + 1, top - 29, 2, 0, TAU); g.fill(); }
  }
  /* purple smog hugging the horizon */
  const smog = g.createLinearGradient(0, 300, 0, SY);
  smog.addColorStop(0, 'rgba(90,30,100,0)'); smog.addColorStop(.65, 'rgba(120,40,110,.34)'); smog.addColorStop(1, 'rgba(240,105,130,.30)');
  g.fillStyle = smog; g.fillRect(0, 280, W, SY - 280 + 4);

  /* near towers, left and right */
  const rndN = mulberry32(404);
  const near = [
    { x: -34, w: 176, top: 172, seed: 11, roof: 'antenna', trim: CYB.mag, ac: true, fire: true, cw: 11, ch: 13, lit: .34 },
    { x: 118, w: 116, top: 268, seed: 12, roof: 'tank', trim: CYB.cyan, cw: 11, ch: 14, lit: .28, ac: true },
    { x: 214, w: 66, top: 398, seed: 13, roof: 'step', cw: 10, ch: 13, lit: .25, trim: CYB.yel, trimSide: 'r' },
    { x: 1024, w: 126, top: 236, seed: 21, roof: 'step', trim: CYB.cyan, ac: true, cw: 11, ch: 13, lit: .32, fire: true },
    { x: 1128, w: 190, top: 148, seed: 22, roof: 'antenna', trim: CYB.mag, trimSide: 'r', cw: 11, ch: 13, lit: .34 },
    { x: 956, w: 68, top: 386, seed: 23, roof: 'tank', cw: 10, ch: 13, lit: .24, trim: CYB.yel },
    { x: 430, w: 120, top: 474, seed: 31, roof: 'step', cw: 12, ch: 14, lit: .3, topCol: '#130f2c', botCol: '#080614' },
    { x: 666, w: 152, top: 452, seed: 32, roof: 'tank', cw: 12, ch: 14, lit: .3, topCol: '#150f2e', botCol: '#080614', ac: true }
  ];
  near.forEach(b => towerBlock(g, b, mulberry32(b.seed * 97 + 3)));
  /* foreground low roofline, left & right corners */
  g.fillStyle = '#05050e';
  g.beginPath(); g.moveTo(-10, SY); g.lineTo(-10, 560); g.lineTo(86, 560); g.lineTo(98, 536); g.lineTo(150, 536); g.lineTo(162, 572); g.lineTo(232, 572); g.lineTo(240, SY); g.closePath(); g.fill();
  g.beginPath(); g.moveTo(W + 10, SY); g.lineTo(W + 10, 542); g.lineTo(1196, 542); g.lineTo(1180, 566); g.lineTo(1120, 566); g.lineTo(1108, SY); g.closePath(); g.fill();

  /* neon signs with glow baked in */
  g.save();
  /* holographic billboard with 龍, left */
  g.save();
  g.fillStyle = 'rgba(8,10,30,.62)'; g.fillRect(286, 214, 118, 144);
  g.shadowColor = CYB.cyan; g.shadowBlur = 20; g.strokeStyle = CYB.cyan; g.lineWidth = 2.4; g.strokeRect(286, 214, 118, 144);
  g.shadowColor = CYB.mag; g.shadowBlur = 26; g.fillStyle = 'rgba(255,100,196,.92)'; g.font = '900 92px ' + FONT_KAI; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('龍', 345, 288);
  g.shadowBlur = 0; g.fillStyle = 'rgba(8,10,30,.34)'; for (let yy = 220; yy < 352; yy += 6) g.fillRect(288, yy, 114, 2);
  g.fillStyle = 'rgba(190,250,255,.85)'; g.font = '700 9px "Menlo","SF Mono",monospace'; g.textAlign = 'left'; g.fillText('HOLO·AD // 九龙', 292, 352);
  g.restore();
  /* vertical signs */
  neonSign(g, 192, 300, 68, 156, CYB.mag, '龍門', { vertical: true, size: 54, fill: 'rgba(24,8,30,.72)', font: FONT_SANS, weight: 900 });
  neonSign(g, 1042, 264, 70, 150, CYB.cyan, '九龍', { vertical: true, size: 54, fill: 'rgba(6,16,30,.72)', font: FONT_SANS, weight: 900 });
  neonSign(g, 1178, 338, 50, 168, CYB.yel, '夜市場', { vertical: true, size: 32, fill: 'rgba(24,16,8,.72)', font: FONT_SANS, weight: 800 });
  neonSign(g, 852, 470, 154, 46, CYB.mag, '不夜城', { size: 30, fill: 'rgba(23,7,28,.78)', weight: 900, radius: 5 });
  neonSign(g, 430, 176, 54, 54, CYB.yel, '電', { size: 34, fill: 'rgba(24,16,8,.72)', weight: 900, radius: 4 });
  neonSign(g, 700, 430, 96, 36, CYB.cyan, '義體維修', { size: 17, fill: 'rgba(5,14,26,.76)', weight: 800, radius: 4, blur: 16 });
  neonSign(g, 960, 154, 112, 36, CYB.hot, '未來列車', { size: 19, fill: 'rgba(24,8,24,.74)', weight: 800, radius: 4, blur: 16 });
  neonSign(g, 1184, 514, 64, 42, CYB.cyan, '拉麵', { size: 22, fill: 'rgba(5,14,26,.76)', weight: 800, radius: 4, blur: 16 });
  /* small arrow + dots signs */
  g.save(); g.shadowColor = CYB.cyan; g.shadowBlur = 14; g.fillStyle = CYB.cyan;
  for (let i = 0; i < 3; i++) { g.beginPath(); g.moveTo(340 + i * 14, 388); g.lineTo(354 + i * 14, 396); g.lineTo(340 + i * 14, 404); g.lineTo(344 + i * 14, 396); g.closePath(); g.fill(); }
  g.restore();
  g.restore();

  /* street */
  const st = g.createLinearGradient(0, SY, 0, H);
  st.addColorStop(0, '#1a0c26'); st.addColorStop(.32, '#120b1e'); st.addColorStop(1, '#05040b');
  g.fillStyle = st; g.fillRect(0, SY, W, H - SY);
  /* skyline glow line at the horizon */
  g.save(); g.shadowColor = CYB.mag; g.shadowBlur = 18; g.fillStyle = 'rgba(255,110,190,.55)'; g.fillRect(22, SY - 2, W - 44, 3); g.restore();
  /* road markings */
  g.save(); g.strokeStyle = 'rgba(120,200,230,.16)'; g.lineWidth = 2; g.setLineDash([26, 18]);
  g.beginPath(); g.moveTo(22, 616); g.lineTo(W - 22, 616); g.stroke(); g.setLineDash([]);
  g.strokeStyle = 'rgba(210,225,255,.08)'; g.lineWidth = 1.4;
  for (let i = 0; i < 9; i++) { const x = 70 + i * 150; g.beginPath(); g.moveTo(x, SY + 2); g.lineTo(x + (x - CX) * .20, H - 22); g.stroke(); }
  g.restore();
  /* wet reflection columns, smeared under the neon */
  const refl = [[236, 84, 124, CYB.mag, .30], [1078, 92, 118, CYB.cyan, .30], [1200, 46, 84, CYB.yel, .22], [930, 110, 72, CYB.mag, .20], [346, 118, 78, CYB.mag, .22], [458, 50, 52, CYB.yel, .18], [740, 84, 64, CYB.cyan, .16], [600, 130, 48, CYB.vio, .18]];
  refl.forEach(r => {
    const gr = g.createLinearGradient(0, SY + 2, 0, SY + 2 + r[2]);
    gr.addColorStop(0, hexA(r[3], r[4])); gr.addColorStop(.55, hexA(r[3], r[4] * .45)); gr.addColorStop(1, hexA(r[3], 0));
    g.fillStyle = gr; g.fillRect(r[0] - r[1] / 2, SY + 2, r[1], r[2]);
  });
  g.save();
  for (let i = 0; i < 46; i++) {
    const rnd = mulberry32(700 + i); const x = 30 + rnd() * (W - 60), y = SY + 8 + rnd() * 86, w = 10 + rnd() * 70, h = 1.5 + rnd() * 2.4;
    const cols = [CYB.mag, CYB.cyan, CYB.yel, CYB.vio];
    g.fillStyle = hexA(cols[i % 4], .07 + rnd() * .13); g.fillRect(x, y, w, h);
  }
  /* static puddle glints */
  for (let i = 0; i < 30; i++) {
    const rnd = mulberry32(910 + i); const x = 40 + rnd() * (W - 80), y = SY + 14 + rnd() * 90, w = 8 + rnd() * 34;
    g.fillStyle = 'rgba(200,245,255,' + (.06 + rnd() * .14).toFixed(2) + ')'; g.fillRect(x, y, w, 1.6);
  }
  g.restore();

  /* rain gutters + street lamps silhouettes at edges */
  g.save();
  g.fillStyle = '#080711'; g.fillRect(58, 430, 5, 168); g.fillRect(42, 426, 46, 5);
  g.save(); g.shadowColor = CYB.cyan; g.shadowBlur = 18; g.fillStyle = 'rgba(120,245,255,.8)'; g.fillRect(46, 432, 28, 4); g.restore();
  g.fillStyle = '#080711'; g.fillRect(W - 64, 446, 5, 152); g.fillRect(W - 88, 442, 46, 5);
  g.save(); g.shadowColor = CYB.mag; g.shadowBlur = 18; g.fillStyle = 'rgba(255,110,196,.85)'; g.fillRect(W - 74, 448, 28, 4); g.restore();
  g.restore();

  /* neon frame, corner brackets, tick marks, microcopy */
  g.save();
  g.fillStyle = '#04030b'; g.fillRect(0, 0, W, 10); g.fillRect(0, H - 10, W, 10); g.fillRect(0, 0, 10, H); g.fillRect(W - 10, 0, 10, H);
  g.shadowColor = CYB.mag; g.shadowBlur = 12; g.strokeStyle = 'rgba(255,90,190,.86)'; g.lineWidth = 2.2; g.strokeRect(13, 13, W - 26, H - 26);
  g.shadowColor = CYB.cyan; g.shadowBlur = 8; g.strokeStyle = 'rgba(120,245,255,.62)'; g.lineWidth = 1.3; g.strokeRect(18, 18, W - 36, H - 36);
  g.shadowBlur = 10; g.strokeStyle = CYB.cyan; g.lineWidth = 3;
  [[24, 24, 1, 1], [W - 24, 24, -1, 1], [24, H - 24, 1, -1], [W - 24, H - 24, -1, -1]].forEach(c => {
    g.beginPath(); g.moveTo(c[0] + c[2] * 34, c[1]); g.lineTo(c[0], c[1]); g.lineTo(c[0], c[1] + c[3] * 34); g.stroke();
  });
  g.shadowBlur = 0; g.fillStyle = 'rgba(6,8,22,.72)'; g.fillRect(32, H - 41, 332, 17); g.fillRect(W - 252, H - 41, 220, 17);
  g.fillStyle = 'rgba(150,238,250,.80)'; g.font = '600 9px "Menlo","SF Mono",monospace'; g.textAlign = 'left'; g.textBaseline = 'alphabetic';
  g.fillText('SECTOR 05 // NEO-KOWLOON // 23:47 // RAIN 87%', 40, H - 29);
  g.textAlign = 'right'; g.fillText('骨 一 · 材 六 // LOONG OS 6.0', W - 40, H - 29);
  for (let x = 90; x < W - 80; x += 28) { g.fillStyle = 'rgba(120,245,255,.34)'; g.fillRect(x, 6, 10, 1.6); g.fillRect(x, H - 8, 10, 1.6); }
  g.restore();

  CYBER_BG = L.c;
}

/* ---------- cyber dragon (dark silhouette + emissive seams + holo parts) ---------- */
function cyGlowStroke(ctx, pts, w, col, glowCol, ga) {
  if (!pts || pts.length < 2) return;
  ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.globalCompositeOperation = 'lighter';
  ctx.strokeStyle = glowCol; ctx.globalAlpha = ga; ctx.lineWidth = w * 3.8;
  ctx.beginPath(); ctx.moveTo(pts[0].x, pts[0].y); for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x, pts[i].y); ctx.stroke();
  ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
  ctx.strokeStyle = col; ctx.lineWidth = w;
  ctx.beginPath(); ctx.moveTo(pts[0].x, pts[0].y); for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x, pts[i].y); ctx.stroke();
  ctx.restore();
}
function cyGlowRibbon(ctx, pts, widths, col, glowCol, ga) {
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  fillRibbon(ctx, pts, widths.map(w => w * 2.2 + 2), glowCol); ctx.globalAlpha = ga;
  ctx.restore();
}
function cyHoloRibbon(ctx, pts, widths, col, glow, ga, glowCol) {
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  ctx.globalAlpha = ga * .55; fillRibbon(ctx, pts, widths.map(w => w * 1.9 + 2), glowCol || glow);
  ctx.restore();
  fillRibbon(ctx, pts, widths, glow);
  fillRibbon(ctx, pts, widths.map(w => w * .34 + .5), col);
}
function cyLeg(ctx, leg, t, far) {
  const sc = leg.sc, dark = '#070b17', mid = '#111a30';
  leg.spur.forEach(sp => {
    fillRibbon(ctx, sp.pts, sp.widths.map(w => w * 1.05 + .8), dark);
    fillRibbon(ctx, sp.pts, sp.widths.map(w => w * .34), leg.side > 0 ? CYB.cyan : CYB.mag);
  });
  fillRibbon(ctx, leg.upper, leg.upperW.map(w => w + 1.5), dark);
  fillRibbon(ctx, leg.lower, leg.lowerW.map(w => w + 1.5), dark);
  fillDisc(ctx, leg.shoulder.x, leg.shoulder.y, leg.upperW[0] * .56 + 1.5, dark);
  fillDisc(ctx, leg.elbow.x, leg.elbow.y, (leg.upperW[1] + leg.lowerW[0]) * .5 + 1.2, dark);
  fillDisc(ctx, leg.wrist.x, leg.wrist.y, leg.lowerW[1] * .55 + 1.2, dark);
  /* inner metallic core */
  fillRibbon(ctx, leg.upper, leg.upperW.map(w => w * .42), far ? '#0d1528' : '#17233f');
  fillRibbon(ctx, leg.lower, leg.lowerW.map(w => w * .4), far ? '#0c1324' : '#141f39');
  /* emissive seam lines on the limbs */
  const seamCol = leg.side > 0 ? CYB.cyan : CYB.mag;
  cyGlowStroke(ctx, leg.upper, 2.0 * sc, seamCol, seamCol, .18);
  cyGlowStroke(ctx, leg.lower, 1.8 * sc, CYB.mag, CYB.mag, .18);
  /* neon joint rings */
  ctx.save(); ctx.lineWidth = 2.2 * sc;
  ctx.strokeStyle = seamCol; ctx.shadowColor = seamCol; ctx.shadowBlur = 9;
  ctx.beginPath(); ctx.arc(leg.elbow.x, leg.elbow.y, 6.6 * sc, 0, TAU); ctx.stroke();
  ctx.beginPath(); ctx.arc(leg.wrist.x, leg.wrist.y, 5.2 * sc, 0, TAU); ctx.stroke();
  ctx.restore();
  fillDisc(ctx, leg.elbow.x, leg.elbow.y, 2.6 * sc, '#dffbff'); fillDisc(ctx, leg.wrist.x, leg.wrist.y, 2.2 * sc, '#ffd8f2');
  /* claws: dark edge + bright tips */
  leg.claws.forEach((cl, i) => {
    fillRibbon(ctx, cl, [8.0 * sc, 6.4 * sc, 3.8 * sc, 1.2], dark);
    fillRibbon(ctx, cl, [5.2 * sc, 4.2 * sc, 2.4 * sc, .8], i % 2 ? '#9ff8ff' : '#ff8ad5');
    fillRibbon(ctx, cl.slice(0, 2), [2.1 * sc, 1.1 * sc], 'rgba(255,255,255,.8)');
  });
}
function drawCyberDragon(ctx, rig, t, isRefl) {
  const nodes = rig.nodes, bodyPts = nodes.map(n => ({ x: n.x, y: n.y })), bodyW = nodes.map(n => n.r * 2 + 1.5);
  const dark = '#070b17';
  /* far legs */
  rig.legs.filter(l => !l.near).forEach(l => cyLeg(ctx, l, t, true));
  /* far antler: dark + neon edge */
  rig.antlerFar.forEach(b => {
    const pts = b.map(p => ({ x: p.x, y: p.y })), ws = b.map(p => p.w);
    fillRibbon(ctx, pts, ws.map(w => w + 3), dark);
    fillRibbon(ctx, pts, ws.map(w => w * .34 + .5), 'rgba(255,110,200,.75)');
  });
  /* tail: dark blades with emissive inner streaks */
  rig.tail.forEach((tl, k) => {
    fillRibbon(ctx, tl.pts, tl.widths.map(w => w + 3.2), dark);
    fillRibbon(ctx, tl.pts, tl.widths.map(w => w * .84), k % 2 ? '#0d1930' : '#131c3c');
    fillRibbon(ctx, tl.pts, tl.widths.map(w => w * .34 + .5), k % 2 ? CYB.cyan : CYB.mag);
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = .16; fillRibbon(ctx, tl.pts, tl.widths.map(w => w * 1.6 + 2), k % 2 ? CYB.cyan : CYB.mag); ctx.restore();
  });
  /* holographic dorsal fins */
  rig.fins.forEach((f, i) => {
    const col = i % 2 ? CYB.mag : CYB.cyan;
    ctx.save();
    ctx.beginPath(); ctx.moveTo(f.a.x, f.a.y); ctx.quadraticCurveTo(f.mid.x, f.mid.y, f.tip.x, f.tip.y);
    ctx.quadraticCurveTo(f.b.x, f.b.y, f.b.x, f.b.y); ctx.closePath();
    ctx.fillStyle = hexA(col, .14); ctx.fill();
    ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = hexA(col, .09); ctx.fill();
    ctx.globalCompositeOperation = 'source-over';
    ctx.strokeStyle = hexA(col, .78); ctx.lineWidth = 1.8; ctx.lineJoin = 'round'; ctx.shadowColor = col; ctx.shadowBlur = 8; ctx.stroke();
    ctx.shadowBlur = 0; ctx.strokeStyle = hexA(CYB.white, .34); ctx.lineWidth = 1;
    for (let u = .25; u < .78; u += .16) {
      const mx = lerp(f.tip.x, (f.a.x + f.b.x) / 2, u), my = lerp(f.tip.y, (f.a.y + f.b.y) / 2, u);
      const bx = lerp(f.tip.x, (f.a.x + f.b.x) / 2, u + .07), by = lerp(f.tip.y, (f.a.y + f.b.y) / 2, u + .07);
      ctx.beginPath(); ctx.moveTo(lerp(mx, (f.a.x + f.b.x) / 2, .25), lerp(my, (f.a.y + f.b.y) / 2, .25)); ctx.lineTo(lerp(bx, (f.a.x + f.b.x) / 2, .25), lerp(by, (f.a.y + f.b.y) / 2, .25)); ctx.stroke();
    }
    ctx.restore();
  });

  /* body: dark silhouette, inner gradient edge, glow seam passes */
  fillRibbon(ctx, bodyPts, bodyW.map(w => w + 2), dark);
  fillRibbon(ctx, bodyPts, bodyW.map(w => w * .62), '#0b1430');
  /* faint rim highlights */
  ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  const rim = [];
  for (let j = 1; j <= 44; j++) { const n = nodes[j]; rim.push({ x: n.x + n.nx * n.r * .82, y: n.y + n.ny * n.r * .82 }); }
  ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = 'rgba(95,245,255,.28)'; ctx.lineWidth = 3.2;
  ctx.beginPath(); ctx.moveTo(rim[0].x, rim[0].y); for (let i = 1; i < rim.length; i++) ctx.lineTo(rim[i].x, rim[i].y); ctx.stroke();
  ctx.restore();
  /* glowing belly seam */
  const belly = [];
  for (let j = 2; j <= 44; j++) { const n = nodes[j]; belly.push({ x: n.x - n.nx * n.r * .66, y: n.y - n.ny * n.r * .66 }); }
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = hexA(CYB.mag, .22); ctx.lineWidth = 10; ctx.beginPath(); ctx.moveTo(belly[0].x, belly[0].y); for (let i = 1; i < belly.length; i++) ctx.lineTo(belly[i].x, belly[i].y); ctx.stroke(); ctx.restore();
  ctx.save(); ctx.strokeStyle = CYB.mag; ctx.lineWidth = 2.4; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(belly[0].x, belly[0].y); for (let i = 1; i < belly.length; i++) ctx.lineTo(belly[i].x, belly[i].y); ctx.stroke(); ctx.restore();
  /* spine emissive core with glow + data pulses */
  const sp = nodes.slice(1, 45).map(n => ({ x: n.x, y: n.y }));
  cyGlowStroke(ctx, sp, 2.8, '#e8fdff', CYB.cyan, .22);
  ctx.save(); ctx.strokeStyle = hexA(CYB.cyan, .55); ctx.lineWidth = 1.2; ctx.setLineDash([3, 13]); ctx.lineDashOffset = -t * 46;
  ctx.beginPath(); ctx.moveTo(sp[0].x + 2.5, sp[0].y - 2.5); for (let i = 1; i < sp.length; i++) ctx.lineTo(sp[i].x + 2.5, sp[i].y - 2.5); ctx.stroke(); ctx.restore();
  for (let k = 0; k < 3; k++) {
    const idx = 3 + Math.floor(mod(t * 9 + k * 14, 40)), n = nodes[idx];
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; fillDisc(ctx, n.x, n.y, 9, 'rgba(120,245,255,.28)'); ctx.restore();
    fillDisc(ctx, n.x, n.y, 3.1, '#f2ffff');
  }
  /* scale seams: alternating cyan / magenta arcs, with a faint additive glow */
  ctx.save(); ctx.lineCap = 'round';
  for (let j = 5; j <= 37; j += 2) {
    const n = nodes[j], r = n.r, col = ((j >> 1) % 2) ? CYB.cyan : CYB.mag;
    const rows = [[.32, 1], [-.20, -1]];
    for (let k = 0; k < 2; k++) {
      const cx = n.x + n.nx * r * rows[k][0], cy = n.y + n.ny * r * rows[k][0];
      const a0 = n.a + (k ? 2.45 : .45), a1 = a0 + 2.0;
      ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = hexA(col, .16); ctx.lineWidth = 8.5;
      ctx.beginPath(); ctx.arc(cx, cy, r * .28, a0, a1); ctx.stroke();
      ctx.globalCompositeOperation = 'source-over'; ctx.strokeStyle = hexA(col, .88); ctx.lineWidth = Math.max(1.8, r * .07);
      ctx.beginPath(); ctx.arc(cx, cy, r * .28, a0, a1); ctx.stroke();
    }
    /* circuit tick across the spine */
    ctx.strokeStyle = 'rgba(8,12,28,.85)'; ctx.lineWidth = 2.2;
    ctx.beginPath(); ctx.moveTo(n.x + n.nx * r * .55, n.y + n.ny * r * .55); ctx.lineTo(n.x - n.nx * r * .55, n.y - n.ny * r * .55); ctx.stroke();
  }
  ctx.restore();

  /* near legs */
  rig.legs.filter(l => l.near).forEach(l => cyLeg(ctx, l, t, false));

  /* holographic mane fins over the neck */
  rig.mane.forEach((lk, k) => {
    const col = k % 2 ? CYB.mag : CYB.cyan;
    fillRibbon(ctx, lk.pts, lk.widths.map(w => w * 1.08 + 1.8), dark);
    fillRibbon(ctx, lk.pts, lk.widths.map(w => w * .80), '#0c1730');
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = .20;
    fillRibbon(ctx, lk.pts, lk.widths.map(w => w * 1.5 + 3), col); ctx.restore();
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = .42;
    fillRibbon(ctx, lk.pts, lk.widths.map(w => w * .92), col); ctx.restore();
    fillRibbon(ctx, lk.pts, lk.widths.map(w => w * .26 + .5), col === CYB.cyan ? '#d6fcff' : '#ffd3f0');
    const rp = lk.pts[2]; fillDisc(ctx, rp.x, rp.y, 2.6, '#ffffff');
  });

  /* beard cables + near antler */
  rig.beard.forEach((lk, k) => {
    fillRibbon(ctx, lk.pts, lk.widths.map(w => w + 1.5), dark);
    fillRibbon(ctx, lk.pts, lk.widths.map(w => w * .36 + .3), k % 2 ? CYB.mag : CYB.cyan);
    const tp = lk.pts[lk.pts.length - 1]; fillDisc(ctx, tp.x, tp.y, 3, k % 2 ? '#ffd3f0' : '#d6fcff');
  });
  rig.antlerNear.forEach(b => {
    const pts = b.map(p => ({ x: p.x, y: p.y })), ws = b.map(p => p.w);
    fillRibbon(ctx, pts, ws.map(w => w + 3.2), dark);
    fillRibbon(ctx, pts, ws.map(w => w * .86), '#16233f');
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = .55; fillRibbon(ctx, pts, ws.map(w => w * .40 + .6), CYB.cyan); ctx.restore();
    fillRibbon(ctx, pts, ws.map(w => w * .28 + .5), '#f2ffff');
    for (let i = 1; i < pts.length - 1; i++) fillDisc(ctx, pts[i].x, pts[i].y, ws[i] * .28 + 1.2, '#dffbff');
  });

  /* head: obsidian silhouette with neon rim, glowing eye, neon teeth */
  withHead(ctx, rig, () => {
    traceMouth(ctx, rig.head.jaw); ctx.fillStyle = '#050711'; ctx.fill();
    withJaw(ctx, rig, () => {
      traceCmds(ctx, JAW_CMDS, 12); ctx.fillStyle = '#080d1c'; ctx.fill();
      ctx.strokeStyle = hexA(CYB.mag, .85); ctx.lineWidth = 2.4; ctx.lineJoin = 'round'; ctx.stroke();
      LOWER_TEETH.forEach(tt => {
        const p = jawPt(tt[0], tt[1], 0);
        ctx.beginPath(); ctx.moveTo(p[0] - 3.8, p[1] + 1.6); ctx.lineTo(p[0] + .4, p[1] - tt[2]); ctx.lineTo(p[0] + 4.0, p[1] + 1.6); ctx.closePath();
        ctx.fillStyle = '#bff7ff'; ctx.fill();
      });
      ctx.strokeStyle = hexA(CYB.cyan, .5); ctx.lineWidth = 1.8; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(10, 23); ctx.quadraticCurveTo(44, 27, 74, 21); ctx.stroke();
    });
    traceCmds(ctx, HEAD_UPPER_CMDS, 12); ctx.fillStyle = '#080d1c'; ctx.fill();
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = hexA(CYB.cyan, .32); ctx.lineWidth = 9; ctx.lineJoin = 'round'; ctx.stroke(); ctx.restore();
    ctx.strokeStyle = hexA(CYB.cyan, .95); ctx.lineWidth = 2.4; ctx.lineJoin = 'round'; ctx.stroke();
    /* inner edge glow */
    ctx.save(); traceCmds(ctx, HEAD_UPPER_CMDS, 12); ctx.clip();
    ctx.fillStyle = 'rgba(26,44,86,.55)'; ctx.beginPath(); ctx.moveTo(-30, -32); ctx.lineTo(2, -42); ctx.lineTo(48, -29); ctx.lineTo(100, -20); ctx.lineTo(90, -12); ctx.lineTo(44, -19); ctx.lineTo(0, -26); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = hexA(CYB.mag, .7); ctx.lineWidth = 2.1; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-22, -6); ctx.quadraticCurveTo(0, -12, 22, -6); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(46, -27); ctx.lineTo(51, 9); ctx.stroke();
    ctx.strokeStyle = hexA(CYB.cyan, .55); ctx.lineWidth = 1.8; for (let k = 0; k < 3; k++) { ctx.beginPath(); ctx.moveTo(78 + k * 5.2, -21 + k * 2); ctx.lineTo(83 + k * 5.2, -12 + k * 2); ctx.stroke(); }
    ctx.restore();
    /* upper fangs */
    UPPER_TEETH.forEach(tt => {
      ctx.beginPath(); ctx.moveTo(tt[0] - 3.9, tt[1] - 1); ctx.lineTo(tt[0] + .3, tt[1] + tt[2]); ctx.lineTo(tt[0] + 4.1, tt[1] - .6); ctx.closePath();
      ctx.fillStyle = '#c8f9ff'; ctx.fill();
    });
    /* glowing eye */
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; fillDisc(ctx, 20, -23, 21, 'rgba(95,245,255,.16)'); ctx.restore();
    fillDisc(ctx, 20, -23, 11.2, '#040710');
    const eg = ctx.createRadialGradient(21, -24, 1, 20, -23, 8);
    eg.addColorStop(0, '#ffffff'); eg.addColorStop(.38, '#8ff8ff'); eg.addColorStop(.82, '#18a8c8'); eg.addColorStop(1, '#0a4156');
    fillDisc(ctx, 20, -23, 8.2, eg);
    ctx.save(); ctx.translate(20.5, -23.3); ctx.rotate(-.16); ctx.beginPath(); ctx.ellipse(0, 0, 1.7, 5.4, 0, 0, TAU); ctx.fillStyle = '#041018'; ctx.fill(); ctx.restore();
    fillDisc(ctx, 17.6, -26.4, 1.7, 'rgba(255,255,255,.95)');
    ctx.save(); ctx.strokeStyle = CYB.cyan; ctx.shadowColor = CYB.cyan; ctx.shadowBlur = 10; ctx.lineWidth = 1.8; ctx.beginPath(); ctx.arc(20, -23, 10.4, 0, TAU); ctx.stroke(); ctx.restore();
    /* neon brow line & cheek seams */
    traceBrow(ctx); ctx.fillStyle = '#111d38'; ctx.fill();
    ctx.save(); ctx.strokeStyle = CYB.mag; ctx.shadowColor = CYB.mag; ctx.shadowBlur = 8; ctx.lineWidth = 2.2; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-2, -32); ctx.quadraticCurveTo(10, -44, 30, -37); ctx.quadraticCurveTo(41, -35, 49, -28); ctx.stroke();
    ctx.restore();
    /* jaw hinge / cheek nodes */
    fillDisc(ctx, -9, 4, 5.4, '#040710'); ctx.save(); ctx.strokeStyle = CYB.yel; ctx.lineWidth = 2; ctx.shadowColor = CYB.yel; ctx.shadowBlur = 7; ctx.beginPath(); ctx.arc(-9, 4, 4.2, 0, TAU); ctx.stroke(); ctx.restore();
    fillDisc(ctx, -8, -10, 3.6, '#040710'); fillDisc(ctx, -8, -10, 1.8, CYB.mag);
  });

  /* holographic whiskers with flowing pulses */
  rig.whiskers.forEach((wk, wi) => {
    const col = wi === 0 ? CYB.cyan : CYB.mag, core = wi === 0 ? '#e8fdff' : '#ffe1f5';
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = .22; fillRibbon(ctx, wk.pts, wk.widths.map(w => w * 2.3 + 3), col); ctx.restore();
    fillRibbon(ctx, wk.pts, wk.widths.map(w => w * .82), core);
    /* alternating colour-teleport slices */
    for (let s = 3 + wi * 2; s < wk.pts.length - 3; s += 7) {
      fillRibbon(ctx, wk.pts.slice(s, s + 3), wk.widths.slice(s, s + 3).map(w => w * .86), col === CYB.cyan ? CYB.mag : CYB.cyan);
    }
    const pi = 2 + Math.floor(mod(t * 13 + wi * 9, wk.pts.length - 6));
    const pp = wk.pts[pi]; fillDisc(ctx, pp.x, pp.y, 3.2, '#ffffff');
    const tip = wk.pts[wk.pts.length - 1]; ctx.save(); ctx.globalCompositeOperation = 'lighter'; fillDisc(ctx, tip.x, tip.y, 6, hexA(col, .4)); ctx.restore(); fillDisc(ctx, tip.x, tip.y, 2.2, core);
  });
}

/* ---------- dynamic cyber layer ---------- */
function drawCyberRain(ctx, t, n, seed, front) {
  ctx.save(); ctx.lineCap = 'round';
  for (let i = 0; i < n; i++) {
    const h1 = hash1(seed + i * 1.73), h2 = hash1(seed + i * 4.11 + 2), h3 = hash1(seed + i * 7.31 + 5);
    const sp = 560 + h1 * 460, len = 13 + h2 * 20;
    const y = mod(h2 * (H + 60) + t * sp, H + 80) - 40;
    const x = mod(h1 * (W + 120) + t * 22 + i * 17.3, W + 120) - 50;
    ctx.strokeStyle = front ? 'rgba(190,236,255,' + (.12 + h3 * .16).toFixed(3) + ')' : 'rgba(140,200,255,' + (.06 + h3 * .12).toFixed(3) + ')';
    ctx.lineWidth = front ? 1.8 : 1.1;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - len * .34, y + len); ctx.stroke();
  }
  ctx.restore();
}
function drawCyberTraffic(ctx, t) {
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  const cars = [{ y: 138, sp: 150, off: 120, col: 'rgba(255,90,190,' }, { y: 182, sp: -110, off: 820, col: 'rgba(95,245,255,' }, { y: 112, sp: 92, off: 430, col: 'rgba(255,209,102,' }];
  cars.forEach((c, i) => {
    const x = mod(t * c.sp + c.off, W + 420) - 210, y = c.y + Math.sin(t * .7 + i * 2) * 6;
    const gr = ctx.createLinearGradient(x - 120, 0, x, 0);
    gr.addColorStop(0, c.col + '0)'); gr.addColorStop(1, c.col + (c.sp > 0 ? '.75)' : '.55)'));
    ctx.strokeStyle = gr; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.moveTo(x - (c.sp > 0 ? 1 : -1) * 110, y); ctx.lineTo(x, y); ctx.stroke();
    fillDisc(ctx, x, y, 2.6, c.col + '.9)');
    fillDisc(ctx, x, y, 8, c.col + '.16)');
  });
  ctx.restore();
}
function drawCyberShimmer(ctx, t) {
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  const cols = ['rgba(95,245,255,', 'rgba(255,63,164,', 'rgba(255,209,102,'];
  for (let i = 0; i < 26; i++) {
    const h = hash1(i * 3.71 + 9), y = CYB.streetY + 10 + hash1(i * 5.3 + 1) * 92;
    const x = hash1(i * 9.2 + 4) * (W - 80) + 30 + Math.sin(t * (.8 + h) + i) * 10;
    const w = 8 + h * 44, a = .10 + .16 * (.5 + .5 * Math.sin(t * (1.4 + h) + i * 1.7));
    ctx.fillStyle = cols[i % 3] + a.toFixed(3) + ')';
    ctx.fillRect(x, y, w, 1.8);
  }
  /* expanding puddle rings */
  for (let i = 0; i < 8; i++) {
    const ph = mod(t * .55 + hash1(i * 2.9) * 5, 1), x = 80 + hash1(i * 7.7 + 2) * (W - 160), y = CYB.streetY + 24 + hash1(i * 4.4) * 74;
    ctx.strokeStyle = 'rgba(150,235,255,' + ((1 - ph) * .16).toFixed(3) + ')'; ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.ellipse(x, y, 5 + ph * 32, 1.2 + ph * 5, 0, 0, TAU); ctx.stroke();
  }
  ctx.restore();
}
function drawCyberTag(ctx, lt, t) {
  const a = smoothstep(.06, .44, lt);
  if (a <= .002) return;
  const slide = (1 - smoothstep(.06, .5, lt)) * -16;
  ctx.save(); ctx.globalAlpha = a; ctx.translate(50 + slide, 42);
  /* clipped-corner HUD plate */
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(332, 0); ctx.lineTo(350, 18); ctx.lineTo(350, 64); ctx.lineTo(16, 64); ctx.lineTo(0, 48); ctx.closePath();
  ctx.fillStyle = 'rgba(7,9,23,.80)'; ctx.fill();
  ctx.strokeStyle = 'rgba(95,245,255,.85)'; ctx.lineWidth = 1.8; ctx.stroke();
  ctx.strokeStyle = 'rgba(255,63,164,.8)'; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.moveTo(0, 48); ctx.lineTo(0, 0); ctx.lineTo(38, 0); ctx.stroke();
  ctx.fillStyle = CYB.mag; ctx.fillRect(350, 28, 14, 3); ctx.fillStyle = CYB.cyan; ctx.fillRect(356, 36, 8, 3);
  /* index chip */
  ctx.fillStyle = hexA(CYB.cyan, .16); ctx.fillRect(14, 13, 38, 38); ctx.strokeStyle = CYB.cyan; ctx.lineWidth = 1.4; ctx.strokeRect(14, 13, 38, 38);
  ctx.fillStyle = CYB.cyan; ctx.font = '800 23px ' + FONT_SANS; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('伍', 33, 33);
  /* glitchy title */
  const gl = Math.floor(t * 9) % 11 === 0;
  ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic'; ctx.font = '800 25px ' + FONT_SANS;
  if (gl) { ctx.fillStyle = CYB.mag; ctx.fillText('赛博霓虹夜', 66, 35); ctx.fillStyle = CYB.cyan; ctx.fillText('赛博霓虹夜', 63, 37); }
  ctx.fillStyle = '#f0fbff'; ctx.fillText('赛博霓虹夜', 64, 36);
  ctx.fillStyle = 'rgba(140,235,250,.72)'; ctx.font = '600 9.5px "Menlo","SF Mono",monospace';
  drawSpaced(ctx, 'NEON LOONG // NEO-KOWLOON 2077', 65, 52, 1.25);
  const blink = Math.floor(t * 2.4) % 2 === 0;
  ctx.fillStyle = blink ? CYB.mag : 'rgba(255,63,164,.25)'; ctx.beginPath(); ctx.arc(336, 51, 3, 0, TAU); ctx.fill();
  ctx.restore();
}

function drawCyber(ctx, tAbs, lt) {
  blitLayer(ctx, { c: CYBER_BG });
  const t = tAbs, SY = CYB.streetY;
  const rig = buildRig(tAbs);
  ctx.save();
  ctx.beginPath(); ctx.rect(22, 22, W - 44, H - 44); ctx.clip();
  /* slow scanning band */
  const scanY = 60 + mod(t * 26, 300);
  const sg = ctx.createLinearGradient(0, scanY, 0, scanY + 26);
  sg.addColorStop(0, 'rgba(95,245,255,0)'); sg.addColorStop(.5, 'rgba(95,245,255,.055)'); sg.addColorStop(1, 'rgba(95,245,255,0)');
  ctx.fillStyle = sg; ctx.fillRect(22, scanY, W - 44, 26);
  drawCyberTraffic(ctx, t);
  drawCyberRain(ctx, t, 84, 31, false);

  /* mirror reflection of the dragon on the wet street (additive on the wet asphalt) */
  ctx.save();
  ctx.beginPath(); ctx.rect(22, SY + 3, W - 44, H - SY - 27); ctx.clip();
  ctx.translate(0, 2 * SY + 12); ctx.scale(1, -0.86);
  ctx.globalAlpha = .20;
  drawCyberDragon(ctx, rig, t, true);
  ctx.restore();
  /* reflection ripples over the mirror image */
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 9; i++) {
    const x = 90 + i * 136 + Math.sin(t * .8 + i) * 18, y = SY + 26 + (i * 37) % 76;
    ctx.fillStyle = 'rgba(150,235,255,' + (.05 + .05 * Math.sin(t * 2 + i)).toFixed(3) + ')'; ctx.fillRect(x, y, 70 + (i % 3) * 26, 2);
  }
  ctx.restore();

  drawCyberDragon(ctx, rig, t, false);
  drawCyberShimmer(ctx, t);
  drawCyberRain(ctx, t, 34, 71, true);
  ctx.restore();
  drawCyberTag(ctx, lt, t);
}
