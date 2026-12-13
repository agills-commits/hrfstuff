"""Motion strips for reviewers: python3 engine/strips.py <video.mp4> <out_dir> [every_s] [extra_t ...]
Every `every_s` seconds (default 2) writes strip_<t>.jpg: 8 consecutive frames side by side (1/3 s of motion),
so a reviewer sees movement, flicker and floating props that single stills hide. Extra times (e.g. the
moments flicker.py flagged) get strips too."""
import os, subprocess, sys

src, out = sys.argv[1], sys.argv[2]
every = float(sys.argv[3]) if len(sys.argv) > 3 else 2.0
extra = [float(x) for x in sys.argv[4:]]
os.makedirs(out, exist_ok=True)
dur = float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', src],
                           capture_output=True, text=True, check=True).stdout)
ts = [round(i * every, 2) for i in range(int(dur / every) + 1)] + extra
for t in sorted(set(ts)):
    t = max(0.0, min(t, dur - 0.4))
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-ss', f'{t:.2f}', '-i', src, '-frames:v', '1',
                    '-vf', f"scale=240:-1,drawtext=text='{t:.2f}s':x=6:y=6:fontsize=20:fontcolor=yellow:box=1:boxcolor=black@0.6,tile=8x1:nb_frames=8",
                    '-update', '1', os.path.join(out, f'strip_{t:06.2f}.jpg')], check=True)
print(f'{len(set(ts))} strips in {out}')
