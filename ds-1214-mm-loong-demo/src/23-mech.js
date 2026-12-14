/* ==========================================================================
   肆 · 机关机械龙 — gears, pistons, segmented armour plates, linked parts,
   thruster pods (stylised wing-analogues) on a still-serpentine body
   ========================================================================== */
const MECH = {
  bg0: '#1d3139', bg1: '#112027', bg2: '#070d10',
  steel: '#3f525a', steel2: '#566b74', steel3: '#7e959d', hi: '#bdd0d5',
  brass: '#c28f42', brassHi: '#f0c879', brassLo: '#7a592a', copper: '#a4643a',
  dark: '#0a1114', glow: '#ff9b3d', glowHot: '#ffe2a0', cyan: '#6fe9f5'
};
let MECH_BG = null, MECH_STEAM = null;

function gearPath(c, r, teeth, toothH) {
  const rv = r * (1 - (toothH || .16)), step = TAU / teeth;
  c.beginPath();
  for (let i = 0; i < teeth; i++) {
    const a = i * step;
    const p1 = [Math.cos(a) * rv, Math.sin(a) * rv];
    const p2 = [Math.cos(a + step * .14) * r, Math.sin(a + step * .14) * r];
    const p3 = [Math.cos(a + step * .48) * r, Math.sin(a + step * .48) * r];
    const p4 = [Math.cos(a + step * .62) * rv, Math.sin(a + step * .62) * rv];
    if (i === 0) c.moveTo(p1[0], p1[1]); else c.lineTo(p1[0], p1[1]);
    c.lineTo(p2[0], p2[1]); c.lineTo(p3[0], p3[1]); c.lineTo(p4[0], p4[1]);
  }
  c.closePath();
}
function drawGear(ctx, x, y, r, teeth, rot, o) {
  o = o || {};
  const alpha = o.alpha === undefined ? 1 : o.alpha;
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.globalAlpha *= alpha;
  const body = o.body || MECH.steel, rim = o.rim || MECH.dark, inner = o.inner || '#18252a';
  gearPath(ctx, r, teeth, o.toothH === undefined ? .17 : o.toothH); ctx.fillStyle = body; ctx.fill();
  if (rim) { ctx.strokeStyle = rim; ctx.lineWidth = o.rimW || 1.8; ctx.stroke(); }
  ctx.beginPath(); ctx.arc(0, 0, r * .70, 0, TAU); ctx.fillStyle = inner; ctx.fill();
  if (rim) { ctx.strokeStyle = o.rim2 || 'rgba(180,200,205,.28)'; ctx.lineWidth = 1.4; ctx.stroke(); }
  const spokes = o.spokes === undefined ? 5 : o.spokes;
  if (spokes) {
    ctx.strokeStyle = o.spokeCol || '#142026'; ctx.lineWidth = Math.max(1.6, r * .12); ctx.lineCap = 'round';
    for (let i = 0; i < spokes; i++) {
      const a = i / spokes * TAU + .2;
      ctx.beginPath(); ctx.moveTo(Math.cos(a) * r * .22, Math.sin(a) * r * .22); ctx.lineTo(Math.cos(a) * r * .66, Math.sin(a) * r * .66); ctx.stroke();
    }
  }
  ctx.beginPath(); ctx.arc(0, 0, r * .26, 0, TAU); ctx.fillStyle = body; ctx.fill();
  if (rim) { ctx.strokeStyle = rim; ctx.lineWidth = 1.4; ctx.stroke(); }
  ctx.beginPath(); ctx.arc(0, 0, r * .105, 0, TAU); ctx.fillStyle = o.hubHole || '#0c1418'; ctx.fill();
  if (o.hub) { ctx.beginPath(); ctx.arc(0, 0, r * .16, 0, TAU); ctx.fillStyle = o.hub; ctx.fill(); ctx.beginPath(); ctx.arc(0, 0, r * .07, 0, TAU); ctx.fillStyle = '#0c1418'; ctx.fill(); }
  if (o.bolts) {
    for (let i = 0; i < o.bolts; i++) { const a = i / o.bolts * TAU + .3; ctx.beginPath(); ctx.arc(Math.cos(a) * r * .78, Math.sin(a) * r * .78, Math.max(1.2, r * .035), 0, TAU); ctx.fillStyle = 'rgba(220,232,236,.6)'; ctx.fill(); }
  }
  ctx.restore();
}
function drawRivet(ctx, x, y, r, col, hi) {
  ctx.beginPath(); ctx.arc(x, y + .6, r, 0, TAU); ctx.fillStyle = 'rgba(0,0,0,.45)'; ctx.fill();
  ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fillStyle = col; ctx.fill();
  ctx.beginPath(); ctx.arc(x - r * .28, y - r * .3, r * .32, 0, TAU); ctx.fillStyle = hi || 'rgba(235,245,247,.7)'; ctx.fill();
}

