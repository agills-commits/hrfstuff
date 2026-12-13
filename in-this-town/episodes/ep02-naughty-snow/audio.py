"""Ep 2 Naughty Snow: sound effects + music bed -> sfx.wav, music.wav (run from repo: python audio.py)."""
import os, sys
sys.path.insert(0, os.path.join(os.path.dirname(__file__), '..', '..', 'engine'))
from audiolib import *

D = os.path.dirname(os.path.abspath(__file__))
T = Track(68.4)
r = np.random.RandomState(5)


def scrape(dur=0.28):
    x = r.randn(int(SR * dur)) * np.linspace(1, 0.2, int(SR * dur))
    return norm(bp(x, 900, 4000), 0.5)


def thud(dur=0.5):
    t = np.arange(int(SR * dur)) / SR
    return norm(lp(r.randn(len(t)), 300) * np.exp(-t * 9) + np.sin(2 * np.pi * 70 * t) * np.exp(-t * 12), 0.8)


for t in np.arange(0.05, 7.6, 1.21): T.place(scrape(), t, 0.55)     # head shovelling
T.place(trombone(220, 196, 0.5), 9.8, 0.35)                          # snowman since Tuesday
T.place(rumble(1.4), 14.3, 0.8)                                       # the whole sky
T.place(bells(0.3), 24.4, 0.5)                                        # igloo
T.place(chime(2093, 0.6), 29.0, 0.25)                                 # elf asks
T.place(pop(), 34.2, 0.6); T.place(pop(), 34.9, 0.6)                  # nose, hat
T.place(whoosh(1.6, 300, 2500), 35.2, 0.9); T.place(rumble(1.2), 35.3, 0.7)   # whole sky falls
T.place(thud(), 38.05, 0.7)                                           # a hill
T.place(horn(0.35, 420), 41.16, 0.8); T.place(horn(0.5, 400), 41.6, 0.8)      # plow honks
for t in np.arange(42.5, 44.2, 0.45): T.place(scrape(0.2), t, 0.5)   # Ruby digs
T.place(chime(1318, 1.0), 45.2, 0.35)                                 # cocoa
for t in np.arange(48.6, 52.0, 0.92): T.place(scrape(), t, 0.55)     # every driveway
T.place(chime(2637, 0.4), 54.6, 0.3)                                  # cookie on the plate
T.place(chime(1568, 1.4), 57.28, 0.45); T.place(chime(2093, 1.4), 57.45, 0.35)  # snow stops
T.place(chime(2349, 1.0), 60.62, 0.35)                                # cocoa counts
T.place(thud(0.3), 63.45, 0.6); T.place(whoosh(0.5, 900, 2600), 63.5, 0.5)    # snowball down the back
T.place(rumble(0.9), 65.0, 0.8); T.place(whoosh(1.0, 2500, 300), 65.0, 0.7)   # snow back on Ruby
T.place(whoosh(0.9, 400, 3500), 67.4, 0.8)                            # loop dive

prog = [[65, 69, 72], [62, 65, 69], [70, 74, 77], [60, 64, 67]]      # F Dm Bb C
mel = [77, 76, 74, 72, 74, 77, 81, 79, 77, 74, 72, 74, 76, 72, 74, 77]
T.groove(0.0, 32.4, prog, mel, bpm=124, bell=True)
T.tense(32.5, 42.3, root=50, bpm=124)
T.groove(42.4, 58.0, prog, mel, bpm=124, gain=0.85, bell=True)
T.groove(58.0, 68.4, prog, mel, bpm=124, gain=1.1, bell=True)
T.write(D)
