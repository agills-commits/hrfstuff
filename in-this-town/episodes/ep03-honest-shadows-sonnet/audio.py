"""Ep 3 Honest Shadows (Sonnet remake): sfx synced to the fx.js t0 times in shots.js -> sfx.wav, music.wav."""
import os, sys
sys.path.insert(0, os.path.join(os.path.dirname(__file__), '..', '..', 'engine'))
from audiolib import *

D = os.path.dirname(os.path.abspath(__file__))
T = Track(67.8)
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


# --- sound effects (each time = the t0 of an fx.js effect in shots.js) ---
T.place(scramble(), 0.3, 0.4); T.place(whoosh(0.6, 400, 2200), 0.72, 0.5)      # hook: shadow scrambles up, WHOOSH! pop 0.75
T.place(thud(0.3), 2.25, 0.45); T.place(bleep(300, 0.18), 2.25, 0.25)          # GRRR! fist shake
T.place(scramble(0.7), 6.1, 0.45); T.place(whoosh(0.7, 500, 2600), 6.74, 0.6)  # DJ shadow out the window (WHOOSH! 6.76)
T.place(chime(2349, 0.9), 6.78, 0.25)
T.place(burp(0.5, 80), 10.85, 0.4); T.place(pop(), 11.05, 0.5)                 # fruitcake gag (BLEH! 10.85), splat 11.05
T.place(horn(0.25, 300), 12.9, 0.25)                                           # door creak-ish honk
T.place(pop(), 14.3, 0.8); T.place(pop(), 14.38, 0.5); T.place(chime(1760, 0.6), 14.36, 0.3)   # BOING! shadows jump early
T.place(trombone(233, 196, 0.6), 15.5, 0.35); T.place(chime(2093, 0.9), 15.56, 0.3)           # guests late, TA-DA!
T.place(whoosh(0.7, 900, 2800), 16.78, 0.6)                                    # ZOOM! date shadow runs off
T.place(rumble(1.3), 19.4, 0.7)                                                # cloud rolls in
T.place(pop(), 20.75, 0.6); T.place(whoosh(0.5, 1800, 400), 20.76, 0.3)        # POOF! shadows fade
T.place(chime(1568, 1.2), 21.9, 0.3)                                           # YAY! cheer
T.place(bells(0.35), 24.8, 0.5); T.place(chime(2093, 0.8), 24.82, 0.3)         # NO DISCO BALLS. EVER. rings + sparkles
T.place(chime(2637, 0.7), 27.35, 0.2)                                          # June's sigh, sparkle at Theo
T.place(pop(), 29.65, 0.5); T.place(chime(2637, 1.0), 29.68, 0.35)            # step out, heart appears
T.place(whoosh(0.4, 2500, 600), 30.4, 0.4)                                     # back in the shade
T.place(horn(0.4, 1800), 31.5, 0.3)                                            # TWEET! coach whistle
T.place(whoosh(0.8, 300, 2400), 33.3, 0.6); T.place(pop(), 34.0, 0.7); T.place(chime(3136, 1.2), 34.02, 0.4)   # ball drops, flash
T.place(chime(2349, 1.6), 34.85, 0.45)                                         # a thousand lights
T.place(chime(3136, 1.0), 35.5, 0.25); T.place(chime(2637, 1.0), 36.0, 0.25)
T.place(chime(1760, 0.6), 39.6, 0.3)                                           # Theo says hi
for t in (40.3, 40.98, 41.66): T.place(bleep(880, 0.12), t, 0.5)               # BEEP! robot pops
for i, t in enumerate(np.arange(40.3, 42.7, 0.34)): T.place(bleep(660 + 220 * (i % 3)), t, 0.3)   # robot
for t in (42.75, 43.2, 43.6): T.place(whoosh(0.4, 600, 2600), t, 0.45)         # cartwheels (WHEE! 42.8)
T.place(pop(), 44.5, 0.8); T.place(chime(2637, 1.2), 44.52, 0.4); T.place(chime(3136, 1.2), 44.6, 0.3)   # giant heart
for t in (46.9, 47.9, 48.9): T.place(clap(), t, 0.75)                          # slow clap (CLAP. pops)
T.place(trombone(196, 147, 0.9), 49.7, 0.4); T.place(pop(), 49.95, 0.35)       # melt (SPLORP)
T.place(pop(), 52.65, 0.6); T.place(chime(2093, 0.9), 52.7, 0.35)              # POP! shadows reveal behind table
T.place(pop(), 56.15, 0.7); T.place(chime(2093, 1.0), 56.17, 0.4); T.place(chime(2637, 1.0), 56.25, 0.3)   # Theo's heart
T.place(whoosh(0.6, 400, 2800), 59.1, 0.55); T.place(chime(2349, 0.8), 59.4, 0.25); T.place(thud(0.3), 59.85, 0.35)   # lift and flip
for t in (61.75, 62.1, 62.5, 62.9): T.place(thud(0.3), t, 0.45)                # the worm (SQUIRM!)
T.place(chime(2637, 0.6), 64.85, 0.2)                                          # Theo's compliment sparkle
T.place(scratch(), 66.36, 0.7); T.place(chime(3136, 0.6), 66.4, 0.2)           # EEK! shadow covers its eyes
T.place(whoosh(0.9, 400, 3500), 67.0, 0.8)                                     # loop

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
T.theme(63.39, 67.8, gain=1.05)                             # twist + loop
T.write(D)
