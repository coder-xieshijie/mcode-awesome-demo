/* 11–15：印象派、点彩派、星月夜、呐喊、立体主义 */
'use strict';

/* ---------- 11 印象派 ---------- */
SCENES.push({
  id: 'impression', name: '印象派', era: '1872 年 · 莫奈《印象·日出》', frame: 'gold', boil: 6,
  bake(c) {
    const R = c.R, SUN = [1560, 210];
    background('#6f8fa8');
    const pal = [];
    for (const h of ['#3f5a78', '#4f6f8a', '#5f7f98', '#6f8fa8', '#7f9ab0', '#8fa6b8', '#a8b4c0', '#8a8fa8', '#9a94a8', '#b9a8a8', '#c9b4a8', '#d9c4b0', '#e8843a', '#f0a050', '#d9703a', '#2f4258', '#1f2f40'])
      for (const d of [-0.08, 0, 0.08]) pal.push(shade(hexRgb(h), d));
    const items = [];
    for (let y = 0; y < H; y += 6) for (let x = 0; x < WW; x += 9) {
      const px = x + rr(R, -4, 4), py = y + rr(R, -3, 3), d = Math.hypot(px - SUN[0], py - SUN[1]);
      let col = py < 330 ? mixc('#7f9ab0', '#b9a8a8', py / 330) : py < 590 ? mixc('#5f7f98', '#3f5a78', (py - 330) / 260) : mixc('#4a5a78', '#2f3f58', (py - 590) / 130);
      col = mixc(col, '#8a8fa8', 0.35 * fbm(px / 300, py / 120, 3));
      if (py < 330) col = mixc(col, '#e8843a', clamp(1 - d / 300) * 0.75);
      else if (py < 590 && Math.abs(px - SUN[0] + 14 * Math.sin(py / 17)) < 26 + (py - 330) * 0.2 && R() < 0.62) col = mixc('#e8843a', '#f0a050', R());
      if (d < 36) col = mixc('#f0a050', '#e8843a', R());
      items.push({ x: px, y: py, w: rr(R, 11, 17), h: rr(R, 4, 6.5), rot: rr(R, -0.12, 0.12), c: nearest(jitter(col, R, 0.05), pal) });
    }
    nBatch(items);
    // 远处的小船与桅杆
    const dark = [];
    for (const [bx, by, s] of [[640, 420, 1.0], [1480, 392, 0.8], [1960, 446, 1.15]]) {
      for (let i = 0; i < 26; i++) dark.push({ x: bx + rr(R, -70, 70) * s, y: by + rr(R, -5, 5) * s, w: rr(R, 12, 20) * s, h: rr(R, 4, 7) * s, rot: rr(R, -0.08, 0.08), c: nearest(jitter('#1f2f40', R, 0.1), pal) });
      for (let i = 0; i < 7; i++) dark.push({ x: bx + rr(R, -4, 4) * s, y: by - (8 + i * 6) * s, w: 7 * s, h: rr(R, 8, 12) * s, rot: rr(R, -0.1, 0.1), c: nearest('#1f2f40', pal) });
    }
    for (let x = 120; x < WW; x += rr(R, 40, 110)) {
      if (x > 1380 && x < 1740) continue;
      const h = rr(R, 50, 120);
      for (let y = 330 - h; y < 330; y += 9) dark.push({ x: x + rr(R, -1, 1), y, w: 3.4, h: 10, rot: 0, c: nearest(mixc('#3f5a78', '#8fa6b8', 0.4), pal) });
    }
    nBatch(dark);
  },
  pelican(c, rig) {
    const pal = Object.assign({}, PELICAN_PAL, {
      body: '#f6f1e4', wing: '#e6dfcc', feather: '#d2c9b2', wingtip: '#3a3a4a', tail: '#e6dfcc', neck: '#f6f1e4', head: '#f6f1e4',
      bill: '#eba63c', pouch: '#e28c3c', eyepatch: '#f0d27a', eye: '#1f2f40',
      leg: '#d9822b', legFar: '#9a5a2a', foot: '#d9822b', footFar: '#9a5a2a',
      frame: '#a83a2a', bar: '#3a2a20', saddle: '#4a3a30', tire: '#2a2a3a', rim: '#9a9a9a', spoke: '#8a8a8a', hub: '#c9a23a', crank: '#8a8a8a', pedal: '#4a3a30', chain: '#6a6a6a',
    });
    const under = {}; for (const k in pal) under[k] = shade(pal[k], -0.1);
    drawPartsFlat(rig.parts, under);
    const cs = 5, g = sampleCells(rig.parts, pal, cs), items = [], s = Math.floor(c.T * 6);
    for (let y = 0; y < g.gh; y++) for (let x = 0; x < g.gw; x++) {
      const k = g.cols[y * g.gw + x]; if (k < 0) continue;
      const h = n => hash2(x, y, 77 + n + s * 13);
      const edge = g.at(x - 1, y) < 0 || g.at(x + 1, y) < 0 || g.at(x, y - 1) < 0 || g.at(x, y + 1) < 0;
      let col = jitter(g.table[k], () => h(0), 0.1);
      if (edge) col = shade(col, -0.2);
      if (h(1) < 0.3) col = mixc(col, h(2) < 0.5 ? '#8fa6b8' : '#e8b89a', 0.3);
      items.push({ x: FX0 + x * cs + cs / 2 + (h(3) - 0.5) * 4, y: FY0 + y * cs + cs / 2 + (h(4) - 0.5) * 4, w: 9 + h(5) * 6, h: 4.5 + h(6) * 2, rot: (h(7) - 0.5) * 0.5, c: col });
    }
    nBatch(items, 14);
  },
});

