# python3 -I outils/lamina.py <spec.json> <dossier lam> <dossier photos> <données.json> [ids...]  : planche vide + version avec les noms
# spec : {id: {t, ti, l: [[idx|boîte, "Nombre", {p:[x,y,c], f:[x,y], b:boîte}], ...], x: [idx|boîte à effacer], k: [idx à garder]}}
import sys, os, json, math, re, unicodedata
import numpy as np
from PIL import Image, ImageDraw, ImageFont
sys.path.insert(0, os.path.dirname(os.path.abspath(sys.argv[1])))
spec = json.load(open(sys.argv[1])); lam, dst, dat = sys.argv[2:5]; veut = sys.argv[5:]
F = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 12)
def slug(s): return re.sub(r'[^a-z0-9]+', '_', ''.join(c for c in unicodedata.normalize('NFD', s.lower()) if unicodedata.category(c) != 'Mn')).strip('_')
def crete(A, x, y, a):
    H, W = A.shape; px, py = -math.sin(a), math.cos(a)
    def g(o):
        X, Y = int(round(x + px * o)), int(round(y + py * o))
        return A[Y, X] if 0 <= X < W and 0 <= Y < H else 255
    c = min(g(-1), g(0), g(1)); return min((g(3) + g(4)) / 2, (g(-3) + g(-4)) / 2) - c
def course(A, x, y, a, maxi=900, dens=.86):
    ok = 0; L = 0; som = 0; hist = []; bs = 0
    for r in range(1, maxi):
        X, Y = x + math.cos(a) * r, y + math.sin(a) * r
        if not (1 <= X < A.shape[1] - 1 and 1 <= Y < A.shape[0] - 1): break
        c = crete(A, X, Y, a); v = c > 20; hist.append(v); ok += v; som += min(c, 80) if v else 0
        if v and ok / r >= dens and sum(hist[-8:]) >= min(6, len(hist)): L = r; bs = som
        if r > 30 and ok / r < .6: break
        if len(hist) > 26 and not any(hist[-26:]): break
    return L, bs
def meilleur(A, x, y, centre, ouv, mini=8):
    best = None
    for i in range(int(-ouv * 2), int(ouv * 2) + 1):
        a = centre + math.radians(i / 2); L, s = course(A, x, y, a)
        if L >= mini and (best is None or s > best[1]): best = (L, s, a)
    return best
def neutre(C, x, y, a, L):
    n = 0; t = 0
    for r in range(3, int(L)):
        X, Y = int(round(x + math.cos(a) * r)), int(round(y + math.sin(a) * r))
        z = C[max(0, Y - 1):Y + 2, max(0, X - 1):X + 2].reshape(-1, 3); q = z[z.sum(1).argmin()]; t += 1
        n += int(q.max()) - int(q.min()) < 40 and q.max() < 135
    return n / max(1, t)
def trace(A, C, p, coude=None):
    x, y, c = p; centre = {'d': 0, 'g': math.pi, 'b': math.pi / 2, 'h': -math.pi / 2}[c]
    b = meilleur(A, x, y, centre, 82)
    if not b: return [x, y], None
    ex, ey = x + math.cos(b[2]) * b[0], y + math.sin(b[2]) * b[0]
    if coude == 0: return [ex, ey], None
    n = None; m1 = b[1] / b[0]
    for i in range(-240, 241, 2):
        d = i / 2
        if abs(d) < 9: continue
        a = b[2] + math.radians(d); L, s = course(A, ex, ey, a, dens=.92)
        if L >= (10 if coude else 18) and s / L > m1 * .7 and (coude or neutre(C, ex, ey, a, L) > .72) and (n is None or s > n[1]): n = (L, s, a)
    if n: return [ex + math.cos(n[2]) * n[0], ey + math.sin(n[2]) * n[0]], [ex, ey]
    return [ex, ey], None
