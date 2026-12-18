#!/bin/bash
# 按教程 9 章切片转写（mlx_whisper, whisper-large-v3-turbo）
set -u
REF="$(cd "$(dirname "$0")/.." && pwd)/reference"
OUT="$REF/transcript"
mkdir -p "$OUT" "$REF/audio"
SRC="$REF/tutorial.mp4"
starts=(0 90 1353 2809 3064 3769 4406 4959 6295)
ends=(90 1353 2809 3064 3769 4406 4959 6295 6675)
names=(01-prep 02-city 03-floor 04-assets 05-optimize 06-domain 07-fog 08-lighting 09-compositing)
for i in "${!names[@]}"; do
  n="${names[$i]}"
  wav="$REF/audio/$n.wav"
  if [ ! -f "$wav" ]; then
    ffmpeg -v error -y -ss "${starts[$i]}" -to "${ends[$i]}" -i "$SRC" -vn -ac 1 -ar 16000 "$wav"
  fi
  if [ ! -f "$OUT/$n.txt" ]; then
    /Users/minimax/.local/bin/mlx_whisper "$wav" --model mlx-community/whisper-large-v3-turbo \
      --language zh --condition-on-previous-text False --fp16 True \
      --output-format txt --output-dir "$OUT" --output-name "$n" > "$OUT/$n.log" 2>&1
    echo "done $n $(date +%H:%M:%S)"
  fi
done
echo ALL_DONE
