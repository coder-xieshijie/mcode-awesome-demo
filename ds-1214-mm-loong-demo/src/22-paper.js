/* ==========================================================================
   叁 · 北方剪纸窗花 — ONLY two flat colours: red paper islands and cut voids.
   No gradients, no outline strokes. Jointed pieces, hard 12 fps stepping.
   ========================================================================== */
const PAPER = { paper: '#f4e7d0', red: '#c92522' };
let PAPER_BG = null, PAPER_AUX = null;

/* ---------- background: flat paper + flat red paper-cuts ---------- */
function ppFlower(g, cx, cy, R, rot, petals) {
  g.save(); g.translate(cx, cy);
  const layers = [
    { n: petals || 9, len: R, w: R * .54, off: 0 },
    { n: (petals || 9) - 3, len: R * .68, w: R * .46, off: .34 },
    { n: 5, len: R * .42, w: R * .36, off: .16 }
  ];
  layers.forEach((ly, li) => {
    for (let i = 0; i < ly.n; i++) {
      const a = rot + ly.off + i / ly.n * TAU;
      g.save(); g.rotate(a);
      const len = ly.len, w = ly.w;
      g.beginPath(); g.moveTo(0, 0);
      g.bezierCurveTo(-w * .95, -len * .22, -w * .80, -len * .82, 0, -len);
      g.bezierCurveTo(w * .80, -len * .82, w * .95, -len * .22, 0, 0);
      g.closePath(); g.fillStyle = PAPER.red; g.fill();
      /* paper cut-out inside the petal */
      g.beginPath(); g.ellipse(0, -len * .62, w * .20, len * .16, 0, 0, TAU); g.fillStyle = PAPER.paper; g.fill();
      if (li < 2) { g.beginPath(); g.ellipse(0, -len * .34, w * .08, len * .09, 0, 0, TAU); g.fill(); }
      g.restore();
    }
  });
  g.beginPath(); g.arc(0, 0, R * .21, 0, TAU); g.fillStyle = PAPER.paper; g.fill();
  g.beginPath(); g.arc(0, 0, R * .135, 0, TAU); g.fillStyle = PAPER.red; g.fill();
  for (let i = 0; i < 8; i++) {
    const a = i / 8 * TAU;
    g.beginPath(); g.arc(Math.cos(a) * R * .285, Math.sin(a) * R * .285, R * .034, 0, TAU); g.fillStyle = PAPER.paper; g.fill();
  }
  g.restore();
}
function ppLeaf(g, x, y, len, ang, wide) {
  g.save(); g.translate(x, y); g.rotate(ang);
  g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(len * .5, -wide, len, 0); g.quadraticCurveTo(len * .5, wide, 0, 0); g.closePath();
  g.fillStyle = PAPER.red; g.fill();
  g.beginPath(); g.ellipse(len * .48, 0, len * .30, wide * .12, 0, 0, TAU); g.fillStyle = PAPER.paper; g.fill();
  g.restore();
}
function ppVine(g, pts, widths) { fillRibbon(g, pts, widths, PAPER.red); }
function ppArcPts(cx, cy, r, a0, a1, n, drift) {
  const out = [];
  for (let i = 0; i <= n; i++) { const u = i / n, a = lerp(a0, a1, u), rr = r + (drift || 0) * u; out.push({ x: cx + Math.cos(a) * rr, y: cy + Math.sin(a) * rr }); }
  return out;
}
function ppBird(g, x, y, s, flip) {
  g.save(); g.translate(x, y); g.scale(flip ? -s : s, s);
  g.beginPath(); g.moveTo(-22, 0); g.quadraticCurveTo(-8, -11, 4, -4); g.quadraticCurveTo(16, -15, 28, -10);
  g.quadraticCurveTo(16, -4, 12, 3); g.quadraticCurveTo(24, 9, 34, 7); g.quadraticCurveTo(16, 15, 2, 8); g.quadraticCurveTo(-10, 11, -22, 0); g.closePath();
  g.fillStyle = PAPER.red; g.fill();
  g.beginPath(); g.arc(2, -1, 2.2, 0, TAU); g.fillStyle = PAPER.paper; g.fill();
  g.beginPath(); g.moveTo(4, 1); g.quadraticCurveTo(0, 7, -10, 8); g.quadraticCurveTo(-2, 4, 0, 1); g.closePath(); g.fill();
  g.restore();
}

