# python3 -I outils/zraw.py sortie.jpg id:x,y,r ... : gros plans sur la planche d'origine (coordonnées de la planche)
import sys, json
from PIL import Image, ImageDraw
out = sys.argv[1]; T = []
for a in sys.argv[2:]:
    i, v = a.split(':'); x, y, r = [int(z) for z in v.split(',')]; o = json.load(open('lam/%s.json' % i)); im = Image.open(o['src']).convert('RGB')
    if o['box'] != '-': im = im.crop(tuple(int(z) for z in o['box'].split(',')))
    k = 440; c = im.crop((x - r, y - r, x + r, y + r)).resize((k, k), Image.LANCZOS); d = ImageDraw.Draw(c)
    for g in range(0, 11): d.line([44 * g, 0, 44 * g, 6], fill=(255, 0, 0)); d.line([0, 44 * g, 6, 44 * g], fill=(255, 0, 0)); d.text((44 * g + 1, 6), str(round(x - r + 2 * r * g / 10)), fill=(255, 0, 0)); d.text((8, 44 * g - 5), str(round(y - r + 2 * r * g / 10)), fill=(255, 0, 0))
    T.append((a, c))
n = min(4, len(T)); s = Image.new('RGB', (n * 446, ((len(T) + n - 1) // n) * 460), '#999'); d = ImageDraw.Draw(s)
for k, (a, c) in enumerate(T): d.text((k % n * 446 + 3, k // n * 460 + 1), a, fill=(0, 0, 160)); s.paste(c, (k % n * 446, k // n * 460 + 14))
s.save(out, quality=88); print(s.size)
