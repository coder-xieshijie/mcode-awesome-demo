
/* ===================== 五 · 赛博霓虹 ===================== */
let CITY = null;
const NEON_C = '#5ff6ff', NEON_M = '#ff3fb4', NEON_Y = '#ffd166';

function makeCity() {
  const c = document.createElement('canvas');
  c.width = W; c.height = H;
  const g = c.getContext('2d');
  const rnd = mulberry32(2024);

  const towers = [];
  // 远层
  for (let x = -60; x < W + 60; x += 54 + rnd() * 46) {
    const w = 60 + rnd() * 90, h = 170 + rnd() * 300;
    towers.push({ x, w, h, layer: 0 });
  }
  for (const t of towers) {
    g.fillStyle = 'rgba(18,16,40,.85)';
    g.fillRect(t.x, 720 - t.h, t.w, t.h);
    // 窗
    for (let yy = 720 - t.h + 14; yy < 700; yy += 16) {
      for (let xx = t.x + 8; xx < t.x + t.w - 8; xx += 14) {
        if (rnd() > .42) continue;
        g.fillStyle = rnd() > .5 ? 'rgba(95,246,255,.20)' : 'rgba(255,63,180,.16)';
        g.fillRect(xx, yy, 5, 7);
      }
    }
  }
  // 近层
  for (let x = -80; x < W + 80; x += 120 + rnd() * 90) {
    const w = 110 + rnd() * 120, h = 90 + rnd() * 200;
    g.fillStyle = '#0b0a18';
    g.fillRect(x, 720 - h, w, h);
    g.fillStyle = 'rgba(95,246,255,.10)';
    for (let yy = 720 - h + 16; yy < 700; yy += 22) {
      g.fillRect(x + 10, yy, w - 20, 2);
    }
  }

  // 霓虹招牌
  const sign = (x, y, w, h, col, txt, size) => {
    g.save();
    g.shadowColor = col; g.shadowBlur = 26;
    g.strokeStyle = col; g.lineWidth = 3;
    g.strokeRect(x, y, w, h);
    g.shadowBlur = 18;
    g.fillStyle = col;
    g.font = '600 ' + size + 'px "Songti SC",serif';
    g.textAlign = 'center'; g.textBaseline = 'middle';
    const chars = txt.split('');
    chars.forEach((ch, i) => g.fillText(ch, x + w / 2, y + h * (i + .5) / chars.length));
    g.restore();
  };
  sign(1180, 220, 74, 210, NEON_M, '龍門', 46);
  sign(330, 170, 68, 150, NEON_C, '電', 48);
  sign(860, 250, 66, 66, NEON_Y, '夜', 40);
  sign(1000, 300, 120, 52, NEON_C, '九龍', 26);
  // 横招牌
  g.save();
  g.shadowColor = NEON_M; g.shadowBlur = 22;
  g.fillStyle = 'rgba(255,63,180,.85)';
  g.font = '600 26px "Songti SC",serif';
  g.textAlign = 'center';
  g.fillText('不 夜 城', 620, 470);
  g.restore();

  // 楼顶天线
  g.strokeStyle = 'rgba(120,130,180,.4)';
  g.lineWidth = 2;
  for (const t of towers) {
    if (rnd() > .6) continue;
    g.beginPath();
    g.moveTo(t.x + t.w / 2, 720 - t.h);
    g.lineTo(t.x + t.w / 2, 720 - t.h - 26);
    g.stroke();
    g.beginPath(); g.arc(t.x + t.w / 2, 720 - t.h - 26, 2.5, 0, TAU);
    g.fillStyle = 'rgba(255,80,80,.8)'; g.fill();
  }
  // 缆线
  g.strokeStyle = 'rgba(10,10,20,.8)';
  g.lineWidth = 2;
  for (let i = 0; i < 6; i++) {
    const y = 150 + i * 46;
    g.beginPath();
    g.moveTo(-20, y);
    g.quadraticCurveTo(W / 2, y + 70, W + 20, y + 10);
    g.stroke();
  }
  return c;
}

