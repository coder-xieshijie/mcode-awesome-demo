/* 01–05：撒哈拉岩画、古埃及壁画、汉画像石、拜占庭镶嵌画、敦煌壁画 */
'use strict';

/* ---------- 01 撒哈拉岩画 ---------- */
SCENES.push({
  id: 'rock', name: '撒哈拉岩画', era: '约公元前 6000 年 · 塔西利', frame: 'stone', boil: 6,
  bake(c) {
    const R = c.R, RED = '#8f3a1e', WHT = '#efe2c8';
    background('#c79a62');
    brush.noStroke();
    for (let k = 0; k < 64; k++) {
      brush.fillBleed(0.5, 'out', null, 0.9); brush.fillTexture(0.9, 0.2, true, 0.3);
      brush.fill(css(pick(R, ['#b5854f', '#d2a873', '#a8743f', '#cfa066', '#bb8d58'])), 50 + R() * 70);
      brush.circle(R() * WW, R() * H, 110 + R() * 280);
    }
    brush.noFill();
    grain(R, 9000, '#6e4526', 0.16, 1, 3);
    grain(R, 5000, '#f0d6a8', 0.14, 1, 2.5);
    scratches(R, 30, '#5a381e', 0.3, 40, 240, 1.2);
    // 地面：一道沙丘线，下面压一层深色
    const dune = lineOf(0, WW, x => GY - 4 + 12 * fbm(x / 260, 9, 3), 16);
    bFill(dune.concat([[WW, H], [0, H]]), '#a06c3a', 120, { bleed: 0.15, soft: 0.6, tex: 0.8, border: 0.2 });
    bStroke(dune, 'charcoal', '#6e3f20', 2.6, 0.5);
    for (let x = 20; x < WW; x += 46) nDisc(x + rr(R, -8, 8), GY + 24 + rr(R, -4, 4), rr(R, 3, 5), css('#7a4a26', 0.7));
    // 牛群
    const cow = (x, y, s, col) => {
      const body = catmull([[-46, -34], [-10, -40], [34, -36], [48, -18], [40, 6], [-10, 10], [-44, 2]], true, 6).map(p => [x + p[0] * s, y + p[1] * s]);
      bFill(body, col, 110, { bleed: 0.1, soft: 0.5, tex: 0.8, border: 0.2 });
      bStroke(body, 'charcoal', col, 2.2, 0.4, true);
      for (const lx of [-34, -18, 22, 38]) bStroke([[x + lx * s, y + 4 * s], [x + (lx + (lx < 0 ? -4 : 4)) * s, y + 46 * s]], 'charcoal', col, 1.6);
      bStroke([[x + 44 * s, y - 26 * s], [x + 62 * s, y - 40 * s], [x + 74 * s, y - 30 * s]], 'charcoal', col, 1.8, 0.6);
      bStroke(catmull([[x + 66 * s, y - 40 * s], [x + 60 * s, y - 62 * s], [x + 72 * s, y - 74 * s]], false, 6), 'charcoal', col, 1.4, 0.6);
      bStroke(catmull([[x + 70 * s, y - 40 * s], [x + 82 * s, y - 58 * s], [x + 94 * s, y - 66 * s]], false, 6), 'charcoal', col, 1.4, 0.6);
      bStroke([[x - 46 * s, y - 30 * s], [x - 60 * s, y - 8 * s], [x - 58 * s, y + 16 * s]], 'charcoal', col, 1.2, 0.5);
    };
    [[560, 500, 1.15, RED], [700, 470, 1.0, WHT], [840, 505, 1.2, RED], [990, 480, 0.95, RED], [2010, 500, 1.1, WHT], [2150, 475, 1.0, RED]].forEach(a => cow(...a));
    // 猎人
    const man = (x, y, s, col, bow) => {
      bStroke(circlePts(x, y - 62 * s, 9 * s, 12), 'charcoal', col, 1.6, 0.3, true);
      bStroke([[x, y - 52 * s], [x, y - 14 * s]], 'charcoal', col, 2);
      bStroke([[x, y - 14 * s], [x - 14 * s, y + 24 * s]], 'charcoal', col, 1.6);
      bStroke([[x, y - 14 * s], [x + 14 * s, y + 24 * s]], 'charcoal', col, 1.6);
      bStroke([[x, y - 42 * s], [x + 22 * s, y - 30 * s]], 'charcoal', col, 1.4);
      bStroke([[x, y - 42 * s], [x - 18 * s, y - 24 * s]], 'charcoal', col, 1.4);
      if (bow) bStroke(catmull([[x + 20 * s, y - 56 * s], [x + 36 * s, y - 30 * s], [x + 20 * s, y - 4 * s]], false, 6), 'charcoal', col, 1.1, 0.7);
    };
    for (let i = 0; i < 6; i++) man(1280 + i * 62, 500 + (i % 2) * 12, 1.0, i % 3 ? RED : WHT, i % 2 === 0);
    // 角人
    man(1830, 480, 1.25, RED, false);
    bStroke(catmull([[1826, 398], [1810, 372], [1822, 350]], false, 6), 'crayon', RED, 1.4, 0.6);
    bStroke(catmull([[1834, 398], [1850, 372], [1838, 350]], false, 6), 'crayon', RED, 1.4, 0.6);
    // 长颈鹿
    bStroke(catmull([[240, 470], [300, 462], [336, 474], [300, 496], [244, 494]], true, 6), 'crayon', WHT, 1.9, 0.4, true);
    bStroke([[330, 470], [352, 360], [366, 300], [392, 292]], 'crayon', WHT, 1.7, 0.5);
    for (const lx of [252, 272, 312, 330]) bStroke([[lx, 492], [lx + (lx < 290 ? -4 : 4), 566]], 'crayon', WHT, 1.4);
    // 太阳
    bStroke(circlePts(900, 170, 40, 20), 'crayon', RED, 1.8, 0.3, true);
    for (let k = 0; k < 12; k++) { const a = k / 12 * TAU; bStroke([[900 + 52 * Math.cos(a), 170 + 52 * Math.sin(a)], [900 + 76 * Math.cos(a), 170 + 76 * Math.sin(a)]], 'crayon', RED, 1.3); }
    // 手印：喷出来的颜料圈里留一只手的形状
    for (const [x, y] of [[150, 300], [1150, 250], [2080, 300], [1640, 200]]) {
      bFill(circlePts(x, y, 46, 18), RED, 150, { bleed: 0.6, soft: 1, tex: 0.9, border: 0.1 });
      bWash(circlePts(x, y + 8, 15, 12), '#c79a62');
      for (let f = -2; f <= 2; f++) bWash(thick([[x + f * 6, y + 2], [x + f * 9, y - 26 + Math.abs(f) * 5]], 7, 5), '#c79a62');
    }
    grain(R, 4000, '#c79a62', 0.25, 1, 3);
  },
  pelican(c, rig) {
    const pal = Object.assign({}, PELICAN_PAL, {
      body: '#efe2c8', wing: '#e2d2b0', feather: '#d8c49c', wingtip: '#5a2a18', tail: '#e2d2b0', neck: '#efe2c8', head: '#efe2c8',
      bill: '#b5522a', pouch: '#a8481f', eyepatch: '#efe2c8', eye: '#3a2418',
      leg: '#8f3a1e', legFar: '#8f3a1e', foot: '#8f3a1e', footFar: '#8f3a1e',
      frame: '#5a2a18', bar: '#5a2a18', saddle: '#5a2a18', tire: '#5a2a18', rim: '#8f3a1e', spoke: '#8f3a1e', hub: '#5a2a18', crank: '#8f3a1e', pedal: '#5a2a18', chain: '#8f3a1e',
    });
    paintPelican(rig.parts, {
      pal, under: ['#c79a62', 170], fill: ['body', 'wing', 'neck', 'head', 'tail', 'bill', 'pouch'], fillOp: 200,
      fillOpt: { bleed: 0.06, soft: 0.4, tex: 0.8, border: 0.3 },
      outline: { all: ['charcoal', '#7a2e16', 2.0, 0.5] },
      line: { all: ['charcoal', '#7a2e16', 2.2] },
    });
  },
});

