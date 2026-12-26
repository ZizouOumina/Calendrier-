# -*- coding: utf-8 -*-
"""Assemble la page « Images d'Anat ».

  python3 -B outils/images/construire.py <dossier de sortie> [groupe,groupe…]

Lit outils/images/datos/ : les photos d'histologie (d*.json), les planches d'anatomie (planches.json) et les images
du simulacro. Les images elles-mêmes viennent des cours et du simulacro : elles restent hors du dépôt, dans
<sortie>/i/ (page privée seulement). Une planche a deux images : <id>.jpg (sans les noms) et <id>n.jpg (avec).
Vérifie que chaque clé a sa définition, que chaque image existe et qu'aucun choix n'est en double.
Le 2e argument limite les groupes de planches mis en ligne (par défaut : tous)."""
import sys, os, json
ici = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, ici)
from diccionario import K, E
import laminas
out = sys.argv[1]
seuls = set(sys.argv[2].split(',')) if len(sys.argv) > 2 else None
page = os.path.join(ici, '..', '..', 'projets-claude/projet-dentaire/images/images-anat.html')
C = [dict(t='2.1', m=['2.1'], l='2.1', n='Sang'), dict(t='3.1', m=['3.1'], l='3.1', n='Épithéliums et glandes'),
     dict(t='3.2', m=['3.2'], l='3.2', n='Conjonctif'), dict(t='4', m=['4'], l='4', n='Peau'),
     dict(t='6.3', m=['6.3'], l='6.3', n='Cartilage et os'), dict(t='8', m=['8', '9.2'], l='8 et 9.2', n='Muscle'),
     dict(t='11', m=['11'], l='11', n='Tissu nerveux')]
CP = [dict(t='cra', l='6.1', n='Crâne'), dict(t='col', l='6.1', n='Colonne et thorax'), dict(t='mie', l='6.2', n='Os des membres'),
      dict(t='mca', l='7', n='Muscles tête et cou'), dict(t='mtr', l='7', n='Muscles du tronc'), dict(t='mmi', l='7', n='Muscles des membres'),
      dict(t='enc', l='10.1', n='Encéphale'), dict(t='med', l='10.2', n='Moelle et nerfs')]
lire = lambda f: json.load(open(os.path.join(ici, 'datos', f + '.json'), encoding='utf-8'))
photo = lambda i: os.path.exists(os.path.join(out, 'i', i + '.jpg'))
I, S, err = [], [], []
# planches : noms, réponses acceptées ; les clés portent un « . » pour ne pas se mêler à celles de l'histologie
dp = [x for x in lire('planches') if not seuls or x['t'] in seuls]
sima = lire('simulacro-anatomia')
for x in sima:
    x['noms'] = {laminas.clave(p[2]): p[2] for p in x['pts']}
    for p in x['pts']:
        p[2] = laminas.clave(p[2])
P = {'.' + k: v for k, v in laminas.structures(dp + sima).items()}
pb, _ = laminas.controle(dp, {k[1:]: v for k, v in P.items()})
for x in dp + sima:
    for p in x['pts']:
        p[2] = '.' + p[2]
E = {**E, **P}
for x in [y for f in ('d21', 'd31', 'd32', 'd4', 'd63', 'd8', 'd11') for y in lire(f)] + dp + sima + lire('simulacro'):
    y = {k: v for k, v in x.items() if k in ('id', 't', 'k', 'o', 'n', 'z', 'pts', 'w', 'h', 'nu', 'pl', 'ti') and v not in ('', None)}
    y.setdefault('pts', [])
    I.append(y)
    if x['t'] == 'sim':
        S.append(x['id'])
    if y.get('k') and y['k'] not in K:
        err.append('tissu inconnu %s %s' % (x['id'], y['k']))
    for p in y['pts']:
        if p[2] not in E and p[2] not in K:
            err.append('structure inconnue %s %s' % (x['id'], p[2]))
        if not all(0 <= v <= 100 for v in p[:2] + p[3:]):
            err.append('hors cadre %s %s' % (x['id'], p))
    if not photo(x['id']) or (y.get('pl') and x['t'] != 'sim' and not photo(x['id'] + 'n')):
        err.append('image absente ' + x['id'])
ids = [x['id'] for x in I]
if len(set(ids)) != len(ids):
    err.append('images en double')
nom = lambda k, *d: next((e[k]['n'] for e in d if k in e), k)
sig = laminas.sig
for dic, autre, cle in ((K, E, 'c'), (E, K, 'd')):
    for k, v in dic.items():
        if k[0] == '.':
            continue
        ns = [nom(c, dic, autre) for c in v.get(cle, [])]
        if len(ns) < 3:
            err.append('moins de 3 autres choix : ' + k)
        if len(set(ns)) != len(ns) or v['n'] in ns:
            err.append('choix en double : ' + k)
        ok = {sig(a) for a in v.get('a', [])} | {sig(v['n'])}
        for n in ns:
            if sig(n) in ok:
                err.append('un mauvais choix est juste : %s / %s' % (k, n))
if err:
    print('\n'.join(err)); sys.exit(1)
util = {p[2] for x in I for p in x['pts']}
E2 = {k: v for k, v in E.items() if k[0] != '.' or k in util}
C2 = C + [dict(c, m=[c['t']], pl=1) for c in CP if any(x['t'] == c['t'] for x in dp)]
D = json.dumps(dict(K=K, E=E2, I=I, C=C2, S=S), ensure_ascii=False, separators=(',', ':')).replace('<', '\\u003c')
busca = ("Un entraînement aux images de l'examen d'Anatomía I : photos d'histologie et planches d'anatomie (láminas) des cours, noms effacés, avec un numéro qui montre "
         "une structure. On choisit ses cours, puis on répond en espagnol avec 4 choix ou de tête, on complète une planche entière, ou on fait un examen noté comme le vrai. "
         "Les images ratées reviennent, et une vue montre toutes les images avec les réponses. Ressemble à un jeu de cartes d'anatomie et d'histologie.")
assert len(busca) < 600, len(busca)
h = open(page, encoding='utf-8').read().replace('/*BUSCA*/', busca.replace('"', '&quot;')).replace('/*DATOS*/', D)
open(os.path.join(out, 'index.html'), 'w', encoding='utf-8').write(h)
ph = [x for x in I if not x.get('pl')]; la = [x for x in I if x.get('pl')]
print('ok : %d photos (%d questions), %d planches (%d structures), page %d Ko' % (
    len(ph), sum(len(x['pts']) + (1 if x.get('k') else 0) for x in ph), len(la), sum(len(x['pts']) for x in la), len(h.encode()) // 1024))
