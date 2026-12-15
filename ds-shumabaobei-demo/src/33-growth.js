/* ============================================================
   33 · 6–9 s Greymon silhouette growth  &  9–12 s MetalGreymon wireframes
   ============================================================ */
function drawSilhouetteGreymon(ctx, x, y, scale, o, glow = 70) {
  const opt = { ...o };
  ctx.save();
  ctx.translate(x, y);
  if (opt.rot) ctx.rotate(opt.rot);
  ctx.scale(scale, opt.sy || scale);
  ctx.save();
  ctx.shadowColor = opt.glowColor || '#ff861c'; ctx.shadowBlur = glow * 1.35; ctx.globalAlpha *= 0.96;
  drawGreymonRig(ctx, { ...opt, fill: opt.glowColor || '#ff861c' });
  ctx.restore();
  ctx.save();
  ctx.shadowColor = '#ffcf70'; ctx.shadowBlur = glow * 0.38;
  drawGreymonRig(ctx, { ...opt, fill: '#ffb445' });
  ctx.restore();
  drawGreymonRig(ctx, { ...opt, fill: '#050606' });
  if (opt.eyeAlpha) drawGreymonEye(ctx, opt);
  if (opt.detailAlpha) drawGreymonDetails(ctx, opt, opt.detailColor || '#ffcc7c', opt.detailAlpha);
  ctx.restore();
}

function drawSilhouetteAgumon(ctx, x, y, sx, sy, rot, o, glow = 54) {
  ctx.save();
  ctx.translate(x, y); ctx.rotate(rot); ctx.scale(sx, sy);
  ctx.save(); ctx.shadowColor = '#ff861c'; ctx.shadowBlur = glow * 1.3; ctx.globalAlpha *= 0.95;
  drawAgumon(ctx, { ...o, silhouette: true, silColor: '#ff861c' });
  ctx.restore();
  ctx.save(); ctx.shadowColor = '#ffd178'; ctx.shadowBlur = glow * 0.4;
  drawAgumon(ctx, { ...o, silhouette: true, silColor: '#ffb347' });
  ctx.restore();
  drawAgumon(ctx, { ...o, silhouette: true, silColor: '#040606' });
  // glowing eye slits
  const ea = o.eyeAlpha === undefined ? 1 : o.eyeAlpha;
  if (ea > 0.01) {
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha *= ea; ctx.shadowColor = '#ff9f33'; ctx.shadowBlur = 22;
    for (const [ex, ey, w, dir] of [[-52, -379, 28, 1], [58, -382, 27, -1]]) {
      trace(ctx, [[ex - w, ey + 6 * dir], [ex - 2, ey - 8], [ex + w, ey - 10 * dir], [ex + w - 6, ey + 6], [ex - 6, ey + 12]], true, true);
      ctx.fillStyle = '#ffd06b'; ctx.fill(); ctx.fill();
      trace(ctx, [[ex - w * 0.5, ey + 1], [ex + 2, ey - 4], [ex + w * 0.4, ey - 2], [ex, ey + 4]], true, true);
      ctx.fillStyle = '#fff6db'; ctx.fill();
    }
    ctx.restore();
  }
  ctx.restore();
}

function lightningBolt(ctx, x0, y0, x1, y1, seed, amp, color, lw = 4, alpha = 0.8) {
  const r = rng(seed);
  const pts = [[x0, y0]];
  const n = 7;
  const dx = x1 - x0, dy = y1 - y0, len = Math.hypot(dx, dy) || 1, nx = -dy / len, ny = dx / len;
  for (let i = 1; i < n; i++) {
    const k = i / n, off = (r() - 0.5) * amp * Math.sin(k * Math.PI);
    pts.push([x0 + dx * k + nx * off, y0 + dy * k + ny * off]);
  }
  pts.push([x1, y1]);
  glowStroke(ctx, pts, color, lw, 18, { alpha, smooth: false, core: '#fff8dc' });
}

