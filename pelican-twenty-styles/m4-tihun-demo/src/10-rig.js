/* 鹈鹕与自行车的骨架：给定时间，返回一组按前后顺序排好的零件（屏幕坐标）。
   同一份几何既交给各幅画的画法去画，也能在最后一场被序列化成 SVG 路径。 */
'use strict';

const RIG = {
  R: 64, RC: [-128, -64], FC: [132, -64], BB: [-18, -56],
  SC: [-50, -164], HT: [86, -190], HB: [94, -160], ST: [80, -222], G: [60, -232],
  CRANK: 30, THIGH: 80, SHIN: 82, PIVOT: [-52, -176],
};
// 默认配色：每幅画按自己的画法改色
const PELICAN_PAL = {
  tire: '#262626', rim: '#9a9a9a', spoke: '#8c8c8c', hub: '#4a4a4a',
  frame: '#b23a2c', bar: '#3a3a3a', saddle: '#3b2a20', chain: '#555555', crank: '#777777', pedal: '#444444',
  leg: '#f08a24', legFar: '#c96f1a', foot: '#f08a24', footFar: '#c96f1a',
  tail: '#efe9dc', body: '#fbf8f0', wing: '#f1ece0', feather: '#e6dfd0', wingtip: '#2a2a2a',
  neck: '#fbf8f0', head: '#fbf8f0', bill: '#f2b233', pouch: '#ee8a26', mouth: '#6a1a1a', eyepatch: '#f6d76b', eye: '#141414',
};
// 采样用的离屏区域（覆盖鹈鹕与自行车的活动范围）
const FX0 = PX - 208, FY0 = GY - 450, FW = 448, FH = 470;

function leaf(a, b, w) {
  const dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1, nx = -dy / d * w / 2, ny = dx / d * w / 2;
  const at = t => [a[0] + dx * t, a[1] + dy * t];
  const p = at(0.35), q = at(0.75);
  return catmull([a, [p[0] + nx, p[1] + ny], [q[0] + nx * 0.7, q[1] + ny * 0.7], b, [q[0] - nx * 0.7, q[1] - ny * 0.7], [p[0] - nx, p[1] - ny]], true, 5);
}

