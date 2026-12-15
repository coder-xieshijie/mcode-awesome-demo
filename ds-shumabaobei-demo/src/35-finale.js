/* ============================================================
   35 · 15.0–18.0 s  ——  WarGreymon lands, low-angle slow orbit, roar
   ============================================================ */
const FIN_PUFFS = (() => {
  const r = rng(8801); const a = [];
  for (let i = 0; i < 30; i++) a.push({ side: r() < 0.5 ? -1 : 1, d: 40 + r() * 470, h: 8 + r() * 74, s: 30 + r() * 78, k: r(), dark: r() < 0.35 });
  return a;
})();
const FIN_DEBRIS = (() => {
  const r = rng(5521); const a = [];
  for (let i = 0; i < 34; i++) {
    const ang = (-0.5 - r() * 0.95) * Math.PI; // up-left .. up-right
    a.push({ ang, vx: Math.cos(ang) * (220 + r() * 620), vy: Math.sin(ang) * (420 + r() * 820), s: 8 + r() * 22, rot: r() * TAU, vr: (r() - .5) * 9, pts: 5 + Math.floor(r() * 3), seed: r() * 100 });
  }
  return a;
})();
const FIN_CRACKS = (() => {
  const r = rng(7717); const a = [];
  for (let i = 0; i < 13; i++) {
    const ang = i / 13 * TAU + (r() - 0.5) * 0.34;
    const len = 170 + r() * 320;
    const pts = [[0, 0]];
    const n = 5;
    for (let k = 1; k <= n; k++) {
      const d = len * k / n;
      const j = (r() - 0.5) * 30;
      pts.push([Math.cos(ang) * d + Math.cos(ang + 1.57) * j, Math.sin(ang) * d * 0.27 + Math.sin(ang + 1.57) * j * 0.1]);
    }
    a.push({ pts, len, w: 5 + r() * 5, hot: i % 3 === 0 });
  }
  return a;
})();

function drawSmokeCloud(ctx, x, y, s, t, col = '#2d1018', rim = '#f08a2e') {
  ctx.save(); ctx.translate(x + Math.sin(t * 0.4 + x * 0.01) * 12, y); ctx.scale(s, s);
  const blobs = [[-150, 10, 92, 46], [-70, -22, 108, 64], [30, -36, 126, 76], [130, -10, 100, 60], [214, 16, 74, 40], [-205, 26, 56, 30]];
  ctx.fillStyle = rim;
  for (const b of blobs) { ctx.beginPath(); ctx.ellipse(b[0] + 4, b[1] + 14, b[2], b[3] * 0.7, 0, 0, TAU); ctx.fill(); }
  ctx.fillStyle = col;
  for (const b of blobs) { ctx.beginPath(); ctx.ellipse(b[0], b[1], b[2], b[3], 0, 0, TAU); ctx.fill(); }
  ctx.fillStyle = 'rgba(255,170,90,0.14)';
  for (const b of blobs) { ctx.beginPath(); ctx.ellipse(b[0] - b[2] * 0.24, b[1] - b[3] * 0.3, b[2] * 0.46, b[3] * 0.3, -0.15, 0, TAU); ctx.fill(); }
  ctx.restore();
}