function initPaper() {
  const L = makeLayer(); const g = L.g, P = PAPER.paper, R = PAPER.red;
  g.fillStyle = P; g.fillRect(0, 0, W, H);

  /* window-flower frame: thick band, paper gap, thin band, corner rosettes */
  g.fillStyle = R;
  g.fillRect(0, 0, W, 22); g.fillRect(0, H - 22, W, 22); g.fillRect(0, 0, 22, H); g.fillRect(W - 22, 0, 22, H);
  g.fillRect(27, 27, W - 54, 5); g.fillRect(27, H - 32, W - 54, 5); g.fillRect(27, 27, 5, H - 54); g.fillRect(W - 32, 27, 5, H - 54);
  /* cut dots + lozenges in thick band */
  for (let x = 42; x < W - 30; x += 30) {
    g.beginPath(); g.arc(x, 11, 4.2, 0, TAU); g.fillStyle = P; g.fill();
    g.beginPath(); g.moveTo(x + 12, 7.5); g.lineTo(x + 15, 11); g.lineTo(x + 12, 14.5); g.lineTo(x + 9, 11); g.closePath(); g.fill();
    g.beginPath(); g.arc(x, H - 11, 4.2, 0, TAU); g.fill();
    g.beginPath(); g.moveTo(x + 12, H - 14.5); g.lineTo(x + 15, H - 11); g.lineTo(x + 12, H - 7.5); g.lineTo(x + 9, H - 11); g.closePath(); g.fill();
  }
  for (let y = 42; y < H - 30; y += 30) {
    g.beginPath(); g.arc(11, y, 4.2, 0, TAU); g.fill();
    g.beginPath(); g.moveTo(7.5, y + 12); g.lineTo(11, y + 15); g.lineTo(14.5, y + 12); g.lineTo(11, y + 9); g.closePath(); g.fill();
    g.beginPath(); g.arc(W - 11, y, 4.2, 0, TAU); g.fill();
    g.beginPath(); g.moveTo(W - 14.5, y + 12); g.lineTo(W - 11, y + 15); g.lineTo(W - 7.5, y + 12); g.lineTo(W - 11, y + 9); g.closePath(); g.fill();
  }
  /* corner rosettes sitting on the frame */
  [[34, 34], [W - 34, 34], [34, H - 34], [W - 34, H - 34]].forEach((c, i) => {
    g.save(); g.translate(c[0], c[1]);
    g.fillStyle = R; g.beginPath(); g.arc(0, 0, 34, 0, TAU); g.fill();
    g.fillStyle = P; g.beginPath(); g.arc(0, 0, 27.5, 0, TAU); g.fill();
    g.fillStyle = R; g.beginPath(); g.arc(0, 0, 24.5, 0, TAU); g.fill();
    for (let k = 0; k < 8; k++) {
      const a = k / 8 * TAU + (i % 2) * .39;
      g.save(); g.rotate(a);
      g.beginPath(); g.ellipse(0, -15, 4.8, 8, 0, 0, TAU); g.fillStyle = P; g.fill();
      g.restore();
    }
    g.beginPath(); g.arc(0, 0, 6.5, 0, TAU); g.fillStyle = P; g.fill();
    g.beginPath(); g.arc(0, 0, 3.4, 0, TAU); g.fillStyle = R; g.fill();
    g.restore();
  });

  /* top-right peony medallion with leaves and curling vine */
  g.save();
  ppVine(g, [{ x: 1160, y: 144 }, { x: 1200, y: 170 }, { x: 1230, y: 210 }, { x: 1228, y: 252 }, { x: 1204, y: 274 }, { x: 1180, y: 262 }, { x: 1184, y: 242 }], ribbonWidths(7, 7, 2.8, 'taper'));
  pvDots(g, 1196, 200, 24, 2.2);
  ppLeaf(g, 1128, 156, 72, .55, 24);
  ppLeaf(g, 1098, 92, 64, -1.2, 22);
  ppLeaf(g, 1178, 104, 58, 2.2, 20);
  ppLeaf(g, 1152, 190, 52, 1.25, 19);
  ppLeaf(g, 1018, 82, 58, -2.55, 21);
  ppFlower(g, 1086, 120, 64, .2, 10);
  /* small buds */
  g.beginPath(); g.arc(1024, 176, 10, 0, TAU); g.fillStyle = R; g.fill();
  g.beginPath(); g.arc(1024, 176, 4.2, 0, TAU); g.fillStyle = P; g.fill();
  g.beginPath(); g.arc(1204, 90, 12, 0, TAU); g.fillStyle = R; g.fill();
  g.beginPath(); g.arc(1204, 90, 5, 0, TAU); g.fillStyle = P; g.fill();
  g.restore();

  /* top-centre-right red paper sun with spiral cut and rays */
  g.save(); g.translate(820, 102);
  for (let i = 0; i < 16; i++) {
    const a = i / 16 * TAU, r1 = i % 2 ? 66 : 78, r2 = i % 2 ? 54 : 52;
    g.beginPath(); g.moveTo(Math.cos(a - .06) * r2, Math.sin(a - .06) * r2);
    g.lineTo(Math.cos(a) * r1, Math.sin(a) * r1); g.lineTo(Math.cos(a + .06) * r2, Math.sin(a + .06) * r2); g.closePath();
    g.fillStyle = R; g.fill();
  }
  g.beginPath(); g.arc(0, 0, 48, 0, TAU); g.fillStyle = R; g.fill();
  g.beginPath(); g.arc(0, 0, 39, 0, TAU); g.strokeStyle = P; g.lineWidth = 3.4; g.stroke();
  /* spiral cut */
  g.beginPath();
  for (let i = 0; i <= 70; i++) { const u = i / 70, a = u * TAU * 2.1 + .4, rr = 33 - u * 28; const x = Math.cos(a) * rr, y = Math.sin(a) * rr; if (i === 0) g.moveTo(x, y); else g.lineTo(x, y); }
  g.strokeStyle = P; g.lineWidth = 3.2; g.lineCap = 'round'; g.stroke();
  for (let i = 0; i < 12; i++) { const a = i / 12 * TAU + .26; g.beginPath(); g.arc(Math.cos(a) * 43, Math.sin(a) * 43, 2.1, 0, TAU); g.fillStyle = P; g.fill(); }
  g.restore();

  /* three paper swallows */
  ppBird(g, 548, 96, 1.0, false); ppBird(g, 598, 78, .78, false); ppBird(g, 640, 104, .64, true);

  /* bottom-left peony cluster */
  g.save();
  ppVine(g, [{ x: 60, y: 520 }, { x: 96, y: 544 }, { x: 140, y: 548 }, { x: 176, y: 566 }, { x: 206, y: 600 }, { x: 226, y: 642 }], ribbonWidths(6, 7.5, 3, 'taper'));
  ppVine(g, [{ x: 42, y: 632 }, { x: 70, y: 572 }, { x: 92, y: 544 }, { x: 100, y: 512 }], ribbonWidths(5, 6, 2.5, 'taper'));
  ppLeaf(g, 92, 556, 72, -2.1, 24);
  ppLeaf(g, 142, 600, 76, -.55, 25);
  ppLeaf(g, 148, 636, 66, .25, 22);
  ppLeaf(g, 64, 610, 62, -2.75, 21);
  ppLeaf(g, 188, 588, 58, -.15, 20);
  ppFlower(g, 118, 612, 62, .12, 10);
  ppFlower(g, 204, 650, 30, .5, 8);
  g.restore();

  /* bottom wave band: curled paper breakers */
  g.save();
  for (let x = 280; x < W - 60; x += 64) {
    const y = H - 30;
    g.beginPath(); g.moveTo(x, y + 4); g.bezierCurveTo(x + 4, y - 18, x + 34, y - 20, x + 42, y - 4);
    g.bezierCurveTo(x + 46, y + 4, x + 34, y + 8, x + 28, y + 2); g.bezierCurveTo(x + 24, y - 4, x + 32, y - 8, x + 36, y - 3);
    g.bezierCurveTo(x + 36, y - 14, x + 14, y - 14, x + 12, y + 4); g.closePath();
    g.fillStyle = R; g.fill();
    g.beginPath(); g.arc(x + 52, y - 2, 3.1, 0, TAU); g.fill();
  }
  g.restore();

  PAPER_BG = L.c;
  PAPER_AUX = makeLayer();
}
function pvDots(g, cx, cy, R, rr) {
  for (let i = 0; i < 5; i++) { const a = i * 1.35; g.beginPath(); g.arc(cx + Math.cos(a) * R * .3, cy + Math.sin(a) * R * .3, rr, 0, TAU); g.fillStyle = PAPER.paper; g.fill(); }
}

