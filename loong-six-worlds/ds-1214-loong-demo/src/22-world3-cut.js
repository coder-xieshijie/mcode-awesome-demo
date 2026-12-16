/* =====================================================================
   ㊂ 北方剪纸 — red paper and cream voids only. No gradients, no
   outlines, no shadows. The body is jointed at visible cut slits and the
   whole world advances in hard 12 fps steps.
   ===================================================================== */
const CUT = {
  red: '#b32920',
  paper: '#f2e7d1',
  bg: null,
  layer: null,
  lctx: null
};

/* ---------- tiny cut-paper helpers (fills only) ---------------------- */
function cutBegin(g) {
  g.globalCompositeOperation = 'destination-out';
}
function cutEnd(g) {
  g.globalCompositeOperation = 'source-over';
}
function cutLeaf(g, x, y, angle, len, wid) {
  g.save();
  g.translate(x, y); g.rotate(angle);
  g.beginPath();
  g.moveTo(-len / 2, 0);
  g.quadraticCurveTo(-len * .12, -wid * .62, len / 2, 0);
  g.quadraticCurveTo(-len * .12, wid * .62, -len / 2, 0);
  g.closePath(); g.fill();
  g.restore();
}
function cutDot(g, x, y, r) {
  g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill();
}
function cutQuad(g, a, b, c, d) {
  g.beginPath();
  g.moveTo(a.x, a.y); g.lineTo(b.x, b.y); g.lineTo(c.x, c.y); g.lineTo(d.x, d.y);
  g.closePath(); g.fill();
}

/* ---------- static window-paper sheet --------------------------------- */
function cutRosetteBase(g, cx, cy, r) {
  g.fillStyle = CUT.red;
  g.beginPath(); g.arc(cx, cy, r * .72, 0, TAU); g.fill();
  for (let i = 0; i < 8; i++) {
    const a = i / 8 * TAU;
    g.beginPath(); g.arc(cx + Math.cos(a) * r * .71, cy + Math.sin(a) * r * .71, r * .34, 0, TAU); g.fill();
  }
}
function cutRosetteVoids(g, cx, cy, r) {
  cutBegin(g);
  g.fillStyle = '#000';
  cutDot(g, cx, cy, r * .31);
  for (let i = 0; i < 8; i++) {
    const a = i / 8 * TAU + Math.PI / 8;
    const x = cx + Math.cos(a) * r * .58, y = cy + Math.sin(a) * r * .58;
    cutLeaf(g, x, y, a, r * .36, r * .18);
  }
  cutEnd(g);
}
function cutRosetteIslands(g, cx, cy, r) {
  g.fillStyle = CUT.red;
  g.beginPath(); g.arc(cx, cy, r * .11, 0, TAU); g.fill();
}