def cherche(A, b, cote, portee=36):
    H, W = A.shape; x0, y0, x1, y1 = b; best = None; centre = {'d': 0, 'g': math.pi, 'b': math.pi / 2, 'h': -math.pi / 2}[cote]
    for k in range(1, portee):
        if cote in 'dg':
            x = x1 + k if cote == 'd' else x0 - k
            if not 2 <= x < W - 2: break
            col = A[max(0, y0 - 5):min(H, y1 + 6), x]; o = max(0, y0 - 5)
        else:
            y = y1 + k if cote == 'b' else y0 - k
            if not 2 <= y < H - 2: break
            col = A[y, max(0, x0 - 8):min(W, x1 + 9)]; o = max(0, x0 - 8)
        n = np.where(col < 165)[0]
        if not len(n): continue
        for g in np.split(n, np.where(np.diff(n) > 1)[0] + 1):
            if len(g) > 7: continue
            q = o + float(g.mean()); P = (x, q) if cote in 'dg' else (q, y)
            m = meilleur(A, P[0], P[1], centre, 78, 16)
            if m and m[0] > 22 and (best is None or m[1] - 6 * k > best[0]): best = (m[1] - 6 * k, [round(P[0]), round(P[1]), cote])
        if best and k > 12: break
    return best and best[1]
BLANC = []; RC = []; GARDE = []; LET = []; ESP = []; NOIR = []
def lire(txt, auto):
    """mini-langage : N (avec son trait) ; N=Nombre ; N+M=Nombre ; N- ; N>b (côté) ; N@x,y,d (départ) ; N!x,y (arrivée) ; N^x,y (coude) ; N~0 (sans coude) ; #x0,y0,x1,y1=Nombre ; x:N"""
    R = {i: {} for i, v in auto.items() if v['p']}; nom = {i: v['n'] for i, v in auto.items()}; X = []; neuf = 0
    for e in [e.strip() for e in txt.replace('\n', ';').split(';') if e.strip()]:
        g, _, n = e.partition('=')
        if g.startswith('w:'): BLANC.append([int(v) for v in g[2:].split(',')]); continue
        if g.startswith('r:'): RC[:] = [int(v) for v in g[2:].split(',')]; continue
        if g.startswith('k:'): GARDE[:] = [int(v) for v in g[2:].split('+')]; continue
        if g == 'lettres': LET.append(1); continue
        if g == 'esp': ESP.append(1); continue
        if g == 'rien': R.clear(); GARDE[:] = list(auto); continue
        if g == 'noir': NOIR.append(1); continue
        if g.startswith('x:'): X += [int(v) for v in g[2:].split('+')]; [R.pop(int(v), None) for v in g[2:].split('+')]; continue
        if g.endswith('-') and g[:-1].isdigit(): R.pop(int(g[:-1]), None); continue
        q = {}
        for sep, cle in (('~', 'c'), ('!', 'f'), ('^', 'm'), ('@', 'p'), ('>', 'cote')):
            m = re.search(re.escape(sep) + r'([^~!^@>=]+)', g)
            if m:
                v = m.group(1); g = g.replace(m.group(0), '')
                q[cle] = int(v) if cle == 'c' else v if cle == 'cote' else [int(z) if z.lstrip('-').isdigit() else z for z in v.split(',')]
        if g.startswith('#'):
            neuf -= 1; auto[neuf] = {'i': neuf, 'n': n, 'b': [int(v) for v in g[1:].split(',')], 'p': None}; R[neuf] = q; nom[neuf] = n; continue
        ids = [int(v) for v in g.split('+')]; i = ids[0]
        for z in ids[1:]: R.pop(z, None)
        bs = [auto[z]['b'] for z in ids]; u = [min(b[0] for b in bs), min(b[1] for b in bs), max(b[2] for b in bs), max(b[3] for b in bs)]
        if len(ids) > 1: q['avec'] = ids[1:]; q['u'] = u
        if not auto[i]['p']:
            for z in ids[1:]:
                if auto[z]['p']: auto[i]['p'] = auto[z]['p']; break
        R[i] = q
        if n: nom[i] = n
    return [[i, nom[i], q] for i, q in R.items()], X
