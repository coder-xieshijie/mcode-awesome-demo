/* =====================================================================
   ㊀ 汉画像石拓片 — ink-black relief on a grainy paper rubbing
   ===================================================================== */
const HAN = {
  paper: '#d8c8a9',
  paperLight: '#e4d6bb',
  paperDeep: '#c6b18a',
  ink: '#1a150f',
  inkSoft: '#32281d',
  red: '#8e2f24',
  bg: null
};

function hanRoughBand(g, x, y, w, h, horizontal, seed) {
  const r = rnd(seed);
  g.fillStyle = HAN.ink;
  g.beginPath();
  if (horizontal) {
    g.moveTo(x, y + r() * 3);
    for (let i = 0; i <= 40; i++) {
      g.lineTo(x + (w * i) / 40, y + r() * 3 - 1.5);
    }
    g.lineTo(x + w, y + h + r() * 3 - 1.5);
    for (let i = 40; i >= 0; i--) {
      g.lineTo(x + (w * i) / 40, y + h + r() * 4 - 2);
    }
  } else {
    g.moveTo(x + r() * 3, y);
    for (let i = 0; i <= 30; i++) g.lineTo(x + r() * 3 - 1.5, y + (h * i) / 30);
    g.lineTo(x + w + r() * 3 - 1.5, y + h);
    for (let i = 30; i >= 0; i--) g.lineTo(x + w + r() * 4 - 2, y + (h * i) / 30);
  }
  g.closePath();
  g.fill();
}

