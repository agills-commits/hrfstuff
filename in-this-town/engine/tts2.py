"""Channel narrator voice (chosen by the owner Dec 14, 2026: sample "B2" = Kokoro am_fenrir + am_eric blend, no pitch shift,
steady pacing matched to their reference, one stressed *word* per sentence).
Setup once per container: engine/get_voice.sh   then   python engine/tts2.py <episode_dir> [style]   (default steady)
Writes voiceover_adult.wav, voiceover_kid.wav and line_timings.txt like tts.py, so words.py and audio.py work unchanged.

Markup in script.txt (all optional; plain lines still work):
  {mood}     at the start of a sentence: calm, big, excited, proud, gossip, deadpan, bright, worried, whisper, shout
  *word*     emphasis: stressed and stretched a little
  |          a beat (short pause), e.g. before a punchline
  ...        a longer, suspenseful pause
  [Hic.]     sound words: never spoken (sound effects in audio.py)
Each sentence is spoken as its own chunk with its own speed, pitch and loudness, so lines get real ups and downs
and the gaps between sentences are controlled, instead of one flat run at a single speed."""
import sys, re, subprocess, tempfile, os, numpy as np, soundfile as sf
from kokoro_onnx import Kokoro

M = os.environ.get('KOKORO_DIR', '/tmp/kokoro/')
if not os.path.exists(M + 'kokoro-v1.0.onnx'):
    for alt in ['/tmp/claude-0/s/244224449225/scratchpad/tts/']:
        if os.path.exists(alt + 'kokoro-v1.0.onnx'): M = alt
VOICE, PITCH, SR = 'am_fenrir+am_eric', 1.0, 24000      # the old pilot voice was am_puck at pitch 1.19
# Voice override for tests: TTS_VOICE=am_fenrir or a blend like am_puck+am_fenrir (equal mix), TTS_PITCH=1.12.
# TTS_SHIFT=rubberband (default, clean) or asetrate (the old shifter, which sounds a little fuzzy).
VOICE = os.environ.get('TTS_VOICE', VOICE); PITCH = float(os.environ.get('TTS_PITCH', PITCH))
SHIFT = os.environ.get('TTS_SHIFT', 'rubberband')
EQ = os.environ.get('TTS_EQ', 'highpass=f=75,equalizer=f=3200:t=q:w=1.2:g=2.5,equalizer=f=250:t=q:w=1:g=-1.5')
# mood -> (speed multiplier, pitch multiplier, gain)
MOODS = {'calm': (1.0, 1.0, 1.0), 'big': (0.96, 1.04, 1.1), 'excited': (1.1, 1.05, 1.08), 'proud': (0.98, 1.02, 1.05),
         'gossip': (1.04, 1.03, 0.95), 'deadpan': (0.93, 0.97, 0.95), 'bright': (1.06, 1.06, 1.05), 'worried': (0.95, 0.99, 0.9),
         'whisper': (0.9, 0.98, 0.7), 'shout': (1.08, 1.07, 1.2)}
# style -> base speed, how far moods are pushed (0 = ignore), pauses (sentence, beat, ellipsis, line), emphasis on/off
STYLES = {'paced': dict(speed=1.1, push=0.0, pause=(0.24, 0.24, 0.4, 0.3), emph=False),
          'directed': dict(speed=1.1, push=1.0, pause=(0.22, 0.26, 0.42, 0.3), emph=True),
          'storyteller': dict(speed=1.08, push=1.8, pause=(0.26, 0.34, 0.55, 0.34), emph=True),
          # steady: matched to the reference storytime cadence the user picked (measured 2026-12-14): even speed,
          # a short pause at EVERY comma and full stop (median 0.34 s as measured by word gaps, max about 0.7), no extra beats, phrases of about 5 words
          # spoken at about 4.1 words a second. Chunks are trimmed tight so Kokoro's own edge silence does not add up.
          'steady': dict(speed=1.14, push=0.0, pause=(0.16, 0.16, 0.34, 0.2), comma=0.08, emph='audio', tight=True, beats=False)}
VOW = set('aeiouæɑɒɔəɚɛɜɪʊʌɐɨʉᵻ')


def emphasise(ph, idx):
    """ph: phoneme string for a sentence; idx: set of word indexes to stress and stretch."""
    words = ph.split(' ')
    for i in idx:
        if i >= len(words): continue
        w = words[i]
        if 'ˈ' not in w: w = 'ˈ' + w.lstrip('ˌ')
        j = w.index('ˈ') + 1
        while j < len(w) and w[j] not in VOW: j += 1
        while j < len(w) and w[j] in VOW: j += 1
        if j < len(w) + 1 and 'ː' not in w[:j + 1]: w = w[:j] + 'ː' + w[j:]
        words[i] = w
    return ' '.join(words)


