/* =====================================================================
   ㊁ 宋代水墨 — wet wash, negative space, a dragon that is first small
   in the mist and then grows to fill the scroll.
   ===================================================================== */
const SONG = {
  paper: '#e5ddcb',
  paperLight: '#efe8d8',
  ink: '#1c1a17',
  wash: '#56534c',
  pale: '#a9a397',
  red: '#9a3327',
  bg: null,
  mist: null,
  frontMist: null,
  brushes: []
};

function songBlurShape(g, draw, color, blur) {
  g.save();
  g.filter = `blur(${blur}px)`;
  g.fillStyle = color;
  g.beginPath();
  draw(g);
  g.fill();
  g.restore();
}

function songMountain(g, ridge, baseY, topColor, blotAlpha, blur, seed) {
  const r = rnd(seed);
  const minY = Math.min(...ridge.map(p => p[1]));
  const path = new Path2D();
  path.moveTo(ridge[0][0], baseY);
  path.lineTo(ridge[0][0], ridge[0][1]);
  for (let i = 1; i < ridge.length; i++) path.lineTo(ridge[i][0], ridge[i][1]);
  path.lineTo(ridge[ridge.length - 1][0], baseY);
  path.closePath();

  const grad = g.createLinearGradient(0, minY, 0, baseY);
  grad.addColorStop(0, topColor);
  grad.addColorStop(0.55, topColor.replace(/[\d.]+\)$/, '0.25)'));
  grad.addColorStop(1, topColor.replace(/[\d.]+\)$/, '0)'));
  g.save();
  g.filter = `blur(${blur}px)`;
  g.fillStyle = grad;
  g.fill(path);
  g.restore();

  // A soft, uneven wash pooled beneath the ridge.
  g.save();
  g.clip(path);
  for (let i = 0; i < 26; i++) {
    const x = ridge[0][0] + r() * (ridge[ridge.length - 1][0] - ridge[0][0]);
    const y = minY + r() * (baseY - minY);
    const rx = 60 + r() * 210, ry = 24 + r() * 90;
    g.fillStyle = `rgba(52,50,45,${0.015 + r() * 0.045})`;
    g.beginPath(); g.ellipse(x, y, rx, ry, (r() - 0.5) * 0.3, 0, TAU); g.fill();
  }
  // dry-brush cun strokes on the faces
  for (let i = 0; i < ridge.length - 1; i++) {
    const a = { x: ridge[i][0], y: ridge[i][1] };
    const b = { x: ridge[i + 1][0], y: ridge[i + 1][1] };
    for (let k = 0; k < 5; k++) {
      const u = 0.12 + r() * 0.8;
      const x = lerp(a.x, b.x, u) + (r() - 0.5) * 30;
      const y = lerp(a.y, b.y, u) + 10 + r() * 90;
      g.strokeStyle = `rgba(34,32,28,${blotAlpha * (0.28 + r() * 0.5)})`;
      g.lineWidth = 0.8 + r() * 2.1;
      g.lineCap = 'round';
      g.beginPath();
      g.moveTo(x, y);
      g.quadraticCurveTo(x + 10 + r() * 15, y + 18 + r() * 26, x + 4 + r() * 18, y + 40 + r() * 48);
      g.stroke();
    }
  }
  g.restore();

  // Ridge line: an irregular, dry-brush broken contour, not a mechanical dash pattern.
  const pts = [];
  for (let i = 0; i < ridge.length - 1; i++) {
    const a = ridge[i], b = ridge[i + 1];
    const n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 11));
    for (let k = 0; k < n; k++) {
      const u = k / n;
      pts.push({ x: lerp(a[0], b[0], u), y: lerp(a[1], b[1], u) });
    }
  }
  g.save();
  g.lineJoin = 'round'; g.lineCap = 'round';
  let i = 0;
  while (i < pts.length - 1) {
    i += 1 + Math.floor(r() * 5);
    const seg = 4 + Math.floor(r() * 13);
    if (i + seg >= pts.length) break;
    g.strokeStyle = `rgba(33,31,27,${(0.26 + blotAlpha) * (0.72 + r() * .38)})`;
    g.lineWidth = 1.7 + r() * 1.6;
    g.beginPath();
    g.moveTo(pts[i].x, pts[i].y);
    for (let k = i + 1; k <= i + seg; k++) g.lineTo(pts[k].x, pts[k].y);
    g.stroke();
    i += seg;
  }
  // a very soft, nearly continuous trace underneath the broken line
  g.strokeStyle = `rgba(40,37,32,${0.10 + blotAlpha * .25})`;
  g.lineWidth = 3.2;
  g.beginPath();
  g.moveTo(ridge[0][0], ridge[0][1]);
  for (let k = 1; k < ridge.length; k++) g.lineTo(ridge[k][0], ridge[k][1]);
  g.stroke();
  g.restore();
}