function initMech() {
  const L = makeLayer(); const g = L.g;
  const bg = g.createRadialGradient(640, 330, 60, 640, 380, 920);
  bg.addColorStop(0, '#263b43'); bg.addColorStop(.42, '#15262d'); bg.addColorStop(1, '#070d10');
  g.fillStyle = bg; g.fillRect(0, 0, W, H);

  /* blueprint grid */
  g.save();
  g.strokeStyle = 'rgba(110,205,220,.055)'; g.lineWidth = 1;
  for (let x = 0; x <= W; x += 64) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, H); g.stroke(); }
  for (let y = 0; y <= H; y += 64) { g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); }
  g.strokeStyle = 'rgba(110,205,220,.10)';
  for (let x = 0; x <= W; x += 320) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, H); g.stroke(); }
  for (let y = 0; y <= H; y += 256) { g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); }
  /* blueprint diagrams */
  g.strokeStyle = 'rgba(120,214,228,.20)'; g.lineWidth = 1.5;
  [[230, 560, 210], [1080, 190, 150], [640, 360, 250]].forEach(c => {
    g.beginPath(); g.arc(c[0], c[1], c[2], 0, TAU); g.stroke();
    g.beginPath(); g.setLineDash([6, 8]); g.arc(c[0], c[1], c[2] * .78, 0, TAU); g.stroke(); g.setLineDash([]);
    g.beginPath(); g.moveTo(c[0] - c[2] - 18, c[1]); g.lineTo(c[0] + c[2] + 18, c[1]); g.moveTo(c[0], c[1] - c[2] - 18); g.lineTo(c[0], c[1] + c[2] + 18); g.stroke();
  });
  g.fillStyle = 'rgba(130,210,224,.34)'; g.font = '600 11px "Menlo","SF Mono",monospace'; g.textAlign = 'left'; g.textBaseline = 'alphabetic';
  g.fillText('LOONG MK-VI // 48-SEGMENT SPINE // RATIO 48:1', 64, 694);
  g.fillText('STEAM 6 ATM · CORE 1,180 K · GEAR TRAIN 12', 880, 694);
  g.fillText('FIG. 04 — CLOCKWORK DRAGON', 820, 74);
  /* dimension ticks */
  g.strokeStyle = 'rgba(130,210,224,.26)'; g.lineWidth = 1;
  for (let x = 64; x < W - 40; x += 64) { g.beginPath(); g.moveTo(x, 706); g.lineTo(x, 712); g.stroke(); }
  g.restore();

  /* warm furnace glow low-left, cold glow top-right */
  let gl = g.createRadialGradient(170, 690, 10, 170, 690, 360); gl.addColorStop(0, 'rgba(255,140,55,.28)'); gl.addColorStop(1, 'rgba(255,140,55,0)');
  g.fillStyle = gl; g.fillRect(0, 330, 560, 390);
  gl = g.createRadialGradient(1150, 140, 10, 1150, 140, 300); gl.addColorStop(0, 'rgba(90,220,240,.14)'); gl.addColorStop(1, 'rgba(90,220,240,0)');
  g.fillStyle = gl; g.fillRect(850, 0, 430, 440);

  /* overhead gantry, hanging chains, I-beam columns and pipes */
  g.save();
  g.fillStyle = '#0c161a'; g.fillRect(22, 22, W - 44, 30); g.fillRect(22, H - 50, W - 44, 28);
  g.fillStyle = '#24363d'; g.fillRect(22, 26, W - 44, 4); g.fillRect(22, H - 47, W - 44, 3);
  g.fillStyle = '#18282e';
  for (let x = 40; x < W - 30; x += 42) { g.beginPath(); g.moveTo(x, 52); g.lineTo(x + 14, 52); g.lineTo(x + 22, 62); g.lineTo(x + 8, 62); g.closePath(); g.fill(); }
  /* left & right columns */
  [26, W - 58].forEach((x, side) => {
    g.fillStyle = '#0c161a'; g.fillRect(x, 40, 32, H - 80);
    g.fillStyle = '#253840'; g.fillRect(x + 3, 40, 4, H - 80); g.fillRect(x + 25, 40, 4, H - 80);
    g.fillStyle = 'rgba(0,0,0,.34)'; g.fillRect(x + 14, 40, 4, H - 80);
    for (let y = 70; y < H - 50; y += 58) { drawRivet(g, x + 11, y, 2.6, '#70858c', 'rgba(220,236,238,.7)'); drawRivet(g, x + 21, y, 2.6, '#70858c', 'rgba(220,236,238,.7)'); }
    /* diagonal braces */
    g.strokeStyle = 'rgba(40,62,70,.85)'; g.lineWidth = 6;
    for (let y = 110; y < H - 130; y += 150) { g.beginPath(); g.moveTo(x + 32, y); g.lineTo(x + 78, y + 52); g.moveTo(x + 78, y + 92); g.lineTo(x + 32, y + 142); g.stroke(); }
  });
  /* copper pipes hugging columns */
  [[66, 1], [W - 70, -1]].forEach((pp, si) => {
    g.strokeStyle = '#0a1114'; g.lineWidth = 15; g.lineCap = 'butt';
    g.beginPath(); g.moveTo(pp[0], 40); g.lineTo(pp[0], H - 40); g.stroke();
    g.strokeStyle = si ? '#7e5a34' : '#8f6438'; g.lineWidth = 10; g.beginPath(); g.moveTo(pp[0], 40); g.lineTo(pp[0], H - 40); g.stroke();
    g.strokeStyle = 'rgba(240,200,130,.32)'; g.lineWidth = 2.5; g.beginPath(); g.moveTo(pp[0] - 2.5, 40); g.lineTo(pp[0] - 2.5, H - 40); g.stroke();
    for (let y = 84; y < H - 50; y += 116) {
      g.fillStyle = '#15252b'; g.fillRect(pp[0] - 11, y, 22, 8); g.fillStyle = '#c18d42'; g.fillRect(pp[0] - 9, y + 1.5, 18, 2);
      drawRivet(g, pp[0] - 7, y + 4, 1.8, '#9aaeb4'); drawRivet(g, pp[0] + 7, y + 4, 1.8, '#9aaeb4');
    }
  });
  /* chains */
  g.strokeStyle = '#33474f'; g.lineWidth = 3;
  [[402, 104], [960, 130], [1082, 96]].forEach((ch, ci) => {
    g.beginPath(); g.moveTo(ch[0], 52); g.lineTo(ch[0], 52 + ch[1] * .35); g.stroke();
    for (let i = 0; i < 5; i++) {
      g.beginPath(); g.ellipse(ch[0] + (ci === 1 ? -1 : 1) * (i % 2) * 1.5, 52 + ch[1] * .36 + i * 13, 4.2, 7.5, 0, 0, TAU); g.strokeStyle = i % 2 ? '#40565f' : '#283a41'; g.lineWidth = 3.2; g.stroke();
    }
    /* hook */
    g.strokeStyle = '#6d838b'; g.lineWidth = 4.5; g.beginPath(); g.arc(ch[0], 52 + ch[1] * .36 + 70, 8, -.4, 3.6); g.stroke();
  });
  /* bottom floor vents */
  g.fillStyle = 'rgba(7,13,16,.78)'; g.fillRect(120, H - 68, W - 240, 22);
  for (let x = 132; x < W - 130; x += 26) { g.fillStyle = 'rgba(255,150,70,.11)'; g.fillRect(x, H - 64, 14, 14); }
  g.restore();

  /* frame: gunmetal, brass trim, rivets, corner plates */
  g.save();
  g.fillStyle = '#0a1114'; g.fillRect(0, 0, W, 15); g.fillRect(0, H - 15, W, 15); g.fillRect(0, 0, 15, H); g.fillRect(W - 15, 0, 15, H);
  g.fillStyle = '#2d4048'; g.fillRect(15, 15, W - 30, 11); g.fillRect(15, H - 26, W - 30, 11); g.fillRect(15, 15, 11, H - 30); g.fillRect(W - 26, 15, 11, H - 30);
  g.fillStyle = 'rgba(190,212,216,.30)'; g.fillRect(15, 15, W - 30, 2); g.fillRect(15, 15, 2, H - 30);
  g.fillStyle = '#c28f42'; g.fillRect(25, 25, W - 50, 2.2); g.fillRect(25, H - 27.2, W - 50, 2.2); g.fillRect(25, 25, 2.2, H - 50); g.fillRect(W - 27.2, 25, 2.2, H - 50);
  for (let x = 48; x < W - 30; x += 46) { drawRivet(g, x, 20.5, 2.8, '#7d939a'); drawRivet(g, x, H - 20.5, 2.8, '#7d939a'); }
  for (let y = 50; y < H - 30; y += 46) { drawRivet(g, 20.5, y, 2.8, '#7d939a'); drawRivet(g, W - 20.5, y, 2.8, '#7d939a'); }
  [[0, 0, 1, 1], [W, 0, -1, 1], [0, H, 1, -1], [W, H, -1, -1]].forEach(c => {
    g.save(); g.translate(c[0], c[1]); g.scale(c[2], c[3]);
    g.fillStyle = '#c28f42'; g.beginPath(); g.moveTo(15, 15); g.lineTo(72, 15); g.lineTo(72, 25); g.lineTo(25, 25); g.lineTo(25, 72); g.lineTo(15, 72); g.closePath(); g.fill();
    g.fillStyle = 'rgba(255,232,180,.32)'; g.beginPath(); g.moveTo(15, 15); g.lineTo(72, 15); g.lineTo(72, 18); g.lineTo(18, 18); g.lineTo(18, 72); g.lineTo(15, 72); g.closePath(); g.fill();
    drawRivet(g, 30, 30, 4.2, '#7a5827', 'rgba(255,240,205,.8)'); drawRivet(g, 52, 20, 3, '#7a5827', 'rgba(255,240,205,.8)'); drawRivet(g, 20, 52, 3, '#7a5827', 'rgba(255,240,205,.8)');
    g.restore();
  });
  /* small riveted builder's plate, upper right */
  g.fillStyle = '#101b20'; roundRectPath(g, 1062, 49, 158, 32, 4); g.fill(); g.strokeStyle = '#c28f42'; g.lineWidth = 2; g.stroke();
  drawRivet(g, 1072, 65, 2.4, '#c28f42'); drawRivet(g, 1210, 65, 2.4, '#c28f42');
  g.fillStyle = '#f0c879'; g.font = '700 12px "Menlo","SF Mono",monospace'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText('LOONG · MK VI', 1142, 66);
  g.restore();

  MECH_BG = L.c;
  MECH_STEAM = makeBlot(901, 'rgba(186,214,220,1)', 'rgba(186,214,220,.35)', .22);
}

