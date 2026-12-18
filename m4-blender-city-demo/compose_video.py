#!/usr/bin/env python3
"""合成演示视频 docs/demo.mp4（1280×720、30 fps）与预览动图 docs/preview.gif。

素材全部来自本目录的渲染产物：docs/final.png、docs/stages/、docs/details/、docs/frames/。
画面用 Pillow 逐帧拼（标题、章节字幕、缓推镜头），通过管道交给 ffmpeg 编码；配乐是 ffmpeg 现场合成的低频氛围音。
"""
import glob
import os
import subprocess
import sys

from PIL import Image, ImageDraw, ImageFilter, ImageFont

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)))
DOCS = os.path.join(ROOT, "docs")
W, H, FPS = 1280, 720, 30
CYAN = (95, 212, 255)
ORANGE = (255, 150, 60)
FONT_CN = "/System/Library/Fonts/Hiragino Sans GB.ttc"
FONT_EN = "/System/Library/Fonts/Supplemental/Arial Bold.ttf"


def font(size, cn=True):
    try:
        return ImageFont.truetype(FONT_CN if cn else FONT_EN, size)
    except Exception:
        return ImageFont.truetype(FONT_EN, size)


def fit(path):
    im = Image.open(path).convert("RGB")
    if im.size != (W, H):
        im = im.resize((W, H), Image.LANCZOS)
    return im


def kenburns(im, t, z0=1.0, z1=1.06, cx=0.5, cy=0.5):
    """t 取 0..1：窗口从 z0 缓推到 z1。"""
    z = z0 + (z1 - z0) * t
    cw, ch = W / z, H / z
    x = min(max(cx * W - cw / 2, 0), W - cw)
    y = min(max(cy * H - ch / 2, 0), H - ch)
    return im.resize((W, H), Image.LANCZOS, box=(x, y, x + cw, y + ch))


def caption(im, idx, title, desc, tag="对应教程"):
    d = ImageDraw.Draw(im, "RGBA")
    for i in range(120):
        d.line([(0, H - 120 + i), (W, H - 120 + i)], fill=(0, 0, 0, int(150 * (i / 120) ** 0.7)))
    d.rectangle([0, H - 4, W, H], fill=CYAN + (255,))
    x = 48
    if idx:
        d.text((x, H - 98), idx, font=font(54, False), fill=CYAN + (255,))
        x += d.textlength(idx, font=font(54, False)) + 22
    d.text((x, H - 100), title, font=font(38), fill=(255, 255, 255, 255))
    d.text((x, H - 48), desc, font=font(22), fill=(205, 215, 225, 255))
    d.text((W - 48, 26), tag, font=font(20), fill=(255, 255, 255, 170), anchor="ra")
    return im


def still_segment(path, seconds, idx, title, desc, tag="对应教程", z=(1.0, 1.06), focus=(0.5, 0.5)):
    im = fit(path)
    n = int(seconds * FPS)
    for i in range(n):
        yield caption(kenburns(im, i / max(1, n - 1), z[0], z[1], *focus), idx, title, desc, tag)


