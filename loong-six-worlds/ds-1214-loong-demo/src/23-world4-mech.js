/* =====================================================================
   ㊃ 机械龙 — armour plates, gears, pistons, clockwork fan wings.
   Every moving part is derived from the shared rig and its angles.
   ===================================================================== */
const MECH = {
  bg: null,
  steam: null,
  steel: '#46545c',
  steelLight: '#7e929b',
  steelDark: '#1a2328',
  dark: '#10171b',
  brass: '#b58a4c',
  brassLight: '#e0b46c',
  brassDark: '#5d4422',
  copper: '#a2623d',
  cyan: '#6fe7ff',
  cyanDim: '#2b8fa4',
  orange: '#ff9b4a',
  red: '#d6573f'
};

function mechGear(g, x, y, r, teeth, rot, opt = {}) {
  const body = opt.body || MECH.steel;
  const rim = opt.rim || MECH.brass;
  const hole = opt.hole || MECH.dark;
  const alpha = opt.alpha === undefined ? 1 : opt.alpha;
  g.save();
  g.translate(x, y);
  g.globalAlpha *= alpha;
  g.rotate(rot);
  // toothed rim
  g.fillStyle = body;
  g.beginPath(); g.arc(0, 0, r, 0, TAU); g.fill();
  for (let i = 0; i < teeth; i++) {
    g.save();
    g.rotate(i / teeth * TAU);
    g.fillStyle = body;
    g.beginPath();
    g.moveTo(r * .88, -r * .085); g.lineTo(r * 1.16, -r * .05);
    g.lineTo(r * 1.16, r * .05); g.lineTo(r * .88, r * .085);
    g.closePath(); g.fill();
    g.restore();
  }
  if (opt.split) {
    // inner void ring (for the big background gears)
    g.fillStyle = hole;
    g.beginPath(); g.arc(0, 0, r * .74, 0, TAU); g.fill();
    g.fillStyle = body;
    for (let i = 0; i < 6; i++) {
      g.save(); g.rotate(i / 6 * TAU + .2);
      g.beginPath();
      g.moveTo(r * .18, -r * .12); g.lineTo(r * .76, -r * .07);
      g.lineTo(r * .76, r * .07); g.lineTo(r * .18, r * .12);
      g.closePath(); g.fill();
      g.restore();
    }
    g.strokeStyle = rim; g.lineWidth = Math.max(2, r * .035);
    g.globalAlpha *= .55;
    g.beginPath(); g.arc(0, 0, r * .74, 0, TAU); g.stroke();
    g.globalAlpha /= .55;
  }
  // inner rim and hub
  g.strokeStyle = rim; g.lineWidth = Math.max(1.6, r * .06);
  g.beginPath(); g.arc(0, 0, r * .61, 0, TAU); g.stroke();
  g.fillStyle = opt.hub || MECH.steelDark;
  g.beginPath(); g.arc(0, 0, r * .29, 0, TAU); g.fill();
  g.fillStyle = rim;
  g.beginPath(); g.arc(0, 0, r * .16, 0, TAU); g.fill();
  g.fillStyle = opt.glow || MECH.cyan;
  g.beginPath(); g.arc(0, 0, r * .075, 0, TAU); g.fill();
  // bolts on the rim
  for (let i = 0; i < 5; i++) {
    const a = i / 5 * TAU + .3;
    g.fillStyle = opt.bolt || MECH.brassDark;
    g.beginPath(); g.arc(Math.cos(a) * r * .44, Math.sin(a) * r * .44, Math.max(.8, r * .035), 0, TAU); g.fill();
  }
  g.restore();
}

function mechPiston(g, a, b, width, phase, glow = false) {
  const dx = b.x - a.x, dy = b.y - a.y, len = Math.hypot(dx, dy) || 1;
  const ux = dx / len, uy = dy / len;
  const mid = { x: a.x + ux * len * .56, y: a.y + uy * len * .56 };
  // cylinder body
  taperStroke(g, [a, mid], MECH.steelDark, width, width * .82, 'capsule');
  taperStroke(g, [a, mid], 'rgba(126,146,155,.55)', width * .34, width * .24, 'capsule');
  // polished rod
  taperStroke(g, [mid, b], '#c4d0d5', width * .32, width * .28, 'capsule');
  taperStroke(g, [mid, b], '#ffffff', width * .09, width * .07, 'capsule');
  // collars
  g.fillStyle = MECH.brass;
  for (const t of [0.18, .56, .93]) {
    const x = a.x + dx * t, y = a.y + dy * t;
    g.save(); g.translate(x, y); g.rotate(Math.atan2(dy, dx) + Math.PI / 2);
    g.fillRect(-width * .62, -3, width * 1.24, 6);
    g.restore();
  }
  if (glow) {
    g.save();
    g.globalCompositeOperation = 'lighter';
    const gr = g.createRadialGradient(mid.x, mid.y, 0, mid.x, mid.y, width * 3.6);
    gr.addColorStop(0, 'rgba(111,231,255,.28)');
    gr.addColorStop(1, 'rgba(111,231,255,0)');
    g.fillStyle = gr; g.beginPath(); g.arc(mid.x, mid.y, width * 3.6, 0, TAU); g.fill();
    g.restore();
  }
}

