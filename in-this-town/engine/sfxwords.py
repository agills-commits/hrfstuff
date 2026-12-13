"""Sound words are sound effects, never narration: python sfxwords.py <episode_dir> [--apply]
Finds standalone sound words (Hic. Achoo. Squeak. Splat. ...) in words.json, silences them in
voiceover_kid.wav, drops them from the captions, and brackets them in script.txt ([Achoo.]).
Prints each time so audio.py can place a real sound there. tts.py skips bracketed text."""
import sys, json, re, numpy as np, soundfile as sf
SOUND = {'hic', 'achoo', 'squeak', 'splat', 'shrink', 'pop', 'fizz', 'burp', 'honk', 'boing', 'poof', 'zap', 'thud', 'bonk'}
ep = sys.argv[1]; apply = '--apply' in sys.argv
norm = lambda w: re.sub(r"[^a-z]", '', w.lower())
end = lambda w: w.rstrip('"\'”’)')[-1:] in ('.', '!', '?')
W = json.load(open(f'{ep}/words.json'))
# a sound word counts only when it stands alone: the whole sentence is sound words ("Squeak, squeak.")
hits, i = [], 0
while i < len(W):
    j = i
    while j < len(W) and norm(W[j]['w']) in SOUND and not (j > i and end(W[j - 1]['w'])): j += 1
    starts = i == 0 or end(W[i - 1]['w'])
    if j > i and starts and end(W[j - 1]['w']): hits.append((i, j)); i = j
    else: i += 1
for a, b in hits: print(f"{W[a]['s']:6.2f} to {W[b-1]['e']:6.2f}  {' '.join(w['w'] for w in W[a:b])}")
if apply and hits:
    v, sr = sf.read(f'{ep}/voiceover_kid.wav'); f = int(0.02 * sr)
    for a, b in hits:
        # silence the whole gap between the neighbouring words, so no edge of the sound word survives
        t0 = W[a - 1]['e'] + 0.02 if a > 0 else W[a]['s'] - 0.05
        t1 = W[b]['s'] - 0.02 if b < len(W) else W[b - 1]['e'] + 0.3
        s0 = max(0, int(t0 * sr)); s1 = min(len(v), int(t1 * sr))
        env = np.ones(s1 - s0); env[:f] = np.linspace(1, 0, f); env[-f:] = np.linspace(0, 1, f); env[f:-f] = 0
        v[s0:s1] *= env if v.ndim == 1 else env[:, None]
    sf.write(f'{ep}/voiceover_kid.wav', v, sr)
    gone = {k for a, b in hits for k in range(a, b)}
    json.dump([w for k, w in enumerate(W) if k not in gone], open(f'{ep}/words.json', 'w'))
    s = open(f'{ep}/script.txt').read()
    for a, b in hits:
        phrase = ' '.join(w['w'] for w in W[a:b])
        s = re.sub(r'(?<!\[)' + re.escape(phrase), '[' + phrase + ']', s, count=1)
    open(f'{ep}/script.txt', 'w').write(s)
