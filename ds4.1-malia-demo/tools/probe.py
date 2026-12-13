import json, sys, pathlib
from playwright.sync_api import sync_playwright

root = pathlib.Path(__file__).resolve().parent.parent
url = (root / "index.html").as_uri() + (sys.argv[1] if len(sys.argv) > 1 else "")
shots = len(sys.argv) > 2

with sync_playwright() as p:
    browser = p.chromium.launch(channel="chrome", headless=True, args=["--enable-gpu", "--use-angle=metal"])
    page = browser.new_page(viewport={"width": 1280, "height": 720}, device_scale_factor=1)
    logs = []
    page.on("console", lambda m: logs.append(m.type + ": " + m.text))
    page.on("pageerror", lambda e: logs.append("PAGEERROR: " + str(e)))
    page.goto(url)
    page.wait_for_function("window.__sim || window.__demo", timeout=120000)
    if "sim" in url:
        page.wait_for_function("window.__sim", timeout=120000)
        sim = page.evaluate("window.__sim")
        print(json.dumps({k: sim[k] for k in sim if k != "log"}, ensure_ascii=False))
        for row in sim["log"]:
            print(json.dumps(row))
        page.screenshot(path=str(root / "docs" / "sim-end.png"))
    else:
        page.wait_for_timeout(500)
        page.evaluate("window.__demo.step(30)")
        page.screenshot(path=str(root / "docs" / "capture-test.png"))
    print("LOGS:", json.dumps(logs[-20:], ensure_ascii=False))
    browser.close()
