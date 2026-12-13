"""Ep 3 Honest Shadows: sound effects + music bed -> sfx.wav, music.wav (run from repo: python episodes/ep03-honest-shadows/audio.py)."""
import os, sys
sys.path.insert(0, os.path.join(os.path.dirname(__file__), '..', '..', 'engine'))
from audiolib import *

D = os.path.dirname(os.path.abspath(__file__))
T = Track(68.1)
r = np.random.RandomState(3)


def thud(dur=0.4):
    t = np.arange(int(SR * dur)) / SR
    return norm(lp(r.randn(len(t)), 300) * np.exp(-t * 10) + np.sin(2 * np.pi * 75 * t) * np.exp(-t * 14), 0.8)


def bleep(f=880, dur=0.09):
    t = np.arange(int(SR * dur)) / SR
    return norm(np.sign(np.sin(2 * np.pi * f * t)) * env(len(t), 0.003, 0.03), 0.4)


def scratch(dur=0.45):
    t = np.arange(int(SR * dur)) / SR
    f = 600 + 900 * np.sin(2 * np.pi * 3.2 * t)
    x = r.randn(len(t)) * (0.5 + 0.5 * np.sin(np.cumsum(2 * np.pi * f / SR)))
    return norm(bp(x, 500, 3500) * env(len(t), 0.01, 0.08), 0.6)


def scramble(dur=0.5):
    x = r.randn(int(SR * dur)) * np.abs(np.sin(np.linspace(0, 9 * np.pi, int(SR * dur))))
    return norm(bp(x, 700, 3000), 0.45)


# --- sound effects ---
T.place(scramble(), 0.45, 0.4); T.place(whoosh(0.6, 400, 2200), 0.9, 0.5)      # hook: shadow climbs out
T.place(thud(0.3), 2.2, 0.4)                                                   # fist shake
T.place(scramble(0.7), 6.2, 0.45); T.place(whoosh(0.7, 500, 2600), 6.75, 0.6)  # DJ shadow out the window
T.place(burp(0.5, 80), 10.85, 0.6)                                             # fruitcake gag
T.place(horn(0.25, 300), 12.9, 0.25)                                           # door creak-ish honk
T.place(pop(), 14.25, 0.7); T.place(pop(), 14.35, 0.5)                         # shadows jump early
T.place(trombone(233, 196, 0.6), 15.5, 0.35)                                   # guests late
T.place(whoosh(0.7, 900, 2800), 16.8, 0.6)                                     # date shadow runs off
T.place(rumble(1.3), 19.4, 0.7)                                                # cloud rolls in
T.place(chime(1568, 1.2), 21.3, 0.3)                                           # cloudy cheer
T.place(bells(0.35), 24.8, 0.5); T.place(chime(2093, 0.8), 24.82, 0.3)         # NO DISCO BALLS. EVER.
T.place(pop(), 29.4, 0.4); T.place(chime(2637, 1.0), 29.65, 0.35)              # step out, heart
T.place(whoosh(0.4, 2500, 600), 30.4, 0.4)                                     # back in the shade
T.place(horn(0.4, 1800), 31.5, 0.25)                                           # coach whistle
T.place(whoosh(0.8, 300, 2400), 33.35, 0.6); T.place(pop(), 34.0, 0.6)         # disco ball drops
T.place(chime(2349, 1.6), 34.8, 0.45); T.place(chime(3136, 1.4), 35.0, 0.3)    # a thousand lights
T.place(chime(1760, 0.6), 39.6, 0.3)                                           # Theo says hi
for i, t in enumerate(np.arange(40.3, 42.7, 0.34)): T.place(bleep(660 + 220 * (i % 3)), t, 0.35)   # robot
for t in (42.75, 43.2, 43.6): T.place(whoosh(0.4, 600, 2600), t, 0.45)         # cartwheels
T.place(pop(), 44.5, 0.7); T.place(chime(2637, 1.0), 44.52, 0.35)              # giant heart
for t in np.arange(46.9, 49.1, 1.0): T.place(clap(), t, 0.7)                   # slow clap
T.place(trombone(196, 147, 0.9), 49.7, 0.4)                                    # melt
T.place(pop(), 52.6, 0.5)                                                      # shadows reveal behind table
T.place(pop(), 56.1, 0.6); T.place(chime(2093, 1.0), 56.12, 0.35)              # Theo's heart
T.place(whoosh(0.6, 400, 2800), 59.1, 0.55)                                    # lift and flip
for t in (61.75, 62.25, 62.75, 63.25): T.place(thud(0.3), t, 0.45)             # the worm
T.place(scratch(), 66.36, 0.7)                                                 # covers its eyes
T.place(whoosh(0.9, 400, 3500), 67.4, 0.8)                                     # loop

# --- music bed: channel theme, tense() for suspense ---
T.theme(0.0, 22.73, gain=0.9, melody=False)                 # dense narration
T.theme(22.73, 28.19, gain=0.85, drums=False)               # the rule, June intro
T.theme(28.19, 31.0, gain=0.7, drums=False, melody=False)   # quiet crush confession
T.theme(31.0, 33.3, gain=0.9, melody=False)
T.tense(33.3, 34.7, root=45, bpm=116)                       # the ball drops
T.theme(34.7, 49.22, gain=1.05, transpose=2)                # the dance
T.tense(49.22, 54.01, root=47, bpm=116)                     # melting, hiding
T.theme(54.01, 60.0, gain=0.85, drums=False)                # Theo's heart, couple sway
T.theme(60.0, 63.39, gain=0.9, melody=False)                # principal
T.theme(63.39, 68.1, gain=1.05)                             # twist + loop
T.write(D)
