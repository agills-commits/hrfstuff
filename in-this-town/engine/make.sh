#!/bin/bash
# Full render + mix for one episode:  engine/make.sh <episode-dir-name> <duration-seconds>
# Writes episodes/<ep>/<ep>.mp4 (720x1280, 24 fps, AAC 192k, loudness -14 LUFS).
set -e
EP=$1; DUR=$2; ROOT=$(cd "$(dirname "$0")/.." && pwd); D=$ROOT/episodes/$EP
EP=$EP node "$ROOT/engine/render.js" video "$D/video_silent.mp4" 0 "$DUR"
ffmpeg -y -loglevel error -i "$D/video_silent.mp4" -i "$D/voiceover_kid.wav" -i "$D/music.wav" -i "$D/sfx.wav" -filter_complex \
 "[1:a]aresample=44100,apad,asplit=2[vo1][vo2];[2:a]volume=0.20[mus];[mus][vo1]sidechaincompress=threshold=0.04:ratio=5:attack=15:release=350[duck];[3:a]volume=0.85[fx];[vo2][duck][fx]amix=inputs=3:normalize=0:duration=first,loudnorm=I=-14:TP=-1.5:LRA=11[a]" \
 -map 0:v -map "[a]" -c:v copy -c:a aac -b:a 192k -movflags +faststart -t "$DUR" "$D/$EP.mp4"
echo "wrote $D/$EP.mp4"
