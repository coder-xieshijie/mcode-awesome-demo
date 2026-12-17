# -*- coding: utf-8 -*-
"""
把 docs/final.png、docs/stages/*.png、docs/frames/anim_*.png 合成为
docs/demo.mp4（1280x720，30 fps，约 50 秒，<20 MB）并截出 docs/preview.gif（540x304，10 fps，6 秒，<5 MB）。

用法：
    python3 compose_video.py

依赖：Pillow、ffmpeg（libx264）。
"""
import os
import shutil
import subprocess
import sys

from PIL import Image, ImageDraw, ImageFilter, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))
DOCS = os.path.join(HERE, "docs")
STAGES = os.path.join(DOCS, "stages")
ANIM = os.path.join(DOCS, "frames")
BUILD = os.path.join(HERE, "build")
FRAME_DIR = os.path.join(BUILD, "video_frames")

W, H, FPS = 1280, 720, 30
XF = 15
TAG = "方块能源都市 · 参考 B 站教程 BV1ebYd6iEym（萧阿雨）"
FONT_CN = "/System/Library/Fonts/Hiragino Sans GB.ttc"
FONT_EN = "/System/Library/Fonts/Supplemental/Arial Bold.ttf"

STAGE_SHOTS = [
    ("01_city_clay.png", "阶段 1 / 5", "城市搭建：几何节点把网格点实例化成数千栋高低错落的方块楼群", 195),
    ("02_city_floor.png", "阶段 2 / 5", "地板材质 · 城市窗格：Voronoi 窗灯与金属湿地砖", 180),
    ("03_domain_assets.png", "阶段 3 / 5", "方块领域与资产：三层嵌套方块、光环基座、机器人 / 飞船 / 浮空树 / CH0BBY 招牌", 195),
    ("04_fog.png", "阶段 4 / 5", "体积雾：4D 噪波驱动密度，冷蓝体积散射铺满整座城市", 180),
    ("05_final_comp.png", "阶段 5 / 5", "场景打光与后期合成：冷蓝主光、暖橙轮廓光、Glare 辉光与镜头色散", 195),
]


def font(path, size, index=None):
    if index is None:
        return ImageFont.truetype(path, size)
    return ImageFont.truetype(path, size, index=index)


F_CN = lambda s: font(FONT_CN, s, 2)   # 冬青黑体 W6
F_CN_REG = lambda s: font(FONT_CN, s, 0)
F_EN_B = lambda s: font(FONT_EN, s)


def fit_text(text, fnt, max_w):
    if fnt.getlength(text) <= max_w:
        return text
    while len(text) > 4 and fnt.getlength(text + "…") > max_w:
        text = text[:-1]
    return text + "…"


def tag_layer():
    layer = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(layer)
    d.text((W - 42, 38), TAG, font=F_CN_REG(20), fill=(210, 232, 255, 165), anchor="rm")
    return layer


def caption_layer(badge, text):
    layer = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(layer)
    f_b, f_t = F_CN(23), F_CN_REG(29)
    bw = d.textlength(badge, font=f_b) + 30
    text = fit_text(text, f_t, W - 44 - 44 - bw - 44)
    tw = d.textlength(text, font=f_t) + 40
    x, y, h = 42, H - 92, 54
    d.rounded_rectangle((x + 4, y + 6, x + bw + 10 + tw + 4, y + h + 6), radius=27, fill=(0, 0, 0, 90))
    d.rounded_rectangle((x, y, x + bw, y + h), radius=27, fill=(104, 212, 255, 240))
    d.text((x + 15, y + h / 2), badge, font=f_b, fill=(6, 22, 36, 255), anchor="lm")
    d.rounded_rectangle((x + bw + 10, y, x + bw + 10 + tw, y + h), radius=27, fill=(8, 16, 28, 215))
    d.text((x + bw + 30, y + h / 2), text, font=f_t, fill=(240, 248, 255, 255), anchor="lm")
    return layer


def gradient_bg(top=(3, 8, 20), bottom=(8, 22, 46)):
    img = Image.new("RGB", (W, H), top)
    px = img.load()
    for yy in range(H):
        t = yy / (H - 1)
        c = tuple(int(top[i] * (1 - t) + bottom[i] * t) for i in range(3))
        for x in range(W):
            px[x, yy] = c
    return img


def draw_ring(draw, cx, cy, rx, ry, color, width=3):
    draw.ellipse((cx - rx, cy - ry, cx + rx, cy + ry), outline=color, width=width)


