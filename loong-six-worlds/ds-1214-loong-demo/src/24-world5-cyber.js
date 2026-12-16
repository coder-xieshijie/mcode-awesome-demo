/* =====================================================================
   ㊄ 赛博霓虹 — a black-glass dragon traced with emissive seams, long
   holographic barbels and fins, over a rain-wet neon street.
   ===================================================================== */
const CYB = {
  bg: null,
  scan: null,
  rainFar: [],
  rainNear: [],
  cyan: [34, 243, 255],
  magenta: [255, 47, 179],
  violet: [147, 104, 255],
  amber: [255, 184, 74],
  white: [238, 240, 255],
  red: [255, 84, 104],
  horizon: 690
};

const cA = (rgb, a = 1) => `rgba(${rgb[0]},${rgb[1]},${rgb[2]},${a})`;

function neonPath(g, path, rgb, width, alpha = 1, glow = 4) {
  g.save();
  g.globalCompositeOperation = 'lighter';
  g.lineJoin = 'round'; g.lineCap = 'round';
  const passes = [[glow * 2.0, .055], [glow, .14], [glow * .45, .28]];
  for (const [w, a] of passes) {
    if (w < .1) continue;
    g.strokeStyle = cA(rgb, a * alpha);
    g.lineWidth = width * w;
    g.stroke(path);
  }
  g.strokeStyle = cA(rgb, alpha);
  g.lineWidth = width;
  g.stroke(path);
  g.restore();
}

function neonCapsule(g, pts, rgb, w0, w1, alpha = 1, glow = 3) {
  g.save();
  g.globalCompositeOperation = 'lighter';
  taperStroke(g, pts, cA(rgb, .055 * alpha), w0 * glow * 2, w1 * glow * 2, 'capsule');
  taperStroke(g, pts, cA(rgb, .18 * alpha), w0 * glow, w1 * glow, 'capsule');
  taperStroke(g, pts, cA(rgb, alpha), w0, w1, 'capsule');
  g.restore();
}

function cyberGlyph(g, text, x, y, size, color, o = {}) {
  const vertical = o.vertical !== false;
  const chars = [...text];
  g.save();
  g.font = `${o.weight || 700} ${size}px ${o.font || '"Songti SC","STSong","Songti TC",serif'}`;
  g.textAlign = 'center'; g.textBaseline = 'middle';
  g.shadowColor = color; g.shadowBlur = o.glow === undefined ? size * .75 : o.glow;
  g.fillStyle = o.core || color;
  g.globalAlpha = o.alpha === undefined ? 1 : o.alpha;
  const gap = o.gap || size * 1.08;
  if (vertical) chars.forEach((ch, i) => g.fillText(ch, x, y + i * gap));
  else g.fillText(text, x, y);
  g.restore();
}

function cyberPanel(g, x, y, w, h, color, alpha = .75) {
  g.save();
  g.fillStyle = 'rgba(4,3,13,.76)';
  g.strokeStyle = color; g.lineWidth = 2;
  g.shadowColor = color; g.shadowBlur = 18;
  g.strokeRect(x, y, w, h);
  g.shadowBlur = 0;
  g.globalAlpha = .22; g.fillStyle = color;
  g.fillRect(x + 4, y + 4, w - 8, h - 8);
  g.globalAlpha = 1;
  // little corner brackets
  g.strokeStyle = color; g.lineWidth = 4; g.shadowBlur = 12;
  for (const [cx, cy, sx, sy] of [[x, y, 1, 1], [x + w, y, -1, 1], [x, y + h, 1, -1], [x + w, y + h, -1, -1]]) {
    g.beginPath(); g.moveTo(cx + 15 * sx, cy); g.lineTo(cx, cy); g.lineTo(cx, cy + 15 * sy); g.stroke();
  }
  g.restore();
}

function cyberBuilding(g, x, w, top, o = {}) {
  const bottom = o.bottom || CYB.horizon;
  const h = bottom - top;
  if (h <= 0) return;
  g.fillStyle = o.color || '#160b2e';
  g.fillRect(x, top, w, h);
  // side light
  if (o.edge) {
    g.fillStyle = o.edge; g.globalAlpha = .65;
    g.fillRect(x + w - 3, top, 3, h);
    g.globalAlpha = 1;
  }
  // roof furniture
  const rr = rnd(o.seed || ((x * 13 + top) | 0));
  if (o.roof !== false) {
    g.fillStyle = o.color || '#160b2e';
    const rw = w * (.16 + rr() * .25);
    g.fillRect(x + w * (.25 + rr() * .4), top - 18 - rr() * 30, rw, 18 + rr() * 32);
    if (rr() > .35) {
      g.fillRect(x + w * .7, top - 60 - rr() * 55, 2, 100 + rr() * 30);
      g.fillStyle = rr() > .5 ? '#4cf6ff' : '#ff47b8';
      g.beginPath(); g.arc(x + w * .7, top - 60 - rr() * 20, 2.2, 0, TAU); g.fill();
    }
  }
  // window matrix
  const density = o.density === undefined ? .30 : o.density;
  g.save();
  g.globalAlpha = o.alpha === undefined ? .72 : o.alpha;
  const pal = o.palette || ['#2ef3ff', '#ff43bd', '#ffb84a', '#ab8dff'];
  for (let yy = top + 22; yy < bottom - 16; yy += 19) {
    for (let xx = x + 11; xx < x + w - 7; xx += 15) {
      if (rr() > density) continue;
      g.fillStyle = pal[(rr() * pal.length) | 0];
      g.globalAlpha = (o.alpha === undefined ? .72 : o.alpha) * (.35 + rr() * .65);
      g.fillRect(xx, yy, 7, 10);
    }
  }
  g.restore();
  // facade utility strips
  if (o.strips) {
    for (let i = 0; i < o.strips; i++) {
      const sx = x + 16 + rr() * (w - 26);
      g.fillStyle = pal[(rr() * pal.length) | 0];
      g.globalAlpha = .4 + rr() * .35;
      g.fillRect(sx, top + 8, 2, h * (.2 + rr() * .55));
    }
    g.globalAlpha = 1;
  }
  // a rooftop edge glint
  g.fillStyle = 'rgba(255,255,255,.15)'; g.fillRect(x, top, w, 1.5);
}