/* ---------------- 6.0 – 9.0 : Agumon silhouette → Greymon silhouette ---------------- */
function drawGreymonSilhouette(ctx, t) {
  const u = t - 6.0;
  const push = 1.0 + 0.075 * easeInOut2(seg(t, 6.0, 9.0));
  const shake = (pulse(t, 6.72, 7.12, 0.08) * 12 + sstep(t, 8.3, 9.0) * 3.5) * (0.6 + 0.4 * Math.sin(t * 60));
  ctx.save();
  ctx.translate(W / 2 + Math.sin(t * 77) * shake, H / 2 + Math.cos(t * 53) * shake * 0.5);
  ctx.scale(push, push); ctx.translate(-W / 2, -H / 2);

  drawEvoBackdrop(ctx, t, {
    cx: 930, cy: 480, inCol: '#103c31', midCol: '#041613', outCol: '#010403',
    accent: '#67ffb0', rainSpeed: 1.45 + 0.75 * seg(t, 6, 9), rainAlpha: 0.95, beamPhase: 1.2 + t * 0.08
  });
  // darkening vignette band so glow pops
  ctx.fillStyle = 'rgba(1,5,4,0.20)'; ctx.fillRect(0, 0, W, H);

  const speedMul = 1.35 + 2.7 * easeIn2(seg(t, 6.0, 9.0)) + 1.1 * pulse(t, 8.35, 9.0, 0.12);
  const cx = 930, cy = 548;
  const rings = spaceRings(cx, cy, 470, 0.88, 1.1);
  // extra fast inner ring
  rings.push({ cx, cy, R: 300, tx: 1.42, tz: 0.4, spin: 0.3, speed: 2.6, dir: 1, phase: 0.9, color: '#ffd98a', w: 7, dashes: 4, arc: 0.3, sparks: 5, alpha: 0.8 });
  for (const r of rings) drawOrbitRing(ctx, r, t, 'back', speedMul);

  // central column glow
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  const bg = ctx.createRadialGradient(cx, 590, 30, cx, 590, 520);
  bg.addColorStop(0, 'rgba(255,170,60,0.20)'); bg.addColorStop(0.5, 'rgba(255,140,40,0.09)'); bg.addColorStop(1, 'rgba(255,130,30,0)');
  ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = 'rgba(190,255,220,0.05)'; ctx.fillRect(cx - 70, 0, 140, H);
  ctx.restore();

  /* phase A: Agumon black silhouette, stretching (6.0 – 6.92) */
  const aOut = 1 - sstep(t, 6.78, 6.94);
  if (aOut > 0.01) {
    const stretch = easeInOut2(seg(t, 6.1, 6.84));
    const sx = lerp(1.2, 1.06, stretch), sy = lerp(1.2, 1.62, stretch);
    const bob = Math.sin(t * 5) * 6 * (1 - stretch);
    ctx.save(); ctx.globalAlpha = aOut;
    drawSilhouetteAgumon(ctx, 952, 830 + stretch * 46 + bob, sx, sy, -0.04 + stretch * 0.03, {
      arm: 0.65, mouth: 0.4 + stretch * 0.2, eyeAlpha: 0.7 + stretch * 0.3
    }, 58 + stretch * 28);
    ctx.restore();
    // horizontal scan flash lines across Agumon
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 3; i++) {
      const sy2 = 620 + fract(t * 1.4 + i * 0.33) * 340;
      ctx.strokeStyle = rgba('#e8ffe9', 0.5 * aOut); ctx.lineWidth = 5;
      ctx.beginPath(); ctx.moveTo(690 - 50 * Math.sin(t * 9 + i), sy2); ctx.lineTo(1250 + 40 * Math.cos(t * 7 + i), sy2 + 12); ctx.stroke();
    }
    ctx.restore();
  }

  /* topology switch flash (6.82 – 7.08) */
  const sw = pulse(t, 6.8, 7.16, 0.12);
  if (sw > 0.01) {
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    const g = ctx.createRadialGradient(cx + 40, 560, 10, cx + 40, 560, 280 + 620 * sw);
    g.addColorStop(0, 'rgba(255,252,236,' + 0.95 * sw + ')'); g.addColorStop(0.4, 'rgba(255,214,120,' + 0.55 * sw + ')'); g.addColorStop(1, 'rgba(255,170,60,0)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    // vertical slash
    ctx.fillStyle = rgba('#fff4d2', 0.7 * sw);
    const swx = cx + 30 + (seg(t, 6.8, 7.04) - 0.5) * 300;
    ctx.beginPath(); ctx.moveTo(swx - 26, 0); ctx.lineTo(swx + 26, 0); ctx.lineTo(swx - 10 + 60, H); ctx.lineTo(swx - 62 + 60, H); ctx.fill();
    ctx.restore();
  }

  /* phase B: Greymon silhouette emerges (6.84 – 9.0) */
  if (t > 6.84) {
    const em = easeOut3(seg(t, 6.86, 7.82));
    const grow = seg(t, 6.9, 9.0);
    const scale = lerp(0.66, 0.99, em) + 0.025 * easeOut2(seg(t, 8.3, 9.0));
    const sy = lerp(0.68, 1.0, em) + 0.012 * Math.sin(t * 3);
    const tailGrow = easeOut3(seg(t, 6.95, 8.2));
    const jaw = (0.08 + 0.55 * easeOut3(seg(t, 7.25, 8.25))) * (1 + 0.12 * Math.sin(t * 5.2));
    const tremble = Math.sin(t * 57) * (0.8 + 2.2 * sstep(t, 8.2, 9.0));
    // shockwave dust ring when Greymon lands in silhouette
    const ringPop = seg(t, 7.02, 7.8);
    if (ringPop > 0 && ringPop < 1) {
      ctx.save(); ctx.globalCompositeOperation = 'lighter';
      ctx.strokeStyle = rgba('#ffd47e', (1 - ringPop) * 0.75); ctx.lineWidth = 16 * (1 - ringPop) + 2;
      ctx.beginPath(); ctx.ellipse(930, 982, 120 + 620 * easeOut3(ringPop), 26 + 130 * easeOut3(ringPop), 0, 0, TAU); ctx.stroke();
      ctx.restore();
    }
    ctx.save(); ctx.globalAlpha = sstep(t, 6.84, 7.0);
    drawSilhouetteGreymon(ctx, 892 + tremble, 992, scale, {
      sy, tailGrow, jaw, rot: -0.02, eyeAlpha: 0.45 + 0.55 * easeOut2(seg(t, 7.5, 8.3)),
      metal: false, wingGrow: 0, armGrow: 0, chestGrow: 0
    }, 72 + 22 * sstep(t, 8.2, 9.0));
    ctx.restore();
  }

  for (const r of rings) drawOrbitRing(ctx, r, t, 'front', speedMul);

  // energy arcs & embers around the silhouette
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  const arcA = 0.35 + 0.5 * sstep(t, 7.1, 8.5);
  for (let i = 0; i < 4; i++) {
    const ph = fract(t * (0.7 + i * 0.13) + i * 0.27);
    if (ph > 0.72) continue;
    const side = i % 2 ? 1 : -1;
    const bx = 930 + side * (330 + hash(i * 3.1 + Math.floor(t * 6)) * 150);
    const by = 380 + hash(i * 9.4 + Math.floor(t * 6) * 2.3) * 460;
    lightningBolt(ctx, bx, by, bx - side * (90 + hash(i + Math.floor(t * 7)) * 150), by + (hash(i * 1.7 + Math.floor(t * 5)) - .5) * 230,
      Math.floor(t * 12) * 31 + i * 9, 90, i % 2 ? '#fff1c8' : '#ffb347', 4.5, 0.85 * Math.sin(ph / 0.72 * Math.PI) * arcA);
  }
  for (let i = 0; i < 34; i++) {
    const cyc = fract(hash(i * 4.7) + t * (0.16 + hash(i) * 0.26));
    const x = 240 + hash(i * 2.3) * 1440 + Math.sin(t * 2 + i) * 30;
    const y = 1000 - cyc * 880;
    const a = Math.sin(cyc * Math.PI) * 0.55;
    ctx.fillStyle = rgba(i % 2 ? '#ffc562' : '#8fffc4', a); ctx.shadowColor = i % 2 ? '#ff9a2b' : '#6cffb2'; ctx.shadowBlur = 14;
    ctx.beginPath(); ctx.arc(x, y, 3 + hash(i * 5.5) * 5, 0, TAU); ctx.fill();
  }
  ctx.restore();

  // foreground rain
  drawDataRain(ctx, t, { speed: 1.7 + 0.8 * seg(t, 6, 9), alpha: 0.7, front: true, color: '#6dffb4' });
  ctx.restore();

  // entry flash from prior scene
  const inF = 1 - sstep(t, 6.0, 6.24);
  if (inF > 0.002) { ctx.save(); ctx.fillStyle = 'rgba(238,255,240,' + inF * 0.95 + ')'; ctx.fillRect(0, 0, W, H); ctx.restore(); }
  // exit flash into metal scene
  const outF = sstep(t, 8.9, 9.0);
  if (outF > 0.002) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = 'rgba(255,244,214,' + outF * 0.92 + ')'; ctx.fillRect(0, 0, W, H); ctx.restore(); }
}