function mechPlateColor(j) {
  if (j % 8 === 3 || j % 8 === 7) {
    return { body: '#8e6a39', hi: '#d2a75e', lo: '#382914', edge: '#120d06', rivet: '#e2bd7a' };
  }
  if (j % 4 === 0) return { body: '#34434b', hi: '#758a94', lo: '#161f24', edge: '#0b1114', rivet: '#a8b8be' };
  return { body: '#26343b', hi: '#5e737d', lo: '#10181c', edge: '#090e11', rivet: '#9cabb1' };
}

function mechPlate(g, rig, j) {
  const n = rig.nodes[j];
  const c = mechPlateColor(j);
  const L = SPACING * 1.35 * RIG_SCALE, R = n.r, R2 = R * 1.04;
  g.save();
  g.transform(n.tx, n.ty, n.ux, n.uy, n.x, n.y);
  // lower hull shadow
  g.fillStyle = 'rgba(0,0,0,.42)';
  g.beginPath();
  g.ellipse(0, -R * .22, L * 1.12, R * .95, 0, 0, TAU);
  g.fill();
  // main plate
  const plate = new Path2D();
  plate.moveTo(-L, R * .52);
  plate.quadraticCurveTo(-L * .96, R * .98, -L * .42, R2);
  plate.lineTo(L * .32, R2);
  plate.quadraticCurveTo(L * .88, R * .96, L, R * .50);
  plate.lineTo(L * 1.07, 0);
  plate.lineTo(L, -R * .50);
  plate.quadraticCurveTo(L * .88, -R * .96, L * .32, -R2);
  plate.lineTo(-L * .42, -R2);
  plate.quadraticCurveTo(-L * .96, -R * .98, -L, -R * .52);
  plate.lineTo(-L * 1.07, 0);
  plate.closePath();
  g.fillStyle = c.body; g.fill(plate);
  g.strokeStyle = c.edge; g.lineWidth = 3.4; g.stroke(plate);
  // recessed face
  g.save();
  g.clip(plate);
  g.fillStyle = c.lo; g.globalAlpha = .55;
  g.beginPath();
  g.moveTo(-L * .33, -R * .62); g.quadraticCurveTo(0, -R * .28, L * .34, -R * .62);
  g.lineTo(L * .34, R * .45); g.quadraticCurveTo(0, R * .1, -L * .33, R * .45); g.closePath(); g.fill();
  g.globalAlpha = 1;
  // top highlight band
  g.strokeStyle = c.hi; g.lineWidth = 2.2; g.globalAlpha = .8;
  g.beginPath(); g.moveTo(-L * .82, R * .78); g.quadraticCurveTo(-L * .5, R * .98, -L * .15, R * .99); g.stroke();
  g.beginPath(); g.moveTo(L * .18, R * .99); g.quadraticCurveTo(L * .65, R * .92, L * .88, R * .66); g.stroke();
  g.globalAlpha = 1;
  // panel seams
  g.strokeStyle = c.edge; g.lineWidth = 2; g.globalAlpha = .65;
  g.beginPath(); g.moveTo(-L * .32, -R * .92); g.lineTo(-L * .26, R * .9); g.stroke();
  g.beginPath(); g.moveTo(L * .34, -R * .92); g.lineTo(L * .28, R * .9); g.stroke();
  g.globalAlpha = 1;
  // brass dorsal rail
  g.fillStyle = '#1b1510';
  g.fillRect(-L * .5, R * .60, L, R * .25);
  g.fillStyle = MECH.brass;
  g.fillRect(-L * .48, R * .63, L * .96, R * .15);
  g.fillStyle = MECH.brassLight; g.globalAlpha = .7;
  g.fillRect(-L * .42, R * .67, L * .72, R * .035);
  g.globalAlpha = 1;
  // cyan service light
  if (j % 4 === 0) {
    g.fillStyle = MECH.dark;
    g.beginPath(); g.arc(0, -R * .30, R * .16, 0, TAU); g.fill();
    g.fillStyle = MECH.cyan;
    g.beginPath(); g.arc(0, -R * .30, R * .085, 0, TAU); g.fill();
    g.fillStyle = 'rgba(255,255,255,.75)';
    g.beginPath(); g.arc(-R * .025, -R * .33, R * .025, 0, TAU); g.fill();
  }
  // rivets
  for (const [rx, ry] of [[-L * .62, R * .33], [L * .62, R * .33], [-L * .58, -R * .46], [L * .58, -R * .46]]) {
    g.fillStyle = c.edge; g.beginPath(); g.arc(rx, ry, R * .10, 0, TAU); g.fill();
    g.fillStyle = c.rivet; g.beginPath(); g.arc(rx - R * .02, ry - R * .02, R * .05, 0, TAU); g.fill();
  }
  g.restore();
  // outer rim highlight
  g.strokeStyle = 'rgba(173,197,207,.28)'; g.lineWidth = 1.2;
  g.beginPath();
  g.moveTo(-L * .92, R * .66); g.quadraticCurveTo(-L * .85, R * .93, -L * .42, R2 * .97);
  g.lineTo(L * .30, R2 * .97); g.stroke();
  g.restore();
}

