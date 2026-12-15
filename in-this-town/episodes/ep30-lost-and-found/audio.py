"""Ep 30 Lost and Found (mystery): sfx.wav + music.wav. Sound times match the fx / prop beats in shots.js; sfx stay quiet under the narration."""
import os, sys
sys.path.insert(0, os.path.join(os.path.dirname(__file__), '..', '..', 'engine'))
from audiolib import *
import mystery

D = os.path.dirname(os.path.abspath(__file__))
END = 84.0
T = Track(END)
r = np.random.RandomState(30)


def thud(dur=0.25, f=90, g=0.7):
    t = np.arange(int(SR * dur)) / SR
    return norm(lp(r.randn(len(t)), 260) * np.exp(-t * 16) + np.sin(2 * np.pi * f * t) * np.exp(-t * 18), g)


def step(g=0.5):
    n = int(SR * 0.09); t = np.arange(n) / SR
    return norm(lp(r.randn(n), 700) * np.exp(-t * 40), g)


def creak(dur=0.7, f0=180, f1=320):
    n = int(SR * dur); t = np.arange(n) / SR; ph = np.cumsum(f0 + (f1 - f0) * (t / dur) + 25 * np.sin(2 * np.pi * 13 * t)) / SR
    x = (2 * (ph % 1) - 1) * 0.5; x = lp(x, 900, 2) * np.minimum(1, t / 0.05) * np.minimum(1, (dur - t) / 0.12)
    return norm(x, 0.5)


def paper(dur=0.3):
    n = int(SR * dur); t = np.arange(n) / SR
    return norm(hp(r.randn(n), 2500) * np.exp(-t * 9) * np.minimum(1, t / 0.01), 0.4)


def sparkle(g=1.0, base=84):
    x = np.zeros(int(SR * 1.2))
    for i, m in enumerate([base, base + 4, base + 7, base + 12]):
        c = bells(0.25, 440 * 2 ** ((m - 69) / 12)); x[int(i * 0.07 * SR):int(i * 0.07 * SR) + len(c)] += c[:len(x) - int(i * 0.07 * SR)] * (0.8 ** i)
    return norm(x, 0.35 * g)


def swell(dur, g=0.5):
    n = int(SR * dur); t = np.arange(n) / SR
    x = lp(r.randn(n), 600) * (t / dur) ** 2 + np.sin(2 * np.pi * 55 * t) * (t / dur) ** 2 * 0.6
    return norm(x * np.minimum(1, (dur - t) / 0.2), g)


# ----- street: things get lost -----
T.place(thud(0.2, 120, 0.35), 3.36)                                  # glove lands
T.place(pop(), 4.38, 0.5)                                            # tooth pops out
T.place(whoosh(0.6, 400, 2500), 5.2, 0.28); T.place(thud(0.15, 160, 0.3), 5.95)  # kite flies, snags
for i in range(9): T.place(sparkle(0.45, 80 + (i % 4) * 2), 6.85 + i * 0.16, 0.5)  # things appear on the line
T.place(sparkle(0.7, 76), 13.0, 0.5)                                 # something odd at the door
T.place(chime(2093, 1.2), 20.38, 0.3)                                # Grandma's ring
for k in range(8): T.place(step(0.4), 23.9 + k * 0.2, 0.8)           # Lily runs
T.place(bells(0.4, 2400), 25.35, 0.3)                                # shop bell
# ----- sneaking in -----
for k in range(6): T.place(step(0.22), 35.7 + k * 0.28, 0.7)
T.place(creak(0.6), 36.85, 0.4); T.place(whoosh(0.9, 200, 1400), 37.2, 0.25)
T.place(swell(1.6, 0.5), 38.0, 0.7)                                  # the hall opens up
T.place(rumble(1.4), 39.4, 0.35)                                     # bigger than the whole town
for k in range(4): T.place(paper(0.2), 41.4 + k * 0.28, 0.35)        # boxes sliding past
T.place(sparkle(0.9, 88), 46.62, 0.55)                               # the 2027 box
T.place(sparkle(0.8, 84), 49.0, 0.5)                                 # the LILY box
T.place(creak(0.5, 140, 260), 50.2, 0.35)                            # lid
T.place(sparkle(0.5, 79), 50.65, 0.4); T.place(pop(), 52.4, 0.35); T.place(paper(0.4), 54.15, 0.5); T.place(paper(0.4), 56.05, 0.5)
T.place(sparkle(0.7, 74), 57.32, 0.4)
T.place(thud(0.3, 70, 0.6), 59.75)                                   # something behind them
T.place(creak(0.8, 120, 200), 60.1, 0.3)
T.place(whoosh(0.8, 300, 1500), 61.7, 0.2)                           # they turn
for k in range(3): T.place(step(0.35), 63.7 + k * 0.5)
T.place(paper(0.3), 69.2, 0.3)
T.place(chime(2093, 1.6), 70.14, 0.45); T.place(sparkle(0.9, 88), 70.2, 0.5)
T.place(chime(1568, 1.2), 76.95, 0.3)                                # the ring changes hands
T.place(whoosh(0.5, 500, 3000), 80.75, 0.35)                          # the tag spins
T.place(sparkle(1.0, 91), 81.1, 0.6)
T.place(whoosh(0.35, 400, 3500), 83.4, 0.4)                          # loop whoosh
mystery.pulse(T, 0.0, END, reveal=81.28)
T.write(D)