function cyberSignPanel(g, x, y, w, h, color) {
  cyberPanel(g, x, y, w, h, color, .8);
  // data ticks
  g.save();
  g.fillStyle = color; g.globalAlpha = .55;
  for (let i = 0; i < 5; i++) g.fillRect(x + 10 + i * 8, y + h - 10, 3, 4);
  g.restore();
}

function cyberCar(g, x, y, dir, colorA_, t, idx) {
  g.save();
  g.globalCompositeOperation = 'lighter';
  const len = 70 + (idx % 3) * 24;
  const grad = g.createLinearGradient(x, y, x - dir * len, y);
  grad.addColorStop(0, cA(colorA_, .55));
  grad.addColorStop(1, cA(colorA_, 0));
  g.strokeStyle = grad; g.lineWidth = 3.5; g.lineCap = 'round';
  g.beginPath(); g.moveTo(x, y); g.lineTo(x - dir * len, y); g.stroke();
  g.fillStyle = 'rgba(255,255,255,.9)';
  g.beginPath(); g.ellipse(x, y, 5.5, 2.2, 0, 0, TAU); g.fill();
  g.fillStyle = cA(colorA_, .28);
  g.beginPath(); g.ellipse(x - 8, y, 12, 4, 0, 0, TAU); g.fill();
  g.restore();
}

