"""Ep 21 Scared Monster: sfx.wav + music.wav. Sound times are read from the SFX block in shots.js so sound always matches the picture."""
import os, sys, re, json
sys.path.insert(0, os.path.join(os.path.dirname(__file__), '..', '..', 'engine'))
from audiolib import *

D = os.path.dirname(os.path.abspath(__file__))
END = 58.63
T = Track(END)
r = np.random.RandomState(21)
src = open(os.path.join(D, 'shots.js')).read()
SFX = json.loads(re.search(r'/\*SFX\*/(.*?)/\*SFX\*/', src, re.S).group(1))


def vox(f0, f1, dur, vib=0.0, harm=3):
    n = int(SR * dur); t = np.arange(n) / SR
    f = np.linspace(f0, f1, n) * (1 + vib * np.sin(2 * np.pi * 6 * t))
    ph = np.cumsum(f) / SR * 2 * np.pi
    return sum(np.sin(ph * k) / k for k in range(1, harm + 1))


def sneeze():
    a = norm(bp(r.randn(int(SR * 0.35)), 400, 2500) * np.linspace(0.1, 1, int(SR * 0.35)) ** 2, 0.5)   # ah...
    n = int(SR * 0.25); t = np.arange(n) / SR
    c = norm(bp(r.randn(n), 800, 6000) * np.exp(-t * 14) + vox(500, 250, 0.25) * np.exp(-t * 10) * 0.6, 0.9)     # ...choo
    out = np.zeros(int(SR * 0.7)); out[:len(a)] += a * 0.6; out[int(SR * 0.4):int(SR * 0.4) + len(c)] += c; return out


def ha(f=420, dur=0.16):
    return norm(vox(f * 1.1, f * 0.9, dur) * env(int(SR * dur), 0.01, dur * 0.6), 0.6)


def laugh():
    out = np.zeros(int(SR * 1.0))
    for i in range(5):
        h = ha(430 + 20 * (i % 2)); j = int(i * 0.17 * SR); out[j:j + len(h)] += h * (1 - 0.1 * i)
    return norm(out, 0.65)


def mew(dur=0.5):
    n = int(SR * dur); t = np.arange(n) / SR
    f = 700 + 500 * np.sin(np.pi * np.minimum(1, t / dur)) ** 0.8
    ph = np.cumsum(f) / SR * 2 * np.pi
    x = (np.sin(ph) + 0.4 * np.sin(2 * ph) + 0.2 * np.sin(3 * ph)) * (0.8 + 0.2 * np.sin(2 * np.pi * 8 * t))
    return norm(x * env(n, 0.04, dur * 0.5), 0.6)


def giggle():
    out = np.zeros(int(SR * 0.9))
    for i in range(6):
        n = int(SR * 0.08); t = np.arange(n) / SR
        h = vox(900 + 80 * i, 1200 + 40 * i, 0.08, 0, 2) * env(n, 0.005, 0.04); j = int(i * 0.11 * SR); out[j:j + n] += h
    return norm(out, 0.5)


def thud(dur=0.6, f=60):
    n = int(SR * dur); t = np.arange(n) / SR
    x = np.sin(2 * np.pi * (f + 60 * np.exp(-t * 18)) * t) * np.exp(-t * 7) + lp(r.randn(n), 400) * np.exp(-t * 20) * 0.5
    return norm(x, 0.9)


def roar(dur=1.1, f0=90, f1=60, g=1.0):
    n = int(SR * dur); t = np.arange(n) / SR
    x = vox(f0, f1, dur, 0.03, 8) * (1 + 0.5 * np.sin(2 * np.pi * 28 * t)) + lp(r.randn(n), 900) * 0.5
    x = lp(x, 2500)
    return norm(x * env(n, 0.04, dur * 0.4), 0.9 * g)


def rattle(dur=1.0):
    n = int(SR * dur); t = np.arange(n) / SR
    x = bp(r.randn(n), 1500, 4500) * (0.5 + 0.5 * np.sign(np.sin(2 * np.pi * 36 * t))) * np.exp(-t * 3)
    return norm(x, 0.5)


def yawn(dur=1.1):
    n = int(SR * dur); t = np.arange(n) / SR
    x = vox(260, 150, dur, 0.02, 4) * np.sin(np.pi * np.minimum(1, t / dur)) ** 1.2 + bp(r.randn(n), 600, 2500) * 0.15
    return norm(x * 0.8, 0.5)


def scratch(dur=0.5):
    n = int(SR * dur); t = np.arange(n) / SR
    return norm(hp(r.randn(n), 3000) * (0.5 + 0.5 * np.sign(np.sin(2 * np.pi * 14 * t))) * env(n, 0.02, 0.2), 0.4)


def eek(dur=0.3):
    n = int(SR * dur); t = np.arange(n) / SR
    f = 1500 + 900 * t / dur
    return norm(np.sin(np.cumsum(f) / SR * 2 * np.pi) * env(n, 0.01, dur * 0.5), 0.5)


