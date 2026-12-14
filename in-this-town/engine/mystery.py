"""Mystery music beds for In This World mystery episodes (original, made in code).

Two styles, both in A minor with a raised 7th (G#) and a flat 2nd (Bb) for an unsettled feel:
  pulse(T, t0, t1, reveal)  "Eerie pulse": ticking eighth pulse, low drone, slow pad, bass ostinato and a
                            glassy bell motif that enter in layers, a riser into `reveal`, a big hit, then a
                            quiet shimmer tail.
  musicbox(T, t0, t1, reveal)  "Dark music box": a slightly detuned music box waltz over low bowed strings,
                            winding down (slower and flatter) into `reveal`, then a hit and a low tail.
Usage in an episode audio.py:
  from audiolib import *; import mystery
  T = Track(dur); mystery.pulse(T, 0, dur, reveal=82.4); ...; T.write(D)
The hit lands exactly on `reveal`; leave the narration a beat of room there.
"""
import numpy as np
from audiolib import SR, note, lp, hp, bp, norm, kick

rng = np.random.default_rng(11)


# ---------- instruments ----------
def _t(d):
    return np.arange(int(d * SR)) / SR


def pad(ms, d, a=1.5, r=1.5, cut=1400, det=0.004):
    """Soft detuned-saw pad chord, low-passed."""
    t = _t(d); x = np.zeros_like(t)
    for m in ms:
        f = note(m)
        for k in (-1, 0, 1):
            ph = (f * (1 + k * det) * t + rng.random()) % 1.0
            x += (2 * ph - 1) * 0.33
    x = lp(x, cut, 2)
    e = np.minimum(1, t / a) * np.minimum(1, (d - t) / r)
    return x * np.clip(e, 0, 1) / max(1, len(ms))


def drone(m, d, a=2.0):
    t = _t(d); f = note(m)
    x = np.sin(2 * np.pi * f * t) + 0.5 * np.sin(2 * np.pi * f * 2.003 * t) + 0.25 * np.sin(2 * np.pi * f * 1.498 * t)
    x *= 1 + 0.15 * np.sin(2 * np.pi * 0.11 * t)
    return x * np.clip(np.minimum(t / a, (d - t) / 1.0), 0, 1) * 0.5


def tick(hi=True):
    t = _t(0.05)
    x = hp(rng.standard_normal(len(t)), 3500 if hi else 1800) * np.exp(-t * (140 if hi else 90))
    x += 0.4 * np.sin(2 * np.pi * (2400 if hi else 1500) * t) * np.exp(-t * 120)
    return x * 0.6


def glass(m, d=2.2):
    """Glassy bell: inharmonic partials, slow decay."""
    t = _t(d); f = note(m)
    x = (np.sin(2 * np.pi * f * t) + 0.5 * np.sin(2 * np.pi * f * 2.76 * t) * np.exp(-t * 3)
         + 0.25 * np.sin(2 * np.pi * f * 5.4 * t) * np.exp(-t * 6))
    return x * np.exp(-t * 1.6) * np.minimum(1, t / 0.003) * 0.5


def pbass(m, d):
    """Soft plucked synth bass."""
    t = _t(d); f = note(m)
    ph = (f * t) % 1.0; x = lp(2 * ph - 1, 500 + 1500 * 0, 2)
    return x * np.exp(-t * 3.5) * np.minimum(1, t / 0.004) * 0.8


def mbox(m, d=1.4, detune=0.0):
    """Music box tine: bright, metallic, a touch out of tune."""
    t = _t(d); f = note(m) * (1 + detune)
    x = (np.sin(2 * np.pi * f * t) + 0.3 * np.sin(2 * np.pi * f * 3.0 * t) * np.exp(-t * 8)
         + 0.12 * np.sin(2 * np.pi * f * 5.93 * t) * np.exp(-t * 20))
    return x * np.exp(-t * 2.6) * np.minimum(1, t / 0.0015) * 0.5


def strings(ms, d, a=1.2, r=1.2):
    """Low bowed strings: saw with vibrato, darker than pad."""
    t = _t(d); x = np.zeros_like(t)
    for m in ms:
        f = note(m); vib = 1 + 0.003 * np.sin(2 * np.pi * 5.2 * t + rng.random() * 6)
        ph = np.cumsum(f * vib) / SR
        x += 2 * (ph % 1.0) - 1
    x = lp(x, 900, 2) + 0.15 * lp(hp(rng.standard_normal(len(t)), 2000), 4000) * 0.05
    return x * np.clip(np.minimum(t / a, (d - t) / r), 0, 1) / max(1, len(ms))


def riser(d):
    t = _t(d); k = t / d
    n = bp(rng.standard_normal(len(t)), 300, 9000) * k ** 2
    f = 110 * 2 ** (k * 3); s = np.sin(2 * np.pi * np.cumsum(f) / SR) * k ** 3 * 0.4
    return (n * 0.35 + s) * np.minimum(1, (d - t) / 0.02 + 0.0)


def hit():
    """Reveal hit: deep boom, low brass-like stab and a noise crash."""
    t = _t(3.5)
    f = 38 + 60 * np.exp(-t * 10); boom = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 1.6)
    stab = np.zeros_like(t)
    for m in (33, 40, 45, 48):
        ph = (note(m) * t) % 1.0; stab += (2 * ph - 1)
    stab = lp(stab, 700, 2) * np.exp(-t * 1.2) * 0.25
    crash = hp(rng.standard_normal(len(t)), 3000) * np.exp(-t * 2.2) * 0.25
    return boom * 0.9 + stab + crash


