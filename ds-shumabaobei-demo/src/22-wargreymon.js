/* ============================================================
   22 · WarGreymon rig (cel-coloured + silhouette + gold line-art)
   local space: origin at ground centre, y up = negative; feet rest around y = 36
   ============================================================ */
const WG = {
  orange: '#f28a22', orangeSh: '#c45716', orangeDk: '#91380e', orangeHi: '#ffc25c',
  silver: '#cfd6de', silverSh: '#8e98a8', silverDk: '#606a79', silverHi: '#fff8e8',
  gold: '#f1b13a', goldSh: '#b67419', goldHi: '#ffe7a0',
  face: '#f1c18d', faceSh: '#c58e60', eyeWhite: '#fff8e8', iris: '#3fa45a', irisDk: '#1c5c36',
  mouth: '#561616', tongue: '#e56a64', ink: '#1a120c',
  teal: '#2c7f8c'
};

const WG_SHAPES = {
  wingL: [[-58, -596], [-178, -700], [-330, -802], [-492, -874], [-462, -802], [-530, -772], [-428, -730], [-474, -666], [-370, -660], [-374, -588], [-276, -600], [-180, -516], [-102, -536]],
  wingRib1: [[-86, -580], [-240, -694], [-420, -824]],
  wingRib2: [[-142, -566], [-286, -664], [-438, -746]],
  wingRib3: [[-200, -548], [-308, -610], [-396, -660]],
  // left leg (viewer left)
  thighL: [[-126, -384], [-34, -388], [-56, -252], [-116, -176], [-192, -186], [-216, -262], [-180, -346]],
  kneeL: [[-204, -208], [-134, -230], [-82, -188], [-96, -138], [-164, -116], [-222, -150], [-234, -188]],
  shinL: [[-220, -170], [-108, -158], [-84, -72], [-106, -6], [-196, 2], [-246, -56], [-246, -122]],
  footL: [[-252, -24], [-278, 10], [-248, 38], [-150, 42], [-92, 30], [-72, -2], [-92, -50], [-158, -46]],
  toeCapL: [[-278, 10], [-248, 38], [-150, 42], [-108, 31], [-142, 14], [-232, 8]],
  kneeCapL: [[-178, -198], [-144, -216], [-108, -194], [-118, -156], [-160, -142], [-194, -164]],
  // waist
  belt: [[-112, -392], [112, -392], [126, -338], [64, -316], [0, -338], [-64, -316], [-126, -338]],
  tasset: [[-58, -340], [58, -340], [44, -224], [0, -190], [-44, -224]],
  tassetPlate: [[-28, -330], [28, -330], [22, -250], [0, -220], [-22, -250]],
  sideTassetL: [[-130, -344], [-56, -336], [-74, -234], [-154, -228], [-178, -282]],
  // torso
  torso: [[-118, -400], [-158, -500], [-152, -592], [-78, -642], [78, -642], [152, -592], [158, -500], [118, -400], [66, -362], [-66, -362]],
  chestPlate: [[-124, -594], [-72, -632], [0, -644], [72, -632], [124, -594], [112, -492], [62, -440], [0, -418], [-62, -440], [-112, -492]],
  chestTrim: [[-62, -440], [0, -418], [62, -440], [68, -458], [0, -437], [-68, -458]],
  // shoulders & arms (left side base shapes)
  pauldronL: [[-250, -548], [-192, -636], [-94, -658], [-38, -624], [-58, -566], [-140, -532], [-214, -504], [-262, -512]],
  pauldronPlateL: [[-238, -566], [-162, -592], [-86, -576], [-64, -536], [-144, -550], [-216, -526]],
  pauldronSpikeL: [[-180, -632], [-226, -724], [-132, -654]],
  upperArmL: [[-190, -566], [-242, -530], [-268, -438], [-236, -388], [-178, -396], [-160, -480]],
  gauntletL: [[-310, -420], [-218, -448], [-148, -408], [-136, -312], [-176, -248], [-266, -228], [-334, -266], [-350, -350]],
  claw1L: [[-302, -270], [-368, -214], [-414, -96], [-404, -38], [-366, -108], [-302, -194], [-266, -242]],
  claw2L: [[-268, -252], [-310, -162], [-322, -44], [-294, 10], [-268, -74], [-240, -172], [-228, -242]],
  claw3L: [[-212, -254], [-222, -166], [-194, -80], [-150, -44], [-170, -118], [-174, -200], [-180, -250]],
  // head local (pivot = neck at 0,0)
  hornL: [[-62, -174], [-116, -212], [-170, -286], [-200, -314], [-192, -270], [-144, -184], [-94, -136]],
  finL: [[-106, -84], [-160, -128], [-142, -72], [-98, -42]],
  helmet: [[-102, -32], [-116, -94], [-88, -158], [-30, -194], [30, -194], [88, -158], [116, -94], [102, -32], [80, 10], [44, 34], [-44, 34], [-80, 10]],
  cheekL: [[-104, -40], [-130, -112], [-102, -72], [-80, 0], [-56, 36], [-94, 24]],
  face: [[-60, -108], [-34, -136], [34, -136], [60, -108], [54, -46], [34, 0], [0, 20], [-34, 0], [-54, -46]],
  visor: [[-72, -132], [-40, -160], [0, -172], [40, -160], [72, -132], [38, -122], [0, -136], [-38, -122]],
  crestHorn: [[-20, -190], [-10, -252], [0, -280], [10, -252], [20, -190], [0, -204]],
  // shoulder pivot x for arms
  shoulderX: 174
};

