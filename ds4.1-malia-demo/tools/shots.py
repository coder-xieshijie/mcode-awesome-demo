import json, pathlib
from playwright.sync_api import sync_playwright

root = pathlib.Path(__file__).resolve().parent.parent
out = root / "docs" / "shots"
out.mkdir(parents=True, exist_ok=True)
targets = [0.6, 2.2, 4.4, 6.4, 8.8, 12.2, 14.5, 17.2, 19.5, 23.0, 26.0]

with sync_playwright() as p:
    b = p.chromium.launch(channel="chrome", headless=True, args=["--enable-gpu", "--use-angle=metal"])
    page = b.new_page(viewport={"width": 1280, "height": 720}, device_scale_factor=1)
    logs = []
    page.on("console", lambda m: logs.append(m.type + ": " + m.text))
    page.on("pageerror", lambda e: logs.append("PAGEERROR: " + str(e)))
    page.goto((root / "index.html").as_uri() + "?capture=1")
    page.wait_for_function("window.__demo && window.__demo.ready", timeout=60000)
    page.evaluate("window.__demo.step(75)")
    page.screenshot(path=str(out / "t0000-title.png"))
    for target in targets:
        st = page.evaluate("window.__demo.state()")
        for _ in range(400):
            if st["playTime"] >= target or st["state"] in ("gameover", "win"):
                break
            page.evaluate("window.__demo.step(20)")
            st = page.evaluate("window.__demo.state()")
        page.screenshot(path=str(out / ("t%05.1f.png" % target)))
        print(target, json.dumps(st))
    for _ in range(120):
        st = page.evaluate("window.__demo.state()")
        if st["state"] == "win" and st["winT"] >= 1.2:
            break
        page.evaluate("window.__demo.step(20)")
    page.screenshot(path=str(out / "t0090-win1.png"))
    for _ in range(120):
        st = page.evaluate("window.__demo.state()")
        if st["state"] == "win" and st["winT"] >= 3.8:
            break
        page.evaluate("window.__demo.step(20)")
    page.screenshot(path=str(out / "t0099-clear.png"))
    print("final", json.dumps(st), "logs", logs[:6])
    b.close()
