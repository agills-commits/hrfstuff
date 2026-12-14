"""Turn an ElevenLabs narration (made through Higgsfield) into the episode's voice files.
The owner chose ElevenLabs v4 on Dec 14, 2026 (Turbo when credits run low); see research/DAILY.md for how the
main session generates it. This script needs no network:
  python3 engine/eleven_post.py <episode_dir> <downloaded.mp3>
It resamples to 24 kHz mono, applies the channel EQ, finds where each script line starts and ends from word
timestamps (faster_whisper), and writes voiceover_kid.wav, voiceover_adult.wav and line_timings.txt exactly like
tts2.py, so words.py, stress.py and audio.py work unchanged. Lines it cannot place are reported; check them.
"""
import sys, os, re, subprocess, tempfile, difflib
import numpy as np, soundfile as sf

SR = 24000
EQ = 'highpass=f=75,equalizer=f=3200:t=q:w=1.2:g=2.5,equalizer=f=250:t=q:w=1:g=-1.5'
norm = lambda w: re.sub(r"[^a-z0-9']", '', w.lower())


ONES = 'zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen'.split()
TENS = 'x x twenty thirty forty fifty sixty seventy eighty ninety'.split()


def say(n):
    """Spoken words for 0..9999, matching how scripts spell numbers ('fifty-nine' normalises to 'fiftynine')."""
    if n < 20: return [ONES[n]]
    if n < 100: return [TENS[n // 10] + (ONES[n % 10] if n % 10 else '')]
    if n < 1000: return [ONES[n // 100], 'hundred'] + (['and'] + say(n % 100) if n % 100 else [])
    return say(n // 1000) + ['thousand'] + (say(n % 1000) if n % 1000 else [])


def spell(w):
    """Turn a heard token like '212', '2:59' or '8:00' into script-style words."""
    t = re.sub(r"[^0-9:.]", '', w.word)
    m = re.fullmatch(r"(\d{1,2})[:.](\d{2})\.?", t)
    if m:
        return say(int(m[1])) + (say(int(m[2])) if int(m[2]) else ["o'clock"])
    if re.fullmatch(r"\d{1,4}\.?", t):
        return say(int(t.rstrip('.')))
    return [norm(w.word)]


def script_lines(ep):
    out = []
    for raw in open(f'{ep}/script.txt'):
        t = re.sub(r'\[[^\]]*\]', '', raw)
        t = re.sub(r'\{\w+\}\s*', '', t).replace('|', ' ').replace('*', '')
        t = re.sub(r'\s+', ' ', t).strip()
        if t: out.append(t)
    return out


def main():
    ep, src = sys.argv[1], sys.argv[2]
    with tempfile.TemporaryDirectory() as d:
        subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-i', src, '-ac', '1', '-ar', str(SR), '-af', EQ, f'{d}/a.wav'], check=True)
        x = sf.read(f'{d}/a.wav', dtype='float32')[0]
    x = np.clip(x * min(1.0, 0.95 / max(1e-6, np.abs(x).max())), -1, 1)
    from faster_whisper import WhisperModel
    m = WhisperModel('small.en', device='cpu', compute_type='int8', cpu_threads=2)
    a16 = np.interp(np.arange(0, len(x), SR / 16000), np.arange(len(x)), x).astype(np.float32)
    got = [w for s in m.transcribe(a16, language='en', word_timestamps=True)[0] for w in s.words]
    heard, gw = [], []
    for w in got:
        for t in spell(w): heard.append(t); gw.append(w)
    got = gw
    lines = script_lines(ep)
    want, owner = [], []
    for i, l in enumerate(lines):
        for w in l.split():
            if norm(w): want.append(norm(w)); owner.append(i)
    sm = difflib.SequenceMatcher(None, want, heard, autojunk=False)
    pos = {}                                     # script word index -> heard word index
    for a, b, n in sm.get_matching_blocks():
        for k in range(n): pos[a + k] = b + k
    rows = []
    for i, l in enumerate(lines):
        idx = [pos[k] for k, o in enumerate(owner) if o == i and k in pos]
        if not idx:
            print('  could not place line:', l); rows.append(None); continue
        rows.append((max(0.0, got[min(idx)].start - 0.04), got[max(idx)].end + 0.06, l))
    for i, r in enumerate(rows):                  # fill a missed line between its neighbours
        if r is None:
            st = rows[i - 1][1] if i and rows[i - 1] else 0.0
            en = next((q[0] for q in rows[i + 1:] if q), len(x) / SR)
            rows[i] = (st, en, lines[i])
    sf.write(f'{ep}/voiceover_kid.wav', x, SR); sf.write(f'{ep}/voiceover_adult.wav', x, SR)
    with open(f'{ep}/line_timings.txt', 'w') as f:
        f.write('start  len   line\n' + '\n'.join(f'{a:5.2f}  {b - a:4.2f}  {c}' for a, b, c in rows) + '\n')
    print(f'duration {len(x) / SR:.2f}  matched {len(pos)}/{len(want)} script words')


if __name__ == '__main__':
    main()
