
/* ===================== 六 · 8-bit 像素 ===================== */
const PW = 320, PH = 180;
let PIX_C = null, PIX_G = null;
const PAL = [
  '#07070f', '#121a2e', '#1e2f4d', '#2f5375', '#4d86a3', '#8fd3d6', '#e8f6ef',
  '#f7e3a1', '#e8a33d', '#c25a2a', '#8f2420', '#d8353a', '#2f7a45', '#6cc45e',
  '#b7e08a', '#9b6bd6'
];
const P = { bg0: PAL[0], bg1: PAL[1], bg2: PAL[2], far: PAL[3], mid: PAL[4], moon: PAL[6], star: PAL[6], gold: PAL[7], amber: PAL[8], red: PAL[11], green: PAL[12], green2: PAL[13], green3: PAL[14], dark: PAL[0], white: PAL[6], purple: PAL[15] };

const FONT = {
  A: '01110/10001/10001/11111/10001/10001/10001',
  B: '11110/10001/10001/11110/10001/10001/11110',
  C: '01111/10000/10000/10000/10000/10000/01111',
  D: '11110/10001/10001/10001/10001/10001/11110',
  E: '11111/10000/10000/11110/10000/10000/11111',
  G: '01110/10001/10000/10111/10001/10001/01111',
  H: '10001/10001/10001/11111/10001/10001/10001',
  I: '11111/00100/00100/00100/00100/00100/11111',
  L: '10000/10000/10000/10000/10000/10000/11111',
  M: '10001/11011/10101/10101/10001/10001/10001',
  N: '10001/11001/10101/10011/10001/10001/10001',
  O: '01110/10001/10001/10001/10001/10001/01110',
  P: '11110/10001/10001/11110/10000/10000/10000',
  R: '11110/10001/10001/11110/10100/10010/10001',
  S: '01111/10000/10000/01110/00001/00001/11110',
  T: '11111/00100/00100/00100/00100/00100/00100',
  U: '10001/10001/10001/10001/10001/10001/01110',
  W: '10001/10001/10001/10101/10101/11011/10001',
  Y: '10001/10001/01010/00100/00100/00100/00100',
  '0': '01110/10011/10011/10101/11001/11001/01110',
  '1': '00100/01100/00100/00100/00100/00100/01110',
  '2': '01110/10001/00001/00010/00100/01000/11111',
  '3': '11110/00001/00001/01110/00001/00001/11110',
  '4': '00010/00110/01010/10010/11111/00010/00010',
  '5': '11111/10000/11110/00001/00001/10001/01110',
  '6': '00110/01000/10000/11110/10001/10001/01110',
  '7': '11111/00001/00010/00100/01000/01000/01000',
  '8': '01110/10001/10001/01110/10001/10001/01110',
  '9': '01110/10001/10001/01111/00001/00010/01100',
  '-': '00000/00000/00000/11111/00000/00000/00000',
  ':': '00000/00100/00000/00000/00100/00000/00000',
  '!': '00100/00100/00100/00100/00100/00000/00100',
  '+': '00000/00100/00100/11111/00100/00100/00000',
  ' ': '00000/00000/00000/00000/00000/00000/00000'
};

function pxText(g, str, x, y, col, scale) {
  scale = scale || 1;
  g.fillStyle = col;
  let cx = x;
  for (const ch of str.toUpperCase()) {
    const glyph = FONT[ch];
    if (glyph) {
      const rows = glyph.split('/');
      for (let r = 0; r < 7; r++) {
        for (let c = 0; c < 5; c++) {
          if (rows[r][c] === '1') g.fillRect(cx + c * scale, y + r * scale, scale, scale);
        }
      }
    }
    cx += 6 * scale;
  }
}

function pxCircle(g, cx, cy, r, col) {
  g.fillStyle = col;
  cx = Math.round(cx); cy = Math.round(cy); r = Math.max(1, Math.round(r));
  for (let dy = -r; dy <= r; dy++) {
    const w = Math.floor(Math.sqrt(r * r - dy * dy));
    g.fillRect(cx - w, cy + dy, w * 2 + 1, 1);
  }
}

function pxLine(g, x0, y0, x1, y1, col) {
  g.fillStyle = col;
  x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
  const dx = Math.abs(x1 - x0), dy = Math.abs(y1 - y0);
  const sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
  let err = dx - dy;
  for (let i = 0; i < 500; i++) {
    g.fillRect(x0, y0, 1, 1);
    if (x0 === x1 && y0 === y1) break;
    const e2 = 2 * err;
    if (e2 > -dy) { err -= dy; x0 += sx; }
    if (e2 < dx) { err += dx; y0 += sy; }
  }
}

