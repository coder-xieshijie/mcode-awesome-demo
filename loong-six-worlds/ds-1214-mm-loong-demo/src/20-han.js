/* ==========================================================================
   壹 · 汉画像石拓片 — ink-black relief on grainy paper, engraved lines
   ========================================================================== */
const HAN = {
  paper: '#d8c7a4', paperHi: '#e7dabb', paperLo: '#b7a27c',
  ink: '#191410', ink2: '#241c15', ink3: '#3b3025', red: '#9f3025'
};
let HAN_BG = null, HAN_GRAIN = null;

function hanScroll(g, x, y, s, col, lw, alpha) {
  g.save(); g.translate(x, y); g.strokeStyle = col; g.globalAlpha = alpha; g.lineWidth = lw; g.lineCap = 'round';
  for (let k = 0; k < 2; k++) {
    const o = k * s * .42;
    g.beginPath(); g.arc(o, 0, s * .27, Math.PI * .35, Math.PI * 1.72); g.stroke();
    g.beginPath(); g.arc(o + s * .2, -s * .07, s * .15, Math.PI * .95, Math.PI * 2.22); g.stroke();
    g.beginPath(); g.moveTo(o + s * .22, s * .04); g.quadraticCurveTo(o + s * .65, s * .15, o + s * .98, -s * .02); g.stroke();
  }
  g.restore();
}

