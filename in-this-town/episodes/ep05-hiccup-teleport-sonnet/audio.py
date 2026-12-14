"""Ep 5 Hiccup Teleport (Sonnet remake): sound effects + music bed -> sfx.wav, music.wav.
Run from the episode folder or the repo: python3 audio.py
Hiccup and event times come from the SFX-JSON block in shots.js, so picture and sound share one source."""
import os, sys, re, json
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'engine'))
from audiolib import *

D = os.path.dirname(os.path.abspath(__file__))
SFX = json.loads(re.search(r'/\*SFX-JSON\*/(.*?)/\*END-SFX-JSON\*/', open(os.path.join(D, 'shots.js')).read(), re.S).group(1))
END = SFX['end']; EV = SFX['ev']; HIC = {h['tag']: h for h in SFX['hic']}
T = Track(END)
r = np.random.RandomState(5)


def tt(dur): return np.arange(int(SR * dur)) / SR


def hiccup(f0=440):
    """A real-sounding hiccup: a sharp gasp that is cut off by the throat snapping shut.
    Short noisy inhale onset, a squeezed voiced 'hic' (pitch jumps up), then an abrupt glottal stop and a tiny click."""
    n_on, n_v = int(0.018 * SR), int(0.075 * SR)
    onset = bp(r.randn(n_on), 1800, 6500) * np.linspace(0.2, 1, n_on) * 0.5
    t = np.arange(n_v) / SR
    f = f0 * (1.0 + 0.35 * np.minimum(1, t / 0.025))              # the squeak jumps up as air rushes in
    ph = 2 * np.pi * np.cumsum(f) / SR
    src = sum(np.sin(k * ph) / k ** 0.8 for k in range(1, 14))      # buzzy glottal source
    v = bp(src, 300, 3200) + 0.6 * bp(src, 2000, 3000)              # 'ih' formants
    v += bp(r.randn(n_v), 2500, 7000) * 0.25                         # breath
    v *= np.minimum(1, t / 0.006)                                    # fast attack, then a hard stop (no release)
    v[-int(0.003 * SR):] *= np.linspace(1, 0, int(0.003 * SR))
    click = np.zeros(int(0.03 * SR)); click[:40] = np.hanning(80)[40:] * 0.9
    click = hp(click + bp(r.randn(len(click)), 1000, 4000) * np.exp(-np.arange(len(click)) / SR * 300) * 0.3, 400)
    thump = np.sin(2 * np.pi * 110 * tt(0.08)) * np.exp(-tt(0.08) * 50) * 0.5   # the body jolt
    out = np.zeros(n_on + n_v + len(click) + 400)
    out[:n_on] += onset; out[n_on:n_on + n_v] += v / (np.abs(v).max() + 1e-9)
    out[n_on + n_v:n_on + n_v + len(click)] += click
    out[n_on:n_on + len(thump)] += thump
    return norm(out, 0.85)


def zap():
    """Teleport pop: a squashy pop, a fast upward swish and a sparkle."""
    p = pop(); s = whoosh(0.3, 900, 7000) * 0.45
    out = np.zeros(int(SR * 0.6)); out[:len(p)] += p; out[:len(s)] += s
    c = chime(2637, 0.4) * 0.3; i = int(0.03 * SR); out[i:i + len(c)] += c[:len(out) - i]
    for k, f in enumerate((3136, 3520, 4186)):
        g = chime(f, 0.25) * 0.15; i = int((0.06 + 0.035 * k) * SR); out[i:i + len(g)] += g[:len(out) - i]
    return norm(out, 0.85)


def land():
    """Soft arrival 'fwump' a beat after the pop."""
    t = tt(0.25); x = lp(r.randn(len(t)), 500) * np.exp(-t * 18) + 0.6 * np.sin(2 * np.pi * (140 - 200 * t) * t) * np.exp(-t * 20)
    return norm(x, 0.6)


def buzz(dur=0.5):
    t = tt(dur); ph = (t * 118) % 1
    return norm(lp(2 * ph - 1, 2500) * (0.7 + 0.3 * np.sin(2 * np.pi * 30 * t)) * env(len(t), 0.02, 0.05), 0.4)


def thud(dur=0.3):
    t = tt(dur)
    return norm(lp(r.randn(len(t)), 300) * np.exp(-t * 14) + np.sin(2 * np.pi * 80 * t) * np.exp(-t * 16), 0.7)


def blorp(f=120):
    """Lava bubble."""
    t = tt(0.3); x = np.sin(2 * np.pi * np.cumsum(f + 260 * t / 0.3) / SR) * np.exp(-t * 12)
    return norm(lp(x + 0.2 * lp(r.randn(len(t)), 600) * np.exp(-t * 20), 1500), 0.6)


def growl(dur=0.7):
    t = tt(dur)
    x = lp(r.randn(len(t)), 420) * (0.6 + 0.4 * np.sin(2 * np.pi * 26 * t)) + 0.5 * np.sin(2 * np.pi * 85 * t) * (0.7 + 0.3 * np.sin(2 * np.pi * 26 * t))
    return norm(x * env(len(t), 0.05, 0.25), 0.7)


