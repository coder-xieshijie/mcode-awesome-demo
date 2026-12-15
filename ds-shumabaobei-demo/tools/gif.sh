#!/bin/sh
# Build the 5.4 s preview GIF (highlight reel: gold pillars → landing → roar) from docs/demo.mp4
set -e
cd "$(dirname "$0")/.."
ffmpeg -y -v error -ss 12.4 -t 5.4 -i docs/demo.mp4 \
  -vf "fps=10,scale=600:-1:flags=lanczos,split[s0][s1];[s0]palettegen=stats_mode=diff:max_colors=128[p];[s1][p]paletteuse=dither=bayer:bayer_scale=5:diff_mode=rectangle" \
  docs/preview.gif
ls -lh docs/preview.gif
