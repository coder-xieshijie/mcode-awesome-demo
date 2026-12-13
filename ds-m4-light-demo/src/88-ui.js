/* ================================ UI ==================================== */
const UI = {};

function initUI() {
  installCssGrain();

  UI.title = document.getElementById("titleScreen");
  UI.over = document.getElementById("overScreen");
  UI.hud = document.getElementById("hud");
  UI.score = document.getElementById("scoreVal");
  UI.combo = document.getElementById("combo");
  UI.oilFill = document.getElementById("oilFill");
  UI.oilVal = document.getElementById("oilVal");
  UI.stormPips = document.getElementById("stormPips");
  UI.wreckPips = document.getElementById("wreckPips");
  UI.hint = document.getElementById("hint");
  UI.toast = document.getElementById("toast");
  UI.reticle = document.getElementById("reticle");
  UI.flashEl = document.getElementById("flash");
  UI.evalPanel = document.getElementById("evalPanel");
  UI.overKanji = document.getElementById("overKanji");
  UI.overReason = document.getElementById("overReason");
  UI.statScore = document.getElementById("statScore");
  UI.statDocked = document.getElementById("statDocked");
  UI.statWrecks = document.getElementById("statWrecks");
  UI.statStorm = document.getElementById("statStorm");
  G.flashEl = UI.flashEl;

  // storm/wreck pips
  UI.stormPips.innerHTML = "";
  for (let i = 0; i < WORLD.maxStorm; i++) {
    const p = document.createElement("i");
    p.className = "pip";
    UI.stormPips.appendChild(p);
  }
  UI.wreckPips.innerHTML = "";
  for (let i = 0; i < WORLD.maxWrecks; i++) {
    const p = document.createElement("i");
    p.className = "wreck-pip";
    UI.wreckPips.appendChild(p);
  }

  // model report lists
  const fList = document.getElementById("mFeatures");
  const lList = document.getElementById("mLimits");
  fList.innerHTML = MODEL_REPORT.featuresImplemented.map((x) => "<li>" + escapeHtml(x) + "</li>").join("");
  lList.innerHTML = MODEL_REPORT.knownLimitations.map((x) => "<li>" + escapeHtml(x) + "</li>").join("");
  document.getElementById("mStamp").textContent =
    MODEL_REPORT.title + " · build " + MODEL_REPORT.build + " · three.js r" + THREE_VERSION;

  UI.entityGrid = document.getElementById("entityGrid");

  document.getElementById("startBtn").addEventListener("click", beginFromUI);
  document.getElementById("againBtn").addEventListener("click", () => { restartGame(); });

  window.addEventListener("mousemove", onPointerMove, { passive: true });
  window.addEventListener("pointerdown", onPointerDown);
  window.addEventListener("keydown", onKeyDown);
  window.addEventListener("blur", () => { G.paused = true; });
  window.addEventListener("focus", () => { G.paused = false; });

  G.ui = {
    updateHover: (b) => {
      if (!UI.reticle) return;
      UI.reticle.classList.toggle("hot", !!b);
    }
  };

  UI.hintTimer = 0;
}

function escapeHtml(s) {
  return String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}

function beginFromUI() {
  if (G.state === "playing") return;
  if (G.state === "over") { hideGameOver(); restartGame(); return; }
  UI.title.classList.add("is-hidden");
  setTimeout(() => { UI.title.hidden = true; }, 720);
  UI.over.hidden = true;
  UI.hud.hidden = false;
  requestAnimationFrame(() => UI.hud.classList.add("is-live"));
  startGame();
  toast(MESSAGES.start, 2200);
  document.getElementById("app").focus();
}

