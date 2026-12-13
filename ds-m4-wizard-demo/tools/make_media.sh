#!/bin/sh
# Rebuild docs/demo.mp4 and docs/preview.gif. Needs node + ffmpeg + Google Chrome.
set -e
cd "$(dirname "$0")"
node record_demo.js
node record_gif.js
ffmpeg -y -loglevel error -framerate 30 -i ../out/video/f%05d.png \
  -c:v libx264 -preset slow -crf 20 -pix_fmt yuv420p -movflags +faststart ../docs/demo.mp4
ffmpeg -y -loglevel error -framerate 12 -i ../out/gif/g%03d.png \
  -vf "split[a][b];[a]palettegen=max_colors=64:stats_mode=diff[p];[b][p]paletteuse=dither=none" \
  -loop 0 ../docs/preview.gif
ls -lh ../docs/demo.mp4 ../docs/preview.gif