/* ---------- mechanical pieces ---------- */
function mechBeam(ctx, beam, far, t) {
  const pts = beam.map(p => ({ x: p.x, y: p.y })), ws = beam.map(p => p.w);
  fillRibbon(ctx, pts, ws.map(w => w + 4), '#0a1114');
  fillRibbon(ctx, pts, ws, far ? '#42545c' : '#62777f');
  fillRibbon(ctx, pts, ws.map(w => w * .44), far ? '#8c6a38' : '#cf9b4a');
  for (let i = 1; i < pts.length - 1; i++) {
    const w = ws[i] * .5;
    fillDisc(ctx, pts[i].x, pts[i].y, w + 2.2, '#0a1114');
    fillDisc(ctx, pts[i].x, pts[i].y, w, far ? '#8b6a3a' : '#c9964a');
    fillDisc(ctx, pts[i].x, pts[i].y, w * .42, '#1a262c');
  }
  drawGear(ctx, pts[0].x, pts[0].y, 9.5, 8, t * .9, { body: '#c9964a', rim: '#0a1114', inner: '#36260f', spokes: 0, hub: '#f0d391', hubHole: '#171008' });
}

function mechLeg(ctx, leg, t, far) {
  const sc = leg.sc;
  leg.spur.forEach(sp => { fillRibbon(ctx, sp.pts, sp.widths.map(w => w * 1.06 + .8), '#26363d'); fillRibbon(ctx, sp.pts, sp.widths.map(w => w * .46), '#c9964a'); });
  fillRibbon(ctx, leg.upper, leg.upperW.map(w => w + 5), '#0a1114');
  fillRibbon(ctx, leg.lower, leg.lowerW.map(w => w + 4.6), '#0a1114');
  fillRibbon(ctx, leg.upper, leg.upperW.map(w => w * .86), far ? '#394b53' : '#536972');
  fillRibbon(ctx, leg.lower, leg.lowerW.map(w => w * .84), far ? '#33444b' : '#485d66');
  fillRibbon(ctx, leg.upper, leg.upperW.map(w => w * .22), 'rgba(205,224,228,.28)');
  fillRibbon(ctx, leg.lower, leg.lowerW.map(w => w * .20), 'rgba(205,224,228,.24)');
  /* hydraulic piston running beside the forearm */
  const dx = leg.wrist.x - leg.elbow.x, dy = leg.wrist.y - leg.elbow.y, l = Math.hypot(dx, dy) || 1;
  const nx = -dy / l, ny = dx / l, off = 8 * sc * (leg.side > 0 ? 1 : -1);
  const a = { x: leg.elbow.x + nx * off - dx * .14, y: leg.elbow.y + ny * off - dy * .14 };
  const b = { x: leg.wrist.x + nx * off - dx * .14, y: leg.wrist.y + ny * off - dy * .14 };
  const mid = { x: lerp(a.x, b.x, .52), y: lerp(a.y, b.y, .52) };
  fillRibbon(ctx, [a, mid], [9.4, 9.4], '#0a1114'); fillRibbon(ctx, [a, mid], [6.4, 6.4], '#6a8088'); fillRibbon(ctx, [a, mid], [2, 2], 'rgba(230,240,242,.35)');
  fillRibbon(ctx, [mid, b], [5, 4.6], '#0a1114'); fillRibbon(ctx, [mid, b], [3.2, 2.8], '#c2d2d6');
  fillDisc(ctx, a.x, a.y, 4.4, '#0a1114'); fillDisc(ctx, a.x, a.y, 3.2, '#c9964a');
  fillDisc(ctx, mid.x, mid.y, 5.2, '#0a1114'); fillDisc(ctx, mid.x, mid.y, 3.6, '#8da2a9');
  /* joints */
  fillDisc(ctx, leg.shoulder.x, leg.shoulder.y, leg.upperW[0] * .56 + 3.5, '#0a1114');
  fillDisc(ctx, leg.shoulder.x, leg.shoulder.y, leg.upperW[0] * .56, '#42555d');
  drawGear(ctx, leg.elbow.x, leg.elbow.y, 13.2 * sc, 9, t * 1.5 + leg.idx, { body: '#c89144', rim: '#0a1114', inner: '#2b1e0e', spokes: 0, hub: '#f0d391', hubHole: '#2a1c0b' });
  fillDisc(ctx, leg.elbow.x, leg.elbow.y, 4.6 * sc, '#1a262c'); fillDisc(ctx, leg.elbow.x, leg.elbow.y, 2.2 * sc, '#f0d391');
  fillDisc(ctx, leg.wrist.x, leg.wrist.y, 7.6 * sc, '#0a1114'); fillDisc(ctx, leg.wrist.x, leg.wrist.y, 5.8 * sc, '#c9964a'); fillDisc(ctx, leg.wrist.x, leg.wrist.y, 2.6 * sc, '#1a262c');
  /* claws */
  leg.claws.forEach((cl, i) => {
    fillRibbon(ctx, cl, [8.4 * sc, 6.8 * sc, 4.0 * sc, 1.2], '#0a1114');
    fillRibbon(ctx, cl, [5.8 * sc, 4.6 * sc, 2.6 * sc, .8], i % 2 ? '#9eb2b8' : '#cad9dd');
    fillRibbon(ctx, cl.slice(0, 2), [2.2 * sc, 1.2 * sc], 'rgba(255,220,160,.45)');
  });
}