def lettres(im, pres):
    """efface les lettres qui restent : petites taches sombres isolées sur du blanc"""
    G = np.asarray(im.convert('L')).astype(int); M = G < 175; H, W = M.shape; vu = np.zeros_like(M); n = 0; d = ImageDraw.Draw(im)
    for y, x in zip(*np.where(M)):
        if vu[y, x]: continue
        pile = [(y, x)]; vu[y, x] = True; x0 = x1 = x; y0 = y1 = y; k = 0; grand = False
        while pile:
            b, a = pile.pop(); k += 1; x0, x1, y0, y1 = min(x0, a), max(x1, a), min(y0, b), max(y1, b)
            for v in range(max(0, b - 1), min(H, b + 2)):
                for u in range(max(0, a - 1), min(W, a + 2)):
                    if M[v, u] and not vu[v, u]: vu[v, u] = True; pile.append((v, u))
        w, h = x1 - x0 + 1, y1 - y0 + 1
        if h > 19 or w > 34 or (h <= 3 and w >= 9): continue
        if not any(x1 > b[0] - 45 and x0 < b[2] + 45 and y1 > b[1] - 22 and y0 < b[3] + 22 for b in pres): continue
        z = np.concatenate([G[max(0, y0 - 3):max(0, y0 - 1), max(0, x0 - 2):x1 + 3].ravel(), G[y1 + 2:y1 + 4, max(0, x0 - 2):x1 + 3].ravel()])
        if z.size and (z > 222).mean() > .8: d.rectangle([x0 - 1, y0 - 1, x1 + 1, y1 + 1], fill=(255, 255, 255)); n += 1
    return n
