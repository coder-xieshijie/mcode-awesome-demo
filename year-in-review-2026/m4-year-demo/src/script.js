(function () {
  "use strict";
  var d = document;
  d.documentElement.className += " js";

  /* 1. 报告口径：仪器实测 / 本人自述 */
  var body = d.body;
  var segs = d.querySelectorAll(".seg button");
  function setMode(m) {
    body.classList.toggle("mode-self", m === "self");
    body.classList.toggle("mode-measured", m !== "self");
    for (var i = 0; i < segs.length; i++) {
      segs[i].setAttribute("aria-pressed", segs[i].getAttribute("data-mode") === m ? "true" : "false");
    }
  }
  for (var s = 0; s < segs.length; s++) {
    segs[s].addEventListener("click", function () { setMode(this.getAttribute("data-mode")); });
  }

  /* 2. 口头禅采样器 */
  var rows = Array.prototype.slice.call(d.querySelectorAll(".phr tbody tr"));
  var box = d.getElementById("sampler");
  var elPhrase = d.getElementById("smp-phrase"),
      elCount = d.getElementById("smp-count"),
      elNote = d.getElementById("smp-note"),
      elEx = d.getElementById("smp-ex"),
      elSrc = d.getElementById("smp-src"),
      elI = d.getElementById("smp-i");
  var cur = 0;
  function show(k) {
    if (!rows.length) return;
    cur = ((k % rows.length) + rows.length) % rows.length;
    var r = rows[cur];
    rows.forEach(function (x) { x.classList.toggle("on", x === r); });
    elPhrase.textContent = r.getAttribute("data-phrase");
    elCount.textContent = r.getAttribute("data-count");
    elNote.textContent = r.getAttribute("data-note");
    elEx.textContent = r.getAttribute("data-ex");
    elSrc.textContent = r.getAttribute("data-src");
    elI.textContent = (cur + 1 < 10 ? "0" : "") + (cur + 1);
    box.classList.remove("swap");
    void box.offsetWidth;
    box.classList.add("swap");
  }
  rows.forEach(function (r, k) {
    r.addEventListener("click", function () { show(k); });
    r.addEventListener("keydown", function (e) {
      if (e.key === "Enter" || e.key === " ") { e.preventDefault(); show(k); }
    });
  });
  var btn = d.getElementById("smp-btn");
  if (btn) btn.addEventListener("click", function () { show(cur + 1); });

  /* 3. 借口驳回章 */
  var cards = Array.prototype.slice.call(d.querySelectorAll(".excuse"));
  function stamp(card) {
    card.classList.remove("stamped");
    void card.offsetWidth;
    card.classList.add("stamped");
    var b = card.querySelector(".stamp-btn");
    if (b) { b.textContent = "已驳回"; b.setAttribute("aria-pressed", "true"); }
  }
  cards.forEach(function (c) {
    var b = c.querySelector(".stamp-btn");
    if (b) b.addEventListener("click", function () { stamp(c); });
  });
  var all = d.getElementById("stamp-all");
  if (all) all.addEventListener("click", function () {
    cards.forEach(function (c, k) { setTimeout(function () { stamp(c); }, k * 110); });
  });

  /* 4. 判词卡盖章：滚到可见时落下 */
  var seal = d.getElementById("seal");
  if (seal) {
    if ("IntersectionObserver" in window) {
      var io = new IntersectionObserver(function (es) {
        es.forEach(function (e) {
          if (e.isIntersecting) { seal.classList.add("in"); io.disconnect(); }
        });
      }, { threshold: 0.35 });
      io.observe(seal);
    } else {
      seal.classList.add("in");
    }
  }
})();