function songNeedleCluster(g, x, y, s, seed) {
  const r = rnd(seed);
  g.save();
  g.translate(x, y);
  g.strokeStyle = 'rgba(27,25,21,.82)';
  g.lineCap = 'round';
  for (let i = 0; i < 15; i++) {
    const a = -Math.PI + (i / 14) * Math.PI + (r() - 0.5) * 0.25;
    const len = (28 + r() * 25) * s;
    g.lineWidth = 0.8 + r() * 0.8;
    g.beginPath();
    g.moveTo(0, 0);
    g.lineTo(Math.cos(a) * len * 0.55, Math.sin(a) * len);
    g.stroke();
  }
  g.restore();
}

function songPine(g) {
  const r = rnd(501);
  g.save();
  g.lineCap = 'round'; g.lineJoin = 'round';
  // trunk
  const trunk = [
    { x: 112, y: 892 }, { x: 134, y: 800 }, { x: 126, y: 728 },
    { x: 150, y: 654 }, { x: 138, y: 590 }, { x: 176, y: 520 }
  ];
  taperStroke(g, trunk, 'rgba(24,22,19,.88)', 28, 7);
  // wet bleed along the trunk
  taperStroke(g, trunk, 'rgba(60,57,50,.22)', 52, 18);
  // branches
  const branches = [
    [[139, 748], [72, 706], [18, 664]],
    [[144, 678], [225, 644], [286, 612]],
    [[151, 612], [239, 594], [326, 548]],
    [[156, 566], [112, 532], [66, 506]],
    [[168, 540], [226, 508], [274, 474]],
    [[128, 716], [188, 676], [238, 652]]
  ];
  for (let i = 0; i < branches.length; i++) {
    const br = branches[i];
    taperStroke(g, br, `rgba(24,22,19,${0.78 - i * 0.035})`, 13 - i * 0.7, 3.4);
    for (let k = 0; k < br.length; k++) {
      const p = br[k];
      songNeedleCluster(g, p.x + (r() - 0.5) * 32, p.y - 3 + (r() - 0.5) * 20, 0.8 + r() * 0.5, 800 + i * 17 + k);
    }
  }
  // bark texture
  g.strokeStyle = 'rgba(229,221,203,.34)';
  for (let i = 0; i < 16; i++) {
    const y = 600 + r() * 280, x = 112 + r() * 58;
    g.lineWidth = 0.8 + r();
    g.beginPath(); g.moveTo(x, y); g.lineTo(x - 3 - r() * 7, y + 9 + r() * 17); g.stroke();
  }
  g.restore();
}

function songRock(g, cx, baseY, w, h, seed) {
  const r = rnd(seed);
  g.save();
  g.fillStyle = 'rgba(40,37,32,.72)';
  g.beginPath();
  g.moveTo(cx - w / 2, baseY);
  g.lineTo(cx - w * 0.44, baseY - h * 0.36);
  g.lineTo(cx - w * 0.28, baseY - h * 0.62);
  g.lineTo(cx - w * 0.14, baseY - h * 0.92);
  g.lineTo(cx + w * 0.10, baseY - h);
  g.lineTo(cx + w * 0.24, baseY - h * 0.73);
  g.lineTo(cx + w * 0.43, baseY - h * 0.44);
  g.lineTo(cx + w / 2, baseY);
  g.closePath(); g.fill();
  g.strokeStyle = 'rgba(229,221,203,.28)'; g.lineWidth = 1.6;
  for (let i = 0; i < 11; i++) {
    const x = cx - w * 0.35 + r() * w * 0.7;
    const y = baseY - h * (0.15 + r() * 0.7);
    g.beginPath(); g.moveTo(x, y); g.lineTo(x + (r() - 0.5) * 30, y + 10 + r() * 34); g.stroke();
  }
  g.restore();
}

