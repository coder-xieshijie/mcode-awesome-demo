#!/usr/bin/env python3
"""Automated checks for Midnight Line (single-file procedural subway diorama)."""
import json, math, sys, time
from datetime import datetime
from pathlib import Path

from PIL import Image, ImageStat
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent.parent
INDEX = ROOT / "index.html"
VERIFY_DIR = ROOT / ".verify"
VERIFY_DIR.mkdir(exist_ok=True)
OUT_JSON = ROOT / "docs" / "verify.json"
REPORT = {"ok": False, "generatedAt": datetime.now().astimezone().isoformat(timespec="seconds"), "checks": {}, "errors": [], "warnings": []}
ARGS = ["--use-angle=metal", "--enable-gpu", "--ignore-gpu-blocklist", "--enable-webgl"]


def fail(msg): REPORT["errors"].append(msg)
def warn(msg): REPORT["warnings"].append(msg)
def check(name, value, cond):
    REPORT["checks"][name] = value
    return cond


def launch(pw):
    return pw.chromium.launch(channel="chrome", headless=True, args=ARGS)


def open_page(browser, width, height, query, touch=False, mobile=False, dpr=1):
    ctx = browser.new_context(viewport={"width": width, "height": height}, device_scale_factor=dpr, has_touch=touch, is_mobile=mobile)
    page = ctx.new_page()
    logs, reqs = [], []
    page.on("console", lambda m: logs.append({"type": m.type, "text": m.text}) if m.type in ("error", "warning") else None)
    page.on("pageerror", lambda e: logs.append({"type": "pageerror", "text": str(e)}))
    page.on("request", lambda r: reqs.append(r.url))
    page.goto(INDEX.as_uri() + query, wait_until="load", timeout=120000)
    page.wait_for_function("window.__diorama && window.__diorama.ready === true", timeout=120000)
    page.wait_for_timeout(650)
    return ctx, page, logs, reqs


def errs_warns(logs):
    return ([l for l in logs if l["type"] in ("error", "pageerror")], [l for l in logs if l["type"] == "warning"])


def layout_checks(pw):
    results = {}
    for name, w, h, touch in [("desktop_1440", 1440, 900, False), ("tablet_1024", 1024, 768, False), ("phone_390", 390, 844, True), ("phone_360", 360, 740, True)]:
        b = launch(pw)
        ctx, page, logs, reqs = open_page(b, w, h, "?hud=1&dpr=1", touch=touch, mobile=touch)
        info = page.evaluate("""() => {
          const r = (sel) => { const b = document.querySelector(sel).getBoundingClientRect(); return {left:b.left, top:b.top, right:b.right, bottom:b.bottom, width:b.width, height:b.height}; };
          const inVp = (x) => x.left >= -1 && x.top >= -1 && x.right <= innerWidth + 1 && x.bottom <= innerHeight + 1;
          const brand = r('.brand'), status = r('.status-cluster'), bottom = r('.hud-bottom');
          const overlap = !(brand.right <= status.left || status.right <= brand.left || brand.bottom <= status.top || status.bottom <= brand.top);
          const loader = document.getElementById('loader');
          const lcs = getComputedStyle(loader);
          const cv = document.getElementById('scene');
          const range = document.createRange(); range.selectNodeContents(document.querySelector('h1'));
          const hintTouch = getComputedStyle(document.querySelector('.hint.touch')).display;
          const hintDesktop = getComputedStyle(document.querySelector('.hint.desktop')).display;
          return {
            overflowX: document.documentElement.scrollWidth - innerWidth, overflowY: document.documentElement.scrollHeight - innerHeight,
            overlap, brandIn: inVp(brand), statusIn: inVp(status), bottomIn: inVp(bottom),
            loaderDone: loader.classList.contains('done') && (lcs.visibility === 'hidden' || parseFloat(lcs.opacity) < .05),
            canvas: [cv.clientWidth, cv.clientHeight], inner: [innerWidth, innerHeight],
            titleLines: range.getClientRects().length, hintTouch, hintDesktop,
            phase: document.getElementById('phase-label').textContent, title: document.title,
            touchClass: document.body.classList.contains('touch'),
          };
        }""")
        errs, warns = errs_warns(logs)
        ext = [u for u in reqs if not u.startswith(INDEX.as_uri())]
        ok = True
        ok &= check(f"layout.{name}.noOverflow", {"x": info["overflowX"], "y": info["overflowY"]}, info["overflowX"] <= 0 and info["overflowY"] <= 0)
        if info["overflowX"] > 0 or info["overflowY"] > 0: fail(f"{name}: document overflows viewport")
        if info["overlap"]: ok = False; fail(f"{name}: brand overlaps status cluster")
        if not (info["brandIn"] and info["statusIn"] and info["bottomIn"]): ok = False; fail(f"{name}: HUD outside viewport")
        if not info["loaderDone"]: ok = False; fail(f"{name}: loader still visible")
        if info["canvas"] != info["inner"]: ok = False; fail(f"{name}: canvas is not full viewport")
        if info["titleLines"] > 1 and w <= 390: warn(f"{name}: h1 wraps onto {info['titleLines']} lines")
        if touch and not (info["hintTouch"] != "none" and info["hintDesktop"] == "none"): ok = False; fail(f"{name}: touch hints not switched on")
        if not touch and info["hintTouch"] != "none": warn(f"{name}: touch hint visible on desktop")
        if errs: ok = False; fail(f"{name}: console errors: {errs[:2]}")
        if ext: ok = False; fail(f"{name}: external requests: {ext[:3]}")
        results[name] = {"ok": ok, "info": info, "errors": errs, "warnings": warns, "externalRequests": ext}
        ctx.close(); b.close()
    REPORT["checks"]["layout"] = results
    return all(v["ok"] for v in results.values())