function prepareCut() {
  const layer = document.createElement('canvas');
  layer.width = W; layer.height = H;
  const red = layer.getContext('2d');

  // ---------- border: red paper band, cut into a border lace ----------
  red.fillStyle = CUT.red;
  red.fillRect(0, 0, W, 25);
  red.fillRect(0, H - 25, W, 25);
  red.fillRect(0, 0, 25, H);
  red.fillRect(W - 25, 0, 25, H);
  // thin inner red frame
  red.fillRect(45, 45, W - 90, 3);
  red.fillRect(45, H - 48, W - 90, 3);
  red.fillRect(45, 45, 3, H - 90);
  red.fillRect(W - 48, 45, 3, H - 90);

  // corner rosettes
  const rosettes = [[140, H - 138, 62], [W - 154, H - 148, 44]];
  for (const [cx, cy, r] of rosettes) cutRosetteBase(red, cx, cy, r);

  // ---------- central window-flower medallion --------------------------
  const mc = { x: 800, y: 438, r: 100 };
  red.fillStyle = CUT.red;
  red.beginPath(); red.arc(mc.x, mc.y, mc.r * .78, 0, TAU); red.fill();
  const petals = 14;
  for (let i = 0; i < petals; i++) {
    const a = i / petals * TAU;
    red.beginPath();
    red.arc(mc.x + Math.cos(a) * mc.r * .79, mc.y + Math.sin(a) * mc.r * .79, mc.r * .25, 0, TAU);
    red.fill();
  }

  // ---------- cut border lace -----------------------------------------
  cutBegin(red);
  red.fillStyle = '#000';
  for (let x = 44; x < W - 44; x += 42) {
    cutLeaf(red, x, 12, 0, 13, 5.5);
    cutLeaf(red, x + 16, H - 12, 0, 13, 5.5);
  }
  for (let y = 52; y < H - 52; y += 42) {
    cutLeaf(red, 12, y, Math.PI / 2, 13, 5.5);
    cutLeaf(red, W - 12, y + 16, Math.PI / 2, 13, 5.5);
  }
  // sawtooth edge where the frame meets the window paper
  for (let x = 34; x < W - 34; x += 56) {
    cutQuad(red, { x: x, y: 25 }, { x: x + 28, y: 25 }, { x: x + 14, y: 37 }, { x: x + 14, y: 37 });
    cutQuad(red, { x: x + 14, y: H - 25 }, { x: x + 42, y: H - 25 }, { x: x + 28, y: H - 37 }, { x: x + 28, y: H - 37 });
  }
  for (let y = 45; y < H - 45; y += 56) {
    cutQuad(red, { x: 25, y: y }, { x: 25, y: y + 28 }, { x: 37, y: y + 14 }, { x: 37, y: y + 14 });
    cutQuad(red, { x: W - 25, y: y + 14 }, { x: W - 25, y: y + 42 }, { x: W - 37, y: y + 28 }, { x: W - 37, y: y + 28 });
  }
  cutEnd(red);

  // rosette lace
  for (const [cx, cy, r] of rosettes) cutRosetteVoids(red, cx, cy, r);

  // ---------- cut the medallion --------------------------------------
  cutBegin(red);
  red.fillStyle = '#000';
  cutDot(red, mc.x, mc.y, mc.r * .54);
  for (let i = 0; i < petals; i++) {
    const a = i / petals * TAU + Math.PI / petals;
    cutLeaf(red, mc.x + Math.cos(a) * mc.r * .63, mc.y + Math.sin(a) * mc.r * .63, a, mc.r * .31, mc.r * .16);
  }
  for (let i = 0; i < petals; i++) {
    const a = i / petals * TAU;
    cutDot(red, mc.x + Math.cos(a) * mc.r * .95, mc.y + Math.sin(a) * mc.r * .95, mc.r * .055);
  }
  cutEnd(red);

  // ---------- positive islands inside the void ------------------------
  red.fillStyle = CUT.red;
  for (const [cx, cy, r] of rosettes) cutRosetteIslands(red, cx, cy, r);
  red.save();
  red.translate(mc.x, mc.y + 2);
  red.textAlign = 'center'; red.textBaseline = 'middle';
  red.font = '900 94px "Songti SC","STSong","Songti TC",serif';
  red.fillText('龙', 0, 3);
  red.restore();
  // a ring of small red dots between the petal voids
  for (let i = 0; i < petals; i++) {
    const a = (i + .5) / petals * TAU;
    red.beginPath();
    red.arc(mc.x + Math.cos(a) * mc.r * .80, mc.y + Math.sin(a) * mc.r * .80, mc.r * .026, 0, TAU);
    red.fill();
  }

  // ---------- mount the cut sheet on cream window paper ---------------
  const bg = document.createElement('canvas');
  bg.width = W; bg.height = H;
  const g = bg.getContext('2d');
  g.fillStyle = CUT.paper; g.fillRect(0, 0, W, H);
  g.drawImage(layer, 0, 0);
  CUT.bg = bg;

  CUT.layer = document.createElement('canvas');
  CUT.layer.width = W; CUT.layer.height = H;
  CUT.lctx = CUT.layer.getContext('2d');
}

