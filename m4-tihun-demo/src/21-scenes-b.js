/* 06–10：宋代山水、波斯细密画、文艺复兴湿壁画、巴洛克明暗法、浮世绘 */
'use strict';

const FONT_KAI = '"Kaiti SC","STKaiti","KaiTi","Songti SC","Noto Serif CJK SC",serif';
// 竖排题字：返回一张文字贴图
function vText(text, size, color, w, h) {
  const s = new Sprite(w, h), c = s.c;
  s.clear(); c.fillStyle = color; c.font = size + 'px ' + FONT_KAI; c.textAlign = 'center'; c.textBaseline = 'top';
  [...text].forEach((ch, i) => c.fillText(ch, w / 2, 6 + i * size * 1.08));
  s.commit();
  return s;
}

/* ---------- 06 宋代山水 ---------- */
SCENES.push({
  id: 'song', name: '宋代山水', era: '约 1100 年 · 北宋', frame: 'scroll', boil: 3,
  bake(c) {
    const R = c.R, INK = '#1f1c1a', PAPER = '#e6d9bc';
    background(PAPER);
    brush.noStroke();
    for (let k = 0; k < 40; k++) { brush.fillBleed(0.5, 'out', null, 0.9); brush.fillTexture(0.8, 0.3); brush.fill(css(pick(R, ['#dccda9', '#eee2c8', '#d6c49c'])), 50 + R() * 50); brush.circle(R() * WW, R() * H, 120 + R() * 280); }
    brush.noFill();
    const wash = (pts, col, op, o = {}) => bFill(pts, col, op, Object.assign({ bleed: 0.25, soft: 0.7, tex: 0.6, border: 0.35 }, o));
    const band = (fn, y1) => lineOf(0, WW, fn, 14).concat([[WW, y1], [0, y1]]);
    const ink = (pts, w = 1.3, col = INK, curv = 0.3) => bStroke(pts, 'charcoal', col, w, curv);
    // 远山两重，中间一道雾
    wash(band(ridge(11, 380, 150, 420), 520), '#8fa3a8', 70);
    wash(band(ridge(23, 430, 120, 300), 540), '#6f8288', 85);
    wash(band(() => 468, 560), PAPER, 160, { bleed: 0.5, soft: 1, tex: 0.2, border: 0 });
    // 主峰（整体右移，免得长时间挡在鹈鹕身后）
    push(); translate(700, 0);
    const pk = catmull([[760, 540], [860, 400], [930, 250], [1010, 140], [1090, 80], [1160, 120], [1230, 230], [1320, 300], [1400, 430], [1500, 540]], false, 8);
    const topAt = x => { for (let i = 1; i < pk.length; i++) if (pk[i][0] >= x) { const a = pk[i - 1], b = pk[i]; return a[1] + (b[1] - a[1]) * clamp((x - a[0]) / Math.max(1e-6, b[0] - a[0])); } return 540; };
    wash(pk.concat([[1500, 570], [760, 570]]), '#4a4640', 125, { bleed: 0.12, soft: 0.5, tex: 0.8, border: 0.6 });
    for (let i = 0; i < 300; i++) {                                   // 皴笔
      const x = rr(R, 800, 1460), y0 = topAt(x) + rr(R, 4, 40), len = rr(R, 24, 90);
      if (y0 + len > 545) continue;
      ink([[x, y0], [x + rr(R, -10, 6), y0 + len * 0.5], [x + rr(R, -14, 4), y0 + len]], rr(R, 0.9, 1.7), pick(R, [INK, '#3a3632', '#5a554e']));
    }
    for (let i = 0; i < 46; i++) { const x = rr(R, 820, 1440), y = topAt(x) + rr(R, -4, 14); for (let k = 0; k < 5; k++) ink([[x + rr(R, -14, 14), y + rr(R, -5, 5)], [x + rr(R, -14, 14) + 9, y + rr(R, -5, 5)]], 2.0, INK, 0); }   // 苔点
    bWash([[1276, 296], [1300, 300], [1316, 520], [1268, 520]], PAPER, 235);                     // 瀑布
    ink([[1274, 300], [1266, 520]], 1.1); ink([[1302, 302], [1318, 520]], 1.1);
    wash([[1220, 520], [1380, 520], [1420, 560], [1180, 560]], PAPER, 190, { bleed: 0.5, soft: 1, tex: 0.1, border: 0 });
    pop();
    // 左侧山崖与松
    const cliff = catmull([[40, 570], [110, 440], [210, 370], [320, 400], [420, 340], [520, 390], [600, 480], [680, 570]], false, 8);
    wash(cliff.concat([[680, 590], [40, 590]]), '#3a3632', 135, { bleed: 0.12, soft: 0.5, tex: 0.8, border: 0.6 });
    for (let i = 0; i < 110; i++) { const x = rr(R, 70, 650), y0 = rr(R, 380, 540); ink([[x, y0], [x + rr(R, -8, 8), y0 + rr(R, 20, 60)]], rr(R, 0.9, 1.6), '#2a2623'); }
    const pine = (x, y, s) => {
      ink([[x, y], [x + 4 * s, y - 70 * s]], 2.0, INK, 0.2);
      for (let k = 0; k < 6; k++) { const yy = y - (22 + k * 9) * s, w = (34 - k * 4) * s; ink([[x - w, yy + 3], [x + 4 * s, yy - 2], [x + w, yy + 3]], 2.4, INK, 0.5); }
    };
    [[150, 440, 1.0], [230, 372, 1.2], [330, 402, 0.9], [430, 344, 1.1], [540, 400, 0.8]].forEach(a => pine(...a));
    // 右侧山丘与亭
    const hill = catmull([[960, 570], [1040, 500], [1140, 462], [1260, 480], [1380, 540], [1440, 570]], false, 8);
    wash(hill.concat([[1440, 590], [960, 590]]), '#5a554e', 100, { bleed: 0.15, soft: 0.5, tex: 0.8, border: 0.5 });
    for (let i = 0; i < 50; i++) { const x = rr(R, 990, 1410), y0 = rr(R, 490, 560); ink([[x, y0], [x + rr(R, -8, 8), y0 + rr(R, 16, 40)]], rr(R, 0.9, 1.5), '#3a3632'); }
    ink([[1140, 464], [1195, 424], [1250, 464]], 1.8, INK, 0); ink([[1156, 464], [1156, 496]], 1.4, INK, 0); ink([[1234, 464], [1234, 496]], 1.4, INK, 0); ink([[1146, 496], [1244, 496]], 1.4, INK, 0);
    // 水面、渔舟、岸
    for (let i = 0; i < 80; i++) { const x = R() * WW, y = rr(R, 548, 592); ink([[x, y], [x + rr(R, 40, 170), y + rr(R, -2, 2)]], 0.9, '#6a655c', 0); }
    ink(catmull([[1660, 570], [1700, 582], [1750, 570]], false, 6), 1.8, INK, 0.6); ink([[1706, 580], [1706, 556]], 1.3, INK, 0); nDisc(1706, 552, 4, css(INK)); ink([[1706, 560], [1736, 540]], 1.0, INK, 0);
    wash(rectPts(0, 596, WW, 70), '#c9b48a', 120, { bleed: 0.3, soft: 0.8, tex: 0.5, border: 0.2 });
    for (let i = 0; i < 160; i++) { const x = R() * WW, y = rr(R, 600, 650); ink([[x, y], [x + rr(R, -6, 6), y - rr(R, 10, 26)]], 1.0, pick(R, ['#4a5a3a', '#6a655c'])); }
    wash([[0, 664], [360, 650], [700, 676], [1100, 656], [1500, 680], [1900, 654], [2260, 672], [2260, 720], [0, 720]], '#3a3632', 110, { bleed: 0.3, soft: 0.6, tex: 0.7, border: 0.3 });
    // 题字与印章
    image(vText('云山苍苍', 44, '#1f1c1a', 60, 210).img, 1300, 80);
    bWash(rectPts(1306, 306, 48, 48), '#b3311f', 235);
    for (let k = 0; k < 3; k++) bStroke([[1314 + k * 13, 314], [1314 + k * 13, 346]], 'pen', '#f1e6d0', 1.0);
    bStroke([[1310, 330], [1348, 330]], 'pen', '#f1e6d0', 1.0);
    grain(R, 8000, '#8a7a5a', 0.1, 1, 2.5);
    scratches(R, 500, '#f4ead0', 0.25, 8, 30, 0.8);
  },
  pelican(c, rig) {
    const pal = Object.assign({}, PELICAN_PAL, {
      body: '#f3ecda', wing: '#e2d8c0', feather: '#cfc4aa', wingtip: '#1f1c1a', tail: '#e2d8c0', neck: '#f3ecda', head: '#f3ecda',
      bill: '#c9a55a', pouch: '#d9b872', eyepatch: '#e9dcae', eye: '#141210',
      leg: '#b08a4a', legFar: '#8a6a3a', foot: '#b08a4a', footFar: '#8a6a3a',
      frame: '#2a2623', bar: '#1f1c1a', saddle: '#3a3632', tire: '#1f1c1a', rim: '#5a554e', spoke: '#6a655c', hub: '#2a2623', crank: '#3a3632', pedal: '#3a3632', chain: '#5a554e',
    });
    paintPelican(rig.parts, {
      pal, under: ['#e6d9bc', 215], fill: ['body', 'wing', 'neck', 'head', 'tail', 'bill', 'pouch', 'feather', 'wingtip'], fillOp: 150,
      fillOpt: { bleed: 0.12, soft: 0.6, tex: 0.6, border: 0.5 },
      outline: { all: ['charcoal', '#1f1c1a', 1.5, 0.5] }, line: { all: ['charcoal', '#1f1c1a', 1.7] },
    });
  },
});