function prepareSong() {
  const bg = document.createElement('canvas');
  bg.width = W; bg.height = H;
  const g = bg.getContext('2d');
  const r = rnd(203);

  // --- paper ----------------------------------------------------------
  const base = g.createLinearGradient(0, 0, W * 0.4, H);
  base.addColorStop(0, '#ede5d5');
  base.addColorStop(0.5, '#e5ddcb');
  base.addColorStop(1, '#d7cdb8');
  g.fillStyle = base; g.fillRect(0, 0, W, H);
  for (let i = 0; i < 34; i++) {
    const x = r() * W, y = r() * H, rx = 45 + r() * 170, ry = 24 + r() * 88;
    g.fillStyle = r() > .48 ? `rgba(103,91,68,${0.008 + r() * 0.018})` : `rgba(255,251,237,${0.016 + r() * 0.032})`;
    g.save(); g.translate(x, y); g.rotate((r() - .5) * .6);
    g.beginPath(); g.ellipse(0, 0, rx, ry, 0, 0, TAU); g.fill(); g.restore();
  }
  for (let i = 0; i < 6400; i++) {
    const x = r() * W, y = r() * H;
    g.strokeStyle = `rgba(96,80,57,${0.016 + r() * 0.05})`;
    g.lineWidth = .5 + r() * .8;
    const a = r() * TAU, l = 1 + r() * 4;
    g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke();
  }

  // --- pale sun -------------------------------------------------------
  g.save();
  g.filter = 'blur(2px)';
  g.fillStyle = 'rgba(255,252,243,.55)';
  g.beginPath(); g.arc(790, 204, 77, 0, TAU); g.fill();
  g.strokeStyle = 'rgba(149,137,118,.25)'; g.lineWidth = 2.2;
  g.beginPath(); g.arc(790, 204, 77, 0, TAU); g.stroke();
  g.restore();

  // --- far ranges -----------------------------------------------------
  const far = [
    [-80, 512], [-20, 458], [68, 446], [148, 398], [236, 432], [322, 360],
    [402, 388], [486, 316], [578, 356], [648, 402], [734, 420], [812, 486],
    [912, 462], [1014, 418], [1092, 350], [1172, 390], [1254, 338], [1334, 384],
    [1432, 342], [1512, 394], [1590, 372], [1690, 434]
  ];
  songMountain(g, far, 610, 'rgba(96,100,96,.56)', 0.16, 20, 31);
  // There is deliberately nothing in the middle: negative space for mist.
  g.save();
  const fogBand = g.createLinearGradient(0, 360, 0, 650);
  fogBand.addColorStop(0, 'rgba(237,229,213,0)');
  fogBand.addColorStop(.45, 'rgba(237,229,213,.56)');
  fogBand.addColorStop(1, 'rgba(237,229,213,0)');
  g.fillStyle = fogBand;
  g.fillRect(0, 320, W, 370);
  g.restore();

  const midLeft = [
    [-80, 650], [-30, 566], [54, 520], [108, 552], [164, 470], [234, 502],
    [302, 444], [360, 486], [422, 430], [486, 474], [554, 452], [608, 498],
    [674, 548], [752, 592], [860, 618]
  ];
  songMountain(g, midLeft, 700, 'rgba(59,57,51,.74)', 0.34, 11, 42);
  const midRight = [
    [922, 640], [1000, 580], [1068, 536], [1124, 462], [1186, 492],
    [1234, 374], [1272, 430], [1322, 316], [1374, 390], [1428, 352],
    [1500, 422], [1574, 450], [1682, 506]
  ];
  songMountain(g, midRight, 700, 'rgba(45,43,38,.86)', 0.40, 9, 43);
  // Waterfall: a thread of unpainted paper in the dark mountain.
  g.save();
  g.filter = 'blur(1.2px)';
  g.strokeStyle = 'rgba(242,235,219,.92)';
  g.lineWidth = 7;
  g.beginPath(); g.moveTo(1310, 354); g.bezierCurveTo(1304, 405, 1318, 438, 1306, 502); g.stroke();
  g.strokeStyle = 'rgba(242,235,219,.5)'; g.lineWidth = 17;
  g.beginPath(); g.moveTo(1312, 372); g.bezierCurveTo(1308, 416, 1320, 440, 1314, 478); g.stroke();
  g.restore();

  // A second low wash of mist to bury mountain feet.
  g.save();
  const fog2 = g.createLinearGradient(0, 500, 0, 760);
  fog2.addColorStop(0, 'rgba(235,227,210,0)');
  fog2.addColorStop(.5, 'rgba(235,227,210,.46)');
  fog2.addColorStop(1, 'rgba(235,227,210,0)');
  g.fillStyle = fog2; g.fillRect(0, 480, W, 320);
  g.restore();

  // --- water lines near the foot --------------------------------------
  for (let i = 0; i < 30; i++) {
    const y = 730 + r() * 110, x = r() * W, l = 50 + r() * 220;
    g.strokeStyle = `rgba(45,42,36,${0.04 + r() * 0.08})`;
    g.lineWidth = 1 + r() * 1.6;
    g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + l / 2, y + (r() - .5) * 12, x + l, y); g.stroke();
  }

  // --- near left rocks, tree, reeds -----------------------------------
  songRock(g, 82, 870, 240, 190, 55);
  songRock(g, 358, 868, 132, 96, 56);
  // A gnarled foreground tree was removed here on purpose: the crags alone
  // keep the lower-left quieter and let the dragon's wash dominate.
  for (let i = 0; i < 24; i++) {
    const x = 1450 + r() * 130, y = 800 + r() * 80;
    const h = 80 + r() * 140;
    g.strokeStyle = `rgba(39,36,31,${0.25 + r() * 0.4})`;
    g.lineWidth = 1.2 + r() * 1.4;
    g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + (r() - .5) * 40, y - h * .55, x + (r() - .5) * 56, y - h); g.stroke();
  }
  // tiny reeds at bottom-left
  for (let i = 0; i < 15; i++) {
    const x = 260 + r() * 170, y = 850 + r() * 24;
    const h = 60 + r() * 100;
    g.strokeStyle = `rgba(39,36,31,${0.28 + r() * 0.35})`; g.lineWidth = 1 + r();
    g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + (r() - .5) * 30, y - h * .6, x + (r() - .5) * 50, y - h); g.stroke();
  }

  // --- hanging-scroll mount -------------------------------------------
  g.fillStyle = '#6a5844';
  g.fillRect(0, 0, W, 18); g.fillRect(0, H - 18, W, 18);
  g.fillRect(0, 0, 18, H); g.fillRect(W - 18, 0, 18, H);
  g.fillStyle = '#2b2118';
  g.fillRect(0, 0, W, 6); g.fillRect(0, H - 6, W, 6);
  g.fillRect(0, 0, 6, H); g.fillRect(W - 6, 0, 6, H);
  g.fillStyle = 'rgba(224,207,173,.55)';
  g.fillRect(18, 18, W - 36, 2);
  g.fillRect(18, H - 22, W - 36, 2);
  for (let x = 50; x < W - 50; x += 34) {
    g.fillStyle = 'rgba(224,207,173,.22)';
    g.fillRect(x, 8, 11, 2);
    g.fillRect(x + 15, H - 11, 11, 2);
  }

  // --- inscription (the label itself is an overlay so the dragon can pass behind it)
  // ------------------------------------------
  // A vertical line of running script.
  g.fillStyle = 'rgba(28,26,23,.62)';
  g.font = '400 22px "Kaiti SC","STKaiti","KaiTi",serif';
  g.textAlign = 'center'; g.textBaseline = 'middle';
  const poem = '神龙见首不见尾';
  for (let i = 0; i < poem.length; i++) g.fillText(poem[i], 1520, 126 + i * 31);
  g.fillStyle = SONG.red;
  g.fillRect(1507, 392, 25, 25);
  g.fillStyle = 'rgba(247,238,222,.92)';
  g.font = '600 15px "Songti SC","STSong",serif';
  g.fillText('墨', 1519.5, 405);

  SONG.bg = bg;

  // --- wet brush stamps ------------------------------------------------
  SONG.brushes = [];
  for (let k = 0; k < 3; k++) {
    const c = document.createElement('canvas'); c.width = 180; c.height = 180;
    const q = c.getContext('2d');
    q.filter = 'blur(7px)';
    const rr = rnd(700 + k * 13);
    for (let i = 0; i < 12; i++) {
      const a = rr() * TAU, d = 10 + rr() * 38;
      const x = 90 + Math.cos(a) * d, y = 90 + Math.sin(a) * d, rad = 24 + rr() * 34;
      const gr = q.createRadialGradient(x, y, 0, x, y, rad);
      gr.addColorStop(0, `rgba(20,19,17,${0.18 + rr() * 0.18})`);
      gr.addColorStop(1, 'rgba(20,19,17,0)');
      q.fillStyle = gr; q.beginPath(); q.arc(x, y, rad, 0, TAU); q.fill();
    }
    SONG.brushes.push(c);
  }

  // --- drifting mist strips -------------------------------------------
  const makeMist = (seed, tall) => {
    const c = document.createElement('canvas'); c.width = 1940; c.height = tall;
    const q = c.getContext('2d');
    q.filter = 'blur(28px)';
    const rr = rnd(seed);
    for (let i = 0; i < 46; i++) {
      const x = rr() * 1940, y = tall * (.22 + rr() * .56);
      const rx = 150 + rr() * 320, ry = 20 + rr() * 62;
      q.fillStyle = `rgba(239,232,217,${0.12 + rr() * 0.20})`;
      q.beginPath(); q.ellipse(x, y, rx, ry, 0, 0, TAU); q.fill();
    }
    // a few grey-blue hollows give the mist depth
    for (let i = 0; i < 18; i++) {
      const x = rr() * 1940, y = tall * (.3 + rr() * .45);
      const rx = 130 + rr() * 230, ry = 14 + rr() * 42;
      q.fillStyle = `rgba(126,132,128,${0.035 + rr() * 0.055})`;
      q.beginPath(); q.ellipse(x, y, rx, ry, 0, 0, TAU); q.fill();
    }
    return c;
  };
  SONG.mist = makeMist(315, 500);
  SONG.frontMist = makeMist(831, 340);
}

