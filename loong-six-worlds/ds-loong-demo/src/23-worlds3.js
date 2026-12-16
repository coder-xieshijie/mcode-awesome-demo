
/* ===================== 四 · 机械 ===================== */
const MC = { dark: '#10161a', steel: '#39444a', steel2: '#55646b', hi: '#9fb0b6', brass: '#c9974a', glow: '#ff9a3c', cool: '#5fd4e8' };

function gearShape(ctx, x, y, r, n, rot, fill, rim) {
  ctx.save();
  ctx.translate(x, y); ctx.rotate(rot);
  ctx.beginPath();
  for (let i = 0; i < n; i++) {
    const a0 = i / n * TAU, a1 = (i + .5) / n * TAU, a2 = (i + 1) / n * TAU;
    ctx.lineTo(Math.cos(a0) * r * .92, Math.sin(a0) * r * .92);
    ctx.lineTo(Math.cos(a0 + .04) * r * 1.06, Math.sin(a0 + .04) * r * 1.06);
    ctx.lineTo(Math.cos(a1 - .04) * r * 1.06, Math.sin(a1 - .04) * r * 1.06);
    ctx.lineTo(Math.cos(a1) * r * .92, Math.sin(a1) * r * .92);
    ctx.lineTo(Math.cos(a1 + .02) * r * .92, Math.sin(a1 + .02) * r * .92);
  }
  ctx.closePath();
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (rim) { ctx.strokeStyle = rim; ctx.lineWidth = 2; ctx.stroke(); }
  ctx.beginPath(); ctx.arc(0, 0, r * .62, 0, TAU); ctx.strokeStyle = rim || 'rgba(160,176,182,.5)'; ctx.lineWidth = 2; ctx.stroke();
  ctx.beginPath(); ctx.arc(0, 0, r * .22, 0, TAU); ctx.fillStyle = rim || '#8a9aa0'; ctx.fill();
  for (let i = 0; i < 5; i++) {
    const a = i / 5 * TAU;
    ctx.beginPath();
    ctx.moveTo(Math.cos(a) * r * .24, Math.sin(a) * r * .24);
    ctx.lineTo(Math.cos(a) * r * .6, Math.sin(a) * r * .6);
    ctx.lineWidth = r * .1; ctx.strokeStyle = 'rgba(20,26,29,.6)'; ctx.stroke();
  }
  ctx.restore();
}

function mechBg(ctx, t) {
  const g = ctx.createRadialGradient(760, 380, 80, 800, 450, 1000);
  g.addColorStop(0, '#243036');
  g.addColorStop(.45, '#151d21');
  g.addColorStop(1, '#080c0e');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);

  // 蓝图网格
  ctx.save();
  ctx.strokeStyle = 'rgba(120,190,200,.055)';
  ctx.lineWidth = 1;
  for (let x = 0; x <= W; x += 80) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke(); }
  for (let y = 0; y <= H; y += 80) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
  ctx.strokeStyle = 'rgba(120,190,200,.10)';
  for (let x = 0; x <= W; x += 400) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke(); }
  for (let y = 0; y <= H; y += 400) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
  ctx.restore();

  // 大齿轮
  gearShape(ctx, 210, 250, 168, 18, t * .16, 'rgba(60,72,78,.5)', 'rgba(120,140,146,.20)');
  gearShape(ctx, 1380, 700, 210, 20, -t * .11, 'rgba(52,64,70,.45)', 'rgba(120,140,146,.16)');
  gearShape(ctx, 1260, 170, 96, 14, t * .3, 'rgba(58,70,76,.4)', 'rgba(120,140,146,.16)');
  gearShape(ctx, 90, 760, 120, 14, -t * .22, 'rgba(54,66,72,.4)', 'rgba(120,140,146,.14)');

  // 蒸汽
  const rnd = mulberry32(41);
  ctx.save();
  ctx.filter = 'blur(12px)';
  for (let i = 0; i < 5; i++) {
    const x = 260 + i * 300, y = 760 - Math.sin(t * .3 + i) * 20;
    const rr = 130 + i * 20;
    const gr = ctx.createRadialGradient(x, y, 0, x, y, rr);
    gr.addColorStop(0, 'rgba(150,180,190,.07)');
    gr.addColorStop(1, 'rgba(150,180,190,0)');
    ctx.fillStyle = gr;
    ctx.fillRect(x - rr, y - rr, rr * 2, rr * 2);
  }
  ctx.restore();

  // 吊链
  ctx.save();
  ctx.strokeStyle = 'rgba(120,140,146,.16)';
  ctx.lineWidth = 3;
  for (let i = 0; i < 4; i++) {
    const x = 120 + i * 420;
    ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x + 6, 120); ctx.stroke();
  }
  ctx.restore();
}

