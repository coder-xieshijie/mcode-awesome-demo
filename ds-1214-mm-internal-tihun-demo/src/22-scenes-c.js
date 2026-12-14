/* 第十一幕到第十五幕：星月夜、呐喊、立体主义、包豪斯、波普艺术 */
(function () {
  const T = window.T;

  // ---------- 11 星月夜 ----------
  const VORT = [
    { x: 392, y: 300, s: 1.0, r: 150 }, { x: 770, y: 218, s: -0.9, r: 120 },
    { x: 1060, y: 300, s: 0.6, r: 90 }, { x: 190, y: 180, s: -0.5, r: 80 },
  ];
  function flowDir(x, y) {
    let vx = 1, vy = 0.22 * Math.sin(x * 0.011 + y * 0.008);
    for (const v of VORT) {
      const dx = x - v.x, dy = y - v.y, d2 = dx * dx + dy * dy + v.r * v.r * 0.35;
      const w = v.s * 46 / d2;
      vx += -dy * w; vy += dx * w;
    }
    return Math.atan2(vy, vx);
  }
  T.flowDir = flowDir;

  T.scene({
    id: 11, key: 'starry', zh: '星月夜', en: 'THE STARRY NIGHT', era: '1889 年',
    draw(p, lt, u, gt) {
      p.background('#0e2148');
      for (let i = 0; i < 8; i++) { p.noStroke(); p.fill(T.rgba(i % 2 ? '#122a58' : '#0b1c3e', 0.5)); p.rect(0, i * 72, 1280, 72); }
      // 流动的厚涂笔触
      const palette = ['#234a92', '#2f60b0', '#3f78c8', '#5f93d8', '#87b0e4', '#b9d4f0', '#5a7fc4'];
      const r0 = T.rng(1101);
      for (let i = 0; i < 150; i++) {
        let x = r0() * 1280, y = 40 + r0() * 500;
        const col = palette[Math.floor(r0() * palette.length)];
        p.noFill(); p.stroke(col); p.strokeWeight(5 + r0() * 4.5);
        const pts = [[x, y]];
        for (let k = 0; k < 5; k++) {
          const a = flowDir(x, y) + Math.sin(lt * 1.3 + i + k * 0.6) * 0.05;
          x += Math.cos(a) * 11; y += Math.sin(a) * 11;
          pts.push([x, y]);
        }
        T.poly(p, pts, false);
      }
      // 星星
      const stars = [[140, 110, 15], [296, 86, 19], [500, 76, 14], [640, 120, 17], [832, 74, 20], [950, 170, 14], [728, 330, 15], [1136, 336, 16], [560, 360, 12], [96, 300, 13], [1196, 96, 12]];
      for (let i = 0; i < stars.length; i++) {
        const s = stars[i], pulse = 1 + 0.07 * Math.sin(lt * 4 + i);
        const sx = s[0], sy = s[1], rad = s[2];
        p.noStroke();
        p.fill(T.rgba('#f6e27a', 0.14)); p.ellipse(sx, sy, rad * 6.2 * pulse, rad * 6.2 * pulse);
        p.fill(T.rgba('#f2d35a', 0.28)); p.ellipse(sx, sy, rad * 3.6 * pulse, rad * 3.6 * pulse);
        p.fill('#f4cf4a'); p.ellipse(sx, sy, rad * 2, rad * 2);
        p.fill('#fbe98f'); p.ellipse(sx, sy, rad * 1.2, rad * 1.2);
        p.fill('#fff9d6'); p.ellipse(sx - rad * 0.15, sy - rad * 0.15, rad * 0.55, rad * 0.55);
        // 星周旋涡笔触
        p.noFill(); p.stroke(T.rgba('#f2d35a', 0.85)); p.strokeWeight(4);
        for (let k = 0; k < 2; k++) {
          const a0 = lt * 0.8 + i + k * Math.PI;
          // 用短段模拟圆环刷痕
          for (let q = 0; q < 3; q++) {
            const a = a0 + q * 0.36;
            T.poly(p, T.arc(p, sx, sy, rad * (1.65 + q * 0.12), a, a + 0.22, 4), false);
          }
        }
      }
      // 月亮
      const mx = 1096, my = 138;
      p.noFill(); p.stroke(T.rgba('#f2b84a', 0.8)); p.strokeWeight(5);
      T.poly(p, T.arc(p, mx, my, 74, 0.3 + lt * 0.3, 2.7 + lt * 0.3, 20), false);
      p.noStroke(); p.fill(T.rgba('#f4c04a', 0.18)); p.ellipse(mx, my, 170, 170);
      p.fill('#f2b23a'); p.ellipse(mx, my, 88, 88);
      p.fill('#f8d766'); p.ellipse(mx - 4, my - 4, 66, 66);
      p.fill('#0e2148'); p.ellipse(mx + 22, my - 12, 74, 74);
      // 远处山丘与村庄
      p.noStroke(); p.fill('#0b1b3a');
      T.poly(p, T.smoothOpen([[-20, 566], [180, 520], [430, 548], [660, 512], [900, 542], [1100, 508], [1300, 540], [1300, 740], [-20, 740]], 4), true);
      const houses = [[250, 560, 70, 44], [330, 548, 58, 54], [410, 566, 76, 42], [700, 548, 64, 50], [770, 560, 86, 44], [876, 540, 60, 60], [950, 560, 74, 46], [1044, 548, 60, 54], [1120, 562, 80, 42]];
      for (const h of houses) {
        const rr = T.rng(h[0]);
        p.fill(rr() < 0.5 ? '#16305e' : '#1a3a6e'); p.rect(h[0], h[1], h[2], h[3]);
        p.fill('#0d2146'); T.poly(p, [[h[0] - 8, h[1]], [h[0] + h[2] / 2, h[1] - 26], [h[0] + h[2] + 8, h[1]]], true);
        for (let k = 0; k < 2; k++) { p.fill('#f2c34a'); p.rect(h[0] + 12 + k * 24, h[1] + 14, 10, 12); }
      }
      // 教堂尖顶
      p.fill('#13284f'); p.rect(560, 500, 52, 52);
      T.poly(p, [[552, 500], [586, 420], [620, 500]], true);
      p.rect(566, 548, 40, 10);
      // 柏树（前景左侧火焰状）
      const cyCtrl = [];
      for (let i = 0; i <= 11; i++) {
        const t = i / 11, y = 700 - t * 560, x = 120 + Math.sin(t * 7 + lt * 1.2) * 34 * (0.35 + t * 0.8) + t * 16;
        const w = 104 * Math.sin(Math.min(1, t * 1.25) * Math.PI) * (0.75 + 0.25 * Math.sin(t * 9)) + 28;
        if (i === 0) { cyCtrl.push([[x - w / 2, y], [x + w / 2, y]]); }
        else { cyCtrl.push([[x - w / 2, y], [x + w / 2, y]]); }
      }
      const left = [], right = [];
      for (const q of cyCtrl) { left.push(q[0]); right.push(q[1]); }
      const treePoly = left.concat(right.reverse());
      p.noStroke(); p.fill('#0a1626'); T.poly(p, T.wobble(treePoly, 3, 115, 0.03), true);
      p.noFill(); p.stroke('#163a3a'); p.strokeWeight(5);
      for (let i = 0; i < 5; i++) {
        const pts = [];
        for (let k = 0; k <= 8; k++) { const t = k / 8, y = 690 - t * (480 - i * 40); pts.push([124 + Math.sin(t * 7 + i + lt * 0.8) * 28 * (0.4 + t) + i * 4, y]); }
        T.poly(p, T.smoothOpen(pts, 3), false);
      }
      p.noStroke(); p.fill('#13294d'); p.rect(0, 604, 1280, 116);
      // 鹈鹕：冷白 + 蓝金漩涡
      const pose = T.poseAt(gt, { x: 600, y: 644, s: 1.64 });
      const rig = T.rig(pose);
      const ink = '#0c1730';
      const spec = {
        _default: { fill: '#d7e2ec', stroke: ink, sw: 3 },
        'body.body': { fill: '#dde7f0', stroke: ink, sw: 3.2 },
        'tail.feather': { fill: '#c5d5e6', stroke: ink, sw: 3 },
        'neck.neck': { fill: '#dde7f0', stroke: ink, sw: 3 },
        'head.skull': { fill: '#e2ebf2', stroke: ink, sw: 3 },
        'head.crest': { fill: '#bcd0e6', stroke: ink, sw: 2.8 },
        'eye.ring': { fill: '#f2c94a', stroke: ink, sw: 2.2 },
        'eye.ball': { fill: '#0c1730', stroke: null, sw: 0 },
        'eye.glint': { fill: '#f8f4e2', stroke: null, sw: 0 },
        'pouch.pouch': { fill: '#e6bd5a', stroke: ink, sw: 3 },
        'beak.upper': { fill: '#d99a3e', stroke: ink, sw: 3 },
        'beak.line': { fill: null, stroke: '#7c5a1e', sw: 2 },
        'wing.wing': { fill: '#2f66a8', stroke: ink, sw: 3.2 },
        'wing.feather': { fill: null, stroke: '#8fd0d8', sw: 2.6 },
        'legFar.thigh': { fill: '#a8703a', stroke: ink, sw: 2.6 },
        'legFar.shin': { fill: '#a8703a', stroke: ink, sw: 2.4 },
        'legFar.foot': { fill: '#b87e42', stroke: ink, sw: 2.4 },
        'legNear.thigh': { fill: '#c08444', stroke: ink, sw: 2.6 },
        'legNear.shin': { fill: '#c08444', stroke: ink, sw: 2.4 },
        'legNear.foot': { fill: '#d29a52', stroke: ink, sw: 2.4 },
        'wheelRear.tire': { fill: null, stroke: '#081226', sw: 6.5 },
        'wheelRear.rim': { fill: null, stroke: '#8fb4dc', sw: 3 },
        'wheelRear.spoke': { fill: null, stroke: '#6f96c4', sw: 2.2 },
        'wheelRear.hub': { fill: '#f2c94a', stroke: ink, sw: 2.2 },
        'wheelFront.tire': { fill: null, stroke: '#081226', sw: 6.5 },
        'wheelFront.rim': { fill: null, stroke: '#8fb4dc', sw: 3 },
        'wheelFront.spoke': { fill: null, stroke: '#6f96c4', sw: 2.2 },
        'wheelFront.hub': { fill: '#f2c94a', stroke: ink, sw: 2.2 },
        'frame.tube': { fill: null, stroke: '#163666', sw: 6.5 },
        'frame.saddle': { fill: '#1c345c', stroke: ink, sw: 2.4 },
        'crank.ring': { fill: null, stroke: '#5f8cc0', sw: 3 },
        'crank.arm': { fill: null, stroke: '#8fb4dc', sw: 3.4 },
        'crank.pedal': { fill: '#8fb4dc', stroke: ink, sw: 2 },
        'handlebar.bar': { fill: null, stroke: '#0c1e3e', sw: 5 },
        'scarf.ribbon': { fill: '#e6bd5a', stroke: ink, sw: 2.6 },
        'scarf.knot': { fill: '#e6bd5a', stroke: ink, sw: 2.6 },
      };
      p.noStroke(); p.fill('rgba(4,10,24,.35)'); p.ellipse(pose.x + 6, pose.y + 4, 330, 18);
      T.paint(p, rig, spec);
      // 身体、翅膀、喉囊上的漩涡短笔触
      const G = rig.groups, a = rig.anchors;
      T.bCurve(T.smoothOpen([[a.body[0] - 56, a.body[1] - 6], [a.body[0] - 20, a.body[1] + 12], [a.body[0] + 22, a.body[1] - 4], [a.body[0] + 44, a.body[1] - 20]], 4), 'rgba(140,190,232,.9)', 1.3, 'pastel');
      T.bCurve(T.smoothOpen([[a.shoulder[0] - 20, a.shoulder[1] + 20], [a.shoulder[0] + 6, a.shoulder[1] + 42], [a.shoulder[0] + 40, a.shoulder[1] + 36]], 4), 'rgba(143,208,216,.9)', 1.2, 'pastel');
      T.bCurve(T.smoothOpen([[a.head[0] - 8, a.head[1] + 50], [a.head[0] + 24, a.head[1] + 44], [a.head[0] + 56, a.head[1] + 28]], 4), 'rgba(160,120,40,.8)', 1.1, 'pastel');
      for (const wk of ['wheelRear', 'wheelFront']) {
        const wp = rig.anchors[wk], R = 36 * pose.s;
        for (let k = 0; k < 2; k++) T.bCircle(wp[0], wp[1], R * (1.14 + k * 0.1), 'rgba(143,180,220,.55)', 1.0, 'pastel', 24);
      }
      // 天空大漩涡（p5.brush）
      T.bCurve(T.arc(p, 392, 300, 108, 0.4 + lt * 0.25, 4.4 + lt * 0.25, 26), 'rgba(150,196,240,.75)', 1.7, 'pastel');
      T.bCurve(T.arc(p, 392, 300, 78, 2.2 - lt * 0.2, 6.2 - lt * 0.2, 22), 'rgba(60,110,196,.8)', 1.4, 'pastel');
      T.bCurve(T.arc(p, 770, 218, 86, 2.8 + lt * 0.3, 6.6 + lt * 0.3, 22), 'rgba(242,211,90,.7)', 1.4, 'pastel');
      T.bCurve(T.smoothOpen([[180, 420], [360, 392], [560, 408], [800, 384], [1040, 402]], 5), 'rgba(95,147,216,.75)', 1.8, 'pastel');
    },
  });

  // ---------- 12 呐喊 ----------
  function wavyStrip(p, f0, f1, col, lt, step = 24, x0 = 0, x1 = 1280) {
    const pts = [];
    for (let x = x0; x <= x1; x += step) pts.push([x, f0(x, lt)]);
    for (let x = x1; x >= x0; x -= step) pts.push([x, f1(x, lt)]);
    p.noStroke(); p.fill(col); T.poly(p, pts, true);
  }

  T.scene({
    id: 12, key: 'scream', zh: '呐喊', en: 'THE SCREAM', era: '1893 年',
    draw(p, lt, u, gt) {
      p.background('#2c2f55');
      // 波动天空色带
      const skyCols = ['#2b2f58', '#5b3560', '#a8362e', '#d94a22', '#ee7a28', '#f29a30', '#f4bd48', '#f6d98a', '#e8c98a', '#7d9798'];
      const skyF = (k) => (x, t) => k * 46 + 22 * Math.sin(x * 0.0095 + k * 0.55 + t * 1.7) + 9 * Math.sin(x * 0.026 - t * 2.2 + k * 1.1) + 3 * Math.sin(x * 0.06 + t * 3 + k);
      for (let k = 0; k < skyCols.length; k++) wavyStrip(p, skyF(k), skyF(k + 1), skyCols[k], lt);
      // 峡湾
      const fjCols = ['#27475f', '#1e3a54', '#183048', '#122840', '#0f2236', '#1a3248'];
      const fjF = (k) => (x, t) => 430 + k * 34 + 14 * Math.sin(x * 0.008 + k * 0.7 + t * 1.2) + 6 * Math.sin(x * 0.022 - t * 1.6 + k);
      for (let k = 0; k < fjCols.length; k++) wavyStrip(p, fjF(k), fjF(k + 1), fjCols[k], lt);
      // 峡湾漩涡（左）
      p.noFill(); p.stroke('#3f627c'); p.strokeWeight(7);
      const swPts = [];
      for (let i = 0; i <= 40; i++) { const th = i * 0.24 + lt * 0.6, rr = 12 + i * 2.3; swPts.push([218 + Math.cos(th) * rr * 1.3, 512 + Math.sin(th) * rr * 0.55]); }
      T.poly(p, swPts, false);
      p.stroke('#8fb0bc'); p.strokeWeight(4);
      T.poly(p, swPts.map((q, i) => [q[0] + 5, q[1] - 4 + Math.sin(i * 0.4 + lt) * 2]), false);
      // 远处两人
      for (const q of [[1002, 452, 1.0], [1072, 446, 1.08]]) {
        const fy = q[1] + Math.sin(lt * 2 + q[0]) * 2;
        p.noStroke(); p.fill('#1a1a26');
        p.ellipse(q[0], fy - 62, 22 * q[2], 24 * q[2]);
        T.poly(p, T.smoothOpen([[q[0] - 16 * q[2], fy - 46], [q[0] + 16 * q[2], fy - 46], [q[0] + 22 * q[2], fy + 24], [q[0] - 22 * q[2], fy + 24]], 4), true);
        p.fill('#d9c6a8'); p.ellipse(q[0] - 2, fy - 66, 9, 10);
      }
      // 桥面与栏杆（波浪扭曲）
      const wY = (x, t) => 9 * Math.sin(x * 0.011 + t * 1.8) + 4 * Math.sin(x * 0.03 - t * 2.4);
      const railY = (x) => 512 - x * 0.052 + wY(x, lt);
      p.noFill(); p.stroke('#241a20'); p.strokeWeight(10);
      const railPts = []; for (let x = -10; x <= 1290; x += 30) railPts.push([x, railY(x)]);
      T.poly(p, railPts, false);
      p.stroke('#c08a5a'); p.strokeWeight(3); T.poly(p, railPts.map((q) => [q[0], q[1] - 5]), false);
      // 栏杆立柱
      for (let x = 40; x <= 1240; x += 92) {
        const ry = railY(x);
        p.stroke('#241a20'); p.strokeWeight(9);
        const post = []; for (let k = 0; k <= 6; k++) { const yy = ry + k * 14; post.push([x + 5 * Math.sin(yy * 0.04 + lt * 2.4 + x), yy]); }
        T.poly(p, post, false);
        p.stroke('#c08a5a'); p.strokeWeight(2.5); T.poly(p, post.map((q) => [q[0] - 3, q[1]]), false);
      }
      // 栈道
      for (let k = 0; k < 6; k++) wavyStrip(p, (x, t) => 588 + k * 26 + 5 * Math.sin(x * 0.008 + t * 1.6 + k), (x, t) => 615 + k * 26 + 5 * Math.sin(x * 0.008 + t * 1.6 + k), ['#8f5a3c', '#a26844', '#7c4c34', '#96603e', '#6e4430', '#8a5638'][k], lt, 30);
      p.noFill(); p.stroke('rgba(50,30,26,.55)'); p.strokeWeight(3);
      for (let i = 0; i < 6; i++) { const pts = []; for (let x = -20; x <= 1300; x += 40) pts.push([x, 600 + i * 26 + 6 * Math.sin(x * 0.012 + i + lt * 1.5) - (x - 640) * 0.02]); T.poly(p, pts, false); }
      // 扭曲的鹈鹕（张嘴）
      const pose = T.poseAt(gt, { x: 596, y: 640, s: 1.62, open: 1, bob: 2.2 });
      const rig0 = T.rig(pose);
      const warp = (x, y) => [
        x + 6.5 * Math.sin(y * 0.032 + lt * 4.2) + 2.5 * Math.sin(y * 0.075 - lt * 3),
        y + 8 * Math.sin(x * 0.017 - lt * 2.8) + 3.5 * Math.sin(x * 0.042 + lt * 3.4) + 3 * Math.sin(y * 0.05 + lt * 5),
      ];
      const rig = T.mapRig(rig0, warp);
      const ink = '#2a1c24';
      const spec = {
        _default: { fill: '#e9d8b4', stroke: ink, sw: 3.2 },
        'body.body': { fill: '#f0e0be', stroke: ink, sw: 3.4 },
        'tail.feather': { fill: '#d9c69e', stroke: ink, sw: 3.2 },
        'neck.neck': { fill: '#f0e0be', stroke: ink, sw: 3.2 },
        'head.skull': { fill: '#f0e0be', stroke: ink, sw: 3.2 },
        'head.crest': { fill: '#d9c69e', stroke: ink, sw: 3 },
        'eye.ring': { fill: '#f2c85a', stroke: ink, sw: 2.4 },
        'eye.ball': { fill: '#1c141c', stroke: null, sw: 0 },
        'eye.glint': { fill: '#f0e0be', stroke: null, sw: 0 },
        'pouch.pouch': { fill: '#f0c05a', stroke: ink, sw: 3.2 },
        'beak.upper': { fill: '#e89a32', stroke: ink, sw: 3.2 },
        'beak.line': { fill: null, stroke: '#8a4a16', sw: 2.2 },
        'wing.wing': { fill: '#3a6a8a', stroke: ink, sw: 3.4 },
        'wing.feather': { fill: null, stroke: '#f2d06a', sw: 2.4 },
        'legFar.thigh': { fill: '#9a4a2c', stroke: ink, sw: 2.8 },
        'legFar.shin': { fill: '#9a4a2c', stroke: ink, sw: 2.6 },
        'legFar.foot': { fill: '#ad5a32', stroke: ink, sw: 2.6 },
        'legNear.thigh': { fill: '#b55c32', stroke: ink, sw: 2.8 },
        'legNear.shin': { fill: '#b55c32', stroke: ink, sw: 2.6 },
        'legNear.foot': { fill: '#c66a3a', stroke: ink, sw: 2.6 },
        'wheelRear.tire': { fill: null, stroke: '#231a22', sw: 6.4 },
        'wheelRear.rim': { fill: null, stroke: '#c9803a', sw: 3 },
        'wheelRear.spoke': { fill: null, stroke: '#8a4a2c', sw: 2.2 },
        'wheelRear.hub': { fill: '#e89a32', stroke: ink, sw: 2.4 },
        'wheelFront.tire': { fill: null, stroke: '#231a22', sw: 6.4 },
        'wheelFront.rim': { fill: null, stroke: '#c9803a', sw: 3 },
        'wheelFront.spoke': { fill: null, stroke: '#8a4a2c', sw: 2.2 },
        'wheelFront.hub': { fill: '#e89a32', stroke: ink, sw: 2.4 },
        'frame.tube': { fill: null, stroke: '#6b3a2a', sw: 6.4 },
        'frame.saddle': { fill: '#3a2a24', stroke: ink, sw: 2.4 },
        'crank.ring': { fill: null, stroke: '#3a2a24', sw: 3 },
        'crank.arm': { fill: null, stroke: '#2a1c24', sw: 3.4 },
        'crank.pedal': { fill: '#e89a32', stroke: ink, sw: 2.2 },
        'handlebar.bar': { fill: null, stroke: '#2a1c24', sw: 5 },
        'scarf.ribbon': { fill: '#b83a2a', stroke: ink, sw: 2.8 },
        'scarf.knot': { fill: '#b83a2a', stroke: ink, sw: 2.8 },
      };
      p.noStroke(); p.fill('rgba(20,20,30,.28)'); p.ellipse(pose.x + 6, pose.y + 4, 330, 18);
      T.paint(p, rig, spec);
      // 鹈鹕身上的天空波纹
      const bb = T.bbox(rig.groups.body[0].pts);
      p.noFill();
      for (let i = 0; i < 4; i++) {
        const yy = bb.y0 + 14 + i * 13;
        p.stroke(['rgba(226,87,31,.75)', 'rgba(60,122,146,.75)', 'rgba(242,180,65,.8)', 'rgba(60,122,146,.6)'][i]);
        p.strokeWeight(4);
        const pts = [];
        for (let x = bb.x0 + 6; x <= bb.x1 - 6; x += 6) {
          const y = yy + Math.sin(x * 0.07 + lt * 3 + i) * 4;
          if (x > bb.x0 + 14 && x < bb.x1 - 14 && T.pointInPoly(x, y, rig.groups.body[0].pts)) pts.push([x, y]);
          else { if (pts.length > 2) T.poly(p, pts.slice(), false); pts.length = 0; }
        }
        if (pts.length > 2) T.poly(p, pts, false);
      }
      // 尖叫声波环
      const tip = rig.anchors.beakTip;
      for (let i = 0; i < 4; i++) {
        const prog = T.mod(lt * 1.15 + i * 0.25, 1);
        const rad = 26 + prog * 120, al = (1 - prog) * 0.85;
        p.noFill(); p.stroke(T.rgba('#f6e6c4', al)); p.strokeWeight(4 - i * 0.5);
        const pts = [];
        for (let k = 0; k <= 26; k++) { const a = k / 26 * Math.PI * 2, rr = rad * (1 + 0.09 * Math.sin(a * 5 + lt * 5 + i)); pts.push([tip[0] + 26 + Math.cos(a) * rr * 1.15, tip[1] - Math.sin(a) * rr * 0.8]); }
        T.poly(p, pts, false);
      }
      // 笔触
      T.bCurve(T.smoothOpen([[80, 120], [260, 86], [460, 116], [680, 80], [900, 112], [1120, 76], [1240, 104]], 5), 'rgba(242,154,48,.65)', 1.8, 'pastel');
      T.bCurve(T.smoothOpen([[120, 250], [340, 222], [560, 252], [800, 214], [1040, 248]], 5), 'rgba(246,217,138,.7)', 1.8, 'pastel');
      T.bCurve(T.smoothOpen([[60, 348], [280, 326], [520, 352], [780, 318], [1020, 348]], 5), 'rgba(216,74,34,.7)', 1.8, 'pastel');
      T.bCurve(T.smoothOpen([[140, 560], [300, 540], [430, 562]], 4), 'rgba(150,196,210,.5)', 1.2, 'pastel');
    },
  });

  // ---------- 13 立体主义 ----------
  function facetFill(p, pts, baseCol, seed, shadeAmt) {
    const c = T.centroid(pts), r = T.rng(seed), n = pts.length, K = Math.min(11, Math.max(5, Math.round(n / 7)));
    const anchors = [];
    for (let i = 0; i < K; i++) anchors.push(pts[Math.floor((i / K) * n + r() * (n / K) * 0.6) % n]);
    const cx = c[0] + (r() - 0.5) * 8, cy = c[1] + (r() - 0.5) * 8;
    for (let i = 0; i < K; i++) {
      const a = anchors[i], b = anchors[(i + 1) % K];
      const k = (r() - 0.5) * 2 * shadeAmt;
      const col = k > 0 ? T.mix(baseCol, '#e9dcc0', k) : T.mix(baseCol, '#3b342c', -k * 0.9);
      p.noStroke(); p.fill(col); T.poly(p, [[cx, cy], a, b], true);
      p.noFill(); p.stroke('rgba(46,40,32,.6)'); p.strokeWeight(1.5); T.poly(p, [[cx, cy], a, b], true);
    }
  }

  T.scene({
    id: 13, key: 'cubism', zh: '立体主义', en: 'CUBISM', era: '约公元 1912 年',
    draw(p, lt, u, gt) {
      const r = T.rng(1313);
      p.background('#b7a17e');
      // 拼贴块面
      const blocks = [[0, 0, 430, 240, '#c7b693'], [430, 0, 420, 180, '#9d8a6c'], [850, 0, 430, 300, '#8c7a5f'], [0, 560, 1280, 160, '#6f5d48'], [880, 380, 400, 260, '#4d4a44'], [0, 240, 240, 350, '#a08c6c'], [1090, 300, 190, 420, '#c2ae88']];
      for (const b of blocks) { p.noStroke(); p.fill(b[4]); p.rect(b[0], b[1], b[2], b[3]); }
      // 木纹
      p.save ? null : null;
      for (let i = 0; i < 9; i++) T.bCurve(T.smoothOpen([[870, 30 + i * 28], [960, 20 + i * 28 + Math.sin(i) * 10], [1080, 34 + i * 28], [1260, 22 + i * 28]], 4), 'rgba(70,50,30,.5)', 1.1, '2B');
      // 报纸块
      const np = [[64, 372, 320, 270, '#d9cfb8', '#3a332a']];
      p.fill('#d9cfb8'); p.stroke('#3a332a'); p.strokeWeight(2.5); p.rect(64, 372, 320, 266);
      p.stroke('rgba(58,51,42,.5)'); p.strokeWeight(1.6);
      for (let i = 0; i < 30; i++) { const col = i % 3, row = Math.floor(i / 3); if (row > 9) break; p.line(82 + col * 100, 462 + row * 17, 82 + col * 100 + 74 - (row % 2) * 10, 462 + row * 17); }
      // 瓶与吉他碎片
      p.noFill(); p.stroke('rgba(46,40,32,.8)'); p.strokeWeight(3);
      T.fillPoly(p, [[752, 632], [764, 500], [750, 470], [752, 420], [770, 404], [788, 420], [790, 470], [776, 500], [790, 632]], 'rgba(92,96,74,.8)', '#2e2820', 3);
      p.stroke('rgba(230,220,190,.45)'); p.strokeWeight(2.5); p.line(762, 486, 758, 610);
      // 吉他圆弧
      p.noFill(); p.stroke('#2e2820'); p.strokeWeight(4);
      T.poly(p, T.arc(p, 300, 250, 86, 0.4, 4.4, 20), false);
      T.poly(p, T.arc(p, 300, 250, 58, 2.0, 5.6, 16), false);
      p.noStroke(); p.fill('#3b342c'); p.ellipse(304, 246, 34, 34);
      p.stroke('#2e2820'); p.strokeWeight(2); for (let i = 0; i < 4; i++) p.line(210 + i * 5, 232 + i * 8, 392 + i * 4, 246 + i * 8);
      // 几何碎片：三角、半圆、骰子
      T.fillPoly(p, [[408, 470], [540, 388], [562, 520]], 'rgba(160,90,50,.55)', '#2e2820', 2.6);
      T.fillPoly(p, [[960, 232], [1080, 204], [1040, 330]], 'rgba(206,190,150,.7)', '#2e2820', 2.6);
      p.fill('rgba(214,200,168,.9)'); p.stroke('#2e2820'); p.strokeWeight(2.6);
      T.poly(p, [[1120, 610], [1178, 590], [1206, 644], [1146, 668]], true); T.poly(p, [[1120, 610], [1150, 568], [1212, 550], [1178, 590]], true);
      for (const q of [[1152, 628], [1176, 618], [1162, 644]]) { p.fill('#2e2820'); p.ellipse(q[0], q[1], 8, 8); }
      // 鹈鹕（碎面 + 错位轮廓）
      const pose = T.poseAt(gt, { x: 608, y: 646, s: 1.62 });
      const rig = T.rig(pose);
      const base = {
        'body.body': '#e2d4b6', 'tail.feather': '#cbb994', 'neck.neck': '#e2d4b6', 'head.skull': '#e6dabf', 'head.crest': '#c9b790',
        'eye.ring': '#d9b56a', 'eye.ball': '#2a2520', 'eye.glint': '#efe4c8',
        'pouch.pouch': '#c08f45', 'beak.upper': '#b8743a', 'beak.line': null,
        'wing.wing': '#8a7a62', 'legFar.thigh': '#8a6a48', 'legFar.shin': '#8a6a48', 'legFar.foot': '#96744e',
        'legNear.thigh': '#a07c52', 'legNear.shin': '#a07c52', 'legNear.foot': '#ad8658',
        'wheelRear.tire': '#3a3630', 'wheelRear.rim': '#a89a7c', 'wheelRear.spoke': '#5c5446', 'wheelRear.hub': '#b08a50',
        'wheelFront.tire': '#3a3630', 'wheelFront.rim': '#a89a7c', 'wheelFront.spoke': '#5c5446', 'wheelFront.hub': '#b08a50',
        'frame.tube': '#55666c', 'frame.saddle': '#4a3a2c',
        'crank.ring': '#6a6050', 'crank.arm': '#3b342c', 'crank.pedal': '#3b342c',
        'handlebar.bar': '#3b342c', 'scarf.ribbon': '#9c4a32', 'scarf.knot': '#9c4a32',
      };
      p.noStroke(); p.fill('rgba(30,24,18,.2)'); p.ellipse(pose.x + 6, pose.y + 4, 330, 18);
      // 错位幽灵轮廓（先画）
      const ghostSpec = {};
      for (const k of ['body.body', 'tail.feather', 'neck.neck', 'head.skull', 'head.crest', 'pouch.pouch', 'beak.upper', 'wing.wing', 'scarf.ribbon', 'scarf.knot']) ghostSpec[k] = { fill: null, stroke: 'rgba(52,44,36,.45)', sw: 2.2 };
      ghostSpec['wheelRear.tire'] = { fill: null, stroke: 'rgba(52,44,36,.45)', sw: 3 }; ghostSpec['wheelFront.tire'] = { fill: null, stroke: 'rgba(52,44,36,.45)', sw: 3 };
      p.push(); p.translate(9, -7); T.paint(p, rig, ghostSpec); p.pop();
      p.push(); p.translate(-7, 5); T.paint(p, rig, ghostSpec); p.pop();
      // 主体
      let si = 0;
      for (const sh of rig.list) {
        si++;
        const key = sh.g + '.' + sh.sub;
        const col = base[key] || base[sh.g];
        if (sh.t === 'poly') {
          if (sh.closed === false) {
            p.noFill(); p.stroke(col && sh.g === 'frame' ? '#45585e' : '#3b342c'); p.strokeWeight(sh.g === 'wing' ? 2.6 : 2);
            T.poly(p, T.wobble(sh.pts.map((q) => [q[0] + 2, q[1] - 1]), 1.2, 1300 + si, 0.05), false);
          } else if (col) {
            facetFill(p, sh.pts, col, 1400 + si, 0.42);
            p.noFill(); p.stroke('#2e2820'); p.strokeWeight(2.4); T.poly(p, sh.pts, true);
          }
        } else if (sh.t === 'line') {
          if (col) { p.noFill(); p.stroke('#2e2820'); p.strokeWeight(2.2); T.poly(p, sh.pts, false); }
        } else if (sh.t === 'circle') {
          if (!col) continue;
          if (/tire/.test(sh.sub)) {
            p.noFill(); p.stroke('#34302a'); p.strokeWeight(6);
            T.poly(p, T.arc(p, sh.x, sh.y, sh.r, 0.3, 5.6, 22), false);
            T.poly(p, T.arc(p, sh.x + 5, sh.y - 4, sh.r * 0.94, 2.4, 6.4, 16), false);
            p.stroke('#a89a7c'); p.strokeWeight(2); T.poly(p, T.arc(p, sh.x, sh.y, sh.r * 1.04, 4.4, 7.4, 12), false);
          } else if (/rim|spoke/.test(sh.sub)) {
            p.noFill(); p.stroke(sh.sub === 'rim' ? '#8e8268' : 'rgba(70,62,50,.7)'); p.strokeWeight(sh.sub === 'rim' ? 2 : 1.6);
            const a0 = (si % 5) * 0.4; T.poly(p, T.arc(p, sh.x, sh.y, sh.r, a0, a0 + 4.8, 16), false);
          } else if (/hub|ring/.test(sh.sub)) {
            facetFill(p, T.circlePts(sh.x, sh.y, sh.r, 10), col, 1500 + si, 0.3);
            p.noFill(); p.stroke('#2e2820'); p.strokeWeight(2); T.poly(p, T.circlePts(sh.x, sh.y, sh.r, 10), true);
          } else {
            p.noStroke(); p.fill(col); p.ellipse(sh.x, sh.y, sh.r * 2, sh.r * 2);
          }
        }
      }
      // 第二只眼（双视角）
      const ey = rig.anchors.eye;
      p.noStroke(); p.fill('#d9b56a'); p.ellipse(ey[0] + 22, ey[1] - 12, 20, 20);
      p.fill('#2a2520'); p.ellipse(ey[0] + 23, ey[1] - 12, 11, 11);
      // 身体再加两块切面
      const bb = T.bbox(rig.groups.body[0].pts);
      T.fillPoly(p, [[bb.x0 + 20, bb.y0 + 20], [bb.cx, bb.cy - 8], [bb.x0 + 14, bb.cy + 20]], 'rgba(240,230,208,.55)', 'rgba(46,40,32,.7)', 2);
      T.fillPoly(p, [[bb.cx + 10, bb.cy + 14], [bb.x1 - 14, bb.cy - 8], [bb.x1 - 26, bb.cy + 28]], 'rgba(90,80,64,.35)', 'rgba(46,40,32,.7)', 2);
      // 炭笔重线
      T.bCurve(T.smoothOpen([[bb.x0 - 6, bb.cy], [bb.x0 + 18, bb.y0 + 16], [bb.cx + 12, bb.y0 - 2]], 4), 'rgba(40,34,28,.8)', 1.8, 'charcoal');
      T.bCurve(T.wobble(rig.groups.pouch[0].pts, 1.5, 1333, 0.05), 'rgba(40,34,28,.7)', 1.5, 'charcoal', true);
      T.bCurve(T.smoothOpen([[bb.x1 - 10, bb.y1 - 12], [bb.x1 - 30, bb.y1 + 10], [bb.cx, bb.y1 + 16]], 4), 'rgba(40,34,28,.6)', 1.4, 'charcoal');
      for (let i = 0; i < 3; i++) T.bLine(164, 410 + i * 14, 320, 398 + i * 14, 'rgba(58,51,42,.5)', 0.9, '2B');
    },
    over(ctx, lt, u, gt) {
      ctx.save(); ctx.globalAlpha = T.step(lt, 0.25, 0.6);
      // 报纸标题
      ctx.save(); ctx.translate(82, 430); ctx.rotate(-0.02);
      T.text(ctx, 'LE PELICAN', 0, 0, 34, '#2e2820', { font: T.FONT_SERIF, weight: 700, spacing: 1 });
      ctx.fillStyle = '#2e2820'; ctx.fillRect(0, 10, 280, 3);
      ctx.restore();
      T.text(ctx, 'JOURNAL  ·  PARIS 1912', 86, 620, 11, 'rgba(46,40,32,.8)', { font: T.FONT_MONO, weight: 700 });
      // 拼贴字母
      ctx.save(); ctx.translate(1104, 250); ctx.rotate(0.14);
      T.text(ctx, 'JOU', 0, 0, 54, 'rgba(46,40,32,.82)', { font: T.FONT_SERIF, weight: 700, spacing: 2 });
      ctx.restore();
      T.text(ctx, 'n° 13', 900, 54, 22, 'rgba(46,40,32,.7)', { font: T.FONT_SERIF, italic: true, weight: 600 });
      ctx.restore();
    },
  });

  // ---------- 14 包豪斯 ----------
  T.scene({
    id: 14, key: 'bauhaus', zh: '包豪斯', en: 'BAUHAUS', era: '约公元 1923 年',
    draw(p, lt, u, gt) {
      const RED = '#d92b2b', YEL = '#f2c21a', BLU = '#1f4fa3', BLK = '#141414', CREAM = '#efe8d8';
      p.background(CREAM);
      // 网格
      p.stroke('rgba(20,20,20,.10)'); p.strokeWeight(1.2);
      for (let i = 1; i < 12; i++) p.line(i * 106.6, 0, i * 106.6, 720);
      for (let j = 1; j < 8; j++) p.line(0, j * 90, 1280, j * 90);
      // 背景几何构成
      const rot = Math.sin(lt * 1.2) * 0.05;
      p.push(); p.translate(1090, 196); p.rotate(0.18 + rot); p.noStroke(); p.fill(RED); p.rect(-78, -78, 156, 156); p.pop();
      p.noStroke(); p.fill(YEL); T.poly(p, [[330, 70], [452, 70], [330, 196]], true);
      p.fill(BLU); p.ellipse(110, 606, 148, 148);
      p.fill(BLK); p.rect(1090, 470, 130, 22);
      p.fill(RED); p.rect(400, 520, 26, 170);
      p.noFill(); p.stroke(BLK); p.strokeWeight(3); p.ellipse(1140, 420, 210, 210);
      p.fill(BLU); T.poly(p, [[1084, 420], [1140, 420], [1140, 476]], true);
      p.noStroke(); p.fill(YEL); p.rect(880, 620, 320, 14);
      p.push(); p.translate(914, 122); p.rotate(-0.5 + Math.sin(lt * 1.6) * 0.1); p.fill(BLK); p.rect(-46, -8, 92, 16); p.pop();
      // 地面基线与红带
      p.noStroke(); p.fill(BLK); p.rect(0, 664, 1280, 6);
      p.fill(RED); p.rect(0, 670, 1280, 12);
      // 几何鹈鹕
      const pose = T.poseAt(gt, { x: 600, y: 664, s: 1.62 });
      const rig = T.rig(pose);
      const a = rig.anchors, R = 36 * pose.s;
      for (const wk of ['wheelRear', 'wheelFront']) {
        const wp = a[wk];
        p.noFill(); p.stroke(BLK); p.strokeWeight(11); p.ellipse(wp[0], wp[1], R * 2, R * 2);
        p.noFill(); p.stroke(YEL); p.strokeWeight(4); T.poly(p, T.arc(p, wp[0], wp[1], R + 7, 3.6, 5.2, 10), false);
        for (let i = 0; i < 4; i++) {
          const ang = pose.wheel * 0.9 + i * Math.PI / 2;
          p.stroke(BLK); p.strokeWeight(6); p.line(wp[0] + Math.cos(ang) * 12, wp[1] + Math.sin(ang) * 12, wp[0] + Math.cos(ang) * (R - 8), wp[1] + Math.sin(ang) * (R - 8));
        }
        p.noStroke(); p.fill(RED); p.ellipse(wp[0], wp[1], 20, 20);
        p.fill(CREAM); p.ellipse(wp[0], wp[1], 6, 6);
      }
      const tubes = rig.groups.frame.filter((q) => q.sub === 'tube');
      p.noFill(); p.stroke(BLU); p.strokeWeight(9);
      for (const t of tubes) T.poly(p, t.pts, false);
      p.stroke(BLK); p.strokeWeight(9);
      T.poly(p, rig.groups.handlebar[0].pts, false);
      p.noStroke(); p.fill(BLK); p.rect(a.saddle[0] - 46, a.saddle[1] - 10, 74, 16, 8);
      const cr = rig.groups.crank;
      p.noFill(); p.stroke(BLK); p.strokeWeight(4); p.ellipse(a.bb[0], a.bb[1], 36, 36);
      p.stroke(RED); p.strokeWeight(8);
      for (const arm of cr.filter((q) => q.sub === 'arm')) T.poly(p, arm.pts, false);
      p.noStroke(); p.fill(BLK);
      for (const pd of cr.filter((q) => q.sub === 'pedal')) { const b = T.bbox(pd.pts); p.rect(b.cx - 13, b.cy - 4, 26, 8, 4); }
      for (const lg of ['legFar', 'legNear']) {
        const th = rig.groups[lg].find((q) => q.sub === 'thigh'), sh = rig.groups[lg].find((q) => q.sub === 'shin'), ft = rig.groups[lg].find((q) => q.sub === 'foot');
        const tb = T.bbox(th.pts), fb = T.bbox(ft.pts);
        const hipP = a.hip, footP = [fb.cx, fb.cy], kneeP = [tb.cx + 18, tb.cy + 4];
        p.noFill(); p.stroke(lg === 'legNear' ? RED : '#a81e1e'); p.strokeWeight(9);
        T.poly(p, [hipP, kneeP, footP], false);
        p.noStroke(); p.fill(BLK); p.rect(fb.cx - 12, fb.cy - 3, 28, 10, 3);
      }
      const bodyBB = T.bbox(rig.groups.body[0].pts);
      const bc = [bodyBB.cx + 2, bodyBB.cy], rx = bodyBB.w * 0.54, ry = bodyBB.h * 0.62;
      const hp = a.head, tip = a.beakTip, nb = a.neckBase;
      // 尾巴
      T.fillPoly(p, [[bc[0] - rx + 12, bc[1] - 22], [bc[0] - rx - 60, bc[1] - 44], [bc[0] - rx + 4, bc[1] + 20]], BLK, BLK, 4);
      // 脖子（黑色粗折线 + 黄条）
      p.noFill(); p.stroke(BLK); p.strokeWeight(30); p.strokeJoin(p.ROUND); p.strokeCap(p.ROUND);
      const neckPts = [[bc[0] + rx * 0.52, bc[1] - ry * 0.82], [hp[0] - 22, hp[1] + 58], [hp[0] - 6, hp[1] + 14]];
      T.poly(p, neckPts, false);
      p.stroke(YEL); p.strokeWeight(6);
      T.poly(p, neckPts.map((q) => [q[0] - 7, q[1] + 2]), false);
      // 身体（奶白椭圆）
      p.noStroke(); p.fill('#f7f2e6'); p.ellipse(bc[0], bc[1], rx * 2, ry * 2);
      p.noFill(); p.stroke(BLK); p.strokeWeight(7); p.ellipse(bc[0], bc[1], rx * 2, ry * 2);
      // 蓝色半圆翅膀（盖在身体上）
      const wc = [bc[0] - 2, bc[1] + 2], wr = rx * 0.7;
      const wingArc = T.arc(p, wc[0], wc[1], wr, Math.PI * 0.55, Math.PI * 1.45, 24);
      for (let i = 0; i < wingArc.length - 1; i++) T.fillPoly(p, [wc, wingArc[i], wingArc[i + 1]], BLU);
      T.linePath(p, [wc].concat(wingArc), BLK, 6, true);
      p.stroke(BLK); p.strokeWeight(5);
      for (let i = 0; i < 3; i++) { const an = Math.PI * (0.72 + i * 0.21); p.line(wc[0], wc[1], wc[0] + Math.cos(an) * wr, wc[1] + Math.sin(an) * wr); }
      // 黄色楔形尾羽
      T.fillPoly(p, [[bc[0] - rx * 0.42, bc[1] + ry * 0.38], [bc[0] + 10, bc[1] + ry * 0.86], [bc[0] - rx * 0.5, bc[1] + ry * 0.76]], YEL, BLK, 5);
      // 头
      const hr = 27;
      p.noStroke(); p.fill('#f7f2e6'); p.ellipse(hp[0], hp[1] + 2, hr * 2.15, hr * 2.15);
      p.noFill(); p.stroke(BLK); p.strokeWeight(7); p.ellipse(hp[0], hp[1] + 2, hr * 2.15, hr * 2.15);
      p.noStroke(); p.fill(BLK); p.ellipse(hp[0] + 10, hp[1] - 4, 13, 13);
      p.fill('#f7f2e6'); p.ellipse(hp[0] + 13, hp[1] - 7, 4, 4);
      // 喙与喉囊
      T.fillPoly(p, [[hp[0] + 8, hp[1] - 20], [tip[0], tip[1] - 8], [hp[0] + 12, hp[1] + 8]], RED, BLK, 6);
      T.fillPoly(p, [[hp[0] + 6, hp[1] + 8], [tip[0] - 8, tip[1]], [hp[0] + 30, hp[1] + 84]], YEL, BLK, 6);
      // 红围巾与黑结
      p.push(); p.translate(bc[0] + rx * 0.62, bc[1] - ry * 0.86); p.rotate(-0.42 + Math.sin(lt * 4) * 0.06);
      p.noStroke(); p.fill(RED); p.rect(-76, -14, 108, 17);
      p.fill(BLK); p.rect(-86, -18, 18, 25);
      p.pop();
      // 少量印刷纹理笔触
      T.bLine(70, 672, 340, 672, 'rgba(20,20,20,.55)', 1.2, '2B');
      T.bCurve(T.arc(p, 110, 606, 86, 0.4, 2.2, 12), 'rgba(20,20,20,.35)', 0.9, '2B');
    },
    over(ctx, lt, u, gt) {
      const a = T.step(lt, 0.25, 0.6);
      ctx.save(); ctx.globalAlpha = a;
      T.text(ctx, 'bauhaus', 50, 707, 42, '#141414', { font: T.FONT_SANS, weight: 800, spacing: -1 });
      T.text(ctx, 'form · fahrt · rad', 1010, 706, 17, '#141414', { font: T.FONT_SANS, weight: 700, spacing: 3 });
      T.text(ctx, '1919 — 1933', 50, 120, 15, '#141414', { font: T.FONT_MONO, weight: 700, spacing: 2 });
      ctx.restore();
    },
  });

  // ---------- 15 波普艺术 ----------
  function copySpecOf(spec, color) {
    const out = {};
    for (const k in spec) {
      const st = spec[k];
      if (k === '_default') continue;
      const hasFill = st.fill != null, hasStroke = st.stroke != null && st.sw > 0;
      if (hasFill) out[k] = { fill: color, stroke: hasStroke ? color : null, sw: st.sw || 2 };
      else if (hasStroke) out[k] = { fill: null, stroke: color, sw: Math.max(3, st.sw * 1.5) };
    }
    out._default = { fill: color, stroke: color, sw: 3 };
    return out;
  }
  function halftonePoly(p, poly, color, gap, rad, alpha) {
    const bb = T.bbox(poly);
    p.noStroke(); p.fill(T.rgba(color, alpha));
    let row = 0;
    for (let y = bb.y0; y <= bb.y1; y += gap * 0.86, row++) {
      for (let x = bb.x0 + (row % 2) * gap * 0.5; x <= bb.x1; x += gap) {
        if (T.pointInPoly(x, y, poly)) p.ellipse(x, y, rad * 2, rad * 2);
      }
    }
  }

  T.scene({
    id: 15, key: 'pop', zh: '波普艺术', en: 'POP ART', era: '约公元 1962 年',
    draw(p, lt, u, gt) {
      const CY = '#29c4e8', MG = '#ff2e88', YL = '#ffd400', OR = '#ff8a1a', RD = '#ff2e3a', BL = '#1f4fa3', BLK = '#111111';
      p.background(CY);
      // 背景网点
      p.noStroke(); p.fill('rgba(255,46,136,.42)');
      let row = 0;
      for (let y = 0; y <= 720; y += 22, row++) for (let x = (row % 2) * 11; x <= 1280; x += 22) {
        const d = Math.hypot(x - 640, y - 360) / 760;
        const rr = 6.5 * (0.25 + d * 0.85);
        p.ellipse(x, y, rr * 2, rr * 2);
      }
      // 黄色爆炸星
      const sx = 610, sy = 430, R1 = 410 + Math.sin(lt * 3) * 8, R2 = 296, star = [];
      for (let i = 0; i < 32; i++) { const a = i / 32 * Math.PI * 2 - Math.PI / 2, rr = i % 2 ? R2 : R1; star.push([sx + Math.cos(a) * rr * 1.12, sy + Math.sin(a) * rr * 0.86]); }
      T.fillPoly(p, star, YL, BLK, 7);
      // 星内放射条纹
      p.stroke('rgba(255,138,26,.7)'); p.strokeWeight(14);
      for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2 - Math.PI / 2 + 0.1; p.line(sx + Math.cos(a) * 180, sy + Math.sin(a) * 142, sx + Math.cos(a) * 330, sy + Math.sin(a) * 252); }
      // 地面
      p.noStroke(); p.fill('#ff5fa2'); p.rect(0, 604, 1280, 116);
      p.stroke(BLK); p.strokeWeight(7); p.line(0, 604, 1280, 604);
      // 速度线
      p.stroke('rgba(255,255,255,.85)'); p.strokeWeight(6);
      for (let i = 0; i < 9; i++) { const y = 80 + i * 62; p.line(20, y, 150 - (i % 3) * 26, y - 12); p.line(1280, y + 20, 1150 + (i % 3) * 30, y + 8); }
      // 鹈鹕：青/品红错位 + 粗黑线
      const pose = T.poseAt(gt, { x: 604, y: 650, s: 1.64 });
      const rig = T.rig(pose);
      const ink = BLK;
      const spec = {
        _default: { fill: '#fffdf2', stroke: ink, sw: 5 },
        'body.body': { fill: '#fffdf2', stroke: ink, sw: 5.4 },
        'tail.feather': { fill: YL, stroke: ink, sw: 5 },
        'neck.neck': { fill: '#fffdf2', stroke: ink, sw: 5 },
        'head.skull': { fill: '#fffdf2', stroke: ink, sw: 5 },
        'head.crest': { fill: YL, stroke: ink, sw: 4.6 },
        'eye.ring': { fill: YL, stroke: ink, sw: 3.4 },
        'eye.ball': { fill: ink, stroke: null, sw: 0 },
        'eye.glint': { fill: '#fffdf2', stroke: null, sw: 0 },
        'pouch.pouch': { fill: OR, stroke: ink, sw: 5.2 },
        'beak.upper': { fill: YL, stroke: ink, sw: 5.2 },
        'beak.line': { fill: null, stroke: ink, sw: 3.4 },
        'wing.wing': { fill: MG, stroke: ink, sw: 5.4 },
        'wing.feather': { fill: null, stroke: ink, sw: 3.8 },
        'legFar.thigh': { fill: '#d96a12', stroke: ink, sw: 4.4 },
        'legFar.shin': { fill: '#d96a12', stroke: ink, sw: 4.2 },
        'legFar.foot': { fill: '#e87a1c', stroke: ink, sw: 4.2 },
        'legNear.thigh': { fill: OR, stroke: ink, sw: 4.4 },
        'legNear.shin': { fill: OR, stroke: ink, sw: 4.2 },
        'legNear.foot': { fill: '#ffa43a', stroke: ink, sw: 4.2 },
        'wheelRear.tire': { fill: null, stroke: ink, sw: 10 },
        'wheelRear.rim': { fill: null, stroke: '#ffffff', sw: 4 },
        'wheelRear.spoke': { fill: null, stroke: ink, sw: 3.4 },
        'wheelRear.hub': { fill: YL, stroke: ink, sw: 3.6 },
        'wheelFront.tire': { fill: null, stroke: ink, sw: 10 },
        'wheelFront.rim': { fill: null, stroke: '#ffffff', sw: 4 },
        'wheelFront.spoke': { fill: null, stroke: ink, sw: 3.4 },
        'wheelFront.hub': { fill: YL, stroke: ink, sw: 3.6 },
        'frame.tube': { fill: null, stroke: BL, sw: 10 },
        'frame.saddle': { fill: ink, stroke: ink, sw: 4 },
        'crank.ring': { fill: null, stroke: ink, sw: 4.6 },
        'crank.arm': { fill: null, stroke: ink, sw: 5.4 },
        'crank.pedal': { fill: YL, stroke: ink, sw: 3.4 },
        'handlebar.bar': { fill: null, stroke: ink, sw: 7.5 },
        'scarf.ribbon': { fill: RD, stroke: ink, sw: 4.2 },
        'scarf.knot': { fill: RD, stroke: ink, sw: 4.2 },
      };
      const cyanSpec = copySpecOf(spec, '#00e5ff');
      const magSpec = copySpecOf(spec, MG);
      p.noStroke(); p.fill('rgba(17,17,17,.25)'); p.ellipse(pose.x + 10, pose.y + 4, 340, 20);
      p.push(); p.translate(-8, 5); T.paint(p, rig, cyanSpec); p.pop();
      p.push(); p.translate(7, -5); T.paint(p, rig, magSpec); p.pop();
      T.paint(p, rig, spec);
      // 网点阴影
      const G = rig.groups;
      halftonePoly(p, G.wing.find((q) => q.sub === 'wing').pts, '#fffdf2', 11, 3.2, 0.85);
      halftonePoly(p, G.pouch[0].pts, RD, 11, 3.0, 0.75);
      halftonePoly(p, T.ellipsePts(pose.x - 10, pose.y - 150, 120, 70), '#ff2e88', 12, 3.0, 0.32);
      // 翅膀黑羽线加粗
      for (const f of G.wing.filter((q) => q.sub === 'feather')) { p.noFill(); p.stroke(ink); p.strokeWeight(4.4); T.poly(p, f.pts, false); }
      // 花粉速度笔触
      T.bLine(940, 560, 1120, 548, 'rgba(255,255,255,.8)', 1.6, 'marker');
      T.bLine(900, 584, 1150, 570, 'rgba(17,17,17,.55)', 1.3, 'marker');
    },
    over(ctx, lt, u, gt) {
      const a = T.step(lt, 0.2, 0.5);
      ctx.save(); ctx.globalAlpha = a;
      // 画格粗边框
      ctx.strokeStyle = '#111'; ctx.lineWidth = 14; ctx.strokeRect(18, 18, 1244, 684);
      ctx.strokeStyle = '#fffdf2'; ctx.lineWidth = 3; ctx.strokeRect(10, 10, 1260, 700);
      // 对话气泡
      const bx = 360, by = 92, bw = 250, bh = 86, pop = 1 + Math.sin(lt * 6) * 0.02;
      ctx.save(); ctx.translate(bx + bw / 2, by + bh / 2); ctx.scale(pop, pop);
      ctx.fillStyle = '#fffdf2'; ctx.strokeStyle = '#111'; ctx.lineWidth = 6; ctx.lineJoin = 'round';
      ctx.beginPath(); ctx.ellipse(0, 0, bw / 2, bh / 2, 0, 0, 6.3); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-30, bh / 2 - 8); ctx.lineTo(-72, bh / 2 + 44); ctx.lineTo(4, bh / 2 - 2); ctx.closePath(); ctx.fillStyle = '#fffdf2'; ctx.fill(); ctx.stroke();
      ctx.fillRect(-26, bh / 2 - 12, 34, 12);
      T.text(ctx, 'WOW!', 0, -8, 46, '#111', { align: 'center', font: T.FONT_SANS, weight: 900, italic: true, stroke: '#ffd400', strokeW: 0 });
      ctx.restore();
      // VROOOM!
      ctx.save(); ctx.translate(1010, 648); ctx.rotate(-0.1);
      T.text(ctx, 'VROOOM!', 0, 0, 58, '#ffd400', { align: 'center', font: T.FONT_SANS, weight: 900, italic: true, stroke: '#111', strokeW: 11 });
      T.text(ctx, 'VROOOM!', 0, 0, 58, '#ffd400', { align: 'center', font: T.FONT_SANS, weight: 900, italic: true });
      ctx.restore();
      ctx.restore();
    },
  });
})();