function drawFinaleSky(ctx, t, turn, roar) {
  const sh = -turn * 66;
  // sky flat bands (cel)
  ctx.fillStyle = '#1d0a17'; ctx.fillRect(-400, -300, 2900, 500);
  ctx.fillStyle = '#42121c'; ctx.fillRect(-400, 170, 2900, 190);
  ctx.fillStyle = '#7c201c'; ctx.fillRect(-400, 350, 2900, 170);
  ctx.fillStyle = '#bd421c'; ctx.fillRect(-400, 510, 2900, 150);
  ctx.fillStyle = '#ec812b'; ctx.fillRect(-400, 650, 2900, 130);
  ctx.fillStyle = '#ffc15c'; ctx.fillRect(-400, 770, 2900, 100);

  // explosion sun behind hero
  const sx = 1048 + sh * 0.32, sy = 548;
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  const pulseR = 1 + 0.03 * Math.sin(t * 5.3);
  for (let i = 3; i >= 1; i--) { ctx.fillStyle = rgba('#ffd27a', 0.055 + i * 0.02); ctx.beginPath(); ctx.arc(sx, sy, (250 + i * 74) * pulseR, 0, TAU); ctx.fill(); }
  // radial burst rays
  ctx.save(); ctx.translate(sx, sy); ctx.rotate(t * 0.14 + turn * 0.3);
  for (let i = 0; i < 26; i++) {
    const a = i / 26 * TAU, w = i % 2 ? 0.035 : 0.06, len = (i % 2 ? 720 : 990) * (1 + 0.06 * roar);
    ctx.beginPath(); ctx.moveTo(Math.cos(a - w) * 150, Math.sin(a - w) * 150);
    ctx.lineTo(Math.cos(a) * len, Math.sin(a) * len); ctx.lineTo(Math.cos(a + w) * 150, Math.sin(a + w) * 150); ctx.closePath();
    ctx.fillStyle = rgba('#ffe0a0', i % 2 ? 0.10 : 0.16); ctx.fill();
  }
  ctx.restore();
  ctx.restore();
  ellipse(ctx, sx, sy, 176 * pulseR, 176 * pulseR, '#ffe4a4');
  ellipse(ctx, sx, sy, 124 * pulseR, 124 * pulseR, '#fff6da');
  ellipse(ctx, sx, sy, 74 * pulseR, 74 * pulseR, '#ffffff');

  // smoke clouds
  drawSmokeCloud(ctx, 250 + sh * 0.6, 250, 1.15, t, '#230b15', '#d85a26');
  drawSmokeCloud(ctx, 1640 + sh * 0.6, 218, 1.05, t + 3, '#200a14', '#e06a2a');
  drawSmokeCloud(ctx, 760 + sh * 0.5, 118, 0.7, t + 1.2, '#2a0d17', '#c74d22');
  drawSmokeCloud(ctx, 1360 + sh * 0.5, 400, 0.62, t + 4.1, '#2c0e18', '#ef8530');

  // far horizon mountains
  const m = [[-400, 900], [-400, 820], [-120, 780], [140, 806], [360, 762], [560, 800], [760, 776], [960, 812], [1180, 772], [1420, 804], [1680, 760], [1920, 790], [2300, 768], [2400, 900]];
  fillPts(ctx, m.map(([x, y]) => [x + sh * 0.7, y]), '#35111a', { stroke: null, smooth: false });
  const m2 = [[-400, 880], [-400, 838], [-80, 812], [200, 830], [480, 800], [720, 826], [990, 806], [1260, 832], [1520, 800], [1800, 822], [2140, 804], [2500, 822], [2500, 920]];
  fillPts(ctx, m2.map(([x, y]) => [x + sh * 0.85, y]), '#220b13', { stroke: null, smooth: false });
  // rim light line on nearest ridge
  strokePts(ctx, m2.map(([x, y]) => [x + sh * 0.85, y + 2]), 'rgba(255,150,60,0.55)', 4, { smooth: false });
}