function mechAntler(ctx, beam, glow) {
  taper(ctx, beam, beam[0].w, beam[beam.length - 1].w, MC.brass);
  for (let i = 1; i < beam.length; i++) {
    ctx.beginPath(); ctx.arc(beam[i].x, beam[i].y, beam[i].w * .5, 0, TAU);
    ctx.fillStyle = '#e0b874'; ctx.fill();
    ctx.beginPath(); ctx.arc(beam[i].x, beam[i].y, beam[i].w * .22, 0, TAU);
    ctx.fillStyle = '#6a4a20'; ctx.fill();
  }
}

function mechHead(ctx, rig, t) {
  const glow = .6 + .4 * Math.sin(t * 3);
  rig.antlersFar.forEach(b => mechAntler(ctx, b));
  withHead(ctx, rig, () => {
    // 齿
    ctx.fillStyle = '#c9d3d6';
    [[70, 10, 9], [54, 12, 11], [38, 14, 10]].forEach(([x, y, h]) => {
      ctx.beginPath(); ctx.moveTo(x - 3, y); ctx.lineTo(x, y + h); ctx.lineTo(x + 3, y); ctx.closePath(); ctx.fill();
    });
    jawPath(ctx);
    ctx.fillStyle = '#2c363b'; ctx.fill();
    ctx.strokeStyle = 'rgba(160,180,186,.6)'; ctx.lineWidth = 1.6; ctx.stroke();
    headPath(ctx);
    ctx.fillStyle = MC.steel; ctx.fill();
    ctx.strokeStyle = 'rgba(180,200,206,.75)'; ctx.lineWidth = 2; ctx.stroke();
    // 面板分割
    ctx.strokeStyle = 'rgba(18,24,27,.75)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(20, -22); ctx.lineTo(6, -34); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(46, -16); ctx.lineTo(34, -2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-4, -30); ctx.lineTo(-14, -12); ctx.stroke();
    // 眼
    const ex = -8, ey = -18;
    const eg = ctx.createRadialGradient(ex, ey, 0, ex, ey, 26);
    eg.addColorStop(0, 'rgba(255,220,150,' + glow + ')');
    eg.addColorStop(.35, 'rgba(255,150,50,' + (.6 * glow) + ')');
    eg.addColorStop(1, 'rgba(255,120,30,0)');
    ctx.fillStyle = eg;
    ctx.beginPath(); ctx.arc(ex, ey, 26, 0, TAU); ctx.fill();
    ctx.beginPath(); ctx.arc(ex, ey, 8, 0, TAU); ctx.fillStyle = '#ffe6b0'; ctx.fill();
    ctx.beginPath(); ctx.arc(ex, ey, 3.4, 0, TAU); ctx.fillStyle = '#4a1c00'; ctx.fill();
    // 鼻孔
    ctx.fillStyle = '#12181b';
    ctx.beginPath(); ctx.arc(82, -3, 4, 0, TAU); ctx.fill();
    // 散热孔
    ctx.strokeStyle = 'rgba(18,24,27,.8)'; ctx.lineWidth = 2;
    for (let i = 0; i < 4; i++) {
      ctx.beginPath(); ctx.moveTo(-22 + i * 8, 8); ctx.lineTo(-18 + i * 8, 22); ctx.stroke();
    }
    // 颔齿轮
    gearShape(ctx, 6, 32, 12, 9, -t * 2.4, '#39444a', '#8fa0a6');
    // 铆钉
    for (let i = 0; i < 5; i++) {
      ctx.beginPath(); ctx.arc(4 + i * 14, -26 + i * 1.2, 1.8, 0, TAU);
      ctx.fillStyle = '#d8e2e4'; ctx.fill();
    }
  });
  rig.antlers.forEach(b => mechAntler(ctx, b));
  // 缆线龙须
  rig.whiskers.forEach(wsp => {
    ctx.strokeStyle = 'rgba(20,26,29,.9)'; ctx.lineWidth = 5; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(wsp[0].x, wsp[0].y);
    for (let i = 1; i < wsp.length - 1; i++) {
      const xc = (wsp[i].x + wsp[i + 1].x) / 2, yc = (wsp[i].y + wsp[i + 1].y) / 2;
      ctx.quadraticCurveTo(wsp[i].x, wsp[i].y, xc, yc);
    }
    ctx.stroke();
    ctx.strokeStyle = 'rgba(255,150,60,.55)'; ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.moveTo(wsp[0].x, wsp[0].y);
    for (let i = 1; i < wsp.length - 1; i++) {
      const xc = (wsp[i].x + wsp[i + 1].x) / 2, yc = (wsp[i].y + wsp[i + 1].y) / 2;
      ctx.quadraticCurveTo(wsp[i].x, wsp[i].y, xc, yc);
    }
    ctx.stroke();
  });
}

