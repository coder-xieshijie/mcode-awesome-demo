#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""用系统 Chrome 实测 index.html：桌面端与手机端截图、横向溢出、文字重叠、三个交互。"""
import os, sys, json
from playwright.sync_api import sync_playwright
BASE = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
URL = "file://" + os.path.join(BASE, "index.html")
SHOT = os.path.join(BASE, "docs")
os.makedirs(SHOT, exist_ok=True)

OVERLAP_JS = r"""
() => {
  const out = {overlaps: [], clipped: [], texts: 0};
  const sheet = document.querySelector(".sheet");
  const sr = sheet.getBoundingClientRect();
  const cs = getComputedStyle(sheet);
  const padL = parseFloat(cs.paddingLeft), padR = parseFloat(cs.paddingRight);
  const left = sr.left + padL - 0.5, right = sr.right - padR + 0.5;
  const skip = (el) => el.closest("svg") || el.closest(".stamp") || el.closest(".seal") || el.closest(".crop")
    || getComputedStyle(el).opacity === "0" || getComputedStyle(el).visibility === "hidden";
  const covers = [document.querySelector(".modebar")].concat(Array.from(document.querySelectorAll(".stamp, .seal")))
    .filter(el => el && getComputedStyle(el).opacity !== "0").map(el => el.getBoundingClientRect());
  const covered = (r, el) => {
    if (el.closest(".modebar")) return false;
    const cx = (r.left + r.right) / 2, cy = (r.top + r.bottom) / 2;
    return covers.some(c => cx >= c.left && cx <= c.right && cy >= c.top && cy <= c.bottom);
  };
  const items = [];
  const walker = document.createTreeWalker(sheet, NodeFilter.SHOW_TEXT);
  let n;
  while ((n = walker.nextNode())) {
    if (!n.nodeValue.trim()) continue;
    const el = n.parentElement;
    if (!el || skip(el)) continue;
    const range = document.createRange();
    range.selectNodeContents(n);
    const rects = Array.from(range.getClientRects()).filter(r => r.width > 0.5 && r.height > 0.5);
    for (const r of rects) {
      if (covered(r, el)) continue;
      items.push({el, r});
      if (r.left < left - 1 || r.right > right + 1) {
        out.clipped.push({tag: el.tagName, cls: el.className && el.className.baseVal === undefined ? el.className : "", text: n.nodeValue.trim().slice(0, 24), l: Math.round(r.left), r: Math.round(r.right), L: Math.round(left), R: Math.round(right)});
      }
    }
  }
  out.texts = items.length;
  for (let i = 0; i < items.length; i++) {
    for (let j = i + 1; j < items.length; j++) {
      const a = items[i], b = items[j];
      if (a.el === b.el || a.el.contains(b.el) || b.el.contains(a.el)) continue;
      const ox = Math.min(a.r.right, b.r.right) - Math.max(a.r.left, b.r.left);
      const oy = Math.min(a.r.bottom, b.r.bottom) - Math.max(a.r.top, b.r.top);
      if (ox > 1.5 && oy > 1.5) {
        out.overlaps.push({a: a.el.tagName + "." + (a.el.className || ""), at: a.el.textContent.trim().slice(0, 18),
          b: b.el.tagName + "." + (b.el.className || ""), bt: b.el.textContent.trim().slice(0, 18), ox: Math.round(ox), oy: Math.round(oy)});
      }
    }
  }
  out.overlaps = out.overlaps.slice(0, 40);
  out.clipped = out.clipped.slice(0, 40);
  return out;
}
"""

