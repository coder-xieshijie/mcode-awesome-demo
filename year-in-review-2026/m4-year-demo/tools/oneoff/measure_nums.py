from playwright.sync_api import sync_playwright
import os, json
BASE = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
JS = r"""
() => {
  const out = [];
  for (const bn of document.querySelectorAll(".bn")) {
    const n = bn.querySelector(".n");
    const r = document.createRange(); r.selectNodeContents(n);
    const tr = r.getBoundingClientRect();
    const cs = getComputedStyle(bn);
    const avail = bn.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
    const main = document.createRange(); main.selectNodeContents(n.firstChild);
    const mr = main.getBoundingClientRect();
    out.push({text: n.textContent, fs: getComputedStyle(n).fontSize, cell: Math.round(bn.clientWidth), avail: Math.round(avail), mainW: Math.round(mr.width), totalW: Math.round(tr.width), smallW: Math.round(tr.width - mr.width)});
  }
  return out;
}
"""
with sync_playwright() as p:
    b = p.chromium.launch(channel="chrome")
    for w in (1440, 1200, 1000, 390):
        ctx = b.new_context(viewport={"width": w, "height": 900})
        page = ctx.new_page()
        page.goto("file://" + os.path.join(BASE, "index.html"))
        page.wait_for_timeout(1000)
        print("== width", w)
        for o in page.evaluate(JS): print("  ", o)
        ctx.close()
    b.close()