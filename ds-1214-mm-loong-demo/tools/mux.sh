#!/bin/sh
set -e
cd "$(dirname "$0")/.."
ffmpeg -y -hide_banner -loglevel error -framerate 30 -start_number 0 -i out/frames/f%05d.jpg -i out/score.wav \
  -vf "scale=in_color_matrix=bt601:in_range=full:out_color_matrix=bt709:out_range=tv,format=yuv420p" \
  -c:v libx264 -preset slow -crf 21 -pix_fmt yuv420p -profile:v high -level 4.1 \
  -color_range tv -colorspace bt709 -color_primaries bt709 -color_trc bt709 \
  -c:a aac -b:a 192k -ar 44100 -shortest -movflags +faststart docs/demo.mp4
echo "wrote docs/demo.mp4"