def title_segment(seconds):
    bg = fit(os.path.join(DOCS, "final.png")).filter(ImageFilter.GaussianBlur(10))
    n = int(seconds * FPS)
    for i in range(n):
        t = i / max(1, n - 1)
        im = Image.blend(bg, Image.new("RGB", (W, H), (2, 10, 16)), 0.55)
        d = ImageDraw.Draw(im, "RGBA")
        a = int(255 * min(1.0, t / 0.25))
        d.text((W // 2, 300), "方块能源都市", font=font(96), fill=(255, 255, 255, a), anchor="mm")
        d.text((W // 2, 398), "ENERGY CUBE CITY", font=font(34, False), fill=CYAN + (a,), anchor="mm")
        d.text((W // 2, 478), "按 B 站教程 BV1ebYd6iEym 全流程复刻 · Blender 5.2 · MiniMax M4",
               font=font(26), fill=(220, 228, 235, a), anchor="mm")
        d.rectangle([W // 2 - 60, 540, W // 2 + 60, 543], fill=ORANGE + (a,))
        yield im


def end_segment(seconds):
    bg = fit(os.path.join(DOCS, "final.png")).filter(ImageFilter.GaussianBlur(14))
    n = int(seconds * FPS)
    stats = [
        "脚本从空场景生成：几何节点楼群 · 夜景自发光 · 金属地板 · 方块领域 · 体积雾 · 打光 · 合成",
        "全部资产程序化建模，无插件、无外部素材包",
        "m4-blender-city-demo",
    ]
    for i in range(n):
        t = i / max(1, n - 1)
        im = Image.blend(bg, Image.new("RGB", (W, H), (2, 10, 16)), 0.7)
        d = ImageDraw.Draw(im, "RGBA")
        a = int(255 * min(1.0, t / 0.3))
        d.text((W // 2, 280), "复刻完成", font=font(84), fill=(255, 255, 255, a), anchor="mm")
        for k, s in enumerate(stats):
            d.text((W // 2, 390 + k * 52), s, font=font(26 if k < 2 else 22, k < 2), fill=(205, 215, 225, a), anchor="mm")
        yield im


def anim_segment(seconds):
    files = sorted(glob.glob(os.path.join(DOCS, "frames", "f_*.png")))
    if not files:
        return
    n = int(seconds * FPS)
    for i in range(n):
        f = files[min(len(files) - 1, i * len(files) // n)]
        im = fit(f)
        if i < 45:
            # 片头字幕淡出
            im = caption(im, "", "镜头推进", "第 1 帧 → 第 300 帧，线性推进加手持抖动（每 2 帧取 1 帧渲染）", "动画")
            if i > 25:
                im = Image.blend(im, fit(f), (i - 25) / 20.0)
        yield im


def segments():
    yield title_segment(4)
    st = [
        ("01", "城市搭建", "几何节点：细分平面 → 砖墙纹理给高度 → 设置材质", "01_city_clay.png"),
        ("02", "楼体与地板材质", "夜景灯光贴图 → 渐变 → 自发光；金属地板 + 砖墙凹凸", "02_city_floor.png"),
        ("03", "导入模型与方块领域", "三层嵌套方块、五个发光圆环、接收器基座与程序化资产", "03_domain_assets.png"),
        ("04", "体积雾", "4D 噪波体积雾、远景氛围片、左下角暖雾", "04_fog_lights.png"),
        ("05", "场景打光", "蓝色主面光、橙色聚光、飞机与机器人的点光、人物补光", "05_before_comp.png"),
        ("06", "快速后期合成", "辉光 + 雾晕、镜头畸变与色散、RGB 曲线", "06_final_comp.png"),
    ]
    for idx, title, desc, name in st:
        yield still_segment(os.path.join(DOCS, "stages", name), 5.5, idx, title, desc)
    dt = [
        ("top", "俯视布局", "四层城市、跳板、方块领域与资产的相对位置"),
        ("cube", "方块领域", "外层橙色脉络、中层青色脉络、内层黑核，父级旋转由驱动器带动"),
        ("figure", "兜帽小人与跳板", "站在跳板边缘俯瞰方块领域"),
        ("mech", "机甲", "发光面用材质副本：基础色接到自发光"),
        ("city", "城市", "楼体灯光取自夜景贴图，亮斑过渐变后成橙、青两色"),
    ]
    for name, title, desc in dt:
        p = os.path.join(DOCS, "details", "d_%s.png" % name)
        if os.path.exists(p):
            yield still_segment(p, 4, "", title, desc, "细节机位", z=(1.0, 1.05))
    yield anim_segment(10)
    yield still_segment(os.path.join(DOCS, "final.png"), 7, "", "成片", "1920×1080 · Cycles 312 采样 · 第 300 帧", "主视觉",
                        z=(1.0, 1.08), focus=(0.52, 0.42))
    yield end_segment(4)


def main():
    out = os.path.join(DOCS, "demo.mp4")
    tmp = os.path.join(DOCS, "demo_silent.mp4")
    cmd = ["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", "%dx%d" % (W, H),
           "-r", str(FPS), "-i", "-", "-c:v", "libx264", "-preset", "medium", "-crf", "21",
           "-pix_fmt", "yuv420p", "-movflags", "+faststart", tmp]
    proc = subprocess.Popen(cmd, stdin=subprocess.PIPE)
    prev, total, xfade = None, 0, 12
    for seg in segments():
        for k, im in enumerate(seg):
            if prev is not None and k < xfade:
                im = Image.blend(prev, im, (k + 1) / (xfade + 1))
            proc.stdin.write(im.tobytes())
            total += 1
            if k == 0:
                pass
        prev = im
    proc.stdin.close()
    if proc.wait() != 0:
        sys.exit("ffmpeg 编码失败")
    dur = total / FPS
    audio = ("aevalsrc='0.25*sin(2*PI*55*t)*(0.6+0.4*sin(2*PI*0.07*t))"
             "+0.18*sin(2*PI*82.41*t)*(0.6+0.4*sin(2*PI*0.05*t+1))"
             "+0.12*sin(2*PI*110.3*t)*(0.5+0.5*sin(2*PI*0.09*t+2))"
             "+0.08*sin(2*PI*164.8*t)*(0.5+0.5*sin(2*PI*0.11*t))"
             "+0.05*sin(2*PI*220.6*t)*(0.5+0.5*sin(2*PI*0.13*t+3))':s=48000:d=%.2f,"
             "aecho=0.8:0.7:60|120|180:0.3|0.2|0.1,lowpass=f=700,"
             "afade=t=in:d=2,afade=t=out:st=%.2f:d=3,volume=0.22" % (dur, max(0.0, dur - 3.0)))
    r = subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", tmp, "-f", "lavfi", "-i", audio, "-c:v", "copy",
                        "-c:a", "aac", "-b:a", "160k", "-shortest", "-movflags", "+faststart", out])
    if r.returncode != 0:
        print("配乐合成失败，保留无声版本")
        os.replace(tmp, out)
    else:
        os.remove(tmp)
    frames = sorted(glob.glob(os.path.join(DOCS, "frames", "f_*.png")))
    if frames:
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-framerate", "15", "-pattern_type", "glob", "-i",
                        os.path.join(DOCS, "frames", "f_*.png"), "-vf",
                        "fps=10,scale=540:304:flags=lanczos,split[a][b];[a]palettegen=max_colors=96[p];[b][p]paletteuse=dither=bayer",
                        "-ss", "4", "-t", "5", "-loop", "0", os.path.join(DOCS, "preview.gif")], check=False)
    print("demo.mp4 %.1fs, %d frames" % (dur, total))


if __name__ == "__main__":
    main()
