/* ============================================================
   20 · Agumon rig + crest emblem
   local space: origin at feet centre, y up = negative; height ~ 500
   ============================================================ */
const AG = {
  orange: '#f38a22', orangeShade: '#c95916', orangeDark: '#9c3c10', orangeHi: '#ffb74f',
  cream: '#ffe2a5', creamShade: '#dfb06a', claw: '#fff2d2', clawShade: '#d9c090',
  eye: '#fff9e9', iris: '#3f9e57', irisDark: '#1d5c36', mouth: '#5c1717', tongue: '#e56c66'
};

/* o: { silhouette, silColor, lookUp, arm, mouth, blink, glow, tilt, lean } */
function drawAgumon(ctx, o = {}) {
  const sil = !!o.silhouette;
  const SILC = o.silColor || '#050606';
  const lookUp = o.lookUp || 0, armR = o.arm || 0, mouth = o.mouth || 0, blink = o.blink || 0;
  const tilt = o.tilt || 0, lean = o.lean || 0;
  const lw = o.lw || 9;

  function part(pts, fill, shades = [], plw = lw, opt = {}) {
    if (sil) { fillPts(ctx, pts, SILC, { stroke: null, smooth: opt.smooth !== false, closed: true, tension: opt.tension || 1 }); return; }
    cel(ctx, pts, fill, shades, { lw: plw, smooth: opt.smooth !== false, tension: opt.tension || 1 });
  }

  /* tail (behind) */
  const tail = [[42, -160], [112, -152], [178, -132], [236, -141], [285, -184], [292, -150], [262, -106], [208, -78], [142, -70], [72, -84], [36, -98]];
  part(tail, AG.orange, [
    { pts: [[30, -86], [140, -74], [220, -86], [286, -128], [330, -150], [300, -50], [120, -40], [20, -50]], fill: AG.orangeShade },
    { pts: [[130, -150], [202, -136], [256, -146], [286, -170], [250, -136], [190, -128], [130, -136]], fill: AG.orangeHi }
  ]);
  if (!sil) {
    strokePts(ctx, [[238, -154], [264, -138], [282, -110]], AG.orangeDark, 5, { alpha: .65 });
    strokePts(ctx, [[190, -108], [214, -98], [238, -100]], AG.orangeDark, 5, { alpha: .55 });
  }

  /* far arm (viewer right) */
  (function farArm() {
    const ang = lerp(0.12, -1.72, armR);
    ctx.save(); ctx.translate(102, -284); ctx.rotate(ang); ctx.scale(0.86, 0.9);
    part([[-20, -10], [16, -12], [27, 28], [23, 64], [8, 84], [-12, 84], [-26, 60], [-26, 22]], AG.orangeShade, [
      { pts: [[-30, 20], [30, 20], [30, 100], [-30, 100]], fill: '#b64c12' }
    ]);
    if (!sil) {
      for (const dx of [-14, 0, 14]) {
        cel(ctx, [[dx - 7, 80], [dx + 7, 80], [dx + 3, 114]], AG.claw, [{ pts: [[dx, 80], [dx + 9, 80], [dx + 9, 120], [dx, 120]], fill: AG.clawShade }], { lw: 5.5 });
      }
    }
    ctx.restore();
  })();

  /* far leg + foot */
  part([[46, -132], [108, -136], [130, -70], [84, -54], [44, -82]], AG.orangeShade);
  const footFar = [[50, -18], [56, -66], [98, -86], [146, -72], [172, -38], [168, -8], [140, 2], [74, 4]];
  part(footFar, AG.orange, [
    { pts: [[40, -24], [180, -30], [180, 20], [40, 20]], fill: AG.orangeShade }
  ]);
  if (!sil) {
    // three claws, viewer-right foot
    const claws = [[[158, -52], [196, -70], [176, -30]], [[168, -32], [212, -34], [180, -10]], [[160, -14], [198, -6], [170, 6]]];
    for (const c of claws) cel(ctx, c, AG.claw, [{ pts: [[c[0][0], c[0][1]], [c[1][0], c[1][1]], [c[1][0] - 6, c[1][1] + 18], [c[0][0], c[0][1] + 14]], fill: AG.clawShade }], { lw: 5.5, tension: .55 });
  }

  /* torso */
  ctx.save();
  ctx.rotate(lean);
  const body = [[-102, -294], [-56, -350], [32, -358], [92, -324], [122, -246], [124, -150], [90, -86], [30, -56], [-44, -60], [-98, -106], [-124, -188], [-120, -250]];
  part(body, AG.orange, [
    { pts: [[-150, -270], [-110, -220], [-104, -120], [-44, -56], [-160, -30], [-170, -330]], fill: AG.orangeShade },
    { pts: [[-118, -330], [-60, -362], [18, -370], [-28, -344], [-86, -318], [-126, -280]], fill: AG.orangeHi },
    { pts: [[86, -318], [138, -250], [138, -120], [84, -60], [116, -160], [108, -250]], fill: AG.orangeShade }
  ]);
  if (!sil) {
    // belly
    cel(ctx, [[-60, -262], [2, -280], [62, -256], [84, -196], [72, -130], [30, -86], [-24, -82], [-68, -134], [-80, -198]], AG.cream, [
      { pts: [[-86, -176], [-16, -160], [90, -166], [90, -60], [-90, -60]], fill: AG.creamShade },
      { pts: [[-66, -250], [-2, -270], [40, -256], [-22, -236], [-62, -212]], fill: '#fff0c8' }
    ], { lw: 7 });
    strokePts(ctx, [[-52, -222], [0, -212], [56, -224]], '#b47b3c', 5.5);
    strokePts(ctx, [[-60, -184], [2, -174], [66, -186]], '#b47b3c', 5.5);
    strokePts(ctx, [[-52, -146], [4, -136], [54, -148]], '#b47b3c', 5.5);
  }
  ctx.restore();

  /* near leg + foot (viewer left) */
  part([[-114, -154], [-52, -166], [-34, -92], [-98, -68]], AG.orange, [
    { pts: [[-130, -120], [-90, -100], [-60, -60], [-130, -50]], fill: AG.orangeShade }
  ]);
  const footNear = [[-158, -16], [-152, -62], [-108, -88], [-56, -78], [-32, -44], [-42, -6], [-90, 6], [-132, 2]];
  part(footNear, AG.orange, [
    { pts: [[-170, -22], [-30, -30], [-30, 20], [-170, 20]], fill: AG.orangeShade },
    { pts: [[-138, -76], [-100, -92], [-66, -84], [-104, -78], [-136, -62]], fill: AG.orangeHi }
  ]);
  if (!sil) {
    const claws = [[[-146, -58], [-190, -76], [-160, -36]], [[-158, -34], [-204, -42], [-164, -16]], [[-150, -12], [-190, -8], [-156, 10]]];
    for (const c of claws) cel(ctx, c, AG.claw, [{ pts: [[c[0][0], c[0][1]], [c[1][0], c[1][1]], [c[1][0] + 6, c[1][1] + 18], [c[0][0], c[0][1] + 14]], fill: AG.clawShade }], { lw: 5.5, tension: .55 });
  }

  /* near arm (viewer left) */
  (function nearArm() {
    const ang = lerp(-0.12, 1.72, armR);
    ctx.save(); ctx.translate(-102, -286); ctx.rotate(ang);
    part([[-22, -10], [18, -14], [30, 26], [26, 66], [10, 88], [-12, 90], [-28, 64], [-30, 22]], AG.orange, [
      { pts: [[2, -20], [40, -20], [40, 100], [0, 100]], fill: AG.orangeShade }
    ]);
    if (!sil) {
      for (const dx of [-16, 0, 16]) {
        cel(ctx, [[dx - 7, 84], [dx + 7, 84], [dx + 3, 120]], AG.claw, [{ pts: [[dx, 86], [dx + 9, 86], [dx + 9, 124], [dx, 124]], fill: AG.clawShade }], { lw: 5.5 });
      }
    }
    ctx.restore();
  })();

  /* head */
  ctx.save();
  ctx.translate(0, -lookUp * 18);
  ctx.rotate(tilt - lookUp * 0.17);
  // in head-local space, neck pivot (0,-335)
  ctx.translate(0, -335);
  // motion marks (behind)
  const head = [[-118, -16], [-126, -62], [-92, -114], [-30, -142], [46, -144], [104, -120], [138, -74], [154, -16], [148, 34], [114, 70], [58, 88], [-8, 88], [-72, 74], [-112, 38], [-130, 2]];
  part(head, AG.orange, [
    { pts: [[-140, 18], [-96, 62], [-30, 84], [42, 88], [104, 68], [156, 24], [180, 130], [-180, 130]], fill: AG.orangeShade },
    { pts: [[-132, -20], [-110, 20], [-76, 60], [-126, 60], [-160, 0]], fill: AG.orangeShade },
    { pts: [[-96, -76], [-48, -126], [18, -142], [68, -132], [24, -124], [-34, -108], [-82, -66]], fill: AG.orangeHi },
    { pts: [[96, -116], [140, -70], [158, -14], [140, -40], [108, -92], [60, -126]], fill: '#ffc164' }
  ], lw + 1);
  if (!sil) {
    // brow plates
    const browL = [[-106, -58], [-76, -88], [-26, -84], [-8, -62], [-42, -68], [-80, -54], [-100, -38]];
    const browR = [[16, -62], [36, -86], [84, -96], [116, -72], [86, -72], [48, -64], [26, -46]];
    cel(ctx, browL, AG.orangeDark, [{ pts: [[-110, -80], [-20, -100], [-20, -64], [-110, -44]], fill: '#b64412' }], { lw: 6 });
    cel(ctx, browR, AG.orangeDark, [{ pts: [[14, -80], [120, -100], [120, -64], [14, -44]], fill: '#b64412' }], { lw: 6 });

    // eyes
    const eyeY = -42 - lookUp * 6;
    function eye(cx, cy, rx, ry, rot, side) {
      ctx.save();
      ctx.translate(cx, cy); ctx.rotate(rot);
      ctx.scale(1, Math.max(0.08, 1 - blink * 0.92));
      ctx.beginPath(); ctx.ellipse(0, 0, rx, ry, 0, 0, TAU);
      ctx.fillStyle = AG.eye; ctx.fill();
      ctx.strokeStyle = INK; ctx.lineWidth = 5.5; ctx.stroke();
      if (blink < 0.55) {
        const ix = side * 2, iy = -lookUp * 8 - 1;
        ctx.beginPath(); ctx.ellipse(ix, iy, rx * 0.56, ry * 0.62, 0, 0, TAU); ctx.fillStyle = AG.iris; ctx.fill();
        ctx.strokeStyle = AG.irisDark; ctx.lineWidth = 3; ctx.stroke();
        ctx.beginPath(); ctx.ellipse(ix, iy, rx * 0.25, ry * 0.42, 0, 0, TAU); ctx.fillStyle = '#102417'; ctx.fill();
        ctx.beginPath(); ctx.ellipse(ix - rx * 0.26, iy - ry * 0.3, rx * 0.19, ry * 0.2, 0, 0, TAU); ctx.fillStyle = '#ffffff'; ctx.fill();
      }
      ctx.restore();
    }
    eye(-52, eyeY, 28, 25, -0.12, 1);
    eye(58, eyeY - 3, 27, 24, 0.1, 1);

    // nostrils
    ellipse(ctx, 98, -4, 4.2, 6.5, '#6e2b0d', null, 0, 0.35);
    ellipse(ctx, 124, -5, 4.2, 6.5, '#6e2b0d', null, 0, 0.35);

    // mouth
    if (mouth < 0.06) {
      strokePts(ctx, [[-72, 30], [-24, 44], [40, 44], [96, 38], [136, 24]], INK, 7.5);
      // tiny fangs
      cel(ctx, [[12, 43], [24, 44], [18, 58]], AG.claw, [], { lw: 4.5, tension: .4 });
      cel(ctx, [[98, 38], [110, 36], [104, 51]], AG.claw, [], { lw: 4.5, tension: .4 });
      // cheek mark
      strokePts(ctx, [[122, 52], [136, 46]], AG.orangeDark, 5, { alpha: .6 });
    } else {
      const mh = mouth;
      const cavity = [[-58, 30], [-12, 42], [44, 42], [100, 36], [136, 26], [122, 34 + 36 * mh], [86, 42 + 50 * mh], [30, 44 + 56 * mh], [-16, 40 + 48 * mh], [-46, 28 + 32 * mh]];
      fillPts(ctx, cavity, AG.mouth, { stroke: INK, lw: 7.5 });
      ctx.save(); trace(ctx, cavity, true, true); ctx.clip();
      ellipse(ctx, 28, 44 + 46 * mh, 44, 14 + 12 * mh, AG.tongue);
      ellipse(ctx, 28, 44 + 42 * mh, 24, 5 + 5 * mh, '#f5938b');
      // upper teeth
      for (const [tx, ty] of [[-34, 34], [-6, 37], [24, 38], [56, 37], [88, 35], [114, 32]]) {
        fillPts(ctx, [[tx - 9, ty - 4], [tx + 9, ty - 4], [tx + 1, ty + 17]], AG.claw, { stroke: INK, lw: 4, smooth: false });
      }
      // lower teeth
      for (const [tx, ty] of [[-22, 36 + 44 * mh], [10, 41 + 52 * mh], [46, 43 + 54 * mh], [80, 41 + 46 * mh]]) {
        fillPts(ctx, [[tx - 8, ty + 5], [tx + 8, ty + 5], [tx + 2, ty - 15]], AG.claw, { stroke: INK, lw: 4, smooth: false });
      }
      ctx.restore();
    }
  }
  ctx.restore();
}

