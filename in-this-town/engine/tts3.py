"""Expressive narrator voice (owner's choice Dec 14, 2026: free open-source model, young teen boy, mystery episodes).
Chatterbox (Resemble AI, MIT licence) speaks each script line, copying the timbre of a short reference clip made from
our own Kokoro channel voice, with an "exaggeration" knob for more drama.
Setup once per container:  engine/get_voice.sh  and  engine/get_expressive.sh
Run:  /opt/cbvenv/bin/python engine/tts3.py <episode_dir>
Writes voiceover_kid.wav, voiceover_adult.wav (same audio) and line_timings.txt like tts2.py, so words.py and audio.py
work unchanged.
Env: TTS3_REF=<wav> reference clip (default 'none' = the model's own voice), TTS3_PITCH, TTS3_EXAG (default 0.7),
     TTS3_CFG (default 0.4; lower = slower, more dramatic pacing), TTS3_GAP line gap in s (default 0.32),
     TTS3_SEED (default 7; same seed = same take).
Script markup: *word* and {mood} and | are removed before speaking (the model chooses its own stress, so write the
stressed word where a storyteller would naturally lean on it); "..." makes a suspense pause; [Sound.] is never spoken.
"""
import sys, os, re, subprocess, tempfile
os.environ.setdefault("TQDM_DISABLE", "1")
import numpy as np, soundfile as sf, torch, torchaudio

HERE = os.path.dirname(os.path.abspath(__file__))
REF = os.environ.get('TTS3_REF', 'none')   # owner's pick Dec 14: the model's own voice, shifted younger
EXAG = float(os.environ.get('TTS3_EXAG', 0.7)); CFG = float(os.environ.get('TTS3_CFG', 0.4))
GAP = float(os.environ.get('TTS3_GAP', 0.32)); SEED = int(os.environ.get('TTS3_SEED', 7))
PITCH = float(os.environ.get('TTS3_PITCH', 1.12))   # pitch shift after the model (formants kept), e.g. 1.1 for a younger sound
EQ = 'highpass=f=75,equalizer=f=3200:t=q:w=1.2:g=2.5,equalizer=f=250:t=q:w=1:g=-1.5'
SR = 24000


def clean(line):
    line = re.sub(r'\[[^\]]*\]', '', line)
    line = re.sub(r'\{\w+\}\s*', '', line).replace('|', ',').replace('*', '')
    line = re.sub(r'\s+', ' ', line).strip()
    line = re.sub(r"\b([A-Z]{2,})\b", lambda m: m.group(1).capitalize(), line)
    return line


def trim(x, thr=0.01, pad=0.03):
    e = np.convolve(np.abs(x), np.ones(240) / 240, 'same'); idx = np.where(e > thr)[0]
    if not len(idx): return x
    return x[max(0, idx[0] - int(pad * SR)): idx[-1] + int(0.08 * SR)]


def eq(x):
    with tempfile.TemporaryDirectory() as d:
        sf.write(f'{d}/a.wav', x, SR)
        subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-i', f'{d}/a.wav', '-af', EQ, f'{d}/b.wav'], check=True)
        return sf.read(f'{d}/b.wav')[0].astype(np.float32)


def main():
    ep = sys.argv[1]
    from chatterbox.tts import ChatterboxTTS
    torch.manual_seed(SEED); torch.set_num_threads(max(1, (os.cpu_count() or 2) - 1))
    m = ChatterboxTTS.from_pretrained(device='cpu')
    if REF.lower() != 'none': m.prepare_conditionals(REF, exaggeration=EXAG)
    out, rows, t = [], [], 0.0
    for raw in open(f'{ep}/script.txt'):
        txt = clean(raw)
        if not txt: continue
        torch.manual_seed(SEED + len(rows))
        w = m.generate(txt, exaggeration=EXAG, cfg_weight=CFG)
        if m.sr != SR: w = torchaudio.functional.resample(w, m.sr, SR)
        a = trim(w.squeeze(0).numpy().astype(np.float32))
        rows.append((t, len(a) / SR, txt)); out += [a, np.zeros(int(SR * GAP), np.float32)]
        t += len(a) / SR + GAP
        print(f'{rows[-1][0]:6.2f} {rows[-1][1]:5.2f} {txt}', flush=True)
    kid = np.concatenate(out)
    if PITCH != 1.0:
        with tempfile.TemporaryDirectory() as d:
            sf.write(f'{d}/a.wav', kid, SR)
            subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-i', f'{d}/a.wav', '-af',
                            f'rubberband=pitch={PITCH}:pitchq=quality:transients=smooth:formant=preserved', f'{d}/b.wav'], check=True)
            kid = sf.read(f'{d}/b.wav')[0].astype(np.float32)
    kid = eq(kid); kid = np.clip(kid * min(1.0, 0.95 / max(1e-6, np.abs(kid).max())), -1, 1)
    sf.write(f'{ep}/voiceover_kid.wav', kid, SR); sf.write(f'{ep}/voiceover_adult.wav', kid, SR)
    with open(f'{ep}/line_timings.txt', 'w') as f:
        f.write('start  len   line\n' + '\n'.join(f'{a:5.2f}  {b:4.2f}  {c}' for a, b, c in rows) + '\n')
    print('duration', round(t, 2))


if __name__ == '__main__':
    main()