function drawCutLabel(g) {
  const x = 54, y = 48, w = 418, h = 86;
  g.save();
  // an opaque window-paper slip around the red paper label
  g.fillStyle = CUT.paper; g.fillRect(x, y, w, h);
  g.fillStyle = CUT.red;
  g.fillRect(x, y, w, 3); g.fillRect(x, y + h - 3, w, 3);
  g.fillRect(x, y, 3, h); g.fillRect(x + w - 3, y, 3, h);
  const plate = { x: 66, y: 59, w: 394, h: 61 };
  g.fillStyle = CUT.red;
  g.beginPath();
  g.moveTo(plate.x + 10, plate.y); g.lineTo(plate.x + plate.w - 10, plate.y);
  g.lineTo(plate.x + plate.w, plate.y + 10); g.lineTo(plate.x + plate.w, plate.y + plate.h - 10);
  g.lineTo(plate.x + plate.w - 10, plate.y + plate.h); g.lineTo(plate.x + 10, plate.y + plate.h);
  g.lineTo(plate.x, plate.y + plate.h - 10); g.lineTo(plate.x, plate.y + 10);
  g.closePath(); g.fill();
  // cream "cut" letters in the red paper
  g.fillStyle = CUT.paper;
  g.textAlign = 'left'; g.textBaseline = 'alphabetic';
  g.font = '600 25px "Songti SC","STSong",serif';
  g.fillText('叁 · 北方剪纸', plate.x + 20, plate.y + 34);
  g.font = '500 10px "Avenir Next","Helvetica Neue",sans-serif';
  g.fillText('N O R T H E R N   P A P E R - C U T   ·   0 3 / 0 6', plate.x + 21, plate.y + 51);
  // a couple of little cut-away corners on the slip
  g.fillStyle = CUT.paper;
  g.beginPath(); g.moveTo(x, y); g.lineTo(x + 14, y); g.lineTo(x, y + 14); g.closePath(); g.fill();
  g.beginPath(); g.moveTo(x + w, y + h); g.lineTo(x + w - 14, y + h); g.lineTo(x + w, y + h - 14); g.closePath(); g.fill();
  g.restore();
}

/* ---------- the paper dragon ------------------------------------------ */
function cutLegBase(g, leg) {
  const s = leg.scale;
  g.fillStyle = CUT.red;
  taperStroke(g, [leg.shoulder, leg.elbow], CUT.red, 32 * s, 22 * s, 'capsule');
  taperStroke(g, [leg.elbow, leg.wrist], CUT.red, 22 * s, 14 * s, 'capsule');
  taperStroke(g, [leg.wrist, leg.palm], CUT.red, 14 * s, 12 * s, 'capsule');
  // a leaf of flame at the elbow
  const el = leg.elbow, f = leg.f, d = leg.d;
  const tip = { x: el.x - f.x * 40 * s + d.x * 5 * s, y: el.y - f.y * 40 * s + d.y * 5 * s };
  g.beginPath();
  g.moveTo(el.x + f.x * 10 * s + d.x * 7 * s, el.y + f.y * 10 * s + d.y * 7 * s);
  g.quadraticCurveTo(el.x - f.x * 24 * s + d.x * 18 * s, el.y - f.y * 24 * s + d.y * 18 * s, tip.x, tip.y);
  g.quadraticCurveTo(el.x - f.x * 15 * s - d.x * 2 * s, el.y - f.y * 15 * s - d.y * 2 * s, el.x - d.x * 9 * s, el.y - d.y * 9 * s);
  g.closePath(); g.fill();
  for (const c of leg.claws) drawClaw(g, c, CUT.red, 13 * s, 'fill');
}

function cutHeadBase(g, rig) {
  const h = rig.head;
  g.save();
  g.translate(h.x, h.y);
  g.rotate(h.a);
  g.scale(h.s, h.s);
  g.fillStyle = CUT.red;
  // antlers
  for (const b of rig.antlersFar) taperStroke(g, b.pts, CUT.red, b.w * 1.07, b.w * .36, 'capsule');
  // beard
  for (const b of rig.beard) taperStroke(g, b, CUT.red, 7.5, 1.5, 'capsule');
  // lower jaw
  fillPoly(g, HEAD_GEOM.lower, CUT.red);
  // upper head
  fillPoly(g, HEAD_GEOM.upper, CUT.red);
  fillPoly(g, HEAD_GEOM.ear, CUT.red);
  for (const b of rig.antlers) taperStroke(g, b.pts, CUT.red, b.w, b.w * .34, 'capsule');
  // nose
  g.beginPath();
  g.ellipse(HEAD_GEOM.nose.x, HEAD_GEOM.nose.y, HEAD_GEOM.nose.rx, HEAD_GEOM.nose.ry, -0.2, 0, TAU);
  g.fill();
  // long paper barbels
  for (const w of rig.whiskers) taperStroke(g, w.pts, CUT.red, 5.0, 1.35, 'capsule');
  g.restore();
}

