"""Ep 31 The Bell Count (mystery): sfx.wav + music.wav. Bell rings are real sfx at the fx / bell-swing times in shots.js; a fast blurred run of chimes stands for 212 rings."""
import os, sys
sys.path.insert(0, os.path.join(os.path.dirname(__file__), '..', '..', 'engine'))
from audiolib import *
import mystery

D = os.path.dirname(os.path.abspath(__file__))
END = 82.0
T = Track(END)
r = np.random.RandomState(31)


def bell(f=392, dur=2.6):
    """One clear bell strike: inharmonic partials with a long ring."""
    t = np.arange(int(SR * dur)) / SR
    x = (np.sin(2 * np.pi * f * t) * np.exp(-t * 1.6) + 0.55 * np.sin(2 * np.pi * f * 2.0 * t) * np.exp(-t * 2.4)
         + 0.4 * np.sin(2 * np.pi * f * 2.76 * t) * np.exp(-t * 3.2) + 0.25 * np.sin(2 * np.pi * f * 5.4 * t) * np.exp(-t * 6)
         + 0.2 * np.sin(2 * np.pi * f * 0.5 * t) * np.exp(-t * 1.2))
    x *= np.minimum(1, t / 0.004)
    return norm(x, 0.7)


def run(n, gap, f=392):
    """A fast blurred run of bell strikes (counting 212)."""
    L = int(SR * (n * gap + 1.4)); x = np.zeros(L)
    for k in range(n):
        b = bell(f * (1 + 0.01 * ((k * 7) % 5 - 2)), 1.4); i = int(k * gap * SR); x[i:i + len(b)] += b[:L - i] * 0.5
    return norm(x, 0.6)


def step(g=0.4):
    n = int(SR * 0.08); t = np.arange(n) / SR
    return norm(lp(r.randn(n), 700) * np.exp(-t * 40), g)


def thump(g=0.5):
    n = int(SR * 0.12); t = np.arange(n) / SR
    return norm(np.sin(2 * np.pi * 110 * t) * np.exp(-t * 28), g)


def vanish(g=0.4):
    x = np.zeros(int(SR * 0.8))
    for i, m in enumerate([84, 88, 91, 96]):
        c = bells(0.2, 440 * 2 ** ((m - 69) / 12)); j = int(i * 0.05 * SR); x[j:j + len(c)] += c[:len(x) - j] * (0.8 ** i)
    return norm(x, g)


def scratch(dur=0.4, g=0.3):
    n = int(SR * dur); t = np.arange(n) / SR
    return norm(hp(r.randn(n), 3000) * np.minimum(1, t / 0.01) * (0.6 + 0.4 * np.sin(2 * np.pi * 14 * t)), g)

# hook and the first lines: the eight o'clock ring, a few chimes, the 212 run
T.place(bell(392), 2.82, 0.55)
for t0 in (5.25, 5.62, 5.99): T.place(bell(392), t0, 0.45)
T.place(run(10, 0.19), 6.5, 0.4)
# Owen's room: pencil scratching, one extra ring, the number climbs
T.place(scratch(1.4), 14.4, 0.3); T.place(scratch(0.5), 17.0, 0.0)
T.place(bell(392, 1.8), 21.52, 0.4)
T.place(scratch(1.2), 23.9, 0.3); T.place(scratch(0.9), 27.9, 0.3); T.place(scratch(1.1), 29.9, 0.3)
T.place(run(6, 0.2, 392), 29.5, 0.3)
# carrots and scarves vanish
for t0 in (38.0, 38.22, 38.44, 39.3, 39.55, 39.8, 40.7, 40.92, 41.12, 41.3, 41.65, 41.85, 42.05, 42.25): T.place(vanish(0.35), t0 - 0.02, 0.6)
# footsteps along the trail, the walk to the square
for k in range(8): T.place(step(0.35), 43.0 + k * 0.42)
for k in range(10): T.place(step(0.4), 46.4 + k * 0.38)
for k in range(6): T.place(step(0.3), 58.7 + k * 0.14)
# eight o'clock: the clock strikes, the snowmen come alive
T.place(bell(392, 2.4), 61.52, 0.6)
for k in range(8): T.place(thump(0.25), 63.0 + 0.05 * k + 0.1, 0.5)
# the line forms: one clear ring per snowman, then a blurred run
for i in range(8): T.place(bell(392 * (1 + 0.0), 2.0), 65.0 + 0.38 * i, 0.5)
T.place(run(16, 0.09, 392), 67.9, 0.45)
T.place(bell(392, 2.6), 70.4, 0.45)
T.place(whoosh(0.35, 400, 3500), END - 0.8, 0.4)
mystery.musicbox(T, 0.0, END, reveal=63.9)
T.write(D)