function prepareHan() {
  const bg = document.createElement('canvas');
  bg.width = W; bg.height = H;
  const g = bg.getContext('2d');
  const r = rnd(117);

  // --- paper sheet -----------------------------------------------------
  const base = g.createLinearGradient(0, 0, W, H);
  base.addColorStop(0, '#decfb2');
  base.addColorStop(0.42, '#d9caab');
  base.addColorStop(1, '#c8b38d');
  g.fillStyle = base;
  g.fillRect(0, 0, W, H);

  // Large damp stains, like a newly lifted rubbing.
  for (let i = 0; i < 46; i++) {
    const x = r() * W, y = r() * H, rx = 80 + r() * 330, ry = 40 + r() * 170;
    g.save();
    g.translate(x, y);
    g.rotate((r() - 0.5) * 0.7);
    g.fillStyle = r() > 0.45 ? `rgba(112,87,52,${0.018 + r() * 0.034})` : `rgba(255,248,225,${0.025 + r() * 0.05})`;
    g.beginPath(); g.ellipse(0, 0, rx, ry, 0, 0, TAU); g.fill();
    g.restore();
  }
  // Fine fibres and grit.
  for (let i = 0; i < 9200; i++) {
    const x = r() * W, y = r() * H, len = 1 + r() * 5;
    g.strokeStyle = `rgba(${70 + r() * 35},${55 + r() * 28},${34 + r() * 20},${0.025 + r() * 0.08})`;
    g.lineWidth = 0.5 + r() * 0.8;
    const a = r() * TAU;
    g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * len, y + Math.sin(a) * len); g.stroke();
  }
  for (let i = 0; i < 2500; i++) {
    g.fillStyle = `rgba(63,46,25,${0.02 + r() * 0.035})`;
    const s = r() * 1.8 + 0.4;
    g.fillRect(r() * W, r() * H, s, s);
  }
  // Fold lines and hairline cracks.
  for (let i = 0; i < 7; i++) {
    const x = 160 + r() * (W - 320), y = 120 + r() * (H - 240);
    g.strokeStyle = `rgba(92,69,44,${0.07 + r() * 0.08})`;
    g.lineWidth = 0.8 + r() * 0.8;
    g.beginPath(); g.moveTo(x, y);
    let px = x, py = y;
    for (let k = 0; k < 6; k++) {
      px += (r() - 0.5) * 46 + 14; py += (r() - 0.5) * 26 + 6;
      g.lineTo(px, py);
    }
    g.stroke();
  }
  // Faint vertical and horizontal stone-slab joints.
  g.strokeStyle = 'rgba(91,68,44,.10)'; g.lineWidth = 2;
  g.beginPath(); g.moveTo(0, 474); g.bezierCurveTo(470, 469, 1100, 478, W, 471); g.stroke();
  g.beginPath(); g.moveTo(542, 0); g.lineTo(544, H); g.stroke();
  g.beginPath(); g.moveTo(1118, 0); g.lineTo(1114, H); g.stroke();

  // --- low relief in the background -----------------------------------
  // A sun-disc: dark stone with a white, almost calligraphic swirl.
  const sx = 1374, sy = 158, sr = 67;
  g.fillStyle = 'rgba(26,21,15,.9)';
  g.beginPath(); g.arc(sx, sy, sr, 0, TAU); g.fill();
  g.strokeStyle = HAN.ink; g.lineWidth = 4;
  g.beginPath(); g.arc(sx, sy, sr + 11, 0, TAU); g.stroke();
  g.strokeStyle = 'rgba(216,200,169,.8)'; g.lineWidth = 2.2;
  for (let i = 0; i < 4; i++) {
    g.beginPath();
    g.arc(sx - 8 + i * 10, sy - 4 + (i % 2) * 7, 11 - i * 1.5, -2.8, 1.9);
    g.stroke();
  }
  g.beginPath(); g.moveTo(sx - 33, sy + 2); g.bezierCurveTo(sx - 10, sy - 35, sx + 22, sy - 32, sx + 36, sy + 3); g.stroke();
  // Sun rays as chiselled little wedges.
  g.fillStyle = HAN.ink;
  for (let i = 0; i < 16; i++) {
    const a = i / 16 * TAU + 0.08;
    const r1 = sr + 20, r2 = sr + 29 + (i % 3) * 3;
    g.save(); g.translate(sx, sy); g.rotate(a);
    g.beginPath(); g.moveTo(r1, -3); g.lineTo(r2, 0); g.lineTo(r1, 3); g.closePath(); g.fill();
    g.restore();
  }

  // Distant mountains, drawn as raised paper islands with a carved
  // ink contour rather than solid black so the dragon stays readable.
  const mountain = (x0, baseY, peaks, seed) => {
    const rr = rnd(seed);
    g.beginPath();
    g.moveTo(x0, baseY);
    for (const [px, py] of peaks) {
      const top = { x: x0 + px, y: baseY - py };
      g.quadraticCurveTo(x0 + px - 48, baseY - py * 0.42, top.x, top.y);
      g.quadraticCurveTo(x0 + px + 55, baseY - py * 0.36, x0 + px + 100, baseY);
    }
    g.lineTo(x0, baseY); g.closePath();
    g.fillStyle = 'rgba(224,211,185,.42)'; g.fill();
    g.strokeStyle = 'rgba(40,31,21,.65)'; g.lineWidth = 3.2; g.stroke();
    for (let k = 0; k < 6; k++) {
      const px = x0 + 50 + rr() * 250, py = baseY - 20 - rr() * 100;
      g.strokeStyle = 'rgba(40,31,21,.22)'; g.lineWidth = 1.4;
      g.beginPath(); g.moveTo(px, py + 26); g.quadraticCurveTo(px + 12, py + 4, px + 22, py - 4); g.stroke();
    }
  };
  mountain(30, 805, [[50, 138], [170, 204], [286, 124], [398, 176]], 21);
  mountain(1150, 812, [[38, 122], [150, 176], [272, 208], [392, 146]], 22);

  // A far pavilion roof and a flag: two small, unmistakable Han motifs.
  g.save();
  g.translate(226, 640);
  g.fillStyle = 'rgba(26,21,15,.82)';
  g.beginPath(); g.moveTo(-91, 0); g.quadraticCurveTo(-50, -24, -29, -48);
  g.lineTo(31, -48); g.quadraticCurveTo(53, -24, 92, 0); g.lineTo(67, 7); g.lineTo(-67, 7); g.closePath(); g.fill();
  g.fillRect(-45, 7, 9, 73); g.fillRect(36, 7, 9, 73);
  g.fillStyle = HAN.ink;
  g.beginPath(); g.moveTo(-29, -48); g.lineTo(0, -66); g.lineTo(31, -48); g.closePath(); g.fill();
  g.strokeStyle = 'rgba(216,200,169,.7)'; g.lineWidth = 1.7;
  g.beginPath(); g.moveTo(-52, -8); g.lineTo(52, -8); g.stroke();
  g.restore();
  // A tiny running deer silhouette by the pavilion.
  g.save();
  g.translate(356, 714); g.scale(0.9, 0.9);
  g.fillStyle = 'rgba(26,21,15,.78)';
  g.beginPath();
  g.moveTo(-30, 0); g.lineTo(-18, -8); g.lineTo(3, -11); g.lineTo(28, -14); g.lineTo(34, -28);
  g.lineTo(43, -34); g.lineTo(41, -17); g.lineTo(30, -2); g.lineTo(24, 17); g.lineTo(19, 17);
  g.lineTo(20, 2); g.lineTo(-2, 5); g.lineTo(-21, 23); g.lineTo(-28, 22); g.lineTo(-14, 2);
  g.lineTo(-36, 8); g.lineTo(-47, 3); g.closePath(); g.fill();
  g.strokeStyle = 'rgba(26,21,15,.78)'; g.lineWidth = 2.2;
  g.beginPath(); g.moveTo(37, -28); g.lineTo(38, -48); g.moveTo(38, -44); g.lineTo(48, -50); g.moveTo(38, -38); g.lineTo(48, -40); g.stroke();
  g.restore();

  // Grass / ground stipple under everything.
  g.strokeStyle = 'rgba(26,21,15,.5)'; g.lineWidth = 2;
  g.beginPath();
  for (let x = 20; x < W; x += 42) {
    const yy = 784 + Math.sin(x * 0.011) * 9 + Math.sin(x * 0.03) * 4;
    if (x === 20) g.moveTo(x, yy); else g.lineTo(x, yy);
  }
  g.stroke();
  for (let i = 0; i < 70; i++) {
    const x = 60 + r() * (W - 120), y = 758 + r() * 28;
    g.fillStyle = 'rgba(26,21,15,.26)';
    g.fillRect(x, y, 2 + r() * 3, 2 + r() * 3);
  }

  // --- ink border of the rubbing --------------------------------------
  hanRoughBand(g, 20, 22, W - 40, 15, true, 33);
  hanRoughBand(g, 20, H - 39, W - 40, 15, true, 37);
  hanRoughBand(g, 22, 20, 14, H - 40, false, 41);
  hanRoughBand(g, W - 37, 20, 14, H - 40, false, 43);
  // Carved nails / notches in the border.
  g.fillStyle = 'rgba(216,200,169,.62)';
  for (let x = 62; x < W - 54; x += 58) {
    g.fillRect(x, 27, 18, 3);
    g.fillRect(x + 23, H - 31, 18, 3);
  }
  for (let y = 66; y < H - 58; y += 58) {
    g.fillRect(27, y, 3, 18);
    g.fillRect(W - 31, y + 23, 3, 18);
  }
  // Corner studs, like the ends of a stone slab.
  for (const [x, y] of [[42, 44], [W - 42, 44], [42, H - 46], [W - 42, H - 46]]) {
    g.fillStyle = HAN.ink; g.beginPath(); g.arc(x, y, 19, 0, TAU); g.fill();
    g.strokeStyle = 'rgba(216,200,169,.75)'; g.lineWidth = 2;
    g.beginPath(); g.arc(x, y, 10, 0, TAU); g.stroke();
    g.beginPath(); g.arc(x, y, 3, 0, TAU); g.fillStyle = 'rgba(216,200,169,.8)'; g.fill();
  }
  // A few chipped edges in the ink band.
  for (let i = 0; i < 80; i++) {
    const edge = Math.floor(r() * 4);
    const x = r() * W, y = r() * H;
    g.fillStyle = `rgba(216,200,169,${0.22 + r() * 0.4})`;
    if (edge === 0) g.fillRect(x, 22 + r() * 15, 2 + r() * 7, 2 + r() * 4);
    else if (edge === 1) g.fillRect(x, H - 39 + r() * 15, 2 + r() * 6, 2 + r() * 4);
    else if (edge === 2) g.fillRect(22 + r() * 14, y, 2 + r() * 4, 2 + r() * 7);
    else g.fillRect(W - 37 + r() * 14, y, 2 + r() * 4, 2 + r() * 7);
  }

  // Stamped rubbing marks near the lower right.
  g.fillStyle = 'rgba(142,47,36,.68)';
  g.fillRect(1450, 760, 52, 52);
  g.fillStyle = 'rgba(231,216,185,.9)';
  g.font = '600 20px "Songti SC","STSong",serif';
  g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText('拓', 1476, 787);

  HAN.bg = bg;
}

