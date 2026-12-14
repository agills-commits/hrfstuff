"""Ep 20 Sock Army: sfx.wav + music.wav. Squish / crash / hop times are read from the SFX block in shots.js so sound always matches the picture."""
import os, sys, re, json
sys.path.insert(0, os.path.join(os.path.dirname(__file__), '..', '..', 'engine'))
from audiolib import *

D = os.path.dirname(os.path.abspath(__file__))
END = 58.26
T = Track(END)
r = np.random.RandomState(20)
src = open(os.path.join(D, 'shots.js')).read()
SFX = json.loads(re.search(r'/\*SFX\*/(.*?)/\*SFX\*/', src, re.S).group(1))


def squish(dur=0.35):
    """wet squelch: low noise burst with a falling resonance"""
    n = int(SR * dur); t = np.arange(n) / SR
    f = 320 * np.exp(-t * 7) + 90
    ph = np.cumsum(f) / SR * 2 * np.pi
    x = np.sin(ph) * 0.7 + lp(r.randn(n), 700) * 0.9 * (0.5 + 0.5 * np.sin(2 * np.pi * 26 * t))
    return norm(x * env(n, 0.01, dur * 0.6), 0.8)


def pat(f=1800):
    n = int(SR * 0.04); t = np.arange(n) / SR
    return norm(bp(r.randn(n), f * 0.6, f * 1.4) * np.exp(-t * 90), 0.5)


def crash(dur=0.7):
    n = int(SR * dur); t = np.arange(n) / SR
    x = (bp(r.randn(n), 300, 5000) * np.exp(-t * 6) + np.sin(2 * np.pi * 120 * t) * np.exp(-t * 14) * 0.7)
    x += sum(np.sin(2 * np.pi * f * t) * np.exp(-t * 18) * 0.15 for f in (880, 1320, 1760))
    return norm(x, 0.85)


def crunch():
    n = int(SR * 0.09); t = np.arange(n) / SR
    return norm(hp(r.randn(n), 1500) * np.exp(-t * 45) + lp(r.randn(n), 400) * np.exp(-t * 30), 0.55)


def meow(dur=0.55):
    n = int(SR * dur); t = np.arange(n) / SR
    f = 520 + 380 * np.sin(np.pi * np.minimum(1, t / dur)) ** 0.8
    ph = np.cumsum(f) / SR * 2 * np.pi
    x = (np.sin(ph) + 0.5 * np.sin(2 * ph) + 0.3 * np.sin(3 * ph)) * (0.7 + 0.3 * np.sin(2 * np.pi * 7 * t))
    return norm(x * env(n, 0.05, dur * 0.5), 0.6)


def boing(f0=300, dur=0.4):
    n = int(SR * dur); t = np.arange(n) / SR
    f = f0 * (1 + 0.9 * np.sin(2 * np.pi * 3.2 * t) * np.exp(-t * 6))
    ph = np.cumsum(f) / SR * 2 * np.pi
    return norm(np.sin(ph) * np.exp(-t * 6), 0.6)


def blup(dur=0.18):
    n = int(SR * dur); t = np.arange(n) / SR
    f = 700 * np.exp(-t * 14) + 200
    return norm(np.sin(np.cumsum(f) / SR * 2 * np.pi) * np.exp(-t * 18), 0.6)


def tick():
    n = int(SR * 0.03); t = np.arange(n) / SR
    return norm(bp(r.randn(n), 2500, 6000) * np.exp(-t * 120), 0.4)


def sparkle(m0=84):
    out = np.zeros(int(SR * 0.9))
    for i, m in enumerate([m0, m0 + 4, m0 + 7, m0 + 12]):
        c = chime(note(m), 0.6); j = int(i * 0.07 * SR); out[j:j + len(c)] += c[:len(out) - j]
    return norm(out, 0.5)


def steps(t0, t1, every=0.11, g=0.18, f=1800):
    t = t0
    while t < t1:
        T.place(pat(f + r.randint(-300, 300)), t, g * (0.6 + 0.4 * r.rand())); t += every * (0.85 + 0.3 * r.rand())