function mechPods(ctx, rig, t) {
  const n = rig.nodes[2];
  const lv = (ax, ay) => ({ x: n.tx * ax + n.nx * ay, y: n.ty * ax + n.ny * ay });
  const rootBase = { x: n.x - n.tx * 3 + n.nx * n.r * .30, y: n.y - n.ty * 3 + n.ny * n.r * .30 };
  const defs = [
    { dir: norm2(-.95, .32), len: 122, w: .82, tone: 0, bend: .09 },
    { dir: norm2(-.68, .76), len: 150, w: 1.02, tone: 1, bend: -.07 },
    { dir: norm2(-.24, .97), len: 114, w: .88, tone: 0, bend: -.12 }
  ];
  defs.forEach((d, k) => {
    const offs = lv(-k * 2.5, -k * 1.5);
    const root = { x: rootBase.x + offs.x, y: rootBase.y + offs.y };
    const W0 = lv(d.dir[0], d.dir[1]), WP = lv(-d.dir[1], d.dir[0]);
    const pts = [], widths = [], baseW = [12, 17, 21, 23, 22, 19, 16, 13, 11];
    for (let i = 0; i <= 8; i++) {
      const u = i / 8, bend = Math.sin(u * Math.PI) * d.bend * d.len;
      pts.push({ x: root.x + W0.x * d.len * u + WP.x * bend, y: root.y + W0.y * d.len * u + WP.y * bend });
      widths.push(baseW[i] * d.w);
    }
    const tip = pts[8], back = lv(-1, -.04);
    /* exhaust plume */
    const fl = 52 + 10 * Math.sin(t * 22 + k * 2.1) + (k === 1 ? 9 : 0);
    const fpts = [];
    for (let i = 0; i <= 5; i++) {
      const u = i / 5, sway = Math.sin(t * 19 + k * 1.7 + u * 4.5) * 3.5 * u;
      fpts.push({ x: tip.x + back.x * fl * u + WP.x * sway, y: tip.y + back.y * fl * u + WP.y * sway });
    }
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    fillRibbon(ctx, fpts, [14, 15, 12, 8, 4.5, 1].map(v => v * d.w), 'rgba(255,132,42,.42)');
    fillRibbon(ctx, fpts, [7.5, 8, 6, 4, 2, .6].map(v => v * d.w), 'rgba(255,214,140,.92)');
    fillRibbon(ctx, fpts, [3.4, 3.6, 2.8, 1.8, .9, .3].map(v => v * d.w), 'rgba(130,232,255,.92)');
    ctx.restore();
    /* pod shell */
    fillRibbon(ctx, pts, widths.map(w => w + 5.5), '#0a1114');
    fillRibbon(ctx, pts, widths.map(w => w * .92), d.tone ? '#6d552f' : '#42565e');
    fillRibbon(ctx, pts, widths.map(w => w * .48), d.tone ? '#cf9d4c' : '#849aa2');
    const hiPts = pts.map((p, i) => ({ x: p.x - WP.x * widths[i] * .24, y: p.y - WP.y * widths[i] * .24 }));
    fillRibbon(ctx, hiPts, widths.map(w => Math.max(1.8, w * .12)), 'rgba(225,238,240,.35)');
    ctx.save(); ctx.strokeStyle = 'rgba(9,15,18,.85)'; ctx.lineWidth = 2.4; ctx.lineCap = 'round';
    for (const idx of [2, 4, 6]) {
      const p = pts[idx], w = widths[idx] * .48;
      ctx.beginPath(); ctx.moveTo(p.x + WP.x * w, p.y + WP.y * w); ctx.lineTo(p.x - WP.x * w, p.y - WP.y * w); ctx.stroke();
    }
    ctx.restore();
    /* brass nozzle */
    fillDisc(ctx, tip.x, tip.y, widths[8] * .62 + 2.5, '#0a1114');
    fillDisc(ctx, tip.x, tip.y, widths[8] * .54, '#c9964a');
    fillDisc(ctx, tip.x, tip.y, widths[8] * .36, '#19262b');
    fillDisc(ctx, tip.x + back.x * 2.5, tip.y + back.y * 2.5, widths[8] * .20, '#ffd58a');
  });
  /* mounting bracket */
  drawGear(ctx, rootBase.x, rootBase.y, 22, 10, t * 1.3, { body: '#52676f', rim: '#0a1114', inner: '#162329', spokes: 4, hub: '#c9964a', hubHole: '#1a252a', spokeCol: '#0f1a1e', bolts: 6 });
  fillDisc(ctx, rootBase.x, rootBase.y, 6.5, '#0a1114'); fillDisc(ctx, rootBase.x, rootBase.y, 3.6, '#f0c879');
}

