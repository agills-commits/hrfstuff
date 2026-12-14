"""Ep 25 Giant Hamster: sfx.wav + music.wav. Times match the fx t0 values in shots.js (hits sit between narration words)."""
import os, sys
sys.path.insert(0, os.path.join(os.path.dirname(__file__), '..', '..', 'engine'))
from audiolib import *

D = os.path.dirname(os.path.abspath(__file__))
END = 55.93
T = Track(END)
r = np.random.RandomState(25)


def squeak(f0=1500, f1=2600, dur=0.22):
    n = int(SR * dur); t = np.arange(n) / SR
    f = f0 + (f1 - f0) * np.sin(np.pi * t / dur) ** 0.6
    x = np.sin(2 * np.pi * np.cumsum(f) / SR) + 0.35 * np.sin(4 * np.pi * np.cumsum(f) / SR)
    return norm(x * env(n, 0.01, 0.08), 0.55)


def boing(f0=330, dur=0.5):
    n = int(SR * dur); t = np.arange(n) / SR
    f = f0 * (1 + 0.55 * np.exp(-t * 9) * np.sin(2 * np.pi * 9 * t) + 0.5 * np.exp(-t * 6))
    return norm(np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 6), 0.7)


def thud(dur=0.4, f=70):
    t = np.arange(int(SR * dur)) / SR
    return norm(lp(r.randn(len(t)), 300) * np.exp(-t * 10) + np.sin(2 * np.pi * f * t) * np.exp(-t * 12), 0.8)


def crack():
    n = int(SR * 0.6); t = np.arange(n) / SR
    return norm(hp(r.randn(n), 800) * np.exp(-t * 34) + lp(r.randn(n), 200) * np.exp(-t * 7) * 0.8 + np.sin(2 * np.pi * 55 * t) * np.exp(-t * 10), 0.9)


def bubble(f=600, dur=0.12):
    n = int(SR * dur); t = np.arange(n) / SR
    return norm(np.sin(2 * np.pi * np.cumsum(f * (1 + 3 * t / dur)) / SR) * np.exp(-t * 28), 0.5)


def bark(f=210, dur=0.3):
    n = int(SR * dur); t = np.arange(n) / SR
    x = np.sign(np.sin(2 * np.pi * np.cumsum(f * (1.4 - t / dur * 0.6)) / SR)) * 0.5 + lp(r.randn(n), 900) * 0.4
    return norm(lp(x, 1800) * np.exp(-t * 9), 0.6)


def siren(dur=1.6, lo=640, hi=960):
    n = int(SR * dur); t = np.arange(n) / SR
    f = lo + (hi - lo) * (0.5 + 0.5 * np.sin(2 * np.pi * 0.75 * t - np.pi / 2))
    return norm(lp(np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR)), 3000) * env(n, 0.1, 0.4), 0.5)


def splash(dur=0.6):
    n = int(SR * dur); t = np.arange(n) / SR
    return norm(bp(r.randn(n), 400, 5000) * np.exp(-t * 6) * (1 + 0.5 * np.sin(2 * np.pi * 18 * t)), 0.7)


def crunch(dur=0.3):
    n = int(SR * dur); x = np.zeros(n)
    for k in range(7):
        i = int(k * 0.04 * SR); m = int(SR * 0.03); tt = np.arange(m) / SR
        x[i:i + m] += hp(r.randn(m), 600) * np.exp(-tt * 120)
    return norm(x, 0.7)


def sparkle(m=88):
    return chime(2 ** ((m - 69) / 12) * 440, 0.6)


def patter(t0, dur, rate=11, g=0.3):
    t = t0
    while t < t0 + dur:
        T.place(thud(0.08, 150 + r.randint(-30, 30)), t, g * (0.6 + 0.4 * r.rand())); t += 1 / rate