function mechLeg(g, leg, t, far) {
  const s = leg.scale;
  const alpha = far ? .82 : 1;
  g.save();
  g.globalAlpha *= alpha;
  // dark under-structure
  taperStroke(g, [leg.shoulder, leg.elbow], MECH.dark, 38 * s, 26 * s, 'capsule');
  taperStroke(g, [leg.elbow, leg.wrist], MECH.dark, 27 * s, 17 * s, 'capsule');
  taperStroke(g, [leg.wrist, leg.palm], MECH.dark, 17 * s, 14 * s, 'capsule');
  // steel plates
  taperStroke(g, [leg.shoulder, leg.elbow], far ? '#3b4a51' : MECH.steel, 29 * s, 19 * s, 'capsule');
  taperStroke(g, [leg.elbow, leg.wrist], far ? '#4b5b62' : MECH.steelLight, 19 * s, 12 * s, 'capsule');
  taperStroke(g, [leg.wrist, leg.palm], MECH.steel, 12 * s, 10 * s, 'capsule');
  // bright core stripes
  taperStroke(g, [leg.shoulder, leg.elbow], 'rgba(190,209,218,.7)', 4 * s, 2.5 * s, 'capsule');
  taperStroke(g, [leg.elbow, leg.wrist], 'rgba(190,209,218,.55)', 2.6 * s, 1.5 * s, 'capsule');
  // elbow gear and wrist pin
  mechGear(g, leg.elbow.x, leg.elbow.y, 14 * s, 10, rigRotation(leg, t) + 0.2, {
    body: MECH.steelDark, rim: MECH.brass, glow: MECH.cyan, hub: MECH.brassDark
  });
  g.fillStyle = MECH.steelDark; g.beginPath(); g.arc(leg.wrist.x, leg.wrist.y, 6.8 * s, 0, TAU); g.fill();
  g.fillStyle = MECH.brass; g.beginPath(); g.arc(leg.wrist.x, leg.wrist.y, 3.4 * s, 0, TAU); g.fill();
  // claws: a dark silhouette behind each steel talon
  for (const c of leg.claws) {
    drawClaw(g, c.map(p => ({ x: p.x + 1.4, y: p.y + 1.4 })), 'rgba(0,0,0,.45)', 14 * s, 'fill');
    drawClaw(g, c, MECH.steelLight, 11 * s, 'fill');
    drawClaw(g, c, '#e6eef1', 3.2 * s, 'fill');
  }
  // elbow piston
  const p0 = { x: leg.shoulder.x + leg.d.x * 15 * s, y: leg.shoulder.y + leg.d.y * 15 * s };
  mechPiston(g, p0, leg.wrist, 6 * s, 0, false);
  g.restore();
}

function rigRotation(leg, t) {
  return t * .9 + leg.def.phase;
}

function mechAntler(g, branches, far, t) {
  for (const b of branches) {
    taperStroke(g, b.pts, far ? MECH.steelDark : '#253138', b.w * 1.28, b.w * .48, 'capsule');
    taperStroke(g, b.pts, far ? '#6a7c84' : MECH.steelLight, b.w * .72, b.w * .25, 'capsule');
    taperStroke(g, b.pts, MECH.brassLight, b.w * .16, b.w * .08, 'capsule');
    // bolts at forks
    for (let i = 1; i < b.pts.length - 1; i++) {
      const p = b.pts[i];
      g.fillStyle = MECH.steelDark; g.beginPath(); g.arc(p.x, p.y, b.w * .33, 0, TAU); g.fill();
      g.fillStyle = MECH.brass; g.beginPath(); g.arc(p.x, p.y, b.w * .15, 0, TAU); g.fill();
    }
  }
}

