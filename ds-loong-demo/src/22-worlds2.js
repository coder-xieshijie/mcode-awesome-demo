
/* ===================== 二 · 宋代水墨 ===================== */
let INK_BG = null;

function genRidge(seed, baseY, amp, step) {
  const rnd = mulberry32(seed);
  const pts = [];
  let x = -80;
  while (x < W + 120) {
    const h = baseY - amp * (.35 + rnd() * .9);
    pts.push([x, h]);
    x += step * (.7 + rnd() * .8);
  }
  return pts;
}

function makeInkBg() {
  const c = document.createElement('canvas');
  c.width = W; c.height = H;
  const g = c.getContext('2d');
  g.fillStyle = '#eee5d1';
  g.fillRect(0, 0, W, H);

  const vg = g.createLinearGradient(0, 0, 0, H);
  vg.addColorStop(0, 'rgba(120,104,80,.12)');
  vg.addColorStop(.4, 'rgba(255,250,238,.14)');
  vg.addColorStop(1, 'rgba(120,102,74,.10)');
  g.fillStyle = vg;
  g.fillRect(0, 0, W, H);

  const drawRidge = (pts, col, blur, baseY, fadeY) => {
    g.save();
    g.filter = 'blur(' + blur + 'px)';
    const gr = g.createLinearGradient(0, baseY - 120, 0, fadeY);
    gr.addColorStop(0, col);
    gr.addColorStop(1, 'rgba(58,54,46,0)');
    g.beginPath();
    g.moveTo(-60, fadeY + 40);
    g.lineTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length; i++) {
      const a = pts[i - 1], b = pts[i];
      const mx = (a[0] + b[0]) / 2;
      g.quadraticCurveTo(a[0] + (mx - a[0]) * .8, a[1], mx, (a[1] + b[1]) / 2);
      g.quadraticCurveTo(b[0], b[1], b[0], b[1]);
    }
    g.lineTo(W + 60, fadeY + 40);
    g.closePath();
    g.fillStyle = gr;
    g.fill();
    g.restore();
  };

  drawRidge(genRidge(3, 430, 190, 120), 'rgba(64,60,50,.30)', 16, 430, 760);
  drawRidge(genRidge(9, 540, 150, 96), 'rgba(50,46,38,.34)', 10, 540, 820);

  // 水岸
  g.save();
  g.fillStyle = 'rgba(60,56,46,.10)';
  g.beginPath();
  g.moveTo(0, 792);
  g.bezierCurveTo(300, 776, 700, 806, 1100, 786);
  g.bezierCurveTo(1350, 774, 1500, 790, 1600, 782);
  g.lineTo(1600, 900); g.lineTo(0, 900); g.closePath();
  g.fill();
  g.restore();

  // 岸边草
  g.save();
  g.strokeStyle = 'rgba(44,40,32,.34)';
  g.lineWidth = 1.4;
  const rnd = mulberry32(31);
  for (let i = 0; i < 70; i++) {
    const x = 470 + rnd() * 1000, y = 748 + rnd() * 26;
    const h = 8 + rnd() * 16;
    g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + (rnd() - .5) * 8, y - h * .6, x + (rnd() - .5) * 14, y - h); g.stroke();
  }
  g.restore();

  // 近岸坡石
  g.save();
  g.beginPath();
  g.moveTo(-40, 900);
  g.bezierCurveTo(60, 812, 150, 828, 232, 764);
  g.bezierCurveTo(300, 712, 372, 742, 448, 700);
  g.bezierCurveTo(470, 762, 560, 820, 600, 900);
  g.closePath();
  const ng = g.createLinearGradient(0, 690, 0, 900);
  ng.addColorStop(0, 'rgba(32,28,24,.55)');
  ng.addColorStop(1, 'rgba(32,28,24,.9)');
  g.fillStyle = ng; g.fill();
  g.restore();

  // 松
  g.save();
  g.strokeStyle = 'rgba(24,20,16,.86)';
  g.lineCap = 'round';
  g.lineWidth = 10;
  g.beginPath(); g.moveTo(330, 730); g.quadraticCurveTo(312, 660, 328, 566); g.stroke();
  g.lineWidth = 6;
  const br = [[326, 596, 252, 566], [328, 626, 402, 596], [326, 656, 248, 634], [330, 690, 406, 664]];
  for (const [x, y, ex, ey] of br) {
    g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo((x + ex) / 2, y - 22, ex, ey); g.stroke();
  }
  g.lineWidth = 1.6;
  const rnd2 = mulberry32(101);
  for (const [x, y, ex, ey] of br) {
    for (let i = 0; i <= 9; i++) {
      const u = i / 9;
      const bx = lerp(x, ex, u), by = lerp(y, ey, u) - 16 * Math.sin(u * Math.PI) * .8;
      for (let k = 0; k < 4; k++) {
        const a = 0.55 + k * .38 + rnd2() * .12;
        const l = 11 + rnd2() * 9;
        g.beginPath(); g.moveTo(bx, by); g.lineTo(bx + Math.cos(a) * l, by + Math.sin(a) * l); g.stroke();
      }
    }
  }
  g.restore();

  // 雾（局部团块）
  g.save();
  g.filter = 'blur(18px)';
  for (let i = 0; i < 7; i++) {
    const x = 120 + i * 230, y = 470 + Math.sin(i * 1.7) * 40;
    const rr = 190 + (i % 3) * 60;
    const gr = g.createRadialGradient(x, y, 0, x, y, rr);
    gr.addColorStop(0, 'rgba(240,234,220,.62)');
    gr.addColorStop(1, 'rgba(240,234,220,0)');
    g.fillStyle = gr;
    g.fillRect(x - rr, y - rr, rr * 2, rr * 2);
  }
  g.restore();

  // 纸纹
  g.save();
  g.globalAlpha = .5;
  g.fillStyle = PAT.inkPaper;
  g.fillRect(0, 0, W, H);
  g.restore();
  return c;
}