function cyberSky(ctx, t) {
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#050310');
  g.addColorStop(.38, '#160b2e');
  g.addColorStop(.66, '#3a0f3f');
  g.addColorStop(.78, '#6d1a4a');
  g.addColorStop(.79, '#120a1c');
  g.addColorStop(1, '#07040e');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);
  // 地平线光
  const hg = ctx.createRadialGradient(800, 700, 20, 800, 700, 700);
  hg.addColorStop(0, 'rgba(255,63,180,.24)');
  hg.addColorStop(1, 'rgba(255,63,180,0)');
  ctx.fillStyle = hg;
  ctx.fillRect(0, 300, W, 500);
}

function cyberStreet(ctx, t) {
  // 路面
  const g = ctx.createLinearGradient(0, 700, 0, 900);
  g.addColorStop(0, '#120b1a');
  g.addColorStop(1, '#05030a');
  ctx.fillStyle = g;
  ctx.fillRect(0, 700, W, 200);
  // 湿地反光条
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  const rnd = mulberry32(9);
  for (let i = 0; i < 40; i++) {
    const x = rnd() * W;
    const w = 2 + rnd() * 10;
    const h = 20 + rnd() * 120;
    const col = i % 3 === 0 ? 'rgba(255,63,180,.10)' : (i % 3 === 1 ? 'rgba(95,246,255,.10)' : 'rgba(255,209,102,.07)');
    ctx.fillStyle = col;
    ctx.fillRect(x, 706 + rnd() * 30, w, h);
  }
  ctx.restore();
  // 雨
  ctx.save();
  ctx.strokeStyle = 'rgba(150,200,255,.16)';
  ctx.lineWidth = 1.2;
  for (let i = 0; i < 90; i++) {
    const sp = 520 + (i % 7) * 40;
    const x = (i * 197 + t * sp) % (W + 200) - 100;
    const y = ((i * 331 + t * sp * 1.5) % (H + 100)) - 50;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 6, y + 26); ctx.stroke();
  }
  ctx.restore();
}