function mechHead(g, rig, t) {
  const h = rig.head;
  g.save();
  g.translate(h.x, h.y);
  g.rotate(h.a);
  g.scale(h.s, h.s);
  // far antlers and beard cables
  mechAntler(g, rig.antlersFar, true, t);
  for (const b of rig.beard) {
    taperStroke(g, b, MECH.steelDark, 8, 2.6, 'capsule');
    taperStroke(g, b, MECH.brass, 3.4, 1.0, 'capsule');
    const tip = b[b.length - 1];
    g.fillStyle = MECH.cyan; g.beginPath(); g.arc(tip.x, tip.y, 2.4, 0, TAU); g.fill();
  }
  // throat furnace
  g.save();
  g.filter = 'blur(7px)';
  g.fillStyle = 'rgba(255,142,64,.76)';
  g.beginPath(); g.ellipse(118, 14, 48, 25, .1, 0, TAU); g.fill();
  g.restore();
  // lower jaw plate
  const lower = pathFromPoints(HEAD_GEOM.lower.map(([x, y]) => ({ x, y })), true);
  g.fillStyle = '#1c252a'; g.fill(lower);
  g.strokeStyle = MECH.dark; g.lineWidth = 5; g.stroke(lower);
  g.save(); g.clip(lower);
  g.fillStyle = MECH.steel; g.globalAlpha = .9;
  g.beginPath(); g.moveTo(52, 8); g.lineTo(150, 26); g.lineTo(174, 32); g.lineTo(150, 42); g.lineTo(70, 30); g.closePath(); g.fill();
  g.fillStyle = MECH.brass; g.globalAlpha = .8;
  g.beginPath(); g.moveTo(74, 32); g.lineTo(150, 39); g.lineTo(150, 44); g.lineTo(80, 36); g.closePath(); g.fill();
  g.restore();
  // mouth fangs (steel)
  for (const f of HEAD_GEOM.fangsLower) {
    fillPoly(g, [
      { x: f.x - f.w / 2, y: f.y }, { x: f.x + f.w / 2, y: f.y - 2 }, { x: f.x + .5, y: f.y - f.h }
    ], MECH.steelLight);
  }
  // upper head plate
  const upper = pathFromPoints(HEAD_GEOM.upper.map(([x, y]) => ({ x, y })), true);
  g.fillStyle = MECH.steelDark; g.fill(upper);
  g.strokeStyle = MECH.dark; g.lineWidth = 5.5; g.stroke(upper);
  g.save(); g.clip(upper);
  // main upper armour shell
  g.fillStyle = MECH.steel;
  g.beginPath(); g.moveTo(-30, -38); g.lineTo(18, -55); g.lineTo(86, -55); g.lineTo(126, -36); g.lineTo(182, -18);
  g.lineTo(190, -4); g.lineTo(154, 0); g.lineTo(91, -12); g.lineTo(26, -30); g.closePath(); g.fill();
  // brass brow band
  g.fillStyle = MECH.brass;
  g.beginPath(); g.moveTo(16, -56); g.lineTo(64, -64); g.lineTo(108, -48); g.lineTo(100, -42); g.lineTo(62, -57); g.lineTo(20, -49); g.closePath(); g.fill();
  // cheek plate
  g.fillStyle = MECH.brass; g.globalAlpha = .78;
  g.beginPath(); g.moveTo(29, -22); g.lineTo(78, -18); g.lineTo(106, -12); g.lineTo(77, -5); g.lineTo(47, -12); g.closePath(); g.fill();
  g.globalAlpha = 1;
  // nose vent
  g.fillStyle = MECH.steelDark; g.beginPath(); g.ellipse(177, -16, 15, 11, -.2, 0, TAU); g.fill();
  g.fillStyle = MECH.steelLight; g.beginPath(); g.ellipse(175, -18, 10, 6, -.2, 0, TAU); g.fill();
  g.fillStyle = MECH.dark;
  for (let i = 0; i < 4; i++) { g.beginPath(); g.ellipse(171 + i * 4, -15, 1.6, 3.2, -.2, 0, TAU); g.fill(); }
  // rivets along skull
  for (const [x, y] of [[28, -38], [70, -52], [112, -38], [146, -25], [150, 2], [80, -27], [50, 18], [126, 24]]) {
    g.fillStyle = MECH.dark; g.beginPath(); g.arc(x, y, 3.4, 0, TAU); g.fill();
    g.fillStyle = 'rgba(235,245,248,.75)'; g.beginPath(); g.arc(x - 1, y - 1, 1.3, 0, TAU); g.fill();
  }
  g.restore();
  // ear fin
  fillPoly(g, HEAD_GEOM.ear, MECH.brassDark);
  fillPoly(g, [
    { x: 18, y: -43 }, { x: 3, y: -70 }, { x: -8, y: -54 }, { x: -1, y: -40 }
  ], MECH.steelDark);
  // upper fangs
  for (const f of HEAD_GEOM.fangsUpper) {
    fillPoly(g, [
      { x: f.x - f.w / 2, y: f.y }, { x: f.x + f.w / 2, y: f.y - 1 }, { x: f.x + .5, y: f.y + f.h }
    ], MECH.steelLight);
  }
  // eye: glowing furnace lens
  g.save();
  g.shadowColor = MECH.cyan; g.shadowBlur = 18;
  g.fillStyle = MECH.cyan;
  g.beginPath(); g.ellipse(HEAD_GEOM.eye.x, HEAD_GEOM.eye.y, 10, 7, -.18, 0, TAU); g.fill();
  g.restore();
  g.fillStyle = MECH.dark;
  g.beginPath(); g.ellipse(HEAD_GEOM.eye.x + 2, HEAD_GEOM.eye.y + .5, 3.4, 6.4, -.1, 0, TAU); g.fill();
  g.strokeStyle = MECH.brass; g.lineWidth = 2.4;
  g.beginPath(); g.ellipse(HEAD_GEOM.eye.x, HEAD_GEOM.eye.y, 14, 10, -.18, 0, TAU); g.stroke();
  // near antlers
  mechAntler(g, rig.antlers, false, t);
  // whisker cables
  for (const w of rig.whiskers) {
    taperStroke(g, w.pts, MECH.steelDark, 7, 2.2, 'capsule');
    taperStroke(g, w.pts, MECH.brass, 3.2, .9, 'capsule');
    taperStroke(g, w.pts, 'rgba(111,231,255,.6)', 1.1, .4, 'capsule');
    const tip = w.pts[w.pts.length - 1];
    g.fillStyle = MECH.cyan; g.beginPath(); g.arc(tip.x, tip.y, 2.8, 0, TAU); g.fill();
  }
  // neck collar gear
  g.fillStyle = MECH.dark; g.fillRect(-30, -36, 16, 72);
  g.fillStyle = MECH.brass; g.fillRect(-27, -32, 8, 64);
  g.restore();
}