def title_card():
    img = gradient_bg((2, 7, 18), (7, 24, 52))
    # 柔光
    glow = Image.new("RGB", (W, H), (0, 0, 0))
    gd = ImageDraw.Draw(glow)
    gd.ellipse((W * 0.24, H * 0.10, W * 0.76, H * 0.78), fill=(18, 70, 130))
    gd.ellipse((W * 0.40, H * 0.28, W * 0.60, H * 0.58), fill=(120, 60, 20))
    glow = glow.filter(ImageFilter.GaussianBlur(120))
    img = Image.blend(img, Image.blend(img, glow, 0.55), 0.75)
    d = ImageDraw.Draw(img, "RGBA")
    # 装饰同心环
    cx, cy = W // 2, 292
    for rx, ry, a in [(300, 120, 90), (250, 98, 60), (190, 74, 45), (120, 46, 140)]:
        draw_ring(d, cx, cy, rx, ry, (120, 205, 255, a), 2)
    d.ellipse((cx - 26, cy - 26, cx + 26, cy + 26), outline=(255, 150, 60, 230), width=5)
    d.text((cx, cy - 46), "ENERGY CUBE CITY", font=F_EN_B(22), fill=(130, 205, 255, 220), anchor="mm")
    d.text((cx, 470), "方块能源都市", font=F_CN(86), fill=(244, 250, 255, 255), anchor="mm")
    d.text((cx, 548), "按 B 站教程《方块能源都市——全流程（无插件）》复刻", font=F_CN_REG(28), fill=(196, 220, 244, 235), anchor="mm")
    d.text((cx, 594), "Blender 5.2 · 几何节点 · 程序化材质 · 体积雾 · Cycles · 后期合成", font=F_CN_REG(22), fill=(150, 184, 214, 220), anchor="mm")
    d.text((48, H - 44), "MiniMax Code · DeepSeek-Flash · 2026-12-17", font=F_CN_REG(20), fill=(140, 168, 198, 190), anchor="lm")
    d.text((W - 48, H - 44), "视频来源：BV1ebYd6iEym（萧阿雨）", font=F_CN_REG(20), fill=(140, 168, 198, 190), anchor="rm")
    return img


def end_card():
    img = gradient_bg((2, 6, 16), (5, 16, 34))
    d = ImageDraw.Draw(img, "RGBA")
    cx = W // 2
    d.text((cx, 280), "方块能源都市", font=F_CN(64), fill=(240, 248, 255, 255), anchor="mm")
    d.text((cx, 348), "ENERGY CUBE CITY", font=F_EN_B(24), fill=(120, 200, 255, 220), anchor="mm")
    d.text((cx, 430), "完整工程 energy_cube_city.blend · 构建脚本 build_city.py · 文档 README.md", font=F_CN_REG(24), fill=(180, 205, 230, 235), anchor="mm")
    d.text((cx, 478), "渲染：Blender 5.2.1 Cycles（Metal）· 1920×1080 主视觉 + 1280×720 演示", font=F_CN_REG(21), fill=(140, 170, 200, 220), anchor="mm")
    return img


def load_rgb(path):
    return Image.open(path).convert("RGB").resize((W, H), Image.LANCZOS)


def ken_burns(img, t):
    # t in [0,1]：从 1.0 缓慢放大到 1.06，保持中心
    s = 1.0 + 0.06 * t
    ow, oh = int(W * s), int(H * s)
    big = img.resize((ow, oh), Image.LANCZOS)
    x0 = (ow - W) // 2
    y0 = (oh - H) // 2
    return big.crop((x0, y0, x0 + W, y0 + H))


class Timeline:
    def __init__(self):
        self.frames = []

    def add_static(self, img, n):
        for _ in range(n):
            self.frames.append(img.copy())

    def add_crossfade(self, a, b, n):
        for i in range(n):
            t = (i + 1) / (n + 1)
            self.frames.append(Image.blend(a, b, t))

    def add_sequence(self, frames):
        self.frames.extend(frames)


