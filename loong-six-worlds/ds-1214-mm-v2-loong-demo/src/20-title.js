/* ==========================================================================
   20-title.js — 1.0 s opening title card 《龙行六界》
   ========================================================================== */
const TitleCard = (() => {
  let bg = null;
  const ACCENTS = ['#e6d7bb', '#9db4b5', '#e0352b', '#e2ad5b', '#19e6ff', '#ffc83d'];

  function init() {
    bg = makeBgCache(x => {
      const r = rng(1201);
      // deep ink-teal ground
      let g = x.createRadialGradient(640, 330, 40, 640, 360, 780);
      g.addColorStop(0, '#1a3036'); g.addColorStop(0.42, '#0e1c21'); g.addColorStop(1, '#050a0c');
      x.fillStyle = g; x.fillRect(0, 0, W, H);
      // warm breath upper-right, jade lower-left
      let rg = x.createRadialGradient(1010, 120, 0, 1010, 120, 420);
      rg.addColorStop(0, 'rgba(214,168,94,.17)'); rg.addColorStop(1, 'rgba(214,168,94,0)');
      x.fillStyle = rg; x.fillRect(0, 0, W, H);
      rg = x.createRadialGradient(220, 620, 0, 220, 620, 420);
      rg.addColorStop(0, 'rgba(70,150,150,.14)'); rg.addColorStop(1, 'rgba(70,150,150,0)');
      x.fillStyle = rg; x.fillRect(0, 0, W, H);
      // huge ghostly 龍 behind the title
      x.save(); x.textAlign = 'center'; x.textBaseline = 'middle';
      x.font = '700 520px ' + FONT_SERIF; x.fillStyle = 'rgba(220,190,130,.035)';
      x.fillText('龍', 640, 352); x.restore();
      // distant ink ridges along the bottom
      for (let layer = 0; layer < 3; layer++) {
        x.beginPath(); x.moveTo(0, H);
        for (let px = 0; px <= W; px += 24) {
          const yy = 590 + layer * 32 + (fbm1(px * 0.004 + layer * 9.1, 4) - 0.5) * (70 - layer * 14) + Math.sin(px * 0.006 + layer) * 16;
          x.lineTo(px, yy);
        }
        x.lineTo(W, H); x.closePath();
        x.fillStyle = ['rgba(5,12,14,.62)', 'rgba(4,9,11,.78)', 'rgba(2,6,8,.92)'][layer]; x.fill();
      }
      // six faint coloured ribbons, one per world, sweeping across the dark
      const cols = ['#d9c7a3', '#9fb6b6', '#d4662f', '#d9a441', '#19e6ff', '#ffc83d'];
      x.save(); x.lineCap = 'round';
      for (let i = 0; i < 6; i++) {
        const yy = 120 + i * 92;
        x.strokeStyle = rgba(cols[i], 0.08); x.lineWidth = 22;
        x.beginPath(); x.moveTo(-60, yy + 40);
        x.bezierCurveTo(300, yy - 70 + i * 10, 720, yy + 110 - i * 8, 1340, yy - 30);
        x.stroke();
      }
      x.restore();
      // gold dust
      for (let i = 0; i < 160; i++) {
        const px = r() * W, py = r() * H, rr = 0.6 + r() * 1.8;
        x.fillStyle = r() > 0.4 ? 'rgba(240,214,160,' + (0.08 + r() * 0.32) + ')' : 'rgba(180,225,225,' + (0.04 + r() * 0.16) + ')';
        x.beginPath(); x.arc(px, py, rr, 0, TAU); x.fill();
      }
      // fine grain
      for (let i = 0; i < 3600; i++) { x.fillStyle = r() > 0.5 ? 'rgba(255,244,218,' + (0.02 + r() * 0.05) + ')' : 'rgba(0,0,0,' + (0.04 + r() * 0.1) + ')'; x.fillRect(r() * W, r() * H, 1 + r() * 1.6, 1 + r() * 1.4); }
      // subtle vignette
      const vg = x.createRadialGradient(W / 2, H / 2, 280, W / 2, H / 2, 800);
      vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,.55)');
      x.fillStyle = vg; x.fillRect(0, 0, W, H);
      // thin double gilded frame
      x.strokeStyle = '#020506'; x.lineWidth = 12; x.strokeRect(6, 6, W - 12, H - 12);
      x.strokeStyle = 'rgba(218,184,116,.5)'; x.lineWidth = 1.5; x.strokeRect(22, 22, W - 44, H - 44);
      x.strokeStyle = 'rgba(218,184,116,.24)'; x.lineWidth = 1; x.strokeRect(28, 28, W - 56, H - 56);
      // corner ornaments
      x.strokeStyle = 'rgba(232,201,138,.75)'; x.lineWidth = 2.2; x.lineCap = 'square';
      for (const [cx, cy, dx, dy] of [[22, 22, 1, 1], [W - 22, 22, -1, 1], [22, H - 22, 1, -1], [W - 22, H - 22, -1, -1]]) {
        x.beginPath(); x.moveTo(cx + dx * 34, cy); x.lineTo(cx, cy); x.lineTo(cx, cy + dy * 34); x.stroke();
        x.beginPath(); x.moveTo(cx + dx * 14, cy + dy * 14); x.lineTo(cx + dx * 26, cy + dy * 14); x.moveTo(cx + dx * 14, cy + dy * 14); x.lineTo(cx + dx * 14, cy + dy * 26); x.stroke();
      }
    });
  }

  function innerPts(pts, cx, cy, k) { return pts.map(p => [cx + (p[0] - cx) * k, cy + (p[1] - cy) * k]); }

  /* gilded ink dragon that lives inside the title card — the left half of the very first cut */
  function drawTitleDragon(c, rig) {
    const G = 'rgba(230,194,126,', HI = 'rgba(255,241,211,', DK = 'rgba(5,11,13,';
    const sc = rig.scale;
    function leg(l, far) {
      const a = far ? 0.56 : 1;
      const segs = [[l.root, l.elbow, l.w1 * 0.8, l.w2 * 0.8], [l.elbow, l.wrist, l.w2 * 0.8, l.w3 * 0.8]];
      for (const [p0, p1, wa, wb] of segs) {
        c.lineCap = 'round';
        c.strokeStyle = DK + (0.72 * a) + ')'; c.lineWidth = (wa + wb) + 5; c.beginPath(); c.moveTo(p0[0], p0[1]); c.lineTo(p1[0], p1[1]); c.stroke();
        c.strokeStyle = G + (0.34 * a) + ')'; c.lineWidth = (wa + wb); c.beginPath(); c.moveTo(p0[0], p0[1]); c.lineTo(p1[0], p1[1]); c.stroke();
        c.strokeStyle = HI + (0.62 * a) + ')'; c.lineWidth = Math.max(1.4, wa * 0.42); c.beginPath(); c.moveTo(p0[0], p0[1]); c.lineTo(p1[0], p1[1]); c.stroke();
      }
      for (const cl of l.claws) {
        const cp = catmull(cl, 4);
        ribbonPath(c, cp, 8.6 * l.sc, 1.0 * l.sc, 0.86); c.fillStyle = DK + (0.8 * a) + ')'; c.fill();
        ribbonPath(c, cp, 6.6 * l.sc, 0.8 * l.sc, 0.86); c.fillStyle = G + (0.46 * a) + ')'; c.fill();
        c.strokeStyle = HI + (0.7 * a) + ')'; c.lineWidth = 1.2 * l.sc; c.lineCap = 'round'; c.beginPath(); smoothOpenPath(c, cp.slice(1, -1), true, 0.5); c.stroke();
      }
      c.fillStyle = DK + (0.85 * a) + ')'; c.beginPath(); c.arc(l.elbow[0], l.elbow[1], l.w2 * 0.62, 0, TAU); c.fill();
      c.strokeStyle = G + (0.86 * a) + ')'; c.lineWidth = 1.8 * l.sc; c.beginPath(); c.arc(l.elbow[0], l.elbow[1], l.w2 * 0.55, 0, TAU); c.stroke();
      c.strokeStyle = HI + (0.7 * a) + ')'; c.lineWidth = 1.2 * l.sc; c.beginPath(); c.arc(l.elbow[0], l.elbow[1], l.w2 * 0.22, 0, TAU); c.stroke();
      c.fillStyle = DK + (0.85 * a) + ')'; c.beginPath(); c.arc(l.hand[0], l.hand[1], l.w3 * 0.72, 0, TAU); c.fill();
      c.strokeStyle = G + (0.86 * a) + ')'; c.lineWidth = 1.6 * l.sc; c.beginPath(); c.arc(l.wrist[0], l.wrist[1], l.w3 * 0.6, 0, TAU); c.stroke();
    }
    c.save();
    c.globalAlpha = 0.74;
    // tail flames
    for (const t of rig.tailTuft) {
      const cp = catmull(t.pts, 3);
      ribbonPath(c, cp, t.w, 0.8 * sc, 0.9); c.fillStyle = G + '.28)'; c.fill();
      c.strokeStyle = HI + '.6)'; c.lineWidth = 1.4 * sc; c.lineCap = 'round'; c.beginPath(); smoothOpenPath(c, t.pts.slice(1, 7), true, 0.5); c.stroke();
    }
    // dorsal spikes
    for (const rd of rig.ridge) {
      const h = rd.h * (rd.k % 2 ? 0.82 : 1.05);
      c.beginPath(); c.moveTo(rd.x - rd.tx * 6 * sc, rd.y - rd.ty * 6 * sc);
      c.lineTo(rd.x + rd.ox * h + rd.tx * 2.5 * sc, rd.y + rd.oy * h + rd.ty * 2.5 * sc);
      c.lineTo(rd.x + rd.tx * 7 * sc, rd.y + rd.ty * 7 * sc); c.closePath();
      c.fillStyle = G + '.42)'; c.fill();
    }
    // mane
    for (const m of rig.mane) {
      const cp = catmull(m.pts, 3);
      ribbonPath(c, cp, m.w, 0.7 * sc, 0.9); c.fillStyle = G + '.26)'; c.fill();
      c.strokeStyle = HI + '.55)'; c.lineWidth = 1.5 * sc; c.lineCap = 'round'; c.beginPath(); smoothOpenPath(c, m.pts.slice(1, 8), true, 0.5); c.stroke();
    }
    // far legs
    c.globalAlpha = 0.5;
    for (const l of rig.legs) if (l.far) leg(l, true);
    c.globalAlpha = 0.74;
    // body — dark glass with gilded engraved scales
    bodyPath(c, rig); c.fillStyle = DK + '.72)'; c.fill();
    c.save(); bodyPath(c, rig); c.clip();
    c.strokeStyle = G + '.5)'; c.lineWidth = 1.55 * Math.max(0.8, sc);
    for (let i = 2; i <= rig.N - 3; i++) {
      const f = rig.frames[i], ang = Math.atan2(f.fwdY, f.fwdX), r = f.r;
      if (r < 9 * sc) continue;
      for (const l of (i % 2 === 0 ? [-0.42, 0.1] : [-0.1, 0.42])) {
        c.save(); c.translate(f.x + f.downX * r * l, f.y + f.downY * r * l); c.rotate(ang);
        c.beginPath(); c.arc(0, 0, r * 0.46, 0.13 * Math.PI, 0.87 * Math.PI); c.stroke(); c.restore();
      }
    }
    c.strokeStyle = HI + '.38)'; c.lineWidth = 1.8 * Math.max(0.8, sc);
    for (const side of [-1, 1]) {
      c.beginPath();
      for (let i = 1; i < rig.N; i++) { const f = rig.frames[i], rr = f.r - 6.5 * sc; const X = f.x + f.downX * rr * side, Y = f.y + f.downY * rr * side; if (i === 1) c.moveTo(X, Y); else c.lineTo(X, Y); }
      c.stroke();
    }
    c.restore();
    // glowing gilded silhouette
    bodyPath(c, rig); c.strokeStyle = G + '.12)'; c.lineWidth = 10 * Math.max(0.85, sc); c.stroke();
    bodyPath(c, rig); c.strokeStyle = G + '.86)'; c.lineWidth = 2.6 * Math.max(0.85, sc); c.stroke();
    bodyPath(c, rig); c.strokeStyle = HI + '.62)'; c.lineWidth = 1.05; c.stroke();
    // near legs
    for (const l of rig.legs) if (!l.far) leg(l, false);
    // head (local coordinates)
    const h = rig.head, s = h.scale;
    c.save(); c.translate(h.x, h.y); c.rotate(h.angle); c.scale(s, s);
    // antlers
    for (const a of rig.antlers) {
      const al = a.far ? 0.55 : 1;
      const main = catmull(a.main, 4);
      ribbonPath(c, main, a.far ? 8 : 10.5, 2.6, 0.86); c.fillStyle = G + (0.24 * al) + ')'; c.fill();
      for (const tn of a.tines) { ribbonPath(c, catmull(tn, 4), a.far ? 5 : 6.4, 1.4, 0.86); c.fillStyle = G + (0.22 * al) + ')'; c.fill(); }
      c.strokeStyle = G + (0.15 * al) + ')'; c.lineWidth = a.far ? 6.4 : 7.6; c.lineCap = 'round'; c.lineJoin = 'round';
      c.beginPath(); smoothOpenPath(c, main, true, 0.5); c.stroke();
      for (const tn of a.tines) { c.beginPath(); smoothOpenPath(c, tn, true, 0.5); c.stroke(); }
      c.strokeStyle = G + (0.92 * al) + ')'; c.lineWidth = a.far ? 2.0 : 2.6;
      c.beginPath(); smoothOpenPath(c, main, true, 0.5); c.stroke();
      c.lineWidth = a.far ? 1.7 : 2.1;
      for (const tn of a.tines) { c.beginPath(); smoothOpenPath(c, tn, true, 0.5); c.stroke(); }
      c.strokeStyle = HI + (0.65 * al) + ')'; c.lineWidth = 0.9; c.beginPath(); smoothOpenPath(c, main, true, 0.5); c.stroke();
    }
    // mouth
    c.beginPath(); smoothClosedPath(c, HEAD.mouth, 0.45); c.fillStyle = DK + '.9)'; c.fill();
    // lower jaw
    c.save(); c.translate(HEAD.hinge[0], HEAD.hinge[1]); c.rotate(h.jaw); c.translate(-HEAD.hinge[0], -HEAD.hinge[1]);
    c.beginPath(); smoothClosedPath(c, HEAD.jaw, 0.45); c.fillStyle = 'rgba(22,34,34,.86)'; c.fill();
    c.strokeStyle = G + '.9)'; c.lineWidth = 2.3; c.stroke();
    c.fillStyle = 'rgba(248,236,208,.92)'; for (const tt of HEAD.teethLower) { c.beginPath(); polyPath(c, tt, true); c.fill(); }
    c.restore();
    // upper head
    c.beginPath(); smoothClosedPath(c, HEAD.upper, 0.48);
    const hg = c.createLinearGradient(0, -42, 0, 22); hg.addColorStop(0, 'rgba(34,50,48,.92)'); hg.addColorStop(0.55, 'rgba(12,22,24,.94)'); hg.addColorStop(1, 'rgba(5,11,13,.95)');
    c.fillStyle = hg; c.fill();
    c.strokeStyle = G + '.16)'; c.lineWidth = 8.5; c.lineJoin = 'round'; c.stroke();
    c.strokeStyle = G + '.95)'; c.lineWidth = 2.6; c.stroke();
    // inner etched lines
    c.strokeStyle = G + '.68)'; c.lineWidth = 1.7; c.lineCap = 'round';
    c.beginPath(); smoothOpenPath(c, innerPts(HEAD.upper, 20, -10, 0.82), true, 0.45); c.stroke();
    c.beginPath(); smoothOpenPath(c, HEAD.brow, true, 0.5); c.stroke();
    c.lineWidth = 1.4; c.beginPath(); smoothOpenPath(c, HEAD.cheek, true, 0.5); c.stroke();
    c.beginPath(); smoothOpenPath(c, HEAD.nostril, true, 0.5); c.stroke();
    c.fillStyle = 'rgba(248,236,208,.95)'; for (const tt of HEAD.teethUpper) { c.beginPath(); polyPath(c, tt, true); c.fill(); }
    // eye
    c.save(); c.translate(HEAD.eye[0], HEAD.eye[1]); c.rotate(HEAD.eye[4]);
    c.beginPath(); c.ellipse(0, 0, HEAD.eye[2] + 2.4, HEAD.eye[3] + 2.2, 0, 0, TAU); c.fillStyle = G + '.22)'; c.fill();
    c.beginPath(); c.ellipse(0, 0, HEAD.eye[2], HEAD.eye[3], 0, 0, TAU); c.fillStyle = '#fff1cb'; c.fill();
    c.beginPath(); c.arc(1.8, 0.2, 2.6, 0, TAU); c.fillStyle = '#1a130b'; c.fill();
    c.restore();
    c.restore();
    // beard & whiskers
    for (const b of rig.beard) {
      const cp = catmull(b.pts, 3);
      ribbonPath(c, cp, b.w, b.tip, 0.9); c.fillStyle = G + '.3)'; c.fill();
      c.strokeStyle = HI + '.62)'; c.lineWidth = 1.3 * sc; c.beginPath(); smoothOpenPath(c, b.pts.slice(1, 4), true, 0.5); c.stroke();
    }
    for (const w of rig.whiskers) {
      const cp = catmull(w.pts, 3);
      ribbonPath(c, cp, w.w * 1.05, w.tip, 0.85); c.fillStyle = DK + '.7)'; c.fill();
      ribbonPath(c, cp, w.w * 0.8, w.tip, 0.85); c.fillStyle = G + '.44)'; c.fill();
      c.strokeStyle = HI + '.14)'; c.lineWidth = 8 * sc; c.lineCap = 'round'; c.beginPath(); smoothOpenPath(c, w.pts.slice(1, 12), true, 0.5); c.stroke();
      c.strokeStyle = HI + '.82)'; c.lineWidth = 1.7 * sc; c.beginPath(); smoothOpenPath(c, w.pts.slice(1, 12), true, 0.5); c.stroke();
    }
    c.restore();
  }

  function draw(ctx, t, rig) {
    ctx.drawImage(bg, 0, 0, W, H);
    if (rig) drawTitleDragon(ctx, rig);
    // drifting gold dust
    for (let i = 0; i < 36; i++) {
      const bx = hash1(i * 3.7) * W, by = hash1(i * 7.3 + 1) * H;
      const px = wrap(bx + Math.sin(t * 1.8 + i) * 22 + t * 34 * (hash1(i) - 0.3), W);
      const py = wrap(by - t * 46 * (0.4 + hash1(i * 1.9)), H);
      ctx.fillStyle = 'rgba(244,220,164,' + (0.25 + 0.5 * hash1(i * 2.3)) * Math.sin(Math.min(1, t * 3 + 0.2) * Math.PI / 2) + ')';
      ctx.beginPath(); ctx.arc(px, py, 1 + hash1(i * 5.1) * 1.7, 0, TAU); ctx.fill();
    }
    ctx.save();
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';

    // eyebrow
    const pe = easeOutCubic(clamp((t - 0.02) / 0.32));
    ctx.globalAlpha = pe * 0.72;
    ctx.fillStyle = '#dec28d';
    ctx.font = '600 14px ' + FONT_LATIN;
    ctx.fillText(spaced('A LOONG THROUGH SIX WORLDS', 4), 640, 168);
    ctx.font = '500 13px ' + FONT_SANS;
    ctx.globalAlpha = pe * 0.5;
    ctx.fillText('一 条 东 方 龙  ·  六 重 画 境  ·  一 条 不 断 的 航 迹', 640, 196);
    ctx.globalAlpha = 1;

    // four title characters, quick staggered rise
    const chars = ['龙', '行', '六', '界'];
    const xs = [640 - 255, 640 - 85, 640 + 85, 640 + 255];
    for (let i = 0; i < 4; i++) {
      const p = easeOutCubic(clamp((t - 0.015 - i * 0.042) / 0.28));
      if (p <= 0) continue;
      ctx.save();
      ctx.translate(xs[i], 336 + (1 - p) * 26);
      ctx.globalAlpha = p;
      ctx.font = '900 154px ' + FONT_SERIF;
      const g = ctx.createLinearGradient(0, -84, 0, 82);
      g.addColorStop(0, '#fff4d8'); g.addColorStop(0.42, '#eccd8d'); g.addColorStop(0.8, '#c4954f'); g.addColorStop(1, '#a17438');
      ctx.fillStyle = 'rgba(0,0,0,.42)';
      ctx.fillText(chars[i], 0, 7);
      ctx.fillStyle = g;
      ctx.fillText(chars[i], 0, 0);
      ctx.strokeStyle = 'rgba(255,246,224,.28)'; ctx.lineWidth = 1.2;
      ctx.strokeText(chars[i], 0, 0);
      ctx.restore();
    }

    // ornament line growing from the centre
    const pl = easeOutCubic(clamp((t - 0.2) / 0.3));
    if (pl > 0) {
      ctx.save();
      ctx.strokeStyle = 'rgba(224,194,134,.78)'; ctx.lineWidth = 1.6; ctx.lineCap = 'round';
      const half = 176 * pl;
      ctx.beginPath(); ctx.moveTo(640 - half, 426); ctx.lineTo(640 - 20, 426); ctx.moveTo(640 + 20, 426); ctx.lineTo(640 + half, 426); ctx.stroke();
      ctx.fillStyle = '#e2c487'; ctx.save(); ctx.translate(640, 426); ctx.rotate(Math.PI / 4); ctx.fillRect(-4.5, -4.5, 9, 9); ctx.restore();
      ctx.beginPath(); ctx.arc(640 - half - 10, 426, 2.4, 0, TAU); ctx.fill();
      ctx.beginPath(); ctx.arc(640 + half + 10, 426, 2.4, 0, TAU); ctx.fill();
      ctx.restore();
    }

    // subtitle
    const ps = easeOutCubic(clamp((t - 0.26) / 0.3));
    if (ps > 0) {
      ctx.globalAlpha = ps * 0.92;
      ctx.fillStyle = '#f0e3c8';
      ctx.font = '600 23px ' + FONT_SERIF;
      ctx.fillText('汉石  ·  宋墨  ·  剪纸  ·  机关  ·  霓虹  ·  像素', 640, 470);
      ctx.globalAlpha = ps * 0.55;
      ctx.fillStyle = '#d6bb8a';
      ctx.font = '500 12.5px ' + FONT_LATIN;
      ctx.fillText(spaced('ONE DRAGON   ·   SIX MEDIUMS   ·   ONE CONTINUOUS FLIGHT', 2), 640, 504);
      ctx.globalAlpha = 1;
    }

    // red seal stamps down
    const pq = clamp((t - 0.34) / 0.16);
    if (pq > 0) {
      const sc = 1 + (1 - easeOutCubic(pq)) * 0.6;
      ctx.save(); ctx.translate(654, 412); ctx.rotate(-0.05); ctx.scale(sc, sc); ctx.globalAlpha = easeOutCubic(pq);
      ctx.fillStyle = '#a52a22'; roundRectPath(ctx, -24, -24, 48, 48, 4); ctx.fill();
      ctx.strokeStyle = 'rgba(246,226,196,.55)'; ctx.lineWidth = 1.3; roundRectPath(ctx, -20.5, -20.5, 41, 41, 2.5); ctx.stroke();
      ctx.fillStyle = '#f6e2c4'; ctx.font = '700 25px ' + FONT_SERIF; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText('龍', 0, 1);
      ctx.restore();
      // seal sits to the right of the ornament line, small vertical caption beside it
      ctx.save(); ctx.globalAlpha = easeOutCubic(pq) * 0.7; ctx.fillStyle = '#d9bf90'; ctx.font = '500 12px ' + FONT_SERIF;
      ctx.fillText('六', 696, 402); ctx.fillText('界', 696, 422); ctx.restore();
    }

    // six little world gems
    const pg = easeOutCubic(clamp((t - 0.32) / 0.3));
    if (pg > 0) {
      ctx.save(); ctx.globalAlpha = pg;
      for (let i = 0; i < 6; i++) {
        const gx = 640 + (i - 2.5) * 44, gy = 566 + Math.sin(i * 1.3) * 2;
        ctx.save(); ctx.translate(gx, gy); ctx.rotate(Math.PI / 4);
        ctx.fillStyle = ACCENTS[i]; ctx.globalAlpha = pg * 0.85; ctx.fillRect(-5, -5, 10, 10);
        ctx.strokeStyle = rgba('#f4e6cc', 0.35); ctx.lineWidth = 1; ctx.globalAlpha = pg; ctx.strokeRect(-4.5, -4.5, 9, 9);
        ctx.restore();
      }
      ctx.restore();
    }
    ctx.restore();
  }

  return { init, draw };
})();

function spaced(text, n) {
  // manual tracking for environments without ctx.letterSpacing
  let out = '';
  for (let i = 0; i < text.length; i++) { out += text[i]; if (i < text.length - 1) out += ' '.repeat(n); }
  return out;
}