def boing(f0=300, dur=0.4):
    n = int(SR * dur); t = np.arange(n) / SR
    f = f0 * (1 + 0.9 * np.sin(2 * np.pi * 3.2 * t) * np.exp(-t * 6))
    return norm(np.sin(np.cumsum(f) / SR * 2 * np.pi) * np.exp(-t * 6), 0.6)


def sparkle(m0=84):
    out = np.zeros(int(SR * 0.9))
    for i, m in enumerate([m0, m0 + 4, m0 + 7, m0 + 12]):
        c = chime(note(m), 0.6); j = int(i * 0.07 * SR); out[j:j + len(c)] += c[:len(out) - j]
    return norm(out, 0.5)


def pat(f=1800):
    n = int(SR * 0.04); t = np.arange(n) / SR
    return norm(bp(r.randn(n), f * 0.6, f * 1.4) * np.exp(-t * 90), 0.5)


# hook and the opening: a nervous peek, a whoosh pull-back
T.place(eek(0.25), 1.15, 0.2); T.place(whoosh(0.5, 300, 2500), 1.35, 0.3)
T.place(pop(), 3.0, 0.3); T.place(pop(), 5.3, 0.3)                                    # cutaways to the other kids
t = 5.6
while t < 7.2: T.place(scratch(0.2), t, 0.25); t += 0.5                                # Bo's homework
T.place(coo(), 11.0, 0.1)
T.place(sneeze(), SFX['achoo'] - 0.4, 0.8); T.place(pop(), SFX['achoo'] + 0.05, 0.4); T.place(whoosh(0.3, 2500, 300), SFX['achoo'] + 0.1, 0.3)
T.place(laugh(), SFX['laugh'] - 0.1, 0.55)
T.place(pop(), 17.0, 0.4); T.place(sparkle(79), 17.1, 0.15)
T.place(trombone(220, 140, 0.9), 19.6, 0.2)
T.place(mew(0.5), SFX['mew'], 0.6)
T.place(roar(0.5, 110, 80, 0.7), 23.2, 0.5)                                         # his weak try before the mew
T.place(pat(900), 25.0, 0.2); T.place(boing(260, 0.4), 25.2, 0.3)
T.place(giggle(), SFX['giggle'], 0.55)
for k in range(4): T.place(thud(0.35, 70), 28.7 + 0.2 * k, 0.5)                          # heavy footsteps
T.place(thud(0.8, 55), SFX['thud'], 1.0); T.place(rumble(0.6), SFX['thud'], 0.4)
T.place(roar(0.4, 130, 100, 0.5), SFX['rawr'] - 0.1, 0.4)
T.place(yawn(1.0), SFX['yawn'] - 0.3, 0.6)
T.place(scratch(0.6), SFX['scratch'], 0.35)
T.place(boing(380, 0.3), SFX['jump'], 0.5); T.place(thud(0.3, 90), SFX['land'], 0.5)
T.place(roar(0.8, 160, 120, 0.9), SFX['troar'] - 0.05, 0.5)                          # Tess's roar
T.place(roar(1.5, 80, 55, 1.0), SFX['groar'] - 0.05, 1.0); T.place(rumble(1.2), SFX['groar'], 0.5)
T.place(rattle(1.1), SFX['rattle'] - 0.3, 0.7)
T.place(whoosh(0.5, 300, 2500), SFX['fall'] - 0.2, 0.4); T.place(thud(0.9, 50), SFX['floor'], 1.0); T.place(crash := norm(bp(r.randn(int(SR * 0.3)), 300, 3000) * np.exp(-np.arange(int(SR * 0.3)) / SR * 14), 0.5), SFX['floor'], 0.5)
T.place(sparkle(86), 46.7, 0.25); T.place(sparkle(88), 47.1, 0.2)
T.place(sparkle(84), SFX['pass'], 0.5); T.place(bells(0.5), SFX['pass'] + 0.05, 0.35); T.place(clap(), SFX['pass'] + 0.4, 0.4)
for k in range(6): T.place(pop(), 49.3 + 0.18 * k, 0.2)
T.place(sparkle(88), SFX['medal'], 0.5); T.place(bells(0.4), SFX['medal'] + 0.05, 0.3)
T.place(eek(0.3), SFX['eek'], 0.5)
T.place(whoosh(0.5, 3000, 300), 57.65, 0.4); T.place(whoosh(0.9, 400, 3500), 57.45, 0.6)

# music: the channel theme; tense for the sad and scary beats
T.theme(0.0, 17.9, gain=0.9)
T.tense(17.92, 20.7, root=46, bpm=100)
T.theme(20.78, 28.4, gain=0.8, melody=False)
T.tense(28.45, 42.2, root=47, bpm=112)
T.tense(42.2, 44.85, root=50, bpm=124)
T.theme(44.9, 50.4, gain=0.9)
T.theme(50.5, END, gain=0.8, melody=True, drums=False)
T.write(D)