/* 笔触印章 */
TEX.brush = (() => {
  const s = 160, c = document.createElement('canvas');
  c.width = c.height = s;
  const g = c.getContext('2d');
  const gr = g.createRadialGradient(s / 2, s / 2, s * .04, s / 2, s / 2, s * .5);
  gr.addColorStop(0, 'rgba(24,21,18,.95)');
  gr.addColorStop(.42, 'rgba(24,21,18,.80)');
  gr.addColorStop(.74, 'rgba(24,21,18,.26)');
  gr.addColorStop(1, 'rgba(24,21,18,0)');
  g.fillStyle = gr;
  g.fillRect(0, 0, s, s);
  const rnd = mulberry32(61);
  g.globalCompositeOperation = 'destination-out';
  for (let i = 0; i < 90; i++) {
    const x = s / 2 + (rnd() - .5) * s * .8, y = s / 2 + (rnd() - .5) * s * .8;
    g.globalAlpha = .05 + rnd() * .16;
    g.beginPath(); g.arc(x, y, 1 + rnd() * 5, 0, TAU); g.fill();
  }
  return c;
})();

function stamp(ctx, x, y, r, a, ang) {
  const s = r * 2.4;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(ang || 0);
  ctx.globalAlpha = a;
  ctx.drawImage(TEX.brush, -s / 2, -s / 2, s, s);
  ctx.restore();
}

