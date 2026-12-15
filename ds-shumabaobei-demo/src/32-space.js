/* ============================================================
   32 · evolution space (3–6 s) + shared data rain / orbit rings / backdrop
   ============================================================ */
const EVO_COLS = (() => {
  const r = rng(4242); const cols = [];
  for (let i = 0; i < 50; i++) {
    cols.push({
      x: -60 + i * 41 + (r() - .5) * 26, sp: 90 + r() * 300, len: 10 + Math.floor(r() * 16),
      size: 15 + Math.floor(r() * 11), ph: r() * 1500, depth: 0.34 + r() * 0.66, seed: Math.floor(r() * 100000)
    });
  }
  return cols;
})();

function drawDataRain(ctx, t, opt = {}) {
  const { speed = 1, alpha = 1, front = false, yTop = -320, yBot = H + 320, color = '#63ffa8', tol = 0.2 } = opt;
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  const span = yBot - yTop;
  for (const c of EVO_COLS) {
    if (front ? c.depth < 0.8 : c.depth >= 0.8) continue;
    const size = front ? c.size * 1.35 : c.size;
    const sp = c.sp * speed * (front ? 1.35 : 1);
    const yHead = yBot - ((t * sp + c.ph * (span / 1400)) % span);
    ctx.font = '700 ' + size + 'px "SF Mono", "Menlo", "Consolas", monospace';
    for (let k = 0; k < c.len; k++) {
      const y = yHead + k * size * 1.12;
      if (y < yTop || y > yBot) continue;
      const fade = 1 - k / c.len;
      const lead = k === 0;
      const ch = (hash(c.seed + k * 3.17) > 0.5 ? '1' : '0');
      const a = alpha * (front ? 0.34 : c.depth * 0.62) * Math.pow(fade, 1.25);
      ctx.fillStyle = lead ? '#f2fff5' : rgba(color, a * 2.3);
      if (!lead) ctx.fillStyle = rgba(color, Math.min(0.9, a * 2.1));
      else ctx.fillStyle = rgba('#f4fff2', Math.min(1, a * 4.2));
      if (lead) { ctx.shadowColor = color; ctx.shadowBlur = 16; } else { ctx.shadowBlur = 0; }
      ctx.fillText(ch, c.x + Math.sin(t * 0.8 + k * 0.5 + c.seed) * 4, y);
    }
  }
  ctx.restore();
}

/* ---------- projected orbit rings ---------- */
function ringProj(c, theta, t, speedMul) {
  const spin = (c.spin || 0) + (c.dir || 1) * (c.speed || 1) * (t * (speedMul || 1)) + (c.phase || 0);
  const ct = Math.cos(theta), st = Math.sin(theta);
  let x = c.R * ct, y = 0, z = c.R * st;
  // spin around vertical (Y) axis
  let x1 = x * Math.cos(spin) - z * Math.sin(spin), z1 = x * Math.sin(spin) + z * Math.cos(spin);
  // tilt around X
  const tx = c.tx || 0, tz = c.tz || 0;
  let y2 = y * Math.cos(tx) - z1 * Math.sin(tx), z2 = y * Math.sin(tx) + z1 * Math.cos(tx);
  // roll around Z
  let x3 = x1 * Math.cos(tz) - y2 * Math.sin(tz), y3 = x1 * Math.sin(tz) + y2 * Math.cos(tz);
  const f = 1700;
  const s = f / (f - z2 * 0.92);
  return { x: c.cx + x3 * s, y: c.cy + y3 * s, z: z2, s };
}

