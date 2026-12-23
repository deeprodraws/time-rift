# python contact.py out.png cols cellwidth pic.png[=label] ...   : one labelled contact sheet
import sys, os
from PIL import Image, ImageDraw, ImageFont
out, cols, w, pics = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]), sys.argv[4:]
h = w * 9 // 16; f = ImageFont.truetype('arial.ttf', 15); rows = -(-len(pics) // cols)
S = Image.new('RGB', (cols * (w + 6) + 6, rows * (h + 26) + 6), (24, 22, 32)); d = ImageDraw.Draw(S)
for i, p in enumerate(pics):
    p, _, lab = p.partition('='); x, y = 6 + i % cols * (w + 6), 6 + i // cols * (h + 26)
    im = Image.open(p).convert('RGB'); S.paste(im.resize((w, h), Image.LANCZOS), (x, y + 20))
    d.text((x + 2, y + 1), lab or os.path.basename(p)[:-4], font=f, fill=(255, 235, 190))
S.save(out)