/* ---------- 02 古埃及壁画 ---------- */
SCENES.push({
  id: 'egypt', name: '古埃及壁画', era: '约公元前 1300 年 · 新王国', frame: 'gold', boil: 0,
  bake(c) {
    const R = c.R, K = '#231a14', BLU = '#2c6e8f', RED = '#b4442a', YEL = '#d6a23c', GRN = '#5d8c57', WHT = '#f4ecd6';
    background('#e8d7ad');
    brush.noStroke();
    for (let k = 0; k < 44; k++) { brush.fillBleed(0.5, 'out', null, 0.9); brush.fillTexture(0.8, 0.2); brush.fill(css(pick(R, ['#dfcb9c', '#efe0ba', '#d6bf8c'])), 50 + R() * 50); brush.circle(R() * WW, R() * H, 120 + R() * 260); }
    brush.noFill();
    const L = (pts, w = 1.5, col = K, curv = 0, closed = false) => bStroke(pts, 'pen', col, w, curv, closed);
    const flat = (pts, col, op = 255) => bWash(pts, col, op);
    // 顶部色带
    const cols = [BLU, RED, YEL, GRN];
    for (let x = 0, i = 0; x < WW; x += 46, i++) { flat(rectPts(x, 16, 46, 28), cols[i % 4]); L([[x, 16], [x, 44]], 1.2); }
    L([[0, 16], [WW, 16]], 1.5); L([[0, 44], [WW, 44]], 1.5);
    // 太阳
    const sx = 1500, sy = 172;
    for (let k = 0; k < 14; k++) { const a = k / 14 * TAU; L([[sx + 76 * Math.cos(a), sy + 76 * Math.sin(a)], [sx + 114 * Math.cos(a), sy + 114 * Math.sin(a)]], 1.3, RED); }
    flat(circlePts(sx, sy, 70), YEL); L(circlePts(sx, sy, 70), 1.3, K, 0.3, true);
    flat(circlePts(sx, sy, 54), RED); L(circlePts(sx, sy, 54), 1.1, K, 0.3, true);
    // 金字塔
    for (const [x0, x1, top] of [[220, 600, 250], [520, 880, 300], [840, 1120, 345]]) {
      const m = (x0 + x1) / 2;
      flat([[x0, 440], [m, top], [x1, 440]], YEL); flat([[m, top], [x1, 440], [m + 34, 440]], '#b07c28');
      L([[x0, 440], [m, top], [x1, 440]], 1.4);
    }
    // 尼罗河
    flat(rectPts(0, 440, WW, 124), BLU);
    for (let y = 458; y < 560; y += 22) { const z = []; for (let x = 0; x <= WW; x += 18) z.push([x, y + ((x / 18) % 2 ? 7 : 0)]); L(z, 1.0, '#1d4f68'); }
    for (let i = 0; i < 9; i++) { const x = 120 + i * 250 + rr(R, -30, 30), y = rr(R, 470, 540); flat(ellipsePts(x, y, 26, 11, 0, 14), i % 2 ? YEL : WHT); flat([[x - 24, y], [x - 44, y - 12], [x - 44, y + 12]], i % 2 ? YEL : WHT); nDisc(x + 12, y - 2, 2.2, K); }
    // 莲花与纸莎草
    for (let i = 0; i < 26; i++) {
      const x = 40 + i * 86 + rr(R, -20, 20), h = rr(R, 70, 130);
      L([[x, 560], [x + rr(R, -8, 8), 560 - h]], 1.3, GRN);
      if (i % 2) { for (let k = -2; k <= 2; k++) flat([[x, 560 - h], [x + k * 9 - 5, 560 - h - 22], [x + k * 9 + 5, 560 - h - 22]], i % 4 === 1 ? WHT : '#e7b6a8'); }
      else { flat([[x - 16, 560 - h], [x + 16, 560 - h], [x + 22, 560 - h - 20], [x - 22, 560 - h - 20]], GRN); L([[x - 16, 560 - h], [x + 16, 560 - h]], 0.9, K); }
    }
    // 船
    const bx = 1250, by = 506;
    flat(catmull([[bx - 120, by - 14], [bx - 70, by + 16], [bx + 70, by + 16], [bx + 124, by - 20], [bx + 70, by + 2], [bx - 70, by + 2]], true, 6), '#8a5a34');
    L([[bx - 120, by - 14], [bx - 70, by + 16], [bx + 70, by + 16], [bx + 124, by - 20]], 1.3, K, 0.5);
    L([[bx, by], [bx, by - 130]], 1.6); flat([[bx + 4, by - 126], [bx + 74, by - 112], [bx + 74, by - 34], [bx + 4, by - 26]], WHT); L([[bx + 4, by - 126], [bx + 74, by - 112], [bx + 74, by - 34], [bx + 4, by - 26]], 1.1, K, 0, true);
    // 地面与路
    flat(rectPts(0, 560, WW, 160), '#c9a25a'); flat(rectPts(0, 586, WW, 56), '#dcb774');
    L([[0, 586], [WW, 586]], 1.5); L([[0, 642], [WW, 642]], 1.5);
    for (let x = 0, i = 0; x < WW; x += 46, i++) { flat(rectPts(x, 672, 46, 30), cols[(i + 2) % 4]); L([[x, 672], [x, 702]], 1.1); }
    L([[0, 672], [WW, 672]], 1.4); L([[0, 702], [WW, 702]], 1.4);
    // 象形文字栏
    const glyph = (x, y, k) => {
      switch (k % 8) {
        case 0: L(ellipsePts(x, y, 24, 11, 0, 16), 1.2, K, 0.3, true); nDisc(x, y, 5, K); L([[x - 26, y + 16], [x + 26, y + 16]], 1.1); break;
        case 1: L(ellipsePts(x, y - 16, 9, 13, 0, 14), 1.2, K, 0.3, true); L([[x, y - 3], [x, y + 28]], 1.5); L([[x - 16, y + 6], [x + 16, y + 6]], 1.5); break;
        case 2: for (let r = -1; r <= 1; r++) { const z = []; for (let i = 0; i <= 8; i++) z.push([x - 28 + i * 7, y + r * 12 + (i % 2 ? 5 : 0)]); L(z, 1.1, BLU); } break;
        case 3: L([[x, y + 28], [x, y - 10]], 1.5, GRN); flat([[x, y - 28], [x + 10, y - 8], [x, y + 2], [x - 10, y - 8]], GRN); break;
        case 4: L(circlePts(x, y, 20, 16), 1.2, RED, 0.3, true); nDisc(x, y, 6, RED); break;
        case 5: flat(catmull([[x - 22, y + 6], [x, y - 8], [x + 18, y - 2], [x + 4, y + 14]], true, 5), YEL); nDisc(x + 18, y - 12, 8, YEL); L([[x + 24, y - 12], [x + 36, y - 9]], 1.2); L([[x - 4, y + 14], [x - 4, y + 28]], 1.1); L([[x + 6, y + 14], [x + 6, y + 28]], 1.1); break;
        case 6: L(catmull([[x - 28, y + 10], [x - 10, y - 6], [x + 8, y + 8], [x + 28, y - 8]], false, 6), 1.6, GRN, 0.6); nDisc(x + 28, y - 8, 3.5, GRN); break;
        default: flat([[x - 26, y - 6], [x + 26, y - 6], [x + 14, y + 16], [x - 14, y + 16]], RED); L([[x - 28, y - 6], [x + 28, y - 6]], 1.2);
      }
    };
    for (let col = 0; col < 4; col++) {
      const x = 1840 + col * 96;
      L([[x, 70], [x, 556]], 1.3); L([[x + 96, 70], [x + 96, 556]], 1.3);
      for (let row = 0; row < 6; row++) glyph(x + 48, 104 + row * 80, Math.floor(R() * 8));
    }
    L([[1840, 70], [2224, 70]], 1.3);
    // 飞鸟
    for (const [x, y] of [[300, 110], [760, 96], [1340, 120], [1700, 100]]) { L([[x - 26, y - 8], [x, y + 4], [x + 26, y - 10]], 1.2, K, 0.5); L([[x, y + 4], [x + 2, y + 16]], 1.1); }
    grain(R, 7000, '#8a6a3a', 0.1, 1, 2.5);
  },
  pelican(c, rig) {
    const pal = Object.assign({}, PELICAN_PAL, {
      body: '#f4ecd6', wing: '#e6dabb', feather: '#d9c9a0', wingtip: '#2c6e8f', tail: '#e6dabb', neck: '#f4ecd6', head: '#f4ecd6',
      bill: '#d6a23c', pouch: '#c98a2a', eyepatch: '#5d8c57', eye: '#231a14',
      leg: '#b4442a', legFar: '#8f3520', foot: '#b4442a', footFar: '#8f3520',
      frame: '#2c6e8f', bar: '#231a14', saddle: '#8a5a34', tire: '#231a14', rim: '#d6a23c', spoke: '#8a5a34', hub: '#d6a23c', crank: '#d6a23c', pedal: '#8a5a34', chain: '#8a5a34',
    });
    paintPelican(rig.parts, { pal, wash: true, fill: '*', outline: { all: ['pen', '#231a14', 1.2, 0.3] }, line: { all: ['pen', '#231a14', 1.2] } });
  },
});

