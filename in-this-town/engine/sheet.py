"""Contact sheet: python sheet.py <stills_dir> <out.jpg> [cols] [thumb_w]  (labels each frame with its time)"""
import sys, os, glob
from PIL import Image, ImageDraw, ImageFont
d, outp = sys.argv[1], sys.argv[2]; cols = int(sys.argv[3]) if len(sys.argv) > 3 else 7; tw = int(sys.argv[4]) if len(sys.argv) > 4 else 240
fs = sorted(glob.glob(os.path.join(d, 't_*.jpg')), key=lambda f: float(os.path.basename(f)[2:-4]))
th = int(tw * 1280 / 720); rows = (len(fs) + cols - 1) // cols
sheet = Image.new('RGB', (cols * tw, rows * (th + 26)), 'white'); dr = ImageDraw.Draw(sheet)
try: font = ImageFont.truetype('DejaVuSans-Bold.ttf', 18)
except Exception: font = ImageFont.load_default()
for i, f in enumerate(fs):
    x, y = (i % cols) * tw, (i // cols) * (th + 26)
    sheet.paste(Image.open(f).resize((tw, th)), (x, y + 26)); dr.text((x + 6, y + 3), os.path.basename(f)[2:-4].lstrip('0') + ' s', fill='black', font=font)
sheet.save(outp, quality=85); print(outp, sheet.size)
