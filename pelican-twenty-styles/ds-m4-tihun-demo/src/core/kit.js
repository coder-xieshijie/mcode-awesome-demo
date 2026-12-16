/* ---------- 时代工具箱：自行车 + 鹈鹕的通用画法，各时代只改笔触与配色 ---------- */
function drawBike(g, R, o = {}) {
  const ink = o.ink ?? '#222', frame = o.frame ?? ink, tire = o.tire ?? ink;
  const lw = o.lineW ?? 4, spokeW = o.spokeW ?? lineW0(lw);
  const { bike } = R;
  g.save();
  g.lineCap = 'round'; g.lineJoin = 'round';
  // 轮
  for (const w of [bike.rear, bike.front]) {
    g.strokeStyle = tire; g.lineWidth = lw * .9;
    g.beginPath(); g.arc(w.x, w.y, w.r, 0, TAU); g.stroke();
    if (o.rim !== false) {
      g.lineWidth = lw * .35;
      g.beginPath(); g.arc(w.x, w.y, w.r - lw * 1.8, 0, TAU); g.stroke();
    }
    if (o.spokes !== false) {
      g.lineWidth = lw * .3;
      const n = o.spokeCount ?? 12;
      for (let i = 0; i < n; i++) {
        const a = R.wheelAng + i / n * TAU;
        g.beginPath(); g.moveTo(w.x, w.y);
        g.lineTo(w.x + Math.cos(a) * (w.r - lw * 2), w.y + Math.sin(a) * (w.r - lw * 2)); g.stroke();
      }
    }
    if (o.hub !== false) {
      g.fillStyle = o.hub ?? tire;
      g.beginPath(); g.arc(w.x, w.y, lw * .9, 0, TAU); g.fill();
    }
  }
  // 链
  if (o.chain !== false) {
    g.strokeStyle = o.chain ?? 'rgba(40,40,40,.55)'; g.lineWidth = lw * .34;
    for (const c of bike.chain) { g.beginPath(); g.moveTo(c[0][0], c[0][1]); g.lineTo(c[1][0], c[1][1]); g.stroke(); }
    g.beginPath(); g.arc(bike.chainring.x, bike.chainring.y, bike.chainring.r, 0, TAU); g.stroke();
    g.beginPath(); g.arc(bike.cog.x, bike.cog.y, bike.cog.r, 0, TAU); g.stroke();
  }
  // 曲柄与踏板
  if (o.crank !== false) {
    g.strokeStyle = o.crank ?? frame; g.lineWidth = lw * .7;
    for (const leg of R.bird.legs) {
      g.beginPath(); g.moveTo(bike.bb.x, bike.bb.y); g.lineTo(leg.pedal[0], leg.pedal[1]); g.stroke();
      g.save(); g.translate(leg.pedal[0], leg.pedal[1]);
      g.fillStyle = o.pedal ?? frame; g.fillRect(-lw * 1.3, -lw * .45, lw * 4, lw * .9); g.restore();
    }
  }
  // 车架
  g.strokeStyle = frame; g.lineWidth = lw;
  for (const [a, b] of bike.tubes) { g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke(); }
  g.beginPath();
  g.moveTo(bike.handle[0][0], bike.handle[0][1]);
  for (const p of bike.handle) g.lineTo(p[0], p[1]);
  g.stroke();
  if (o.saddle !== false) {
    g.beginPath(); poly(g, bike.saddle);
    g.fillStyle = o.saddle ?? frame; g.fill();
  }
  g.restore();
}
const lineW0 = (lw) => lw * .3;

function birdBodyPath(g, R) { poly(g, closed(R.bird.body)); }