/* ---------- 07 波斯细密画 ---------- */
SCENES.push({
  id: 'persian', name: '波斯细密画', era: '约 1520 年 · 萨法维', frame: 'gold', boil: 0,
  bake(c) {
    const R = c.R, GD = '#d4af37', LA = '#1f3f7a', TU = '#2a9d8f', RD = '#b23a2e', PK = '#e8a0a8', GR = '#4f7f4a', CR = '#f3e6c4', BK = '#2a2018';
    background(GD);
    const dots = [];
    for (let x = 18; x < WW; x += 36) for (let y = 54; y < 660; y += 36) dots.push({ x, y, w: 7, h: 7, rot: Math.PI / 4, c: '#b08a22', a: 0.55 });
    nSpecks(dots);
    // 上下边饰
    nPoly(rectPts(0, 0, WW, 36), css(LA)); nPoly(rectPts(0, H - 36, WW, 36), css(LA));
    for (let x = 20; x < WW; x += 40) { nDisc(x, 18, 6, css(GD)); nDisc(x, H - 18, 6, css(GD)); nDisc(x, 18, 2.4, css(RD)); nDisc(x, H - 18, 2.4, css(RD)); }
    nPath([[0, 36], [WW, 36]], css(CR), 2.5); nPath([[0, H - 36], [WW, H - 36]], css(CR), 2.5);
    // 太阳
    for (let k = 0; k < 16; k++) { const a = k / 16 * TAU; nPath([[420 + 56 * Math.cos(a), 130 + 56 * Math.sin(a)], [420 + 84 * Math.cos(a), 130 + 84 * Math.sin(a)]], css(CR), 2.4); }
    nDisc(420, 130, 46, css(CR)); nRing(420, 130, 46, css(RD), 2);
    // 层叠的山丘
    const hills = [[390, '#b9c79a', 56, 0.4], [452, '#cbb7c9', 46, 1.9], [516, '#a9bd8a', 36, 3.3], [580, '#d8c7a0', 22, 4.6]];
    for (const [base, col, amp, ph] of hills) {
      const pts = lineOf(0, WW, x => base - amp * Math.abs(Math.sin(x / 205 + ph)), 12);
      nPoly(pts.concat([[WW, H - 36], [0, H - 36]]), css(col)); nPath(pts, css(BK), 1.2);
      for (let i = 0; i < 46; i++) { const x = R() * WW, y = pts[Math.floor(x / 12)][1] + rr(R, 12, 60); nDisc(x, y, rr(R, 2, 3.4), css(pick(R, [RD, CR, PK, LA]))); }
    }
    // 溪流
    const s1 = lineOf(260, 1240, x => 492 + 46 * Math.sin(x / 150), 12), s2 = s1.map(p => [p[0], p[1] + 26]);
    nPoly(s1.concat(s2.slice().reverse()), css(TU)); nPath(s1, css(BK), 1.1); nPath(s2, css(BK), 1.1);
    for (let i = 4; i < s1.length - 4; i += 5) nPath([[s1[i][0], s1[i][1] + 9], [s1[i][0] + 16, s1[i][1] + 9], [s1[i][0] + 24, s1[i][1] + 17]], css(CR), 1.3);
    // 花树与柏树
    const tree = (x, y, s) => {
      nPath([[x, y], [x + 5 * s, y - 60 * s], [x - 4 * s, y - 110 * s]], css('#5a3a22'), 6 * s);
      const b = blob(R, x, y - 140 * s, 62 * s, 14, 0.2, 0.9); nPoly(b, css(GR)); nPath(b, css(BK), 1.1, true);
      for (let i = 0; i < 70; i++) { const a = R() * TAU, r = Math.sqrt(R()) * 54 * s; nDisc(x + Math.cos(a) * r, y - 140 * s + Math.sin(a) * r * 0.9, rr(R, 2.5, 4.5), css(pick(R, [PK, CR, '#f3c6cc']))); }
    };
    [[180, 470, 1.0], [760, 430, 0.9], [1260, 470, 1.1], [2010, 450, 1.0]].forEach(a => tree(...a));
    for (const [x, y, h] of [[480, 500, 150], [1190, 470, 130], [1860, 500, 160], [2180, 480, 120]]) { const pts = catmull([[x - 26, y], [x - 22, y - h * 0.6], [x, y - h], [x + 22, y - h * 0.6], [x + 26, y]], true, 6); nPoly(pts, css('#2f5a3a')); nPath(pts, css(BK), 1.1, true); nPath([[x, y - 10], [x, y - h + 14]], css('#4f7f4a'), 2); }
    // 穹顶亭
    const px = 1560, py = 470;
    nPoly(rectPts(px - 110, py - 90, 220, 100), css(CR)); nPath(rectPts(px - 110, py - 90, 220, 100), css(BK), 1.2, true);
    for (let r = 0; r < 4; r++) for (let k = 0; k < 9; k++) nPoly(rectPts(px - 100 + k * 23, py - 82 + r * 22, 16, 14), css((r + k) % 2 ? LA : TU));
    nPoly(rectPts(px - 84, py - 150, 168, 60), css(CR)); nPath(rectPts(px - 84, py - 150, 168, 60), css(BK), 1.2, true);
    for (let k = -1; k <= 1; k++) { const a = catmull([[px + k * 50 - 16, py - 96], [px + k * 50 - 16, py - 128], [px + k * 50, py - 142], [px + k * 50 + 16, py - 128], [px + k * 50 + 16, py - 96]], true, 5); nPoly(a, css(LA)); nPath(a, css(BK), 1.0, true); }
    const dome = catmull([[px - 92, py - 150], [px - 80, py - 220], [px, py - 268], [px + 80, py - 220], [px + 92, py - 150]], false, 8);
    nPoly(dome.concat([[px - 92, py - 150]]), css(TU)); nPath(dome, css(BK), 1.2);
    for (let k = -2; k <= 2; k++) nPath([[px + k * 18, py - 152], [px + k * 26, py - 240 + Math.abs(k) * 14]], css('#1f7a6f'), 1.1);
    nPath([[px, py - 268], [px, py - 300]], css(GD), 3); nDisc(px, py - 304, 6, css(GD));
    // 郁金香
    for (let x = 30; x < WW; x += 52) {
      const y = 640 + rr(R, -6, 6);
      nPath([[x, y + 26], [x, y]], css(GR), 2); nPath([[x, y + 14], [x - 10, y + 4]], css(GR), 2.4);
      nPoly([[x - 8, y], [x - 10, y - 14], [x - 3, y - 8], [x, y - 18], [x + 3, y - 8], [x + 10, y - 14], [x + 8, y]], css(pick(R, [RD, '#d9822b', PK]))); nPath([[x - 8, y], [x - 10, y - 14], [x - 3, y - 8], [x, y - 18], [x + 3, y - 8], [x + 10, y - 14], [x + 8, y]], css(BK), 0.9);
    }
    // 飞鸟
    for (const [x, y] of [[900, 120], [960, 150], [1320, 110], [1900, 150], [1960, 120]]) { nPath([[x - 16, y - 6], [x, y + 4], [x + 16, y - 8]], css(BK), 2); nDisc(x, y + 4, 3, css(RD)); }
    grain(R, 6000, '#7a5a12', 0.1, 1, 2.5);
  },
  pelican(c, rig) {
    const pal = Object.assign({}, PELICAN_PAL, {
      body: '#f8f1de', wing: '#e9dcbc', feather: '#d9c9a0', wingtip: '#1f3f7a', tail: '#e9dcbc', neck: '#f8f1de', head: '#f8f1de',
      bill: '#e0a030', pouch: '#d98a2a', eyepatch: '#2a9d8f', eye: '#2a2018',
      leg: '#b23a2e', legFar: '#8a2a22', foot: '#b23a2e', footFar: '#8a2a22',
      frame: '#2a9d8f', bar: '#2a2018', saddle: '#5a3a22', tire: '#2a2018', rim: '#d4af37', spoke: '#5a3a22', hub: '#d4af37', crank: '#d4af37', pedal: '#5a3a22', chain: '#5a3a22',
    });
    paintPelican(rig.parts, { pal, wash: true, fill: '*', outline: { all: ['pen', '#2a2018', 1.0, 0.3] }, line: { all: ['pen', '#2a2018', 1.1] } });
  },
});

