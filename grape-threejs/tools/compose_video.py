# -*- coding: utf-8 -*-
"""把 frames/ 里的各帧合成 docs/demo.mp4，并截 5–6 秒做成 docs/preview.gif。

用法（在 demo 目录下）：
  python3 tools/compose_video.py [frames 目录]

需要 ffmpeg。
"""
import os
import subprocess
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
FRAMES = sys.argv[1] if len(sys.argv) > 1 else os.path.join(ROOT, "frames")
DOCS = os.path.join(ROOT, "docs")
MP4 = os.path.join(DOCS, "demo.mp4")
GIF = os.path.join(DOCS, "preview.gif")
os.makedirs(DOCS, exist_ok=True)

subprocess.check_call([
    "ffmpeg", "-v", "error", "-y", "-framerate", "30", "-i", os.path.join(FRAMES, "%05d.jpg"),
    "-c:v", "libx264", "-preset", "slow", "-crf", "20", "-pix_fmt", "yuv420p", "-movflags", "+faststart", MP4])
# 预览动图：摘葡萄那一段，640×360、15 fps
subprocess.check_call([
    "ffmpeg", "-v", "error", "-y", "-ss", "21.5", "-t", "6", "-i", MP4,
    "-vf", "fps=15,scale=640:-1:flags=lanczos,split[a][b];[a]palettegen=max_colors=128[p];[b][p]paletteuse=dither=bayer:bayer_scale=4",
    "-loop", "0", GIF])
for path in (MP4, GIF):
    print("%s %.2f MB" % (os.path.relpath(path, ROOT), os.path.getsize(path) / 1e6))
