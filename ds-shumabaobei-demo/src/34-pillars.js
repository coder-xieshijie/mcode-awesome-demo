/* ============================================================
   34 · 12.0–15.0 s  ——  rings burst into golden pillars, WarGreymon silhouette
   ============================================================ */
const PILLARS = (() => {
  const r = rng(1203); const a = [];
  for (let i = 0; i < 16; i++) {
    a.push({ ang: i / 16 * TAU + r() * 0.25, R: 170 + r() * 740, w: 24 + r() * 64, sp: 0.30 + r() * 0.34, ph: r() * TAU, col: r() < 0.4 ? '#ffe6a0' : '#ffb23e', top: 10 + r() * 140 });
  }
  return a;
})();

function drawGoldenPillar(ctx, x, yBase, w, h, color, alpha) {
  if (alpha <= 0.01 || w <= 0.5) return;
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  ctx.globalAlpha *= alpha;
  const top = yBase - h;
  // outer halo
  ctx.shadowColor = color; ctx.shadowBlur = 36;
  ctx.fillStyle = rgba(color, 0.24);
  ctx.fillRect(x - w * 1.5, top, w * 3, h);
  ctx.shadowBlur = 0;
  ctx.fillStyle = rgba(color, 0.62);
  ctx.fillRect(x - w * 0.5, top, w, h);
  ctx.fillStyle = 'rgba(255,247,220,0.82)';
  ctx.fillRect(x - w * 0.16, top, w * 0.32, h);
  // base pool
  ctx.beginPath(); ctx.ellipse(x, yBase, w * 1.7, w * 0.32, 0, 0, TAU); ctx.fillStyle = rgba(color, 0.36); ctx.fill();
  ctx.restore();
}

function drawPillars(ctx, t, alpha, front, cx = 950, cy = 1010) {
  for (const p of PILLARS) {
    const ang = p.ang + t * p.sp;
    const z = Math.cos(ang);
    const isFront = z < 0.18;
    if (front !== isFront) continue;
    const depth = 1 - z * 0.34;
    const x = cx + Math.sin(ang) * p.R * (0.72 + 0.28 * (1 - Math.abs(z)));
    const fw = p.w * depth * (front ? 1.25 : 1);
    const fl = 0.72 + 0.28 * Math.sin(t * 7 + p.ph);
    drawGoldenPillar(ctx, x, cy + 14 * (1 - z), fw, 1120 + p.top, p.col, alpha * (front ? 0.20 : 0.86 * fl));
  }
}

function drawSilhouetteWar(ctx, o, glow, lineP, alpha = 1) {
  if (alpha <= 0.01) return;
  ctx.save(); ctx.globalAlpha *= alpha;
  ctx.save();
  ctx.shadowColor = o.glowColor || '#ff8f24'; ctx.shadowBlur = glow * 1.25; ctx.globalAlpha *= 0.96;
  drawWarGreymon(ctx, { ...o, silhouette: true, silColor: o.glowColor || '#ff8f24' });
  ctx.restore();
  ctx.save();
  ctx.shadowColor = '#ffd47a'; ctx.shadowBlur = glow * 0.36;
  drawWarGreymon(ctx, { ...o, silhouette: true, silColor: '#ffbb4f' });
  ctx.restore();
  drawWarGreymon(ctx, { ...o, silhouette: true, silColor: '#050606' });
  if (lineP > 0.01) drawWarGreymonLineArt(ctx, o, lineP, '#ffd36b');
  ctx.restore();
}

