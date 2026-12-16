from playwright.sync_api import sync_playwright
import os
BASE = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
with sync_playwright() as p:
    b = p.chromium.launch(channel="chrome")
    for w in (360, 390, 430, 560, 640, 768, 900, 901, 1024, 1280, 1440, 1920):
        ctx = b.new_context(viewport={"width": w, "height": 800})
        page = ctx.new_page()
        page.goto("file://" + os.path.join(BASE, "index.html"))
        page.wait_for_timeout(700)
        sw, cw = page.evaluate("[document.documentElement.scrollWidth, document.documentElement.clientWidth]")
        ov = page.evaluate("""() => {
          const W = document.documentElement.clientWidth; let n = 0;
          for (const el of document.querySelectorAll(".sheet *")) {
            if (el.closest("svg") || el.closest(".stamp") || el.closest(".seal") || el.closest(".crop")) continue;
            const r = el.getBoundingClientRect();
            if (r.width > 0 && (r.right > W + 0.5 || r.left < -0.5)) n++;
          }
          return n;
        }""")
        print(w, "scroll", sw, cw, "OK" if sw <= cw else "OVERFLOW", "elements beyond viewport:", ov)
        ctx.close()
    b.close()