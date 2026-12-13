/* =====================================================================
   BOOT — resize, simulation, capture API, render loop
   ===================================================================== */
addEventListener('resize', () => {
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(window.innerWidth, window.innerHeight, false);
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  resizeHud();
  drawHud();
});

$('title').addEventListener('click', startGame);
$('pause').addEventListener('click', resumeGame);
$('over').addEventListener('click', restart);
$('clear').addEventListener('click', restart);

if (CAPTURE || SIM_MODE) {
  // deterministic run for recording and headless checks
  let seed = 20261213;
  Math.random = () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

window.__mario = { game, player, Sfx };
resizeHud();
buildLevel();
resetPlayer();
drawHud();

if (SIM_MODE) {
  window.__NO_AUDIO = true;
  game.started = true;
  game.state = 'playing';
  game.elapsed = 5;
  auto.reset();
  const log = [];
  let lastX = 0;
  for (let i = 0; i < 60 * 90; i++) {
    tick(1 / 60);
    if (i % 15 === 0) {
      log.push({
        t: +(i / 60).toFixed(2), x: +player.pos.x.toFixed(2), y: +player.pos.y.toFixed(2),
        z: +player.pos.z.toFixed(2), st: game.state, score: game.score, coins: game.coinCount,
        lives: game.lives, wp: auto.idx, mode: auto.mode,
      });
    }
    if (game.state === 'gameover' || game.cleared) break;
  }
  window.__sim = {
    state: game.state, cleared: game.cleared, score: game.score, coins: game.coinCount,
    lives: game.lives, time: +game.time.toFixed(1), playTime: +game.playTime.toFixed(2),
    x: +player.pos.x.toFixed(2), y: +player.pos.y.toFixed(2), events: auto.events, log,
  };
} else if (CAPTURE) {
  window.__NO_AUDIO = true;
  window.__world = { player, game, camera, scene, renderer, enemies, colliders, blocks, coins, auto };
  window.__demo = {
    ready: true,
    step(n = 1) {
      for (let i = 0; i < n; i++) tick(1 / 60);
      renderer.render(scene, camera);
      return this.state();
    },
    state() {
      return {
        state: game.state, x: +player.pos.x.toFixed(2), y: +player.pos.y.toFixed(2), z: +player.pos.z.toFixed(2),
        score: game.score, coins: game.coinCount, lives: game.lives, time: +game.time.toFixed(1),
        cleared: game.cleared, winT: +game.winT.toFixed(2), playTime: +game.playTime.toFixed(2),
        done: game.cleared && game.winT > 5.2,
      };
    },
    render() { renderer.render(scene, camera); },
    events() { return auto.events; },
  };
  renderer.render(scene, camera);
} else {
  let last = performance.now();
  let acc = 0;
  function frame(now) {
    requestAnimationFrame(frame);
    const dt = Math.min(0.1, (now - last) / 1000);
    last = now;
    if (game.state !== 'paused') {
      acc += dt;
      let steps = 0;
      while (acc >= FIXED && steps < 8) {
        tick(FIXED);
        acc -= FIXED;
        steps++;
      }
    } else {
      acc = 0;
    }
    renderer.render(scene, camera);
  }
  renderer.render(scene, camera);
  requestAnimationFrame(frame);
}
