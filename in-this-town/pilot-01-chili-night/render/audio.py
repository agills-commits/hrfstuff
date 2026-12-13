"""Synthesizes all sound effects and the music bed for Chili Night, then writes sfx.wav and music.wav (44.1 kHz mono)."""
import numpy as np
from scipy import signal
import soundfile as sf

SR = 44100
DUR = 66.2
N = int(SR * DUR)
rs = np.random.RandomState(4)


def env(n, a=0.01, r=0.2):
    e = np.ones(n)
    na, nr = int(a * SR), int(r * SR)
    e[:na] = np.linspace(0, 1, na)
    if nr:
        e[-nr:] *= np.linspace(1, 0, nr)
    return e


def lp(x, f, order=2):
    b, a = signal.butter(order, f / (SR / 2), 'low')
    return signal.lfilter(b, a, x)


def bp(x, f0, f1, order=2):
    b, a = signal.butter(order, [f0 / (SR / 2), f1 / (SR / 2)], 'band')
    return signal.lfilter(b, a, x)


def hp(x, f, order=2):
    b, a = signal.butter(order, f / (SR / 2), 'high')
    return signal.lfilter(b, a, x)


def norm(x, peak=0.9):
    m = np.max(np.abs(x)) or 1
    return x / m * peak


# ---------- sound effects ----------
def fart(dur=0.6, f=95, wet=0.5):
    n = int(SR * dur)
    t = np.arange(n) / SR
    jitter = np.cumsum(rs.randn(n)) * 0.002
    freq = f * (1 + 0.25 * np.sin(2 * np.pi * 3 * t) + jitter) * np.linspace(1.15, 0.8, n)
    ph = np.cumsum(freq) / SR
    saw = 2 * (ph % 1) - 1
    flutter = 0.6 + 0.4 * np.sign(np.sin(2 * np.pi * (28 + 10 * rs.rand()) * t))
    x = saw * flutter + wet * rs.randn(n) * 0.4
    x = lp(x, 700)
    return norm(x * env(n, 0.02, dur * 0.35))


def burp(dur=0.55, f=85):
    n = int(SR * dur)
    t = np.arange(n) / SR
    freq = f * np.linspace(1.1, 0.75, n) * (1 + 0.03 * np.sin(2 * np.pi * 7 * t))
    ph = np.cumsum(freq) / SR
    pulse = (ph % 1 < 0.3).astype(float) * 2 - 1
    rough = 0.7 + 0.3 * np.sin(2 * np.pi * 33 * t)
    x = pulse * rough
    y = bp(x, 350, 700) * 1.2 + bp(x, 900, 1500) * 0.7 + lp(x, 300) * 0.5
    return norm(y * env(n, 0.03, dur * 0.4))


def pop():
    n = int(SR * 0.25)
    x = rs.randn(n) * np.exp(-np.arange(n) / (SR * 0.012))
    thump = np.sin(2 * np.pi * 180 * np.arange(n) / SR) * np.exp(-np.arange(n) / (SR * 0.03))
    return norm(hp(x, 1500) * 0.8 + thump * 0.6)


def fizz(dur=0.9):
    n = int(SR * dur)
    x = hp(rs.randn(n), 4000) * 0.3
    crack = (rs.rand(n) > 0.997) * rs.randn(n) * 2
    return norm((x + hp(crack, 3000)) * env(n, 0.005, dur * 0.8), 0.6)


def whoosh(dur=1.3, f0=200, f1=3000):
    n = int(SR * dur)
    x = rs.randn(n)
    out = np.zeros(n)
    seg = 512
    for i in range(0, n, seg):
        u = i / n
        fc = f0 * (f1 / f0) ** u
        out[i:i + seg] = bp(x[i:i + seg], fc * 0.7, min(fc * 1.4, 18000), 1)
    e = np.sin(np.linspace(0, np.pi, n)) ** 0.8
    return norm(out * e, 0.8)


def rumble(dur=1.1):
    n = int(SR * dur)
    t = np.arange(n) / SR
    x = lp(rs.randn(n), 120, 3) * (0.6 + 0.4 * np.sin(2 * np.pi * 6 * t))
    gurg = np.sin(2 * np.pi * (60 + 30 * np.sin(2 * np.pi * 3 * t)) * t) * 0.5
    return norm((x + gurg) * env(n, 0.1, 0.4), 0.9)


def horn(dur=0.6, f=520):
    n = int(SR * dur)
    t = np.arange(n) / SR
    ph = np.cumsum(f * (1 + 0.04 * np.sin(2 * np.pi * 9 * t))) / SR
    x = lp(2 * (ph % 1) - 1, 2500)
    return norm(x * env(n, 0.02, 0.15), 0.6)


def trombone(f0, f1, dur):
    n = int(SR * dur)
    t = np.arange(n) / SR
    freq = np.linspace(f0, f1, n) * (1 + 0.012 * np.sin(2 * np.pi * 5.5 * t))
    ph = np.cumsum(freq) / SR
    x = 2 * (ph % 1) - 1
    x = lp(x, 1400)
    return norm(x * env(n, 0.04, 0.12), 0.7)


def coo():
    n = int(SR * 0.7)
    t = np.arange(n) / SR
    f = 330 + 40 * np.sin(2 * np.pi * 4 * t)
    x = np.sin(2 * np.pi * np.cumsum(f) / SR) * (0.5 + 0.5 * np.sin(2 * np.pi * 9 * t))
    return norm(lp(x, 900) * env(n, 0.05, 0.3), 0.5)


