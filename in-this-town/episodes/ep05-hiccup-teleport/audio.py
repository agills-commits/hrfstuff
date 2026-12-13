"""Ep 5 Hiccup Teleport: sound effects + music bed -> sfx.wav, music.wav (run from repo: python audio.py)."""
import os, sys
sys.path.insert(0, os.path.join(os.path.dirname(__file__), '..', '..', 'engine'))
from audiolib import *

D = os.path.dirname(os.path.abspath(__file__))
END = 68.6
T = Track(END)
r = np.random.RandomState(5)


def hic(f=700):
    """A cartoon hiccup: a quick rising vocal chirp with a breathy click."""
    n = int(SR * 0.14); t = np.arange(n) / SR
    fr = f * (1 + 0.6 * t / t[-1])
    x = np.sin(2 * np.pi * np.cumsum(fr) / SR) + 0.4 * np.sin(4 * np.pi * np.cumsum(fr) / SR)
    x = x * np.exp(-t * 18) + bp(r.randn(n), 1500, 5000) * np.exp(-t * 60) * 0.6
    return norm(x, 0.8)


def zap():
    """Teleport: pop + upward sparkle."""
    p = pop(); s = whoosh(0.35, 800, 6000) * 0.5
    out = np.zeros(int(SR * 0.6)); out[:len(p)] += p; out[:len(s)] += s
    c = chime(2637, 0.4) * 0.35; out[int(0.03 * SR):int(0.03 * SR) + len(c)] += c[:len(out) - int(0.03 * SR)]
    return norm(out, 0.85)


def thud(dur=0.3):
    t = np.arange(int(SR * dur)) / SR
    return norm(lp(r.randn(len(t)), 300) * np.exp(-t * 14) + np.sin(2 * np.pi * 80 * t) * np.exp(-t * 16), 0.7)


def buzz(dur=0.5):
    t = np.arange(int(SR * dur)) / SR
    ph = (t * 118) % 1
    return norm(lp(2 * ph - 1, 2500) * (0.7 + 0.3 * np.sin(2 * np.pi * 30 * t)) * env(len(t), 0.02, 0.05), 0.4)


def splash(dur=0.7):
    t = np.arange(int(SR * dur)) / SR
    return norm(bp(r.randn(len(t)), 600, 6000) * np.exp(-t * 6) * (1 + 0.5 * np.sin(2 * np.pi * 13 * t)), 0.7)


def glug(n=3):
    out = np.zeros(int(SR * 0.22 * n))
    for k in range(n):
        t = np.arange(int(SR * 0.15)) / SR
        x = np.sin(2 * np.pi * (220 - 400 * t) * t) * np.exp(-t * 20)
        i = int(k * 0.22 * SR); out[i:i + len(x)] += x
    return norm(lp(out, 1200), 0.6)


def growl(dur=0.6):
    t = np.arange(int(SR * dur)) / SR
    x = lp(r.randn(len(t)), 400) * (0.6 + 0.4 * np.sin(2 * np.pi * 28 * t)) + 0.5 * np.sin(2 * np.pi * 90 * t)
    return norm(x * env(len(t), 0.03, 0.2), 0.7)


def H(t, g=0.75): T.place(hic(680 + r.rand() * 120), t, g)    # hiccup
def Z(t, g=0.7): T.place(zap(), t, g)                           # pop (vanish or arrival)


# hook: clippers, hic, pop, pop
T.place(buzz(0.45), 0.0, 0.6); H(0.13); Z(0.45); Z(0.85); T.place(thud(), 1.15, 0.5)
for tp in (1.75, 2.2, 2.6): Z(tp, 0.45); Z(tp + 0.16, 0.35)       # town pops
T.place(buzz(0.4), 3.8, 0.35)                                      # barber, clippers on nothing
T.place(trombone(260, 200, 0.45), 7.2, 0.3)                        # stranger walks in
T.place(bells(0.4), 8.3, 0.35)                                     # wedding
T.place(glug(2), 10.05, 0.5); H(10.26); Z(10.58); Z(11.0); T.place(chime(2093, 0.8), 11.3, 0.25)   # groom to the tower
H(14.2); Z(14.52); Z(14.64)                                        # lamp man, scared home
T.place(growl(0.6), 16.55, 0.6); Z(17.14)                          # gorilla mailman
H(21.18); Z(21.5)                                                  # laughing gives you hiccups
T.place(chime(1568, 1.0), 25.3, 0.3)                               # holiday dinner
T.place(whoosh(0.4, 300, 900), 29.95, 0.3)              # Grandpa's chair
T.place(fizz(0.6), 35.06, 0.6); T.place(whoosh(0.4, 600, 3000), 35.06, 0.5)   # milk out of the nose
H(38.41); Z(38.73); Z(38.96); T.place(splash(), 39.15, 0.6)        # Mom -> fountain
H(40.73); Z(41.05); Z(41.26)                                       # Dad -> principal's office
H(42.98); Z(43.30); Z(43.55)                                       # Ray -> moon
T.place(glug(3), 48.45, 0.6); H(49.28); Z(49.6)                    # Nia chugs
Z(49.69); H(50.26); Z(50.58); Z(50.62); H(51.48); Z(51.8); Z(51.92)   # bathroom, different bathroom, Mom
Z(53.14); Z(53.45); Z(54.1); Z(54.72); Z(54.98)                    # Mom, Dad home
Z(55.73); T.place(whoosh(0.8, 200, 900), 57.0, 0.4)                # moon
Z(59.72, 0.8); Z(59.99, 0.8)                                       # both home
T.place(chime(2349, 1.0), 60.8, 0.3)                               # hug
H(66.13); Z(66.45); Z(66.58)                                       # Hic. Hi again
T.place(whoosh(0.8, 400, 3500), 67.85, 0.7)                        # loop

# music: channel theme, a held-breath tense patch for "nobody wanted to laugh"
T.theme(0.0, 32.9, gain=0.9, melody=False)
T.tense(32.9, 36.86, root=48, bpm=116)
T.theme(36.86, 55.69, gain=1.0)
T.theme(55.69, 59.35, gain=0.8, drums=False, transpose=-3)
T.theme(59.35, END, gain=1.05)
T.write(D)
