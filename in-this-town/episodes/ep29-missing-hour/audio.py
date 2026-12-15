"""Ep 29 The Missing Hour: sfx.wav + music.wav."""
import os, sys
sys.path.insert(0, os.path.join(os.path.dirname(__file__), '..', '..', 'engine'))
from audiolib import *
import mystery

D = os.path.dirname(os.path.abspath(__file__))
END = 89.6
T = Track(END)
r = np.random.RandomState(29)


def tick():
    n = int(SR * 0.05); t = np.arange(n) / SR
    return norm(hp(r.randn(n), 2000) * np.exp(-t * 90) + np.sin(2 * np.pi * 1800 * t) * np.exp(-t * 80) * 0.5, 0.5)


def thud(dur=0.5, f=60):
    t = np.arange(int(SR * dur)) / SR
    return norm(lp(r.randn(len(t)), 250) * np.exp(-t * 9) + np.sin(2 * np.pi * f * t) * np.exp(-t * 8), 0.8)


def clank():
    n = int(SR * 0.3); t = np.arange(n) / SR
    return norm(sum(np.sin(2 * np.pi * f * t) * np.exp(-t * d) for f, d in ((900, 30), (1430, 40), (2300, 55))), 0.5)


def ring():
    n = int(SR * 0.9); t = np.arange(n) / SR
    return norm(np.sin(2 * np.pi * 2200 * t) * (np.sin(2 * np.pi * 28 * t) > 0) * np.exp(-t * 2), 0.5)


def creak(dur=1.2, f=140):
    n = int(SR * dur); t = np.arange(n) / SR
    return norm(np.sin(2 * np.pi * (f + 40 * np.sin(2 * np.pi * 3 * t)) * t) * (0.5 + 0.5 * np.sin(2 * np.pi * 9 * t)) * env(n, 0.1, 0.4), 0.4)


# ticks leading to 2:59 and the hook flip
for k in range(8): T.place(tick(), 0.3 + k * 0.5, 0.35)
T.place(whoosh(0.5, 300, 3500), 5.3, 0.4)
T.place(chime(1568, 1.4), 5.62, 0.4); T.place(chime(2093, 1.4), 5.7, 0.3)
# bedroom
T.place(whoosh(0.35, 300, 3000), 12.0, 0.4); T.place(thud(0.4, 80), 13.4, 0.5)
T.place(whoosh(0.3, 400, 3000), 20.2, 0.3)
for k in range(9): T.place(ring(), 31.75 + k * 0.05, 0.12)
# freeze
T.place(whoosh(0.8, 2500, 200), 37.8, 0.5)
T.place(thud(1.2, 45), 38.54, 0.9); T.place(chime(2637, 2.0), 38.6, 0.35)
T.place(shaker(), 41.7, 0.3); T.place(chime(1760, 1.5), 43.8, 0.25)
# climb and crank room
for k in range(6): T.place(clank(), 50.0 + k * 0.2, 0.15)
T.place(creak(1.0, 120), 51.3, 0.4)
T.place(rumble(5.0), 52.0, 0.5)
for t in (53.5, 56.0, 62.0, 66.0): T.place(clank(), t, 0.3)
for k in range(10): T.place(clank(), 74.6 + k * 0.16, 0.2)
T.place(creak(2.0, 110), 76.3, 0.5); T.place(rumble(3.0), 76.3, 0.6)
# reveal
T.place(whoosh(2.5, 200, 2500), 77.9, 0.5)
T.place(chime(1046, 3.0), 78.6, 0.45); T.place(chime(1568, 3.0), 78.8, 0.35); T.place(chime(2093, 3.0), 79.1, 0.3)
# town wakes
T.place(coo(), 81.6, 0.4); T.place(flap(), 81.9, 0.4); T.place(chime(1568, 1.0), 82.9, 0.25)
T.place(whoosh(0.4, 400, 3000), 84.9, 0.35)
T.place(whoosh(0.3, 800, 2500), 86.5, 0.3)
T.place(whoosh(0.7, 300, 4000), 88.4, 0.5)
T.place(tick(), 89.45, 0.5)
mystery.musicbox(T, 0, END, reveal=78.6)
T.write(D)