/* ---------------- 9.0 – 12.0 : MetalGreymon silhouette + machine wireframes ---------------- */
function drawGear(ctx, x, y, r, teeth, rot, color, alpha, lw = 5, lwFill = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha *= alpha;
  ctx.strokeStyle = color; ctx.lineWidth = lw; ctx.lineJoin = 'round';
  const n = teeth * 4;
  ctx.beginPath();
  for (let i = 0; i <= n; i++) {
    const a = i / n * TAU;
    const tooth = (i % 4 === 1 || i % 4 === 2);
    const rr = r * (tooth ? 1.14 : 0.94);
    const px = Math.cos(a) * rr, py = Math.sin(a) * rr;
    if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
  }
  ctx.closePath(); ctx.stroke();
  if (lwFill) { ctx.fillStyle = rgba(color, 0.10); ctx.fill(); }
  ctx.beginPath(); ctx.arc(0, 0, r * 0.66, 0, TAU); ctx.stroke();
  ctx.beginPath(); ctx.arc(0, 0, r * 0.24, 0, TAU); ctx.stroke();
  for (let i = 0; i < 6; i++) {
    const a = i / 6 * TAU;
    ctx.beginPath(); ctx.moveTo(Math.cos(a) * r * 0.24, Math.sin(a) * r * 0.24); ctx.lineTo(Math.cos(a) * r * 0.66, Math.sin(a) * r * 0.66); ctx.stroke();
  }
  ctx.restore();
}