function drawHanLabel(g) {
  g.save();
  g.fillStyle = 'rgba(216,200,169,.97)'; g.fillRect(56, 44, 420, 92);
  g.strokeStyle = 'rgba(26,21,15,.62)'; g.lineWidth = 1.4; g.strokeRect(56.7, 44.7, 418.6, 90.6);
  g.strokeStyle = 'rgba(26,21,15,.22)'; g.lineWidth = 1; g.strokeRect(61.5, 49.5, 409, 81);
  g.translate(78, 75);
  g.fillStyle = HAN.red;
  g.fillRect(0, 0, 39, 39);
  g.strokeStyle = 'rgba(231,216,185,.9)'; g.lineWidth = 1.4;
  g.strokeRect(4, 4, 31, 31);
  g.fillStyle = 'rgba(231,216,185,.94)';
  g.font = '600 25px "Songti SC","STSong",serif';
  g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText('汉', 19.5, 21);
  g.restore();
  g.save();
  g.fillStyle = HAN.ink;
  g.font = '600 25px "Songti SC","STSong",serif';
  g.textAlign = 'left'; g.textBaseline = 'alphabetic';
  g.fillText('壹 · 汉画像石拓片', 130, 92);
  g.fillStyle = 'rgba(26,21,15,.58)';
  g.font = '500 10px "Avenir Next","Helvetica Neue",sans-serif';
  g.fillText('H A N   S T O N E   R E L I E F   ·   0 1 / 0 6', 131, 112);
  g.restore();
}