/* ---------- 03 汉画像石 ---------- */
SCENES.push({
  id: 'han', name: '汉画像石', era: '约公元 100 年 · 东汉', frame: 'stone', boil: 0,
  bake(c) {
    const R = c.R, LN = '#dcd4c0';
    background('#2a2927');
    brush.noStroke();
    for (let k = 0; k < 70; k++) { brush.fillBleed(0.5, 'out', null, 0.9); brush.fillTexture(0.9, 0.2, true, 0.2); brush.fill(css(pick(R, ['#3a3835', '#1f1e1c', '#33312e', '#403d39'])), 70 + R() * 70); brush.circle(R() * WW, R() * H, 100 + R() * 300); }
    brush.noFill();
    grain(R, 12000, '#8f887a', 0.2, 1, 2.5);
    grain(R, 6000, '#0f0e0d', 0.25, 1, 3);
    const L = (pts, w = 1.5, curv = 0.4, closed = false) => bStroke(pts, 'charcoal', LN, w, curv, closed);
    // 上下锯齿纹边
    for (let x = 0; x < WW; x += 40) { L([[x, 50], [x + 20, 16], [x + 40, 50]], 1.3, 0); L([[x, 668], [x + 20, 702], [x + 40, 668]], 1.3, 0); }
    L([[0, 50], [WW, 50]], 1.5); L([[0, 668], [WW, 668]], 1.5);
    // 地面：两道线之间排满斜纹
    L([[0, GY - 2], [WW, GY - 2]], 1.6); L([[0, GY + 30], [WW, GY + 30]], 1.6);
    for (let x = 0; x < WW; x += 16) L([[x, GY + 28], [x + 12, GY]], 0.9, 0);
    // 马
    const horse = (x, y, s) => {
      const P = (a, b) => [x + a * s, y + b * s];
      L(catmull([P(-52, -40), P(0, -46), P(44, -40), P(52, -10), P(30, 8), P(-30, 8), P(-52, -8)], true, 6), 1.5, 0.4, true);
      L([P(40, -36), P(60, -70), P(68, -94)], 1.5, 0.5); L([P(68, -94), P(96, -84), P(92, -70), P(70, -76)], 1.4, 0.4, true);
      L([P(66, -94), P(62, -108)], 1.2); L([P(-30, 8), P(-44, 36), P(-62, 52)], 1.4, 0.4); L([P(-16, 8), P(-22, 40), P(-34, 58)], 1.4, 0.4);
      L([P(26, 8), P(44, 34), P(62, 44)], 1.4, 0.4); L([P(38, 6), P(60, 26), P(82, 30)], 1.4, 0.4);
      L(catmull([P(-52, -34), P(-76, -30), P(-90, -6), P(-84, 20)], false, 6), 1.3, 0.6);
    };
    // 车
    const cx = 560, cy = 520;
    L(circlePts(cx, cy, 56, 30), 1.6, 0.3, true); L(circlePts(cx, cy, 44, 24), 1.0, 0.3, true);
    for (let k = 0; k < 8; k++) { const a = k / 8 * TAU; L([[cx, cy], [cx + 44 * Math.cos(a), cy + 44 * Math.sin(a)]], 1.1, 0); }
    L(circlePts(cx, cy, 8, 10), 1.3, 0.3, true);
    L(rectPts(cx - 70, cy - 96, 140, 60), 1.4, 0, true); L(catmull([[cx - 70, cy - 96], [cx - 40, cy - 132], [cx + 40, cy - 132], [cx + 70, cy - 96]], false, 6), 1.4, 0.6);
    L([[cx + 70, cy - 60], [cx + 300, cy - 60]], 1.5); L([[cx - 20, cy - 96], [cx - 20, cy - 150], [cx - 6, cy - 168]], 1.3, 0.3); L(circlePts(cx - 20, cy - 176, 9, 10), 1.3, 0.3, true);
    horse(cx + 320, cy - 70, 1.05);
    // 云气纹
    const cloud = (x, y, s, dir) => {
      const sp = []; for (let i = 0; i <= 40; i++) { const th = i / 40 * TAU * 2.2, r = (30 - 26 * i / 40) * s; sp.push([x + dir * r * Math.cos(th), y + r * Math.sin(th)]); }
      L(sp, 1.3, 0.5);
      L(catmull([[x + dir * 30 * s, y], [x + dir * 90 * s, y - 10 * s], [x + dir * 160 * s, y + 8 * s], [x + dir * 230 * s, y - 6 * s]], false, 6), 1.2, 0.6);
    };
    cloud(180, 170, 1.0, 1); cloud(760, 130, 0.8, -1); cloud(1500, 180, 1.0, 1); cloud(1960, 140, 0.8, -1);
    // 阙
    for (const x of [1180, 1330]) {
      L(rectPts(x - 34, 330, 68, 210), 1.4, 0, true); L([[x - 54, 330], [x + 54, 330], [x + 40, 296], [x - 40, 296]], 1.4, 0, true);
      L([[x - 40, 296], [x + 40, 296], [x + 26, 270], [x - 26, 270]], 1.3, 0, true); L([[x, 270], [x, 244]], 1.3);
      L(rectPts(x - 12, 470, 24, 70), 1.1, 0, true); L([[x - 34, 390], [x + 34, 390]], 1.0); L([[x - 34, 430], [x + 34, 430]], 1.0);
    }
    L([[1180, 440], [1330, 440]], 1.2); L([[1180, 452], [1330, 452]], 1.2);
    // 龙
    const dr = []; for (let i = 0; i <= 26; i++) { const u = i / 26; dr.push([1620 + u * 330, 330 + Math.sin(u * TAU * 1.6) * 44 - u * 30]); }
    L(dr, 2.2, 0.6); L(dr.map(p => [p[0], p[1] - 16]), 1.3, 0.6);
    L([[1620, 330], [1590, 312], [1586, 336], [1612, 344]], 1.4, 0.3, true);
    for (const u of [0.2, 0.45, 0.7, 0.9]) { const i = Math.round(u * 26), p = dr[i]; L([[p[0], p[1] + 4], [p[0] - 10, p[1] + 40], [p[0] + 6, p[1] + 56]], 1.2, 0.4); }
    // 凤鸟
    const bx = 1010, by = 250;
    L(catmull([[bx - 30, by], [bx, by - 18], [bx + 34, by - 6], [bx + 6, by + 14]], true, 5), 1.4, 0.4, true);
    L([[bx + 30, by - 10], [bx + 46, by - 34], [bx + 62, by - 30]], 1.3, 0.4); L([[bx + 62, by - 30], [bx + 76, by - 26]], 1.1);
    L(catmull([[bx - 6, by - 14], [bx - 30, by - 60], [bx - 70, by - 74]], false, 6), 1.3, 0.6); L(catmull([[bx + 6, by - 14], [bx + 10, by - 62], [bx - 14, by - 90]], false, 6), 1.3, 0.6);
    for (let k = 0; k < 3; k++) L(catmull([[bx - 30, by], [bx - 90, by + 10 + k * 16], [bx - 150, by - 10 + k * 22], [bx - 210, by + 8 + k * 26]], false, 6), 1.1, 0.6);
    // 奔鹿
    for (const [x, y] of [[1900, 520], [2060, 500], [2190, 530]]) {
      L(catmull([[x - 30, y - 20], [x + 10, y - 26], [x + 34, y - 12], [x + 8, y + 6], [x - 28, y + 2]], true, 5), 1.3, 0.4, true);
      L([[x + 30, y - 18], [x + 46, y - 48]], 1.3); L([[x + 46, y - 48], [x + 60, y - 44]], 1.2); L([[x + 44, y - 48], [x + 40, y - 66]], 1.0); L([[x + 48, y - 48], [x + 56, y - 64]], 1.0);
      L([[x - 22, y + 2], [x - 40, y + 30]], 1.2); L([[x - 10, y + 4], [x - 16, y + 32]], 1.2); L([[x + 14, y + 4], [x + 32, y + 28]], 1.2); L([[x + 24, y], [x + 50, y + 20]], 1.2);
    }
    grain(R, 5000, '#2a2927', 0.3, 1, 2.5);
  },
  pelican(c, rig) {
    const pal = Object.assign({}, PELICAN_PAL, { body: '#3b3936', wing: '#34322f', feather: '#2f2d2b', wingtip: '#dcd4c0', tail: '#34322f', neck: '#3b3936', head: '#3b3936', bill: '#45423e', pouch: '#3f3c39', eyepatch: '#3b3936', eye: '#e8e0cc' });
    paintPelican(rig.parts, {
      pal, under: ['#2a2927', 255], fill: ['body', 'wing', 'neck', 'head', 'tail', 'bill', 'pouch'], fillOp: 170, fillOpt: { bleed: 0.06, soft: 0.3, tex: 0.8, border: 0.3 },
      outline: { all: ['charcoal', '#e8e0cc', 1.8, 0.4] }, line: { all: ['charcoal', '#e8e0cc', 2.0] },
    });
  },
});