def render_checks(pw):
    b = launch(pw)
    ctx, page, logs, reqs = open_page(b, 1600, 900, "?hud=0&dpr=1")
    # let the default view run briefly, then capture it without HUD
    page.wait_for_timeout(900)
    img_path = VERIFY_DIR / "render_1600.jpg"
    page.screenshot(path=str(img_path), type="jpeg", quality=92)
    im = Image.open(img_path).convert("RGB")
    stat = ImageStat.Stat(im)
    colors = len(im.resize((400, 225)).getcolors(maxcolors=100000) or [])
    mean = sum(stat.mean) / 3
    std = sum(stat.stddev) / 3
    dark_frac = sum(1 for p in im.resize((160, 90)).getdata() if sum(p) / 3 < 6) / (160 * 90)
    errs, warns = errs_warns(logs)
    ext = [u for u in reqs if not u.startswith(INDEX.as_uri())]
    ok = check("render.brightnessMean", round(mean, 2), mean > 8)
    ok &= check("render.brightnessStd", round(std, 2), std > 10)
    ok &= check("render.sampledColors", colors, colors > 1200)
    ok &= check("render.darkPixelFraction", round(dark_frac, 3), dark_frac < .72)
    ok &= check("render.externalRequests", ext, len(ext) == 0)
    ok &= check("render.consoleErrors", errs, len(errs) == 0)
    if not ok: fail("render: image or console sanity check failed")
    REPORT["checks"]["render"] = {"ok": ok, "screenshot": str(img_path.relative_to(ROOT)), "mean": round(mean, 2), "std": round(std, 2), "colors": colors, "errors": errs, "warnings": warns}
    ctx.close(); b.close()
    return ok


