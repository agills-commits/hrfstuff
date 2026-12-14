"""Ep 18 Thinking Lights: sfx.wav + music.wav (run: python3 audio.py). Every sfx time matches an fx t0 / light change in shots.js."""
import os, sys
sys.path.insert(0, os.path.join(os.path.dirname(__file__), '..', '..', 'engine'))
from audiolib import *

D = os.path.dirname(os.path.abspath(__file__))
END = 60.87
T = Track(END)
r = np.random.RandomState(18)


def sparkle(m0=84):
    out = np.zeros(int(SR * 0.9))
    for i, m in enumerate([m0, m0 + 4, m0 + 7, m0 + 12]):
        c = chime(note(m), 0.6); j = int(i * 0.07 * SR); out[j:j + len(c)] += c[:len(out) - j]
    return norm(out, 0.5)


def click(dur=0.05):
    n = int(SR * dur); t = np.arange(n) / SR
    return norm(hp(r.randn(n), 1500) * np.exp(-t * 90) + np.sin(2 * np.pi * 900 * t) * np.exp(-t * 120), 0.8)


def clatter():
    out = np.zeros(int(SR * 0.9))
    for k, t0 in enumerate([0, 0.09, 0.17, 0.26, 0.33, 0.45, 0.6]):
        n = int(SR * 0.08); t = np.arange(n) / SR
        c = (bp(r.randn(n), 2500 + k * 400, 7000) + np.sin(2 * np.pi * (1800 + k * 230) * t)) * np.exp(-t * 55)
        j = int(t0 * SR); out[j:j + n] += c * (0.9 - k * 0.08)
    return norm(out, 0.7)


def bark(f=420, dur=0.22, k=1.0):
    n = int(SR * dur); t = np.arange(n) / SR
    fr = f * (1.0 + 0.5 * np.exp(-t * 14)) * k
    ph = np.cumsum(fr) / SR * 2 * np.pi
    x = np.sin(ph) + 0.55 * np.sin(2 * ph) + 0.3 * np.sin(3 * ph) + 0.35 * bp(r.randn(n), 500, 2500)
    return norm(x * env(n, 0.008, dur * 0.7), 0.9)


def phew(dur=0.8):
    n = int(SR * dur); t = np.arange(n) / SR
    x = bp(r.randn(n), 400, 2500) * np.sin(np.linspace(0, np.pi, n)) ** 1.2
    return norm(x, 0.5)


def gasp(dur=0.5):
    n = int(SR * dur); x = bp(r.randn(n), 600, 3200) * np.sin(np.linspace(0, np.pi, n)) ** 1.5
    return norm(x, 0.6)


def thud(dur=0.35, f=80):
    t = np.arange(int(SR * dur)) / SR
    return norm(lp(r.randn(len(t)), 300) * np.exp(-t * 12) + np.sin(2 * np.pi * f * t) * np.exp(-t * 14), 0.8)


def zap(dur=0.25, up=True):
    n = int(SR * dur); t = np.arange(n) / SR
    f = (400 + 2200 * (t / dur) ** 2) if up else (2600 - 2200 * (t / dur))
    return norm(np.sin(np.cumsum(f) / SR * 2 * np.pi) * env(n, 0.004, dur * 0.6), 0.6)


# --- intro: lights glow on each house
T.place(whoosh(0.6, 300, 2500), 1.35, 0.3)                    # crane up
for t0, m in [(0.25, 84), (4.3, 86), (6.1, 80), (8.3, 88)]: T.place(sparkle(m), t0, 0.35)
# --- Owen's reveal
T.place(chime(note(88), 0.5), 12.8, 0.35); T.place(sparkle(91), 13.0, 0.35); T.place(sparkle(93), 13.7, 0.3)  # golden globe glints
T.place(click(), 18.85, 0.9)                                  # [Click.]
T.place(sparkle(88), 20.1, 0.7); T.place(bells(0.5), 20.15, 0.5); T.place(whoosh(0.5, 400, 3500), 20.0, 0.4)  # lit up
T.place(gasp(0.6), 22.15, 0.5); T.place(gasp(0.5), 22.3, 0.4)  # street stops
T.place(clatter(), 24.5, 0.8)                                  # cookies drop
T.place(sparkle(79), 26.75, 0.6)                               # PIZZA
T.place(thud(0.5, 60), 29.14, 0.4); T.place(sparkle(76), 30.12, 0.35); T.place(sparkle(81), 30.76, 0.35)  # dinosaurs, socks, homework
T.place(zap(0.3), 32.1, 0.5)                                   # the globe leaks back
# --- Mom's car
T.place(rumble(2.2), 32.9, 0.25); T.place(whoosh(1.0, 200, 800), 33.2, 0.25); T.place(thud(0.4, 70), 34.7, 0.45)
T.place(thud(0.3, 90), 37.0, 0.4)                              # car door
T.place(zap(0.3, False), 37.14, 0.5)                           # lights go blank
for t0 in [38.7, 38.87, 39.04, 39.21, 39.38, 39.55]: T.place(click(), t0, 0.55)
T.place(sparkle(84), 39.72, 0.6); T.place(sparkle(89), 40.41, 0.6)  # HI, MOM
T.place(thud(0.3, 100), 42.95, 0.35)                           # front door
T.place(phew(), 43.2, 0.6)
# --- the car sign
T.place(sparkle(86), 45.55, 0.5); T.place(sparkle(88), 48.3, 0.55); T.place(chime(note(95), 0.6), 49.45, 0.35)
for t0 in [53.17 + 0.14 * i for i in range(12)]: T.place(click(), t0, 0.35 + 0.02 * (t0 > 53.9))  # flicker
T.place(whoosh(0.5, 300, 4000), 54.5, 0.6); T.place(sparkle(91), 54.86, 0.8); T.place(bells(0.6), 54.9, 0.6)
T.place(bark(380, 0.28, 0.8), 55.0, 0.85); T.place(bark(440, 0.24, 1.0), 55.6, 0.6)
T.place(pop(), 59.4, 0.4); T.place(bark(520, 0.18, 1.2), 59.62, 0.35)
T.place(whoosh(0.5, 400, 4000), 60.3, 0.6)                     # loop rise

# --- music: channel theme; tense under the "don't think" beats
T.theme(0.0, 21.9, gain=0.9)
T.tense(21.9, 25.08, root=48, bpm=116)
T.theme(25.08, 28.62, gain=0.7, melody=False)
T.tense(28.62, 38.36, root=45, bpm=112)
T.theme(38.36, 43.14, gain=0.9, melody=False)
T.theme(43.14, 47.92, gain=0.7, melody=False, drums=False)
T.tense(47.92, 53.17, root=50, bpm=116)
T.theme(53.17, END, gain=1.0)
T.write(D)
