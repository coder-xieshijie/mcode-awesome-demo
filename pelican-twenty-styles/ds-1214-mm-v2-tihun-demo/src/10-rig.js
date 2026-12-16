/* 白鹈鹕与自行车的参数化骨架
   本地坐标：原点在两轮之间的地面，向上为负 y；所有场景共用这一套形状表。 */
(function () {
  const T = window.T;

  T.poseAt = (gt, o = {}) => ({
    x: o.x != null ? o.x : 590,
    y: o.y != null ? o.y : 560,
    s: o.s != null ? o.s : 1.5,
    wheel: gt * 9.2 * (o.speed != null ? o.speed : 1) + (o.wheelOff || 0),
    crank: gt * 4.9 * (o.speed != null ? o.speed : 1) + (o.crankOff || 0),
    bob: Math.sin(gt * 10.5) * 1.7 * (o.bob != null ? o.bob : 1),
    lean: o.lean != null ? o.lean : -0.014,
    open: o.open || 0,
    flutter: gt,
  });

  T.rig = function (pose) {
    const s = pose.s, ox = pose.x, oy = pose.y + (pose.bob || 0);
    const cl = Math.cos(pose.lean || 0), sl = Math.sin(pose.lean || 0);
    const P = (x, y) => [ox + (x * cl - y * sl) * s, oy + (x * sl + y * cl) * s];
    const PP = (pts) => pts.map((q) => P(q[0], q[1]));
    const list = [], groups = {};
    const add = (g, sub, sh) => {
      sh.g = g; sh.sub = sub;
      list.push(sh);
      (groups[g] || (groups[g] = [])).push(sh);
      return sh;
    };
    const addPoly = (g, sub, pts, closed = true) => add(g, sub, { t: 'poly', pts: PP(pts), closed, local: pts });
    const addLine = (g, sub, pts) => add(g, sub, { t: 'line', pts: PP(pts) });
    const addCircle = (g, sub, c, r) => add(g, sub, { t: 'circle', x: c[0], y: c[1], r: r, local: c, rLocal: r });
    const addLocalCircle = (g, sub, c, r, n = 30) => addPoly(g, sub, T.circlePts(c[0], c[1], r, n));
    const addSmooth = (g, sub, pts, seg = 5) => addPoly(g, sub, T.smoothClosed(pts, seg));

    // ---------- 车轮 ----------
    const WR = 36, rear = [-62, -36], front = [66, -36];
    const buildWheel = (g, c) => {
      for (let i = 0; i < 8; i++) {
        const a = pose.wheel + i * Math.PI / 4;
        addPoly(g, 'spoke', [[c[0] + Math.cos(a) * 4, c[1] + Math.sin(a) * 4], [c[0] + Math.cos(a) * 29, c[1] + Math.sin(a) * 29]], false);
      }
      addLocalCircle(g, 'rim', c, 29, 40);
      addLocalCircle(g, 'tire', c, WR, 44);
      addLocalCircle(g, 'hub', c, 4.6, 16);
    };
    buildWheel('wheelRear', rear);
    buildWheel('wheelFront', front);

    // ---------- 车架 ----------
    const BB = [-4, -36];
    const frameLines = [
      [rear, BB], [rear, [-24, -92]], [BB, [-26, -96]], [[-24, -92], [36, -104]],
      [BB, [40, -84]], [[34, -108], [42, -80]], [[42, -80], front], [[34, -108], [31, -122]],
    ];
    for (const [a, b] of frameLines) addPoly('frame', 'tube', [a, b], false);
    addSmooth('frame', 'saddle', [[-46, -104], [-34, -108], [-14, -108], [-6, -103], [-12, -98], [-32, -96], [-44, -99]], 4);

    // ---------- 曲柄与踏板 ----------
    const CL = 12;
    const pNear = [BB[0] + Math.cos(pose.crank) * CL, BB[1] + Math.sin(pose.crank) * CL];
    const pFar = [BB[0] - Math.cos(pose.crank) * CL, BB[1] - Math.sin(pose.crank) * CL];
    addLocalCircle('crank', 'ring', BB, 11, 26);
    addPoly('crank', 'arm', [BB, pNear], false);
    addPoly('crank', 'arm', [BB, pFar], false);
    const pedal = (g, pt) => addSmooth(g, 'pedal', [[pt[0] - 10, pt[1] - 2], [pt[0] + 9, pt[1] - 2], [pt[0] + 10, pt[1] + 2], [pt[0] - 9, pt[1] + 2]], 2);
    pedal('crank', pNear); pedal('crank', pFar);

    // ---------- 腿（两段 IK） ----------
    const hip = [-22, -106], L1 = 40, L2 = 46;
    const buildLeg = (g, pedalPt) => {
      const foot = [pedalPt[0], pedalPt[1] - 5];
      const dx = foot[0] - hip[0], dy = foot[1] - hip[1];
      const d = Math.min(L1 + L2 - 0.5, Math.hypot(dx, dy));
      const a = (L1 * L1 - L2 * L2 + d * d) / (2 * d);
      const h = Math.sqrt(Math.max(0, L1 * L1 - a * a));
      const mx = hip[0] + dx * a / d, my = hip[1] + dy * a / d;
      const k1 = [mx - dy / d * h, my + dx / d * h], k2 = [mx + dy / d * h, my - dx / d * h];
      const knee = k1[0] > k2[0] ? k1 : k2;
      addPoly(g, 'thigh', T.ribbon([hip, [(hip[0] + knee[0]) / 2, (hip[1] + knee[1]) / 2], knee], 15, 10));
      addPoly(g, 'shin', T.ribbon([knee, [(knee[0] + foot[0]) / 2, (knee[1] + foot[1]) / 2], [foot[0], foot[1] + 2]], 8.5, 6));
      const fx = pedalPt[0], fy = pedalPt[1];
      addPoly(g, 'foot', [[fx + 1, fy - 6], [fx + 9, fy - 13], [fx + 23, fy - 13], [fx + 19, fy - 5], [fx + 26, fy - 1], [fx + 18, fy + 4], [fx + 5, fy + 3]], true);
      return knee;
    };
    const nearUp = pNear[1] <= pFar[1];
    buildLeg('legFar', nearUp ? pNear : pFar);
    buildLeg('legNear', nearUp ? pFar : pNear);

    // ---------- 尾巴与身体 ----------
    addPoly('tail', 'feather', [[-40, -168], [-78, -180], [-62, -161], [-95, -156], [-65, -146], [-88, -131], [-54, -135], [-44, -142]], true);
    addSmooth('body', 'body', [
      [40, -158], [45, -140], [31, -121], [1, -113], [-30, -115], [-53, -128], [-57, -147], [-44, -163], [-18, -173], [12, -172], [32, -166],
    ], 5);

    // ---------- 脖子、头、眼、喙、喉囊 ----------
    const neckCenter = T.smoothOpen([[23, -157], [13, -172], [10, -186], [17, -198], [32, -206]], 4);
    addPoly('neck', 'neck', T.ribbon(neckCenter, 25, 14));
    addLocalCircle('head', 'skull', [44, -207], 16, 30);
    addPoly('head', 'crest', [[32, -221], [16, -228], [5, -224], [17, -219], [9, -212], [24, -213], [36, -216]], true);
    addLocalCircle('eye', 'ring', [47, -214], 6.5, 20);
    addLocalCircle('eye', 'ball', [47, -214], 4.0, 18);
    addLocalCircle('eye', 'glint', [48.4, -215.3], 1.2, 10);

    const open = pose.open || 0;
    const pouchPts = T.smoothClosed([
      [46, -202], [50, -186], [60, -170], [76, -160], [94, -158], [110, -166], [123, -178], [129, -187], [112, -190], [88, -194], [64, -199],
    ].map((q) => [q[0], q[1] + open * Math.max(0, q[1] + 200) * 0.42]), 3);
    addPoly('pouch', 'pouch', pouchPts);
    const beakBase = [[55, -221], [86, -213], [120, -198], [134, -190], [137, -180], [129, -183], [124, -190], [90, -203], [58, -208]];
    const beakOpen = open > 0 ? beakBase.map((q) => T.rotPt(q[0], q[1], 54, -210, -open * 0.42)) : beakBase;
    addPoly('beak', 'upper', beakOpen, true);
    addPoly('beak', 'line', beakOpen.slice(0, 3), false);

    // ---------- 车把、翅膀 ----------
    addPoly('handlebar', 'bar', T.smoothOpen([[17, -123], [30, -127], [44, -125], [52, -119], [49, -113]], 3), false);
    addPoly('wing', 'wing', [
      [14, -166], [25, -147], [37, -129], [46, -120], [40, -114], [28, -125], [17, -136], [2, -132], [-16, -128], [-33, -130],
      [-23, -137], [-45, -140], [-25, -148], [-47, -158], [-19, -157], [-29, -169], [0, -166], [6, -170],
    ], true);
    addPoly('wing', 'feather', T.smoothOpen([[-13, -149], [-24, -146], [-38, -144]], 3), false);
    addPoly('wing', 'feather', T.smoothOpen([[-8, -156], [-20, -160], [-38, -161]], 3), false);
    addPoly('wing', 'feather', T.smoothOpen([[0, -140], [-10, -137], [-24, -132]], 3), false);

    // ---------- 围巾 ----------
    const fl = pose.flutter || 0;
    const scarfCenter = [];
    for (let i = 0; i <= 11; i++) {
      scarfCenter.push([9 - i * 8.4, -188 + Math.sin(fl * 9 - i * 0.75) * (2.5 + i * 1.15) + i * 1.1]);
    }
    addPoly('scarf', 'ribbon', T.ribbon(scarfCenter, 12, 5));
    addSmooth('scarf', 'knot', [[-1, -193], [8, -196], [13, -187], [9, -178], [0, -178], [-5, -186]], 3);

    // ---------- 锚点 ----------
    const anchors = {
      head: P(44, -207), eye: P(47, -214), beakTip: P(136, -182), neckBase: P(10, -186),
      body: P(-6, -144), shoulder: P(14, -160), handle: P(44, -120), saddle: P(-26, -101),
      wheelRear: P(-62, -36), wheelFront: P(66, -36), bb: P(-4, -36), hip: P(-22, -106),
      pedalNear: P(pNear[0], pNear[1]), pedalFar: P(pFar[0], pFar[1]),
    };
    const rig = { list, groups, anchors, s, pose };
    rig.pt = P;
    return rig;
  };

  // 把整副骨架按函数扭曲（呐喊等场景用）
  T.mapRig = (rig, fn) => {
    const list = [];
    const mapPts = (pts) => pts.map((q) => fn(q[0], q[1]));
    for (const sh of rig.list) {
      if (sh.t === 'poly') list.push(Object.assign({}, sh, { pts: mapPts(sh.pts) }));
      else if (sh.t === 'line') list.push(Object.assign({}, sh, { pts: mapPts(sh.pts) }));
      else if (sh.t === 'circle') {
        const c = fn(sh.x, sh.y), e = fn(sh.x + sh.r, sh.y);
        list.push(Object.assign({}, sh, { x: c[0], y: c[1], r: Math.hypot(e[0] - c[0], e[1] - c[1]) }));
      }
    }
    const groups = {};
    for (const sh of list) (groups[sh.g] || (groups[sh.g] = [])).push(sh);
    const anchors = {};
    for (const k in rig.anchors) anchors[k] = fn(rig.anchors[k][0], rig.anchors[k][1]);
    return { list, groups, anchors, s: rig.s, pose: rig.pose, pt: rig.pt };
  };
})();
