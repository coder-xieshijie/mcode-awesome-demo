/* ==========================================================================
   贰 · 宋代水墨 — wet wash, negative space, distant peaks; small in mist,
   then the camera pushes in and reveals scale
   ========================================================================== */
const SONG = {
  paper: '#ede6d6', paperHi: '#f4eee0', ink: '#1b201f', inkSoft: '#3e4847',
  silk: '#b5a688', silkDark: '#7f725c', seal: '#a83b2d'
};
let SONG_BG = null, SONG_BLOTS = [], SONG_MIST = null;

function ridgePoints(seed, baseY, peaks, noiseAmp) {
  const rnd = mulberry32(seed), pts = [];
  const ph = [rnd() * 9, rnd() * 9, rnd() * 9];
  for (let x = -40; x <= W + 40; x += 12) {
    let y = baseY;
    for (const p of peaks) {
      const d = (x - p.cx) / p.w;
      y -= p.h * Math.exp(-d * d * (p.sharp || 1.6));
    }
    y -= noiseAmp * (Math.sin(x * .021 + ph[0]) * .5 + Math.sin(x * .047 + ph[1]) * .3 + Math.sin(x * .013 + ph[2]) * .2);
    y -= Math.abs(Math.sin(x * .033 + ph[1])) * noiseAmp * .55;
    pts.push([x, y]);
  }
  return pts;
}
function paintRidge(g, pts, topCol, botCol, fadeBase, fadeEnd, blur) {
  g.save();
  if (blur) g.filter = 'blur(' + blur + 'px)';
  const gr = g.createLinearGradient(0, fadeBase - 30, 0, fadeEnd);
  gr.addColorStop(0, topCol); gr.addColorStop(.55, botCol); gr.addColorStop(1, 'rgba(0,0,0,0)');
  g.beginPath(); g.moveTo(pts[0][0], fadeEnd + 60);
  g.lineTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length - 1; i++) {
    const mx = (pts[i][0] + pts[i + 1][0]) / 2, my = (pts[i][1] + pts[i + 1][1]) / 2;
    g.quadraticCurveTo(pts[i][0], pts[i][1], mx, my);
  }
  g.lineTo(W + 40, pts[pts.length - 1][1]); g.lineTo(W + 40, fadeEnd + 60); g.closePath();
  g.fillStyle = gr; g.fill();
  g.restore();
}
function tracePine(g) {
  g.save(); g.strokeStyle = 'rgba(22,25,23,.86)'; g.fillStyle = 'rgba(22,25,23,.86)'; g.lineCap = 'round';
  /* trunk */
  g.lineWidth = 13; g.beginPath(); g.moveTo(176, 676); g.bezierCurveTo(160, 630, 188, 596, 164, 552); g.bezierCurveTo(150, 526, 162, 500, 184, 482); g.stroke();
  g.lineWidth = 8; g.strokeStyle = 'rgba(22,25,23,.78)';
  const branches = [
    [166, 566, 116, 520, 74, 482], [168, 558, 222, 530, 286, 512],
    [160, 600, 108, 574, 64, 584], [174, 614, 232, 598, 292, 606],
    [174, 520, 140, 486, 104, 446], [182, 492, 220, 468, 260, 456]
  ];
  for (const b of branches) {
    g.lineWidth = 5.2; g.beginPath(); g.moveTo(b[0], b[1]); g.quadraticCurveTo(b[2], b[3], b[4], b[5]); g.stroke();
  }
  /* needle fans: dark dry clusters + pale wash */
  const rnd = mulberry32(207);
  const tips = [[74, 482], [286, 512], [64, 584], [292, 606], [104, 446], [260, 456], [118, 470], [240, 492], [84, 542], [270, 552]];
  for (const tp of tips) {
    g.save(); g.strokeStyle = 'rgba(26,30,28,.72)';
    for (let pass = 0; pass < 2; pass++) {
      const rad = pass === 0 ? 34 : 46, n = pass === 0 ? 20 : 32;
      g.lineWidth = pass === 0 ? 2.2 : 1.1;
      for (let k = 0; k < n; k++) {
        const a = -Math.PI + (k / (n - 1)) * Math.PI + (rnd() - .5) * .16;
        const r0 = 4 + rnd() * 6, r1 = rad * (.45 + rnd() * .55);
        const bx = tp[0] + (rnd() - .5) * 10, by = tp[1] + 12 + (rnd() - .5) * 8;
        g.globalAlpha = .45 + rnd() * .4;
        g.beginPath(); g.moveTo(bx + Math.cos(a) * r0, by + Math.sin(a) * r0);
        g.lineTo(bx + Math.cos(a) * r1, by + Math.sin(a) * r1 + 3); g.stroke();
      }
    }
    g.restore();
  }
  /* trunk texture strokes */
  g.strokeStyle = 'rgba(237,230,216,.24)'; g.lineWidth = 1.5;
  for (let i = 0; i < 7; i++) { g.beginPath(); g.moveTo(164 + i * 1.6, 640 - i * 22); g.lineTo(171 + i * 1.3, 626 - i * 22); g.stroke(); }
  g.restore();
}