function mechDragon(ctx, rig, t) {
  const nodes = rig.nodes;
  // 远侧腿
  rig.legs.forEach(l => {
    if (!l.far) return;
    taper(ctx, l.pts, 26, 12, '#222b30');
    l.toes.forEach(tp => taper(ctx, tp, 9, 1, '#2b353a'));
  });

  // 尾
  rig.tail.forEach(s => {
    taper(ctx, s.pts, s.w * .8, 1, '#2b353a');
    for (let i = 4; i < s.pts.length; i += 4) {
      ctx.beginPath(); ctx.arc(s.pts[i].x, s.pts[i].y, 3.4, 0, TAU);
      ctx.fillStyle = MC.brass; ctx.fill();
    }
  });

  // 推进翼：贴在背上向后张开
  for (const j of [4, 7]) {
    const n = nodes[j];
    const fold = .55 + .22 * Math.sin(t * 1.6 + j);
    const bx = n.x + n.nx * n.r * .55, by = n.y + n.ny * n.r * .55;
    for (let k = 0; k < 3; k++) {
      const a = .35 + k * .38 * fold;
      const dx = n.nx * Math.cos(a) - n.tx * Math.sin(a);
      const dy = n.ny * Math.cos(a) - n.ty * Math.sin(a);
      const len = 84 + k * 26;
      const ex = bx + dx * len, ey = by + dy * len;
      taper(ctx, [{ x: bx, y: by }, { x: ex, y: ey }], 17, 4, '#46545a');
      ctx.strokeStyle = 'rgba(95,212,232,.55)'; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.moveTo(bx, by); ctx.lineTo(ex, ey); ctx.stroke();
      const fl = .5 + .5 * Math.sin(t * 9 + k);
      ctx.fillStyle = 'rgba(95,212,232,' + (.14 + fl * .2) + ')';
      ctx.beginPath();
      ctx.moveTo(ex, ey);
      ctx.lineTo(ex + dx * 40 + n.tx * 6, ey + dy * 40 + n.ty * 6);
      ctx.lineTo(ex + n.tx * 10, ey + n.ty * 10);
      ctx.closePath(); ctx.fill();
    }
  }

  // 身体装甲板
  for (let j = 0; j < NSP - 1; j++) {
    const a = nodes[j], b = nodes[j + 1];
    const wob = Math.sin(t * 2.2 - j * .55) * 2.2;
    const ra = a.r + 3 + wob, rb = b.r + 3 + wob;
    const t1 = .18;
    const ax = a.x + a.tx * t1, ay = a.y + a.ty * t1;
    const bx2 = b.x - b.tx * t1, by2 = b.y - b.ty * t1;
    ctx.beginPath();
    ctx.moveTo(ax + a.nx * ra, ay + a.ny * ra);
    ctx.lineTo(bx2 + b.nx * rb, by2 + b.ny * rb);
    ctx.lineTo(bx2 - b.nx * rb * .9, by2 - b.ny * rb * .9);
    ctx.lineTo(ax - a.nx * ra * .88, ay - a.ny * ra * .88);
    ctx.closePath();
    const tone = j % 3 === 0 ? '#415056' : (j % 3 === 1 ? '#37454b' : '#4a5a61');
    ctx.fillStyle = tone;
    ctx.fill();
    // 顶部亮边
    ctx.strokeStyle = 'rgba(190,208,214,.5)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(ax + a.nx * ra, ay + a.ny * ra);
    ctx.lineTo(bx2 + b.nx * rb, by2 + b.ny * rb);
    ctx.stroke();
    // 底部暗边
    ctx.strokeStyle = 'rgba(10,14,16,.85)';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(ax - a.nx * ra * .88, ay - a.ny * ra * .88);
    ctx.lineTo(bx2 - b.nx * rb * .9, by2 - b.ny * rb * .9);
    ctx.stroke();
  }

  // 每节铆钉 + 液压杆
  for (let j = 2; j < NSP - 2; j++) {
    const p = nodes[j];
    ctx.beginPath(); ctx.arc(p.x + p.nx * p.r * .55, p.y + p.ny * p.r * .55, 2.6, 0, TAU);
    ctx.fillStyle = 'rgba(220,232,234,.7)'; ctx.fill();
    ctx.beginPath(); ctx.arc(p.x + p.nx * p.r * .55, p.y + p.ny * p.r * .55, 1, 0, TAU);
    ctx.fillStyle = '#1a2226'; ctx.fill();
  }
  for (let j = 4; j < NSP - 6; j += 5) {
    const a = nodes[j], b = nodes[j + 3];
    const ax = a.x - a.nx * a.r * .55, ay = a.y - a.ny * a.r * .55;
    const bx = b.x - b.nx * b.r * .55, by = b.y - b.ny * b.r * .55;
    ctx.strokeStyle = '#1b2327'; ctx.lineWidth = 9; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(bx, by); ctx.stroke();
    ctx.strokeStyle = MC.brass; ctx.lineWidth = 3.4;
    ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(bx, by); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,220,160,.5)'; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(bx, by); ctx.stroke();
  }

  // 脊柱
  ctx.strokeStyle = '#1c2428'; ctx.lineWidth = 11; ctx.lineCap = 'round';
  ctx.beginPath();
  for (let j = 1; j < NSP - 2; j++) {
    const p = nodes[j];
    const x = p.x + p.nx * p.r * .92, y = p.y + p.ny * p.r * .92;
    j === 1 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
  }
  ctx.stroke();
  ctx.strokeStyle = MC.brass; ctx.lineWidth = 5;
  ctx.beginPath();
  for (let j = 1; j < NSP - 2; j++) {
    const p = nodes[j];
    const x = p.x + p.nx * p.r * .92, y = p.y + p.ny * p.r * .92;
    j === 1 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
  }
  ctx.stroke();

  // 核心
  const core = nodes[13];
  const pulse = .6 + .4 * Math.sin(t * 3.4);
  const cg = ctx.createRadialGradient(core.x, core.y, 0, core.x, core.y, 70);
  cg.addColorStop(0, 'rgba(255,235,190,' + pulse + ')');
  cg.addColorStop(.3, 'rgba(255,150,52,' + (.55 * pulse) + ')');
  cg.addColorStop(1, 'rgba(255,120,20,0)');
  ctx.fillStyle = cg;
  ctx.beginPath(); ctx.arc(core.x, core.y, 70, 0, TAU); ctx.fill();
  ctx.beginPath(); ctx.arc(core.x, core.y, 13, 0, TAU);
  ctx.fillStyle = '#ffe3ae'; ctx.fill();

  // 近侧腿：液压
  rig.legs.forEach(l => {
    if (l.far) return;
    taper(ctx, l.pts, 30, 14, '#39444a');
    l.pts.forEach((p, i) => {
      ctx.beginPath(); ctx.arc(p.x, p.y, 8 - i, 0, TAU);
      ctx.fillStyle = i === 0 ? '#4d5b62' : MC.brass; ctx.fill();
    });
    l.toes.forEach(tp => {
      taper(ctx, tp, 11, 1.5, '#4a575d');
      ctx.beginPath(); ctx.arc(tp[1].x, tp[1].y, 2.6, 0, TAU);
      ctx.fillStyle = '#c9d3d6'; ctx.fill();
    });
  });

  mechHead(ctx, rig, t);

  // 火花
  const rnd = mulberry32(7);
  ctx.save();
  for (let i = 0; i < 26; i++) {
    const n = nodes[2 + (i % 30)];
    const ph = rnd() * TAU;
    const rr = 20 + rnd() * 60;
    const x = n.x + Math.cos(ph + t * 1.4) * rr;
    const y = n.y + Math.sin(ph + t * 1.4) * rr * .6;
    const a = .25 + .5 * Math.abs(Math.sin(t * 3 + i));
    ctx.fillStyle = 'rgba(255,170,80,' + a + ')';
    ctx.fillRect(x, y, 2.2, 2.2);
  }
  ctx.restore();
}