function drawSongLabel(g) {
  g.save();
  g.fillStyle = 'rgba(236,228,211,.965)'; g.fillRect(56, 44, 420, 92);
  g.strokeStyle = 'rgba(55,45,33,.56)'; g.lineWidth = 1.3; g.strokeRect(56.7, 44.7, 418.6, 90.6);
  g.strokeStyle = 'rgba(55,45,33,.22)'; g.lineWidth = 1; g.strokeRect(61.5, 49.5, 409, 81);
  g.translate(78, 74);
  g.fillStyle = SONG.red; g.fillRect(0, 0, 39, 39);
  g.strokeStyle = 'rgba(247,238,222,.9)'; g.lineWidth = 1.4; g.strokeRect(4, 4, 31, 31);
  g.fillStyle = 'rgba(247,238,222,.94)';
  g.font = '600 25px "Songti SC","STSong",serif';
  g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText('宋', 19.5, 21);
  g.restore();
  g.save();
  g.fillStyle = SONG.ink;
  g.font = '600 25px "Songti SC","STSong",serif';
  g.textAlign = 'left'; g.textBaseline = 'alphabetic';
  g.fillText('贰 · 宋代水墨', 130, 92);
  g.fillStyle = 'rgba(28,26,23,.55)';
  g.font = '500 10px "Avenir Next","Helvetica Neue",sans-serif';
  g.fillText('S O N G   I N K   L A N D S C A P E   ·   0 2 / 0 6', 131, 112);
  g.restore();
}