function inkHead(ctx, rig, alpha) {
  const ink = 'rgba(28,24,20,' + (.8 * alpha) + ')';
  withHead(ctx, rig, () => {
    // 颅
    stamp(ctx, -12, -6, 40, .30 * alpha, rig.head.a);
    stamp(ctx, 24, -4, 30, .22 * alpha);
    stamp(ctx, 56, 0, 22, .18 * alpha);
    stamp(ctx, 40, 26, 18, .16 * alpha);
    // 轮廓笔
    ctx.strokeStyle = 'rgba(22,19,16,' + (.55 * alpha) + ')';
    ctx.lineWidth = 2.4;
    ctx.lineCap = 'round';
    headPath(ctx); ctx.stroke();
    jawPath(ctx); ctx.stroke();
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(12, 18); ctx.bezierCurveTo(44, 24, 72, 20, 89, 8);
    ctx.stroke();
    // 齿
    ctx.fillStyle = 'rgba(244,238,224,' + (alpha * .9) + ')';
    [[70, 12, 10], [54, 14, 11]].forEach(([x, y, h]) => {
      ctx.beginPath(); ctx.moveTo(x - 3, y); ctx.lineTo(x, y + h); ctx.lineTo(x + 3, y); ctx.closePath(); ctx.fill();
    });
    // 眼
    ctx.beginPath(); ctx.ellipse(-6, -18, 12, 7.4, -.14, 0, TAU);
    ctx.fillStyle = 'rgba(244,238,224,' + alpha + ')'; ctx.fill();
    ctx.beginPath(); ctx.arc(-6, -18, 3.6, 0, TAU);
    ctx.fillStyle = 'rgba(24,20,16,' + alpha + ')'; ctx.fill();
    // 鼻
    ctx.beginPath(); ctx.arc(82, -3, 5, .8, 5.4); ctx.stroke();
    // 须
    ctx.lineWidth = 1.3;
    ctx.strokeStyle = 'rgba(28,24,20,' + (.5 * alpha) + ')';
    rig.beard.forEach(bp => {
      const local = bp.map(p => headToLocal(rig, p));
      ctx.beginPath(); ctx.moveTo(local[0].x, local[0].y);
      for (let i = 1; i < local.length - 1; i++) {
        const xc = (local[i].x + local[i + 1].x) / 2, yc = (local[i].y + local[i + 1].y) / 2;
        ctx.quadraticCurveTo(local[i].x, local[i].y, xc, yc);
      }
      ctx.stroke();
    });
  });

  // 角：细笔
  [...rig.antlersFar, ...rig.antlers].forEach((b, bi) => {
    ctx.strokeStyle = 'rgba(26,22,18,' + ((bi < 4 ? .42 : .62) * alpha) + ')';
    ctx.lineWidth = bi < 4 ? 1.6 : 2.2;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(b[0].x, b[0].y);
    for (let i = 1; i < b.length; i++) ctx.lineTo(b[i].x, b[i].y);
    ctx.stroke();
  });
  // 龙须
  rig.whiskers.forEach(wsp => {
    ctx.strokeStyle = 'rgba(28,24,20,' + (.5 * alpha) + ')';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(wsp[0].x, wsp[0].y);
    for (let i = 1; i < wsp.length - 1; i++) {
      const xc = (wsp[i].x + wsp[i + 1].x) / 2, yc = (wsp[i].y + wsp[i + 1].y) / 2;
      ctx.quadraticCurveTo(wsp[i].x, wsp[i].y, xc, yc);
    }
    ctx.stroke();
  });
}

