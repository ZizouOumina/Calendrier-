# python3 -I outils/feuille.py <préfixe> <hauteur max> ids... : images de contrôle -r en 2 colonnes
import sys
from PIL import Image, ImageDraw
pre, hm, ids = sys.argv[1], int(sys.argv[2]), sys.argv[3:]; w = 930; feuilles = []; cur = None
for i in ids:
    im = Image.open('lam/%s-r.jpg' % i).convert('RGB'); e = min(w / im.width, 1.25); im = im.resize((round(im.width * e), round(im.height * e)), Image.LANCZOS)
    if cur is None or min(cur['h']) + im.height > hm: cur = {'h': [0, 0], 'l': []}; feuilles.append(cur)
    c = 0 if cur['h'][0] <= cur['h'][1] else 1
    if cur['h'][c] + im.height > hm: c = 1 - c
    if cur['h'][c] + im.height + 16 > hm + 60: cur = {'h': [0, 0], 'l': []}; feuilles.append(cur); c = 0
    cur['l'].append((i, im, c, cur['h'][c])); cur['h'][c] += im.height + 18
for n, f in enumerate(feuilles, 1):
    s = Image.new('RGB', (w * 2 + 8, max(f['h'])), '#bbb'); d = ImageDraw.Draw(s)
    for i, im, c, y in f['l']: d.text((c * (w + 8) + 4, y + 2), i, fill=(0, 0, 170)); s.paste(im, (c * (w + 8), y + 15))
    s.save('lam/f-%s%d.jpg' % (pre, n), quality=84); print('f-%s%d.jpg' % (pre, n), s.size, *[x[0] for x in f['l']])