def trim(x, pad=0.03, tail=0.06):
    """Cut edge silence. The start uses a low threshold so soft first sounds (s, f, h) are kept: a 0.012 threshold
    clipped the S of "stinky" (ep20 review, Dec 14 2026). Returns (audio, extra) where extra is how much earlier
    this start is than the old cut, so the caller can take it out of the pause before and keep timings unchanged."""
    e = np.convolve(np.abs(x), np.ones(240) / 240, 'same')
    loud = np.where(e > 0.012)[0]
    if not len(loud): return x, 0
    soft = np.where(e > 0.0025)[0]
    p = int(SR * pad)
    start, old = max(0, soft[0] - p), max(0, loud[0] - p)
    return x[start:loud[-1] + int(SR * tail)], (old - start)


_ASR = []


def lean(x, words, gain=1.32, pitch=1.06, slow=1.12):
    """Lean on the *words* in a spoken chunk: find each with word timestamps, then make it louder, higher, slower."""
    if not _ASR:
        from faster_whisper import WhisperModel
        _ASR.append(WhisperModel('small.en', device='cpu', compute_type='int8'))
    a16 = np.interp(np.arange(0, len(x), SR / 16000), np.arange(len(x)), x).astype(np.float32)
    got = [w for sg in _ASR[0].transcribe(a16, language='en', word_timestamps=True)[0] for w in sg.words]
    norm = lambda w: re.sub(r"[^a-z']", '', w.lower())
    want = {norm(w) for w in words}
    nums = {'one','two','three','four','five','six','seven','eight','nine','ten','hundred','thousand','million','twenty','fifty'}
    spans = [(w.start, w.end) for w in got if norm(w.word) in want or (want & nums and re.search(r'\d', w.word))]
    if not spans:                                # misheard ("felt" as "fell"): match on the first 3 letters
        spans = [(w.start, w.end) for w in got if len(norm(w.word)) > 2 and any(norm(w.word)[:3] == x[:3] for x in want)]
    for st_, en_ in reversed(spans):
        i, j = max(0, int((st_ - 0.02) * SR)), min(len(x), int((en_ + 0.03) * SR))
        seg = pitch_shift(x[i:j], pitch, tempo=1 / slow) * gain
        f = min(int(0.012 * SR), len(seg) // 4)
        if f > 1:
            r = np.linspace(0, 1, f, dtype=np.float32)
            seg[:f] = seg[:f] * r + x[i:i + f] * (1 - r)
            seg[-f:] = seg[-f:] * r[::-1] + x[j - f:j] * (1 - r[::-1])
        x = np.concatenate([x[:i], seg, x[j:]])
    return x, len(spans)


def pitch_shift(x, p, tempo=1.0):
    with tempfile.TemporaryDirectory() as d:
        sf.write(f'{d}/a.wav', x, SR)
        af = (f'rubberband=pitch={p}:tempo={tempo}:pitchq=quality:transients=smooth:detector=soft' if SHIFT == 'rubberband'
              else f'asetrate={SR}*{p},aresample={SR},atempo={tempo/p}')
        subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-i', f'{d}/a.wav', '-af', af, f'{d}/b.wav'], check=True)
        return sf.read(f'{d}/b.wav')[0].astype(np.float32)


def speak_line(k, line, st):
    """Returns (adult-voice samples at kid pitch, plain text of the line)."""
    line = re.sub(r'\[[^\]]*\]', '', line)
    if st.get('beats') is False: line = line.replace('|', ' ')   # steady style: commas and stops only
    parts = re.split(r'(\|)', line)                              # explicit beats
    chunks, mood = [], 'calm'
    for part in parts:
        if part == '|': chunks.append(('BEAT', None)); continue
        for sent in re.findall(r'[^.!?…]+(?:\.\.\.|[.!?…]+["”]?)?', part):
            s = sent.strip()
            if not s: continue
            m = re.match(r'\{(\w+)\}\s*', s)
            if m: mood = m.group(1); s = s[m.end():]
            for sub in re.split(r'\s*\{(\w+)\}\s*', s):        # a mood can also change mid-sentence
                if sub in MOODS: mood = sub; continue
                if not sub.strip(): continue
                if st.get('tight'):                              # also pause at every comma
                    pieces, carry = [], ''
                    for piece in re.findall(r'[^,]+,?', sub):  # a 1-word piece ("Hot,") rides with the next one
                        piece = (carry + ' ' + piece).strip() if carry else piece.strip()
                        if len(re.sub(r'[^\w ]', '', piece).split()) < 2: carry = piece; continue
                        carry = ''; pieces.append(piece)
                    if carry:                            # a trailing 1-word piece joins the one before it
                        if pieces: pieces[-1] = pieces[-1] + ' ' + carry
                        else: pieces.append(carry)
                    for piece in pieces:
                        if piece: chunks.append((piece, mood))
                else: chunks.append((sub.strip(), mood))
    for i in range(len(chunks) - 1):
        c, m = chunks[i]
        if c != 'BEAT' and chunks[i + 1][0] == 'BEAT' and not re.search(r'[.!?…,"”]$', c): chunks[i] = (c + ',', m)
    out, text, lead0 = [], [], [0]
    sp, bp, ep, _ = st['pause']
    for c, mood in chunks:
        if c == 'BEAT':
            if st.get('tight') and out and not out[-1].any(): out.pop()   # the beat replaces the comma pause
            out.append(np.zeros(int(SR * bp), np.float32)); continue
        plain = c.replace('*', '')
        text.append(plain if st.get('tight') else plain.rstrip(',') if c.endswith(',') and not c.replace('*','').rstrip(',').endswith(',') else plain)
        ms, mp, mg = MOODS.get(mood, MOODS['calm'])
        push = st['push']
        speed = st['speed'] * (1 + (ms - 1) * push); pit = PITCH * (1 + (mp - 1) * push); gain = 1 + (mg - 1) * push
        if plain.rstrip('"” ').endswith('!'): speed *= 1 + 0.04 * max(push, 0.5); pit *= 1 + 0.02 * max(push, 0.5)
        spoken = re.sub(r"\b([A-Z]{2,})\b", lambda m: m.group(1).capitalize(), plain)   # "HI MOM" was spelled out as letters
        ph = k.tokenizer.phonemize(spoken, 'en-us')
        if st['emph'] is True and '*' in c:
            idx = {i for i, w in enumerate(c.split()) if w.startswith('*') or w.strip('"“(').startswith('*')}
            if len(ph.split(' ')) == len(spoken.split()): ph = emphasise(ph, idx)
        if re.match(r'^[sS]o\b', plain): ph = re.sub(r'^\S+', 'sˈoʊ', ph)   # Kokoro hears a line-opening "So" as "Though"
        a, _ = k.create(ph, voice=voice_of(k), speed=speed, is_phonemes=True)
        a = pitch_shift(a, pit) * gain
        if st.get('tight'):
            a, extra = trim(a)
            if out and not out[-1].any():                    # take the recovered lead out of the pause before
                out[-1] = out[-1][:max(0, len(out[-1]) - extra)]
            elif not out: lead0[0] = extra
        if st['emph'] == 'audio' and '*' in c:
            a, n = lean(a, ' '.join(re.findall(r'\*([^*]+)\*', c)).split())
            if not n: print('  (could not find the stressed word in:', plain, ')')
        out.append(a.astype(np.float32))
        if c.endswith('...') or c.endswith('…'): gap = ep
        elif c.endswith(','): gap = st.get('comma', 0.04) if st.get('tight') else 0.04
        else: gap = sp
        out.append(np.zeros(int(SR * gap), np.float32))
    if out and not out[-1].any(): out.pop()
    speak_line.lead0 = lead0[0]
    return (np.concatenate(out) if out else np.zeros(1, np.float32)), re.sub(r'\s+', ' ', ' '.join(text))


def voice_of(k):
    if '+' not in VOICE: return VOICE
    return np.mean([k.get_voice_style(v) for v in VOICE.split('+')], axis=0).astype(np.float32)


def eq(x):
    if not EQ: return x
    with tempfile.TemporaryDirectory() as d:
        sf.write(f'{d}/a.wav', x, SR)
        subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-i', f'{d}/a.wav', '-af', EQ, f'{d}/b.wav'], check=True)
        return sf.read(f'{d}/b.wav')[0].astype(np.float32)


def main():
    ep = sys.argv[1]; st = dict(STYLES[sys.argv[2] if len(sys.argv) > 2 else 'steady'])
    if os.environ.get('TTS_SPEED'): st['speed'] = float(os.environ['TTS_SPEED'])
    k = Kokoro(M + 'kokoro-v1.0.onnx', M + 'voices-v1.0.bin')
    out, rows, t = [], [], 0.0
    # TTS_KEEP_STARTS=<old line_timings.txt>: re-voice a built episode without moving it. Each line starts no earlier
    # than it used to (silence is added in the gap); a line that got longer than before still pushes later lines.
    keep = os.environ.get('TTS_KEEP_STARTS')
    old = [float(l.split()[0]) for l in open(keep).read().splitlines()[1:] if l.strip()] if keep else []
    for raw in open(f'{ep}/script.txt'):
        if not re.sub(r'\[[^\]]*\]', '', raw).strip(): continue
        a, txt = speak_line(k, raw.strip(), st)
        L = getattr(speak_line, 'lead0', 0)
        if L and out and not out[-1].any():                  # first phrase of the line: shorten the line gap
            cut = min(L, len(out[-1])); out[-1] = out[-1][:len(out[-1]) - cut]; t -= cut / SR
        if len(rows) < len(old) and old[len(rows)] > t:
            pad = int(SR * (old[len(rows)] - t)); out.append(np.zeros(pad, np.float32)); t += pad / SR
        rows.append((t, len(a) / SR, txt)); out += [a, np.zeros(int(SR * st['pause'][3]), np.float32)]; t += len(a) / SR + st['pause'][3]
    kid = eq(np.concatenate(out)); kid = np.clip(kid * min(1.0, 0.95 / max(1e-6, np.abs(kid).max())), -1, 1)
    sf.write(f'{ep}/voiceover_kid.wav', kid, SR); sf.write(f'{ep}/voiceover_adult.wav', kid, SR)
    with open(f'{ep}/line_timings.txt', 'w') as f:
        f.write('start  len   line\n' + '\n'.join(f'{a:5.2f}  {b:4.2f}  {c}' for a, b, c in rows) + '\n')
    print('duration', round(t, 2))


if __name__ == '__main__':
    main()