function prepareCyber() {
  const HZ = CYB.horizon;
  const bg = document.createElement('canvas');
  bg.width = W; bg.height = H;
  const g = bg.getContext('2d');
  const r = rnd(913);

  // --- night sky -------------------------------------------------------
  const sky = g.createLinearGradient(0, 0, 0, HZ);
  sky.addColorStop(0, '#05020c');
  sky.addColorStop(.42, '#110827');
  sky.addColorStop(.75, '#28113d');
  sky.addColorStop(1, '#5d154f');
  g.fillStyle = sky; g.fillRect(0, 0, W, HZ);
  // stars (very few; the city provides most light)
  for (let i = 0; i < 110; i++) {
    const x = r() * W, y = r() * (HZ - 160);
    g.fillStyle = `rgba(222,220,255,${.08 + r() * .38})`;
    g.fillRect(x, y, .8 + r() * 1.6, .8 + r() * 1.6);
  }

  // --- holographic moon ------------------------------------------------
  g.save();
  const mx = 1024, my = 166, mr = 104;
  const halo = g.createRadialGradient(mx, my, mr * .6, mx, my, mr * 2.5);
  halo.addColorStop(0, 'rgba(255,94,204,.18)');
  halo.addColorStop(1, 'rgba(255,94,204,0)');
  g.fillStyle = halo; g.fillRect(mx - mr * 3, my - mr * 3, mr * 6, mr * 6);
  const moon = g.createRadialGradient(mx - 30, my - 30, 4, mx, my, mr);
  moon.addColorStop(0, '#ffd3f3');
  moon.addColorStop(.45, '#df71cb');
  moon.addColorStop(1, '#5a1a6c');
  g.fillStyle = moon; g.beginPath(); g.arc(mx, my, mr, 0, TAU); g.fill();
  // digital scan cuts
  g.globalCompositeOperation = 'destination-out';
  for (let y = my - mr + 9; y < my + mr; y += 14) {
    g.fillStyle = 'rgba(0,0,0,.25)';
    g.fillRect(mx - mr, y, mr * 2, 3 + r() * 3);
  }
  g.globalCompositeOperation = 'source-over';
  g.strokeStyle = 'rgba(34,243,255,.8)'; g.lineWidth = 2.4;
  g.shadowColor = '#22f3ff'; g.shadowBlur = 16;
  g.beginPath(); g.arc(mx, my, mr + 15, Math.PI * 1.12, Math.PI * 1.92); g.stroke();
  g.strokeStyle = 'rgba(255,47,179,.7)';
  g.beginPath(); g.arc(mx, my, mr + 24, Math.PI * .18, Math.PI * .58); g.stroke();
  g.restore();

  // --- city layer (re-used for its reflection in the wet street) -------
  const city = document.createElement('canvas');
  city.width = W; city.height = H;
  const c = city.getContext('2d');
  // far skyline
  const far = rnd(401);
  for (let x = -50; x < W + 40;) {
    const w = 46 + far() * 62, top = 390 + far() * 150;
    cyberBuilding(c, x, w, top, {
      color: far() > .5 ? '#130a28' : '#180d30', density: .13, alpha: .4,
      seed: (x * 7 + top) | 0, roof: far() > .5, strips: 1,
      palette: ['#2ef3ff', '#ff43bd', '#a98aff']
    });
    x += w + 16 + far() * 20;
  }
  // middle skyline
  const mid = rnd(402);
  for (let x = -20; x < W + 40;) {
    const w = 70 + mid() * 80, top = 330 + mid() * 150;
    cyberBuilding(c, x, w, top, {
      color: mid() > .5 ? '#1a0d34' : '#211143', density: .22, alpha: .58,
      seed: (x * 11 + top) | 0, strips: 2, edge: mid() > .55 ? 'rgba(255,47,179,.55)' : 'rgba(34,243,255,.4)'
    });
    x += w + 28 + mid() * 16;
  }
  // foreground blocks that frame the street
  const blocks = [
    { x: -60, w: 300, top: 128, color: '#1a0c33', seed: 51, density: .24, strips: 3, edge: 'rgba(255,47,179,.55)' },
    { x: 262, w: 168, top: 430, color: '#170d2d', seed: 52, density: .25, strips: 1 },
    { x: 452, w: 282, top: 388, color: '#1c0f38', seed: 53, density: .26, strips: 2 },
    { x: 758, w: 202, top: 452, color: '#180c30', seed: 54, density: .22, strips: 1 },
    { x: 982, w: 286, top: 330, color: '#211041', seed: 55, density: .25, strips: 2, edge: 'rgba(34,243,255,.45)' },
    { x: 1338, w: 342, top: 82, color: '#1d0d37', seed: 56, density: .24, strips: 3, edge: 'rgba(255,47,179,.55)' }
  ];
  for (const b of blocks) cyberBuilding(c, b.x, b.w, b.top, b);

  // signs (they are part of the city and will be mirrored by the street)
  cyberSignPanel(c, 28, 176, 92, 252, '#ff3cba');
  cyberGlyph(c, '赛博', 74, 234, 48, '#ff56c7', { vertical: true, gap: 82, glow: 30, core: '#ff8ada' });
  cyberPanel(c, 490, 112, 430, 136, '#29e6ff', .8);
  cyberGlyph(c, '霓虹', 705, 180, 84, '#39f0ff', { vertical: false, glow: 38, core: '#a9fbff' });
  cyberSignPanel(c, 1390, 106, 126, 302, '#ff3cba');
  cyberGlyph(c, '龍', 1453, 196, 108, '#ff49c4', { vertical: true, glow: 44, core: '#ffb2eb' });
  cyberGlyph(c, '夜', 1453, 315, 54, '#40efff', { vertical: true, glow: 25, core: '#c5fcff' });
  // smaller signage
  cyberPanel(c, 1140, 448, 82, 118, '#ffb84a', .72);
  cyberGlyph(c, '雨', 1181, 480, 41, '#ffc866', { vertical: true, glow: 20, core: '#ffe6b0' });
  cyberPanel(c, 332, 478, 74, 138, '#31e8ff', .7);
  cyberGlyph(c, '电子', 369, 514, 31, '#54efff', { vertical: true, gap: 51, glow: 22, core: '#b9fbff' });
  cyberPanel(c, 890, 484, 88, 130, '#b18aff', .7);
  cyberGlyph(c, '未来', 934, 520, 33, '#c2a3ff', { vertical: true, gap: 54, glow: 22, core: '#e7d8ff' });
  // a neon temple-gate silhouette on a rooftop
  c.save();
  c.translate(168, 486); c.strokeStyle = '#ff4bc7'; c.lineWidth = 3;
  c.shadowColor = '#ff4bc7'; c.shadowBlur = 14;
  c.beginPath(); c.moveTo(-38, 20); c.lineTo(-32, 0); c.lineTo(-18, 0); c.lineTo(-18, -22); c.lineTo(-30, -26);
  c.moveTo(38, 20); c.lineTo(32, 0); c.lineTo(18, 0); c.lineTo(18, -22); c.lineTo(30, -26);
  c.moveTo(-18, 5); c.lineTo(18, 5); c.stroke();
  c.restore();
  // roof support mast for the big billboard
  c.fillStyle = '#24123e';
  c.fillRect(664, 247, 5, 143);
  c.fillRect(774, 247, 5, 143);
  c.fillRect(902, 247, 4, 80);

  // --- draw the city into the frame ------------------------------------
  g.drawImage(city, 0, 0);

  // --- wet street -------------------------------------------------------
  const street = g.createLinearGradient(0, HZ, 0, H);
  street.addColorStop(0, '#160d2f');
  street.addColorStop(.3, '#0e0820');
  street.addColorStop(1, '#04030a');
  g.fillStyle = street; g.fillRect(0, HZ, W, H - HZ);
  // reflection of the city, softened and faded by the asphalt
  g.save();
  g.beginPath(); g.rect(0, HZ, W, H - HZ); g.clip();
  g.filter = 'blur(5px)';
  g.globalAlpha = .34;
  // A vertically compressed mirror keeps the sign reflections on the visible street.
  const kReflect = .30;
  g.translate(0, HZ + kReflect * HZ);
  g.scale(1, -kReflect);
  g.drawImage(city, 0, 0);
  g.restore();
  // fade the reflection into the foreground
  const streetFade = g.createLinearGradient(0, HZ, 0, H);
  streetFade.addColorStop(0, 'rgba(4,2,10,.08)');
  streetFade.addColorStop(.55, 'rgba(4,2,10,.28)');
  streetFade.addColorStop(1, 'rgba(3,1,7,.78)');
  g.fillStyle = streetFade; g.fillRect(0, HZ, W, H - HZ);
  // perspective lane lines converging on the vanishing point
  g.save();
  g.globalCompositeOperation = 'lighter';
  for (let i = -5; i <= 5; i++) {
    g.strokeStyle = i % 2 === 0 ? 'rgba(34,243,255,.15)' : 'rgba(255,47,179,.12)';
    g.lineWidth = 1.4;
    g.beginPath(); g.moveTo(CX + i * 80, HZ); g.lineTo(CX + i * 340, H); g.stroke();
  }
  for (let k = 0; k < 7; k++) {
    const y = HZ + Math.pow(k / 7, 1.8) * (H - HZ);
    g.strokeStyle = 'rgba(190,190,255,.11)'; g.lineWidth = 1;
    g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke();
  }
  g.restore();
  // bright vertical reflections where the big signs sit
  const cols = [
    { x: 74, color: '255,47,179', w: 140, a: .22 },
    { x: 631, color: '34,243,255', w: 260, a: .16 },
    { x: 1453, color: '255,47,179', w: 200, a: .21 },
    { x: 934, color: '177,138,255', w: 110, a: .13 }
  ];
  g.save();
  g.globalCompositeOperation = 'lighter';
  for (const col of cols) {
    const gr = g.createLinearGradient(col.x, HZ, col.x, H);
    gr.addColorStop(0, `rgba(${col.color},${col.a})`);
    gr.addColorStop(.35, `rgba(${col.color},${col.a * .45})`);
    gr.addColorStop(1, `rgba(${col.color},0)`);
    g.fillStyle = gr;
    g.beginPath();
    g.moveTo(col.x - 12, HZ); g.lineTo(col.x + 12, HZ);
    g.lineTo(col.x + col.w / 2, H); g.lineTo(col.x - col.w / 2, H); g.closePath(); g.fill();
  }
  g.restore();
  // puddles and ripples
  for (let i = 0; i < 28; i++) {
    const x = r() * W, y = HZ + 40 + r() * 160;
    const rx = 24 + r() * 90, ry = 2 + r() * 6;
    g.fillStyle = i % 2 ? 'rgba(34,243,255,.08)' : 'rgba(255,47,179,.08)';
    g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, TAU); g.fill();
    g.strokeStyle = i % 2 ? 'rgba(34,243,255,.28)' : 'rgba(255,47,179,.24)';
    g.lineWidth = 1;
    g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, TAU); g.stroke();
  }
  // scan strips across the wet asphalt
  for (let i = 0; i < 100; i++) {
    const x = r() * W, y = HZ + 12 + r() * 195;
    g.fillStyle = i % 2 ? 'rgba(34,243,255,.12)' : 'rgba(255,47,179,.10)';
    g.fillRect(x, y, 18 + r() * 110, 1 + r() * 1.3);
  }

  // --- street-level technical overlay ----------------------------------
  g.save();
  g.fillStyle = 'rgba(160,190,220,.30)';
  g.font = '500 10px "Avenir Next","Helvetica Neue",sans-serif';
  g.textAlign = 'left';
  g.fillText('NIGHT CITY  ·  RAIN 87%  ·  SECTOR 05', 72, 858);
  g.textAlign = 'right';
  g.fillText('LOCAL TIME 23:47  /  GRID ONLINE', W - 72, 858);
  g.restore();

  // --- frame: two neon hairlines --------------------------------------
  g.save();
  g.strokeStyle = 'rgba(34,243,255,.32)'; g.lineWidth = 1.2;
  g.strokeRect(22, 22, W - 44, H - 44);
  g.strokeStyle = 'rgba(255,47,179,.22)';
  g.strokeRect(29, 29, W - 58, H - 58);
  g.strokeStyle = 'rgba(34,243,255,.7)'; g.lineWidth = 2.5;
  for (const [x, y, sx, sy] of [[22, 22, 1, 1], [W - 22, 22, -1, 1], [22, H - 22, 1, -1], [W - 22, H - 22, -1, -1]]) {
    g.beginPath(); g.moveTo(x + 46 * sx, y); g.lineTo(x, y); g.lineTo(x, y + 46 * sy); g.stroke();
  }
  g.restore();

  CYB.bg = bg;

  // --- rain drops -------------------------------------------------------
  const rainSeed = rnd(564);
  CYB.rainFar = []; CYB.rainNear = [];
  for (let i = 0; i < 64; i++) {
    CYB.rainFar.push({ x: rainSeed() * (W + 240) - 120, y: rainSeed() * (H + 200), l: 8 + rainSeed() * 12, s: 240 + rainSeed() * 200, a: .08 + rainSeed() * .16 });
  }
  for (let i = 0; i < 38; i++) {
    CYB.rainNear.push({ x: rainSeed() * (W + 300) - 150, y: rainSeed() * (H + 200), l: 16 + rainSeed() * 22, s: 520 + rainSeed() * 260, a: .14 + rainSeed() * .2 });
  }
  // --- scanline texture ------------------------------------------------
  const sc = document.createElement('canvas'); sc.width = W; sc.height = H;
  const sg = sc.getContext('2d');
  sg.fillStyle = 'rgba(0,0,0,.10)';
  for (let y = 0; y < H; y += 4) sg.fillRect(0, y, W, 1);
  sg.fillStyle = 'rgba(255,255,255,.022)';
  for (let y = 1; y < H; y += 4) sg.fillRect(0, y + 1, W, 1);
  CYB.scan = sc;
}