def build_frames():
    tl = Timeline()
    # 1) 标题卡
    tl.add_static(title_card(), 120)

    # 2) 五张阶段图
    prev = None
    for fname, badge, caption, n in STAGE_SHOTS:
        shot = load_rgb(os.path.join(STAGES, fname)).convert("RGBA")
        shot = Image.alpha_composite(shot, tag_layer())
        shot = Image.alpha_composite(shot, caption_layer(badge, caption)).convert("RGB")
        if prev is not None:
            tl.add_crossfade(prev, shot, XF)
        else:
            tl.add_static(shot, 12)
        tl.add_static(shot, n - (XF if prev is not None else 0))
        prev = shot

    # 3) 72 帧镜头推进动画，按 15 fps 播放（4.8 秒，慢放显出动效）
    anim_paths = sorted(f for f in os.listdir(ANIM) if f.endswith(".png"))
    assert len(anim_paths) >= 72, "缺少动画帧，请先运行 render_final.py -- anim"
    anim_paths = anim_paths[:72]
    cap_anim = caption_layer("成片", "镜头推进：方块自转、等离子流动与体积雾同步变化（72 帧真实渲染）")
    anim_imgs = []
    for i, p in enumerate(anim_paths):
        im = Image.open(os.path.join(ANIM, p)).convert("RGB").resize((W, H), Image.LANCZOS).convert("RGBA")
        im = Image.alpha_composite(im, tag_layer())
        im = Image.alpha_composite(im, cap_anim).convert("RGB")
        anim_imgs.append(im)
        if i == 0 and prev is not None:
            pass
    tl.add_crossfade(prev, anim_imgs[0], XF)
    for im in anim_imgs:
        tl.frames.append(im.copy())
        tl.frames.append(im.copy())   # 30 fps 时间线里每帧放两次 -> 15 fps 慢放

    # 4) 主视觉收尾（缓慢推近 5 秒）
    final = load_rgb(os.path.join(DOCS, "final.png"))
    cap_final = caption_layer("主视觉", "方块能源都市 · 1920×1080 Cycles 成片（Blender 5.2.1）")
    last_anim = anim_imgs[-1]
    first_fin = Image.alpha_composite(ken_burns(final, 0.0).convert("RGBA"), tag_layer())
    first_fin = Image.alpha_composite(first_fin, cap_final).convert("RGB")
    tl.add_crossfade(last_anim, first_fin, XF)
    n_fin = 150
    for i in range(n_fin):
        im = Image.alpha_composite(ken_burns(final, i / (n_fin - 1)).convert("RGBA"), tag_layer())
        im = Image.alpha_composite(im, cap_final).convert("RGB")
        tl.frames.append(im)

    # 5) 结束卡
    end = end_card()
    tl.add_crossfade(tl.frames[-1], end, XF)
    tl.add_static(end, 75 - XF)
    return tl.frames


def main():
    os.makedirs(BUILD, exist_ok=True)
    if os.path.isdir(FRAME_DIR):
        shutil.rmtree(FRAME_DIR)
    os.makedirs(FRAME_DIR)
    frames = build_frames()
    print("timeline frames", len(frames), "duration", round(len(frames) / FPS, 1), "s")
    for i, im in enumerate(frames):
        im.save(os.path.join(FRAME_DIR, "f_%05d.jpg" % i), quality=92)

    mp4 = os.path.join(DOCS, "demo.mp4")
    cmd = [
        "ffmpeg", "-v", "error", "-y", "-framerate", str(FPS),
        "-i", os.path.join(FRAME_DIR, "f_%05d.jpg"),
        "-c:v", "libx264", "-preset", "slow", "-crf", "19", "-pix_fmt", "yuv420p",
        "-movflags", "+faststart", mp4,
    ]
    subprocess.run(cmd, check=True)
    print("mp4", round(os.path.getsize(mp4) / 1e6, 2), "MB")

    # GIF：从动画段开头截 6 秒（标题卡 4s + 阶段 1-2 之后位置由时间线决定）
    # 动画段起点（秒）
    anim_start = (120 + sum(n for *_, n in STAGE_SHOTS)) / FPS + 0.4
    gif = os.path.join(DOCS, "preview.gif")
    vf = ("fps=10,scale=540:-1:flags=lanczos,split[s0][s1];"
          "[s0]palettegen=max_colors=80:stats_mode=diff[p];"
          "[s1][p]paletteuse=dither=bayer:bayer_scale=5:diff_mode=rectangle")
    subprocess.run([
        "ffmpeg", "-v", "error", "-y", "-ss", str(anim_start), "-t", "6.0", "-i", mp4,
        "-vf", vf, "-loop", "0", gif,
    ], check=True)
    print("gif", round(os.path.getsize(gif) / 1e6, 2), "MB")


if __name__ == "__main__":
    main()