/* ---------- 08 文艺复兴湿壁画 ---------- */
SCENES.push({
  id: 'renaissance', name: '文艺复兴湿壁画', era: '约 1485 年 · 佛罗伦萨', frame: 'gold', boil: 3,
  bake(c) {
    const R = c.R, SG = '#8a4a32';
    vgrad(0, 0, WW, 400, [[0, '#7fa9c9'], [0.6, '#b9cfd6'], [1, '#f0e2c4']]);
    const wash = (pts, col, op, o = {}) => bFill(pts, col, op, Object.assign({ bleed: 0.3, soft: 0.9, tex: 0.3, border: 0.15 }, o));
    // 云
    for (let k = 0; k < 12; k++) {
      const x = R() * WW, y = rr(R, 60, 300);
      for (let j = 0; j < 6; j++) wash(circlePts(x + j * 44 + rr(R, -12, 12), y + rr(R, -16, 16) - (j % 2) * 14, rr(R, 34, 60), 18), '#fbf6ea', 170);
    }
    // 远山
    wash(lineOf(0, WW, ridge(5, 400, 70, 360), 14).concat([[WW, 420], [0, 420]]), '#8fa3b5', 150);
    // 海
    vgrad(0, 396, WW, 180, [[0, '#8fb3c0'], [1, '#4f7f98']]);
    for (let i = 0; i < 260; i++) { const x = R() * WW, y = rr(R, 404, 560); bStroke([[x, y], [x + rr(R, 20, 70), y + rr(R, -3, 3)]], '2B', pick(R, ['#e9f0ee', '#3f6f88', '#b9d2d6']), 1.0, 0.5); }
    // 岸
    const shore = lineOf(0, WW, x => 566 + 10 * fbm(x / 200, 4, 8), 14);
    wash(shore.concat([[WW, H], [0, H]]), '#d9c39a', 245, { bleed: 0.05, soft: 0.4, tex: 0.5, border: 0.3 });
    for (let i = 0; i < 220; i++) { const x = R() * WW, y = rr(R, 600, 716); for (let k = 0; k < 3; k++) bStroke([[x + k * 4, y], [x + k * 6 - 6, y - rr(R, 10, 24)]], 'crayon', pick(R, ['#5f7f4a', '#7a9a5a', '#4a6a3a']), 1.6); }
    for (let i = 0; i < 70; i++) nDisc(R() * WW, rr(R, 610, 712), rr(R, 2, 3.6), css(pick(R, ['#f4eee0', '#e8a0a8', '#e0b84a'])));
    // 贝壳
    const sx = 760, sy = 600;
    const fan = []; for (let i = 0; i <= 12; i++) { const a = Math.PI + i / 12 * Math.PI; fan.push([sx + 92 * Math.cos(a), sy + 60 * Math.sin(a)]); }
    wash(fan.concat([[sx + 30, sy + 6], [sx - 30, sy + 6]]), '#f1dcc6', 245, { bleed: 0.03, soft: 0.3, tex: 0.4, border: 0.5 });
    for (let i = 0; i <= 12; i++) bStroke([[sx, sy], fan[i]], '2B', SG, 1.0, 0.2);
    // 橘树
    const tree = (x, y, s) => {
      bStroke([[x, y], [x + 6 * s, y - 110 * s]], 'charcoal', '#5a3a22', 3.2, 0.2);
      for (let k = 0; k < 7; k++) wash(circlePts(x + rr(R, -70, 70) * s, y - rr(R, 130, 230) * s, rr(R, 50, 76) * s, 18), pick(R, ['#3f5f3a', '#4f7044', '#35502f']), 215, { bleed: 0.12, soft: 0.6, tex: 0.7, border: 0.5 });
      for (let k = 0; k < 18; k++) { const a = R() * TAU, r = Math.sqrt(R()) * 96 * s; nDisc(x + Math.cos(a) * r, y - 180 * s + Math.sin(a) * r * 0.8, rr(R, 5, 8), css(pick(R, ['#e08a2a', '#e8a23a']))); }
      for (let k = 0; k < 26; k++) { const a = R() * TAU, r = Math.sqrt(R()) * 100 * s; nDisc(x + Math.cos(a) * r, y - 180 * s + Math.sin(a) * r * 0.8, 2.4, css('#fbf6ea')); }
    };
    [[140, 590, 1.1], [1780, 590, 1.0], [2080, 590, 1.15]].forEach(a => tree(...a));
    // 龟裂
    stroke(css('#5a4630', 0.22));
    for (let k = 0; k < 90; k++) {
      let x = R() * WW, y = R() * H, a = R() * TAU; strokeWeight(rr(R, 0.5, 0.9));
      for (let s = 0; s < 9; s++) { const nx = x + Math.cos(a) * rr(R, 16, 46), ny = y + Math.sin(a) * rr(R, 16, 46); line(x, y, nx, ny); x = nx; y = ny; a += rr(R, -0.7, 0.7); }
    }
    noStroke(); fill(css('#e8c890', 0.08)); rect(0, 0, WW, H);
    grain(R, 7000, '#6a5030', 0.08, 1, 2.5);
  },
  pelican(c, rig) {
    const pal = Object.assign({}, PELICAN_PAL, {
      body: '#f8f2e4', wing: '#ece2cc', feather: '#dccfb2', wingtip: '#4a4640', tail: '#ece2cc', neck: '#f8f2e4', head: '#f8f2e4',
      bill: '#e6b25a', pouch: '#e09a6a', eyepatch: '#f0d9a0', eye: '#2a1f1a',
      leg: '#d9822b', legFar: '#a85f1e', foot: '#d9822b', footFar: '#a85f1e',
      frame: '#8a4a32', bar: '#5a3a22', saddle: '#5a3a22', tire: '#3a2a20', rim: '#b08a4a', spoke: '#8a6a4a', hub: '#b08a4a', crank: '#8a6a4a', pedal: '#5a3a22', chain: '#8a6a4a',
    });
    paintPelican(rig.parts, {
      pal, under: ['#e6dcc4', 240], fill: '*', fillOp: 245, fillOpt: { bleed: 0.05, soft: 0.5, tex: 0.3, border: 0.3 },
      outline: { all: ['pen', '#8a4a32', 1.15, 0.5] }, line: { all: ['pen', '#6a3a26', 1.25] },
    });
    // 腹部与翼下的一层淡影
    const sh = c.R;
    for (const p of rig.parts) if (p.t === 'poly' && ['body', 'wing', 'neck'].includes(p.role)) {
      const m = p.pts.map(q => [q[0] + 5, q[1] + 9]);
      bFill(m, '#8f9aa8', 46, { bleed: 0.3, soft: 1, tex: 0.2, border: 0 });
    }
  },
});

