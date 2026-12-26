# python3 -I outils/zoom.py sortie.jpg id:x,y,r ... : gros plans (coordonnées de la planche) sur l'image avec les noms
import sys, json
from PIL import Image, ImageDraw
out = sys.argv[1]; D = {x['id']: x for x in json.load(open('lam/d.json'))}; T = []
for a in sys.argv[2:]:
    i, v = a.split(':'); x, y, r = [int(z) for z in v.split(',')]; im = Image.open('lam/i/%sn.jpg' % i).convert('RGB'); k = 440 / (2 * r)
    c = im.crop((x - r, y - r, x + r, y + r)).resize((440, 440), Image.LANCZOS); d = ImageDraw.Draw(c)
    for g in range(0, 11): d.line([44 * g, 0, 44 * g, 6], fill=(255, 0, 0)); d.line([0, 44 * g, 6, 44 * g], fill=(255, 0, 0)); d.text((44 * g + 1, 6), str(round(x - r + 2 * r * g / 10)), fill=(255, 0, 0)); d.text((8, 44 * g - 5), str(round(y - r + 2 * r * g / 10)), fill=(255, 0, 0))
    T.append((a, c))
n = min(4, len(T)); s = Image.new('RGB', (n * 446, ((len(T) + n - 1) // n) * 460), '#999'); d = ImageDraw.Draw(s)
for k, (a, c) in enumerate(T): d.text((k % n * 446 + 3, k // n * 460 + 1), a, fill=(0, 0, 160)); s.paste(c, (k % n * 446, k // n * 460 + 14))
s.save(out, quality=88); print(s.size)