function inkDragon(ctx, rig, t, lt) {
  const u = clamp(lt / DUR, 0, 1);
  // 接缝处保持原大（左右两半对齐），随后像镜头拉远退入雾中，再靠近显出尺度
  const k = lt < .15 ? 1 : (lt < 1.1 ? lerp(1, .60, smoothstep(.15, 1.1, lt))
    : lerp(.60, 1.0, smoothstep(1.1, 4.6, lt)));
  const alpha = lt < .15 ? 1 : (lt < 1.2 ? lerp(1, .55, smoothstep(.15, 1.2, lt))
    : lerp(.55, 1, smoothstep(1.2, 4.2, lt)));
  const cx = rig.nodes[8].x, cy = rig.nodes[8].y;

  ctx.save();
  ctx.translate(cx, cy); ctx.scale(k, k); ctx.translate(-cx, -cy);
  ctx.globalAlpha = 1;

  // 远腿
  rig.legs.forEach(l => {
    if (!l.far) return;
    l.pts.forEach(p => stamp(ctx, p.x + 2, p.y + 2, 20, .18 * alpha));
  });

  // 身体：两遍湿笔
  for (let j = 0; j < NSP; j++) {
    const p = rig.nodes[j];
    stamp(ctx, p.x + p.nx * p.r * .18, p.y + p.ny * p.r * .18, p.r * 2.0, .095 * alpha, p.a);
  }
  for (let j = 0; j < NSP; j++) {
    const p = rig.nodes[j];
    stamp(ctx, p.x + p.nx * p.r * .22, p.y + p.ny * p.r * .22, p.r * 1.1, .10 * alpha, p.a);
  }
  // 背脊暗边
  ctx.strokeStyle = 'rgba(26,22,18,' + (.3 * alpha) + ')';
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  for (let j = 2; j < NSP - 3; j++) {
    const p = rig.nodes[j];
    const x = p.x + p.nx * p.r * .82, y = p.y + p.ny * p.r * .82;
    j === 2 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
  }
  ctx.stroke();
  // 鬃毛
  const M = rig.mane;
  ctx.fillStyle = 'rgba(40,36,30,' + (.16 * alpha) + ')';
  ctx.beginPath();
  ctx.moveTo(M.inner[0].x, M.inner[0].y);
  for (let i = 1; i < M.inner.length; i++) ctx.lineTo(M.inner[i].x, M.inner[i].y);
  for (let i = M.outer.length - 1; i >= 0; i--) ctx.lineTo(M.outer[i].x, M.outer[i].y);
  ctx.closePath(); ctx.fill();
  rig.wisps.forEach(w => taper(ctx, w.pts, w.w * .7, 1, 'rgba(40,36,30,' + (.14 * alpha) + ')'));
  rig.tail.forEach(s => taper(ctx, s.pts, s.w * .55, 1, 'rgba(40,36,30,' + (.14 * alpha) + ')'));

  // 近腿
  rig.legs.forEach(l => {
    if (l.far) return;
    l.pts.forEach((p, i) => stamp(ctx, p.x, p.y, 24 - i * 5, .22 * alpha));
  });

  // 脊线
  ctx.strokeStyle = 'rgba(26,22,18,' + (.6 * alpha) + ')';
  ctx.lineWidth = 2.2;
  ctx.lineCap = 'round';
  ctx.beginPath();
  for (let j = 1; j < NSP - 3; j++) {
    const p = rig.nodes[j];
    const x = p.x + p.nx * p.r * .3, y = p.y + p.ny * p.r * .3;
    j === 1 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
  }
  ctx.stroke();

  // 鳞：断续弧
  ctx.strokeStyle = 'rgba(26,22,18,' + (.24 * alpha) + ')';
  ctx.lineWidth = 1.2;
  for (let j = 6; j < NSP - 6; j += 2) {
    const p = rig.nodes[j];
    const cx2 = p.x + p.nx * p.r * .32, cy2 = p.y + p.ny * p.r * .32;
    ctx.beginPath();
    ctx.arc(cx2, cy2, Math.max(3, p.r * .3), .7, 3.3);
    ctx.stroke();
  }
  // 背鳍
  ctx.strokeStyle = 'rgba(26,22,18,' + (.34 * alpha) + ')';
  ctx.lineWidth = 1.6;
  rig.spines.forEach(s => {
    ctx.beginPath(); ctx.moveTo(s.bx, s.by); ctx.lineTo(s.ax, s.ay); ctx.stroke();
  });
  // 爪
  rig.legs.forEach(l => {
    if (l.far) return;
    l.toes.forEach(tp => {
      ctx.beginPath();
      ctx.moveTo(tp[0].x, tp[0].y);
      ctx.quadraticCurveTo(tp[1].x, tp[1].y, tp[2].x, tp[2].y);
      ctx.stroke();
    });
  });

  inkHead(ctx, rig, alpha);
  ctx.restore();

  // 前景雾
  const mistA = lerp(.5, .05, smoothstep(.08, .85, u));
  if (mistA > .01) {
    ctx.save();
    ctx.filter = 'blur(14px)';
    for (let i = 0; i < 3; i++) {
      const x = 260 + i * 480 + Math.sin(t * .25 + i) * 40;
      const y = 620 + i * 60;
      const rr = 300;
      const gr = ctx.createRadialGradient(x, y, 0, x, y, rr);
      gr.addColorStop(0, 'rgba(240,234,220,' + (mistA * .55) + ')');
      gr.addColorStop(1, 'rgba(240,234,220,0)');
      ctx.fillStyle = gr;
      ctx.fillRect(x - rr, y - rr, rr * 2, rr * 2);
    }
    ctx.restore();
  }
}