function makeWG(o = {}) {
  const turn = o.turn || 0, persp = o.persp === undefined ? 0.17 : o.persp, roar = o.roar || 0;
  const bob = o.bob || 0, armFlex = o.armFlex || 0;
  const rotAround = (pts, cx, cy, a) => {
    const c = Math.cos(a), s = Math.sin(a);
    return pts.map(([x, y]) => { const dx = x - cx, dy = y - cy; return [cx + dx * c - dy * s, cy + dx * s + dy * c]; });
  };
  const scaleAround = (pts, cx, cy, sx, sy = 1) => pts.map(([x, y]) => [cx + (x - cx) * sx, cy + (y - cy) * sy]);
  const mir = pts => pts.map(([x, y]) => [-x, y]);
  const warp = pts => pts.map(([x, y]) => {
    const yy = y + bob;
    const k = 1 + persp * clamp(1 + y / 900, 0, 1.2);
    return [x * k, yy];
  });
  const rawArm = (pts, side) => {
    let q = side === 1 ? mir(pts) : pts;
    const pv = [side * 174, -586];
    const a = (side === -1 ? 1 : -1) * (0.035 + armFlex * 0.26 + (o.armLift || 0));
    q = rotAround(q, pv[0], pv[1], a);
    q = scaleAround(q, pv[0], pv[1], side === -1 ? 1 + turn * 0.12 : 1 - turn * 0.12, 0.925);
    return q;
  };
  const armW = (pts, side) => warp(rawArm(pts, side));
  const rawWing = (pts, side) => {
    let q = side === 1 ? mir(pts) : pts;
    q = scaleAround(q, -40, -600, side === -1 ? 1 + turn * 0.18 : 1 - turn * 0.10, 1);
    return q.map(([x, y]) => [x - turn * 14, y]);
  };
  const wingW = (pts, side) => warp(rawWing(pts, side));
  const headRot = -roar * 0.15 + (o.headDown || 0) * 0.22 + turn * 0.02;
  const headTx = turn * 20, headTy = -628 - roar * 12 - (o.headDown || 0) * 8;
  const H = (pts, shift = 0) => warp(pts.map(([x, y]) => {
    const x0 = x + shift; const c = Math.cos(headRot), s = Math.sin(headRot);
    return [x0 * c - y * s + headTx, x0 * s + y * c + headTy];
  }));
  return { turn, persp, roar, bob, armFlex, warp, rawArm, armW, rawWing, wingW, H, headRot, mir, rotAround, scaleAround };
}

