#!/bin/bash
# One-time setup per container for the expressive narrator (engine/tts3.py): Chatterbox + CPU PyTorch in /opt/cbvenv.
# Safe to run again; it does nothing when the venv already works. The model downloads on first use.
set -e
V=/opt/cbvenv
if "$V/bin/python" -c "import chatterbox" 2>/dev/null; then echo "expressive voice ready"; exit 0; fi
python3 -m venv "${V:?}"
"${V:?}/bin/pip" install -q --upgrade pip
"${V:?}/bin/pip" install -q torch==2.6.0 torchaudio==2.6.0 --index-url https://download.pytorch.org/whl/cpu
"${V:?}/bin/pip" install -q chatterbox-tts
"${V:?}/bin/python" -c "import chatterbox; print('expressive voice ready')"
