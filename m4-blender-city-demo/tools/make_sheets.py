#!/usr/bin/env python3
"""抽关键帧并按 15 秒间隔拼成带时间戳的总览图（5x4，每张 1920x864）。"""
import json, os, subprocess, sys
from PIL import Image, ImageDraw, ImageFont

ref = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "reference")
src = os.path.join(ref, "tutorial.mp4")
raw = os.path.join(ref, "keyframes")
sheets = os.path.join(ref, "sheets")
os.makedirs(raw, exist_ok=True)
os.makedirs(sheets, exist_ok=True)

# 1) 只解码关键帧，带时间戳输出
subprocess.run(["ffmpeg", "-v", "error", "-y", "-skip_frame", "nokey", "-i", src,
                "-fps_mode", "vfr", "-q:v", "3", os.path.join(raw, "k_%05d.jpg")], check=True)
out = subprocess.run(["ffprobe", "-v", "error", "-skip_frame", "nokey", "-select_streams", "v:0",
                      "-show_entries", "frame=pts_time", "-of", "csv=p=0", src],
                     capture_output=True, text=True, check=True).stdout.split()
times = [float(x.strip(",")) for x in out if x.strip(",")]
files = sorted(f for f in os.listdir(raw) if f.endswith(".jpg"))
print("keyframes", len(files), "pts", len(times))

# 2) 每 15 秒取一帧
picked = []
last = -1e9
for f, t in zip(files, times):
    if t - last >= 15:
        picked.append((f, t))
        last = t
print("picked", len(picked))

font = ImageFont.truetype("/System/Library/Fonts/Supplemental/Arial Bold.ttf", 20)
cols, rows, tw, th = 5, 4, 384, 216
per = cols * rows
for s in range(0, len(picked), per):
    sheet = Image.new("RGB", (cols * tw, rows * th), "black")
    d = ImageDraw.Draw(sheet)
    for k, (f, t) in enumerate(picked[s:s + per]):
        im = Image.open(os.path.join(raw, f)).convert("RGB").resize((tw, th), Image.LANCZOS)
        x, y = (k % cols) * tw, (k // cols) * th
        sheet.paste(im, (x, y))
        label = "%d:%02d" % (t // 60, t % 60)
        d.rectangle([x, y, x + 70, y + 24], fill=(0, 0, 0))
        d.text((x + 4, y + 1), label, font=font, fill=(255, 255, 0))
    name = os.path.join(sheets, "sheet_%02d.jpg" % (s // per + 1))
    sheet.save(name, quality=85)
    print(name, "t0=%.0f" % picked[s][1])
json.dump([{"file": f, "t": t} for f, t in picked], open(os.path.join(ref, "picked.json"), "w"))
