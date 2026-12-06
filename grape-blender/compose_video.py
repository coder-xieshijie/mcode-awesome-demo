# -*- coding: utf-8 -*-
"""
把 render_demo.py 渲染出的各段 PNG 合成为 docs/demo.mp4，并截出 docs/preview.gif。

用法：
  python3 compose_video.py [帧目录]        # 默认 ./frames

依赖：Pillow、ffmpeg（libx264）。标题卡用 docs/final.png（竖版成片），没有时留空。
"""
import os
import subprocess
import sys

from PIL import Image, ImageDraw, ImageFilter, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))
FRAMES = os.path.abspath(sys.argv[1]) if len(sys.argv) > 1 else os.path.join(HERE, "frames")
DOCS = os.path.join(HERE, "docs")
W, H, FPS, XF = 1280, 720, 30, 15                 # XF：相邻两段交叉淡化的帧数
FONT_BOLD = ("/System/Library/Fonts/Hiragino Sans GB.ttc", 2)
FONT_REG = ("/System/Library/Fonts/Hiragino Sans GB.ttc", 0)
TOTAL_STEPS = 13
SIM_DROP_FRAMES = 150                             # sim 段里前 150 帧是下落过程
GIF_START = 8.0                                   # 从成片段开始后第 8 秒截 GIF
GIF_SECONDS = 5.5

# (段名, 帧数, 步骤号, 字幕)
SHOTS = [
    ("title", 120, 0, ""),
    ("cup1", 90, 1, "Shift+A 新建立方体"),
    ("cup2", 90, 2, "底面缩小下移，顶面向上挤出成杯口"),
    ("cup3", 90, 3, "删掉顶面"),
    ("cup4", 90, 4, "两次环切，把杯托改圆"),
    ("arr1", 90, 5, "经纬球缩小拉长，阵列成 3 颗"),
    ("arr2", 90, 6, "再阵列成 3×3"),
    ("arr3", 90, 7, "再阵列成 3×3×6，共 54 颗"),
    ("sim", 270, 8, "刚体模拟：葡萄落进杯托"),
    ("stem1", 120, 10, "删到一个点，往下挤出成枝"),
    ("stem2", 120, 11, "蒙皮 + 表面细分"),
    ("stage", 105, 12, "背景和材质"),
    ("final", 480, 13, "成片渲染"),
]

pick_file = os.path.join(FRAMES, "pick.txt")
PICK = int(open(pick_file).read().strip()) if os.path.exists(pick_file) else 0
TAG = "葡萄建模 · 参考 B 站教程 BV1j4tw66ExR"


def font(spec, size):
    return ImageFont.truetype(spec[0], size, index=spec[1])


def clamp(x, lo=0.0, hi=1.0):
    return max(lo, min(hi, x))


def caption_layer(step, text):
    """左下角一行字幕：白色步骤标签 + 半透明深色底。"""
    layer = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(layer)
    f_step, f_text = font(FONT_BOLD, 25), font(FONT_REG, 33)
    badge = "步骤 %d / %d" % (step, TOTAL_STEPS)
    bw = d.textlength(badge, font=f_step) + 30
    tw = d.textlength(text, font=f_text) + 44
    x, y, h = 44, H - 98, 56
    d.rounded_rectangle((x, y, x + bw, y + h), radius=28, fill=(255, 255, 255, 238))
    d.text((x + 15, y + h / 2), badge, font=f_step, fill=(44, 30, 40, 255), anchor="lm")
    d.rounded_rectangle((x + bw + 10, y, x + bw + 10 + tw, y + h), radius=28, fill=(22, 20, 26, 196))
    d.text((x + bw + 32, y + h / 2), text, font=f_text, fill=(255, 255, 255, 255), anchor="lm")
    return layer


def tag_layer():
    layer = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    ImageDraw.Draw(layer).text((46, 40), TAG, font=font(FONT_REG, 21), fill=(255, 255, 255, 150), anchor="lm")
    return layer


