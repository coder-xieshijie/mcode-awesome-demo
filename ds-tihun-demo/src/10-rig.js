/* 白鹈鹕 + 自行车：一套参数化骨架，20 种画法各自决定怎么上色、怎么落笔 */
(function () {
  const T = window.T;
  const R = 58;
  const REAR = [-100, -58], FRONT = [104, -58];
  const BB = [-8, -70], SEAT = [-42, -152], HT = [76, -150];
  const HIP = [-16, -170];
  const HEADX = 45, HEADY = -289;

  function tx(x, y, p) { return [p.x + x * p.scale, p.y + y * p.scale]; }
  function mapPts(pts, p) { return pts.map((q) => tx(q[0], q[1], p)); }
  function circle(cx, cy, r, n) {
    const out = [];
    for (let k = 0; k < n; k++) { const a = (k / n) * Math.PI * 2; out.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]); }
    return out;
  }
  // 闭合 Catmull-Rom，让鸟的轮廓是一条顺的曲线
  T.smoothClosed = function (pts, seg) {
    seg = seg || 5;
    const n = pts.length, out = [];
    const cr = (p0, p1, p2, p3, t) => {
      const t2 = t * t, t3 = t2 * t;
      return [
        0.5 * ((2 * p1[0]) + (-p0[0] + p2[0]) * t + (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * t2 + (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * t3),
        0.5 * ((2 * p1[1]) + (-p0[1] + p2[1]) * t + (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * t2 + (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * t3),
      ];
    };
    for (let i = 0; i < n; i++) {
      const p0 = pts[(i - 1 + n) % n], p1 = pts[i], p2 = pts[(i + 1) % n], p3 = pts[(i + 2) % n];
      for (let k = 0; k < seg; k++) out.push(cr(p0, p1, p2, p3, k / seg));
    }
    return out;
  };

  T.rig = function (pose) {
    const p = Object.assign({
      x: 0, y: 0, scale: 1, crank: 0, wheel: 0, bob: 0, lean: 0,
      beak: 0, wing: 0, scarf: 0,
    }, pose || {});
    const parts = [];
    const add = (role, pts, extra) => { parts.push(Object.assign({ role, pts }, extra || {})); };

    const bob = p.bob;
    const B = (pts) => mapPts(pts.map((q) => [q[0], q[1] + bob]), p);

    // ---- 车轮 ----
    for (const hub of [REAR, FRONT]) {
      add('tire', mapPts(circle(hub[0], hub[1], R, 48), p), { w: 13 * p.scale, closed: true });
      add('rim', mapPts(circle(hub[0], hub[1], R - 12, 48), p), { w: 2.6 * p.scale, closed: true });
      const spokes = [];
      for (let s = 0; s < 12; s++) {
        const a = p.wheel + (s / 12) * Math.PI * 2;
        spokes.push(mapPts([[hub[0], hub[1]], [hub[0] + Math.cos(a) * (R - 14), hub[1] + Math.sin(a) * (R - 14)]], p));
      }
      add('spokes', null, { lines: spokes, w: 1.9 * p.scale });
      add('hub', mapPts(circle(hub[0], hub[1], 6.5, 14), p));
    }

    // ---- 车架 ----
    const tube = (a, b, w) => mapPts(T.ribbon([a, b], [w, w]), p);
    add('frame', tube(BB, REAR, 4.4));
    add('frame', tube(SEAT, REAR, 3.4));
    add('frame', tube(BB, SEAT, 5.4));
    add('frame', tube(SEAT, HT, 4.8));
    add('frame', tube(BB, HT, 5.2));
    add('fork', tube(HT, FRONT, 4.0));
    add('head', mapPts(circle(HT[0], HT[1], 5.5, 12), p));
    add('bar', mapPts(T.ribbon([[HT[0], HT[1] + 2], [HT[0] + 26, -160], [HT[0] + 40, -148], [HT[0] + 30, -132], [HT[0] + 22, -136]], [4.4, 4.4, 4.2, 4.0, 3.6]), p));
    add('saddle', mapPts([[-64, -156], [-30, -166], [-20, -160], [-26, -153], [-58, -152]], p));
    const crankA = p.crank;
    const pedal1 = [BB[0] + Math.cos(crankA) * 28, BB[1] + Math.sin(crankA) * 28];
    const pedal2 = [BB[0] + Math.cos(crankA + Math.PI) * 28, BB[1] + Math.sin(crankA + Math.PI) * 28];
    add('crank', mapPts(T.ribbon([BB, pedal2], [4, 4]), p));
    add('crankring', mapPts(circle(BB[0], BB[1], 20, 20), p), { w: 3 * p.scale, closed: true });
    add('crankring', mapPts(circle(BB[0], BB[1], 12, 16), p), { w: 2 * p.scale, closed: true });
    add('crank', mapPts(T.ribbon([BB, pedal1], [4.4, 4.4]), p));
    add('pedal', mapPts([[-9, 0], [10, 0], [10, 5], [-9, 5]].map((q) => [q[0] + pedal1[0], q[1] + pedal1[1] - 2]), p));
    add('pedal', mapPts([[-9, 0], [10, 0], [10, 5], [-9, 5]].map((q) => [q[0] + pedal2[0], q[1] + pedal2[1] - 2]), p));

    // ---- 鹈鹕：一条连续轮廓（尾-背-颈-头-喉-胸-腹-尾）----
    const outline = [
      [-124, -204], [-96, -224], [-62, -238], [-34, -250], [-8, -264], [12, -280],
      [26, -296], [38, -310], [52, -320], [66, -318], [78, -308], [80, -296],
      [72, -288], [60, -282], [50, -272], [44, -258], [40, -244], [38, -230],
      [36, -212], [28, -192], [12, -174], [-10, -168], [-34, -168], [-62, -178],
      [-90, -190], [-116, -198],
    ];
    add('body', B(T.smoothClosed(outline, 5)));

    // 翅膀（贴住背部，带三片羽毛的缺口）
    add('wing', B([
      [-76, -222], [-54, -236], [-26, -239], [-2, -231], [8, -217], [0, -205],
      [-6, -213], [-14, -201], [-20, -213], [-34, -205], [-36, -215], [-52, -208], [-56, -217],
    ]));
    // 尾羽刻线（后面由场景决定是否画）
    add('tail', B([[-88, -214], [-122, -226], [-112, -214], [-124, -204], [-92, -198]]));

    // 上喙
    const open = p.beak * 15;
    add('beak', B([
      [HEADX + 33, HEADY - 8 - open * 0.4], [HEADX + 70, HEADY - 9 - open], [HEADX + 112, HEADY - 6 - open],
      [HEADX + 128, HEADY + 1 - open], [HEADX + 116, HEADY + 3 - open * 0.3], [HEADX + 76, HEADY + 1 - open * 0.15],
      [HEADX + 34, HEADY - 1],
    ]));
    // 喉囊
    add('pouch', B(T.smoothClosed([
      [HEADX + 33, HEADY + 1], [HEADX + 74, HEADY], [HEADX + 110, HEADY + 1],
      [HEADX + 102, HEADY + 24 + open], [HEADX + 74, HEADY + 38 + open], [HEADX + 48, HEADY + 28 + open * 0.6],
      [HEADX + 34, HEADY + 13],
    ], 4)));
    if (open > 0.5) add('mouth', B([[HEADX + 34, HEADY], [HEADX + 112, HEADY - 2], [HEADX + 70, HEADY + 7]]));
    add('eye', B(circle(HEADX + 20, HEADY - 12, 5.0, 14)));
    add('pupil', B(circle(HEADX + 21, HEADY - 12, 2.2, 10)));

    // 腿
    const leg = (hip, pedal, w) => T.ribbon([hip, [(hip[0] + pedal[0]) / 2 + 12, (hip[1] + pedal[1]) / 2 - 12], pedal], [w, w * 0.82, w * 0.7]);
    add('legFar', B(leg([HIP[0] - 8, HIP[1] + 4], [pedal2[0], pedal2[1] - 7], 4.8)));
    add('leg', B(leg([HIP[0], HIP[1]], [pedal1[0], pedal1[1] - 7], 5.2)));
    add('foot', B([[-9, 0], [11, -2], [13, 5], [2, 8], [-8, 7]].map((q) => [q[0] + pedal1[0], q[1] + pedal1[1] - 5])));

    // 围巾
    const sc1 = [], sc2 = [];
    for (let k = 0; k < 8; k++) {
      const tt = k / 7;
      sc1.push([26 - tt * 126, -264 + Math.sin(p.scarf + tt * 4.4) * (3 + tt * 13) - tt * 6]);
      sc2.push([22 - tt * 102, -256 + Math.sin(p.scarf + 0.9 + tt * 4.0) * (2 + tt * 10) + tt * 7]);
    }
    add('scarf', B(T.ribbon(sc1, [5.2, 1.5])));
    add('scarf2', B(T.ribbon(sc2, [4.0, 1.3])));

    return {
      parts, wheelR: R, ground: p.y, scale: p.scale,
      cx: p.x + (-6) * p.scale, cy: p.y + (-210) * p.scale,
      head: tx(HEADX + 34, HEADY - 8, p), beak: tx(HEADX + 124, HEADY, p), eye: tx(HEADX + 20, HEADY - 12, p),
      pedal: tx(pedal1[0], pedal1[1], p), rear: tx(REAR[0], REAR[1], p), front: tx(FRONT[0], FRONT[1], p),
      box: { x0: p.x - 130 * p.scale, x1: p.x + 156 * p.scale, y0: p.y - 322 * p.scale, y1: p.y + 6 * p.scale },
    };
  };

  T.paintRig = function (rig, colors, o) {
    o = o || {};
    const col = (role) => colors[role] || colors.default;
    for (const part of rig.parts) {
      const c = col(part.role);
      if (!c) continue;
      if (part.lines) {
        noFill(); stroke(c); strokeWeight(part.w || 2);
        for (const pts of part.lines) T.poly(pts, false);
      } else if (part.w) {
        noFill(); stroke(c); strokeWeight(part.w); T.poly(part.pts, part.closed !== false);
      } else {
        T.fillPoly(part.pts, c);
        if (o.outline) { noFill(); stroke(o.outline); strokeWeight(o.outlineW || 2); T.poly(part.pts, true); }
      }
    }
  };

  T.strokeRig = function (rig, color, w, which) {
    noFill(); stroke(color); strokeWeight(w);
    for (const part of rig.parts) {
      if (which && which.indexOf(part.role) < 0) continue;
      if (part.lines) { for (const pts of part.lines) T.poly(pts, false); }
      else if (part.w) { strokeWeight(Math.max(w, part.w * 0.9)); T.poly(part.pts, part.closed !== false); }
      else T.poly(part.pts, true);
    }
  };

  T.silhouetteRig = function (rig, color, skip) {
    for (const part of rig.parts) {
      if (skip && skip.indexOf(part.role) >= 0) continue;
      if (part.lines) {
        noFill(); stroke(color); strokeWeight(part.w || 2);
        for (const pts of part.lines) T.poly(pts, false);
      } else if (part.w) {
        noFill(); stroke(color); strokeWeight(part.w); T.poly(part.pts, part.closed !== false);
      } else {
        fill(color); noStroke(); T.poly(part.pts, true);
      }
    }
  };

  T.inciseRig = function (rig, color, w) {
    noFill(); stroke(color); strokeWeight(w);
    for (const part of rig.parts) {
      if (part.lines) { for (const pts of part.lines) T.poly(pts, false); continue; }
      if (['wing', 'beak', 'pouch', 'tail', 'leg', 'legFar', 'foot', 'eye', 'saddle', 'body'].indexOf(part.role) >= 0) {
        T.poly(part.pts, true);
      }
    }
  };

  T.RIG_WHITE = {
    body: '#f4efe2', wing: '#e3d8c1', beak: '#e8a13c', pouch: '#d98a2b',
    eye: '#f4efe2', pupil: '#1a1510',
    tire: '#2b2723', rim: '#4a443c', spokes: '#4a443c', hub: '#2b2723',
    frame: '#2f6f6a', fork: '#2f6f6a', bar: '#2f6f6a', saddle: '#3a2f26', head: '#2f6f6a',
    crank: '#4a443c', crankring: '#4a443c', pedal: '#2b2723',
    leg: '#e8a13c', legFar: '#c98a31', foot: '#e8a13c', scarf: '#c8452f', scarf2: '#b23a26',
    mouth: '#7a2f1d', tail: '#e3d8c1',
  };
})();
