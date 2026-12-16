#!/bin/sh
# Build a short preview GIF (all six worlds + gallery) from docs/demo.mp4
set -e
cd "$(dirname "$0")/.."
ffmpeg -y -v error -i docs/demo.mp4 -filter_complex "
[0:v]trim=0.30:0.82,setpts=PTS-STARTPTS,scale=640:360:flags=lanczos[a];
[0:v]trim=3.55:4.15,setpts=PTS-STARTPTS,scale=640:360:flags=lanczos[b];
[0:v]trim=14.10:14.70,setpts=PTS-STARTPTS,scale=640:360:flags=lanczos[c];
[0:v]trim=19.75:20.35,setpts=PTS-STARTPTS,scale=640:360:flags=lanczos[d];
[0:v]trim=26.90:27.50,setpts=PTS-STARTPTS,scale=640:360:flags=lanczos[e];
[0:v]trim=34.65:35.25,setpts=PTS-STARTPTS,scale=640:360:flags=lanczos[f];
[0:v]trim=43.45:44.05,setpts=PTS-STARTPTS,scale=640:360:flags=lanczos[g];
[0:v]trim=49.10:49.90,setpts=PTS-STARTPTS,scale=640:360:flags=lanczos[h];
[a][b][c][d][e][f][g][h]concat=n=8:v=1:a=0,fps=12,split[s0][s1];
[s0]palettegen=max_colors=180:stats_mode=diff[p];
[s1][p]paletteuse=dither=bayer:bayer_scale=3:diff_mode=rectangle
" -loop 0 docs/preview.gif
ls -lh docs/preview.gif