function drawGoldenPillars(ctx, t) {
  const push = 1.0 + 0.085 * easeInOut2(seg(t, 12.0, 15.0));
  const shake = pulse(t, 12.0, 12.5, 0.08) * 16 + sstep(t, 14.3, 15.0) * 4.5 * Math.sin(t * 63);
  ctx.save();
  ctx.translate(W / 2 + Math.sin(t * 73) * shake, H / 2 + Math.cos(t * 51) * shake * 0.55);
  ctx.scale(push, push); ctx.translate(-W / 2, -H / 2);

  /* --- amber dark backdrop --- */
  const g = ctx.createRadialGradient(960, 520, 40, 960, 520, 1080);
  g.addColorStop(0, '#4a2409'); g.addColorStop(0.4, '#221006'); g.addColorStop(1, '#050201');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  // rotating rays
  ctx.save(); ctx.translate(960, 540); ctx.rotate(t * 0.10); ctx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 24; i++) {
    const a = i / 24 * TAU, w = i % 2 ? 0.05 : 0.09;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(a - w) * 1500, Math.sin(a - w) * 1500); ctx.lineTo(Math.cos(a + w) * 1500, Math.sin(a + w) * 1500); ctx.closePath();
    ctx.fillStyle = rgba('#ffb23e', i % 2 ? 0.045 : 0.025); ctx.fill();
  }
  ctx.restore();
  // great golden ring halo behind
  ctx.save(); ctx.translate(950, 520); ctx.globalCompositeOperation = 'lighter';
  ctx.rotate(-t * 0.25);
  for (const [r, w, a, dash] of [[500, 6, 0.34, null], [440, 4, 0.46, [18, 24]], [360, 5, 0.28, null]]) {
    ctx.strokeStyle = rgba('#ffd37a', a); ctx.lineWidth = w; if (dash) ctx.setLineDash(dash);
    ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.stroke(); ctx.setLineDash([]);
  }
  ctx.rotate(t * 0.45); ctx.strokeStyle = rgba('#ffe6ab', 0.4); ctx.lineWidth = 3.5;
  for (let i = 0; i < 36; i++) { const a = i / 36 * TAU, r0 = 462, r1 = i % 3 === 0 ? 492 : 478; ctx.beginPath(); ctx.moveTo(Math.cos(a) * r0, Math.sin(a) * r0); ctx.lineTo(Math.cos(a) * r1, Math.sin(a) * r1); ctx.stroke(); }
  ctx.restore();

  // residual green data rain (fainter, golden overlay)
  ctx.save(); ctx.globalAlpha = 0.5; drawDataRain(ctx, t, { speed: 2.4, alpha: 0.55, front: false, color: '#ffd56b' }); ctx.restore();

  // floor portal golden
  ctx.save(); ctx.translate(950, 1010); ctx.globalCompositeOperation = 'lighter';
  for (const [rx, ry, a, lw] of [[640, 92, 0.3, 5], [480, 66, 0.42, 4.5], [310, 42, 0.5, 4]]) {
    ctx.strokeStyle = rgba('#ffd37a', a); ctx.lineWidth = lw; ctx.beginPath(); ctx.ellipse(0, 0, rx, ry, 0, 0, TAU); ctx.stroke();
  }
  ctx.restore();

  /* --- burst at 12.0 --- */
  const burst = seg(t, 12.0, 12.75);
  if (burst < 1) {
    const b = 1 - burst;
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    // flat star rays
    ctx.save(); ctx.translate(950, 540); ctx.rotate(t * 0.5);
    for (let i = 0; i < 20; i++) {
      const a = i / 20 * TAU, len = (420 + 700 * easeOut3(burst)) * (i % 2 ? 0.7 : 1);
      ctx.beginPath(); ctx.moveTo(Math.cos(a - 0.035) * 120, Math.sin(a - 0.035) * 120); ctx.lineTo(Math.cos(a) * len, Math.sin(a) * len); ctx.lineTo(Math.cos(a + 0.035) * 120, Math.sin(a + 0.035) * 120); ctx.closePath();
      ctx.fillStyle = rgba('#ffe6a8', 0.55 * b); ctx.fill();
    }
    ctx.restore();
    // expanding shockwaves
    for (let i = 0; i < 3; i++) {
      const k = clamp(burst * 1.3 - i * 0.14);
      if (k <= 0) continue;
      ctx.strokeStyle = rgba(i === 1 ? '#fff2cd' : '#ffc35c', (1 - k) * 0.85); ctx.lineWidth = 20 * (1 - k) + 3;
      ctx.beginPath(); ctx.ellipse(950, 560, 120 + 1000 * easeOut3(k), 90 + 760 * easeOut3(k), 0, 0, TAU); ctx.stroke();
    }
    // flying ring shards
    const r = rng(303);
    for (let i = 0; i < 46; i++) {
      const a = r() * TAU, sp = 0.55 + r() * 0.65, len = 50 + r() * 130;
      const d0 = 160 + 900 * easeOut3(burst) * sp, d1 = d0 + len * (1 - burst * 0.4);
      ctx.strokeStyle = rgba(i % 3 ? '#ffc35c' : '#fff3d0', (1 - burst) * 0.9); ctx.lineWidth = 5 + r() * 9; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(950 + Math.cos(a) * d0, 560 + Math.sin(a) * d0 * 0.82); ctx.lineTo(950 + Math.cos(a) * d1, 560 + Math.sin(a) * d1 * 0.82); ctx.stroke();
    }
    ctx.restore();
  }

  /* --- back pillars --- */
  const pillarA = 0.25 + 0.75 * sstep(t, 12.0, 12.35) + 0.25 * sstep(t, 14.3, 15.0);
  drawPillars(ctx, t, pillarA, false, 950, 1012);

  // central shaft behind character
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  const lateCharge = sstep(t, 14.15, 15.0);
  const cg = ctx.createLinearGradient(0, 0, 0, H);
  cg.addColorStop(0, 'rgba(255,210,110,0)'); cg.addColorStop(0.35, 'rgba(255,196,92,' + (0.14 + 0.22 * lateCharge) + ')'); cg.addColorStop(0.8, 'rgba(255,226,160,' + (0.2 + 0.26 * lateCharge) + ')'); cg.addColorStop(1, 'rgba(255,190,80,0)');
  ctx.fillStyle = cg; ctx.fillRect(950 - 120 - 80 * lateCharge, 0, 240 + 160 * lateCharge, H);
  ctx.restore();

  /* --- WarGreymon silhouette --- */
  const emerge = easeOut3(seg(t, 12.08, 12.95));
  const scale = lerp(0.84, 0.93, emerge) + 0.015 * easeInOut2(seg(t, 13.0, 15.0));
  const sy = lerp(0.74, 1.0, emerge);
  const o = {
    turn: lerp(-0.24, 0.10, easeInOut2(seg(t, 12.0, 15.0))),
    persp: lerp(0.12, 0.17, seg(t, 12.0, 15.0)) + lateCharge * 0.03,
    roar: 0, armFlex: 0.12 + 0.22 * easeInOut2(seg(t, 12.8, 14.6)) + 0.18 * lateCharge,
    headDown: 0.10 * (1 - emerge) - 0.04 * sstep(t, 14.0, 14.7),
    bob: Math.sin(t * 2.6) * 4 - 14 * lateCharge
  };
  const tremble = Math.sin(t * 67) * lateCharge * 3.2;
  const lineP = sstep(t, 12.42, 14.72);
  const charBaseX = 946 + tremble, charBaseY = 1006;
  // ground shadow / glow ring under feet
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  ctx.strokeStyle = rgba('#ffd47a', 0.55 + 0.3 * lateCharge); ctx.lineWidth = 8; ctx.shadowColor = '#ffb23e'; ctx.shadowBlur = 26;
  ctx.beginPath(); ctx.ellipse(charBaseX, 1030, 210 + 50 * lateCharge + 10 * Math.sin(t * 6), 36 + 8 * lateCharge, 0, 0, TAU); ctx.stroke();
  ctx.restore();

  ctx.save();
  ctx.translate(charBaseX, charBaseY);
  ctx.scale(scale, scale * sy);
  // silhouette passes are drawn in rig-local coords (y up negative); translate to ground: feet at +36
  ctx.translate(0, 0);
  drawSilhouetteWar(ctx, o, 74 + 26 * lateCharge + 10 * Math.sin(t * 5.3), lineP, sstep(t, 12.05, 12.4));
  ctx.restore();

  // rising golden motes
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 60; i++) {
    const sp = 0.24 + hash(i * 3.7) * 0.35;
    const cyc = fract(hash(i * 7.1) + t * sp);
    const x = 120 + hash(i * 2.9) * 1680 + Math.sin(t * 2 + i) * 26;
    const y = 1040 - cyc * 1100;
    const a = Math.sin(cyc * Math.PI) * (0.5 + 0.3 * lateCharge);
    ctx.fillStyle = rgba(i % 3 === 0 ? '#fff4d2' : '#ffc35c', a);
    ctx.shadowColor = '#ffb23e'; ctx.shadowBlur = 14;
    ctx.beginPath(); ctx.arc(x, y, 3 + hash(i * 5.1) * 5.5, 0, TAU); ctx.fill();
  }
  ctx.restore();

  /* --- front pillars (low alpha, framing) --- */
  drawPillars(ctx, t, 0.8, true, 950, 1024);

  /* --- late charge: convergence streaks & huge vertical column --- */
  if (lateCharge > 0.02) {
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    const k = seg(t, 14.05, 14.98);
    // inward streaks
    for (let i = 0; i < 18; i++) {
      const a = i / 18 * TAU + t * 0.8, r0 = lerp(760, 240, fract(k * 1.15 + i * 0.13)), r1 = r0 - 120 - 100 * lateCharge;
      ctx.strokeStyle = rgba('#ffe4a6', 0.42 * lateCharge); ctx.lineWidth = 5; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(950 + Math.cos(a) * r0, 560 + Math.sin(a) * r0 * 0.86); ctx.lineTo(950 + Math.cos(a) * r1, 560 + Math.sin(a) * r1 * 0.86); ctx.stroke();
    }
    // rising white-gold column
    const cw = 40 + 200 * k;
    const colG = ctx.createLinearGradient(0, 80, 0, H);
    colG.addColorStop(0, 'rgba(255,244,214,0)'); colG.addColorStop(0.35, rgba('#fff0c4', 0.42 * k)); colG.addColorStop(0.85, rgba('#fffbe9', 0.62 * k)); colG.addColorStop(1, 'rgba(255,220,130,0)');
    ctx.fillStyle = colG; ctx.fillRect(946 - cw / 2, 0, cw, H);
    ctx.fillStyle = rgba('#fff8e4', 0.5 * k); ctx.fillRect(946 - cw * 0.12, 0, cw * 0.24, H);
    ctx.restore();
  }

  // foreground golden rain
  drawDataRain(ctx, t, { speed: 2.7, alpha: 0.45, front: true, color: '#ffd56b' });
  ctx.restore(); // camera

  // entry flash from metal scene
  const inF = 1 - sstep(t, 12.0, 12.34);
  if (inF > 0.002) {
    ctx.save(); ctx.fillStyle = 'rgba(255,250,235,' + inF + ')'; ctx.fillRect(0, 0, W, H);
    ctx.globalCompositeOperation = 'lighter';
    const rr = 260 + 1150 * easeOut3(seg(t, 12.0, 12.5));
    ctx.strokeStyle = rgba('#ffe2a0', inF * 0.9); ctx.lineWidth = 28; ctx.beginPath(); ctx.arc(950, 560, rr, 0, TAU); ctx.stroke();
    ctx.restore();
  }

  // narration subtitle (voice part A: 亚古兽，究极进化——)
  const subA = sstep(t, 12.5, 12.72) * (1 - sstep(t, 14.86, 15.0));
  if (subA > 0.01) {
    ctx.save(); ctx.globalAlpha = subA;
    drawText(ctx, '亚古兽，究极进化——', W / 2, H - 86, {
      font: '800 56px "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", sans-serif',
      fill: '#fff8e8', stroke: '#120c07', lw: 11, spacing: 5, shadow: { color: 'rgba(0,0,0,0.75)', blur: 16, y: 4 }
    });
    ctx.restore();
  }

  // exit flash to WarGreymon reveal
  const outF = sstep(t, 14.84, 15.0);
  if (outF > 0.002) {
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    const fg = ctx.createRadialGradient(946, 560, 20, 946, 560, 320 + 1000 * outF);
    fg.addColorStop(0, 'rgba(255,252,240,' + outF + ')'); fg.addColorStop(0.5, 'rgba(255,224,140,' + outF * 0.92 + ')'); fg.addColorStop(1, 'rgba(255,180,60,0)');
    ctx.fillStyle = fg; ctx.fillRect(0, 0, W, H);
    ctx.restore();
  }
}