function initSong() {
  const L = makeLayer(); const g = L.g;
  const P = SONG.paper;
  g.fillStyle = P; g.fillRect(0, 0, W, H);
  /* sky wash: cool blue-grey at the top, warm paper at the bottom */
  const sky = g.createLinearGradient(0, 0, 0, H);
  sky.addColorStop(0, 'rgba(112,131,138,.20)'); sky.addColorStop(.32, 'rgba(150,160,158,.08)');
  sky.addColorStop(.62, 'rgba(237,230,214,0)'); sky.addColorStop(1, 'rgba(210,196,170,.18)');
  g.fillStyle = sky; g.fillRect(0, 0, W, H);

  /* pale cinnabar sun behind the right massif */
  g.save();
  const sun = g.createRadialGradient(942, 150, 4, 942, 150, 84);
  sun.addColorStop(0, 'rgba(201,104,80,.58)'); sun.addColorStop(.36, 'rgba(201,104,80,.42)');
  sun.addColorStop(.42, 'rgba(201,104,80,.10)'); sun.addColorStop(1, 'rgba(201,104,80,0)');
  g.fillStyle = sun; g.beginPath(); g.arc(942, 150, 84, 0, TAU); g.fill();
  g.restore();

  /* far range, pale and blurred */
  paintRidge(g, ridgePoints(3, 470, [{ cx: 170, w: 210, h: 165 }, { cx: 420, w: 150, h: 112 }, { cx: 640, w: 180, h: 78 }, { cx: 1010, w: 230, h: 175 }, { cx: 1230, w: 140, h: 130 }], 18),
    'rgba(93,111,116,.34)', 'rgba(93,111,116,.13)', 330, 560, 3.5);
  /* mid-left mountain, blue-grey ink wash */
  paintRidge(g, ridgePoints(9, 512, [{ cx: 286, w: 150, h: 258, sharp: 1.9 }, { cx: 140, w: 120, h: 132 }, { cx: 432, w: 86, h: 128 }, { cx: 520, w: 120, h: 56 }], 16),
    'rgba(66,86,92,.58)', 'rgba(80,98,100,.18)', 250, 590, 1.5);
  /* right massif: the tall Song peak */
  paintRidge(g, ridgePoints(17, 530, [{ cx: 918, w: 150, h: 322, sharp: 1.9 }, { cx: 1074, w: 120, h: 198, sharp: 1.7 }, { cx: 764, w: 86, h: 124 }, { cx: 1152, w: 78, h: 86 }], 18),
    'rgba(40,53,56,.74)', 'rgba(56,70,72,.22)', 205, 610, 1.1);
  /* lighter wash over the peak's flank — wet-on-wet bloom */
  g.save(); g.globalCompositeOperation = 'source-over';
  const bloom = g.createRadialGradient(940, 360, 20, 940, 360, 230);
  bloom.addColorStop(0, 'rgba(237,230,214,.22)'); bloom.addColorStop(1, 'rgba(237,230,214,0)');
  g.fillStyle = bloom; g.fillRect(700, 120, 500, 500);
  g.restore();
  /* middle low hills, half-erased by mist */
  paintRidge(g, ridgePoints(23, 532, [{ cx: 600, w: 150, h: 88 }, { cx: 700, w: 100, h: 62 }, { cx: 470, w: 120, h: 50 }], 12),
    'rgba(68,84,86,.34)', 'rgba(88,102,102,.08)', 455, 610, 2.6);
  /* distant pagoda on the shoulder of the right peak */
  g.save(); g.translate(842, 318); g.fillStyle = 'rgba(27,34,35,.76)';
  for (let i = 0; i < 5; i++) {
    const w = 22 - i * 3.4, y = -i * 10;
    g.beginPath(); g.moveTo(-w - 5, y + 3); g.quadraticCurveTo(0, y - 3, w + 5, y + 3); g.lineTo(w - 2, y + 5); g.lineTo(-w + 2, y + 5); g.closePath(); g.fill();
    g.fillRect(-w * .42, y - 9, w * .84, 9);
  }
  g.fillRect(-1.6, -62, 3.2, 22); g.beginPath(); g.arc(0, -64, 2.6, 0, TAU); g.fill();
  g.restore();
  /* tiny ridge pines on the far peaks */
  g.save(); g.fillStyle = 'rgba(26,36,36,.55)';
  const rnd = mulberry32(55);
  for (let i = 0; i < 46; i++) {
    const x = 805 + rnd() * 260, y = 292 + Math.pow(rnd(), 1.6) * 90;
    g.fillRect(x, y, 1.4 + rnd() * 1.5, 4 + rnd() * 7);
  }
  for (let i = 0; i < 24; i++) { const x = 255 + rnd() * 210, y = 325 + Math.pow(rnd(), 1.4) * 85; g.fillStyle = 'rgba(34,48,50,.42)'; g.fillRect(x, y, 1.2 + rnd(), 4 + rnd() * 6); }
  g.restore();

  /* high mist bank erasing the feet of the mountains */
  g.save();
  g.filter = 'blur(16px)';
  for (let i = 0; i < 8; i++) {
    const x = 80 + i * 155, y = 512 + Math.sin(i * 1.3) * 28, rr = 150 + (i % 3) * 40;
    const gr = g.createRadialGradient(x, y, 0, x, y, rr);
    gr.addColorStop(0, 'rgba(238,231,217,.88)'); gr.addColorStop(.55, 'rgba(238,231,217,.45)'); gr.addColorStop(1, 'rgba(238,231,217,0)');
    g.fillStyle = gr; g.fillRect(x - rr, y - rr, rr * 2, rr * 2);
  }
  g.restore();

  /* water / low sandbars with a few dry horizontal strokes */
  g.save();
  g.strokeStyle = 'rgba(79,94,94,.25)'; g.lineWidth = 1.4; g.lineCap = 'round';
  const rnd2 = mulberry32(88);
  for (let i = 0; i < 24; i++) {
    const x = 320 + rnd2() * 820, y = 588 + rnd2() * 86, l = 24 + rnd2() * 100;
    g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + l * .5, y + (rnd2() - .5) * 4, x + l, y + (rnd2() - .5) * 3); g.stroke();
  }
  g.restore();

  /* foreground cliff & pine at the lower left */
  g.save();
  g.beginPath(); g.moveTo(22, 704); g.lineTo(38, 656); g.bezierCurveTo(66, 634, 88, 624, 116, 640);
  g.bezierCurveTo(144, 652, 166, 668, 196, 678); g.lineTo(246, 704); g.closePath();
  const cg = g.createLinearGradient(0, 620, 0, 704); cg.addColorStop(0, 'rgba(40,46,44,.86)'); cg.addColorStop(1, 'rgba(18,21,20,.95)');
  g.fillStyle = cg; g.fill();
  g.strokeStyle = 'rgba(225,216,198,.22)'; g.lineWidth = 1.6;
  g.beginPath(); g.moveTo(62, 660); g.quadraticCurveTo(104, 644, 150, 668); g.stroke();
  g.beginPath(); g.moveTo(112, 680); g.quadraticCurveTo(146, 668, 176, 684); g.stroke();
  g.restore();
  tracePine(g);
  /* low-right sandbar + reeds */
  g.save();
  g.beginPath(); g.moveTo(1040, 704); g.bezierCurveTo(1090, 682, 1150, 676, 1204, 684); g.lineTo(1264, 692); g.lineTo(1264, 704); g.closePath();
  g.fillStyle = 'rgba(54,64,62,.62)'; g.fill();
  g.strokeStyle = 'rgba(34,42,40,.62)'; g.lineWidth = 1.5; g.lineCap = 'round';
  const rnd3 = mulberry32(303);
  for (let i = 0; i < 22; i++) {
    const x = 1100 + rnd3() * 130, y = 686 + rnd3() * 6, h = 16 + rnd3() * 34, lean = (rnd3() - .4) * 26;
    g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + lean * .3, y - h * .6, x + lean, y - h); g.stroke();
  }
  g.restore();

  /* three distant birds in the negative space */
  g.save(); g.strokeStyle = 'rgba(34,42,42,.6)'; g.lineWidth = 1.8; g.lineCap = 'round';
  [[322, 156, 13], [354, 142, 10], [382, 160, 8]].forEach(b => {
    g.beginPath(); g.moveTo(b[0] - b[2], b[1] - 2); g.quadraticCurveTo(b[0] - b[2] * .4, b[1] - 7, b[0], b[1]); g.quadraticCurveTo(b[0] + b[2] * .4, b[1] - 7, b[0] + b[2], b[1] - 3); g.stroke();
  });
  g.restore();

  /* paper fibres + silk weave */
  const fib = grainTile(512, 404, { count: 3200, rgb: '120,102,74', amin: .02, amax: .07, rmin: .4, rmax: 1.3, fibers: 520, fiberK: 1.1 });
  g.save(); g.globalCompositeOperation = 'multiply'; g.globalAlpha = .55; g.fillStyle = g.createPattern(fib, 'repeat'); g.fillRect(0, 0, W, H); g.restore();
  g.save(); g.strokeStyle = 'rgba(120,102,74,.035)'; g.lineWidth = 1;
  for (let x = 0; x < W; x += 5) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, H); g.stroke(); }
  g.restore();

  /* silk scroll mounting frame */
  g.save();
  g.fillStyle = SONG.silk; g.fillRect(0, 0, W, 15); g.fillRect(0, H - 15, W, 15); g.fillRect(0, 0, 15, H); g.fillRect(W - 15, 0, 15, H);
  for (let y = 0; y < H; y += 4) {
    g.fillStyle = 'rgba(80,66,48,.16)'; g.fillRect(0, y, W, 1); g.fillRect(0, y, 15, 1); g.fillRect(W - 15, y, 15, 1);
  }
  for (let x = 0; x < W; x += 6) { g.fillStyle = 'rgba(255,248,232,.10)'; g.fillRect(x, 0, 2, 15); g.fillRect(x, H - 15, 2, 15); }
  g.fillStyle = 'rgba(70,58,42,.45)'; g.fillRect(0, 0, W, 3); g.fillRect(0, H - 3, W, 3); g.fillRect(0, 0, 3, H); g.fillRect(W - 3, 0, 3, H);
  g.strokeStyle = 'rgba(74,62,46,.85)'; g.lineWidth = 2; g.strokeRect(19, 19, W - 38, H - 38);
  g.strokeStyle = 'rgba(255,248,232,.42)'; g.lineWidth = 1; g.strokeRect(23, 23, W - 46, H - 46);
  /* brocade fret in the four mounting corners */
  g.fillStyle = 'rgba(82,68,48,.5)';
  [[34, 34], [W - 46, 34], [34, H - 46], [W - 46, H - 46]].forEach(p => {
    g.fillRect(p[0], p[1], 12, 2); g.fillRect(p[0], p[1], 2, 12); g.fillRect(p[0] + 5, p[1] + 5, 7, 2); g.fillRect(p[0] + 5, p[1] + 5, 2, 7);
  });
  g.restore();

  /* calligraphy inscription, right margin */
  g.save();
  g.fillStyle = 'rgba(27,32,31,.84)'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.font = '600 25px ' + FONT_KAI;
  ['云', '龙', '出', '岫'].forEach((ch, i) => g.fillText(ch, 1208, 106 + i * 34));
  g.font = '400 12px ' + FONT_KAI; g.fillStyle = 'rgba(27,32,31,.68)';
  ['宋', '人', '笔', '意'].forEach((ch, i) => g.fillText(ch, 1174, 128 + i * 20));
  roundRectPath(g, 1160, 220, 28, 28, 3); g.fillStyle = SONG.seal; g.fill();
  g.fillStyle = '#f1e7d4'; g.font = '600 11px ' + FONT_KAI; g.fillText('墨', 1168, 228); g.fillText('龙', 1180, 239);
  g.restore();

  SONG_BG = L.c;
  SONG_BLOTS = [makeBlot(11, 'rgba(24,28,27,1)', 'rgba(24,28,27,.35)', .24), makeBlot(29, 'rgba(24,28,27,1)', 'rgba(24,28,27,.32)', .28), makeBlot(53, 'rgba(24,28,27,1)', 'rgba(24,28,27,.38)', .20)];
  const M = document.createElement('canvas'); M.width = 512; M.height = 200;
  const mg = M.getContext('2d');
  [[256, 100, 210, 72, .82], [160, 114, 150, 54, .55], [362, 86, 156, 52, .58], [262, 132, 170, 42, .5]].forEach(b => {
    const gr = mg.createRadialGradient(b[0], b[1], 0, b[0], b[1], b[2]);
    gr.addColorStop(0, 'rgba(240,234,221,' + b[4] + ')'); gr.addColorStop(.55, 'rgba(240,234,221,' + (b[4] * .45).toFixed(2) + ')'); gr.addColorStop(1, 'rgba(240,234,221,0)');
    mg.save(); mg.translate(b[0], b[1]); mg.scale(1, b[3] / b[2]); mg.translate(-b[0], -b[1]);
    mg.fillStyle = gr; mg.beginPath(); mg.arc(b[0], b[1], b[2], 0, TAU); mg.fill(); mg.restore();
  });
  SONG_MIST = M;
}

