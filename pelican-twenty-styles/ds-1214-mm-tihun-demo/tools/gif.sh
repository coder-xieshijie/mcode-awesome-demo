#!/bin/sh
# 从成片里截 6 秒做成根 README 用的预览 GIF：sh tools/gif.sh docs/demo.mp4 docs/preview.gif
set -e
IN="${1:-docs/demo.mp4}"
OUT="${2:-docs/preview.gif}"
SS="${SS:-22.4}"
DUR="${DUR:-6.0}"
W="${W:-640}"
FPS="${FPS:-14}"
cd "$(dirname "$0")/.."
ffmpeg -v error -y -ss "$SS" -t "$DUR" -i "$IN" -vf "fps=$FPS,scale=$W:-1:flags=lanczos,split[s0][s1];[s0]palettegen=max_colors=128:stats_mode=diff[p];[s1][p]paletteuse=dither=bayer:bayer_scale=4:diff_mode=rectangle" -loop 0 "$OUT"
ls -lh "$OUT"