function mechFan(g, rig, nodeIdx, scale, t, phase) {
  const n = rig.nodes[nodeIdx];
  const hub = { x: n.x + n.ux * (n.r * .78), y: n.y + n.uy * (n.r * .78) };
  const swing = Math.sin(t * .95 + phase);
  const swing2 = Math.sin(t * 1.65 + phase + .9);
  g.save();
  // hub gear
  mechGear(g, hub.x, hub.y, 23 * scale, 14, t * .45 + phase, {
    body: MECH.steelDark, rim: MECH.brass, glow: MECH.cyan, hub: MECH.brassDark
  });
  // three louvered fan blades, treated as clockwork panels rather than any kind of membrane
  for (let k = 0; k < 3; k++) {
    const baseAng = 1.86 + 0.12 * swing;
    const spread = 0.34 + 0.10 * (0.5 + 0.5 * swing2);
    const ang = baseAng + (k - 1) * spread;
    const L = (126 - k * 19) * scale * (1 + .035 * swing);
    g.save();
    g.translate(hub.x, hub.y);
    // body frame: +x runs forward along the spine, +y points toward the back/up
    g.transform(n.tx, n.ty, n.ux, n.uy, 0, 0);
    g.rotate(ang);
    // extend the blade in the +x direction
    // (the fan points upward and back along the body; angle measured from dorsal)
    const path = new Path2D();
    path.moveTo(16, -9 * scale);
    path.lineTo(L * .62, -13 * scale);
    path.quadraticCurveTo(L * .92, -11 * scale, L, -3 * scale);
    path.lineTo(L, 3 * scale);
    path.quadraticCurveTo(L * .92, 12 * scale, L * .64, 14 * scale);
    path.lineTo(16, 9 * scale);
    path.closePath();
    g.fillStyle = k === 1 ? MECH.brass : MECH.brassDark;
    g.fill(path);
    g.strokeStyle = MECH.dark; g.lineWidth = 3; g.stroke(path);
    // slots
    g.fillStyle = 'rgba(10,15,18,.8)';
    for (let s = 0; s < 3; s++) {
      const x = 30 + s * (L - 46) / 3;
      g.beginPath(); g.roundRect(x, -5 * scale, (L - 50) / 4, 2.7 * scale, 2); g.fill();
    }
    g.fillStyle = 'rgba(255,236,190,.35)';
    g.beginPath(); g.roundRect(22, -9 * scale, L * .5, 1.5 * scale, 1); g.fill();
    g.restore();
  }
  g.restore();
}

function mechTail(g, rig, t) {
  for (const tuft of rig.tail) {
    const pts = tuft.pts;
    taperStroke(g, pts, MECH.dark, tuft.w * 2.4, tuft.w * .35, 'capsule');
    taperStroke(g, pts, MECH.steel, tuft.w * 1.35, tuft.w * .17, 'capsule');
    taperStroke(g, pts, MECH.brassLight, tuft.w * .32, tuft.w * .05, 'capsule');
    const tip = pts[pts.length - 1];
    g.fillStyle = MECH.orange;
    g.beginPath(); g.arc(tip.x, tip.y, 2.2 + .7 * Math.sin(t * 4 + tuft.k), 0, TAU); g.fill();
  }
}