function songBeam(ctx, beam, col, washA) {
  const pts = beam.map(p => ({ x: p.x, y: p.y })), ws = beam.map(p => p.w);
  if (washA) fillRibbon(ctx, pts, ws.map(w => w * 1.6 + 2), 'rgba(58,68,66,' + washA + ')');
  fillRibbon(ctx, pts, ws, col);
}
function songLeg(ctx, leg, far) {
  const aCore = far ? .76 : .88, aWash = far ? .16 : .22;
  const col = 'rgba(29,34,33,' + aCore + ')';
  leg.spur.forEach(sp => {
    fillRibbon(ctx, sp.pts, sp.widths.map(w => w * 1.5 + 1.5), 'rgba(50,60,58,' + (aWash + .04) + ')');
    fillRibbon(ctx, sp.pts, sp.widths, col);
  });
  fillRibbon(ctx, leg.upper, leg.upperW.map(w => w * 1.35), 'rgba(50,60,58,' + aWash + ')');
  fillRibbon(ctx, leg.lower, leg.lowerW.map(w => w * 1.4), 'rgba(50,60,58,' + aWash + ')');
  fillDisc(ctx, leg.elbow.x, leg.elbow.y, 10 * leg.sc, 'rgba(38,45,43,' + aWash + ')');
  fillDisc(ctx, leg.elbow.x, leg.elbow.y, 8.4 * leg.sc, col);
  fillDisc(ctx, leg.wrist.x, leg.wrist.y, 6.4 * leg.sc, col);
  fillRibbon(ctx, leg.upper, leg.upperW, col);
  fillRibbon(ctx, leg.lower, leg.lowerW, col);
  fillDisc(ctx, leg.elbow.x, leg.elbow.y, 7.6 * leg.sc, col);
  leg.claws.forEach(cl => fillRibbon(ctx, cl, [5.8 * leg.sc, 4.6 * leg.sc, 2.8 * leg.sc, .8], 'rgba(22,26,25,' + (aCore + .04) + ')'));
  ctx.save(); ctx.strokeStyle = 'rgba(237,230,214,.26)'; ctx.lineWidth = 1.6; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.arc(leg.elbow.x, leg.elbow.y, 4.6 * leg.sc, 3.4, 5.6); ctx.stroke();
  ctx.restore();
}

