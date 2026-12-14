
/* ===================== 一 · 汉画像石拓片 ===================== */
const INK1 = '#171310';
const PAPER1 = '#cbbd9e';

function cloudScroll(ctx, x, y, s, col, lw) {
  ctx.save();
  ctx.translate(x, y);
  ctx.strokeStyle = col;
  ctx.lineWidth = lw;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(0, 0, s * .34, Math.PI * .15, Math.PI * 1.65);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(s * .18, -s * .10, s * .20, Math.PI * .9, Math.PI * 2.15);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(s * .30, s * .04);
  ctx.quadraticCurveTo(s * .70, s * .14, s * .95, s * .02);
  ctx.stroke();
  ctx.restore();
}

function stoneBg(ctx, t) {
  ctx.fillStyle = PAPER1;
  ctx.fillRect(0, 0, W, H);
  const vg = ctx.createRadialGradient(CX, 420, 220, CX, 440, 980);
  vg.addColorStop(0, 'rgba(255,250,235,.20)');
  vg.addColorStop(.62, 'rgba(120,102,74,.05)');
  vg.addColorStop(1, 'rgba(70,56,38,.30)');
  ctx.fillStyle = vg;
  ctx.fillRect(0, 0, W, H);

  ctx.save();
  ctx.globalCompositeOperation = 'multiply';
  ctx.globalAlpha = .62;
  ctx.fillStyle = PAT.stone;
  ctx.fillRect(0, 0, W, H);
  ctx.globalAlpha = .38;
  ctx.fillStyle = PAT.stonePaper;
  ctx.fillRect(0, 0, W, H);
  ctx.restore();

  ctx.save();
  ctx.strokeStyle = 'rgba(96,82,60,.10)';
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(0, 246); ctx.lineTo(W, 238); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(1088, 0); ctx.lineTo(1082, H); ctx.stroke();
  ctx.restore();

  ctx.save();
  ctx.globalAlpha = .10;
  for (let i = 0; i < 4; i++) cloudScroll(ctx, 130 + i * 118, 790 + (i % 2) * 16, 62 - i * 5, '#3a2f24', 4);
  ctx.globalAlpha = .07;
  for (let i = 0; i < 3; i++) cloudScroll(ctx, 1190 + i * 96, 120 + (i % 2) * 12, 46, '#3a2f24', 3);
  ctx.restore();

  ctx.save();
  ctx.globalAlpha = .09;
  ctx.strokeStyle = '#241c15'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.arc(1318, 268, 64, 0, TAU); ctx.stroke();
  ctx.beginPath(); ctx.arc(1318, 268, 50, 0, TAU); ctx.stroke();
  ctx.fillStyle = '#241c15';
  ctx.beginPath();
  ctx.moveTo(1296, 264); ctx.quadraticCurveTo(1316, 250, 1334, 262);
  ctx.quadraticCurveTo(1324, 268, 1318, 280);
  ctx.quadraticCurveTo(1310, 268, 1296, 264); ctx.fill();
  ctx.restore();
}

function stoneMane(ctx, rig, color, paper) {
  const L = rig.mane;
  ctx.beginPath();
  ctx.moveTo(L.inner[0].x, L.inner[0].y);
  for (let i = 1; i < L.inner.length; i++) ctx.lineTo(L.inner[i].x, L.inner[i].y);
  for (let i = L.outer.length - 1; i >= 0; i--) ctx.lineTo(L.outer[i].x, L.outer[i].y);
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();
  rig.wisps.forEach(w => taper(ctx, w.pts, w.w, 1, color));
}

