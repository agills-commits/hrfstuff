#!/bin/bash
# Full render + mix for one episode:  engine/make.sh <episode-dir-name> <duration-seconds>
# Writes episodes/<ep>/<ep>.mp4 (720x1280, 24 fps, AAC 192k, loudness -14 LUFS),
# checks.txt (prop + flicker results) and review_strips/ (motion strips for reviewers; see engine/REVIEW.md).
set -e
EP=$1; DUR=$2; ROOT=$(cd "$(dirname "$0")/.." && pwd); D=$ROOT/episodes/$EP
# 1. prop check before spending time on the full render (every held prop must be in a hand)
EP=$EP node "$ROOT/engine/render.js" check "$DUR" 2>&1 | grep -E "PROPS OK|FLOATING PROP" | tee "$D/checks.txt"
if grep -q "FLOATING PROP" "$D/checks.txt" && [ -z "$ALLOW_FLOAT" ]; then echo "fix floating props first (or ALLOW_FLOAT=1)"; exit 2; fi
# 2. full render
EP=$EP node "$ROOT/engine/render.js" video "$D/video_silent.mp4" 0 "$DUR"
# 3. flicker check (advisory) + motion strips for the reviewers, incl. every flagged moment
python3 "$ROOT/engine/flicker.py" "$D/video_silent.mp4" | tee -a "$D/checks.txt" || true
FT=$(grep -oP "FLICKER: \K[0-9.]+" "$D/checks.txt" | tr "\n" " ")
rm -rf "$D/review_strips"; python3 "$ROOT/engine/strips.py" "$D/video_silent.mp4" "$D/review_strips" 2 $FT
ffmpeg -y -loglevel error -i "$D/video_silent.mp4" -i "$D/voiceover_kid.wav" -i "$D/music.wav" -i "$D/sfx.wav" -filter_complex \
 "[1:a]aresample=44100,apad,asplit=2[vo1][vo2];[2:a]volume=0.20[mus];[mus][vo1]sidechaincompress=threshold=0.04:ratio=5:attack=15:release=350[duck];[3:a]volume=0.85[fx];[vo2][duck][fx]amix=inputs=3:normalize=0:duration=first,loudnorm=I=-14:TP=-1.5:LRA=11[a]" \
 -map 0:v -map "[a]" -c:v copy -c:a aac -b:a 192k -movflags +faststart -t "$DUR" "$D/$EP.mp4"
echo "wrote $D/$EP.mp4"