function rigAt(t, open = 0) {
  const K = RIG;
  const th = t * TAU * 0.9;                    // 踏板角（顺时针）
  const phi = t * V / K.R;                     // 车轮转角 = 走过的路程 / 半径
  const bob = 2.2 * Math.sin(2 * th);          // 身体随踩踏起伏
  const nod = 2.8 * Math.sin(2 * th - 0.9);    // 头颈滞后
  const roll = 0.012 * Math.sin(2 * th + 0.4);
  const sag = 3 * Math.sin(2 * th + 1.2);      // 喉囊晃动
  const flap = Math.sin(t * TAU * 1.3);
  const cr = Math.cos(roll), sr = Math.sin(roll);
  // 身体组：绕鞍座点转 roll，再整体上下 bob
  const B = (x, y) => { const dx = x - K.PIVOT[0], dy = y - K.PIVOT[1]; return [PX + K.PIVOT[0] + dx * cr - dy * sr, GY + K.PIVOT[1] + dx * sr + dy * cr + bob]; };
  const F = (x, y) => [PX + x, GY + y];        // 车架组
  const parts = [];
  const add = (o) => parts.push(o);

  // 踏板与腿
  const P1 = [K.BB[0] + K.CRANK * Math.cos(th), K.BB[1] + K.CRANK * Math.sin(th)];
  const P2 = [K.BB[0] - K.CRANK * Math.cos(th), K.BB[1] - K.CRANK * Math.sin(th)];
  const hip = B(-40, -188);
  const knee1 = ik2(hip, F(P1[0], P1[1]), K.THIGH, K.SHIN, 1);
  const knee2 = ik2(hip, F(P2[0], P2[1]), K.THIGH, K.SHIN, 1);
  const foot = p => [[p[0] - 8, p[1] - 3], [p[0] + 6, p[1] - 9], [p[0] + 28, p[1]], [p[0] + 26, p[1] + 5], [p[0] - 6, p[1] + 5]];
  const leg = (knee, p, role, footRole) => {
    add({ t: 'line', role, pts: [hip, knee, F(p[0], p[1])], w: 12 });
    add({ t: 'disc', c: knee, r: 6, role });
    add({ t: 'poly', role: footRole, pts: foot(F(p[0], p[1])) });
  };
  // 远侧的腿、曲柄、踏板
  add({ t: 'line', role: 'crank', pts: [F(K.BB[0], K.BB[1]), F(P2[0], P2[1])], w: 5 });
  add({ t: 'line', role: 'pedal', pts: [F(P2[0] - 9, P2[1]), F(P2[0] + 9, P2[1])], w: 4 });
  leg(knee2, P2, 'legFar', 'footFar');
  // 车轮
  const wheel = (c) => {
    const C = F(c[0], c[1]);
    add({ t: 'spokes', c: C, r: 54, n: 10, a: phi, role: 'spoke' });
    add({ t: 'ring', c: C, r: 54, w: 2.5, role: 'rim' });
    add({ t: 'ring', c: C, r: 60, w: 8, role: 'tire' });
    add({ t: 'disc', c: C, r: 6, role: 'hub' });
  };
  wheel(K.RC); wheel(K.FC);
  // 链条、车架
  add({ t: 'line', role: 'chain', pts: [F(K.BB[0], K.BB[1] - 15), F(K.RC[0], K.RC[1] - 7)], w: 2 });
  add({ t: 'line', role: 'chain', pts: [F(K.BB[0], K.BB[1] + 15), F(K.RC[0], K.RC[1] + 7)], w: 2 });
  const tube = (a, b, w) => add({ t: 'line', role: 'frame', pts: [F(a[0], a[1]), F(b[0], b[1])], w });
  tube(K.BB, K.RC, 6); tube(K.SC, K.RC, 5); tube(K.BB, K.SC, 7); tube(K.SC, K.HT, 7); tube(K.BB, K.HB, 8); tube(K.HT, K.HB, 9);
  for (const p of [K.BB, K.SC, K.HT, K.HB]) add({ t: 'disc', c: F(p[0], p[1]), r: 4.5, role: 'frame' });
  add({ t: 'path', role: 'frame', pts: catmull([[94, -160], [104, -128], [116, -96], [132, -64]], false, 6).map(p => F(p[0], p[1])), w: 6 });
  add({ t: 'line', role: 'frame', pts: [F(K.HT[0], K.HT[1]), F(K.ST[0], K.ST[1])], w: 6 });
  add({ t: 'path', role: 'bar', pts: catmull([[106, -233], [92, -227], [80, -222], [70, -226], [58, -232]], false, 6).map(p => F(p[0], p[1])), w: 6 });
  add({ t: 'ring', c: F(K.BB[0], K.BB[1]), r: 15, w: 3, role: 'frame' });
  add({ t: 'poly', role: 'saddle', pts: [[-84, -180], [-26, -175], [-30, -167], [-76, -169]].map(p => F(p[0], p[1])) });
  // 近侧的腿、曲柄、踏板
  add({ t: 'line', role: 'crank', pts: [F(K.BB[0], K.BB[1]), F(P1[0], P1[1])], w: 5 });
  add({ t: 'line', role: 'pedal', pts: [F(P1[0] - 9, P1[1]), F(P1[0] + 9, P1[1])], w: 4 });
  leg(knee1, P1, 'leg', 'foot');
  // 尾羽、身体
  add({ t: 'poly', role: 'tail', pts: catmull([[-126, -240], [-160, -234], [-152, -252], [-120, -256]], true, 5).map(p => B(p[0], p[1])) });
  add({ t: 'poly', role: 'body', pts: catmull([[-136, -236], [-116, -268], [-64, -292], [-10, -296], [28, -278], [46, -242], [26, -200], [-30, -182], [-92, -196], [-128, -216]], true, 8).map(p => B(p[0], p[1])) });
  // 翅膀：垂在身侧的三根飞羽（黑色羽尖），加上伸向车把的翼臂
  const feathers = [
    [[28, -224], [10, -208], [-8, -204 + flap * 2]],
    [[12, -220], [-10, -202], [-36, -198 + flap * 3]],
    [[-6, -224], [-30, -206], [-64, -202 + flap * 4]],
  ];
  for (const f of feathers) {
    const a = B(f[0][0], f[0][1]), b = B(f[2][0], f[2][1]), m = B(f[1][0], f[1][1]);
    add({ t: 'poly', role: 'feather', pts: leaf(a, b, 15) });
    add({ t: 'poly', role: 'wingtip', pts: leaf(m, b, 11) });
  }
  const arm = catmull([[-6, -270], [30, -232 + flap * 1.5], [62, -230]], false, 8).map(p => B(p[0], p[1]));
  add({ t: 'poly', role: 'wing', pts: thick(arm, 46, 17) });
  // 颈、头、喙、喉囊、眼
  const neckC = catmull([[2, -288], [30, -308], [40, -334], [32, -360 + nod * 0.5], [42 + nod * 0.3, -381 + nod]], false, 8).map(p => B(p[0], p[1]));
  add({ t: 'poly', role: 'neck', pts: thick(neckC, 32, 23) });
  const hx = 62 + nod * 0.3, hy = -388 + nod;
  const Hd = (x, y) => B(hx + x, hy + y);
  add({ t: 'poly', role: 'head', pts: ellipsePts(...Hd(0, 0), 25, 22, -0.15, 36) });
  // 张嘴：上喙向上转、喉囊向下转，绕喙根 (20, 0) 旋转
  const ro = (x, y, a) => { const dx = x - 20, c = Math.cos(a), s = Math.sin(a); return Hd(20 + dx * c - y * s, dx * s + y * c); };
  const up = -0.26 * open, dn = 0.2 * open;
  if (open > 0.02) add({ t: 'poly', role: 'mouth', pts: [Hd(20, 0), ro(84, 4, up), ro(140, 28, up), ro(136, 30, dn), ro(80, 18, dn)] });
  add({ t: 'poly', role: 'pouch', pts: catmull([Hd(20, 6), ro(40, 46 + sag, dn), ro(84, 54 + sag, dn), ro(124, 42 + sag * 0.5, dn), ro(138, 31, dn), ro(80, 19, dn)], true, 6) });
  add({ t: 'poly', role: 'bill', pts: [Hd(18, -13), ro(84, -3, up), ro(146, 26, up), ro(143, 37, up), ro(136, 31, up), ro(80, 19, up), Hd(20, 6)] });
  add({ t: 'disc', c: Hd(8, -8), r: 9, role: 'eyepatch' });
  add({ t: 'disc', c: Hd(8, -8), r: 4.2, role: 'eye' });
  return { parts, th, phi, bob, nod, sag, flap, hip, P1: F(P1[0], P1[1]), P2: F(P2[0], P2[1]), eye: Hd(8, -8), head: Hd(0, 0), billTip: Hd(146, 26), neckBase: B(2, -288), bodyC: B(-40, -240) };
}