/* The small-in-mist / reveal-scale curve. */
function songPresence(lt) {
  let scale = 1, alpha = 1, mist = 0;
  if (lt > 0.42 && lt < 1.12) {
    const u = smooth((lt - 0.42) / 0.70);
    scale = lerp(1, 0.40, u);
    alpha = lerp(1, 0.58, u);
    mist = u;
  } else if (lt >= 1.12 && lt < 2.05) {
    scale = 0.40; alpha = 0.58; mist = 1;
    // a tiny breathing sway while it floats behind the veil
    scale *= 1 + 0.015 * Math.sin((lt - 1.12) * 2.2);
  } else if (lt >= 2.05 && lt < 4.55) {
    const u = smoother((lt - 2.05) / 2.50);
    scale = lerp(0.40, 1, u);
    alpha = lerp(0.58, 1, u);
    mist = lerp(1, 0.22, smooth(u));
  } else if (lt >= 4.55) {
    scale = 1; alpha = 1; mist = 0.22;
  }
  return { scale, alpha, mist };
}

function songCentroid(rig) {
  let x = 0, y = 0, n = 0;
  for (let j = 4; j < NSP - 5; j++) { x += rig.nodes[j].x; y += rig.nodes[j].y; n++; }
  return { x: x / n, y: y / n };
}

function songLeg(g, leg, far) {
  const s = leg.scale;
  const col = far ? 'rgba(42,39,34,.64)' : 'rgba(24,22,19,.82)';
  // wet underlay
  taperStroke(g, [leg.shoulder, leg.elbow], 'rgba(55,52,45,.20)', 46 * s, 32 * s);
  taperStroke(g, [leg.elbow, leg.wrist], 'rgba(55,52,45,.18)', 34 * s, 22 * s);
  // brushed limb
  taperStroke(g, [leg.shoulder, leg.elbow], col, 29 * s, 19 * s);
  taperStroke(g, [leg.elbow, leg.wrist], col, 20 * s, 12 * s);
  taperStroke(g, [leg.wrist, leg.palm], col, 12 * s, 10 * s);
  // elbow flame
  const el = leg.elbow, f = leg.f, d = leg.d;
  const tip = { x: el.x - f.x * 38 * s, y: el.y - f.y * 38 * s + 5 * s };
  g.fillStyle = col;
  g.beginPath();
  g.moveTo(el.x + f.x * 10 * s, el.y + f.y * 10 * s);
  g.quadraticCurveTo(el.x - f.x * 20 * s + d.x * 8, el.y - f.y * 20 * s + d.y * 8, tip.x, tip.y);
  g.quadraticCurveTo(el.x - f.x * 14 * s - d.x * 8, el.y - f.y * 14 * s - d.y * 8, el.x - d.x * 8 * s, el.y - d.y * 8 * s);
  g.closePath(); g.fill();
  // claws
  for (const c of leg.claws) {
    drawClaw(g, c, col, 11 * s, 'fill');
    g.strokeStyle = 'rgba(238,231,216,.24)'; g.lineWidth = 1;
    g.beginPath(); g.moveTo(c[0].x, c[0].y); g.quadraticCurveTo(c[1].x - 2, c[1].y - 2, c[2].x, c[2].y); g.stroke();
  }
  // pale brush highlight at the joints
  g.strokeStyle = 'rgba(234,226,209,.30)'; g.lineWidth = 2 * s;
  g.beginPath(); g.arc(el.x, el.y, 9 * s, 0.2, 1.5); g.stroke();
}

