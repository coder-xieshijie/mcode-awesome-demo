/* 第六幕到第十幕：敦煌壁画、宋代山水、文艺复兴手稿、浮世绘、印象派 */
(function () {
  const T = window.T;

  // ---------- 06 敦煌壁画 ----------
  function apsara(p, x, y, s, flip, lt, cols) {
    const ink = '#4a2418';
    p.push(); p.translate(x, y + Math.sin(lt * 2.2 + x * 0.01) * 5); p.scale(flip ? -s : s, s);
    const wave = (i) => Math.sin(lt * 3 + i * 0.8) * 6;
    const rib = (pts, w, col) => T.fillPoly(p, T.ribbon(T.smoothOpen(pts, 5), w, w * 0.3), col, ink, 1.6);
    rib([[-8, 4], [-56, -14 + wave(1)], [-104, 6], [-146 + wave(2), -8], [-186, 16]], 13, cols[1]);
    rib([[-10, 14], [-52, 26], [-96, 48 + wave(3)], [-138, 38], [-174, 58]], 10, cols[0]);
    const bodyC = T.smoothOpen([[0, 0], [-26, 14], [-56, 34], [-90, 42 + wave(4)]], 4);
    T.fillPoly(p, T.ribbon(bodyC, 26, 7), cols[2], ink, 1.8);
    T.fillPoly(p, T.ribbon(T.smoothOpen([[-30, 24], [-62, 46 + wave(5)], [-98, 56], [-120, 72 + wave(6)]], 4), 16, 4), cols[0], ink, 1.6);
    const arm = T.smoothOpen([[2, 6], [24, -6 + wave(7)], [46, -18]], 4);
    T.fillPoly(p, T.ribbon(arm, 9, 5), cols[3], ink, 1.5);
    const arm2 = T.smoothOpen([[0, 10], [18, 22], [40, 20 + wave(8)]], 4);
    T.fillPoly(p, T.ribbon(arm2, 8, 5), cols[3], ink, 1.5);
    T.circle(p, 4, -8, 13, cols[3], ink, 2.2);
    T.circle(p, -4, -22, 6, '#2a1d19', ink, 1.5);
    T.circle(p, 10, -6, 1.8, ink);
    T.circle(p, 4, -8, 16, null, '#d39a3e', 2);
    p.pop();
  }

  function lotus(p, x, y, s, color, lt) {
    p.push(); p.translate(x, y); p.scale(s, s);
    p.rotate(Math.sin(lt * 2 + x * 0.03) * 0.05);
    p.noFill(); p.stroke('#2c5c4c'); p.strokeWeight(4); p.line(0, 12, 0, 62);
    for (let i = -2; i <= 2; i++) {
      p.push(); p.translate(0, 10); p.rotate(i * 0.42); p.noStroke(); p.fill(i % 2 ? color : T.shade(color, 0.25)); p.ellipse(0, -22, 16, 42); p.pop();
    }
    p.noStroke(); p.fill('#d9a23c'); p.ellipse(0, 12, 20, 10);
    p.pop();
  }

  T.scene({
    id: 6, key: 'dunhuang', zh: '敦煌壁画', en: 'DUNHUANG MURAL', era: '约公元 700 年',
    draw(p, lt, u, gt) {
      const r = T.rng(606);
      p.background('#9c4933');
      for (let i = 0; i < 64; i++) {
        p.noStroke(); p.fill(T.rgba(T.pick(['#873c28', '#b25c42', '#c78662', '#7c3524', '#a8563d', '#d09a72'], r()), 0.16 + r() * 0.18));
        p.ellipse(r() * 1280, r() * 720, 70 + r() * 240, 50 + r() * 150);
      }
      for (let i = 0; i < 220; i++) { p.noStroke(); p.fill(T.rgba(r() < 0.5 ? '#5e2a1c' : '#e0b68c', 0.08 + r() * 0.14)); p.ellipse(r() * 1280, r() * 720, 1.5 + r() * 5, 1.5 + r() * 5); }
      for (let i = 0; i < 12; i++) {
        const x = r() * 1280, y = r() * 720;
        p.fill(T.rgba('#d9b48c', 0.35)); p.ellipse(x, y, 20 + r() * 60, 12 + r() * 30);
        p.fill(T.rgba('#6e3020', 0.3)); p.ellipse(x + 8, y + 6, 14 + r() * 30, 8 + r() * 16);
      }
      for (let i = 0; i < 7; i++) {
        const x = r() * 1280;
        T.bLine(x, 0, x + (r() - 0.5) * 80, 200 + r() * 300, 'rgba(58,26,16,.32)', 0.8, '2H');
      }
      for (const band of [[0, 46], [674, 46]]) {
        p.noStroke(); p.fill('#7c3524'); p.rect(0, band[0], 1280, band[1]);
        p.fill('#d5a23e'); p.rect(0, band[0], 1280, 4); p.rect(0, band[0] + 42, 1280, 4);
        for (let i = 0; i < 26; i++) {
          const x = 26 + i * 50, y = band[0] + 23;
          p.noStroke(); p.fill(i % 2 ? '#3b8a80' : '#e8d6ad'); p.ellipse(x, y, 26, 22);
          p.fill(i % 2 ? '#e8d6ad' : '#c45a3a'); p.ellipse(x, y, 11, 10);
        }
      }
      for (const m of [[160, 560, 380, 150, '#4f7d78'], [1100, 560, 420, 170, '#5c8a80'], [330, 580, 280, 100, '#c99a4c'], [980, 590, 300, 110, '#c99a4c']]) {
        T.fillPoly(p, T.smoothOpen([[m[0] - m[2] / 2, m[1]], [m[0] - m[2] * 0.28, m[1] - m[3] * 0.7], [m[0] - m[2] * 0.05, m[1] - m[3]], [m[0] + m[2] * 0.2, m[1] - m[3] * 0.62], [m[0] + m[2] / 2, m[1]]], 4), T.rgba(m[4], 0.6), 'rgba(60,28,18,.45)', 2);
      }
      // 大背光（火焰纹圆光）
      const hx = 600, hy = 430;
      for (let ring = 0; ring < 6; ring++) {
        const rad = 330 - ring * 44;
        const col = ['#2f7a74', '#e0b24e', '#e9d7ad', '#a8432c', '#3d8a80', '#e6c35c'][ring];
        p.noFill(); p.stroke(col); p.strokeWeight(ring === 0 ? 20 : 12);
        p.ellipse(hx, hy, rad * 2, rad * 2);
      }
      for (let i = 0; i < 36; i++) {
        const a = i / 36 * Math.PI * 2, w = 0.055;
        const r0 = 330, r1 = 356 + (i % 2) * 14 + Math.sin(lt * 2 + i) * 3;
        p.noStroke(); p.fill(i % 3 === 0 ? '#e6c35c' : i % 3 === 1 ? '#bf4d2e' : '#3d8a80');
        T.poly(p, [[hx + Math.cos(a - w) * r0, hy + Math.sin(a - w) * r0], [hx + Math.cos(a) * r1, hy + Math.sin(a) * r1], [hx + Math.cos(a + w) * r0, hy + Math.sin(a + w) * r0]], true);
      }
      const cloud = (x, y, s, col) => {
        p.push(); p.translate(x, y); p.scale(s, s);
        T.fillPoly(p, T.smoothOpen([[-70, 10], [-46, -14], [-18, -8], [-6, -26], [24, -22], [34, -4], [66, -6], [82, 12], [40, 22], [-30, 24]], 4), col, 'rgba(60,28,18,.45)', 2);
        p.noFill(); p.stroke('rgba(74,36,24,.7)'); p.strokeWeight(2.4);
        T.poly(p, T.smoothOpen([[-34, 6], [-20, -2], [-10, 8], [2, 0], [16, 8]], 4), false);
        p.pop();
      };
      cloud(210 + Math.sin(lt * 1.5) * 8, 300, 1.0, '#e8d6ad');
      cloud(1050 + Math.cos(lt * 1.4) * 8, 330, 1.1, '#3b8a80');
      cloud(480, 172, 0.72, '#e8d6ad');
      cloud(840, 150, 0.8, '#d9a23c');
      apsara(p, 190, 170, 1.0, false, lt, ['#3b8a80', '#e8d6ad', '#e0b24e', '#f0d9b6']);
      apsara(p, 1080, 170, 0.92, true, lt + 1, ['#c45a3a', '#e8d6ad', '#3b8a80', '#f0d9b6']);
      // 莲池
      p.noStroke(); p.fill('#3b7a78'); p.rect(0, 646, 1280, 34);
      p.fill('rgba(232,214,173,.35)'); p.rect(0, 646, 1280, 5);
      for (let i = 0; i < 8; i++) {
        const x = T.mod(i * 170 + lt * 22, 1400) - 60;
        p.noStroke(); p.fill('#2c6b62'); p.ellipse(x, 668 + (i % 2) * 8, 86, 20);
      }
      lotus(p, 120, 606, 0.95, '#e8b7a8', lt); lotus(p, 300, 620, 0.72, '#f0d9c0', lt);
      lotus(p, 1040, 610, 0.92, '#e8b7a8', lt); lotus(p, 1190, 626, 0.7, '#f0d9c0', lt);
      // 鹈鹕
      const pose = T.poseAt(gt, { x: 600, y: 618, s: 1.66 });
      const rig = T.rig(pose);
      const ink = '#4a2418';
      const hd = rig.anchors.head;
      p.noStroke(); p.fill('#e6c35c'); p.ellipse(hd[0] - 6, hd[1], 126, 126);
      p.noFill(); p.stroke('#3d8a80'); p.strokeWeight(6); p.ellipse(hd[0] - 6, hd[1], 138, 138);
      p.stroke('#a8432c'); p.strokeWeight(3); p.ellipse(hd[0] - 6, hd[1], 150, 150);
      const spec = {
        _default: { fill: '#f0e3c4', stroke: ink, sw: 3.2 },
        'body.body': { fill: '#f0e3c4', stroke: ink, sw: 3.4 },
        'tail.feather': { fill: '#e6d4ac', stroke: ink, sw: 3.2 },
        'neck.neck': { fill: '#f0e3c4', stroke: ink, sw: 3.2 },
        'head.skull': { fill: '#f0e3c4', stroke: ink, sw: 3.2 },
        'head.crest': { fill: '#e6d4ac', stroke: ink, sw: 3 },
        'eye.ring': { fill: '#e0b24e', stroke: ink, sw: 2.2 },
        'eye.ball': { fill: '#2a1a12', stroke: null, sw: 0 },
        'eye.glint': { fill: '#f0e3c4', stroke: null, sw: 0 },
        'pouch.pouch': { fill: '#dc9a3c', stroke: ink, sw: 3.2 },
        'beak.upper': { fill: '#c9602e', stroke: ink, sw: 3.2 },
        'beak.line': { fill: null, stroke: '#7c3418', sw: 2.2 },
        'wing.wing': { fill: '#3d8a76', stroke: ink, sw: 3.4 },
        'wing.feather': { fill: null, stroke: '#e6c15a', sw: 2.6 },
        'legFar.thigh': { fill: '#a04a28', stroke: ink, sw: 2.8 },
        'legFar.shin': { fill: '#a04a28', stroke: ink, sw: 2.6 },
        'legFar.foot': { fill: '#b55a2c', stroke: ink, sw: 2.6 },
        'legNear.thigh': { fill: '#bc5e2c', stroke: ink, sw: 2.8 },
        'legNear.shin': { fill: '#bc5e2c', stroke: ink, sw: 2.6 },
        'legNear.foot': { fill: '#c9602e', stroke: ink, sw: 2.6 },
        'wheelRear.tire': { fill: null, stroke: '#2c2019', sw: 6 },
        'wheelRear.rim': { fill: null, stroke: '#d39a3e', sw: 3 },
        'wheelRear.spoke': { fill: null, stroke: '#b9812f', sw: 2.2 },
        'wheelRear.hub': { fill: '#e6c15a', stroke: ink, sw: 2.4 },
        'wheelFront.tire': { fill: null, stroke: '#2c2019', sw: 6 },
        'wheelFront.rim': { fill: null, stroke: '#d39a3e', sw: 3 },
        'wheelFront.spoke': { fill: null, stroke: '#b9812f', sw: 2.2 },
        'wheelFront.hub': { fill: '#e6c15a', stroke: ink, sw: 2.4 },
        'frame.tube': { fill: null, stroke: '#7a3b22', sw: 6.5 },
        'frame.saddle': { fill: '#5c2c1a', stroke: ink, sw: 2.6 },
        'crank.ring': { fill: null, stroke: '#7a3b22', sw: 3.2 },
        'crank.arm': { fill: null, stroke: '#4a2418', sw: 3.6 },
        'crank.pedal': { fill: '#e0b24e', stroke: ink, sw: 2.2 },
        'handlebar.bar': { fill: null, stroke: '#4a2418', sw: 5 },
        'scarf.ribbon': { fill: '#4fa99a', stroke: ink, sw: 2.8 },
        'scarf.knot': { fill: '#4fa99a', stroke: ink, sw: 2.8 },
      };
      const nb = rig.anchors.neckBase;
      for (const q of [[-170, -120, 26, '#e6c15a'], [-150, 60, 22, '#4fa99a']]) {
        const pts = [];
        for (let i = 0; i <= 9; i++) pts.push([nb[0] - i * 22, nb[1] - 8 + q[1] * 0.12 * i + Math.sin(lt * 5 - i * 0.7 + q[0]) * (5 + i * 1.6) + q[0] * 0.04 * i]);
        T.fillPoly(p, T.ribbon(pts, q[2], 5), T.rgba(q[3], 0.9), ink, 2.2);
      }
      p.noStroke(); p.fill('rgba(50,24,14,.22)'); p.ellipse(pose.x + 6, pose.y + 4, 330, 20);
      T.paint(p, rig, spec);
      T.bCurve(T.smoothOpen([[nb[0] - 10, nb[1] - 24], [nb[0] - 40, nb[1] - 46], [nb[0] - 82, nb[1] - 38]], 4), 'rgba(232,193,90,.85)', 1.0, 'pastel');
      T.bCurve(T.smoothOpen([[nb[0] - 18, nb[1] + 18], [nb[0] - 56, nb[1] + 34], [nb[0] - 96, nb[1] + 22]], 4), 'rgba(79,169,154,.85)', 1.0, 'pastel');
      T.bCircle(hd[0] - 6, hd[1], 63, 'rgba(217,162,62,.6)', 1.0, 'pastel', 20);
    },
  });

  // ---------- 07 宋代山水 ----------
  function ridge(cx, baseY, w, h, seed, bumps = 5) {
    const r = T.rng(seed), pts = [[cx - w / 2, baseY]];
    const n = bumps * 2 + 2;
    for (let i = 0; i <= n; i++) {
      const t = i / n, x = cx - w / 2 + w * t;
      const env = Math.pow(Math.sin(t * Math.PI), 0.8);
      const jitter = 0.45 + 0.55 * r();
      pts.push([x, baseY - h * env * jitter]);
    }
    pts.push([cx + w / 2, baseY]);
    return pts;
  }
  function pineTree(p, x, y, s, lt) {
    const sway = Math.sin(lt * 1.4) * 2.5;
    const trunk = T.smoothOpen([[x, y], [x - 14 * s, y - 70 * s], [x + 8 * s + sway * 0.3, y - 140 * s], [x - 10 * s + sway, y - 205 * s], [x + 6 * s + sway, y - 265 * s]], 5);
    T.bCurve(trunk, 'rgba(38,34,28,.92)', 1.9, 'charcoal');
    T.bCurve(trunk.map((q) => [q[0] + 5 * s, q[1]]), 'rgba(60,54,44,.5)', 0.8, 'charcoal');
    const branches = [[0.35, -110], [0.52, 95], [0.68, -85], [0.82, 70], [0.95, 28]];
    for (const [f, dx] of branches) {
      const bx = x + (f < 0.9 ? 0 : 4 * s), by = y - 265 * s * f;
      const ex = bx + dx * s, ey = by - 14 * s + Math.sin(f * 6) * 6;
      T.bCurve(T.smoothOpen([[bx, by], [(bx + ex) / 2 + 6, (by + ey) / 2 - 10], [ex, ey]], 3), 'rgba(38,34,28,.88)', 1.2, 'charcoal');
      for (let i = 0; i < 7; i++) {
        const a = -Math.PI * (0.15 + i / 6 * 0.7) + (dx > 0 ? 0 : Math.PI);
        const nx = ex + Math.cos(a) * 20 * s, ny = ey + Math.sin(a) * 20 * s;
        T.bLine(ex, ey, nx, ny, 'rgba(34,46,36,.8)', 1.0, 'charcoal');
        T.bLine(ex, ey, ex + Math.cos(a + 0.25) * 16 * s, ey + Math.sin(a + 0.25) * 16 * s, 'rgba(34,46,36,.7)', 0.8, 'charcoal');
      }
      for (let i = 0; i < 5; i++) T.bLine(ex - 10 * s, ey + 2 - i * 2, ex + 12 * s, ey - 8 - i * 2, 'rgba(30,44,34,.55)', 0.8, 'pastel');
    }
  }

  T.scene({
    id: 7, key: 'song', zh: '宋代山水', en: 'SONG LANDSCAPE', era: '约公元 1100 年',
    draw(p, lt, u, gt) {
      const r = T.rng(707);
      p.background('#d6c5a0');
      for (let i = 0; i < 7; i++) { p.noStroke(); p.fill(T.rgba(i % 2 ? '#cbb98f' : '#e0d1af', 0.4)); p.rect(0, i * 104, 1280, 104); }
      for (let i = 0; i < 160; i++) { p.noStroke(); p.fill(T.rgba(r() < 0.5 ? '#8f7c5a' : '#f0e4c8', 0.08 + r() * 0.1)); p.ellipse(r() * 1280, r() * 720, 2 + r() * 4, 2 + r() * 4); }
      const layers = [
        { cx: 300, base: 420, w: 520, h: 190, seed: 71, col: 'rgba(54,54,48,.20)', n: 4 },
        { cx: 980, base: 430, w: 620, h: 215, seed: 72, col: 'rgba(54,54,48,.22)', n: 5 },
        { cx: 640, base: 470, w: 460, h: 150, seed: 73, col: 'rgba(48,48,42,.16)', n: 3 },
        { cx: 170, base: 500, w: 420, h: 230, seed: 74, col: 'rgba(40,40,34,.42)', n: 4 },
        { cx: 1120, base: 520, w: 480, h: 260, seed: 75, col: 'rgba(38,38,32,.5)', n: 4 },
      ];
      for (const l of layers) {
        const pts = ridge(l.cx, l.base, l.w, l.h, l.seed, l.n);
        p.noStroke(); p.fill(l.col);
        T.poly(p, T.smoothOpen(pts, 3), true);
        T.bCurve(T.smoothOpen(pts.slice(0, Math.ceil(pts.length * 0.72)), 3), 'rgba(36,36,30,.55)', 1.3, 'charcoal');
        const rr = T.rng(l.seed + 5);
        for (let i = 0; i < 8; i++) {
          const x = l.cx - l.w * 0.3 + rr() * l.w * 0.55, y = l.base - l.h * (0.25 + rr() * 0.5);
          const len = 22 + rr() * 34;
          T.bLine(x, y, x - 10 - rr() * 10, y + len, 'rgba(34,34,28,' + (0.2 + rr() * 0.25).toFixed(2) + ')', 0.9, 'HB');
        }
      }
      for (let i = 0; i < 4; i++) {
        const y = 398 + i * 34, off = Math.sin(lt * 0.9 + i * 1.3) * 18;
        p.noStroke(); p.fill('rgba(222,208,178,.62)');
        p.ellipse(260 + i * 280 + off, y, 520, 56);
      }
      T.bCurve(T.smoothOpen([[0, 436], [300, 428], [620, 442], [900, 430], [1280, 440]], 4), 'rgba(230,218,190,.85)', 2.2, 'pastel');
      p.noStroke(); p.fill('rgba(190,178,150,.5)'); p.rect(0, 510, 1280, 210);
      for (let i = 0; i < 14; i++) {
        const y = 528 + i * 12, off = T.mod(lt * 18 + i * 20, 90);
        T.bCurve(T.smoothOpen([[40 + off, y], [330 + off, y - 3], [640 + off, y + 2], [950 + off, y - 2], [1240, y]], 4), 'rgba(52,56,54,' + (0.14 + (i % 3) * 0.06).toFixed(2) + ')', 0.8, 'HB');
      }
      // 小舟
      const bx = 360 + Math.sin(lt * 0.8) * 8, by = 566;
      T.fillPoly(p, T.smoothOpen([[bx - 54, by], [bx - 30, by + 12], [bx + 28, by + 12], [bx + 58, by - 2], [bx + 36, by + 2], [bx - 34, by + 2]], 4), 'rgba(48,46,40,.82)', 'rgba(30,28,24,.8)', 1.6);
      T.bCurve(T.smoothOpen([[bx - 10, by - 2], [bx - 12, by - 20], [bx - 4, by - 28]], 3), 'rgba(36,34,28,.9)', 1.6, 'charcoal');
      p.noStroke(); p.fill('rgba(40,38,32,.9)'); p.ellipse(bx - 12, by - 32, 8, 8);
      T.bLine(bx + 8, by, bx + 44, by - 34, 'rgba(36,34,28,.85)', 1.1, 'charcoal');
      // 近岸、松与亭
      p.noStroke(); p.fill('rgba(100,92,74,.5)');
      T.poly(p, T.smoothOpen([[860, 660], [960, 590], [1090, 584], [1200, 606], [1280, 590], [1280, 720], [800, 720]], 4), true);
      T.bCurve(T.smoothOpen([[850, 664], [950, 608], [1080, 600], [1190, 620], [1276, 604]], 4), 'rgba(30,28,24,.8)', 1.6, 'charcoal');
      pineTree(p, 1104, 612, 0.92, lt);
      const px = 150, py = 604;
      p.noStroke(); p.fill('rgba(90,82,66,.42)');
      T.poly(p, T.smoothOpen([[60, 656], [100, 604], [190, 606], [240, 664], [150, 678]], 4), true);
      T.fillPoly(p, [[px - 56, py - 74], [px - 36, py - 96], [px + 36, py - 96], [px + 58, py - 74], [px + 44, py - 78], [px - 42, py - 78]], 'rgba(40,36,30,.9)');
      T.fillPoly(p, [[px - 28, py - 96], [px, py - 116], [px + 28, py - 96]], 'rgba(40,36,30,.9)');
      p.stroke('rgba(36,32,26,.88)'); p.strokeWeight(3.2);
      for (const dx of [-38, -12, 14, 38]) p.line(px + dx, py - 74, px + dx, py - 8);
      p.line(px - 46, py - 70, px + 46, py - 70);
      // 鹈鹕
      const pose = T.poseAt(gt, { x: 596, y: 628, s: 1.64 });
      const rig = T.rig(pose);
      const ink = '#2b2a24';
      const spec = {
        _default: { fill: '#e6d8b8', stroke: ink, sw: 2.8 },
        'body.body': { fill: '#ece0c4', stroke: ink, sw: 3.0 },
        'tail.feather': { fill: '#d9ccae', stroke: ink, sw: 2.8 },
        'neck.neck': { fill: '#ece0c4', stroke: ink, sw: 2.8 },
        'head.skull': { fill: '#ece0c4', stroke: ink, sw: 2.8 },
        'head.crest': { fill: '#d9ccae', stroke: ink, sw: 2.6 },
        'eye.ring': { fill: '#d9b982', stroke: ink, sw: 2 },
        'eye.ball': { fill: '#22201c', stroke: null, sw: 0 },
        'eye.glint': { fill: '#ece0c4', stroke: null, sw: 0 },
        'pouch.pouch': { fill: '#d4b47c', stroke: ink, sw: 2.8 },
        'beak.upper': { fill: '#cfa869', stroke: ink, sw: 2.8 },
        'beak.line': { fill: null, stroke: '#5a4a30', sw: 2 },
        'wing.wing': { fill: '#b7ac93', stroke: ink, sw: 2.8 },
        'wing.feather': { fill: null, stroke: '#3a372f', sw: 2 },
        'legFar.thigh': { fill: '#b7a17d', stroke: ink, sw: 2.4 },
        'legFar.shin': { fill: '#b7a17d', stroke: ink, sw: 2.2 },
        'legFar.foot': { fill: '#c4ae88', stroke: ink, sw: 2.2 },
        'legNear.thigh': { fill: '#c9b48e', stroke: ink, sw: 2.4 },
        'legNear.shin': { fill: '#c9b48e', stroke: ink, sw: 2.2 },
        'legNear.foot': { fill: '#d4c09a', stroke: ink, sw: 2.2 },
        'wheelRear.tire': { fill: null, stroke: '#25231f', sw: 5.5 },
        'wheelRear.rim': { fill: null, stroke: '#5a564c', sw: 2 },
        'wheelRear.spoke': { fill: null, stroke: '#5a564c', sw: 1.5 },
        'wheelRear.hub': { fill: '#3a372f', stroke: ink, sw: 1.8 },
        'wheelFront.tire': { fill: null, stroke: '#25231f', sw: 5.5 },
        'wheelFront.rim': { fill: null, stroke: '#5a564c', sw: 2 },
        'wheelFront.spoke': { fill: null, stroke: '#5a564c', sw: 1.5 },
        'wheelFront.hub': { fill: '#3a372f', stroke: ink, sw: 1.8 },
        'frame.tube': { fill: null, stroke: '#33302a', sw: 5.2 },
        'frame.saddle': { fill: '#4a4236', stroke: ink, sw: 2.2 },
        'crank.ring': { fill: null, stroke: '#3a372f', sw: 2.8 },
        'crank.arm': { fill: null, stroke: '#33302a', sw: 3.2 },
        'crank.pedal': { fill: '#4a4236', stroke: ink, sw: 2 },
        'handlebar.bar': { fill: null, stroke: '#33302a', sw: 4.4 },
        'scarf.ribbon': { fill: '#b25a40', stroke: ink, sw: 2.4 },
        'scarf.knot': { fill: '#b25a40', stroke: ink, sw: 2.4 },
      };
      p.noStroke(); p.fill('rgba(40,36,28,.16)'); p.ellipse(pose.x + 6, pose.y + 4, 320, 18);
      T.paint(p, rig, spec);
      const G = rig.groups;
      T.bCurve(G.body[0].pts, 'rgba(30,28,22,.72)', 1.2, 'charcoal', true);
      T.bCurve(G.pouch[0].pts, 'rgba(30,28,22,.65)', 1.1, 'charcoal', true);
      T.bCurve(G.wing[0].pts, 'rgba(30,28,22,.6)', 1.0, 'charcoal', true);
      T.bCurve(G.wing.filter((q) => q.sub === 'feather')[0].pts, 'rgba(30,28,22,.7)', 1.0, 'charcoal');
      for (const wk of ['wheelRear', 'wheelFront']) {
        const wp = rig.anchors[wk];
        T.bCircle(wp[0], wp[1], 36 * pose.s, 'rgba(30,28,22,.75)', 1.3, 'charcoal', 24);
      }
      T.bCurve(T.smoothOpen([[rig.anchors.body[0] - 40, rig.anchors.body[1] - 10], [rig.anchors.body[0] - 10, rig.anchors.body[1] + 24], [rig.anchors.body[0] + 30, rig.anchors.body[1] + 18]], 4), 'rgba(70,68,58,.35)', 1.4, 'pastel');
    },
    over(ctx, lt, u, gt) {
      const a = T.step(lt, 0.25, 0.7);
      ctx.save(); ctx.globalAlpha = a;
      T.vtext(ctx, '一騎白雲過千山', 1216, 84, 25, 'rgba(34,31,26,.9)', 1.22, { font: T.FONT_SERIF, weight: 600 });
      T.vtext(ctx, '煙波深處是畫圖', 1178, 110, 25, 'rgba(34,31,26,.86)', 1.22, { font: T.FONT_SERIF, weight: 600 });
      T.vtext(ctx, '丙午冬月', 1178, 356, 14, 'rgba(34,31,26,.72)', 1.15, { font: T.FONT_SERIF });
      ctx.fillStyle = '#a8322a'; T.rr(ctx, 1164, 424, 28, 46, 3); ctx.fill();
      T.text(ctx, '鹈', 1178, 444, 19, '#f3e6d4', { align: 'center', font: T.FONT_SERIF, weight: 700 });
      T.text(ctx, '鹕', 1178, 464, 19, '#f3e6d4', { align: 'center', font: T.FONT_SERIF, weight: 700 });
      ctx.restore();
    },
  });

  // ---------- 08 文艺复兴手稿 ----------
  function hatchPoly(p, poly, color, seed, gap, angle, len) {
    const bb = T.bbox(poly), r = T.rng(seed);
    const c = Math.cos(angle), s = Math.sin(angle);
    const diag = bb.w + bb.h;
    for (let d = -diag; d < diag; d += gap) {
      let run = null;
      for (let t = -diag; t < diag; t += 4) {
        const x = bb.cx + d * c - t * s, y = bb.cy + d * s + t * c;
        const inside = x > bb.x0 && x < bb.x1 && y > bb.y0 && y < bb.y1 && T.pointInPoly(x, y, poly);
        if (inside && run == null) run = t;
        if (!inside && run != null) {
          const t0 = run, t1 = t - 4;
          if (t1 - t0 > 6) {
            const segs = Math.max(1, Math.round((t1 - t0) / len));
            let tt = t0 + r() * len * 0.3;
            for (let k = 0; k < segs && tt < t1; k++) {
              const te = Math.min(t1, tt + len * (0.6 + r() * 0.35));
              const x0 = bb.cx + d * c - tt * s, y0 = bb.cy + d * s + tt * c;
              const x1 = bb.cx + d * c - te * s, y1 = bb.cy + d * s + te * c;
              p.stroke(color); p.strokeWeight(1.2 + r() * 0.5); p.line(x0, y0, x1, y1);
              tt = te + 3 + r() * 4;
            }
          }
          run = null;
        }
      }
    }
  }

  T.scene({
    id: 8, key: 'renaissance', zh: '文艺复兴手稿', en: 'RENAISSANCE NOTEBOOK', era: '约公元 1490 年',
    draw(p, lt, u, gt) {
      const r = T.rng(808);
      p.background('#d8c39a');
      for (let i = 0; i < 26; i++) { p.noStroke(); p.fill(T.rgba(r() < 0.6 ? '#c2a878' : '#b39060', 0.16 + r() * 0.14)); p.ellipse(r() * 1280, r() * 720, 80 + r() * 240, 50 + r() * 150); }
      for (let i = 0; i < 150; i++) { p.noStroke(); p.fill(T.rgba('#8a6a3c', 0.08 + r() * 0.14)); p.ellipse(r() * 1280, r() * 720, 1.5 + r() * 4, 1.5 + r() * 4); }
      p.noStroke(); p.fill('rgba(90,64,34,.16)'); p.rect(0, 0, 1280, 34); p.rect(0, 686, 1280, 34); p.rect(0, 0, 36, 720); p.rect(1244, 0, 36, 720);
      const sep = '#4b3520';
      const vp = [760, 392];
      p.stroke('rgba(75,53,32,.34)'); p.strokeWeight(1.3);
      for (let i = -7; i <= 7; i++) p.line(vp[0], vp[1], 760 + i * 190, 700);
      let y = 392, stepY = 12;
      while (y < 700) { y += stepY; stepY *= 1.32; p.line(0, y, 1280, y); }
      for (const side of [-1, 1]) {
        for (let k = 0; k < 3; k++) {
          const depth = 0.36 + k * 0.27;
          const px = side < 0 ? T.lerp(690, 40, depth) : T.lerp(830, 1240, depth);
          const colW = T.lerp(12, 64, depth), top = T.lerp(316, 110, depth), bot = T.lerp(470, 700, depth);
          p.noStroke(); p.fill('rgba(216,195,154,.75)'); p.rect(px - colW / 2, top, colW, bot - top);
          p.noFill(); p.stroke('rgba(75,53,32,.62)'); p.strokeWeight(T.lerp(1.2, 2.6, depth));
          p.rect(px - colW / 2, top, colW, bot - top);
          p.line(px - colW / 2 - 6 * depth, top + 12 * depth, px + colW / 2 + 6 * depth, top + 12 * depth);
          p.line(px - colW / 2 - 6 * depth, bot - 8 * depth, px + colW / 2 + 6 * depth, bot - 8 * depth);
          if (k < 2) {
            const nx = side < 0 ? T.lerp(690, 40, depth + 0.27) : T.lerp(830, 1240, depth + 0.27);
            const ntop = T.lerp(316, 110, depth + 0.27);
            p.stroke('rgba(75,53,32,.5)'); p.strokeWeight(T.lerp(1.4, 2.4, depth));
            T.poly(p, T.arc(p, (px + nx) / 2, top, Math.abs(nx - px) / 2, Math.PI, Math.PI * 2, 16), false);
          }
        }
      }
      // 几何研究
      p.noFill(); p.stroke('rgba(75,53,32,.66)'); p.strokeWeight(2);
      const gx = 210, gy = 200, gr = 104;
      p.ellipse(gx, gy, gr * 2, gr * 2);
      p.rect(gx - gr, gy - gr, gr * 2, gr * 2);
      p.stroke('rgba(160,74,50,.55)'); p.strokeWeight(1.6);
      p.line(gx - gr - 20, gy, gx + gr + 20, gy); p.line(gx, gy - gr - 24, gx, gy + gr + 24);
      T.poly(p, T.circlePts(gx, gy, gr, 6, 0.3), true); T.poly(p, T.circlePts(gx, gy, gr, 3, -0.5), true);
      p.stroke('rgba(75,53,32,.4)'); p.strokeWeight(1.2);
      for (const a of [-1, 1]) for (const b of [-1, 1]) p.line(gx + a * gr, gy + b * gr, gx - a * gr * 0.5, gy - b * gr * 0.5);
      p.stroke('rgba(75,53,32,.55)'); p.strokeWeight(1.8);
      const hx = 1030, hy = 220;
      T.poly(p, T.circlePts(hx, hy, 56, 8, 0.39), true);
      T.poly(p, T.circlePts(hx, hy, 44, 8, 0.39), true);
      for (let i = 0; i < 8; i++) { const a = 0.39 + i * Math.PI / 4; p.line(hx + Math.cos(a) * 56, hy + Math.sin(a) * 56, hx + Math.cos(a) * 44, hy + Math.sin(a) * 44); }
      T.poly(p, T.circlePts(hx, hy, 30, 4, 0.39 + Math.PI / 4), true);
      p.stroke('rgba(75,53,32,.4)'); p.strokeWeight(1.2);
      p.line(870, 300, 1210, 300); for (let i = 0; i < 5; i++) p.line(870 + i * 85, 292, 870 + i * 85, 308);
      // 鹈鹕
      const pose = T.poseAt(gt, { x: 600, y: 626, s: 1.66 });
      const rig = T.rig(pose);
      p.push(); p.translate(-5, 4);
      const redSpec = {
        'body.body': { fill: null, stroke: 'rgba(160,74,50,.55)', sw: 2.2 }, 'tail.feather': { fill: null, stroke: 'rgba(160,74,50,.5)', sw: 2 },
        'wing.wing': { fill: null, stroke: 'rgba(160,74,50,.5)', sw: 2 }, 'pouch.pouch': { fill: null, stroke: 'rgba(160,74,50,.55)', sw: 2.2 },
        'beak.upper': { fill: null, stroke: 'rgba(160,74,50,.5)', sw: 2 }, 'neck.neck': { fill: null, stroke: 'rgba(160,74,50,.5)', sw: 2 },
        'head.skull': { fill: null, stroke: 'rgba(160,74,50,.5)', sw: 2 },
        'wheelRear.tire': { fill: null, stroke: 'rgba(160,74,50,.5)', sw: 3 }, 'wheelFront.tire': { fill: null, stroke: 'rgba(160,74,50,.5)', sw: 3 },
      };
      T.paint(p, rig, redSpec);
      p.pop();
      const ink = sep;
      const spec = {
        _default: { fill: '#efe2c2', stroke: ink, sw: 2.8 },
        'body.body': { fill: '#efe2c2', stroke: ink, sw: 3.2 },
        'tail.feather': { fill: '#e6d6b2', stroke: ink, sw: 2.8 },
        'neck.neck': { fill: '#efe2c2', stroke: ink, sw: 2.8 },
        'head.skull': { fill: '#efe2c2', stroke: ink, sw: 2.8 },
        'head.crest': { fill: '#e6d6b2', stroke: ink, sw: 2.4 },
        'eye.ring': { fill: null, stroke: ink, sw: 2 },
        'eye.ball': { fill: ink, stroke: null, sw: 0 },
        'eye.glint': { fill: '#efe2c2', stroke: null, sw: 0 },
        'pouch.pouch': { fill: 'rgba(226,192,132,.55)', stroke: ink, sw: 2.8 },
        'beak.upper': { fill: 'rgba(214,170,104,.5)', stroke: ink, sw: 2.8 },
        'beak.line': { fill: null, stroke: '#6b4a2a', sw: 1.8 },
        'wing.wing': { fill: 'rgba(205,186,148,.6)', stroke: ink, sw: 3 },
        'wing.feather': { fill: null, stroke: '#5a4026', sw: 1.8 },
        'legFar.thigh': { fill: 'rgba(190,150,102,.5)', stroke: ink, sw: 2.2 },
        'legFar.shin': { fill: 'rgba(190,150,102,.5)', stroke: ink, sw: 2 },
        'legFar.foot': { fill: 'rgba(200,160,110,.5)', stroke: ink, sw: 2 },
        'legNear.thigh': { fill: 'rgba(205,165,114,.55)', stroke: ink, sw: 2.2 },
        'legNear.shin': { fill: 'rgba(205,165,114,.55)', stroke: ink, sw: 2 },
        'legNear.foot': { fill: 'rgba(214,174,120,.55)', stroke: ink, sw: 2 },
        'wheelRear.tire': { fill: null, stroke: ink, sw: 4.6 },
        'wheelRear.rim': { fill: null, stroke: 'rgba(75,53,32,.7)', sw: 1.6 },
        'wheelRear.spoke': { fill: null, stroke: 'rgba(75,53,32,.7)', sw: 1.4 },
        'wheelRear.hub': { fill: 'rgba(120,92,58,.5)', stroke: ink, sw: 1.6 },
        'wheelFront.tire': { fill: null, stroke: ink, sw: 4.6 },
        'wheelFront.rim': { fill: null, stroke: 'rgba(75,53,32,.7)', sw: 1.6 },
        'wheelFront.spoke': { fill: null, stroke: 'rgba(75,53,32,.7)', sw: 1.4 },
        'wheelFront.hub': { fill: 'rgba(120,92,58,.5)', stroke: ink, sw: 1.6 },
        'frame.tube': { fill: null, stroke: ink, sw: 4.4 },
        'frame.saddle': { fill: 'rgba(120,86,50,.55)', stroke: ink, sw: 2 },
        'crank.ring': { fill: null, stroke: ink, sw: 2.4 },
        'crank.arm': { fill: null, stroke: ink, sw: 2.8 },
        'crank.pedal': { fill: 'rgba(120,86,50,.45)', stroke: ink, sw: 1.8 },
        'handlebar.bar': { fill: null, stroke: ink, sw: 3.8 },
        'scarf.ribbon': { fill: 'rgba(180,84,58,.5)', stroke: ink, sw: 2.2 },
        'scarf.knot': { fill: 'rgba(180,84,58,.5)', stroke: ink, sw: 2.2 },
      };
      p.noStroke(); p.fill('rgba(60,44,26,.14)'); p.ellipse(pose.x + 8, pose.y + 4, 330, 18);
      T.paint(p, rig, spec);
      const G = rig.groups;
      hatchPoly(p, G.wing.find((q) => q.sub === 'wing').pts, 'rgba(75,53,32,.62)', 81, 5.5, -0.55, 22);
      hatchPoly(p, G.pouch[0].pts, 'rgba(75,53,32,.5)', 82, 6, 0.5, 16);
      for (const wk of ['wheelRear', 'wheelFront']) {
        const wp = rig.anchors[wk], R = 36 * pose.s;
        p.stroke('rgba(160,74,50,.5)'); p.strokeWeight(1.4); p.noFill();
        p.ellipse(wp[0], wp[1], R * 2.5, R * 2.5);
        p.line(wp[0] - R * 1.3, wp[1], wp[0] + R * 1.3, wp[1]); p.line(wp[0], wp[1] - R * 1.3, wp[0], wp[1] + R * 1.3);
        p.stroke('rgba(75,53,32,.35)'); p.line(wp[0], wp[1], wp[0] + R * 1.1, wp[1] - R * 0.5);
      }
      for (let i = 0; i < 3; i++) T.bLine(360 + i * 40, pose.y + 8 + i * 5, 820 - i * 30, pose.y + 10 + i * 5, 'rgba(75,53,32,.45)', 0.9, '2H');
      T.bLine(420, pose.y + 26, 850, pose.y + 28, 'rgba(75,53,32,.3)', 0.8, 'HB');
      for (let i = 0; i < 4; i++) T.bLine(880, 636 + i * 13, 1210 - i * 34, 638 + i * 13, 'rgba(75,53,32,.5)', 0.9, '2H');
    },
    over(ctx, lt, u, gt) {
      const a = T.step(lt, 0.2, 0.6);
      ctx.save(); ctx.globalAlpha = a * 0.85;
      ctx.translate(1168, 86); ctx.scale(-1, 1);
      ctx.font = 'italic 17px Georgia, serif'; ctx.fillStyle = '#5a4026'; ctx.textAlign = 'left';
      ctx.fillText('Il pellicano bianco attraversa venti secoli,', 0, 0);
      ctx.fillText('e ogni pittore lo ridisegna con mano nuova.', 0, 24);
      ctx.fillText('Firenze, circa MCCCCLXXXX', 0, 64);
      ctx.restore();
      T.text(ctx, 'Fig. 1', 150, 344, 15, 'rgba(75,53,32,.75)', { font: 'italic 15px Georgia, serif', alpha: a });
      T.text(ctx, 'Fig. 2', 1002, 312, 15, 'rgba(75,53,32,.75)', { font: 'italic 15px Georgia, serif', alpha: a });
      T.text(ctx, 'Proportio · 1 : 1.618', 880, 326, 12, 'rgba(75,53,32,.65)', { font: 'italic 12px Georgia, serif', alpha: a });
    },
  });

  // ---------- 09 浮世绘 ----------
  T.scene({
    id: 9, key: 'ukiyoe', zh: '浮世绘', en: 'UKIYO-E WOODBLOCK', era: '约公元 1831 年',
    draw(p, lt, u, gt) {
      for (let i = 0; i < 44; i++) {
        const t = i / 43;
        const col = t < 0.72 ? T.mix('#163660', '#7ea3b8', Math.pow(t / 0.72, 1.5)) : T.mix('#7ea3b8', '#eadfc2', (t - 0.72) / 0.28);
        p.noStroke(); p.fill(col); p.rect(0, i * 12, 1280, 12.5);
      }
      for (let i = 0; i < 16; i++) { p.noStroke(); p.fill(T.mix('#2f618a', '#10365c', i / 15)); p.rect(0, 528 + i * 12, 1280, 12.5); }
      p.noStroke(); p.fill('#c8402e'); p.ellipse(1000, 148, 92, 92);
      // 富士山
      const fx = 800, fy = 500;
      T.fillPoly(p, T.smoothOpen([[fx - 190, fy], [fx - 70, fy - 110], [fx - 20, fy - 136], [fx + 30, fy - 132], [fx + 80, fy - 104], [fx + 200, fy]], 4), '#3d5c85', '#142033', 2.6);
      T.fillPoly(p, [[fx - 62, fy - 102], [fx - 20, fy - 136], [fx + 30, fy - 132], [fx + 66, fy - 100], [fx + 38, fy - 112], [fx + 18, fy - 96], [fx - 4, fy - 114], [fx - 28, fy - 94], [fx - 44, fy - 110]], '#f3ecdc', '#142033', 2);
      const cloud = (x, y, w, h, col) => {
        p.noStroke(); p.fill(col);
        p.rect(x, y, w, h, h / 2);
        p.rect(x + w * 0.18, y - h * 0.45, w * 0.42, h * 0.9, h * 0.45);
        p.rect(x + w * 0.5, y + h * 0.25, w * 0.34, h * 0.7, h * 0.35);
        p.noFill(); p.stroke('rgba(243,236,220,.75)'); p.strokeWeight(2); p.line(x + 14, y + 2, x + w - 14, y + 2);
      };
      cloud(T.mod(120 - lt * 22, 1500) - 160, 118, 250, 30, '#e7cdb8');
      cloud(T.mod(820 - lt * 15, 1500) - 120, 232, 300, 26, '#dfc6b0');
      cloud(T.mod(420 - lt * 30, 1600) - 140, 318, 210, 22, '#d6bfa9');
      p.noStroke(); p.fill('rgba(24,48,82,.55)'); T.poly(p, T.smoothOpen([[560, 530], [640, 502], [760, 510], [860, 528]], 3), true);
      // 大浪
      const wx = Math.sin(lt * 2.4) * 4;
      const waveBody = T.smoothOpen([[0, 572], [30, 470], [96, 360], [200, 264 + wx], [318, 214 + wx], [398, 232 + wx], [438, 292 + wx], [432, 356], [386, 316 + wx], [330, 296 + wx], [280, 322], [250, 384], [262, 456], [326, 520], [420, 560], [470, 580], [0, 580]], 4);
      p.noStroke(); p.fill('#1b4a72'); T.poly(p, waveBody, true);
      p.fill('rgba(64,124,165,.85)');
      T.poly(p, T.smoothOpen([[20, 548], [70, 430], [156, 332], [260, 262 + wx], [340, 238 + wx], [300, 268 + wx], [218, 322], [150, 420], [112, 520]], 4), true);
      p.fill('rgba(126,169,194,.7)');
      T.poly(p, T.smoothOpen([[60, 528], [120, 418], [214, 332], [290, 290 + wx], [232, 348], [160, 448], [120, 528]], 4), true);
      p.noStroke(); p.fill('#f4eee0');
      for (let i = 0; i < 13; i++) {
        const t = i / 12, x = T.lerp(402, 180, t) + Math.sin(t * 6) * 26, y = T.lerp(262, 228, t) + Math.cos(t * 7) * 14 + wx;
        const rad = 9 + (i % 3) * 4;
        p.ellipse(x, y, rad * 2.2, rad * 2);
        p.ellipse(x + 10, y + 9 + (i % 2) * 5, rad * 1.5, rad * 1.7);
        p.ellipse(x - 6, y - 7, rad * 1.2, rad * 1.1);
      }
      for (let i = 0; i < 16; i++) { const rr2 = T.rng(900 + i), px = 250 + rr2() * 240 + Math.sin(lt * 3 + i) * 8, py = 150 + rr2() * 160; p.ellipse(px, py, 5 + rr2() * 5, 5 + rr2() * 5); }
      p.noFill(); p.stroke('#101b2a'); p.strokeWeight(3);
      T.poly(p, T.smoothOpen([[24, 566], [64, 462], [150, 356], [250, 274 + wx], [342, 226 + wx], [416, 244 + wx], [440, 300 + wx], [424, 344 + wx]], 4), false);
      p.stroke('rgba(244,238,224,.7)'); p.strokeWeight(2.4);
      for (let i = 0; i < 4; i++) T.poly(p, T.smoothOpen([[80 + i * 46, 520 - i * 46], [150 + i * 40, 436 - i * 44], [226 + i * 26, 360 - i * 34 + wx * 0.5], [300 + i * 8, 318 - i * 22 + wx * 0.6]], 4), false);
      for (let i = 0; i < 5; i++) {
        const y = 556 + i * 26, off = T.mod(lt * 26 + i * 40, 120);
        T.bCurve(T.smoothOpen([[460 + off, y], [700 + off, y - 6], [960 + off, y + 2], [1240, y - 2]], 4), 'rgba(228,238,238,.5)', 1.0, 'pastel');
      }
      // 飞鸟
      p.noFill(); p.stroke('#121a26'); p.strokeWeight(2.4);
      for (const b of [[1100, 210, 1.0], [1146, 190, 0.8], [1180, 224, 0.9], [1040, 190, 0.7], [670, 150, 0.8]]) {
        p.beginShape(); p.vertex(b[0] - 15 * b[2], b[1] - 5 * b[2]); p.vertex(b[0], b[1] + 5 * b[2]); p.vertex(b[0] + 16 * b[2], b[1] - 6 * b[2]); p.endShape();
      }
      // 道路
      p.noStroke(); p.fill('#e3d3ad'); p.rect(0, 596, 1280, 124);
      p.fill('#d5c196'); p.rect(0, 596, 1280, 8);
      for (let i = 0; i < 26; i++) { p.stroke('rgba(130,104,64,.28)'); p.strokeWeight(1.6); const x = T.mod(i * 58 - lt * 60, 1340) - 30; p.line(x, 616, x + 26, 616); p.line(x + 12, 650, x + 40, 650); }
      // 鹈鹕
      const pose = T.poseAt(gt, { x: 590, y: 630, s: 1.64 });
      const rig = T.rig(pose);
      const ink = '#141a24';
      const spec = {
        _default: { fill: '#f6f0e3', stroke: ink, sw: 3 },
        'body.body': { fill: '#f6f0e3', stroke: ink, sw: 3.2 },
        'tail.feather': { fill: '#e9e0cd', stroke: ink, sw: 3 },
        'neck.neck': { fill: '#f6f0e3', stroke: ink, sw: 3 },
        'head.skull': { fill: '#f6f0e3', stroke: ink, sw: 3 },
        'head.crest': { fill: '#e9e0cd', stroke: ink, sw: 2.8 },
        'eye.ring': { fill: '#f0c75a', stroke: ink, sw: 2.2 },
        'eye.ball': { fill: ink, stroke: null, sw: 0 },
        'eye.glint': { fill: '#f6f0e3', stroke: null, sw: 0 },
        'pouch.pouch': { fill: '#f0c75a', stroke: ink, sw: 3 },
        'beak.upper': { fill: '#e8a02c', stroke: ink, sw: 3 },
        'beak.line': { fill: null, stroke: '#7a4a10', sw: 2 },
        'wing.wing': { fill: '#4a6f99', stroke: ink, sw: 3.2 },
        'wing.feather': { fill: null, stroke: '#101722', sw: 2.2 },
        'legFar.thigh': { fill: '#b96a24', stroke: ink, sw: 2.6 },
        'legFar.shin': { fill: '#b96a24', stroke: ink, sw: 2.4 },
        'legFar.foot': { fill: '#c97a2c', stroke: ink, sw: 2.4 },
        'legNear.thigh': { fill: '#d07e2c', stroke: ink, sw: 2.6 },
        'legNear.shin': { fill: '#d07e2c', stroke: ink, sw: 2.4 },
        'legNear.foot': { fill: '#e0903a', stroke: ink, sw: 2.4 },
        'wheelRear.tire': { fill: null, stroke: ink, sw: 6.5 },
        'wheelRear.rim': { fill: null, stroke: '#d9c08a', sw: 3 },
        'wheelRear.spoke': { fill: null, stroke: '#2c303a', sw: 2.2 },
        'wheelRear.hub': { fill: '#d9c08a', stroke: ink, sw: 2.4 },
        'wheelFront.tire': { fill: null, stroke: ink, sw: 6.5 },
        'wheelFront.rim': { fill: null, stroke: '#d9c08a', sw: 3 },
        'wheelFront.spoke': { fill: null, stroke: '#2c303a', sw: 2.2 },
        'wheelFront.hub': { fill: '#d9c08a', stroke: ink, sw: 2.4 },
        'frame.tube': { fill: null, stroke: '#8f3a2a', sw: 6.5 },
        'frame.saddle': { fill: '#2a2d36', stroke: ink, sw: 2.4 },
        'crank.ring': { fill: null, stroke: '#2a2d36', sw: 3 },
        'crank.arm': { fill: null, stroke: '#2a2d36', sw: 3.4 },
        'crank.pedal': { fill: '#2a2d36', stroke: ink, sw: 2.2 },
        'handlebar.bar': { fill: null, stroke: '#2a2d36', sw: 5 },
        'scarf.ribbon': { fill: '#c23a2e', stroke: ink, sw: 2.6 },
        'scarf.knot': { fill: '#c23a2e', stroke: ink, sw: 2.6 },
      };
      p.noStroke(); p.fill('rgba(30,24,18,.2)'); p.ellipse(pose.x + 6, pose.y + 4, 330, 18);
      T.paint(p, rig, spec);
      const nb = rig.anchors.neckBase;
      for (let i = 0; i < 6; i++) { p.noStroke(); p.fill('rgba(250,242,226,.9)'); p.ellipse(nb[0] - 18 - i * 15, nb[1] - 6 + Math.sin(gt * 9 - i * 0.75) * (3 + i * 1.7), 4.2, 4.2); }
      T.bCurve(T.smoothOpen([[178, 268 + wx], [230, 232 + wx], [300, 216 + wx], [370, 228 + wx]], 4), 'rgba(244,238,224,.85)', 1.5, 'pastel');
      T.bCurve(T.smoothOpen([[1100, 600], [1130, 598], [1160, 602]], 3), 'rgba(160,130,86,.45)', 0.9, 'HB');
    },
    over(ctx, lt, u, gt) {
      ctx.save(); ctx.globalAlpha = T.step(lt, 0.25, 0.55);
      ctx.fillStyle = '#f1e4c8'; ctx.fillRect(1188, 84, 46, 196);
      ctx.strokeStyle = '#141a24'; ctx.lineWidth = 3; ctx.strokeRect(1188, 84, 46, 196);
      ctx.strokeStyle = '#b0362a'; ctx.lineWidth = 1.5; ctx.strokeRect(1193, 89, 36, 186);
      T.vtext(ctx, '白鹈鹕騎行圖', 1211, 100, 25, '#141a24', 1.16, { font: T.FONT_SERIF, weight: 700 });
      ctx.fillStyle = '#b0362a'; ctx.fillRect(1198, 292, 28, 28);
      T.text(ctx, '画', 1212, 313, 18, '#f1e4c8', { align: 'center', font: T.FONT_SERIF, weight: 700 });
      ctx.restore();
    },
  });

  // ---------- 10 印象派 ----------
  function dab(p, x, y, len, wid, ang, col, alpha) {
    p.push(); p.translate(x, y); p.rotate(ang);
    p.noStroke(); p.fill(col); if (alpha < 1) p.fill(T.rgba(col, alpha));
    p.rect(-len / 2, -wid / 2, len, wid, wid * 0.35);
    p.pop();
  }
  function dabPoly(p, poly, cols, seed, step, len, wid, ang0, jitterA, alpha) {
    const bb = T.bbox(poly), r = T.rng(seed);
    for (let y = bb.y0 - 2; y <= bb.y1 + 2; y += step) {
      for (let x = bb.x0 - 3; x <= bb.x1 + 3; x += step) {
        const jx = x + (r() - 0.5) * step * 1.1, jy = y + (r() - 0.5) * step * 1.1;
        const pick = r(), ang = ang0 + (r() - 0.5) * jitterA, al = alpha * (0.72 + r() * 0.28);
        if (T.pointInPoly(jx, jy, poly)) dab(p, jx, jy, len * (0.75 + r() * 0.5), wid * (0.75 + r() * 0.5), ang, cols[Math.floor(pick * cols.length) % cols.length], al);
      }
    }
  }
  function dabStroke(p, pts, cols, seed, step, len, wid, alpha) {
    const r = T.rng(seed);
    for (let i = 0; i < pts.length - 1; i++) {
      const a = pts[i], b = pts[i + 1], d = Math.hypot(b[0] - a[0], b[1] - a[1]), ang = Math.atan2(b[1] - a[1], b[0] - a[0]);
      const n = Math.max(1, Math.round(d / step));
      for (let k = 0; k < n; k++) {
        const t = (k + r() * 0.6) / n;
        const col = cols[Math.floor(r() * cols.length) % cols.length];
        dab(p, a[0] + (b[0] - a[0]) * t + (r() - 0.5) * 3, a[1] + (b[1] - a[1]) * t + (r() - 0.5) * 3, len * (0.8 + r() * 0.4), wid, ang + (r() - 0.5) * 0.35, col, alpha);
      }
    }
  }

  T.scene({
    id: 10, key: 'impression', zh: '印象派', en: 'IMPRESSIONISM', era: '约公元 1874 年',
    draw(p, lt, u, gt) {
      const r = T.rng(1010);
      for (let i = 0; i < 26; i++) {
        const t = i / 25;
        p.noStroke(); p.fill(T.mix('#8fa2b8', '#f0c491', Math.pow(t, 1.4))); p.rect(0, i * 16, 1280, 16.5);
      }
      for (let i = 0; i < 20; i++) { p.noStroke(); p.fill(T.mix('#9db0bf', '#4b6a85', i / 19)); p.rect(0, 416 + i * 15.4, 1280, 15.8); }
      p.noStroke();
      for (let i = 5; i > 0; i--) { p.fill(T.rgba('#f6b77e', 0.07)); p.ellipse(940, 330, 90 + i * 70, 90 + i * 54); }
      p.fill('#f08a4a'); p.ellipse(940, 334, 74, 74);
      p.fill('rgba(255,214,150,.85)'); p.ellipse(934, 328, 42, 42);
      for (let i = 0; i < 150; i++) {
        const x = r() * 1280, y = r() * 412, cols = ['#f2b78a', '#e9c6a8', '#a8bbd0', '#c3b3c8', '#f6d9b6', '#8fa4bd', '#d9b6c0'];
        dab(p, x, y + Math.sin(lt * 1.3 + i) * 2, 26 + r() * 34, 7 + r() * 5, (r() - 0.5) * 0.3 + Math.sin(y * 0.01) * 0.2, cols[Math.floor(r() * cols.length)], 0.62 + r() * 0.28);
      }
      p.noStroke(); p.fill('rgba(74,84,116,.78)');
      for (const b of [[70, 380, 46, 36], [122, 356, 16, 60], [146, 372, 60, 40], [220, 330, 10, 84], [236, 364, 70, 48], [318, 344, 12, 70], [340, 376, 44, 36], [420, 360, 28, 50], [470, 372, 70, 40], [1080, 370, 60, 42], [1150, 348, 12, 64], [1168, 364, 40, 48], [1220, 372, 48, 40]]) {
        p.rect(b[0], b[1], b[2], b[3]);
        if (b[2] <= 16) p.rect(b[0] - 16, b[1] + 6, 28, 2.5);
      }
      for (let i = 0; i < 190; i++) {
        const x = r() * 1280, y = 422 + r() * 280;
        const cols = y < 520 ? ['#a9bdcb', '#7e99b0', '#e8b58e', '#d7c2b8', '#5f7f9c'] : ['#55758f', '#3f5f7e', '#8ba6ba', '#c79a86', '#6b8ba3'];
        dab(p, x + Math.sin(lt * 0.8 + i * 0.5) * 4, y, 24 + (y - 400) * 0.09 + r() * 16, 6 + r() * 5, (r() - 0.5) * 0.12, cols[Math.floor(r() * cols.length)], 0.58 + r() * 0.3);
      }
      for (let i = 0; i < 44; i++) {
        const y = 424 + i * 5.4 + (i % 3), w = 30 + i * 2.6 + Math.sin(i * 1.7) * 14 + Math.sin(lt * 3 + i) * 10;
        const x = 938 + Math.sin(i * 2.3 + lt * 0.7) * 10;
        dab(p, x, y, w, 5.5 + r() * 3, (r() - 0.5) * 0.1, i % 4 === 0 ? '#f8cf9a' : i % 4 === 1 ? '#f29a58' : i % 4 === 2 ? '#f6b877' : '#f4d9ae', 0.78);
      }
      const bx = 326 + Math.sin(lt * 1.1) * 6, by = 512;
      p.noStroke(); p.fill('rgba(38,48,64,.86)');
      T.poly(p, T.smoothOpen([[bx - 56, by], [bx - 32, by + 13], [bx + 30, by + 13], [bx + 58, by - 2], [bx + 32, by + 3], [bx - 34, by + 3]], 4), true);
      p.ellipse(bx - 6, by - 24, 15, 18);
      p.stroke('rgba(38,48,64,.86)'); p.strokeWeight(3); p.line(bx + 4, by - 12, bx + 44, by + 10);
      for (let i = 0; i < 4; i++) dab(p, bx + (r() - 0.5) * 70, by + 20 + i * 5, 50 - i * 8, 5, 0, '#3e5872', 0.45);
      // 鹈鹕
      const pose = T.poseAt(gt, { x: 600, y: 630, s: 1.66 });
      const rig = T.rig(pose);
      const base = {
        'body.body': '#e8dcc8', 'tail.feather': '#d9ccb8', 'neck.neck': '#e8dcc8', 'head.skull': '#e8dcc8', 'head.crest': '#d9ccb8',
        'eye.ring': '#f0c87a', 'eye.ball': '#2a2530', 'eye.glint': '#f6efe0',
        'pouch.pouch': '#e8b266', 'beak.upper': '#e09a54',
        'wing.wing': '#8fa4c2', 'legFar.thigh': '#b07a56', 'legFar.shin': '#b07a56', 'legFar.foot': '#bd8560',
        'legNear.thigh': '#c08a60', 'legNear.shin': '#c08a60', 'legNear.foot': '#cd9868',
        'wheelRear.tire': '#2e3a52', 'wheelRear.rim': '#c2ad8c', 'wheelRear.spoke': '#6a6a80', 'wheelRear.hub': '#8f7a62',
        'wheelFront.tire': '#2e3a52', 'wheelFront.rim': '#c2ad8c', 'wheelFront.spoke': '#6a6a80', 'wheelFront.hub': '#8f7a62',
        'frame.tube': '#54789a', 'frame.saddle': '#5c4a44',
        'crank.ring': '#48607c', 'crank.arm': '#3e5068', 'crank.pedal': '#3e5068',
        'handlebar.bar': '#3e5068', 'scarf.ribbon': '#d5503e', 'scarf.knot': '#d5503e',
      };
      const under = {};
      for (const k in base) {
        const short = k.split('.')[1];
        if (/tire/.test(k)) under[k] = { fill: null, stroke: 'rgba(40,50,70,.62)', sw: 6.5 };
        else if (/rim/.test(k)) under[k] = { fill: null, stroke: 'rgba(190,170,140,.6)', sw: 3 };
        else if (/spoke/.test(k)) under[k] = { fill: null, stroke: 'rgba(96,100,124,.55)', sw: 2.2 };
        else if (/hub/.test(k)) under[k] = { fill: 'rgba(143,122,98,.6)', stroke: null, sw: 0 };
        else if (/frame/.test(k)) under[k] = short === 'tube' ? { fill: null, stroke: 'rgba(70,100,134,.6)', sw: 6 } : { fill: 'rgba(92,74,68,.6)', stroke: null, sw: 0 };
        else if (/handlebar/.test(k)) under[k] = { fill: null, stroke: 'rgba(52,66,88,.6)', sw: 5 };
        else if (/crank/.test(k)) under[k] = short === 'ring' ? { fill: null, stroke: 'rgba(64,86,112,.6)', sw: 3 } : short === 'arm' ? { fill: null, stroke: 'rgba(54,72,94,.6)', sw: 3.4 } : { fill: 'rgba(62,80,104,.6)', stroke: null, sw: 0 };
        else if (/wing/.test(k)) under[k] = { fill: 'rgba(143,164,194,.55)', stroke: 'rgba(80,84,110,.5)', sw: 2 };
        else if (/scarf/.test(k)) under[k] = { fill: 'rgba(213,80,62,.62)', stroke: null, sw: 0 };
        else if (/eye/.test(k)) under[k] = short === 'ring' ? { fill: 'rgba(240,200,122,.7)', stroke: null, sw: 0 } : { fill: base[k], stroke: null, sw: 0 };
        else under[k] = { fill: T.rgba(base[k], 0.55), stroke: 'rgba(78,66,96,.35)', sw: 1.6 };
      }
      p.noStroke(); p.fill('rgba(40,50,70,.18)'); p.ellipse(pose.x + 6, pose.y + 4, 330, 18);
      T.paint(p, rig, under);
      let si = 0;
      for (const sh of rig.list) {
        si++;
        const key = sh.g + '.' + sh.sub;
        const col = base[key] || base[sh.g];
        if (!col) continue;
        if (sh.t === 'poly') {
          if (sh.closed === false) dabStroke(p, sh.pts, [col, T.shade(col, 0.25), T.shade(col, -0.2)], 3000 + si, 11, 14, 6, 0.85);
          else {
            let cols;
            if (['body', 'neck', 'head', 'tail'].includes(sh.g)) cols = ['#f3ead8', '#e6dcc8', '#dfe3ea', '#cdd6e2', '#f6e4c8', '#d9c8c0', '#f0f0ea'];
            else if (sh.g === 'wing') cols = ['#8fa4c2', '#7a92b6', '#a9b8d0', '#b9a9c4', '#6d88ae', '#d0c3d2'];
            else if (sh.g === 'pouch') cols = ['#efb566', '#e89b52', '#f5cf8a', '#e2a86a', '#f0c280'];
            else if (sh.g === 'beak') cols = ['#e59a54', '#d98744', '#f0b26a', '#e8a25c'];
            else if (sh.g === 'legNear' || sh.g === 'legFar') cols = sh.sub === 'foot' ? ['#d39c6a', '#c58a58', '#e0ab78'] : [col, T.shade(col, 0.18), T.shade(col, -0.15)];
            else if (sh.g === 'scarf') cols = ['#dc5845', '#c94838', '#e8765a', '#b84034'];
            else cols = [col, T.shade(col, 0.2), T.shade(col, -0.15)];
            const step = sh.g === 'eye' ? 4 : 7.5;
            dabPoly(p, sh.pts, cols, 4000 + si, step, sh.g === 'eye' ? 6 : 14, sh.g === 'eye' ? 5 : 6.5, -0.35 + (si % 5) * 0.12, 0.7, 0.92);
          }
        } else if (sh.t === 'line') {
          dabStroke(p, sh.pts, [col, T.shade(col, 0.2), T.shade(col, -0.15)], 5000 + si, 8, 11, 4.5, 0.9);
        } else if (sh.t === 'circle') {
          const isStroke = /tire|rim|ring/.test(sh.sub);
          const cols = /tire/.test(sh.sub) ? ['#2f3b54', '#25304a', '#445274'] : [col, T.shade(col, 0.22), T.shade(col, -0.14)];
          if (isStroke) {
            const n = Math.round(sh.r * 0.75 + 10), rr = T.rng(6000 + si);
            for (let k = 0; k < n; k++) {
              const a = k / n * Math.PI * 2 + rr() * 0.1;
              const x = sh.x + Math.cos(a) * sh.r, y = sh.y + Math.sin(a) * sh.r;
              dab(p, x, y, sh.r > 10 ? 11 : 8, sh.sub === 'tire' ? 6 : 4, a + Math.PI / 2 + (rr() - 0.5) * 0.4, cols[Math.floor(rr() * cols.length)], 0.9);
            }
          } else {
            const n = Math.max(3, Math.round(sh.r * 0.5)), rr = T.rng(7000 + si);
            for (let k = 0; k < n; k++) {
              const a = rr() * 6.28, d = Math.sqrt(rr()) * sh.r;
              dab(p, sh.x + Math.cos(a) * d, sh.y + Math.sin(a) * d, 8 + rr() * 4, 6, rr() * 3, cols[Math.floor(rr() * cols.length)], 0.92);
            }
          }
        }
      }
      const ey = rig.anchors.eye;
      p.noFill(); p.stroke('rgba(70,60,92,.5)'); p.strokeWeight(2);
      T.poly(p, T.circlePts(ey[0], ey[1], 5.5, 12), true);
      T.bCurve(T.smoothOpen([[820, 330], [900, 322], [980, 332], [1060, 326]], 4), 'rgba(250,220,180,.8)', 2.0, 'pastel');
      T.bCurve(T.smoothOpen([[640, 520], [760, 514], [880, 520], [1010, 514]], 4), 'rgba(250,200,150,.55)', 1.4, 'pastel');
      T.bCurve(T.smoothOpen([[120, 470], [300, 462], [460, 470]], 4), 'rgba(220,230,240,.5)', 1.3, 'pastel');
      T.bCurve(T.smoothOpen([[660, 590], [760, 584], [900, 592]], 3), 'rgba(120,150,180,.4)', 1.2, 'pastel');
    },
  });
})();
