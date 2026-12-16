/* ==========================================================================
   22-song.js — World 2 · 宋代水墨 (Song ink landscape)
   Wet wash, negative space, distant mountains. The dragon is small in the mist,
   then the veil parts and it grows until its scales are readable.
   ========================================================================== */
const SongWorld = (() => {
  const PAD = 32;
  const PAPER = '#f0e8d7';
  let bg = null;

  function songScale(lt) {
    if (lt <= 0.9) return lerp(1.0, 0.50, easeInOutCubic(lt / 0.9));
    if (lt <= 2.8) { const u = (lt - 0.9) / 1.9; return 0.50 + 0.035 * Math.pow(Math.sin(Math.PI * u), 2); }
    if (lt <= 4.5) return lerp(0.50, 1.08, easeInOutCubic((lt - 2.8) / 1.7));
    if (lt <= 5.45) return 1.08;
    if (lt <= 6.95) return lerp(1.08, 1.0, easeInOutCubic((lt - 5.45) / 1.5));
    return 1.0;
  }
  function emerge(lt) { return smooth((lt - 2.75) / 1.65); }

  function ridgeY(xx, peaks, baseY, rough, seed) {
    let h = 0;
    for (const p of peaks) {
      const d = (xx - p.x) / p.w;
      h += p.h * Math.exp(-d * d);
      if (p.tail) h += p.tail * Math.exp(-Math.pow((xx - p.x) / (p.w * 2.4), 2));
    }
    h += (fbm1(xx * 0.011 + seed, 4) - 0.5) * rough * 2;
    h += (fbm1(xx * 0.045 + seed * 2.1, 3) - 0.5) * rough * 0.55;
    return baseY - Math.max(0, h);
  }

  function drawRidge(x, peaks, baseY, rough, seed, color, alpha, blurPx, x0, x1, accent) {
    const n = 150, pts = [];
    const ymin = baseY - 340;
    let topY = baseY;
    for (let i = 0; i <= n; i++) {
      const xx = lerp(x0, x1, i / n), yy = ridgeY(xx, peaks, baseY, rough, seed);
      topY = Math.min(topY, yy); pts.push([xx, yy]);
    }
    const gradTop = Math.max(ymin, topY - 10);
    x.save();
    if (blurPx) x.filter = 'blur(' + blurPx + 'px)';
    x.beginPath(); x.moveTo(x0, baseY + 30);
    for (const p of pts) x.lineTo(p[0], p[1]);
    x.lineTo(x1, baseY + 30); x.closePath();
    const g = x.createLinearGradient(0, gradTop, 0, baseY + 16);
    g.addColorStop(0, rgba(color, alpha));
    g.addColorStop(0.5, rgba(color, alpha * 0.82));
    g.addColorStop(0.84, rgba(color, alpha * 0.32));
    g.addColorStop(1, rgba(color, 0));
    x.fillStyle = g; x.fill();
    x.restore();
    if (accent) {
      x.save(); x.beginPath(); pts.forEach((p, i) => i ? x.lineTo(p[0], p[1]) : x.moveTo(p[0], p[1]));
      x.strokeStyle = rgba(color, alpha * 0.55); x.lineWidth = 1.6; x.lineJoin = 'round'; x.stroke(); x.restore();
    }
    return pts;
  }

  function drawPine(x, bx, by, h, seed) {
    const r = rng(seed);
    x.save(); x.strokeStyle = '#1d2829'; x.fillStyle = '#1d2829'; x.lineCap = 'round'; x.lineJoin = 'round';
    // trunk
    const tp = [[bx + 30, by], [bx + 14, by - h * 0.25], [bx + 28, by - h * 0.48], [bx - 4, by - h * 0.7], [bx - 24, by - h * 0.98]];
    x.beginPath(); smoothOpenPath(x, tp, true, 0.5);
    x.lineWidth = 11; x.stroke();
    x.strokeStyle = 'rgba(43,57,58,.6)'; x.lineWidth = 5; x.beginPath(); smoothOpenPath(x, tp, true, 0.5); x.stroke();
    x.strokeStyle = '#1d2829';
    // branches with needle fans
    const branches = [
      [tp[2], [bx - 70, by - h * 0.58], [bx - 122, by - h * 0.54]],
      [tp[2], [bx + 76, by - h * 0.56], [bx + 132, by - h * 0.64]],
      [tp[3], [bx - 64, by - h * 0.82], [bx - 108, by - h * 0.92]],
      [tp[4], [bx + 52, by - h * 1.02], [bx + 100, by - h * 1.04]],
      [tp[3], [bx + 48, by - h * 0.78], [bx + 92, by - h * 0.82]],
      [tp[4], [bx - 62, by - h * 1.06], [bx - 108, by - h * 1.02]]
    ];
    for (const b of branches) {
      x.beginPath(); x.moveTo(b[0][0], b[0][1]); x.quadraticCurveTo(b[1][0], b[1][1], b[2][0], b[2][1]);
      x.lineWidth = 5.5; x.stroke();
      // needle fan at branch tip and middle
      for (const t of [0.62, 1.0]) {
        const px = lerp(lerp(b[0][0], b[1][0], t), b[2][0], t), py = lerp(lerp(b[0][1], b[1][1], t), b[2][1], t);
        for (let k = 0; k < 15; k++) {
          const ang = -Math.PI * (0.12 + 0.76 * (k / 14)) + (r() - 0.5) * 0.16;
          const len = 20 + r() * 14;
          x.strokeStyle = rgba(k % 3 === 0 ? '#31474a' : '#1c292b', 0.72 + r() * 0.2);
          x.lineWidth = 1.5;
          x.beginPath(); x.moveTo(px, py); x.lineTo(px + Math.cos(ang) * len, py + Math.sin(ang) * len * 0.82); x.stroke();
        }
      }
    }
    // root grip
    x.strokeStyle = '#1d2829'; x.lineWidth = 5;
    x.beginPath(); x.moveTo(bx + 26, by - 6); x.quadraticCurveTo(bx + 62, by + 2, bx + 80, by + 18); x.stroke();
    x.restore();
  }

  function init() {
    bg = makeBgCache(x => {
      const r = rng(2208);
      // raw paper
      x.fillStyle = PAPER; x.fillRect(0, 0, W, H);
      const pg = x.createLinearGradient(0, 0, W, H);
      pg.addColorStop(0, 'rgba(255,250,238,.5)'); pg.addColorStop(0.55, 'rgba(238,226,203,.25)'); pg.addColorStop(1, 'rgba(205,191,165,.35)');
      x.fillStyle = pg; x.fillRect(0, 0, W, H);
      // paper mottles for aged xuan paper
      for (let i = 0; i < 30; i++) {
        const px = r() * W, py = r() * H, rr = 80 + r() * 220;
        const gg = x.createRadialGradient(px, py, 0, px, py, rr);
        gg.addColorStop(0, 'rgba(160,135,95,' + (0.02 + r() * 0.035) + ')'); gg.addColorStop(1, 'rgba(0,0,0,0)');
        x.fillStyle = gg; x.fillRect(px - rr, py - rr, rr * 2, rr * 2);
      }
      // paper fibres
      for (let i = 0; i < 520; i++) {
        const px = r() * W, py = r() * H, len = 5 + r() * 22, a = (r() - 0.5) * 0.7;
        x.strokeStyle = r() > 0.5 ? 'rgba(255,251,240,' + (0.1 + r() * 0.2) + ')' : 'rgba(126,108,80,' + (0.04 + r() * 0.08) + ')';
        x.lineWidth = 0.7; x.beginPath(); x.moveTo(px, py); x.lineTo(px + Math.cos(a) * len, py + Math.sin(a) * len); x.stroke();
      }

      /* ---------- landscape, painted inside the scroll opening ---------- */
      x.save();
      x.beginPath(); x.rect(PAD, PAD, W - PAD * 2, H - PAD * 2); x.clip();

      // a breath of warm sky wash
      let sky = x.createLinearGradient(0, 0, 0, 520);
      sky.addColorStop(0, 'rgba(214,206,186,.30)'); sky.addColorStop(0.45, 'rgba(238,231,216,.0)'); sky.addColorStop(1, 'rgba(211,205,188,.2)');
      x.fillStyle = sky; x.fillRect(0, 0, W, 540);

      // far range — pale blue-ash wash, almost dissolved
      drawRidge(x, [{ x: 360, h: 160, w: 96, tail: 70 }, { x: 588, h: 118, w: 88, tail: 60 }, { x: 822, h: 176, w: 108, tail: 70 }, { x: 1038, h: 126, w: 90, tail: 55 }],
        430, 8, 4.2, '#7d9498', 0.34, 7, PAD, W - PAD, false);
      drawRidge(x, [{ x: 470, h: 104, w: 70, tail: 60 }, { x: 700, h: 132, w: 74, tail: 50 }, { x: 930, h: 98, w: 74, tail: 55 }],
        420, 7, 7.7, '#667f84', 0.26, 4, PAD, W - PAD, false);

      // small pale sun / moon behind far peaks
      const sunG = x.createRadialGradient(838, 206, 2, 838, 206, 58);
      sunG.addColorStop(0, 'rgba(250,236,208,.82)'); sunG.addColorStop(0.55, 'rgba(244,225,193,.35)'); sunG.addColorStop(1, 'rgba(244,225,193,0)');
      x.fillStyle = sunG; x.beginPath(); x.arc(838, 206, 60, 0, TAU); x.fill();
      // waterfall thread
      const wf = x.createLinearGradient(0, 300, 0, 480);
      wf.addColorStop(0, 'rgba(244,239,226,0)'); wf.addColorStop(0.2, 'rgba(248,243,231,.92)'); wf.addColorStop(0.85, 'rgba(243,238,225,.7)'); wf.addColorStop(1, 'rgba(243,238,225,0)');
      x.strokeStyle = wf; x.lineWidth = 5; x.lineCap = 'round';
      x.beginPath(); x.moveTo(652, 302); x.bezierCurveTo(646, 350, 662, 400, 650, 468); x.stroke();
      x.lineWidth = 2; x.globalAlpha = 0.5;
      x.beginPath(); x.moveTo(663, 330); x.bezierCurveTo(658, 372, 670, 414, 660, 458); x.stroke(); x.globalAlpha = 1;

      // mid-left: big dark peak with a wet halo and texture strokes
      const midL = drawRidge(x, [{ x: 168, h: 260, w: 92, tail: 130 }, { x: 318, h: 142, w: 66, tail: 80 }],
        524, 12, 11.3, '#2c4144', 0.74, 2.5, PAD, W - PAD, true);
      drawRidge(x, [{ x: 208, h: 150, w: 54, tail: 100 }], 536, 8, 16.2, '#1d2e31', 0.64, 1.2, PAD, W - PAD, true);
      // texture strokes (cun) on mid-left
      x.save(); x.lineCap = 'round';
      for (let i = 0; i < 70; i++) {
        const xx = 70 + r() * 360;
        const yy = ridgeY(xx, [{ x: 168, h: 260, w: 92, tail: 130 }, { x: 318, h: 142, w: 66, tail: 80 }], 524, 12, 11.3) + 10 + r() * 110;
        const len = 8 + r() * 22, a = 1.0 + r() * 0.55;
        x.strokeStyle = 'rgba(25,39,41,' + (0.08 + r() * 0.16) + ')'; x.lineWidth = 1.2 + r() * 1.4;
        x.beginPath(); x.moveTo(xx, yy); x.quadraticCurveTo(xx - Math.cos(a) * len * 0.5, yy + Math.sin(a) * len * 0.5, xx - Math.cos(a) * len, yy + Math.sin(a) * len); x.stroke();
      }
      x.restore();

      // mid-right: secondary peaks
      drawRidge(x, [{ x: 1034, h: 174, w: 78, tail: 110 }, { x: 1166, h: 242, w: 94, tail: 90 }, { x: 930, h: 98, w: 56, tail: 70 }],
        518, 11, 21.7, '#2a4043', 0.7, 2.5, PAD, W - PAD, true);
      drawRidge(x, [{ x: 1170, h: 150, w: 52, tail: 90 }], 532, 8, 26.4, '#1b2c2f', 0.62, 1.2, PAD, W - PAD, true);
      x.save(); x.lineCap = 'round';
      for (let i = 0; i < 60; i++) {
        const xx = 860 + r() * 380;
        const yy = ridgeY(xx, [{ x: 1034, h: 174, w: 78, tail: 110 }, { x: 1166, h: 242, w: 94, tail: 90 }, { x: 930, h: 98, w: 56, tail: 70 }], 518, 11, 21.7) + 10 + r() * 100;
        const len = 8 + r() * 20, a = 1.6 + r() * 0.5;
        x.strokeStyle = 'rgba(25,39,41,' + (0.08 + r() * 0.15) + ')'; x.lineWidth = 1.2 + r() * 1.3;
        x.beginPath(); x.moveTo(xx, yy); x.quadraticCurveTo(xx - Math.cos(a) * len * 0.5, yy + Math.sin(a) * len * 0.5, xx - Math.cos(a) * len, yy + Math.sin(a) * len); x.stroke();
      }
      x.restore();

      // soft mist wrappers at the feet of the mountains
      const mistWash = (px, py, rx, ry, a) => {
        const gg = x.createRadialGradient(px, py, 0, px, py, rx);
        gg.addColorStop(0, 'rgba(242,236,223,' + a + ')'); gg.addColorStop(0.6, 'rgba(242,236,223,' + (a * 0.55) + ')'); gg.addColorStop(1, 'rgba(242,236,223,0)');
        x.save(); x.translate(px, py); x.scale(1, ry / rx); x.translate(-px, -py);
        x.fillStyle = gg; x.fillRect(px - rx, py - rx, rx * 2, rx * 2); x.restore();
      };
      mistWash(290, 515, 280, 60, 0.82); mistWash(1010, 505, 300, 62, 0.8);
      mistWash(650, 480, 330, 54, 0.55); mistWash(600, 555, 430, 50, 0.62);

      // far water / sand banks
      const shore = x.createLinearGradient(0, 520, 0, 680);
      shore.addColorStop(0, 'rgba(110,125,124,0)'); shore.addColorStop(0.55, 'rgba(110,125,124,.10)'); shore.addColorStop(1, 'rgba(70,86,88,.16)');
      x.fillStyle = shore; x.fillRect(0, 520, W, 180);
      x.save(); x.strokeStyle = 'rgba(59,78,82,.26)'; x.lineCap = 'round';
      for (let i = 0; i < 17; i++) {
        const yy = 592 + i * 5 + r() * 5, x0 = 350 + r() * 250, len = 60 + r() * 230;
        x.lineWidth = 1.2 + r() * 1.1;
        x.beginPath(); x.moveTo(x0, yy); x.quadraticCurveTo(x0 + len * 0.5, yy - 4 - r() * 3, x0 + len, yy); x.stroke();
      }
      x.restore();

      // foreground left cliff + gnarled pine
      drawRidge(x, [{ x: 62, h: 150, w: 105, tail: 110 }, { x: 176, h: 72, w: 70, tail: 45 }],
        686, 10, 31.4, '#1b292b', 0.92, 0, PAD, W - PAD, true);
      // rock texture
      x.save(); x.strokeStyle = 'rgba(238,232,218,.24)'; x.lineCap = 'round';
      for (let i = 0; i < 18; i++) {
        const yy = 572 + i * 5.2 + r() * 6, x0 = 42 + r() * 70, len = 40 + r() * 70;
        x.lineWidth = 1.3 + r(); x.beginPath(); x.moveTo(x0, yy); x.quadraticCurveTo(x0 + len * 0.5, yy - 8, x0 + len, yy + 4); x.stroke();
      }
      x.restore();
      drawPine(x, 138, 606, 186, 513);

      // foreground right bank + reeds
      drawRidge(x, [{ x: 1152, h: 92, w: 112, tail: 85 }, { x: 1010, h: 46, w: 54, tail: 50 }],
        690, 8, 37.9, '#1b292b', 0.92, 0, PAD, W - PAD, true);
      x.save(); x.strokeStyle = '#1c2a2c'; x.lineCap = 'round';
      for (let i = 0; i < 22; i++) {
        const bx = 1020 + r() * 190, hh = 26 + r() * 56, bend = (r() - 0.5) * 30;
        x.lineWidth = 1.5 + r() * 0.9;
        x.beginPath(); x.moveTo(bx, 644); x.quadraticCurveTo(bx + bend * 0.3, 644 - hh * 0.55, bx + bend, 644 - hh); x.stroke();
        if (i % 4 === 0) { x.fillStyle = '#1c2a2c'; x.beginPath(); x.ellipse(bx + bend, 644 - hh, 3.4, 11, bend * 0.02, 0, TAU); x.fill(); }
      }
      x.restore();

      // tiny empty boat with a fisherman — a quiet scale cue
      x.save(); x.translate(842, 600); x.rotate(-0.025);
      x.strokeStyle = '#243638'; x.fillStyle = '#243638'; x.lineCap = 'round';
      x.fillStyle = 'rgba(35,53,56,.86)';
      x.beginPath(); x.moveTo(-42, 2); x.quadraticCurveTo(0, 19, 46, 1); x.quadraticCurveTo(2, 8, -42, 2); x.fill();
      x.strokeStyle = 'rgba(35,53,56,.9)'; x.lineWidth = 2;
      x.beginPath(); x.moveTo(6, 1); x.quadraticCurveTo(-10, 2, -26, -6); x.stroke(); // pole
      // fisherman
      x.beginPath(); x.moveTo(-8, 2); x.lineTo(-8, -13); x.stroke();
      x.beginPath(); x.arc(-8, -16, 4.3, 0, TAU); x.fillStyle = '#243638'; x.fill();
      x.beginPath(); x.moveTo(-18, -18); x.lineTo(-8, -24); x.lineTo(2, -18); x.closePath(); x.fill(); // hat
      x.restore();

      // distant birds
      x.strokeStyle = 'rgba(40,56,58,.6)'; x.lineWidth = 1.6; x.lineCap = 'round';
      for (const [bx, by, s] of [[704, 132, 1.0], [736, 114, 0.7], [766, 143, 0.82], [682, 160, 0.58]]) {
        x.beginPath(); x.moveTo(bx - 9 * s, by + 2 * s); x.quadraticCurveTo(bx - 4 * s, by - 5 * s, bx, by); x.quadraticCurveTo(bx + 4 * s, by - 5 * s, bx + 10 * s, by + 2 * s); x.stroke();
      }

      // vertical inscription, far right
      x.save();
      x.fillStyle = '#263537'; x.textAlign = 'center'; x.textBaseline = 'middle';
      x.font = '600 29px ' + FONT_SERIF;
      const poem = '云起龙骧';
      for (let i = 0; i < poem.length; i++) x.fillText(poem[i], 1210, 108 + i * 38);
      x.font = '500 15px ' + FONT_SERIF; x.fillStyle = 'rgba(38,53,55,.72)';
      const poem2 = '墨落成山';
      for (let i = 0; i < poem2.length; i++) x.fillText(poem2[i], 1178, 170 + i * 22);
      drawSeal(x, 1194, 266, 31, '龍', '#a32e24', '#f4e9d4');
      x.restore();

      x.restore(); // end paper clip

      /* ---------- scroll mounting ---------- */
      // silk mount outside the opening
      const mount = x.createLinearGradient(0, 0, W, H);
      mount.addColorStop(0, '#8f8666'); mount.addColorStop(0.5, '#b3a681'); mount.addColorStop(1, '#817959');
      x.save(); x.beginPath(); x.rect(0, 0, W, H); x.rect(PAD, PAD, W - PAD * 2, H - PAD * 2); x.clip('evenodd');
      x.fillStyle = mount; x.fillRect(0, 0, W, H);
      // woven brocade pattern
      x.strokeStyle = 'rgba(60,52,35,.2)'; x.lineWidth = 1;
      for (let k = -H; k < W + H; k += 7) {
        x.beginPath(); x.moveTo(k, 0); x.lineTo(k + PAD + 4, PAD); x.stroke();
        x.beginPath(); x.moveTo(k, 0); x.lineTo(k - PAD - 4, PAD); x.stroke();
      }
      for (let d = 25; d < 620; d += 42) {
        // diamonds along the mount
        x.fillStyle = 'rgba(60,52,35,.18)';
        for (let k = d; k < W + H; k += 56) {
          if (k < W) { x.save(); x.translate(k, 16); x.rotate(Math.PI / 4); x.fillRect(-3, -3, 6, 6); x.restore(); }
          if (k < W && true) { x.save(); x.translate(k + 28, H - 16); x.rotate(Math.PI / 4); x.fillRect(-3, -3, 6, 6); x.restore(); }
        }
      }
      x.restore();
      // outer dark lacquer rim
      x.strokeStyle = '#3d3527'; x.lineWidth = 24; x.strokeRect(12, 12, W - 24, H - 24);
      x.strokeStyle = '#574b36'; x.lineWidth = 3; x.strokeRect(23.5, 23.5, W - 47, H - 47);
      // inner lip
      x.strokeStyle = '#6c6047'; x.lineWidth = 5; x.strokeRect(PAD, PAD, W - PAD * 2, H - PAD * 2);
      x.strokeStyle = '#e8dcc0'; x.lineWidth = 1.5; x.strokeRect(PAD + 3.5, PAD + 3.5, W - PAD * 2 - 7, H - PAD * 2 - 7);
      // subtle paper grain all over
      for (let i = 0; i < 3200; i++) {
        const px = r() * W, py = r() * H;
        x.fillStyle = r() > 0.5 ? 'rgba(255,250,240,' + (0.03 + r() * 0.08) + ')' : 'rgba(70,55,35,' + (0.02 + r() * 0.06) + ')';
        x.fillRect(px, py, 1 + r() * 1.4, 1 + r() * 1.2);
      }
    });
  }

  /* --------------------------------------------------------------- live mist */
  function softBlob(ctx, px, py, rx, ry, col, a) {
    const g = ctx.createRadialGradient(px, py, 0, px, py, rx);
    g.addColorStop(0, rgba(col, a)); g.addColorStop(0.55, rgba(col, a * 0.6)); g.addColorStop(1, rgba(col, 0));
    ctx.save(); ctx.translate(px, py); ctx.scale(1, ry / rx); ctx.translate(-px, -py);
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(px, py, rx, 0, TAU); ctx.fill(); ctx.restore();
  }

  function drawMist(ctx, lt, rig, e) {
    // drifting base mist ribbons (behind dragon is separate; these pass in front)
    const t = lt;
    softBlob(ctx, 330 + Math.sin(t * 0.22) * 60, 528 + Math.sin(t * 0.4) * 8, 310, 56, '#f1ead9', 0.42);
    softBlob(ctx, 980 - Math.sin(t * 0.19 + 1) * 66, 512 + Math.cos(t * 0.35) * 8, 330, 58, '#f1ead9', 0.4);
    softBlob(ctx, 660 + Math.sin(t * 0.16 + 2) * 80, 470 + Math.cos(t * 0.3) * 6, 260, 40, '#f1ead9', 0.26);

    if (e < 0.995) {
      const k = 1 - e;
      const f = rig.frames[Math.round(rig.N * 0.42)];
      const sc = rig.scale;
      // gather around the little dragon, expanding as it is revealed
      const R = (150 + 170 * e) * sc;
      const blobs = [
        [-0.52, 0.12, 1.05, 0.34], [0.4, -0.24, 1.2, 0.36], [0.04, 0.42, 1.0, 0.3],
        [0.85, 0.3, 0.9, 0.28], [-1.05, 0.38, 0.8, 0.25], [0.22, -0.62, 0.85, 0.26], [-0.14, 1.0, 0.95, 0.22]
      ];
      for (let i = 0; i < blobs.length; i++) {
        const b = blobs[i];
        softBlob(ctx, f.x + b[0] * R + Math.sin(t * 0.5 + i * 1.7) * 18, f.y + b[1] * R * 0.74 + Math.cos(t * 0.43 + i) * 10,
          b[2] * R, b[2] * R * 0.66, '#f3eddf', b[3] * Math.pow(k, 1.1));
      }
    }
  }

  /* ------------------------------------------------------------ Song dragon */
  function inkA(a) { return 'rgba(26,31,29,' + clamp(a).toFixed(3) + ')'; }

  function drawLeg(ctx, leg, far, e, alpha) {
    const a = alpha * (far ? 0.56 : 0.92);
    const w1 = leg.w1 * 0.56, w2 = leg.w2 * 0.54, w3 = leg.w3 * 0.5;
    const col = inkA(a * (0.62 + 0.32 * e));
    // wet under-stroke
    ctx.save(); ctx.lineCap = 'round';
    ctx.strokeStyle = inkA(a * 0.22); ctx.lineWidth = w1 * 2 + 9 * leg.sc;
    ctx.beginPath(); ctx.moveTo(leg.root[0], leg.root[1]); ctx.lineTo(leg.elbow[0], leg.elbow[1]); ctx.lineTo(leg.wrist[0], leg.wrist[1]); ctx.stroke();
    ctx.restore();
    limbCapsule(ctx, leg.root, leg.elbow, w1 * 0.52, w2 * 0.58); ctx.fillStyle = col; ctx.fill();
    limbCapsule(ctx, leg.elbow, leg.wrist, w2 * 0.6, w3 * 0.6); ctx.fillStyle = col; ctx.fill();
    ctx.beginPath(); ctx.arc(leg.wrist[0], leg.wrist[1], w3 * 0.64, 0, TAU); ctx.fill();
    // knuckle highlight (dry brush)
    ctx.fillStyle = 'rgba(236,230,214,' + (0.16 + 0.16 * e) + ')';
    ctx.beginPath(); ctx.arc(leg.elbow[0] - 1.5 * leg.sc, leg.elbow[1] - 1.5 * leg.sc, w2 * 0.24, 0, TAU); ctx.fill();
    // claws: tapered brush strokes
    for (const cl of leg.claws) {
      const cp = catmull(cl, 5);
      const g = ctx.createLinearGradient(cl[0][0], cl[0][1], cl[2][0], cl[2][1]);
      g.addColorStop(0, inkA(a * 0.92)); g.addColorStop(0.75, inkA(a * 0.74)); g.addColorStop(1, inkA(a * 0.3));
      ribbonPath(ctx, cp, 6.4 * leg.sc, 0.7 * leg.sc, 0.85); ctx.fillStyle = g; ctx.fill();
    }
  }

  function drawDragonSong(ctx, rig, lt, e) {
    const sc = rig.scale;
    const A = 0.52 + 0.48 * e;             // overall ink strength
    ctx.save();

    // tail tuft: brush flames
    for (const t of rig.tailTuft) {
      const cp = catmull(t.pts, 3);
      const g = ctx.createLinearGradient(cp[0][0], cp[0][1], cp[cp.length - 1][0], cp[cp.length - 1][1]);
      g.addColorStop(0, inkA(0.82 * A)); g.addColorStop(0.72, inkA(0.56 * A)); g.addColorStop(1, inkA(0.16 * A));
      ribbonPath(ctx, cp, t.w, 0.5 * sc, 0.9); ctx.fillStyle = g; ctx.fill();
    }
    // dorsal soft spikes
    for (const rd of rig.ridge) {
      const h = rd.h * (rd.k % 2 ? 0.72 : 1.05) * 0.9;
      ctx.beginPath();
      ctx.moveTo(rd.x - rd.tx * 6 * sc, rd.y - rd.ty * 6 * sc);
      ctx.lineTo(rd.x + rd.ox * h + rd.tx * 2 * sc, rd.y + rd.oy * h + rd.ty * 2 * sc);
      ctx.lineTo(rd.x + rd.tx * 7 * sc, rd.y + rd.ty * 7 * sc);
      ctx.closePath(); ctx.fillStyle = inkA(0.36 * A); ctx.fill();
    }
    // mane — wide wet brush locks
    for (const m of rig.mane) {
      const cp = catmull(m.pts, 3);
      const g = ctx.createLinearGradient(cp[0][0], cp[0][1], cp[cp.length - 1][0], cp[cp.length - 1][1]);
      g.addColorStop(0, inkA(0.86 * A)); g.addColorStop(0.6, inkA(0.7 * A)); g.addColorStop(1, inkA(0.24 * A));
      ribbonPath(ctx, cp, m.w * 1.04, 0.6 * sc, 0.85); ctx.fillStyle = g; ctx.fill();
      // dry-brush strands
      ctx.strokeStyle = 'rgba(238,232,217,' + (0.12 + 0.18 * e) + ')'; ctx.lineWidth = 1.2 * sc; ctx.lineCap = 'round';
      ctx.beginPath(); smoothOpenPath(ctx, m.pts.slice(1, 7), true, 0.5); ctx.stroke();
    }
    // far legs
    for (const leg of rig.legs) if (leg.far) drawLeg(ctx, leg, true, e, A);

    // body — first a soft wet halo, then graded ink wash
    const fr = rig.frames;
    let bx0 = 1e9, bx1 = -1e9, by0 = 1e9, by1 = -1e9;
    for (const f of fr) { bx0 = Math.min(bx0, f.x); bx1 = Math.max(bx1, f.x); by0 = Math.min(by0, f.y - f.r); by1 = Math.max(by1, f.y + f.r); }
    ctx.save();
    ctx.shadowColor = 'rgba(38,53,55,' + (0.24 + 0.18 * e) + ')'; ctx.shadowBlur = 13 * sc;
    bodyPath(ctx, rig); ctx.fillStyle = inkA(0.46 + 0.28 * e); ctx.fill();
    ctx.restore();
    const bgGrad = ctx.createLinearGradient(0, by0, 0, by1);
    if (e > 0.01) {
      bgGrad.addColorStop(0, inkA(0.52 + 0.36 * e));
      bgGrad.addColorStop(0.46, inkA(0.34 + 0.38 * e));
      bgGrad.addColorStop(0.8, 'rgba(112,120,112,' + (0.48 + 0.14 * e) + ')');
      bgGrad.addColorStop(1, 'rgba(160,163,150,' + (0.32 + 0.14 * e) + ')');
    }
    ctx.save(); bodyPath(ctx, rig); ctx.clip();
    if (e <= 0.01) {
      ctx.fillStyle = 'rgba(54,70,72,.72)'; ctx.fillRect(bx0, by0 - 10, bx1 - bx0 + 10, by1 - by0 + 20);
    } else {
      // washing blend
      ctx.fillStyle = 'rgba(54,68,70,' + (0.7 * (1 - e)) + ')'; ctx.fillRect(bx0, by0 - 10, bx1 - bx0 + 10, by1 - by0 + 20);
      ctx.fillStyle = bgGrad; ctx.fillRect(bx0, by0 - 10, bx1 - bx0 + 10, by1 - by0 + 20);
    }
    // wet streaks inside the body
    ctx.lineCap = 'round';
    for (const [off, alpha, w] of [[-0.42, 0.22, 0.35], [0.12, 0.2, 0.3], [0.58, 0.22, 0.26]]) {
      ctx.beginPath();
      for (let i = 2; i <= rig.N - 2; i++) {
        const f = fr[i], rr = f.r * off;
        const X = f.x + f.downX * rr, Y = f.y + f.downY * rr;
        if (i === 2) ctx.moveTo(X, Y); else ctx.lineTo(X, Y);
      }
      ctx.strokeStyle = off > 0.4 ? 'rgba(236,229,213,' + (alpha * (0.6 + 0.4 * e)) + ')' : (off < 0 ? 'rgba(10,17,19,' + alpha + ')' : 'rgba(180,190,184,' + alpha + ')');
      ctx.lineWidth = RIG_MAX_R * 0.42 * sc; ctx.stroke();
    }
    // scales only as the mist parts
    if (e > 0.02) {
      ctx.strokeStyle = inkA(0.26 + 0.4 * e); ctx.lineWidth = 1.55 * Math.max(0.85, sc);
      for (let i = 2; i <= rig.N - 3; i += 2) {
        const f = fr[i], ang = Math.atan2(f.fwdY, f.fwdX), r = f.r;
        if (r < 10 * sc) continue;
        for (const l of (i % 4 === 0 ? [-0.4, 0.16] : [-0.1, 0.44])) {
          ctx.save(); ctx.translate(f.x + f.downX * r * l, f.y + f.downY * r * l); ctx.rotate(ang);
          ctx.beginPath(); ctx.arc(0, 0, r * 0.5, 0.13 * Math.PI, 0.86 * Math.PI); ctx.stroke(); ctx.restore();
        }
      }
      // pale scale glints
      ctx.strokeStyle = 'rgba(242,236,222,' + (0.28 * e) + ')'; ctx.lineWidth = 1.2 * sc;
      for (let i = 4; i <= rig.N - 4; i += 3) {
        const f = fr[i], ang = Math.atan2(f.fwdY, f.fwdX), r = f.r;
        if (r < 11 * sc) continue;
        ctx.save(); ctx.translate(f.x + f.downX * r * 0.06, f.y + f.downY * r * 0.06); ctx.rotate(ang);
        ctx.beginPath(); ctx.arc(0, 0, r * 0.38, 0.2 * Math.PI, 0.72 * Math.PI); ctx.stroke(); ctx.restore();
      }
      // belly plate washes
      ctx.strokeStyle = 'rgba(240,233,218,' + (0.26 * e) + ')'; ctx.lineWidth = 2.4 * sc;
      for (let i = 4; i <= rig.N - 4; i += 2) {
        const f = fr[i], r = f.r;
        ctx.beginPath(); ctx.moveTo(f.x + f.downX * r * 0.5, f.y + f.downY * r * 0.5);
        ctx.lineTo(f.x + f.downX * r * 0.88, f.y + f.downY * r * 0.88); ctx.stroke();
      }
    }
    ctx.restore();
    // wet contour: top edge ink line, bottom edge dry whisper
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.strokeStyle = inkA(0.42 + 0.36 * e); ctx.lineWidth = 2.5 * Math.max(0.82, sc);
    ctx.beginPath();
    for (let i = 1; i < rig.N - 1; i++) { const f = fr[i]; const X = f.x - f.downX * f.r, Y = f.y - f.downY * f.r; if (i === 1) ctx.moveTo(X, Y); else ctx.lineTo(X, Y); }
    ctx.stroke();
    ctx.strokeStyle = inkA(0.24 + 0.22 * e); ctx.lineWidth = 1.8 * Math.max(0.82, sc);
    ctx.beginPath();
    for (let i = 1; i < rig.N - 1; i++) { const f = fr[i]; const X = f.x + f.downX * f.r, Y = f.y + f.downY * f.r; if (i === 1) ctx.moveTo(X, Y); else ctx.lineTo(X, Y); }
    ctx.stroke();

    // near legs
    for (const leg of rig.legs) if (!leg.far) drawLeg(ctx, leg, false, e, A);
    // beard
    for (const b of rig.beard) {
      const cp = catmull(b.pts, 3), g = ctx.createLinearGradient(b.pts[0][0], b.pts[0][1], b.pts[4][0], b.pts[4][1]);
      g.addColorStop(0, inkA(0.86 * A)); g.addColorStop(1, inkA(0.22 * A));
      ribbonPath(ctx, cp, b.w, b.tip, 0.9); ctx.fillStyle = g; ctx.fill();
    }

    /* head, local transform */
    const h = rig.head, s = h.scale;
    ctx.save(); ctx.translate(h.x, h.y); ctx.rotate(h.angle); ctx.scale(s, s);
    // antlers: brush branches
    for (const a of rig.antlers) {
      const aa = A * (a.far ? 0.62 : 0.96);
      const main = catmull(a.main, 5);
      const g = ctx.createLinearGradient(a.main[0][0], a.main[0][1], a.main[a.main.length - 1][0], a.main[a.main.length - 1][1]);
      g.addColorStop(0, inkA(0.9 * aa)); g.addColorStop(1, inkA(0.45 * aa));
      ribbonPath(ctx, main, a.far ? 8.5 : 11, 2.4, 0.82); ctx.fillStyle = g; ctx.fill();
      for (const tn of a.tines) { ribbonPath(ctx, catmull(tn, 5), a.far ? 5.5 : 7, 1.3, 0.8); ctx.fillStyle = inkA(0.86 * aa); ctx.fill(); }
    }
    // mouth interior
    ctx.beginPath(); smoothClosedPath(ctx, HEAD.mouth, 0.45); ctx.fillStyle = inkA(0.86 * A); ctx.fill();
    // lower jaw
    ctx.save(); ctx.translate(HEAD.hinge[0], HEAD.hinge[1]); ctx.rotate(h.jaw); ctx.translate(-HEAD.hinge[0], -HEAD.hinge[1]);
    const jg = ctx.createLinearGradient(0, 10, 0, 30); jg.addColorStop(0, inkA(0.78 * A)); jg.addColorStop(1, inkA(0.42 * A));
    ctx.beginPath(); smoothClosedPath(ctx, HEAD.jaw, 0.45); ctx.fillStyle = jg; ctx.fill();
    ctx.fillStyle = 'rgba(240,233,218,' + (0.78 * A) + ')';
    for (const tt of HEAD.teethLower) { ctx.beginPath(); polyPath(ctx, tt, true); ctx.fill(); }
    ctx.restore();
    // upper skull
    const ug = ctx.createLinearGradient(0, -42, 0, 20);
    ug.addColorStop(0, inkA(0.72 + 0.26 * e)); ug.addColorStop(0.55, inkA(0.52 + 0.34 * e)); ug.addColorStop(1, inkA(0.36 + 0.3 * e));
    ctx.beginPath(); smoothClosedPath(ctx, HEAD.upper, 0.48); ctx.fillStyle = ug; ctx.fill();
    // wet highlight along the forehead & brow
    ctx.strokeStyle = 'rgba(242,236,220,' + (0.28 + 0.2 * e) + ')'; ctx.lineWidth = 4.2; ctx.lineCap = 'round';
    ctx.beginPath(); smoothOpenPath(ctx, [[-24,-25],[-10,-33],[8,-33],[24,-28]], true, 0.5); ctx.stroke();
    ctx.strokeStyle = inkA(0.64 + 0.26 * e); ctx.lineWidth = 3.2;
    ctx.beginPath(); smoothOpenPath(ctx, HEAD.brow, true, 0.5); ctx.stroke();
    ctx.lineWidth = 2.2; ctx.beginPath(); smoothOpenPath(ctx, HEAD.cheek, true, 0.5); ctx.stroke();
    ctx.lineWidth = 2.0; ctx.beginPath(); smoothOpenPath(ctx, [[67,-14],[73,-11],[70,-7],[66,-10]], true, 0.5); ctx.stroke();
    ctx.fillStyle = 'rgba(241,235,220,' + (0.86 * A) + ')';
    for (const tt of HEAD.teethUpper) { ctx.beginPath(); polyPath(ctx, tt, true); ctx.fill(); }
    // eye
    ctx.save(); ctx.translate(HEAD.eye[0], HEAD.eye[1]); ctx.rotate(HEAD.eye[4]);
    ctx.beginPath(); ctx.ellipse(0, 0, HEAD.eye[2] * 1.02, HEAD.eye[3] * 1.05, 0, 0, TAU);
    ctx.fillStyle = 'rgba(245,236,213,.95)'; ctx.fill();
    ctx.beginPath(); ctx.arc(1.8, 0.2, 2.7, 0, TAU); ctx.fillStyle = inkA(0.95); ctx.fill();
    ctx.fillStyle = 'rgba(255,252,240,.9)'; ctx.beginPath(); ctx.arc(2.6, -0.8, 0.85, 0, TAU); ctx.fill();
    ctx.restore();
    ctx.restore();

    // whiskers — long wet brush curls
    for (const w of rig.whiskers) {
      const cp = catmull(w.pts, 3);
      const g = ctx.createLinearGradient(cp[0][0], cp[0][1], cp[cp.length - 1][0], cp[cp.length - 1][1]);
      g.addColorStop(0, inkA(0.88 * A)); g.addColorStop(0.6, inkA(0.62 * A)); g.addColorStop(1, inkA(0.22 * A));
      ribbonPath(ctx, cp, w.w * 0.92, Math.max(1.2, w.tip), 0.82); ctx.fillStyle = g; ctx.fill();
      ctx.strokeStyle = 'rgba(240,234,219,' + (0.24 + 0.16 * e) + ')'; ctx.lineWidth = 1.3 * sc; ctx.lineCap = 'round';
      ctx.beginPath(); smoothOpenPath(ctx, w.pts.slice(1, 10), true, 0.5); ctx.stroke();
    }
    // a few ink droplets / specks shed during the reveal
    if (e > 0.05) {
      ctx.fillStyle = inkA(0.45 * e);
      for (let k = 0; k < 20; k++) {
        const f = rig.frameAt((0.12 + hash1(k * 4.1) * 0.8) * rig.L);
        const ang = hash1(k * 7.7) * TAU, dist = f.r + (8 + hash1(k * 2.3) * 26) * sc;
        ctx.beginPath(); ctx.arc(f.x + Math.cos(ang) * dist, f.y + Math.sin(ang) * dist, (0.9 + hash1(k * 5.2) * 1.6) * sc, 0, TAU); ctx.fill();
      }
    }
    ctx.restore();
  }

  function drawBirds(ctx, lt) {
    ctx.save(); ctx.strokeStyle = 'rgba(38,54,56,.6)'; ctx.lineWidth = 1.6; ctx.lineCap = 'round';
    for (let i = 0; i < 3; i++) {
      const bx = 640 + i * 32 + lt * 13 + Math.sin(lt * 0.8 + i) * 12, by = 122 + i * 15 + Math.sin(lt * 1.3 + i * 2) * 8;
      const flap = 0.55 + 0.45 * Math.sin(lt * 5 + i * 1.3), s = 0.8 - i * 0.12;
      ctx.beginPath(); ctx.moveTo(bx - 9 * s, by + 3 * s); ctx.quadraticCurveTo(bx - 4 * s, by - 6 * s * flap, bx, by); ctx.quadraticCurveTo(bx + 4 * s, by - 6 * s * flap, bx + 10 * s, by + 3 * s); ctx.stroke();
    }
    ctx.restore();
  }

  function drawLabel(ctx) {
    ctx.save();
    // seal + ink title
    ctx.fillStyle = '#a32e24'; roundRectPath(ctx, 56, 46, 34, 34, 4); ctx.fill();
    ctx.fillStyle = '#f2e6cc'; ctx.font = '700 21px ' + FONT_SERIF; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('宋', 73, 64);
    ctx.textAlign = 'left';
    ctx.fillStyle = '#223133'; ctx.font = '700 27px ' + FONT_SERIF;
    ctx.fillText('宋人山水', 102, 60);
    ctx.font = '500 12.5px ' + FONT_SANS; ctx.fillStyle = 'rgba(34,49,51,.68)';
    ctx.fillText('贰  ·  水 墨 绢 本', 103, 82);
    ctx.strokeStyle = 'rgba(42,58,60,.38)'; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(103, 92); ctx.lineTo(246, 92); ctx.stroke();
    ctx.restore();
  }

  function draw(ctx, lt, rig) {
    const e = emerge(lt);
    ctx.save();
    ctx.beginPath(); ctx.rect(PAD, PAD, W - PAD * 2, H - PAD * 2); ctx.clip();
    ctx.drawImage(bg, 0, 0, W, H);
    drawBirds(ctx, lt);
    // thin ground mist under the dragon
    softBlob(ctx, 640 + Math.sin(lt * 0.2) * 40, 572, 420, 42, '#f1ead9', 0.32);
    drawDragonSong(ctx, rig, lt, e);
    drawMist(ctx, lt, rig, e);
    // animated water glints
    ctx.save(); ctx.strokeStyle = 'rgba(245,240,227,.35)'; ctx.lineWidth = 1.4; ctx.lineCap = 'round';
    for (let k = 0; k < 6; k++) {
      const px = 470 + k * 64 + Math.sin(lt * 0.6 + k * 1.9) * 22, py = 616 + (k % 3) * 9;
      ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(px + 26 + 8 * Math.sin(lt * 0.7 + k), py); ctx.stroke();
    }
    ctx.restore();
    drawLabel(ctx);
    ctx.restore();
  }

  return { id: 'song', init, draw, label: '宋人山水 · 水墨', songScale, emerge };
})();
WORLDS.push(SongWorld);