function mechDragon(g, rig, t) {
  // back layers
  for (const leg of rig.legs) if (leg.back) mechLeg(g, leg, t, true);
  mechTail(g, rig, t);
  for (const s of rig.spines) {
    fillPoly(g, [s.a, s.tip, s.b], MECH.steelDark);
    g.strokeStyle = MECH.dark; g.lineWidth = 2.2;
    g.beginPath(); g.moveTo(s.tip.x, s.tip.y); g.lineTo(s.tip.x - 4, s.tip.y + 20); g.stroke();
    g.strokeStyle = 'rgba(197,216,224,.35)'; g.lineWidth = 1.2;
    g.beginPath(); g.moveTo((s.a.x + s.b.x) / 2, (s.a.y + s.b.y) / 2); g.lineTo(s.tip.x, s.tip.y); g.stroke();
  }
  for (const tuft of rig.mane) {
    fillManeTuft(g, tuft, MECH.steelDark, MECH.brass, 3.4);
    // an extra plate highlight
    g.strokeStyle = 'rgba(186,208,216,.38)'; g.lineWidth = 1.4;
    g.beginPath(); g.moveTo(tuft.rootA.x, tuft.rootA.y); g.quadraticCurveTo(tuft.ctrl1.x, tuft.ctrl1.y, tuft.tip.x, tuft.tip.y); g.stroke();
  }
  // underbody
  fillBody(g, rig, MECH.dark, 0);
  // armour plates, tail-forward so the headward plates overlap the ones behind
  for (let j = NSP - 4; j >= 1; j -= 2) mechPlate(g, rig, j);
  // hydraulic pistons along the belly
  for (let j = 8; j < 46; j += 8) {
    const a = rig.nodes[j], b = rig.nodes[j + 3];
    const pa = { x: a.x - a.ux * a.r * .92, y: a.y - a.uy * a.r * .92 };
    const pb = { x: b.x - b.ux * b.r * .92, y: b.y - b.uy * b.r * .92 };
    mechPiston(g, pa, pb, (8 + (j % 3)) * RIG_SCALE, 0, j === 24);
  }
  // clockwork fan wings at the shoulders and hips
  mechFan(g, rig, 6, 1.0 * RIG_SCALE, t, 0.4);
  mechFan(g, rig, 32, .78 * RIG_SCALE, t, 2.1);
  // near legs
  for (const leg of rig.legs) if (!leg.back) mechLeg(g, leg, t, false);
  // head
  mechHead(g, rig, t);
  // exhaust from the nose and the lower fans
  g.save();
  g.globalCompositeOperation = 'lighter';
  for (let k = 0; k < 3; k++) {
    const h = headPt(rig, 190 + 18 * k + 8 * Math.sin(t * 2 + k), -16 - 8 * k);
    const rad = 24 + 16 * k + 6 * Math.sin(t * 3 + k);
    const gr = g.createRadialGradient(h.x, h.y, 0, h.x, h.y, rad);
    gr.addColorStop(0, 'rgba(255,154,74,.26)');
    gr.addColorStop(1, 'rgba(255,154,74,0)');
    g.fillStyle = gr; g.beginPath(); g.arc(h.x, h.y, rad, 0, TAU); g.fill();
  }
  g.restore();
}

