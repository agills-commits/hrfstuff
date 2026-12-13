"""Shared sound effects and music helpers for In This World episodes (44.1 kHz mono).
Usage in an episode audio.py:  from audiolib import *; T = Track(dur); T.place(fart(), 1.2); ... T.write(dir)"""
import sys, os
import numpy as np
from scipy import signal
import soundfile as sf

SR = 44100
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


cache = {}


def cpluck(m, d):
    k = (m, d)
    if k not in cache:
        cache[k] = pluck(note(m), d)
    return cache[k]



def bells(dur=0.35, f=2600):
    """Sleigh-bell shake: bright noise bursts."""
    n = int(SR * dur); x = np.zeros(n)
    for k in range(6):
        i = int(k * n / 6); m = int(SR * 0.04)
        b = rs.randn(m) * np.exp(-np.linspace(0, 6, m))
        x[i:i + m] += b[:max(0, min(m, n - i))]
    return norm(bp(x, f * 0.7, min(f * 2.2, 18000)), 0.6)


def chime(f=1568, dur=1.2):
    t = np.arange(int(SR * dur)) / SR
    x = (np.sin(2 * np.pi * f * t) + 0.4 * np.sin(2 * np.pi * f * 2.76 * t)) * np.exp(-t * 3.5)
    return norm(x, 0.6)


# ---------- channel theme pieces (original) ----------
def mallet(m, d=0.35):
    """Marimba/glock-like note: bright attack, quick decay."""
    f = note(m); n = int(d * SR); t = np.arange(n) / SR
    x = (np.sin(2 * np.pi * f * t) + 0.35 * np.sin(2 * np.pi * f * 4.0 * t) * np.exp(-t * 18) + 0.15 * np.sin(2 * np.pi * f * 10.0 * t) * np.exp(-t * 40))
    return x * np.exp(-t * 7) * np.minimum(1, t / 0.002)

def kick():
    n = int(0.22 * SR); t = np.arange(n) / SR
    f = 50 + 70 * np.exp(-t * 30); ph = 2 * np.pi * np.cumsum(f) / SR
    return np.sin(ph) * np.exp(-t * 14)

def clap():
    n = int(0.16 * SR); t = np.arange(n) / SR; rng = np.random.default_rng(7)
    x = bp(rng.standard_normal(n), 900, 2600) * (np.exp(-t * 30) + 0.6 * np.exp(-np.maximum(t - 0.012, 0) * 30) * (t > 0.012))
    return x * 0.8

def shaker():
    n = int(0.06 * SR); t = np.arange(n) / SR; rng = np.random.default_rng(3)
    return hp(rng.standard_normal(n), 6000) * np.exp(-t * 60) * np.minimum(1, t / 0.008)

# "Town Theme": the channel's signature tune. C - Am - F - G, 8 bars, eighth-note melody (None = rest).
THEME_PROG = [[60, 64, 67], [57, 60, 64], [53, 57, 60], [55, 59, 62]]
THEME_MEL = [[76, 79, None, 76, 72, None, 74, 76], [72, None, 69, None, 72, 76, None, None],
             [77, 81, None, 77, 72, None, 74, 77], [76, 74, None, 71, 67, None, None, None],
             [79, None, 79, 81, 79, 76, None, 72], [69, 72, 76, None, 74, 72, None, None],
             [77, None, 81, None, 79, 77, 76, 74], [74, None, 71, None, 72, None, None, None]]

class Track:
    """Two timelines (sfx and music) of a fixed length; place() clips at the end."""
    def __init__(self, dur):
        self.N = int(SR * dur); self.sfx = np.zeros(self.N); self.music = np.zeros(self.N)

    def _put(self, buf, x, t, g):
        i = int(t * SR); j = min(self.N, i + len(x))
        if 0 <= i < self.N: buf[i:j] += x[:j - i] * g

    def place(self, x, t, g=1.0): self._put(self.sfx, x, t, g)
    def mplace(self, x, t, g=1.0): self._put(self.music, x, t, g)

    def groove(self, t0, t1, prog, mel, bpm=118, gain=1.0, bell=False):
        """Bouncy bass + offbeat chords + melody, like the pilot's happy section."""
        beat = 60 / bpm; b = 0; t = t0
        while t < t1:
            ch = prog[(b // 4) % len(prog)]
            self.mplace(cpluck(ch[0] - 12, beat * 1.5), t, 0.5 * gain)
            if b % 2 == 1:
                for m in ch: self.mplace(cpluck(m, beat), t, 0.22 * gain)
            if b % 2 == 0: self.mplace(cpluck(mel[(b // 2) % len(mel)], beat * 1.2), t, 0.3 * gain)
            if bell and b % 2 == 1: self.mplace(bells(0.12), t, 0.12 * gain)
            b += 1; t += beat

    def theme(self, t0, t1, gain=1.0, bpm=116, drums=True, melody=True, transpose=0):
        """The channel's signature theme: uke-style offbeat strums, pizzicato bass, mallet melody, light drums.
        Use it as the main music bed in every episode (tense() for scary or suspense beats)."""
        beat = 60 / bpm; e = beat / 2; b = 0; t = t0
        while t < t1 - 0.05:
            bar = b // 4; ch = [m + transpose for m in THEME_PROG[bar % 4]]; beat_in_bar = b % 4
            # bass: root on 1 and 3, fifth on the "and" of 2
            if beat_in_bar in (0, 2): self.mplace(cpluck(ch[0] - 12, beat * 0.9), t, 0.55 * gain)
            if beat_in_bar == 1: self.mplace(cpluck(ch[0] - 5, e), t + e, 0.35 * gain)
            # uke strum on every offbeat, notes staggered like a real strum
            for i, m in enumerate(ch + [ch[0] + 12]): self.mplace(cpluck(m, e * 0.9), t + e + i * 0.012, 0.13 * gain)
            if melody:
                row = THEME_MEL[bar % 8]
                for k in range(2):
                    m = row[beat_in_bar * 2 + k]
                    if m is not None: self.mplace(mallet(m + transpose, 0.4), t + k * e, 0.22 * gain)
            if drums:
                if beat_in_bar in (0, 2): self.mplace(kick(), t, 0.5 * gain)
                if beat_in_bar in (1, 3): self.mplace(clap(), t, 0.22 * gain)
                self.mplace(shaker(), t, 0.06 * gain); self.mplace(shaker(), t + e, 0.09 * gain)
            b += 1; t += beat

    def tense(self, t0, t1, root=45, bpm=118):
        beat = 60 / bpm; n0, n1 = int(t0 * SR), min(self.N, int(t1 * SR)); tt = np.arange(n1 - n0) / SR
        f = note(root - 12)
        d = (np.sin(2 * np.pi * f * tt) + 0.5 * np.sin(2 * np.pi * f * 1.498 * tt)) * 0.25
        d *= np.minimum(1, tt / 1.0) * np.minimum(1, (tt[-1] - tt) / 0.3 + 1e-4); self.music[n0:n1] += d
        t = t0
        while t < t1: self.mplace(cpluck(root, 0.3), t, 0.35); t += beat

    def write(self, d):
        m = lp(self.music, 5000); fn = int(1.0 * SR); m[-fn:] *= np.linspace(1, 0, fn)
        sf.write(os.path.join(d, 'sfx.wav'), np.clip(self.sfx * 0.8, -1, 1).astype(np.float32), SR)
        sf.write(os.path.join(d, 'music.wav'), norm(m, 0.9).astype(np.float32), SR)
        print('audio done')