# opening: stinky socks on tiny legs
T.place(whoosh(0.5, 300, 2500), 1.35, 0.3)
steps(0.0, 4.2, 0.12, 0.12); T.place(whoosh(0.5, 400, 3000), 2.85, 0.3)
# week / hour / cane
T.place(boing(260, 0.5), 5.7, 0.35)
t = 5.95
while t < 7.4: T.place(tick(), t, 0.4); t += 0.08
T.place(boing(380, 0.45), 6.2, 0.5); T.place(pop(), 6.15, 0.4)
t = 7.8
while t < 10.3: T.place(pat(900), t, 0.3); T.place(tick(), t + 0.4, 0.35); t += 0.8
# bedroom beats
T.place(trombone(200, 150, 0.7), 13.2, 0.18)
T.place(pop(), 16.9, 0.5); T.place(sparkle(79), 17.0, 0.18)
# the hallway squish
T.place(squish(0.4), SFX['squish'], 0.95); T.place(squish(0.3), SFX['squish'] + 0.12, 0.45)
# the army marching down the stairs, then the lamp, treats, cat
steps(20.0, 24.0, 0.06, 0.2, 2000)
T.place(crash(0.8), SFX['crash'], 0.9)
t = 25.35
while t < 26.4: T.place(crunch(), t, 0.5); t += 0.13
T.place(meow(0.6), SFX['meow'], 0.55)
# parade, tiny washer, hops
steps(28.5, 31.2, 0.1, 0.2, 2000)
for k, tt in enumerate(np.arange(30.25, 31.2, 0.24)):
    T.place(kick(), tt, 0.55); T.place(clap(), tt + 0.12, 0.3)
T.place(sparkle(86), 30.2, 0.3)
for h in SFX['hops']: T.place(pop(), h + 0.45, 0.45); T.place(blup(), h + 0.5, 0.4)
for k in range(8): T.place(pop(), 36.95 + 0.03 * k, 0.25)
for k in range(5): T.place(pop(), 37.5 + 0.04 * k, 0.25)
# shake, rumble, bubbles, boom
T.place(rumble(1.8), 37.95, 0.14)
t = 38.3
while t < 39.7: T.place(crash(0.15), t, 0.12 if t > 39.3 else 0.04); t += 0.14
T.place(fizz(1.5), 39.75, 0.55); T.place(whoosh(0.6, 200, 2200), 40.3, 0.3)
def duck(x, t0=0.06, g=0.4):
    x = x.copy(); x[int(t0 * SR):] *= g; return x   # about -8 dB after the first hit so "Soap" (41.27) stays clear


T.place(duck(rumble(1.0)), SFX['boom'], 0.9); T.place(duck(kick()), SFX['boom'], 0.9); T.place(duck(crash(0.9)), SFX['boom'], 0.5); T.place(whoosh(1.0, 300, 3000), 41.3, 0.2)
# Mom freezes, Jake's last sock, clean laundry
T.place(gasp := norm(bp(r.randn(int(SR * 0.5)), 600, 3200) * np.sin(np.linspace(0, np.pi, int(SR * 0.5))) ** 1.5, 0.6), 43.9, 0.5)
T.place(chime(1760, 0.8), 44.46, 0.4)
T.place(sparkle(84), 47.55, 0.35)
T.place(sparkle(88), 50.6, 0.45); T.place(bells(0.5), 50.65, 0.3)
# Sam's sock wiggles
T.place(boing(500, 0.4), 56.7, 0.5)
t = 56.95
while t < 57.5: T.place(pat(1500), t, 0.3); t += 0.05
T.place(whoosh(0.5, 3000, 300), 57.5, 0.4); T.place(whoosh(0.8, 400, 3500), 57.45, 0.6)

# music: the channel theme, tense for the dark hallway, the rumble, and Mom freezing
T.theme(0.0, 17.9, gain=0.9)
T.tense(17.92, 20.34, root=47, bpm=116)
T.theme(20.34, 37.9, gain=0.8, melody=False)
T.tense(37.9, 41.2, root=48, bpm=124)
T.theme(41.24, 43.1, gain=0.7, melody=False, drums=False)
T.tense(43.1, 45.26, root=46, bpm=112)
T.theme(45.26, END, gain=0.9)
# duck all sfx 12 dB under "the washer shook, and rumbled" so the words stay clear
_g = np.ones(T.N); _a, _b = int(38.15 * SR), int(39.3 * SR); _r = int(0.06 * SR)
_g[_a:_b] = 0.25; _g[_a - _r:_a] = np.linspace(1, 0.25, _r); _g[_b:_b + _r] = np.linspace(0.25, 1, _r)
T.sfx *= _g
T.write(D)
