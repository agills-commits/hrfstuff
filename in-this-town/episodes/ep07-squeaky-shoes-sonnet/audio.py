"""Ep 7 Squeaky Shoes: sfx.wav + music.wav. Squeak / honk times are read from shots.js (SQT, HONK, HK blocks) so sound always matches the picture."""
import os, sys, re, json
sys.path.insert(0, os.path.join(os.path.dirname(__file__), '..', '..', 'engine'))
from audiolib import *

D = os.path.dirname(os.path.abspath(__file__))
END = 66.5
T = Track(END)
r = np.random.RandomState(7)
src = open(os.path.join(D, 'shots.js')).read()
blk = lambda k: re.search(r'/\*%s\*/(.*?)/\*%s\*/' % (k, k), src, re.S).group(1)
SQT, HONK, HK = json.loads(blk('SQT')), json.loads(blk('HONK')), json.loads(blk('HK'))


def squeak(k=1.0, dur=None):
    """rubber-sole squeak: fast upward chirp with a nasal second harmonic and a little friction noise"""
    dur = dur or (0.13 + 0.07 * min(k, 2.8))
    n = int(SR * dur); t = np.arange(n) / SR
    f0 = 2300 - 280 * min(k, 2.5) + r.randint(-120, 120)
    f = f0 * (1 + 0.55 * (t / dur) ** 0.7) * (1 + 0.02 * np.sin(2 * np.pi * 38 * t))
    ph = np.cumsum(f) / SR * 2 * np.pi
    x = np.sin(ph) + 0.5 * np.sin(2 * ph) + 0.25 * np.sin(3 * ph)
    x += bp(r.randn(n), 3000, 7000) * 0.25
    return norm(x * env(n, 0.006, dur * 0.45), 0.9)


def gasp(dur=0.5):
    n = int(SR * dur); x = bp(r.randn(n), 600, 3200) * np.sin(np.linspace(0, np.pi, n)) ** 1.5
    return norm(x, 0.6)


def honk(f=440, dur=0.22):
    return norm(horn(dur, f) + horn(dur, f * 1.25) * 0.8, 0.7)


def sparkle(m0=84):
    out = np.zeros(int(SR * 0.9))
    for i, m in enumerate([m0, m0 + 4, m0 + 7, m0 + 12]):
        c = chime(note(m), 0.6); j = int(i * 0.07 * SR); out[j:j + len(c)] += c[:len(out) - j]
    return norm(out, 0.5)


def place_sq(t, k, g=1.0):
    if 0 <= t < END: T.place(squeak(k), t, min(1.0, (0.35 + 0.3 * min(k, 2.5)) * g))


for e in SQT:
    if e['w'] == 'crowd':
        for i in range(e['n']): place_sq(e['t'] + i * e['d'], e['k'], 0.55)
    else:
        place_sq(e['t'], e['k'])
for e in HK:
    t = END + e['h'] if e['h'] < 0 else e['h']
    place_sq(t, e['k'])
    if e['h'] >= 0 and e['h'] < 0.2 or False: pass
for h in HONK:
    T.place(honk(440 if h < 60 else 400), h, 0.75)

T.place(whoosh(0.5, 300, 2500), 1.35, 0.35)                 # pull back
T.place(whoosh(0.6, 400, 3500), 3.7, 0.5)                   # pan across the street
T.place(chime(1760, 0.5), 4.4, 0.2)                         # new bakery
T.place(coo(), 7.0, 0.25)                                    # dog loves the neighbour
T.place(sparkle(79), 9.7, 0.25); T.place(bells(0.4), 10.35, 0.4)  # sister's trophy
T.place(trombone(300, 200, 0.7), 10.5, 0.3)                  # grandma loses
T.place(whoosh(0.7, 300, 3000), 16.3, 0.45); T.place(sparkle(88), 16.9, 0.5)  # big tree grows
T.place(gasp(0.6), 18.4, 0.3)
T.place(pop(), 25.9, 0.6); T.place(sparkle(84), 26.0, 0.6)   # golden scooter appears
T.place(gasp(0.6), 41.45, 0.7); T.place(gasp(0.5), 41.6, 0.5)  # street gasps
T.place(whoosh(0.35, 500, 5000), 41.7, 0.8)                  # whip pan
T.place(rumble(1.2), 35.2, 0.3)                              # inside screaming
T.place(whoosh(0.5, 3000, 300), 33.2, 0.3)
T.place(sparkle(86), 58.85, 0.55); T.place(bells(0.5), 58.9, 0.4)  # shoes go quiet
T.place(pop(), 60.7, 0.6); T.place(whoosh(1.2, 300, 3000), 61.5, 0.6)  # hop + zoom
T.place(whoosh(0.5, 3000, 300), 65.9, 0.4); T.place(whoosh(0.9, 400, 3500), 65.6, 0.7)  # loop rise

# music: channel theme, thinner under dialogue-heavy / quiet moments, tense for the silence beats
T.theme(0.0, 18.5, gain=0.9)
T.theme(18.5, 30.1, gain=0.85, melody=False)
T.tense(30.1, 36.8, root=48, bpm=116)
T.theme(36.8, 39.7, gain=0.6, melody=False, drums=False)
T.tense(39.7, 42.7, root=50, bpm=116)
T.theme(42.7, 50.7, gain=0.8, melody=False)
T.theme(50.7, 58.8, gain=0.6, melody=False, drums=False)
T.theme(58.8, END, gain=1.05)
T.write(D)