function mechBodyPlate(ctx, nodes, s, t) {
  const j = s * 2, jm = Math.min(NSP - 1, j + 1), j2 = Math.min(NSP - 1, j + 2);
  const n0 = nodes[j], nm = nodes[jm], n1 = nodes[j2];
  const E = 1.05;
  const edgeP = (n, sign, k) => ({ x: n.x + n.nx * sign * n.r * k, y: n.y + n.ny * sign * n.r * k });
  const oU0 = edgeP(n0, 1, E), oU1 = edgeP(nm, 1, E + .02), oU2 = edgeP(n1, 1, E - .02);
  const oL2 = edgeP(n1, -1, E - .02), oL1 = edgeP(nm, -1, E + .02), oL0 = edgeP(n0, -1, E);
  const outer = [oU0, oU1, oU2, oL2, oL1, oL0];
  const cx = (oU0.x + oU1.x + oU2.x + oL2.x + oL1.x + oL0.x) / 6;
  const cy = (oU0.y + oU1.y + oU2.y + oL2.y + oL1.y + oL0.y) / 6;
  const inn = outer.map(p => ({ x: lerp(p.x, cx, .11), y: lerp(p.y, cy, .11) }));
  const palettes = [
    { base: '#3b4e56', hi: '#7d959d', lo: '#26363d' },
    { base: '#46606a', hi: '#93abb3', lo: '#2c3f47' },
    { base: '#4d6066', hi: '#8da3a8', lo: '#2f3f44' },
    { base: '#8a6834', hi: '#ddb264', lo: '#513b1d' }
  ];
  const pal = (s === 2 || s === 9 || s === 15 || s === 19) ? palettes[3] : palettes[s % 3];
  const poly = (pts, fill) => { ctx.beginPath(); ctx.moveTo(pts[0].x, pts[0].y); for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x, pts[i].y); ctx.closePath(); ctx.fillStyle = fill; ctx.fill(); };
  /* dark outer lip / shadow gap */
  poly(outer.map(p => ({ x: lerp(p.x, cx, -.035), y: lerp(p.y, cy, -.035) })), '#0a1114');
  poly(inn, pal.base);
  /* top highlight strip (inside upper edge) */
  const tTop = [inn[0], inn[1], inn[2]].map(p => ({ x: lerp(p.x, cx, .06), y: lerp(p.y, cy, .06) }));
  const tBot = [inn[0], inn[1], inn[2]].map(p => ({ x: lerp(p.x, cx, .42), y: lerp(p.y, cy, .42) }));
  poly([tTop[0], tTop[1], tTop[2], tBot[2], tBot[1], tBot[0]], pal.hi);
  ctx.save(); ctx.globalAlpha = .55; poly([tTop[0], tTop[1], tTop[2], tBot[2], tBot[1], tBot[0]], pal.hi); ctx.restore();
  /* bottom shade strip */
  const bBot = [inn[3], inn[4], inn[5]].map(p => ({ x: lerp(p.x, cx, .08), y: lerp(p.y, cy, .08) }));
  const bTop = [inn[3], inn[4], inn[5]].map(p => ({ x: lerp(p.x, cx, .34), y: lerp(p.y, cy, .34) }));
  ctx.save(); ctx.globalAlpha = .55; poly([bBot[0], bBot[1], bBot[2], bTop[2], bTop[1], bTop[0]], pal.lo); ctx.restore();
  /* rivets at the leading corners */
  const scale = clamp(n0.r / 30, .6, 1);
  const rv1 = { x: lerp(inn[0].x, cx, .20), y: lerp(inn[0].y, cy, .20) };
  const rv2 = { x: lerp(inn[5].x, cx, .20), y: lerp(inn[5].y, cy, .20) };
  drawRivet(ctx, rv1.x, rv1.y, 2.2 * scale, pal.hi); drawRivet(ctx, rv2.x, rv2.y, 2.2 * scale, pal.lo, 'rgba(210,225,228,.45)');
  if (s % 3 === 1) { const rv3 = { x: lerp(inn[2].x, cx, .24), y: lerp(inn[2].y, cy, .24) }; drawRivet(ctx, rv3.x, rv3.y, 1.9 * scale, pal.hi); }
}

