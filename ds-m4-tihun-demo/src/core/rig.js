/* ---------- 鹈鹕骑车的共享骨架：一条完整剪影 + 喙/翅/腿，所有时代复用 ---------- */
const RIG = {
  w: 1000, h: 720, ground: 660,
  rear: { x: 232, y: 516, r: 144 },
  front: { x: 742, y: 516, r: 144 },
  bb: { x: 436, y: 486 },
  seat: { x: 330, y: 286 },
  head: { x: 664, y: 276 },
  crank: 46,
  hip: { x: 424, y: 330, },
  thigh: 82, shin: 88,
};

function ik(hx, hy, fx, fy, a, b, dir = 1) {
  const dx = fx - hx, dy = fy - hy;
  let d = Math.hypot(dx, dy);
  d = clamp(d, Math.abs(a - b) + .01, a + b - .01);
  const ang = Math.atan2(dy, dx);
  const cosA = clamp((a * a + d * d - b * b) / (2 * a * d), -1, 1);
  const A = Math.acos(cosA);
  return [hx + Math.cos(ang + dir * A) * a, hy + Math.sin(ang + dir * A) * a];
}

/* 鹈鹕剪影（不含喙）：尾尖 → 背 → 颈后 → 头顶 → 额 → 颊 → 喉 → 胸 → 腹 → 尾下 */
const BIRD_OUTLINE = [
  [150, 302], [206, 268], [258, 236], [318, 212], [378, 200], [430, 200],
  [462, 194], [488, 172], [508, 144], [526, 116], [550, 96], [578, 82],
  [606, 82], [626, 94], [626, 112], [616, 128], [596, 140], [578, 152],
  [566, 180], [556, 214], [552, 250], [558, 288], [544, 322], [504, 348],
  [452, 362], [388, 364], [322, 348], [268, 322], [214, 306], [176, 308],
];

/**
 * @param t 秒
 * @param o.spin 踏板转速倍率；o.open 张嘴 0..1；o.lean 倾角增量；o.head 头部微动幅度
 */
