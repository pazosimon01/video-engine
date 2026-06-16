#!/usr/bin/env bash
# Export transparente (alpha) de los B-rolls para compositar en editores externos.
# ProRes 4444 (.mov) con canal alfa. Requiere render con fondo transparente.
set -euo pipefail
PROPS="${1:-manifests/broll.json}"
npx remotion render BRollsOnly output/BRolls_alpha.mov \
  --props="$PROPS" --codec=prores --prores-profile=4444 --pixel-format=yuva444p10le
echo "alpha -> output/BRolls_alpha.mov"