function inkFrame(ctx) {
  ctx.save();
  ctx.strokeStyle = 'rgba(38,34,28,.42)';
  ctx.lineWidth = 1.3;
  ctx.strokeRect(30, 30, W - 60, H - 60);
  ctx.strokeStyle = 'rgba(38,34,28,.16)';
  ctx.lineWidth = 7;
  ctx.strokeRect(30, 30, W - 60, H - 60);
  ctx.fillStyle = 'rgba(34,30,26,.55)';
  ctx.font = '400 17px "Songti SC",serif';
  ctx.textAlign = 'center';
  '龍行六界'.split('').forEach((ch, i) => ctx.fillText(ch, W - 64, 128 + i * 26));
  ctx.font = '400 11px "Songti SC",serif';
  ctx.fillStyle = 'rgba(34,30,26,.38)';
  ctx.fillText('宋 · 水墨', W - 64, 128 + 4 * 26 + 12);
  ctx.fillStyle = 'rgba(169,44,36,.84)';
  ctx.fillRect(54, 54, 40, 40);
  ctx.fillStyle = 'rgba(244,238,224,.92)';
  ctx.font = '600 24px "Songti SC",serif';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText('龍', 74, 75);
  ctx.restore();
}

WORLDS[1] = {
  key: 'ink',
  render(ctx, rig, t, lt) {
    if (!INK_BG) INK_BG = makeInkBg();
    ctx.drawImage(INK_BG, 0, 0);
    ctx.globalCompositeOperation = 'multiply';
    inkDragon(ctx, rig, t, lt);
    ctx.globalCompositeOperation = 'source-over';
    inkFrame(ctx);
  },
  edge(ctx, x, t) {
    ctx.save();
    const g = ctx.createLinearGradient(x - 26, 0, x + 26, 0);
    g.addColorStop(0, 'rgba(238,231,216,0)');
    g.addColorStop(.5, 'rgba(238,231,216,.9)');
    g.addColorStop(1, 'rgba(238,231,216,0)');
    ctx.fillStyle = g;
    ctx.fillRect(x - 26, 0, 52, H);
    ctx.fillStyle = 'rgba(30,26,22,.4)';
    ctx.fillRect(x - .8, 0, 1.6, H);
    ctx.restore();
  }
};

/* ===================== 三 · 北方剪纸 ===================== */
const PAPER3 = '#f7f0e2';
const RED3 = '#b3242c';
let PAPER_C = null, PAPER_G = null;

function pcReset() {
  if (!PAPER_C) {
    PAPER_C = document.createElement('canvas');
    PAPER_C.width = W; PAPER_C.height = H;
    PAPER_G = PAPER_C.getContext('2d');
  }
  const g = PAPER_G;
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.globalCompositeOperation = 'source-over';
  g.globalAlpha = 1;
  g.clearRect(0, 0, W, H);
  g.fillStyle = RED3;
  return g;
}

/* 层叠窗花 */
function peony(g, x, y, r, rot) {
  g.save(); g.translate(x, y); g.rotate(rot);
  g.fillStyle = RED3;
  const layers = [[12, 1, 0], [9, .66, .22], [6, .36, .4]];
  for (const [n, k, off] of layers) {
    for (let i = 0; i < n; i++) {
      g.save();
      g.rotate(i / n * TAU + off);
      g.beginPath();
      g.moveTo(0, 0);
      g.bezierCurveTo(r * k * .33, -r * k * .20, r * k * .28, -r * k * .82, 0, -r * k * .97);
      g.bezierCurveTo(-r * k * .28, -r * k * .82, -r * k * .33, -r * k * .20, 0, 0);
      g.fill();
      g.restore();
    }
  }
  g.beginPath(); g.arc(0, 0, r * .17, 0, TAU); g.fill();
  g.restore();
}