function rigFrame(t, o = {}) {
  const spin = o.spin ?? 1;
  const wheelAng = (t * 4.35 * spin) % TAU;
  const pedal = (t * 1.18 * spin + .4) * TAU;
  const bob = Math.sin(pedal * 2) * 2.2 * spin;
  const rot = (o.lean ?? 0) + Math.sin(t * 1.6) * .008 * spin;
  const open = o.open ?? 0;
  const H = [RIG.hip.x, RIG.hip.y];

  const T = (p) => {
    const dx = p[0] - H[0], dy = p[1] - H[1];
    const c = Math.cos(rot), s = Math.sin(rot);
    return [H[0] + dx * c - dy * s, H[1] + dx * s + dy * c + bob];
  };
  const P = (x, y) => T([x, y]);

  const B = {
    rear: RIG.rear, front: RIG.front, bb: RIG.bb, seat: RIG.seat, head: RIG.head,
    wheelAng, pedal,
    saddle: [[246, 272], [268, 258], [318, 260], [330, 272], [300, 282], [256, 280]],
    handle: catmull([[664, 276], [668, 246], [678, 236], [702, 234], [716, 242]], 8),
    tubes: [
      [[330, 286], [240, 512]],
      [[330, 286], [436, 486]],
      [[436, 486], [240, 512]],
      [[330, 286], [664, 276]],
      [[436, 486], [664, 276]],
      [[664, 276], [742, 516]],
    ],
    chainring: { x: RIG.bb.x, y: RIG.bb.y, r: 54 },
    cog: { x: RIG.rear.x, y: RIG.rear.y, r: 18 },
  };
  B.chain = [
    [[RIG.bb.x - 54, RIG.bb.y - 30], [RIG.rear.x + 18, RIG.rear.y - 26]],
    [[RIG.bb.x - 54, RIG.bb.y + 30], [RIG.rear.x + 18, RIG.rear.y + 26]],
  ];

  const ped = [];
  for (let i = 0; i < 2; i++) {
    const a = pedal + i * Math.PI;
    ped.push([RIG.bb.x + Math.cos(a) * RIG.crank, RIG.bb.y + Math.sin(a) * RIG.crank, a]);
  }
  const legs = ped.map((p, i) => {
    const foot = [p[0] + 10, p[1] - 8];
    const knee = ik(H[0] + i * 4, H[1] + bob, foot[0], foot[1], RIG.thigh, RIG.shin, 1);
    return { hip: [H[0] + i * 4, H[1] + bob], knee, foot, pedal: p, near: i === 0, angle: p[2] };
  });

  const body = catmull(BIRD_OUTLINE.map(T), 5);

  const headX = 594 + Math.sin(t * 1.9) * 1.6, headY = 96 + bob + Math.cos(t * 1.5) * 1.2;
  // 喙：上颌有厚度的楔形；下颌一条线；喉囊挂在下面
  const lift = open * 30;
  const upTop = catmull([P(610, 82), P(700, 86), P(800, 96), P(888, 112)], 6);
  const upBot = catmull([P(882, 128), P(792, 116), P(690, 106), P(610, 108)], 6);
  const beakUp = upTop.concat(upBot);
  const beakLow = catmull([P(606, 110), P(700, 122 + lift * .5), P(800, 138 + lift * .9), P(866, 144 + lift)], 8);
  const pouch = catmull([
    P(608, 112), P(658, 148 + lift * .5), P(726, 192 + lift * .95), P(800, 174 + lift * .6), P(860, 144 + lift * .8),
  ], 8);

  const bird = {
    body,
    head: { x: T([594, 96])[0] + (headX - 594), y: T([594, 96])[1] + (headY - 96), r: 36 },
    beak: { upper: beakUp, lower: beakLow, pouch, open },
    eye: { x: T([602, 84])[0], y: T([602, 84])[1], r: 5 },
    crest: [T([556, 66]), T([542, 52]), T([566, 58])],
    wingFold: catmull([P(452, 206), P(400, 236), P(340, 276), P(292, 312), P(340, 336), P(408, 312), P(456, 262), P(452, 206)], 6),
    wingArm: catmull([P(458, 214), P(544, 244), P(632, 250), P(702, 234)], 8),
    wingTip: [P(702, 234), P(716, 226), P(718, 240), P(706, 246)],
    legs,
    feet: legs.map(l => l.foot),
    hip: [H[0], H[1] + bob],
    bob, rot,
  };
  return { bike: B, bird, t, bob, pedal, wheelAng, ground: RIG.ground };
}

function wheelSpokes(ctx, x, y, r, ang, n, color, width) {
  ctx.save();
  ctx.strokeStyle = color; ctx.lineWidth = width; ctx.lineCap = 'round';
  for (let i = 0; i < n; i++) {
    const a = ang + i / n * TAU;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); ctx.stroke();
  }
  ctx.restore();
}

function webbedFoot(ctx, x, y, ang, size, color) {
  ctx.save();
  ctx.translate(x, y); ctx.rotate(clamp(ang * .3, -.4, .4));
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(size * .45, -size * .26, size * .96, -size * .16);
  ctx.quadraticCurveTo(size * .78, 0, size * .98, size * .18);
  ctx.quadraticCurveTo(size * .5, size * .3, 0, size * .14);
  ctx.closePath(); ctx.fill();
  ctx.restore();
}

/* 自行车通用画法：留给各时代做轻量覆写 */
function drawWheels(ctx, R, color, width, spokes = 12) {
  ctx.save();
  ctx.strokeStyle = color; ctx.lineWidth = width;
  for (const w of [R.bike.rear, R.bike.front]) {
    ctx.beginPath(); ctx.arc(w.x, w.y, w.r, 0, TAU); ctx.stroke();
    ctx.lineWidth = width * .45;
    ctx.beginPath(); ctx.arc(w.x, w.y, w.r - width * 1.6, 0, TAU); ctx.stroke();
    ctx.lineWidth = width * .4;
    for (let i = 0; i < spokes; i++) {
      const a = R.wheelAng + i / spokes * TAU;
      ctx.beginPath(); ctx.moveTo(w.x, w.y);
      ctx.lineTo(w.x + Math.cos(a) * (w.r - width * 2), w.y + Math.sin(a) * (w.r - width * 2)); ctx.stroke();
    }
    ctx.lineWidth = width;
  }
  ctx.restore();
}