/* ---------- 09 巴洛克明暗法 ---------- */
SCENES.push({
  id: 'baroque', name: '巴洛克明暗法', era: '约 1650 年 · 荷兰', frame: 'gold', boil: 3,
  bake(c) {
    const R = c.R, DK = '#140d08', LT = '#f2d9a0', RD = '#6f1a14';
    background(DK);
    brush.noStroke();
    for (let k = 0; k < 44; k++) { brush.fillBleed(0.5, 'out', null, 0.9); brush.fillTexture(0.8, 0.3); brush.fill(css(pick(R, ['#24160c', '#0c0704', '#2e1c10'])), 60 + R() * 60); brush.circle(R() * WW, R() * H, 140 + R() * 300); }
    brush.noFill();
    // 窗、光柱、帷幔
    const wx = 260, wy = 70, ww = 250, wh = 300;
    for (let k = 0; k < 12; k++) nPoly([[wx, wy], [wx + ww, wy], [wx + ww + 820 + k * 30, 700], [wx + 560 + k * 30, 700]], css(LT, 0.03));
    nPoly(rectPts(wx, wy, ww, wh), '#e9cf96'); nPoly(rectPts(wx + ww / 2 - 6, wy, 12, wh), css(DK)); nPoly(rectPts(wx, wy + wh * 0.45, ww, 10), css(DK));
    nPath(rectPts(wx - 8, wy - 8, ww + 16, wh + 16), css('#3a2414'), 14, true);
    for (let k = 0; k < 9; k++) { const x = wx - 90 + k * 36; bFill([[x, 20], [x + 44, 20], [x + 30 + k * 8, 480 - k * 12], [x - 6 + k * 8, 480 - k * 12]], k % 2 ? RD : '#8f241b', 240, { bleed: 0.05, soft: 0.4, tex: 0.5, border: 0.6 }); }
    // 地板
    nPoly(rectPts(0, 560, WW, 160), '#2a1a0e');
    for (let y = 560; y < H; y += 27) nPath([[0, y], [WW, y]], css('#120a05'), 2);
    for (let x = 0; x < WW + 200; x += 190) nPath([[x, 560], [x - 70, H]], css('#120a05'), 1.5);
    nPoly([[wx + 600, 590], [wx + 1000, 590], [wx + 1110, 706], [wx + 650, 706]], css(LT, 0.2));
    // 桌与静物
    const tx = 1480, ty = 500;
    nPoly(rectPts(tx, ty, 470, 24), '#4a2c16'); nPoly(rectPts(tx, ty, 470, 5), css('#8a5a34')); nPoly(rectPts(tx + 20, ty + 24, 26, 150), '#3a2210'); nPoly(rectPts(tx + 424, ty + 24, 26, 150), '#3a2210');
    nPoly(catmull([[tx + 60, ty], [tx + 48, ty - 60], [tx + 70, ty - 110], [tx + 62, ty - 150], [tx + 110, ty - 150], [tx + 102, ty - 110], [tx + 126, ty - 60], [tx + 112, ty]], true, 6), '#8a6a34');
    nPoly([[tx + 66, ty - 140], [tx + 76, ty - 140], [tx + 72, ty - 20], [tx + 60, ty - 20]], css(LT, 0.35));
    nPoly(catmull([[tx + 170, ty], [tx + 150, ty - 26], [tx + 200, ty - 44], [tx + 250, ty - 26], [tx + 230, ty]], true, 6), '#5a3a22');
    for (const [ox, oy, col] of [[190, -44, '#d9822b'], [222, -48, '#c96a1e'], [206, -62, '#e0a23a']]) { nDisc(tx + ox, ty + oy, 17, css(col)); nDisc(tx + ox - 5, ty + oy - 5, 4.5, css(LT, 0.6)); }
    for (let k = 0; k < 16; k++) nDisc(tx + 270 + rr(R, -22, 22), ty - 16 - rr(R, 0, 30), 6, css(pick(R, ['#4a2a5a', '#6a3a6a', '#2f1a3a'])));
    nPoly(rectPts(tx + 350, ty - 80, 18, 80), '#e9dcc0'); nPoly([[tx + 359, ty - 112], [tx + 366, ty - 92], [tx + 359, ty - 82], [tx + 352, ty - 92]], '#ffd27a');
    for (let k = 6; k > 0; k--) nDisc(tx + 359, ty - 98, k * 14, css('#ffcf7a', 0.05));
    const sk = [tx + 400, ty - 30];
    nPoly(ellipsePts(sk[0], sk[1], 30, 26, 0, 20), '#d9cbae'); nPoly(rectPts(sk[0] - 16, sk[1] + 14, 32, 16), '#d9cbae'); nDisc(sk[0] - 11, sk[1] - 2, 7, css(DK)); nDisc(sk[0] + 11, sk[1] - 2, 7, css(DK)); nPoly([[sk[0], sk[1] + 6], [sk[0] - 4, sk[1] + 14], [sk[0] + 4, sk[1] + 14]], css(DK));
    // 地球仪
    const gx = 2080, gy = 300;
    nDisc(gx, gy, 74, '#5a4a2a'); nRing(gx, gy, 74, '#8a6a34', 3);
    for (let k = -2; k <= 2; k++) { nPath(ellipsePts(gx, gy, Math.abs(k) * 26 + 4, 74, 0, 30), css('#8a6a34', 0.8), 1.2, true); nPath([[gx - 72, gy + k * 26], [gx + 72, gy + k * 26]], css('#8a6a34', 0.8), 1.2); }
    nPath([[gx, gy + 74], [gx, gy + 130]], css('#5a3a22'), 8); nPoly(rectPts(gx - 40, gy + 126, 80, 12), '#5a3a22');
    grain(R, 5000, '#000000', 0.2, 1, 3);
  },
  live(c) {
    const x = 1480 + 359 - c.sx, y = 402, f = 1 + 0.12 * Math.sin(c.T * 17) + 0.08 * Math.sin(c.T * 31);
    for (let k = 5; k > 0; k--) nDisc(x + 2 * Math.sin(c.T * 9), y, k * 16 * f, css('#ffcf7a', 0.05));
  },
  pelican(c, rig) {
    const pal = Object.assign({}, PELICAN_PAL, {
      body: '#f4ead2', wing: '#e2d4b4', feather: '#c9b890', wingtip: '#2a1a10', tail: '#e2d4b4', neck: '#f4ead2', head: '#f4ead2',
      bill: '#d9a441', pouch: '#b9762a', eyepatch: '#e6c35a', eye: '#140d08',
      leg: '#c9762a', legFar: '#6a3a16', foot: '#c9762a', footFar: '#6a3a16',
      frame: '#8a6a34', bar: '#3a2414', saddle: '#3a2414', tire: '#140d08', rim: '#8a6a34', spoke: '#6a4a24', hub: '#c9a23a', crank: '#8a6a34', pedal: '#3a2414', chain: '#5a3a22',
    });
    paintPelican(rig.parts, {
      pal, under: ['#140d08', 255], fill: '*', fillOp: 245, fillOpt: { bleed: 0.03, soft: 0.3, tex: 0.4, border: 0.4 },
      outline: { all: ['2B', '#2a1a10', 1.2, 0.5] }, line: { all: ['2B', '#2a1a10', 1.3] },
    });
    // 明暗交界：把同一组形状压暗后错位叠上去，再把受光面提回来
    const dark = ['body', 'wing', 'neck', 'head', 'tail'].map(role => ({ role, pts: (rig.parts.find(p => p.role === role) || { pts: [] }).pts.map(q => [q[0] + 12, q[1] + 10]) }));
    for (const d of dark) if (d.pts.length) bFill(d.pts, '#1a0f08', 120, { bleed: 0.2, soft: 0.9, tex: 0.2, border: 0 });
    const cx = PX - 60, cy = GY - 300;
    const lit = ['body', 'wing', 'neck', 'head'].map(role => ({ role, pts: (rig.parts.find(p => p.role === role) || { pts: [] }).pts.map(q => [cx + (q[0] - cx) * 0.84 - 8, cy + (q[1] - cy) * 0.84 - 6]) }));
    for (const d of lit) if (d.pts.length) bFill(d.pts, d.role === 'wing' ? '#e2d4b4' : '#f4ead2', 215, { bleed: 0.12, soft: 0.8, tex: 0.3, border: 0.1 });
    for (const p of rig.parts) if (p.t === 'poly' && ['body', 'neck', 'head'].includes(p.role)) bStroke(p.pts.slice(0, Math.ceil(p.pts.length * 0.42)), 'charcoal', '#ffe6b0', 1.2, 0.5);
  },
});