function drawSongDragon(ctx, rig, t, detail) {
  const nodes = rig.nodes, fsOf = j => 1;
  detail = detail === undefined ? 1 : detail;
  const core = 'rgba(26,31,30,.84)', soft = 'rgba(40,48,47,.72)';
  /* far legs */
  rig.legs.filter(l => !l.near).forEach(l => songLeg(ctx, l, true));
  /* far antler */
  rig.antlerFar.forEach(b => songBeam(ctx, b, 'rgba(48,57,56,.7)', .14));
  /* tail */
  rig.tail.forEach(tl => {
    fillRibbon(ctx, tl.pts, tl.widths.map(w => w * 1.5 + 1.6), 'rgba(52,62,60,.20)');
    fillRibbon(ctx, tl.pts, tl.widths.map(w => w * 1.02), 'rgba(27,32,31,.80)');
    const p = tl.pts.slice(2, -1), w = tl.widths.slice(2, -1).map(v => v * .2 + .4);
    fillRibbon(ctx, p, w, 'rgba(237,230,214,.24)');
  });
  /* dorsal fins: wet wash triangles with dark ridge */
  rig.fins.forEach(f => {
    ctx.beginPath(); ctx.moveTo(f.a.x, f.a.y); ctx.quadraticCurveTo(f.mid.x, f.mid.y, f.tip.x, f.tip.y);
    ctx.quadraticCurveTo(f.b.x + (f.mid.x - f.tip.x) * .1, f.b.y + (f.mid.y - f.tip.y) * .1, f.b.x, f.b.y); ctx.closePath();
    ctx.fillStyle = 'rgba(44,54,52,.40)'; ctx.fill();
    ctx.strokeStyle = 'rgba(20,25,24,.62)'; ctx.lineWidth = 1.8; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo((f.a.x + f.b.x) / 2, (f.a.y + f.b.y) / 2); ctx.lineTo(f.tip.x, f.tip.y); ctx.stroke();
  });

  /* body: stamp wet blots along the spine */
  for (let j = 0; j < NSP - 1; j += 1) {
    const n = nodes[j], w = n.r * 3.35 + 12;
    ctx.save(); ctx.globalAlpha = .24 + .08 * Math.sin(j * .7 + t * .8);
    const bl = SONG_BLOTS[j % 3];
    ctx.drawImage(bl, n.x - w / 2, n.y - w / 2, w, w);
    ctx.restore();
  }
  /* second, smaller dark pass glues the stamp chain into a wet silhouette */
  for (let j = 1; j < NSP - 3; j += 1) {
    const n = nodes[j], w = n.r * 2.55 + 6;
    ctx.save(); ctx.globalAlpha = .22;
    ctx.drawImage(SONG_BLOTS[(j + 1) % 3], n.x - w / 2, n.y - w / 2, w, w);
    ctx.restore();
  }
  const bodyPts = nodes.map(n => ({ x: n.x, y: n.y }));
  const bodyW = nodes.map(n => n.r * 2 + .5);
  fillRibbon(ctx, bodyPts, bodyW.map(w => w * .94), 'rgba(32,37,36,.46)');
  /* dark wet back ridge */
  const backPts = [], backW = [];
  for (let j = 1; j <= 44; j++) {
    const n = nodes[j], fs = fsOf(j);
    backPts.push({ x: n.x + n.nx * fs * n.r * .60, y: n.y + n.ny * fs * n.r * .60 });
    backW.push(n.r * .46);
  }
  fillRibbon(ctx, backPts, backW, 'rgba(16,20,19,.52)');
  /* a pale wet edge along the belly */
  const bellyPts = [], bellyW = [];
  for (let j = 3; j <= 43; j++) {
    const n = nodes[j], bs = -fsOf(j);
    bellyPts.push({ x: n.x + n.nx * bs * n.r * .62, y: n.y + n.ny * bs * n.r * .62 });
    bellyW.push(n.r * .26);
  }
  fillRibbon(ctx, bellyPts, bellyW, 'rgba(238,231,216,.26)');

  /* dry-brush scale arcs — detail fades in as the camera pushes closer */
  ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  for (let j = 5; j <= 37; j += 2) {
    const n = nodes[j], fs = fsOf(j), r = n.r;
    const rows = [[.34, fs], [-.18, -fs]];
    for (let k = 0; k < 2; k++) {
      const ox = n.x + n.nx * rows[k][1] * r * rows[k][0], oy = n.y + n.ny * rows[k][1] * r * rows[k][0];
      const rr = r * .29, a0 = n.a + (k ? 2.5 : .35), len = k ? 2.2 : 2.35;
      ctx.strokeStyle = 'rgba(12,16,15,' + (.50 * detail * (k ? .85 : 1)).toFixed(3) + ')';
      ctx.lineWidth = Math.max(1.3, r * .085);
      ctx.beginPath(); ctx.arc(ox, oy, rr, a0, a0 + len); ctx.stroke();
      ctx.strokeStyle = 'rgba(12,16,15,' + (.34 * detail).toFixed(3) + ')';
      ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.arc(ox + n.tx * rr * .7, oy + n.ty * rr * .7, rr * .55, a0 + .5, a0 + 1.9); ctx.stroke();
    }
  }
  /* belly dry strokes */
  for (let j = 4; j <= 38; j += 2) {
    const n = nodes[j], bs = -fsOf(j), r = n.r;
    ctx.strokeStyle = 'rgba(237,230,214,' + (.38 * detail).toFixed(3) + ')'; ctx.lineWidth = 1.7;
    ctx.beginPath();
    ctx.moveTo(n.x + n.nx * bs * r * .30 - n.tx * r * .28, n.y + n.ny * bs * r * .30 - n.ty * r * .28);
    ctx.quadraticCurveTo(n.x + n.nx * bs * r * .55, n.y + n.ny * bs * r * .55, n.x + n.nx * bs * r * .80 + n.tx * r * .12, n.y + n.ny * bs * r * .80 + n.ty * r * .12);
    ctx.stroke();
  }
  /* spine highlight strokes */
  ctx.strokeStyle = 'rgba(237,230,214,' + (.20 * detail).toFixed(3) + ')'; ctx.lineWidth = 2;
  ctx.setLineDash([24, 16]); ctx.lineDashOffset = -rig.sHead * .08;
  ctx.beginPath(); ctx.moveTo(nodes[3].x, nodes[3].y); for (let j = 4; j <= 40; j++) ctx.lineTo(nodes[j].x, nodes[j].y); ctx.stroke();
  ctx.setLineDash([]); ctx.restore();

  /* flowing mane: translucent wash + dark core, over the neck */
  rig.mane.forEach(lk => {
    fillRibbon(ctx, lk.pts, lk.widths.map(w => w * 1.45 + 2), 'rgba(50,59,57,.21)');
    fillRibbon(ctx, lk.pts, lk.widths.map(w => w * 1.02), 'rgba(27,32,31,.80)');
    const p = lk.pts.slice(2, -1), w = lk.widths.slice(2, -1).map(v => v * .17 + .4);
    fillRibbon(ctx, p, w, 'rgba(237,230,214,.25)');
  });
  /* near legs */
  rig.legs.filter(l => l.near).forEach(l => songLeg(ctx, l, false));

  /* beard + near antler */
  rig.beard.forEach(lk => {
    fillRibbon(ctx, lk.pts, lk.widths.map(w => w * 1.3 + 1), 'rgba(50,59,57,.18)');
    fillRibbon(ctx, lk.pts, lk.widths, 'rgba(25,30,29,.84)');
  });
  rig.antlerNear.forEach(b => songBeam(ctx, b, 'rgba(23,28,27,.90)', .18));

  /* head */
  withHead(ctx, rig, () => {
    ctx.save(); ctx.globalAlpha = .26; ctx.drawImage(SONG_BLOTS[1], -62, -82, 190, 190); ctx.restore();
    traceMouth(ctx, rig.head.jaw); ctx.fillStyle = 'rgba(238,231,217,.94)'; ctx.fill();
    withJaw(ctx, rig, () => {
      traceCmds(ctx, JAW_CMDS, 12); ctx.fillStyle = 'rgba(31,36,35,.88)'; ctx.fill();
      ctx.strokeStyle = 'rgba(12,15,14,.78)'; ctx.lineWidth = 2.6; ctx.lineJoin = 'round'; ctx.stroke();
      LOWER_TEETH.forEach(tt => {
        const p = jawPt(tt[0], tt[1], 0);
        ctx.beginPath(); ctx.moveTo(p[0] - 3.3, p[1] + 1.6); ctx.lineTo(p[0] + .4, p[1] - tt[2]); ctx.lineTo(p[0] + 3.5, p[1] + 1.6); ctx.closePath(); ctx.fillStyle = 'rgba(20,24,23,.88)'; ctx.fill();
      });
      ctx.strokeStyle = 'rgba(238,231,217,.30)'; ctx.lineWidth = 1.8; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(8, 23); ctx.quadraticCurveTo(44, 27, 76, 21); ctx.stroke();
    });
    traceCmds(ctx, HEAD_UPPER_CMDS, 12); ctx.fillStyle = 'rgba(30,35,34,.86)'; ctx.fill();
    ctx.strokeStyle = 'rgba(11,14,13,.82)'; ctx.lineWidth = 3; ctx.lineJoin = 'round'; ctx.stroke();
    UPPER_TEETH.forEach(tt => {
      ctx.beginPath(); ctx.moveTo(tt[0] - 3.7, tt[1] - 1); ctx.lineTo(tt[0] + .3, tt[1] + tt[2]); ctx.lineTo(tt[0] + 3.8, tt[1] - .6); ctx.closePath(); ctx.fillStyle = 'rgba(18,22,21,.9)'; ctx.fill();
    });
    /* eye */
    traceEye(ctx); ctx.fillStyle = 'rgba(244,238,224,.96)'; ctx.fill();
    fillDisc(ctx, 20.5, -23.2, 5.5, 'rgba(16,19,18,.96)'); fillDisc(ctx, 22.4, -25.2, 1.6, 'rgba(244,238,224,.92)');
    ctx.strokeStyle = 'rgba(12,15,14,.9)'; ctx.lineWidth = 2.4; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(3, -23); ctx.quadraticCurveTo(17, -34, 36, -25); ctx.stroke();
    /* brow */
    traceBrow(ctx); ctx.fillStyle = 'rgba(17,21,20,.82)'; ctx.fill();
    /* cheek, bridge, nostril */
    ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(50, -20); ctx.quadraticCurveTo(70, -24, 86, -19); ctx.stroke();
    ctx.beginPath(); ctx.arc(91, -9, 5.6, .2, 5.3); ctx.stroke(); ctx.beginPath(); ctx.arc(91.4, -8, 2, 0, TAU); ctx.stroke();
    ctx.beginPath(); ctx.arc(-7, -6, 10, .4, 4.6); ctx.stroke(); ctx.beginPath(); ctx.moveTo(8, 2); ctx.quadraticCurveTo(26, 1, 42, -4); ctx.stroke();
  });

  /* whiskers */
  rig.whiskers.forEach((wk, wi) => {
    fillRibbon(ctx, wk.pts, wk.widths.map(w => w * 1.9 + 1.2), 'rgba(50,59,57,.16)');
    fillRibbon(ctx, wk.pts, wk.widths.map(w => w * .9), wi === 0 ? 'rgba(20,24,23,.82)' : 'rgba(17,21,20,.9)');
  });

  /* watercolour bloom specks near the dragon */
  for (let i = 0; i < 12; i++) {
    const n = nodes[4 + (i * 7) % 38], fs = (i % 2 ? 1 : -1) * fsOf(n.j);
    const d = n.r + 12 + hash1(i * 5.5) * 26;
    ctx.fillStyle = 'rgba(38,46,45,' + (.05 + hash1(i * 1.3) * .09).toFixed(3) + ')';
    ctx.beginPath(); ctx.arc(n.x + n.nx * fs * d, n.y + n.ny * fs * d, 1.6 + hash1(i * 2.7) * 3.4, 0, TAU); ctx.fill();
  }
}