function pxBg(g, t) {
  g.fillStyle = PAL[0]; g.fillRect(0, 0, PW, PH);
  g.fillStyle = PAL[1]; g.fillRect(0, 0, PW, 62);
  g.fillStyle = PAL[2]; g.fillRect(0, 62, PW, 34);
  g.fillStyle = PAL[1]; g.fillRect(0, 96, PW, 26);
  g.fillStyle = PAL[0]; g.fillRect(0, 122, PW, 4);
  // 星
  for (let i = 0; i < 34; i++) {
    const x = (i * 53 + 17) % PW, y = (i * 29) % 74;
    g.fillStyle = i % 4 === 0 ? PAL[6] : PAL[4];
    g.fillRect(x, y, 1, 1);
  }
  // 月
  pxCircle(g, 268, 40, 15, PAL[7]);
  pxCircle(g, 274, 36, 13, PAL[1]);
  // 云
  g.fillStyle = 'rgba(143,211,214,.22)';
  for (let i = 0; i < 4; i++) {
    const x = (i * 97 + t * 8) % (PW + 80) - 40;
    g.fillRect(x, 26 + i * 9, 34, 3);
    g.fillRect(x + 8, 23 + i * 9, 18, 3);
  }
  // 远山
  g.fillStyle = PAL[2];
  g.beginPath();
  g.moveTo(0, 126);
  for (let x = 0; x <= PW; x += 4) {
    const y = 122 - Math.round(10 * Math.abs(Math.sin(x * .028)) - 4 * Math.sin(x * .009));
    g.lineTo(x, y);
  }
  g.lineTo(PW, 150); g.lineTo(0, 150); g.closePath(); g.fill();
  g.fillStyle = PAL[1];
  g.beginPath();
  g.moveTo(0, 136);
  for (let x = 0; x <= PW; x += 4) {
    const y = 134 - Math.round(7 * Math.abs(Math.sin(x * .045 + 1.2)));
    g.lineTo(x, y);
  }
  g.lineTo(PW, 150); g.lineTo(0, 150); g.closePath(); g.fill();
  // 地面
  g.fillStyle = PAL[12]; g.fillRect(0, 150, PW, 30);
  g.fillStyle = PAL[14]; g.fillRect(0, 150, PW, 1);
  g.fillStyle = PAL[13]; g.fillRect(0, 151, PW, 3);
  g.fillStyle = PAL[11]; g.fillRect(0, 154, PW, 1);
  for (let x = 0; x < PW; x += 16) {
    g.fillStyle = PAL[13]; g.fillRect(x + 3, 159, 7, 2);
    g.fillStyle = PAL[11]; g.fillRect(x + 3, 161, 7, 1);
  }
  g.fillStyle = PAL[1]; g.fillRect(0, 168, PW, 12);
  // 砖块
  for (let i = 0; i < 5; i++) {
    const x = 20 + i * 62;
    g.fillStyle = PAL[9]; g.fillRect(x, 132, 10, 10);
    g.fillStyle = PAL[8]; g.fillRect(x, 132, 10, 2);
    g.fillStyle = PAL[7]; g.fillRect(x + 2, 135, 2, 2);
  }
}

