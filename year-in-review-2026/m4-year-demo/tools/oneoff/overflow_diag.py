from playwright.sync_api import sync_playwright
import os
BASE = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
JS = r"""
() => {
  const W = document.documentElement.clientWidth;
  const out = [];
  for (const el of document.querySelectorAll("body *")) {
    const r = el.getBoundingClientRect();
    if (r.width === 0) continue;
    if (r.right > W + 0.5 || r.left < -0.5) {
      out.push({tag: el.tagName, cls: (typeof el.className === "string" ? el.className : ""), l: Math.round(r.left), r: Math.round(r.right), w: Math.round(r.width), t: el.textContent.trim().slice(0, 30)});
    }
  }
  return out.slice(0, 60);
}
"""
with sync_playwright() as p:
    b = p.chromium.launch(channel="chrome")
    for w in (390, 360, 768):
        ctx = b.new_context(viewport={"width": w, "height": 844}, device_scale_factor=2)
        page = ctx.new_page()
        page.goto("file://" + os.path.join(BASE, "index.html"))
        page.wait_for_timeout(1200)
        print("== width", w, "scroll", page.evaluate("[document.documentElement.scrollWidth, document.documentElement.clientWidth]"))
        for o in page.evaluate(JS):
            print("  ", o)
        ctx.close()
    b.close()