function stoneHead(ctx, rig) {
  const ink = INK1, paper = PAPER1;
  rig.antlersFar.forEach(b => {
    taper(ctx, b, b[0].w, b[b.length - 1].w, ink);
  });
  withHead(ctx, rig, () => {
    // 口腔
    mouthPath(ctx); ctx.fillStyle = paper; ctx.fill();
    // 头与颚
    headPath(ctx); ctx.fillStyle = ink; ctx.fill();
    jawPath(ctx); ctx.fillStyle = ink; ctx.fill();
    // 齿
    ctx.fillStyle = paper;
    [[74, 9.5, 11], [58, 11, 13], [42, 12.5, 14], [28, 14, 13]].forEach(([x, y, h]) => {
      ctx.beginPath(); ctx.moveTo(x - 3.4, y); ctx.lineTo(x + .6, y + h); ctx.lineTo(x + 3.4, y); ctx.closePath(); ctx.fill();
    });
    ctx.fillStyle = ink;
    [[64, 26, 9], [46, 29, 8]].forEach(([x, y, h]) => {
      ctx.beginPath(); ctx.moveTo(x - 3, y); ctx.lineTo(x, y - h); ctx.lineTo(x + 3, y); ctx.closePath(); ctx.fill();
    });
    // 眼
    ctx.save();
    ctx.translate(-4, -18); ctx.rotate(-.14);
    ctx.beginPath(); ctx.ellipse(0, 0, 14, 8.5, 0, 0, TAU);
    ctx.fillStyle = paper; ctx.fill();
    ctx.beginPath(); ctx.ellipse(1, 0, 4.4, 7, 0, 0, TAU);
    ctx.fillStyle = ink; ctx.fill();
    ctx.restore();
    // 眉脊
    ctx.strokeStyle = paper; ctx.lineWidth = 2.3;
    ctx.beginPath(); ctx.moveTo(-20, -28); ctx.quadraticCurveTo(0, -38, 26, -30); ctx.stroke();
    // 鼻孔
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(83, -4, 5.5, .9, 5.4); ctx.stroke();
    // 颊纹
    ctx.lineWidth = 1.7;
    ctx.beginPath(); ctx.arc(-16, 2, 15, -.5, 1.7); ctx.stroke();
    ctx.beginPath(); ctx.arc(-30, -2, 10, -.3, 1.9); ctx.stroke();
    // 耳
    ctx.beginPath();
    ctx.moveTo(-38, -18); ctx.quadraticCurveTo(-58, -28, -58, -8);
    ctx.quadraticCurveTo(-48, 2, -34, -6); ctx.closePath();
    ctx.fillStyle = ink; ctx.fill();
    ctx.strokeStyle = paper; ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.moveTo(-40, -15); ctx.quadraticCurveTo(-52, -18, -50, -6); ctx.stroke();
    // 额纹
    ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.arc(-10, -26, 10, .2, 2.4); ctx.stroke();
    ctx.beginPath(); ctx.arc(-26, -24, 8, .1, 2.2); ctx.stroke();
    // 颔须
    rig.beard.forEach((bp, i) => {
      const local = bp.map(p => headToLocal(rig, p));
      taper(ctx, local, 6 - i * .8, .8, ink);
    });
  });
  rig.antlers.forEach(b => {
    taper(ctx, b, b[0].w, b[b.length - 1].w, ink);
    ctx.save(); ctx.globalAlpha = .45; polyline(ctx, b, 1.2, paper); ctx.restore();
  });
}

function stoneDragon(ctx, rig, t) {
  const ink = INK1, paper = PAPER1;

  rig.legs.forEach(l => {
    if (!l.far) return;
    const pts = l.pts.map(p => ({ x: p.x + 3, y: p.y + 3 }));
    taper(ctx, pts, 40, 18, ink);
    l.toes.forEach(tp => taper(ctx, tp.map(p => ({ x: p.x + 3, y: p.y + 3 })), 13, 1.4, ink));
  });

  rig.tail.forEach(s => taper(ctx, s.pts, s.w, 1, ink));
  stoneMane(ctx, rig, ink, paper);

  ctx.fillStyle = ink;
  rig.spines.forEach(s => {
    ctx.beginPath(); ctx.moveTo(s.bx, s.by); ctx.lineTo(s.ax, s.ay); ctx.lineTo(s.cx, s.cy); ctx.closePath(); ctx.fill();
  });

  ribbonPath(ctx, rig.nodes);
  ctx.fillStyle = ink;
  ctx.fill();

  rig.legs.forEach(l => {
    if (l.far) return;
    taper(ctx, l.pts, 48, 22, ink);
    ctx.beginPath(); ctx.arc(l.pts[0].x, l.pts[0].y, 24, 0, TAU); ctx.fill();
    l.toes.forEach(tp => taper(ctx, tp, 15, 1.4, ink));
  });

  stoneHead(ctx, rig);

  rig.whiskers.forEach((wsp) => {
    taper(ctx, wsp, 6, 1, ink);
    ctx.save(); ctx.globalAlpha = .4; polyline(ctx, wsp, .9, paper); ctx.restore();
  });

  // 阴线刻
  ctx.save();
  ctx.strokeStyle = 'rgba(203,189,158,.86)';
  ctx.lineCap = 'round';
  const ns = rig.nodes;
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  for (let j = 2; j < NSP - 2; j++) {
    const p = ns[j];
    const x = p.x + p.nx * p.r * .34, y = p.y + p.ny * p.r * .34;
    j === 2 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
  }
  ctx.stroke();
  ctx.lineWidth = 2.1;
  for (let j = 7; j < NSP - 4; j += 4) {
    const p = ns[j];
    const ax = p.x + p.nx * p.r * .90, ay = p.y + p.ny * p.r * .90;
    const bx = p.x - p.nx * p.r * .90, by = p.y - p.ny * p.r * .90;
    ctx.beginPath();
    ctx.moveTo(ax, ay);
    ctx.quadraticCurveTo(p.x + p.tx * -14, p.y + p.ty * -14, bx, by);
    ctx.stroke();
  }
  ctx.lineWidth = 1.7;
  for (let j = 5; j < NSP - 5; j += 3) {
    if ((j - 5) % 9 === 0) continue;
    const p = ns[j];
    const cx = p.x + p.nx * p.r * .40 + p.tx * -7;
    const cy = p.y + p.ny * p.r * .40 + p.ty * -7;
    const rr = clamp(p.r * .36, 3.6, 9.5);
    ctx.beginPath(); ctx.arc(cx, cy, rr, .4, 4.6); ctx.stroke();
    ctx.beginPath(); ctx.arc(cx + rr * .35, cy + rr * .2, rr * .5, 1.2, 4.4); ctx.stroke();
  }
  ctx.lineWidth = 1.9;
  for (let j = 9; j < NSP - 4; j += 4) {
    const p = ns[j];
    const x = p.x - p.nx * p.r * .64, y = p.y - p.ny * p.r * .64;
    ctx.beginPath();
    ctx.moveTo(x + p.tx * 8, y + p.ty * 8);
    ctx.lineTo(x + p.tx * -8, y + p.ty * -8);
    ctx.stroke();
  }
  rig.wisps.forEach(m => polyline(ctx, m.pts.slice(2), 1.1, 'rgba(203,189,158,.34)'));
  const M = rig.mane;
  for (let k = 1; k < 4; k++) {
    const pts = [];
    for (let i = 0; i < M.inner.length; i++) {
      const u = k / 5;
      pts.push({ x: lerp(M.inner[i].x, M.outer[i].x, u), y: lerp(M.inner[i].y, M.outer[i].y, u) });
    }
    polyline(ctx, pts, 1.0, 'rgba(203,189,158,.28)');
  }
  ctx.restore();

  const rnd = mulberry32(17);
  ctx.save();
  ctx.fillStyle = PAPER1;
  for (let j = 3; j < NSP - 3; j++) {
    const p = ns[j];
    if (rnd() > .5) continue;
    const side = rnd() > .5 ? 1 : -1;
    const x = p.x + p.nx * p.r * side, y = p.y + p.ny * p.r * side;
    ctx.globalAlpha = .5 + rnd() * .35;
    ctx.beginPath();
    ctx.arc(x + (rnd() - .5) * 5, y + (rnd() - .5) * 5, .8 + rnd() * 2.6, 0, TAU);
    ctx.fill();
  }
  ctx.restore();
}

