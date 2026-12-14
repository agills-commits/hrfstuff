"""Ep 27 Snowball Mail: sfx.wav + music.wav. Times match the fx t0 values in shots.js; hits sit between narrated words."""
import os, sys
sys.path.insert(0, os.path.join(os.path.dirname(__file__), '..', '..', 'engine'))
from audiolib import *

D = os.path.dirname(os.path.abspath(__file__))
END = 56.66
T = Track(END)
r = np.random.RandomState(27)


def thud(dur=0.4, f=70):
    t = np.arange(int(SR * dur)) / SR
    return norm(lp(r.randn(len(t)), 300) * np.exp(-t * 10) + np.sin(2 * np.pi * f * t) * np.exp(-t * 12), 0.8)


def splat():
    n = int(SR * 0.18); t = np.arange(n) / SR
    return norm(lp(r.randn(n), 1800) * np.exp(-t * 28) + np.sin(2 * np.pi * 120 * t) * np.exp(-t * 30) * 0.5, 0.6)


def bonk():
    n = int(SR * 0.3); t = np.arange(n) / SR
    return norm(np.sin(2 * np.pi * 330 * (1 - 0.4 * t) * t) * np.exp(-t * 14), 0.6)


def crash():
    n = int(SR * 1.1); t = np.arange(n) / SR; x = hp(r.randn(n), 600) * np.exp(-t * 6)
    for k in range(14):
        i = int(r.rand() * n * 0.6); m = min(n - i, int(SR * 0.07)); tt = np.arange(m) / SR
        x[i:i + m] += np.sin(2 * np.pi * (200 + r.rand() * 500) * tt) * np.exp(-tt * 50) * 0.5
    return norm(x + lp(r.randn(n), 150) * np.exp(-t * 4), 0.9)


def gulp():
    n = int(SR * 0.25); t = np.arange(n) / SR
    return norm(np.sin(2 * np.pi * (300 - 500 * t) * t) * np.exp(-t * 9), 0.45)

for t in (5.98, 7.62, 22.58, 49.32): T.place(whoosh(0.3, 500, 3500), t - 0.1, 0.4)
T.place(whoosh(0.35, 400, 3000), END - 0.4, 0.45)
T.place(whoosh(0.4, 500, 3500), -0.0 + 0.0, 0.0)
for t in (0.45, 17.84, 27.82, 50.0): T.place(splat(), t, 0.75)
T.place(whoosh(0.4, 400, 3200), 17.42, 0.55)
T.place(bonk(), 23.0, 0.7); T.place(gulp(), 28.66, 0.6)
T.place(rumble(4.6), 36.2, 0.55)
for k in range(12): T.place(clap(), 39.1 + k * 0.11, 0.2)
T.place(thud(0.9, 45), 40.78, 1.0); T.place(crash(), 40.8, 0.8); T.place(thud(0.4, 90), 41.35, 0.6)
T.place(chime(1568, 1.0), 55.4, 0.35); T.place(chime(2093, 1.0), 55.5, 0.3)
T.place(whoosh(0.6, 300, 4000), END - 0.8, 0.4)
T.theme(0.0, END, gain=0.85)
T.write(D)
