import pathlib, shutil, sys, time
from playwright.sync_api import sync_playwright

root = pathlib.Path(__file__).resolve().parent.parent
repo = root.parent
frames = repo / ".work" / "mario-frames"
if frames.exists():
    shutil.rmtree(frames)
frames.mkdir(parents=True, exist_ok=True)

with sync_playwright() as p:
    b = p.chromium.launch(channel="chrome", headless=True, args=["--enable-gpu", "--use-angle=metal"])
    page = b.new_page(viewport={"width": 1280, "height": 720}, device_scale_factor=1)
    logs = []
    page.on("console", lambda m: logs.append(m.type + ": " + m.text))
    page.on("pageerror", lambda e: logs.append("PAGEERROR: " + str(e)))
    page.goto((root / "index.html").as_uri() + "?capture=1")
    page.wait_for_function("window.__demo && window.__demo.ready", timeout=60000)
    t0 = time.time()
    n = 0
    last = None
    while n < 1500:
        st = page.evaluate("window.__demo.step(2)")
        page.screenshot(path=str(frames / ("%05d.jpg" % n)), type="jpeg", quality=93)
        n += 1
        last = st
        if n % 150 == 0:
            print("frame", n, "playTime", st["playTime"], "state", st["state"], "winT", st["winT"], flush=True)
        if st["state"] == "win" and st["winT"] >= 5.4:
            break
    print("frames", n, "elapsed", round(time.time() - t0, 1), "last", last, "logs", logs[:5])
    b.close()
