"""Swap an episode's narrator voice without touching its picture: python revoice.py <episode_dir> [voice] [pitch] [speed]
Re-speaks every line with the channel voice (default am_puck, pitch 1.19, speed 1.12, the pilot's voice),
stretches each line to its old length and start from line_timings.txt, then rebuilds words.json."""
import sys, os, re, subprocess, tempfile, shutil, numpy as np, soundfile as sf
ep = sys.argv[1]; voice, pitch, speed = (sys.argv[2:] + ['am_puck', '1.19', '1.12'][len(sys.argv) - 2:])[:3]
E = os.path.dirname(os.path.abspath(__file__))
old = [l.split(None, 2) for l in open(f'{ep}/line_timings.txt').read().splitlines()[1:] if l.strip()]
tmp = tempfile.mkdtemp(); shutil.copy(f'{ep}/script.txt', tmp)
# bracketed sound words are effects, not speech
open(f'{tmp}/script.txt', 'w').write(re.sub(r'\[[^\]]*\]', '', open(f'{ep}/script.txt').read()))
subprocess.run(['python3', f'{E}/tts.py', tmp, voice, pitch, speed], check=True, capture_output=True)
new = [l.split(None, 2) for l in open(f'{tmp}/line_timings.txt').read().splitlines()[1:] if l.strip()]
kid, sr = sf.read(f'{tmp}/voiceover_kid.wav'); kid = kid if kid.ndim == 1 else kid.mean(1)
total = float(old[-1][0]) + float(old[-1][1]) + 1.0
out = np.zeros(int(total * sr))
for (os_, ol, _), (ns, nl, line) in zip(old, new):
    # start 80 ms early so soft openings (S, F, Th) survive, with a 5 ms fade-in
    pre = 0.08; a0 = max(0, int((float(ns) - pre) * sr)); seg = kid[a0:int((float(ns) + float(nl)) * sr)].copy()
    fi = min(len(seg), int(0.005 * sr)); seg[:fi] *= np.linspace(0, 1, fi) if seg.ndim == 1 else np.linspace(0, 1, fi)[:, None]
    sf.write(f'{tmp}/a.wav', seg, sr); r = float(nl) / float(ol)
    subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-i', f'{tmp}/a.wav', '-af', f'atempo={r:.4f}', f'{tmp}/b.wav'], check=True)
    s, _ = sf.read(f'{tmp}/b.wav'); i = max(0, int((float(os_) - (float(ns) - a0 / sr) / r) * sr)); out[i:i + len(s)] = s[:len(out) - i]
    print(f'{float(os_):6.2f}  x{1/r:4.2f}  {line[:50]}')
sf.write(f'{ep}/voiceover_kid.wav', out, sr)
subprocess.run(['python3', f'{E}/words.py', ep], check=True, capture_output=True)
shutil.rmtree(tmp)