function drawCyberLabel(g) {
  g.save();
  g.fillStyle = 'rgba(4,3,13,.86)';
  g.fillRect(66, 54, 410, 86);
  g.strokeStyle = 'rgba(34,243,255,.65)'; g.lineWidth = 1.6;
  g.strokeRect(66.5, 54.5, 409, 85);
  g.fillStyle = 'rgba(255,47,179,.7)'; g.fillRect(66, 54, 4, 86);
  g.fillStyle = 'rgba(34,243,255,.55)';
  g.fillRect(426, 74, 24, 3); g.fillRect(434, 82, 16, 3); g.fillRect(422, 90, 28, 3);
  g.shadowColor = '#ff41c1'; g.shadowBlur = 18;
  g.fillStyle = '#e8fdff';
  g.font = '600 25px "Songti SC","STSong",serif';
  g.textAlign = 'left'; g.textBaseline = 'alphabetic';
  g.fillText('伍 · 赛博霓虹', 88, 95);
  g.shadowBlur = 0;
  g.fillStyle = 'rgba(150,235,245,.62)';
  g.font = '500 10px "Avenir Next","Helvetica Neue",sans-serif';
  g.fillText('C Y B E R P U N K   N E O N   N I G H T   ·   0 5 / 0 6', 90, 116);
  g.restore();
}