function pixDragon(g, rig, t, lt) {
  const k = PW / W;
  const toPx = (x, y) => ({ x: x * k, y: y * k });
  const nodes = rig.nodes;
  const body = [];
  for (const n of nodes) body.push({ x: n.x * k, y: n.y * k, r: Math.max(1, n.r * k * 1.05), n });

  // 远腿
  rig.legs.forEach(l => {
    if (!l.far) return;
    for (let i = 1; i < l.pts.length; i++) {
      pxLine(g, l.pts[i - 1].x * k, l.pts[i - 1].y * k, l.pts[i].x * k, l.pts[i].y * k, PAL[1]);
    }
  });

  // 尾
  rig.tail.forEach(s => {
    for (let i = 1; i < s.pts.length; i++) {
      pxLine(g, s.pts[i - 1].x * k, s.pts[i - 1].y * k, s.pts[i].x * k, s.pts[i].y * k, PAL[12]);
    }
  });

  // 身体：描边 + 填充 + 背脊
  for (const b of body) pxCircle(g, b.x, b.y, b.r + 1.2, PAL[0]);
  for (const b of body) pxCircle(g, b.x, b.y, b.r, PAL[12]);
  for (let i = 2; i < body.length; i += 2) {
    const b = body[i];
    const nx = b.n.nx, ny = b.n.ny;
    pxCircle(g, b.x + nx * b.r * .5, b.y + ny * b.r * .5, Math.max(1, b.r * .32), PAL[13]);
  }
  // 腹甲
  for (let i = 4; i < body.length - 2; i += 3) {
    const b = body[i];
    g.fillStyle = PAL[7];
    g.fillRect(Math.round(b.x - b.n.nx * b.r * .9), Math.round(b.y - b.n.ny * b.r * .9), 2, 1);
  }
  // 背鳍
  for (let j = 5; j < NSP - 4; j += 2) {
    const s = rig.spines[j - 5] || rig.spines[Math.floor((j - 5) / 2)];
    if (!s) continue;
    pxLine(g, s.bx * k, s.by * k, (s.ax + s.bx) / 2 * k, (s.ay + s.by) / 2 * k, PAL[10]);
    pxLine(g, s.bx * k, s.by * k, (s.cx + s.bx) / 2 * k, (s.cy + s.by) / 2 * k, PAL[10]);
  }

  // 近腿
  rig.legs.forEach(l => {
    if (l.far) return;
    for (let i = 1; i < l.pts.length; i++) {
      pxLine(g, l.pts[i - 1].x * k, l.pts[i - 1].y * k, l.pts[i].x * k, l.pts[i].y * k, PAL[0]);
      pxLine(g, l.pts[i - 1].x * k, l.pts[i - 1].y * k, l.pts[i].x * k, l.pts[i].y * k, PAL[12]);
    }
    l.toes.forEach(tp => {
      for (let i = 1; i < tp.length; i++) {
        pxLine(g, tp[i - 1].x * k, tp[i - 1].y * k, tp[i].x * k, tp[i].y * k, PAL[7]);
      }
    });
  });

  // 头：像素块拼
  const hx = rig.head.x * k, hy = rig.head.y * k;
  const ca = Math.cos(rig.head.a), sa = Math.sin(rig.head.a);
  const L = (lx, ly) => ({ x: hx + (lx * ca - ly * sa) * rig.head.s * k, y: hy + (lx * sa + ly * ca) * rig.head.s * k });
  // 角
  [...rig.antlersFar, ...rig.antlers].forEach((b, bi) => {
    for (let i = 1; i < b.length; i++) {
      pxLine(g, b[i - 1].x * k, b[i - 1].y * k, b[i].x * k, b[i].y * k, bi < 4 ? PAL[8] : PAL[7]);
    }
  });
  // 须
  rig.whiskers.forEach(wsp => {
    for (let i = 1; i < wsp.length; i++) {
      if (i % 2) continue;
      pxLine(g, wsp[i - 1].x * k, wsp[i - 1].y * k, wsp[i].x * k, wsp[i].y * k, PAL[5]);
    }
  });
  // 头：方块拼出的像素龙头
  const box = (lx, ly, w, h, col) => {
    const p = L(lx, ly);
    g.fillStyle = col;
    g.fillRect(Math.round(p.x - w / 2), Math.round(p.y - h / 2), w, h);
  };
  const skull = L(-12, -2), snout = L(48, 0), jaw = L(36, 20);
  // 轮廓
  box(-12, -2, 20, 16, PAL[0]);
  box(46, 0, 14, 10, PAL[0]);
  box(34, 20, 14, 8, PAL[0]);
  // 填充
  box(-12, -2, 16, 12, PAL[12]);
  box(46, 0, 10, 6, PAL[12]);
  box(34, 20, 10, 4, PAL[12]);
  // 背脊与腹
  box(-14, -8, 12, 2, PAL[13]);
  box(44, -3, 10, 2, PAL[7]);
  // 眼
  const eye = L(-6, -8);
  g.fillStyle = PAL[6]; g.fillRect(Math.round(eye.x) - 2, Math.round(eye.y) - 2, 5, 4);
  g.fillStyle = PAL[0]; g.fillRect(Math.round(eye.x), Math.round(eye.y) - 1, 2, 3);
  // 口
  const m0 = L(20, 11), m1 = L(58, 8);
  pxLine(g, m0.x, m0.y, m1.x, m1.y, PAL[0]);
  // 鼻孔
  const ns = L(70, -3);
  g.fillStyle = PAL[0]; g.fillRect(Math.round(ns.x), Math.round(ns.y), 2, 2);
  // 颔须
  for (let i = 0; i < 3; i++) {
    const b = L(6 - i * 10, 26 + i * 2);
    const e = L(-18 - i * 10, 40 + i * 4);
    pxLine(g, b.x, b.y, e.x, e.y, PAL[8]);
  }
}

/* 珍珠与 HUD 状态 */
const PIXS = { pearls: 3, score: 12600, last: -99, burst: [], lastT: 0 };
function pixReset() { PIXS.pearls = 3; PIXS.score = 12600; PIXS.last = -99; PIXS.burst.length = 0; }

