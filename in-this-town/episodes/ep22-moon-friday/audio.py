"""Ep 22 Moon Friday: sfx.wav + music.wav. Times match the fx t0 values (and bounce contacts) in shots.js."""
import os, sys
sys.path.insert(0, os.path.join(os.path.dirname(__file__), '..', '..', 'engine'))
from audiolib import *

D = os.path.dirname(os.path.abspath(__file__))
END = 59.46
T = Track(END)
r = np.random.RandomState(22)


def thud(dur=0.4, f=70):
    t = np.arange(int(SR * dur)) / SR
    return norm(lp(r.randn(len(t)), 300) * np.exp(-t * 10) + np.sin(2 * np.pi * f * t) * np.exp(-t * 12), 0.8)


def boing(f0=330, dur=0.5):
    n = int(SR * dur); t = np.arange(n) / SR
    f = f0 * (1 + 0.55 * np.exp(-t * 9) * np.sin(2 * np.pi * 9 * t) + 0.5 * np.exp(-t * 6))
    return norm(np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 6), 0.7)


def click(f=2600):
    n = int(SR * 0.05); t = np.arange(n) / SR
    return norm(np.sin(2 * np.pi * f * t) * np.exp(-t * 90) + hp(r.randn(n), 3000) * np.exp(-t * 120) * 0.5, 0.6)


def crack():
    n = int(SR * 0.7); t = np.arange(n) / SR
    return norm(hp(r.randn(n), 800) * np.exp(-t * 30) + lp(r.randn(n), 200) * np.exp(-t * 6) * 0.8 + np.sin(2 * np.pi * 55 * t) * np.exp(-t * 9), 0.95)


def clatter(dur=0.8):
    n = int(SR * dur); t = np.arange(n) / SR; x = np.zeros(n)
    for k in range(18):
        i = int(r.rand() * n * 0.8); m = min(n - i, int(SR * 0.08)); tt = np.arange(m) / SR
        x[i:i + m] += np.sin(2 * np.pi * (700 + r.rand() * 900) * tt) * np.exp(-tt * 45) * (0.5 + 0.5 * r.rand())
    return norm(x + hp(r.randn(n), 1200) * np.exp(-t * 5) * 0.3, 0.7)


def grunt(dur=0.4, f=110):
    n = int(SR * dur); t = np.arange(n) / SR
    return norm((np.sign(np.sin(2 * np.pi * f * t * (1 - 0.2 * t))) * 0.4 + lp(r.randn(n), 600) * 0.4) * np.sin(np.linspace(0, np.pi, n)) ** 0.7, 0.55)


def sing(m, dur=0.5):
    n = int(SR * dur); t = np.arange(n) / SR; f = 440 * 2 ** ((m - 69) / 12) * (1 + 0.012 * np.sin(2 * np.pi * 6 * t))
    ph = 2 * np.pi * np.cumsum(f) / SR
    return norm((np.sin(ph) + 0.5 * np.sin(2 * ph) + 0.25 * np.sin(3 * ph)) * env(n, 0.05, 0.2), 0.5)


def laugh(dur=0.7):
    n = int(SR * dur); t = np.arange(n) / SR; x = np.zeros(n)
    for k in range(5):
        i = int(k * 0.12 * SR); m = int(SR * 0.09); tt = np.arange(m) / SR
        x[i:i + m] += np.sin(2 * np.pi * (520 - k * 30) * tt) * np.sin(np.linspace(0, np.pi, m))
    return norm(x, 0.5)


def chirp(dur=0.12):
    n = int(SR * dur); t = np.arange(n) / SR
    return norm(np.sin(2 * np.pi * (3000 + 1500 * np.sin(2 * np.pi * 18 * t)) * t) * np.sin(np.linspace(0, np.pi, n)), 0.3)