/* A drifting cloud-scroll, carved as two thicknesses of ink and paper. */
function hanCloud(g, x, y, s, flip, alpha, t, phase) {
  g.save();
  g.translate(x + Math.sin(t * 0.21 + phase) * 18, y + Math.cos(t * 0.17 + phase) * 5);
  g.scale(s * flip, s);
  g.globalAlpha = alpha;
  g.lineCap = 'round';
  const main = new Path2D();
  main.moveTo(-188, 18);
  main.bezierCurveTo(-128, -40, -68, 54, -10, 2);
  main.bezierCurveTo(35, -40, 86, 30, 124, -2);
  main.bezierCurveTo(154, -26, 184, -22, 204, 5);
  g.strokeStyle = HAN.ink; g.lineWidth = 13; g.stroke(main);
  g.strokeStyle = 'rgba(217,202,170,.92)'; g.lineWidth = 3.2; g.stroke(main);
  // A rolled head to the cloud.
  g.strokeStyle = HAN.ink; g.lineWidth = 8;
  for (let i = 0; i < 3; i++) {
    g.beginPath();
    g.arc(188 - i * 17, -1 + i * 2, 26 - i * 6, Math.PI * 0.2, Math.PI * 1.42);
    g.stroke();
  }
  g.strokeStyle = 'rgba(217,202,170,.82)'; g.lineWidth = 2;
  for (let i = 0; i < 3; i++) {
    g.beginPath();
    g.arc(188 - i * 17, -1 + i * 2, 26 - i * 6, Math.PI * 0.2, Math.PI * 1.42);
    g.stroke();
  }
  // Sparse stipple beneath, intentionally limited.
  g.fillStyle = HAN.ink;
  const r = rnd(91);
  for (let i = 0; i < 10; i++) {
    g.globalAlpha = alpha * (0.22 + r() * 0.24);
    g.beginPath(); g.arc(-120 + r() * 260, 30 + r() * 22, 1.4 + r() * 2.1, 0, TAU); g.fill();
  }
  g.restore();
}