function songAntler(g, branches, far) {
  for (const b of branches) {
    taperStroke(g, b.pts, far ? 'rgba(36,33,29,.62)' : 'rgba(20,18,16,.86)', b.w * 1.15, b.w * 0.32);
    if (!far) {
      g.strokeStyle = 'rgba(229,221,203,.18)'; g.lineWidth = 1.1;
      g.beginPath();
      g.moveTo(b.pts[0].x, b.pts[0].y);
      for (let i = 1; i < b.pts.length; i++) g.lineTo(b.pts[i].x, b.pts[i].y);
      g.stroke();
    }
  }
}

function songHead(g, rig, farLegs) {
  const h = rig.head;
  g.save();
  g.translate(h.x, h.y);
  g.rotate(h.a);
  g.scale(h.s, h.s);
  // soft wash around the head
  g.save();
  g.globalAlpha = 0.45;
  g.drawImage(SONG.brushes[1], -80, -100, 310, 290);
  g.restore();
  songAntler(g, rig.antlersFar, true);
  // beard strokes
  for (const b of rig.beard) {
    taperStroke(g, b, 'rgba(24,22,19,.74)', 7, 1.4);
    taperStroke(g, b, 'rgba(232,224,207,.25)', 1.2, .3);
  }
  // lower jaw, filled with a dark wash and outlined with a wet edge
  const lower = pathFromPoints(HEAD_GEOM.lower.map(([x, y]) => ({ x, y })), true);
  g.fillStyle = 'rgba(36,33,29,.78)'; g.fill(lower);
  g.strokeStyle = 'rgba(21,19,16,.8)'; g.lineWidth = 4; g.stroke(lower);
  // mouth interior wash
  fillPoly(g, HEAD_GEOM.mouth, 'rgba(22,20,17,.84)');
  for (const f of HEAD_GEOM.fangsLower) {
    fillPoly(g, [
      { x: f.x - f.w / 2, y: f.y }, { x: f.x + f.w / 2, y: f.y - 2 }, { x: f.x + .5, y: f.y - f.h }
    ], 'rgba(22,20,17,.9)');
  }
  // upper head
  const upper = pathFromPoints(HEAD_GEOM.upper.map(([x, y]) => ({ x, y })), true);
  g.fillStyle = 'rgba(34,31,27,.84)'; g.fill(upper);
  g.strokeStyle = 'rgba(20,18,16,.88)'; g.lineWidth = 4.5; g.stroke(upper);
  fillPoly(g, HEAD_GEOM.ear, 'rgba(24,22,19,.84)');
  for (const f of HEAD_GEOM.fangsUpper) {
    fillPoly(g, [
      { x: f.x - f.w / 2, y: f.y }, { x: f.x + f.w / 2, y: f.y - 1 }, { x: f.x + .5, y: f.y + f.h }
    ], 'rgba(20,18,16,.92)');
  }
  g.fillStyle = 'rgba(26,24,21,.9)';
  g.beginPath(); g.ellipse(HEAD_GEOM.nose.x, HEAD_GEOM.nose.y, HEAD_GEOM.nose.rx, HEAD_GEOM.nose.ry, -0.2, 0, TAU); g.fill();
  // face
  g.lineCap = 'round'; g.lineJoin = 'round';
  g.strokeStyle = 'rgba(20,18,16,.72)'; g.lineWidth = 2.3;
  g.beginPath(); g.arc(42, -15, 18, -1.9, .7); g.stroke();
  g.beginPath(); g.arc(45, -18, 27, -2.2, .15); g.stroke();
  // eye: an unpainted almond, then a brush pupil
  g.fillStyle = 'rgba(241,234,220,.92)';
  g.beginPath(); g.ellipse(HEAD_GEOM.eye.x, HEAD_GEOM.eye.y, HEAD_GEOM.eye.rx, HEAD_GEOM.eye.ry, -0.18, 0, TAU); g.fill();
  g.fillStyle = 'rgba(18,16,14,.96)';
  g.beginPath(); g.ellipse(HEAD_GEOM.eye.x + 2, HEAD_GEOM.eye.y + .5, 4.5, 5.3, 0, 0, TAU); g.fill();
  g.fillStyle = 'rgba(241,234,220,.9)';
  g.beginPath(); g.arc(HEAD_GEOM.eye.x - 1.5, HEAD_GEOM.eye.y - 1.5, 1.3, 0, TAU); g.fill();
  // eyebrow
  g.strokeStyle = 'rgba(18,16,14,.82)'; g.lineWidth = 4;
  g.beginPath(); g.moveTo(32, -45); g.quadraticCurveTo(51, -57, 78, -49); g.stroke();
  // nose highlight and muzzle line
  g.strokeStyle = 'rgba(234,226,209,.45)'; g.lineWidth = 2.4;
  g.beginPath(); g.moveTo(112, -13); g.quadraticCurveTo(149, -10, 178, -5); g.stroke();
  g.strokeStyle = 'rgba(234,226,209,.62)';
  g.beginPath(); g.ellipse(184, -13, 4.4, 2.2, -0.3, 0, TAU); g.stroke();
  // forehead crest
  fillPoly(g, [
    { x: 27, y: -58 }, { x: 18, y: -82 }, { x: 35, y: -72 }, { x: 39, y: -92 },
    { x: 52, y: -69 }, { x: 66, y: -80 }, { x: 62, y: -62 }
  ], 'rgba(22,20,17,.88)');
  songAntler(g, rig.antlers, false);
  // long barbels, wet and thin
  for (const w of rig.whiskers) {
    taperStroke(g, w.pts, 'rgba(30,27,24,.34)', 11, 4);
    taperStroke(g, w.pts, 'rgba(22,20,17,.86)', 4.2, 1.3);
    // a pale hair-line, like a highlight in the wet ink
    taperStroke(g, w.pts, 'rgba(236,228,212,.32)', 1.1, .3);
  }
  // splatter
  const r = rnd(621);
  for (let i = 0; i < 12; i++) {
    const x = 150 + r() * 150, y = -90 + r() * 170, rad = .6 + r() * 2.1;
    g.fillStyle = `rgba(23,21,18,${.10 + r() * .25})`;
    g.beginPath(); g.arc(x, y, rad, 0, TAU); g.fill();
  }
  g.restore();
}

