#!/bin/sh
# 从成片里截 6 段各 1 秒，拼成根 README 用的 6 秒预览 GIF。
# 用法：cd pelican-twenty-styles/ds-1214-mm-v2-tihun-demo && sh tools/gif.sh docs/demo.mp4 docs/preview.gif
set -e
in="${1:-docs/demo.mp4}"
out="${2:-docs/preview.gif}"
ffmpeg -v error -y -i "$in" -filter_complex "\
[0:v]trim=0.3:1.3,setpts=PTS-STARTPTS,scale=640:360,fps=12[a];\
[0:v]trim=2.3:3.3,setpts=PTS-STARTPTS,scale=640:360,fps=12[b];\
[0:v]trim=22.2:23.2,setpts=PTS-STARTPTS,scale=640:360,fps=12[c];\
[0:v]trim=27.5:28.5,setpts=PTS-STARTPTS,scale=640:360,fps=12[d];\
[0:v]trim=40.0:41.0,setpts=PTS-STARTPTS,scale=640:360,fps=12[e];\
[0:v]trim=54.8:55.8,setpts=PTS-STARTPTS,scale=640:360,fps=12[f];\
[a][b][c][d][e][f]concat=n=6:v=1:a=0,split[s0][s1];\
[s0]palettegen=max_colors=160[p];[s1][p]paletteuse=dither=bayer:bayer_scale=3" -loop 0 "$out"
