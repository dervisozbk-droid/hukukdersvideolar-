#!/usr/bin/env bash
# Kullanım: ./encode.sh <kare_klasoru> <sarki.mp3> <baslangic> <sure> <cikti.mp4>
set -euo pipefail
HERE="$(cd "$(dirname "$0")" && pwd)"; FR="$1"; SONG="$2"; ST="$3"; DUR="$4"; OUT="$5"
D=$(python3 -c "import json;print(' '.join(str(int(max(0,a-1.1)*1000)) for a,b in json.load(open('$FR/chorus.json'))))")
INP=(); F="[1:a]afade=t=in:d=0.3,afade=t=out:st=$(python3 -c "print($DUR-1.2)"):d=1.2[m]"; M="[m]"; N=1; i=2
for d in $D; do INP+=(-i "$HERE/sfx/swell.mp3"); F="$F;[$i:a]volume=0.22,adelay=$d|$d[s$i]"; M="$M[s$i]"; N=$((N+1)); i=$((i+1)); done
F="$F;${M}amix=inputs=$N:normalize=0,alimiter=limit=0.95:level=false[a]"
ffmpeg -v error -y -framerate 30 -i "$FR/f%05d.jpg" -ss "$ST" -t "$DUR" -i "$SONG" "${INP[@]}" -filter_complex "$F" \
  -map 0:v -map "[a]" -c:v libx264 -preset slow -crf 18 -pix_fmt yuv420p -c:a aac -b:a 256k -movflags +faststart -t "$DUR" "$OUT"
echo "bitti: $OUT"