/* ---------- 10 浮世绘 ---------- */
SCENES.push({
  id: 'ukiyoe', name: '浮世绘', era: '约 1831 年 · 江户', frame: 'scroll', boil: 0,
  bake(c) {
    const R = c.R, PAPER = '#efe2c4', PR = '#2f5f8f', IN = '#1f3a5f', FO = '#f6f1e2', BK = '#1c2430';
    background(PAPER);
    vgrad(0, 0, WW, 150, [[0, '#2f4a66'], [0.5, '#8fa6b4'], [1, PAPER]]);
    const L = (pts, w = 1.3, col = BK, curv = 0.4, closed = false) => bStroke(pts, 'pen', col, w, curv, closed);
    const flat = (pts, col, op = 255) => bWash(pts, col, op);
    // 富士
    push(); translate(760, 0);
    flat([[900, 452], [1040, 318], [1076, 330], [1200, 452]], '#5f7f9a');
    flat([[1040, 318], [1076, 330], [1118, 366], [1090, 356], [1066, 374], [1044, 352], [1020, 372], [1002, 350]], FO);
    L([[900, 452], [1040, 318], [1076, 330], [1200, 452]], 1.4);
    pop();
    // 浪
    const wave = (x, y, s, d) => {
      const P = (a, b) => [x + d * a * s, y + b * s];
      const body = catmull([P(-330, 190), P(-280, 40), P(-180, -100), P(-20, -160), P(130, -168), P(220, -130), P(250, -70), P(214, -36), P(160, -70), P(70, -84), P(-20, -40), P(-70, 50), P(-50, 190)], false, 8);
      flat(body.concat([P(-330, 190)]), PR);
      for (let k = 0; k < 7; k++) { const o = k * 13; L(catmull([P(-300 + o, 180), P(-250 + o, 50), P(-160 + o * 0.6, -80 + o * 0.4), P(-10, -140 + o * 0.8), P(120, -146 + o * 0.8), P(200, -112 + o * 0.6)], false, 8), 1.2, k % 2 ? '#8fb0c8' : IN, 0.6); }
      L(body, 1.6, BK, 0.5);
      const crest = catmull([P(-40, -168), P(60, -182), P(150, -172), P(226, -134), P(262, -74), P(236, -30), P(206, -44), P(214, -86), P(170, -124), P(90, -142), P(10, -146)], false, 8);
      flat(crest.concat([P(-40, -168)]), FO); L(crest, 1.4, BK, 0.5);
      for (let i = 0; i < 16; i++) {                              // 浪爪
        const u = i / 15, bx = lerp(-10, 240, u), by = -150 + 70 * Math.sin(u * Math.PI) * (u > 0.7 ? 1.2 : 0.6) + u * 34;
        const f = catmull([P(bx, by), P(bx + 16, by + 20), P(bx + 12, by + 44), P(bx + 2, by + 30)], false, 5);
        flat(f.concat([P(bx, by)]), FO); L(f, 1.1, BK, 0.5);
      }
      for (let i = 0; i < 40; i++) { const a = R() * TAU, r = Math.sqrt(R()) * 60; nDisc(x + d * (90 + Math.cos(a) * r) * s, y + (-150 + Math.sin(a) * r * 0.5) * s, rr(R, 2, 4.5), css(FO)); }
    };
    wave(520, 470, 1.25, 1); wave(1900, 500, 0.8, -1);
    // 海面
    flat(rectPts(0, 452, WW, 268), '#3f6f96');
    for (let i = 0; i < 90; i++) {
      const x = R() * WW, y = rr(R, 470, 712), w = rr(R, 50, 150);
      const pts = catmull([[x, y], [x + w * 0.25, y - 9], [x + w * 0.5, y], [x + w * 0.75, y - 7], [x + w, y]], false, 6);
      L(pts, 1.2, i % 3 ? '#a9c4cf' : FO, 0.6);
    }
    for (let i = 0; i < 240; i++) nDisc(R() * WW, rr(R, 470, 712), rr(R, 1.5, 3.5), css(FO, 0.9));
    // 浪尖上的小船
    for (const [x, y] of [[1150, 500], [1560, 540]]) {
      const hull = catmull([[x - 110, y - 8], [x - 60, y + 14], [x + 60, y + 14], [x + 118, y - 14], [x + 60, y + 2], [x - 60, y + 2]], true, 6);
      flat(hull, '#c9a55a'); L(hull, 1.2, BK, 0.4, true);
      for (let k = -2; k <= 2; k++) nDisc(x + k * 30, y - 6, 6, css('#e8c9a0'));
    }
    // 海面上一道白浪，鹈鹕沿着它骑
    const ride = lineOf(0, WW, x => GY + 3 * Math.sin(x / 46), 8);
    L(ride, 2.2, FO, 0.5);
    // 题签
    flat(rectPts(2010, 56, 52, 232), '#b8432e'); L(rectPts(2010, 56, 52, 232), 1.2, BK, 0, true);
    image(vText('神奈川沖浪裏', 32, '#f6f1e2', 52, 230).img, 2010, 58);
    flat(rectPts(2076, 150, 40, 138), PAPER); L(rectPts(2076, 150, 40, 138), 1.1, BK, 0, true);
    image(vText('北斎', 28, '#1c2430', 40, 130).img, 2076, 154);
    grain(R, 7000, '#8a7a5a', 0.09, 1, 2.5);
    scratches(R, 260, '#c9b48a', 0.3, 60, 260, 1.0);
  },
  pelican(c, rig) {
    const pal = Object.assign({}, PELICAN_PAL, {
      body: '#f8f3e4', wing: '#e9e0c8', feather: '#d6cab0', wingtip: '#1f3a5f', tail: '#e9e0c8', neck: '#f8f3e4', head: '#f8f3e4',
      bill: '#e0b84a', pouch: '#d9963a', eyepatch: '#e6c35a', eye: '#1c2430',
      leg: '#c96a3a', legFar: '#9a4a2a', foot: '#c96a3a', footFar: '#9a4a2a',
      frame: '#b8432e', bar: '#1c2430', saddle: '#3a2a20', tire: '#1c2430', rim: '#8a8a7a', spoke: '#6a6a5a', hub: '#e0b84a', crank: '#8a8a7a', pedal: '#3a2a20', chain: '#6a6a5a',
    });
    paintPelican(rig.parts, { pal, under: ['#efe2c4', 255], wash: true, fill: '*', outline: { all: ['pen', '#1c2430', 1.4, 0.3] }, line: { all: ['pen', '#1c2430', 1.4] } });
  },
});
