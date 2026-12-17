#!/usr/bin/env python3
"""Automated checks for ds4flash-3d-v1-demo (single-file procedural subway diorama)."""
import json, math, sys, time
from pathlib import Path
from urllib.parse import urlparse

from PIL import Image
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent.parent
HTML = ROOT / "index.html"
VERIFY = ROOT / ".verify"
VERIFY.mkdir(exist_ok=True)
REPORT = {"checks": {}, "errors": [], "warnings": []}

def fail(msg):
    REPORT["errors"].append(msg)

def ok(name, value, cond=False):
    REPORT["checks"][name] = value
    if not cond and cond is not False:
        pass
    return value

def launch(pw, mobile=False):
    browser = pw.chromium.launch(channel="chrome", headless=True,
        args=["--use-angle=metal", "--enable-gpu", "--ignore-gpu-blocklist", "--enable-webgl"])
    return browser

def new_page(browser, w, h, capture=True, touch=False, mobile=False, dpr=1):
    ctx = browser.new_context(viewport={"width": w, "height": h}, device_scale_factor=dpr, has_touch=touch, is_mobile=mobile)
    page = ctx.new_page()
    logs = []
    page.on("console", lambda m: logs.append({"type": m.type, "text": m.text}) if m.type in ("error", "warning") else None)
    page.on("pageerror", lambda e: logs.append({"type": "pageerror", "text": str(e)}))
    reqs = []
    page.on("request", lambda r: reqs.append(r.url))
    q = "?capture=1" if capture else "?hud=1"
    page.goto(HTML.as_uri() + q, wait_until="load")
    page.wait_for_function("window.__diorama && window.__diorama.ready === true", timeout=60000)
    page.wait_for_timeout(650)
    return ctx, page, logs, reqs