/* ---------- emissive dragon -------------------------------------------- */
function cyberLeg(g, leg, t, far) {
  const s = leg.scale;
  const alpha = far ? .55 : .95;
  g.save();
  g.globalAlpha *= alpha;
  // black glass limb
  taperStroke(g, [leg.shoulder, leg.elbow], 'rgba(7,4,19,.94)', 35 * s, 24 * s, 'capsule');
  taperStroke(g, [leg.elbow, leg.wrist], 'rgba(7,4,19,.94)', 24 * s, 15 * s, 'capsule');
  taperStroke(g, [leg.wrist, leg.palm], 'rgba(7,4,19,.94)', 15 * s, 13 * s, 'capsule');
  // neon edges
  const col = leg.back ? CYB.cyan : CYB.magenta;
  neonCapsule(g, [leg.shoulder, leg.elbow], col, 2.3 * s, 1.7 * s, .82, 2.2);
  neonCapsule(g, [leg.elbow, leg.wrist], CYB.cyan, 1.9 * s, 1.2 * s, .8, 2);
  // joints
  g.save(); g.globalCompositeOperation = 'lighter';
  const jc = leg.back ? CYB.magenta : CYB.cyan;
  for (const p of [leg.elbow, leg.wrist]) {
    const gr = g.createRadialGradient(p.x, p.y, 0, p.x, p.y, 18 * s);
    gr.addColorStop(0, cA(jc, .7)); gr.addColorStop(.32, cA(jc, .24)); gr.addColorStop(1, cA(jc, 0));
    g.fillStyle = gr; g.beginPath(); g.arc(p.x, p.y, 18 * s, 0, TAU); g.fill();
    g.fillStyle = cA(CYB.white, .8); g.beginPath(); g.arc(p.x, p.y, 2.2 * s, 0, TAU); g.fill();
  }
  g.restore();
  // claws: dark silhouette with neon tips
  for (const c of leg.claws) {
    drawClaw(g, c, 'rgba(5,3,14,.96)', 12 * s, 'fill');
    neonCapsule(g, [c[1], c[2]], far ? CYB.violet : CYB.cyan, 2.2 * s, .5 * s, .82, 2.2);
  }
  g.restore();
}

function cyberFin(g, rig, nodeIdx, scale, t, phase) {
  const n = rig.nodes[nodeIdx];
  const hub = { x: n.x + n.ux * (n.r * .70), y: n.y + n.uy * (n.r * .70) };
  // holographic hub
  g.save();
  g.globalCompositeOperation = 'lighter';
  const gr = g.createRadialGradient(hub.x, hub.y, 0, hub.x, hub.y, 46 * scale);
  gr.addColorStop(0, 'rgba(111,243,255,.38)');
  gr.addColorStop(1, 'rgba(111,243,255,0)');
  g.fillStyle = gr; g.beginPath(); g.arc(hub.x, hub.y, 46 * scale, 0, TAU); g.fill();
  g.restore();
  for (let k = 0; k < 4; k++) {
    const swing = Math.sin(t * 1.45 + phase + k * .6);
    const ang = 1.59 + (k - 1.5) * .22 + swing * .055;
    const L = (118 - k * 16) * scale * (1 + .025 * swing);
    g.save();
    g.globalCompositeOperation = 'lighter';
    g.translate(hub.x, hub.y);
    g.transform(n.tx, n.ty, n.ux, n.uy, 0, 0);
    g.rotate(ang);
    const blade = new Path2D();
    blade.moveTo(18, -9 * scale);
    blade.quadraticCurveTo(L * .42, -21 * scale, L * .82, -2 * scale);
    blade.lineTo(L, 0);
    blade.quadraticCurveTo(L * .55, 14 * scale, 18, 9 * scale);
    blade.closePath();
    const grad = g.createLinearGradient(0, 0, L, 0);
    grad.addColorStop(0, k % 2 ? 'rgba(255,47,179,.32)' : 'rgba(34,243,255,.32)');
    grad.addColorStop(.65, k % 2 ? 'rgba(147,104,255,.15)' : 'rgba(34,243,255,.12)');
    grad.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = grad; g.fill(blade);
    // membrane ribs
    for (const f of [.25, .5, .75]) {
      const x = 24 + (L - 24) * f;
      g.strokeStyle = k % 2 ? 'rgba(255,137,222,.5)' : 'rgba(137,249,255,.55)';
      g.lineWidth = 1.1;
      g.beginPath(); g.moveTo(x, -9 * scale * (1 - f * .55)); g.lineTo(x, 9 * scale * (1 - f * .55)); g.stroke();
    }
    g.strokeStyle = k % 2 ? 'rgba(255,110,212,.8)' : 'rgba(116,247,255,.85)';
    g.lineWidth = 1.5;
    g.stroke(blade);
    // scanlines inside the membrane
    g.save(); g.clip(blade);
    for (let yy = -14; yy <= 14; yy += 4) {
      g.strokeStyle = k % 2 ? 'rgba(255,160,235,.12)' : 'rgba(150,250,255,.12)';
      g.lineWidth = 1;
      g.beginPath(); g.moveTo(20, yy * scale); g.lineTo(L, yy * scale); g.stroke();
    }
    g.restore();
    g.restore();
  }
}

function cyberTail(g, rig, t) {
  for (const tuft of rig.tail) {
    const pts = tuft.pts;
    const path = smoothPath(pts);
    g.save();
    g.lineCap = 'round'; g.lineJoin = 'round';
    g.strokeStyle = 'rgba(5,3,15,.95)'; g.lineWidth = tuft.w * 2.4; g.stroke(path);
    g.restore();
    neonPath(g, path, tuft.k % 2 ? CYB.cyan : CYB.magenta, 1.4, .8, 2.5);
  }
}

function cyberAntlers(g, branches, far) {
  // all tubes share one glow pass: draw glow capsules first, then cores
  for (const b of branches) {
    g.save();
    g.globalCompositeOperation = 'lighter';
    taperStroke(g, b.pts, far ? 'rgba(34,243,255,.10)' : 'rgba(34,243,255,.18)', b.w * 3.0, b.w * 1.2, 'capsule');
    taperStroke(g, b.pts, far ? 'rgba(34,243,255,.20)' : 'rgba(40,220,255,.35)', b.w * 1.5, b.w * .63, 'capsule');
    taperStroke(g, b.pts, far ? 'rgba(139,224,255,.62)' : 'rgba(227,253,255,.96)', b.w * .62, b.w * .24, 'capsule');
    g.restore();
  }
  // glowing joints
  g.save();
  g.globalCompositeOperation = 'lighter';
  for (const b of branches) {
    for (let i = 1; i < b.pts.length - 1; i++) {
      g.fillStyle = far ? 'rgba(255,47,179,.5)' : 'rgba(255,100,206,.9)';
      g.beginPath(); g.arc(b.pts[i].x, b.pts[i].y, b.w * .24, 0, TAU); g.fill();
    }
  }
  g.restore();
}