def flap():
    n = int(SR * 0.5)
    t = np.arange(n) / SR
    x = bp(rs.randn(n), 300, 2000) * (np.sin(2 * np.pi * 14 * t) > 0.3)
    return norm(x * env(n, 0.01, 0.2), 0.5)


sfx = np.zeros(N)


def place(x, t, gain=1.0):
    i = int(t * SR)
    j = min(N, i + len(x))
    sfx[i:j] += x[:j - i] * gain


# timeline (seconds) — matched to the shots in scene.js
place(fart(0.5, 105), 0.22, 0.9)             # hook float
place(fart(0.55, 100), 1.88, 0.9)            # first float
place(fart(0.4, 130, 0.3), 4.58, 0.7)        # beans guy
place(burp(0.6, 80), 11.78, 1.0)             # burp brings you down
place(rumble(0.8), 23.3, 0.5)                # holding it in
place(horn(0.5, 540), 24.85, 0.35)           # birthday
place(horn(0.4, 660), 25.25, 0.3)
r = np.random.RandomState(8)
for k in range(9):                            # sunset: the square starts drifting
    place(fart(0.25 + r.rand() * 0.3, 90 + r.rand() * 90, 0.4), 31.9 + k * 0.42 + r.rand() * 0.2, 0.35)
place(rumble(1.2), 46.7, 0.9)                # three bowls
place(rumble(0.9), 47.4, 0.6)
place(fart(1.3, 70, 0.6), 52.3, 1.0)         # let go
place(whoosh(1.4, 150, 4000), 52.6, 0.9)      # rocket
place(whoosh(0.9, 3000, 300), 65.3, 0.7)      # loop dive
for tt in [55.04, 55.25]:
    place(pop(), tt - 0.6, 0.5)
place(burp(0.4, 110), 55.04, 0.45)
place(pop(), 56.0, 0.9)                       # "Pop"
place(fizz(0.9), 56.12, 0.7)                  # "Fizz"
place(burp(0.32, 95), 56.62, 0.8)             # "Burp" x3
place(burp(0.32, 75), 56.88, 0.8)
place(burp(0.42, 60), 57.14, 0.9)
place(burp(0.45, 120), 57.88, 0.45)
place(horn(0.7, 600), 59.9, 0.45)            # parade
place(flap(), 64.1, 0.6)                      # pigeon lands
place(coo(), 64.9, 0.6)
place(trombone(233, 220, 0.42), 64.65, 0.5)  # wah-wah sting
place(trombone(220, 208, 0.42), 65.1, 0.5)
place(trombone(208, 170, 0.9), 65.55, 0.5)
sf.write('sfx.wav', np.clip(sfx * 0.8, -1, 1).astype(np.float32), SR)

# ---------- music bed ----------
def pluck(f, dur, bright=0.5):
    n = int(SR * dur)
    p = max(2, int(SR / f))
    buf = rs.rand(p) * 2 - 1
    out = np.zeros(n)
    for i in range(n):
        out[i] = buf[i % p]
        buf[i % p] = 0.996 * 0.5 * (buf[i % p] + buf[(i + 1) % p])
    return out * env(n, 0.002, 0.05)


def note(m):
    return 440 * 2 ** ((m - 69) / 12)


music = np.zeros(N)


def mplace(x, t, g):
    i = int(t * SR)
    j = min(N, i + len(x))
    if i < N:
        music[i:j] += x[:j - i] * g


bpm = 118
beat = 60 / bpm
prog = [[60, 64, 67], [55, 59, 62], [57, 60, 64], [53, 57, 60]]  # C G Am F
mel = [72, 74, 76, 79, 76, 74, 72, 67, 69, 72, 74, 72, 71, 67, 69, 71]
cache = {}


def cpluck(m, d):
    k = (m, d)
    if k not in cache:
        cache[k] = pluck(note(m), d)
    return cache[k]


def happy_section(t0, t1, gain=1.0):
    b = 0
    t = t0
    while t < t1:
        ch = prog[(b // 4) % 4]
        mplace(cpluck(ch[0] - 12, beat * 1.5), t, 0.5 * gain)          # bass on every beat
        if b % 2 == 1:
            for m in ch:
                mplace(cpluck(m, beat), t, 0.22 * gain)                 # offbeat chord
        if b % 2 == 0:
            mplace(cpluck(mel[(b // 2) % len(mel)], beat * 1.2), t, 0.3 * gain)
        b += 1
        t += beat


def tense_section(t0, t1):
    n0, n1 = int(t0 * SR), int(t1 * SR)
    tt = np.arange(n1 - n0) / SR
    drone = (np.sin(2 * np.pi * 55 * tt) + 0.5 * np.sin(2 * np.pi * 82.4 * tt)) * 0.25
    drone *= np.minimum(1, tt / 1.0) * np.minimum(1, (tt[-1] - tt) / 0.3 + 0.0001)
    music[n0:n1] += drone
    t = t0
    while t < t1:
        mplace(cpluck(45, 0.3), t, 0.35)
        t += beat


happy_section(0.0, 39.3)
tense_section(39.4, 52.6)
happy_section(52.8, 64.5, 1.1)
music = lp(music, 5000)
fade_n = int(1.5 * SR)
music[-fade_n:] *= np.linspace(1, 0, fade_n)
sf.write('music.wav', (norm(music, 0.9)).astype(np.float32), SR)
print('audio done')
