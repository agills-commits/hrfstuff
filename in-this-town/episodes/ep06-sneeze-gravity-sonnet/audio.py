"""Ep 6 Sneeze Gravity (Sonnet remake): sound effects + music bed -> sfx.wav, music.wav (run from repo: python audio.py)."""
import os, sys
sys.path.insert(0, os.path.join(os.path.dirname(__file__), '..', '..', 'engine'))
from audiolib import *

D = os.path.dirname(os.path.abspath(__file__))
END = 66.8
T = Track(END)
r = np.random.RandomState(6)


def thud(dur=0.5, f=70):
    t = np.arange(int(SR * dur)) / SR
    return norm(lp(r.randn(len(t)), 300) * np.exp(-t * 9) + np.sin(2 * np.pi * f * t) * np.exp(-t * 12), 0.8)


def sneeze(dur_ah=0.3, big=1.0):
    """a cartoon 'ah-CHOO': breathy rising 'ah', then a sharp noisy 'choo'"""
    na, nc = int(SR * dur_ah), int(SR * 0.28 * big)
    ta = np.arange(na) / SR
    ah = bp(r.randn(na), 600, 2200) * np.linspace(0.2, 1, na) * 0.5 + np.sin(2 * np.pi * np.cumsum(np.linspace(300, 520, na)) / SR) * 0.25 * np.linspace(0, 1, na)
    tc = np.arange(nc) / SR
    choo = (hp(r.randn(nc), 1800) * 1.2 + bp(r.randn(nc), 300, 1200)) * np.exp(-tc * 9 / big)
    return norm(np.concatenate([ah * env(na, 0.05, 0.02), choo]), 0.85)


def splash(dur=0.5):
    t = np.arange(int(SR * dur)) / SR
    x = bp(r.randn(len(t)), 400, 2500) * np.exp(-t * 7) * (0.6 + 0.4 * np.sin(2 * np.pi * 23 * t))
    return norm(x, 0.6)


def pour(dur=1.4):
    t = np.arange(int(SR * dur)) / SR
    x = bp(r.randn(len(t)), 700, 2600) * (0.5 + 0.5 * np.abs(np.sin(2 * np.pi * 11 * t + np.sin(2 * np.pi * 3 * t))))
    return norm(x * env(len(t), 0.1, 0.3), 0.4)


def click():
    t = np.arange(int(SR * 0.08)) / SR
    return norm(hp(r.randn(len(t)), 3000) * np.exp(-t * 90) + np.sin(2 * np.pi * 2400 * t) * np.exp(-t * 60) * 0.5, 0.7)


def boing(dur=0.45, f0=180, f1=520):
    t = np.arange(int(SR * dur)) / SR
    f = f0 + (f1 - f0) * (1 - np.exp(-t * 12)) * (1 + 0.15 * np.sin(2 * np.pi * 14 * t) * np.exp(-t * 4))
    return norm(np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 5), 0.6)


def meow():
    t = np.arange(int(SR * 0.5)) / SR
    f = 600 + 250 * np.sin(np.pi * t / 0.5)
    x = np.sin(2 * np.pi * np.cumsum(f) / SR) + 0.4 * np.sin(4 * np.pi * np.cumsum(f) / SR)
    return norm(bp(x, 500, 3000) * env(len(t), 0.05, 0.2), 0.45)


def sniff(dur=0.35):
    t = np.arange(int(SR * dur)) / SR
    return norm(bp(r.randn(len(t)), 1500, 5000) * np.sin(np.pi * t / dur) ** 2, 0.4)


def wind(dur=3.0):
    n = int(SR * dur); t = np.arange(n) / SR
    x = lp(r.randn(n), 900) * (0.6 + 0.4 * np.sin(2 * np.pi * 0.7 * t))
    return norm(x * env(n, 0.6, 0.8), 0.6)


def ach(t0, dur_ah=0.3, big=1.0, g=0.9):
    """the 'choo' burst lands on t0 (the fx.sound ACHOO! pop in shots.js)"""
    T.place(sneeze(dur_ah, big), t0 - dur_ah, g)