/* blueprint panel: 0..1 reveal clip + corner brackets + scanline */
function blueprintPanel(ctx, x, y, w, h, p, title, sub, color, drawFn) {
  if (p <= 0.01) return;
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  const hh = h * easeOut2(p);
  ctx.save();
  ctx.beginPath(); ctx.rect(x, y, w, hh); ctx.clip();
  ctx.fillStyle = rgba(color, 0.045); ctx.fillRect(x, y, w, h);
  // grid
  ctx.strokeStyle = rgba(color, 0.12); ctx.lineWidth = 1.5;
  for (let gx = x + 20; gx < x + w; gx += 24) { ctx.beginPath(); ctx.moveTo(gx, y); ctx.lineTo(gx, y + h); ctx.stroke(); }
  for (let gy = y + 20; gy < y + h; gy += 24) { ctx.beginPath(); ctx.moveTo(x, gy); ctx.lineTo(x + w, gy); ctx.stroke(); }
  drawFn(ctx, x, y, w, h);
  // scan line
  const sy = y + fract(p * 3.0) * h;
  ctx.strokeStyle = rgba('#ffffff', 0.45); ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x, sy); ctx.lineTo(x + w, sy); ctx.stroke();
  ctx.restore();
  // frame + brackets
  ctx.strokeStyle = rgba(color, 0.85); ctx.lineWidth = 3.5;
  ctx.strokeRect(x, y, w, h);
  const b = 22;
  ctx.lineWidth = 7; ctx.strokeStyle = color;
  for (const [cx0, cy0, sx, sy] of [[x, y, 1, 1], [x + w, y, -1, 1], [x, y + h, 1, -1], [x + w, y + h, -1, -1]]) {
    ctx.beginPath(); ctx.moveTo(cx0 + sx * b, cy0); ctx.lineTo(cx0, cy0); ctx.lineTo(cx0, cy0 + sy * b); ctx.stroke();
  }
  // labels
  ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic'; ctx.fillStyle = rgba(color, 0.95);
  ctx.font = '700 19px "Avenir Next Condensed", "Arial Narrow", sans-serif';
  if ('letterSpacing' in ctx) ctx.letterSpacing = '2px';
  ctx.fillText(title, x + 16, y - 12);
  ctx.font = '600 14px "SF Mono", "Menlo", monospace';
  ctx.fillStyle = rgba(color, 0.65);
  ctx.fillText(sub, x + 16, y + h + 22);
  ctx.restore();
}

