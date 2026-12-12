#!/bin/sh
# One command: events → mix → picture → master → readcheck → poster
set -e
HERE=$(cd "$(dirname "$0")" && pwd)
LIB=${LIB:-/root/lemo-opuscar}
export LIB
[ -f "$LIB/core/render/video.mjs" ] || { echo "set LIB to the Lemo-Opuscar library folder"; exit 1; }
[ -f "$HERE/assets/song.wav" ] || { echo "put the song (wav) at assets/song.wav"; exit 1; }
cd "$LIB"
SIZE=1080x1920
node core/render/events.mjs "$HERE" --size $SIZE
"$LIB/.venv/bin/python" "$HERE/mix.py"
node core/render/video.mjs "$HERE" --fps 30 --workers ${WORKERS:-3} --size $SIZE --out "$HERE/out/video.mp4"
sh core/render/mux.sh "$HERE/out/video.mp4" "$HERE/out/mix.wav" "$HERE/gecenin-bir-vakti.mp4" 30 2
node core/render/readcheck.mjs "$HERE" --size $SIZE || true
ffmpeg -v error -y -ss 34.5 -i "$HERE/gecenin-bir-vakti.mp4" -frames:v 1 -q:v 2 "$HERE/poster.jpg"
