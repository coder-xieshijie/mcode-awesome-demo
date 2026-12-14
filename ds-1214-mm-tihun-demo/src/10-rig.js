/* 骨架：一只白鹈鹕骑着一辆带前筐的自行车。
   局部坐标以两轮之间的地面为原点，向上为负。产出全部是屏幕坐标的多边形/折线，
   每幅画只决定这些形状怎么上色、怎么描线、或者怎么被重新采样。 */
(function () {
  const T = window.T;

  function solveLeg(hip, ankle, l1, l2) {
    let dx = ankle[0] - hip[0], dy = ankle[1] - hip[1];
    let d = Math.hypot(dx, dy) || 1;
    d = T.clamp(d, Math.abs(l1 - l2) + 0.5, l1 + l2 - 0.5);
    const ux = dx / Math.hypot(dx, dy), uy = dy / Math.hypot(dx, dy);
    const a = (l1 * l1 - l2 * l2 + d * d) / (2 * d);
    const h = Math.sqrt(Math.max(0, l1 * l1 - a * a));
    const bx = hip[0] + ux * a, by = hip[1] + uy * a;
    // 膝盖朝前（+x）
    return [bx + uy * h, by - ux * h];
  }

  function make(o) {
    o = o || {};
    const phase = o.phase == null ? 0 : o.phase;
    const bob = o.bob == null ? Math.sin(phase * 2) * 1.7 : o.bob;
    const nod = o.nod == null ? Math.sin(phase * 2 + 0.7) * 1.1 : o.nod;
    const ox = o.x == null ? T.RIG.x : o.x;
    const oy = o.y == null ? T.RIG.y : o.y;
    const s = o.scale == null ? T.RIG.s : o.scale;
    const P = (x, y) => [ox + x * s, oy + (y + bob) * s];
    const PP = (pts, fn) => pts.map((p) => { const q = P(p[0], p[1]); return fn ? fn(q[0], q[1], p) : q; });
    const wave = o.wave == null ? phase : o.wave;

    // ---------- 自行车 ----------
    const wheelR = 82;
    const rearH = [-122, -82], frontH = [114, -82];
    const crank = [-8, -88], crankR = 27, ph = phase + (o.crankOffset || 0.35);
    const wheelAng = phase * 1.85;
    const seatTop = [-58, -210];
    const headTop = [72, -218], headBot = [82, -180];

    function wheel(c, ang) {
      const spokes = [];
      for (let i = 0; i < 12; i++) {
        const a = ang + i * Math.PI / 6;
        spokes.push([P(c[0] + Math.cos(a) * 9, c[1] + Math.sin(a) * 9), P(c[0] + Math.cos(a) * 73, c[1] + Math.sin(a) * 73)]);
      }
      return { c: P(c[0], c[1]), r: wheelR * s, ang, spokes };
    }

    const rearWheel = wheel(rearH, wheelAng);
    const frontWheel = wheel(frontH, wheelAng + 0.42);

    const tubes = [
      { a: rearH, b: crank, w: 6, kind: 'stay' },
      { a: rearH, b: [-56, -198], w: 6, kind: 'stay' },
      { a: crank, b: seatTop, w: 7.5, kind: 'frame' },
      { a: seatTop, b: headTop, w: 8, kind: 'frame' },
      { a: headBot, b: crank, w: 8.5, kind: 'frame' },
      { a: headTop, b: headBot, w: 9.5, kind: 'head' },
    ].map((t) => ({ a: P(t.a[0], t.a[1]), b: P(t.b[0], t.b[1]), w: t.w * s, kind: t.kind }));

    const forkPts = T.bezier(P(headBot[0], headBot[1]), P(92, -150), P(102, -116), P(frontH[0], frontH[1]), 10);
    const stemPts = [P(headTop[0], headTop[1]), P(66, -232), P(58, -244)];
    const barPts = T.catmull([P(38, -240), P(44, -251), P(58, -257), P(78, -254), P(95, -246), P(102, -234), P(100, -226)], 5, false);

    const chainPts = [
      [P(crank[0] - 1, crank[1] - 21), P(rearH[0], rearH[1] - 9)],
      [P(crank[0] - 1, crank[1] + 21), P(rearH[0], rearH[1] + 9)],
    ];

    const p1 = [crank[0] + Math.cos(ph) * crankR, crank[1] + Math.sin(ph) * crankR];
    const p2 = [crank[0] - Math.cos(ph) * crankR, crank[1] - Math.sin(ph) * crankR];

    const saddle = PP([[-96, -214], [-86, -224], [-58, -228], [-32, -224], [-24, -216], [-34, -209], [-62, -207], [-88, -208]], null);

    // 前筐 + 鱼
    const fishWig = Math.sin(wave * 2 + 0.4) * 0.07;
    const fishC = P(142, -252);
    const fishRot = -0.46 + fishWig;
    const fish = {
      c: fishC, rot: fishRot, len: 68 * s, h: 25 * s,
      body: T.ellipsePts(0, 0, 33 * s, 12 * s, 20, 0).map((p) => {
        const q = T.rotatePt(p[0], p[1], 0, 0, fishRot); return [fishC[0] + q[0], fishC[1] + q[1]];
      }),
      tail: [[-28, 0], [-48, -13], [-43, 0], [-50, 12]].map((p) => {
        const q = T.rotatePt(p[0] * s, p[1] * s, 0, 0, fishRot); return [fishC[0] + q[0], fishC[1] + q[1]];
      }),
      fin: [[-4, 4], [4, -15], [16, 5]].map((p) => {
        const q = T.rotatePt(p[0] * s, p[1] * s, 0, 0, fishRot); return [fishC[0] + q[0], fishC[1] + q[1]];
      }),
      eye: (() => { const q = T.rotatePt(19 * s, -3 * s, 0, 0, fishRot); return [fishC[0] + q[0], fishC[1] + q[1]]; })(),
    };
    const basketPoly = PP([[98, -246], [188, -246], [177, -188], [109, -188]], null);
    const basketRim = PP([[93, -250], [193, -250], [191, -241], [95, -241]], null);

    // ---------- 鹈鹕 ----------
    const bodyLocal = T.ellipsePts(-40, -274, 68, 47, 36, -0.14);
    const body = PP(bodyLocal, (x, y) => [x, y + nod * 0.3 * s]);
    const tail = PP([[-88, -294], [-126, -311], [-146, -302], [-124, -289], [-153, -276], [-116, -273], [-138, -253], [-99, -260], [-86, -271]], null);

    const wingMainLocal = T.catmull([[11, -292], [-8, -309], [-42, -313], [-76, -302], [-100, -288], [-102, -272], [-84, -257], [-48, -248], [-10, -255], [12, -274]], 4, true);
    const wing = PP(wingMainLocal, null);
    const wingTip = PP([[-64, -304], [-100, -293], [-121, -281], [-97, -281], [-127, -268], [-89, -266], [-110, -248], [-77, -253], [-62, -267], [-54, -290]], null);
    const wingFeathers = [
      PP(T.catmull([[-42, -302], [-58, -286], [-66, -268]], 4, false), null),
      PP(T.catmull([[-24, -296], [-38, -280], [-44, -262]], 4, false), null),
      PP(T.catmull([[-6, -286], [-18, -272], [-22, -258]], 4, false), null),
    ];

    // 脖子：中心线 + 变宽缎带
    const neckCtrl = [[-2, -292], [2, -310], [12, -327], [25, -341], [39, -351], [48, -355]];
    const neckCenterLocal = T.catmull(neckCtrl, 5, false);
    const neckLocal = T.ribbonPts(neckCenterLocal, [35, 18].map((v) => v * s));
    const neck = PP(neckLocal, (x, y) => [x, y + nod * 0.55 * s]);
    const neckCenter = PP(neckCenterLocal, (x, y) => [x, y + nod * 0.55 * s]);

    const headLocal = T.ellipsePts(52, -357, 24, 22, 28, -0.08);
    const headC = P(52, -357 + nod * 0.8);
    const head = headLocal.map((p) => [ox + (p[0] + 52) * 0 + p[0] * s, oy + (p[1] + nod * 0.8 + bob) * s]);
    const crest = [
      PP([[42, -371], [19, -387], [28, -371], [40, -361]], (x, y) => [x, y + nod * 0.8 * s]),
      PP([[33, -364], [8, -371], [26, -358], [36, -354]], (x, y) => [x, y + nod * 0.8 * s]),
      PP([[31, -353], [12, -347], [28, -347], [36, -349]], (x, y) => [x, y + nod * 0.8 * s]),
    ];
    const eye = [P(61, -361)[0], P(61, -361)[1] + nod * 0.8 * s];
    const eyeR = 3.9 * s;

    const bill = PP([[64, -369], [126, -357], [168, -348], [196, -341], [206, -335], [201, -329], [186, -328], [128, -339], [66, -349]], (x, y) => [x, y + nod * 0.8 * s]);
    const billTip = PP([[174, -347], [196, -341], [206, -335], [201, -329], [186, -328], [169, -332]], (x, y) => [x, y + nod * 0.8 * s]);
    const billLine = PP([[72, -357], [130, -346], [184, -334]], (x, y) => [x, y + nod * 0.8 * s]);
    const pouchCurve = T.catmull([[198, -332], [176, -317], [154, -304], [128, -302], [101, -301], [80, -316], [69, -348]], 5, false);
    const pouch = PP([[68, -350], [130, -341], [198, -333]].concat(pouchCurve.slice(1)), (x, y) => [x, y + nod * 0.8 * s]);
    const pouchFold = PP(T.catmull([[82, -343], [96, -326], [116, -314], [140, -312], [164, -320], [186, -331]], 4, false), (x, y) => [x, y + nod * 0.8 * s]);

    // 围巾两条尾巴
    function scarfTail(ctrl, widths) {
      const c = T.catmull(ctrl, 5, false);
      return PP(T.ribbonPts(c, [widths[0] * s, widths[1] * s]), null);
    }
    const scarf2 = scarfTail([
      [14, -324], [-10, -314 + Math.sin(wave + 0.9) * 5], [-38, -300 + Math.sin(wave + 1.7) * 8],
      [-68, -310 + Math.sin(wave + 2.5) * 10], [-98, -298 + Math.sin(wave + 3.3) * 11], [-128, -306 + Math.sin(wave + 4.1) * 12],
    ], [11, 6]);
    const scarf1 = scarfTail([
      [16, -331], [-12, -342 + Math.sin(wave + 0.3) * 5], [-44, -328 + Math.sin(wave + 1.1) * 8],
      [-80, -342 + Math.sin(wave + 1.9) * 10], [-116, -326 + Math.sin(wave + 2.7) * 11], [-148, -336 + Math.sin(wave + 3.5) * 12],
      [-176, -324 + Math.sin(wave + 4.3) * 13],
    ], [14, 9]);
    const scarfBand = PP([[0, -336], [12, -346], [32, -331], [22, -314], [4, -320]].map((p) => T.rotatePt(p[0], p[1], 18, -330, nod * 0.008)), null);
    const scarfKnot = P(14, -329);

    // 腿
    function legs() {
      const hipN = [-44, -236], hipF = [-34, -236];
      const aN = [p1[0] - 3, p1[1] - 9], aF = [p2[0] - 3, p2[1] - 9];
      const kN = solveLeg(hipN, aN, 70, 78), kF = solveLeg(hipF, aF, 70, 78);
      const foot = (pedal) => PP([[pedal[0] - 10, pedal[1] - 10], [pedal[0] + 5, pedal[1] - 11], [pedal[0] + 26, pedal[1] - 3], [pedal[0] + 23, pedal[1] + 4], [pedal[0] + 6, pedal[1] + 5], [pedal[0] - 9, pedal[1] + 2]], null);
      return [
        { far: true, hip: P(hipF[0], hipF[1]), knee: P(kF[0], kF[1]), ankle: P(aF[0], aF[1]), pedal: P(p2[0], p2[1]), foot: foot(p2) },
        { far: false, hip: P(hipN[0], hipN[1]), knee: P(kN[0], kN[1]), ankle: P(aN[0], aN[1]), pedal: P(p1[0], p1[1]), foot: foot(p1) },
      ];
    }
    const legArr = legs();

    return {
      x: ox, y: oy, s, phase, bob, nod, P, PP,
      body, bodyC: P(-40, -274), bodyRx: 68 * s, bodyRy: 47 * s, bodyRot: -0.14,
      tail, wing, wingTip, wingFeathers, neck, neckCenter, neckCtrl: PP(neckCtrl, null),
      head, headC, headRx: 24 * s, headRy: 22 * s, crest, eye, eyeR,
      bill, billTip, billLine, pouch, pouchFold,
      scarfTails: [scarf2, scarf1], scarfBand, scarfKnot, scarfKnotR: 6.5 * s,
      legs: legArr,
      bike: {
        wheelR: wheelR * s, wheels: [rearWheel, frontWheel], rearHub: rearWheel.c, frontHub: frontWheel.c,
        tubes, fork: { pts: forkPts, w: 6.5 * s }, stem: { pts: stemPts, w: 6 * s }, bar: { pts: barPts, w: 6 * s },
        chain: chainPts, chainring: { c: P(crank[0], crank[1]), r: 21 * s }, cog: { c: rearWheel.c, r: 9.5 * s },
        crankArms: [
          { far: true, from: P(crank[0], crank[1]), to: P(p2[0], p2[1]), pedal: P(p2[0], p2[1]), w: 5.5 * s },
          { far: false, from: P(crank[0], crank[1]), to: P(p1[0], p1[1]), pedal: P(p1[0], p1[1]), w: 6 * s },
        ],
        saddle, basketPoly, basketRim, fish,
      },
      plate: P(0, 0),
    };
  }

  // ---------- 常用画法 ----------
  const DEFAULT_PAL = {
    body: '#faf6ec', bodyShade: 'rgba(0,0,0,0.07)', outline: '#1e1b18',
    bill: '#f5a425', billTip: '#e2561f', pouch: '#f9c84b', pouchFold: '#e38f22', pouchHi: 'rgba(255,255,255,0.35)',
    wingTip: '#1e1c1a', wingLine: 'rgba(30,27,24,0.55)',
    scarf: '#d6452b', scarfDark: '#a83220', scarfBand: '#d6452b',
    leg: '#f08b23', legFar: '#c66b16', foot: '#f08b23', footFar: '#c66b16',
    frame: '#2f6f73', frameHead: '#225458', fork: '#2f6f73', fender: '#225458',
    tire: '#1d1a18', rim: '#cfc7b7', spoke: 'rgba(40,36,32,0.62)', hub: '#4a443c', crank: '#3b3630', pedal: '#2b2824',
    saddle: '#6f4526', handlebar: '#3b3630', basket: '#b9864d', basketDark: '#7c5329', basketHi: '#dcb37b',
    fish: '#7fb4c9', fishDark: '#3c6f86', fishBelly: '#e8f1f2', eye: '#1d1a17', eyeHi: '#ffffff',
  };

  function circle(c, x, y, r) { c.beginPath(); c.arc(x, y, r, 0, T.PI2); }

  function paintRig(ctx, R, pal, o) {
    o = o || {};
    const P = Object.assign({}, DEFAULT_PAL, pal || {});
    const s = R.s, lw = (o.lw == null ? 3.0 : o.lw) * s, out = P.outline;
    const B = R.bike, noOut = o.noOutline;
    const fs = (pts, fillC, strokeC, w, smooth) => {
      if (smooth) T.smoothPath(ctx, pts, true, smooth === true ? 0.5 : smooth); else T.polyPath(ctx, pts, true);
      if (fillC) { ctx.fillStyle = fillC; ctx.fill(); }
      if (strokeC && w > 0) { ctx.strokeStyle = strokeC; ctx.lineWidth = w; ctx.stroke(); }
    };
    const ln = (pts, color, w, close, smooth) => T.stroke(ctx, pts, color, w, close !== false, smooth);
    ctx.save();
    ctx.lineJoin = 'round'; ctx.lineCap = 'round';

    // 远侧腿
    const far = R.legs[0], near = R.legs[1];
    if (!o.skipLegs) {
      fs(far.foot, P.footFar, noOut ? null : out, lw * 0.8);
      ln([far.hip, far.knee, far.ankle], noOut ? P.legFar : out, lw * 2.7);
      ln([far.hip, far.knee, far.ankle], P.legFar, lw * 1.45);
    }

    // 远侧曲柄
    ctx.strokeStyle = P.crank; ctx.lineWidth = B.crankArms[0].w; ctx.beginPath(); ctx.moveTo(B.crankArms[0].from[0], B.crankArms[0].from[1]); ctx.lineTo(B.crankArms[0].to[0], B.crankArms[0].to[1]); ctx.stroke();
    ctx.strokeStyle = P.pedal; ctx.lineWidth = 6 * s; ctx.beginPath(); ctx.moveTo(B.crankArms[0].pedal[0] - 11 * s, B.crankArms[0].pedal[1] + 2 * s); ctx.lineTo(B.crankArms[0].pedal[0] + 11 * s, B.crankArms[0].pedal[1] + 2 * s); ctx.stroke();

    // 轮子
    for (const w of B.wheels) {
      ctx.strokeStyle = P.spoke; ctx.lineWidth = 1.5 * s;
      for (const sp of w.spokes) { ctx.beginPath(); ctx.moveTo(sp[0][0], sp[0][1]); ctx.lineTo(sp[1][0], sp[1][1]); ctx.stroke(); }
      if (P.fender) {
        ctx.strokeStyle = P.fender; ctx.lineWidth = 6 * s; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.arc(w.c[0], w.c[1], w.r + 7 * s, Math.PI * 1.06, Math.PI * 1.94); ctx.stroke();
      }
      circle(ctx, w.c[0], w.c[1], w.r - 4 * s); ctx.strokeStyle = P.rim; ctx.lineWidth = 3.2 * s; ctx.stroke();
      circle(ctx, w.c[0], w.c[1], w.r); ctx.strokeStyle = P.tire; ctx.lineWidth = 9.5 * s; ctx.stroke();
      circle(ctx, w.c[0], w.c[1], 7.5 * s); ctx.fillStyle = P.hub; ctx.fill(); ctx.strokeStyle = P.rim; ctx.lineWidth = 2 * s; ctx.stroke();
      circle(ctx, w.c[0], w.c[1], 2.4 * s); ctx.fillStyle = P.tire; ctx.fill();
    }

    // 车架
    const tubes = B.tubes.concat([{ a: B.fork.pts[0], b: B.fork.pts[B.fork.pts.length - 1], pts: B.fork.pts, w: B.fork.w, kind: 'fork' }]);
    if (!noOut) {
      for (const t of tubes) {
        ctx.strokeStyle = out; ctx.lineWidth = t.w + lw * 1.15; ctx.beginPath();
        if (t.pts) { ctx.moveTo(t.pts[0][0], t.pts[0][1]); for (let i = 1; i < t.pts.length; i++) ctx.lineTo(t.pts[i][0], t.pts[i][1]); } else { ctx.moveTo(t.a[0], t.a[1]); ctx.lineTo(t.b[0], t.b[1]); }
        ctx.stroke();
      }
    }
    for (const t of tubes) {
      ctx.strokeStyle = t.kind === 'head' ? P.frameHead : t.kind === 'fork' ? P.fork : P.frame;
      ctx.lineWidth = t.w; ctx.beginPath();
      if (t.pts) { ctx.moveTo(t.pts[0][0], t.pts[0][1]); for (let i = 1; i < t.pts.length; i++) ctx.lineTo(t.pts[i][0], t.pts[i][1]); } else { ctx.moveTo(t.a[0], t.a[1]); ctx.lineTo(t.b[0], t.b[1]); }
      ctx.stroke();
      if (o.highlight && t.w > 6 * s && !t.pts) {
        ctx.strokeStyle = 'rgba(255,255,255,0.22)'; ctx.lineWidth = 1.6 * s;
        ctx.beginPath(); ctx.moveTo(T.lerp(t.a[0], t.b[0], 0.16) - 1.5 * s, T.lerp(t.a[1], t.b[1], 0.16)); ctx.lineTo(T.lerp(t.a[0], t.b[0], 0.8) - 1.5 * s, T.lerp(t.a[1], t.b[1], 0.8)); ctx.stroke();
      }
    }
    // 链条
    for (const ch of B.chain) { ctx.strokeStyle = P.crank; ctx.lineWidth = 2 * s; ctx.beginPath(); ctx.moveTo(ch[0][0], ch[0][1]); ctx.lineTo(ch[1][0], ch[1][1]); ctx.stroke(); }
    // 牙盘
    circle(ctx, B.chainring.c[0], B.chainring.c[1], B.chainring.r); ctx.fillStyle = P.frameHead; ctx.fill(); ctx.strokeStyle = out; ctx.lineWidth = lw * 0.7; ctx.stroke();
    circle(ctx, B.chainring.c[0], B.chainring.c[1], B.chainring.r * 0.52); ctx.fillStyle = P.rim; ctx.fill();
    circle(ctx, B.cog.c[0], B.cog.c[1], B.cog.r); ctx.fillStyle = P.crank; ctx.fill();
    // 近侧曲柄 + 踏板
    const ca = B.crankArms[1];
    ctx.strokeStyle = P.crank; ctx.lineWidth = ca.w; ctx.beginPath(); ctx.moveTo(ca.from[0], ca.from[1]); ctx.lineTo(ca.to[0], ca.to[1]); ctx.stroke();
    ctx.strokeStyle = P.pedal; ctx.lineWidth = 6.5 * s; ctx.beginPath(); ctx.moveTo(ca.pedal[0] - 12 * s, ca.pedal[1] + 2 * s); ctx.lineTo(ca.pedal[0] + 12 * s, ca.pedal[1] + 2 * s); ctx.stroke();

    // 鞍座
    fs(B.saddle, P.saddle, noOut ? null : out, lw * 0.9, true);
    // 车把
    if (!noOut) { ln(B.stem.pts, out, B.stem.w + lw); ln(B.bar.pts, out, B.bar.w + lw, false, true); }
    ln(B.stem.pts, P.handlebar, B.stem.w);
    ln(B.bar.pts, P.handlebar, B.bar.w, false, true);
    ctx.strokeStyle = P.saddle; ctx.lineWidth = B.bar.w * 1.35; ctx.beginPath(); ctx.moveTo(B.bar.pts[B.bar.pts.length - 2][0], B.bar.pts[B.bar.pts.length - 2][1]); ctx.lineTo(B.bar.pts[B.bar.pts.length - 1][0], B.bar.pts[B.bar.pts.length - 1][1]); ctx.stroke();

    // 近侧腿
    if (!o.skipLegs) {
      fs(near.foot, P.foot, noOut ? null : out, lw * 0.85);
      ln([near.hip, near.knee, near.ankle], noOut ? P.leg : out, lw * 2.75);
      ln([near.hip, near.knee, near.ankle], P.leg, lw * 1.45);
    }

    // 前筐与鱼
    const F = B.fish;
    fs(B.basketPoly, P.basket, noOut ? null : out, lw * 0.9);
    if (P.basket !== 'transparent') {
      ctx.save(); ctx.strokeStyle = P.basketDark; ctx.lineWidth = 1.4 * s; ctx.globalAlpha *= 0.75;
      for (let i = 1; i <= 5; i++) {
        const t = i / 6;
        ctx.beginPath(); ctx.moveTo(T.lerp(98, 109, t) * s + R.x, T.lerp(-246, -188, 0) * s + R.y + R.bob * s); ctx.lineTo(T.lerp(188, 177, t) * s + R.x, T.lerp(-246, -188, 0) * s + R.y + R.bob * s); ctx.stroke();
      }
      for (let i = 1; i <= 4; i++) {
        const t = i / 5, y = T.lerp(-246, -188, t);
        ctx.beginPath(); ctx.moveTo(T.lerp(98 + 11 * t, 188 - 11 * t, 0.06) * s + R.x, y * s + R.y + R.bob * s); ctx.lineTo(T.lerp(98 + 11 * t, 188 - 11 * t, 0.94) * s + R.x, y * s + R.y + R.bob * s); ctx.stroke();
      }
      ctx.restore();
    }
    if (!o.skipFish) {
      // 鱼尾、鱼身、背鳍
      fs(F.tail, P.fishDark, noOut ? null : out, lw * 0.75);
      fs(F.fin, P.fishDark, noOut ? null : out, lw * 0.75);
      fs(F.body, P.fish, noOut ? null : out, lw * 0.85, true);
      ctx.save(); T.polyPath(ctx, F.body, true); ctx.clip();
      ctx.fillStyle = P.fishBelly; ctx.beginPath(); ctx.ellipse(F.c[0], F.c[1] + 8 * s, 36 * s, 9 * s, F.rot, 0, T.PI2); ctx.fill(); ctx.restore();
      circle(ctx, F.eye[0], F.eye[1], 2.6 * s); ctx.fillStyle = P.eye; ctx.fill();
      circle(ctx, F.eye[0] - 0.8 * s, F.eye[1] - 0.8 * s, 0.9 * s); ctx.fillStyle = P.eyeHi; ctx.fill();
    }
    fs(B.basketRim, P.basketHi, noOut ? null : out, lw * 0.9);

    // 尾羽
    fs(R.tail, P.body, noOut ? null : out, lw);
    // 身体
    fs(R.body, P.body, noOut ? null : out, lw, 0.45);
    if (P.bodyShade) {
      ctx.save(); T.polyPath(ctx, R.body, true); ctx.clip();
      ctx.fillStyle = P.bodyShade; ctx.beginPath(); ctx.ellipse(R.bodyC[0], R.bodyC[1] + 26 * s, 70 * s, 30 * s, -0.14, 0, T.PI2); ctx.fill(); ctx.restore();
    }
    // 翅膀
    fs(R.wing, P.body, noOut ? null : out, lw * 0.9, 0.45);
    if (P.wingInner) { fs(R.wingTip, P.wingInner, noOut ? null : out, 0, 0.35); }
    if (P.wingTip) { fs(R.wingTip, P.wingTip, noOut ? null : out, lw * 0.85, 0.35); }
    if (P.wingLine) for (const f of R.wingFeathers) ln(f, P.wingLine, lw * 0.62, false, true);

    // 围巾尾巴
    for (let i = 0; i < R.scarfTails.length; i++) {
      fs(R.scarfTails[i], i === 0 ? P.scarfDark : P.scarf, noOut ? null : out, lw * 0.85, 0.35);
    }
    // 脖子
    fs(R.neck, P.body, noOut ? null : out, lw, 0.35);
    // 围巾结和围脖
    if (P.scarfBand) {
      fs(R.scarfBand, P.scarfBand, noOut ? null : out, lw * 0.85, 0.4);
      circle(ctx, R.scarfKnot[0], R.scarfKnot[1], R.scarfKnotR); ctx.fillStyle = P.scarf; ctx.fill(); if (!noOut) { ctx.strokeStyle = out; ctx.lineWidth = lw * 0.8; ctx.stroke(); }
    }
    // 头冠、头
    for (const c of R.crest) fs(c, P.body, noOut ? null : out, lw * 0.8, 0.35);
    fs(R.head, P.body, noOut ? null : out, lw, 0.45);
    // 喙囊、上喙
    fs(R.pouch, P.pouch, noOut ? null : out, lw, 0.4);
    if (P.pouchFold) {
      ctx.strokeStyle = P.pouchFold; ctx.lineWidth = lw * 0.75; T.smoothPath(ctx, R.pouchFold, false, 0.5); ctx.stroke();
      ctx.strokeStyle = P.pouchHi || 'rgba(255,255,255,0.25)'; ctx.lineWidth = lw * 0.55;
      T.smoothPath(ctx, R.pouchFold.map((p, i) => [p[0] + 2 * s, p[1] + 7 * s]), false, 0.5); ctx.stroke();
    }
    fs(R.bill, P.bill, noOut ? null : out, lw, 0.2);
    if (P.billTip) fs(R.billTip, P.billTip, noOut ? null : out, lw * 0.8, 0.3);
    ln(R.billLine, P.pouchFold || P.billTip || out, lw * 0.65, false, true);
    // 眼睛
    circle(ctx, R.eye[0], R.eye[1], R.eyeR); ctx.fillStyle = P.eye; ctx.fill();
    circle(ctx, R.eye[0] - R.eyeR * 0.3, R.eye[1] - R.eyeR * 0.35, R.eyeR * 0.32); ctx.fillStyle = P.eyeHi; ctx.fill();
    if (P.eyeRing) { circle(ctx, R.eye[0], R.eye[1], R.eyeR * 1.7); ctx.strokeStyle = P.eyeRing; ctx.lineWidth = lw * 0.5; ctx.stroke(); }
    // 鼻孔
    circle(ctx, R.bill[0][0] + 22 * s, R.bill[0][1] + 7 * s, 1.3 * s); ctx.fillStyle = noOut ? P.billTip || out : out; ctx.fill();

    ctx.restore();
  }

  // 只描线（可带浅填色），给墨线、凿刻、草稿、示波器、SVG 用
  function strokeRig(ctx, R, color, w, o) {
    o = o || {};
    w = w == null ? 2 : w;
    const B = R.bike, s = R.s;
    const ln = (pts, close, smooth, ww) => T.stroke(ctx, pts, color, ww == null ? w : ww, close !== false, smooth);
    ctx.save(); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    // 腿
    for (const l of R.legs) { ln([l.hip, l.knee, l.ankle], false, false); ln(l.foot, true, false, w * 0.85); }
    // 轮
    for (const wh of B.wheels) {
      ctx.strokeStyle = color; ctx.lineWidth = w * 1.5; ctx.beginPath(); ctx.arc(wh.c[0], wh.c[1], wh.r, 0, T.PI2); ctx.stroke();
      ctx.lineWidth = w * 0.55; ctx.beginPath(); ctx.arc(wh.c[0], wh.c[1], wh.r - 5 * s, 0, T.PI2); ctx.stroke();
      ctx.lineWidth = w * 0.38;
      if (!o.noSpokes) for (const sp of wh.spokes) { ctx.beginPath(); ctx.moveTo(sp[0][0], sp[0][1]); ctx.lineTo(sp[1][0], sp[1][1]); ctx.stroke(); }
      ctx.lineWidth = w; ctx.beginPath(); ctx.arc(wh.c[0], wh.c[1], 6 * s, 0, T.PI2); ctx.stroke();
    }
    // 车架
    for (const t of B.tubes) ln([t.a, t.b], false, false, Math.max(1.5, t.w * 0.78));
    ln(B.fork.pts, false, false, B.fork.w * 0.8); ln(B.stem.pts, false, false, B.stem.w * 0.8); ln(B.bar.pts, false, true, B.bar.w * 0.8);
    for (const ch of B.chain) ln(ch, false, false, w * 0.5);
    ctx.lineWidth = w * 0.7; ctx.beginPath(); ctx.arc(B.chainring.c[0], B.chainring.c[1], B.chainring.r, 0, T.PI2); ctx.stroke();
    for (const ca of B.crankArms) ln([ca.from, ca.to], false, false, w);
    ln(B.saddle, true, true, w);
    // 筐
    ln(B.basketPoly, true, false, w * 0.85); ln(B.basketRim, true, false, w * 0.85);
    if (!o.noFish) { ln(B.fish.body, true, true, w * 0.8); ln(B.fish.tail, true, false, w * 0.75); ln(B.fish.fin, true, false, w * 0.75); }
    // 鹈鹕
    ln(R.tail, true, false); ln(R.body, true, 0.45); ln(R.wing, true, 0.45); ln(R.wingTip, true, 0.35);
    if (!o.noFeathers) for (const f of R.wingFeathers) ln(f, false, true, w * 0.7);
    for (const st of R.scarfTails) ln(st, true, 0.35, w * 0.8);
    ln(R.neck, true, 0.35); if (o.scarf !== false) ln(R.scarfBand, true, 0.4, w * 0.8);
    for (const c of R.crest) ln(c, true, 0.35, w * 0.8);
    ln(R.head, true, 0.45); ln(R.pouch, true, 0.4); ln(R.pouchFold, false, true, w * 0.7);
    ln(R.bill, true, 0.2); ln(R.billLine, false, true, w * 0.65);
    if (!o.noEye) { ctx.fillStyle = color; ctx.beginPath(); ctx.arc(R.eye[0], R.eye[1], Math.max(2, w * 0.9), 0, T.PI2); ctx.fill(); }
    ctx.restore();
  }

  T.Rig = { make, paint: paintRig, stroke: strokeRig, DEFAULT_PAL, makeAt: (t, o) => make(Object.assign({ phase: (t || 0) / 1.2 * T.PI2 }, o || {})) };
})();