function drawMechDragon(ctx, rig, t) {
  const nodes = rig.nodes;
  /* 1 · thruster pods behind the neck */
  mechPods(ctx, rig, t);
  /* 2 · far limbs */
  rig.legs.filter(l => !l.near).forEach(l => mechLeg(ctx, l, t, true));
  /* 3 · far antler */
  rig.antlerFar.forEach(b => mechBeam(ctx, b, true, t));
  /* 4 · flame tail (metal feathers) */
  rig.tail.forEach((tl, k) => {
    fillRibbon(ctx, tl.pts, tl.widths.map(w => w + 4.2), '#0a1114');
    fillRibbon(ctx, tl.pts, tl.widths.map(w => w * .92), k % 2 ? '#4b5f67' : '#8a6834');
    fillRibbon(ctx, tl.pts, tl.widths.map(w => w * .42), k % 2 ? '#c9964a' : '#9eb2b8');
    const p = tl.pts.slice(2, -2), w = tl.widths.slice(2, -2).map(v => v * .13);
    fillRibbon(ctx, p, w, k % 2 ? 'rgba(255,208,126,.65)' : 'rgba(225,240,243,.45)');
  });
  fillDisc(ctx, nodes[NSP - 1].x, nodes[NSP - 1].y, 8, '#0a1114');
  drawGear(ctx, nodes[NSP - 1].x, nodes[NSP - 1].y, 6.6, 8, -t * 2.2, { body: '#c9964a', rim: '#0a1114', inner: '#33230f', spokes: 0, hub: '#f0d391', hubHole: '#1a1208' });

  /* 5 · dorsal fins: bolted brass blades */
  rig.fins.forEach((f, i) => {
    ctx.beginPath(); ctx.moveTo(f.a.x, f.a.y); ctx.quadraticCurveTo(f.mid.x, f.mid.y, f.tip.x, f.tip.y);
    ctx.quadraticCurveTo(f.b.x, f.b.y, f.b.x, f.b.y); ctx.closePath();
    ctx.fillStyle = '#0a1114'; ctx.fill();
    ctx.save(); ctx.clip();
    ctx.fillStyle = i % 2 ? '#c28f42' : '#a97a36'; ctx.fillRect(f.tip.x - 60, f.tip.y - 60, 180, 160);
    ctx.strokeStyle = 'rgba(12,18,21,.7)'; ctx.lineWidth = 2.6; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo((f.a.x + f.b.x) / 2, (f.a.y + f.b.y) / 2); ctx.lineTo(f.tip.x, f.tip.y); ctx.stroke();
    ctx.restore();
    ctx.strokeStyle = 'rgba(240,200,121,.42)'; ctx.lineWidth = 1.8; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(f.tip.x, f.tip.y); ctx.lineTo(lerp(f.tip.x, (f.a.x + f.b.x) / 2, .6), lerp(f.tip.y, (f.a.y + f.b.y) / 2, .6)); ctx.stroke();
  });

  /* 6 · dark inner spine + belly hydraulic pistons */
  const bodyPts = nodes.map(n => ({ x: n.x, y: n.y })), bodyW = nodes.map(n => n.r * 2 + 1.5);
  fillRibbon(ctx, bodyPts, bodyW.map(w => w * .86), '#0a1114');
  for (let j = 3; j <= 38; j += 4) {
    const a = nodes[j], b = nodes[Math.min(44, j + 4)];
    const p0 = { x: a.x - a.nx * a.r * .70, y: a.y - a.ny * a.r * .70 };
    const p1 = { x: b.x - b.nx * b.r * .68, y: b.y - b.ny * b.r * .68 };
    const m = { x: lerp(p0.x, p1.x, .56), y: lerp(p0.y, p1.y, .56) };
    fillRibbon(ctx, [p0, m], [10, 10], '#0a1114'); fillRibbon(ctx, [p0, m], [7, 7], '#5d737b'); fillRibbon(ctx, [p0, m], [2.2, 2.2], 'rgba(226,238,241,.36)');
    fillRibbon(ctx, [m, p1], [5.6, 5.2], '#0a1114'); fillRibbon(ctx, [m, p1], [3.6, 3.2], '#c9d7db');
    fillDisc(ctx, m.x, m.y, 4.6, '#c9964a'); fillDisc(ctx, m.x, m.y, 1.9, '#1c262a');
    fillDisc(ctx, p1.x, p1.y, 4.2, '#0a1114'); fillDisc(ctx, p1.x, p1.y, 2.5, '#8da3aa');
    fillDisc(ctx, p0.x, p0.y, 6.0, '#0a1114'); fillDisc(ctx, p0.x, p0.y, 4.4, '#c28f42');
  }

  /* 7 · segmented armour plates */
  for (let s = 0; s < 23; s++) mechBodyPlate(ctx, nodes, s, t);

  /* 8 · clockwork gears riding the spine */
  [5, 10, 16, 22, 28, 34, 39].forEach((j, k) => {
    const n = nodes[j], r = Math.max(7, n.r * .50);
    const gx = n.x + n.nx * n.r * .56 + n.tx * 4, gy = n.y + n.ny * n.r * .56 + n.ty * 4;
    const dir = k % 2 ? 1 : -1;
    fillDisc(ctx, gx, gy, r * 1.28, '#0a1114');
    drawGear(ctx, gx, gy, r, 9, t * 1.7 * dir + k * .7, { body: '#c89144', rim: '#0a1114', inner: '#2b1e0e', spokes: 4, spokeCol: '#3a2812', hub: '#f0d391', hubHole: '#2a1c0b', rimW: 1.5 });
    fillDisc(ctx, gx, gy, r * .16, '#1a262c');
  });

  /* 9 · furnace core in the chest */
  const c5 = nodes[5], c6 = nodes[6];
  const cx = (c5.x + c6.x) / 2 + c5.nx * c5.r * .08, cy = (c5.y + c6.y) / 2 + c5.ny * c5.r * .08;
  const pulse = .82 + .18 * Math.sin(t * 6.2);
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  const hg = ctx.createRadialGradient(cx, cy, 2, cx, cy, 72 * pulse);
  hg.addColorStop(0, 'rgba(255,196,96,.55)'); hg.addColorStop(.45, 'rgba(255,140,50,.22)'); hg.addColorStop(1, 'rgba(255,120,40,0)');
  ctx.fillStyle = hg; ctx.beginPath(); ctx.arc(cx, cy, 74, 0, TAU); ctx.fill();
  ctx.restore();
  fillDisc(ctx, cx, cy, 22, '#0a1114'); fillDisc(ctx, cx, cy, 19, '#c9964a'); fillDisc(ctx, cx, cy, 16, '#1a120a');
  const cg = ctx.createRadialGradient(cx - 3, cy - 4, 1, cx, cy, 14.5);
  cg.addColorStop(0, '#fff5cf'); cg.addColorStop(.4, '#ffb44d'); cg.addColorStop(1, '#b13c0d');
  ctx.save(); ctx.globalAlpha = pulse; fillDisc(ctx, cx, cy, 13.5, cg); ctx.restore();
  ctx.save(); ctx.strokeStyle = 'rgba(12,18,21,.7)'; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.moveTo(cx - 9, cy); ctx.lineTo(cx + 9, cy); ctx.moveTo(cx, cy - 9); ctx.lineTo(cx, cy + 9); ctx.stroke(); ctx.restore();

  /* 10 · near limbs */
  rig.legs.filter(l => l.near).forEach(l => mechLeg(ctx, l, t, false));

  /* 11 · mane as brass heat-sink fins / exhaust locks */
  rig.mane.forEach((lk, k) => {
    fillRibbon(ctx, lk.pts, lk.widths.map(w => w * 1.08 + 2.5), '#0a1114');
    fillRibbon(ctx, lk.pts, lk.widths.map(w => w * 1.02), k % 2 ? '#8d6a35' : '#4e646c');
    fillRibbon(ctx, lk.pts, lk.widths.map(w => w * .44), k % 2 ? '#cf9c4c' : '#91a7ae');
    const p = lk.pts.slice(1, -1), w = lk.widths.slice(1, -1).map(v => Math.max(1.2, v * .12));
    fillRibbon(ctx, p, w, k % 2 ? 'rgba(255,220,150,.55)' : 'rgba(18,28,33,.65)');
    const rp = lk.pts[1]; drawRivet(ctx, rp.x, rp.y, 3.2, '#f0c879');
  });

  /* 12 · beard cables + near antler */
  rig.beard.forEach((lk, k) => {
    fillRibbon(ctx, lk.pts, lk.widths.map(w => w + 2.4), '#0a1114');
    fillRibbon(ctx, lk.pts, lk.widths.map(w => w * .78), '#7e959d');
    for (let i = 2; i < lk.pts.length - 1; i += 3) fillDisc(ctx, lk.pts[i].x, lk.pts[i].y, 2.3, '#c9964a');
    const tp = lk.pts[lk.pts.length - 1]; fillDisc(ctx, tp.x, tp.y, k === 0 ? 4.2 : 3.2, '#ffc66e');
  });
  rig.antlerNear.forEach(b => mechBeam(ctx, b, false, t));

  /* 13 · mechanical head */
  withHead(ctx, rig, () => {
    traceMouth(ctx, rig.head.jaw); ctx.fillStyle = '#150b07'; ctx.fill();
    /* jaw */
    withJaw(ctx, rig, () => {
      traceCmds(ctx, JAW_CMDS, 12); ctx.fillStyle = '#32444c'; ctx.fill();
      ctx.strokeStyle = '#0a1114'; ctx.lineWidth = 4; ctx.lineJoin = 'round'; ctx.stroke();
      ctx.save(); traceCmds(ctx, JAW_CMDS, 12); ctx.clip();
      ctx.fillStyle = 'rgba(194,214,219,.22)'; ctx.beginPath(); ctx.moveTo(2, 14); ctx.lineTo(88, 10); ctx.lineTo(88, 17); ctx.lineTo(30, 19); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = 'rgba(10,16,19,.68)'; ctx.lineWidth = 2.2; ctx.beginPath(); ctx.moveTo(34, 17); ctx.lineTo(38, 34); ctx.moveTo(62, 16); ctx.lineTo(64, 33); ctx.stroke();
      ctx.restore();
      LOWER_TEETH.forEach(tt => {
        const p = jawPt(tt[0], tt[1], 0);
        ctx.beginPath(); ctx.moveTo(p[0] - 4.2, p[1] + 2.5); ctx.lineTo(p[0] + .4, p[1] - tt[2]); ctx.lineTo(p[0] + 4.4, p[1] + 2.5); ctx.closePath();
        ctx.fillStyle = '#c9d9dd'; ctx.fill(); ctx.strokeStyle = '#0a1114'; ctx.lineWidth = 1.6; ctx.stroke();
      });
    });
    /* upper skull */
    traceCmds(ctx, HEAD_UPPER_CMDS, 12); ctx.fillStyle = '#526872'; ctx.fill();
    ctx.strokeStyle = '#0a1114'; ctx.lineWidth = 4.2; ctx.lineJoin = 'round'; ctx.stroke();
    ctx.save(); traceCmds(ctx, HEAD_UPPER_CMDS, 12); ctx.clip();
    ctx.fillStyle = 'rgba(200,220,225,.28)'; ctx.beginPath(); ctx.moveTo(-30, -28); ctx.lineTo(-6, -44); ctx.lineTo(40, -31); ctx.lineTo(98, -22); ctx.lineTo(106, -10); ctx.lineTo(92, -13); ctx.lineTo(48, -19); ctx.lineTo(6, -29); ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(8,13,16,.30)'; ctx.beginPath(); ctx.moveTo(-20, 4); ctx.lineTo(70, -2); ctx.lineTo(78, 12); ctx.lineTo(10, 12); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(10,16,19,.74)'; ctx.lineWidth = 2.5; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(44, -29); ctx.lineTo(50, 10); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(8, -43); ctx.quadraticCurveTo(1, -18, 9, 8); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(70, -28); ctx.quadraticCurveTo(77, -10, 70, 9); ctx.stroke();
    ctx.lineWidth = 2.2;
    for (let k = 0; k < 3; k++) { ctx.beginPath(); ctx.moveTo(78 + k * 5.5, -21 + k * 2.2); ctx.lineTo(83 + k * 5.5, -12 + k * 2.2); ctx.stroke(); }
    [[18, -36], [34, -31], [-14, -27], [-20, 0], [56, -22], [92, -19], [-2, -8]].forEach(rv => drawRivet(ctx, rv[0], rv[1], 2.1, 'rgba(182,204,210,.85)'));
    ctx.restore();
    /* upper fangs */
    UPPER_TEETH.forEach(tt => {
      ctx.beginPath(); ctx.moveTo(tt[0] - 4.2, tt[1] - 1); ctx.lineTo(tt[0] + .3, tt[1] + tt[2]); ctx.lineTo(tt[0] + 4.5, tt[1] - .6); ctx.closePath();
      ctx.fillStyle = '#cddcdf'; ctx.fill(); ctx.strokeStyle = '#0a1114'; ctx.lineWidth = 1.6; ctx.lineJoin = 'round'; ctx.stroke();
    });
    /* eye */
    fillDisc(ctx, 20, -23, 12, '#0a1114'); fillDisc(ctx, 20, -23, 9.6, '#18272d');
    const eg = ctx.createRadialGradient(21, -24, 1, 20, -23, 8);
    eg.addColorStop(0, '#fff4ca'); eg.addColorStop(.42, '#ffb64f'); eg.addColorStop(1, '#c84a10');
    fillDisc(ctx, 20, -23, 7.6, eg);
    ctx.save(); ctx.translate(20.5, -23.4); ctx.rotate(-.18); ctx.beginPath(); ctx.ellipse(0, 0, 1.8, 5.3, 0, 0, TAU); ctx.fillStyle = '#1a0b05'; ctx.fill(); ctx.restore();
    fillDisc(ctx, 17.5, -26.5, 1.7, 'rgba(255,250,230,.9)');
    ctx.strokeStyle = '#0a1114'; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.arc(20, -23, 10, 0, TAU); ctx.stroke();
    /* brow plate */
    traceBrow(ctx); ctx.fillStyle = '#2a3a41'; ctx.fill(); ctx.strokeStyle = '#0a1114'; ctx.lineWidth = 2.6; ctx.stroke();
    /* hinge & cheek gears */
    drawGear(ctx, -10, 5, 7.2, 8, t * 1.2, { body: '#c9964a', rim: '#0a1114', inner: '#38260f', spokes: 0, hub: '#f0d391', hubHole: '#1b1208' });
    drawGear(ctx, -8, -10, 5.6, 7, -t * 1.6, { body: '#8ea3aa', rim: '#0a1114', inner: '#24333a', spokes: 0, hub: '#c9964a', hubHole: '#11191d' });
    /* cheek piston */
    ctx.strokeStyle = '#0a1114'; ctx.lineWidth = 5; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(-20, 8); ctx.lineTo(4, 13); ctx.stroke();
    ctx.strokeStyle = '#c2d2d6'; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.moveTo(-20, 8); ctx.lineTo(4, 13); ctx.stroke();
  });

  /* 14 · whiskers: flexible cables with brass ferrules and hot tips */
  rig.whiskers.forEach((wk, wi) => {
    fillRibbon(ctx, wk.pts, wk.widths.map(w => w + 2.4), '#0a1114');
    fillRibbon(ctx, wk.pts, wk.widths.map(w => w * .82), wi === 0 ? '#8da3aa' : '#b0c2c7');
    for (let i = 2; i < wk.pts.length - 1; i += 3) {
      fillDisc(ctx, wk.pts[i].x, wk.pts[i].y, 2.4, '#0a1114'); fillDisc(ctx, wk.pts[i].x, wk.pts[i].y, 1.5, '#f0c879');
    }
    const tp = wk.pts[wk.pts.length - 1];
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; fillDisc(ctx, tp.x, tp.y, 9, 'rgba(255,160,70,.20)'); ctx.restore();
    fillDisc(ctx, tp.x, tp.y, 3.2, '#ffd58a');
  });
}

