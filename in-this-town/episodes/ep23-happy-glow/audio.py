"""Ep 23 Happy Glow: sfx.wav + music.wav (run: python3 audio.py). Every sfx time matches an fx t0 / light change in shots.js."""
import os, sys
sys.path.insert(0, os.path.join(os.path.dirname(__file__), '..', '..', 'engine'))
from audiolib import *

D = os.path.dirname(os.path.abspath(__file__))
END = 56.64
T = Track(END)
r = np.random.RandomState(23)


def sparkle(m0=84):
    out = np.zeros(int(SR * 0.9))
    for i, m in enumerate([m0, m0 + 4, m0 + 7, m0 + 12]):
        c = chime(note(m), 0.6); j = int(i * 0.07 * SR); out[j:j + len(c)] += c[:len(out) - j]
    return norm(out, 0.5)


def click(dur=0.05):
    n = int(SR * dur); t = np.arange(n) / SR
    return norm(hp(r.randn(n), 1500) * np.exp(-t * 90) + np.sin(2 * np.pi * 900 * t) * np.exp(-t * 120), 0.8)


def thud(dur=0.35, f=80):
    t = np.arange(int(SR * dur)) / SR
    return norm(lp(r.randn(len(t)), 300) * np.exp(-t * 12) + np.sin(2 * np.pi * f * t) * np.exp(-t * 14), 0.8)


def zap(dur=0.25, up=True):
    n = int(SR * dur); t = np.arange(n) / SR
    f = (400 + 2200 * (t / dur) ** 2) if up else (2600 - 2200 * (t / dur))
    return norm(np.sin(np.cumsum(f) / SR * 2 * np.pi) * env(n, 0.004, dur * 0.6), 0.6)


def bark(f=420, dur=0.22, k=1.0):
    n = int(SR * dur); t = np.arange(n) / SR
    fr = f * (1.0 + 0.5 * np.exp(-t * 14)) * k
    ph = np.cumsum(fr) / SR * 2 * np.pi
    x = np.sin(ph) + 0.55 * np.sin(2 * ph) + 0.3 * np.sin(3 * ph) + 0.35 * bp(r.randn(n), 500, 2500)
    return norm(x * env(n, 0.008, dur * 0.7), 0.9)


def gasp(dur=0.5):
    n = int(SR * dur); x = bp(r.randn(n), 600, 3200) * np.sin(np.linspace(0, np.pi, n)) ** 1.5
    return norm(x, 0.6)


def boing(dur=0.35, f=300):
    n = int(SR * dur); t = np.arange(n) / SR
    fr = f * (1 + 1.5 * np.exp(-t * 9)) * (1 + 0.15 * np.sin(2 * np.pi * 22 * t))
    return norm(np.sin(np.cumsum(fr) / SR * 2 * np.pi) * np.exp(-t * 7), 0.7)


def whisper(dur=1.2):
    n = int(SR * dur); t = np.arange(n) / SR
    x = hp(r.randn(n), 3000) * (0.5 + 0.5 * np.abs(np.sin(2 * np.pi * 3.2 * t))) * np.sin(np.linspace(0, np.pi, n))
    return norm(x, 0.35)


def clink(dur=0.5):
    t = np.arange(int(SR * dur)) / SR
    x = (np.sin(2 * np.pi * 2900 * t) + 0.6 * np.sin(2 * np.pi * 4300 * t)) * np.exp(-t * 14)
    return norm(x, 0.55)


def crowd_cheer(dur=1.6):
    n = int(SR * dur); t = np.arange(n) / SR
    x = bp(r.randn(n), 500, 3500) * (0.6 + 0.4 * np.sin(2 * np.pi * 7 * t)) * np.minimum(1, t / 0.15) * np.exp(-t * 1.3)
    return norm(x, 0.55)


def powerdown(dur=0.9):
    n = int(SR * dur); t = np.arange(n) / SR
    f = 600 * np.exp(-t * 3.5) + 40
    return norm((np.sin(np.cumsum(f) / SR * 2 * np.pi) + 0.4 * np.sin(np.cumsum(f * 2) / SR * 2 * np.pi)) * np.exp(-t * 2.5), 0.7)