/* ---------- 04 拜占庭镶嵌画 ---------- */
SCENES.push({
  id: 'mosaic', name: '拜占庭镶嵌画', era: '约公元 550 年 · 拉文纳', frame: 'gold', boil: 0,
  bake(c) {
    const R = c.R, S = 12;
    background('#4a3a24');
    const vs = (col, n = 6, amt = 0.12) => variants(col, n, amt);
    const layer = (fn) => { const items = []; fn(items); nBatch(items); };
    const inEll = (cx, cy, rx, ry) => (x, y) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 < 1;
    const inRect = (x0, y0, w, h) => (x, y) => x >= x0 && x < x0 + w && y >= y0 && y < y0 + h;
    layer(it => tiles(it, 0, 0, WW, H, S, vs('#c9a23a', 7, 0.16), R));                                   // 金底
    layer(it => {                                                                                         // 顶部边饰
      tiles(it, 0, 6, WW, 44, S, vs('#2f4f7f'), R);
      for (let x = 8, i = 0; x < WW; x += 48, i++) tiles(it, x, 14, 34, 28, 9, vs(i % 2 ? '#a83a2a' : '#eee8da', 4, 0.08), R);
    });
    layer(it => tiles(it, 0, 62, WW, 112, S, vs('#1f3a6e', 6, 0.14), R));                                // 星空带
    layer(it => {                                                                                         // 金星
      for (let x = 40, i = 0; x < WW; x += 150, i++) { const y = 96 + (i % 3) * 22; tiles(it, x - 6, y - 18, 12, 36, 6, vs('#e6c35a', 3, 0.06), R); tiles(it, x - 18, y - 6, 36, 12, 6, vs('#e6c35a', 3, 0.06), R); }
    });
    layer(it => {                                                                                         // 穹顶与塔楼
      for (const x of [1040, 1660]) { tiles(it, x - 46, 250, 92, 240, S, vs('#b5653a'), R); tiles(it, x - 60, 232, 120, 22, S, vs('#d8d2c4'), R); tiles(it, x - 34, 150, 68, 84, S, vs('#3f7f7a'), R, inEll(x, 234, 34, 84)); }
      tiles(it, 1180, 250, 340, 240, S, vs('#d8d2c4'), R);
      for (let k = 0; k < 5; k++) tiles(it, 1206 + k * 62, 286, 30, 96, 9, vs('#1f3a6e', 4, 0.1), R);
      tiles(it, 1170, 60, 360, 192, S, vs('#3f7f7a', 7, 0.14), R, inEll(1350, 252, 176, 190));
      tiles(it, 1338, 30, 24, 60, 8, vs('#e6c35a', 3, 0.06), R); tiles(it, 1314, 44, 72, 18, 8, vs('#e6c35a', 3, 0.06), R);
    });
    layer(it => {                                                                                         // 柏树
      for (const [x, h] of [[300, 150], [620, 120], [900, 160], [1850, 150], [2100, 130]]) tiles(it, x - 40, 470 - h, 80, h * 2, 10, vs('#2f5a3a', 6, 0.16), R, inEll(x, 470, 36, h));
    });
    layer(it => tiles(it, 0, 470, WW, 150, S, vs('#5f8f4f', 7, 0.14), R, (x, y) => y > 486 + 14 * Math.sin(x / 90)));   // 牧场
    layer(it => {                                                                                         // 羊群
      for (let i = 0; i < 8; i++) {
        const x = 180 + i * 270 + rr(R, -40, 40), y = rr(R, 536, 566);
        tiles(it, x - 40, y - 24, 80, 48, 8, vs('#eee8da', 4, 0.06), R, inEll(x, y, 36, 21));
        tiles(it, x + 26, y - 30, 24, 24, 8, vs('#3a3a3a', 3, 0.08), R);
        for (const lx of [-22, -8, 14, 26]) tiles(it, x + lx, y + 14, 8, 24, 8, vs('#3a3a3a', 3, 0.08), R);
      }
    });
    layer(it => {                                                                                         // 路与河
      tiles(it, 0, 588, WW, 56, S, vs('#cfc6ae', 6, 0.1), R);
      tiles(it, 0, 648, WW, 52, S, vs('#3f6f9f', 6, 0.14), R, (x, y) => y > 654 + 8 * Math.sin(x / 60) && y < 694 + 6 * Math.sin(x / 70));
      tiles(it, 0, 702, WW, 18, S, vs('#a83a2a'), R);
    });
    grain(R, 3000, '#000000', 0.14, 1, 2);
  },
  pelican(c, rig) {
    const pal = Object.assign({}, PELICAN_PAL, {
      body: '#f1ebdc', wing: '#ddd4c0', feather: '#c9bfa8', wingtip: '#2a2a2a', tail: '#ddd4c0', neck: '#f1ebdc', head: '#f1ebdc',
      bill: '#e0a52e', pouch: '#c9762a', eyepatch: '#e6c35a', eye: '#1a1a1a',
      leg: '#d9822b', legFar: '#a85f1e', foot: '#d9822b', footFar: '#a85f1e',
      frame: '#a83a2a', bar: '#2a2a2a', saddle: '#5a3a22', tire: '#2a2a2a', rim: '#8a8a8a', spoke: '#6a6a6a', hub: '#c9a23a', crank: '#8a8a8a', pedal: '#5a3a22', chain: '#6a6a6a',
    });
    const cs = 9, g = sampleCells(rig.parts, pal, cs), items = [];
    for (let y = 0; y < g.gh; y++) for (let x = 0; x < g.gw; x++) {
      const k = g.cols[y * g.gw + x]; if (k < 0) continue;
      const edge = g.at(x - 1, y) < 0 || g.at(x + 1, y) < 0 || g.at(x, y - 1) < 0 || g.at(x, y + 1) < 0;
      const h = (n) => hash2(x, y, 31 + n);
      items.push({ x: FX0 + x * cs + cs / 2 + (h(0) - 0.5), y: FY0 + y * cs + cs / 2 + (h(1) - 0.5), w: cs * 0.86, h: cs * 0.86, rot: (h(2) - 0.5) * 0.14, c: shade(g.table[k], edge ? -0.6 : (h(3) - 0.5) * 0.12) });
    }
    nBatch(items);
  },
});