function drawMechTag(ctx, lt) {
  const a = smoothstep(.06, .44, lt);
  if (a <= .002) return;
  const slide = (1 - smoothstep(.06, .5, lt)) * -16;
  ctx.save(); ctx.globalAlpha = a; ctx.translate(48 + slide, 44);
  ctx.fillStyle = '#0e181c'; roundRectPath(ctx, 0, 0, 338, 66, 5); ctx.fill();
  ctx.strokeStyle = '#c28f42'; ctx.lineWidth = 2.2; ctx.stroke();
  ctx.strokeStyle = 'rgba(190,212,216,.2)'; ctx.lineWidth = 1; roundRectPath(ctx, 4, 4, 330, 58, 3); ctx.stroke();
  /* mini gear badge */
  drawGear(ctx, 32, 33, 17, 10, .25, { body: '#c28f42', rim: '#0a1114', inner: '#1a130a', spokes: 4, spokeCol: '#3a2912', hub: '#f0d391', hubHole: '#2a1d0c' });
  ctx.fillStyle = '#0e181c';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.font = '700 17px ' + FONT_SANS; ctx.fillText('肆', 32, 34);
  ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic'; ctx.fillStyle = '#f1d9a4';
  ctx.font = '700 24px ' + FONT_SANS; ctx.fillText('机关机械龙', 62, 34);
  ctx.fillStyle = '#9eb7be'; ctx.font = '600 9.5px "Menlo","SF Mono",monospace';
  drawSpaced(ctx, 'CLOCKWORK LOONG · MK VI', 64, 51, 1.4);
  [[8, 8], [330, 8], [8, 58], [330, 58]].forEach(p => drawRivet(ctx, p[0], p[1], 2.3, '#c28f42'));
  ctx.restore();
}