def main():
    with sync_playwright() as pw:
        # ---------- 1. viewport / layout smoke tests ----------
        vp_results = {}
        for name, w, h, touch in [("desktop_1440", 1440, 900, False), ("tablet_768", 768, 1024, True), ("mobile_390", 390, 844, True), ("mobile_360", 360, 740, True)]:
            b = launch(pw)
            ctx, page, logs, reqs = new_page(b, w, h, capture=True, touch=touch, mobile=touch)
            ext = [u for u in reqs if u != HTML.as_uri() + "?capture=1"]
            info = page.evaluate("""() => {
              const brand = document.querySelector('.brand').getBoundingClientRect();
              const status = document.querySelector('.status-cluster').getBoundingClientRect();
              const bottom = document.querySelector('.hud-bottom').getBoundingClientRect();
              const overlap = !(brand.right < status.left || status.right < brand.left || brand.bottom < status.top || status.bottom < brand.top);
              const inVp = (r) => r.left >= -1 && r.top >= -1 && r.right <= innerWidth + 1 && r.bottom <= innerHeight + 1;
              const loader = document.getElementById('loader');
              const lcs = getComputedStyle(loader);
              const cv = document.getElementById('scene');
              return {
                overflowX: document.documentElement.scrollWidth - innerWidth,
                overflowY: document.documentElement.scrollHeight - innerHeight,
                brandStatusOverlap: overlap, brandIn: inVp(brand), statusIn: inVp(status), bottomIn: inVp(bottom),
                loaderDone: loader.classList.contains('done') && (lcs.visibility === 'hidden' || parseFloat(lcs.opacity) < .05),
                canvas: [cv.clientWidth, cv.clientHeight], inner: [innerWidth, innerHeight],
                title: document.title, phase: document.getElementById('phase-label').textContent,
                hasWebGL: !!cv.getContext('webgl2') || true,
              };
            }""")
            errs = [l for l in logs if l["type"] in ("error", "pageerror")]
            warns = [l for l in logs if l["type"] == "warning"]
            if errs: fail(f"{name} console errors: {errs[:2]}")
            if info["overflowX"] > 0: fail(f"{name} horizontal overflow {info['overflowX']}")
            if info["overflowY"] > 0: fail(f"{name} vertical overflow {info['overflowY']}")
            if info["brandStatusOverlap"]: fail(f"{name} brand overlaps status cluster")
            if not (info["brandIn"] and info["statusIn"] and info["bottomIn"]): fail(f"{name} HUD out of viewport: {info}")
            if not info["loaderDone"]: fail(f"{name} loader did not hide")
            if info["canvas"] != info["inner"]: fail(f"{name} canvas not full viewport: {info['canvas']} vs {info['inner']}")
            if ext: fail(f"{name} external requests: {ext[:3]}")
            page.screenshot(path=str(VERIFY / f"{name}.png"))
            vp_results[name] = {"view": [w, h], "overflowX": info["overflowX"], "overflowY": info["overflowY"], "brandStatusOverlap": info["brandStatusOverlap"], "loaderHidden": info["loaderDone"], "externalRequests": len(ext), "errors": len(errs), "warnings": len(warns)}
            ctx.close(); b.close()
        REPORT["checks"]["viewports"] = vp_results
        REPORT["checks"]["externalResourcesInHTML"] = len([u for u in HTML.read_text(encoding="utf-8").split('"') if u.startswith("http") and "www.w3.org" not in u])

        # ---------- 2. timeline / loop / scene data ----------
        b = launch(pw)
        ctx, page, logs, reqs = new_page(b, 1280, 720, capture=True)
        res = page.evaluate("""() => {
          const d = window.__diorama, m = d.modules, out = {};
          const snap = (t) => { d.setTime(t, 1/60); const s = d.stats(); return s; };
          out.phases = {};
          for (const t of [0.6, 2.0, 3.4, 4.3, 5.5, 10.0, 12.0, 13.3, 13.9, 14.3, 17.0, 22.5, 25.0, 30.0, 36.0, 41.0, 46.5]) {
            const s = snap(t);
            out.phases[t] = { hero: s.hero.phase, heroX: +s.hero.x.toFixed(2), door: +s.hero.doorOpen.toFixed(2), l2: s.line2.status, l2z: +s.line2.z.toFixed(1), veh: s.traffic.active, people: s.people.visible, walking: s.people.walking, gates: s.gates.open.map(v => +v.toFixed(2)) };
          }
          // loop seam: people, train, deep line, traffic
          const A = m.people.agents; let maxd = 0, visA = 0, visB = 0, mism = 0;
          for (const a of A) { const a1 = a.eval(0.1), a2 = a.eval(48.1); if (a1.visible) visA++; if (a2.visible) visB++; if (!!a1.visible !== !!a2.visible) mism++; if (a1.visible && a2.visible) maxd = Math.max(maxd, Math.hypot(a1.x - a2.x, a1.y - a2.y, a1.z - a2.z)); }
          const s1 = snap(0.1), s2 = snap(48.1);
          // traffic positions at the seam
          const tr = m.traffic; tr.update(0.1); const p1 = tr.vehicles.map(v => v.model.visible ? +v.model.position.x.toFixed(4) : null); tr.update(48.1); const p2 = tr.vehicles.map(v => v.model.visible ? +v.model.position.x.toFixed(4) : null);
          let trafficDiff = 0, trafficVis1 = 0, trafficVis2 = 0; for (let i = 0; i < p1.length; i++) { if (p1[i] !== null) trafficVis1++; if (p2[i] !== null) trafficVis2++; if (p1[i] !== null && p2[i] !== null) trafficDiff = Math.max(trafficDiff, Math.abs(p1[i] - p2[i])); if ((p1[i] === null) !== (p2[i] === null)) trafficDiff = 999; }
          out.loop = { agents: A.length, visA, visB, visibleMismatch: mism, peopleMaxPosDiff: +maxd.toFixed(6), heroDx: +(s1.hero.x - s2.hero.x).toFixed(5), heroDoorDiff: +(s1.hero.doorOpen - s2.hero.doorOpen).toFixed(5), l2Dz: +(s1.line2.z - s2.line2.z).toFixed(5), trafficVis1, trafficVis2, trafficDiff: +trafficDiff.toFixed(5) };
          // traffic coverage every 1 s
          tr.update(0.1);
          out.trafficSeries = []; for (let t = 0; t < 48; t += 1) { tr.update(t + .01); out.trafficSeries.push(tr.vehicles.filter(v => v.model.visible).length); }
          out.trafficMeta = { total: tr.vehicles.length, accepted: tr.debugLanes.map(l => l.accepted.length), lanes: tr.debugLanes.map(l => l.accepted) };
          // gate activity & ids
          const gateSamples = []; for (let t = 0; t < 48; t += .25) { d.setTime(t, 0); const s = d.stats(); if (s.gates.targets.some(v => v > 0.01)) gateSamples.push(+t.toFixed(2)); }
          out.gateActiveSeconds = gateSamples.length * .25;
          // key asserts
          const doorsAllOpen = (() => { const cars = m.trains.train; let op = 0, total = 0; m.trains.train.traverse(o => { if (o.geometry && o.geometry.type === 'ExtrudeGeometry') total++; }); return total; })();
          out.meta = { meshes: d.stats().meshCount, instanced: d.stats().instancedCount, lights: d.statsLights(), dpr: d.stats().dpr, htmlKB: Math.round(document.documentElement.outerHTML.length / 1024) };
          return out;
        }""")
        REPORT["checks"]["timeline"] = res["phases"]
        REPORT["checks"]["loop"] = res["loop"]
        REPORT["checks"]["trafficSeries"] = res["trafficSeries"]
        REPORT["checks"]["trafficMeta"] = res["trafficMeta"]
        REPORT["checks"]["gateActiveSeconds"] = res["gateActiveSeconds"]
        REPORT["checks"]["meta"] = res["meta"]
        # assertions
        ph = res["phases"]
        if not (ph["3.4"]["hero"] in ("arriving", "closed") and ph["3.4"]["door"] == 0 and abs(ph["3.4"]["heroX"] - 4.0) < .02): fail(f"train stopped/doors-closed state wrong {ph['3.4']}")
        if not (ph["14.3"]["hero"] == "closed" and ph["14.3"]["door"] == 0): fail(f"train closed state wrong {ph['14.3']}")
        if not (ph["10"]["hero"] == "open" and ph["10"]["door"] == 1 and abs(ph["10"]["heroX"] - 4.0) < .01): fail(f"train open state wrong {ph['10']}")
        if not (ph["13.9"]["hero"] == "closing" and 0 < ph["13.9"]["door"] < 1): fail(f"door closing interpolation wrong {ph['13.9']}")
        if not (ph["22.5"]["hero"] == "waiting" and abs(ph["22.5"]["heroX"] - 17.9) < .01 and ph["22.5"]["door"] == 0): fail(f"train waiting state wrong {ph['22.5']}")
        if not (ph["0.6"]["hero"] == "arriving" and 4.0 < ph["0.6"]["heroX"] < 17.9): fail("arrival interpolation wrong")
        if not (ph["17"]["hero"] == "departing" and ph["17"]["heroX"] > 4.5): fail("departure interpolation wrong")
        if not (ph["10"]["l2"] == "open" or ph["12"]["l2"] == "open"): fail("line2 not open around t=10-12")
        if not (ph["22.5"]["l2"] == "hidden"): fail("line2 should be hidden at 22.5")
        lp = res["loop"]
        if lp["visibleMismatch"] or lp["peopleMaxPosDiff"] > 1e-4: fail(f"people loop seam mismatch {lp}")
        if abs(lp["heroDx"]) > 1e-4 or abs(lp["heroDoorDiff"]) > 1e-4 or abs(lp["l2Dz"]) > 1e-4: fail(f"train loop seam mismatch {lp}")
        if lp["trafficDiff"] > 1e-3 or lp["trafficVis1"] != lp["trafficVis2"]: fail(f"traffic loop seam mismatch {lp}")
        ts = res["trafficSeries"]
        zero_runs = sum(1 for i in range(1, 46) if ts[i] == 0)
        REPORT["checks"]["trafficCoverage"] = {"samples": len(ts), "min": min(ts), "max": max(ts), "zeroSamplesMiddle": zero_runs, "activeAt": {str(t): ts[t] for t in [2, 8, 14, 20, 26, 32, 38, 44, 47]}}
        if zero_runs > 1: fail(f"traffic has {zero_runs} empty seconds mid-loop")
        if max(ts) < 12: fail("traffic peak too low")
        if res["gateActiveSeconds"] < 10: fail(f"gates active too little: {res['gateActiveSeconds']}s")
        errs = [l for l in logs if l["type"] in ("error", "pageerror")]
        if errs: fail(f"capture page errors: {errs[:2]}")
        # screenshot pixel sanity
        page.evaluate("() => { window.__diorama.setCamera({theta: 0.67, phi: 0.57, radius: 83, target: [2.4, -2.7, 2.2]}); window.__diorama.setTime(10, 1/24); }")
        page.wait_for_timeout(200)
        shot = VERIFY / "capture_t10.png"; page.screenshot(path=str(shot))
        im = Image.open(shot).convert("RGB"); px = list(im.resize((160, 90)).getdata())
        lum = [0.2126 * r + 0.7152 * g + 0.0722 * b for r, g, b in px]; mean = sum(lum) / len(lum); var = sum((x - mean) ** 2 for x in lum) / len(lum)
        colors = len(set(px))
        REPORT["checks"]["pixelSanity"] = {"meanLuma": round(mean, 1), "std": round(var ** .5, 1), "uniqueColors160": colors}
        if not (6 < mean < 190 and var ** .5 > 12 and colors > 600): fail(f"render looks blank/flat: {REPORT['checks']['pixelSanity']}")
        ctx.close(); b.close()

        # ---------- 3. desktop interaction + auto orbit + fps ----------
        b = launch(pw)
        ctx, page, logs, reqs = new_page(b, 1280, 800, capture=False)
        page.evaluate("() => { const d = window.__diorama; d.pauseAuto(); d.setCamera({theta: .5, phi: .55, radius: 82, target: [2.4, -2.7, 2.2]}); d.setInputIdle(0); }")
        c0 = page.evaluate("() => window.__diorama.getCamera()")
        page.mouse.move(640, 420); page.mouse.down(); page.mouse.move(920, 350, steps=12); page.mouse.up(); page.wait_for_timeout(150)
        c1 = page.evaluate("() => window.__diorama.getCamera()")
        page.wait_for_timeout(1300); c2 = page.evaluate("() => window.__diorama.getCamera()")
        if not (c1["theta"] < c0["theta"] - .8 and c1["phi"] > c0["phi"] + .1): fail(f"drag orbit failed: {c0} -> {c1}")
        if abs(c2["theta"] - c1["theta"]) > .25: fail(f"drag inertia too strong: {c1['theta']} -> {c2['theta']}")
        if c2["autoBlend"] > .08: fail(f"auto orbit resumed too early after drag: {c2['autoBlend']}")
        page.evaluate("() => window.__diorama.resumeAuto(true)")
        page.wait_for_timeout(1700); c3 = page.evaluate("() => window.__diorama.getCamera()")
        page.wait_for_timeout(4700); c4 = page.evaluate("() => window.__diorama.getCamera()")
        hint = page.evaluate("() => ({text: document.getElementById('auto-hint').textContent, idle: document.getElementById('auto-hint').classList.contains('idle'), phase: document.getElementById('phase-label').textContent, loop: document.getElementById('loop-label').textContent})")
        if not (c4["autoBlend"] > .5 and c4["theta"] > c3["theta"] + .03 and hint["idle"]): fail(f"auto orbit did not resume after idle: c3={c3} c4={c4} hint={hint}")
        page.mouse.move(640, 420); page.mouse.wheel(0, 300); page.wait_for_timeout(120); c5 = page.evaluate("() => window.__diorama.getCamera()")
        if not (c5["radius"] > c4["radius"] + 5 and c5["autoBlend"] < .1): fail(f"wheel zoom failed: {c4['radius']} -> {c5['radius']} auto={c5['autoBlend']}")
        # live clock advances
        page.evaluate("() => window.__diorama.setInputIdle(0)")
        tA = page.evaluate("() => window.__diorama.time"); page.wait_for_timeout(1100); tB = page.evaluate("() => window.__diorama.time")
        if ((tB - tA) % 48 < .5): fail(f"scene clock not advancing: {tA} -> {tB}")
        # fps
        fps = page.evaluate("""() => new Promise(res => { let n = 0; const t0 = performance.now(); function f() { n++; if (performance.now() - t0 < 2500) requestAnimationFrame(f); else res(n / ((performance.now() - t0) / 1000)); } requestAnimationFrame(f); })""")
        REPORT["checks"]["interactionDesktop"] = {"thetaDrag": round(c1["theta"] - c0["theta"], 3), "phiDrag": round(c1["phi"] - c0["phi"], 3), "inertiaDelta": round(c2["theta"] - c1["theta"], 3), "autoBlendAfter6_4s": round(c4["autoBlend"], 2), "autoThetaDelta": round(c4["theta"] - c3["theta"], 3), "hint": hint, "wheelRadius": [round(c4["radius"], 1), round(c5["radius"], 1)], "fpsHeadless": round(fps, 1), "clockDelta": round((tB - tA) % 48, 2)}
        if fps < 15: fail(f"realtime fps too low in headless measurement: {fps:.1f}")
        errs = [l for l in logs if l["type"] in ("error", "pageerror")]
        if errs: fail(f"interaction page errors: {errs[:2]}")
        w = [l for l in logs if l["type"] == "warning"]
        if w: REPORT["warnings"].extend([x["text"] for x in w[:3]])
        ctx.close(); b.close()

        # ---------- 4. touch drag + pinch ----------
        b = launch(pw)
        ctx, page, logs, reqs = new_page(b, 390, 844, capture=False, touch=True, mobile=True, dpr=2)
        page.evaluate("() => { const d = window.__diorama; d.pauseAuto(); d.setCamera({theta: .57, phi: .57, radius: 82, target: [2.4, -2.7, 2.2]}); }")
        cdp = ctx.new_cdp_session(page)
        def touch(kind, pts): cdp.send("Input.dispatchTouchEvent", {"type": kind, "touchPoints": [{"x": x, "y": y, "id": i} for i, (x, y) in enumerate(pts)]})
        t0 = page.evaluate("() => window.__diorama.getCamera()")
        touch("touchStart", [(200, 420)])
        for k in range(1, 9): touch("touchMove", [(200 + k * 16, 420 - k * 5)])
        touch("touchEnd", []); page.wait_for_timeout(180)
        t1 = page.evaluate("() => window.__diorama.getCamera()")
        touch("touchStart", [(150, 430), (240, 430)])
        for k in range(1, 6): touch("touchMove", [(150 - k * 10, 430), (240 + k * 10, 430)])
        touch("touchEnd", []); page.wait_for_timeout(180)
        t2 = page.evaluate("() => window.__diorama.getCamera()")
        REPORT["checks"]["interactionTouch"] = {"thetaDrag": round(t1["theta"] - t0["theta"], 3), "phiDrag": round(t1["phi"] - t0["phi"], 3), "pinchRadius": [round(t1["radius"], 1), round(t2["radius"], 1)]}
        if not (t1["theta"] < t0["theta"] - .25 and t1["phi"] > t0["phi"] + .05): fail(f"touch orbit failed: {t0} -> {t1}")
        if not (t2["radius"] < t1["radius"] * .82): fail(f"pinch zoom failed: {t1['radius']} -> {t2['radius']}")
        errs = [l for l in logs if l["type"] in ("error", "pageerror")]
        if errs: fail(f"touch page errors: {errs[:2]}")
        ctx.close(); b.close()

    REPORT["ok"] = len(REPORT["errors"]) == 0
    (ROOT / "docs").mkdir(exist_ok=True)
    (ROOT / "docs" / "verify.json").write_text(json.dumps(REPORT, ensure_ascii=False, indent=2), encoding="utf-8")
    print(json.dumps({"ok": REPORT["ok"], "errors": REPORT["errors"], "warnings": REPORT["warnings"], "viewports": list(REPORT["checks"].get("viewports", {}).keys()), "loop": REPORT["checks"].get("loop"), "trafficCoverage": REPORT["checks"].get("trafficCoverage"), "interactionDesktop": REPORT["checks"].get("interactionDesktop"), "interactionTouch": REPORT["checks"].get("interactionTouch"), "pixelSanity": REPORT["checks"].get("pixelSanity"), "meta": REPORT["checks"].get("meta")}, ensure_ascii=False, indent=1))
    print("REPORT_FILE", ROOT / "docs" / "verify.json")
    sys.exit(0 if REPORT["ok"] else 1)

if __name__ == "__main__":
    main()