function songCam(lt) {
  const SEAM = HALF_WIPE + .18; /* 0.50 s: keeps camera identity through the quantised paper seam as well */
  const END = DUR - SEAM;      /* 6.70 s */
  if (lt <= SEAM || lt >= END) return { z: 1, b: 0, mist: 0, detail: 1, small: 0 };
  let z;
  if (lt < 1.62) z = lerp(1, .54, easeInOut((lt - SEAM) / (1.62 - SEAM)));
  else if (lt < 2.35) z = lerp(.54, .60, smooth((lt - 1.62) / .73));
  else if (lt < 6.05) z = lerp(.60, 1.12, easeInOut((lt - 2.35) / 3.7));
  else z = lerp(1.12, 1, easeInOut((lt - 6.05) / (END - 6.05)));
  const b = smoothstep(2.45, 4.1, lt) * (1 - smoothstep(6.0, 6.66, lt));
  const small = smoothstep(.55, 1.25, lt) * (1 - smoothstep(2.2, 4.5, lt));
  const mist = smoothstep(.58, 1.35, lt) * (1 - smoothstep(2.5, 4.6, lt));
  return { z, b, mist, small, detail: 1 - .56 * small };
}

function drawSongMist(ctx, t, mist) {
  if (mist <= .002) return;
  ctx.save();
  ctx.beginPath(); ctx.rect(27, 27, W - 54, H - 54); ctx.clip();
  ctx.fillStyle = 'rgba(238,232,219,' + (mist * .30).toFixed(3) + ')'; ctx.fillRect(0, 0, W, H);
  const specs = [[-170, 292, 760, 300, .10], [520, 352, 840, 330, -.08], [140, 430, 900, 300, .07], [700, 250, 640, 260, -.12]];
  specs.forEach((s, i) => {
    ctx.save(); ctx.globalAlpha = mist * (.72 - i * .07);
    const x = s[0] + Math.sin(t * s[4] + i * 1.7) * 54, y = s[1] + Math.cos(t * .11 + i) * 12;
    ctx.drawImage(SONG_MIST, x, y, s[2], s[3]); ctx.restore();
  });
  /* low fog band under the dragon */
  ctx.save(); ctx.globalAlpha = mist * .62; ctx.drawImage(SONG_MIST, -120 + Math.sin(t * .09) * 40, 470, 1000, 300); ctx.restore();
  ctx.restore();
}