function drawMetalGreymonScene(ctx, t) {
  const push = 1.0 + 0.08 * easeInOut2(seg(t, 9.0, 12.0));
  const shake = sstep(t, 11.4, 12.0) * 5 * Math.sin(t * 68) + pulse(t, 9.05, 9.35, 0.08) * 8;
  ctx.save();
  ctx.translate(W / 2 + Math.sin(t * 71) * shake, H / 2 + Math.cos(t * 49) * shake * 0.5);
  ctx.scale(push, push); ctx.translate(-W / 2, -H / 2);

  drawEvoBackdrop(ctx, t, {
    cx: 930, cy: 470, inCol: '#153f42', midCol: '#071a1c', outCol: '#010505',
    accent: '#6fffd2', rainSpeed: 1.85 + 0.5 * seg(t, 9, 12), rainAlpha: 0.8, beamPhase: 2.1 + t * 0.09
  });
  // warm amber side wash
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  const wg = ctx.createLinearGradient(0, 0, W, 0);
  wg.addColorStop(0, 'rgba(255,138,40,0.13)'); wg.addColorStop(0.45, 'rgba(255,138,40,0)'); wg.addColorStop(0.75, 'rgba(80,210,255,0.05)'); wg.addColorStop(1, 'rgba(80,210,255,0.13)');
  ctx.fillStyle = wg; ctx.fillRect(0, 0, W, H);
  ctx.restore();

  const wf = sstep(t, 9.08, 10.7);           // wireframe master reveal
  const wf2 = sstep(t, 9.5, 11.35);
  const late = sstep(t, 11.3, 12.0);

  /* --- blueprint HUD geometry behind everything --- */
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  const hudCol = '#8fe9ff';
  // background blueprint grid circle
  ctx.save(); ctx.translate(930, 505);
  ctx.strokeStyle = rgba(hudCol, 0.16 * wf); ctx.lineWidth = 2.5;
  for (let i = -8; i <= 8; i++) { ctx.beginPath(); ctx.moveTo(-880, i * 62); ctx.lineTo(880, i * 62); ctx.stroke(); }
  for (let i = -13; i <= 13; i++) { ctx.beginPath(); ctx.moveTo(i * 68, -560); ctx.lineTo(i * 68, 560); ctx.stroke(); }
  ctx.strokeStyle = rgba(hudCol, 0.55 * wf); ctx.lineWidth = 5;
  for (const [r, sp] of [[410, 0.15], [452, -0.1]]) {
    ctx.save(); ctx.rotate(t * sp); ctx.setLineDash([60, 22, 12, 22]);
    ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.stroke(); ctx.restore();
  }
  ctx.setLineDash([]);
  ctx.lineWidth = 3.5; ctx.strokeStyle = rgba(hudCol, 0.5 * wf);
  for (let i = 0; i < 36; i++) {
    const a = i / 36 * TAU, r0 = 420, r1 = i % 3 === 0 ? 448 : 436;
    ctx.beginPath(); ctx.moveTo(Math.cos(a) * r0, Math.sin(a) * r0); ctx.lineTo(Math.cos(a) * r1, Math.sin(a) * r1); ctx.stroke();
  }
  // crosshairs
  ctx.lineWidth = 2.5; ctx.strokeStyle = rgba(hudCol, 0.35 * wf);
  ctx.beginPath(); ctx.moveTo(-520, 0); ctx.lineTo(-470, 0); ctx.moveTo(470, 0); ctx.lineTo(520, 0); ctx.moveTo(0, -470); ctx.lineTo(0, -430); ctx.stroke();
  ctx.restore();
  // gears
  drawGear(ctx, 332, 256, 130, 12, t * 0.65, hudCol, 0.58 * wf, 5, 1);
  drawGear(ctx, 1600, 706, 150, 14, -t * 0.5, '#ffca7a', 0.5 * wf2, 5, 1);
  drawGear(ctx, 1566, 242, 86, 10, t * 0.85, hudCol, 0.56 * wf2, 4, 1);
  drawGear(ctx, 234, 834, 72, 9, t * 0.8, '#ffca7a', 0.42 * wf2, 4, 0);
  ctx.restore();

  // wireframe panels
  const pA = sstep(t, 9.12, 9.95), pB = sstep(t, 9.55, 10.45), pC = sstep(t, 10.05, 10.95);
  blueprintPanel(ctx, 64, 420, 300, 260, pA, 'TRIDENT ARM', 'MG-03 / CLAW ASSEMBLY', '#8fe9ff', (c, x, y, w, h) => {
    c.save(); c.translate(x + w * 0.12, y + h * 0.52); c.strokeStyle = '#bdf4ff'; c.lineWidth = 4; c.lineJoin = 'round';
    // shoulder
    c.strokeRect(0, -34, 50, 62); c.beginPath(); c.arc(25, -3, 14, 0, TAU); c.stroke();
    // upper arm
    c.beginPath(); c.moveTo(50, -28); c.lineTo(120, -52); c.lineTo(150, -10); c.lineTo(124, 36); c.lineTo(50, 24); c.closePath(); c.stroke();
    // forearm
    c.beginPath(); c.moveTo(132, -52); c.lineTo(205, -36); c.lineTo(224, 10); c.lineTo(172, 52); c.lineTo(124, 32); c.closePath(); c.stroke();
    // 3 claws
    for (const [ex, ey] of [[252, -74], [270, -6], [236, 68]]) {
      c.beginPath(); c.moveTo(200 + (ex > 240 ? 14 : 0), -16 + (ey > 30 ? 28 : 0)); c.quadraticCurveTo(226, (ey - 16) * 0.35, ex, ey); c.lineTo(ex - 16, ey + (ey > 20 ? -8 : 12)); c.quadraticCurveTo(212, -4, 188, 6); c.stroke();
    }
    // joints & hatch
    c.beginPath(); c.arc(138, -6, 13, 0, TAU); c.stroke();
    c.beginPath(); c.moveTo(158, -42); c.lineTo(198, -30); c.moveTo(156, 34); c.lineTo(190, 24); c.stroke();
    c.font = '600 12px "SF Mono", monospace'; c.fillStyle = '#bdf4ff';
    c.fillText('A1', 14, -42); c.fillText('B2', 148, -64); c.fillText('C3', 236, -86);
    // dimension line
    c.strokeStyle = 'rgba(143,233,255,0.5)'; c.lineWidth = 2;
    c.beginPath(); c.moveTo(0, 94); c.lineTo(248, 94); c.moveTo(0, 86); c.lineTo(0, 102); c.moveTo(248, 86); c.lineTo(248, 102); c.stroke();
    c.restore();
  });
  blueprintPanel(ctx, 1548, 380, 304, 260, pB, 'GIGA DESTROYER', 'CHEST HATCH / MISSILE x2', '#8fe9ff', (c, x, y, w, h) => {
    c.save(); c.translate(x + 16, y + 20); c.strokeStyle = '#bdf4ff'; c.lineWidth = 4; c.lineJoin = 'round';
    c.beginPath(); c.moveTo(0, 44); c.lineTo(44, 0); c.lineTo(228, 0); c.lineTo(272, 44); c.lineTo(272, 176); c.lineTo(0, 176); c.closePath(); c.stroke();
    for (const oy of [34, 104]) {
      c.beginPath(); c.moveTo(44, oy + 22); c.lineTo(44, oy + 84); c.lineTo(86, oy + 62); c.lineTo(86, oy + 22); c.closePath(); c.stroke();
      c.beginPath(); c.moveTo(42, oy + 22); c.quadraticCurveTo(66, oy - 18, 104, oy - 10); c.lineTo(114, oy + 44); c.lineTo(86, oy + 22); c.closePath(); c.stroke();
      c.beginPath(); c.moveTo(120, oy + 64); c.lineTo(250, oy + 64); c.stroke();
    }
    c.beginPath(); c.arc(232, 112, 20, 0, TAU); c.stroke();
    c.font = '600 12px "SF Mono", monospace'; c.fillStyle = '#bdf4ff';
    c.fillText('01 / 02', 16, 92); c.fillText('M-2', 226, 150);
    c.restore();
  });
  blueprintPanel(ctx, 70, 156, 258, 168, pC, 'WING FRAME', 'TATTERED / TITANIUM', '#ffca7a', (c, x, y, w, h) => {
    c.save(); c.translate(x + 22, y + 88); c.strokeStyle = '#ffe1af'; c.lineWidth = 4; c.lineJoin = 'round';
    c.beginPath(); c.moveTo(0, 0); c.lineTo(24, -48); c.lineTo(84, -64); c.lineTo(134, -46); c.lineTo(210, -60); c.lineTo(164, -22); c.lineTo(190, 4); c.lineTo(120, 4); c.lineTo(140, 36); c.lineTo(78, 16); c.lineTo(40, 40); c.lineTo(24, 16); c.closePath(); c.stroke();
    for (const [tx, ty] of [[24, -48], [84, -64], [134, -46], [210, -60]]) { c.beginPath(); c.moveTo(6, -4); c.lineTo(tx, ty); c.stroke(); }
    c.restore();
  });

  /* --- orbit rings behind --- */
  const speedMul = 2.1 + 1.9 * easeIn2(seg(t, 9.5, 12.0)) + 1.5 * late;
  const cx = 930, cy = 545;
  const rings = spaceRings(cx, cy, 510, 0.85, 1.7);
  rings[1].color = '#7fe8ff'; rings[2].color = '#ffd489';
  rings.push({ cx, cy, R: 330, tx: 1.36, tz: 0.28, spin: 0.2, speed: 2.7, dir: 1, phase: 0.4, color: '#ffb23e', w: 7, dashes: 5, arc: 0.33, sparks: 5, alpha: 0.78 });
  for (const r of rings) drawOrbitRing(ctx, r, t, 'back', speedMul);

  // central warm glow
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  const bg = ctx.createRadialGradient(cx, 590, 30, cx, 590, 540);
  bg.addColorStop(0, 'rgba(255,168,58,0.20)'); bg.addColorStop(0.5, 'rgba(255,138,40,0.08)'); bg.addColorStop(1, 'rgba(255,130,30,0)');
  ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);
  ctx.restore();

  /* --- MetalGreymon silhouette --- */
  const swell1 = easeOutBack(seg(t, 9.35, 10.3), 0.9) * 0.035;
  const swell2 = easeOutBack(seg(t, 10.15, 11.1), 0.9) * 0.035;
  const scale = 0.91 + 0.055 * easeOut2(seg(t, 9.0, 11.5)) + swell1 + swell2 + 0.02 * late;
  const armGrow = easeOut3(seg(t, 9.32, 10.55));
  const wingGrow = easeOut3(seg(t, 9.72, 11.2));
  const chestGrow = easeOut3(seg(t, 9.85, 10.8));
  const tailGrow = 1;
  const jaw = 0.2 + 0.55 * easeOut3(seg(t, 10.45, 11.45)) + 0.06 * Math.sin(t * 4.4);
  const tremble = Math.sin(t * 61) * (0.6 + 2.4 * late);
  drawSilhouetteGreymon(ctx, 868 + tremble, 1008, scale, {
    sy: scale, tailGrow, jaw, rot: -0.022 + 0.008 * late, metal: true,
    armGrow: clamp(armGrow, 0, 1.06), wingGrow: clamp(wingGrow, 0, 1.04), chestGrow: clamp(chestGrow, 0, 1.06),
    eyeAlpha: 0.65 + 0.35 * easeOut2(seg(t, 9.0, 9.8)),
    detailAlpha: 0.30 * sstep(t, 9.7, 10.8) + 0.28 * late, detailColor: '#ffcf7a'
  }, 68 + 24 * late + 16 * Math.sin(t * 5.1) * 0.3);

  // callout rings / leader lines on silhouette
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  const callA = wf2 * (1 - sstep(t, 11.85, 12.0));
  if (callA > 0.01) {
    for (const [px, py, r, tx, ty, lab, lx, ly] of [[1256, 730, 112, 1, 0, 'TRIDENT ARM', 1376, 800], [1110, 556, 88, 1, 0, 'GIGA POD', 1300, 540], [622, 380, 104, -1, -0.5, 'WING', 440, 280]]) {
      ctx.strokeStyle = rgba('#a8efff', 0.7 * callA); ctx.lineWidth = 3.5;
      ctx.beginPath(); ctx.arc(px, py, r, 0, TAU); ctx.stroke();
      ctx.beginPath(); ctx.arc(px, py, r + 12, -0.5, 0.6); ctx.stroke();
      ctx.setLineDash([10, 8]); ctx.beginPath(); ctx.moveTo(px + Math.cos(tx > 0 ? 0.2 : Math.PI - 0.2) * r, py - 8); ctx.lineTo(lx, ly + 12); ctx.stroke(); ctx.setLineDash([]);
      ctx.font = '700 20px "Avenir Next Condensed", "Arial Narrow", sans-serif'; ctx.fillStyle = rgba('#c8f6ff', 0.9 * callA); ctx.textAlign = tx > 0 ? 'left' : 'right';
      ctx.fillText(lab, lx + (tx > 0 ? 8 : -8), ly + 8);
    }
  }
  ctx.restore();

  for (const r of rings) drawOrbitRing(ctx, r, t, 'front', speedMul);

  // late ring contraction pulse & ignition
  if (late > 0.02) {
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    const k = seg(t, 11.35, 11.98);
    for (let i = 0; i < 3; i++) {
      const rr = lerp(760, 190, fract(k * 1.2 + i * 0.33));
      ctx.strokeStyle = rgba(i % 2 ? '#ffd477' : '#fff3d2', 0.5 * late * (1 - k * 0.4)); ctx.lineWidth = 9;
      ctx.beginPath(); ctx.arc(930, 545, rr, 0, TAU); ctx.stroke();
    }
    ctx.restore();
  }
  ctx.restore(); // camera

  // entry flash
  const inF = 1 - sstep(t, 9.0, 9.26);
  if (inF > 0.002) { ctx.save(); ctx.fillStyle = 'rgba(255,246,224,' + inF * 0.95 + ')'; ctx.fillRect(0, 0, W, H); ctx.restore(); }
  // exit flash to golden pillars
  const outF = sstep(t, 11.86, 12.0);
  if (outF > 0.002) {
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    const g = ctx.createRadialGradient(930, 560, 30, 930, 560, 420 + 900 * outF);
    g.addColorStop(0, 'rgba(255,250,230,' + outF + ')'); g.addColorStop(0.45, 'rgba(255,215,120,' + outF * 0.9 + ')'); g.addColorStop(1, 'rgba(255,170,50,0)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    ctx.restore();
  }
}