def slurp(dur=0.5):
    t = tt(dur); n = r.randn(len(t)); out = np.zeros(len(t))
    for k in range(6):  # sweeping wet band
        a, b = int(k * len(t) / 6), int((k + 1) * len(t) / 6); fc = 600 + 1600 * k / 6
        out[a:b] = bp(n, fc, fc * 1.6)[a:b]
    return norm(out * env(len(t), 0.03, 0.12) * (0.6 + 0.4 * np.sin(2 * np.pi * 18 * t)), 0.5)


def tick():
    t = tt(0.04); return norm(hp(r.randn(len(t)), 2500) * np.exp(-t * 200) + np.sin(2 * np.pi * 3200 * t) * np.exp(-t * 150), 0.5)


def beep(f=1000, dur=0.16):
    t = tt(dur); return norm(np.sign(np.sin(2 * np.pi * f * t)) * 0.4 * env(len(t), 0.005, 0.02), 0.45)


def glug(n=3):
    out = np.zeros(int(SR * 0.22 * n))
    for k in range(n):
        t = tt(0.15); x = np.sin(2 * np.pi * (220 - 400 * t) * t) * np.exp(-t * 20)
        i = int(k * 0.22 * SR); out[i:i + len(x)] += x
    return norm(lp(out, 1200), 0.6)


def spray(dur=0.6):
    t = tt(dur); return norm(bp(r.randn(len(t)), 800, 6000) * np.exp(-t * 5) * (1 + 0.4 * np.sin(2 * np.pi * 15 * t)), 0.6)


def shower(dur):
    t = tt(dur); return norm(bp(r.randn(len(t)), 1500, 9000) * (0.85 + 0.15 * np.sin(2 * np.pi * 3 * t)) * env(len(t), 0.2, 0.3), 0.35)


def curtain():
    """Shower curtain whipped open: ring rattle + swish."""
    w = whoosh(0.35, 500, 4000) * 0.6; out = np.zeros(int(SR * 0.4)); out[:len(w)] += w
    for k in range(7):
        b = bells(0.06, 3200 + 300 * (k % 3)) * 0.25; i = int(k * 0.035 * SR); out[i:i + len(b)] += b[:len(out) - i]
    return norm(out, 0.7)


def murmur(dur):
    t = tt(dur); x = sum(bp(r.randn(len(t)), 250 + 90 * k, 900 + 90 * k) * (0.6 + 0.4 * np.sin(2 * np.pi * (0.7 + 0.37 * k) * t + k)) for k in range(5))
    return norm(x * env(len(t), 0.6, 0.6), 0.3)


def cheer(dur):
    t = tt(dur); x = murmur(dur) * 1.5 + bp(r.randn(len(t)), 700, 3500) * 0.6
    for k in range(8):  # a few 'woo!' glides
        i = int(r.rand() * (dur - 0.6) * SR); g = tt(0.5); f = 500 + 300 * r.rand() + 400 * g
        w = np.sin(2 * np.pi * np.cumsum(f) / SR) * env(len(g), 0.05, 0.25) * 0.25
        x[i:i + len(w)] += bp(w + 0.2 * np.sin(4 * np.pi * np.cumsum(f) / SR), 300, 3000)
    return norm(x * env(len(t), 0.25, 1.0), 0.6)


def applause(dur, dens=40):
    out = np.zeros(int(SR * dur)); c = clap()
    for _ in range(int(dur * dens)):
        i = int(r.rand() * (len(out) - len(c))); out[i:i + len(c)] += c * (0.3 + 0.7 * r.rand())
    return norm(out * env(len(out), 0.3, 0.8), 0.6)


def chord(ms, d=0.8):
    out = None
    for m in ms:
        p = cpluck(m, d); out = p if out is None else out[:len(p)] + p[:len(out)]
    return norm(out, 0.7)


# ---- every hiccup: a real hiccup sound on 'h' (sits in a voice gap), the teleport pop on 'pop', a soft landing just after ----
PITCH = {'town1': 520, 'town2': 520, 'weather': 340}
for h in SFX['hic']:
    g = 0.8 if (h['said'] or h['tag'].startswith('town')) else 0.5
    if h['tag'] != 'town1': T.place(hiccup(PITCH.get(h['tag'], 450) * (0.97 + 0.06 * r.rand())), h['h'], g)   # town1 lands on 'teleports' (no voice gap): picture only
    T.place(zap(), h['pop'], 0.3 if h['tag'] == 'town1' else (0.7 if h['said'] else 0.5))
    if h['tag'] not in ('town2', 'bow'): T.place(land(), h['pop'] + 0.2, 0.35)

