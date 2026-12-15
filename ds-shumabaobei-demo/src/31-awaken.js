/* ============================================================
   31 · 0.0–3.0 s  ——  Digital World meadow, Agumon, crest glow
   ============================================================ */
function drawCloud(ctx, x, y, s, seed = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  const blobs = [[-120, 10, 72, 46], [-55, -20, 84, 60], [28, -34, 96, 70], [105, -8, 78, 56], [168, 16, 56, 38], [-165, 24, 48, 32]];
  ctx.fillStyle = 'rgba(44,86,110,0.20)';
  for (const b of blobs) { ctx.beginPath(); ctx.ellipse(b[0] + 10, b[1] + 20, b[2], b[3] * 0.82, 0, 0, TAU); ctx.fill(); }
  ctx.fillStyle = '#f7f0df';
  for (const b of blobs) { ctx.beginPath(); ctx.ellipse(b[0], b[1], b[2], b[3], 0, 0, TAU); ctx.fill(); }
  ctx.fillStyle = '#c4dcda';
  ctx.beginPath();
  ctx.moveTo(-190, 30); ctx.quadraticCurveTo(-110, 44, -30, 34); ctx.quadraticCurveTo(50, 48, 130, 38); ctx.quadraticCurveTo(190, 44, 220, 30);
  ctx.quadraticCurveTo(140, 68, 20, 62); ctx.quadraticCurveTo(-110, 68, -190, 30); ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath(); ctx.ellipse(-40, -46, 62, 28, -0.1, 0, TAU); ctx.fill();
  ctx.beginPath(); ctx.ellipse(44, -58, 54, 26, 0.08, 0, TAU); ctx.fill();
  ctx.restore();
}

const AW_TUFTS = (() => {
  const r = rng(1107); const a = [];
  for (let i = 0; i < 130; i++) {
    const y = 790 + Math.pow(r(), 0.72) * 360;
    const x = -320 + r() * 2560;
    a.push({ x, y, s: 0.55 + (y - 780) / 320 * 0.9 + r() * 0.3, h: r(), c: r(), ph: r() * TAU });
  }
  return a.sort((p, q) => p.y - q.y);
})();
const AW_FLOWERS = (() => {
  const r = rng(3301); const a = [];
  for (let i = 0; i < 34; i++) a.push({ x: -260 + r() * 2440, y: 815 + r() * 300, s: 0.6 + r() * 0.6, w: r() < .55, ph: r() * TAU });
  return a;
})();
const AW_EMBERS = (() => {
  const r = rng(9091); const a = [];
  for (let i = 0; i < 56; i++) a.push({ a: r() * TAU, rad: 130 + r() * 340, sp: .25 + r() * .55, off: r(), sz: 2.5 + r() * 5.5, w: .4 + r() * .6 });
  return a;
})();
const AW_MOTES = (() => {
  const r = rng(771); const a = [];
  const glyphs = ['0', '1', '0', '1', '1', '0', '01', '10', '7', 'A'];
  for (let i = 0; i < 26; i++) a.push({ x: 120 + r() * 1680, y: 130 + r() * 520, s: 16 + r() * 15, g: glyphs[Math.floor(r() * glyphs.length)], ph: r() * TAU, sp: .2 + r() * .5 });
  return a;
})();

function awGrassBlade(ctx, x, y, s, lean, col, lw) {
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.quadraticCurveTo(x + lean * 0.35 * s, y - 26 * s, x + lean * s, y - (34 + s * 20));
  ctx.strokeStyle = col; ctx.lineWidth = lw; ctx.lineCap = 'round'; ctx.stroke();
}