def run(p, name, width, height, dsf):
    b = p.chromium.launch(channel="chrome")
    ctx = b.new_context(viewport={"width": width, "height": height}, device_scale_factor=dsf)
    page = ctx.new_page()
    errors = []
    page.on("console", lambda m: errors.append(m.text) if m.type == "error" else None)
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.goto(URL)
    page.evaluate("document.documentElement.style.scrollBehavior = 'auto'")
    try:
        page.evaluate("document.fonts.ready.then(() => true)")
        page.wait_for_timeout(1200)
    except Exception:
        pass
    res = {"name": name, "viewport": [width, height]}
    res["scroll"] = page.evaluate("[document.documentElement.scrollWidth, document.documentElement.clientWidth, document.documentElement.scrollHeight]")
    res["fonts"] = page.evaluate("""[document.fonts.check('900 40px "Noto Serif SC"'), document.fonts.check('900 40px "Big Shoulders Display"'), document.fonts.check('500 14px "IBM Plex Mono"')]""")
    res["default"] = page.evaluate("document.body.className")
    res["layout"] = page.evaluate(OVERLAP_JS)
    if "--full" in sys.argv:
        page.screenshot(path=os.path.join(SHOT, f"{name}-full.jpg"), full_page=True, type="jpeg", quality=84)
    page.evaluate("window.scrollTo(0, 0)")
    page.wait_for_timeout(150)
    page.screenshot(path=os.path.join(SHOT, f"{name}-top.jpg"), type="jpeg", quality=84)
    ids = ["s1", "s2", "s3", "s4", "s5", "s6", "s7"]
    for i in ids:
        page.evaluate(f"document.getElementById('{i}').scrollIntoView({{block: 'start'}}); window.scrollBy(0, -64)")
        page.wait_for_timeout(150)
        page.screenshot(path=os.path.join(SHOT, f"{name}-{i}.jpg"), type="jpeg", quality=84)
    # 交互 1：口径开关
    page.evaluate("document.getElementById('s3').scrollIntoView({block: 'start'}); window.scrollBy(0, -64)")
    page.click(".seg button[data-mode=self]")
    page.wait_for_timeout(200)
    res["self_mode_class"] = page.evaluate("document.body.className")
    res["self_mode_layout"] = page.evaluate(OVERLAP_JS)
    page.screenshot(path=os.path.join(SHOT, f"{name}-s3-self.jpg"), type="jpeg", quality=84)
    page.evaluate("document.getElementById('s4').scrollIntoView({block: 'start'}); window.scrollBy(0, -64)")
    page.wait_for_timeout(150)
    page.screenshot(path=os.path.join(SHOT, f"{name}-s4-self.jpg"), type="jpeg", quality=84)
    page.click(".seg button[data-mode=measured]")
    page.wait_for_timeout(150)
    res["back_class"] = page.evaluate("document.body.className")
    # 交互 2：采样器
    page.evaluate("document.getElementById('s5').scrollIntoView({block: 'start'}); window.scrollBy(0, -64)")
    seq = []
    for _ in range(13):
        page.click("#smp-btn")
        seq.append(page.evaluate("[document.getElementById('smp-i').textContent, document.getElementById('smp-phrase').textContent, document.getElementById('smp-count').textContent]"))
    res["sampler_seq"] = seq
    page.click(".phr tbody tr:nth-child(3)")
    res["sampler_row3"] = page.evaluate("[document.getElementById('smp-phrase').textContent, document.getElementById('smp-count').textContent]")
    page.wait_for_timeout(400)
    page.screenshot(path=os.path.join(SHOT, f"{name}-s5-sampler.jpg"), type="jpeg", quality=84)
    # 交互 3：驳回章
    page.evaluate("document.getElementById('s6').scrollIntoView({block: 'start'}); window.scrollBy(0, -64)")
    res["rebuttal_before"] = page.evaluate("Array.from(document.querySelectorAll('.excuse .rebuttal')).map(e => getComputedStyle(e).display)")
    page.click(".excuse:nth-child(2) .stamp-btn")
    page.wait_for_timeout(400)
    res["stamped_one"] = page.evaluate("document.querySelectorAll('.excuse.stamped').length")
    page.click("#stamp-all")
    page.wait_for_timeout(1100)
    res["stamped_all"] = page.evaluate("document.querySelectorAll('.excuse.stamped').length")
    res["rebuttal_after"] = page.evaluate("Array.from(document.querySelectorAll('.excuse .rebuttal')).map(e => getComputedStyle(e).display)")
    res["stamped_layout"] = page.evaluate(OVERLAP_JS)
    page.evaluate("document.getElementById('s6').scrollIntoView({block: 'start'}); window.scrollBy(0, -64)")
    page.wait_for_timeout(150)
    page.screenshot(path=os.path.join(SHOT, f"{name}-s6-stamped.jpg"), type="jpeg", quality=84)
    # 判词卡
    page.evaluate("document.getElementById('card').scrollIntoView({block: 'center'})")
    page.wait_for_timeout(700)
    res["seal_in"] = page.evaluate("document.getElementById('seal').classList.contains('in')")
    page.locator("#card").screenshot(path=os.path.join(SHOT, f"{name}-card.jpg"), type="jpeg", quality=84)
    res["errors"] = errors
    b.close()
    return res

with sync_playwright() as p:
    out = [run(p, "desktop", 1440, 900, 1), run(p, "mobile", 390, 844, 2)]
with open(os.path.join(BASE, "data", "check.json"), "w", encoding="utf-8") as fh:
    json.dump(out, fh, ensure_ascii=False, indent=1)
for r in out:
    print("=====", r["name"], r["viewport"], "scroll", r["scroll"], "fonts", r["fonts"], "default", r["default"])
    print("  texts", r["layout"]["texts"], "overlaps", len(r["layout"]["overlaps"]), "clipped", len(r["layout"]["clipped"]))
    for o in r["layout"]["overlaps"][:12]: print("   OV", o)
    for c in r["layout"]["clipped"][:12]: print("   CLIP", c)
    print("  self mode:", r["self_mode_class"], "overlaps", len(r["self_mode_layout"]["overlaps"]), "clipped", len(r["self_mode_layout"]["clipped"]))
    for o in r["self_mode_layout"]["overlaps"][:8]: print("   OV-self", o)
    print("  back:", r["back_class"])
    print("  sampler:", r["sampler_seq"][:4], "...", r["sampler_seq"][-1], "row3", r["sampler_row3"])
    print("  stamps:", r["rebuttal_before"], r["stamped_one"], r["stamped_all"], r["rebuttal_after"])
    print("  stamped overlaps", len(r["stamped_layout"]["overlaps"]), "seal", r["seal_in"], "errors", r["errors"])