function drawFinaleGround(ctx, t, turn, crackK, roar) {
  const sh = -turn * 38;
  // ground base
  ctx.fillStyle = '#6c2c1b'; ctx.fillRect(-400, 858 + 0, 2900, 500);
  // perspective slabs / flat bands
  fillPts(ctx, [[-400, 858], [2300, 858], [2500, 930], [-600, 930]], '#8a3c1e', { stroke: null, smooth: false });
  fillPts(ctx, [[-600, 930], [2500, 930], [2700, 1020], [-800, 1020]], '#7b321c', { stroke: null, smooth: false });
  fillPts(ctx, [[-800, 1020], [2700, 1020], [2800, 1300], [-900, 1300]], '#632617', { stroke: null, smooth: false });
  // perspective slab lines
  ctx.save(); ctx.strokeStyle = 'rgba(38,14,8,0.5)'; ctx.lineWidth = 4;
  for (let i = 0; i <= 12; i++) {
    const xb = -700 + i * 290 + sh;
    ctx.beginPath(); ctx.moveTo(960 + (xb - 960) * 0.32, 860); ctx.lineTo(xb, 1180); ctx.stroke();
  }
  ctx.restore();
  // lit patch under hero from explosion
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  const g = ctx.createRadialGradient(1050 + sh, 990, 40, 1050 + sh, 990, 620);
  g.addColorStop(0, 'rgba(255,170,70,' + (0.28 + 0.12 * roar) + ')'); g.addColorStop(0.55, 'rgba(255,130,50,0.10)'); g.addColorStop(1, 'rgba(255,120,40,0)');
  ctx.fillStyle = g; ctx.fillRect(300, 820, 1500, 300);
  ctx.restore();
  // permanent dark rock chunks
  const r = rng(4411);
  for (let i = 0; i < 26; i++) {
    const x = -200 + r() * 2320, y = 880 + r() * 220, s = 14 + r() * 42;
    fillPts(ctx, [[x - s, y + s * 0.2], [x - s * 0.4, y - s * 0.36], [x + s * 0.5, y - s * 0.3], [x + s, y + s * 0.22], [x + s * 0.1, y + s * 0.42]], r() < 0.5 ? '#4a1c13' : '#3c150f', { stroke: '#200a08', lw: 4, smooth: false });
  }
  // impact cracks radiating from hero's landing point (1055, 1004)
  if (crackK > 0.01) {
    const cx = 1052, gy = 1004;
    ctx.save();
    for (const c of FIN_CRACKS) {
      const k = clamp(crackK * 1.25 - hash(c.len) * 0.18);
      if (k <= 0) continue;
      const pts = c.pts.filter((p, i) => i / (c.pts.length - 1) <= k).map(([x, y]) => [cx + x, gy + y]);
      if (pts.length < 2) continue;
      // dark crack
      strokePts(ctx, pts, '#1c0805', c.w + 3, { smooth: false });
      if (c.hot) {
        ctx.save(); ctx.globalCompositeOperation = 'lighter';
        strokePts(ctx, pts, rgba('#ffb347', 0.85 * sstep(crackK, 0.2, 0.7)), c.w * 0.42, { smooth: false });
        ctx.restore();
      }
    }
    ctx.restore();
  }
}

function drawWarAura(ctx, cx, baseY, s, t, roar, alpha) {
  if (alpha <= 0.01) return;
  const cy = baseY - 420 * s;
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  // ground halo
  const gg = ctx.createRadialGradient(cx, baseY - 10, 30, cx, baseY - 10, 520 * s);
  gg.addColorStop(0, 'rgba(255,186,80,' + (0.5 * alpha + 0.2 * roar) + ')'); gg.addColorStop(0.55, 'rgba(255,120,30,0.14)'); gg.addColorStop(1, 'rgba(255,100,20,0)');
  ctx.fillStyle = gg; ctx.fillRect(cx - 600, baseY - 130, 1200, 220);
  // spiky cel flames behind the hero
  const n = 13;
  for (let pass = 0; pass < 2; pass++) {
    for (let i = 0; i < n; i++) {
      const ang = -Math.PI * (0.92 - i / (n - 1) * 0.84) + Math.sin(t * 1.7 + i * 1.3) * 0.05;
      const len = (300 + 120 * Math.sin(t * 5.2 + i * 2.1) + (i % 3 === 0 ? 120 : 0)) * s * (0.72 + 0.55 * roar) * (pass === 0 ? 1 : 0.68);
      const bx = cx + Math.cos(ang) * 150 * s, by = cy + Math.sin(ang) * 160 * s;
      const tx = bx + Math.cos(ang) * len * 0.78 + Math.sin(t * 3 + i) * 26, ty = by + Math.sin(ang) * len;
      const px = -Math.sin(ang), py = Math.cos(ang);
      const wid = (52 + 22 * Math.sin(t * 4.1 + i)) * s * (pass === 0 ? 1 : 0.6);
      const midx = (bx + tx) / 2, midy = (by + ty) / 2;
      trace(ctx, [[bx + px * wid, by + py * wid], [midx + px * wid * 0.7 + Math.cos(ang) * len * 0.12, midy + py * wid * 0.7 + Math.sin(ang) * len * 0.12], [tx, ty], [midx - px * wid * 0.48, midy - py * wid * 0.48], [bx - px * wid, by - py * wid]], true, true);
      const col = pass === 0 ? '#ff8a24' : '#ffdc82';
      ctx.shadowColor = pass === 0 ? '#ff7a1a' : '#ffd36b'; ctx.shadowBlur = 34;
      ctx.fillStyle = rgba(col, (pass === 0 ? 0.26 : 0.24) * alpha + (pass === 0 ? 0.07 : 0.05) * roar);
      ctx.fill();
      ctx.shadowBlur = 0;
    }
  }
  ctx.restore();
}