# --- intro glows
T.place(sparkle(86), 0.1, 0.3); T.place(sparkle(88), 1.9, 0.4)
T.place(sparkle(84), 3.38, 0.5); T.place(sparkle(91), 4.92, 0.5)
for i in range(9): T.place(chime(note(84 + [0, 4, 7, 12, 7, 4, 0, 9, 5][i]), 0.5), 6.1 + i * 0.22, 0.28)
T.place(bark(430, 0.2, 1.0), 9.45, 0.5); T.place(bark(470, 0.2, 1.1), 9.68, 0.5); T.place(sparkle(89), 9.5, 0.35)
T.place(sparkle(82), 9.96, 0.45)
# --- Noah tries and fails
T.place(zap(0.2, False), 12.98, 0.35); T.place(zap(0.2, False), 16.44, 0.3)
for n in range(3): T.place(boing(0.4, 260), 17.21 + n * 0.5, 0.55); T.place(thud(0.2, 90), 17.21 + n * 0.5 + 0.5, 0.25)
for a in [18.8, 19.1, 19.4]: T.place(chime(note(96), 0.4), a, 0.25)
T.place(chime(note(88), 0.6), 20.4, 0.4); T.place(sparkle(91), 20.4, 0.45); T.place(crowd_cheer(1.2), 20.45, 0.3)
T.place(whisper(1.3), 22.1, 0.5); T.place(whisper(1.0), 23.0, 0.4)
T.place(zap(0.3, True), 24.7, 0.5); T.place(click(), 24.95, 0.5); T.place(zap(0.2, False), 25.2, 0.35)
# --- party, blackout
T.place(horn(0.4, 600), 25.7, 0.3); T.place(sparkle(86), 25.9, 0.4)
T.place(click(0.06), 27.30, 1.0)
for a in [27.38, 27.5, 27.7, 27.78, 28.0, 28.2]: T.place(click(), a, 0.5)
T.place(powerdown(1.0), 28.5, 0.6); T.place(thud(0.5, 55), 28.55, 0.45)
for a in [29.4, 29.7, 30.0, 30.5]: T.place(gasp(0.5), a, 0.45)
T.place(gasp(0.6), 33.9, 0.45)
T.place(clink(0.5), 34.96, 0.8); T.place(clink(0.3), 35.1, 0.4)
for i in range(7): T.place(thud(0.12, 140 + 15 * (i % 2)), 36.9 + i * 0.17, 0.3)
T.place(sparkle(79), 38.0, 0.4)
T.place(sparkle(88), 39.28, 0.7)
for i, a in enumerate([40.12, 40.3, 40.48]): T.place(chime(note(84 + [0, 4, 0][i]), 0.3), a, 0.3)
# --- Noah glows
T.place(whoosh(0.7, 300, 3500), 41.6, 0.55); T.place(sparkle(91), 42.18, 0.9); T.place(bells(0.7), 42.2, 0.6); T.place(chime(note(96), 1.4), 42.2, 0.5)
T.place(sparkle(93), 44.88, 0.6)
T.place(whoosh(0.9, 300, 4000), 45.7, 0.6); T.place(sparkle(95), 46.3, 0.8); T.place(bells(0.8), 46.3, 0.5)
T.place(zap(0.4, True), 47.54, 0.45); T.place(sparkle(88), 47.55, 0.7); T.place(bells(0.7), 47.6, 0.5)
T.place(crowd_cheer(1.8), 48.7, 0.6); T.place(clap(), 48.8, 0.4); T.place(clap(), 49.0, 0.3)
for i in range(9): T.place(chime(note(84 + [0, 4, 7, 12, 7, 4, 0, 9, 5][i]), 0.5), 50.2 + i * 0.22, 0.28)
T.place(sparkle(91), 55.2, 0.7); T.place(bells(0.6), 55.2, 0.5)
T.place(whoosh(0.5, 400, 4000), 55.94, 0.6)                      # loop rise

# --- music: channel theme; tense under the blackout
T.theme(0.0, 25.6, gain=0.9)
T.theme(25.6, 28.5, gain=1.0)
T.tense(28.5, 36.5, root=45, bpm=112)
T.theme(36.5, 41.5, gain=0.6, melody=False, drums=False)
T.theme(41.5, END, gain=1.0)

# duck music (-18 dB) and sfx (-12 dB) under the dog punchline word "walk" (9.06-9.4), 50 ms ramps
def duck(buf, t0, t1, db, ramp=0.05):
    g = np.ones(len(buf)); n = len(buf); lo = 10 ** (-db / 20.0)
    a, b, c, d = [int(x * SR) for x in (t0 - ramp, t0, t1, t1 + ramp)]
    g[b:c] = lo; g[a:b] = np.linspace(1, lo, b - a); g[c:d] = np.linspace(lo, 1, d - c)
    buf *= g
duck(T.music, 9.0, 9.5, 18); duck(T.sfx, 9.0, 9.5, 12)
T.write(D)