function drawBirdFlat(g, R, o = {}) {
  const ink = o.ink ?? '#222';
  const body = o.body ?? '#f6f0e0';
  const wing = o.wing ?? shade(body, -.06);
  const lw = o.lineW ?? 4;
  const { bird } = R;
  g.save();
  g.lineJoin = 'round'; g.lineCap = 'round';

  // 腿（在身体后面）
  if (o.legs !== false) {
    for (const leg of bird.legs) {
      if (o.legFill) {
        poly(g, ribbon([leg.hip, leg.knee, leg.foot], lw * 7, lw * 3.4, { bulge: .12 }));
        g.fillStyle = o.legFill; g.fill();
        if (o.legLine !== false) { g.strokeStyle = ink; g.lineWidth = lw * .7; g.stroke(); }
      } else {
        g.strokeStyle = o.legColor ?? ink; g.lineWidth = lw * 2.2;
        g.beginPath(); g.moveTo(leg.hip[0], leg.hip[1]);
        g.lineTo(leg.knee[0], leg.knee[1]); g.lineTo(leg.foot[0], leg.foot[1]); g.stroke();
      }
      if (o.feet !== false) webbedFoot(g, leg.foot[0] - lw, leg.foot[1] + lw * .5, leg.angle, lw * 8, o.footColor ?? ink);
    }
  }

  // 身体
  birdBodyPath(g, R);
  if (o.fill !== false) { g.fillStyle = body; g.fill(); }
  if (o.bodyGrad) {
    g.save(); birdBodyPath(g, R); g.clip();
    const gr = g.createLinearGradient(0, 70, 0, 360);
    o.bodyGrad.forEach(([p, c]) => gr.addColorStop(p, c));
    g.fillStyle = gr; g.fillRect(120, 40, 560, 360); g.restore();
  }
  if (o.outline !== false) { g.strokeStyle = o.outlineColor ?? ink; g.lineWidth = lw; g.stroke(); }

  // 翅：收拢的一片 + 搭在车把上的前翅
  g.beginPath(); poly(g, ribbon(bird.wingArm, lw * 7, lw * 3.6, { bulge: .1 }));
  g.fillStyle = o.wingArm ?? wing; g.fill();
  if (o.outline !== false) { g.strokeStyle = o.outlineColor ?? ink; g.lineWidth = lw * .8; g.stroke(); }
  g.beginPath(); poly(g, bird.wingFold);
  g.fillStyle = wing; g.fill();
  if (o.outline !== false) { g.strokeStyle = o.outlineColor ?? ink; g.lineWidth = lw * .7; g.stroke(); }
  if (o.feathers !== false) {
    g.strokeStyle = o.featherColor ?? ink; g.globalAlpha *= (o.featherAlpha ?? .5); g.lineWidth = lw * .45;
    for (let i = 0; i < 5; i++) {
      g.beginPath();
      g.moveTo(444 - i * 10, 238 + i * 16);
      g.quadraticCurveTo(392 - i * 8, 268 + i * 10, 344 - i * 4, 300 - i * 3); g.stroke();
    }
    g.globalAlpha /= (o.featherAlpha ?? .5);
  }

  // 喙
  if (o.pouch !== false) {
    g.beginPath(); poly(g, bird.beak.pouch);
    g.fillStyle = o.pouch ?? 'rgba(200,176,142,.45)'; g.fill();
    if (o.outline !== false) { g.strokeStyle = o.outlineColor ?? ink; g.lineWidth = lw * .4; g.stroke(); }
  }
  g.beginPath(); poly(g, bird.beak.upper);
  g.fillStyle = o.beak ?? body; g.fill();
  if (o.outline !== false) { g.strokeStyle = o.outlineColor ?? ink; g.lineWidth = lw * .8; g.stroke(); }
  g.beginPath(); poly(g, bird.beak.lower, false);
  g.strokeStyle = o.outlineColor ?? ink; g.lineWidth = lw * .6; g.stroke();

  // 眼与冠羽
  g.beginPath(); g.arc(bird.eye.x, bird.eye.y, lw * 1.1, 0, TAU);
  g.fillStyle = o.eye ?? ink; g.fill();
  if (o.crest !== false) {
    g.strokeStyle = o.outlineColor ?? ink; g.lineWidth = lw * .6;
    g.beginPath(); g.moveTo(bird.crest[0][0], bird.crest[0][1]);
    for (const p of bird.crest) g.lineTo(p[0], p[1]); g.stroke();
  }
  g.restore();
}

/* 画框：统一的“实体边框”做法，材质交给各时代 */
function panelFrame(g, w, h, o = {}) {
  const b = o.width ?? 120;
  g.save();
  if (o.base) { g.fillStyle = o.base; g.fillRect(0, 0, w, b); g.fillRect(0, h - b, w, b); g.fillRect(0, 0, b, h); g.fillRect(w - b, 0, b, h); }
  if (o.groove) {
    g.strokeStyle = o.groove; g.lineWidth = o.grooveW ?? 2;
    g.strokeRect(b - 8, b - 8, w - (b - 8) * 2, h - (b - 8) * 2);
  }
  if (o.innerShadow !== false) {
    const grd = g.createLinearGradient(0, b, 0, b + 80);
    grd.addColorStop(0, 'rgba(0,0,0,.35)'); grd.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = grd; g.fillRect(b, b, w - b * 2, 80);
    const grd2 = g.createLinearGradient(0, h - b, 0, h - b - 60);
    grd2.addColorStop(0, 'rgba(0,0,0,.3)'); grd2.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = grd2; g.fillRect(b, h - b - 60, w - b * 2, 60);
    const grd3 = g.createLinearGradient(b, 0, b + 40, 0);
    grd3.addColorStop(0, 'rgba(0,0,0,.28)'); grd3.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = grd3; g.fillRect(b, b, 40, h - b * 2);
    const grd4 = g.createLinearGradient(w - b, 0, w - b - 40, 0);
    grd4.addColorStop(0, 'rgba(0,0,0,.28)'); grd4.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = grd4; g.fillRect(w - b - 40, b, 40, h - b * 2);
  }
  g.restore();
}

/* 地面投影 */
function groundShadow(g, R, color = 'rgba(40,30,16,.18)', rx = 330) {
  g.save(); g.fillStyle = color;
  g.beginPath(); g.ellipse(492, 664, rx, 15, 0, 0, TAU); g.fill(); g.restore();
}
