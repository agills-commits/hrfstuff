#!/usr/bin/env bash
# One-time setup for the narrator voice in a fresh container: python packages, the Kokoro model files,
# and the speech recognizer used to find stressed words. Safe to run again (skips what is already there).
set -euo pipefail
D="${KOKORO_DIR:-/tmp/kokoro/}"
mkdir -p "${D:?}"
python3 -c "import kokoro_onnx, faster_whisper, soundfile" 2>/dev/null || pip install -q kokoro-onnx faster-whisper soundfile
U=https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0
for f in kokoro-v1.0.onnx voices-v1.0.bin; do [ -s "$D$f" ] || curl -sSL -o "$D$f" "$U/$f"; done
python3 -c "from faster_whisper import WhisperModel; WhisperModel('small.en', device='cpu', compute_type='int8')"
echo "voice ready in $D (export KOKORO_DIR=$D)"