function initHan() {
  HAN_GRAIN = grainTile(512, 101, { count: 11000, rgb: '72,55,34', amin: .035, amax: .13, rmin: .4, rmax: 1.9, fibers: 780, fiberK: 1.3 });
  const L = makeLayer(); const g = L.g;
  g.fillStyle = HAN.paper; g.fillRect(0, 0, W, H);
  /* warm paper light + darkened rubbing edges */
  const vg = g.createRadialGradient(CX - 30, 320, 160, CX, 380, 900);
  vg.addColorStop(0, 'rgba(255,248,226,.34)'); vg.addColorStop(.55, 'rgba(220,200,165,.06)'); vg.addColorStop(1, 'rgba(72,54,32,.38)');
  g.fillStyle = vg; g.fillRect(0, 0, W, H);
  /* stone-slab seams */
  g.save();
  g.strokeStyle = 'rgba(88,70,46,.14)'; g.lineWidth = 2;
  [[0, 246, W, 238], [0, 506, W, 512], [318, 0, 322, H], [962, 0, 968, H]].forEach(s => { g.beginPath(); g.moveTo(s[0], s[1]); g.lineTo(s[2], s[3]); g.stroke(); });
  g.strokeStyle = 'rgba(255,244,222,.14)'; g.lineWidth = 1.2;
  [[0, 249, W, 241], [0, 509, W, 515], [315, 0, 319, H]].forEach(s => { g.beginPath(); g.moveTo(s[0], s[1]); g.lineTo(s[2], s[3]); g.stroke(); });
  g.restore();
  /* faint ink-rubbed motifs (stone-relief transfers) */
  g.save();
  /* big bi-disc / sun in the upper right */
  g.globalAlpha = .10; g.strokeStyle = HAN.ink; g.lineWidth = 7;
  g.beginPath(); g.arc(1010, 196, 86, 0, TAU); g.stroke();
  g.lineWidth = 3; g.beginPath(); g.arc(1010, 196, 68, 0, TAU); g.stroke();
  g.beginPath(); g.arc(1010, 196, 24, 0, TAU); g.stroke();
  for (let i = 0; i < 14; i++) { const a = i / 14 * TAU; g.beginPath(); g.moveTo(1010 + Math.cos(a) * 30, 196 + Math.sin(a) * 30); g.lineTo(1010 + Math.cos(a) * 62, 196 + Math.sin(a) * 62); g.stroke(); }
  g.globalAlpha = .085;
  for (let i = 0; i < 7; i++) {
    g.beginPath(); g.ellipse(560 + i * 116, 318 + (i % 2) * 22, 52, 15, 0, Math.PI, TAU); g.stroke();
    g.beginPath(); g.ellipse(600 + i * 116, 306 + (i % 2) * 22, 36, 10, 0, Math.PI, TAU); g.stroke();
  }
  g.restore();
  [[120, 640, 82, 5, .12], [346, 668, 64, 4, .10], [1110, 120, 60, 4, .11], [930, 630, 78, 5, .09], [590, 108, 70, 5, .075]].forEach((c, i) => hanScroll(g, c[0], c[1], c[2], HAN.ink, c[3], c[4]));
  /* ink mottles & stains */
  const rnd = mulberry32(77);
  for (let i = 0; i < 16; i++) {
    const x = (i % 2 ? W - rnd() * 160 : rnd() * 160), y = 80 + rnd() * (H - 160), rr = 70 + rnd() * 120;
    const gr = g.createRadialGradient(x, y, 0, x, y, rr);
    gr.addColorStop(0, 'rgba(40,29,18,.16)'); gr.addColorStop(.65, 'rgba(40,29,18,.05)'); gr.addColorStop(1, 'rgba(40,29,18,0)');
    g.fillStyle = gr; g.fillRect(x - rr, y - rr, rr * 2, rr * 2);
  }
  for (let i = 0; i < 26; i++) {
    const x = rnd() * W, y = rnd() * H, r = 1.2 + rnd() * 5;
    g.fillStyle = 'rgba(90,66,38,' + (.05 + rnd() * .09).toFixed(3) + ')';
    g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill();
  }
  /* stone crack lines */
  g.save(); g.strokeStyle = 'rgba(60,44,26,.22)'; g.lineWidth = 1.3;
  [[28, 280, 96, 302, 154, 356, 210, 364], [1236, 470, 1190, 520, 1184, 592, 1130, 640], [498, 696, 534, 660, 600, 652]].forEach(pl => {
    g.beginPath(); g.moveTo(pl[0], pl[1]); for (let i = 2; i < pl.length; i += 2) g.lineTo(pl[i], pl[i + 1]); g.stroke();
  });
  g.restore();
  /* grain over everything */
  g.save(); g.globalCompositeOperation = 'multiply'; g.globalAlpha = .82;
  g.fillStyle = g.createPattern(HAN_GRAIN, 'repeat'); g.fillRect(0, 0, W, H);
  g.restore();
  g.save(); g.globalCompositeOperation = 'screen'; g.globalAlpha = .10; g.fillStyle = g.createPattern(HAN_GRAIN, 'repeat'); g.fillRect(0, 0, W, H); g.restore();

  /* carved stone frame: ink band + paper meander + chipped edge */
  g.save();
  g.fillStyle = HAN.ink; g.fillRect(0, 0, W, 15); g.fillRect(0, H - 15, W, 15); g.fillRect(0, 0, 15, H); g.fillRect(W - 15, 0, 15, H);
  g.fillStyle = HAN.paper; g.fillRect(17, 17, W - 34, 2); g.fillRect(17, H - 19, W - 34, 2); g.fillRect(17, 17, 2, H - 34); g.fillRect(W - 19, 17, 2, H - 34);
  g.fillStyle = HAN.ink; g.fillRect(22, 22, W - 44, 12); g.fillRect(22, H - 34, W - 44, 12); g.fillRect(22, 22, 12, H - 44); g.fillRect(W - 34, 22, 12, H - 44);
  /* paper meander pattern carved into the black band */
  g.fillStyle = HAN.paper;
  for (let x = 48; x < W - 40; x += 34) {
    g.fillRect(x, 25, 15, 2.4); g.fillRect(x + 12, 25, 2.4, 6.5); g.fillRect(x + 5, 29.4, 9.4, 2.2);
    g.fillRect(x + 4, H - 27.4, 15, 2.4); g.fillRect(x + 4, H - 31.5, 2.4, 6.5); g.fillRect(x + 12, H - 31.6, 9.4, 2.2);
  }
  for (let y = 48; y < H - 40; y += 34) {
    g.fillRect(25, y, 2.4, 15); g.fillRect(25, y + 12, 6.5, 2.4); g.fillRect(29.4, y + 5, 2.2, 9.4);
    g.fillRect(W - 27.4, y + 4, 2.4, 15); g.fillRect(W - 31.5, y + 4, 6.5, 2.4); g.fillRect(W - 31.6, y + 12, 2.2, 9.4);
  }
  /* inner hairline */
  g.strokeStyle = HAN.ink; g.lineWidth = 2; g.globalAlpha = .8; g.strokeRect(37, 37, W - 74, H - 74); g.globalAlpha = 1;
  /* chipped border nicks */
  const rnd2 = mulberry32(311);
  for (let i = 0; i < 46; i++) {
    const side = i % 4; let x, y;
    if (side === 0) { x = 14 + rnd2() * (W - 28); y = 22 + rnd2() * 11; }
    else if (side === 1) { x = 14 + rnd2() * (W - 28); y = H - 34 + rnd2() * 11; }
    else if (side === 2) { x = 22 + rnd2() * 11; y = 30 + rnd2() * (H - 60); }
    else { x = W - 34 + rnd2() * 11; y = 30 + rnd2() * (H - 60); }
    g.fillStyle = HAN.paper; g.globalAlpha = .55 + rnd2() * .3;
    g.beginPath(); g.ellipse(x, y, 1.2 + rnd2() * 2.6, .7 + rnd2() * 1.3, rnd2() * 3, 0, TAU); g.fill();
  }
  g.restore();

  /* vertical title inscription, right margin */
  g.save();
  g.fillStyle = 'rgba(25,20,16,.82)'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.font = '600 21px ' + FONT_KAI;
  ['龙', '行', '六', '界'].forEach((ch, i) => g.fillText(ch, 1214, 132 + i * 27));
  g.font = '400 11px ' + FONT_KAI; ['汉', '画', '像', '石'].forEach((ch, i) => g.fillText(ch, 1186, 144 + i * 16));
  roundRectPath(g, 1201, 248, 26, 26, 3); g.fillStyle = HAN.red; g.fill();
  g.fillStyle = HAN.paper; g.font = '600 11px ' + FONT_KAI; g.fillText('拓', 1208, 256); g.fillText('片', 1220, 267);
  g.restore();

  HAN_BG = L.c;
}