function hanLeg(g, leg, ink, paper, far) {
  const s = leg.scale;
  taperStroke(g, [leg.shoulder, leg.elbow], ink, 30 * s, 21 * s);
  taperStroke(g, [leg.elbow, leg.wrist], ink, 21 * s, 14 * s);
  taperStroke(g, [leg.wrist, leg.palm], ink, 14 * s, 12 * s);
  // Elbow flame, a small sign of a living creature rather than a machine.
  const el = leg.elbow, d = leg.d, f = leg.f;
  g.fillStyle = ink;
  const tip = { x: el.x - f.x * 40 * s + d.x * 6, y: el.y - f.y * 40 * s + d.y * 6 };
  g.beginPath();
  g.moveTo(el.x + f.x * 10 * s, el.y + f.y * 10 * s);
  g.quadraticCurveTo(el.x - f.x * 22 * s + d.x * 8, el.y - f.y * 22 * s + d.y * 8, tip.x, tip.y);
  g.quadraticCurveTo(el.x - f.x * 16 * s - d.x * 10, el.y - f.y * 16 * s - d.y * 10, el.x - d.x * 12, el.y - d.y * 12);
  g.closePath(); g.fill();
  for (const c of leg.claws) drawClaw(g, c, ink, 13 * s, 'fill');
  // Engraved joint arcs.
  g.strokeStyle = paper; g.lineWidth = 2.2 * s;
  g.beginPath(); g.arc(el.x, el.y, 9 * s, 0.25, Math.PI * 1.15); g.stroke();
  g.beginPath(); g.arc(leg.wrist.x, leg.wrist.y, 6 * s, 0.15, Math.PI * 1.05); g.stroke();
  if (!far) {
    g.strokeStyle = 'rgba(216,200,169,.75)'; g.lineWidth = 1.8 * s;
    g.beginPath();
    g.moveTo(leg.shoulder.x, leg.shoulder.y);
    g.lineTo(leg.elbow.x, leg.elbow.y);
    g.stroke();
  }
}

function hanTuft(g, t, ink, paper, vein = true) {
  fillManeTuft(g, t, ink, vein ? paper : null, 2.1);
}

function hanTail(g, rig) {
  for (const tuft of rig.tail) {
    taperStroke(g, tuft.pts, HAN.ink, tuft.w * 2.2, tuft.w * 0.3);
    taperStroke(g, tuft.pts, 'rgba(216,200,169,.82)', 1.6, 0.6);
  }
}

function hanAntler(g, branches, ink, paper) {
  for (const b of branches) {
    taperStroke(g, b.pts, ink, b.w, b.w * 0.35);
  }
  for (const b of branches) {
    taperStroke(g, b.pts, paper, b.w * 0.38, b.w * 0.12);
  }
}