function cyberHead(g, rig, t) {
  const h = rig.head;
  g.save();
  g.translate(h.x, h.y);
  g.rotate(h.a);
  g.scale(h.s, h.s);
  // aura
  g.save();
  g.globalCompositeOperation = 'lighter';
  g.drawImage(CYB.finGlow || (CYB.finGlow = (() => {
    const c = document.createElement('canvas'); c.width = c.height = 420;
    const q = c.getContext('2d');
    const gr = q.createRadialGradient(210, 210, 10, 210, 210, 205);
    gr.addColorStop(0, 'rgba(255,47,179,.18)');
    gr.addColorStop(.5, 'rgba(80,70,255,.06)');
    gr.addColorStop(1, 'rgba(0,0,0,0)');
    q.fillStyle = gr; q.fillRect(0, 0, 420, 420);
    return c;
  })()), -75, -150, 420, 420);
  g.restore();

  cyberAntlers(g, rig.antlersFar, true);
  for (const b of rig.beard) {
    neonCapsule(g, b, CYB.magenta, 2.4, .6, .72, 2.2);
  }
  // jaws: black glass with neon outlines
  const lower = smoothPath(HEAD_GEOM.lower.map(([x, y]) => ({ x, y })), true);
  g.fillStyle = 'rgba(8,4,20,.95)'; g.fill(lower);
  neonPath(g, lower, CYB.magenta, 2.4, .85, 3.2);
  const upper = smoothPath(HEAD_GEOM.upper.map(([x, y]) => ({ x, y })), true);
  g.fillStyle = 'rgba(10,6,25,.96)'; g.fill(upper);
  neonPath(g, upper, CYB.cyan, 2.6, .95, 3.6);
  fillPoly(g, HEAD_GEOM.ear, 'rgba(8,4,20,.95)');
  // fangs
  for (const f of HEAD_GEOM.fangsUpper) {
    fillPoly(g, [
      { x: f.x - f.w / 2, y: f.y }, { x: f.x + f.w / 2, y: f.y - 1 }, { x: f.x + .5, y: f.y + f.h }
    ], 'rgba(214,252,255,.9)');
  }
  for (const f of HEAD_GEOM.fangsLower) {
    fillPoly(g, [
      { x: f.x - f.w / 2, y: f.y }, { x: f.x + f.w / 2, y: f.y - 2 }, { x: f.x + .5, y: f.y - f.h }
    ], 'rgba(255,206,246,.9)');
  }
  // cheek and brow neon
  const cheek = new Path2D();
  cheek.arc(42, -15, 18, -1.9, .7);
  cheek.arc(45, -18, 27, -2.2, .15);
  neonPath(g, cheek, CYB.magenta, 1.4, .65, 2.2);
  g.save();
  g.globalCompositeOperation = 'lighter';
  const brow = new Path2D();
  brow.moveTo(30, -45); brow.quadraticCurveTo(51, -58, 80, -49);
  g.strokeStyle = 'rgba(34,243,255,.9)'; g.lineWidth = 3; g.lineCap = 'round'; g.stroke(brow);
  g.restore();
  // nose
  g.fillStyle = 'rgba(8,4,20,.96)';
  g.beginPath(); g.ellipse(HEAD_GEOM.nose.x, HEAD_GEOM.nose.y, HEAD_GEOM.nose.rx, HEAD_GEOM.nose.ry, -0.2, 0, TAU); g.fill();
  neonPath(g, (() => { const p = new Path2D(); p.ellipse(HEAD_GEOM.nose.x, HEAD_GEOM.nose.y, HEAD_GEOM.nose.rx, HEAD_GEOM.nose.ry, -0.2, 0, TAU); return p; })(), CYB.cyan, 1.3, .6, 2);
  // eye
  g.save();
  g.globalCompositeOperation = 'lighter';
  const eyeG = g.createRadialGradient(HEAD_GEOM.eye.x, HEAD_GEOM.eye.y, 0, HEAD_GEOM.eye.x, HEAD_GEOM.eye.y, 30);
  eyeG.addColorStop(0, 'rgba(255,144,232,.9)');
  eyeG.addColorStop(.25, 'rgba(255,47,179,.52)');
  eyeG.addColorStop(1, 'rgba(255,47,179,0)');
  g.fillStyle = eyeG; g.beginPath(); g.arc(HEAD_GEOM.eye.x, HEAD_GEOM.eye.y, 30, 0, TAU); g.fill();
  g.fillStyle = '#ffd8fa';
  g.beginPath(); g.ellipse(HEAD_GEOM.eye.x, HEAD_GEOM.eye.y, 9.4, 6.4, -.18, 0, TAU); g.fill();
  g.fillStyle = 'rgba(28,7,38,.95)';
  g.beginPath(); g.ellipse(HEAD_GEOM.eye.x + 2, HEAD_GEOM.eye.y + .5, 3.2, 5.7, -.1, 0, TAU); g.fill();
  g.restore();
  // forehead crest (holographic shard)
  const crest = new Path2D();
  crest.moveTo(27, -58); crest.lineTo(18, -82); crest.lineTo(35, -72); crest.lineTo(39, -92);
  crest.lineTo(52, -69); crest.lineTo(66, -80); crest.lineTo(62, -62); crest.closePath();
  g.fillStyle = 'rgba(13,7,30,.9)'; g.fill(crest);
  neonPath(g, crest, CYB.magenta, 1.6, .85, 2.5);

  cyberAntlers(g, rig.antlers, false);
  // whiskers: long emissive barbels with a dashed holo shadow
  for (let wi = 0; wi < rig.whiskers.length; wi++) {
    const w = rig.whiskers[wi];
    const path = smoothPath(w.pts);
    neonPath(g, path, wi === 0 ? CYB.cyan : CYB.magenta, 2.0, .9, 3.2);
    g.save();
    g.globalCompositeOperation = 'lighter';
    g.strokeStyle = wi === 0 ? 'rgba(255,47,179,.45)' : 'rgba(34,243,255,.4)';
    g.lineWidth = 1.1; g.setLineDash([5, 9]); g.lineDashOffset = -t * 80;
    g.stroke(path);
    g.restore();
    // terminal spark
    const tip = w.pts[w.pts.length - 1];
    g.save();
    g.globalCompositeOperation = 'lighter';
    const gr2 = g.createRadialGradient(tip.x, tip.y, 0, tip.x, tip.y, 14);
    gr2.addColorStop(0, 'rgba(255,255,255,.88)');
    gr2.addColorStop(.35, cA(wi === 0 ? CYB.cyan : CYB.magenta, .5));
    gr2.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = gr2; g.beginPath(); g.arc(tip.x, tip.y, 14, 0, TAU); g.fill();
    g.restore();
  }
  // a cyber "visor" seam across the brow
  g.save();
  g.globalCompositeOperation = 'lighter';
  g.strokeStyle = 'rgba(34,243,255,.35)'; g.lineWidth = 1.2;
  g.beginPath(); g.moveTo(18, -39); g.quadraticCurveTo(41, -29, 82, -43); g.stroke();
  g.restore();
  g.restore();
}

