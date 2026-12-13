/* ================================ boot ================================== */
function boot() {
  try {
    initCore();
    initSky();
    initSea();
    initCoast();
    initLighthouse();
    initRain();
    initLightning();
    initCameraRig();
    initGame();
    initUI();
    G.stormSmooth = 1;
    G.time = 0;
    G.introT = 0;
    window.__LL = {
      MODEL_REPORT,
      G,
      ERRORS,
      ready: true,
      start: beginFromUI,
      restart: restartGame,
      state: () => ({
        state: G.state, score: G.score, oil: G.oil, storm: G.storm,
        ships: G.ships.length, barrels: G.barrels.length, wrecks: G.wrecks,
        docked: G.docked, beam: G.beam.angle, fps: PERF.fpsNow, p95: computeP95(),
        calls: G.frameStats ? G.frameStats.calls : 0,
        triangles: G.frameStats ? G.frameStats.triangles : 0,
        errors: ERRORS.count,
        entities: G.ships.length + G.barrels.length + debris.length + sparks.length + G.moorings.length
      }),
      setMouse: (x, y) => { G.mouse.x = clamp(x, 0, 1); G.mouse.y = clamp(y, 0, 1); },
      setBeam: (a) => { G.beam.angle = a; G.beam.targetAngle = a; },
      spawnShip,
      spawnBarrel,
      collectFirst: () => { if (G.barrels[0]) collectBarrel(G.barrels[0]); },
      forceWreck: () => {
        let s = G.ships.find((x) => x.state === "sailing" && !x.ambient);
        if (!s) { s = spawnShip(); }
        if (s) wreckShip(s);
      },
      killOil: () => { G.oil = 0; },
      toggleEval: () => { UI.evalPanel.hidden = !UI.evalPanel.hidden; updateEval(true); },
      perf: () => ({ fpsNow: PERF.fpsNow, fpsAvg: PERF.fpsAvg, p95: computeP95(), calls: G.frameStats.calls, tris: G.frameStats.triangles })
    };
    requestAnimationFrame(loop);
  } catch (err) {
    noteError("boot", err);
    const fatal = document.getElementById("fatal");
    const msg = document.getElementById("fatalMsg");
    if (msg) msg.textContent = "The scene failed to start: " + (err && err.message ? err.message : err);
    if (fatal) fatal.hidden = false;
    console.error(err);
  }
}

let lastFrame = performance.now();
let loopErrors = 0;

function loop(now) {
  requestAnimationFrame(loop);
  const rawDt = (now - lastFrame) / 1000;
  lastFrame = now;
  const dt = clamp(rawDt, 0, 0.05);
  G.dt = dt;
  G.time += dt;
  G.realTime = now / 1000;

  try {
    if (G.state !== "over") G.introT = Math.min(3.4, G.introT + dt);
    G.stormSmooth = damp(G.stormSmooth || 1, G.storm, 1.4, dt);
    G.uniforms.storm.value = G.stormSmooth;
    G.uniforms.time.value = G.time;

    updateFx(dt, G.time);
    updateBeam(dt, G.time);
    updateGame(dt, G.time);
    updateHud(dt);
    renderFrame();
    perfTick(now);
    updateEval(false);
  } catch (err) {
    loopErrors += 1;
    if (loopErrors < 12) noteError("loop", err);
    if (loopErrors === 12) noteError("loop", new Error("repeated frame errors, see console"));
    console.error(err);
  }
}

boot();