function hanHead(g, rig) {
  const ink = HAN.ink, paper = HAN.paper;
  const head = rig.head;
  g.save();
  g.translate(head.x, head.y);
  g.rotate(head.a);
  g.scale(head.s, head.s);

  // far antler sits behind the skull
  hanAntler(g, rig.antlersFar, 'rgba(26,21,15,.88)', 'rgba(216,200,169,.72)');
  // mane at the nape
  for (const tuft of rig.mane) {
    if (tuft.j <= 3) {
      // these are already in world space, cannot be drawn here
    }
  }
  // beard, tucked under the jaw
  for (const b of rig.beard) {
    taperStroke(g, b, ink, 8, 1.6);
    taperStroke(g, b, 'rgba(216,200,169,.55)', 1.2, 0.3);
  }
  // lower jaw
  fillPoly(g, HEAD_GEOM.lower, ink);
  // mouth cavity: leave the paper showing, just a deep engraved line
  g.strokeStyle = 'rgba(26,21,15,.85)'; g.lineWidth = 3;
  g.beginPath(); g.moveTo(58, -2); g.quadraticCurveTo(96, 3, 128, 3); g.stroke();
  // lower fangs
  for (const f of HEAD_GEOM.fangsLower) {
    g.fillStyle = ink;
    g.beginPath();
    g.moveTo(f.x - f.w / 2, f.y);
    g.lineTo(f.x + f.w / 2, f.y - 2);
    g.lineTo(f.x + 1, f.y - f.h);
    g.closePath(); g.fill();
  }
  // upper head / snout
  fillPoly(g, HEAD_GEOM.upper, ink);
  // ear
  fillPoly(g, HEAD_GEOM.ear, ink);
  // upper fangs
  for (const f of HEAD_GEOM.fangsUpper) {
    g.fillStyle = ink;
    g.beginPath();
    g.moveTo(f.x - f.w / 2, f.y);
    g.lineTo(f.x + f.w / 2, f.y - 1);
    g.lineTo(f.x + 0.5, f.y + f.h);
    g.closePath(); g.fill();
  }
  // nose bulb
  g.fillStyle = ink;
  g.beginPath(); g.ellipse(HEAD_GEOM.nose.x, HEAD_GEOM.nose.y, HEAD_GEOM.nose.rx, HEAD_GEOM.nose.ry, -0.2, 0, TAU); g.fill();

  // Engraved facial lines.
  g.lineCap = 'round'; g.lineJoin = 'round';
  g.strokeStyle = paper; g.lineWidth = 2.5;
  // cheek swirl
  g.beginPath(); g.arc(42, -15, 18, -1.9, 0.7); g.stroke();
  g.beginPath(); g.arc(45, -18, 27, -2.2, 0.15); g.stroke();
  // muzzle contour
  g.beginPath(); g.moveTo(111, -12); g.quadraticCurveTo(148, -9, 177, -5); g.stroke();
  // nostril
  g.fillStyle = paper;
  g.beginPath(); g.ellipse(184, -13, 4.6, 2.4, -0.3, 0, TAU); g.fill();
  // jaw line
  g.lineWidth = 2;
  g.beginPath(); g.moveTo(66, 22); g.quadraticCurveTo(118, 31, 158, 28); g.stroke();
  // brow
  g.lineWidth = 3.2;
  g.beginPath(); g.moveTo(33, -45); g.quadraticCurveTo(51, -56, 76, -49); g.stroke();
  // forehead cracks / scale crest
  g.lineWidth = 2;
  g.beginPath(); g.moveTo(13, -38); g.quadraticCurveTo(34, -44, 48, -40); g.stroke();
  g.beginPath(); g.moveTo(84, -55); g.quadraticCurveTo(104, -51, 123, -41); g.stroke();
  // eye: a paper almond with an ink pupil
  g.fillStyle = paper;
  g.beginPath(); g.ellipse(HEAD_GEOM.eye.x, HEAD_GEOM.eye.y, HEAD_GEOM.eye.rx, HEAD_GEOM.eye.ry, -0.18, 0, TAU); g.fill();
  g.fillStyle = ink;
  g.beginPath(); g.ellipse(HEAD_GEOM.eye.x + 2, HEAD_GEOM.eye.y + 0.5, 4.4, 5.2, 0, 0, TAU); g.fill();
  g.fillStyle = paper;
  g.beginPath(); g.arc(HEAD_GEOM.eye.x - 1.5, HEAD_GEOM.eye.y - 1.5, 1.4, 0, TAU); g.fill();
  // forehead crest
  fillPoly(g, [
    { x: 27, y: -58 }, { x: 18, y: -82 }, { x: 35, y: -72 }, { x: 39, y: -92 },
    { x: 52, y: -69 }, { x: 66, y: -80 }, { x: 62, y: -62 }
  ], ink);

  // near antler on top
  hanAntler(g, rig.antlers, ink, paper);

  // two long barbels
  for (const w of rig.whiskers) {
    taperStroke(g, w.pts, ink, 4.6, 1.4);
    taperStroke(g, w.pts, 'rgba(216,200,169,.74)', 1.15, 0.3);
  }
  g.restore();
}