function songDragon(g, rig, t, lt) {
  const presence = songPresence(lt);
  const c = songCentroid(rig);
  g.save();
  g.globalAlpha = presence.alpha;
  g.translate(c.x, c.y);
  g.scale(presence.scale, presence.scale);
  g.translate(-c.x, -c.y);

  // Wet bleed behind the entire body.
  for (let j = 1; j < NSP - 2; j += 2) {
    const n = rig.nodes[j];
    g.globalAlpha = presence.alpha * (0.36 + 0.18 * Math.sin(j * .9 + t * .7));
    const size = n.r * (2.2 + 0.5 * Math.sin(j * .37 + t * 1.1));
    g.drawImage(SONG.brushes[j % 3], n.x - size, n.y - size, size * 2, size * 2);
  }
  g.globalAlpha = presence.alpha;
  // far legs
  for (const leg of rig.legs) if (leg.back) songLeg(g, leg, true);
  // tail
  for (const tuft of rig.tail) {
    taperStroke(g, tuft.pts, 'rgba(59,55,48,.24)', tuft.w * 3.2, tuft.w * .6);
    taperStroke(g, tuft.pts, 'rgba(22,20,17,.84)', tuft.w * 2.0, tuft.w * .26);
  }
  // dorsal spines and mane
  for (const s of rig.spines) {
    fillPoly(g, [s.a, s.tip, s.b], 'rgba(24,22,19,.72)');
    g.strokeStyle = 'rgba(228,220,204,.25)'; g.lineWidth = 1.1;
    g.beginPath(); g.moveTo((s.a.x + s.b.x) / 2, (s.a.y + s.b.y) / 2); g.lineTo(s.tip.x, s.tip.y); g.stroke();
  }
  for (const tuft of rig.mane) {
    // soft wet halo
    g.save(); g.globalAlpha = presence.alpha * .34;
    g.fillStyle = 'rgba(45,42,37,.7)'; g.fill(manePath(tuft));
    g.restore();
    fillManeTuft(g, tuft, 'rgba(28,25,22,.76)', 'rgba(235,227,211,.30)', 2.2);
  }

  // Body: a medium wash with a darker, wetter back.
  fillBody(g, rig, 'rgba(68,64,56,.48)', 0);
  fillBody(g, rig, 'rgba(32,30,26,.22)', 0);
  // darker dorsal band
  g.save();
  g.beginPath();
  for (let j = 1; j < NSP - 2; j++) {
    const n = rig.nodes[j];
    if (j === 1) g.moveTo(n.x + n.ux * n.r * .84, n.y + n.uy * n.r * .84);
    else g.lineTo(n.x + n.ux * n.r * .84, n.y + n.uy * n.r * .84);
  }
  for (let j = NSP - 3; j >= 1; j--) {
    const n = rig.nodes[j];
    g.lineTo(n.x + n.ux * n.r * .38, n.y + n.uy * n.r * .38);
  }
  g.closePath();
  g.fillStyle = 'rgba(25,23,19,.28)';
  g.fill();
  g.restore();

  // Dry-brush back contour and belly line.
  g.save();
  g.lineCap = 'round'; g.lineJoin = 'round';
  const top = [], bottom = [];
  for (let j = 1; j < NSP - 2; j++) {
    const n = rig.nodes[j];
    top.push({ x: n.x + n.ux * n.r * .82, y: n.y + n.uy * n.r * .82 });
    bottom.push({ x: n.x - n.ux * n.r * .82, y: n.y - n.uy * n.r * .82 });
  }
  g.globalAlpha *= .82;
  g.strokeStyle = 'rgba(20,18,15,.78)'; g.lineWidth = 6.5;
  g.setLineDash([47, 12, 9, 13, 31, 8]);
  g.stroke(smoothPath(top));
  g.lineWidth = 4.4;
  g.setLineDash([27, 14, 7, 18]);
  g.stroke(smoothPath(bottom));
  g.setLineDash([]);
  g.globalAlpha /= .82;

  // Scales: just a handful of wet, broken crescents.
  g.lineWidth = 2.8;
  for (let j = 5; j < NSP - 8; j += 3) {
    const n = rig.nodes[j];
    g.strokeStyle = `rgba(23,21,18,${.38 + .16 * Math.sin(j * 1.3)})`;
    g.save();
    g.translate(n.x + n.ux * n.r * .04, n.y + n.uy * n.r * .04);
    g.rotate(Math.atan2(n.ty, n.tx));
    g.beginPath(); g.arc(0, 0, n.r * .38, .16, Math.PI * 1.0); g.stroke();
    if (j % 2 === 0) {
      g.strokeStyle = 'rgba(233,226,210,.30)';
      g.beginPath(); g.arc(-2, 2, n.r * .25, .35, Math.PI * .8); g.stroke();
    }
    g.restore();
  }
  // ribs / belly segments
  g.strokeStyle = 'rgba(27,24,20,.42)'; g.lineWidth = 2.6;
  for (let j = 6; j < NSP - 9; j += 4) {
    const n = rig.nodes[j];
    g.beginPath();
    g.moveTo(n.x - n.ux * n.r * .82, n.y - n.uy * n.r * .82);
    g.quadraticCurveTo(n.x - n.ux * n.r * .25 - n.tx * 6, n.y - n.uy * n.r * .25 - n.ty * 6, n.x - n.ux * n.r * .05, n.y - n.uy * n.r * .05);
    g.stroke();
  }
  g.restore();

  // near legs
  for (const leg of rig.legs) if (!leg.back) songLeg(g, leg, false);

  // head
  songHead(g, rig);

  // small ink splashes at the tail and neck
  const r = rnd(409);
  for (let i = 0; i < 16; i++) {
    const n = rig.nodes[Math.floor(r() * NSP)];
    const a = r() * TAU, d = n.r * 1.15 + r() * 28;
    const rad = .4 + r() * 2.0;
    g.fillStyle = `rgba(21,19,16,${.08 + r() * .22})`;
    g.beginPath(); g.arc(n.x + Math.cos(a) * d, n.y + Math.sin(a) * d, rad, 0, TAU); g.fill();
  }
  g.restore();
  return presence;
}