function drawWarGreymon(ctx, o = {}) {
  const sil = !!o.silhouette, SILC = o.silColor || '#050606';
  const T = makeWG(o);
  const lw = o.lw || 9;
  const fdx = T.turn * 27;
  const hdShift = fdx;
  const S = WG_SHAPES;

  const P = (pts, fill, shades = [], plw = lw, opt = {}) => {
    if (sil) { fillPts(ctx, pts, SILC, { stroke: null, smooth: true, closed: true, tension: opt.tension || 1 }); return; }
    cel(ctx, pts, fill, shades, { lw: plw, stroke: WG.ink, smooth: true, tension: opt.tension || 1 });
  };
  const L = (pts, color, w, alpha = 1) => { if (!sil) strokePts(ctx, pts, color, w, { alpha }); };

  /* ---------- Brave Shield wings (behind) ---------- */
  for (const side of [-1, 1]) {
    const w = T.wingW(S.wingL, side);
    const m = p => T.wingW(p, side);
    // wing shadow / fill
    P(w, WG.silver, [
      { pts: w.map(([x, y]) => [x, y + 34]), fill: WG.silverSh },
      { pts: T.wingW([[-90, -760], [-300, -880], [-520, -900], [-520, -820], [-430, -770], [-260, -760], [-130, -680]], side), fill: 'rgba(255,248,232,0.55)' },
      { pts: T.wingW([[-40, -560], [-200, -530], [-360, -590], [-420, -630], [-420, -560], [-260, -480], [-60, -500]], side), fill: WG.silverSh }
    ], lw);
    if (!sil) {
      for (const rib of [S.wingRib1, S.wingRib2, S.wingRib3]) L(m(rib), '#6d7685', 5, 0.85);
      L(m([[-58, -596], [-178, -700], [-330, -802], [-492, -874]]), WG.goldHi, 7, 0.95);
      // crest roundel on wing
      const c = m([[-186, -642]])[0];
      ellipse(ctx, c[0], c[1], 34, 34, WG.orange, WG.ink, 6);
      ellipse(ctx, c[0], c[1], 22, 22, '#ffd36b');
      ellipse(ctx, c[0], c[1], 10, 10, WG.orangeDk);
    }
  }

  /* ---------- legs ---------- */
  for (const side of [-1, 1]) {
    const m = pts => T.warp(side === 1 ? T.mir(pts) : pts);
    const dim = side === 1 ? 'rgba(70,30,10,0.10)' : null;
    // thigh
    P(m(S.thighL), WG.orange, [
      { pts: m([[10, -420], [140, -420], [140, -140], [10, -140]]), fill: WG.orangeSh },
      { pts: m([[-120, -388], [-196, -300], [-214, -252], [-184, -312], [-140, -360], [-90, -396]]), fill: WG.orangeHi }
    ], lw);
    // knee
    P(m(S.kneeL), WG.orange, [
      { pts: m([[-60, -240], [-220, -220], [-230, -100], [-50, -100]]), fill: WG.orangeSh },
      { pts: m([[-196, -208], [-158, -222], [-120, -204], [-130, -178], [-166, -168], [-196, -184]]), fill: WG.silverHi }
    ], lw);
    P(m(S.kneeCapL), WG.silver, [
      { pts: m([[-100, -220], [-60, -220], [-60, -120], [-100, -120]]), fill: WG.silverSh }
    ], 7.5);
    // shin
    P(m(S.shinL), WG.orange, [
      { pts: m([[-60, -160], [-40, -160], [-40, 20], [-60, 20]]), fill: WG.orangeSh },
      { pts: m([[-250, -170], [-214, -160], [-220, -100], [-240, -118]]), fill: WG.orangeHi }
    ], lw);
    L(m([[-100, -146], [-118, -70], [-140, -6]]), WG.orangeDk, 5, 0.7);
    // foot
    P(m(S.footL), WG.orange, [
      { pts: m([[-120, -8], [-40, -10], [-40, 60], [-120, 60]]), fill: WG.orangeSh }
    ], lw);
    P(m(S.toeCapL), WG.silver, [
      { pts: m([[-240, 18], [-100, 40], [-100, 60], [-280, 60]]), fill: WG.silverSh }
    ], 7.5);
    L(m([[-226, 14], [-242, 32], [-200, 34]]), WG.gold, 5, 0.9);
  }

  /* ---------- torso ---------- */
  P(T.warp(S.torso), WG.orange, [
    { pts: T.warp([[-170, -660], [-60, -660], [-78, -480], [-130, -430], [-180, -500]]), fill: WG.orangeSh },
    { pts: T.warp([[60, -660], [170, -660], [180, -480], [130, -420], [84, -440]]), fill: WG.orangeSh },
    { pts: T.warp([[-146, -560], [-140, -600], [-86, -636], [-100, -600], [-134, -540]]), fill: WG.orangeHi }
  ], lw);
  if (!sil) {
    L(T.warp([[-110, -448], [110, -448]]), WG.orangeDk, 5, 0.55);
    L(T.warp([[-100, -418], [100, -418]]), WG.orangeDk, 5, 0.5);
    L(T.warp([[0, -420], [0, -366]]), WG.orangeDk, 5, 0.6);
  }
  // silver chest plate
  P(T.warp(S.chestPlate), WG.silver, [
    { pts: T.warp([[14, -660], [160, -660], [160, -400], [14, -400], [46, -470], [60, -560]]), fill: WG.silverSh },
    { pts: T.warp([[-60, -500], [0, -470], [60, -500], [50, -440], [0, -424], [-50, -440]]), fill: WG.silverSh },
    { pts: T.warp([[-116, -590], [-68, -628], [0, -640], [30, -634], [-16, -616], [-66, -594], [-98, -548]]), fill: WG.silverHi }
  ], lw);
  P(T.warp(S.chestTrim), WG.gold, [{ pts: T.warp([[-70, -458], [70, -458], [70, -400], [-70, -400]]), fill: WG.goldSh }], 6.5);
  if (!sil) {
    L(T.warp([[-106, -596], [-102, -520], [-64, -462]]), '#7d8797', 4.5, 0.9);
    L(T.warp([[106, -596], [102, -520], [64, -462]]), '#7d8797', 4.5, 0.9);
    L(T.warp([[-64, -462], [-62, -600]]), '#7d8797', 4, 0.7);
    L(T.warp([[64, -462], [62, -600]]), '#7d8797', 4, 0.7);
    // gold rivets
    for (const [rx, ry] of [[-96, -600], [96, -600], [-88, -508], [88, -508], [-52, -446], [52, -446]]) { const p = T.warp([[rx, ry]])[0]; ellipse(ctx, p[0], p[1], 5, 5, WG.gold, WG.ink, 2.5); }
    // core gem
    const cp = T.warp([[0, -534]])[0];
    ellipse(ctx, cp[0], cp[1], 43, 43, WG.gold, WG.ink, 7.5);
    ellipse(ctx, cp[0], cp[1], 29, 29, '#e7511f', WG.ink, 5);
    ellipse(ctx, cp[0] - 8, cp[1] - 9, 11, 9, '#ffb24d', null, 0, -0.5);
    ellipse(ctx, cp[0] - 10, cp[1] - 12, 4, 4, '#fff6dc');
  }

  /* ---------- arms & gauntlets ---------- */
  for (const side of [-1, 1]) {
    const M = (pts) => T.armW(pts, side);
    // upper arm
    P(M(S.upperArmL), WG.orange, [
      { pts: M([[26, -620], [-60, -620], [-60, -300], [26, -300]]), fill: WG.orangeSh },
      { pts: M([[-188, -562], [-236, -530], [-250, -490], [-214, -532], [-176, -548]]), fill: WG.orangeHi }
    ], lw);
    // elbow joint
    if (!sil) { const ep = M([[-230, -408]])[0]; ellipse(ctx, ep[0], ep[1], 36, 36, WG.silver, WG.ink, 7.5); ellipse(ctx, ep[0], ep[1], 14, 14, WG.silverDk, WG.ink, 4); }
    // gauntlet
    P(M(S.gauntletL), WG.silver, [
      { pts: M([[-64, -470], [-40, -470], [-40, -200], [-64, -200]]), fill: WG.silverSh },
      { pts: M([[-360, -330], [-120, -330], [-120, -200], [-360, -200]]), fill: WG.silverSh },
      { pts: M([[-306, -416], [-220, -442], [-158, -408], [-190, -394], [-244, -408], [-300, -380]]), fill: WG.silverHi },
      { pts: M([[-336, -270], [-174, -234], [-160, -256], [-322, -286]]), fill: WG.silverDk }
    ], lw);
    if (!sil) {
      L(M([[-330, -306], [-180, -272], [-144, -304]]), WG.gold, 9, 0.95);
      L(M([[-316, -380], [-224, -404], [-160, -370]]), '#6f7988', 5, 0.8);
      for (const [rx, ry] of [[-312, -392], [-294, -330], [-256, -252], [-192, -246], [-158, -332]]) { const p = M([[rx, ry]])[0]; ellipse(ctx, p[0], p[1], 6, 6, WG.silverHi, WG.ink, 3); }
    }
    // claws (gold)
    for (const [cp, csh, chi] of [
      [S.claw1L, [[-300, -280], [-262, -226], [-396, -70], [-420, -80], [-360, -206], [-282, -292]], [[-298, -266], [-352, -218], [-398, -112], [-388, -86], [-352, -140], [-280, -248]]],
      [S.claw2L, [[-236, -250], [-214, -250], [-250, -90], [-290, 4], [-300, -10], [-270, -130], [-240, -232]], [[-266, -244], [-302, -166], [-312, -74], [-296, -46], [-274, -116], [-244, -226]]],
      [S.claw3L, [[-196, -260], [-162, -260], [-150, -120], [-142, -62], [-156, -70], [-172, -160], [-184, -242]], [[-210, -246], [-214, -168], [-188, -92], [-166, -70], [-164, -120], [-172, -198], [-180, -242]]]
    ]) {
      P(M(cp), WG.gold, [{ pts: M(csh), fill: WG.goldSh }, { pts: M(chi), fill: WG.goldHi }], 8.5);
    }
  }

  /* ---------- pauldrons ---------- */
  for (const side of [-1, 1]) {
    const m = pts => T.warp(side === 1 ? T.mir(pts) : pts);
    P(m(S.pauldronSpikeL), WG.orange, [
      { pts: m([[-200, -700], [-160, -650], [-130, -640], [-140, -690]]), fill: WG.orangeSh },
      { pts: m([[-184, -642], [-218, -712], [-204, -712]]), fill: WG.orangeHi }
    ], 8.5);
    P(m(S.pauldronL), WG.orange, [
      { pts: m([[-260, -532], [-140, -560], [-40, -640], [-40, -500], [-262, -488]]), fill: WG.orangeSh },
      { pts: m([[-246, -552], [-190, -632], [-96, -654], [-128, -624], [-164, -596], [-214, -552], [-248, -522]]), fill: WG.orangeHi }
    ], lw);
    P(m(S.pauldronPlateL), WG.orange, [
      { pts: m([[-240, -534], [-66, -534], [-60, -520], [-230, -500]]), fill: WG.orangeSh }
    ], 8);
    if (!sil) {
      L(m([[-244, -540], [-138, -520], [-50, -560]]), WG.gold, 7.5, 0.95);
      for (const [rx, ry] of [[-194, -604], [-116, -630]]) { const p = m([[rx, ry]])[0]; ellipse(ctx, p[0], p[1], 6, 6, WG.goldHi, WG.ink, 3); }
    }
  }

  /* ---------- waist armour ---------- */
  for (const side of [-1, 1]) {
    const m = pts => T.warp(side === 1 ? T.mir(pts) : pts);
    P(m(S.sideTassetL), WG.orange, [
      { pts: m([[-180, -280], [-50, -280], [-50, -220], [-180, -220]]), fill: WG.orangeSh },
      { pts: m([[-132, -344], [-60, -336], [-74, -244], [-100, -244]]), fill: WG.orangeHi }
    ], 8.5);
    L(m([[-150, -262], [-72, -256]]), WG.silver, 7, 0.95);
  }
  P(T.warp(S.tasset), WG.orange, [
    { pts: T.warp([[-60, -340], [-20, -340], [-20, -180], [-60, -220]]), fill: WG.orangeSh }
  ], 8.5);
  P(T.warp(S.tassetPlate), WG.silver, [{ pts: T.warp([[10, -340], [40, -340], [40, -220], [10, -220]]), fill: WG.silverSh }], 7);
  if (!sil) {
    const gp = T.warp([[0, -286]])[0];
    ellipse(ctx, gp[0], gp[1], 17, 17, WG.gold, WG.ink, 4);
    ellipse(ctx, gp[0], gp[1], 7, 7, WG.orangeDk);
  }
  P(T.warp(S.belt), WG.silverDk, [
    { pts: T.warp([[-20, -410], [120, -410], [120, -300], [-20, -300]]), fill: '#4f5866' },
    { pts: T.warp([[-112, -392], [-60, -392], [-40, -340], [-100, -350]]), fill: WG.silver }
  ], 8.5);
  if (!sil) {
    const bp = T.warp([[0, -360]])[0];
    ellipse(ctx, bp[0], bp[1], 34, 34, WG.gold, WG.ink, 7);
    // mini sun crest
    trace(ctx, [[bp[0], bp[1] - 20], [bp[0] + 7, bp[1] - 4], [bp[0] + 20, bp[1]], [bp[0] + 7, bp[1] + 5], [bp[0], bp[1] + 20], [bp[0] - 7, bp[1] + 5], [bp[0] - 20, bp[1]], [bp[0] - 7, bp[1] - 4]], true, true);
    ctx.fillStyle = WG.orange; ctx.fill(); ctx.strokeStyle = WG.ink; ctx.lineWidth = 4; ctx.stroke();
  }

  /* ---------- head ---------- */
  // horns (behind helmet)
  for (const side of [-1, 1]) {
    const h = pts => T.H(side === 1 ? pts.map(([x, y]) => [-x, y]) : pts, side === 1 ? -hdShift * 0 : 0);
    const Hm = pts => T.H(side === 1 ? pts.map(([x, y]) => [-x, y]) : pts);
    P(Hm(S.hornL), WG.orange, [
      { pts: Hm([[-150, -270], [-108, -260], [-90, -180], [-160, -200]]), fill: WG.orangeSh },
      { pts: Hm([[-120, -214], [-160, -278], [-188, -300], [-180, -270], [-146, -204], [-106, -164]]), fill: WG.orangeHi }
    ], 9);
    P(Hm(S.finL), WG.orange, [{ pts: Hm([[-150, -120], [-120, -100], [-100, -40], [-150, -60]]), fill: WG.orangeSh }], 8);
    L(T.H([[side === -1 ? -100 : 100, -176], [side === -1 ? -162 : 162, -268]]), WG.goldHi, 6, 0.9);
  }
  // helmet dome
  P(T.H(S.helmet), WG.orange, [
    { pts: T.H([[6, -210], [130, -210], [130, 50], [6, 50], [46, -20], [64, -90], [54, -146], [16, -184]]), fill: WG.orangeSh },
    { pts: T.H([[-94, -150], [-34, -190], [22, -192], [-14, -172], [-68, -142], [-98, -98], [-108, -86]]), fill: WG.orangeHi }
  ], lw);
  if (!sil) {
    L(T.H([[-90, -110], [-48, -160], [0, -176], [48, -160], [90, -110]]), WG.orangeDk, 5, 0.7);
  }
  // cheek guards
  for (const side of [-1, 1]) {
    const Hm = pts => T.H(side === 1 ? pts.map(([x, y]) => [-x, y]) : pts);
    P(Hm(S.cheekL), WG.orange, [{ pts: Hm([[-132, -100], [-98, -86], [-68, -12], [-80, 18], [-110, -60]]), fill: WG.orangeSh }], 8.5);
    L(Hm([[-106, -84], [-92, -28], [-74, 14]]), WG.gold, 5.5, 0.9);
  }
  // face
  P(T.H(S.face, hdShift), WG.face, [
    { pts: T.H([[10, -150], [80, -150], [80, 40], [10, 40], [30, -8], [36, -80]], hdShift), fill: WG.faceSh },
    { pts: T.H([[-48, -112], [-28, -132], [0, -134], [-14, -116], [-36, -106]], hdShift), fill: '#ffd9ad' }
  ], 8);
  // visor / brow plate
  P(T.H(S.visor, hdShift * 0.8), WG.orange, [
    { pts: T.H([[0, -190], [90, -190], [90, -100], [0, -100], [26, -134]], hdShift * 0.8), fill: WG.orangeSh },
    { pts: T.H([[-64, -134], [-38, -156], [0, -168], [-22, -146], [-54, -124]], hdShift * 0.8), fill: WG.orangeHi }
  ], 8.5);
  if (!sil) {
    // forehead gem
    const gp = T.H([[hdShift * 0.8, -148]], 0)[0];
    ctx.save(); ctx.translate(gp[0], gp[1]); ctx.rotate(T.headRot);
    fillPts(ctx, [[0, -24], [17, 0], [0, 26], [-17, 0]], '#e7511f', { stroke: WG.ink, lw: 5, smooth: false });
    fillPts(ctx, [[0, -14], [7, 0], [0, 10], [-7, 0]], '#ffc35c', { stroke: null, smooth: false });
    ctx.restore();

    // eyes — slanted, fierce; narrow as roar rises
    const eyeNarrow = 1 - 0.34 * T.roar;
    for (const side of [-1, 1]) {
      const ex = (side === -1 ? -26 : 27) + hdShift, ey = -88 - T.roar * 5;
      const sgn = side;
      const eyePts = [[ex - 25, ey + 3], [ex - 9, ey - 9 * eyeNarrow], [ex + 20, ey - 12 * eyeNarrow], [ex + 27, ey - 3], [ex + 11, ey + 7], [ex - 12, ey + 9]];
      const ew = eyePts.map(([x, y]) => [side === 1 ? 2 * hdShift - x + 2 * 0 : x, y]);
      const E = pts => T.H(pts);
      const e2 = side === 1 ? eyePts.map(([x, y]) => [2 * (26 + hdShift) + 1 - x, y]) : eyePts;
      fillPts(ctx, E(e2), WG.eyeWhite, { stroke: WG.ink, lw: 5, smooth: true });
      const cx = side === -1 ? ex + 2 : ex - 1;
      const iris = side === -1 ? [[cx - 9, ey - 2], [cx + 1, ey - 10 * eyeNarrow], [cx + 11, ey - 3], [cx + 2, ey + 7]] : [[cx - 11, ey - 3], [cx - 1, ey - 10 * eyeNarrow], [cx + 9, ey - 2], [cx - 2, ey + 7]];
      fillPts(ctx, E(iris), WG.iris, { stroke: null, smooth: true });
      fillPts(ctx, E(iris.map(([x, y]) => [cx + (x - cx) * 0.45, ey - 1 + (y - ey) * 0.62])), '#102417', { stroke: null, smooth: true });
      fillPts(ctx, E([[cx - 4, ey - 6], [cx + 1, ey - 8], [cx - 1, ey - 3]]), '#ffffff', { stroke: null, smooth: false });
    }
    // brow lines (heavy, angry)
    const browY = -102 - T.roar * 3;
    L(T.H([[-58 + hdShift, browY + 8], [-30 + hdShift, browY - 7], [4 + hdShift, browY + 1]], 0), WG.ink, 10, 1);
    L(T.H([[-2 + hdShift, browY + 1], [30 + hdShift, browY - 8], [60 + hdShift, browY + 6]], 0), WG.ink, 10, 1);
    // nose
    L(T.H([[hdShift * 0.9 - 4, -66], [hdShift * 0.9 + 2, -52], [hdShift * 0.9 + 12, -54]]), WG.faceSh, 5.5, 0.95);
    L(T.H([[hdShift * 0.9 - 8, -50], [hdShift * 0.9 + 14, -51]]), WG.ink, 4.5, 0.7);
    // mouth
    if (T.roar < 0.08) {
      L(T.H([[-34 + hdShift, -19], [-5 + hdShift, -26], [32 + hdShift, -20]], 0), WG.ink, 8.5, 1);
      L(T.H([[-16 + hdShift, -10], [14 + hdShift, -11]], 0), WG.faceSh, 5, 1);
      fillPts(ctx, T.H([[-22 + hdShift, -22], [-11 + hdShift, -24], [-16 + hdShift, -13]], 0), WG.eyeWhite, { stroke: WG.ink, lw: 3.2, smooth: false });
    } else {
      const r0 = T.roar;
      const cav = [[-38 + hdShift, -34], [-6 + hdShift, -40], [38 + hdShift, -34], [32 + hdShift, -34 + 38 * r0], [4 + hdShift, -34 + 50 * r0], [-24 + hdShift, -34 + 36 * r0]];
      fillPts(ctx, T.H(cav), WG.mouth, { stroke: WG.ink, lw: 7.5, smooth: true });
      ctx.save(); trace(ctx, T.H(cav), true, true); ctx.clip();
      const tg = T.H([[hdShift + 0, -34 + 40 * r0]])[0];
      ellipse(ctx, tg[0], tg[1], 30, 13 + 9 * r0, WG.tongue);
      ellipse(ctx, tg[0], tg[1] - 2, 15, 4 + 3 * r0, '#f79b92');
      // upper teeth
      for (const tx of [-28, -10, 8, 26]) {
        const bx = tx + hdShift;
        fillPts(ctx, T.H([[bx - 7, -38], [bx + 7, -38], [bx + 1, -22]]), WG.eyeWhite, { stroke: WG.ink, lw: 3.8, smooth: false });
      }
      // lower teeth
      for (const tx of [-16, 2, 20]) {
        const bx = tx + hdShift;
        const by = -34 + 40 * r0;
        fillPts(ctx, T.H([[bx - 6, by + 4], [bx + 6, by + 4], [bx + 1, by - 12]]), WG.eyeWhite, { stroke: WG.ink, lw: 3.8, smooth: false });
      }
      ctx.restore();
    }
  }
  // central crest horn
  P(T.H(S.crestHorn), WG.orange, [
    { pts: T.H([[-20, -190], [0, -200], [10, -260], [0, -280]]), fill: WG.orangeSh },
    { pts: T.H([[-8, -196], [-4, -250], [0, -268], [2, -244], [2, -196]]), fill: WG.orangeHi }
  ], 8.5);
  if (!sil) L(T.H([[-12, -194], [-2, -262]]), WG.goldHi, 5, 0.9);
}