function hanBeam(ctx, beam, inkCol, paperCol) {
  const pts = beam.map(p => ({ x: p.x, y: p.y })), ws = beam.map(p => p.w);
  fillRibbon(ctx, pts, ws, inkCol);
  const inner = pts.slice(1, -1), iw = ws.slice(1, -1).map(w => w * .18);
  if (inner.length > 1) fillRibbon(ctx, inner, iw, paperCol);
}

function hanLeg(ctx, leg, inkCol, paperCol) {
  /* spurs */
  leg.spur.forEach(sp => {
    fillRibbon(ctx, sp.pts, sp.widths, inkCol);
    const p = sp.pts.slice(1, -1), w = sp.widths.slice(1, -1).map(v => v * .16);
    fillRibbon(ctx, p, w, paperCol);
  });
  fillDisc(ctx, leg.elbow.x, leg.elbow.y, 9.4 * leg.sc, inkCol);
  fillDisc(ctx, leg.wrist.x, leg.wrist.y, 7.4 * leg.sc, inkCol);
  fillRibbon(ctx, leg.upper, leg.upperW, inkCol);
  fillRibbon(ctx, leg.lower, leg.lowerW, inkCol);
  fillDisc(ctx, leg.elbow.x, leg.elbow.y, 9.4 * leg.sc, inkCol);
  /* claws: dark silhouette, each separated by paper cut */
  leg.claws.forEach(cl => {
    fillRibbon(ctx, cl, [6.4 * leg.sc, 5.2 * leg.sc, 3.2 * leg.sc, 1.0], inkCol);
  });
  /* engraving */
  const line = (pts, w) => { if (pts.length > 1) { const { L, R } = ribbonSides(pts, w); ctx.beginPath(); ctx.moveTo(L[0].x, L[0].y); for (let i = 1; i < L.length; i++) ctx.lineTo(L[i].x, L[i].y); for (let i = R.length - 1; i >= 0; i--) ctx.lineTo(R[i].x, R[i].y); ctx.closePath(); ctx.fillStyle = paperCol; ctx.fill(); } };
  line(leg.upper, [1.8 * leg.sc, 1.4 * leg.sc]);
  line(leg.lower, [1.6 * leg.sc, 1.2 * leg.sc]);
  ctx.save(); ctx.strokeStyle = paperCol; ctx.lineWidth = 1.7 * leg.sc;
  ctx.beginPath(); ctx.arc(leg.elbow.x, leg.elbow.y, 5.4 * leg.sc, 0, TAU); ctx.stroke();
  ctx.beginPath(); ctx.arc(leg.wrist.x, leg.wrist.y, 4.0 * leg.sc, 0, TAU); ctx.stroke();
  ctx.restore();
  leg.bead = true;
}