/* ---------- 05 敦煌壁画 ---------- */
SCENES.push({
  id: 'dunhuang', name: '敦煌壁画', era: '约公元 700 年 · 盛唐', frame: 'scroll', boil: 4,
  bake(c) {
    const R = c.R, AZ = '#2f5f8f', MA = '#4f8f6f', CI = '#b5442c', EA = '#8f4a32', WH = '#f1e8d2', GD = '#c9a23a';
    background('#d9c4a0');
    brush.noStroke();
    for (let k = 0; k < 50; k++) { brush.fillBleed(0.5, 'out', null, 0.9); brush.fillTexture(0.9, 0.3, true, 0.3); brush.fill(css(pick(R, ['#cdb58e', '#e2cfae', '#c4a97e', '#d3bd98'])), 50 + R() * 60); brush.circle(R() * WW, R() * H, 110 + R() * 280); }
    brush.noFill();
    const L = (pts, col = EA, w = 1.3, curv = 0.4, closed = false) => bStroke(pts, 'charcoal', col, w, curv, closed);
    const flat = (pts, col, op = 235) => bFill(pts, col, op, { bleed: 0.03, soft: 0.2, tex: 0.5, border: 0.5 });
    // 群山：蓝、绿、白、土红相间
    const pc = [AZ, MA, WH, EA, MA, AZ];
    for (let x = -60, i = 0; x < WW + 120; x += rr(R, 90, 170), i++) {
      const top = rr(R, 300, 420), hw = rr(R, 90, 150), tri = [[x - hw, 540], [x, top], [x + hw, 540]];
      flat(tri, pc[i % pc.length]); L(catmull([tri[0], tri[1], tri[2]], false, 6), EA, 1.2);
    }
    // 佛塔
    const tx = 1730;
    for (let k = 0; k < 5; k++) {
      const w = 150 - k * 24, y = 520 - k * 62;
      flat(rectPts(tx - w / 2, y - 44, w, 44), k % 2 ? MA : CI); L(rectPts(tx - w / 2, y - 44, w, 44), EA, 1.1, 0, true);
      flat([[tx - w / 2 - 22, y - 44], [tx + w / 2 + 22, y - 44], [tx + w / 2 + 8, y - 58], [tx - w / 2 - 8, y - 58]], AZ);
      L([[tx - w / 2 - 22, y - 44], [tx + w / 2 + 22, y - 44], [tx + w / 2 + 8, y - 58], [tx - w / 2 - 8, y - 58]], EA, 1.1, 0, true);
    }
    L([[tx, 208], [tx, 170]], EA, 1.4); flat(circlePts(tx, 164, 9, 10), GD);
    // 莲池
    flat(rectPts(0, 520, WW, 80), '#9fb8b0', 220);
    for (let i = 0; i < 30; i++) {
      const x = 30 + i * 76 + rr(R, -16, 16), y = rr(R, 548, 580);
      flat(ellipsePts(x, y, rr(R, 20, 32), rr(R, 8, 12), 0, 14), i % 3 ? MA : '#6fa58a');
      if (i % 2) for (let k = -2; k <= 2; k++) flat([[x, y - 6], [x + k * 8 - 5, y - 26], [x + k * 8 + 5, y - 26]], k % 2 ? WH : '#e7a79a');
    }
    // 路与底部边饰
    flat(rectPts(0, 588, WW, 72), '#c9ad7e', 235); flat(rectPts(0, 656, WW, 64), '#7a2f24', 240);
    for (let x = 30, i = 0; x < WW; x += 74, i++) { flat(circlePts(x, 688, 20, 14), [MA, AZ, WH][i % 3]); L(circlePts(x, 688, 20, 14), EA, 0.9, 0.3, true); nDisc(x, 688, 5, GD); }
    // 飘带
    for (let k = 0; k < 7; k++) {
      const x0 = R() * WW, y0 = rr(R, 90, 300), pts = [];
      for (let i = 0; i <= 16; i++) { const u = i / 16; pts.push([x0 + u * 520, y0 + Math.sin(u * 6 + k) * (20 + u * 40) - u * 40]); }
      const col = [MA, AZ, CI][k % 3];
      bStroke(pts, 'charcoal', col, 3.2, 0.7); bStroke(pts.map(p => [p[0], p[1] + 7]), 'crayon', WH, 1.0, 0.7);
    }
    // 头光与莲座
    const hx = 700, hy = 210;
    [[96, GD], [78, MA], [60, CI], [42, WH]].forEach(([r, col]) => { flat(circlePts(hx, hy, r, 30), col, 220); L(circlePts(hx, hy, r, 30), EA, 1.1, 0.3, true); });
    // 九色鹿
    const dx = 1180, dy = 520;
    flat(catmull([[dx - 50, dy - 40], [dx + 10, dy - 48], [dx + 50, dy - 34], [dx + 40, dy + 2], [dx - 40, dy + 4]], true, 6), WH);
    L(catmull([[dx - 50, dy - 40], [dx + 10, dy - 48], [dx + 50, dy - 34], [dx + 40, dy + 2], [dx - 40, dy + 4]], true, 6), CI, 1.3, 0.4, true);
    flat([[dx + 34, dy - 40], [dx + 52, dy - 96], [dx + 70, dy - 92], [dx + 54, dy - 32]], WH); L([[dx + 34, dy - 40], [dx + 52, dy - 96], [dx + 70, dy - 92], [dx + 54, dy - 32]], CI, 1.2, 0.3, true);
    flat(ellipsePts(dx + 70, dy - 100, 18, 10, -0.3, 12), WH); L(ellipsePts(dx + 70, dy - 100, 18, 10, -0.3, 12), CI, 1.1, 0.3, true);
    L([[dx + 62, dy - 108], [dx + 50, dy - 140], [dx + 58, dy - 156]], GD, 1.2, 0.6); L([[dx + 70, dy - 108], [dx + 76, dy - 138], [dx + 90, dy - 150]], GD, 1.2, 0.6);
    for (const lx of [-36, -18, 22, 38]) L([[dx + lx, dy + 2], [dx + lx + (lx < 0 ? -4 : 4), dy + 52]], CI, 1.3);
    // 如意云
    for (let k = 0; k < 9; k++) {
      const x = R() * WW, y = rr(R, 80, 260);
      for (const [ox, oy, r] of [[0, 0, 22], [26, 6, 18], [-26, 8, 16], [8, -16, 15]]) { flat(circlePts(x + ox, y + oy, r, 14), WH, 210); L(circlePts(x + ox, y + oy, r, 14), AZ, 1.0, 0.3, true); }
    }
    // 龟裂与剥落
    stroke(css('#5a4630', 0.5));
    for (let k = 0; k < 16; k++) {
      let x = R() * WW, y = R() * H, a = R() * TAU; strokeWeight(rr(R, 0.6, 1.2));
      for (let s = 0; s < 14; s++) { const nx = x + Math.cos(a) * rr(R, 14, 40), ny = y + Math.sin(a) * rr(R, 14, 40); line(x, y, nx, ny); x = nx; y = ny; a += rr(R, -0.5, 0.5); }
    }
    for (let k = 0; k < 12; k++) { const b = blob(R, R() * WW, R() * H, rr(R, 20, 60), 12, 0.4, 0.7); bFill(b, '#e9dcbf', 200, { bleed: 0.02, soft: 0.1, tex: 0.6, border: 0.9 }); }
    grain(R, 7000, '#6a5030', 0.1, 1, 2.5);
  },
  pelican(c, rig) {
    const pal = Object.assign({}, PELICAN_PAL, {
      body: '#f1e8d2', wing: '#e6d9bc', feather: '#4f8f6f', wingtip: '#2a1f1a', tail: '#e6d9bc', neck: '#f1e8d2', head: '#f1e8d2',
      bill: '#b5442c', pouch: '#d9a441', eyepatch: '#4f8f6f', eye: '#2a1f1a',
      leg: '#8f4a32', legFar: '#6f3a28', foot: '#8f4a32', footFar: '#6f3a28',
      frame: '#2f5f8f', bar: '#2a1f1a', saddle: '#8f4a32', tire: '#2a1f1a', rim: '#c9a23a', spoke: '#8f4a32', hub: '#c9a23a', crank: '#8f4a32', pedal: '#8f4a32', chain: '#8f4a32',
    });
    // 身后飘带
    for (let k = 0; k < 2; k++) {
      const pts = [];
      for (let i = 0; i <= 14; i++) { const u = i / 14; pts.push([rig.neckBase[0] - 16 - u * 240, rig.neckBase[1] - 26 + k * 36 + Math.sin(u * 7 - c.T * 5 + k * 1.7) * (8 + u * 26)]); }
      bStroke(pts, 'crayon', k ? '#2f5f8f' : '#4f8f6f', 2.8, 0.7); bStroke(pts.map(p => [p[0], p[1] + 6]), 'crayon', '#f1e8d2', 0.9, 0.7);
    }
    // 头光
    brush.noFill(); brush.set('crayon', css('#c9a23a'), 1.8); brush.circle(rig.head[0], rig.head[1], 50);
    brush.set('crayon', css('#4f8f6f'), 1.2); brush.circle(rig.head[0], rig.head[1], 58);
    paintPelican(rig.parts, {
      pal, fill: '*', fillOp: 235, fillOpt: { bleed: 0.03, soft: 0.2, tex: 0.5, border: 0.5 },
      outline: { all: ['crayon', '#6f3320', 1.1, 0.4] }, line: { all: ['crayon', '#6f3320', 1.3] },
    });
  },
});