def _place(T, x, t, g):
    T.mplace(x, t, g)


# ---------- harmony and motifs (original) ----------
# A minor with G# and Bb colour: Am - F - Dm(add9) - E(b9 colour via Bb in the bell line)
PROG = [[57, 60, 64], [53, 57, 60], [50, 53, 57, 64], [52, 56, 59]]
BASS = [45, 41, 38, 40]
# glassy motif, one 8-beat phrase per chord (None = rest)
MOTIF = [[81, None, 84, None, 83, None, 80, None], [81, None, 77, None, 76, None, None, None],
         [74, None, 77, 76, 74, None, 70, None], [71, None, 68, None, 69, None, None, None]]
# music box waltz, 3 beats a bar, 2 bars per chord
WALTZ = [[81, 84, 88], [86, 84, 81], [77, 81, 84], [83, 81, 77],
         [74, 77, 81], [82, 81, 77], [76, 80, 83], [81, None, None]]


def pulse(T, t0, t1, reveal=None, gain=1.0, bpm=128):
    """Eerie pulse build. Layers: 0-25% tick + drone, 25%+ pad, 50%+ bass, 65%+ bell motif,
    last 4 s before `reveal` a riser, the hit at `reveal`, then a shimmer tail to t1."""
    reveal = reveal if reveal is not None else t1 - 6
    beat = 60 / bpm; e = beat / 2; span = max(1.0, reveal - t0)
    bar = 4 * beat * 2  # one chord lasts two bars
    _place(T, drone(33, reveal - t0 + 0.5), t0, 0.5 * gain)
    t = t0; i = 0
    while t < reveal - 0.05:
        k = (t - t0) / span
        _place(T, tick(i % 2 == 0), t, (0.18 + 0.12 * k) * gain * (1.0 if i % 4 else 1.4))
        i += 1; t += e
    c = 0; t = t0
    while t < reveal - 0.05:
        k = (t - t0) / span; ch = PROG[c % 4]; d = min(bar, reveal - t)
        if k >= 0.25: _place(T, pad(ch, d + 0.8, a=1.2, r=1.0), t, 0.35 * gain * min(1, (k - 0.25) / 0.15 + 0.3))
        if k >= 0.5:
            bt = t
            while bt < t + d - 0.01:
                _place(T, pbass(BASS[c % 4], e * 0.9), bt, 0.45 * gain)
                bt += e * 2 if k < 0.75 else e
        if k >= 0.65:
            for j, m in enumerate(MOTIF[c % 4]):
                if m is not None and t + j * beat < reveal - 0.3:
                    _place(T, glass(m, 2.0), t + j * beat, 0.22 * gain)
        c += 1; t += bar
    rd = min(4.0, span * 0.5)
    _place(T, riser(rd), reveal - rd, 0.5 * gain)
    _place(T, hit(), reveal, 0.9 * gain)
    tail = t1 - reveal
    if tail > 1.0:
        _place(T, pad([69, 72, 76, 80], tail, a=0.8, r=min(2.0, tail * 0.4), cut=2600), reveal + 0.4, 0.22 * gain)
        for j, m in enumerate([93, 88, 92, 81]):
            if reveal + 0.8 + j * 0.9 < t1 - 0.5: _place(T, glass(m, 2.5), reveal + 0.8 + j * 0.9, 0.12 * gain)


def musicbox(T, t0, t1, reveal=None, gain=1.0, bpm=84):
    """Dark music box waltz over low strings. In the last 5 s before `reveal` it winds down
    (slower, and the tines go flat), stops, then the hit at `reveal` and a low string tail."""
    reveal = reveal if reveal is not None else t1 - 6
    beat = 60 / bpm; span = max(1.0, reveal - t0); wind = min(5.0, span * 0.3)
    t = t0; b = 0
    while t < reveal - 0.25:
        left = reveal - t
        slow = 1.0 if left > wind else 1.0 + 1.6 * (1 - left / wind) ** 2
        flat = 0.0 if left > wind else -0.03 * (1 - left / wind) ** 1.5
        bar = b // 3; m = WALTZ[bar % 8][b % 3]
        if m is not None: _place(T, mbox(m, 1.6, detune=flat + 0.002 * np.sin(b)), t, 0.32 * gain)
        if b % 3 == 0: _place(T, mbox(PROG[(bar // 2) % 4][0], 1.8, detune=flat), t, 0.18 * gain)
        b += 1; t += beat * slow
    c = 0; t = t0; seg = 6 * beat
    while t < reveal - 0.05:
        d = min(seg, reveal - t); k = (t - t0) / span
        ch = [m - 12 for m in PROG[c % 4]]
        _place(T, strings(ch, d + 0.6, a=1.0, r=0.8), t, (0.18 + 0.22 * k) * gain)
        c += 1; t += seg
    _place(T, drone(33, reveal - t0 + 0.3, a=4.0), t0, 0.25 * gain)
    _place(T, riser(min(3.0, wind)), reveal - min(3.0, wind), 0.35 * gain)
    _place(T, hit(), reveal, 0.9 * gain)
    tail = t1 - reveal
    if tail > 1.0:
        _place(T, strings([33, 40, 45], tail, a=0.6, r=min(2.0, tail * 0.4)), reveal + 0.3, 0.3 * gain)
        _place(T, mbox(81, 3.0, detune=-0.03), reveal + 1.2, 0.18 * gain)
