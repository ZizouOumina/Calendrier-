# python3 -I outils/ocr.py <image> <boîte x0,y0,x1,y1 ou -> <id> <dossier> : repère les légendes d'une planche (texte, boîte, départ du trait)
import sys, subprocess, os, json, csv, io
import numpy as np
from PIL import Image, ImageDraw
src, bx, ID, out = sys.argv[1:5]
im = Image.open(src).convert('RGB')
if bx != '-': im = im.crop(tuple(int(v) for v in bx.split(',')))
W, H = im.size
CX = float(sys.argv[5]) if len(sys.argv) > 5 else .5
k = 3 if W < 1300 else 2
g = im.convert('L').resize((W * k, H * k), Image.LANCZOS)
tmp = os.path.join(out, ID + '-x.png'); g.save(tmp)
r = subprocess.run(['tesseract', tmp, '-', '-l', 'spa', '--psm', '11', 'tsv'], capture_output=True, text=True).stdout
os.remove(tmp)
B = np.asarray(im.convert('L')).astype(int); mots = []
for d in csv.DictReader(io.StringIO(r), delimiter='\t', quoting=csv.QUOTE_NONE):
    t = (d['text'] or '').strip()
    if d['level'] != '5' or not t or float(d['conf']) < 25: continue
    x, y, w, h = (int(d[c]) / k for c in ('left', 'top', 'width', 'height'))
    if not any(c.isalnum() for c in t) or h > 40 or h < 4: continue
    mots.append([x, y, x + w, y + h, t, float(d['conf'])]) if (B[max(0, int(y) - 1):int(y + h) + 2, max(0, int(x) - 1):int(x + w) + 2] > 226).mean() > .42 else None
hm = float(np.median([m[3] - m[1] for m in mots])) if mots else 10
# mots -> lignes
mots.sort(key=lambda m: ((m[1] + m[3]) / 2, m[0])); lignes = []
for m in mots:
    cy = (m[1] + m[3]) / 2
    for l in lignes:
        if abs((l[1] + l[3]) / 2 - cy) < hm * .6 and -3 < m[0] - l[2] < hm * 1.1 or abs((l[1] + l[3]) / 2 - cy) < hm * .6 and -3 < l[0] - m[2] < hm * 1.1:
            l[4].append(m); l[0] = min(l[0], m[0]); l[1] = min(l[1], m[1]); l[2] = max(l[2], m[2]); l[3] = max(l[3], m[3]); break
    else: lignes.append([m[0], m[1], m[2], m[3], [m]])
for l in lignes: l[4] = ' '.join(m[4] for m in sorted(l[4], key=lambda m: m[0]))
# traits : pixels sombres et fins au bord d'une ligne de texte
A = np.asarray(im.convert('L')).astype(int)
def trait(l):
    x0, y0, x1, y1 = [int(round(v)) for v in l[:4]]; h = max(6, y1 - y0); best = None
    cs = [('d', range(x1 + 2, min(W - 1, x1 + 16))), ('g', range(x0 - 3, max(0, x0 - 17), -1))]
    if (x0 + x1) / 2 > W * CX: cs.reverse()
    for cote, xs in cs:
        if best: break
        for i, x in enumerate(xs):
            col = A[max(0, y0 - 3):min(H, y1 + 4), x]
            if not len(col): continue
            s = np.where(col < 130)[0]
            if 1 <= len(s) <= 4 and s[-1] - s[0] < 5:
                y = max(0, y0 - 3) + float(s.mean())
                # le trait continue ?
                xx = x + (8 if cote == 'd' else -8)
                if 0 <= xx < W:
                    c2 = A[max(0, int(y) - 7):min(H, int(y) + 8), xx]
                    if (c2 < 150).any():
                        if best is None or i < best[0]: best = (i, cote, x, round(y, 1))
                break
    return best
labs = []
for l in lignes: l.append(trait(l))
lignes.sort(key=lambda l: (l[0] > W / 2, l[1]))
# lignes empilées -> une légende ; une ligne qui a son trait commence une nouvelle légende
for l in sorted(lignes, key=lambda l: l[1]):
    for b in reversed(labs):
        dy = l[1] - b['b'][3]
        if -4 < dy < hm * .95 and (abs(l[0] - b['x0']) < hm * 1.2 or abs(l[2] - b['b'][2]) < hm) and not (l[5] and b['t']):
            b['n'] += ' ' + l[4]; b['b'] = [min(b['b'][0], l[0]), b['b'][1], max(b['b'][2], l[2]), l[3]]; b['t'] = b['t'] or l[5]; break
    else: labs.append({'n': l[4], 'b': [l[0], l[1], l[2], l[3]], 'x0': l[0], 't': l[5]})
L = []
for i, b in enumerate(sorted(labs, key=lambda b: ((b['b'][0] + b['b'][2]) / 2 > W / 2, b['b'][1]))):
    x0, y0, x1, y1 = b['b']; t = b['t']
    L.append({'i': i, 'n': b['n'], 'b': [round(x0 - 2), round(y0 - 2), round(x1 + 2), round(y1 + 2)], 'p': [t[2], round(t[3]), t[1]] if t else None})
json.dump({'src': src, 'box': bx, 'w': W, 'h': H, 'l': L}, open(os.path.join(out, ID + '.json'), 'w'), ensure_ascii=False, indent=0)
c = im.copy(); d = ImageDraw.Draw(c)
for v in L:
    d.rectangle(v['b'], outline=(255, 0, 0) if v['p'] else (0, 0, 255)); d.text((v['b'][0] + 1, v['b'][1] - 10), str(v['i']), fill=(255, 0, 255))
    if v['p']: x, y = v['p'][:2]; d.ellipse([x - 3, y - 3, x + 3, y + 3], fill=(0, 160, 0))
c.save(os.path.join(out, ID + '-c.jpg'), quality=90)
print('##', ID, W, H, '\n' + ' | '.join('%d%s %s' % (v['i'], '' if v['p'] else '-', v['n']) for v in L))