function drawHanDragon(ctx, rig, t) {
  const ink = HAN.ink, paper = HAN.paperHi, nodes = rig.nodes;
  const fsOf = j => 1;

  /* 1 · far limbs */
  rig.legs.filter(l => !l.near).forEach(l => hanLeg(ctx, l, ink, 'rgba(231,218,187,.9)'));
  /* 2 · far antler */
  rig.antlerFar.forEach(b => hanBeam(ctx, b, ink, 'rgba(231,218,187,.7)'));
  /* 3 · flame tail */
  rig.tail.forEach(tl => {
    fillRibbon(ctx, tl.pts, tl.widths.map(w => w * 1.06), ink);
    const p = tl.pts.slice(2, -2), w = tl.widths.slice(2, -2).map(v => v * .17 + .4);
    fillRibbon(ctx, p, w, 'rgba(231,218,187,.86)');
  });
  /* 4 · dorsal fins */
  rig.fins.forEach(f => {
    ctx.beginPath(); ctx.moveTo(f.a.x, f.a.y); ctx.quadraticCurveTo(f.mid.x, f.mid.y, f.tip.x, f.tip.y);
    ctx.quadraticCurveTo(f.b.x + (f.mid.x - f.tip.x) * .1, f.b.y + (f.mid.y - f.tip.y) * .1, f.b.x, f.b.y); ctx.closePath();
    ctx.fillStyle = ink; ctx.fill();
    ctx.strokeStyle = 'rgba(231,218,187,.8)'; ctx.lineWidth = 1.5; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo((f.a.x + f.b.x) / 2 + (f.baseDx || 0), (f.a.y + f.b.y) / 2 + (f.baseDy || 0)); ctx.lineTo(f.tip.x, f.tip.y); ctx.stroke();
  });
  /* 5 · body silhouette */
  const bodyPts = nodes.map(n => ({ x: n.x, y: n.y }));
  const bodyW = nodes.map(n => n.r * 2 + 2.5);
  fillRibbon(ctx, bodyPts, bodyW, ink);
  /* tail tip */
  fillDisc(ctx, nodes[NSP - 1].x, nodes[NSP - 1].y, nodes[NSP - 1].r + 1.4, ink);

  /* engraving on the black stone surface */
  ctx.save();
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  /* spine — a rhythmic dashed intaglio line */
  ctx.strokeStyle = 'rgba(233,220,190,.92)'; ctx.lineWidth = 2.5;
  ctx.setLineDash([27, 11, 5, 11]); ctx.lineDashOffset = -rig.sHead * .1;
  ctx.beginPath(); ctx.moveTo(nodes[2].x, nodes[2].y);
  for (let j = 3; j <= 43; j++) ctx.lineTo(nodes[j].x, nodes[j].y);
  ctx.stroke(); ctx.setLineDash([]);
  /* belly plates — curved engraved ribs */
  ctx.strokeStyle = 'rgba(231,218,187,.82)'; ctx.lineWidth = 2.0;
  for (let j = 4; j <= 37; j += 2) {
    const p = nodes[j], fs = fsOf(j), r = p.r, bs = -fs;
    ctx.beginPath();
    ctx.moveTo(p.x + p.nx * bs * r * .12 + p.tx * r * .4, p.y + p.ny * bs * r * .12 + p.ty * r * .4);
    ctx.quadraticCurveTo(p.x + p.nx * bs * r * .72 + p.tx * r * .38, p.y + p.ny * bs * r * .72 + p.ty * r * .38,
      p.x + p.nx * bs * r * .90 - p.tx * r * .18, p.y + p.ny * bs * r * .90 - p.ty * r * .18);
    ctx.stroke();
    /* tiny connecting belly tick */
    ctx.beginPath(); ctx.moveTo(p.x + p.nx * bs * r * .5, p.y + p.ny * bs * r * .5);
    const q = nodes[Math.min(47, j + 1)];
    ctx.lineTo(q.x + q.nx * bs * q.r * .62, q.y + q.ny * bs * q.r * .62); ctx.stroke();
  }
  /* scale scrolls along the back — limited, rhythmic */
  for (let j = 6; j <= 36; j += 3) {
    const p = nodes[j], fs = fsOf(j), r = p.r, sgn = (j / 3) % 2 ? 1 : -1;
    const cx = p.x + p.nx * fs * r * .42, cy = p.y + p.ny * fs * r * .42;
    ctx.strokeStyle = 'rgba(231,218,187,.8)'; ctx.lineWidth = 1.8;
    ctx.beginPath(); ctx.arc(cx, cy, r * .27, p.a + (sgn > 0 ? .3 : 2.5), p.a + (sgn > 0 ? 4.5 : 6.7)); ctx.stroke();
    ctx.beginPath(); ctx.arc(cx + p.tx * r * .08, cy + p.ty * r * .08, r * .11, 0, TAU); ctx.stroke();
  }
  ctx.restore();

  /* 6b · flowing mane riding over the neck and spine */
  rig.mane.forEach(lk => {
    fillRibbon(ctx, lk.pts, lk.widths.map(w => w * 1.08), ink);
    const p = lk.pts.slice(2, -1), w = lk.widths.slice(2, -1).map(v => v * .15 + .4);
    fillRibbon(ctx, p, w, 'rgba(233,220,190,.9)');
  });
  /* 7 · near limbs */
  rig.legs.filter(l => l.near).forEach(l => hanLeg(ctx, l, ink, 'rgba(233,220,190,.92)'));

  /* 8 · beard & near antler */
  rig.beard.forEach(lk => {
    fillRibbon(ctx, lk.pts, lk.widths, ink);
    const p = lk.pts.slice(1, -1), w = lk.widths.slice(1, -1).map(v => v * .16 + .3);
    fillRibbon(ctx, p, w, 'rgba(231,218,187,.8)');
  });
  rig.antlerNear.forEach(b => hanBeam(ctx, b, ink, 'rgba(233,220,190,.86)'));

  /* 9 · head */
  withHead(ctx, rig, () => {
    traceMouth(ctx, rig.head.jaw); ctx.fillStyle = paper; ctx.fill();
    withJaw(ctx, rig, () => {
      traceCmds(ctx, JAW_CMDS, 12); ctx.fillStyle = ink; ctx.fill();
      /* lower teeth, black against the paper mouth */
      LOWER_TEETH.forEach(t => {
        const p = jawPt(t[0], t[1], 0);
        ctx.beginPath(); ctx.moveTo(p[0] - 3.4, p[1] + 1.5); ctx.lineTo(p[0] + .4, p[1] - t[2]); ctx.lineTo(p[0] + 3.6, p[1] + 1.5); ctx.closePath(); ctx.fillStyle = ink; ctx.fill();
      });
    });
    traceCmds(ctx, HEAD_UPPER_CMDS, 12); ctx.fillStyle = ink; ctx.fill();
    /* upper fangs */
    UPPER_TEETH.forEach(t => {
      ctx.beginPath(); ctx.moveTo(t[0] - 3.6, t[1] - 1); ctx.lineTo(t[0] + .3, t[1] + t[2]); ctx.lineTo(t[0] + 3.8, t[1] - .6); ctx.closePath(); ctx.fillStyle = ink; ctx.fill();
    });
    /* eye: paper almond + ink pupil */
    traceEye(ctx); ctx.fillStyle = paper; ctx.fill();
    fillDisc(ctx, 21, -23.5, 5.6, ink); fillDisc(ctx, 22.5, -25.2, 1.5, paper);
    /* engraved brow */
    ctx.strokeStyle = paper; ctx.lineWidth = 2.6; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-4, -31); ctx.quadraticCurveTo(8, -44, 30, -37); ctx.quadraticCurveTo(42, -35.5, 51, -28); ctx.stroke();
    ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(4, -28); ctx.quadraticCurveTo(16, -37, 34, -31); ctx.stroke();
    /* snout bridge & nostril spiral */
    ctx.lineWidth = 1.9; ctx.beginPath(); ctx.moveTo(52, -21); ctx.quadraticCurveTo(70, -24, 85, -20); ctx.stroke();
    ctx.beginPath(); ctx.arc(91, -9, 6, .2, 5.3); ctx.stroke();
    ctx.beginPath(); ctx.arc(91.5, -8, 2.2, 0, TAU); ctx.stroke();
    /* cheek cloud scrolls */
    ctx.lineWidth = 1.8; ctx.beginPath(); ctx.arc(-7, -6, 11, .4, 4.7); ctx.stroke();
    ctx.beginPath(); ctx.arc(-3, -3, 5, .2, 5.6); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(8, 2); ctx.quadraticCurveTo(26, 1, 42, -4); ctx.stroke();
  });
  /* jaw engraving follows the rotated jaw */
  withHead(ctx, rig, () => withJaw(ctx, rig, () => {
    ctx.strokeStyle = 'rgba(233,220,190,.86)'; ctx.lineWidth = 1.8; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(8, 23); ctx.quadraticCurveTo(44, 27, 76, 21); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(40, 21); ctx.quadraticCurveTo(48, 25, 56, 22); ctx.stroke();
  }));

  /* 10 · whiskers */
  rig.whiskers.forEach((wk, wi) => {
    fillRibbon(ctx, wk.pts, wk.widths, ink);
    const p = wk.pts.slice(1, -1), w = wk.widths.slice(1, -1).map(v => v * .18 + .25);
    fillRibbon(ctx, p, w, wi === 0 ? 'rgba(231,218,187,.72)' : 'rgba(231,218,187,.86)');
  });

  /* 11 · worn-paper chips inside the silhouette, limited stipple outside */
  for (let i = 0; i < 26; i++) {
    const j = 4 + (i * 7) % 39, p = nodes[j], fs = fsOf(j);
    const off = (hash1(i * 3.1) - .5) * 1.5;
    const along = (hash1(i * 5.7) - .5) * 1.5;
    const x = p.x + p.nx * fs * p.r * off + p.tx * p.r * along;
    const y = p.y + p.ny * fs * p.r * off + p.ty * p.r * along;
    if (Math.hypot(x - p.x, y - p.y) > p.r * .82) continue;
    ctx.fillStyle = 'rgba(231,218,187,' + (.45 + hash1(i) * .35).toFixed(2) + ')';
    ctx.beginPath(); ctx.ellipse(x, y, 1 + hash1(i * 2.2) * 2.1, .7 + hash1(i * 4.4) * 1.3, hash1(i * 9) * 3, 0, TAU); ctx.fill();
  }
  for (let i = 0; i < 22; i++) {
    const j = 3 + (i * 11) % 42, p = nodes[j], fs = fsOf(j) * (i % 2 ? 1 : -1);
    const d = p.r + 5 + hash1(i * 1.7) * 10;
    ctx.fillStyle = 'rgba(25,20,16,' + (.18 + hash1(i * 2.9) * .22).toFixed(2) + ')';
    ctx.beginPath(); ctx.arc(p.x + p.nx * fs * d, p.y + p.ny * fs * d, .7 + hash1(i * 7.3) * 1.6, 0, TAU); ctx.fill();
  }
}

