/* ==========================================================================
   23-papercut.js — World 3 · 北方剪纸窗花 (Northern red paper-cut)
   ONLY flat cut voids and paper islands: no gradients, no strokes, no alpha.
   The dragon is built from jointed paper pieces with brads; motion steps at 12 fps.
   ========================================================================== */
const PapercutWorld = (() => {
  const CREAM = '#f4e7cd', RED = '#cf2027', DEEP = '#96141a', ORANGE = '#e85c2e';
  let bg = null;

  /* ---------------------------------------------------------- flat helpers */
  function disc(ctx, x, y, r, c) { ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fillStyle = c; ctx.fill(); }
  function ell(ctx, x, y, rx, ry, rot, c) { ctx.beginPath(); ctx.ellipse(x, y, rx, ry, rot, 0, TAU); ctx.fillStyle = c; ctx.fill(); }
  function tri(ctx, a, b, c, col) { ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.lineTo(c[0], c[1]); ctx.closePath(); ctx.fillStyle = col; ctx.fill(); }
  function diamond(ctx, x, y, rx, ry, col) { ctx.beginPath(); ctx.moveTo(x - rx, y); ctx.lineTo(x, y - ry); ctx.lineTo(x + rx, y); ctx.lineTo(x, y + ry); ctx.closePath(); ctx.fillStyle = col; ctx.fill(); }
  /* curved cut band ("banana" void) */
  function arcBand(ctx, cx, cy, R, thick, a0, a1, col) {
    ctx.beginPath();
    ctx.arc(cx, cy, R, a0, a1);
    ctx.arc(cx, cy, Math.max(0.5, R - thick), a1, a0, true);
    ctx.closePath(); ctx.fillStyle = col; ctx.fill();
  }
  function petalPath(ctx, len, wid) {
    ctx.beginPath(); ctx.moveTo(0, 0);
    ctx.bezierCurveTo(len * 0.26, -wid, len * 0.82, -wid * 0.92, len, 0);
    ctx.bezierCurveTo(len * 0.82, wid * 0.92, len * 0.26, wid, 0, 0);
    ctx.closePath();
  }
  function ringCut(ctx, x, y, r, thick, col) {
    ctx.beginPath();
    ctx.arc(x, y, r, 0, TAU);
    ctx.arc(x, y, Math.max(0.4, r - thick), 0, TAU, true);
    ctx.closePath(); ctx.fillStyle = col; ctx.fill('evenodd');
  }
  function brad(ctx, x, y, r, outer, inner) {
    disc(ctx, x, y, r, outer || DEEP);
    disc(ctx, x, y, r * 0.46, inner || CREAM);
  }

  function peony(ctx, x, y, r, rot, cOuter = RED, cInner = ORANGE, cCut = CREAM, cCore = DEEP) {
    ctx.save(); ctx.translate(x, y);
    // outer petals
    for (let i = 0; i < 8; i++) {
      ctx.save(); ctx.rotate(rot + i * TAU / 8);
      petalPath(ctx, r, r * 0.34); ctx.fillStyle = cOuter; ctx.fill();
      ell(ctx, r * 0.64, 0, r * 0.16, r * 0.065, 0, cCut);
      ctx.restore();
    }
    // inner petals
    for (let i = 0; i < 6; i++) {
      ctx.save(); ctx.rotate(rot + (i + 0.5) * TAU / 6);
      petalPath(ctx, r * 0.66, r * 0.27); ctx.fillStyle = cInner; ctx.fill();
      ell(ctx, r * 0.42, 0, r * 0.11, r * 0.048, 0, cCut);
      ctx.restore();
    }
    // cut centre
    disc(ctx, 0, 0, r * 0.29, cCut);
    ringCut(ctx, 0, 0, r * 0.22, r * 0.07, cCore);
    disc(ctx, 0, 0, r * 0.07, cCore);
    for (let i = 0; i < 6; i++) { const a = rot + i * TAU / 6; disc(ctx, Math.cos(a) * r * 0.33, Math.sin(a) * r * 0.33, r * 0.04, cCut); }
    ctx.restore();
  }
  function leaf(ctx, x, y, len, wid, rot, col, cut) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
    petalPath(ctx, len, wid); ctx.fillStyle = col; ctx.fill();
    ell(ctx, len * 0.55, 0, len * 0.24, wid * 0.2, 0, cut || CREAM);
    ctx.beginPath(); ctx.moveTo(len * 0.36, 0); ctx.quadraticCurveTo(len * 0.2, -wid * 0.4, len * 0.08, -wid * 0.55); ctx.quadraticCurveTo(len * 0.22, 0, len * 0.08, wid * 0.55); ctx.quadraticCurveTo(len * 0.2, wid * 0.4, len * 0.36, 0); ctx.fillStyle = cut || CREAM; ctx.fill();
    ctx.restore();
  }
  function blossom(ctx, x, y, r, rot, col, cut = CREAM, core = DEEP) {
    ctx.save(); ctx.translate(x, y);
    for (let i = 0; i < 5; i++) {
      ctx.save(); ctx.rotate(rot + i * TAU / 5);
      petalPath(ctx, r, r * 0.56); ctx.fillStyle = col; ctx.fill();
      disc(ctx, r * 0.2, 0, r * 0.09, cut);
      ctx.restore();
    }
    disc(ctx, 0, 0, r * 0.3, cut); disc(ctx, 0, 0, r * 0.13, core);
    ctx.restore();
  }
  function paperCloud(ctx, x, y, s, flip, col, cut = CREAM) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s * flip, s);
    ctx.fillStyle = col; ctx.beginPath();
    ctx.moveTo(-128, 12);
    ctx.bezierCurveTo(-114, -4, -94, 10, -76, 2);
    ctx.bezierCurveTo(-68, -28, -26, -34, -12, -8);
    ctx.bezierCurveTo(2, -42, 50, -42, 62, -8);
    ctx.bezierCurveTo(86, -26, 122, -12, 142, 8);
    ctx.bezierCurveTo(110, 22, 72, 18, 42, 22);
    ctx.bezierCurveTo(10, 32, -42, 28, -72, 20);
    ctx.bezierCurveTo(-94, 30, -116, 26, -128, 12);
    ctx.closePath(); ctx.fill();
    // triple tail
    for (let k = 0; k < 3; k++) {
      ctx.beginPath(); ctx.moveTo(126, 2 + k * 6);
      ctx.quadraticCurveTo(160, 2 + k * 8, 182, 16 + k * 9);
      ctx.quadraticCurveTo(162, 16 + k * 8, 130, 12 + k * 5); ctx.closePath(); ctx.fill();
    }
    // cut curls
    ringCut(ctx, -46, 2, 21, 5.5, cut);
    ringCut(ctx, 25, -10, 25, 6.5, cut);
    ringCut(ctx, 91, 2, 18, 5, cut);
    disc(ctx, -46, 2, 5, cut); disc(ctx, 25, -10, 6.5, cut); disc(ctx, 91, 2, 4.6, cut);
    arcBand(ctx, -104, 8, 14, 4.4, Math.PI * 0.1, Math.PI * 1.05, cut);
    arcBand(ctx, 58, 12, 24, 4.6, Math.PI * 0.12, Math.PI * 0.95, cut);
    ctx.restore();
  }

  function paperStrip(ctx, a, b, wa, wb, col, cutKind = 0) {
    limbCapsule(ctx, a, b, wa, wb); ctx.fillStyle = col; ctx.fill();
    const dx = b[0] - a[0], dy = b[1] - a[1], len = Math.hypot(dx, dy) || 1, ang = Math.atan2(dy, dx);
    const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2, w = Math.min(wa, wb);
    ctx.save(); ctx.translate(mx, my); ctx.rotate(ang);
    if (cutKind === 0) ell(ctx, 0, 0, len * 0.25, w * 0.34, 0, CREAM);
    else if (cutKind === 1) { disc(ctx, -len * 0.13, 0, w * 0.25, CREAM); disc(ctx, len * 0.13, 0, w * 0.25, CREAM); }
    else { diamond(ctx, 0, 0, len * 0.22, w * 0.42, CREAM); }
    ctx.restore();
  }

  function paperBird(ctx, x, y, s, dir, flap, col, wingCol) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s * dir, s);
    // tail streamers
    ctx.fillStyle = col;
    for (const [dy, len] of [[-8, 48], [0, 56], [8, 46]]) {
      ctx.beginPath(); ctx.moveTo(-14, 0); ctx.quadraticCurveTo(-30, dy * 0.7 - 5, -len, dy); ctx.quadraticCurveTo(-30, dy * 0.7 + 4, -14, 4); ctx.closePath(); ctx.fill();
    }
    // far wing
    ctx.save(); ctx.translate(-2, -2); ctx.rotate(-0.95 - flap * 0.75);
    petalPath(ctx, 37, 12); ctx.fillStyle = DEEP; ctx.fill();
    ctx.restore();
    // body
    ell(ctx, -2, 0, 25, 11.5, -0.08, col);
    disc(ctx, 20, -7, 8.2, col);
    tri(ctx, [26, -10], [41, -5], [26, -2], ORANGE);
    disc(ctx, 22, -9, 1.8, CREAM);
    // cut markings on breast
    arcBand(ctx, -3, 2, 12, 3.2, 0.15 * Math.PI, 0.85 * Math.PI, CREAM);
    disc(ctx, -12, -3, 2.4, CREAM);
    // near wing
    ctx.save(); ctx.translate(0, -3); ctx.rotate(-0.35 + flap * 1.05);
    petalPath(ctx, 42, 13.5); ctx.fillStyle = wingCol; ctx.fill();
    ell(ctx, 23, 0, 8.5, 3.1, 0, CREAM);
    ctx.restore();
    // feet
    ctx.fillStyle = ORANGE; ctx.fillRect(-1, 10, 2.2, 7); ctx.fillRect(5, 10, 2.2, 7);
    ctx.restore();
  }

  function paperFish(ctx, x, y, s, flip, rot, col, finCol, cut = CREAM) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s * flip, s);
    // tail fan
    for (const a of [-0.55, 0, 0.55]) {
      ctx.save(); ctx.translate(-34, 0); ctx.rotate(a);
      petalPath(ctx, 34, 11); ctx.fillStyle = finCol; ctx.fill();
      ell(ctx, 18, 0, 6.5, 2.2, 0, cut); ctx.restore();
    }
    // dorsal & belly fins
    ctx.save(); ctx.translate(2, -13); ctx.rotate(-1.15); petalPath(ctx, 24, 9); ctx.fillStyle = finCol; ctx.fill(); ctx.restore();
    ctx.save(); ctx.translate(2, 13); ctx.rotate(1.25); petalPath(ctx, 20, 8); ctx.fillStyle = finCol; ctx.fill(); ctx.restore();
    // body
    ctx.save(); ctx.rotate(-0.06); petalPath(ctx, 84, 19); ctx.fillStyle = col; ctx.fill(); ctx.restore();
    // head gill
    arcBand(ctx, 28, 0, 19, 4.2, -0.42 * Math.PI, 0.42 * Math.PI, cut);
    // scales: overlapping cut bands
    for (let r = 0; r < 3; r++) {
      for (let k = 0; k < 4; k++) {
        const px = -26 + k * 15 + (r % 2) * 7, py = -9 + r * 9;
        arcBand(ctx, px, py, 7.2, 2.8, 0.12 * Math.PI, 0.88 * Math.PI, cut);
      }
    }
    disc(ctx, 31, -6, 4.2, cut); disc(ctx, 32, -6, 2.1, DEEP);
    ctx.restore();
  }

  /* ------------------------------------------------------- static cache */
  function init() {
    bg = makeBgCache(x => {
      x.fillStyle = CREAM; x.fillRect(0, 0, W, H);

      /* --- top band motifs --- */
      paperCloud(x, 700, 96, 0.7, 1, DEEP, CREAM);
      paperCloud(x, 930, 104, 0.55, -1, RED, CREAM);
      peony(x, 474, 94, 46, 0.22, RED, ORANGE, CREAM, DEEP);
      leaf(x, 420, 96, 44, 12, 2.72, DEEP, CREAM);
      leaf(x, 424, 72, 36, 10, 2.25, ORANGE, CREAM);
      leaf(x, 528, 92, 48, 12, 0.25, DEEP, CREAM);
      leaf(x, 534, 70, 36, 10, 0.95, ORANGE, CREAM);
      blossom(x, 414, 60, 12, 0.3, ORANGE, CREAM, DEEP);
      blossom(x, 552, 66, 11, 0.7, RED, CREAM, DEEP);

      /* --- left plum branch --- */
      const branchL = [
        [[34, 136], [62, 146], [90, 166], [116, 184], [140, 202], [164, 222], [182, 236]],
        [[92, 168], [90, 148], [80, 128], [68, 114]],
        [[116, 184], [132, 172], [152, 162], [170, 150]],
        [[140, 202], [140, 226], [128, 246], [112, 262]],
        [[62, 146], [56, 170], [44, 186]]
      ];
      const bw = [11, 8, 6.5, 6, 5.5];
      for (let b = 0; b < branchL.length; b++) {
        const pts = catmull(branchL[b], 5);
        ribbonPath(x, pts, bw[b], bw[b] * 0.52, 0.9); x.fillStyle = DEEP; x.fill();
      }
      // small leaves & blossoms along the branch
      leaf(x, 104, 160, 26, 6.5, -0.7, DEEP, CREAM); leaf(x, 140, 226, 24, 6.5, 2.3, DEEP, CREAM); leaf(x, 60, 140, 24, 6.5, 2.0, RED, CREAM);
      blossom(x, 68, 114, 14, 0.1, RED, CREAM, DEEP);
      blossom(x, 170, 150, 13, 0.4, ORANGE, CREAM, DEEP);
      blossom(x, 112, 262, 14, 0.6, RED, CREAM, DEEP);
      blossom(x, 44, 186, 12, 0.9, ORANGE, CREAM, DEEP);
      blossom(x, 182, 236, 14, 0.25, RED, CREAM, DEEP);
      blossom(x, 150, 190, 9.5, 0.8, ORANGE, CREAM, DEEP);
      blossom(x, 108, 208, 9.5, 0.2, RED, CREAM, DEEP);
      disc(x, 84, 134, 3.6, DEEP); disc(x, 160, 176, 3.6, ORANGE); disc(x, 128, 240, 3.6, DEEP);

      /* --- right plum branch --- */
      const branchR = [
        [[1246, 346], [1218, 354], [1192, 370], [1164, 388], [1136, 404], [1108, 432], [1086, 458]],
        [[1192, 370], [1178, 346], [1160, 328], [1142, 316]],
        [[1164, 388], [1164, 416], [1176, 442], [1190, 466]],
        [[1136, 404], [1108, 398], [1082, 388]],
        [[1216, 354], [1236, 330], [1232, 306]]
      ];
      for (let b = 0; b < branchR.length; b++) {
        const pts = catmull(branchR[b], 5);
        ribbonPath(x, pts, bw[b], bw[b] * 0.52, 0.9); x.fillStyle = DEEP; x.fill();
      }
      leaf(x, 1146, 382, 28, 7, 3.6, RED, CREAM); leaf(x, 1118, 436, 26, 7, 0.9, DEEP, CREAM); leaf(x, 1182, 372, 26, 7, 2.7, DEEP, CREAM);
      blossom(x, 1142, 316, 15, 0.3, RED, CREAM, DEEP);
      blossom(x, 1082, 388, 14, 0.7, ORANGE, CREAM, DEEP);
      blossom(x, 1190, 466, 15, 0.1, RED, CREAM, DEEP);
      blossom(x, 1086, 458, 15, 0.5, ORANGE, CREAM, DEEP);
      blossom(x, 1232, 306, 13, 0.8, RED, CREAM, DEEP);
      blossom(x, 1188, 404, 10, 0.3, ORANGE, CREAM, DEEP);
      blossom(x, 1214, 348, 10, 0.6, RED, CREAM, DEEP);

      /* --- bottom hills, waves, flowers & fish --- */
      // deep hill silhouette
      x.fillStyle = DEEP; x.beginPath(); x.moveTo(-20, 720); x.lineTo(-20, 646);
      x.bezierCurveTo(80, 616, 160, 636, 250, 622); x.bezierCurveTo(350, 608, 430, 650, 540, 650);
      x.bezierCurveTo(640, 650, 700, 620, 790, 630); x.bezierCurveTo(900, 642, 980, 610, 1080, 622);
      x.bezierCurveTo(1160, 632, 1230, 620, 1300, 644); x.lineTo(1300, 720); x.closePath(); x.fill();
      // second red hill on right
      x.fillStyle = RED; x.beginPath(); x.moveTo(760, 700); x.bezierCurveTo(850, 648, 940, 652, 1030, 662);
      x.bezierCurveTo(1110, 670, 1200, 650, 1300, 676); x.lineTo(1300, 720); x.lineTo(760, 720); x.closePath(); x.fill();
      // cream cut waves across the deep hill
      for (let k = 0; k < 13; k++) {
        const wx = 78 + k * 92 + (k % 2) * 26, wy = 668 + (k % 3) * 9;
        arcBand(x, wx, wy, 27, 6, 0.08 * Math.PI, 0.92 * Math.PI, CREAM);
        arcBand(x, wx + 28, wy + 4, 20, 5, 0.1 * Math.PI, 0.9 * Math.PI, k % 2 ? ORANGE : CREAM);
        disc(x, wx - 20, wy - 14, 4.2, CREAM);
      }
      // fish leaping over the waves
      paperFish(x, 436, 594, 0.92, 1, -0.16, ORANGE, RED, CREAM);
      disc(x, 388, 562, 5, RED); disc(x, 376, 578, 3.4, ORANGE); disc(x, 404, 548, 3.2, DEEP);

      // bottom peonies
      peony(x, 156, 632, 46, -0.2, RED, ORANGE, CREAM, DEEP);
      leaf(x, 214, 648, 42, 12, -0.35, DEEP, CREAM); leaf(x, 100, 632, 36, 10, 2.9, DEEP, CREAM);
      peony(x, 1114, 642, 42, 0.3, ORANGE, RED, CREAM, DEEP);
      leaf(x, 1058, 654, 40, 11, 3.45, DEEP, CREAM); leaf(x, 1172, 652, 36, 10, -0.3, DEEP, CREAM);
      blossom(x, 858, 640, 17, 0.2, RED, CREAM, DEEP);
      blossom(x, 910, 660, 13, 0.7, ORANGE, CREAM, DEEP);
      peony(x, 756, 642, 24, 0.1, ORANGE, RED, CREAM, DEEP);

      /* --- corner flourishes + edge cut border (all flat fills) --- */
      // corners: fan-cut flowers
      peony(x, 74, 74, 30, 0.3, ORANGE, RED, CREAM, DEEP);
      // frame: outer deep rim, red band with cream diamond cut-outs, inner deep lip
      x.fillStyle = DEEP; x.fillRect(0, 0, W, 10); x.fillRect(0, H - 10, W, 10); x.fillRect(0, 0, 10, H); x.fillRect(W - 10, 0, 10, H);
      x.fillStyle = RED; x.fillRect(10, 10, W - 20, 20); x.fillRect(10, H - 30, W - 20, 20); x.fillRect(10, 10, 20, H - 20); x.fillRect(W - 30, 10, 20, H - 20);
      // sawtooth paper teeth on the inside of the band
      for (let px = 36; px < W - 36; px += 24) {
        tri(x, [px, 30], [px + 12, 38], [px + 24, 30], CREAM);
        tri(x, [px, H - 30], [px + 12, H - 38], [px + 24, H - 30], CREAM);
      }
      for (let py = 42; py < H - 42; py += 24) {
        tri(x, [30, py], [38, py + 12], [30, py + 24], CREAM);
        tri(x, [W - 30, py], [W - 38, py + 12], [W - 30, py + 24], CREAM);
      }
      // cut diamonds along band centres
      for (let px = 34; px < W - 30; px += 32) { diamond(x, px, 20, 6.5, 4, CREAM); diamond(x, W - px, H - 20, 6.5, 4, CREAM); }
      for (let py = 36; py < H - 30; py += 32) { diamond(x, 20, py, 4, 6.5, CREAM); diamond(x, W - 20, H - py, 4, 6.5, CREAM); }
      x.fillStyle = DEEP; x.fillRect(30, 30, 4, H - 60); x.fillRect(W - 34, 30, 4, H - 60); x.fillRect(30, 30, W - 60, 4); x.fillRect(30, H - 34, W - 60, 4);
    });
  }

  /* ----------------------------------------------------- dynamic paper bits */
  function drawSun(ctx, tq) {
    const cx = 1108, cy = 148, rot = tq * 0.22;
    ctx.save(); ctx.translate(cx, cy);
    // outer deep petals rotating
    ctx.save(); ctx.rotate(rot);
    for (let i = 0; i < 16; i++) {
      ctx.save(); ctx.rotate(i * TAU / 16); ctx.translate(52, 0);
      tri(ctx, [0, -11], [32, 0], [0, 11], DEEP);
      tri(ctx, [5, 0], [29, 0], [13, 4.5], CREAM);
      ctx.restore();
    }
    ctx.restore();
    // middle red petals counter-rotating
    ctx.save(); ctx.rotate(-rot * 0.7 + 0.15);
    for (let i = 0; i < 12; i++) {
      ctx.save(); ctx.rotate(i * TAU / 12); ctx.translate(34, 0);
      petalPath(ctx, 28, 10); ctx.fillStyle = RED; ctx.fill();
      ell(ctx, 15, 0, 4.5, 2, 0, CREAM); ctx.restore();
    }
    ctx.restore();
    // core rings & cut dots
    disc(ctx, 0, 0, 36, ORANGE);
    ringCut(ctx, 0, 0, 29, 7, CREAM);
    disc(ctx, 0, 0, 18, DEEP);
    ringCut(ctx, 0, 0, 12, 4, CREAM);
    for (let i = 0; i < 8; i++) { const a = rot * 1.6 + i * TAU / 8; disc(ctx, Math.cos(a) * 22.5, Math.sin(a) * 22.5, 3.2, ORANGE); }
    ctx.restore();
  }

  function drawAmbient(ctx, tq) {
    // two paper clouds drifting very slowly
    paperCloud(ctx, 760 + 16 * Math.sin(tq * 0.55 + 0.4), 548 + 7 * Math.sin(tq * 0.7), 0.52, 1, RED, CREAM);
    paperCloud(ctx, 332 + 18 * Math.sin(tq * 0.5 + 2.0), 192 + 6 * Math.sin(tq * 0.8 + 1), 0.42, -1, RED, CREAM);
    // two magpies crossing the upper sky, flapping in 12 fps steps
    const period = 7.5;
    const bx1 = 250 + wrap(tq * 78, 760);
    paperBird(ctx, bx1, 150 + 16 * Math.sin(tq * 1.1), 0.86, 1, Math.sin(tq * TAU * 1.35), DEEP, RED);
    const bx2 = 980 - wrap(tq * 64 + 180, 700);
    paperBird(ctx, bx2, 232 + 14 * Math.sin(tq * 1.3 + 1.2), 0.66, -1, Math.sin(tq * TAU * 1.35 + 1.1), RED, ORANGE);
    // falling paper petals (flat teardrops)
    for (let k = 0; k < 16; k++) {
      const sp = 20 + hash1(k * 2.7) * 24;
      const px = hash1(k * 5.3) * (W - 120) + 60 + Math.sin(tq * 1.1 + k * 1.9) * 22;
      const py = wrap(hash1(k * 9.1) * 680 + tq * sp, 640) + 50;
      const rot = tq * (0.8 + hash1(k) * 1.6) + k;
      const col = k % 3 === 0 ? RED : (k % 3 === 1 ? ORANGE : DEEP);
      ctx.save(); ctx.translate(px, py); ctx.rotate(rot);
      ctx.beginPath(); ctx.moveTo(-5, 0); ctx.quadraticCurveTo(0, -5.5, 6.5, 0); ctx.quadraticCurveTo(0, 5.5, -5, 0); ctx.closePath(); ctx.fillStyle = col; ctx.fill();
      disc(ctx, 0.6, 0, 1.5, CREAM);
      ctx.restore();
    }
  }

  /* ------------------------------------------------------- paper-cut dragon */
  function drawLeg(ctx, leg, far) {
    const sc = leg.sc;
    const colU = far ? DEEP : RED;
    const colL = far ? DEEP : ORANGE;
    const colClaw = far ? DEEP : RED;
    // upper strip
    paperStrip(ctx, leg.root, leg.elbow, leg.w1 * 0.58, leg.w2 * 0.62, colU, 0);
    // lower strip
    paperStrip(ctx, leg.elbow, leg.wrist, leg.w2 * 0.62, leg.w3 * 0.68, colL, 1);
    // claws — flat leaf blades
    for (let i = 0; i < leg.claws.length; i++) {
      const cl = leg.claws[i], cp = catmull(cl, 5);
      ribbonPath(ctx, cp, 8.8 * sc, 1.4 * sc, 0.88);
      ctx.fillStyle = (i % 2 === 0) ? colClaw : (far ? DEEP : ORANGE); ctx.fill();
      ell(ctx, cl[1][0], cl[1][1], 2.6 * sc, 1.3 * sc, Math.atan2(cl[1][1] - cl[0][1], cl[1][0] - cl[0][0]), CREAM);
    }
    disc(ctx, leg.hand[0], leg.hand[1], leg.w3 * 0.62, far ? DEEP : DEEP);
    // brads
    brad(ctx, leg.elbow[0], leg.elbow[1], 5.6 * sc, far ? ORANGE : DEEP, CREAM);
    brad(ctx, leg.wrist[0], leg.wrist[1], 4.6 * sc, far ? RED : DEEP, CREAM);
    brad(ctx, leg.hand[0], leg.hand[1], 3.6 * sc, ORANGE, CREAM);
  }

  function drawMane(ctx, rig) {
    const sc = rig.scale;
    for (let j = 0; j < rig.mane.length; j++) {
      const m = rig.mane[j], col = j % 3 === 0 ? ORANGE : (j % 3 === 1 ? RED : DEEP);
      const pts = catmull(m.pts, 3);
      ribbonPath(ctx, pts, m.w, 0.7 * sc, 0.9); ctx.fillStyle = col; ctx.fill();
      // cut void in the middle of each lock
      const a = m.pts[3], b = m.pts[5], ang = Math.atan2(b[1] - a[1], b[0] - a[0]);
      const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2;
      ctx.save(); ctx.translate(mx, my); ctx.rotate(ang);
      ell(ctx, 0, 0, m.w * 0.34, m.w * 0.14, 0, CREAM);
      disc(ctx, -m.w * 0.05, 0, m.w * 0.08, col);
      ctx.restore();
    }
  }

  function drawTail(ctx, rig) {
    const sc = rig.scale;
    const cols = [ORANGE, RED, DEEP, RED];
    for (let j = 0; j < rig.tailTuft.length; j++) {
      const t = rig.tailTuft[j], cp = catmull(t.pts, 3);
      ribbonPath(ctx, cp, t.w, 0.7 * sc, 0.9); ctx.fillStyle = cols[j]; ctx.fill();
      const a = t.pts[3], b = t.pts[5], ang = Math.atan2(b[1] - a[1], b[0] - a[0]);
      ctx.save(); ctx.translate((a[0] + b[0]) / 2, (a[1] + b[1]) / 2); ctx.rotate(ang);
      ell(ctx, 0, 0, t.w * 0.36, t.w * 0.15, 0, CREAM); ctx.restore();
    }
    // tail-end joint disc
    const f = rig.frames[rig.N - 5];
    brad(ctx, f.x, f.y, 5.2 * sc, DEEP, CREAM);
  }

  function drawCrest(ctx, rig) {
    const sc = rig.scale;
    for (let k = 0; k < 22; k++) {
      const s = lerp(0.06, 0.93, k / 21) * rig.L, f = rig.frameAt(s);
      const h = (8 + 7 * Math.sin((k / 21) * Math.PI)) * sc;
      const base = [f.x - f.downX * f.r * 0.9, f.y - f.downY * f.r * 0.9];
      const b1 = [base[0] + f.fwdX * 6 * sc, base[1] + f.fwdY * 6 * sc];
      const b2 = [base[0] - f.fwdX * 6 * sc, base[1] - f.fwdY * 6 * sc];
      const tip = [base[0] - f.downX * (f.r * 0.28 + h) - f.fwdX * 4 * sc, base[1] - f.downY * (f.r * 0.28 + h) - f.fwdY * 4 * sc];
      tri(ctx, b1, tip, b2, k % 3 === 0 ? ORANGE : (k % 3 === 1 ? RED : DEEP));
    }
  }

  function drawBody(ctx, rig) {
    const sc = rig.scale, SEG = 16, step = rig.L / SEG;
    const pieceCols = [RED, RED, ORANGE, RED, RED, DEEP, RED, ORANGE, RED, ORANGE, RED, DEEP, RED, ORANGE, RED, RED];
    for (let j = 0; j < SEG; j++) {
      const sA = Math.max(0, j * step - 4 * sc), sB = Math.min(rig.L, (j + 1) * step + 6 * sc);
      const top = [], bot = [], m = 5;
      for (let k = 0; k <= m; k++) {
        const q = k / m, s = lerp(sA, sB, q), f = rig.frameAt(s);
        const bulge = 0.30 + 0.88 * Math.pow(Math.sin(q * Math.PI), 0.52);
        const off = f.r * bulge + 2.0 * sc;
        top.push([f.x - f.downX * off, f.y - f.downY * off]);
        bot.push([f.x + f.downX * off, f.y + f.downY * off]);
      }
      const poly = top.concat(bot.reverse());
      // tiny paper offset shadow piece? No: only paper islands & cut voids; keep it flat.
      ctx.beginPath(); smoothClosedPath(ctx, poly, 0.3); ctx.fillStyle = pieceCols[j % pieceCols.length]; ctx.fill();
      // cut-out scale void & dot inside the piece
      const fc = rig.frameAt((j + 0.5) * step), R = fc.r;
      ctx.save(); ctx.translate(fc.x, fc.y); ctx.rotate(Math.atan2(fc.fwdY, fc.fwdX));
      const kind = j % 4;
      if (kind === 0) {
        arcBand(ctx, 0, R * 0.04, R * 0.58, R * 0.25, 0.16 * Math.PI, 0.84 * Math.PI, CREAM);
        diamond(ctx, -R * 0.08, -R * 0.28, R * 0.17, R * 0.11, CREAM);
      } else if (kind === 1) {
        diamond(ctx, 0, R * 0.08, R * 0.42, R * 0.24, CREAM);
        disc(ctx, -R * 0.3, R * 0.03, R * 0.09, CREAM); disc(ctx, R * 0.3, R * 0.03, R * 0.09, CREAM);
      } else if (kind === 2) {
        arcBand(ctx, 0, -R * 0.06, R * 0.5, R * 0.23, 1.16 * Math.PI, 1.84 * Math.PI, CREAM);
        arcBand(ctx, 0, R * 0.3, R * 0.2, R * 0.08, 0.1 * Math.PI, 0.9 * Math.PI, CREAM);
      } else {
        // three cut petals on the lower flank
        for (let q = -1; q <= 1; q++) { ctx.save(); ctx.translate(q * R * 0.28, R * 0.16 + Math.abs(q) * R * 0.08); ctx.rotate(q * 0.5); ell(ctx, 0, 0, R * 0.1, R * 0.2, 0.2, CREAM); ctx.restore(); }
        disc(ctx, 0, -R * 0.28, R * 0.12, CREAM);
      }
      ctx.restore();
    }
    // brads at the joints
    for (let j = 1; j < SEG; j++) {
      const f = rig.frameAt(j * step);
      brad(ctx, f.x, f.y, 5.6 * sc, DEEP, CREAM);
    }
  }

  function drawAntlers(ctx, rig) {
    for (const a of rig.antlers) {
      const near = !a.far;
      const colMain = near ? ORANGE : DEEP, colTine = near ? RED : DEEP;
      const main = catmull(a.main, 4);
      ribbonPath(ctx, main, near ? 12 : 9.5, near ? 3.8 : 3, 0.85); ctx.fillStyle = colMain; ctx.fill();
      // cut slots along the beam
      for (const idx of [1, 3, 5]) {
        if (idx >= main.length) continue;
        const p = main[idx], q = main[Math.min(main.length - 1, idx + 1)];
        const ang = Math.atan2(q[1] - p[1], q[0] - p[0]);
        ctx.save(); ctx.translate(p[0], p[1]); ctx.rotate(ang); ell(ctx, 0, 0, 5.2, 2.0, 0, CREAM); ctx.restore();
      }
      for (const tn of a.tines) {
        const cp = catmull(tn, 4);
        ribbonPath(ctx, cp, near ? 6.8 : 5.4, 1.7, 0.85); ctx.fillStyle = colTine; ctx.fill();
        // brad at the tine root
        brad(ctx, tn[0][0], tn[0][1], near ? 3.8 : 3.2, near ? DEEP : ORANGE, CREAM);
      }
    }
  }

  function drawHead(ctx, rig) {
    const h = rig.head, s = h.scale;
    ctx.save(); ctx.translate(h.x, h.y); ctx.rotate(h.angle); ctx.scale(s, s);
    drawAntlers(ctx, rig);
    // mouth cavity
    ctx.beginPath(); smoothClosedPath(ctx, HEAD.mouth, 0.45); ctx.fillStyle = DEEP; ctx.fill();
    // lower jaw — separate orange paper piece hinged at the jaw joint
    ctx.save(); ctx.translate(HEAD.hinge[0], HEAD.hinge[1]); ctx.rotate(h.jaw); ctx.translate(-HEAD.hinge[0], -HEAD.hinge[1]);
    ctx.beginPath(); smoothClosedPath(ctx, HEAD.jaw, 0.45); ctx.fillStyle = ORANGE; ctx.fill();
    // cut void in jaw
    ctx.save(); ctx.translate(34, 23); ctx.rotate(0.08); ell(ctx, 0, 0, 13, 3.4, 0, CREAM); ctx.restore();
    // lower teeth (cut voids)
    for (const tt of HEAD.teethLower) { ctx.beginPath(); polyPath(ctx, tt, true); ctx.fillStyle = CREAM; ctx.fill(); }
    ctx.restore();
    // upper head
    ctx.beginPath(); smoothClosedPath(ctx, HEAD.upper, 0.48); ctx.fillStyle = RED; ctx.fill();
    // carved cheek void
    arcBand(ctx, 2, 1, 11, 3.2, 1.48 * Math.PI, 2.35 * Math.PI, CREAM);
    disc(ctx, 6, 4, 2.2, CREAM);
    // carved brow band
    arcBand(ctx, 24, -15, 15.5, 3.6, 1.12 * Math.PI, 1.86 * Math.PI, CREAM);
    // eye (cut almond with deep pupil)
    ctx.save(); ctx.translate(HEAD.eye[0], HEAD.eye[1]); ctx.rotate(HEAD.eye[4]);
    ell(ctx, 0, 0, 9.2, 5.3, 0, CREAM);
    disc(ctx, 1.8, 0.2, 2.8, DEEP); disc(ctx, 2.7, -0.7, 0.9, CREAM);
    ctx.restore();
    // nostril cut
    arcBand(ctx, 68.5, -11, 5.8, 2.4, 0.02 * Math.PI, 1.12 * Math.PI, CREAM);
    // cranium decorative cut: small flower & slits
    for (let i = 0; i < 6; i++) { const a = i * TAU / 6 + 0.3; ell(ctx, -15 + Math.cos(a) * 8.5, -22 + Math.sin(a) * 7.2, 4.6, 2.6, a, CREAM); }
    disc(ctx, -15, -22, 3.2, DEEP);
    arcBand(ctx, -27, -2, 10, 2.5, 1.2 * Math.PI, 1.8 * Math.PI, CREAM);
    // upper teeth
    for (const tt of HEAD.teethUpper) { ctx.beginPath(); polyPath(ctx, tt, true); ctx.fillStyle = CREAM; ctx.fill(); }
    // hinge brad
    brad(ctx, HEAD.hinge[0] + 2, HEAD.hinge[1] + 1, 4.8, DEEP, CREAM);
    ctx.restore();
  }

  function drawWhiskers(ctx, rig) {
    const sc = rig.scale;
    for (let w = 0; w < rig.whiskers.length; w++) {
      const wk = rig.whiskers[w], P = wk.pts;
      const secs = [P.slice(0, 5), P.slice(4, 9), P.slice(8, 13)];
      const cols = w === 0 ? [ORANGE, RED, DEEP] : [RED, ORANGE, RED];
      const ws = [wk.w * 1.08, wk.w * 0.9, wk.w * 0.68];
      const we = [wk.w * 0.9, wk.w * 0.68, Math.max(1.2 * sc, wk.tip)];
      for (let sct = 0; sct < 3; sct++) {
        const cp = catmull(secs[sct], 3);
        ribbonPath(ctx, cp, ws[sct], we[sct], 0.86); ctx.fillStyle = cols[sct]; ctx.fill();
        if (sct < 2) {
          const a = secs[sct][2], b = secs[sct][3], ang = Math.atan2(b[1] - a[1], b[0] - a[0]);
          ctx.save(); ctx.translate((a[0] + b[0]) / 2, (a[1] + b[1]) / 2); ctx.rotate(ang);
          ell(ctx, 0, 0, ws[sct] * 0.3, ws[sct] * 0.14, 0, CREAM); ctx.restore();
        }
      }
      // brads at the strip joints
      brad(ctx, P[4][0], P[4][1], 4.2 * sc, DEEP, CREAM);
      brad(ctx, P[8][0], P[8][1], 3.4 * sc, ORANGE, CREAM);
    }
    // beard strips
    for (let b = 0; b < rig.beard.length; b++) {
      const bd = rig.beard[b], col = b % 2 ? ORANGE : RED;
      ribbonPath(ctx, catmull(bd.pts, 3), bd.w, bd.tip, 0.9); ctx.fillStyle = col; ctx.fill();
      const p = bd.pts[2], q = bd.pts[3];
      ctx.save(); ctx.translate((p[0] + q[0]) / 2, (p[1] + q[1]) / 2); ctx.rotate(Math.atan2(q[1] - p[1], q[0] - p[0])); ell(ctx, 0, 0, 4.6, 1.5, 0, CREAM); ctx.restore();
    }
  }

  function drawDragon(ctx, rig, tq) {
    const sc = rig.scale;
    drawTail(ctx, rig);
    drawCrest(ctx, rig);
    drawMane(ctx, rig);
    for (const leg of rig.legs) if (leg.far) drawLeg(ctx, leg, true);
    drawBody(ctx, rig);
    for (const leg of rig.legs) if (!leg.far) drawLeg(ctx, leg, false);
    drawWhiskers(ctx, rig);
    drawHead(ctx, rig);
  }

  function drawLabel(ctx) {
    ctx.save();
    ctx.fillStyle = DEEP; roundRectPath(ctx, 44, 38, 360, 68, 5); ctx.fill();
    // sawtooth cut edge along the bottom of the plate
    for (let px = 62; px < 388; px += 18) tri(ctx, [px, 106], [px + 9, 100], [px + 18, 106], CREAM);
    // little cream corner cut-outs
    disc(ctx, 52, 46, 3.2, CREAM); disc(ctx, 396, 46, 3.2, CREAM);
    ctx.fillStyle = CREAM; ctx.textBaseline = 'middle'; ctx.textAlign = 'left';
    ctx.font = '700 28px ' + FONT_SERIF;
    ctx.fillText('叁 · 北方剪纸', 62, 62);
    ctx.font = '600 13px ' + FONT_SANS;
    ctx.fillStyle = CREAM;
    ctx.fillText('窗花 · 十二帧 · 剪纸', 64, 85);
    // cream seal with red character
    ctx.fillStyle = CREAM; roundRectPath(ctx, 352, 48, 36, 36, 3); ctx.fill();
    ctx.fillStyle = RED; ctx.textAlign = 'center'; ctx.font = '700 22px ' + FONT_SERIF;
    ctx.fillText('剪', 370, 67);
    ctx.restore();
  }

  function draw(ctx, lt, rig) {
    const tq = Math.floor(lt * 12 + 1e-6) / 12;
    ctx.drawImage(bg, 0, 0, W, H);
    drawSun(ctx, tq);
    drawAmbient(ctx, tq);
    drawDragon(ctx, rig, tq);
    drawLabel(ctx);
  }

  return { id: 'papercut', init, draw, label: '北方剪纸 · 窗花' };
})();
WORLDS.push(PapercutWorld);