/* ---------- 12 点彩派 ---------- */
SCENES.push({
  id: 'pointillism', name: '点彩派', era: '1886 年 · 修拉《大碗岛的星期天下午》', frame: 'gold', boil: 6,
  bake(c) {
    const R = c.R;
    background('#7a9a4a');
    const pal = [];
    for (const h of ['#f4f0dc', '#e9e2c4', '#c9d8e0', '#a9c4d9', '#7fa8c4', '#4f7fa8', '#3a5f8a', '#f2e6a0', '#e6d36a', '#c9c46a', '#b9c46a', '#9ab04a', '#7f9a3a', '#5f7f3a', '#3f5f3a', '#2f4a3a', '#e8a23a', '#d9623a', '#b8432e', '#8a3a4a', '#6a4a7a', '#3a3a5a', '#d9c49a', '#b89a6a', '#4a3a2a'])
      for (const d of [-0.07, 0.07]) pal.push(shade(hexRgb(h), d));
    const el = (cx, cy, rx, ry) => (x, y) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 < 1;
    // 后面的形状盖住前面的
    const shapes = [
      { t: (x, y) => y < 190, c: (x, y) => mixc('#a9c4d9', '#e9e2c4', y / 190) },
      { t: (x, y) => y >= 190 && y < 322, c: (x, y) => mixc('#4f7fa8', '#7fa8c4', fbm(x / 90, y / 30, 2)) },
      { t: (x, y) => y >= 322 && y < 362, c: () => '#3f5f3a' },
      { t: (x, y) => y >= 362 && y < 592, c: (x, y) => { const sh = fbm(x / 420, y / 160, 9); return sh > 0.56 ? mixc('#3f5f3a', '#4f6f6a', (sh - 0.56) * 4) : mixc('#b9c46a', '#9ab04a', fbm(x / 160, y / 80, 4)); } },
      { t: (x, y) => y >= 592 && y < 664, c: () => '#d9c49a' },
      { t: (x, y) => y >= 664, c: (x, y) => mixc('#5f7f3a', '#3f5f3a', (y - 664) / 56) },
      ...[[300, 250, 150, 130], [1500, 230, 170, 140], [2100, 262, 140, 120]].map(([cx, cy, rx, ry]) => ({ t: el(cx, cy, rx, ry), c: (x, y) => mixc('#2f4a3a', '#7f9a3a', clamp(0.5 - (x - cx) / rx * 0.5 - (y - cy) / ry * 0.5)) })),
      ...[[300, 16], [1500, 18], [2100, 14]].map(([cx, w]) => ({ t: (x, y) => Math.abs(x - cx) < w && y >= 320 && y < 470, c: () => '#4a3a2a' })),
      { t: (x, y) => y > 196 && y < 300 && Math.abs(x - 520) < (300 - y) * 0.42, c: () => '#f4f0dc' },          // 帆船
      { t: (x, y) => y >= 440 && y < 560 && Math.abs(x - 900) < 16 + (y - 440) * 0.3, c: () => '#3a3a5a' },        // 女人
      { t: el(900, 424, 14, 16), c: () => '#6a4a7a' },
      { t: (x, y) => el(930, 392, 62, 20)(x, y) && y < 392, c: () => '#d9623a' },                                  // 阳伞
      { t: (x, y) => y >= 430 && y < 560 && Math.abs(x - 1360) < 22, c: () => '#2f4a3a' },                         // 男人
      { t: (x, y) => y >= 398 && y < 432 && Math.abs(x - 1360) < 15, c: () => '#3a3a5a' },
      { t: (x, y) => y >= 380 && y < 400 && Math.abs(x - 1360) < 26, c: () => '#2f4a3a' },
      { t: el(1160, 552, 26, 13), c: () => '#b89a6a' },                                                           // 小狗
    ];
    const colAt = (x, y) => { let col = '#7a9a4a'; for (const s of shapes) if (s.t(x, y)) col = s.c(x, y); return col; };
    const items = [];
    for (let y = 0, row = 0; y < H; y += 6, row++) for (let x = (row % 2) * 3.5; x < WW; x += 7)
      items.push({ x: x + rr(R, -1.2, 1.2), y: y + rr(R, -1.2, 1.2), w: 6.3, h: 6.3, rot: 0.785, c: nearest(jitter(colAt(x, y), R, 0.12), pal) });
    nBatch(items);
  },
  pelican(c, rig) {
    const pal = Object.assign({}, PELICAN_PAL, {
      body: '#f6f2e2', wing: '#e6dfc6', feather: '#cfc6a8', wingtip: '#3a3a5a', tail: '#e6dfc6', neck: '#f6f2e2', head: '#f6f2e2',
      bill: '#e8a23a', pouch: '#d9623a', eyepatch: '#f2e6a0', eye: '#2f4a3a',
      leg: '#d9623a', legFar: '#8a3a4a', foot: '#d9623a', footFar: '#8a3a4a',
      frame: '#b8432e', bar: '#3a3a5a', saddle: '#4a3a2a', tire: '#3a3a5a', rim: '#b89a6a', spoke: '#8a8a7a', hub: '#e6d36a', crank: '#8a8a7a', pedal: '#4a3a2a', chain: '#6a6a5a',
    });
    const under = {}; for (const k in pal) under[k] = shade(pal[k], -0.12);
    drawPartsFlat(rig.parts, under);
    const cs = 5, g = sampleCells(rig.parts, pal, cs), items = [], s = Math.floor(c.T * 6), pure = ['#f2e6a0', '#a9c4d9', '#e8a0a8', '#c9d8e0'];
    for (let y = 0; y < g.gh; y++) for (let x = 0; x < g.gw; x++) {
      const k = g.cols[y * g.gw + x]; if (k < 0) continue;
      const h = n => hash2(x, y, 53 + n + s * 7);
      let col = jitter(g.table[k], () => h(0), 0.1);
      if (g.at(x + 1, y) < 0 || g.at(x, y + 1) < 0) col = mixc(col, '#3a5f8a', 0.55);        // 背光的一侧
      if (h(1) < 0.35) col = mixc(col, pure[Math.floor(h(2) * pure.length)], 0.45);
      items.push({ x: FX0 + x * cs + cs / 2, y: FY0 + y * cs + cs / 2, w: 5.5, h: 5.5, rot: 0.785, c: col });
    }
    nBatch(items, 12);
  },
});