function drawHan(g, rig, t, lt, showLabel = true) {
  if (!HAN.bg) prepareHan();
  g.drawImage(HAN.bg, 0, 0);

  // Drifting relief clouds, behind the dragon.
  hanCloud(g, 356, 680, 1.06, 1, 0.68, t, 0.2);
  hanCloud(g, 1320, 515, 0.86, -1, 0.45, t, 1.7);
  hanCloud(g, 720, 806, 0.72, 1, 0.34, t, 3.2);

  // Dust motes — restrained, as on a dry rubbing.
  const r = rnd(7);
  for (let i = 0; i < 34; i++) {
    const bx = r() * W, by = r() * H;
    const x = mod(bx + t * (2 + r() * 4), W);
    const y = by + Math.sin(t * 0.6 + i * 1.7) * 10;
    g.fillStyle = `rgba(26,21,15,${0.08 + r() * 0.12})`;
    g.beginPath(); g.arc(x, y, 0.8 + r() * 1.5, 0, TAU); g.fill();
  }

  const ink = HAN.ink, paper = HAN.paper;
  // Back: far limbs, tail, dorsal ridge, mane.
  for (const leg of rig.legs) if (leg.back) hanLeg(g, leg, ink, paper, true);
  hanTail(g, rig);
  for (const s of rig.spines) {
    fillPoly(g, [s.a, s.tip, s.b], ink);
    g.strokeStyle = 'rgba(216,200,169,.6)'; g.lineWidth = 1.4;
    g.beginPath(); g.moveTo((s.a.x + s.b.x) / 2, (s.a.y + s.b.y) / 2); g.lineTo(s.tip.x, s.tip.y); g.stroke();
  }
  for (const tuft of rig.mane) hanTuft(g, tuft, ink, 'rgba(216,200,169,.78)', true);

  // Body: one continuous black silhouette.
  fillBody(g, rig, ink, 0);

  // Engraved contour and ribs.
  g.save();
  g.lineCap = 'round'; g.lineJoin = 'round';
  // back contour line
  const contour = [];
  for (let j = 2; j < NSP - 2; j++) {
    const n = rig.nodes[j];
    contour.push({ x: n.x + n.ux * (n.r * 0.82), y: n.y + n.uy * (n.r * 0.82) });
  }
  const contourPath = smoothPath(contour);
  g.strokeStyle = paper; g.lineWidth = 2.3;
  g.setLineDash([34, 13, 9, 11]);
  g.stroke(contourPath);
  g.setLineDash([]);
  // dotted spinal line
  g.strokeStyle = 'rgba(216,200,169,.78)'; g.lineWidth = 2;
  g.setLineDash([13, 9, 4, 8]);
  g.beginPath();
  for (let j = 2; j < NSP - 4; j++) {
    const n = rig.nodes[j];
    if (j === 2) g.moveTo(n.x, n.y); else g.lineTo(n.x, n.y);
  }
  g.stroke();
  g.setLineDash([]);
  // belly plates
  g.strokeStyle = 'rgba(216,200,169,.68)'; g.lineWidth = 2.1;
  for (let j = 4; j < NSP - 6; j += 3) {
    const n = rig.nodes[j];
    g.beginPath();
    g.moveTo(n.x - n.ux * n.r * 0.78, n.y - n.uy * n.r * 0.78);
    g.lineTo(n.x - n.ux * n.r * 0.40, n.y - n.uy * n.r * 0.40);
    g.stroke();
  }
  // scale crescents, in a staggered two-row rhythm
  g.lineWidth = 2.1;
  for (let j = 5; j < NSP - 8; j += 2) {
    const n = rig.nodes[j];
    for (let row = 0; row < 2; row++) {
      const rr = n.r * (row ? 0.35 : 0.31);
      const off = row ? -n.r * 0.31 : -n.r * 0.03;
      g.save();
      g.translate(n.x + n.ux * off - n.tx * (row ? 10 : 0), n.y + n.uy * off - n.ty * (row ? 10 : 0));
      g.rotate(Math.atan2(n.ty, n.tx));
      g.beginPath();
      const a0 = row ? Math.PI * 0.03 : Math.PI * 0.16;
      g.arc(0, 0, rr, a0, a0 + Math.PI * 1.08);
      g.stroke();
      g.restore();
    }
  }
  g.restore();

  // Stipple along the silhouette, kept to a few deliberate flecks.
  const rs = rnd(211);
  for (let j = 4; j < NSP - 6; j += 5) {
    const n = rig.nodes[j];
    for (let k = 0; k < 4; k++) {
      const a = rs() * TAU, d = n.r + 4 + rs() * 12;
      g.fillStyle = `rgba(26,21,15,${0.25 + rs() * 0.35})`;
      g.beginPath(); g.arc(n.x + Math.cos(a) * d, n.y + Math.sin(a) * d, 1 + rs() * 2.2, 0, TAU); g.fill();
    }
  }

  // Near limbs on top of the body.
  for (const leg of rig.legs) if (!leg.back) hanLeg(g, leg, ink, paper, false);

  // Head.
  hanHead(g, rig);

  // A few cast-ink flecks around the neck and tail.
  const rt = rnd(39);
  for (let i = 0; i < 20; i++) {
    const n = rig.nodes[2 + Math.floor(rt() * (NSP - 5))];
    const a = (rt() - 0.5) * 2.8, d = n.r + 5 + rt() * 18;
    g.fillStyle = `rgba(26,21,15,${0.10 + rt() * 0.15})`;
    g.beginPath(); g.arc(n.x + Math.cos(a) * d, n.y + Math.sin(a) * d, 1 + rt() * 2.4, 0, TAU); g.fill();
  }
  if (showLabel) drawHanLabel(g);
}
