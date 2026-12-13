/* ---------- 笔刷工坊：隐藏的 WEBGL p5 实例，用 p5.brush 一次性画好每个时代的底图 ---------- */
const BrushLab = (() => {
  let q = null, pg = null, ready = false;
  let pending = null, doneResolve = null;
  const waiters = [];

  function createHelpers() {
    const H = {
      scaleBrushes: (s) => brush.scaleBrushes(s),
      set: (name, color, weight) => brush.set(name, color, weight),
      stroke: (c, w) => brush.stroke(c, w),
      noStroke: () => brush.noStroke(),
      strokeWeight: (w) => brush.strokeWeight(w),
      fill: (c, a) => brush.fill(c, a),
      noFill: () => brush.noFill(),
      wash: (c, a) => brush.wash(c, a),
      noWash: () => brush.noWash(),
      hatch: (ang, gap) => brush.hatch(ang, gap),
      noHatch: () => brush.noHatch(),
      hatchStyle: (a, b, c) => brush.hatchStyle(a, b, c),
      mass: (a, b) => brush.mass(a, b),
      noMass: () => brush.noMass(),
      wiggle: (n) => brush.wiggle(n),
      field: (n) => brush.field(n),
      noField: () => brush.noField(),
      clip: (x, y, w2, h2) => brush.clip(x, y, w2, h2),
      noClip: () => brush.noClip(),
      line: (pts) => {
        if (typeof pts[0] === 'number') brush.line(pts[0], pts[1], pts[2], pts[3]);
        else for (let i = 0; i < pts.length - 1; i++) brush.line(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1]);
      },
      circle: (x, y, r) => brush.circle(x, y, r),
      rect: (x, y, w2, h2, mode) => brush.rect(x, y, w2, h2, mode),
      arc: (x, y, w2, h2, a1, a2) => brush.arc(x, y, w2, h2, a1, a2),
      polygon: (pts) => brush.polygon(pts),
      spline: (pts) => brush.spline(pts),
      beginShape: () => brush.beginShape(),
      vertex: (x, y) => brush.vertex(x, y),
      endShape: (close) => brush.endShape(close),
    };
    return H;
  }
  const HELP = createHelpers();

  function init() {
    return new Promise((resolve) => {
      q = new p5((sk) => {
        sk.setup = () => {
          sk.pixelDensity(1);
          sk.createCanvas(64, 64, sk.WEBGL);
          sk.frameRate(60);
          brush.instance(sk);
          brush.scaleBrushes(2);          // 全局只缩放一次；各时代用 strokeWeight 微调
          pg = sk.createGraphics(W, H, sk.WEBGL);
          pg.pixelDensity(1);
          ready = true;
          resolve();
        };
        sk.draw = () => {
          if (!pending) { sk.clear(); return; }
          const job = pending; pending = null;
          try {
            pg.clear();
            pg.push();
            pg.translate(-W / 2, -H / 2);
            brush.load(pg);
            job.fn(HELP, W, H);
            brush.load();
            pg.pop();
            job.ok = true;
          } catch (e) { job.err = e; }
          job.afterFlush = true;
        };
      }, document.getElementById('brushhost'));
    });
  }

  /* 等两帧，确保 p5.brush 已经把笔触 flush 到 WEBGL 缓冲 */
  function nextFrames(n = 2) {
    return new Promise(res => {
      let i = 0;
      const tick = () => (++i >= n ? res() : requestAnimationFrame(tick));
      requestAnimationFrame(tick);
    });
  }

  async function paint(fn, opts = {}) {
    await init();
    const job = { fn, scale: opts.scale ?? 3.4 };
    pending = job;
    await nextFrames(3);
    while (!job.afterFlush) await nextFrames(1);
    await nextFrames(1);
    if (job.err) throw job.err;
    const c = document.createElement('canvas');
    c.width = W; c.height = H;
    c.getContext('2d').drawImage(pg.canvas, 0, 0);
    return c;
  }

  return { paint, init };
})();