/* ---------- 13 星月夜 ---------- */
const STARS = [[300, 120, 26], [520, 70, 18], [760, 160, 22], [980, 90, 20], [1240, 60, 24], [1420, 170, 18], [1620, 80, 22], [1900, 200, 20], [2080, 90, 24], [2200, 210, 18], [700, 300, 14]];
const VORT = [[1100, 230, 200, 1.7], [1760, 120, 120, 1.3]].concat(STARS.map(s => [s[0], s[1], s[2] * 3.4, 1.1]));
// 星空的流场：整体从左向右，再叠加几个旋涡
function starAngle(x, y) {
  let vx = 0.5, vy = 0.05;
  for (const v of VORT) { const dx = x - v[0], dy = y - v[1], d = Math.hypot(dx, dy) + 1e-3, w = v[3] * Math.exp(-(d * d) / (v[2] * v[2])); vx += w * -dy / d; vy += w * dx / d; }
  return Math.atan2(vy, vx);
}
SCENES.push({
  id: 'starry', name: '星月夜', era: '1889 年 · 梵高', frame: 'gold', boil: 6,
  bake(c) {
    const R = c.R, MOON = [1760, 120];
    background('#1f3a6e');
    const pal = [];
    for (const h of ['#14264f', '#1f3a6e', '#2f4f9a', '#3f6fb5', '#5f8fc9', '#8fb5d9', '#c9dcea', '#f2e9a0', '#f2d76b', '#e8a23a', '#2a4a3a', '#1a2a1a', '#3a2a1a', '#0f1a14'])
      for (const d of [-0.06, 0.06]) pal.push(shade(hexRgb(h), d));
    const skyCol = (x, y) => {
      let col = mixc('#1f3a6e', '#2f4f9a', fbm(x / 260, y / 160, 5));
      const dx = x - 1100, dy = y - 230, r = Math.hypot(dx, dy), th = Math.atan2(dy, dx);
      col = mixc(col, '#8fb5d9', (0.5 + 0.5 * Math.sin(th * 2 + r / 34)) * clamp(1 - r / 330) * 0.9);
      for (const s of STARS) col = mixc(col, '#f2e9a0', clamp(1 - Math.hypot(x - s[0], y - s[1]) / (s[2] * 3)) * 0.9);
      const dm = Math.hypot(x - MOON[0], y - MOON[1]);
      if (dm < 46) col = '#f2d76b'; else if (dm < 120) col = mixc('#f2d76b', '#e8a23a', (dm - 46) / 74);
      return col;
    };
    const items = [];
    for (let y = 0; y < 480; y += 10) for (let x = 0; x < WW; x += 15) {
      const px = x + rr(R, -6, 6), py = y + rr(R, -4, 4);
      items.push({ x: px, y: py, w: rr(R, 22, 32), h: rr(R, 5, 7), rot: starAngle(px, py) + rr(R, -0.15, 0.15), c: nearest(jitter(skyCol(px, py), R, 0.06), pal) });
    }
    // 星星与月亮的光圈
    for (const s of STARS) for (const [k, n, col] of [[1.0, 10, '#f2e9a0'], [1.7, 13, '#f2d76b'], [2.4, 16, '#8fb5d9']])
      for (let i = 0; i < n; i++) { const a = i / n * TAU + k, rr2 = s[2] * k; items.push({ x: s[0] + Math.cos(a) * rr2, y: s[1] + Math.sin(a) * rr2, w: 13, h: 4.5, rot: a + Math.PI / 2, c: nearest(col, pal) }); }
    for (const [k, n, col] of [[1.5, 14, '#f2d76b'], [2.1, 18, '#e8a23a'], [2.8, 22, '#8fb5d9']])
      for (let i = 0; i < n; i++) { const a = i / n * TAU; items.push({ x: MOON[0] + Math.cos(a) * 46 * k, y: MOON[1] + Math.sin(a) * 46 * k, w: 16, h: 5, rot: a + Math.PI / 2, c: nearest(col, pal) }); }
    // 远山
    const hy = x => 478 - 56 * fbm(x / 300, 2, 21);
    for (let x = 0; x < WW; x += 14) for (let k = 0; k < 5; k++) {
      const y = hy(x) + k * 13 + rr(R, -4, 4), a = Math.atan2(hy(x + 20) - hy(x - 20), 40);
      items.push({ x: x + rr(R, -5, 5), y, w: rr(R, 22, 30), h: rr(R, 5, 7), rot: a + rr(R, -0.1, 0.1), c: nearest(jitter(pick(R, ['#2f4f7a', '#1f3a5f', '#3f6a8a', '#14264f']), R, 0.08), pal) });
    }
    nBatch(items);
    // 村庄
    for (const [x, w, h] of [[880, 70, 46], [980, 56, 60], [1060, 84, 44], [1180, 60, 54], [1290, 76, 48], [1400, 64, 58], [1560, 80, 46], [1680, 60, 56], [1790, 72, 44], [1900, 58, 52]]) {
      nPoly(rectPts(x, 590 - h, w, h), '#3a4a6a'); nPoly([[x - 8, 590 - h], [x + w / 2, 590 - h - 26], [x + w + 8, 590 - h]], '#1a2a4a');
      nPath(rectPts(x, 590 - h, w, h), '#14264f', 2.5, true);
      for (let k = 0; k < 2; k++) nPoly(rectPts(x + 12 + k * (w - 34), 590 - h + 14, 12, 14), '#f2d76b');
    }
    nPoly(rectPts(1470, 500, 56, 90), '#3a4a6a'); nPoly([[1470, 500], [1498, 350], [1526, 500]], '#1a2a4a'); nPath([[1470, 500], [1498, 350], [1526, 500]], '#14264f', 2.5, true); nPoly(rectPts(1490, 520, 14, 20), '#f2d76b');
    // 柏树
    const cyp = catmull([[168, 650], [196, 430], [232, 250], [262, 104], [292, 256], [326, 440], [354, 650]], true, 8);
    nPoly(cyp, '#0f1a14');
    const cy = [];
    for (let y = 110; y < 650; y += 9) for (let x = 170; x < 356; x += 11) if (pointInPoly(x, y, cyp)) cy.push({ x: x + rr(R, -3, 3), y: y + rr(R, -3, 3), w: rr(R, 16, 24), h: rr(R, 4.5, 6.5), rot: -Math.PI / 2 + 0.6 * Math.sin(y / 38 + x / 50), c: nearest(jitter(pick(R, ['#1a2a1a', '#2a3a1a', '#3a2a1a', '#0f1a14']), R, 0.08), pal) });
    nBatch(cy);
    // 路
    const road = [];
    for (let y = 596; y < H; y += 9) for (let x = 0; x < WW; x += 15) road.push({ x: x + rr(R, -6, 6), y: y + rr(R, -3, 3), w: rr(R, 22, 32), h: rr(R, 5, 7), rot: rr(R, -0.1, 0.1), c: nearest(jitter(pick(R, ['#1f3a3a', '#2a4a4a', '#3a5a4a', '#14264f']), R, 0.08), pal) });
    nBatch(road);
  },
  pelican(c, rig) {
    const pal = Object.assign({}, PELICAN_PAL, {
      body: '#f2eeda', wing: '#d9d2b4', feather: '#b9b294', wingtip: '#14264f', tail: '#d9d2b4', neck: '#f2eeda', head: '#f2eeda',
      bill: '#f2c84a', pouch: '#e8a23a', eyepatch: '#f2e9a0', eye: '#14264f',
      leg: '#e8a23a', legFar: '#8a5a2a', foot: '#e8a23a', footFar: '#8a5a2a',
      frame: '#b8432e', bar: '#14264f', saddle: '#3a2a1a', tire: '#14264f', rim: '#8fb5d9', spoke: '#5f8fc9', hub: '#f2d76b', crank: '#8fb5d9', pedal: '#3a2a1a', chain: '#5f8fc9',
    });
    const under = {}; for (const k in pal) under[k] = shade(pal[k], -0.15);
    drawPartsFlat(rig.parts, under);
    const cs = 6, g = sampleCells(rig.parts, pal, cs), items = [], s = Math.floor(c.T * 6);
    for (let y = 0; y < g.gh; y++) for (let x = 0; x < g.gw; x++) {
      const k = g.cols[y * g.gw + x]; if (k < 0) continue;
      const h = n => hash2(x, y, 19 + n + s * 11);
      const edge = g.at(x - 1, y) < 0 || g.at(x + 1, y) < 0 || g.at(x, y - 1) < 0 || g.at(x, y + 1) < 0;
      let col = jitter(g.table[k], () => h(0), 0.1);
      if (edge) col = mixc(col, '#1f3a6e', 0.62);
      else if (h(1) < 0.22) col = mixc(col, h(2) < 0.5 ? '#8fb5d9' : '#f2e9a0', 0.35);
      const px = FX0 + x * cs + cs / 2, py = FY0 + y * cs + cs / 2;
      items.push({ x: px, y: py, w: 12 + h(3) * 5, h: 4.5 + h(4) * 1.5, rot: starAngle(px + c.sx, py) + (h(5) - 0.5) * 0.4, c: col });
    }
    nBatch(items, 14);
  },
});