# ---- town gags ----
for k, m in enumerate([79, 84, 88]): T.place(mallet(m, 0.4), 3.25 + k * 0.13, 0.3)   # news jingle
T.place(rumble(2.0), HIC['weather']['pop'] + 0.1, 0.35)          # volcano
for tb, f in [(6.1, 110), (6.9, 140), (EV['lavaPop'], 95), (9.0, 125)]: T.place(blorp(f), tb, 0.55)

# ---- the goal ----
T.place(murmur(3.5), 10.4, 0.5)                                   # the hall filling up
T.place(tick(), 10.3, 0.5); T.place(tick(), 10.7, 0.4)            # clock insert: TICK! TOCK!
T.place(whoosh(0.7, 300, 2500), 13.7, 0.35)                       # spin
for k in range(4): T.place(chime(2637 + 300 * k, 0.5), EV['glint'] + k * 0.2, 0.18)   # sequins glint (matches the fx sparkles)
T.place(trombone(300, 330, 0.5), 20.4, 0.12)                     # cheeks puffing up

# ---- cures ----
T.place(growl(0.8), 21.62, 0.6); T.place(slurp(), EV['lick'] + 0.1, 0.5)   # lions at lunchtime
T.place(tick(), 24.9, 0.5); T.place(tick(), 25.3, 0.5)            # the clock (two minutes)
T.place(glug(3), 26.85, 0.55)                                      # water upside down
for tb in (EV['tminus10'], EV['tminus10'] + 1): T.place(beep(), tb, 0.35)   # countdown (T-MINUS 10, 9)
T.place(spray(), EV['spit'], 0.55)                                # mission control spit-take
for k in range(12): T.place(tick(), 32.35 + k * 0.25, 0.45)       # the clock again, faster
for n in (4, 3, 2, 1): T.place(beep(), EV['ignite'] - n, 0.4)     # T-MINUS 4, 3, 2, 1
# ignition: rumble + whoosh, faded out before the scare hiccup so the hiccup stays on top
ig_len = HIC['scare']['h'] - 0.1 - EV['ignite']
def fade_out(x, n_s):
    n = min(len(x), int(n_s * SR)); x = x[:n].copy(); f = int(0.25 * SR); x[-f:] *= np.linspace(1, 0, f) ** 2; return x
T.place(fade_out(rumble(1.6), ig_len), EV['ignite'], 0.55); T.place(fade_out(whoosh(1.2, 100, 1500), ig_len), EV['ignite'], 0.4)
T.place(fade_out(trombone(520, 900, 0.8), HIC['scare']['h'] - 0.12 - (EV['ignite'] + 0.38)), EV['ignite'] + 0.38, 0.25)   # the AAAAH! (a slide whistle, not a voice)
T.place(shower(2.3), HIC['scare']['pop'] + 0.1, 0.4)              # principal's shower
T.place(trombone(392, 262, 0.7), EV['scream'], 0.45)              # the double scream sting (no voices)
T.place(tick(), 45.18, 0.5)                                        # one whole second...

# ---- the show ----
T.place(thud(0.4), HIC['second']['pop'] + 0.15, 0.5); T.place(horn(0.25, 180), HIC['second']['pop'] + 0.17, 0.15)   # spotlight clunk
T.place(murmur(1.4), 46.28, 0.3)
T.place(chord([60, 64, 67, 72], 0.9), HIC['piano']['pop'] + 0.05, 0.5)    # lands on the piano
for b in np.arange(HIC['piano']['pop'] + 0.77, 53.6, 0.77): T.place(chime(3136, 0.3), float(b), 0.16)   # a sparkle ting on every kick (fx beat sparkles)
T.place(cheer(5.0), EV['cheer'], 0.75); T.place(applause(7.0, 45), EV['cheer'] + 0.2, 0.55)
for k in range(5): T.place(pop(), EV['cheer'] + 0.1 + k * 0.33, 0.2)       # confetti poppers
T.place(chime(2093, 1.0), EV['trophy'] + 0.1, 0.4); T.place(chime(2637, 0.8), EV['trophy'] + 0.22, 0.3)
T.place(applause(3.0, 30), EV['clap'], 0.35)
T.place(whoosh(0.35, 500, 5000), HIC['bow']['pop'] - 0.05, 0.4)   # back to the moon (loop)

# ---- music: channel theme; tense() under every clock-pressure beat; silence before the show, then the fast dance theme ----
T.theme(0.0, 16.9, gain=0.85)
T.tense(16.9, 21.2, root=45, bpm=118)                              # feeling the hiccup coming
T.theme(21.4, 23.17, gain=0.7, drums=False, transpose=-3)          # lions
T.tense(23.17, 25.66, root=45, bpm=124)                           # "two minutes!"
T.theme(25.66, 32.3, gain=0.8)
T.tense(32.3, 39.6, root=47, bpm=150)                              # "has anybody seen Max?" + countdown + ignition
T.theme(40.2, 43.2, gain=0.6, drums=False, transpose=-5)
T.theme(SFX['music_start'], END, gain=1.1, bpm=SFX['bpm'])        # the act: pops land on the kick
T.write(D)