/* layer: 'back' | 'front' ; z > 0 is toward the viewer */
function drawOrbitRing(ctx, c, t, layer, speedMul = 1) {
  const front = layer === 'front';
  const col = c.color || '#ffb23e';
  const alpha = (c.alpha === undefined ? 1 : c.alpha);
  if (alpha <= 0.01) return;
  const N = 84;
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  // base ring, split into contiguous chunks by layer
  let pts = [];
  const flush = () => {
    if (pts.length < 2) { pts = []; return; }
    ctx.beginPath(); ctx.moveTo(pts[0].x, pts[0].y);
    for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x, pts[i].y);
    ctx.strokeStyle = rgba(col, 0.34 * alpha); ctx.lineWidth = (c.w || 6) * 0.62; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.stroke();
    pts = [];
  };
  let prev = null;
  for (let i = 0; i <= N; i++) {
    const theta = i / N * TAU;
    const p = ringProj(c, theta, t, speedMul);
    const inLayer = front ? p.z > 0 : p.z <= 0;
    if (inLayer) {
      if (prev && !inLayer) flush();
      pts.push(p);
    } else {
      flush();
    }
    prev = inLayer;
  }
  flush();
  // bright dashes
  const nd = c.dashes || 7, span = (c.arc || 0.34);
  const ph = (c.phase || 0) + (c.dir || 1) * (c.speed || 1) * (t * speedMul);
  for (let j = 0; j < nd; j++) {
    const a0 = ph + j / nd * TAU;
    const a1 = a0 + span;
    const mid = ringProj(c, (a0 + a1) / 2, t, speedMul);
    const inLayer = front ? mid.z > 0 : mid.z <= 0;
    if (!inLayer) continue;
    const seg = [];
    for (let k = 0; k <= 6; k++) seg.push(ringProj(c, lerp(a0, a1, k / 6), t, speedMul));
    ctx.beginPath(); ctx.moveTo(seg[0].x, seg[0].y);
    for (let k = 1; k < seg.length; k++) ctx.lineTo(seg[k].x, seg[k].y);
    ctx.shadowColor = col; ctx.shadowBlur = 26;
    ctx.strokeStyle = rgba(col, 0.95 * alpha); ctx.lineWidth = (c.w || 6) * (0.9 + 0.35 * mid.s); ctx.lineCap = 'round'; ctx.stroke();
    ctx.stroke();
    ctx.shadowBlur = 0;
    ctx.strokeStyle = rgba('#fff6df', 0.78 * alpha); ctx.lineWidth = (c.w || 6) * 0.34; ctx.stroke();
  }
  // orbiting sparks
  if (c.sparks) {
    for (let j = 0; j < c.sparks; j++) {
      const ang = ph * 1.25 + j * 2.399;
      const p = ringProj(c, ang, t, speedMul);
      const inLayer2 = front ? p.z > 0 : p.z <= 0;
      if (inLayer2) {
        ctx.fillStyle = rgba('#fff4d4', 0.9 * alpha); ctx.shadowColor = col; ctx.shadowBlur = 18;
        ctx.beginPath(); ctx.arc(p.x, p.y, 4.8 * p.s, 0, TAU); ctx.fill();
        ctx.shadowBlur = 0;
      }
    }
  }
  ctx.restore();
}

/* shared evolving-space backdrop */
function drawEvoBackdrop(ctx, t, opt = {}) {
  const { cx = 960, cy = 520, inCol = '#0f4b3e', midCol = '#07251f', outCol = '#020908', accent = '#5fffaf', rainSpeed = 1, rainAlpha = 1, glow = 1, beamPhase = 0, floor = true } = opt;
  // deep field
  const g = ctx.createRadialGradient(cx, cy, 30, cx, cy, 1050);
  g.addColorStop(0, inCol); g.addColorStop(0.42, midCol); g.addColorStop(1, outCol);
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  // rotating tunnel beams
  ctx.save(); ctx.translate(cx, cy); ctx.rotate(beamPhase);
  ctx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 22; i++) {
    const a = i / 22 * TAU, w = (i % 2 ? 0.055 : 0.10);
    ctx.beginPath(); ctx.moveTo(0, 0);
    ctx.lineTo(Math.cos(a - w) * 1500, Math.sin(a - w) * 1500);
    ctx.lineTo(Math.cos(a + w) * 1500, Math.sin(a + w) * 1500); ctx.closePath();
    ctx.fillStyle = rgba(accent, 0.035 * glow * (i % 2 ? 1.6 : 0.8)); ctx.fill();
  }
  ctx.restore();
  // great circle / crest halo behind
  ctx.save(); ctx.translate(cx, cy); ctx.globalCompositeOperation = 'lighter';
  const rot = t * 0.22;
  for (const [r, w, a, dash] of [[470, 5, 0.22, null], [420, 3, 0.32, [16, 26]], [338, 4, 0.18, null]]) {
    ctx.save(); ctx.rotate(rot * (r % 2 ? 1 : -1));
    ctx.strokeStyle = rgba(accent, a * glow); ctx.lineWidth = w; if (dash) ctx.setLineDash(dash);
    ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.stroke();
    ctx.restore();
  }
  // tick marks
  ctx.save(); ctx.rotate(-rot * 0.7); ctx.strokeStyle = rgba(accent, 0.25 * glow); ctx.lineWidth = 3;
  for (let i = 0; i < 48; i++) {
    const a = i / 48 * TAU, r0 = 440, r1 = i % 4 === 0 ? 468 : 454;
    ctx.beginPath(); ctx.moveTo(Math.cos(a) * r0, Math.sin(a) * r0); ctx.lineTo(Math.cos(a) * r1, Math.sin(a) * r1); ctx.stroke();
  }
  ctx.restore();
  // flat vertical light shafts
  for (const [sx, sw, sa] of [[300, 120, .05], [760, 70, .06], [1160, 150, .04], [1560, 90, .055], [1840, 60, .05]]) {
    ctx.fillStyle = rgba(accent, sa * glow); ctx.fillRect(sx + Math.sin(t * .3 + sx) * 20, -60, sw, H + 120);
  }
  ctx.restore();
  // binary rain (behind)
  drawDataRain(ctx, t, { speed: rainSpeed, alpha: rainAlpha, front: false, color: accent });
  // floor portal
  if (floor) {
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.translate(960, 1010);
    for (const [rx, ry, a, lw] of [[620, 96, .25, 5], [470, 70, .35, 4], [300, 44, .45, 4], [160, 22, .5, 3]]) {
      ctx.strokeStyle = rgba(accent, a * glow); ctx.lineWidth = lw;
      ctx.beginPath(); ctx.ellipse(0, 0, rx, ry, 0, 0, TAU); ctx.stroke();
    }
    for (let i = 0; i < 18; i++) {
      const a = i / 18 * TAU + t * 0.15;
      ctx.strokeStyle = rgba(accent, 0.22 * glow); ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(Math.cos(a) * 150, Math.sin(a) * 24); ctx.lineTo(Math.cos(a) * 620, Math.sin(a) * 96); ctx.stroke();
    }
    ctx.restore();
  }
}

