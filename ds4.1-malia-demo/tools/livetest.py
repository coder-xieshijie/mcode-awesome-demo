import pathlib
from playwright.sync_api import sync_playwright
root = pathlib.Path(__file__).resolve().parent.parent
with sync_playwright() as p:
    b = p.chromium.launch(channel="chrome", headless=True, args=["--enable-gpu", "--use-angle=metal", "--autoplay-policy=no-user-gesture-required"])
    page = b.new_page(viewport={"width": 1280, "height": 720}, device_scale_factor=1)
    logs = []
    page.on("pageerror", lambda e: logs.append("PAGEERROR: " + str(e)))
    page.goto((root / "index.html").as_uri())
    page.wait_for_function("window.__mario", timeout=30000)
    page.click("#title")
    page.wait_for_timeout(600)
    page.keyboard.press("Space")
    for i in range(6):
        page.wait_for_timeout(120)
        print("jump", i, page.evaluate("+__mario.player.pos.y.toFixed(2)"), page.evaluate("__mario.game.state"))
    page.wait_for_timeout(800)
    print("landed", page.evaluate("+__mario.player.pos.y.toFixed(2)"))
    y0 = page.evaluate("__mario.player.yaw")
    page.mouse.move(640, 360)
    page.mouse.down()
    page.mouse.move(760, 380, steps=8)
    page.mouse.up()
    page.wait_for_timeout(100)
    print("yaw", round(y0,3), "->", round(page.evaluate("__mario.player.yaw"),3), "pitch", round(page.evaluate("__mario.player.pitch"),3))
    print("errors", logs)
    b.close()