# opening + street sneeze
T.place(pour(1.5), 0.0, 0.45)                                        # milk pouring up (hook)
ach(2.0, 0.35, 1.0, 0.8); T.place(whoosh(1.1, 300, 2600), 2.3, 0.6)  # lady sneezes, gravity flips
T.place(pour(1.2), 3.44, 0.35)
ach(4.95, 0.3, 1.0, 0.8); T.place(whoosh(0.6, 300, 2600), 5.07, 0.6); T.place(thud(0.4), 5.67, 0.7)
T.place(pour(1.8), 6.3, 0.5); T.place(splash(), 6.8, 0.6)            # milk splats on the ceiling
T.place(chime(1568, 0.6), 9.18, 0.3)                                 # handles
T.place(click(), 11.56, 0.8)                                         # seatbelt
T.place(horn(0.25, 1200), 13.35, 0.35)                               # officer's whistle
T.place(meow(), 14.4, 0.6); T.place(meow(), 15.0, 0.45)
T.place(chime(2093, 0.6), 17.3, 0.25)                                # pollen count
T.place(horn(0.5, 160), 20.12, 0.5)                                  # no flowers buzzer
T.place(sniff(), 22.95, 0.6)
T.place(click(), 25.29, 0.6); T.place(click(), 25.92, 0.6)           # knock on the dome
T.place(whoosh(0.7, 500, 2500), 26.9, 0.5)                           # people scatter
T.place(trombone(196, 262, 0.6), 30.2, 0.35); T.place(chime(1760, 0.8), 30.5, 0.25)   # from out of town
T.place(bells(0.4), 33.4, 0.5); T.place(whoosh(1.4, 250, 1800), 33.0, 0.3)  # a million flowers (crane up)
T.place(wind(3.4), 34.7, 0.8); T.place(whoosh(0.7, 400, 2200), 35.0, 0.4)
for t in (35.82, 36.57, 37.32): T.place(sniff(0.25), t, 0.5)         # twitching
# the chaos
ach(38.14, 0.3, 1.3, 0.95); ach(39.72, 0.3, 1.3, 0.95)               # the spoken Achoos are sound effects
T.place(whoosh(1.6, 200, 3500), 38.4, 0.5)                           # into the sky
T.place(whoosh(0.8, 3500, 200), 39.95, 0.8); T.place(thud(0.6, 60), 40.7, 0.9); T.place(rumble(0.8), 40.7, 0.5)
for n in range(6):
    T.place(boing(0.3, 200, 520), 41.58 + n * 0.46, 0.45)             # yo-yo
    if n < 5: T.place(thud(0.25, 90), 41.58 + (n + 1) * 0.46, 0.35)
T.place(trombone(233, 175, 0.7), 45.68, 0.35)                        # odd number
T.place(whoosh(1.0, 400, 1500), 45.3, 0.5)                           # the world rolls over
T.place(wind(4.4), 46.6, 0.6)
T.place(pop(), 52.6, 0.6); T.place(whoosh(0.8, 500, 3000), 53.0, 0.4)   # helmet off, falls up
T.place(sniff(0.5), 54.0, 0.8)                                       # smelled a flower
ach(55.42, 0.4, 2.2, 1.0); T.place(rumble(1.4), 55.42, 0.9); T.place(whoosh(1.2, 2000, 300), 55.42, 0.6)  # biggest sneeze
T.place(whoosh(0.6, 3000, 200), 56.4, 0.7); T.place(thud(0.8, 55), 56.96, 1.0); T.place(rumble(1.0), 56.96, 0.8)
for t in (58.25, 58.45, 58.65): T.place(splash(0.3), t, 0.3)         # soft landings
T.place(thud(0.4, 80), 59.17, 0.9); T.place(trombone(220, 165, 0.5), 59.3, 0.3)   # ... mostly
T.place(chime(1318, 1.0), 60.55, 0.4)                                # medal
for i in range(14): T.place(pop(), 61.1 + i * 0.09, 0.25)            # tissue tower
T.place(chime(2349, 0.8), 64.1, 0.3)                                 # flower pinned
ach(65.30, 0.3, 1.3, 0.95); T.place(whoosh(1.2, 300, 3500), 65.45, 0.8)   # last achoo: everything falls up again
T.place(pour(0.9), 66.3, 0.35)                                       # loop lands on the milk pour

T.theme(0.0, 31.4, bpm=116, melody=False)                            # channel theme under the setup narration
T.theme(31.4, 38.2, gain=1.1, bpm=116)                               # parade
T.tense(38.3, 46.5, root=48, bpm=126)                                # gravity chaos
T.tense(46.6, 55.4, root=45, bpm=100)                                # town falling toward the clouds
T.theme(57.0, END, gain=1.1, bpm=116)                                # hero ending
T.write(D)