function prepareMech() {
  const bg = document.createElement('canvas');
  bg.width = W; bg.height = H;
  const g = bg.getContext('2d');
  const r = rnd(770);
  // steel chamber
  const base = g.createLinearGradient(0, 0, 0, H);
  base.addColorStop(0, '#101a21');
  base.addColorStop(.42, '#1a2932');
  base.addColorStop(.8, '#0d171d');
  base.addColorStop(1, '#070c0f');
  g.fillStyle = base; g.fillRect(0, 0, W, H);
  // blueprint grid
  g.strokeStyle = 'rgba(110,188,207,.055)'; g.lineWidth = 1;
  for (let x = 0; x <= W; x += 40) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, H); g.stroke(); }
  for (let y = 0; y <= H; y += 40) { g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); }
  g.strokeStyle = 'rgba(110,188,207,.09)'; g.lineWidth = 1.4;
  for (let x = 0; x <= W; x += 200) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, H); g.stroke(); }
  for (let y = 0; y <= H; y += 200) { g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); }
  // technical circles
  g.strokeStyle = 'rgba(117,194,211,.13)'; g.lineWidth = 2;
  g.beginPath(); g.arc(1210, 250, 190, 0, TAU); g.stroke();
  g.beginPath(); g.arc(1210, 250, 232, .2, 2.9); g.stroke();
  g.beginPath(); g.arc(270, 660, 150, 0, TAU); g.stroke();
  g.beginPath(); g.arc(270, 660, 194, 1.2, 4.2); g.stroke();
  g.strokeStyle = 'rgba(117,194,211,.10)'; g.lineWidth = 1;
  g.setLineDash([10, 8]);
  g.beginPath(); g.moveTo(1010, 250); g.lineTo(1600, 250); g.stroke();
  g.beginPath(); g.moveTo(1210, 60); g.lineTo(1210, 520); g.stroke();
  g.setLineDash([]);
  // stencilled callout text in the blueprint
  g.save();
  g.fillStyle = 'rgba(123,198,214,.16)';
  g.font = '600 20px "Avenir Next","Helvetica Neue",sans-serif';
  g.textAlign = 'left';
  g.fillText('DRG-04 / SERPENT CLASS', 1028, 260);
  g.font = '500 11px "Avenir Next","Helvetica Neue",sans-serif';
  g.fillText('CLOCKWORK DRIVE · 6:1', 1028, 278);
  g.restore();

  // floor haze
  const floor = g.createLinearGradient(0, 640, 0, H);
  floor.addColorStop(0, 'rgba(0,0,0,0)');
  floor.addColorStop(.7, 'rgba(0,0,0,.52)');
  floor.addColorStop(1, 'rgba(0,0,0,.8)');
  g.fillStyle = floor; g.fillRect(0, 600, W, 300);
  // engine back-glow
  const glow = g.createRadialGradient(CX, 590, 40, CX, 590, 570);
  glow.addColorStop(0, 'rgba(86,177,205,.13)');
  glow.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = glow; g.fillRect(0, 0, W, H);
  // faint vertical stays
  g.strokeStyle = 'rgba(103,125,134,.16)'; g.lineWidth = 5;
  for (const x of [84, 362, 1230, 1516]) {
    g.beginPath(); g.moveTo(x, 40); g.lineTo(x, H - 40); g.stroke();
    g.beginPath(); g.moveTo(x - 12, 80); g.lineTo(x + 12, 80); g.stroke();
    g.beginPath(); g.moveTo(x - 12, H - 80); g.lineTo(x + 12, H - 80); g.stroke();
  }
  // vignette
  const vig = g.createRadialGradient(CX, CY, 250, CX, CY, 940);
  vig.addColorStop(0, 'rgba(0,0,0,0)');
  vig.addColorStop(1, 'rgba(0,0,0,.58)');
  g.fillStyle = vig; g.fillRect(0, 0, W, H);
  // riveted metal frame
  g.fillStyle = '#111a1f'; g.fillRect(0, 0, W, 28); g.fillRect(0, H - 28, W, 28);
  g.fillRect(0, 0, 28, H); g.fillRect(W - 28, 0, 28, H);
  g.strokeStyle = 'rgba(135,157,166,.45)'; g.lineWidth = 2;
  g.strokeRect(30, 30, W - 60, H - 60);
  g.strokeStyle = 'rgba(0,0,0,.75)'; g.lineWidth = 2;
  g.strokeRect(36, 36, W - 72, H - 72);
  for (let x = 50; x < W - 40; x += 52) {
    for (const y of [14, H - 14]) {
      g.fillStyle = '#2e3c42'; g.beginPath(); g.arc(x, y, 5.5, 0, TAU); g.fill();
      g.fillStyle = 'rgba(198,213,218,.4)'; g.beginPath(); g.arc(x - 1.5, y - 1.5, 1.6, 0, TAU); g.fill();
    }
  }
  for (let y = 48; y < H - 40; y += 52) {
    for (const x of [14, W - 14]) {
      g.fillStyle = '#2e3c42'; g.beginPath(); g.arc(x, y, 5.5, 0, TAU); g.fill();
      g.fillStyle = 'rgba(198,213,218,.4)'; g.beginPath(); g.arc(x - 1.5, y - 1.5, 1.6, 0, TAU); g.fill();
    }
  }
  // brass corner brackets
  for (const [x, y, sx, sy] of [[0, 0, 1, 1], [W, 0, -1, 1], [0, H, 1, -1], [W, H, -1, -1]]) {
    g.save(); g.translate(x, y); g.scale(sx, sy);
    g.fillStyle = MECH.brassDark;
    g.beginPath(); g.moveTo(0, 0); g.lineTo(150, 0); g.lineTo(150, 22); g.lineTo(56, 22);
    g.lineTo(56, 56); g.lineTo(38, 56); g.lineTo(38, 150); g.lineTo(0, 150); g.closePath(); g.fill();
    g.strokeStyle = MECH.brass; g.lineWidth = 2.5;
    g.beginPath(); g.moveTo(9, 9); g.lineTo(141, 9); g.lineTo(141, 27); g.stroke();
    g.beginPath(); g.moveTo(9, 9); g.lineTo(9, 141); g.stroke();
    g.fillStyle = MECH.brassLight;
    for (const [bx, by] of [[30, 30], [90, 14], [14, 90], [126, 14], [14, 126]]) {
      g.beginPath(); g.arc(bx, by, 4.4, 0, TAU); g.fill();
      g.fillStyle = 'rgba(30,20,8,.5)'; g.beginPath(); g.arc(bx + 1.2, by + 1.2, 1.6, 0, TAU); g.fill();
      g.fillStyle = MECH.brassLight;
    }
    g.restore();
  }
  // steam layer
  const st = document.createElement('canvas'); st.width = 1400; st.height = 420;
  const sg = st.getContext('2d');
  sg.filter = 'blur(24px)';
  const sr = rnd(119);
  for (let i = 0; i < 38; i++) {
    const x = sr() * 1400, y = 420 * (.3 + sr() * .6), rx = 80 + sr() * 190, ry = 26 + sr() * 80;
    sg.fillStyle = `rgba(178,196,200,${.04 + sr() * .11})`;
    sg.beginPath(); sg.ellipse(x, y, rx, ry, 0, 0, TAU); sg.fill();
  }
  MECH.steam = st;
  MECH.bg = bg;
}

