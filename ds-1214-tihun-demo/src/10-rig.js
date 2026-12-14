/* 一套骨架，二十种画法。
   rig() 把白鹈鹕和自行车拆成几何零件；场景自己决定怎么给它上色。
   所有零件都是屏幕坐标，轮子、曲柄、围巾和腿都随时间变化。 */
(function () {
  const T = window.T;

  const DEFAULT = T.DEFAULT_PAL = {
    body: '#f7f3e6', wing: '#e3ddcd', wingDark: '#c9c2b2', neck: '#f7f3e6', head: '#f7f3e6',
    tail: '#e9e3d5', bill: '#efa93c', billTip: '#d9862b', pouch: '#f5c15e', pouchShade: '#e0a047',
    scarf: '#d64b32', scarfDark: '#b73726',
    leg: '#e17a3c', legFar: '#c3622d', foot: '#e17a3c', footFar: '#c3622d',
    tire: '#1d1a16', rim: '#cbbd9e', spoke: 'rgba(30,26,20,0.5)', hub: '#2c2a26',
    frame: '#2d6b74', saddle: '#3c2c22', crank: '#2b2b2b', pedal: '#1c1a17',
    eyeWhite: '#fffdf2', eyeRing: '#e8b648', pupil: '#161310',
  };
  T.pal = (overrides) => Object.assign({}, DEFAULT, overrides || {});
  T.monoPal = (color) => { const p = T.pal(); for (const k of Object.keys(p)) p[k] = color; p.eyeShine = false; return p; };

  T.rig = function (p) {
    p = p || {};
    const ox = p.x == null ? 520 : p.x, oy = p.y == null ? 600 : p.y, sc = p.scale == null ? 0.84 : p.scale;
    const bob = p.bob == null ? 0 : p.bob;
    const nod = p.nod == null ? 0 : p.nod;
    const wave = p.wave == null ? 0 : p.wave;
    const open = p.open == null ? 0 : p.open;
    const crank = p.crank == null ? 0 : p.crank;
    const wheel = p.wheel == null ? 0 : p.wheel;
    const P = (x, y) => [ox + x * sc, oy + y * sc];
    const PP = (arr) => arr.map((q) => P(q[0], q[1]));

    // 骑手轻轻起伏；车架和轮子不跟着起伏。
    const bodyC = P(-48, -393 + bob);
    const body = PP(T.rot(T.ellipsePts(-48, -393, 113, 82, 40, 0), -48, -393, -0.075).map(([x, y]) => [x, y + bob]));
    const tail = PP([[-138, -415], [-196, -444], [-184, -406], [-218, -408], [-187, -385], [-210, -366], [-163, -377], [-148, -360]].map(([x, y]) => [x, y + bob]));

    const neckCenterLocal = [[32, -454], [46, -487], [62, -514], [80, -537], [96, -548]].map(([x, y]) => [x, y + bob]);
    const neckWidths = [44, 39, 34, 29, 24];
    const neck = PP(T.ribbon(neckCenterLocal, neckWidths));
    const neckCenter = PP(neckCenterLocal);

    const headLocal = [[97, -548 + bob + nod], 33, 31];
    const head = PP(T.ellipsePts(headLocal[0][0], headLocal[0][1], headLocal[1], headLocal[2], 32, 0.04));
    const headC = P(headLocal[0][0], headLocal[0][1]);

    // 张开嘴时，喙尖上抬、喉囊下垂。
    const billLocal = [[112, -560], [150, -575], [210, -569], [270, -551], [315, -531], [326, -524], [318, -513], [286, -523], [225, -540], [170, -550], [118, -545]];
    const bill = billLocal.map(([x, y]) => {
      const k = T.clamp((x - 120) / 206, 0, 1);
      return P(x, y + bob + nod - open * 18 * k);
    });
    const pouchLocal = [[118, -545], [131, -520], [165, -500], [205, -488], [250, -489], [292, -500], [318, -515], [300, -529], [250, -526], [190, -532], [140, -542]];
    const pouch = pouchLocal.map(([x, y]) => {
      const k = T.clamp((x - 118) / 200, 0, 1);
      return P(x, y + bob + nod + open * 44 * k);
    });
    const eye = P(109, -553 + bob + nod);
    const eyeR = 5.3 * sc;

    const wingCenterLocal = [[24, -434], [0, -421], [-39, -405], [-87, -391], [-127, -370]].map(([x, y]) => [x, y + bob]);
    const wing = PP(T.ribbon(wingCenterLocal, [39, 40, 35, 26, 11]));
    const wingCenter = PP(wingCenterLocal);
    const wingLines = [
      PP([[8, -431], [-34, -412], [-80, -397], [-118, -380]].map(([x, y]) => [x, y + bob])),
      PP([[-4, -419], [-46, -402], [-88, -387], [-121, -373]].map(([x, y]) => [x, y + bob])),
      PP([[-20, -405], [-59, -396], [-96, -384]].map(([x, y]) => [x, y + bob])),
    ];

    const scarfLocal = [[22, -486], [-18, -497 + Math.sin(wave) * 7], [-63, -484 + Math.sin(wave + 1.1) * 9],
      [-110, -497 + Math.sin(wave + 2.1) * 11], [-157, -482 + Math.sin(wave + 2.9) * 13], [-204, -492 + Math.sin(wave + 3.7) * 15]];
    const scarfCenter = PP(scarfLocal.map(([x, y]) => [x, y + bob]));
    const scarfWidths = [16, 14, 12, 10, 8, 5];
    const scarf = PP(T.ribbon(scarfLocal.map(([x, y]) => [x, y + bob]), scarfWidths));

    // 自行车
    const rear = [-154, -88], front = [172, -88], wheelR = 88;
    const bb = [-6, -98];
    const seatTop = [-62, -290], headTop = [92, -298], headBottom = [107, -238];
    const a = crank;
    const pedalA = [bb[0] + Math.cos(a) * 44, bb[1] + Math.sin(a) * 44];
    const pedalB = [bb[0] - Math.cos(a) * 44, bb[1] - Math.sin(a) * 44];

    const frameLines = [
      [bb, seatTop], [seatTop, headTop], [headBottom, bb], [headTop, headBottom],
      [seatTop, rear], [bb, rear], [headBottom, [128, -190]], [[128, -190], [150, -143]], [[150, -143], front],
    ].map(([u, v]) => [P(u[0], u[1]), P(v[0], v[1])]);
    const handlebar = PP([[92, -298], [101, -324], [115, -336], [135, -336], [146, -328], [150, -319], [143, -313]]);
    const saddle = PP(T.rot(T.ellipsePts(-82, -318, 47, 10, 26, 0), -82, -318, -0.05));
    const crankRingR = 28, crankR = 44;
    const chain = [P(-154, -116), P(-6, -126)];
    const chainLower = [P(-154, -62), P(-6, -70)];

    // 两条腿：髋在鞍上，脚落在脚踏上；膝盖用解析 IK 折向前方。
    const hipN = [-57, -336 + bob], hipF = [-50, -333 + bob];
    const footN = [pedalA[0] - 1, pedalA[1] - 2], footF = [pedalB[0] - 1, pedalB[1] - 2];
    const kNL = T.ik(hipN, footN, 145, 160, true), kFL = T.ik(hipF, footF, 145, 160, true);
    const mkLeg = (name, h, k, f) => {
      const hip = P(h[0], h[1]), knee = P(k[0], k[1]), foot = P(f[0], f[1]);
      const footPoly = PP([[-14, -8], [12, -14], [38, -10], [50, 2], [27, 12], [-10, 10]].map(([x, y]) => [x + f[0], y + f[1]]));
      return { name, hip, knee, foot, thigh: [hip, knee], shank: [knee, foot], footPoly, pedal: foot };
    };
    const legs = [mkLeg('far', hipF, kFL, footF), mkLeg('near', hipN, kNL, footN)];

    const wheelPts = (c) => {
      const out = [];
      for (let i = 0; i < 10; i++) {
        const an = wheel + (i / 10) * Math.PI * 2;
        out.push([P(c[0], c[1]), P(c[0] + Math.cos(an) * (wheelR - 7), c[1] + Math.sin(an) * (wheelR - 7))]);
      }
      return out;
    };

    return {
      p: { x: ox, y: oy, s: sc, bob, nod, wave, open, crank, wheel },
      body, bodyCenter: bodyC, bodyRx: 113 * sc, bodyRy: 82 * sc,
      tail, neck, neckCenter, neckWidths, head, headC, headR: 33 * sc,
      bill, billTip: bill[5], pouch, eye: { x: eye[0], y: eye[1], r: eyeR },
      wing, wingCenter, wingLines, scarf, scarfCenter, scarfWidths,
      legs,
      bike: {
        rear: P(rear[0], rear[1]), front: P(front[0], front[1]), wheelR: wheelR * sc,
        spin: wheel, spokeLines: wheelPts(rear).concat(wheelPts(front)),
        frameLines, handlebar, saddle, bb: P(bb[0], bb[1]),
        chain: [chain, chainLower], chainring: { cx: P(bb[0], bb[1])[0], cy: P(bb[0], bb[1])[1], r: crankRingR * sc },
        crank: {
          cx: P(bb[0], bb[1])[0], cy: P(bb[0], bb[1])[1],
          armA: [P(bb[0], bb[1]), P(pedalA[0], pedalA[1])],
          armB: [P(bb[0], bb[1]), P(pedalB[0], pedalB[1])],
          pedalA: P(pedalA[0], pedalA[1]), pedalB: P(pedalB[0], pedalB[1]),
          angle: a,
        },
      },
    };
  };

  // ---------- 通用画法 ----------
  const modPt = (mod, p) => (mod ? mod(p) : p);
  const modPts = (mod, pts) => (mod ? pts.map((p) => mod(p)) : pts);
  const circlePath = (cx, cy, rx, ry, mod) => modPts(mod, T.ellipsePts(cx, cy, rx, ry, 36, 0));

  function drawWheels(rig, pal, o) {
    const b = rig.bike, mod = o.mod;
    for (const c of [b.rear, b.front]) {
      if (o.wheelFill) {
        fill(typeof o.wheelFill === 'function' ? o.wheelFill(c) : o.wheelFill); noStroke();
        T.poly(circlePath(c[0], c[1], b.wheelR, b.wheelR, mod), true);
      }
      if (pal.tire && o.tire !== false) {
        noFill(); stroke(pal.tire); strokeWeight(o.tireW == null ? 8 : o.tireW);
        T.poly(circlePath(c[0], c[1], b.wheelR - 4, b.wheelR - 4, mod), true);
      }
      if (pal.rim && o.rim !== false) {
        noFill(); stroke(pal.rim); strokeWeight(o.rimW == null ? 2 : o.rimW);
        T.poly(circlePath(c[0], c[1], b.wheelR - 12, b.wheelR - 12, mod), true);
      }
      if (o.spokes !== false) {
        stroke(pal.spoke || pal.tire); strokeWeight(o.spokeW == null ? 1.25 : o.spokeW);
        for (const seg of b.spokeLines) {
          const a = seg[0], z = seg[1];
          if (mod) T.poly([mod(a), mod([T.lerp(a[0], z[0], 0.5), T.lerp(a[1], z[1], 0.5)]), mod(z)], false);
          else { line(a[0], a[1], z[0], z[1]); }
        }
      }
      if (pal.hub) { noStroke(); fill(pal.hub); ellipse(c[0], c[1], 10, 10); }
    }
  }

  function drawBike(rig, pal, o) {
    const b = rig.bike, mod = o.mod;
    // 链条
    if (o.chain !== false) {
      stroke(pal.crank || pal.frame); strokeWeight(1.4);
      for (const l of b.chain) {
        const a = mod ? mod(l[0]) : l[0], z = mod ? mod(l[1]) : l[1];
        line(a[0], a[1], z[0], z[1]);
      }
    }
    // 车架、前叉、车把
    noFill(); stroke(pal.frame); strokeWeight(o.lineW == null ? 7 : o.lineW); strokeJoin(ROUND); strokeCap(ROUND);
    for (const seg of b.frameLines) {
      const a = mod ? mod(seg[0]) : seg[0], z = mod ? mod(seg[1]) : seg[1];
      line(a[0], a[1], z[0], z[1]);
    }
    strokeWeight(o.barW == null ? (o.lineW == null ? 7 : o.lineW) * 0.72 : o.barW);
    T.poly(modPts(mod, b.handlebar), false);
    // 鞍座
    noStroke(); fill(pal.saddle); T.poly(modPts(mod, b.saddle), true);
    // 牙盘与曲柄
    noFill(); stroke(pal.crank || pal.tire); strokeWeight(o.ringW == null ? 3 : o.ringW);
    T.poly(circlePath(b.chainring.cx, b.chainring.cy, b.chainring.r, b.chainring.r, mod), true);
    strokeWeight(o.armW == null ? 5 : o.armW);
    stroke(pal.crank || pal.tire);
    for (const arm of [b.crank.armA, b.crank.armB]) {
      const a = mod ? mod(arm[0]) : arm[0], z = mod ? mod(arm[1]) : arm[1];
      line(a[0], a[1], z[0], z[1]);
    }
    // 脚踏
    noStroke(); fill(pal.pedal);
    for (const c of [b.crank.pedalA, b.crank.pedalB]) {
      push(); translate(c[0], c[1]); rotate(b.crank.angle);
      rect(-16, -4, 32, 8, 2);
      pop();
    }
  }

  function drawLeg(rig, leg, pal, o) {
    const mod = o.mod;
    const colThigh = leg.name === 'far' ? pal.legFar : pal.leg;
    const colShank = leg.name === 'far' ? pal.legFar : pal.leg;
    const colFoot = leg.name === 'far' ? pal.footFar : pal.foot;
    noFill(); stroke(colThigh); strokeWeight(o.thighW == null ? 18 : o.thighW); strokeCap(ROUND);
    T.poly(modPts(mod, leg.thigh), false);
    stroke(colShank); strokeWeight(o.shankW == null ? 9 : o.shankW);
    T.poly(modPts(mod, leg.shank), false);
    noStroke(); fill(colFoot); T.poly(modPts(mod, leg.footPoly), true);
  }

  function paintPart(pts, fillColor, outline, outlineW, mod) {
    if (!pts) return;
    const P = modPts(mod, pts);
    fill(fillColor);
    if (outline) { stroke(outline); strokeWeight(outlineW); T.poly(P, true); }
    else { noStroke(); T.poly(P, true); }
  }

  /**
   * 平涂骨架。
   * pal 里的颜色决定每个零件；outline 给整个骨架描边；mod 对每个顶点做扭曲（《呐喊》用）。
   */
  T.paintRig = function (rig, pal, o) {
    o = o || {};
    const mod = o.mod || null;
    const outline = o.outline || null;
    const ow = o.outlineW == null ? 2.2 : o.outlineW;
    strokeJoin(ROUND); strokeCap(ROUND);

    // 尾巴在后
    paintPart(rig.tail, pal.tail, outline, ow, mod);
    // 远侧的腿
    drawLeg(rig, rig.legs[0], pal, o);
    // 车
    drawWheels(rig, pal, o);
    drawBike(rig, pal, o);
    // 身体
    paintPart(rig.body, pal.body, outline, ow, mod);
    // 围巾
    paintPart(rig.scarf, pal.scarf, outline, ow, mod);
    // 近侧的腿
    drawLeg(rig, rig.legs[1], pal, o);
    // 脖子与翅膀
    paintPart(rig.neck, pal.neck, outline, ow, mod);
    paintPart(rig.wing, pal.wing, outline, ow, mod);
    if (pal.wing && o.wingLines !== false) {
      noFill(); stroke(o.wingLine || pal.wingDark || pal.wing); strokeWeight(o.wingLineW == null ? 1.7 : o.wingLineW);
      for (const l of rig.wingLines) T.poly(modPts(mod, l), false);
    }
    // 头、喉囊、喙
    paintPart(rig.head, pal.head, outline, ow, mod);
    paintPart(rig.pouch, pal.pouch, outline, ow, mod);
    if (pal.pouchShade) {
      noFill(); stroke(pal.pouchShade); strokeWeight(o.pouchLineW == null ? 1.4 : o.pouchLineW);
      const l = modPts(mod, [rig.bill[0], rig.pouch[4], rig.bill[5]]);
      T.poly(l, false);
    }
    paintPart(rig.bill, pal.bill, outline, ow, mod);
    if (pal.billTip) {
      noStroke(); fill(pal.billTip);
      const tip = modPts(mod, [rig.bill[4], rig.bill[5], rig.bill[6], rig.bill[7]]);
      T.poly(tip, true);
    }
    // 眼睛
    noStroke(); fill(pal.eyeWhite || '#fff'); ellipse(rig.eye.x, rig.eye.y, rig.eye.r * 3.0, rig.eye.r * 3.0);
    if (pal.eyeRing) { noFill(); stroke(pal.eyeRing); strokeWeight(o.eyeRingW || 1.4); ellipse(rig.eye.x, rig.eye.y, rig.eye.r * 3.1, rig.eye.r * 3.1); }
    noStroke(); fill(pal.pupil || '#161310'); ellipse(rig.eye.x, rig.eye.y, rig.eye.r * 1.65, rig.eye.r * 1.65);
    if (pal.eyeShine !== false) { fill('rgba(255,255,255,0.75)'); ellipse(rig.eye.x - rig.eye.r * 0.35, rig.eye.y - rig.eye.r * 0.4, rig.eye.r * 0.45, rig.eye.r * 0.45); }
  };

  /** 只画线稿（或者给一个已经平涂的骨架补线）。可重复调用叠透明发光层。 */
  T.strokeRig = function (rig, color, weight, o) {
    o = o || {};
    const mod = o.mod || null;
    const w = weight == null ? 2 : weight;
    noFill(); stroke(color); strokeWeight(w); strokeCap(ROUND); strokeJoin(ROUND);
    for (const seg of [rig.bike.chain, rig.bike.frameLines]) {
      for (const l of seg) {
        const a = mod ? mod(l[0]) : l[0], z = mod ? mod(l[1]) : l[1];
        line(a[0], a[1], z[0], z[1]);
      }
    }
    T.poly(modPts(mod, rig.bike.handlebar), false);
    noFill(); stroke(color); strokeWeight(w);
    for (const c of [rig.bike.rear, rig.bike.front]) {
      T.poly(circlePath(c[0], c[1], rig.bike.wheelR - 4, rig.bike.wheelR - 4, mod), true);
    }
    for (const p of [rig.body, rig.tail, rig.neck, rig.head, rig.wing, rig.pouch, rig.bill, rig.scarf]) {
      T.poly(modPts(mod, p), true);
    }
    for (const leg of rig.legs) {
      T.poly(modPts(mod, leg.thigh), false); T.poly(modPts(mod, leg.shank), false); T.poly(modPts(mod, leg.footPoly), true);
    }
    noFill(); stroke(color); strokeWeight(w);
    T.poly(modPts(mod, rig.bike.saddle), true);
    strokeWeight(Math.max(1, w * 0.72));
    for (const leg of rig.legs) T.poly(modPts(mod, leg.thigh), false);
    T.poly(modPts(mod, rig.bike.handlebar), false);
    ellipse(rig.eye.x, rig.eye.y, rig.eye.r * 1.8, rig.eye.r * 1.8);
  };

  /** p5.brush 描一遍骨架（手绘感用）。比 strokeRig 慢，每帧只给几处关键轮廓用。 */
  T.brushRig = function (rig, color, weight, brushName, o) {
    o = o || {};
    T.brush.prep();
    const w = weight == null ? 3 : weight;
    const mod = o.mod || null;
    const P = (pts) => modPts(mod, pts);
    T.brush.poly(P(rig.body), color, w, brushName, true);
    T.brush.poly(P(rig.tail), color, w, brushName, true);
    T.brush.poly(P(rig.neck), color, w, brushName, true);
    T.brush.poly(P(rig.head), color, w, brushName, true);
    T.brush.poly(P(rig.wing), color, w, brushName, true);
    T.brush.poly(P(rig.pouch), color, w, brushName, true);
    T.brush.poly(P(rig.bill), color, w, brushName, true);
    T.brush.poly(P(rig.scarf), color, w, brushName, true);
    for (const leg of rig.legs) { T.brush.poly(P(leg.thigh), color, w, brushName, false); T.brush.poly(P(leg.shank), color, w, brushName, false); }
    for (const c of [rig.bike.rear, rig.bike.front]) T.brush.circle(c[0], c[1], rig.bike.wheelR - 4, color, w * 0.8, brushName);
    for (const l of rig.bike.frameLines) {
      const a = mod ? mod(l[0]) : l[0], z = mod ? mod(l[1]) : l[1];
      T.brush.line(a[0], a[1], z[0], z[1], color, w * 0.8, brushName);
    }
    T.brush.poly(P(rig.bike.handlebar), color, w * 0.65, brushName, false);
    T.brush.poly(P(rig.wingCenter), color, w * 0.35, brushName, false);
    T.brush.poly(P(rig.scarfCenter), color, w * 0.4, brushName, false);
  };

  // 供别的场景按形状取点（马赛克、点彩、网点）
  T.rigMasks = function (rig) {
    return [
      ['scarf', rig.scarf], ['tail', rig.tail], ['wing', rig.wing], ['neck', rig.neck],
      ['head', rig.head], ['pouch', rig.pouch], ['bill', rig.bill], ['body', rig.body],
    ];
  };
})();