/* Crest emblem: rising sun-wing / courage crest, original line-art motif */
function drawCrest(ctx, x, y, r, rot = 0, opt = {}) {
  const { color = '#ffb23e', alpha = 1, lw = 6, fill = true, rings = true, ticks = true } = opt;
  if (alpha <= 0) return;
  ctx.save();
  ctx.translate(x, y); ctx.rotate(rot);
  ctx.globalAlpha *= alpha;
  ctx.shadowColor = color; ctx.shadowBlur = 26; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  const wing = [[0, .42], [-.16, .2], [-.52, -.1], [-.28, -.12], [-.34, -.56], [-.1, -.27], [0, -.74], [.1, -.27], [.34, -.56], [.28, -.12], [.52, -.1], [.16, .2]];
  ctx.save(); ctx.scale(r, r);
  trace(ctx, wing, true, true, 0.85);
  if (fill) { ctx.fillStyle = rgba(color, 0.16); ctx.fill(); }
  ctx.strokeStyle = color; ctx.lineWidth = lw / r; ctx.stroke();
  ctx.stroke();
  // inner flame
  trace(ctx, [[0, .28], [-.11, 0], [0, -.34], [.11, 0]], true, true);
  ctx.lineWidth = (lw * 0.8) / r; ctx.stroke();
  ctx.beginPath(); ctx.arc(0, 0, .075, 0, TAU); ctx.stroke();
  ctx.restore();
  if (rings) {
    for (const [rr, ww] of [[1, 1], [0.84, 0.72]]) {
      ctx.beginPath(); ctx.arc(0, 0, r * rr, 0, TAU);
      ctx.strokeStyle = color; ctx.lineWidth = lw * ww; ctx.stroke(); ctx.stroke();
    }
  }
  if (ticks) {
    for (let i = 0; i < 16; i++) {
      const a = i / 16 * TAU;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * r * 0.86, Math.sin(a) * r * 0.86);
      ctx.lineTo(Math.cos(a) * r * 0.975, Math.sin(a) * r * 0.975);
      ctx.strokeStyle = color; ctx.lineWidth = lw * 0.55; ctx.stroke();
    }
  }
  ctx.restore();
}
