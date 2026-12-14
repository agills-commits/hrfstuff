"""Ep 19 Runaway Homework: sfx.wav + music.wav. Times match the fx t0 values in shots.js."""
import os, sys
sys.path.insert(0, os.path.join(os.path.dirname(__file__), '..', '..', 'engine'))
from audiolib import *

D = os.path.dirname(os.path.abspath(__file__))
END = 59.6
T = Track(END)


def _sh(t):
    if 7.2 <= t < 33.17: return t + 0.17
    if 37.32 <= t < 46.05: return t + 0.15
    return t


_place = T.place
T.place = lambda x, t, g=1.0: _place(x, _sh(t), g)
r = np.random.RandomState(19)


def thud(dur=0.4, f=70):
    t = np.arange(int(SR * dur)) / SR
    return norm(lp(r.randn(len(t)), 300) * np.exp(-t * 10) + np.sin(2 * np.pi * f * t) * np.exp(-t * 12), 0.8)


def rip(dur=0.35):
    n = int(SR * dur); t = np.arange(n) / SR
    return norm(hp(r.randn(n), 1500) * (0.5 + 0.5 * np.sign(np.sin(2 * np.pi * 70 * t))) * np.exp(-t * 6), 0.7)


def gasp(dur=0.5):
    n = int(SR * dur); return norm(bp(r.randn(n), 600, 3200) * np.sin(np.linspace(0, np.pi, n)) ** 1.5, 0.6)


def quack():
    n = int(SR * 0.22); t = np.arange(n) / SR
    f = 520 - 120 * t / 0.22
    x = np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR)) * 0.5 + bp(r.randn(n), 900, 2500) * 0.4
    return norm(x * env(n, 0.01, 0.1), 0.6)


def scribble(dur=1.8):
    n = int(SR * dur); t = np.arange(n) / SR
    return norm(bp(r.randn(n), 2500, 6000) * (0.5 + 0.5 * np.sin(2 * np.pi * 7 * t)) * 0.5, 0.35)


def pit(dur=0.5):
    n = int(SR * dur); t = np.arange(n) / SR
    return norm(sum(np.sin(2 * np.pi * f * t) for f in (1500, 2250, 3000)) * np.exp(-t * 8), 0.5)


def patter(t0, dur, rate=11, g=0.3):
    t = t0
    while t < t0 + dur:
        T.place(thud(0.08, 160 + r.randint(-30, 30)), t, g * (0.6 + 0.4 * r.rand())); t += 1 / rate


T.place(whoosh(0.6, 400, 3500), 1.5, 0.45); patter(0.0, 3.1, 11, 0.25)
T.place(whoosh(0.5, 300, 3500), 3.70, 0.6); patter(3.4, 1.0, 18, 0.25)
patter(4.6, 1.2, 4, 0.3)
for k in range(3): T.place(pop(), 6.0 + k * 0.5, 0.35)
T.place(horn(0.3, 400), 8.95, 0.6); T.place(horn(0.25, 500), 9.2, 0.5)
T.place(chime(1760, 0.5), 11.98, 0.3); T.place(chime(1760, 0.5), 12.28, 0.3); T.place(chime(1760, 0.5), 12.58, 0.3)
T.place(pop(), 13.94, 0.7); T.place(rip(), 14.7, 0.7); T.place(whoosh(0.5, 300, 2500), 15.7, 0.35)
T.place(thud(0.3, 90), 16.62, 0.5); patter(16.7, 2.2, 11, 0.25)
T.place(pop(), 19.22, 0.55); T.place(whoosh(0.4, 400, 3000), 19.3, 0.4); patter(19.4, 0.5, 11, 0.25)
patter(19.9, 1.0, 11, 0.25)
for t in (21.5, 21.75, 21.95): T.place(quack(), t, 0.45)
T.place(whoosh(0.7, 3000, 400), 23.8, 0.45); T.place(thud(0.3, 100), 24.32, 0.5)
T.place(trombone(300, 200, 0.5), 24.2, 0.0)
for k in range(10): T.place(clap(), 25.0 + k * 0.15, 0.3); T.place(clap(), 26.5 + k * 0.17, 0.3)
patter(28.3, 1.2, 11, 0.25); T.place(whoosh(0.3, 500, 4000), 29.8, 0.3)
T.place(gasp(0.4), 30.3, 0.3); T.place(whoosh(0.8, 300, 4000), 32.0, 0.6); patter(32.0, 1.1, 20, 0.3)
patter(33.3, 0.7, 12, 0.25); T.place(thud(0.3, 90), 33.9, 0.5); T.place(rumble(1.0), 36.0, 0.25)
T.place(whoosh(0.4, 300, 2500), 41.2, 0.4); T.place(thud(0.2, 120), 42.25, 0.5)
T.place(scribble(1.8), 43.3, 0.5)
T.place(chime(1568, 1.0), 46.47, 0.5); T.place(bells(0.5), 46.5, 0.4)
T.place(gasp(0.6), 49.06, 0.75); T.place(pop(), 50.7, 0.7); T.place(whoosh(0.5, 300, 2500), 51.1, 0.35)
T.place(thud(0.35, 55), 51.7, 0.5); T.place(rumble(0.5)[:int(SR * 0.2)] * np.linspace(1, 0, int(SR * 0.2)), 51.7, 0.15); patter(51.9, 1.8, 30, 0.07)
patter(53.8, 1.3, 12, 0.25)
T.place(whoosh(0.7, 300, 4000), 58.2, 0.6); T.place(whoosh(0.7, 400, 3500), 58.8, 0.6)
T.theme(0.0, 28.4, gain=0.9)
T.theme(28.4, 33.2, gain=0.85, melody=False)
T.tense(33.2, 40.85, root=48, bpm=116)
T.theme(40.85, 48.4, gain=0.8, melody=False)
T.tense(48.4, 53.7, root=50, bpm=120)
T.theme(53.7, END, gain=1.0)
T.write(D)
