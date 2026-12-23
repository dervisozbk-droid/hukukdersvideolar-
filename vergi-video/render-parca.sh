export HYPERFRAMES_RENDER_DETACHED=1 HYPERFRAMES_NO_TELEMETRY=1 DO_NOT_TRACK=1 HYPERFRAMES_RENDER_LOCK=off
cd /home/user/hukukdersvideolar-/vergi-video/film
node ../../.claude/skills/hyperframes/scripts/plugin-cli.mjs render . -o $4/p$1.mp4 --start $2 --end $3 -f 30 --crf 18 -w 1 > $4/p$1.log 2>&1; echo "bitti $?" >> $4/p$1.log