D = json.load(open(dat)) if os.path.exists(dat) else []
D = {x['id']: x for x in D}
for ID, s in spec.items():
    if veut and ID not in veut: continue
    o = json.load(open(os.path.join(lam, s.get('de', ID) + '.json'))); im = Image.open(o['src']).convert('RGB')
    if o['box'] != '-': im = im.crop(tuple(int(v) for v in o['box'].split(',')))
    W, H = im.size; A = np.asarray(im.convert('L')).astype(int); C = np.asarray(im).astype(int); auto = {v['i']: v for v in o['l']}
    BLANC.clear(); RC.clear(); GARDE.clear(); LET.clear(); ESP.clear(); NOIR.clear(); s['l'], ext = lire(s['d'], auto); s['x'] = s.get('x', []) + ext
    for e in s['l']:
        if e[1].isupper() or sum(c.isupper() for c in e[1]) > len(e[1]) * .45: e[1] = e[1][0] + e[1][1:].lower()
        e[1] = e[1][0].upper() + e[1][1:]; e[1] = e[1].strip(' .:-|')
    if NOIR:
        for c0 in ((0, 0), (W - 1, 0), (0, H - 1), (W - 1, H - 1), (W // 2, 0), (W // 2, H - 1)):
            if max(im.getpixel(c0)) < 60: ImageDraw.floodfill(im, c0, (255, 255, 255), thresh=70)
        A = np.asarray(im.convert('L')).astype(int); C = np.asarray(im).astype(int)
    orig = im.copy(); d = ImageDraw.Draw(im); pris = set(); eff = []; pts = []; cad = []; notes = []
    def boite(v): return auto[v]['b'] if isinstance(v, int) else v
    for e in s['l']:
        q = e[2] if len(e) > 2 else {}; v = e[0]
        if isinstance(v, int): pris.add(v)
        bo = q.get('b') or boite(v); eff.append(bo)
        for z in q.get('avec', []):
            eff.append(boite(z)); pris.add(z) if isinstance(z, int) else None
        p = q.get('p') or (None if q.get('cote') else auto[v]['p'])
        z = q.get('u') or bo
        if p and 'p' not in q and q.get('u') and not (p[2] == 'd' and p[0] >= z[2] - 3 or p[2] == 'g' and p[0] <= z[0] + 3): p = None
        if not p:
            z = q.get('u') or bo; ordre = [q['cote']] if q.get('cote') else ['d', 'g'] if (z[0] + z[2]) / 2 < W * s.get('cx', .5) else ['g', 'd']
            for o1 in ordre:
                p = cherche(A, z, o1)
                if p: break
        if not p: notes.append('SANS TRAIT ' + e[1]); continue
        f, m = (q['f'], q.get('m')) if 'f' in q else trace(A, C, p, q.get('c'))
        pts.append((e[1], p, f, m)); cad.append(z)
    for z in s.get('x', []):
        eff.append(boite(z)); pris.add(z) if isinstance(z, int) else None
    for i, v in auto.items():             # le reste du texte sur fond blanc s'efface aussi
        if i in pris or i in GARDE: continue
        x0, y0, x1, y1 = [max(0, c) for c in v['b']]; z = A[y0:y1, x0:x1]
        if not z.size: continue
        c3 = C[y0:y1, x0:x1].reshape(-1, 3); som = c3[c3.max(1) < 225]; blanc = (c3.min(1) > 236).mean()
        gris = ((som.max(1) - som.min(1)) < 34).mean() if len(som) else 1
        if blanc > .45 and gris > .8: eff.append(v['b'])
    eff += BLANC
    fond = tuple(s.get('fond', [255, 255, 255]))
    m0 = 5 if NOIR else 0
    for b in eff: d.rectangle([b[0] - m0, b[1] - m0, b[2] + m0, b[3] + m0], fill=fond)
    if not LET: lettres(im, eff)
    Z = np.asarray(im).copy(); Z[Z.min(2) > 236] = 255; im = Image.fromarray(Z)
    rc = RC and list(RC)
    if ESP:
        orig = im.copy(); do = ImageDraw.Draw(orig); fo = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 15 if W > 800 else 13)
        for (n, p, f, m), b in zip(pts, cad):
            w = do.textlength(n, font=fo); h = 17; tx = b[2] - w - 3 if p[2] == 'd' else b[0] + 3 if p[2] == 'g' else (b[0] + b[2] - w) / 2; tx = max(1, min(W - w - 1, tx)); ty = (b[1] + b[3]) / 2 - h / 2
            do.rectangle([tx - 3, ty - 2, tx + w + 3, ty + h + 1], fill=(255, 255, 255)); do.text((tx, ty), n, fill=(20, 20, 20), font=fo)
    if rc:
        def coupe(a):
            z = Image.new('RGB', (rc[2] - rc[0], rc[3] - rc[1]), (255, 255, 255)); z.paste(a, (-rc[0], -rc[1])); return z
        im = coupe(im); orig = coupe(orig); W2, H2 = im.size
    else: rc = [0, 0]; W2, H2 = W, H
    c = im.copy(); dc = ImageDraw.Draw(c); R = []
    for i, (n, p, f, m) in enumerate(pts):
        P = [(p[0] - rc[0], p[1] - rc[1])] + ([(m[0] - rc[0], m[1] - rc[1])] if m else []) + [(f[0] - rc[0], f[1] - rc[1])]
        dc.line(P, fill=(0, 90, 255), width=2); dc.ellipse([P[-1][0] - 4, P[-1][1] - 4, P[-1][0] + 4, P[-1][1] + 4], outline=(255, 0, 200), width=2)
        w = dc.textlength(n, font=F); tx = P[0][0] - w - 6 if p[2] == 'd' else P[0][0] + 6 if p[2] == 'g' else P[0][0] - w / 2; tx = max(0, min(W2 - w, tx))
        dc.text((tx, P[0][1] - (7 if p[2] in 'dg' else 16 if p[2] == 'b' else -4)), n, fill=(200, 0, 0), font=F)
        r = [round(P[-1][0] / W2 * 100, 1), round(P[-1][1] / H2 * 100, 1), slug(n), round(P[0][0] / W2 * 100, 1), round(P[0][1] / H2 * 100, 1)]
        if m: r += [round(P[1][0] / W2 * 100, 1), round(P[1][1] / H2 * 100, 1)]
        R.append(r)
        if not all(0 <= v <= 100 for v in r if not isinstance(v, str)): notes.append('HORS CADRE ' + n)
    im.save(os.path.join(dst, ID + '.jpg'), quality=86); orig.save(os.path.join(dst, ID + 'n.jpg'), quality=86)
    c.save(os.path.join(lam, ID + '-r.jpg'), quality=88)
    D[ID] = {'id': ID, 't': s['t'], 'ti': s['ti'], 'pl': 1, 'w': W2, 'h': H2, 'pts': R, 'noms': {r[2]: n for r, (n, *_) in zip(R, pts)}}
    print(ID, W2, H2, len(R), 'structures', *notes, sep=' | ')
json.dump(list(D.values()), open(dat, 'w'), ensure_ascii=False)