# ---- hook: Peanut hugs giant Eli ----
T.place(squeak(1200, 2000, 0.3), 0.55, 0.45); T.place(pop(), 0.55, 0.5); T.place(rumble(0.6), 0.1, 0.25)
# ---- pets grow ----
T.place(whoosh(0.9, 300, 3500), 1.7, 0.3); T.place(sparkle(88), 2.05, 0.3); T.place(sparkle(91), 2.55, 0.3); T.place(boing(380, 0.4), 2.8, 0.35)
# ---- Miss Lee's goldfish, the firehouse dog ----
for k, t in enumerate((4.5, 4.62, 4.74)): T.place(bubble(500 + 120 * k), t, 0.45)
T.place(pop(), 4.5, 0.4)
T.place(bark(190, 0.32), 6.95, 0.5); T.place(bark(170, 0.3), 7.3, 0.35)
# ---- Mister Fox's bean cat ----
T.place(sparkle(96), 9.75, 0.25)
# ---- Eli, Peanut ----
T.place(sparkle(91), 12.06, 0.3); T.place(sparkle(93), 13.3, 0.3); T.place(sparkle(96), 13.75, 0.3)
# ---- day one, two, three ----
T.place(pop(), 14.95, 0.45)
T.place(whoosh(0.6, 300, 3000), 16.7, 0.3); T.place(boing(300, 0.5), 16.9, 0.45); T.place(pop(), 16.95, 0.4); T.place(sparkle(90), 17.0, 0.25)
T.place(squeak(1400, 2400, 0.28), 18.66, 0.7); T.place(pop(), 19.5, 0.3)
# ---- hug and grow another foot ----
T.place(whoosh(0.7, 300, 3200), 28.5, 0.3); T.place(boing(260, 0.6), 28.95, 0.5); T.place(sparkle(88), 28.95, 0.25); T.place(pop(), 29.1, 0.4)
# ---- mayor, ladder ----
T.place(chime(1568, 0.5), 30.4, 0.2)
# ---- sirens, truck, running, crash ----
T.place(siren(1.9), 33.32, 0.2); T.place(siren(1.8), 35.1, 0.1)
T.place(splash(0.5), 34.3, 0.25); T.place(pop(), 34.65, 0.4)
patter(35.85, 0.95, 10, 0.3); T.place(rumble(0.9), 35.8, 0.25)
T.place(crack(), 36.8, 0.7); T.place(thud(0.7, 55), 36.8, 0.65); T.place(crunch(0.3), 36.95, 0.2)
patter(37.2, 1.0, 8, 0.22)
# ---- rescue ----
T.place(splash(0.6), 38.5, 0.35); T.place(whoosh(0.7, 300, 2000), 38.7, 0.25)
T.place(crunch(0.3), 40.55, 0.35)
# ---- cheers, love ----
for k in range(8): T.place(clap(), 41.0 + k * 0.16, 0.14)
T.place(pop(), 41.3, 0.25)
for k, t in enumerate((42.5, 42.85, 43.1)): T.place(sparkle(90 + k), t, 0.14)
# ---- grew, house, field, hill ----
T.place(whoosh(1.2, 200, 2500), 43.3, 0.22); T.place(boing(240, 0.6), 44.75, 0.5)
T.place(trombone(180, 120, 0.5), 45.4, 0.2); T.place(crunch(0.3), 45.15, 0.2)
T.place(thud(0.6, 45), 47.7, 0.6); T.place(rumble(0.8), 47.7, 0.25)
# ---- pet, loves me ----
T.place(thud(0.25, 90), 50.7, 0.3); T.place(thud(0.25, 90), 49.9, 0.18)
for k, t in enumerate((51.9, 52.3, 52.7)): T.place(sparkle(88 + 2 * k), t, 0.16)
T.place(whoosh(0.6, 300, 3000), 52.5, 0.2)
# ---- door ----
T.place(squeak(1300, 2200, 0.25), 53.6, 0.4); T.place(pop(), 53.6, 0.3)
T.place(whoosh(0.7, 400, 3500), 55.1, 0.5)
# ---- music: channel theme, tense for the siren / truck / run ----
T.theme(0.0, 32.9, gain=0.9)
T.tense(32.9, 36.7, root=45, bpm=112)
T.theme(36.7, END, gain=0.95)
def _duck(a, b, db=-12, ramp=0.05, arr='sfx'):
    g = np.ones(T.N); i0, i1, rr = int(a * SR), int(b * SR), int(ramp * SR); k = 10 ** (db / 20)
    g[i0:i1] = k; g[i0 - rr:i0] = np.linspace(1, k, rr); g[i1:i1 + rr] = np.linspace(k, 1, rr); setattr(T, arr, getattr(T, arr) * g)
_duck(0.85, 1.35); _duck(38.6, 39.0); _duck(0.75, 1.20, -24, 0.04, 'music')
T.write(D)