/* glowing gold line-art that grows over the silhouette during 12–15 s */
function drawWarGreymonLineArt(ctx, o, p, color = '#ffd36b') {
  if (p <= 0.01) return;
  const T = makeWG(o); const S = WG_SHAPES;
  const fdx = T.turn * 27;
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  const draw = (pts, th, lw = 5, closed = false, col = color, core = true) => {
    const a = sstep(p, th, th + 0.10);
    if (a <= 0.01) return;
    ctx.save(); ctx.globalAlpha *= a; ctx.shadowColor = col; ctx.shadowBlur = 20; ctx.strokeStyle = col; ctx.lineWidth = lw;
    trace(ctx, pts, closed, true); ctx.stroke();
    if (core) { ctx.shadowBlur = 0; ctx.strokeStyle = 'rgba(255,250,228,0.8)'; ctx.lineWidth = lw * 0.36; ctx.stroke(); }
    ctx.restore();
  };
  const M = (pts, side, arm = true) => arm ? T.armW(pts, side) : T.warp(side === 1 ? T.mir(pts) : pts);
  // 1 horns & wings
  for (const side of [-1, 1]) {
    const Hm = pts => T.H(side === 1 ? pts.map(([x, y]) => [-x, y]) : pts);
    draw(Hm(S.hornL), 0.02, 6.5);
    draw(Hm(S.crestHorn), 0.12, 5.5);
    draw(T.wingW(S.wingL, side), 0.08, 6, true, '#ffe2a0');
    draw(T.wingW(S.wingRib1, side), 0.14, 4.5, false, '#ffe2a0');
    draw(T.wingW(S.wingRib2, side), 0.18, 4.5, false, '#ffe2a0');
  }
  // 2 helmet/visor/face contour
  draw(T.H(S.helmet), 0.16, 6.5, true);
  draw(T.H(S.visor, fdx * 0.8), 0.22, 5.5, true);
  draw(T.H(S.face, fdx), 0.26, 5, true);
  // 3 chest plate, core, belt
  draw(T.warp(S.chestPlate), 0.30, 6.5, true);
  draw(T.warp(S.chestTrim), 0.34, 5.5, true);
  { const cp = T.warp([[0, -534]])[0]; ctx.save(); const a = sstep(p, 0.36, 0.46); ctx.globalAlpha *= a; ctx.shadowColor = color; ctx.shadowBlur = 24; ctx.strokeStyle = color; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(cp[0], cp[1], 42, 0, TAU); ctx.stroke(); ctx.beginPath(); ctx.arc(cp[0], cp[1], 26, 0, TAU); ctx.stroke(); ctx.restore(); }
  // 4 pauldrons
  for (const side of [-1, 1]) {
    draw(M(S.pauldronL, side, false), 0.42, 6.5, true);
    draw(M(S.pauldronPlateL, side, false), 0.46, 5, true);
  }
  draw(T.warp(S.belt), 0.48, 5.5, true);
  draw(T.warp(S.tasset), 0.52, 5.5, true);
  // 5 arms, gauntlets & claws
  for (const side of [-1, 1]) {
    draw(M(S.upperArmL, side), 0.54, 5.5, true);
    draw(M(S.gauntletL, side), 0.58, 6.5, true, '#fff0b8');
    draw(M(S.claw1L, side), 0.62, 6, true, '#ffe7a0');
    draw(M(S.claw2L, side), 0.66, 6, true, '#ffe7a0');
    draw(M(S.claw3L, side), 0.70, 6, true, '#ffe7a0');
  }
  // 6 legs
  for (const side of [-1, 1]) {
    draw(M(S.thighL, side, false), 0.60, 5.5, true);
    draw(M(S.kneeL, side, false), 0.64, 5, true);
    draw(M(S.shinL, side, false), 0.68, 5.5, true);
    draw(M(S.footL, side, false), 0.72, 5.5, true);
    draw(M(S.toeCapL, side, false), 0.76, 5, true);
  }
  ctx.restore();
}