function drawMech(ctx, tAbs, lt) {
  blitLayer(ctx, { c: MECH_BG });
  const t = tAbs;
  ctx.save();
  ctx.beginPath(); ctx.rect(28, 28, W - 56, H - 56); ctx.clip();
  /* background gear train */
  drawGear(ctx, 160, 590, 132, 18, t * .22 + .2, { body: 'rgba(46,63,70,.86)', rim: 'rgba(138,163,170,.32)', inner: 'rgba(11,19,23,.78)', spokes: 6, hub: '#7a9098', spokeCol: 'rgba(16,27,32,.8)', spokeCol2: '#000', bolts: 8, alpha: .95 });
  drawGear(ctx, 318, 122, 74, 11, -t * .38 + .5, { body: 'rgba(60,78,86,.82)', rim: 'rgba(138,163,170,.30)', inner: 'rgba(14,23,27,.8)', spokes: 5, hub: '#c28f42', spokeCol: 'rgba(18,29,34,.8)', bolts: 6, alpha: .92 });
  drawGear(ctx, 1104, 190, 104, 14, -t * .27 + .1, { body: 'rgba(66,82,86,.82)', rim: 'rgba(150,172,178,.28)', inner: 'rgba(13,22,26,.8)', spokes: 6, hub: '#c28f42', spokeCol: 'rgba(18,29,34,.8)', bolts: 8, alpha: .93 });
  drawGear(ctx, 1124, 602, 146, 18, t * .17 + .4, { body: 'rgba(48,64,71,.86)', rim: 'rgba(138,163,170,.30)', inner: 'rgba(11,19,23,.8)', spokes: 6, hub: '#7a9098', spokeCol: 'rgba(16,27,32,.8)', bolts: 8, alpha: .95 });
  drawGear(ctx, 640, 656, 80, 12, -t * .3 + .2, { body: 'rgba(72,66,48,.72)', rim: 'rgba(190,160,100,.26)', inner: 'rgba(16,20,20,.8)', spokes: 5, hub: '#c28f42', spokeCol: 'rgba(20,24,24,.8)', bolts: 6, alpha: .9 });
  drawGear(ctx, 946, 118, 38, 9, t * .62, { body: 'rgba(130,108,62,.78)', rim: 'rgba(12,18,21,.6)', inner: 'rgba(24,22,15,.8)', spokes: 4, hub: '#f0c879', spokeCol: 'rgba(30,24,15,.8)', alpha: .9 });
  /* steam puffs rising from floor vents */
  ctx.save(); ctx.globalCompositeOperation = 'screen';
  for (let i = 0; i < 5; i++) {
    const ph = mod(t * .22 + i * .37, 1), x = 280 + i * 185 + Math.sin(t * .5 + i * 2.1) * 30, y = 640 - ph * 150, sz = 140 + ph * 120;
    ctx.globalAlpha = Math.max(0, (1 - ph) * .12 * smooth(clamp01(ph * 4)));
    ctx.drawImage(MECH_STEAM, x - sz / 2, y - sz / 2, sz, sz);
  }
  ctx.restore();
  /* drifting sparks */
  for (let i = 0; i < 16; i++) {
    const ph = mod(t * (.35 + hash1(i) * .3) + hash1(i * 2.7), 1);
    const x = 120 + hash1(i * 5.1) * 300 + Math.sin(t * 2 + i) * 22 * ph, y = 660 - ph * 170;
    ctx.fillStyle = 'rgba(255,' + (150 + Math.floor(hash1(i) * 70)) + ',70,' + ((1 - ph) * .8).toFixed(2) + ')';
    ctx.beginPath(); ctx.arc(x, y, 1 + hash1(i * 3.7) * 1.6, 0, TAU); ctx.fill();
  }
  ctx.restore();

  const rig = buildRig(tAbs);
  ctx.save();
  ctx.beginPath(); ctx.rect(28, 28, W - 56, H - 56); ctx.clip();
  drawMechDragon(ctx, rig, tAbs);
  ctx.restore();
  drawMechTag(ctx, lt);
}