function cyberDragon(g, rig, t) {
  // holographic fins behind the body
  cyberFin(g, rig, 5, 1.0 * RIG_SCALE, t, .3);
  cyberFin(g, rig, 33, .78 * RIG_SCALE, t, 2.2);
  // far limbs
  for (const leg of rig.legs) if (leg.back) cyberLeg(g, leg, t, true);
  cyberTail(g, rig, t);
  for (const s of rig.spines) {
    fillPoly(g, [s.a, s.tip, s.b], 'rgba(8,4,20,.94)');
  }
  // spine shards: one glow pass for all tips
  const tips = new Path2D();
  for (const s of rig.spines) {
    tips.moveTo((s.a.x + s.b.x) / 2, (s.a.y + s.b.y) / 2);
    tips.lineTo(s.tip.x, s.tip.y);
  }
  neonPath(g, tips, CYB.magenta, 1.3, .65, 2.4);
  // mane: black glass fins with magenta veins
  for (const tuft of rig.mane) {
    g.fillStyle = 'rgba(10,5,23,.93)';
    g.fill(manePath(tuft));
    neonPath(g, manePath(tuft), CYB.magenta, 1.5, .75, 2.6);
    // cyan inner vein
    const vein = new Path2D();
    const a = { x: (tuft.rootA.x + tuft.rootB.x) / 2, y: (tuft.rootA.y + tuft.rootB.y) / 2 };
    vein.moveTo(a.x, a.y); vein.quadraticCurveTo(tuft.ctrl1.x, tuft.ctrl1.y, tuft.tip.x, tuft.tip.y);
    neonPath(g, vein, CYB.cyan, 1.2, .55, 2.2);
  }
  // body: black glass
  fillBody(g, rig, 'rgba(6,3,16,.96)', 0);
  // glowing scale seams and contours
  g.save();
  g.globalCompositeOperation = 'lighter';
  g.lineCap = 'round';
  // contour paths
  const top = [], bottom = [], spine = [];
  for (let j = 1; j < NSP - 2; j++) {
    const n = rig.nodes[j];
    top.push({ x: n.x + n.ux * n.r * .86, y: n.y + n.uy * n.r * .86 });
    bottom.push({ x: n.x - n.ux * n.r * .86, y: n.y - n.uy * n.r * .86 });
    spine.push({ x: n.x, y: n.y });
  }
  neonPath(g, smoothPath(top), CYB.cyan, 2.4, .95, 4.2);
  neonPath(g, smoothPath(bottom), CYB.magenta, 2.0, .8, 3.2);
  // dashed holographic spine
  const sp = smoothPath(spine);
  g.save();
  g.globalCompositeOperation = 'lighter';
  g.strokeStyle = 'rgba(147,104,255,.75)';
  g.lineWidth = 1.7; g.setLineDash([12, 10]); g.lineDashOffset = -t * 30;
  g.stroke(sp);
  g.restore();
  // scales — alternating cyan and magenta crescents
  for (let j = 6; j < NSP - 8; j += 2) {
    const n = rig.nodes[j];
    const col = (j / 2) % 2 ? CYB.cyan : CYB.magenta;
    g.save();
    g.translate(n.x + n.ux * n.r * .09, n.y + n.uy * n.r * .09);
    g.rotate(Math.atan2(n.ty, n.tx));
    g.strokeStyle = cA(col, .55);
    g.lineWidth = 3.4;
    g.beginPath(); g.arc(0, 0, n.r * .34, .14, Math.PI * 1.02); g.stroke();
    g.strokeStyle = cA(col, .9);
    g.lineWidth = 1.3;
    g.beginPath(); g.arc(0, 0, n.r * .34, .14, Math.PI * 1.02); g.stroke();
    g.restore();
  }
  // seams at regular joints
  const seams = new Path2D();
  for (let j = 4; j < NSP - 6; j += 4) {
    const n = rig.nodes[j];
    seams.moveTo(n.x + n.ux * n.r * .78, n.y + n.uy * n.r * .78);
    seams.lineTo(n.x - n.ux * n.r * .05, n.y - n.uy * n.r * .05);
  }
  g.save();
  g.strokeStyle = 'rgba(255,92,207,.6)'; g.lineWidth = 1.2; g.stroke(seams);
  g.restore();
  // glowing nodes (four on the spine)
  for (let j = 8; j < NSP - 8; j += 12) {
    const n = rig.nodes[j];
    const gr = g.createRadialGradient(n.x, n.y, 0, n.x, n.y, n.r * .65);
    gr.addColorStop(0, 'rgba(255,255,255,.5)');
    gr.addColorStop(.2, 'rgba(111,243,255,.3)');
    gr.addColorStop(1, 'rgba(111,243,255,0)');
    g.fillStyle = gr; g.beginPath(); g.arc(n.x, n.y, n.r * .65, 0, TAU); g.fill();
  }
  g.restore();
  // near legs
  for (const leg of rig.legs) if (!leg.back) cyberLeg(g, leg, t, false);
  // cyan/magenta rim light behind the head
  cyberHead(g, rig, t);
  // tiny holographic particles leaving scales
  g.save();
  g.globalCompositeOperation = 'lighter';
  const r = rnd(641);
  for (let i = 0; i < 28; i++) {
    const n = rig.nodes[(r() * NSP) | 0];
    const a = r() * TAU, d = n.r + 8 + r() * 40;
    const x = n.x + Math.cos(a) * d, y = n.y + Math.sin(a) * d - ((t * (8 + r() * 14)) % 30);
    g.fillStyle = i % 2 ? cA(CYB.cyan, .35 + r() * .4) : cA(CYB.magenta, .3 + r() * .4);
    g.fillRect(x, y, 1 + r() * 2.3, 1 + r() * 2.3);
  }
  g.restore();
}