function spaceRings(cx, cy, baseR, alpha, phase = 0) {
  return [
    { cx, cy, R: baseR, tx: 1.18, tz: 0.16, spin: 0, speed: 1.55, dir: 1, phase, color: '#ffb23e', w: 8, dashes: 6, arc: 0.38, sparks: 6, alpha },
    { cx, cy, R: baseR * 0.82, tx: 0.92, tz: -0.62, spin: 1.2, speed: 1.22, dir: -1, phase: phase + 1.2, color: '#7dffb2', w: 6, dashes: 5, arc: 0.42, sparks: 4, alpha: alpha * 0.9 },
    { cx, cy, R: baseR * 1.13, tx: 0.78, tz: 0.86, spin: 2.1, speed: 1.05, dir: 1, phase: phase + 2.4, color: '#ffe2a0', w: 5, dashes: 4, arc: 0.46, sparks: 3, alpha: alpha * 0.8 },
    { cx, cy, R: baseR * 0.66, tx: 0.38, tz: 1.35, spin: 0.6, speed: 1.8, dir: -1, phase: phase + 0.7, color: '#ff8a2a', w: 6, dashes: 5, arc: 0.3, sparks: 4, alpha: alpha * 0.85 }
  ];
}

function drawEvolutionSpace(ctx, t) {
  const u = t - 3.0;
  const push = 1.0 + 0.055 * easeInOut2(seg(t, 3.0, 6.0));
  ctx.save();
  ctx.translate(W / 2, H / 2); ctx.scale(push, push); ctx.translate(-W / 2, -H / 2);

  drawEvoBackdrop(ctx, t, {
    cx: 960, cy: 512, inCol: '#0f4d40', midCol: '#06241e', outCol: '#010806',
    accent: '#63ffae', rainSpeed: 0.85 + 0.25 * seg(t, 3, 6), rainAlpha: 0.95, beamPhase: t * 0.05
  });

  const charge = sstep(t, 5.35, 5.95);
  const speedMul = 1 + charge * 2.6 + 0.35 * easeIn2(seg(t, 3, 6));
  const rings = spaceRings(960, 520, 380, 0.95, 0.3);
  for (const r of rings) drawOrbitRing(ctx, r, t, 'back', speedMul);

  // central glow pillar behind Agumon
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  const bg = ctx.createRadialGradient(960, 548, 20, 960, 548, 330);
  bg.addColorStop(0, 'rgba(255,196,92,0.36)'); bg.addColorStop(0.45, 'rgba(255,150,40,0.14)'); bg.addColorStop(1, 'rgba(255,130,20,0)');
  ctx.fillStyle = bg; ctx.fillRect(560, 120, 800, 860);
  ctx.fillStyle = 'rgba(190,255,220,0.06)'; ctx.fillRect(900, 0, 120, H);
  ctx.restore();

  // Agumon (floating, coloured, rim glow)
  const bob = Math.sin(t * 1.9) * 10;
  const rot = -0.055 + Math.sin(t * 1.25) * 0.035;
  const pose = {
    lookUp: 0.3, arm: 0.55 + 0.1 * Math.sin(q12(t) * 2.6), mouth: 0.24 + 0.2 * charge,
    blink: Math.max(pulse(t, 3.72, 3.94, 0.08), pulse(t, 5.2, 5.36, 0.06)), glow: 1, lean: 0.02, tilt: 0.02
  };
  ctx.save();
  ctx.translate(960, 835 + bob); ctx.rotate(rot); ctx.scale(1.16, 1.16);
  // halo pass
  ctx.save();
  ctx.shadowColor = '#ff9a2b'; ctx.shadowBlur = 46 + charge * 30; ctx.globalAlpha = 0.9;
  drawAgumon(ctx, { ...pose, silhouette: true, silColor: '#ff9a2b' });
  ctx.restore();
  drawAgumon(ctx, { ...pose, lw: 8.8 });
  // darkening at the very end (becoming silhouette)
  const dark = sstep(t, 5.78, 5.98) * 0.9;
  if (dark > 0.01) {
    ctx.save(); ctx.globalAlpha = dark;
    drawAgumon(ctx, { ...pose, silhouette: true, silColor: '#040606' });
    ctx.restore();
  }
  // chest ember
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  const cg = ctx.createRadialGradient(14, -208, 2, 14, -208, 54 + 28 * Math.sin(t * 7));
  cg.addColorStop(0, 'rgba(255,244,205,0.95)'); cg.addColorStop(0.4, 'rgba(255,186,76,0.7)'); cg.addColorStop(1, 'rgba(255,150,30,0)');
  ctx.fillStyle = cg; ctx.beginPath(); ctx.arc(14, -208, 80, 0, TAU); ctx.fill();
  ctx.restore();
  ctx.restore();

  for (const r of rings) drawOrbitRing(ctx, r, t, 'front', speedMul);
  // foreground data rain
  drawDataRain(ctx, t, { speed: 1.1 + 0.35 * charge, alpha: 0.75, front: true, color: '#63ffae' });

  // rotating crest watermark behind character is already implied by backdrop; add drifting sparks
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 26; i++) {
    const cyc = fract(hash(i * 7.3) + t * (0.16 + hash(i) * 0.22));
    const x = 200 + hash(i * 2.1) * 1520 + Math.sin(t * 1.7 + i) * 26;
    const y = 990 - cyc * 860;
    const a = Math.sin(cyc * Math.PI) * (0.45 + 0.35 * charge);
    ctx.fillStyle = rgba(i % 3 ? '#ffbc55' : '#8cffc0', a); ctx.shadowColor = i % 3 ? '#ff9a2b' : '#6cffb2'; ctx.shadowBlur = 14;
    ctx.beginPath(); ctx.arc(x, y, 3 + hash(i * 5.5) * 4, 0, TAU); ctx.fill();
  }
  ctx.restore();

  // late charge pulse ring
  if (charge > 0.02) {
    const pr = 220 + 480 * ((t * 1.3) % 1);
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    ctx.strokeStyle = rgba('#b9ffd8', (1 - ((t * 1.3) % 1)) * 0.55 * charge); ctx.lineWidth = 6;
    ctx.beginPath(); ctx.arc(960, 540, pr, 0, TAU); ctx.stroke(); ctx.restore();
  }
  ctx.restore(); // camera push

  // entry flash from the meadow (fades out over first 0.36s)
  const inFlash = 1 - sstep(t, 3.0, 3.42);
  if (inFlash > 0.002) {
    ctx.save(); ctx.fillStyle = 'rgba(255,250,236,' + inFlash + ')'; ctx.fillRect(0, 0, W, H);
    // expanding ring
    const pr2 = 300 + 1300 * easeOut3(seg(t, 3.0, 3.45));
    ctx.strokeStyle = rgba('#fff0bd', inFlash); ctx.lineWidth = 26; ctx.beginPath(); ctx.arc(960, 560, pr2, 0, TAU); ctx.stroke();
    ctx.restore();
  }
  // exit charge flash to silhouette
  const outFlash = sstep(t, 5.86, 5.995);
  if (outFlash > 0.002) {
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    const g = ctx.createRadialGradient(960, 560, 20, 960, 560, 300 + 900 * outFlash);
    g.addColorStop(0, 'rgba(240,255,238,' + outFlash + ')'); g.addColorStop(0.5, 'rgba(180,255,210,' + outFlash * 0.8 + ')'); g.addColorStop(1, 'rgba(120,255,180,0)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    ctx.restore();
  }
}
