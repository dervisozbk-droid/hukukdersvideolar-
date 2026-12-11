#!/usr/bin/env bash
# Kullanım: ./build.sh <sarki.mp3> <baslangic_sn> <sure_sn> <sozler.txt> <cfg.json> <cikti.mp4>
set -euo pipefail
HERE="$(cd "$(dirname "$0")" && pwd)"
SONG="$1"; START="$2"; DUR="$3"; LYR="$4"; CFG="$5"; OUT="$6"
WORK="$(mktemp -d)"
python3 "$HERE/prepare.py" "$SONG" "$START" "$DUR" "$LYR" "$WORK/data.json"
node "$HERE/capture.js" "$WORK/data.json" "$CFG" "$WORK/frames" all
# nakarat girişlerine çok hafif bir 'swell' efekti
DELAYS=$(python3 -c "import json;print(' '.join(str(int(max(0,a-1.1)*1000)) for a,b in json.load(open('$WORK/frames/chorus.json'))))")
INPUTS=(-framerate 30 -i "$WORK/frames/f%05d.jpg" -ss "$START" -t "$DUR" -i "$SONG")
FILT="[1:a]afade=t=in:d=0.3,afade=t=out:st=$(python3 -c "print($DUR-1.2)"):d=1.2[m]"
MIX="[m]"; N=1; i=2
for d in $DELAYS; do
  INPUTS+=(-i "$HERE/sfx/swell.mp3")
  FILT="$FILT;[$i:a]volume=0.22,adelay=$d|$d[s$i]"; MIX="$MIX[s$i]"; N=$((N+1)); i=$((i+1))
done
FILT="$FILT;${MIX}amix=inputs=$N:normalize=0,alimiter=limit=0.95:level=false[a]"
ffmpeg -v error -y "${INPUTS[@]}" -filter_complex "$FILT" -map 0:v -map "[a]" \
  -c:v libx264 -preset slow -crf 18 -pix_fmt yuv420p -c:a aac -b:a 256k -movflags +faststart -t "$DUR" "$OUT"
echo "bitti: $OUT"