function paperDragon(g, rig, t, lt) {
  rig.legs.forEach(l => {
    if (!l.far) return;
    taper(g, l.pts, 38, 14, RED3);
  });
  rig.tail.forEach(s => taper(g, s.pts, s.w, 2, RED3));
  const M = rig.mane;
  g.beginPath();
  g.moveTo(M.inner[0].x, M.inner[0].y);
  for (let i = 1; i < M.inner.length; i++) g.lineTo(M.inner[i].x, M.inner[i].y);
  for (let i = M.outer.length - 1; i >= 0; i--) g.lineTo(M.outer[i].x, M.outer[i].y);
  g.closePath(); g.fillStyle = RED3; g.fill();
  rig.wisps.forEach(w => taper(g, w.pts, w.w, 1.5, RED3));

  g.fillStyle = RED3;
  rig.spines.forEach(s => {
    g.beginPath(); g.moveTo(s.bx, s.by); g.lineTo(s.ax, s.ay); g.lineTo(s.cx, s.cy); g.closePath(); g.fill();
  });
  ribbonPath(g, rig.nodes);
  g.fillStyle = RED3; g.fill();

  rig.legs.forEach(l => {
    if (l.far) return;
    taper(g, l.pts, 48, 18, RED3);
    g.beginPath(); g.arc(l.pts[0].x, l.pts[0].y, 22, 0, TAU); g.fill();
    l.toes.forEach(tp => taper(g, tp, 16, 1.5, RED3));
  });

  withHead(g, rig, () => {
    headPath(g); g.fillStyle = RED3; g.fill();
    jawPath(g); g.fill();
  });
  rig.antlersFar.forEach(b => taper(g, b, b[0].w, b[b.length - 1].w, RED3));
  rig.antlers.forEach(b => taper(g, b, b[0].w, b[b.length - 1].w, RED3));
  rig.whiskers.forEach(w => {
    g.strokeStyle = RED3; g.lineWidth = 5; g.lineCap = 'round';
    g.beginPath(); g.moveTo(w[0].x, w[0].y);
    for (let i = 1; i < w.length; i++) g.lineTo(w[i].x, w[i].y);
    g.stroke();
  });
  rig.beard.forEach(bp => taper(g, bp, 7, 1, RED3));
}

/* 顶层纸片先“让”出一圈纸白，龙才从背景里跳出来 */
function paperGap(g, rig) {
  g.globalCompositeOperation = 'destination-out';
  g.strokeStyle = '#000';
  g.lineCap = 'round';
  g.lineJoin = 'round';
  for (let j = 1; j < NSP; j++) {
    const a = rig.nodes[j - 1], b = rig.nodes[j];
    g.lineWidth = (a.r + b.r) + 22;
    g.beginPath(); g.moveTo(a.x, a.y); g.lineTo(b.x, b.y); g.stroke();
  }
  rig.legs.forEach(l => {
    for (let i = 1; i < l.pts.length; i++) {
      g.lineWidth = 54 - i * 8;
      g.beginPath();
      g.moveTo(l.pts[i - 1].x, l.pts[i - 1].y);
      g.lineTo(l.pts[i].x, l.pts[i].y);
      g.stroke();
    }
  });
  withHead(g, rig, () => {
    g.lineWidth = 30;
    headPath(g); g.stroke();
    jawPath(g); g.stroke();
  });
  g.globalCompositeOperation = 'source-over';
}

