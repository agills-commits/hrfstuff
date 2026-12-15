"""Ep 32 The Lake Door: sfx.wav + music.wav. Times match the fx t0 values in shots.js; the music hit lands on 'I'm hers.' (79.4)."""
import os, sys
sys.path.insert(0, os.path.join(os.path.dirname(__file__), '..', '..', 'engine'))
from audiolib import *
import mystery

D = os.path.dirname(os.path.abspath(__file__))
END = 81.1
T = Track(END)
r = np.random.RandomState(32)


def splash(dur=0.7, g=0.8):
    n = int(SR * dur); t = np.arange(n) / SR
    x = bp(r.randn(n), 500, 5000) * np.exp(-t * 7) + lp(r.randn(n), 400) * np.exp(-t * 10) * 0.8
    for k in range(10):
        i = int(r.rand() * n * 0.5); m = min(n - i, int(SR * 0.06)); tt = np.arange(m) / SR
        x[i:i + m] += np.sin(2 * np.pi * (900 + r.rand() * 1200) * tt) * np.exp(-tt * 60) * 0.35
    return norm(x, g)


def knock():
    n = int(SR * 0.3); t = np.arange(n) / SR
    return norm((np.sin(2 * np.pi * 95 * t) + 0.5 * np.sin(2 * np.pi * 190 * t)) * np.exp(-t * 16) + lp(r.randn(n), 900) * np.exp(-t * 40) * 0.5, 0.9)


def groan(dur=1.6):
    n = int(SR * dur); t = np.arange(n) / SR
    f = 70 + 40 * t / dur + 6 * np.sin(2 * np.pi * 7 * t)
    x = np.sin(2 * np.pi * np.cumsum(f) / SR) + 0.4 * np.sin(2 * np.pi * np.cumsum(f * 2.01) / SR)
    return norm((x + lp(r.randn(n), 300) * 0.5) * env(n, 0.2, 0.5), 0.8)


def hum(dur, f=220):
    n = int(SR * dur); t = np.arange(n) / SR
    x = np.sin(2 * np.pi * f * t) + 0.5 * np.sin(2 * np.pi * f * 1.5 * t + 1) + 0.3 * np.sin(2 * np.pi * f * 2.0 * t)
    x *= 0.7 + 0.3 * np.sin(2 * np.pi * 3 * t)
    return norm(x * env(n, 0.8, 0.8), 0.5)


def drip():
    n = int(SR * 0.12); t = np.arange(n) / SR
    return norm(np.sin(2 * np.pi * (1500 + 900 * t / 0.12) * t) * np.exp(-t * 35), 0.4)


# music: eerie pulse, hit on the reveal line
mystery.pulse(T, 0.0, END, reveal=79.4)
# gentle water drips through the day lake scenes, wooden dock steps
for tt in (1.2, 4.1, 9.0, 13.6, 18.4, 26.0, 36.5, 69.3, 70.4, 71.8): T.place(drip(), tt, 0.3)
# the midnight glow rising, the door warm hum
T.place(hum(3.6, 196), 21.2, 0.45); T.place(chime(1318, 2.0), 21.8, 0.35); T.place(chime(1760, 2.0), 23.1, 0.3)
T.place(hum(2.6, 233), 44.0, 0.4)
# swimming splashes past the rope
for tt in (14.6, 15.2, 15.8, 41.0, 41.6, 42.2, 42.8, 43.3): T.place(splash(0.3, 0.5), tt, 0.35)
# knocks on the door (fx pops at 47.95, 48.55, 49.1)
for tt in (47.95, 48.55, 49.1): T.place(knock(), tt, 0.9)
# the door opens up
T.place(groan(1.7), 54.0, 0.85); T.place(rumble(1.8), 54.0, 0.5); T.place(whoosh(0.5, 300, 4000), 55.0, 0.5)
# falling through the sky, then the splash
T.place(whoosh(2.6, 150, 3500), 55.6, 0.5); T.place(whoosh(1.0, 400, 5000), 57.2, 0.35)
T.place(splash(0.9, 0.9), 58.38, 0.8); T.place(splash(0.7, 0.8), 58.42, 0.6)
# the wave
T.place(chime(1568, 1.2), 74.9, 0.25)
# loop tail: the reveal hit is the music; a whoosh into the hook
T.place(whoosh(0.5, 300, 4000), 80.3, 0.45)
T.write(D)