/* ---------- flat-colour helpers for the cut layer ---------- */
function paperClear() {
  const g = PAPER_AUX.g, c = PAPER_AUX.c;
  g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, c.width, c.height); g.setTransform(RES, 0, 0, RES, 0, 0);
  g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
  return g;
}
function pCut(g, fn) {
  g.save(); g.globalCompositeOperation = 'destination-out'; g.fillStyle = '#000'; g.strokeStyle = '#000'; fn(); g.restore();
}
function pCutDisc(g, x, y, r) { pCut(g, () => { g.beginPath(); g.arc(x, y, Math.max(.1, r), 0, TAU); g.fill(); }); }
function pCutRibbon(g, pts, widths) { if (pts.length >= 2) pCut(g, () => fillRibbon(g, pts, widths, '#000')); }
function pCutArc(g, x, y, r, a0, a1, lw) { pCut(g, () => { g.lineWidth = lw; g.lineCap = 'round'; g.beginPath(); g.arc(x, y, r, a0, a1); g.stroke(); }); }
function pCutLine(g, x0, y0, x1, y1, lw) { pCut(g, () => { g.lineWidth = lw; g.lineCap = 'round'; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); }); }

/* ---------- paper halo (a clean paper gap around the dragon) ---------- */
function paperHaloLeg(ctx, leg) {
  const P = PAPER.paper, sc = leg.sc;
  leg.spur.forEach(sp => fillRibbon(ctx, sp.pts, sp.widths.map(w => w * 1.05 + .6), P, 4));
  fillRibbon(ctx, leg.upper, leg.upperW.map(w => w + 1), P, 5);
  fillRibbon(ctx, leg.lower, leg.lowerW.map(w => w + 1), P, 5);
  fillDisc(ctx, leg.elbow.x, leg.elbow.y, (leg.upperW[1] + leg.lowerW[0]) * .5 + 6, P);
  fillDisc(ctx, leg.wrist.x, leg.wrist.y, leg.lowerW[1] * .55 + 6, P);
  fillDisc(ctx, leg.shoulder.x, leg.shoulder.y, leg.upperW[0] * .55 + 6, P);
  leg.claws.forEach(cl => fillRibbon(ctx, cl, [6.6 * sc, 5.4 * sc, 3.2 * sc, 1.1], P, 3.5));
}
function paperHalo(ctx, rig) {
  const P = PAPER.paper, nodes = rig.nodes, fsOf = j => 1;
  rig.legs.filter(l => !l.near).forEach(l => paperHaloLeg(ctx, l));
  rig.antlerFar.forEach(b => fillRibbon(ctx, b.map(p => ({ x: p.x, y: p.y })), b.map(p => p.w + .8), P, 4));
  rig.tail.forEach(tl => fillRibbon(ctx, tl.pts, tl.widths.map(w => w * 1.04 + 1), P, 5));
  rig.fins.forEach(f => {
    ctx.beginPath(); ctx.moveTo(f.a.x, f.a.y); ctx.quadraticCurveTo(f.mid.x, f.mid.y, f.tip.x, f.tip.y);
    ctx.quadraticCurveTo(f.b.x, f.b.y, f.b.x, f.b.y); ctx.closePath();
    ctx.fillStyle = P; ctx.strokeStyle = P; ctx.lineWidth = 10; ctx.lineJoin = 'round'; ctx.fill(); ctx.stroke();
  });
  fillRibbon(ctx, nodes.map(n => ({ x: n.x, y: n.y })), nodes.map(n => n.r * 2 + 1.5), P, 7);
  fillDisc(ctx, nodes[NSP - 1].x, nodes[NSP - 1].y, nodes[NSP - 1].r + 8, P);
  rig.mane.forEach(lk => fillRibbon(ctx, lk.pts, lk.widths.map(w => w * 1.04 + 1), P, 5));
  rig.legs.filter(l => l.near).forEach(l => paperHaloLeg(ctx, l));
  rig.beard.forEach(lk => fillRibbon(ctx, lk.pts, lk.widths.map(w => w * 1.12 + .8), P, 4));
  rig.antlerNear.forEach(b => fillRibbon(ctx, b.map(p => ({ x: p.x, y: p.y })), b.map(p => p.w + .8), P, 4));
  withHead(ctx, rig, () => {
    traceMouth(ctx, rig.head.jaw); ctx.fillStyle = P; ctx.fill();
    withJaw(ctx, rig, () => { traceCmds(ctx, JAW_CMDS, 12); ctx.fillStyle = P; ctx.strokeStyle = P; ctx.lineWidth = 11; ctx.lineJoin = 'round'; ctx.fill(); ctx.stroke(); });
    traceCmds(ctx, HEAD_UPPER_CMDS, 12); ctx.fillStyle = P; ctx.strokeStyle = P; ctx.lineWidth = 11; ctx.lineJoin = 'round'; ctx.fill(); ctx.stroke();
    UPPER_TEETH.forEach(tt => { ctx.beginPath(); ctx.moveTo(tt[0] - 4, tt[1] - 1); ctx.lineTo(tt[0] + .3, tt[1] + tt[2] + 2); ctx.lineTo(tt[0] + 4.2, tt[1] - .6); ctx.closePath(); ctx.fill(); });
    withJaw(ctx, rig, () => LOWER_TEETH.forEach(tt => { const p = jawPt(tt[0], tt[1], 0); ctx.beginPath(); ctx.moveTo(p[0] - 4, p[1] + 2); ctx.lineTo(p[0] + .4, p[1] - tt[2] - 2); ctx.lineTo(p[0] + 4, p[1] + 2); ctx.closePath(); ctx.fill(); }));
  });
  rig.whiskers.forEach(wk => fillRibbon(ctx, wk.pts, wk.widths.map(w => w * 1.18 + 1.4), P, 4));
}