function drawSongTag(ctx, lt) {
  const a = smoothstep(.06, .48, lt);
  if (a <= .002) return;
  const slide = (1 - smoothstep(.06, .55, lt)) * -14;
  ctx.save(); ctx.globalAlpha = a; ctx.translate(54 + slide, 44);
  const bg = ctx.createLinearGradient(0, 0, 330, 0);
  bg.addColorStop(0, 'rgba(240,234,222,.90)'); bg.addColorStop(.72, 'rgba(240,234,222,.66)'); bg.addColorStop(1, 'rgba(240,234,222,0)');
  ctx.fillStyle = bg; roundRectPath(ctx, 0, 0, 330, 70, 3); ctx.fill();
  ctx.fillStyle = 'rgba(27,32,31,.8)'; ctx.fillRect(0, 0, 2.2, 70);
  roundRectPath(ctx, 14, 15, 38, 38, 4); ctx.fillStyle = SONG.seal; ctx.fill();
  ctx.fillStyle = '#f4ecdc'; ctx.font = '700 24px ' + FONT_KAI; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('贰', 33, 36);
  ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic'; ctx.fillStyle = 'rgba(27,32,31,.92)';
  ctx.font = '700 28px ' + FONT_KAI; ctx.fillText('宋代水墨', 66, 37);
  ctx.fillStyle = 'rgba(36,42,41,.68)'; ctx.font = '600 10px ' + FONT_SANS;
  drawSpaced(ctx, 'SONG INK LANDSCAPE', 68, 55, 1.9);
  ctx.restore();
}

function drawSong(ctx, tAbs, lt) {
  blitLayer(ctx, { c: SONG_BG });
  const rig = buildRig(tAbs);
  const cam = songCam(lt);
  let fx = CX, fy = CY;
  if (cam.b > 0) {
    const h = rig.head, n = rig.nodes[6];
    fx = lerp(CX, (h.x + n.x) / 2, cam.b); fy = lerp(CY, (h.y + n.y) / 2, cam.b);
  }
  ctx.save();
  ctx.beginPath(); ctx.rect(27, 27, W - 54, H - 54); ctx.clip();
  if (cam.z !== 1 || fx !== CX || fy !== CY) {
    ctx.translate(CX, CY); ctx.scale(cam.z, cam.z); ctx.translate(-fx, -fy);
  }
  drawSongDragon(ctx, rig, tAbs, cam.detail);
  ctx.restore();
  drawSongMist(ctx, tAbs, cam.mist);
  drawSongTag(ctx, lt);
}
