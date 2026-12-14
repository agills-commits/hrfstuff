"""Ep 24 Breakfast Weather: sfx.wav + music.wav. Times match the fx t0 values in shots.js; hits sit in word gaps or are ducked."""
import os, sys
sys.path.insert(0, os.path.join(os.path.dirname(__file__), '..', '..', 'engine'))
from audiolib import *

D = os.path.dirname(os.path.abspath(__file__))
END = 55.65
T = Track(END)
r = np.random.RandomState(24)


def sizzle(dur=1.0):
    n = int(SR * dur); t = np.arange(n) / SR
    x = hp(r.randn(n), 3500) * 0.35 + hp((r.rand(n) > 0.995) * r.randn(n) * 2, 2500)
    return norm(x * env(n, 0.02, dur * 0.6), 0.6)


def squelch(dur=0.5):
    n = int(SR * dur); t = np.arange(n) / SR
    f = 260 * np.exp(-t * 3) + 90
    x = np.sin(2 * np.pi * np.cumsum(f) / SR) * 0.6 + lp(r.randn(n), 500) * 0.5
    return norm(x * np.exp(-t * 5) * (0.7 + 0.3 * np.sign(np.sin(2 * np.pi * 24 * t))), 0.7)


def thud(dur=0.25, f=90):
    t = np.arange(int(SR * dur)) / SR
    return norm(lp(r.randn(len(t)), 400) * np.exp(-t * 18) + np.sin(2 * np.pi * f * t) * np.exp(-t * 14), 0.7)


def drip(f=900):
    n = int(SR * 0.1); t = np.arange(n) / SR
    return norm(np.sin(2 * np.pi * (f + 800 * np.exp(-t * 60)) * t) * np.exp(-t * 45), 0.5)


def chomp():
    n = int(SR * 0.2); t = np.arange(n) / SR
    return norm(lp(r.randn(n), 900) * np.exp(-t * 28) + np.sin(2 * np.pi * 150 * t) * np.exp(-t * 25), 0.8)


def rip(dur=0.45):
    n = int(SR * dur); t = np.arange(n) / SR
    x = bp(r.randn(n), 1500, 7000) * (0.5 + 0.5 * np.sign(np.sin(2 * np.pi * 70 * t + r.rand())))
    return norm(x * env(n, 0.01, 0.25), 0.7)


def wind(dur=1.0):
    n = int(SR * dur); t = np.arange(n) / SR
    x = bp(r.randn(n), 300, 1400) * (0.6 + 0.4 * np.sin(2 * np.pi * 4 * t))
    return norm(x * np.sin(np.linspace(0, np.pi, n)) ** 0.7, 0.6)


def poof(dur=0.25):
    n = int(SR * dur); t = np.arange(n) / SR
    return norm(lp(r.randn(n), 1200) * np.exp(-t * 22), 0.6)


def blech(dur=0.4):
    n = int(SR * dur); t = np.arange(n) / SR
    f = 200 - 60 * t
    x = np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR)) * 0.4 + lp(r.randn(n), 700) * 0.4
    return norm(x * env(n, 0.03, 0.15), 0.5)


def patter(t0, dur, rate=14, g=0.12):
    t = t0
    while t < t0 + dur:
        T.place(drip(700 + r.randint(0, 600)), t, g * (0.5 + 0.5 * r.rand())); t += 1 / (rate * (0.7 + 0.6 * r.rand()))


# ---- hook: howling snow wind ----
T.place(wind(1.4), 0.1, 0.3)
# ---- weather by breakfast ----
T.place(rumble(1.1), 3.9, 0.12)                                  # fog rolls in (soft)
T.place(wind(0.9), 4.05, 0.1)
T.place(sizzle(1.1), 5.55, 0.45); T.place(whoosh(0.8, 300, 2500), 5.6, 0.2)
patter(7.4, 0.75, 16, 0.10)                                       # syrup rain
T.place(squelch(0.5), 8.74, 0.6); T.place(squelch(0.4), 9.05, 0.35)
T.place(thud(0.3, 70), 8.45, 0.3)                                 # car jerk
T.place(wind(1.2), 10.1, 0.45); T.place(whoosh(1.0, 200, 2200), 10.1, 0.25)
# ---- Mia ----
T.place(chime(1760, 0.6), 14.12, 0.2); T.place(bells(0.5), 14.15, 0.2)
patter(14.2, 0.5, 10, 0.05)
T.place(chime(1568, 0.6), 16.94, 0.14)
T.place(blech(0.4), 18.2, 0.3)
T.place(chime(1568, 0.5), 21.3, 0.12)
T.place(thud(0.2, 140), 22.95, 0.25); T.place(chime(1760, 0.4), 23.0, 0.12)
T.place(chomp(), 24.3, 0.25); T.place(chomp(), 24.5, 0.3); T.place(chomp(), 24.62, 0.55)
for k in range(4): T.place(thud(0.1, 190), 25.4 + k * 0.38, 0.12)   # tiptoe steps
for k in range(3): T.place(thud(0.1, 190), 26.8 + k * 0.3, 0.12)
T.place(chime(1760, 0.5), 28.85, 0.14); T.place(bells(0.4), 28.9, 0.12)
T.place(thud(0.2, 100), 28.55, 0.3)                                # swap thunk
# ---- the bite ----
T.place(chomp(), 32.5, 0.3)
T.place(rumble(1.2), 34.6, 0.12)                                  # gray sky rumble
T.place(chomp(), 36.45, 0.3)
T.place(chime(1760, 0.8), 37.15, 0.18); T.place(bells(0.5, 2400), 37.2, 0.16)
T.place(whoosh(0.5, 200, 3200), 37.5, 0.4); T.place(wind(1.4), 37.95, 0.22)   # [Whoosh.]: swell in the gap, duck under the voice
patter(38.2, 1.0, 40, 0.04)
T.place(wind(1.3), 39.2, 0.22)
# ---- snow day ----
T.place(whoosh(0.5, 400, 3500), 41.3, 0.35); T.place(boop := whoosh(0.3, 600, 2000), 41.5, 0.15)
for t in (42.45, 43.15): T.place(poof(), t, 0.3)
for t in (42.2, 42.9): T.place(whoosh(0.25, 800, 2500), t, 0.12)
T.place(chime(1568, 0.6), 43.8, 0.15)
T.place(rip(0.45), 45.12, 0.5); T.place(clap(), 45.20, 0.2)
T.place(chime(1760, 0.8), 45.9, 0.15)
T.place(bells(0.4), 47.5, 0.12); T.place(bells(0.4, 2300), 47.88, 0.12)
T.place(wind(1.2), 50.4, 0.15)
T.place(chime(1568, 0.6), 54.3, 0.15)
T.place(whoosh(0.7, 300, 3500), 54.85, 0.5); T.place(wind(0.8), 55.0, 0.25)   # loop flash
# ---- music: the channel theme ----
T.theme(0.0, 34.0, gain=0.9)
T.theme(34.0, 37.9, gain=0.5, melody=False)
T.theme(37.9, END, gain=1.0)
# duck music ~6 dB under the narration at 53.29-53.9 (short ramps)
_a, _b = int(53.29 * SR), int(53.9 * SR); _r = int(0.08 * SR)
_g = np.ones(_b - _a) * 0.5; _g[:_r] = np.linspace(1, 0.5, _r); _g[-_r:] = np.linspace(0.5, 1, _r)
T.music[_a:_b] *= _g
T.write(D)