/* ---------- 14 呐喊 ---------- */
SCENES.push({
  id: 'scream', name: '呐喊', era: '1893 年 · 蒙克', frame: 'wood', boil: 5, scream: 1,
  bake(c) {
    const R = c.R;
    background('#c8422a');
    const L = (pts, col, w = 1.6, curv = 0.5) => bStroke(pts, 'charcoal', col, w, curv);
    const F = (pts, col, op = 240) => bFill(pts, col, op, { bleed: 0.06, soft: 0.4, tex: 0.5, border: 0.3 });
    // 血红色的天空：一道道波动的色带
    const wave = (k, x) => k * 46 + 16 * Math.sin(x / 210 + k * 1.3) + 8 * Math.sin(x / 90 + k * 2.1);
    const cols = ['#7a2416', '#a8321f', '#c8422a', '#e0602a', '#e8843a', '#f2a84a', '#f2c84a'];
    for (let k = 0; k < cols.length; k++) {
      const top = lineOf(0, WW, x => wave(k, x), 16), bot = lineOf(0, WW, x => wave(k + 1, x), 16);
      F(top.concat(bot.slice().reverse()), cols[k]);
      L(top, shade(cols[k], -0.28), 1.4);
    }
    // 峡湾
    const hz = lineOf(0, WW, x => 318 + 10 * Math.sin(x / 240), 16);
    F(hz.concat([[WW, 600], [0, 600]]), '#3f5a6a');
    for (let i = 0; i < 70; i++) {
      const x = R() * WW, y = rr(R, 340, 560), w = rr(R, 80, 260);
      L(catmull([[x, y], [x + w * 0.25, y - 8], [x + w * 0.5, y + 4], [x + w * 0.75, y - 6], [x + w, y + 2]], false, 6), pick(R, ['#6f8a94', '#2a3f4f', '#8fa6a8']), 1.4);
    }
    // 两岸的山
    const hillL = catmull([[-40, 250], [160, 280], [380, 340], [600, 400], [820, 470], [900, 520], [-40, 520]], true, 8);
    F(hillL, '#2a3440'); L(hillL.slice(0, 42), '#141a20', 1.8);
    const hillR = catmull([[2300, 230], [2080, 270], [1840, 330], [1620, 400], [1480, 470], [1440, 520], [2300, 520]], true, 8);
    F(hillR, '#33282c'); L(hillR.slice(0, 42), '#1a1216', 1.8);
    // 桥面
    nPoly(rectPts(0, 596, WW, 124), '#6a4a32');
    for (let x = 0; x < WW + 60; x += 64) nPath([[x, 596], [x - 30, H]], css('#3a2a1c'), 2);
    nPath([[0, 596], [WW, 596]], css('#2a1a10'), 3);
    // 栏杆：斜着伸向远处
    for (const o of [0, 40, 80]) {
      const rail = lineOf(0, WW, x => 470 + o - x * 0.062, 20);
      L(rail, '#3a2416', 2.6); L(rail.map(p => [p[0], p[1] - 3]), '#a8804a', 1.0);
    }
    for (let x = 40; x < WW; x += 150) L([[x, 470 - x * 0.062], [x, 596]], '#3a2416', 2.4, 0);
    // 桥上的两个人
    for (const [x, h] of [[1760, 120], [1834, 112]]) { nPoly([[x - 20, 596], [x - 16, 596 - h], [x + 16, 596 - h], [x + 22, 596]], '#1a1410'); nDisc(x, 596 - h - 12, 13, '#1a1410'); }
    grain(R, 7000, '#3a1a10', 0.1, 1, 2.5);
  },
  pelican(c, rig) {
    // 所有轮廓都扭成波浪线
    const wob = pts => pts.map(p => [p[0] + 2.6 * Math.sin(p[1] / 11 + p[0] / 23), p[1] + 2.6 * Math.sin(p[0] / 13 + p[1] / 19)]);
    const parts = rig.parts.map(p => p.pts ? Object.assign({}, p, { pts: wob(p.pts) }) : p);
    const pal = Object.assign({}, PELICAN_PAL, {
      body: '#eadfc4', wing: '#cfc4a4', feather: '#a89c80', wingtip: '#2a1f2a', tail: '#cfc4a4', neck: '#eadfc4', head: '#eadfc4',
      bill: '#d9a441', pouch: '#b9762a', mouth: '#5a1414', eyepatch: '#c9b88a', eye: '#1a1410',
      leg: '#b9762a', legFar: '#6a4a2a', foot: '#b9762a', footFar: '#6a4a2a',
      frame: '#3a2416', bar: '#2a1a10', saddle: '#2a1a10', tire: '#1a1410', rim: '#a8804a', spoke: '#6a4a32', hub: '#a8804a', crank: '#6a4a32', pedal: '#2a1a10', chain: '#6a4a32',
    });
    paintPelican(parts, {
      pal, under: ['#6a4a32', 255], fill: '*', fillOp: 242, fillOpt: { bleed: 0.05, soft: 0.3, tex: 0.5, border: 0.4 },
      outline: { all: ['charcoal', '#2a1f2a', 1.8, 0.5] }, line: { all: ['charcoal', '#2a1f2a', 2.0] },
    });
  },
});