/* ---------- paper-cut dragon pieces ---------- */
function paperLeg(g, leg) {
  const R = PAPER.red, sc = leg.sc;
  leg.spur.forEach(sp => {
    fillRibbon(g, sp.pts, sp.widths.map(w => w * 1.05 + .6), R);
    pCutRibbon(g, sp.pts.slice(1, -1), ribbonWidths(sp.pts.length - 2, 1.9, .4, 'taper'));
  });
  fillRibbon(g, leg.upper, leg.upperW.map(w => w + 1), R);
  fillRibbon(g, leg.lower, leg.lowerW.map(w => w + 1), R);
  fillDisc(g, leg.shoulder.x, leg.shoulder.y, leg.upperW[0] * .55 + 1, R);
  fillDisc(g, leg.elbow.x, leg.elbow.y, (leg.upperW[1] + leg.lowerW[0]) * .5 + 1, R);
  fillDisc(g, leg.wrist.x, leg.wrist.y, leg.lowerW[1] * .55 + 1, R);
  leg.claws.forEach(cl => fillRibbon(g, cl, [6.6 * sc, 5.4 * sc, 3.2 * sc, 1.1], R));
  /* joint eyelets: cut a round void then float a red pin inside */
  const joints = [[leg.elbow.x, leg.elbow.y, 6.0 * sc, 2.4 * sc], [leg.wrist.x, leg.wrist.y, 4.8 * sc, 2.0 * sc]];
  joints.forEach(j => pCutDisc(g, j[0], j[1], j[2]));
  /* decorative cut-outs in the middle of each limb piece */
  [[leg.shoulder, leg.elbow], [leg.elbow, leg.wrist]].forEach((s, i) => {
    const mx = (s[0].x + s[1].x) / 2, my = (s[0].y + s[1].y) / 2;
    const dx = s[1].x - s[0].x, dy = s[1].y - s[0].y, l = Math.hypot(dx, dy) || 1;
    const nx = -dy / l, ny = dx / l;
    pCut(g, () => {
      g.lineWidth = 2.3; g.lineCap = 'round';
      g.beginPath(); g.moveTo(mx - nx * (i ? 5 : 7) * sc - dx * .02, my - ny * (i ? 5 : 7) * sc - dy * .02);
      g.lineTo(mx + nx * (i ? 5 : 7) * sc + dx * .06, my + ny * (i ? 5 : 7) * sc + dy * .06); g.stroke();
    });
    pCutDisc(g, mx + dx * .17, my + dy * .17, 2.1 * sc);
  });
  joints.forEach(j => fillDisc(g, j[0], j[1], j[3], R));
}
function paperBeam(g, beam, slit) {
  const pts = beam.map(p => ({ x: p.x, y: p.y })), ws = beam.map(p => p.w + .8);
  fillRibbon(g, pts, ws, PAPER.red);
  if (slit && pts.length >= 5) {
    const p = pts.slice(1, -2), w = ws.slice(1, -2).map(v => Math.max(1.2, v * .22));
    pCutRibbon(g, p, w);
  }
}
function paperLock(g, lk, factor, slitK) {
  const ws = lk.widths.map(w => w * factor + 1);
  fillRibbon(g, lk.pts, ws, PAPER.red);
  const p = lk.pts.slice(1, -2), w = ws.slice(1, -2).map(v => Math.max(1.1, v * slitK));
  pCutRibbon(g, p, w);
}

