/* 成片播放器：把场景、转场、字幕、颗粒串成 60 秒；同时提供逐帧渲染接口 */
(function () {
  const T = window.T;
  let p5inst = null, live = true, paused = false, t0 = 0, startAt = 0;

  T.initScene = (s) => {
    if (s._ready) return;
    if (s.init) s.init();
    s._ready = true;
  };

  T.draw = function (t) {
    T.time = t;
    const at = T.sceneAt(t);
    const i = at.i, u = at.u, dur = at.dur;
    const s = T.scenes[i];
    if (!s) return;
    T.initScene(s);

    noTint();
    randomSeed(T.hash(i, 7) % 100000);
    T.type.clear();
    background(s.paper || '#efe7d7');
    push();
    translate(-T.W / 2, -T.H / 2);
    noStroke();
    s.draw(u, dur, t, s);
    if (s.grain) T.grainOverlay(s.grain);
    pop();

    if (s.frame) T.drawFrame(s);
    if (i > 0 && u < 0.30) T.passBar(u / 0.30, s);
    T.titleCard(t);
    if (s.caption !== false && t > 1.45) T.caption(i, u, dur, s);
    if (i === T.N - 1) T.endCard(t);
  };

  T.drawFrame = function (s) {
    const w = s.frameWidth || 22;
    const ink = T.rgba(s.frameInk || '#2a2118', 0.45);
    const soft = T.rgba(s.frameInk || '#2a2118', 0.3);
    T.type.strokeRect(w / 2, w / 2, T.W - w, T.H - w, { color: s.frameColor || '#d8cbb2', w: w });
    T.type.strokeRect(w + 3, w + 3, T.W - w * 2 - 6, T.H - w * 2 - 6, { color: ink, w: 1.6 });
    T.type.strokeRect(3, 3, T.W - 6, T.H - 6, { color: ink, w: 1.6 });
    const k = 26;
    for (const c of [[w, w], [T.W - w, w], [w, T.H - w], [T.W - w, T.H - w]]) {
      T.type.line(c[0] - k, c[1], c[0] + k, c[1], { color: soft, w: 1 });
      T.type.line(c[0], c[1] - k, c[0], c[1] + k, { color: soft, w: 1 });
    }
  };

  window.setup = function () {
    const c = createCanvas(T.W, T.H, WEBGL);
    c.parent('art');
    pixelDensity(1);
    strokeCap(ROUND);
    strokeJoin(ROUND);
    textFont('Georgia');
    T.type.init();
    brush.load();
    brush.scaleBrushes(9);
    T.grain = T.makeGrain();

    const q = new URLSearchParams(location.search);
    live = q.get('capture') !== '1';
    if (!live) document.body.classList.add('capture');
    T.ready = true;
    window.__ready = true;
    window.__render = (t) => { T.time = t; redraw(); };
    window.__meta = () => ({
      w: T.W, h: T.H, dur: T.DUR, scenes: T.scenes.map((s) => ({ id: s.id, zh: s.zh, name: s.name })),
    });

    if (!live) {
      noLoop();
      T.draw(parseFloat(q.get('t') || '0'));
      return;
    }
    noLoop();
    startAt = parseFloat(q.get('t') || '0');
    t0 = performance.now() - startAt * 1000;
    if (q.get('paused') === '1') paused = true;
    loopLive();
    const hint = document.getElementById('hint');
    if (hint) hint.addEventListener('click', async () => {
      hint.textContent = 'rendering score… 正在合成配乐';
      await T.playLive(T.time);
      hint.textContent = 'sound on · 声音已开';
      setTimeout(() => document.body.classList.add('playing'), 300);
    });
    window.addEventListener('keydown', (e) => {
      if (e.code === 'Space') { paused = !paused; e.preventDefault(); }
      if (e.code === 'ArrowRight') { t0 -= 2800; }
      if (e.code === 'ArrowLeft') { t0 += 2800; }
    });
  };

  function loopLive() {
    requestAnimationFrame(loopLive);
    if (paused) return;
    const now = performance.now();
    T.time = T.mod((now - t0) / 1000, T.DUR);
    redraw();
  }

  window.draw = function () {
    if (!T.ready) return;
    T.draw(T.time);
  };

  T.seek = (t) => { t0 = performance.now() - t * 1000; T.time = t; };
})();