def loop_and_timeline_checks(pw):
    b = launch(pw)
    ctx, page, logs, reqs = open_page(b, 1280, 800, "?capture=1&dpr=1")
    # exact periodicity of all deterministic state
    a = page.evaluate("() => JSON.stringify(window.__diorama.sampleLoop(0.1))")
    c = page.evaluate("() => JSON.stringify(window.__diorama.sampleLoop(48.1))")
    bjson = page.evaluate("() => JSON.stringify(window.__diorama.sampleLoop(12.3))")
    djson = page.evaluate("() => JSON.stringify(window.__diorama.sampleLoop(60.3))")
    periodic = check("loop.periodic_0p1_vs_48p1", a == c, a == c) and check("loop.periodic_12p3_vs_60p3", bjson == djson, bjson == djson)
    if not periodic: fail("loop: deterministic state is not 48 s periodic")
    # timeline probes
    samples = {}
    for t in [4.5, 7.5, 12.5, 13.5, 17.5, 21.0, 30.5, 36.0, 40.0]:
        s = page.evaluate("(t) => { const s = window.__diorama.sampleLoop(t); return { main: s.main, line2: s.line2, active: s.people.filter(p => p.active).length, boarders: s.people.filter(p => p.active && p.type === 'boarder').length, alighters: s.people.filter(p => p.active && p.type === 'alighter').length, lower: s.people.filter(p => p.active && p.type === 'lower').length, concourse: s.people.filter(p => p.active && p.type === 'concourse').length, traffic: s.traffic }; }", t)
        samples[str(t)] = s
    REPORT["checks"]["timeline_samples"] = {k: {"phase": v["main"]["phase"], "x": round(v["main"]["x"], 3), "door": round(v["main"]["door"], 3), "line2z": round(v["line2"]["z"], 3), "line2door": round(v["line2"]["door"], 3), "active": v["active"], "boarders": v["boarders"], "alighters": v["alighters"], "traffic": int(sum(1 for x in v["traffic"] if abs(x) < 26.0))} for k, v in samples.items()}
    s75 = samples["7.5"]; s125 = samples["12.5"]; s175 = samples["17.5"]; s21 = samples["21.0"]; s305 = samples["30.5"]
    ok = check("train.at_platform_door_open_at_7p5", {"phase": s75["main"]["phase"], "door": s75["main"]["door"]}, s75["main"]["phase"] == "open" and s75["main"]["door"] == 1)
    ok &= check("train.closing_between_0_and_1_at_12p5", round(s125["main"]["door"], 3), 0 < s125["main"]["door"] < 1)
    ok &= check("train.departing_at_17p5", {"phase": s175["main"]["phase"], "x": round(s175["main"]["x"], 3)}, s175["main"]["phase"] == "departing" and s175["main"]["x"] > 0.5)
    ok &= check("train.in_tunnel_at_21", {"phase": s21["main"]["phase"], "x": round(s21["main"]["x"], 3)}, s21["main"]["phase"] == "tunnel" and abs(s21["main"]["x"] - 18.6) < .01)
    ok &= check("train.second_arrival_doors_open_at_30p5", s305["main"]["phase"], s305["main"]["phase"] == "open")
    ok &= check("line2.dwell_doors_open_at_7p5", {"z": round(s75["line2"]["z"], 3), "door": round(s75["line2"]["door"], 3)}, abs(s75["line2"]["z"] - 7.45) < .01 and s75["line2"]["door"] == 1)
    ok &= check("crowd.active_at_7p5", s75["active"], s75["active"] >= 45)
    ok &= check("crowd.boarders_and_alighters_at_7p5", {"boarders": s75["boarders"], "alighters": s75["alighters"]}, s75["boarders"] > 5 and s75["alighters"] > 5)
    ok &= check("crowd.lower_line_waiting", s75["lower"], s75["lower"] >= 3)
    ok &= check("crowd.ticket_hall_idlers", s75["concourse"], s75["concourse"] >= 4)
    # all 48 seconds: crowds and traffic never vanish
    sweep = page.evaluate("""() => {
      const out = { minActive: 1e9, maxActive: 0, minBoarders: 1e9, minAlighters: 1e9, minTraffic: 1e9, maxTraffic: 0, trafficSamples: [] };
      for (let t = 0; t < 48; t += 1) {
        const s = window.__diorama.sampleLoop(t);
        const active = s.people.filter(p => p.active);
        out.minActive = Math.min(out.minActive, active.length); out.maxActive = Math.max(out.maxActive, active.length);
        out.minBoarders = Math.min(out.minBoarders, active.filter(p => p.type === 'boarder').length);
        out.minAlighters = Math.min(out.minAlighters, active.filter(p => p.type === 'alighter').length);
        out.trafficSamples.push(s.traffic.map(x => Math.abs(x) < 26.0 ? 1 : 0).reduce((a, b) => a + b, 0));
      }
      out.minTraffic = Math.min(...out.trafficSamples); out.maxTraffic = Math.max(...out.trafficSamples);
      return out;
    }""")
    ok &= check("crowd.never_empty_48s", {"minActive": sweep["minActive"], "maxActive": sweep["maxActive"], "minBoarders": sweep["minBoarders"], "minAlighters": sweep["minAlighters"]}, sweep["minActive"] >= 40)
    ok &= check("traffic.never_empty_48s", {"min": sweep["minTraffic"], "max": sweep["maxTraffic"]}, sweep["minTraffic"] >= 4)
    # gates open when a commuter is crossing, then close again
    page.evaluate("window.__diorama.setTime(0.0)")
    page.wait_for_timeout(700)
    gates_open = page.evaluate("window.__diorama.stats().gates")
    ok &= check("gates.open_after_settle", gates_open, max(gates_open) > .55)
    # escalator step matrices are time-dependent
    def esc_matrix(t):
        page.evaluate("(t) => window.__diorama.setTime(t)", t)
        page.wait_for_timeout(120)
        return page.evaluate("() => Array.from(window.__diorama.modules.props.escalators[0].steps.instanceMatrix.array.slice(0, 16))")
    m1 = esc_matrix(7.0); m2 = esc_matrix(7.15)
    md = max(abs(a - b) for a, b in zip(m1, m2))
    ok &= check("escalator.step_translation_changes", round(md, 4), md > .01)
    # the moving stair flights close exactly after the 48 s loop (as a set of identical step pitches)
    esc_close = page.evaluate("""() => {
      const escs = window.__diorama.modules.props.escalators;
      const out = [];
      for (const e of escs) {
        const read = () => {
          const a = e.steps.instanceMatrix.array, n = e.steps.count, res = [];
          for (let i = 0; i < n; i++) res.push([+a[i*16+12].toFixed(5), +a[i*16+13].toFixed(5), +a[i*16+14].toFixed(5)]);
          res.sort((p, q) => p[2] - q[2] || p[1] - q[1]);
          return res;
        };
        e.update(0); const p0 = read();
        e.update(48); const p1 = read();
        let mx = 0;
        for (let i = 0; i < p0.length; i++) for (let k = 0; k < 3; k++) mx = Math.max(mx, Math.abs(p0[i][k] - p1[i][k]));
        out.push(+mx.toExponential(2));
      }
      return out;
    }""")
    sc = check("escalator.step_sets_close_at_48s", esc_close, all(v < 1e-3 for v in esc_close))
    ok &= sc
    errs, warns = errs_warns(logs)
    if errs: ok = False; fail(f"loop/timeline page console errors: {errs[:2]}")
    ext = [u for u in reqs if not u.startswith(INDEX.as_uri())]
    if ext: ok = False; fail(f"loop/timeline page external requests: {ext[:3]}")
    REPORT["checks"]["loop"] = {"ok": ok, "periodic": periodic, "sweep": sweep, "gatesAfterSettle": gates_open, "escalatorStepDelta": round(md, 4)}
    ctx.close(); b.close()
    return ok