function drawAwaken(ctx, t) {
  const p = easeInOut2(seg(t, 0, 2.95));
  const tq = q12(t);
  const zoom = lerp(1.02, 1.25, p);
  const camX = lerp(958, 932, p), camY = lerp(552, 616, p);
  const shakeAmt = sstep(t, 2.35, 2.9) * 3.2;
  const shx = Math.sin(t * 71) * shakeAmt, shy = Math.cos(t * 53) * shakeAmt * 0.7;

  ctx.save();
  ctx.translate(W / 2 + shx, H / 2 + shy);
  ctx.scale(zoom, zoom);
  ctx.translate(-camX, -camY);

  /* --- sky bands --- */
  ctx.fillStyle = '#2f738e'; ctx.fillRect(-500, -400, 3000, 560);
  ctx.fillStyle = '#478fa8'; ctx.fillRect(-500, 160, 3000, 220);
  ctx.fillStyle = '#74b8be'; ctx.fillRect(-500, 380, 3000, 190);
  ctx.fillStyle = '#b6d7c0'; ctx.fillRect(-500, 570, 3000, 120);
  ctx.fillStyle = '#f1d9a7'; ctx.fillRect(-500, 690, 3000, 180);
  // sun + flat halo rings
  ctx.save(); ctx.globalCompositeOperation = 'screen';
  for (let i = 3; i >= 1; i--) { ctx.fillStyle = 'rgba(255,232,170,' + (0.06 + i * 0.025) + ')'; ctx.beginPath(); ctx.arc(1460, 196, 86 + i * 46, 0, TAU); ctx.fill(); }
  ctx.restore();
  ellipse(ctx, 1460, 196, 88, 88, '#fff0c0');
  ellipse(ctx, 1442, 180, 44, 44, '#fff8de');

  // clouds
  drawCloud(ctx, 360, 210, 1.15, 1);
  drawCloud(ctx, 1040, 150, 0.72, 2);
  drawCloud(ctx, 1640, 300, 0.95, 3);
  drawCloud(ctx, 760, 332, 0.56, 4);
  drawCloud(ctx, 190, 396, 0.62, 5);

  /* --- distant digital land: floating islands, grid, waterfall --- */
  // distant thin grid over the horizon
  ctx.save(); ctx.strokeStyle = 'rgba(226,255,236,0.18)'; ctx.lineWidth = 1.5;
  for (let i = 0; i < 19; i++) { const gx = 60 + i * 100; ctx.beginPath(); ctx.moveTo(lerp(960, gx, 0.55), 660); ctx.lineTo(gx, 760); ctx.stroke(); }
  for (const gy of [690, 712, 738, 766]) { ctx.beginPath(); ctx.moveTo(-300, gy); ctx.lineTo(2220, gy); ctx.stroke(); }
  ctx.restore();

  // floating island left
  (function () {
    ctx.save(); ctx.translate(250, 470 + Math.sin(t * 0.7) * 6);
    fillPts(ctx, [[-95, 0], [-40, -22], [40, -26], [92, -8], [104, 10], [48, 36], [20, 86], [-6, 42], [-56, 30]], '#6b8a8a', { stroke: null });
    fillPts(ctx, [[-70, -12], [-38, 12], [-6, 10], [22, 28], [20, 58], [-8, 30], [-46, 22]], '#557376', { stroke: null });
    fillPts(ctx, [[-102, 2], [-40, -24], [42, -28], [98, -10], [100, 6], [40, -8], [-40, -4], [-96, 14]], '#6fa06a', { stroke: null });
    fillPts(ctx, [[66, 12], [84, 12], [80, 150], [68, 150]], '#e9f7f0', { stroke: null, smooth: false });
    fillPts(ctx, [[58, 10], [94, 10], [88, 26], [64, 26]], 'rgba(233,247,240,0.35)', { stroke: null });
    ctx.restore();
  })();
  // floating island right with tiny tree
  (function () {
    ctx.save(); ctx.translate(1690, 430 + Math.sin(t * 0.55 + 1.4) * 7);
    fillPts(ctx, [[-120, 0], [-56, -30], [48, -34], [118, -10], [128, 12], [66, 44], [26, 104], [-2, 52], [-72, 40]], '#62827f', { stroke: null });
    fillPts(ctx, [[-30, 6], [18, 24], [22, 72], [0, 42], [-40, 26]], '#4c6a6b', { stroke: null });
    fillPts(ctx, [[-128, 4], [-56, -32], [50, -36], [124, -12], [124, 6], [44, -12], [-52, -8], [-118, 16]], '#74a66d', { stroke: null });
    // tree
    ctx.fillStyle = '#5d4b38'; ctx.fillRect(42, -58, 10, 34);
    ellipse(ctx, 36, -68, 30, 22, '#2f6f5c'); ellipse(ctx, 64, -72, 28, 22, '#3a7f66'); ellipse(ctx, 50, -86, 26, 20, '#45906f');
    // waterfall
    fillPts(ctx, [[92, 8], [112, 8], [118, 230], [96, 230]], '#e8f8f3', { stroke: null, smooth: false });
    strokePts(ctx, [[100, 14], [102, 220]], 'rgba(255,255,255,0.7)', 4);
    ctx.restore();
  })();

  // far mountains
  fillPts(ctx, [[-500, 760], [-500, 650], [-200, 610], [40, 660], [250, 600], [430, 650], [640, 618], [820, 668], [1020, 636], [1240, 672], [1430, 606], [1660, 656], [1880, 612], [2160, 660], [2500, 640], [2500, 800]], '#548b8b', { stroke: null, smooth: false });
  fillPts(ctx, [[-500, 790], [-500, 700], [-120, 676], [160, 706], [420, 668], [660, 710], [900, 684], [1120, 716], [1360, 680], [1600, 716], [1880, 676], [2180, 708], [2500, 690], [2500, 840]], '#467e7a', { stroke: null, smooth: false });
  // tiny data glyphs in sky
  ctx.save(); ctx.font = '700 26px "Avenir Next Condensed", "Arial Narrow", monospace'; ctx.textAlign = 'center';
  for (const m of AW_MOTES) {
    const dy = Math.sin(t * m.sp * 2 + m.ph) * 14;
    ctx.fillStyle = 'rgba(224,255,238,' + (0.14 + 0.14 * (0.5 + 0.5 * Math.sin(t * 1.3 + m.ph))) + ')';
    ctx.fillText(m.g, m.x, m.y + dy);
  }
  ctx.restore();

  /* --- rolling hills & meadow --- */
  fillPts(ctx, [[-500, 820], [-500, 736], [-240, 704], [60, 690], [340, 706], [620, 728], [880, 716], [1160, 724], [1420, 692], [1720, 704], [2040, 690], [2500, 720], [2500, 900]], '#5f9f70', { stroke: null });
  // far hill tree clumps
  ctx.fillStyle = '#4d8a62';
  for (const [tx, ty, tr] of [[120, 706, 28], [154, 700, 20], [1520, 698, 26], [1556, 704, 18], [1810, 698, 30], [1848, 692, 22], [510, 720, 20]]) { ctx.beginPath(); ctx.arc(tx, ty, tr, 0, TAU); ctx.fill(); }
  fillPts(ctx, [[-500, 870], [-500, 772], [-200, 742], [120, 754], [420, 730], [720, 748], [1020, 758], [1300, 736], [1600, 752], [1900, 732], [2200, 750], [2500, 760], [2500, 950]], '#4f9061', { stroke: null });
  // main meadow
  const meadowTop = [[-500, 890], [-260, 842], [40, 818], [340, 808], [640, 792], [960, 800], [1260, 790], [1540, 806], [1860, 826], [2180, 846], [2500, 870]];
  fillPts(ctx, [...meadowTop, [2500, 1420], [-500, 1420]], '#6ba84f', { stroke: null, smooth: false });
  // re-smooth top using overlay shape
  fillPts(ctx, [...meadowTop.map((q, i) => [q[0], q[1] + 14]), [2500, 1420], [-500, 1420]], '#5f9a47', { stroke: null, smooth: false });
  fillPts(ctx, [...meadowTop, [2500, 900], [1900, 880], [1400, 856], [960, 846], [520, 856], [140, 876], [-300, 900]], '#7bb258', { stroke: null, smooth: false });
  // sunlit path patch around Agumon
  ellipse(ctx, 966, 900, 330, 76, 'rgba(160,196,96,0.45)');
  // dark foreground corner
  fillPts(ctx, [[-500, 1220], [-500, 1010], [-150, 1004], [150, 1052], [500, 1110], [900, 1140], [1400, 1120], [1900, 1060], [2500, 1010], [2500, 1300]], '#4e8a41', { stroke: null, smooth: false });

  /* --- wind & grass --- */
  const wind = sstep(t, 2.05, 2.85);
  for (const g of AW_TUFTS) {
    const sway = Math.sin(tq * 2.2 + g.ph + g.x * 0.004) * 5 + Math.sin(tq * 5.1 + g.ph * 2) * 1.5 - wind * 10;
    const col = g.c < 0.35 ? '#3d7c3e' : g.c < 0.7 ? '#4d8f45' : '#8cc062';
    const s = g.s;
    if (g.y > 1000 || s > 1.15) {
      for (let k = -1; k <= 1; k++) awGrassBlade(ctx, g.x + k * 7 * s, g.y, s * (0.95 + 0.2 * Math.abs(k)), (k * 9 + sway * 0.9), col, 6.5 * s);
    } else if (g.h < 0.55) {
      awGrassBlade(ctx, g.x, g.y, s, sway * 0.8, col, 4.6 * s);
      awGrassBlade(ctx, g.x + 5 * s, g.y, s * 0.8, 5 * s + sway * 0.7, col, 4.2 * s);
    }
  }
  // flowers
  for (const f of AW_FLOWERS) {
    const sway = Math.sin(tq * 2.4 + f.ph) * 5 - wind * 8;
    strokePts(ctx, [[f.x, f.y], [f.x + sway * 0.4, f.y - 20 * f.s], [f.x + sway, f.y - 32 * f.s]], '#3f7f3d', 3.2 * f.s, { alpha: .9 });
    const fc = f.w ? '#fff8e6' : '#ffe27a';
    ellipse(ctx, f.x + sway, f.y - 34 * f.s, 8 * f.s, 8 * f.s, fc, '#8a6a2a', 2.2 * f.s);
    ellipse(ctx, f.x + sway, f.y - 34 * f.s, 3 * f.s, 3 * f.s, f.w ? '#ffd45c' : '#f39a2b');
  }

  /* --- crest & energy behind Agumon --- */
  const glow = sstep(t, 1.05, 2.65);
  const chestWX = 964, chestWY = 888 - 207 * 1.03;
  const crestA = sstep(t, 1.25, 1.85) * (0.62 + 0.3 * glow);
  const crestR = lerp(210, 292, easeOut3(seg(t, 1.25, 2.95)));
  if (crestA > 0.01) {
    // ground sigil ring
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.shadowColor = '#ffab35'; ctx.shadowBlur = 22;
    ctx.strokeStyle = rgba('#ffb43e', 0.55 * crestA); ctx.lineWidth = 6;
    ctx.beginPath(); ctx.ellipse(962, 900, 250 + 35 * glow, 54 + 8 * glow, 0, 0, TAU); ctx.stroke();
    ctx.strokeStyle = rgba('#ffd77c', 0.4 * crestA); ctx.lineWidth = 3;
    ctx.beginPath(); ctx.ellipse(962, 900, 292 + 35 * glow, 66 + 8 * glow, 0, 0, TAU); ctx.stroke();
    ctx.restore();
    drawCrest(ctx, 962, 598 + Math.sin(t * 1.6) * 8, crestR, t * 0.42, { color: '#ffb23e', alpha: crestA, lw: 6.5, fill: true });
    drawCrest(ctx, 962, 598 + Math.sin(t * 1.6) * 8, crestR * 1.32, -t * 0.25, { color: '#ffd577', alpha: crestA * 0.35 * glow, lw: 3, fill: false, ticks: true });
  }

  // shadow under Agumon
  ellipse(ctx, 966, 896, 176, 36, 'rgba(30,64,38,0.55)');
  // charge halo behind feet
  if (glow > 0.01) {
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    ctx.strokeStyle = rgba('#ffb43e', 0.5 * glow); ctx.lineWidth = 7; ctx.shadowColor = '#ff9f2b'; ctx.shadowBlur = 20;
    ctx.beginPath(); ctx.ellipse(966, 900, 140 + 130 * glow, 34 + 26 * glow, 0, 0, TAU); ctx.stroke();
    ctx.restore();
  }

  /* --- Agumon --- */
  const lookUp = sstep(tq, 0.45, 1.25);
  const arm = sstep(tq, 1.55, 2.25) * 0.96;
  const mouth = sstep(tq, 2.3, 2.72) * (0.55 + 0.25 * Math.sin(t * 22) * glow);
  const blink = Math.max(pulse(tq, 0.18, 0.36, 0.06), pulse(tq, 1.22, 1.4, 0.05));
  const bob = Math.sin(tq * 2.3) * 3.2 - glow * 4;
  const sx = 1.03 * (1 + 0.02 * Math.sin(tq * 2.3 + 1) + glow * 0.025);
  const sy = 1.03 * (1 + 0.018 * Math.sin(tq * 2.3) + glow * 0.015);
  ctx.save();
  ctx.translate(962, 888 + bob);
  ctx.scale(sx, sy);
  drawAgumon(ctx, { lookUp, arm, mouth, blink, lean: -lookUp * 0.02, tilt: lookUp * 0.03, lw: 8.6 });
  ctx.restore();

  // chest glint on top of body
  if (glow > 0.01) {
    const cy = 888 + bob - 207 * 1.03;
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    const g = ctx.createRadialGradient(964, cy, 2, 964, cy, 60 + glow * 120);
    g.addColorStop(0, 'rgba(255,246,210,' + (0.95 * glow) + ')');
    g.addColorStop(0.22, 'rgba(255,190,80,' + (0.82 * glow) + ')');
    g.addColorStop(1, 'rgba(255,140,30,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(964, cy, 60 + glow * 120, 0, TAU); ctx.fill();
    // star cross
    ctx.strokeStyle = 'rgba(255,246,205,' + (0.85 * glow) + ')'; ctx.lineWidth = 7; ctx.lineCap = 'round'; ctx.shadowColor = '#ffd77a'; ctx.shadowBlur = 24;
    const R = 38 + 84 * glow;
    ctx.beginPath(); ctx.moveTo(964 - R, cy); ctx.lineTo(964 + R, cy); ctx.moveTo(964, cy - R * 0.82); ctx.lineTo(964, cy + R * 0.82); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,' + (0.75 * glow) + ')'; ctx.lineWidth = 3.5;
    ctx.beginPath(); ctx.moveTo(964 - R * 0.55, cy); ctx.lineTo(964 + R * 0.55, cy); ctx.moveTo(964, cy - R * 0.45); ctx.lineTo(964, cy + R * 0.45); ctx.stroke();
    ctx.restore();
    // rising embers
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    for (const e of AW_EMBERS) {
      const cyc = fract(e.off + t * e.sp * 0.75);
      const ang = e.a + t * e.sp;
      const px = 964 + Math.cos(ang) * e.rad * (0.75 + 0.25 * Math.sin(e.a * 3 + t));
      const py = 904 - cyc * 480 - Math.sin(ang * 2) * 24;
      const aa = Math.sin(cyc * Math.PI) * glow * e.w;
      if (aa <= 0.02) continue;
      const col = e.sz > 5 ? '#ffe9ae' : '#ff9d2e';
      ctx.globalAlpha = aa; ctx.fillStyle = col; ctx.shadowColor = '#ff9a2b'; ctx.shadowBlur = 16;
      ctx.beginPath(); ctx.arc(px, py, e.sz * (0.7 + 0.5 * e.w), 0, TAU); ctx.fill();
    }
    ctx.restore();
    // energy streaks pulled inward
    if (glow > 0.2) {
      ctx.save(); ctx.globalCompositeOperation = 'lighter';
      for (let i = 0; i < 14; i++) {
        const a = i / 14 * TAU + t * 1.4;
        const r0 = 290 + 70 * Math.sin(t * 3 + i * 2.1), r1 = r0 - 90 - 50 * glow;
        const x0 = 964 + Math.cos(a) * r0, y0 = 640 + Math.sin(a) * r0 * 0.75;
        const x1 = 964 + Math.cos(a) * r1, y1 = 640 + Math.sin(a) * r1 * 0.75;
        ctx.strokeStyle = rgba('#ffd77a', 0.45 * glow); ctx.lineWidth = 5; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke();
      }
      ctx.restore();
    }
  }

  // wind streaks across the grass
  if (wind > 0.02) {
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 6; i++) {
      const ph = fract(t * 0.9 + i * 0.19);
      const wx = lerp(-200, 2200, ph), wy = 840 + i * 42 + Math.sin(i * 3.1) * 20;
      ctx.strokeStyle = 'rgba(255,244,212,' + (0.22 * wind * Math.sin(ph * Math.PI)) + ')';
      ctx.lineWidth = 5; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(wx, wy); ctx.quadraticCurveTo(wx + 110, wy - 16, wx + 240, wy + 4); ctx.stroke();
    }
    ctx.restore();
  }

  ctx.restore(); // camera

  /* --- white evolution flash (bloom out from chest) --- */
  const flash = sstep(t, 2.78, 2.985);
  if (flash > 0.001) {
    // chest position on screen
    const sx2 = W / 2 + (chestWX - camX) * zoom, sy2 = H / 2 + (chestWY - camY) * zoom;
    ctx.save();
    const g = ctx.createRadialGradient(sx2, sy2, 10, sx2, sy2, 280 + flash * 1700);
    g.addColorStop(0, 'rgba(255,252,238,' + flash + ')');
    g.addColorStop(0.45, 'rgba(255,236,180,' + (flash * 0.95) + ')');
    g.addColorStop(0.8, 'rgba(255,205,110,' + (flash * 0.65) + ')');
    g.addColorStop(1, 'rgba(255,190,90,0)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    ctx.globalAlpha = Math.max(0, sstep(t, 2.9, 2.995));
    ctx.fillStyle = '#fffaf0'; ctx.fillRect(0, 0, W, H);
    ctx.restore();
  }
}
