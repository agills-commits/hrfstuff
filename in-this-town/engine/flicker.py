"""Flicker check on a rendered video: python3 engine/flicker.py <video.mp4> [fps]
Flags moments where patches of the picture flash on and off between frames (z-fighting floors,
popping shadows): a pixel that changes from frame t-1 to t and then changes BACK at t+1, while
things that simply move (snow, characters, camera) change and keep going.
Advisory: it points reviewers at moments to inspect (fast jiggles can trigger it). Exit code 2 if any are found."""
import subprocess, sys
import numpy as np

src = sys.argv[1]; fps = float(sys.argv[2]) if len(sys.argv) > 2 else 24
w, h = 360, 640
raw = subprocess.run(['ffmpeg', '-loglevel', 'error', '-i', src, '-vf', f'scale={w}:{h}', '-f', 'rawvideo', '-pix_fmt', 'gray', '-'],
                     capture_output=True, check=True).stdout
f = np.frombuffer(raw, np.uint8).reshape(-1, h, w).astype(np.int16)
f[:, int(h * 0.58):int(h * 0.72), :] = 0          # ignore the caption band (words pop in by design)
# per-pixel frame-to-frame change, signed; a reversal = it jumped one way then straight back
d = np.diff(f, axis=0)                                   # d[t] = f[t+1] - f[t]
big = np.abs(d) > 20
bright = f > 200                                         # snow, sparkles, white text: never z-fighting
nb = ~(bright[:-2] | bright[1:-1] | bright[2:])
rev = big[:-1] & big[1:] & (np.sign(d[:-1]) != np.sign(d[1:])) & nb   # rev[t]: reversal at frame t+1
cut = np.abs(np.diff(f, axis=0)).mean(axis=(1, 2)) > 18          # hard cuts / whip pans
hits = []
WIN = 8
for t in range(0, len(rev) - WIN):
    if cut[t:t + WIN + 1].any(): continue
    cnt = rev[t:t + WIN].sum(axis=0)                     # how often each pixel flipped back and forth
    flick = cnt >= 4                                      # toggling nearly every frame = z-fighting, not a passing flake
    blk = flick[: h // 8 * 8, : w // 8 * 8].reshape(h // 8, 8, w // 8, 8).mean(axis=(1, 3))
    n = int((blk > 0.5).sum())
    if n >= 6: hits.append(((t + 1) / fps, n))
if not hits:
    print('FLICKER OK: no flashing patches found'); sys.exit(0)
# group nearby frames into moments
groups, cur = [], [hits[0]]
for x in hits[1:]:
    if x[0] - cur[-1][0] < 0.5: cur.append(x)
    else: groups.append(cur); cur = [x]
groups.append(cur)
for g in groups:
    print(f'FLICKER: {g[0][0]:.2f}s to {g[-1][0]:.2f}s, {len(g)} frames, up to {max(n for _, n in g)} blocks')
sys.exit(2)