function paperPunches(g, rig, t) {
  g.globalCompositeOperation = 'destination-out';
  g.lineCap = 'round';
  g.fillStyle = '#000';
  g.strokeStyle = '#000';

  for (let j = 3; j < NSP - 2; j += 4) {
    const p = rig.nodes[j];
    g.lineWidth = 5;
    g.beginPath();
    g.moveTo(p.x + p.nx * (p.r + 10), p.y + p.ny * (p.r + 10));
    g.lineTo(p.x - p.nx * (p.r + 10), p.y - p.ny * (p.r + 10));
    g.stroke();
    g.beginPath(); g.arc(p.x, p.y, 9, 0, TAU); g.fill();
  }
  for (let j = 6; j < NSP - 4; j += 4) {
    const p = rig.nodes[j];
    const cx = p.x + p.tx * 6, cy = p.y + p.ty * 6;
    g.lineWidth = 3.6;
    g.beginPath(); g.arc(cx, cy, Math.max(5, p.r * .42), .8, 4.4); g.stroke();
    g.beginPath(); g.arc(cx + p.nx * p.r * .52, cy + p.ny * p.r * .52, 3.6, 0, TAU); g.fill();
  }
  rig.wisps.forEach(w => {
    g.lineWidth = 4;
    g.beginPath();
    for (let i = 2; i < w.pts.length - 2; i += 3) {
      g.moveTo(w.pts[i].x, w.pts[i].y);
      g.lineTo(w.pts[i + 1].x, w.pts[i + 1].y);
    }
    g.stroke();
  });
  withHead(g, rig, () => {
    g.beginPath(); g.arc(-6, -18, 12, 0, TAU); g.fill();
    // 张口：细缝
    g.beginPath();
    g.moveTo(16, 22); g.quadraticCurveTo(54, 26, 88, 20);
    g.lineWidth = 5; g.stroke();
    g.lineWidth = 4;
    g.beginPath(); g.moveTo(16, 36); g.lineTo(80, 28); g.stroke();
    g.beginPath(); g.arc(82, -3, 4.4, 0, TAU); g.fill();
    g.lineWidth = 3.4;
    g.beginPath(); g.arc(-22, 0, 12, 2.4, 5.6); g.stroke();
  });
  [...rig.antlers, ...rig.antlersFar].forEach(b => {
    for (let i = 1; i < b.length - 1; i++) {
      g.beginPath(); g.arc(b[i].x, b[i].y, 3.4, 0, TAU); g.fill();
    }
  });
  rig.legs.forEach(l => {
    if (l.far) return;
    [1, 2].forEach(i => {
      const p = l.pts[i];
      g.beginPath(); g.arc(p.x, p.y, 7, 0, TAU); g.fill();
    });
    l.toes.forEach(tp => {
      g.lineWidth = 3;
      g.beginPath(); g.moveTo(tp[1].x, tp[1].y); g.lineTo(tp[2].x, tp[2].y); g.stroke();
    });
  });
  rig.whiskers.forEach(w => {
    for (let i = 6; i < w.length - 2; i += 7) {
      g.beginPath(); g.arc(w[i].x, w[i].y, 3.2, 0, TAU); g.fill();
    }
  });
  rig.tail.forEach(s => {
    for (let i = 4; i < s.pts.length - 2; i += 4) {
      g.beginPath(); g.arc(s.pts[i].x, s.pts[i].y, 3.4, 0, TAU); g.fill();
    }
  });
  g.globalCompositeOperation = 'source-over';
}

function paperFrame(g, t) {
  const m = 44;
  g.fillStyle = RED3;
  g.fillRect(0, 0, W, m); g.fillRect(0, H - m, W, m);
  g.fillRect(0, 0, m, H); g.fillRect(W - m, 0, m, H);

  g.globalCompositeOperation = 'destination-out';
  // 内缘连珠/云头
  g.lineWidth = 5;
  for (let x = 22; x < W; x += 44) {
    g.beginPath(); g.arc(x, m, 15, Math.PI, TAU); g.stroke();
    g.beginPath(); g.arc(x, H - m, 15, 0, Math.PI); g.stroke();
  }
  for (let y = 22; y < H; y += 44) {
    g.beginPath(); g.arc(m, y, 15, Math.PI * .5, Math.PI * 1.5); g.stroke();
    g.beginPath(); g.arc(W - m, y, 15, Math.PI * 1.5, Math.PI * .5); g.stroke();
  }
  // 带内小孔
  for (let x = 44; x < W; x += 88) {
    g.beginPath(); g.arc(x, 22, 6, 0, TAU); g.fill();
    g.beginPath(); g.arc(x, H - 22, 6, 0, TAU); g.fill();
  }
  for (let y = 44; y < H; y += 88) {
    g.beginPath(); g.arc(22, y, 6, 0, TAU); g.fill();
    g.beginPath(); g.arc(W - 22, y, 6, 0, TAU); g.fill();
  }
  // 内框线
  g.lineWidth = 4;
  g.strokeRect(m + 14, m + 14, W - 2 * (m + 14), H - 2 * (m + 14));
  g.globalCompositeOperation = 'source-over';
}