function drawHanTag(ctx, lt) {
  const a = smoothstep(.06, .42, lt);
  if (a <= 0.002) return;
  const slide = (1 - smoothstep(.06, .5, lt)) * -16;
  ctx.save(); ctx.globalAlpha = a; ctx.translate(54 + slide, 48);
  /* paper cartouche with ink border */
  ctx.fillStyle = 'rgba(228,214,184,.95)'; roundRectPath(ctx, 0, 0, 308, 66, 3); ctx.fill();
  ctx.strokeStyle = HAN.ink; ctx.lineWidth = 2.4; ctx.stroke();
  ctx.strokeStyle = 'rgba(25,20,16,.4)'; ctx.lineWidth = 1; ctx.strokeRect(4.5, 4.5, 299, 57);
  roundRectPath(ctx, 12, 13, 38, 38, 4); ctx.fillStyle = HAN.red; ctx.fill();
  ctx.fillStyle = '#efe2c6'; ctx.font = '700 24px ' + FONT_KAI; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText('壹', 31, 34);
  ctx.fillStyle = HAN.ink; ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
  ctx.font = '700 26px ' + FONT_KAI; ctx.fillText('汉画像石拓片', 64, 34);
  ctx.font = '600 10px ' + FONT_SANS; ctx.fillStyle = 'rgba(30,24,18,.72)';
  drawSpaced(ctx, 'HAN STONE RELIEF · RUBBING', 65, 52, 1.8);
  ctx.restore();
}

function drawHan(ctx, tAbs, lt) {
  blitLayer(ctx, { c: HAN_BG });
  /* slow ink motes floating above the paper */
  ctx.save();
  for (let i = 0; i < 14; i++) {
    const x = mod(hash1(i * 4.1) * W + tAbs * (2 + hash1(i) * 4), W);
    const y = 80 + hash1(i * 7.7) * (H - 160) + Math.sin(tAbs * .7 + i) * 9;
    ctx.fillStyle = 'rgba(40,30,20,' + (.04 + hash1(i * 2.3) * .07).toFixed(3) + ')';
    ctx.beginPath(); ctx.arc(x, y, .9 + hash1(i * 3.1) * 1.8, 0, TAU); ctx.fill();
  }
  ctx.restore();
  const rig = buildRig(tAbs);
  ctx.save(); drawHanDragon(ctx, rig, tAbs); ctx.restore();
  drawHanTag(ctx, lt);
}