function cutDragonLayer(g, rig, t) {
  g.save();
  g.globalCompositeOperation = 'source-over';
  g.fillStyle = CUT.red;

  // back paper pieces
  for (const leg of rig.legs) if (leg.back) cutLegBase(g, leg);
  for (const tuft of rig.tail) {
    taperStroke(g, tuft.pts, CUT.red, tuft.w * 2.35, tuft.w * .35, 'capsule');
  }
  for (const s of rig.spines) {
    fillPoly(g, [s.a, s.tip, s.b], CUT.red);
  }
  for (const tuft of rig.mane) {
    g.fillStyle = CUT.red;
    g.fill(manePath(tuft));
  }
  fillBody(g, rig, CUT.red, 0);
  // near limbs
  for (const leg of rig.legs) if (!leg.back) cutLegBase(g, leg);
  // head
  cutHeadBase(g, rig);

  // ---------- cut the joints ------------------------------------------
  cutBegin(g);
  g.fillStyle = '#000';
  for (let j = 2; j <= 46; j += 4) {
    const n = rig.nodes[j];
    const bridge = (Math.floor((j - 2) / 4) % 2 === 0) ? -1 : 1; // -1 = belly, +1 = back
    const a = bridge < 0 ? 1.12 : -1.12;
    const b = bridge < 0 ? -0.56 : 0.56;
    const p1 = { x: n.x + n.ux * n.r * a, y: n.y + n.uy * n.r * a };
    const p2 = { x: n.x + n.ux * n.r * b, y: n.y + n.uy * n.r * b };
    const tw = 1.7;
    cutQuad(g,
      { x: p1.x - n.tx * tw, y: p1.y - n.ty * tw },
      { x: p1.x + n.tx * tw, y: p1.y + n.ty * tw },
      { x: p2.x + n.tx * tw, y: p2.y + n.ty * tw },
      { x: p2.x - n.tx * tw, y: p2.y - n.ty * tw });
    // pivot hole in the remaining paper tab
    cutDot(g, n.x + n.ux * n.r * bridge * 0.82, n.y + n.uy * n.r * bridge * 0.82, 4.6);
  }

  // ---------- scale leaves --------------------------------------------
  for (let j = 4; j <= 44; j += 4) {
    const n = rig.nodes[j];
    const ang = Math.atan2(n.ty, n.tx);
    const len = Math.min(35, n.r * .76);
    const wid = Math.min(11, n.r * .24);
    cutLeaf(g, n.x - n.tx * 7 + n.ux * n.r * .20, n.y - n.ty * 7 + n.uy * n.r * .20, ang, len, wid);
    cutLeaf(g, n.x + n.tx * 7 - n.ux * n.r * .28, n.y + n.ty * 7 - n.uy * n.r * .28, ang, len * .74, wid * .75);
  }

  // ---------- limb joints ---------------------------------------------
  for (const leg of rig.legs) {
    const s = leg.scale;
    cutDot(g, leg.elbow.x, leg.elbow.y, 7.2 * s);
    cutDot(g, leg.wrist.x, leg.wrist.y, 4.6 * s);
  }
  // claws: a vein in each
  for (const leg of rig.legs) {
    for (const c of leg.claws) {
      const mx = (c[0].x + c[1].x) / 2, my = (c[0].y + c[1].y) / 2;
      cutLeaf(g, mx, my, Math.atan2(c[2].y - c[0].y, c[2].x - c[0].x), 15 * leg.scale, 4.2 * leg.scale);
    }
  }

  // ---------- mane / tail cut veins -----------------------------------
  for (const tuft of rig.mane) {
    const root = { x: (tuft.rootA.x + tuft.rootB.x) / 2, y: (tuft.rootA.y + tuft.rootB.y) / 2 };
    taperStroke(g, [root, tuft.ctrl1, tuft.ctrl2, tuft.tip], '#000', 3.6, .5, 'capsule');
  }
  for (const tuft of rig.tail) {
    if (tuft.w > 3.6) {
      const pts = tuft.pts.slice(1, 6);
      taperStroke(g, pts, '#000', 2.6, .3, 'capsule');
    }
  }

  // ---------- head voids ----------------------------------------------
  const h = rig.head;
  g.save();
  g.translate(h.x, h.y);
  g.rotate(h.a);
  g.scale(h.s, h.s);
  // eye
  g.save();
  g.translate(HEAD_GEOM.eye.x, HEAD_GEOM.eye.y); g.rotate(-0.18);
  g.beginPath(); g.ellipse(0, 0, 13, 8.5, 0, 0, TAU); g.fill();
  g.restore();
  // nostril, cheek, brow and jaw hinge
  cutLeaf(g, 183, -14, 0.1, 12, 4.8);
  cutLeaf(g, 42, -18, Math.atan2(.2, 1), 26, 8);
  cutLeaf(g, 84, -43, -0.25, 26, 7);
  cutLeaf(g, 110, 24, 0.15, 24, 6);
  cutDot(g, 61, -3.5, 7.6);
  g.restore();

  // ---------- positive paper islands ----------------------------------
  cutEnd(g);
  g.fillStyle = CUT.red;
  // pupil
  g.save();
  g.translate(h.x, h.y); g.rotate(h.a); g.scale(h.s, h.s);
  g.beginPath(); g.ellipse(HEAD_GEOM.eye.x + 1.8, HEAD_GEOM.eye.y + .4, 6.6, 7.2, -0.1, 0, TAU); g.fill();
  // fangs
  for (const f of HEAD_GEOM.fangsUpper) {
    fillPoly(g, [
      { x: f.x - f.w / 2, y: f.y }, { x: f.x + f.w / 2, y: f.y - 1 }, { x: f.x + .5, y: f.y + f.h }
    ], CUT.red);
  }
  for (const f of HEAD_GEOM.fangsLower) {
    fillPoly(g, [
      { x: f.x - f.w / 2, y: f.y }, { x: f.x + f.w / 2, y: f.y - 2 }, { x: f.x + .5, y: f.y - f.h }
    ], CUT.red);
  }
  // hinge pin
  cutEnd(g);
  g.beginPath(); g.arc(61, -3.5, 3.0, 0, TAU); g.fill();
  // a tiny cut glint in the pupil
  cutBegin(g);
  cutDot(g, HEAD_GEOM.eye.x - 1.2, HEAD_GEOM.eye.y - 1.8, 1.7);
  cutEnd(g);
  g.restore();

  // red paper studs inside alternating scale leaves
  for (let j = 4; j <= 44; j += 8) {
    const n = rig.nodes[j];
    cutEnd(g);
    g.beginPath();
    g.arc(n.x - n.tx * 7 + n.ux * n.r * .20, n.y - n.ty * 7 + n.uy * n.r * .20, Math.min(4.2, n.r * .085), 0, TAU);
    g.fillStyle = CUT.red; g.fill();
  }

  // ---------- a few red paper islands inside the body plaques ----------
  // (small dots cut above are deliberately left empty except the studs)
  g.restore();
  cutEnd(g);
}

function drawCut(g, rig, t, lt, showLabel = true) {
  if (!CUT.bg) prepareCut();
  g.drawImage(CUT.bg, 0, 0);
  const layer = CUT.lctx;
  layer.setTransform(1, 0, 0, 1, 0, 0);
  layer.globalCompositeOperation = 'source-over';
  layer.clearRect(0, 0, W, H);
  cutDragonLayer(layer, rig, t);
  layer.globalCompositeOperation = 'source-over';
  g.drawImage(CUT.layer, 0, 0);
  if (showLabel) drawCutLabel(g);
}