/* ---------- 15 立体主义 ---------- */
SCENES.push({
  id: 'cubism', name: '立体主义', era: '约 1910 年 · 毕加索与布拉克', frame: 'wood', boil: 4,
  bake(c) {
    const R = c.R, tones = ['#b08a4a', '#8a6a3a', '#6a4a2a', '#d9c9a0', '#8a8478', '#4a6a7a', '#2a2622', '#a89a7a', '#5a5248'];
    background('#8a7a5a');
    const K = css('#2a2622', 0.6);
    const facets = [];
    for (let gx = 0; gx < WW; gx += 150) for (let gy = 0; gy < H; gy += 120) {
      const j = () => rr(R, -26, 26);
      const p = [[gx + j(), gy + j()], [gx + 150 + j(), gy + j()], [gx + 150 + j(), gy + 120 + j()], [gx + j(), gy + 120 + j()]];
      const tris = R() < 0.5 ? [[p[0], p[1], p[2]], [p[0], p[2], p[3]]] : [[p[0], p[1], p[3]], [p[1], p[2], p[3]]];
      for (const t of tris) { const col = mixc(pick(R, tones), '#2a2622', rr(R, 0, 0.3) + (t[0][1] / H) * 0.25); nPoly(t, css(col), K, 1.2); facets.push(t); }
    }
    // 排线
    stroke(css('#2a2622', 0.35)); strokeWeight(1);
    for (let k = 0; k < 90; k++) {
      const t = pick(R, facets), a = pick(R, [0.6, -0.6, 1.2]);
      const xs = t.map(p => p[0]), ys = t.map(p => p[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
      for (let y = y0; y < y1; y += 7) { let on = false; for (let x = x0; x <= x1; x += 4) { const inside = pointInPoly(x, y + (x - x0) * Math.tan(a), t); if (inside && !on) on = true; else if (!inside && on) { on = false; } if (inside) point(x, y + (x - x0) * Math.tan(a)); } }
    }
    // 房子
    const house = (x, y, w, h) => {
      nPoly([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], '#d9c9a0', K, 1.6);
      nPoly([[x + w, y], [x + w * 1.4, y - h * 0.2], [x + w * 1.4, y + h * 0.8], [x + w, y + h]], '#6a4a2a', K, 1.6);
      nPoly([[x - w * 0.1, y], [x + w * 0.5, y - h * 0.6], [x + w * 1.1, y]], '#8a4a3a', K, 1.6);
      nPoly([[x + w * 0.15, y + h * 0.2], [x + w * 0.42, y + h * 0.2], [x + w * 0.42, y + h * 0.5], [x + w * 0.15, y + h * 0.5]], '#2a2622', K, 1.2);
      nPoly([[x + w * 0.6, y + h * 0.45], [x + w * 0.85, y + h * 0.45], [x + w * 0.85, y + h], [x + w * 0.6, y + h]], '#4a6a7a', K, 1.2);
    };
    house(150, 380, 150, 216); house(420, 420, 120, 176); house(1640, 400, 170, 196);
    // 吉他、酒瓶、杯子
    nPoly(ellipsePts(840, 400, 78, 66, 0.3, 9), '#b08a4a', K, 1.6); nPoly(ellipsePts(790, 300, 58, 50, 0.3, 8), '#c9a55a', K, 1.6);
    nPoly([[760, 262], [700, 110], [724, 100], [784, 252]], '#6a4a2a', K, 1.6); nDisc(812, 346, 20, '#2a2622');
    nPoly([[1240, 600], [1232, 380], [1262, 330], [1262, 270], [1302, 270], [1302, 330], [1332, 380], [1324, 600]], '#4a6a7a', K, 1.6);
    nPoly([[1400, 600], [1380, 440], [1460, 440], [1440, 600]], '#a89a7a', K, 1.6);
    // 树
    nPoly([[1990, 600], [2000, 420], [2024, 420], [2034, 600]], '#5a3a22', K, 1.6);
    for (let k = 0; k < 6; k++) { const a = k / 6 * TAU, b = a + TAU / 6; nPoly([[2012, 330], [2012 + 150 * Math.cos(a), 330 + 120 * Math.sin(a)], [2012 + 150 * Math.cos(b), 330 + 120 * Math.sin(b)]], css(mixc('#4a6a4a', '#8a8a4a', k / 6)), K, 1.6); }
    // 日月
    for (let k = 0; k < 12; k++) { const a = k / 12 * TAU, b = a + TAU / 12; nPoly([[1040, 140], [1040 + 80 * Math.cos(a), 140 + 80 * Math.sin(a)], [1040 + 80 * Math.cos(b), 140 + 80 * Math.sin(b)]], css(mixc('#e6d36a', '#d9623a', k / 12)), K, 1.2); }
    grain(R, 6000, '#2a2622', 0.08, 1, 2.5);
  },
  pelican(c, rig) {
    const tones = ['#b08a4a', '#8a6a3a', '#6a4a2a', '#d9c9a0', '#8a8478', '#4a6a7a', '#a89a7a'];
    const pal = Object.assign({}, PELICAN_PAL, {
      body: '#efe6cf', wing: '#d9c9a0', feather: '#b08a4a', wingtip: '#2a2622', tail: '#d9c9a0', neck: '#efe6cf', head: '#efe6cf',
      bill: '#d9a441', pouch: '#b08a4a', mouth: '#6a2a1a', eyepatch: '#e6d36a', eye: '#2a2622',
      leg: '#8a6a3a', legFar: '#5a4a2a', foot: '#8a6a3a', footFar: '#5a4a2a',
      frame: '#4a6a7a', bar: '#2a2622', saddle: '#6a4a2a', tire: '#2a2622', rim: '#8a8478', spoke: '#5a5248', hub: '#d9c9a0', crank: '#8a8478', pedal: '#6a4a2a', chain: '#5a5248',
    });
    const s = Math.floor(c.T * 4), K = css('#2a2622', 0.75);
    push(); translate(13, -9); outlineParts(rig.parts, css('#2a2622', 0.5), 2.5); pop();     // 错位的重影
    const segs = [];
    for (const p of rig.parts) {
      if (p.t !== 'poly') continue;
      const col = rgb(pal[p.role]), n = p.pts.length, step = Math.max(1, Math.floor(n / 9));
      let cx = 0, cy = 0; for (const q of p.pts) { cx += q[0]; cy += q[1]; } cx /= n; cy /= n;
      for (let i = 0; i < n; i += step) {
        const a = p.pts[i], b = p.pts[(i + step) % n], h = hash2(i, n, 5 + s);
        const f = [cx + (h - 0.5) * 12, cy + (hash2(i, n, 9 + s) - 0.5) * 12];
        nPoly([f, a, b], css(mixc(col, tones[Math.floor(h * tones.length) % tones.length], 0.28)), K, 1.5);
        segs.push([f, a], [f, b]);
      }
    }
    stroke(K); strokeWeight(1);
    for (const l of segs) line(l[0][0], l[0][1], l[1][0], l[1][1]);
    for (const p of rig.parts) {
      if (p.t === 'line' || p.t === 'path') { nPath(p.pts.map(q => [q[0] + 6, q[1] - 5]), css('#b08a4a'), p.w); nPath(p.pts, css(pal[p.role]), p.w); }
      else if (p.t === 'ring') { nRing(p.c[0] + 7, p.c[1] - 6, p.r, css('#8a6a3a'), p.w); nRing(p.c[0], p.c[1], p.r, css(pal[p.role]), p.w); }
      else if (p.t === 'disc') { nDisc(p.c[0], p.c[1], p.r, css(pal[p.role])); }
      else if (p.t === 'spokes') for (let k = 0; k < p.n; k++) { const a = p.a + k * TAU / p.n; line(p.c[0], p.c[1], p.c[0] + p.r * Math.cos(a), p.c[1] + p.r * Math.sin(a)); }
    }
  },
});