def title_card():
    bg = Image.new("RGB", (W, H), (247, 238, 243))
    still_path = os.path.join(DOCS, "final.png")
    x_text = 90
    if os.path.exists(still_path):
        still = Image.open(still_path).convert("RGB")
        still = still.resize((H * still.width // still.height, H), Image.LANCZOS)
        shadow = Image.new("L", (W, H), 0)
        ImageDraw.Draw(shadow).rectangle((64, 46, 64 + still.width, H - 6), fill=110)
        shadow = shadow.filter(ImageFilter.GaussianBlur(20))
        bg.paste(Image.new("RGB", (W, H), (150, 110, 130)), (0, 0), shadow)
        bg.paste(still, (64, 0))
        x_text = 64 + still.width + 76
    d = ImageDraw.Draw(bg)
    d.text((x_text, 205), "葡萄建模", font=font(FONT_BOLD, 100), fill=(62, 30, 46))
    d.text((x_text, 345), "Blender 5.2 · 按 B 站教程逐步复刻", font=font(FONT_REG, 35), fill=(92, 62, 78))
    d.text((x_text, 425), "参考：《blender | 葡萄建模教程》", font=font(FONT_REG, 26), fill=(124, 98, 108))
    d.text((x_text, 464), "BV1j4tw66ExR · 作者 奶油小狗设计", font=font(FONT_REG, 26), fill=(124, 98, 108))
    d.text((x_text, 560), "MiniMax Code · M4", font=font(FONT_REG, 22), fill=(156, 130, 140))
    return bg


CAPTIONS = {}
for _name, _n, _step, _text in SHOTS:
    if _step:
        CAPTIONS[_name] = caption_layer(_step, _text)
CAPTIONS["sim2"] = caption_layer(9, "在满意的一帧暂停（第 %d 帧）" % PICK if PICK else "在满意的一帧暂停")
TAG_LAYER = tag_layer()
TITLE = title_card()


def load(shot, i):
    if shot == "title":
        return TITLE.copy()
    return Image.open(os.path.join(FRAMES, shot, "%04d.png" % i)).convert("RGB")


def with_alpha(layer, alpha):
    if alpha >= 0.999:
        return layer
    out = layer.copy()
    out.putalpha(layer.getchannel("A").point(lambda v: int(v * alpha)))
    return out


def starts_of():
    starts, t = [], 0
    for _name, n, _s, _t in SHOTS:
        starts.append(t)
        t += n - XF
    return starts


def build():
    os.makedirs(DOCS, exist_ok=True)
    starts = starts_of()
    total = starts[-1] + SHOTS[-1][1]
    out = os.path.join(DOCS, "demo.mp4")
    pipe = subprocess.Popen(
        ["ffmpeg", "-y", "-loglevel", "error", "-f", "rawvideo", "-pix_fmt", "rgb24",
         "-s", "%dx%d" % (W, H), "-r", str(FPS), "-i", "-",
         "-c:v", "libx264", "-preset", "slow", "-crf", "18", "-pix_fmt", "yuv420p",
         "-movflags", "+faststart", out],
        stdin=subprocess.PIPE)
    for f in range(total):
        k = max(i for i, s in enumerate(starts) if s <= f)
        name, n, step, _ = SHOTS[k]
        j = f - starts[k]
        img = load(name, j)
        if k + 1 < len(SHOTS) and j >= n - XF:                       # 与下一段交叉淡化
            nxt = SHOTS[k + 1][0]
            img = Image.blend(img, load(nxt, j - (n - XF)), clamp((j - (n - XF) + 1) / XF))
        fade = clamp((j - 3) / 10.0) * clamp((n - 1 - j) / 10.0)
        if name == "title":
            if j < 12:
                img = Image.blend(Image.new("RGB", (W, H), (247, 238, 243)), img, clamp((j + 1) / 12.0))
        else:
            cap = CAPTIONS[name]
            if name == "sim" and j >= SIM_DROP_FRAMES + 6:
                cap = CAPTIONS["sim2"]
                fade = clamp((j - SIM_DROP_FRAMES - 6) / 10.0) * clamp((n - 1 - j) / 10.0)
            if name == "final":
                fade *= clamp((150 - j) / 14.0)                     # 成片字幕 5 秒后淡出
            img = img.convert("RGBA")
            if name != "final":
                img.alpha_composite(with_alpha(TAG_LAYER, fade))
            img.alpha_composite(with_alpha(cap, fade))
            img = img.convert("RGB")
        pipe.stdin.write(img.tobytes())
    pipe.stdin.close()
    pipe.wait()
    print("写出 %s，%d 帧，%.1f 秒" % (out, total, total / FPS))


def preview():
    """从成片段里截几秒做成 GIF。"""
    ss = starts_of()[-1] / FPS + GIF_START
    gif = os.path.join(DOCS, "preview.gif")
    vf = ("fps=15,scale=640:360:flags=lanczos,split[a][b];"
          "[a]palettegen=max_colors=128[p];[b][p]paletteuse=dither=bayer:bayer_scale=3")
    subprocess.run(
        ["ffmpeg", "-y", "-loglevel", "error", "-ss", "%.2f" % ss, "-t", "%.2f" % GIF_SECONDS,
         "-i", os.path.join(DOCS, "demo.mp4"), "-vf", vf, "-loop", "0", gif], check=True)
    print("写出 %s（%.1f MB）" % (gif, os.path.getsize(gif) / 1e6))


if __name__ == "__main__":
    build()
    preview()