function drawPaperDragon(ctx, rig, t) {
  const P = PAPER.paper, R = PAPER.red, nodes = rig.nodes;
  const fsOf = j => nodes[j].ny > 0 ? -1 : 1;

  /* 1 · halo: inflated silhouettes in paper colour, directly on the flat background */
  paperHalo(ctx, rig);

  /* 2 · cut layer */
  const g = paperClear();
  /* far limbs */
  rig.legs.filter(l => !l.near).forEach(l => paperLeg(g, l));
  /* far antler */
  rig.antlerFar.forEach((b, i) => paperBeam(g, b, i === 0));
  /* flame tail */
  rig.tail.forEach(tl => paperLock(g, tl, 1.04, .27));
  /* dorsal fins */
  rig.fins.forEach(f => {
    g.beginPath(); g.moveTo(f.a.x, f.a.y); g.quadraticCurveTo(f.mid.x, f.mid.y, f.tip.x, f.tip.y);
    g.quadraticCurveTo(f.b.x, f.b.y, f.b.x, f.b.y); g.closePath(); g.fillStyle = R; g.fill();
    pCutRibbon(g, [{ x: f.a.x + (f.b.x - f.a.x) * .25, y: f.a.y + (f.b.y - f.a.y) * .25 }, { x: f.mid.x, y: f.mid.y }, { x: f.tip.x, y: f.tip.y }], [2.6, 2.4, .5]);
  });
  /* body: one red band, cut articulation joints + scale curls */
  const bodyPts = nodes.map(n => ({ x: n.x, y: n.y })), bodyW = nodes.map(n => n.r * 2 + 1.5);
  fillRibbon(g, bodyPts, bodyW, R);
  fillDisc(g, nodes[NSP - 1].x, nodes[NSP - 1].y, nodes[NSP - 1].r + 1.2, R);
  pCut(g, () => {
    g.lineCap = 'round';
    for (let j = 5; j <= 37; j += 2) {
      const n = nodes[j], r = n.r, fs = fsOf(j);
      const rows = [[.32, fs], [-.20, -fs]];
      for (let k = 0; k < 2; k++) {
        const cx = n.x + n.nx * rows[k][1] * r * rows[k][0], cy = n.y + n.ny * rows[k][1] * r * rows[k][0];
        g.lineWidth = Math.max(2.2, r * .085);
        g.beginPath(); g.arc(cx, cy, r * .29, n.a + (k ? 2.45 : .45), n.a + (k ? 4.45 : 2.45)); g.stroke();
      }
      /* little spine aperture */
      g.beginPath(); g.arc(n.x + n.tx * r * .18, n.y + n.ty * r * .18, 1.9, 0, TAU); g.fill();
    }
  });
  /* articulated joints every second node */
  for (let j = 4; j <= 42; j += 2) {
    const p = nodes[j];
    pCutLine(g, p.x + p.nx * p.r * 1.08, p.y + p.ny * p.r * 1.08, p.x - p.nx * p.r * 1.08, p.y - p.ny * p.r * 1.08, 2.6);
    pCutDisc(g, p.x, p.y, p.r * .15 + 1.1);
  }
  /* flowing mane over the neck */
  rig.mane.forEach(lk => paperLock(g, lk, 1.04, .27));
  /* near limbs */
  rig.legs.filter(l => l.near).forEach(l => paperLeg(g, l));
  /* beard + near antler */
  rig.beard.forEach(lk => { fillRibbon(g, lk.pts, lk.widths.map(w => w * 1.12 + .8), R); pCutRibbon(g, lk.pts.slice(1, -1), lk.widths.slice(1, -1).map(v => Math.max(1.0, v * .24))); });
  rig.antlerNear.forEach((b, i) => paperBeam(g, b, i === 0));

  /* head: red jaw + upper skull, teeth red islands, then cut voids */
  withHead(g, rig, () => {
    withJaw(g, rig, () => {
      traceCmds(g, JAW_CMDS, 12); g.fillStyle = R; g.fill();
      LOWER_TEETH.forEach(tt => {
        const p = jawPt(tt[0], tt[1], 0);
        g.beginPath(); g.moveTo(p[0] - 3.8, p[1] + 2); g.lineTo(p[0] + .4, p[1] - tt[2]); g.lineTo(p[0] + 4.0, p[1] + 2); g.closePath(); g.fill();
      });
    });
    traceCmds(g, HEAD_UPPER_CMDS, 12); g.fillStyle = R; g.fill();
    UPPER_TEETH.forEach(tt => {
      g.beginPath(); g.moveTo(tt[0] - 4.0, tt[1] - 1); g.lineTo(tt[0] + .3, tt[1] + tt[2]); g.lineTo(tt[0] + 4.2, tt[1] - .6); g.closePath(); g.fill();
    });
    /* cuts */
    pCut(g, () => {
      traceEye(g); g.fill();
      g.lineCap = 'round';
      /* brow arc */
      g.lineWidth = 2.8; g.beginPath(); g.moveTo(-2, -32); g.quadraticCurveTo(10, -44, 30, -37); g.quadraticCurveTo(41, -35, 49, -28); g.stroke();
      /* snout line + nostril spiral */
      g.lineWidth = 2.1; g.beginPath(); g.moveTo(51, -21); g.quadraticCurveTo(70, -25, 87, -19); g.stroke();
      g.beginPath(); g.arc(91, -9, 5.6, .2, 5.25); g.stroke();
      /* cheek curls */
      g.lineWidth = 2.2; g.beginPath(); g.arc(-7, -5, 10, .4, 4.6); g.stroke();
      g.beginPath(); g.arc(-3, -2, 4.6, .2, 5.4); g.stroke();
      g.beginPath(); g.moveTo(9, 2); g.quadraticCurveTo(27, 1, 43, -4); g.stroke();
      /* gill scallops behind the jaw hinge */
      for (let k = 0; k < 3; k++) { g.beginPath(); g.arc(-18 - k * 7, 4 + k * 2, 9 - k * 1.2, -1.0, .9); g.stroke(); }
    });
    /* jaw cut detail + hinge eyelet */
    withJaw(g, rig, () => {
      pCut(g, () => {
        g.lineCap = 'round'; g.lineWidth = 2.5;
        g.beginPath(); g.moveTo(8, 23.5); g.quadraticCurveTo(44, 27, 76, 21.5); g.stroke();
        g.lineWidth = 1.9; g.beginPath(); g.arc(38, 21.5, 4.2, .1, 3.0); g.stroke();
      });
    });
    pCutDisc(g, -9, 3, 4.4);
    /* red islands: pupil + hinge pin */
    fillDisc(g, 20, -23.3, 4.8, R);
    fillDisc(g, -9, 3, 1.9, R);
    /* teeth remain red; the gap between jaws is the cut void showing paper */
  });

  /* whiskers: lacy serrated ribbons */
  rig.whiskers.forEach(wk => {
    const ws = wk.widths.map(w => w * 1.18 + 1.4);
    fillRibbon(g, wk.pts, ws, R);
    pCut(g, () => {
      for (let i = 3; i < wk.pts.length - 2; i += 2) {
        if (ws[i] < 4.6) continue;
        g.beginPath(); g.arc(wk.pts[i].x, wk.pts[i].y, 1.3, 0, TAU); g.fill();
      }
    });
  });

  /* composite the red cut layer onto the scene, clipped inside the frame */
  ctx.save();
  ctx.beginPath(); ctx.rect(28, 28, W - 56, H - 56); ctx.clip();
  ctx.drawImage(PAPER_AUX.c, 0, 0, W, H);
  ctx.restore();
}

