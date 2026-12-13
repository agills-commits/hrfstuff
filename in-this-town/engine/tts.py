"""Kid narrator voiceover: python tts.py <episode_dir> [voice] [pitch] [speed]
Writes voiceover_kid.wav and line_timings.txt (start, length, line) in the episode dir."""
import sys, re, subprocess, numpy as np, soundfile as sf
from kokoro_onnx import Kokoro
M = '/tmp/claude-0/s/244224449225/scratchpad/tts/'
ep = sys.argv[1]; voice = sys.argv[2] if len(sys.argv) > 2 else 'am_puck'; pitch = float(sys.argv[3]) if len(sys.argv) > 3 else 1.19
k = Kokoro(M + 'kokoro-v1.0.onnx', M + 'voices-v1.0.bin')
# [bracketed] sound words (Hic, Achoo, Squeak) are sound effects: never spoken
lines = [re.sub(r'\s+', ' ', re.sub(r'\[[^\]]*\]', '', l)).strip() for l in open(f'{ep}/script.txt')]
lines = [l for l in lines if l]
out, rows, t, sr = [], [], 0.0, 24000
for l in lines:
    s, sr = k.create(l, voice=voice, speed=float(sys.argv[4]) if len(sys.argv) > 4 else 1.12, lang='en-us')
    rows.append((t, len(s) / sr, l)); out.append(s); out.append(np.zeros(int(sr * 0.18), dtype=s.dtype)); t += len(s) / sr + 0.18
sf.write(f'{ep}/voiceover_adult.wav', np.concatenate(out), sr)
subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-i', f'{ep}/voiceover_adult.wav', '-af', f'asetrate=24000*{pitch},aresample=24000,atempo={1/pitch}', f'{ep}/voiceover_kid.wav'], check=True)
with open(f'{ep}/line_timings.txt', 'w') as f:
    f.write('start  len   line\n' + '\n'.join(f'{a:5.2f}  {b:4.2f}  {c}' for a, b, c in rows) + '\n')
print('duration', round(t, 2))
