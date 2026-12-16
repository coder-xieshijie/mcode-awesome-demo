/* 第一幕到第五幕：撒哈拉岩画、古埃及壁画、希腊黑绘陶、拜占庭镶嵌画、汉画像石 */
(function () {
  const T = window.T;

  // 手绘感上色：多边形顶点按种子轻微抖动
  function paintWob(p, rig, spec, seed, amp) {
    let i = 0;
    for (const sh of rig.list) {
      const st = spec[sh.g + '.' + sh.sub] || spec[sh.g] || spec[sh.sub] || spec._default;
      if (st) {
        if (sh.t === 'circle') {
          if (st.fill != null) { p.noStroke(); p.fill(st.fill); p.ellipse(sh.x, sh.y, sh.r * 2, sh.r * 2); }
          if (st.stroke != null && st.sw) {
            p.noFill(); p.stroke(st.stroke); p.strokeWeight(st.sw);
            T.poly(p, T.wobble(T.circlePts(sh.x, sh.y, sh.r, 20), amp * 0.6, seed + i * 7, 0.05), true);
          }
        } else {
          const lineish = sh.t === 'line' || (sh.t === 'poly' && sh.closed === false);
          if (lineish) {
            if (st.stroke != null && st.sw) {
              p.noFill(); p.stroke(st.stroke); p.strokeWeight(st.sw);
              T.poly(p, T.wobble(sh.pts, amp * 0.8, seed + i * 7, 0.05), false);
            }
          } else {
            const pts = T.wobble(sh.pts, amp, seed + i * 7, 0.035);
            T.fillPoly(p, pts, st.fill, st.stroke, st.sw);
          }
        }
      }
      i++;
    }
  }

  function spiralPts(cx, cy, r0, r1, turns, n, ph) {
    const pts = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, a = ph + t * turns * Math.PI * 2, r = T.lerp(r0, r1, t);
      pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]);
    }
    return pts;
  }

  function handprint(p, x, y, s, rot, color) {
    p.push(); p.translate(x, y); p.rotate(rot); p.scale(s); p.noStroke(); p.fill(color);
    p.ellipse(0, 6, 26, 30);
    const f = [[-15, -10, -0.5, 17], [-6, -20, -0.15, 20], [5, -22, 0.08, 22], [15, -15, 0.35, 19], [-23, 5, -0.95, 16]];
    for (const q of f) { p.push(); p.translate(q[0], q[1]); p.rotate(q[2]); p.ellipse(0, -q[3] / 2, 7, q[3]); p.pop(); }
    p.pop();
  }

  function giraffe(p, x, y, s, color, dark, seed) {
    const r = T.rng(seed);
    p.push(); p.translate(x, y); p.scale(s);
    p.noStroke(); p.fill(color);
    p.rect(-28, -46, 7, 48); p.rect(-15, -44, 7, 46); p.rect(17, -46, 7, 48); p.rect(29, -44, 7, 46);
    p.push(); p.translate(26, -70); p.rotate(-0.62); p.rect(-9, -64, 18, 74); p.pop();
    p.push(); p.translate(64, -118); p.rotate(-0.25); p.ellipse(0, 0, 38, 19); p.rect(-2, -15, 4, 11); p.rect(8, -15, 4, 11); p.pop();
    p.ellipse(0, -58, 76, 38);
    p.stroke(color); p.strokeWeight(3); p.noFill(); p.line(-35, -64, -46, -30);
    p.noStroke(); p.fill(dark);
    for (let i = 0; i < 7; i++) p.ellipse(-28 + r() * 56, -58 + (r() - 0.5) * 22, 8 + r() * 5, 6 + r() * 4);
    p.push(); p.translate(26, -70); p.rotate(-0.62); for (let i = 0; i < 4; i++) p.ellipse((r() - 0.5) * 8, -10 - i * 14, 8, 7); p.pop();
    p.pop();
  }

  function herder(p, x, y, s, color, bow) {
    p.push(); p.translate(x, y); p.scale(s);
    p.noStroke(); p.fill(color);
    p.ellipse(0, -62, 13, 14);
    p.stroke(color); p.strokeWeight(6); p.strokeCap(p.ROUND);
    p.line(0, -54, 2, -24); p.line(2, -24, -10, 0); p.line(2, -24, 14, 0);
    p.line(0, -48, 16, -38);
    if (bow) { p.strokeWeight(3.5); p.noFill(); T.poly(p, T.arc(p, 20, -46, 18, -1.2, 1.2, 14), false); p.line(17, -64, 17, -28); }
    p.pop();
  }

  function cattle(p, x, y, s, color, horn, flip) {
    p.push(); p.translate(x, y); p.scale(flip ? -s : s, s);
    p.noStroke(); p.fill(color);
    p.rect(-30, -34, 7, 36); p.rect(-14, -34, 7, 36); p.rect(16, -34, 7, 36); p.rect(30, -34, 7, 36);
    p.ellipse(0, -58, 86, 48);
    p.ellipse(46, -78, 34, 26);
    p.stroke(horn); p.strokeWeight(4); p.noFill();
    T.poly(p, T.arc(p, 48, -94, 12, Math.PI * 1.05, Math.PI * 1.95, 8), false);
    T.poly(p, T.arc(p, 58, -92, 10, Math.PI * 1.1, Math.PI * 1.9, 8), false);
    p.stroke(color); p.strokeWeight(3); p.line(-40, -66, -52, -40);
    p.pop();
  }

  // ---------- 01 撒哈拉岩画 ----------
  T.scene({
    id: 1, key: 'sahara', zh: '撒哈拉岩画', en: 'SAHARA ROCK ART', era: '约公元前 6000 年',
    draw(p, lt, u, gt) {
      const r = T.rng(101);
      p.background('#b7743f');
      for (let i = 0; i < 56; i++) {
        p.noStroke(); p.fill(T.rgba(T.pick(['#a5602e', '#c98a52', '#8e4d29', '#d29a62', '#ad6a37', '#bd7f4b'], r()), 0.26 + r() * 0.16));
        p.ellipse(r() * 1280, r() * 720, 90 + r() * 240, 50 + r() * 140);
      }
      p.fill('rgba(96,48,24,.34)'); p.rect(0, 588, 1280, 132);
      for (let i = 0; i < 8; i++) {
        const y = 70 + i * 82 + (i % 2) * 16;
        T.bCurve(T.smoothOpen([[r() * 80, y], [360, y - 20 + r() * 40], [760, y + 16 - r() * 30], [1200 - r() * 60, y + 4]], 4), 'rgba(72,34,16,.32)', 1.5, 'pastel');
      }
      for (let i = 0; i < 320; i++) {
        p.noStroke(); p.fill(T.rgba(r() < 0.55 ? '#6a381c' : '#e2b684', 0.12 + r() * 0.2));
        p.ellipse(r() * 1280, r() * 720, 1.5 + r() * 5, 1.5 + r() * 5);
      }
      // 螺旋日轮
      T.bCurve(spiralPts(1108, 152, 6, 90, 3.2, 64, lt * 0.25), 'rgba(118,40,22,.85)', 2.2, 'charcoal');
      T.bCurve(spiralPts(1108, 152, 12, 66, 2.4, 46, 1.2 - lt * 0.2), 'rgba(238,224,196,.5)', 1.0, 'HB');
      // 手印
      handprint(p, 86, 152, 0.95, 0.22, 'rgba(238,224,196,.82)');
      handprint(p, 168, 250, 0.7, -0.3, 'rgba(122,42,22,.82)');
      handprint(p, 1196, 428, 0.74, 0.45, 'rgba(238,224,196,.72)');
      handprint(p, 62, 440, 0.62, 0.1, 'rgba(122,42,22,.74)');
      // 牲畜与猎人
      giraffe(p, 214, 372, 1.02, 'rgba(122,42,22,.88)', '#b7743f', 7);
      giraffe(p, 350, 352, 0.72, 'rgba(240,226,198,.86)', '#b7743f', 9);
      giraffe(p, 934, 318, 0.8, 'rgba(240,226,198,.84)', '#b7743f', 15);
      cattle(p, 1090, 348, 0.72, 'rgba(122,42,22,.85)', 'rgba(238,224,196,.8)', false);
      cattle(p, 1232, 376, 0.58, 'rgba(238,224,196,.8)', 'rgba(122,42,22,.8)', true);
      herder(p, 470, 342, 0.86, 'rgba(122,42,22,.85)', true);
      herder(p, 520, 350, 0.7, 'rgba(238,224,196,.85)', false);
      herder(p, 852, 300, 0.66, 'rgba(122,42,22,.8)', false);
      // 点列纹
      for (let i = 0; i < 16; i++) { p.noStroke(); p.fill('rgba(122,42,22,.6)'); p.ellipse(770 + i * 13, 196 + Math.sin(i * 0.4) * 8, 5, 5); }
      // 地面石块
      for (let i = 0; i < 14; i++) {
        const x = i * 96 + (i % 3) * 14;
        T.fillPoly(p, [[x, 660], [x + 30, 640 + (i % 4) * 6], [x + 68, 648 + (i % 3) * 5], [x + 84, 672], [x + 20, 678]], T.rgba(r() < 0.5 ? '#8a4c29' : '#9c5c34', 0.55), 'rgba(60,30,14,.5)', 2);
      }
      // 尘土
      for (let i = 0; i < 6; i++) {
        const dx = T.mod(lt * 130 + i * 28, 170);
        p.noStroke(); p.fill(T.rgba('#ecd9b8', 0.34 * (1 - dx / 170)));
        p.ellipse(486 - dx, 588 - i * 4 - Math.sin(lt * 5 + i) * 4, 16 + dx * 0.3, 10 + dx * 0.18);
      }
      // 鹈鹕：白垩平涂，炭笔勾线
      const pose = T.poseAt(gt, { x: 604, y: 594, s: 1.7 });
      const rig = T.rig(pose);
      const spec = {
        _default: { fill: null, stroke: '#38220f', sw: 3.2 },
        'body.body': { fill: '#f2e6cd', stroke: '#38220f', sw: 3.4 },
        'tail.feather': { fill: '#e9d9ba', stroke: '#38220f', sw: 3 },
        'neck.neck': { fill: '#f2e6cd', stroke: '#38220f', sw: 3.2 },
        'head.skull': { fill: '#f2e6cd', stroke: '#38220f', sw: 3.2 },
        'head.crest': { fill: '#f2e6cd', stroke: '#38220f', sw: 3 },
        'eye.ring': { fill: '#c96b32', stroke: '#38220f', sw: 2 },
        'eye.ball': { fill: '#2a1a0e', stroke: null, sw: 0 },
        'eye.glint': { fill: '#f2e6cd', stroke: null, sw: 0 },
        'pouch.pouch': { fill: '#dc9a52', stroke: '#38220f', sw: 3.2 },
        'beak.upper': { fill: '#c96b32', stroke: '#38220f', sw: 3.2 },
        'beak.line': { fill: null, stroke: '#6e3317', sw: 2.2 },
        'wing.wing': { fill: '#dcc7a2', stroke: '#38220f', sw: 3.2 },
        'wing.feather': { fill: null, stroke: '#6b4425', sw: 2.2 },
        'legFar.thigh': { fill: '#b45a28', stroke: '#38220f', sw: 2.8 },
        'legFar.shin': { fill: '#b45a28', stroke: '#38220f', sw: 2.6 },
        'legFar.foot': { fill: '#c96b32', stroke: '#38220f', sw: 2.6 },
        'legNear.thigh': { fill: '#cf7336', stroke: '#38220f', sw: 2.8 },
        'legNear.shin': { fill: '#cf7336', stroke: '#38220f', sw: 2.6 },
        'legNear.foot': { fill: '#dc9a52', stroke: '#38220f', sw: 2.6 },
        'wheelRear.tire': { fill: null, stroke: '#38220f', sw: 6 },
        'wheelRear.rim': { fill: null, stroke: '#38220f', sw: 2.4 },
        'wheelRear.spoke': { fill: null, stroke: '#38220f', sw: 2.2 },
        'wheelRear.hub': { fill: '#c96b32', stroke: '#38220f', sw: 2.4 },
        'wheelFront.tire': { fill: null, stroke: '#38220f', sw: 6 },
        'wheelFront.rim': { fill: null, stroke: '#38220f', sw: 2.4 },
        'wheelFront.spoke': { fill: null, stroke: '#38220f', sw: 2.2 },
        'wheelFront.hub': { fill: '#c96b32', stroke: '#38220f', sw: 2.4 },
        'frame.tube': { fill: null, stroke: '#38220f', sw: 6 },
        'frame.saddle': { fill: '#7a3f1e', stroke: '#38220f', sw: 2.6 },
        'crank.ring': { fill: null, stroke: '#38220f', sw: 3.2 },
        'crank.arm': { fill: null, stroke: '#38220f', sw: 3.4 },
        'crank.pedal': { fill: '#7a3f1e', stroke: '#38220f', sw: 2.2 },
        'handlebar.bar': { fill: null, stroke: '#38220f', sw: 5 },
        'scarf.ribbon': { fill: '#b23a24', stroke: '#38220f', sw: 2.6 },
        'scarf.knot': { fill: '#b23a24', stroke: '#38220f', sw: 2.6 },
      };
      paintWob(p, rig, spec, 77, 1.6);
      // 炭笔重描关键线
      const G = rig.groups;
      T.bCurve(G.body[0].pts, 'rgba(40,24,12,.82)', 1.5, 'charcoal', true);
      T.bCurve(G.head[0].pts, 'rgba(40,24,12,.82)', 1.4, 'charcoal', true);
      T.bCurve(G.wing[0].pts, 'rgba(40,24,12,.8)', 1.4, 'charcoal', true);
      T.bCurve(G.pouch[0].pts, 'rgba(40,24,12,.8)', 1.4, 'charcoal', true);
      T.bCurve(G.beak[0].pts, 'rgba(40,24,12,.8)', 1.4, 'charcoal', true);
      T.bCircle(rig.anchors.wheelRear[0], rig.anchors.wheelRear[1], 36 * pose.s, 'rgba(40,24,12,.7)', 1.3, 'charcoal', 20);
      T.bCircle(rig.anchors.wheelFront[0], rig.anchors.wheelFront[1], 36 * pose.s, 'rgba(40,24,12,.7)', 1.3, 'charcoal', 20);
      // 翅膀上的赭红指印
      const bw = rig.anchors.body;
      for (let i = 0; i < 3; i++) { p.noStroke(); p.fill('rgba(170,58,30,.75)'); p.ellipse(bw[0] - 44 + i * 22, bw[1] - 8 - i * 4, 9, 9); }
      // 车轮扬起的白色粉笔弧
      p.noFill(); p.stroke('rgba(236,222,196,.36)'); p.strokeWeight(2.4);
      T.poly(p, T.arc(p, rig.anchors.wheelRear[0], rig.anchors.wheelRear[1], 64 + Math.sin(lt * 5) * 4, 2.4, 3.4, 10), false);
    },
  });

  // ---------- 02 古埃及壁画 ----------
  function hiero(p, kind, x, y, z, c) {
    p.push(); p.translate(x, y);
    p.noFill(); p.stroke(c); p.strokeWeight(2.3);
    if (kind === 0) { p.ellipse(0, 0, z * 0.72, z * 0.72); p.noStroke(); p.fill(c); p.ellipse(0, 0, z * 0.16, z * 0.16); }
    else if (kind === 1) { p.ellipse(0, -z * 0.18, z * 0.34, z * 0.42); p.line(0, 0, 0, z * 0.42); p.line(-z * 0.24, z * 0.08, z * 0.24, z * 0.08); }
    else if (kind === 2) { T.poly(p, [[-z * 0.4, 0], [-z * 0.28, -8], [-z * 0.16, 0], [-z * 0.04, -8], [z * 0.08, 0], [z * 0.2, -8], [z * 0.32, 0], [z * 0.4, -6]], false); }
    else if (kind === 3) { p.ellipse(-z * 0.05, 0, z * 0.52, z * 0.34); p.line(z * 0.2, -6, z * 0.4, -z * 0.3); p.line(z * 0.4, -z * 0.3, z * 0.18, -z * 0.26); p.line(-z * 0.05, z * 0.16, -z * 0.05, z * 0.4); p.line(z * 0.08, z * 0.16, z * 0.08, z * 0.4); }
    else if (kind === 4) { T.poly(p, T.smoothOpen([[0, z * 0.4], [-z * 0.14, 0], [0, -z * 0.42], [z * 0.14, 0]], 4), true); p.line(-z * 0.16, z * 0.4, z * 0.16, z * 0.4); }
    else if (kind === 5) { T.poly(p, [[-z * 0.42, 0], [-z * 0.12, -z * 0.2], [z * 0.32, -z * 0.1], [z * 0.1, z * 0.14], [-z * 0.2, z * 0.12]], true); p.noStroke(); p.fill(c); p.ellipse(0, -z * 0.04, z * 0.2, z * 0.2); p.noFill(); p.stroke(c); p.line(-z * 0.1, z * 0.18, -z * 0.22, z * 0.4); }
    else if (kind === 6) { p.ellipse(0, z * 0.16, z * 0.62, z * 0.42); p.line(-z * 0.32, z * 0.14, z * 0.32, z * 0.14); }
    else { p.ellipse(0, -z * 0.03, z * 0.36, z * 0.36); p.line(-z * 0.34, -z * 0.03, z * 0.34, -z * 0.03); p.line(0, z * 0.15, 0, z * 0.42); p.line(-z * 0.16, z * 0.42, z * 0.16, z * 0.42); }
    p.pop();
  }

  T.scene({
    id: 2, key: 'egypt', zh: '古埃及壁画', en: 'EGYPTIAN TOMB PAINTING', era: '约公元前 1350 年',
    draw(p, lt, u, gt) {
      const r = T.rng(202);
      p.background('#e6d1a2');
      // 纸莎草纤维
      for (let i = 0; i < 46; i++) {
        const y = r() * 720;
        T.bLine(r() * 200, y, 900 + r() * 380, y + (r() - 0.5) * 14, 'rgba(120,86,40,' + (0.08 + r() * 0.1).toFixed(2) + ')', 0.7, '2H');
      }
      for (let i = 0; i < 140; i++) { p.noStroke(); p.fill(T.rgba('#8f6a34', 0.08 + r() * 0.12)); p.ellipse(r() * 1280, r() * 720, 2 + r() * 4, 2 + r() * 4); }
      // 上下饰带
      const bands = [['#d6a23a', 0, 14], ['#25538c', 14, 14], ['#a5382a', 28, 12], ['#3d7a56', 40, 8], ['#d6a23a', 48, 8]];
      for (const b of bands) { p.noStroke(); p.fill(b[0]); p.rect(0, b[1], 1280, b[2]); p.rect(0, 720 - b[1] - b[3], 1280, b[3]); }
      p.stroke('#3a2a1a'); p.strokeWeight(1.6); p.line(0, 58, 1280, 58); p.line(0, 662, 1280, 662);
      // 色块竖条（柱式）
      for (let i = 0; i < 5; i++) {
        p.noStroke(); p.fill(['#2e6b8c', '#c99a36', '#a64a30', '#3d7a56', '#7a4a2a'][i]);
        p.rect(0 + i * 8, 58, 8, 604);
        p.rect(1280 - 48 + i * 8, 58, 8, 604);
      }
      // 象形文字两列
      const cols = [130, 1170];
      for (const cx of cols) {
        p.stroke('rgba(58,42,26,.5)'); p.strokeWeight(1.5); p.line(cx - 44, 74, cx - 44, 650); p.line(cx + 44, 74, cx + 44, 650);
        for (let j = 0; j < 10; j++) {
          if (j % 3 === 0) { p.noStroke(); p.fill('rgba(214,162,58,.85)'); p.rect(cx - 38, 80 + j * 57 + 18, 76, 3); }
          else hiero(p, (j * 3 + (cx > 500 ? 2 : 0)) % 8, cx + ((j % 2) ? -16 : 16), 80 + j * 57 + 20, 40, '#3a2a1a');
        }
      }
      // 翼日轮
      const sy = 128;
      for (const dir of [-1, 1]) {
        for (let row = 0; row < 3; row++) {
          for (let i = 0; i < 9; i++) {
            const w = 66 - i * 5, x = 640 + dir * (46 + i * 34 + row * 7);
            const y = sy - 18 + row * 13 + Math.abs(i - 1.5) * (dir > 0 ? 1 : -1) * 1.5;
            p.noStroke(); p.fill(['#25538c', '#3d7a56', '#b34a2e'][row]);
            p.push(); p.translate(x, y); p.rotate(dir * 0.06 * (i - 2)); p.rect(-w / 2, -5, w, 10, 5); p.pop();
          }
        }
      }
      p.noStroke(); p.fill('#a5382a'); p.ellipse(640, sy, 76, 76);
      p.fill('#d6a23a'); p.ellipse(640, sy, 60, 60);
      p.stroke('#3a2a1a'); p.strokeWeight(2); p.noFill(); p.ellipse(640, sy, 76, 76);
      // 金字塔
      for (const q of [[880, 520, 110, 150, '#d3a54a', '#b9832f'], [1010, 532, 130, 170, '#c9973e', '#a87428'], [1120, 548, 88, 112, '#dcb25a', '#bf8f3d']]) {
        T.fillPoly(p, [[q[0] - q[2], q[1]], [q[0], q[1] - q[3]], [q[0], q[1]]], q[4], '#3a2a1a', 2.4);
        T.fillPoly(p, [[q[0], q[1] - q[3]], [q[0] + q[2], q[1]], [q[0], q[1]]], q[5], '#3a2a1a', 2.4);
        p.stroke('rgba(58,42,26,.3)'); p.strokeWeight(1.2);
        for (let j = 1; j < 6; j++) { const yy = q[1] - q[3] + (q[3] * j) / 6; const ww = (q[2] * j) / 6; p.line(q[0] - ww, yy, q[0] + ww, yy); }
      }
      // 尼罗河
      p.noStroke(); p.fill('#3f7f9b'); p.rect(0, 548, 1280, 106);
      for (let i = 0; i < 5; i++) {
        const y = 560 + i * 19;
        p.noFill(); p.stroke(i % 2 ? 'rgba(231,209,162,.55)' : 'rgba(27,63,86,.5)'); p.strokeWeight(2);
        const off = T.mod(lt * 34 + i * 30, 64);
        T.poly(p, Array.from({ length: 22 }, (_, k) => [k * 64 - off, y + ((k % 2) ? -5 : 5)]), false);
      }
      // 纸莎草船
      const by = 584 + Math.sin(lt * 2.2) * 3;
      T.fillPoly(p, T.smoothOpen([[180, by], [230, by + 22], [360, by + 24], [430, by + 2], [410, by + 2], [360, by + 12], [232, by + 10], [200, by - 6]], 4), '#d9b45a', '#3a2a1a', 2.6);
      p.stroke('#3a2a1a'); p.strokeWeight(3); p.line(300, by + 6, 300, by - 92);
      T.fillPoly(p, [[300, by - 92], [356, by - 40], [300, by - 22]], '#f6efdd', '#3a2a1a', 2.4);
      p.stroke('#3a2a1a'); p.strokeWeight(2.4); p.line(250, by + 2, 232, by + 34); p.line(340, by + 4, 368, by + 36);
      // 莲花与鱼
      for (let i = 0; i < 3; i++) {
        const x = 520 + i * 56, y = 632;
        p.stroke('#2f6b4c'); p.strokeWeight(3); p.line(x, y + 24, x, y - 12);
        p.noStroke(); p.fill(i === 1 ? '#f1e4c8' : '#e8b1a0');
        for (let k = -2; k <= 2; k++) { p.push(); p.translate(x, y - 14); p.rotate(k * 0.36); p.ellipse(0, -14, 9, 26); p.pop(); }
      }
      p.fill('#1f4f6b'); p.ellipse(740, 640, 34, 12); T.fillPoly(p, [[722, 640], [712, 630], [714, 648]], '#1f4f6b');
      p.fill('#a5382a'); p.ellipse(250, 640, 30, 11);
      // 地面
      p.noStroke(); p.fill('#d4b273'); p.rect(0, 650, 1280, 10);
      // 鹈鹕
      const pose = T.poseAt(gt, { x: 604, y: 646, s: 1.62 });
      const rig = T.rig(pose);
      const ink = '#38261a';
      const spec = {
        _default: { fill: null, stroke: ink, sw: 3.2 },
        'body.body': { fill: '#fbf5e4', stroke: ink, sw: 3.4 },
        'tail.feather': { fill: '#fbf5e4', stroke: ink, sw: 3.2 },
        'neck.neck': { fill: '#fbf5e4', stroke: ink, sw: 3.2 },
        'head.skull': { fill: '#fbf5e4', stroke: ink, sw: 3.2 },
        'head.crest': { fill: '#fbf5e4', stroke: ink, sw: 3 },
        'eye.ring': { fill: '#e0af45', stroke: ink, sw: 2.2 },
        'eye.ball': { fill: '#20160e', stroke: null, sw: 0 },
        'eye.glint': { fill: '#fbf5e4', stroke: null, sw: 0 },
        'pouch.pouch': { fill: '#e7b548', stroke: ink, sw: 3.2 },
        'beak.upper': { fill: '#d88a2a', stroke: ink, sw: 3.2 },
        'beak.line': { fill: null, stroke: '#7c3f12', sw: 2.2 },
        'wing.wing': { fill: '#2a5d9c', stroke: ink, sw: 3.4 },
        'wing.feather': { fill: null, stroke: '#e4b748', sw: 2.4 },
        'legFar.thigh': { fill: '#b05a2a', stroke: ink, sw: 2.8 },
        'legFar.shin': { fill: '#b05a2a', stroke: ink, sw: 2.6 },
        'legFar.foot': { fill: '#c67535', stroke: ink, sw: 2.6 },
        'legNear.thigh': { fill: '#cc7636', stroke: ink, sw: 2.8 },
        'legNear.shin': { fill: '#cc7636', stroke: ink, sw: 2.6 },
        'legNear.foot': { fill: '#d88a2a', stroke: ink, sw: 2.6 },
        'wheelRear.tire': { fill: null, stroke: '#2a1d14', sw: 6 },
        'wheelRear.rim': { fill: null, stroke: '#d6a23a', sw: 3.2 },
        'wheelRear.spoke': { fill: null, stroke: '#b5802c', sw: 2.2 },
        'wheelRear.hub': { fill: '#d6a23a', stroke: ink, sw: 2.4 },
        'wheelFront.tire': { fill: null, stroke: '#2a1d14', sw: 6 },
        'wheelFront.rim': { fill: null, stroke: '#d6a23a', sw: 3.2 },
        'wheelFront.spoke': { fill: null, stroke: '#b5802c', sw: 2.2 },
        'wheelFront.hub': { fill: '#d6a23a', stroke: ink, sw: 2.4 },
        'frame.tube': { fill: null, stroke: '#8f5f28', sw: 6.5 },
        'frame.saddle': { fill: '#6d3d1c', stroke: ink, sw: 2.6 },
        'crank.ring': { fill: null, stroke: '#6d3d1c', sw: 3.2 },
        'crank.arm': { fill: null, stroke: '#4a2c16', sw: 3.6 },
        'crank.pedal': { fill: '#d6a23a', stroke: ink, sw: 2.2 },
        'handlebar.bar': { fill: null, stroke: '#6d3d1c', sw: 5 },
        'scarf.ribbon': { fill: '#2e7f8a', stroke: ink, sw: 2.8 },
        'scarf.knot': { fill: '#2e7f8a', stroke: ink, sw: 2.8 },
      };
      p.noStroke(); p.fill('rgba(60,40,20,.2)'); p.ellipse(pose.x + 10, pose.y + 4, 340, 22);
      T.paint(p, rig, spec);
      // 宽项圈
      const nb = rig.anchors.neckBase;
      p.noFill();
      for (const [rad, col, sw] of [[42, '#25538c', 7], [34, '#d6a23a', 6], [26, '#a5382a', 5]]) {
        p.stroke(ink); p.strokeWeight(sw + 2.4); T.poly(p, T.arc(p, nb[0] + 2, nb[1] + 16, rad, 0.15, Math.PI - 0.15, 18), false);
        p.stroke(col); p.strokeWeight(sw); T.poly(p, T.arc(p, nb[0] + 2, nb[1] + 16, rad, 0.15, Math.PI - 0.15, 18), false);
      }
      // 荷鲁斯式眼线
      const ey = rig.anchors.eye;
      p.stroke(ink); p.strokeWeight(2.6); p.line(ey[0] - 7, ey[1] - 1, ey[0] - 26, ey[1] - 4); p.line(ey[0] - 4, ey[1] + 5, ey[0] - 20, ey[1] + 16);
      // 金色翅膀刻线
      T.bCurve(T.smoothOpen([[nb[0] - 46, nb[1] + 66], [ey[0] - 100, ey[1] + 118], [ey[0] - 140, ey[1] + 132]], 3), 'rgba(228,183,72,.9)', 1.2, 'HB');
      // 尾羽纹
      const tb = rig.anchors.body;
      for (let i = 0; i < 3; i++) { p.noFill(); p.stroke('#d6a23a'); p.strokeWeight(2); T.poly(p, T.arc(p, tb[0] - 78 - i * 8, tb[1] + 2 + i * 6, 12, 0, Math.PI, 8), false); }
    },
  });

  // ---------- 03 希腊黑绘陶 ----------
  function meander(p, x, y, w, h, c, cell) {
    p.noFill(); p.stroke(c); p.strokeWeight(Math.max(2, cell * 0.16));
    const n = Math.floor(w / cell);
    p.line(x, y, x + n * cell, y); p.line(x, y + h, x + n * cell, y + h);
    for (let i = 0; i < n; i++) {
      const ox = x + i * cell, t = cell, b = y + h;
      T.poly(p, [[ox, b], [ox, y + t * 0.25], [ox + t * 0.7, y + t * 0.25], [ox + t * 0.7, b - t * 0.3], [ox + t * 0.35, b - t * 0.3], [ox + t * 0.35, y + t * 0.55], [ox + t * 0.5, y + t * 0.55]], false);
    }
  }

  T.scene({
    id: 3, key: 'greek', zh: '希腊黑绘陶', en: 'GREEK BLACK-FIGURE VASE', era: '约公元前 530 年',
    draw(p, lt, u, gt) {
      const r = T.rng(303);
      p.background('#c8642c');
      for (let i = 0; i < 26; i++) {
        p.noStroke(); p.fill(T.rgba(i % 2 ? '#d97b3f' : '#b65524', 0.16 + r() * 0.14));
        p.rect(0, i * 28 + (r() - 0.5) * 8, 1280, 18 + r() * 14);
      }
      for (let i = 0; i < 260; i++) { p.noStroke(); p.fill(T.rgba(r() < 0.5 ? '#8f3f18' : '#efac78', 0.1 + r() * 0.14)); p.ellipse(r() * 1280, r() * 720, 2 + r() * 4, 2 + r() * 4); }
      const blk = '#18110d', ter = '#e0a06a';
      // 上下黑釉饰带 + 回纹
      p.noStroke(); p.fill(blk); p.rect(0, 0, 1280, 96); p.rect(0, 642, 1280, 78);
      meander(p, 30, 30, 1220, 36, ter, 25);
      meander(p, 30, 668, 1220, 28, ter, 20);
      p.fill('#c8642c');
      for (let i = 0; i < 40; i++) { T.fillPoly(p, [[i * 34 + 6, 642], [i * 34 + 20, 614], [i * 34 + 34, 642]], '#18110d'); }
      p.noStroke(); p.fill('#18110d'); p.rect(0, 574, 1280, 40);
      p.stroke(ter); p.strokeWeight(2); p.line(0, 578, 1280, 578); p.line(0, 610, 1280, 610);
      // 神庙（左）
      const tx = 78, ty = 574;
      p.noStroke(); p.fill('#18110d'); p.rect(tx, ty - 12, 300, 12);
      for (let i = 0; i < 5; i++) {
        const cx = tx + 24 + i * 63;
        p.rect(cx, ty - 166, 34, 154);
        p.noStroke(); p.fill('#c8642c'); p.rect(cx + 5, ty - 162, 4, 142); p.rect(cx + 15, ty - 162, 4, 142); p.rect(cx + 25, ty - 162, 4, 142);
        p.fill('#18110d'); p.rect(cx - 5, ty - 178, 44, 12);
      }
      T.fillPoly(p, [[tx - 14, ty - 178], [tx + 150, ty - 256], [tx + 314, ty - 178]], '#18110d');
      T.fillPoly(p, [[tx + 86, ty - 204], [tx + 150, ty - 238], [tx + 214, ty - 204], [tx + 196, ty - 194], [tx + 104, ty - 194]], '#c8642c');
      // 橄榄枝（右上）
      T.bCurve(T.smoothOpen([[980, 150], [1080, 190], [1180, 150], [1260, 185]], 4), blk, 2.4, '2B');
      for (let i = 0; i < 12; i++) {
        const x = 1000 + i * 22, y = 172 + Math.sin(i * 0.55) * 24;
        p.push(); p.translate(x, y); p.rotate((i % 2 ? 0.7 : -0.7) + Math.sin(i) * 0.2);
        p.noStroke(); p.fill(blk); p.ellipse(0, 0, 12, 34); p.pop();
      }
      // 回纹装饰柱
      p.stroke(blk); p.strokeWeight(5); p.line(940, 574, 940, 120); p.line(968, 574, 968, 120);
      p.stroke(ter); p.strokeWeight(2); p.line(954, 130, 954, 570);
      // 鹈鹕：黑色剪影 + 陶土色刻线
      const pose = T.poseAt(gt, { x: 600, y: 620, s: 1.7 });
      const rig = T.rig(pose);
      const spec = {
        _default: { fill: blk, stroke: null, sw: 0 },
        'eye.ring': { fill: ter, stroke: blk, sw: 2 },
        'eye.ball': { fill: blk, stroke: null, sw: 0 },
        'eye.glint': { fill: ter, stroke: null, sw: 0 },
        'wing.wing': { fill: blk, stroke: null, sw: 0 },
        'wing.feather': { fill: null, stroke: ter, sw: 2.2 },
        'beak.line': { fill: null, stroke: ter, sw: 2 },
        'tail.feather': { fill: blk, stroke: null, sw: 0 },
        'scarf.ribbon': { fill: blk, stroke: ter, sw: 1.6 },
        'scarf.knot': { fill: blk, stroke: ter, sw: 1.6 },
        'wheelRear.tire': { fill: null, stroke: blk, sw: 7 },
        'wheelRear.rim': { fill: null, stroke: ter, sw: 1.5 },
        'wheelRear.spoke': { fill: null, stroke: blk, sw: 4 },
        'wheelRear.hub': { fill: blk, stroke: null, sw: 0 },
        'wheelFront.tire': { fill: null, stroke: blk, sw: 7 },
        'wheelFront.rim': { fill: null, stroke: ter, sw: 1.5 },
        'wheelFront.spoke': { fill: null, stroke: blk, sw: 4 },
        'wheelFront.hub': { fill: blk, stroke: null, sw: 0 },
        'frame.tube': { fill: null, stroke: blk, sw: 6.5 },
        'frame.saddle': { fill: blk, stroke: null, sw: 0 },
        'crank.ring': { fill: null, stroke: blk, sw: 3.4 },
        'crank.arm': { fill: null, stroke: blk, sw: 4 },
        'crank.pedal': { fill: blk, stroke: null, sw: 0 },
        'handlebar.bar': { fill: null, stroke: blk, sw: 5.5 },
        'legFar.thigh': { fill: '#120c09', stroke: ter, sw: 1.4 },
        'legFar.shin': { fill: '#120c09', stroke: ter, sw: 1.4 },
        'legFar.foot': { fill: '#120c09', stroke: ter, sw: 1.4 },
        'legNear.thigh': { fill: blk, stroke: ter, sw: 1.4 },
        'legNear.shin': { fill: blk, stroke: ter, sw: 1.4 },
        'legNear.foot': { fill: blk, stroke: ter, sw: 1.4 },
        'body.body': { fill: blk, stroke: null, sw: 0 },
        'neck.neck': { fill: blk, stroke: null, sw: 0 },
        'head.skull': { fill: blk, stroke: null, sw: 0 },
        'head.crest': { fill: blk, stroke: null, sw: 0 },
        'pouch.pouch': { fill: blk, stroke: ter, sw: 1.8 },
        'beak.upper': { fill: blk, stroke: null, sw: 0 },
      };
      T.paint(p, rig, spec);
      // 刻线细节：翅膀、躯干、脖子、腿
      const G = rig.groups, a = rig.anchors;
      T.bCurve(T.smoothOpen([[a.body[0] - 62, a.body[1] + 4], [a.body[0] - 20, a.body[1] + 18], [a.body[0] + 30, a.body[1] + 6]], 4), ter, 1.2, '2H');
      T.bCurve(T.smoothOpen([[a.shoulder[0] - 20, a.shoulder[1] + 28], [a.shoulder[0] + 10, a.shoulder[1] + 48], [a.shoulder[0] + 42, a.shoulder[1] + 42]], 3), ter, 1.2, '2H');
      T.bCurve(T.smoothOpen([[a.neckBase[0] - 6, a.neckBase[1] - 16], [a.neckBase[0] + 6, a.neckBase[1] + 6], [a.neckBase[0] + 20, a.neckBase[1] + 26]], 3), ter, 1.2, '2H');
      T.bCurve(T.smoothOpen([[a.head[0] - 4, a.head[1] - 14], [a.head[0] + 10, a.head[1] - 6], [a.head[0] + 12, a.head[1] + 10]], 3), ter, 1.2, '2H');
      T.bCurve(T.smoothOpen([[a.handle[0] - 4, a.handle[1] - 6], [a.handle[0] - 14, a.handle[1] + 4], [a.handle[0] - 20, a.handle[1] + 18]], 3), ter, 1.2, '2H');
      // 车架刻线
      const fr = G.frame.filter((s) => s.sub === 'tube');
      for (const s of fr) T.bLine(s.pts[0][0], s.pts[0][1], s.pts[1][0], s.pts[1][1], 'rgba(224,160,106,.55)', 0.7, '2H');
      // 围巾刻点
      const sc = a.neckBase;
      for (let i = 0; i < 4; i++) { p.noStroke(); p.fill(ter); p.ellipse(sc[0] - 30 - i * 16, sc[1] - 6 + Math.sin(i * 1.1 + gt * 6) * (3 + i * 2), 4.2, 4.2); }
      // 脚下黑影
      p.noStroke(); p.fill('rgba(24,17,13,.28)'); p.ellipse(pose.x + 20, 602, 330, 18);
    },
    over(ctx, lt, u, gt) {
      T.text(ctx, 'ΠΕΛΕΚΑΝΟΣ', 800, 150, 28, '#18110d', { align: 'center', font: 'Georgia, "Times New Roman", serif', weight: 700, spacing: 14 });
      T.text(ctx, 'ΑΘΗΝΑΙ', 800, 178, 14, 'rgba(24,17,13,.72)', { align: 'center', font: 'Georgia, "Times New Roman", serif', weight: 700, spacing: 8 });
    },
  });

  // ---------- 04 拜占庭镶嵌画 ----------
  T.scene({
    id: 4, key: 'byzantine', zh: '拜占庭镶嵌画', en: 'BYZANTINE MOSAIC', era: '约公元 547 年',
    draw(p, lt, u, gt) {
      const TILE = 12, COLS = 107, ROWS = 60;
      const pose = T.poseAt(gt, { x: 600, y: 612, s: 1.72 });
      const rig = T.rig(pose);
      // 采样用的形状表：颜色 + 线宽
      const palette = {
        'body.body': ['#f2ecdc', 0], 'tail.feather': ['#dcd5c2', 0], 'neck.neck': ['#f2ecdc', 0],
        'head.skull': ['#f2ecdc', 0], 'head.crest': ['#e6dfcc', 0],
        'eye.ring': ['#e6bd4e', 0], 'eye.ball': ['#141a25', 0], 'eye.glint': ['#f2ecdc', 0],
        'pouch.pouch': ['#e3ae42', 0], 'beak.upper': ['#d4892b', 0], 'beak.line': ['#8a4c18', 2.2],
        'wing.wing': ['#3c6db2', 0], 'wing.feather': ['#d9b550', 2.2],
        'legFar.thigh': ['#b96328', 0], 'legFar.shin': ['#b96328', 0], 'legFar.foot': ['#c9782f', 0],
        'legNear.thigh': ['#cc7331', 0], 'legNear.shin': ['#cc7331', 0], 'legNear.foot': ['#d4892b', 0],
        'wheelRear.tire': ['#20263a', 5], 'wheelRear.rim': ['#d3cbb6', 2.4], 'wheelRear.spoke': ['#c2bba8', 1.8], 'wheelRear.hub': ['#e6bd4e', 0],
        'wheelFront.tire': ['#20263a', 5], 'wheelFront.rim': ['#d3cbb6', 2.4], 'wheelFront.spoke': ['#c2bba8', 1.8], 'wheelFront.hub': ['#e6bd4e', 0],
        'frame.tube': ['#1e737c', 5], 'frame.saddle': ['#5a3a22', 0],
        'crank.ring': ['#d3cbb6', 2.4], 'crank.arm': ['#2b3a5c', 3], 'crank.pedal': ['#2b3a5c', 0],
        'handlebar.bar': ['#2b3a5c', 4], 'scarf.ribbon': ['#b8322a', 0], 'scarf.knot': ['#b8322a', 0],
      };
      // 预先展开每个形状（带屏幕坐标）
      const filled = [], stroked = [];
      for (const sh of rig.list) {
        const pal = palette[sh.g + '.' + sh.sub] || palette[sh.g];
        if (!pal) continue;
        const col = pal[0], sw = pal[1];
        if (sh.t === 'circle') {
          const pts = T.circlePts(sh.x, sh.y, sh.r, 18);
          if (sw > 0) stroked.push({ pts: pts.concat([pts[0]]), w: sw + 2.2, col });
          else filled.push({ pts, col });
        } else if (sh.t === 'line' || (sh.t === 'poly' && sh.closed === false)) {
          const w = sw > 0 ? sw : (sh.t === 'line' ? 2.4 : 0);
          if (w > 0) stroked.push({ pts: sh.pts, w: w + 2.2, col });
        } else {
          filled.push({ pts: sh.pts, col });
        }
      }
      for (const f of filled) f.bb = T.bbox(f.pts);
      for (const s of stroked) s.bb = T.bbox(s.pts);
      // 背景图案（按瓦片位置决定）
      const a = rig.anchors;
      const hd = a.head, haloR = 58;
      const bg = new Array(COLS * ROWS);
      for (let c = 0; c < COLS; c++) for (let row = 0; row < ROWS; row++) {
        const x = c * TILE + TILE / 2, y = row * TILE + TILE / 2;
        const h = T.hash(c, row, 44);
        let col = ['#c99a34', '#d6ab41', '#e0b951', '#bb8c2c', '#e9c667', '#d1a43c'][h % 6];
        if (y > 622) col = ['#2c6b4e', '#357a58', '#235c44', '#3f8762'][(h >> 3) % 4];
        const dx = x - 640, dy = y - 640;
        const d = Math.hypot(dx, dy);
        // 蓝白相间的拱券边
        if (dy < 0 && d > 446 && d < 512) col = (Math.floor((Math.atan2(dy, dx) + Math.PI) / 0.065) % 2) ? '#214e91' : '#ece5d0';
        if (dy < 0 && d > 512 && d < 532) col = '#183a70';
        // 拱内金底，散布蓝白星
        if (dy < 0 && d < 446) {
          col = ['#cc9e36', '#d8ad44', '#c3932f', '#e2ba54'][h % 4];
          const sx = T.mod(c + 1, 13), sy = T.mod(row + 2, 9);
          if (sx === 0 && sy === 0) col = '#f2ecdc';
          else if ((sx === 1 && sy === 0) || (sx === 12 && sy === 0) || (sx === 0 && sy === 1) || (sx === 1 && sy === 1)) col = '#2b5aa6';
          else if ((sx === 0 && sy === 8) || (sx === 0 && sy === 2)) col = '#2b5aa6';
        }
        // 两侧柏树
        for (const tx of [54, 1226]) {
          const cy = 622, tt = (cy - y) / 330;
          if (tt >= 0 && tt <= 1) {
            const halfW = 36 * Math.sin(Math.min(1, tt * 1.12) * Math.PI) * (0.5 + 0.5 * (1 - tt)) + 8;
            if (Math.abs(x - tx) < halfW) col = ['#1c4a3a', '#235a44', '#174032', '#2c6a4d'][(h >> 5) % 4];
          }
        }
        // 拱外少量红点花纹
        if (dy >= 0 && (c <= 10 || c >= 96) && T.mod(c, 7) === 3 && T.mod(row, 7) === 2) col = '#a8322a';
        // 头顶光环
        const dh = Math.hypot(x - hd[0], y - hd[1]);
        if (dh > haloR && dh < haloR + 12) col = (c + row) % 2 ? '#f0ead8' : '#a8322a';
        else if (dh <= haloR) col = ['#d9b046', '#c99e38', '#e4bd56'][h % 3];
        bg[c * ROWS + row] = col;
      }
      // 叠加鹈鹕：先算前景格，再给轮廓加一圈暗瓦
      const fg = new Array(COLS * ROWS);
      const tileCol = (x, y) => {
        let col = null;
        for (const f of filled) {
          if (x < f.bb.x0 || x > f.bb.x1 || y < f.bb.y0 || y > f.bb.y1) continue;
          if (T.pointInPoly(x, y, f.pts)) col = f.col;
        }
        for (const s of stroked) {
          if (x < s.bb.x0 - s.w || x > s.bb.x1 + s.w || y < s.bb.y0 - s.w || y > s.bb.y1 + s.w) continue;
          const hw = s.w / 2, pts = s.pts;
          for (let i = 0; i < pts.length - 1; i++) {
            const x1 = pts[i][0], y1 = pts[i][1], x2 = pts[i + 1][0], y2 = pts[i + 1][1];
            const dx = x2 - x1, dy2 = y2 - y1, L2 = dx * dx + dy2 * dy2 || 1;
            let t = ((x - x1) * dx + (y - y1) * dy2) / L2; t = T.clamp(t, 0, 1);
            if (Math.hypot(x - (x1 + dx * t), y - (y1 + dy2 * t)) <= hw) { col = s.col; break; }
          }
        }
        return col;
      };
      for (let c = 0; c < COLS; c++) for (let row = 0; row < ROWS; row++) {
        fg[c * ROWS + row] = tileCol(c * TILE + TILE / 2, row * TILE + TILE / 2);
      }
      p.background('#6b4a1f');
      p.noStroke();
      const OUT = '#261a10';
      for (let c = 0; c < COLS; c++) for (let row = 0; row < ROWS; row++) {
        const idx = c * ROWS + row;
        let col = fg[idx];
        if (col) {
          const nb = [[1, 0], [-1, 0], [0, 1], [0, -1]];
          let edge = false;
          for (const q of nb) {
            const cc = c + q[0], rr = row + q[1];
            if (cc < 0 || cc >= COLS || rr < 0 || rr >= ROWS) continue;
            if (!fg[cc * ROWS + rr]) edge = true;
          }
          if (edge) col = OUT;
        } else col = bg[idx];
        const hv = T.hash(c, row, 91) / 4294967296;
        p.fill(col);
        p.rect(c * TILE + 1, row * TILE + 1, TILE - 2, TILE - 2);
        p.fill(T.rgba(hv < 0.5 ? '#ffffff' : '#000000', 0.06 + hv * 0.09));
        p.rect(c * TILE + 1, row * TILE + 1, TILE - 2, TILE - 2);
        if (hv > 0.84) { p.fill('rgba(255,255,255,.15)'); p.rect(c * TILE + 2.5, row * TILE + 2.5, TILE - 5, TILE - 5); }
      }
      // 地面速度碎瓦
      for (let i = 0; i < 8; i++) {
        const dx = T.mod(lt * 105 + i * 24, 150);
        p.fill('rgba(233,226,204,' + (0.55 * (1 - dx / 150)).toFixed(2) + ')');
        p.rect(pose.x - 150 - dx, 628 + (i % 3) * 12, 10, 4);
      }
    },
  });

  // ---------- 05 汉画像石 ----------
  function cloudScroll(p, x, y, s, flip, color) {
    p.push(); p.translate(x, y); p.scale(flip ? -s : s, s); p.noFill(); p.stroke(color); p.strokeWeight(2.4);
    T.poly(p, T.smoothOpen([[0, 0], [22, -18], [54, -20], [76, -4], [64, 14], [44, 8], [46, -4], [58, -4]], 4), false);
    T.poly(p, T.smoothOpen([[30, -20], [28, -40], [46, -50], [58, -40], [50, -32]], 4), false);
    T.poly(p, T.smoothOpen([[76, -4], [96, -16], [112, -6], [104, 6]], 3), false);
    p.pop();
  }

  function horseChariot(p, x, y, s, c) {
    p.push(); p.translate(x, y); p.scale(s);
    p.noFill(); p.stroke(c); p.strokeWeight(3.2); p.strokeJoin(p.ROUND); p.strokeCap(p.ROUND);
    // 马
    T.poly(p, T.smoothClosed([[-64, -86], [-40, -108], [0, -112], [36, -106], [58, -88], [54, -64], [26, -52], [-22, -54], [-54, -64]], 4), true);
    T.poly(p, [[40, -104], [68, -138], [86, -144], [98, -132], [84, -120], [72, -110], [58, -92]], true);
    T.poly(p, [[84, -142], [88, -158], [94, -144]], true);
    T.poly(p, [[72, -144], [72, -162], [82, -148]], true);
    p.line(90, -128, 100, -126);
    // 四腿
    T.poly(p, [[38, -60], [48, -28], [46, 0], [54, 0], [58, -32], [52, -66]], true);
    T.poly(p, [[44, -60], [58, -30], [72, -6], [80, -10], [66, -38], [56, -66]], true);
    T.poly(p, [[-44, -62], [-52, -30], [-44, -6], [-36, -8], [-42, -32], [-30, -62]], true);
    T.poly(p, [[-52, -64], [-74, -36], [-86, -14], [-78, -10], [-64, -34], [-42, -58]], true);
    // 尾与鬃
    T.poly(p, T.smoothOpen([[-62, -96], [-84, -96], [-96, -72], [-88, -48]], 3), false);
    for (let i = 0; i < 4; i++) p.line(46 + i * 8, -118 - i * 4, 42 + i * 8, -104 - i * 2);
    // 骑者
    p.fill(c);
    p.ellipse(-6, -138, 16, 17);
    T.poly(p, [[-16, -130], [4, -130], [10, -98], [-14, -98]], true);
    p.line(4, -124, 36, -104);
    // 缰绳
    p.line(86, -126, 40, -104); p.line(86, -126, 26, -96);
    // 轺车
    T.poly(p, [[-190, -74], [-190, -118], [-142, -140], [-92, -118], [-92, -74]], true);
    p.line(-182, -112, -100, -112);
    for (let i = 0; i < 4; i++) p.line(-176 + i * 26, -108, -176 + i * 26, -78);
    // 车轮
    const wx = -140, wy = -38, wr = 38;
    p.ellipse(wx, wy, wr * 2, wr * 2); p.ellipse(wx, wy, wr * 1.5, wr * 1.5);
    for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6 + 0.2; p.line(wx + Math.cos(a) * 8, wy + Math.sin(a) * 8, wx + Math.cos(a) * wr, wy + Math.sin(a) * wr); }
    p.fill(c); p.ellipse(wx, wy, 14, 14);
    // 车辕
    p.line(-92, -84, -50, -80);
    p.pop();
  }

  T.scene({
    id: 5, key: 'han', zh: '汉画像石', en: 'HAN STONE RELIEF', era: '约公元 150 年',
    draw(p, lt, u, gt) {
      const r = T.rng(505);
      p.background('#4b4a46');
      for (let i = 0; i < 60; i++) {
        p.noStroke(); p.fill(T.rgba(T.pick(['#3e3d3a', '#585751', '#454440', '#64625a', '#35342f'], r()), 0.22 + r() * 0.16));
        p.ellipse(r() * 1280, r() * 720, 80 + r() * 220, 50 + r() * 120);
      }
      for (let i = 0; i < 420; i++) { p.noStroke(); p.fill(T.rgba(r() < 0.5 ? '#2c2b28' : '#8a887e', 0.08 + r() * 0.16)); p.ellipse(r() * 1280, r() * 720, 1.5 + r() * 4, 1.5 + r() * 4); }
      // 凿痕（p5.brush）
      for (let i = 0; i < 26; i++) {
        const x = r() * 1280, y = r() * 720, a = -0.9 + r() * 0.5, l = 18 + r() * 34;
        T.bLine(x, y, x + Math.cos(a) * l, y + Math.sin(a) * l, 'rgba(196,192,180,.22)', 0.9, 'charcoal');
      }
      // 刻纹边框
      const lc = '#d8d3c4';
      p.noFill(); p.stroke('rgba(216,211,196,.55)'); p.strokeWeight(2.2);
      p.rect(24, 24, 1232, 672); p.rect(38, 38, 1204, 644);
      for (let i = 0; i < 34; i++) {
        const x = 56 + i * 35;
        for (const y of [31, 689]) { p.stroke('rgba(216,211,196,.5)'); p.strokeWeight(1.8); p.line(x, y - 5, x + 17, y + 5); p.line(x + 17, y - 5, x, y + 5); }
      }
      for (let j = 0; j < 18; j++) {
        const y = 60 + j * 34;
        for (const x of [31, 1249]) { p.stroke('rgba(216,211,196,.5)'); p.strokeWeight(1.8); p.line(x - 5, y, x + 5, y + 17); p.line(x + 5, y, x - 5, y + 17); }
      }
      // 云气纹
      const cc = 'rgba(228,223,211,.82)';
      cloudScroll(p, 84, 132, 1.15, false, cc);
      cloudScroll(p, 238, 104, 0.95, false, cc);
      cloudScroll(p, 392, 140, 1.05, true, cc);
      cloudScroll(p, 548, 104, 0.8, false, cc);
      T.bCurve(T.smoothOpen([[92, 160], [180, 180], [280, 150], [380, 172], [470, 150]], 4), 'rgba(228,223,211,.7)', 1.4, 'charcoal');
      // 飞鸟
      for (const b of [[760, 112, 1], [818, 92, 0.8], [866, 118, 0.9], [1010, 92, 0.7]]) {
        p.noFill(); p.stroke(cc); p.strokeWeight(2.4);
        p.beginShape(); p.vertex(b[0] - 16 * b[2], b[1] - 6 * b[2]); p.vertex(b[0], b[1] + 4 * b[2]); p.vertex(b[0] + 16 * b[2], b[1] - 7 * b[2]); p.endShape();
      }
      // 车马出行（右上方）
      horseChariot(p, 966, 396, 1.0, 'rgba(224,219,207,.9)');
      // 阙（左侧）
      p.push(); p.translate(112, 0);
      p.noFill(); p.stroke('rgba(224,219,207,.88)'); p.strokeWeight(3.2);
      T.fillPoly(p, [[0, 512], [4, 318], [40, 318], [44, 512]], 'rgba(210,205,192,.16)', 'rgba(224,219,207,.88)', 3.2);
      T.fillPoly(p, [[74, 512], [78, 318], [114, 318], [118, 512]], 'rgba(210,205,192,.16)', 'rgba(224,219,207,.88)', 3.2);
      T.fillPoly(p, [[-14, 318], [22, 290], [58, 318]], 'rgba(210,205,192,.16)', 'rgba(224,219,207,.88)', 3);
      T.fillPoly(p, [[60, 318], [96, 290], [132, 318]], 'rgba(210,205,192,.16)', 'rgba(224,219,207,.88)', 3);
      T.fillPoly(p, [[22, 290], [58, 258], [96, 290]], 'rgba(210,205,192,.16)', 'rgba(224,219,207,.88)', 3);
      p.line(8, 350, 36, 350); p.line(82, 350, 110, 350); p.line(8, 470, 36, 470); p.line(82, 470, 110, 470);
      T.poly(p, T.smoothOpen([[20, 512], [44, 470], [58, 440], [74, 470], [96, 512]], 3), false);
      p.pop();
      // 刻纹地线
      T.bCurve(T.smoothOpen([[48, 530], [240, 520], [430, 534], [640, 524], [860, 536], [1080, 522], [1232, 532]], 4), 'rgba(228,223,211,.7)', 1.5, 'charcoal');
      // 鹈鹕：浅石色浮雕 + 阴线白描
      const pose = T.poseAt(gt, { x: 548, y: 618, s: 1.62 });
      const rig = T.rig(pose);
      const dark = '#1f1e1b', light = '#f1ede2', stone = '#c9c4b5';
      const spec = {
        _default: { fill: stone, stroke: dark, sw: 4 },
        'body.body': { fill: '#d0cbbd', stroke: dark, sw: 4.4 },
        'tail.feather': { fill: '#c2bdae', stroke: dark, sw: 4 },
        'neck.neck': { fill: '#d0cbbd', stroke: dark, sw: 4 },
        'head.skull': { fill: '#d5d0c2', stroke: dark, sw: 4 },
        'head.crest': { fill: '#c7c2b4', stroke: dark, sw: 3.6 },
        'eye.ring': { fill: light, stroke: dark, sw: 2.6 },
        'eye.ball': { fill: dark, stroke: null, sw: 0 },
        'eye.glint': { fill: light, stroke: null, sw: 0 },
        'pouch.pouch': { fill: '#bdb7a7', stroke: dark, sw: 4 },
        'beak.upper': { fill: '#c9c4b5', stroke: dark, sw: 4 },
        'beak.line': { fill: null, stroke: light, sw: 2.2 },
        'wing.wing': { fill: '#a8a395', stroke: dark, sw: 4 },
        'wing.feather': { fill: null, stroke: light, sw: 2.4 },
        'legFar.thigh': { fill: '#aba698', stroke: dark, sw: 3.4 },
        'legFar.shin': { fill: '#aba698', stroke: dark, sw: 3.2 },
        'legFar.foot': { fill: '#b6b1a2', stroke: dark, sw: 3.2 },
        'legNear.thigh': { fill: '#c1bcad', stroke: dark, sw: 3.4 },
        'legNear.shin': { fill: '#c1bcad', stroke: dark, sw: 3.2 },
        'legNear.foot': { fill: '#cdc8b9', stroke: dark, sw: 3.2 },
        'wheelRear.tire': { fill: null, stroke: dark, sw: 7 },
        'wheelRear.rim': { fill: null, stroke: light, sw: 2.6 },
        'wheelRear.spoke': { fill: null, stroke: light, sw: 2.2 },
        'wheelRear.hub': { fill: light, stroke: dark, sw: 2.4 },
        'wheelFront.tire': { fill: null, stroke: dark, sw: 7 },
        'wheelFront.rim': { fill: null, stroke: light, sw: 2.6 },
        'wheelFront.spoke': { fill: null, stroke: light, sw: 2.2 },
        'wheelFront.hub': { fill: light, stroke: dark, sw: 2.4 },
        'frame.tube': { fill: null, stroke: dark, sw: 7 },
        'frame.saddle': { fill: '#8c8779', stroke: dark, sw: 3 },
        'crank.ring': { fill: null, stroke: light, sw: 2.6 },
        'crank.arm': { fill: null, stroke: dark, sw: 3.6 },
        'crank.pedal': { fill: '#9a9587', stroke: dark, sw: 2.4 },
        'handlebar.bar': { fill: null, stroke: dark, sw: 5.4 },
        'scarf.ribbon': { fill: '#9d3a2b', stroke: dark, sw: 3 },
        'scarf.knot': { fill: '#9d3a2b', stroke: dark, sw: 3 },
      };
      p.noStroke(); p.fill('rgba(20,20,18,.28)'); p.ellipse(pose.x + 10, pose.y + 6, 320, 20);
      T.paint(p, rig, spec);
      // 车架/车圈的白色阳线（浮雕高光）
      const fr = rig.groups.frame.filter((s) => s.sub === 'tube');
      for (const s of fr) T.bLine(s.pts[0][0], s.pts[0][1], s.pts[1][0], s.pts[1][1], 'rgba(241,237,226,.92)', 1.5, 'charcoal');
      for (const wk of ['wheelRear', 'wheelFront']) {
        const wp = rig.anchors[wk];
        T.bCircle(wp[0], wp[1], 36 * pose.s, 'rgba(241,237,226,.85)', 1.5, 'charcoal', 24);
      }
      const G = rig.groups;
      T.bCurve(G.body[0].pts, 'rgba(241,237,226,.75)', 1.3, 'charcoal', true);
      T.bCurve(G.wing[0].pts, 'rgba(241,237,226,.7)', 1.3, 'charcoal', true);
      T.bCurve(G.pouch[0].pts, 'rgba(241,237,226,.62)', 1.2, 'charcoal', true);
      // 尘土凿点
      for (let i = 0; i < 7; i++) {
        const dx = T.mod(lt * 120 + i * 26, 160);
        p.noStroke(); p.fill('rgba(232,228,216,' + (0.5 * (1 - dx / 160)).toFixed(2) + ')');
        p.ellipse(pose.x - 150 - dx, pose.y - 10 - (i % 3) * 8, 8 + (i % 2) * 5, 6);
      }
    },
    over(ctx, lt, u, gt) {
      // 汉隶风题字与朱印
      T.vtext(ctx, '白鹈鹕骑行图', 1196, 86, 26, 'rgba(236,231,219,.92)', 1.28, { font: T.FONT_SERIF, weight: 700 });
      ctx.save();
      ctx.fillStyle = '#ad2a20'; T.rr(ctx, 1156, 248, 80, 80, 5); ctx.fill();
      ctx.strokeStyle = 'rgba(255,235,220,.35)'; ctx.lineWidth = 2; T.rr(ctx, 1161, 253, 70, 70, 3); ctx.stroke();
      T.text(ctx, '白', 1212, 282, 27, '#f8e9d6', { align: 'center', font: T.FONT_SERIF, weight: 700 });
      T.text(ctx, '鹈', 1178, 282, 27, '#f8e9d6', { align: 'center', font: T.FONT_SERIF, weight: 700 });
      T.text(ctx, '鹕', 1212, 312, 27, '#f8e9d6', { align: 'center', font: T.FONT_SERIF, weight: 700 });
      T.text(ctx, '印', 1178, 312, 27, '#f8e9d6', { align: 'center', font: T.FONT_SERIF, weight: 700 });
      ctx.restore();
    },
  });
})();