function drawMechLabel(g) {
  const lx = 78, ly = 62, lw = 494, lh = 80;
  g.save();
  g.fillStyle = 'rgba(0,0,0,.48)'; g.fillRect(lx + 6, ly + 7, lw, lh);
  g.fillStyle = '#121c22'; g.fillRect(lx, ly, lw, lh);
  g.strokeStyle = MECH.brass; g.lineWidth = 3; g.strokeRect(lx + .5, ly + .5, lw - 1, lh - 1);
  g.strokeStyle = 'rgba(224,180,108,.26)'; g.lineWidth = 1; g.strokeRect(lx + 7, ly + 7, lw - 14, lh - 14);
  for (const [bx, by] of [[lx + 12, ly + 12], [lx + lw - 12, ly + 12], [lx + 12, ly + lh - 12], [lx + lw - 12, ly + lh - 12]]) {
    g.fillStyle = MECH.brass; g.beginPath(); g.arc(bx, by, 3.4, 0, TAU); g.fill();
    g.fillStyle = 'rgba(20,16,10,.6)'; g.beginPath(); g.arc(bx + 1, by + 1, 1.2, 0, TAU); g.fill();
  }
  mechGear(g, lx + 44, ly + 40, 20, 12, .18, { body: MECH.steelDark, rim: MECH.brass, glow: MECH.cyan, hub: MECH.brassDark });
  g.fillStyle = MECH.steelLight;
  g.font = '600 25px "Songti SC","STSong",serif';
  g.textAlign = 'left'; g.textBaseline = 'alphabetic';
  g.fillText('肆 · 机械龙', lx + 78, ly + 40);
  g.fillStyle = 'rgba(155,180,190,.62)';
  g.font = '500 10px "Avenir Next","Helvetica Neue",sans-serif';
  g.fillText('P R O C E D U R A L   M E C H A N I C A L   D R A G O N   ·   0 4 / 0 6', lx + 80, ly + 60);
  g.restore();
}

function drawMech(g, rig, t, lt, showLabel = true) {
  if (!MECH.bg) prepareMech();
  g.drawImage(MECH.bg, 0, 0);

  // big background gears, turning in the dark
  mechGear(g, 226, 268, 160, 22, t * .14, {
    body: 'rgba(25,38,46,.74)', rim: 'rgba(154,123,74,.55)', hole: 'rgba(7,12,15,.9)',
    hub: 'rgba(12,20,24,.9)', glow: 'rgba(111,231,255,.5)', alpha: .55, split: true
  });
  mechGear(g, 1436, 322, 182, 24, -t * .11 + .3, {
    body: 'rgba(28,42,50,.7)', rim: 'rgba(154,123,74,.48)', hole: 'rgba(7,12,15,.9)',
    hub: 'rgba(11,18,22,.9)', glow: 'rgba(111,231,255,.4)', alpha: .5, split: true
  });
  mechGear(g, 1328, 768, 112, 18, t * .17, {
    body: 'rgba(25,37,44,.65)', rim: 'rgba(124,104,68,.42)', hole: 'rgba(7,12,15,.88)',
    hub: 'rgba(10,16,20,.9)', glow: 'rgba(111,231,255,.35)', alpha: .45, split: true
  });
  mechGear(g, 156, 756, 92, 16, -t * .19, {
    body: 'rgba(25,37,44,.6)', rim: 'rgba(124,104,68,.4)', hole: 'rgba(7,12,15,.88)',
    hub: 'rgba(10,16,20,.9)', glow: 'rgba(111,231,255,.32)', alpha: .42, split: true
  });

  // steam behind the dragon
  if (MECH.steam) {
    g.save();
    g.globalAlpha = .65;
    g.drawImage(MECH.steam, -160 + Math.sin(t * .17) * 50, 515);
    g.globalAlpha = .4;
    g.drawImage(MECH.steam, 260 - Math.sin(t * .13 + 1) * 40, 575);
    g.restore();
  }

  // floor sparks
  const r = rnd(93);
  for (let i = 0; i < 26; i++) {
    const bx = r() * W, by = 690 + r() * 180, speed = 8 + r() * 24;
    const x = mod(bx + Math.sin(t * .5 + i) * 20, W);
    const y = by - mod(t * speed + r() * 200, 200);
    const a = .15 + .3 * (0.5 + 0.5 * Math.sin(t * 3 + i));
    g.fillStyle = i % 3 === 0 ? `rgba(111,231,255,${a})` : `rgba(255,155,74,${a})`;
    g.beginPath(); g.arc(x, y, .8 + r() * 1.4, 0, TAU); g.fill();
  }

  g.save();
  mechDragon(g, rig, t);
  g.restore();
  if (showLabel) drawMechLabel(g);
}
