#!/usr/bin/env bash
# Sintetiza los SFX por elemento (whoosh, bass, tick, lock) con ffmpeg — sin archivos fuente.
set -euo pipefail
DIR="$(cd "$(dirname "$0")/.." && pwd)/public/sfx"
mkdir -p "$DIR"

# whoosh: ráfaga de ruido rosa + bandpass + fades
ffmpeg -v error -y -f lavfi -i "anoisesrc=d=0.5:c=pink:a=0.5" \
  -af "bandpass=f=1200:width_type=h:w=1600,afade=t=in:st=0:d=0.05,afade=t=out:st=0.28:d=0.22,volume=0.9" \
  "$DIR/whoosh.mp3"

# bass hit: seno grave con caída rápida
ffmpeg -v error -y -f lavfi -i "sine=frequency=60:duration=0.5" \
  -af "afade=t=out:st=0.05:d=0.4,volume=1.4" "$DIR/bass.mp3"

# tick: click corto agudo
ffmpeg -v error -y -f lavfi -i "sine=frequency=2200:duration=0.05" \
  -af "afade=t=out:st=0.01:d=0.04,volume=0.6" "$DIR/tick.mp3"

# lock click: dos ticks rápidos
ffmpeg -v error -y -f lavfi -i "sine=frequency=1600:duration=0.12" \
  -af "volume=0.6,afade=t=out:st=0.08:d=0.04, atrim=0:0.12, aecho=0.8:0.5:40:0.5" "$DIR/lock.mp3"

echo "SFX -> $DIR"
ls "$DIR"