function stoneFrame(ctx) {
  const ink = INK1;
  const m = 30;
  ctx.fillStyle = ink;
  ctx.fillRect(0, 0, W, m); ctx.fillRect(0, H - m, W, m);
  ctx.fillRect(0, 0, m, H); ctx.fillRect(W - m, 0, m, H);
  ctx.strokeStyle = 'rgba(203,189,158,.55)';
  ctx.lineWidth = 1.6;
  ctx.strokeRect(m + 6, m + 6, W - 2 * (m + 6), H - 2 * (m + 6));

  ctx.save();
  ctx.strokeStyle = 'rgba(203,189,158,.42)';
  ctx.lineWidth = 1.5;
  ctx.lineCap = 'round';
  const amp = 5.5, wl = 46;
  const drawWave = (horiz, off, phase) => {
    ctx.beginPath();
    if (horiz) {
      for (let x = -20; x < W + 20; x += 2) {
        const y = off + Math.sin(x / wl * TAU + phase) * amp;
        x === -20 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
      }
    } else {
      for (let y = -20; y < H + 20; y += 2) {
        const x = off + Math.sin(y / wl * TAU + phase) * amp;
        y === -20 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
      }
    }
    ctx.stroke();
  };
  drawWave(true, 15, 0); drawWave(true, H - 15, Math.PI);
  drawWave(false, 15, 0); drawWave(false, W - 15, Math.PI);
  ctx.restore();

  ctx.strokeStyle = 'rgba(203,189,158,.75)'; ctx.lineWidth = 2;
  [[m + 16, m + 16], [W - m - 16, m + 16], [m + 16, H - m - 16], [W - m - 16, H - m - 16]].forEach(([cx, cy]) => {
    ctx.beginPath(); ctx.arc(cx, cy, 8, 0, TAU); ctx.stroke();
    ctx.beginPath(); ctx.arc(cx, cy, 3, 0, TAU); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(cx - 13, cy); ctx.lineTo(cx + 13, cy); ctx.stroke();
  });
}

WORLDS[0] = {
  key: 'stone',
  render(ctx, rig, t, lt) {
    stoneBg(ctx, t);
    stoneDragon(ctx, rig, t);
    stoneFrame(ctx);
    ctx.save();
    ctx.globalCompositeOperation = 'multiply';
    ctx.globalAlpha = .30;
    ctx.fillStyle = PAT.stonePaper;
    ctx.fillRect(0, 0, W, H);
    ctx.restore();
  },
  edge(ctx, x, t) {
    ctx.save();
    ctx.fillStyle = 'rgba(23,19,16,.92)';
    ctx.fillRect(x - 3, 0, 6, H);
    ctx.fillStyle = 'rgba(203,189,158,.55)';
    ctx.fillRect(x - 1, 0, 1.5, H);
    ctx.restore();
  }
};
