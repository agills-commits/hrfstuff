"""Caption word timings: python words.py <episode_dir>
Times come from faster-whisper on voiceover_kid.wav; the WORDS come from script.txt,
so captions are always spelled exactly as the reviewed script."""
import sys, json, re, difflib, subprocess
import numpy as np
from faster_whisper import WhisperModel
ep = sys.argv[1]
norm = lambda w: re.sub(r"[^a-z0-9']", '', w.lower())
# [sound words] have no caption; tts2 markup ({mood}, *stress*, | beats) never shows on screen
clean = lambda l: re.sub(r'\{\w+\}|\|', ' ', re.sub(r'\[[^\]]*\]', '', l).replace('*', ''))
script = [w for l in open(f'{ep}/script.txt') for w in clean(l).split()]
m = WhisperModel('small.en', device='cpu', compute_type='int8')
pcm = subprocess.run(['ffmpeg', '-loglevel', 'error', '-i', f'{ep}/voiceover_kid.wav', '-ar', '16000', '-ac', '1', '-f', 'f32le', '-'], capture_output=True, check=True).stdout
segs, _ = m.transcribe(np.frombuffer(pcm, np.float32), beam_size=5, word_timestamps=True)
heard = [(w.word.strip(), w.start, w.end) for s in segs for w in s.words]
sm = difflib.SequenceMatcher(a=[norm(w) for w in script], b=[norm(h[0]) for h in heard], autojunk=False)
times = [None] * len(script)
for a, b, n in sm.get_matching_blocks():
    for k in range(n): times[a + k] = heard[b + k][1:]
# fill gaps by spreading unmatched script words across the time between their matched neighbours
i = 0
while i < len(script):
    if times[i] is None:
        j = i
        while j < len(script) and times[j] is None: j += 1
        t0 = times[i - 1][1] if i > 0 else 0.0
        t1 = times[j][0] if j < len(script) else t0 + 0.35 * (j - i)
        step = (t1 - t0) / (j - i)
        for k in range(i, j): times[k] = (t0 + step * (k - i), t0 + step * (k - i + 1))
        i = j
    i += 1
# Whisper often drifts at line starts: pin each line's first word to the line's real voice onset
try:
    rows = [l.split(None, 2) for l in open(f'{ep}/line_timings.txt').read().splitlines()[1:] if l.strip()]
    k = 0
    for (st, ln, line) in rows:
        n = len(re.sub(r'\[[^\]]*\]', '', line).split())
        if n and k < len(times) and not line.lstrip().startswith("["):
            s0, e0 = times[k]; s1 = float(st) + 0.03
            times[k] = (s1, max(e0, s1 + 0.12))
            if k > 0: times[k - 1] = (times[k - 1][0], min(times[k - 1][1], s1))
        k += n
except FileNotFoundError: pass
json.dump([{'w': w, 's': round(s, 2), 'e': round(e, 2)} for w, (s, e) in zip(script, times)], open(f'{ep}/words.json', 'w'))
miss = sum(1 for a in sm.get_opcodes() if a[0] != 'equal')
print(len(script), 'words;', miss, 'mismatch spans (filled from neighbours)')
