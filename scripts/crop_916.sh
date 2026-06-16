#!/usr/bin/env bash
# Recorta cualquier video a 9:16 (1080x1920) centrado. Uso: crop_916.sh <in> <out> [x_offset]
set -euo pipefail
IN="$1"; OUT="$2"; XOFF="${3:-}"
read W H < <(ffprobe -v error -select_streams v:0 -show_entries stream=width,height -of csv=p=0:nk=1 "$IN" | tr ',' ' ')
CW=$(python3 -c "print(int(min($W, $H*9/16)))")
X=${XOFF:-$(python3 -c "print(int(($W-$CW)/2))")}
ffmpeg -v error -y -i "$IN" -vf "crop=${CW}:${H}:${X}:0,scale=1080:1920" -c:v libx264 -crf 18 -pix_fmt yuv420p -c:a copy "$OUT"
echo "9:16 -> $OUT (crop ${CW}x${H} @x=${X})"