function drawPaperTag(ctx, ltQ) {
  const P = PAPER.paper, R = PAPER.red;
  const a = smoothstep(.08, .45, ltQ);
  if (a <= .002) return;
  const slide = (1 - smoothstep(.08, .5, ltQ)) * -14;
  ctx.save(); ctx.globalAlpha = a; ctx.translate(46 + slide, 40);
  /* scalloped paper-cut banner: red paper with paper-coloured cut text */
  ctx.fillStyle = R;
  roundRectPath(ctx, 0, 0, 330, 66, 8); ctx.fill();
  ctx.beginPath(); ctx.arc(0, 33, 24, 0, TAU); ctx.fill();
  ctx.beginPath(); ctx.moveTo(312, -8); ctx.lineTo(338, 8); ctx.lineTo(324, 20); ctx.lineTo(344, 34); ctx.lineTo(322, 44); ctx.lineTo(336, 64); ctx.lineTo(304, 66); ctx.closePath(); ctx.fill();
  /* cut-out rosette at the left */
  ctx.fillStyle = P;
  for (let k = 0; k < 8; k++) {
    const ang = k / 8 * TAU;
    ctx.beginPath(); ctx.ellipse(Math.cos(ang) * 13, 33 + Math.sin(ang) * 13, 5.2, 3.4, ang, 0, TAU); ctx.fill();
  }
  ctx.beginPath(); ctx.arc(0, 33, 7.2, 0, TAU); ctx.fill();
  ctx.fillStyle = R; ctx.beginPath(); ctx.arc(0, 33, 3.6, 0, TAU); ctx.fill();
  /* paper cut-out rings along the banner edge */
  ctx.fillStyle = P;
  for (let x = 34; x < 292; x += 22) { ctx.beginPath(); ctx.arc(x, 7, 2.3, 0, TAU); ctx.fill(); }
  ctx.font = '700 25px ' + FONT_KAI; ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
  ctx.fillText('叁 · 北方剪纸窗花', 30, 36);
  ctx.font = '600 9.5px ' + FONT_SANS;
  drawSpaced(ctx, 'NORTHERN PAPER-CUT · 12 FPS', 31, 53, 1.6, 'left');
  ctx.restore();
}

function drawPaper(ctx, tAbs, lt) {
  blitLayer(ctx, { c: PAPER_BG });
  const tQ = Math.floor(tAbs * 12 + 1e-4) / 12;
  const rig = buildRig(tQ);
  drawPaperDragon(ctx, rig, tQ);
  const ltQ = Math.floor((lt) * 12 + 1e-4) / 12;
  drawPaperTag(ctx, ltQ);
}