WORLDS[3] = {
  key: 'mech',
  render(ctx, rig, t, lt) {
    mechBg(ctx, t);
    mechDragon(ctx, rig, t);
    // 暗角
    const vg = ctx.createRadialGradient(CX, CY, 320, CX, CY, 1000);
    vg.addColorStop(0, 'rgba(0,0,0,0)');
    vg.addColorStop(1, 'rgba(0,0,0,.62)');
    ctx.fillStyle = vg;
    ctx.fillRect(0, 0, W, H);
    // 边框
    ctx.strokeStyle = 'rgba(150,168,174,.35)';
    ctx.lineWidth = 12;
    ctx.strokeRect(22, 22, W - 44, H - 44);
    ctx.strokeStyle = 'rgba(12,18,20,.9)';
    ctx.lineWidth = 2;
    ctx.strokeRect(30, 30, W - 60, H - 60);
    for (let x = 60; x < W - 40; x += 96) {
      ctx.beginPath(); ctx.arc(x, 28, 3.4, 0, TAU);
      ctx.fillStyle = '#9fb0b6'; ctx.fill();
      ctx.beginPath(); ctx.arc(x, H - 28, 3.4, 0, TAU); ctx.fill();
    }
  },
  edge(ctx, x, t) {
    ctx.save();
    ctx.fillStyle = '#2b363b';
    ctx.fillRect(x - 7, 0, 14, H);
    ctx.fillStyle = 'rgba(200,216,220,.7)';
    ctx.fillRect(x - 7, 0, 2, H);
    ctx.fillStyle = 'rgba(10,14,16,.9)';
    ctx.fillRect(x + 5, 0, 2, H);
    for (let y = 30; y < H; y += 60) {
      ctx.beginPath(); ctx.arc(x, y, 3.4, 0, TAU);
      ctx.fillStyle = '#c9974a'; ctx.fill();
    }
    ctx.restore();
  }
};
