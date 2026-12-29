# python sheet.py OUT cols width files... : one small contact sheet
import sys
from PIL import Image
o, c, w, fs = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]), sys.argv[4:]; I = [Image.open(f).convert('RGB') for f in fs]; h = w * I[0].height // I[0].width; n = -(-len(I) // c); s = Image.new('RGB', (c * w, n * h))
[s.paste(i.resize((w, h), Image.LANCZOS if w < i.width else 0), (k % c * w, k // c * h)) for k, i in enumerate(I)]; s.save(o)
