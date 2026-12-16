/* ==========================================================================
   21-han.js — World 1 · 汉画像石拓片 (Han stone-relief rubbing)
   Ink-black on grainy paper, chiselled / engraved paper-coloured lines, stipple.
   ========================================================================== */
const HanWorld = (() => {
  const INK = '#17130e';
  const INK2 = '#282019';
  const PAPER = '#e6d7bb';
  let bg = null, speckTile = null;

  function makeSpeckTile() {
    const c = makeCanvas(320, 320), x = c.getContext('2d');
    const r = rng(4127);
    for (let i = 0; i < 900; i++) {
      const a = 0.12 + r() * 0.4, s = 1 + Math.floor(r() * 2.2);
      x.fillStyle = 'rgba(232,218,188,' + a.toFixed(3) + ')';
      x.fillRect(r() * 320, r() * 320, s, s * (0.6 + r()));
    }
    return c;
  }

  /* stylised Han cloud-scroll: solid ink mass with paper-white spiral engraving */
  function cloud(ctx, px, py, s, flip, alpha) {
    ctx.save();
    ctx.translate(px, py); ctx.scale(s * flip, s); ctx.globalAlpha = alpha == null ? 1 : alpha;
    ctx.fillStyle = INK;
    ctx.beginPath();
    ctx.moveTo(-128, 12);
    ctx.bezierCurveTo(-112, -4, -92, 10, -74, 2);
    ctx.bezierCurveTo(-66, -28, -24, -34, -10, -8);
    ctx.bezierCurveTo(2, -42, 52, -42, 64, -8);
    ctx.bezierCurveTo(86, -26, 124, -12, 146, 8);
    ctx.bezierCurveTo(112, 22, 72, 18, 42, 22);
    ctx.bezierCurveTo(10, 32, -42, 28, -72, 20);
    ctx.bezierCurveTo(-96, 30, -118, 26, -128, 12);
    ctx.closePath(); ctx.fill();
    // trailing ribbons
    ctx.strokeStyle = INK; ctx.lineCap = 'round';
    for (let k = 0; k < 3; k++) {
      ctx.lineWidth = 9 - k * 2.2;
      ctx.beginPath();
      ctx.moveTo(132, 6 + k * 5);
      ctx.bezierCurveTo(164, -8 + k * 9, 188, 22 + k * 4, 216 - k * 8, 8 + k * 7);
      ctx.stroke();
    }
    // paper-coloured engraved spirals
    ctx.strokeStyle = 'rgba(230,215,187,.88)'; ctx.lineWidth = 2.3;
    const spir = [[-46, 2, 20, 1.1], [26, -10, 25, 1.25], [92, 2, 18, 1.0]];
    for (const [cx, cy, R, turns] of spir) {
      ctx.beginPath();
      for (let i = 0; i <= 34; i++) {
        const a = i / 34 * TAU * turns, rr = R * (1 - i / 38);
        const X = cx + Math.cos(a) * rr, Y = cy + Math.sin(a) * rr * 0.82;
        if (i === 0) ctx.moveTo(X, Y); else ctx.lineTo(X, Y);
      }
      ctx.stroke();
    }
    ctx.beginPath(); ctx.moveTo(-102, 10); ctx.quadraticCurveTo(-86, -5, -70, 8); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(60, 13); ctx.quadraticCurveTo(96, 4, 134, 12); ctx.stroke();
    ctx.restore();
  }

  function init() {
    speckTile = makeSpeckTile();
    bg = makeBgCache(x => {
      const r = rng(1107);
      // aged paper ground
      const g = x.createLinearGradient(0, 0, W, H);
      g.addColorStop(0, '#dccfb4'); g.addColorStop(0.45, '#d3c3a5'); g.addColorStop(1, '#cbbb9b');
      x.fillStyle = g; x.fillRect(0, 0, W, H);
      // uneven ink wash / tea stains
      for (let i = 0; i < 46; i++) {
        const px = r() * W, py = r() * H, rr = 70 + r() * 240;
        const gg = x.createRadialGradient(px, py, 0, px, py, rr);
        const warm = r() > 0.5;
        gg.addColorStop(0, warm ? 'rgba(96,72,42,' + (0.03 + r() * 0.05) + ')' : 'rgba(35,28,20,' + (0.02 + r() * 0.045) + ')');
        gg.addColorStop(1, 'rgba(0,0,0,0)');
        x.fillStyle = gg; x.fillRect(px - rr, py - rr, rr * 2, rr * 2);
      }

      /* ---------- static background motifs (ink masses) ---------- */
      // faint far frieze clouds
      cloud(x, 250, 236, 0.62, 1, 0.22);
      cloud(x, 1032, 330, 0.55, -1, 0.18);

      // sun disc, top right
      const sx = 1128, sy = 152, sr = 64;
      x.fillStyle = INK;
      x.beginPath(); x.arc(sx, sy, sr, 0, TAU); x.fill();
      // three-legged crow inside the sun (paper-white line engraving)
      x.save(); x.translate(sx, sy);
      x.strokeStyle = 'rgba(230,215,187,.9)'; x.lineWidth = 2.4; x.lineCap = 'round'; x.lineJoin = 'round';
      x.beginPath(); x.arc(0, 0, sr - 10, 0.15, TAU - 0.25); x.stroke();
      x.beginPath(); x.arc(0, 0, sr - 19, 0.3, TAU - 0.5); x.stroke();
      // crow body
      x.fillStyle = 'rgba(230,215,187,.92)';
      x.beginPath(); x.ellipse(0, 4, 21, 12, -0.18, 0, TAU); x.fill();
      x.beginPath(); x.arc(19, -6, 8, 0, TAU); x.fill();       // head
      x.beginPath(); x.moveTo(26, -7); x.lineTo(38, -2); x.lineTo(26, 0); x.closePath(); x.fill(); // beak
      x.beginPath(); x.moveTo(-6, 0); x.quadraticCurveTo(-28, -20, -38, -2); x.quadraticCurveTo(-20, -8, -6, 6); x.fill(); // wing
      x.beginPath(); x.moveTo(0, -8); x.quadraticCurveTo(4, -26, 20, -28); x.quadraticCurveTo(8, -18, 8, -6); x.fill();
      x.strokeStyle = 'rgba(230,215,187,.92)'; x.lineWidth = 3;
      for (const lx of [-8, 1, 10]) { x.beginPath(); x.moveTo(lx, 14); x.lineTo(lx - 4, 28); x.lineTo(lx + 4, 30); x.stroke(); }
      x.restore();

      // far hills + bottom frieze
      x.fillStyle = INK;
      // left hill cluster
      x.beginPath(); x.moveTo(16, 660); x.quadraticCurveTo(70, 590, 128, 612); x.quadraticCurveTo(168, 560, 220, 602);
      x.quadraticCurveTo(265, 580, 318, 618); x.quadraticCurveTo(370, 600, 430, 660); x.closePath(); x.fill();
      // right hill cluster
      x.beginPath(); x.moveTo(820, 660); x.quadraticCurveTo(890, 598, 938, 610); x.quadraticCurveTo(984, 562, 1042, 606);
      x.quadraticCurveTo(1092, 584, 1148, 618); x.quadraticCurveTo(1200, 600, 1264, 660); x.closePath(); x.fill();
      // engraved contours + stipple on hills
      x.strokeStyle = 'rgba(230,215,187,.62)'; x.lineWidth = 2.2; x.lineCap = 'round';
      for (const off of [[74, 616, 190, 640, 420, 650], [874, 624, 1030, 640, 1250, 648]]) {
        x.beginPath(); x.moveTo(off[0], off[1]); x.quadraticCurveTo(off[2], off[3] - 22, off[4], off[5]); x.stroke();
      }
      x.fillStyle = 'rgba(230,215,187,.55)';
      for (let i = 0; i < 130; i++) {
        const side = i % 2 === 0;
        const px = side ? 34 + r() * 390 : 826 + r() * 424;
        const py = 626 + r() * 26;
        x.fillRect(px, py, 1.6 + r() * 1.4, 1.6 + r() * 1.4);
      }

      // Han que gate tower (left)
      x.save(); x.translate(92, 430);
      x.fillStyle = INK;
      const gx = 0;
      x.fillRect(gx + 12, 64, 12, 152); x.fillRect(gx + 78, 64, 12, 152);         // pillars
      x.fillRect(gx + 42, 74, 8, 142);
      // lower roof
      x.beginPath(); x.moveTo(gx - 8, 70); x.quadraticCurveTo(gx + 20, 66, gx + 50, 46); x.quadraticCurveTo(gx + 82, 66, gx + 112, 70);
      x.lineTo(gx + 118, 78); x.lineTo(gx - 14, 78); x.closePath(); x.fill();
      // upper tower
      x.fillRect(gx + 24, 16, 52, 32);
      x.beginPath(); x.moveTo(gx + 10, 22); x.quadraticCurveTo(gx + 34, 20, gx + 50, 2); x.quadraticCurveTo(gx + 68, 20, gx + 94, 22);
      x.lineTo(gx + 100, 28); x.lineTo(gx + 4, 28); x.closePath(); x.fill();
      x.fillStyle = 'rgba(230,215,187,.82)';
      for (let k = 0; k < 4; k++) x.fillRect(gx + 18 + k * 3, 68 + k * 2, 86, 1.8);
      x.fillRect(gx + 16, 86, 10, 1.8); x.fillRect(gx + 78, 86, 10, 1.8);
      // door arch cutout
      x.fillStyle = '#d1c1a3';
      x.beginPath(); x.moveTo(gx + 40, 216); x.lineTo(gx + 40, 184); x.quadraticCurveTo(gx + 50, 168, gx + 60, 184); x.lineTo(gx + 60, 216); x.closePath(); x.fill();
      x.restore();

      // decorative frieze bands (top & bottom) with meander engraving
      x.fillStyle = INK;
      x.fillRect(18, 26, W - 36, 44);
      x.fillRect(18, 664, W - 36, 34);
      x.strokeStyle = 'rgba(230,215,187,.82)'; x.lineWidth = 2;
      // top meander
      for (let mx = 32; mx < W - 44; mx += 44) {
        x.beginPath();
        x.moveTo(mx, 58); x.lineTo(mx, 38); x.lineTo(mx + 28, 38); x.lineTo(mx + 28, 54); x.lineTo(mx + 12, 54); x.lineTo(mx + 12, 46); x.lineTo(mx + 20, 46);
        x.stroke();
      }
      x.beginPath(); x.moveTo(24, 63.5); x.lineTo(W - 24, 63.5); x.stroke();
      // bottom wave scroll
      for (let mx = 34; mx < W - 60; mx += 62) {
        x.beginPath();
        x.moveTo(mx, 688); x.bezierCurveTo(mx + 2, 668, mx + 28, 668, mx + 32, 684);
        x.bezierCurveTo(mx + 36, 672, mx + 54, 676, mx + 54, 690);
        x.stroke();
      }
      x.beginPath(); x.moveTo(24, 669); x.lineTo(W - 24, 669); x.stroke();

      // river / earth scroll strokes across the open centre (very quiet)
      x.strokeStyle = 'rgba(23,19,14,.34)'; x.lineWidth = 2.2; x.lineCap = 'round';
      for (let k = 0; k < 5; k++) {
        x.beginPath();
        const yy = 566 + k * 15;
        x.moveTo(430 + k * 14, yy);
        x.bezierCurveTo(540, yy - 24, 620, yy + 20, 720, yy - 4);
        x.bezierCurveTo(790, yy - 20, 840, yy + 8, 900 - k * 10, yy - 8);
        x.stroke();
      }
      for (let i = 0; i < 80; i++) {
        x.fillStyle = 'rgba(23,19,14,' + (0.16 + r() * 0.26) + ')';
        const px = 440 + r() * 450, py = 548 + r() * 86;
        x.fillRect(px, py, 1.6 + r() * 1.2, 1.6 + r() * 1.2);
      }

      // outer stone-slab frame
      x.fillStyle = '#14100c';
      x.fillRect(0, 0, W, 18); x.fillRect(0, H - 16, W, 16); x.fillRect(0, 0, 18, H); x.fillRect(W - 18, 0, 18, H);
      x.strokeStyle = 'rgba(230,215,187,.45)'; x.lineWidth = 1.4;
      x.strokeRect(18.7, 18.7, W - 37.4, H - 37.4);
      x.strokeStyle = 'rgba(230,215,187,.24)';
      x.strokeRect(25.5, 25.5, W - 51, H - 51);

      // paper grain: dark grit + light fibres
      for (let i = 0; i < 5200; i++) {
        const px = r() * W, py = r() * H, rr = 0.5 + r() * 1.6;
        x.fillStyle = r() > 0.45 ? 'rgba(34,26,17,' + (0.04 + r() * 0.14) + ')' : 'rgba(248,238,217,' + (0.05 + r() * 0.18) + ')';
        x.fillRect(px, py, rr * (1 + r() * 1.8), rr * 0.8);
      }
      x.lineWidth = 0.7;
      for (let i = 0; i < 380; i++) {
        const px = r() * W, py = r() * H, len = 5 + r() * 18, a = r() * TAU;
        x.strokeStyle = r() > 0.5 ? 'rgba(250,240,220,' + (0.06 + r() * 0.1) + ')' : 'rgba(60,45,28,' + (0.05 + r() * 0.1) + ')';
        x.beginPath(); x.moveTo(px, py); x.lineTo(px + Math.cos(a) * len, py + Math.sin(a) * len); x.stroke();
      }
      // gentle vignette
      const vg = x.createRadialGradient(W / 2, H / 2, 260, W / 2, H / 2, 800);
      vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(27,18,10,.34)');
      x.fillStyle = vg; x.fillRect(0, 0, W, H);
    });
  }

  /* ------------------------------------------------------------------ dragon */
  function innerPts(pts, cx, cy, k) { return pts.map(p => [cx + (p[0] - cx) * k, cy + (p[1] - cy) * k]); }

  function drawClouds(ctx, lt) {
    cloud(ctx, 468 + 26 * Math.sin(lt * 0.32), 188 + 8 * Math.sin(lt * 0.47 + 0.7), 0.72, 1, 0.8);
    cloud(ctx, 760 + 20 * Math.sin(lt * 0.27 + 1.4), 580 + 7 * Math.sin(lt * 0.41), 0.62, -1, 0.7);
  }

  function drawAntlers(ctx, rig) {
    for (const a of rig.antlers) {
      const col = INK;
      const main = catmull(a.main, 5);
      ribbonPath(ctx, main, a.far ? 8 : 10, 2.2, 0.85); ctx.fillStyle = col; ctx.fill();
      for (const tn of a.tines) {
        const p = catmull(tn, 5);
        ribbonPath(ctx, p, a.far ? 5 : 6.4, 1.3, 0.8); ctx.fillStyle = col; ctx.fill();
      }
      // engraved inner vein
      ctx.strokeStyle = 'rgba(230,215,187,.74)'; ctx.lineWidth = 1.25; ctx.lineCap = 'round';
      ctx.beginPath(); smoothOpenPath(ctx, a.main.slice(0, -1), true, 0.45); ctx.stroke();
      for (const tn of a.tines) {
        ctx.beginPath(); smoothOpenPath(ctx, tn.slice(0, -1), true, 0.45); ctx.stroke();
      }
    }
  }

  function drawHead(ctx, rig) {
    const h = rig.head, s = h.scale;
    ctx.save();
    ctx.translate(h.x, h.y); ctx.rotate(h.angle); ctx.scale(s, s);
    drawAntlers(ctx, rig);
    // mouth interior
    ctx.beginPath(); smoothClosedPath(ctx, HEAD.mouth, 0.45); ctx.fillStyle = INK; ctx.fill();
    // lower jaw (rotates about hinge)
    ctx.save();
    ctx.translate(HEAD.hinge[0], HEAD.hinge[1]); ctx.rotate(h.jaw); ctx.translate(-HEAD.hinge[0], -HEAD.hinge[1]);
    ctx.beginPath(); smoothClosedPath(ctx, HEAD.jaw, 0.45); ctx.fillStyle = INK; ctx.fill();
    // engraved jaw line
    ctx.beginPath(); smoothClosedPath(ctx, innerPts(HEAD.jaw, 28, 21, 0.68), 0.45);
    ctx.strokeStyle = 'rgba(230,215,187,.72)'; ctx.lineWidth = 1.8 / s; ctx.stroke();
    // lower teeth
    ctx.fillStyle = PAPER;
    for (const tt of HEAD.teethLower) { ctx.beginPath(); polyPath(ctx, tt, true); ctx.fill(); }
    ctx.restore();
    // upper head silhouette
    ctx.beginPath(); smoothClosedPath(ctx, HEAD.upper, 0.48); ctx.fillStyle = INK; ctx.fill();
    // engraved inner contour
    ctx.beginPath(); smoothClosedPath(ctx, innerPts(HEAD.upper, 20, -10, 0.80), 0.48);
    ctx.strokeStyle = 'rgba(230,215,187,.80)'; ctx.lineWidth = 2.1 / s; ctx.stroke();
    // brow + cheek engravings
    ctx.strokeStyle = 'rgba(230,215,187,.86)'; ctx.lineWidth = 2.2 / s; ctx.lineCap = 'round';
    ctx.beginPath(); smoothOpenPath(ctx, HEAD.brow, true, 0.5); ctx.stroke();
    ctx.beginPath(); smoothOpenPath(ctx, HEAD.cheek, true, 0.5); ctx.stroke();
    // nostril spiral
    ctx.beginPath(); smoothOpenPath(ctx, HEAD.nostril, true, 0.55); ctx.stroke();
    // upper teeth
    ctx.fillStyle = PAPER;
    for (const tt of HEAD.teethUpper) { ctx.beginPath(); polyPath(ctx, tt, true); ctx.fill(); }
    // eye
    ctx.save(); ctx.translate(HEAD.eye[0], HEAD.eye[1]); ctx.rotate(HEAD.eye[4]);
    ctx.beginPath(); ctx.ellipse(0, 0, HEAD.eye[2], HEAD.eye[3], 0, 0, TAU); ctx.fillStyle = PAPER; ctx.fill();
    ctx.beginPath(); ctx.arc(1.6, 0.2, 2.5, 0, TAU); ctx.fillStyle = INK; ctx.fill();
    ctx.restore();
    ctx.restore();
  }

  function drawLeg(ctx, leg, far) {
    const w1 = leg.w1 / 2, w2 = leg.w2 / 2;
    const fill = far ? INK2 : INK;
    // upper & lower limb silhouettes
    limbCapsule(ctx, leg.root, leg.elbow, w1, w2 * 0.95); ctx.fillStyle = fill; ctx.fill();
    limbCapsule(ctx, leg.elbow, leg.wrist, w2 * 0.95, leg.w3 / 2); ctx.fillStyle = fill; ctx.fill();
    ctx.beginPath(); ctx.arc(leg.wrist[0], leg.wrist[1], leg.w3 / 2, 0, TAU); ctx.fill();
    ctx.beginPath(); ctx.arc(leg.hand[0], leg.hand[1], leg.w3 * 0.42, 0, TAU); ctx.fill();
    // claws
    for (const cl of leg.claws) {
      const cp = catmull(cl, 5);
      ribbonPath(ctx, cp, 8.4 * leg.sc, 1.0 * leg.sc, 0.85); ctx.fillStyle = fill; ctx.fill();
      ctx.beginPath(); smoothOpenPath(ctx, cp.slice(1, cp.length - 1), true, 0.5);
      ctx.strokeStyle = 'rgba(230,215,187,' + (far ? 0.5 : 0.8) + ')'; ctx.lineWidth = 1.35 * leg.sc; ctx.lineCap = 'round'; ctx.stroke();
    }
    // engraved joint spirals & bone line
    ctx.strokeStyle = 'rgba(230,215,187,' + (far ? 0.5 : 0.78) + ')'; ctx.lineWidth = 1.7 * leg.sc; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.arc(leg.elbow[0], leg.elbow[1], 4.6 * leg.sc, 0.2, TAU * 0.86); ctx.stroke();
    ctx.beginPath(); ctx.arc(leg.elbow[0], leg.elbow[1], 1.8 * leg.sc, 0, TAU); ctx.stroke();
    ctx.beginPath(); ctx.arc(leg.wrist[0], leg.wrist[1], 3.2 * leg.sc, 0.4, TAU * 0.9); ctx.stroke();
    const mid = [lerp(leg.root[0], leg.elbow[0], 0.52), lerp(leg.root[1], leg.elbow[1], 0.52)];
    ctx.beginPath(); ctx.moveTo(mid[0], mid[1]); ctx.lineTo(lerp(leg.elbow[0], leg.wrist[0], 0.62), lerp(leg.elbow[1], leg.wrist[1], 0.62)); ctx.stroke();
  }

  function drawDragon(ctx, rig, lt) {
    const sc = rig.scale;
    // tail flames
    for (const t of rig.tailTuft) {
      ribbonPath(ctx, catmull(t.pts, 3), t.w, 0.6 * sc, 0.9); ctx.fillStyle = INK; ctx.fill();
      ctx.beginPath(); smoothOpenPath(ctx, t.pts.slice(1, 7), true, 0.5);
      ctx.strokeStyle = 'rgba(230,215,187,.72)'; ctx.lineWidth = 1.45 * sc; ctx.lineCap = 'round'; ctx.stroke();
    }
    // dorsal ridge spikes
    for (const rd of rig.ridge) {
      const h = rd.h * (rd.k % 2 ? 0.82 : 1.12);
      const bx = rd.x, by = rd.y, tx = rd.tx, ty = rd.ty, ox = rd.ox, oy = rd.oy;
      ctx.beginPath();
      ctx.moveTo(bx - tx * 6.5 * sc, by - ty * 6.5 * sc);
      ctx.lineTo(bx + ox * h + tx * 3 * sc, by + oy * h + ty * 3 * sc);
      ctx.lineTo(bx + tx * 7 * sc, by + ty * 7 * sc);
      ctx.closePath(); ctx.fillStyle = INK; ctx.fill();
      ctx.beginPath(); ctx.moveTo(lerp(bx, bx + ox * h, 0.2), lerp(by, by + oy * h, 0.2)); ctx.lineTo(lerp(bx, bx + ox * h, 0.72) + tx * 2 * sc, lerp(by, by + oy * h, 0.72) + ty * 2 * sc);
      ctx.strokeStyle = 'rgba(230,215,187,.5)'; ctx.lineWidth = 1.3 * sc; ctx.stroke();
    }
    // flowing mane
    for (const m of rig.mane) {
      const pts = catmull(m.pts, 3);
      ribbonPath(ctx, pts, m.w, 0.7 * sc, 0.9); ctx.fillStyle = INK; ctx.fill();
      ctx.beginPath(); smoothOpenPath(ctx, m.pts.slice(1, 8), true, 0.5);
      ctx.strokeStyle = 'rgba(230,215,187,.74)'; ctx.lineWidth = 1.5 * sc; ctx.lineCap = 'round'; ctx.stroke();
    }
    // far legs
    for (const leg of rig.legs) if (leg.far) drawLeg(ctx, leg, true);
    // body silhouette
    bodyPath(ctx, rig); ctx.fillStyle = INK; ctx.fill();
    // engraving inside the body
    ctx.save(); bodyPath(ctx, rig); ctx.clip();
    if (speckTile) { ctx.fillStyle = ctx.createPattern(speckTile, 'repeat'); ctx.globalAlpha = 0.55; ctx.fillRect(0, 0, W, H); ctx.globalAlpha = 1; }
    const fr = rig.frames;
    // double chiselled contour lines
    ctx.strokeStyle = 'rgba(230,215,187,.86)'; ctx.lineWidth = 2.1 * Math.max(0.8, sc); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    for (const side of [-1, 1]) {
      ctx.beginPath();
      for (let i = 1; i <= rig.N - 1; i++) {
        const f = fr[i], rr = Math.max(2, f.r - 6.4 * sc + 1.0 * Math.sin(i * 2.17 + side));
        const X = f.x + f.downX * rr * side, Y = f.y + f.downY * rr * side;
        if (i === 1) ctx.moveTo(X, Y); else ctx.lineTo(X, Y);
      }
      ctx.stroke();
    }
    // overlapping scale arcs
    ctx.strokeStyle = 'rgba(230,215,187,.72)'; ctx.lineWidth = 1.75 * Math.max(0.78, sc);
    for (let i = 2; i <= rig.N - 3; i++) {
      const f = fr[i], ang = Math.atan2(f.fwdY, f.fwdX), r = f.r;
      if (r < 9 * sc) continue;
      const lanes = (i % 2 === 0) ? [-0.48, 0.06] : [-0.12, 0.42];
      for (const l of lanes) {
        const cx = f.x + f.downX * r * l, cy = f.y + f.downY * r * l;
        ctx.save(); ctx.translate(cx, cy); ctx.rotate(ang);
        ctx.beginPath(); ctx.arc(0, 0, r * 0.46, 0.12 * Math.PI, 0.88 * Math.PI);
        ctx.stroke(); ctx.restore();
      }
    }
    // belly plates on the lower flank
    ctx.strokeStyle = 'rgba(230,215,187,.62)'; ctx.lineWidth = 1.6 * Math.max(0.8, sc);
    for (let i = 4; i <= rig.N - 4; i += 2) {
      const f = fr[i], r = f.r;
      if (r < 10 * sc) continue;
      ctx.beginPath();
      ctx.moveTo(f.x + f.downX * r * 0.36, f.y + f.downY * r * 0.36);
      ctx.quadraticCurveTo(f.x + f.downX * r * 0.62 - f.fwdX * r * 0.16, f.y + f.downY * r * 0.62 - f.fwdY * r * 0.16,
                           f.x + f.downX * r * 0.78, f.y + f.downY * r * 0.78);
      ctx.stroke();
    }
    ctx.restore();

    // stipple halo just outside the ink silhouette
    ctx.fillStyle = INK;
    for (let k = 0; k < 54; k++) {
      const u = 0.05 + hash1(k * 3.17 + 1) * 0.9;
      const f = rig.frameAt(u * rig.L);
      const side = hash1(k * 7.3) > 0.45 ? -1 : 1;
      const ext = f.r + (10 + hash1(k * 1.9) * 18) * sc;
      const X = f.x + f.downX * ext * side, Y = f.y + f.downY * ext * side;
      const rr = (1.1 + hash1(k * 5.3) * 1.8) * sc;
      ctx.beginPath(); ctx.arc(X, Y, rr, 0, TAU); ctx.fill();
    }
    // near legs
    for (const leg of rig.legs) if (!leg.far) drawLeg(ctx, leg, false);
    // beard
    for (const b of rig.beard) {
      ribbonPath(ctx, catmull(b.pts, 3), b.w, b.tip, 0.9); ctx.fillStyle = INK; ctx.fill();
      ctx.beginPath(); smoothOpenPath(ctx, b.pts.slice(1, 4), true, 0.5);
      ctx.strokeStyle = 'rgba(230,215,187,.7)'; ctx.lineWidth = 1.3 * sc; ctx.lineCap = 'round'; ctx.stroke();
    }
    // head
    drawHead(ctx, rig);
    // whiskers
    for (const w of rig.whiskers) {
      const pts = catmull(w.pts, 3);
      ribbonPath(ctx, pts, Math.max(5.5, w.w), Math.max(1.2, w.tip), 0.85); ctx.fillStyle = INK; ctx.fill();
      ctx.beginPath(); smoothOpenPath(ctx, w.pts.slice(1, 12), true, 0.5);
      ctx.strokeStyle = 'rgba(230,215,187,.82)'; ctx.lineWidth = 1.75 * sc; ctx.lineCap = 'round'; ctx.stroke();
    }
  }

  function drawLabel(ctx) {
    const x = 44, y = 34, w = 360, h = 64;
    ctx.save();
    ctx.fillStyle = INK; roundRectPath(ctx, x, y, w, h, 3); ctx.fill();
    ctx.strokeStyle = 'rgba(230,215,187,.55)'; ctx.lineWidth = 1.2;
    roundRectPath(ctx, x + 4, y + 4, w - 8, h - 8, 2); ctx.stroke();
    ctx.fillStyle = PAPER; ctx.textBaseline = 'middle'; ctx.textAlign = 'left';
    ctx.font = '700 28px ' + FONT_SERIF;
    ctx.fillText('壹 · 汉画像石', x + 18, y + 27);
    ctx.font = '500 13px ' + FONT_SERIF;
    ctx.fillStyle = 'rgba(230,215,187,.72)';
    ctx.fillText('拓片 · 东 汉 · 刀 笔 刻 石', x + 20, y + 49);
    // red seal
    ctx.fillStyle = '#a12b21'; roundRectPath(ctx, x + w - 50, y + 11, 38, 40, 4); ctx.fill();
    ctx.fillStyle = '#ecdcc0'; ctx.font = '700 24px ' + FONT_SERIF; ctx.textAlign = 'center';
    ctx.fillText('龍', x + w - 31, y + 32);
    ctx.restore();
  }

  function draw(ctx, lt, rig) {
    ctx.drawImage(bg, 0, 0, W, H);
    drawClouds(ctx, lt);
    // drifting ink dust
    ctx.save();
    for (let i = 0; i < 26; i++) {
      const bx = hash1(i * 2.3) * W, by = 120 + hash1(i * 5.1 + 2) * 520;
      const px = wrap(bx + Math.sin(lt * 0.3 + i) * 30 + lt * 6 * (0.4 + hash1(i)), W);
      const py = by + Math.cos(lt * 0.37 + i * 1.7) * 16;
      ctx.fillStyle = 'rgba(23,19,14,' + (0.12 + 0.16 * hash1(i * 7.7)) + ')';
      ctx.beginPath(); ctx.arc(px, py, 1.1 + hash1(i * 3.1) * 1.7, 0, TAU); ctx.fill();
    }
    ctx.restore();
    drawDragon(ctx, rig, lt);
    drawLabel(ctx);
  }

  return { id: 'han', init, draw, label: '汉画像石 · 拓片' };
})();
WORLDS.push(HanWorld);
