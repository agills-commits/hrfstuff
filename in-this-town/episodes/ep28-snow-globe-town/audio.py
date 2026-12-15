"""Ep 28 Snow Globe Town: sfx.wav + music.wav. Mystery pulse music with the hit at 73.3 (the giant hand). Sfx times match shots.js."""
import os, sys
sys.path.insert(0, os.path.join(os.path.dirname(__file__), '..', '..', 'engine'))
from audiolib import *
import mystery

D = os.path.dirname(os.path.abspath(__file__))
END = 89.0
T = Track(END)
r = np.random.RandomState(28)


def thud(dur=0.5, f=60):
    t = np.arange(int(SR * dur)) / SR
    return norm(lp(r.randn(len(t)), 260) * np.exp(-t * 9) + np.sin(2 * np.pi * f * t) * np.exp(-t * 10), 0.8)


def creak(dur=0.7, f0=180):
    n = int(SR * dur); t = np.arange(n) / SR
    return norm(np.sin(2 * np.pi * (f0 + 60 * np.sin(2 * np.pi * 7 * t)) * t) * np.exp(-t * 3) * (0.6 + 0.4 * np.sin(2 * np.pi * 23 * t)), 0.4)


def glass_tap(f=1900):
    n = int(SR * 0.9); t = np.arange(n) / SR
    return norm((np.sin(2 * np.pi * f * t) + 0.5 * np.sin(2 * np.pi * f * 2.4 * t)) * np.exp(-t * 7), 0.55)


def squeak(dur=0.5):
    n = int(SR * dur); t = np.arange(n) / SR
    return norm(np.sin(2 * np.pi * (1500 + 500 * np.sin(2 * np.pi * 9 * t)) * t) * np.exp(-t * 4) * 0.6 + hp(r.randn(n), 3000) * np.exp(-t * 6) * 0.2, 0.35)


def click():
    n = int(SR * 0.05); t = np.arange(n) / SR
    return norm(hp(r.randn(n), 2500) * np.exp(-t * 90), 0.5)


mystery.pulse(T, 0, END, reveal=73.3)
# the yearly quake
T.place(rumble(2.2), 4.5, 0.6); T.place(thud(0.6, 50), 4.9, 0.7)
T.place(rumble(1.2), 6.0, 0.45)
T.place(whoosh(0.9, 300, 3000), 7.3, 0.4)
for k in range(3): T.place(creak(0.5, 160 + 20 * k), 9.4 + 0.35 * k, 0.35)
T.place(thud(0.3, 90), 10.9, 0.5)
# the wall
T.place(glass_tap(2100), 26.05, 0.5); T.place(glass_tap(1800), 27.6, 0.4); T.place(glass_tap(1950), 28.9, 0.45)
for k in range(3): T.place(chime(1318 + 220 * k, 1.0), 33.15 + 0.6 * k, 0.12)
T.place(whoosh(1.4, 300, 1800), 35.9, 0.25)
T.place(squeak(0.4), 36.3, 0.2)
# darkness
T.place(rumble(2.5), 45.6, 0.35); T.place(click(), 47.0, 0.6)
T.place(click(), 48.2, 0.5)
for k in range(8): T.place(squeak(0.25), 54.5 + k * 0.28, 0.14)
T.place(whoosh(0.8, 200, 4000), 56.9, 0.4)
T.place(chime(1568, 1.6), 57.2, 0.25); T.place(chime(2093, 1.6), 57.35, 0.2)
T.place(click(), 62.35, 0.55)
T.place(whoosh(0.6, 300, 2200), 64.6, 0.2)
# the hand and the lift
T.place(rumble(2.8), 73.3, 0.7); T.place(thud(0.9, 45), 74.9, 0.9); T.place(glass_tap(500), 75.2, 0.55)
T.place(rumble(2.0), 76.3, 0.55)
T.place(whoosh(1.4, 150, 2500), 77.2, 0.55)
for k in range(6): T.place(chime(1046 + 175 * k, 1.8), 82.3 + k * 0.09, 0.16)
T.place(click(), 83.05, 0.5); T.place(chime(2349, 1.5), 83.12, 0.25)
T.place(whoosh(0.6, 300, 3500), END - 0.8, 0.4)
T.music[int(67.8*SR):int(69.3*SR)] *= 0.63
T.write(D)