function drawCyber(g, rig, t, lt, showLabel = true) {
  if (!CYB.bg) prepareCyber();
  g.drawImage(CYB.bg, 0, 0);

  // flying traffic, far lanes
  g.save();
  g.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 6; i++) {
    const lane = i < 3 ? i : i + 1;
    const y = 230 + lane * 64 + Math.sin(t * .2 + i) * 6;
    const dir = i % 2 ? 1 : -1;
    const speed = 70 + i * 13;
    const x = mod(i * 290 + t * speed * dir + 100, W + 600) - 300;
    cyberCar(g, x, y, dir, i % 2 ? CYB.magenta : CYB.cyan, t, i);
  }
  g.restore();

  // neon pulse reflected on the wet road under the dragon
  g.save();
  g.beginPath(); g.rect(0, CYB.horizon, W, H - CYB.horizon); g.clip();
  g.globalCompositeOperation = 'lighter';
  const hx = rig.nodes[Math.min(10, NSP - 1)].x;
  const pool = g.createRadialGradient(hx, CYB.horizon + 70, 0, hx, CYB.horizon + 70, 420);
  pool.addColorStop(0, 'rgba(255,47,179,.13)');
  pool.addColorStop(.45, 'rgba(34,243,255,.05)');
  pool.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = pool; g.fillRect(0, CYB.horizon, W, H - CYB.horizon);
  // a column of reflected dragon light
  const col = g.createLinearGradient(hx, CYB.horizon, hx, H);
  col.addColorStop(0, 'rgba(255,74,198,.14)');
  col.addColorStop(.5, 'rgba(34,243,255,.06)');
  col.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = col;
  g.beginPath(); g.moveTo(hx - 22, CYB.horizon); g.lineTo(hx + 22, CYB.horizon);
  g.lineTo(hx + 130, H); g.lineTo(hx - 130, H); g.closePath(); g.fill();
  g.restore();

  // far rain
  g.save();
  g.globalCompositeOperation = 'lighter';
  g.strokeStyle = 'rgba(156,219,255,.30)'; g.lineWidth = 1;
  const farPath = new Path2D();
  for (const d of CYB.rainFar) {
    const x = mod(d.x + t * d.s * .22, W + 240) - 120;
    const y = mod(d.y + t * d.s, H + 200) - 100;
    farPath.moveTo(x, y); farPath.lineTo(x - d.l * .28, y + d.l);
  }
  g.globalAlpha = .75; g.stroke(farPath);
  g.restore();

  cyberDragon(g, rig, t);

  // near rain
  g.save();
  g.globalCompositeOperation = 'lighter';
  g.strokeStyle = 'rgba(214,239,255,.34)'; g.lineWidth = 1.4;
  const nearPath = new Path2D();
  for (const d of CYB.rainNear) {
    const x = mod(d.x + t * d.s * .24, W + 300) - 150;
    const y = mod(d.y + t * d.s, H + 200) - 100;
    nearPath.moveTo(x, y); nearPath.lineTo(x - d.l * .28, y + d.l);
  }
  g.stroke(nearPath);
  g.restore();
  // rain rings on the street
  g.save();
  g.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 16; i++) {
    const x = mod(i * 197 + Math.sin(t * .7 + i) * 40, W);
    const y = CYB.horizon + 28 + ((i * 53) % 170);
    const p = mod(t * (.45 + (i % 5) * .08) + i * .27, 1);
    g.strokeStyle = i % 2 ? `rgba(34,243,255,${.18 * (1 - p)})` : `rgba(255,47,179,${.16 * (1 - p)})`;
    g.lineWidth = 1;
    g.beginPath(); g.ellipse(x, y, 5 + p * 25, 1.2 + p * 4.2, 0, 0, TAU); g.stroke();
  }
  g.restore();
  if (showLabel) drawCyberLabel(g);
  // CRT scanlines
  g.drawImage(CYB.scan, 0, 0);
  // a faint horizontal glitch band, occasionally
  const glitch = Math.sin(t * 2.7) * Math.sin(t * .83 + 1.3);
  if (glitch > .86) {
    g.save();
    g.globalCompositeOperation = 'lighter';
    g.fillStyle = 'rgba(34,243,255,.035)';
    const gy = mod(t * 131, H);
    g.fillRect(0, gy, W, 22);
    g.fillStyle = 'rgba(255,47,179,.035)';
    g.fillRect(0, gy + 26, W, 8);
    g.restore();
  }
}
