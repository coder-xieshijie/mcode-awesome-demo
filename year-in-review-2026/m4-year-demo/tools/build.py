#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""把 src/ 下的模板、样式、正文、脚本内联成单文件 index.html。"""
import os, re, random, sys
BASE = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
def read(p):
    with open(os.path.join(BASE, p), encoding="utf-8") as fh:
        return fh.read().rstrip("\n")
def barcode(seed=20261215, height=30):
    r = random.Random(seed)
    x, rects = 0, []
    while x < 150:
        w = r.choice([1, 1, 2, 2, 3])
        rects.append((x, w))
        x += w + r.choice([1, 1, 2, 2, 3])
    body = "".join('<rect x="%d" y="0" width="%d" height="%d" fill="currentColor"/>' % (a, b, height) for a, b in rects)
    return '<svg viewBox="0 0 %d %d" width="%d" height="%d" aria-hidden="true">%s</svg>' % (x, height, x, height, body)
html = read("src/template.html")
html = html.replace("/*{{CSS}}*/", read("src/style.css"))
html = html.replace("{{BODY}}", read("src/body.html"))
html = html.replace("/*{{JS}}*/", read("src/script.js"))
html = html.replace("{{BARCODE}}", barcode())
out = os.path.join(BASE, "index.html")
with open(out, "w", encoding="utf-8") as fh:
    fh.write(html)
# 自检：除字体外不应有外部资源；占位符应全部替换
left = re.findall(r"\{\{[A-Z]+\}\}", html)
ext = re.findall(r'(?:src|href)="(https?://[^"]+)"', html)
bad_ext = [u for u in ext if "fonts.googleapis.com" not in u and "fonts.gstatic.com" not in u]
size = os.path.getsize(out)
print("index.html", size, "bytes")
print("placeholders left:", left)
print("external refs:", ext)
if left or bad_ext:
    print("BUILD CHECK FAILED"); sys.exit(1)
print("OK")