function showGameOver(reason) {
  if (G.state !== "over") return;
  UI.overKanji.textContent = reason === "dark" ? "灯尽" : "座礁";
  UI.overReason.textContent = reason === "dark"
    ? "The wick drank the last of the oil. One by one the lanterns on the coast went dark."
    : "Three hulls are open on the rocks. The harbor is quiet, and the storm is not.";
  UI.statScore.textContent = String(G.score);
  UI.statDocked.textContent = String(G.docked);
  UI.statWrecks.innerHTML = G.wrecks + "<small>/3</small>";
  UI.statStorm.textContent = String(G.storm);
  UI.over.hidden = false;
  requestAnimationFrame(() => UI.over.classList.remove("is-hidden"));
  UI.hud.classList.remove("is-live");
  UI.hud.hidden = true;
}

function hideGameOver() {
  UI.over.classList.add("is-hidden");
  setTimeout(() => { UI.over.hidden = true; }, 620);
}

let toastTimer = null;
function toast(text, ms = 1500) {
  if (!UI.toast) return;
  UI.toast.innerHTML = escapeHtml(text);
  UI.toast.classList.add("show");
  if (toastTimer) clearTimeout(toastTimer);
  toastTimer = setTimeout(() => UI.toast.classList.remove("show"), ms);
}

function projectToScreen(v3) {
  const v = v3.clone().project(G.camera);
  return new THREE.Vector2((v.x * 0.5 + 0.5) * window.innerWidth, (-v.y * 0.5 + 0.5) * window.innerHeight);
}

function showFloater(v3, text, cls = "", size = "") {
  const p = projectToScreen(v3);
  const el = document.createElement("div");
  el.className = "floater " + cls + " " + size;
  el.textContent = text;
  el.style.left = p.x + "px";
  el.style.top = p.y + "px";
  document.body.appendChild(el);
  setTimeout(() => el.remove(), 1400);
}

function showFloaterAt(obj, text, cls = "", size = "") {
  const v = new THREE.Vector3();
  obj.getWorldPosition(v);
  showFloater(v, text, cls, size);
}

function updateHud(dt) {
  if (!UI.score) return;
  const scoreText = String(G.score);
  if (UI.score.textContent !== scoreText) UI.score.textContent = scoreText;
  const mult = Math.min(5, G.combo);
  UI.combo.textContent = mult > 1 ? "×" + (1 + (mult - 1) * 0.25).toFixed(2) : "";
  UI.combo.classList.toggle("on", mult > 1);

  const frac = clamp(G.oil / WORLD.oilMax, 0, 1);
  UI.oilFill.style.width = (frac * 100).toFixed(1) + "%";
  UI.oilVal.textContent = String(Math.ceil(G.oil));
  document.body.classList.toggle("oil-low", frac < 0.25);

  const pips = UI.stormPips.children;
  for (let i = 0; i < pips.length; i++) {
    pips[i].className = "pip" + (i < G.storm - 1 ? " storm-on" : i < G.storm ? " on" : "");
  }
  const wp = UI.wreckPips.children;
  for (let i = 0; i < wp.length; i++) {
    wp[i].className = "wreck-pip" + (i < G.wrecks ? " broken" : "");
  }

  if (G.state === "playing" && G.elapsed > 14) UI.hint.classList.add("fade");
  if (G.state === "playing") UI.hintTimer += dt;
}

/* ----------------------------- pointer input ----------------------------- */
function onPointerMove(e) {
  G.mouse.x = clamp(e.clientX / window.innerWidth, 0, 1);
  G.mouse.y = clamp(e.clientY / window.innerHeight, 0, 1);
  G.pointer.x = e.clientX;
  G.pointer.y = e.clientY;
  if (UI.reticle) {
    UI.reticle.style.transform = "translate(" + e.clientX + "px," + e.clientY + "px)";
  }
}

function onPointerDown(e) {
  if (e.target && e.target.closest && e.target.closest("button")) return;
  if (G.state === "playing" && G.hoverBarrel) {
    collectBarrel(G.hoverBarrel);
  }
}