/* 把零件画成平涂的色块（采样类画法、调试用） */
function drawPartsFlat(parts, pal, dx = 0, dy = 0) {
  const T = p => [p[0] + dx, p[1] + dy];
  for (const p of parts) {
    const c = css(pal[p.role] || '#ff00ff');
    if (p.t === 'poly') nPoly(p.pts.map(T), c);
    else if (p.t === 'line') { strokeCap(ROUND); strokeJoin(ROUND); nPath(p.pts.map(T), c, p.w); }
    else if (p.t === 'path') { strokeCap(ROUND); strokeJoin(ROUND); nPath(p.pts.map(T), c, p.w); }
    else if (p.t === 'ring') { const q = T(p.c); nRing(q[0], q[1], p.r, c, p.w); }
    else if (p.t === 'disc') { const q = T(p.c); nDisc(q[0], q[1], p.r, c); }
    else if (p.t === 'spokes') {
      const q = T(p.c);
      for (let k = 0; k < p.n; k++) { const a = p.a + k * TAU / p.n; line(q[0], q[1], q[0] + p.r * Math.cos(a), q[1] + p.r * Math.sin(a)); }
    }
  }
}

/* ---------- 序列化成 SVG：每个零件一行代码，同时给出在 Canvas 2D 上按进度描画的回调 ---------- */
const svgNum = x => { const s = (Math.round(x * 10) / 10).toString(); return s.endsWith('.0') ? s.slice(0, -2) : s; };
function partsToSVG(parts, pal) {
  const out = [];
  for (const p of parts) {
    const c = pal[p.role] || '#ff00ff';
    let code, len, draw;
    if (p.t === 'poly') {
      const d = 'M' + p.pts.map(q => svgNum(q[0]) + ' ' + svgNum(q[1])).join(' L') + ' Z';
      code = '<path d="' + d + '" fill="' + c + '" />';
      len = pathLen(p.pts.concat([p.pts[0]]));
      draw = (ctx, k, fill) => { const path = new Path2D(d); ctx.stroke(path); if (fill && k >= 1) { ctx.fillStyle = c; ctx.fill(path); } };
    } else if (p.t === 'line' || p.t === 'path') {
      const d = 'M' + p.pts.map(q => svgNum(q[0]) + ' ' + svgNum(q[1])).join(' L');
      code = '<path d="' + d + '" stroke="' + c + '" stroke-width="' + p.w + '" />';
      len = pathLen(p.pts);
      draw = (ctx, k) => { ctx.stroke(new Path2D(d)); };
    } else if (p.t === 'ring') {
      code = '<circle cx="' + svgNum(p.c[0]) + '" cy="' + svgNum(p.c[1]) + '" r="' + svgNum(p.r) + '" stroke="' + c + '" stroke-width="' + p.w + '" />';
      len = TAU * p.r;
      draw = (ctx, k) => { ctx.beginPath(); ctx.arc(p.c[0], p.c[1], p.r, -Math.PI / 2, -Math.PI / 2 + TAU * k); ctx.stroke(); };
    } else if (p.t === 'disc') {
      code = '<circle cx="' + svgNum(p.c[0]) + '" cy="' + svgNum(p.c[1]) + '" r="' + svgNum(p.r) + '" fill="' + c + '" />';
      len = TAU * p.r;
      draw = (ctx, k, fill) => { ctx.beginPath(); ctx.arc(p.c[0], p.c[1], p.r, -Math.PI / 2, -Math.PI / 2 + TAU * k); ctx.stroke(); if (fill && k >= 1) { ctx.fillStyle = c; ctx.fill(); } };
    } else if (p.t === 'spokes') {
      let d = '';
      const segs = [];
      for (let k = 0; k < p.n; k++) { const a = p.a + k * TAU / p.n, x = p.c[0] + p.r * Math.cos(a), y = p.c[1] + p.r * Math.sin(a); d += 'M' + svgNum(p.c[0]) + ' ' + svgNum(p.c[1]) + ' L' + svgNum(x) + ' ' + svgNum(y) + ' '; segs.push([p.c, [x, y]]); }
      code = '<path d="' + d.trim() + '" stroke="' + c + '" stroke-width="1.5" />';
      len = p.n * p.r;
      draw = (ctx, k) => { const n = Math.floor(p.n * k); for (let i = 0; i < n; i++) { ctx.beginPath(); ctx.moveTo(segs[i][0][0], segs[i][0][1]); ctx.lineTo(segs[i][1][0], segs[i][1][1]); ctx.stroke(); } };
    }
    out.push({ code, len, draw, role: p.role, w: p.w || 2, color: c, t: p.t });
  }
  return out;
}