function drawWarGreymonLanding(ctx, t) {
  const cxChar = 1054, groundY = 1004, baseS = 0.95;
  const fall = seg(t, 15.0, 15.44);
  const fallE = easeIn2(fall);
  const landed = t >= 15.44;
  const dtL = Math.max(0, t - 15.44);
  const landD = 1 - easeOut3(seg(t, 15.44, 15.9));          // landing dip 1→0
  const settle = easeOut3(seg(t, 15.46, 15.98));
  const windup = pulse(t, 16.0, 16.26, 0.1);
  const roarUp = easeOut3(seg(t, 16.22, 16.5));
  const roarRel = 1 - 0.25 * sstep(t, 17.76, 18.0);
  const roar = roarUp * roarRel;
  const turn = lerp(-0.62, 0.44, easeInOut2(seg(t, 15.36, 18.0)));
  const zoom = 1.0 - 0.055 * easeOut2(seg(t, 15.0, 15.44)) + 0.105 * easeInOut2(seg(t, 15.52, 18.0));
  const camX = 960 + turn * 30, camY = 540 + 48 * easeInOut2(seg(t, 15.55, 18.0));
  const impactShake = landed ? Math.exp(-dtL * 6.5) : 0;
  const roarShake = pulse(t, 16.22, 16.72, 0.06) * 8 + roar * 2.2;
  const shx = Math.sin(t * 89) * (15 * impactShake + roarShake);
  const shy = Math.cos(t * 71) * (10 * impactShake + roarShake * 0.7);

  /* ---------- background (parallaxed, inside camera) ---------- */
  ctx.save();
  ctx.translate(W / 2 + shx, H / 2 + shy);
  ctx.scale(zoom, zoom);
  ctx.translate(-camX, -camY);

  drawFinaleSky(ctx, t, turn, roar);

  // residual pillars fading out from previous scene (behind)
  if (t < 15.75) {
    ctx.save(); ctx.globalAlpha = 1 - sstep(t, 15.1, 15.75);
    for (const p of PILLARS.slice(0, 9)) {
      const ang = p.ang + 15 * p.sp; const z = Math.cos(ang);
      const x = 960 + Math.sin(ang) * p.R * 0.9; const w = p.w * (1 - z * 0.3);
      drawGoldenPillar(ctx, x, 920, w, 1050, p.col, 0.55);
    }
    ctx.restore();
  }

  // landing target halo before touchdown
  if (!landed) {
    const k = fall;
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    ctx.strokeStyle = rgba('#ffe1a0', 0.5 + 0.4 * k); ctx.lineWidth = 8;
    ctx.beginPath(); ctx.ellipse(cxChar, groundY + 6, 150 + 240 * k, 34 + 54 * k, 0, 0, TAU); ctx.stroke();
    ctx.fillStyle = rgba('#ffb347', 0.14 + 0.14 * k); ctx.beginPath(); ctx.ellipse(cxChar, groundY + 6, 150 + 240 * k, 34 + 54 * k, 0, 0, TAU); ctx.fill();
    ctx.restore();
  }

  drawFinaleGround(ctx, t, turn, sstep(t, 15.42, 15.82), roar);

  // shadow under WarGreymon
  const shadowK = landed ? 1 : 0.25 + 0.75 * fall;
  ctx.save(); ctx.globalAlpha = 0.55 * shadowK;
  ellipse(ctx, cxChar, groundY + 8, 270 * baseS * shadowK, 34 * baseS * shadowK, '#1e0906');
  ctx.restore();

  // ground shockwave rings
  if (landed && dtL < 0.9) {
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 3; i++) {
      const k = clamp(dtL * 1.5 - i * 0.16);
      if (k <= 0 || k >= 1) continue;
      ctx.strokeStyle = rgba(i === 1 ? '#fff0c4' : '#ffbe58', (1 - k) * 0.85); ctx.lineWidth = 14 * (1 - k) + 2.5;
      ctx.beginPath(); ctx.ellipse(cxChar, groundY + 4, 160 + 900 * easeOut3(k), 38 + 150 * easeOut3(k), 0, 0, TAU); ctx.stroke();
    }
    ctx.restore();
  }

  /* ---------- WarGreymon aura (behind body) ---------- */
  const auraA = 0.55 + 0.45 * sstep(t, 15.44, 15.8) + 0.2 * roar - 0.2 * windup;
  drawWarAura(ctx, cxChar, groundY + 6, baseS, t, roar, clamp(auraA, 0, 1));

  // radial speed lines on roar start
  const burstL = pulse(t, 16.22, 16.7, 0.12);
  if (burstL > 0.01) {
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    const r = rng(808 + Math.floor(t * 24));
    for (let i = 0; i < 42; i++) {
      const a = r() * TAU, r0 = 300 + r() * 260, len = 180 + r() * 520;
      const x0 = cxChar + Math.cos(a) * r0, y0 = groundY - 430 + Math.sin(a) * r0 * 0.86;
      ctx.strokeStyle = rgba(i % 3 ? '#ffe1a0' : '#ffffff', 0.55 * burstL); ctx.lineWidth = 4 + r() * 7; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x0 + Math.cos(a) * len, y0 + Math.sin(a) * len); ctx.stroke();
    }
    ctx.restore();
  }

  /* ---------- the hero ---------- */
  const yOff = landed ? 0 : -(1 - fallE) * 660;
  const squashY = landed ? 1 - 0.10 * landD : 1.03;
  const squashX = landed ? 1 + 0.055 * landD : 0.98;
  const bobY = landed ? (4 * landD + 6 * windup + Math.sin(t * 2.2) * 3 * (1 - roar) - 8 * roar) : 0;
  const o = {
    turn, persp: lerp(0.08, 0.21, easeInOut2(seg(t, 15.38, 16.35))) + 0.085 * roar,
    roar: landed ? roar : 0,
    armFlex: landed ? lerp(0.55, 0.16, settle) + 0.1 * windup + 0.85 * roar : 0.6,
    headDown: landed ? 0.55 * (1 - settle) + 0.14 * windup : 0.6,
    bob: bobY
  };
  const ox = cxChar + Math.sin(t * 73) * (landed ? 2.2 * roar + 1.5 * impactShake : 0);
  const oy = groundY - 42 * baseS + yOff + 8 * landD + 2 * windup;

  // motion streaks while falling
  if (!landed) {
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    for (let i = -3; i <= 3; i++) {
      ctx.strokeStyle = rgba(i % 2 ? '#ffe7b0' : '#ffb347', 0.35 + 0.3 * fall); ctx.lineWidth = 8 + Math.abs(i) * 2;
      ctx.beginPath(); ctx.moveTo(ox + i * 86, oy - 760); ctx.lineTo(ox + i * 92, oy - 180); ctx.stroke();
    }
    ctx.restore();
  }

  ctx.save();
  ctx.translate(ox, oy);
  ctx.scale(baseS * squashX, baseS * squashY);
  drawWarGreymon(ctx, { ...o, lw: 8.6 });
  ctx.restore();

  // bright ground glow at feet
  if (landed) {
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    const g2 = ctx.createRadialGradient(ox, groundY, 10, ox, groundY, 330);
    g2.addColorStop(0, 'rgba(255,214,128,' + (0.20 + 0.14 * roar) + ')'); g2.addColorStop(1, 'rgba(255,150,50,0)');
    ctx.fillStyle = g2; ctx.fillRect(ox - 380, groundY - 120, 760, 220);
    ctx.restore();
  }

  /* ---------- landing dust & debris (front) ---------- */
  if (landed) {
    // dust puffs
    ctx.save();
    for (const p of FIN_PUFFS) {
      const k = seg(dtL, 0.02 + p.k * 0.08, 0.62 + p.k * 0.34);
      if (k <= 0 || k >= 1) continue;
      const e = easeOut3(k);
      const x = cxChar + p.side * (p.d * 0.8 + 200 * e + p.k * 60);
      const y = groundY + 8 - p.h * e * 0.9 - Math.sin(k * Math.PI) * 26;
      const sz = p.s * (0.5 + 0.78 * e);
      const a = Math.sin(k * Math.PI) * 0.62;
      ctx.globalAlpha = a;
      ellipse(ctx, x + 6, y + sz * 0.28, sz * 1.12, sz * 0.62, '#8c5231');
      ellipse(ctx, x, y, sz * 1.05, sz * 0.66, p.dark ? '#a66a40' : '#c68b58');
      ellipse(ctx, x - sz * 0.2, y - sz * 0.22, sz * 0.58, sz * 0.34, 'rgba(255,220,170,0.35)');
    }
    ctx.restore();
    // flying debris chunks
    ctx.save();
    for (const d of FIN_DEBRIS) {
      const ts = dtL;
      if (ts <= 0) continue;
      const x = cxChar + d.vx * ts;
      const y = groundY + d.vy * ts + 0.5 * 1900 * ts * ts;
      if (y > groundY + 14) continue;
      const pts = [];
      for (let j = 0; j < d.pts; j++) {
        const a = j / d.pts * TAU + d.rot + d.vr * ts;
        const rr = d.s * (0.7 + 0.4 * hash(d.seed + j));
        pts.push([x + Math.cos(a) * rr, y + Math.sin(a) * rr * 0.85]);
      }
      fillPts(ctx, pts, '#3a150f', { stroke: '#180705', lw: 3.5, smooth: false });
      strokePts(ctx, [pts[0], [pts[0][0] + d.s * 0.6, pts[0][1] - d.s * 0.2]], 'rgba(255,170,90,0.75)', 3.5);
    }
    ctx.restore();
  }

  // foreground storm streaks during landing / roar
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 12; i++) {
    const ph = fract(t * (0.5 + hash(i) * 0.5) + i * 0.13);
    const yy = 860 + i * 17 + Math.sin(t + i) * 8;
    ctx.strokeStyle = rgba('#ffd998', (0.13 + 0.12 * roar) * Math.sin(ph * Math.PI)); ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(-100 + ph * 2200, yy); ctx.lineTo(160 + ph * 2200, yy - 6); ctx.stroke();
  }
  ctx.restore();

  ctx.restore(); // camera

  /* ---------- Hero title card (screen space) ---------- */
  const tIn = seg(t, 15.18, 15.44);
  if (tIn > 0.001) {
    const a = sstep(tIn, 0, 0.45);
    const pop = easeOutBack(tIn, 1.5);
    ctx.save();
    // left dark gradient backing for legibility
    const g = ctx.createLinearGradient(0, 0, 900, 0);
    g.addColorStop(0, 'rgba(10,6,4,0.78)'); g.addColorStop(0.62, 'rgba(10,6,4,0.42)'); g.addColorStop(1, 'rgba(10,6,4,0)');
    ctx.globalAlpha = a;
    ctx.fillStyle = g; ctx.fillRect(0, 736, 900, 290);
    // slanted accent bars
    ctx.translate(-(1 - easeOut3(tIn)) * 70, 0);
    ctx.save(); ctx.translate(68, 900); ctx.scale(lerp(1.16, 1, pop), lerp(1.16, 1, pop)); ctx.translate(-68, -900);
    ctx.globalAlpha = a;
    // red bar
    ctx.fillStyle = '#d6411f'; ctx.fillRect(66, 806, 11, 196);
    ctx.fillStyle = '#ffd36b'; ctx.fillRect(66, 806, 11, 34);
    // small badge text
    drawText(ctx, '究极体 · ULTIMATE LEVEL', 98, 836, {
      font: '700 26px "Avenir Next Condensed", "PingFang SC", "Hiragino Sans GB", sans-serif',
      fill: '#ffd77c', stroke: '#170b05', lw: 6, align: 'left', spacing: 4
    });
    // main Chinese title with gold gradient
    const tg = ctx.createLinearGradient(0, 858, 0, 962);
    tg.addColorStop(0, '#fff8e4'); tg.addColorStop(0.42, '#ffd76e'); tg.addColorStop(0.78, '#f39a2b'); tg.addColorStop(1, '#e0681c');
    ctx.save();
    ctx.font = '900 122px "Songti SC", "STSong", "Noto Serif SC", "SimSun", serif';
    ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
    if ('letterSpacing' in ctx) ctx.letterSpacing = '7px';
    ctx.shadowColor = 'rgba(0,0,0,0.8)'; ctx.shadowBlur = 18; ctx.shadowOffsetX = 0; ctx.shadowOffsetY = 7;
    ctx.strokeStyle = '#170b05'; ctx.lineWidth = 20; ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    ctx.strokeText('战斗暴龙兽', 94, 952);
    ctx.shadowColor = 'transparent'; ctx.shadowBlur = 0; ctx.shadowOffsetY = 0;
    ctx.fillStyle = tg; ctx.fillText('战斗暴龙兽', 94, 952);
    // top highlight stroke
    ctx.strokeStyle = 'rgba(255,246,220,0.55)'; ctx.lineWidth = 3; ctx.strokeText('战斗暴龙兽', 94, 952);
    // small romanised line
    drawText(ctx, 'W A R G R E Y M O N', 101, 1002, {
      font: '800 31px "Avenir Next Condensed", "DIN Condensed", "Arial Narrow", sans-serif',
      fill: '#ffe6ae', stroke: '#170b05', lw: 7, align: 'left', spacing: 4, shadow: { color: 'rgba(0,0,0,0.7)', blur: 10, y: 3 }
    });
    ctx.restore();
    ctx.restore();
    // slash glint across title right after it enters
    const gl = pulse(t, 15.26, 15.64, 0.08);
    if (gl > 0.01) {
      ctx.save(); ctx.globalCompositeOperation = 'lighter';
      const gx = 90 + easeOut3(seg(t, 15.26, 15.6)) * 640;
      ctx.globalAlpha = gl * 0.7;
      ctx.fillStyle = '#fff3d0'; ctx.beginPath(); ctx.moveTo(gx - 34, 790); ctx.lineTo(gx + 34, 790); ctx.lineTo(gx - 20, 1016); ctx.lineTo(gx - 88, 1016); ctx.closePath(); ctx.fill();
      ctx.restore();
    }
    ctx.restore();
  }

  // opening white-gold flash (from pillars scene)
  const inF = 1 - sstep(t, 15.0, 15.2);
  if (inF > 0.002) {
    ctx.save();
    ctx.fillStyle = 'rgba(255,248,228,' + inF + ')'; ctx.fillRect(0, 0, W, H);
    ctx.globalCompositeOperation = 'lighter';
    const rr = 240 + 1150 * easeOut3(seg(t, 15.0, 15.42));
    ctx.strokeStyle = rgba('#ffe1a0', inF * 0.9); ctx.lineWidth = 30; ctx.beginPath(); ctx.arc(cxChar, 560, rr, 0, TAU); ctx.stroke();
    ctx.restore();
  }
}
