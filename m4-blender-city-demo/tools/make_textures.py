#!/usr/bin/env python3
"""生成复刻用的程序化贴图（教程素材包不在手边，用 Pillow 现画）。

- assets/city_night.png  夜景灯光图：教程里楼体自发光取自「城市夜景.png」，这里按同样的用法现画一张
- assets/logo.png        招牌贴图：橙底、白色圆标与 CHOBBY 字样
"""
import math
import os
import random

from PIL import Image, ImageDraw, ImageFilter, ImageFont

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
OUT = os.path.join(ROOT, "assets")
os.makedirs(OUT, exist_ok=True)


def city_night(size=2048, seed=20261217):
    rng = random.Random(seed)
    img = Image.new("L", (size, size), 0)
    d = ImageDraw.Draw(img)
    clusters = 110
    for _ in range(clusters):
        cx, cy = rng.uniform(0, size), rng.uniform(0, size)
        radius = rng.uniform(50, 230)
        n = int(rng.uniform(60, 300) * (radius / 160.0))
        for _ in range(n):
            # 簇内高斯分布，带少量长尾
            r = abs(rng.gauss(0, 1)) * radius * 0.55
            a = rng.uniform(0, math.tau)
            x, y = cx + r * math.cos(a), cy + r * math.sin(a)
            w = rng.choice((2, 2, 3, 3, 4, 5))
            h = rng.choice((3, 4, 5, 6, 8, 10))
            v = rng.choice((rng.uniform(0.62, 0.74), rng.uniform(0.74, 0.84), rng.uniform(0.74, 0.84),
                            rng.uniform(0.84, 0.92), rng.uniform(0.40, 0.60)))
            d.rectangle([x, y, x + w, y + h], fill=int(v * 255))
    # 零散的单点
    for _ in range(6000):
        x, y = rng.uniform(0, size), rng.uniform(0, size)
        v = rng.uniform(0.55, 0.86)
        d.rectangle([x, y, x + 2, y + rng.choice((2, 3, 4))], fill=int(v * 255))
    img = img.filter(ImageFilter.GaussianBlur(0.6))
    img.convert("RGB").save(os.path.join(OUT, "city_night.png"))
    lit = sum(1 for p in img.getdata() if p > 150)
    print("city_night.png", img.size, "lit px ratio %.4f" % (lit / (size * size)))


def logo(w=1400, h=360):
    img = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)
    orange = (242, 160, 52, 255)
    d.rounded_rectangle([0, 0, w - 1, h - 1], radius=46, fill=orange)
    # 左侧白色圆标：圆内一个斜向的 S 形色块
    cx, cy, r = 190, h // 2, 132
    d.ellipse([cx - r, cy - r, cx + r, cy + r], fill=(255, 255, 255, 255))
    d.pieslice([cx - r + 26, cy - r + 26, cx + r - 26, cy + r - 26], 200, 320, fill=orange)
    d.pieslice([cx - r + 26, cy - r + 26, cx + r - 26, cy + r - 26], 20, 140, fill=orange)
    d.rectangle([cx - 96, cy - 30, cx + 96, cy + 30], fill=(255, 255, 255, 255))
    # 右侧 CHOBBY 字样
    font = ImageFont.truetype("/System/Library/Fonts/Supplemental/Arial Bold Italic.ttf", 218)
    text = "CHOBBY"
    bbox = d.textbbox((0, 0), text, font=font)
    tw, th = bbox[2] - bbox[0], bbox[3] - bbox[1]
    tx = 380 + (w - 380 - 60 - tw) // 2 - bbox[0]
    ty = (h - th) // 2 - bbox[1]
    d.text((tx + 7, ty + 8), text, font=font, fill=(196, 108, 20, 255))
    d.text((tx, ty), text, font=font, fill=(255, 255, 255, 255))
    img.save(os.path.join(OUT, "logo.png"))
    print("logo.png", img.size)


if __name__ == "__main__":
    city_night()
    logo()
