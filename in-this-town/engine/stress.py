"""Lean on the *stressed* word of each script line in an existing voiceover (made by tts3.py), then rewrite
voiceover_kid.wav, voiceover_adult.wav and line_timings.txt. Uses tts2.lean (word timestamps, then louder, a touch
higher and a touch slower), milder by default because the expressive voice already stresses on its own.
Run with the system python:  python3 engine/stress.py <episode_dir>"""
import sys, os, re, numpy as np, soundfile as sf
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from tts2 import lean, SR

GAIN, PITCH, SLOW = float(os.environ.get('STRESS_GAIN', 1.22)), float(os.environ.get('STRESS_PITCH', 1.04)), float(os.environ.get('STRESS_SLOW', 1.08))


def main():
    ep = sys.argv[1]
    x, sr = sf.read(f'{ep}/voiceover_kid.wav', dtype='float32'); assert sr == SR
    rows = [l.split(None, 2) for l in open(f'{ep}/line_timings.txt').read().splitlines()[1:] if l.strip()]
    lines = [l.strip() for l in open(f'{ep}/script.txt') if re.sub(r'\[[^\]]*\]', '', l).strip()]
    assert len(lines) == len(rows), (len(lines), len(rows))
    out, new, t, prev = [], [], 0.0, 0
    for (st, ln, txt), raw in zip(rows, lines):
        i, j = int(float(st) * SR), int((float(st) + float(ln)) * SR)
        if i > prev: out.append(x[prev:i]); t += (i - prev) / SR          # the gap before this line, unchanged
        seg = x[i:j]; words = ' '.join(re.findall(r'\*([^*]+)\*', raw)).split()
        if words:
            seg, n = lean(seg, words, gain=GAIN, pitch=PITCH, slow=SLOW)
            if not n: print('  (stressed word not found in:', txt, ')')
        new.append((t, len(seg) / SR, txt)); out.append(seg.astype(np.float32)); t += len(seg) / SR; prev = j
    out.append(x[prev:])
    y = np.concatenate(out); y = np.clip(y * min(1.0, 0.95 / max(1e-6, np.abs(y).max())), -1, 1)
    sf.write(f'{ep}/voiceover_kid.wav', y, SR); sf.write(f'{ep}/voiceover_adult.wav', y, SR)
    with open(f'{ep}/line_timings.txt', 'w') as f:
        f.write('start  len   line\n' + '\n'.join(f'{a:5.2f}  {b:4.2f}  {c}' for a, b, c in new) + '\n')
    print('duration', round(len(y) / SR, 2))


if __name__ == '__main__':
    main()
