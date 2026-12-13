"""Ep 4 Shrinking Lies: sound effects + music bed -> sfx.wav, music.wav (run from repo: python audio.py)."""
import os, sys
sys.path.insert(0, os.path.join(os.path.dirname(__file__), '..', '..', 'engine'))
from audiolib import *

D = os.path.dirname(os.path.abspath(__file__))
END = 65.9
T = Track(END)
r = np.random.RandomState(9)


def slide(f0, f1, dur=0.35):
    """Slide whistle: down = shrink, up = grow."""
    t = np.arange(int(SR * dur)) / SR
    f = np.geomspace(f0, f1, len(t)) * (1 + 0.02 * np.sin(2 * np.pi * 7 * t))
    x = np.sin(2 * np.pi * np.cumsum(f) / SR) + 0.25 * np.sin(4 * np.pi * np.cumsum(f) / SR)
    return norm(x * env(len(t), 0.01, dur * 0.3), 0.6)


def shrink(): return slide(1500, 520, 0.32)
def grow(dur=0.4, top=1800): return slide(500, top, dur)


def splat(dur=0.45):
    t = np.arange(int(SR * dur)) / SR
    x = lp(r.randn(len(t)), 1800) * np.exp(-t * 10) + np.sin(2 * np.pi * 90 * t) * np.exp(-t * 14) * 0.8
    return norm(x, 0.9)


def crunch(dur=0.6):
    t = np.arange(int(SR * dur)) / SR
    x = bp(r.randn(len(t)) * (r.rand(len(t)) > 0.6), 400, 5000) * np.exp(-t * 6) + np.sin(2 * np.pi * 60 * t) * np.exp(-t * 8)
    return norm(x, 0.9)


def meow(dur=0.5, f0=700):
    t = np.arange(int(SR * dur)) / SR
    f = f0 * (1 + 0.5 * np.sin(np.pi * t / dur))
    x = np.sin(2 * np.pi * np.cumsum(f) / SR)
    x = bp(np.sign(x) * np.abs(x) ** 0.6, 500, 3000)
    return norm(x * env(len(t), 0.04, 0.15), 0.5)


def cough():
    t = np.arange(int(SR * 0.18)) / SR
    return norm(bp(r.randn(len(t)), 300, 1500) * np.exp(-t * 18), 0.5)


def boom(dur=1.0):
    t = np.arange(int(SR * dur)) / SR
    return norm(np.sin(2 * np.pi * (55 - 20 * t) * t) * np.exp(-t * 3) + lp(r.randn(len(t)), 150) * np.exp(-t * 4) * 0.6, 0.9)


def squeal(dur=0.35):
    t = np.arange(int(SR * dur)) / SR
    return norm(np.sin(2 * np.pi * 2600 * t) * env(len(t), 0.05, 0.1), 0.3)


# hook and loop: the lie, the shrink
T.place(shrink(), 0.98, 0.7); T.place(pop(), 0.98, 0.4)
for t in (3.3, 4.05, 4.8): T.place(cough(), t, 0.6)                    # fake cough
T.place(horn(0.4, 300), 5.05, 0.35)                                   # bus
for t in np.arange(7.9, 9.5, 0.25): T.place(pop(), t, 0.12)           # tiny salesmen hopping
T.place(squeal(), 10.9, 0.5)                                          # microphone
T.place(chime(1318, 0.6), 11.86, 0.3)                                 # magnifying glass
T.place(grow(0.45), 15.08, 0.6); T.place(grow(0.5, 2200), 16.55, 0.6)  # truth grows you back
T.place(trombone(392, 370, 0.3), 18.34, 0.4)                          # "Nobody touches"
for t in (24.28, 25.64, 27.06): T.place(shrink(), t, 0.7); T.place(pop(), t, 0.35)   # three lies
T.place(meow(0.45), 28.9, 0.6)                                        # riding the cat
T.place(coo(), 30.6, 0.5); T.place(meow(0.3, 900), 31.0, 0.5)         # cat sees a bird
T.place(flap(), 31.3, 0.6)
T.place(whoosh(1.4, 300, 2500), 31.6, 0.7)                            # sprint
T.place(crunch(), 33.06, 0.9); T.place(splat(), 33.1, 0.6)            # through the pumpkin
T.place(whoosh(0.8, 2000, 500), 33.2, 0.4)                            # Sam flying
T.place(splat(0.6), 34.04, 1.0)                                       # SPLAT
T.place(rumble(1.2), 35.2, 0.4)                                       # crowd grumbles
T.place(chime(2093, 1.0), 39.9, 0.35); T.place(chime(2637, 1.0), 40.05, 0.3)   # halo
T.place(bells(0.3), 42.7, 0.4)                                        # eleven (balloon)
T.place(trombone(220, 165, 0.7), 44.25, 0.45)                         # BANNED
T.place(pop(), 47.9, 0.4)                                             # climbs onto the shoe
T.place(grow(0.5, 2400), 49.95, 0.8); T.place(chime(1568, 0.6), 50.1, 0.3)    # shot up a foot
for i, t in enumerate((51.94, 52.58, 53.06, 53.62, 54.30)): T.place(grow(0.3, 1400 + i * 250), t, 0.55); T.place(pop(), t, 0.3)
for t in (55.48, 56.02, 56.62): T.place(grow(0.3, 1600), t, 0.5)
T.place(boom(1.0), 57.35, 0.8); T.place(boom(1.4), 58.55, 1.0)        # school, clock tower
T.place(chime(1046, 1.4), 61.3, 0.3)
T.place(shrink(), 64.4, 0.7); T.place(pop(), 64.4, 0.35)              # Dev shrinks an inch
T.place(whoosh(0.9, 400, 3500), 65.05, 0.7)                           # loop

# music: channel theme for the bed, tense for the crash and the blame
T.theme(0.0, 13.4, bpm=116, melody=False)
T.theme(13.4, 30.2, bpm=116, gain=0.9)
T.tense(30.2, 34.3, root=45, bpm=150)
T.tense(34.3, 46.6, root=43, bpm=100)
T.theme(46.6, 59.9, bpm=116, gain=1.1)
T.theme(59.9, END, bpm=116, gain=0.8, drums=False)
T.write(D)