def rustle(dur=0.8):
    n = int(SR * dur); return norm(hp(r.randn(n), 3000) * np.sin(np.linspace(0, np.pi, n)) * (0.5 + 0.5 * np.sign(np.sin(np.linspace(0, 60, n)))), 0.25)


def powerdown(dur=0.6):
    n = int(SR * dur); t = np.arange(n) / SR
    return norm(np.sin(2 * np.pi * np.cumsum(900 * np.exp(-t * 5)) / SR) * np.exp(-t * 3), 0.5)


def scribble(dur=0.4):
    n = int(SR * dur); t = np.arange(n) / SR
    return norm(bp(r.randn(n), 2500, 6000) * (0.5 + 0.5 * np.sin(2 * np.pi * 9 * t)), 0.35)


def patter(t0, dur, rate=11, g=0.3):
    t = t0
    while t < t0 + dur:
        T.place(thud(0.08, 160 + r.randint(-30, 30)), t, g * (0.6 + 0.4 * r.rand())); t += 1 / rate


def bounces(t0, P, t_end, g=0.5, f=300):
    t = t0
    while t < t_end:
        T.place(boing(f, 0.35), t, g); t += P


# ---- hook: moon bouncing after Ava (contacts at 0.2, 0.82, 1.44) ----
patter(0.0, 1.5, 14, 0.22)
for t in (0.2, 0.82, 1.44): T.place(boing(280, 0.4), t, 0.5)
# ---- the moon drops into the plaza ----
T.place(whoosh(0.95, 3500, 300), 1.5, 0.3); T.place(boing(240, 0.7), 2.45, 0.5); T.place(thud(0.5, 60), 2.45, 0.55); T.place(boing(300, 0.4), 3.3, 0.45); T.place(boing(340, 0.3), 3.85, 0.3)
for k in range(5): T.place(clap(), 2.7 + k * 0.12, 0.22)
# ---- fetch: bounces at 3.9, 4.6, 5.3, barks at 4.7 ----
for t in (3.9, 4.6): T.place(boing(300, 0.35), t, 0.45)
patter(3.8, 1.5, 17, 0.18)
T.place(horn(0.25, 330), 4.7, 0.35); T.place(horn(0.25, 380), 4.95, 0.3)
# ---- bowling ----
T.place(rumble(0.6), 5.38, 0.35); T.place(crack(), 5.95, 0.5); T.place(clatter(0.9), 5.97, 0.7)
T.place(bells(0.5), 6.5, 0.35); T.place(chime(1568, 0.8), 6.55, 0.3)
# ---- checkers ----
T.place(click(900), 8.0, 0.8); T.place(clap(), 8.1, 0.3); T.place(chime(1760, 0.5), 8.4, 0.3)
for t in (7.3, 8.3): T.place(boing(320, 0.3), t, 0.3)
# ---- Ava and tag ----
for t in (9.3, 10.3): T.place(boing(320, 0.3), t, 0.3)
T.place(pop(), 10.95, 0.8); patter(11.0, 1.1, 13, 0.25)
patter(12.1, 2.2, 13, 0.25); T.place(thud(0.35, 80), 13.7, 0.7); T.place(horn(0.25, 300), 13.72, 0.3)
T.place(chime(1760, 0.6), 16.05, 0.35); T.place(bells(0.6), 16.05, 0.3)
# ---- down the hill and through town ----
T.place(whoosh(0.8, 300, 3000), 16.15, 0.55); T.place(rumble(1.2), 16.35, 0.3)
for t in (17.6, 18.3, 19.0, 19.7): T.place(boing(270, 0.45), t, 0.55)
patter(17.6, 2.2, 13, 0.25)
patter(19.8, 3.5, 13, 0.25)
for t in (19.8, 20.5, 21.2, 21.9, 22.6): T.place(boing(300, 0.3), t, 0.25)
for k in range(4): T.place(thud(0.15, 110), 22.5 + k * 0.2, 0.4)
T.place(whoosh(0.9, 300, 3500), 23.5, 0.5); T.place(whoosh(0.7, 3000, 400), 24.5, 0.45); patter(23.4, 2.6, 15, 0.25)
for k in range(10): T.place(clap(), 26.0 + k * 0.15, 0.3); T.place(clap(), 27.0 + k * 0.17, 0.25)
T.place(scribble(0.35), 28.1, 0.5); T.place(scribble(0.3), 28.45, 0.5); T.place(chime(1568, 0.6), 28.8, 0.3)
patter(29.3, 2.5, 15, 0.25)
for t in (29.6, 30.1, 30.6, 31.1): T.place(whoosh(0.35, 500, 3500), t, 0.35)
T.place(whoosh(0.45, 300, 2500), 31.55, 0.5)
# ---- the crack, then quiet ----
T.place(crack(), 32.0, 0.95); T.place(thud(0.7, 50), 32.0, 0.8)
T.place(rustle(1.0), 32.5, 0.5); T.place(rustle(0.8), 33.2, 0.3)
for t in (32.6, 33.1, 33.4): T.place(chirp(0.12), t, 0.3)
# ---- dark ----
T.place(powerdown(0.7), 36.9, 0.55); T.place(click(), 37.1, 0.9)
for t in (38.0, 38.18, 38.3, 38.42, 38.5, 38.55): T.place(click(2200), t, 0.8)
T.place(grunt(0.4, 110), 39.6, 0.35); T.place(grunt(0.35, 130), 39.9, 0.3); T.place(grunt(0.4, 120), 40.5, 0.6); T.place(rumble(0.7), 40.3, 0.35)
for k, m in enumerate([67, 71, 74, 72, 69, 67]): T.place(sing(m, 0.38), 41.0 + k * 0.2, 0.35)
T.place(trombone(300, 190, 0.8), 42.7, 0.3)
T.place(chime(1760, 0.8), 44.26, 0.5); T.place(bells(0.5), 44.3, 0.4)
for k in range(9): T.place(click(1200), 45.1 + k * 0.13, 0.5)
T.place(bells(0.4, 2000), 46.35, 0.7); T.place(boing(380, 0.3), 46.38, 0.4)
T.place(whoosh(0.75, 200, 2500), 47.5, 0.35)
# ---- free ----
T.place(pop(), 48.12, 0.8); T.place(whoosh(0.8, 300, 3500), 48.3, 0.3); T.place(chime(1760, 1.0), 48.3, 0.3); T.place(chime(2349, 1.0), 48.45, 0.25)
T.place(laugh(0.8), 49.2, 0.55); T.place(boing(300, 0.4), 49.2, 0.6)
patter(49.4, 1.5, 17, 0.25); T.place(whoosh(0.8, 300, 3500), 49.5, 0.4)
T.place(thud(0.5, 65), 51.14, 0.5); T.place(boing(200, 0.5), 51.14, 0.35); T.place(trombone(260, 170, 0.7), 51.4, 0.35)
# ---- Saturday morning ----
for t in (52.1, 52.35, 52.6, 52.95, 53.25): T.place(chirp(0.14), t, 0.4)
T.place(bells(0.9, 2400), 53.3, 0.45); T.place(chime(1568, 1.2), 53.5, 0.35); T.place(chime(2093, 1.2), 53.85, 0.4)
T.place(chime(2349, 0.8), 55.2, 0.4); T.place(bells(0.5), 57.98, 0.5)
T.place(whoosh(0.7, 300, 4000), 58.2, 0.6); T.place(whoosh(0.7, 400, 3500), 58.8, 0.6)
# ---- music: the channel theme, tense only for the stuck-and-dark stretch ----
T.theme(0.0, 31.95, gain=0.9)
T.tense(33.75, 43.7, root=45, bpm=112)
T.theme(43.7, 48.2, gain=0.75, melody=False)
T.theme(48.2, END, gain=1.0)
T.write(D)
