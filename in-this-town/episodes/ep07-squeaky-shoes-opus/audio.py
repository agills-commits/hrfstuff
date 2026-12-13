"""Ep 7 Squeaky Shoes: sound effects + music bed -> sfx.wav, music.wav (run from repo: python audio.py)."""
import os, sys
sys.path.insert(0, os.path.join(os.path.dirname(__file__), '..', '..', 'engine'))
from audiolib import *

D = os.path.dirname(os.path.abspath(__file__))
END = 66.5
T = Track(END)
r = np.random.RandomState(7)


def squeak(dur=0.2, f0=1300, f1=2500, wob=40):
    """Rubber sole on a shiny floor: a fast upward pitch glide with a little flutter."""
    n = int(SR * dur); t = np.arange(n) / SR
    glide = f0 + (f1 - f0) * np.sin(np.linspace(0, np.pi / 2, n)) ** 0.7
    freq = glide * (1 + 0.03 * np.sin(2 * np.pi * wob * t))
    ph = 2 * np.pi * np.cumsum(freq) / SR
    x = np.sin(ph) + 0.35 * np.sin(2 * ph) + 0.15 * np.sin(3 * ph)
    x += bp(r.randn(n), 1500, 4000) * 0.08
    return norm(x * env(n, 0.012, dur * 0.4), 0.8)


def tiny_squeak():
    return squeak(0.09, 2300, 3100, 60) * 0.5


def big_squeak():
    return norm(squeak(0.32, 900, 2200, 28) + 0.6 * squeak(0.32, 1400, 3000, 31), 0.9)


def gasp(dur=0.5):
    n = int(SR * dur)
    x = bp(r.randn(n), 600, 2600) * np.linspace(0.2, 1, n) ** 2 * env(n, 0.02, 0.12)
    return norm(x, 0.6)


def cricket(dur=1.0):
    n = int(SR * dur); t = np.arange(n) / SR
    gate = (np.sin(2 * np.pi * 3 * t) > 0.3) * (np.sin(2 * np.pi * 60 * t) > 0)
    return norm(np.sin(2 * np.pi * 4300 * t) * gate * env(n, 0.05, 0.2), 0.25)


# ---- squeaks (each matches a visible shoe stomp and SQUEAK pop-up in shots.js) ----
for t in [0.0, 0.62, 1.22]: T.place(big_squeak(), t, 0.75)            # hook: Kai
for t in [1.62, 1.86, 2.1]: T.place(squeak(0.15), t, 0.4)             # street of squeakers
T.place(squeak(), 5.16, 0.75)                                          # baker
for t in [8.12, 8.38]: T.place(squeak(0.17, 1500, 2700), t, 0.7)      # mailman
for i, t in enumerate([11.8, 12.25, 12.7, 13.15, 13.6, 14.05, 14.5]): T.place(squeak(0.16, 1700 + 120 * (i % 2), 2900), t, 0.55)  # grandma's slippers
for t in [14.92, 16.35, 17.08]: T.place(squeak(0.22, 1100, 2300), t, 0.75)   # mayor
for i, t in enumerate([18.56, 18.62, 18.7, 18.84, 18.98, 19.05, 19.12, 19.26]): T.place(squeak(0.12, 1200 + 150 * i, 2600 + 100 * i), t, 0.45)  # everybody
T.place(tiny_squeak(), 39.74, 0.9)                                     # Leo's first: tiny
for t in [45.12, 45.4, 45.76]: T.place(squeak(), t, 0.7)              # tiptoe home
T.place(squeak(0.2, 1400, 2600), 47.74, 0.75)                          # socks
for t in [49.62, 49.95]: T.place(squeak(0.12, 2000, 3200), t, 0.6)    # toes
T.place(squeak(0.12, 1600, 2400) * 0.5, 64.12, 0.45)                   # the mayor's (small)
for t in [63.66, 64.52, 65.2, 66.4]: T.place(big_squeak(), t, 0.95)   # Kai's (huge), last one loops into the hook

# ---- everything else ----
T.place(whoosh(0.5, 600, 3000), 3.4, 0.6)                              # whip to the new bakery
T.place(bells(0.3), 3.9, 0.35)                                         # grand opening
T.place(chime(2349, 0.5), 7.45, 0.3); T.place(chime(2637, 0.5), 7.75, 0.3)   # dog loves the neighbor
T.place(bells(0.4, 2200), 10.4, 0.4); T.place(pop(), 10.9, 0.4)        # bingo win
T.place(whoosh(0.5, 300, 1800), 16.15, 0.5); T.place(whoosh(0.6, 250, 2200), 16.88, 0.6)  # bigger tree grows
T.place(chime(1568, 0.8), 21.78, 0.3)                                  # Biscuit
T.place(pop(), 23.0, 0.25); T.place(pop(), 23.86, 0.25)                # silent hops (soft)
T.place(whoosh(1.0, 200, 1200), 24.9, 0.4)                             # Kai rolls in
T.place(chime(2093, 1.0), 26.0, 0.4); T.place(chime(2637, 1.0), 26.15, 0.3)  # golden
T.place(bells(0.4, 3000), 26.75, 0.4)                                  # lights on
for t in [27.74]: T.place(horn(0.3, 480), t, 0.7)                     # Kai's horn
for t in [28.62, 28.98, 29.34, 29.7]: T.place(horn(0.18, 500), t, 0.55)   # Biscuit loves the horn
T.place(whoosh(0.8, 2000, 400), 30.1, 0.3)                             # the street goes quiet
T.place(cricket(1.1), 33.3, 0.8); T.place(whoosh(1.0, 150, 600), 33.3, 0.25)   # total silence, tumbleweed
T.place(pop(), 35.2, 0.4); T.place(trombone(330, 260, 0.6), 35.3, 0.3)  # thought bubble, inner scream
T.place(gasp(), 41.4, 0.8)                                             # the street gasps
T.place(whoosh(0.35, 500, 3500), 42.0, 0.7)                            # whip-pan to the feet
T.place(rumble(1.2), 50.8, 0.5)                                        # scariest thing ever
T.place(chime(1318, 1.4), 58.95, 0.35); T.place(chime(1760, 1.4), 59.15, 0.3)  # shoes went quiet
T.place(pop(), 60.4, 0.4); T.place(pop(), 60.92, 0.5)                  # Biscuit hops on
T.place(whoosh(1.2, 300, 2400), 61.6, 0.6)                             # zoom
T.place(horn(0.2, 500), 61.98, 0.22)                                   # soft first honk under "off, honking"
for t in [62.55, 62.9]: T.place(horn(0.2, 500), t, 0.6)               # honking off, after the word
T.place(whoosh(0.6, 400, 3500), 65.75, 0.6)                            # loop rise

# ---- music: channel theme as the bed, tense for the silent stretch and the confession ----
T.theme(0.0, 18.4, gain=0.9, melody=False)
T.theme(18.4, 30.0, gain=1.0)
T.tense(30.05, 33.2, root=50, bpm=116)
T.tense(35.1, 36.7, root=52, bpm=116)                                  # inner scream
T.theme(36.7, 39.6, gain=0.8, melody=False)                            # music cuts out for the tiny squeak
T.tense(40.3, 42.7, root=50, bpm=116)
T.theme(42.75, 46.6, gain=0.7, drums=False, melody=False)              # tiptoe
T.theme(46.6, 50.7, gain=0.8, melody=False)
T.tense(50.7, 53.7, root=47, bpm=116)                                  # scariest thing
T.theme(53.8, 58.8, gain=0.7, drums=False, melody=False)
T.theme(58.8, END, gain=1.05)
T.write(D)