function onKeyDown(e) {
  if (e.key === "e" || e.key === "E") {
    const hidden = UI.evalPanel.hidden;
    UI.evalPanel.hidden = !hidden;
    if (!hidden) return;
    updateEval(true);
    return;
  }
  if (e.key === "r" || e.key === "R") {
    if (G.state === "playing" || G.state === "over") {
      hideGameOver();
      restartGame();
    }
    return;
  }
  if ((e.key === " " || e.key === "Enter") && G.state === "title") {
    e.preventDefault();
    beginFromUI();
  }
}

/* ------------------------------- eval panel ------------------------------- */
const PERF = {
  frames: 0,
  start: performance.now(),
  last: performance.now(),
  times: new Float32Array(180),
  cursor: 0,
  filled: 0,
  fpsAvg: 0,
  fpsNow: 0,
  p95: 0,
  lastEval: 0,
  samples: []
};

function perfTick(now) {
  const dt = now - PERF.last;
  PERF.last = now;
  if (dt > 0 && dt < 1000) {
    PERF.times[PERF.cursor] = dt;
    PERF.cursor = (PERF.cursor + 1) % PERF.times.length;
    PERF.filled = Math.min(PERF.filled + 1, PERF.times.length);
    PERF.samples.push(dt);
  }
  PERF.frames += 1;
  PERF.fpsAvg = (PERF.frames * 1000) / (now - PERF.start);
  if (PERF.frames > 6) {
    const inst = 1000 / Math.max(dt, 0.01);
    PERF.fpsNow = PERF.fpsNow ? lerp(PERF.fpsNow, inst, 0.12) : inst;
  }
}

function computeP95() {
  const n = PERF.filled;
  if (n < 8) return 0;
  const arr = Array.prototype.slice.call(PERF.times, 0, n).sort((a, b) => a - b);
  const idx = Math.min(n - 1, Math.floor(n * 0.95));
  return arr[idx];
}

function updateEval(force) {
  if (!UI.evalPanel) return;
  if (!force && UI.evalPanel.hidden) return;
  if (!force && performance.now() - PERF.lastEval < 240) return;
  PERF.lastEval = performance.now();
  PERF.p95 = computeP95();
  const stats = G.frameStats || { calls: 0, triangles: 0 };
  const set = (id, value, warn) => {
    const el = document.getElementById(id);
    if (!el) return;
    el.textContent = value;
    el.classList.toggle("warn", !!warn);
  };
  set("mFpsNow", PERF.fpsNow.toFixed(1));
  set("mFpsAvg", PERF.fpsAvg.toFixed(1));
  set("mP95", PERF.p95.toFixed(2) + " ms", PERF.p95 > 22);
  set("mCalls", String(stats.calls));
  set("mTris", (stats.triangles / 1000).toFixed(1) + "k");
  set("mErrors", String(ERRORS.count), ERRORS.count > 0);

  const counts = {
    ships: G.ships.length,
    barrels: G.barrels.length,
    debris: debris.length,
    sparks: sparks.length,
    moorings: G.moorings.length,
    waveCrests: G.crests ? G.crests.length : 0
  };
  const total = Object.keys(counts).reduce((a, k) => a + counts[k], 0);
  set("mEntities", String(total));

  const eg = document.getElementById("entityGrid");
  if (eg) {
    eg.innerHTML = Object.keys(counts).map((k) =>
      '<span class="k">' + k + '</span><span class="v">' + counts[k] + "</span>"
    ).join("");
  }

  const clock = document.getElementById("evalClock");
  if (clock) clock.textContent = PERF.fpsAvg ? Math.round(performance.now() / 1000) + "s" : "—";

  // adaptive quality: only in play, and only step downward when clearly slow
  if (G.state === "playing" && G.elapsed > 4) {
    if (PERF.fpsNow < 44 && RENDER_SCALE > 0.8) {
      setRenderScale(RENDER_SCALE - 0.12);
    } else if (PERF.fpsNow > 58 && RENDER_SCALE < MAX_RENDER_SCALE - 0.02) {
      setRenderScale(RENDER_SCALE + 0.04);
    }
  }
}