function pixHud(g, t, lt, pearXs) {
  g.fillStyle = PAL[0]; g.fillRect(0, 0, PW, 15);
  g.fillStyle = PAL[2]; g.fillRect(0, 15, PW, 1);
  g.fillStyle = PAL[6];
  pxText(g, 'SCORE ' + String(PIXS.score).padStart(6, '0'), 6, 4, PAL[6]);
  pxText(g, 'WORLD 6-1', 118, 4, PAL[7]);
  const tm = 'TIME ' + String(Math.max(0, 60 - Math.floor(lt * 2))).padStart(3, '0');
  pxText(g, tm, 250, 4, PAL[5]);
  // 珍珠计数
  for (let i = 0; i < Math.min(3, PIXS.pearls); i++) {
    g.fillStyle = PAL[6];
    g.fillRect(8 + i * 10, 20, 4, 4);
    g.fillStyle = PAL[5];
    g.fillRect(9 + i * 10, 21, 2, 2);
  }
  pxText(g, 'x' + PIXS.pearls, 40, 18, PAL[7]);
}

WORLDS[5] = {
  key: 'pixel',
  render(ctx, rig, t, lt) {
    if (!PIX_C) {
      PIX_C = document.createElement('canvas');
      PIX_C.width = PW; PIX_C.height = PH;
      PIX_G = PIX_C.getContext('2d');
      PIX_G.imageSmoothingEnabled = false;
    }
    const g = PIX_G;
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.imageSmoothingEnabled = false;
    pxBg(g, t);
    pixDragon(g, rig, t, lt);

    // 珍珠：沿航迹前方
    const k = PW / W;
    const sHead = t * SPEED;
    const pearlS = sHead + 240 + 60 * Math.sin(lt * .8);
    const pp = PATH.at(pearlS);
    const px = pp.x * k, py = pp.y * k;
    const pulse = (Math.sin(t * 6) + 1) / 2;
    pxCircle(g, px, py, 5 + pulse, PAL[6]);
    pxCircle(g, px, py, 4, PAL[7]);
    pxCircle(g, px, py, 2, PAL[6]);
    // 收集
    if (lt > .5 && PIXS.last < lt - 1.2) {
      const hd = rig.head;
      if ((pp.x - hd.x) ** 2 + (pp.y - hd.y) ** 2 < 9000) {
        PIXS.last = lt;
        PIXS.pearls++;
        PIXS.score += 1000;
        for (let i = 0; i < 12; i++) {
          const a = i / 12 * TAU;
          PIXS.burst.push({ x: px, y: py, vx: Math.cos(a) * 34, vy: Math.sin(a) * 34, t: 0 });
        }
      }
    }
    // 爆点
    for (let i = PIXS.burst.length - 1; i >= 0; i--) {
      const b = PIXS.burst[i];
      b.t += 1 / 60;
      b.x += b.vx / 60; b.y += b.vy / 60;
      if (b.t > .55) { PIXS.burst.splice(i, 1); continue; }
      g.fillStyle = b.t < .2 ? PAL[6] : (b.t < .38 ? PAL[7] : PAL[8]);
      g.fillRect(Math.round(b.x), Math.round(b.y), 2, 2);
    }
    // 1UP
    const since = lt - PIXS.last;
    if (since > 0 && since < 1.1) {
      const yy = 60 - since * 24;
      pxText(g, '1UP', px - 8, yy, PAL[6], 1);
      pxText(g, '+1000', px - 14, yy + 10, PAL[7], 1);
    }
    // HUD
    pixHud(g, t, lt, px);

    // 生命
    for (let i = 0; i < 3; i++) {
      g.fillStyle = i < 3 ? PAL[12] : PAL[2];
      g.fillRect(272 + i * 9, 24, 5, 5);
      g.fillStyle = PAL[0];
      g.fillRect(274 + i * 9, 26, 1, 1);
    }

    // 边框
    g.fillStyle = PAL[0];
    g.fillRect(0, 0, PW, 2); g.fillRect(0, PH - 2, PW, 2);
    g.fillRect(0, 0, 2, PH); g.fillRect(PW - 2, 0, 2, PH);
    g.fillStyle = PAL[2];
    g.fillRect(2, 16, PW - 4, 1);

    // 上屏（5 倍整数放大）
    ctx.save();
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(PIX_C, 0, 0, PW, PH, 0, 0, W, H);
    ctx.restore();
  },
  edge(ctx, x, t) {
    ctx.save();
    const step = 20;
    for (let y = 0; y < H; y += step) {
      ctx.fillStyle = (y / step) % 2 ? '#2f5375' : '#8fd3d6';
      ctx.fillRect(Math.round(x / step) * step, y, step, step);
    }
    ctx.restore();
  }
};