def camera_checks(pw):
    b = launch(pw)
    ctx, page, logs, reqs = open_page(b, 1280, 800, "?dpr=1")
    c0 = page.evaluate("window.__diorama.getCamera()")
    page.mouse.move(640, 430); page.mouse.down(); page.mouse.move(760, 470, steps=12); page.mouse.up()
    page.wait_for_timeout(260)
    c1 = page.evaluate("window.__diorama.getCamera()")
    ok = check("mouse.drag_delta_theta", round(c1["theta"] - c0["theta"], 4), abs(c1["theta"] - c0["theta"]) > .2)
    ok &= check("mouse.drag_delta_phi", round(c1["phi"] - c0["phi"], 4), abs(c1["phi"] - c0["phi"]) > .05)
    ok &= check("mouse.auto_suppressed_by_drag", round(c1["autoBlend"], 3), c1["autoBlend"] < .25)
    page.mouse.move(640, 430); page.mouse.wheel(0, 350); page.wait_for_timeout(260)
    c2 = page.evaluate("window.__diorama.getCamera()")
    ok &= check("mouse.wheel_zoom_out", {"before": round(c1["radius"], 2), "after": round(c2["radius"], 2)}, c2["radius"] > c1["radius"] + 2)
    page.wait_for_timeout(5200)
    c3 = page.evaluate("window.__diorama.getCamera()")
    page.wait_for_timeout(1200)
    c4 = page.evaluate("window.__diorama.getCamera()")
    hint = page.evaluate("document.getElementById('auto-hint').textContent")
    ok &= check("camera.idle_after_wait", round(c3["idle"], 2), c3["idle"] > 4.5)
    ok &= check("camera.auto_orbit_advances", round(c4["theta"] - c3["theta"], 4), (c4["theta"] - c3["theta"]) > .02)
    ok &= check("camera.auto_blend", {"blend": round(c4["autoBlend"], 3), "hint": hint}, c4["autoBlend"] > .75 and hint == "Auto-orbit active")
    # double click reset
    page.mouse.dblclick(640, 430); page.wait_for_timeout(200)
    c5 = page.evaluate("window.__diorama.getCamera()")
    ok &= check("camera.double_click_reset", {"theta": round(c5["theta"], 3), "phi": round(c5["phi"], 3), "radius": round(c5["radius"], 1)}, abs(c5["theta"] - 0.58) < .05 and abs(c5["phi"] - 0.59) < .05 and abs(c5["radius"] - 93) < 2)
    errs, warns = errs_warns(logs)
    if errs: ok = False; fail(f"camera page console errors: {errs[:2]}")
    REPORT["checks"]["camera"] = {"ok": ok, "before": c0, "afterDrag": c1, "afterWheel": c2, "idleSample": c3, "autoSample": c4, "reset": c5, "hint": hint}
    ctx.close(); b.close()
    return ok