function cyberFin(ctx, rig, j, len, col, alpha) {
  const n = rig.nodes[j];
  const bx = n.x + n.nx * n.r * .5, by = n.y + n.ny * n.r * .5;
  const dx = n.nx * .8 - n.tx * .6, dy = n.ny * .8 - n.ty * .6;
  const ex = bx + dx * len, ey = by + dy * len;
  const g = ctx.createLinearGradient(bx, by, ex, ey);
  g.addColorStop(0, 'rgba(95,246,255,' + (alpha * .55) + ')');
  g.addColorStop(1, 'rgba(95,246,255,0)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(bx + n.tx * 10, by + n.ty * 10);
  ctx.lineTo(ex, ey);
  ctx.lineTo(bx - n.tx * 18, by - n.ty * 18);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(95,246,255,' + alpha + ')';
  ctx.lineWidth = 1.2;
  ctx.beginPath(); ctx.moveTo(bx, by); ctx.lineTo(ex, ey); ctx.stroke();
}

function cyberDragon(ctx, rig, t, mirror) {
  const nodes = rig.nodes;
  ctx.save();
  if (mirror) {
    ctx.translate(0, 1420);
    ctx.scale(1, -1);
    ctx.globalAlpha = .30;
  }
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  // 全息鳍
  for (let k = 0; k < 5; k++) cyberFin(ctx, rig, 4 + k * 2, 90 + k * 10, NEON_C, .5);

  // 身体
  ribbonPath(ctx, nodes);
  ctx.fillStyle = mirror ? '#0b1424' : '#0a1220';
  ctx.fill();
  ctx.strokeStyle = 'rgba(95,246,255,.55)';
  ctx.lineWidth = 1.6;
  ctx.stroke();

  // 尾
  rig.tail.forEach(s => {
    taper(ctx, s.pts, s.w * .7, 1, '#0a1220');
    ctx.strokeStyle = 'rgba(255,63,180,.55)';
    ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.moveTo(s.pts[0].x, s.pts[0].y);
    for (let i = 1; i < s.pts.length; i++) ctx.lineTo(s.pts[i].x, s.pts[i].y);
    ctx.stroke();
  });

  // 鳞缝（发光）
  ctx.save();
  ctx.shadowColor = NEON_M; ctx.shadowBlur = 10;
  for (let j = 4; j < NSP - 2; j += 3) {
    const p = nodes[j];
    ctx.strokeStyle = 'rgba(255,63,180,' + (.35 + .25 * Math.sin(t * 3 + j)) + ')';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(p.x + p.nx * p.r * .95, p.y + p.ny * p.r * .95);
    ctx.lineTo(p.x - p.nx * p.r * .9, p.y - p.ny * p.r * .9);
    ctx.stroke();
  }
  ctx.restore();

  // 脊线
  ctx.save();
  ctx.shadowColor = NEON_C; ctx.shadowBlur = 14;
  ctx.strokeStyle = 'rgba(95,246,255,.9)';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  for (let j = 1; j < NSP - 3; j++) {
    const p = nodes[j];
    const x = p.x + p.nx * p.r * .55, y = p.y + p.ny * p.r * .55;
    j === 1 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
  }
  ctx.stroke();
  ctx.restore();

  // 腿
  rig.legs.forEach(l => {
    if (l.far) {
      taper(ctx, l.pts, 24, 10, '#0b1424');
      return;
    }
    taper(ctx, l.pts, 30, 12, '#0b1424');
    ctx.strokeStyle = 'rgba(255,63,180,.6)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(l.pts[0].x, l.pts[0].y);
    ctx.lineTo(l.pts[1].x, l.pts[1].y);
    ctx.lineTo(l.pts[2].x, l.pts[2].y);
    ctx.stroke();
    l.toes.forEach(tp => {
      taper(ctx, tp, 10, 1, '#0b1424');
      ctx.strokeStyle = 'rgba(95,246,255,.75)';
      ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.moveTo(tp[0].x, tp[0].y); ctx.lineTo(tp[1].x, tp[1].y); ctx.stroke();
    });
  });

  // 头
  withHead(ctx, rig, () => {
    ctx.beginPath(); headPath(ctx);
    ctx.fillStyle = '#0b1424'; ctx.fill();
    ctx.strokeStyle = 'rgba(95,246,255,.75)'; ctx.lineWidth = 2.2; ctx.stroke();
    jawPath(ctx); ctx.fillStyle = '#0b1424'; ctx.fill();
    ctx.strokeStyle = 'rgba(255,63,180,.6)'; ctx.lineWidth = 1.6; ctx.stroke();
    // 眼
    ctx.save();
    ctx.shadowColor = NEON_C; ctx.shadowBlur = 16;
    ctx.fillStyle = 'rgba(95,246,255,.95)';
    ctx.beginPath(); ctx.ellipse(-6, -18, 9, 5.4, -.14, 0, TAU); ctx.fill();
    ctx.restore();
    ctx.fillStyle = '#04121a';
    ctx.beginPath(); ctx.ellipse(-6, -18, 2.6, 4.4, -.14, 0, TAU); ctx.fill();
    // 面纹
    ctx.strokeStyle = 'rgba(255,63,180,.7)'; ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.moveTo(20, -24); ctx.quadraticCurveTo(40, -12, 58, -10); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(8, 14); ctx.lineTo(30, 8); ctx.stroke();
    // 鼻
    ctx.fillStyle = 'rgba(95,246,255,.8)';
    ctx.beginPath(); ctx.arc(82, -3, 3, 0, TAU); ctx.fill();
  });

  // 角（霓虹管）
  [...rig.antlersFar, ...rig.antlers].forEach((b, bi) => {
    ctx.save();
    ctx.shadowColor = bi < 4 ? 'rgba(255,63,180,.7)' : NEON_C;
    ctx.shadowBlur = 12;
    ctx.strokeStyle = bi < 4 ? 'rgba(255,63,180,.55)' : 'rgba(95,246,255,.85)';
    ctx.lineWidth = bi < 4 ? 2 : 2.6;
    ctx.beginPath();
    ctx.moveTo(b[0].x, b[0].y);
    for (let i = 1; i < b.length; i++) ctx.lineTo(b[i].x, b[i].y);
    ctx.stroke();
    ctx.restore();
  });

  // 全息龙须
  ctx.save();
  ctx.setLineDash([14, 9]);
  ctx.lineDashOffset = -t * 60;
  ctx.strokeStyle = 'rgba(95,246,255,.75)';
  ctx.lineWidth = 2;
  ctx.shadowColor = NEON_C; ctx.shadowBlur = 12;
  rig.whiskers.forEach(wsp => {
    ctx.beginPath();
    ctx.moveTo(wsp[0].x, wsp[0].y);
    for (let i = 1; i < wsp.length; i++) ctx.lineTo(wsp[i].x, wsp[i].y);
    ctx.stroke();
  });
  ctx.restore();

  // 毛领
  const M = rig.mane;
  ctx.beginPath();
  ctx.moveTo(M.inner[0].x, M.inner[0].y);
  for (let i = 1; i < M.inner.length; i++) ctx.lineTo(M.inner[i].x, M.inner[i].y);
  for (let i = M.outer.length - 1; i >= 0; i--) ctx.lineTo(M.outer[i].x, M.outer[i].y);
  ctx.closePath();
  ctx.fillStyle = 'rgba(95,246,255,.14)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(95,246,255,.5)';
  ctx.lineWidth = 1.2;
  ctx.stroke();

  ctx.restore();
}

WORLDS[4] = {
  key: 'cyber',
  render(ctx, rig, t, lt) {
    if (!CITY) CITY = makeCity();
    cyberSky(ctx, t);
    ctx.drawImage(CITY, 0, 0);
    cyberStreet(ctx, t);

    // 倒影
    ctx.save();
    ctx.beginPath(); ctx.rect(0, 700, W, 200); ctx.clip();
    cyberDragon(ctx, rig, t, true);
    ctx.restore();
    // 水面波纹
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 18; i++) {
      const y = 706 + i * 10 + Math.sin(t * 2 + i) * 2;
      ctx.strokeStyle = 'rgba(95,246,255,.05)';
      ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
    }
    ctx.restore();

    cyberDragon(ctx, rig, t, false);

    // 前景雨
    ctx.save();
    ctx.strokeStyle = 'rgba(180,220,255,.22)';
    ctx.lineWidth = 1.4;
    for (let i = 0; i < 60; i++) {
      const x = (i * 271 + t * 620) % (W + 200) - 100;
      const y = ((i * 431 + t * 900) % (H + 160)) - 80;
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 8, y + 34); ctx.stroke();
    }
    ctx.restore();

    // 霓虹边框
    ctx.save();
    ctx.shadowColor = NEON_M; ctx.shadowBlur = 16;
    ctx.strokeStyle = 'rgba(255,63,180,.55)';
    ctx.lineWidth = 2;
    ctx.strokeRect(26, 26, W - 52, H - 52);
    ctx.shadowColor = NEON_C;
    ctx.strokeStyle = 'rgba(95,246,255,.4)';
    ctx.strokeRect(36, 36, W - 72, H - 72);
    ctx.restore();
    // 扫描线
    ctx.save();
    ctx.globalAlpha = .06;
    ctx.fillStyle = '#000';
    for (let y = 0; y < H; y += 3) ctx.fillRect(0, y, W, 1);
    ctx.restore();
  },
  edge(ctx, x, t) {
    ctx.save();
    ctx.shadowColor = NEON_C; ctx.shadowBlur = 18;
    ctx.fillStyle = 'rgba(95,246,255,.9)';
    ctx.fillRect(x - 1.5, 0, 3, H);
    ctx.shadowColor = NEON_M; ctx.shadowBlur = 24;
    ctx.fillStyle = 'rgba(255,63,180,.55)';
    ctx.fillRect(x - 8, 0, 2, H);
    ctx.fillRect(x + 6, 0, 2, H);
    ctx.restore();
  }
};