function drawSong(g, rig, t, lt, showLabel = true) {
  if (!SONG.bg) prepareSong();
  g.drawImage(SONG.bg, 0, 0);

  // Three tiny birds, kept distant and small.
  g.save();
  g.strokeStyle = 'rgba(31,29,25,.55)'; g.lineWidth = 2; g.lineCap = 'round';
  for (let i = 0; i < 3; i++) {
    const x = mod(960 + t * (18 + i * 3) + i * 42, W + 260) - 130;
    const y = 246 + i * 22 + Math.sin(t * .25 + i) * 9;
    const s = 0.65 + i * .12;
    g.beginPath();
    g.moveTo(x - 13 * s, y - 3 * s); g.quadraticCurveTo(x - 6 * s, y - 6 * s, x, y);
    g.quadraticCurveTo(x + 6 * s, y - 6 * s, x + 13 * s, y - 3 * s);
    g.stroke();
  }
  g.restore();

  const presence = songPresence(lt);
  // drifting middle mist, behind the dragon
  g.save();
  g.globalAlpha = 0.42 + presence.mist * 0.24;
  const mx = Math.sin(t * 0.13) * 42;
  g.drawImage(SONG.mist, -170 + mx, 355);
  g.drawImage(SONG.mist, -170 - mx * 0.7, 470);
  g.restore();

  songDragon(g, rig, t, lt);

  // Front veil: only thick while the dragon is small in the mist.
  g.save();
  g.globalAlpha = clamp(0.14 + presence.mist * 0.64);
  const fx = Math.sin(t * 0.18 + 1.4) * 48;
  g.drawImage(SONG.frontMist, -160 + fx, 430);
  // one low band in front of everything
  g.globalAlpha = 0.10 + presence.mist * 0.26;
  g.drawImage(SONG.frontMist, -200 - fx * .8, 620);
  g.restore();
  if (showLabel) drawSongLabel(g);
}