def touch_checks(pw):
    b = launch(pw)
    ctx = b.new_context(viewport={"width": 800, "height": 600}, device_scale_factor=1, has_touch=True, is_mobile=True)
    page = ctx.new_page(); logs = []
    page.on("console", lambda m: logs.append({"type": m.type, "text": m.text}) if m.type in ("error", "warning") else None)
    page.on("pageerror", lambda e: logs.append({"type": "pageerror", "text": str(e)}))
    page.goto(INDEX.as_uri() + "?hud=0&dpr=1", wait_until="load", timeout=120000)
    page.wait_for_function("window.__diorama && window.__diorama.ready === true", timeout=120000)
    page.wait_for_timeout(500)
    cdp = ctx.new_cdp_session(page)
    def touch(kind, pts):
        cdp.send("Input.dispatchTouchEvent", {"type": kind, "touchPoints": [{"x": x, "y": y, "id": i + 1, "radiusX": 6, "radiusY": 6, "force": 1} for i, (x, y) in enumerate(pts)]})
    c0 = page.evaluate("window.__diorama.getCamera()")
    touch("touchStart", [(400, 300)])
    for k in range(1, 9):
        touch("touchMove", [(400 + k * 14, 300 + k * 4)])
        page.wait_for_timeout(16)
    touch("touchEnd", []); page.wait_for_timeout(280)
    c1 = page.evaluate("window.__diorama.getCamera()")
    ok = check("touch.one_finger_drag_theta", round(c1["theta"] - c0["theta"], 4), abs(c1["theta"] - c0["theta"]) > .15)
    ok &= check("touch.one_finger_drag_phi", round(c1["phi"] - c0["phi"], 4), abs(c1["phi"] - c0["phi"]) > .03)
    touch("touchStart", [(330, 300), (470, 300)])
    for k in range(1, 11):
        touch("touchMove", [(330 - k * 9, 300), (470 + k * 9, 300)])
        page.wait_for_timeout(16)
    touch("touchEnd", []); page.wait_for_timeout(300)
    c2 = page.evaluate("window.__diorama.getCamera()")
    ok &= check("touch.pinch_zoom", {"before": round(c1["radius"], 2), "after": round(c2["radius"], 2)}, c2["radius"] < c1["radius"] - 3)
    errs, _ = errs_warns(logs)
    if errs: ok = False; fail(f"touch page console errors: {errs[:2]}")
    REPORT["checks"]["touch"] = {"ok": ok, "before": c0, "afterDrag": c1, "afterPinch": c2}
    ctx.close(); b.close()
    return ok


def perf_check(pw):
    b = launch(pw)
    ctx, page, logs, reqs = open_page(b, 1600, 900, "?dpr=1")
    page.wait_for_timeout(1200)
    fps = page.evaluate("""() => new Promise(res => { let n = 0; const t0 = performance.now(); function f(){ n++; if (performance.now() - t0 < 3000) requestAnimationFrame(f); else res(n / ((performance.now() - t0) / 1000)); } requestAnimationFrame(f); })""")
    st = page.evaluate("window.__diorama.stats()")
    perf = {"fps": round(fps, 1), "drawCalls": st["drawCalls"], "triangles": st["triangles"], "meshes": st["meshCount"], "instancedMeshes": st["instancedCount"], "lights": st["lights"], "viewport": [1600, 900], "dpr": st["dpr"]}
    errs, warns = errs_warns(logs)
    ok = check("performance.fps", round(fps, 1), fps > 25)
    if errs: ok = False; fail(f"performance page console errors: {errs[:2]}")
    REPORT["checks"]["performance"] = {"ok": ok, **perf, "errors": errs, "warnings": warns}
    ctx.close(); b.close()
    return ok


def main():
    if not INDEX.exists(): fail("index.html missing")
    with sync_playwright() as pw:
        results = {}
        results["layout"] = layout_checks(pw)
        results["render"] = render_checks(pw)
        results["loop_timeline"] = loop_and_timeline_checks(pw)
        results["camera"] = camera_checks(pw)
        results["touch"] = touch_checks(pw)
        results["performance"] = perf_check(pw)
    REPORT["ok"] = all(results.values()) and not REPORT["errors"]
    REPORT["summary"] = results
    OUT_JSON.write_text(json.dumps(REPORT, indent=2, ensure_ascii=False) + "\n")
    print(json.dumps({"ok": REPORT["ok"], "errors": REPORT["errors"], "warnings": REPORT["warnings"], "summary": results}, indent=2, ensure_ascii=False))
    print("report:", OUT_JSON)
    sys.exit(0 if REPORT["ok"] else 1)


if __name__ == "__main__":
    main()