function flowerCuts(g, r) {
  g.globalCompositeOperation = 'destination-out';
  g.lineWidth = 4;
  g.beginPath(); g.arc(0, 0, r * .30, 0, TAU); g.stroke();
  g.beginPath(); g.arc(0, 0, r * .48, 0, TAU); g.stroke();
  for (let i = 0; i < 10; i++) {
    const a = i / 10 * TAU + .3;
    g.beginPath(); g.arc(Math.cos(a) * r * .39, Math.sin(a) * r * .39, r * .035, 0, TAU); g.fill();
  }
  g.globalCompositeOperation = 'source-over';
}

function paperWindow(g, t) {
  const tq = Math.floor(t * 12) / 12;
  // 右上团花
  g.save();
  g.translate(1300, 250);
  g.rotate(tq * .12);
  peony(g, 0, 0, 210, 0);
  g.globalCompositeOperation = 'destination-out';
  g.lineWidth = 5;
  g.beginPath(); g.arc(0, 0, 96, 0, TAU); g.stroke();
  g.beginPath(); g.arc(0, 0, 150, 0, TAU); g.stroke();
  for (let i = 0; i < 16; i++) {
    const a = i / 16 * TAU;
    g.save(); g.rotate(a); g.translate(0, -124);
    g.beginPath();
    g.moveTo(0, 0); g.bezierCurveTo(10, -8, 10, -30, 0, -40);
    g.bezierCurveTo(-10, -30, -10, -8, 0, 0); g.fill();
    g.restore();
  }
  for (let i = 0; i < 10; i++) {
    const a = i / 10 * TAU + .3;
    g.beginPath(); g.arc(Math.cos(a) * 62, Math.sin(a) * 62, 7, 0, TAU); g.fill();
  }
  g.globalCompositeOperation = 'source-over';
  g.restore();

  // 左下团花
  g.save();
  g.translate(300, 690);
  g.rotate(-tq * .1);
  peony(g, 0, 0, 150, .3);
  flowerCuts(g, 150);
  g.restore();


}

WORLDS[2] = {
  key: 'paper',
  render(ctx, rig, t, lt) {
    ctx.fillStyle = PAPER3;
    ctx.fillRect(0, 0, W, H);
    const g = pcReset();
    paperWindow(g, t);
    paperGap(g, rig);
    paperDragon(g, rig, t, lt);
    paperPunches(g, rig, t);
    // 红岛：眼珠、齿
    withHead(g, rig, () => {
      g.fillStyle = RED3;
      g.beginPath(); g.arc(-6, -18, 4.4, 0, TAU); g.fill();
      [[74, 10, 8], [58, 12, 10], [42, 14, 10]].forEach(([x, y, h]) => {
        g.beginPath(); g.moveTo(x - 3, y); g.lineTo(x, y + h); g.lineTo(x + 3, y); g.closePath(); g.fill();
      });
    });
    paperFrame(g, t);
    ctx.drawImage(PAPER_C, 0, 0);
  },
  edge(ctx, x, t) {
    ctx.save();
    ctx.fillStyle = RED3;
    ctx.fillRect(x - 8, 0, 16, H);
    ctx.globalCompositeOperation = 'destination-out';
    for (let y = 30; y < H; y += 46) {
      ctx.beginPath(); ctx.arc(x, y, 5, 0, TAU); ctx.fill();
    }
    ctx.restore();
  }
};
