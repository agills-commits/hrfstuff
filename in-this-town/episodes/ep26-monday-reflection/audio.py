"""Ep 26 Monday Reflection: sfx.wav + music.wav. Times match the fx t0 values (and bounce contacts) in shots.js."""
import os, sys
sys.path.insert(0, os.path.join(os.path.dirname(__file__), '..', '..', 'engine'))
from audiolib import *

D = os.path.dirname(os.path.abspath(__file__))
END = 56.85
T = Track(END)
r = np.random.RandomState(26)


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


def buzzer(dur=0.45):
    n = int(SR * dur); t = np.arange(n) / SR
    return norm(np.sign(np.sin(2 * np.pi * 150 * t)) * 0.5 * (np.sin(2 * np.pi * 5 * t) > -0.2) * env(n, 0.01, 0.1), 0.5)


def snore(dur=0.8):
    n = int(SR * dur); t = np.arange(n) / SR
    return norm(lp(r.randn(n), 400) * np.sin(np.pi * t / dur) ** 2 * (0.6 + 0.4 * np.sin(2 * np.pi * 30 * t)), 0.4)


def bell(dur=0.9):
    n = int(SR * dur); t = np.arange(n) / SR
    return norm(np.sin(2 * np.pi * 1180 * t) * (0.6 + 0.4 * np.sign(np.sin(2 * np.pi * 14 * t))) * np.exp(-t * 1.2), 0.5)


T.theme(0.0, 34.2, 0.9); T.tense(34.28, 38.48); T.theme(38.48, END - 0.2, 0.9)
# hook and street
T.place(whoosh(0.7, 300, 2500), 0.2, 0.3); T.place(chime(1568, 0.6), 1.0, 0.25)
T.place(whoosh(0.6, 400, 2800), 2.0, 0.3)
# sleeping, doodling, writing
T.place(snore(0.8), 5.5, 0.35); T.place(snore(0.7), 6.1, 0.25)
T.place(scribble(0.5), 6.6, 0.4); T.place(scribble(0.5), 7.2, 0.35)
T.place(scribble(0.4), 8.74, 0.6); T.place(chime(1760, 0.6), 9.8, 0.25)
# perfect reflection, hand up, test
T.place(chime(1568, 0.8), 12.16, 0.35); T.place(bells(0.4), 12.2, 0.3)
T.place(whoosh(0.4, 300, 2500), 13.1, 0.3)
T.place(click(900), 15.3, 0.5); T.place(thud(0.3, 90), 15.3, 0.3); T.place(chime(1760, 0.6), 15.4, 0.3)
for k in range(8): T.place(clap(), 17.3 + k * 0.1, 0.22)
T.place(bells(0.6), 17.3, 0.3)
# swap
T.place(trombone(330, 200, 0.6), 21.0, 0.3)
T.place(whoosh(0.7, 300, 3000), 23.5, 0.35); T.place(chime(1760, 0.7), 23.78, 0.35); T.place(pop(), 23.8, 0.7)
# wrong answers
T.place(buzzer(), 28.62, 0.3); T.place(buzzer(), 30.35, 0.3)
T.place(whoosh(0.4, 3000, 500), 31.4, 0.3); T.place(pop(), 31.4, 0.6)
# alarm
t = 35.05
while t < 38.4:
    T.place(bell(0.18), t, 0.26 if t < 36.9 else 0.16); t += 0.2
# counting
for i in range(6): T.place(pop(), 42.78 + 0.2 * i, 0.5)
T.place(chime(1760, 1.0), 45.3, 0.4); T.place(bells(0.5), 45.3, 0.3)
for k in range(8): T.place(clap(), 45.4 + k * 0.1, 0.22)
# home: tapping foot, envy
for t in (48.4, 48.9, 49.4): T.place(thud(0.1, 140), t, 0.3)
T.place(whoosh(0.6, 200, 1500), 51.0, 0.25); T.place(trombone(400, 150, 0.7), 51.16, 0.35); T.place(pop(), 51.16, 0.6)
T.place(thud(0.3, 90), 54.8, 0.3); T.place(chime(1760, 0.6), 55.15, 0.3)
T.place(whoosh(0.6, 3000, 300), 56.15, 0.3)
T.write(D)
