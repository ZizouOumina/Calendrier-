#!/usr/bin/env python3
"""Anat en tableaux : les cartes longues d'Anatomía I deviennent des tableaux.

Entrée : les lots écrits par la conversion (un JSON par lot : une liste de
{"tema", "tableaux": [{"titre", "colonnes", "lignes", "note"?}], "cartes": [guid]}).
Sorties :
  - projets-claude/projet-dentaire/fiches/anat-tableaux.json : les tableaux fusionnés ;
  - projets-claude/projet-dentaire/fiches/anat-en-tableaux.html : la page ;
  - le fichier Anki (chemin en argument) : toutes les cartes esencial, le tag
    « tableau » sur celles qui sont dans un tableau (à suspendre dans Anki).

Usage : python3 outils/fiches/anat_tableaux.py <fichier-anki.txt> <lot.json>...
"""
import html, json, re, sys
from pathlib import Path

RACINE = Path(__file__).resolve().parents[2]
CARTES = RACINE / 'projets-claude/projet-dentaire/cartes/anatomia-1'
DONNEES = RACINE / 'projets-claude/projet-dentaire/fiches/anat-tableaux.json'
PAGE = RACINE / 'projets-claude/projet-dentaire/fiches/anat-en-tableaux.html'
NOMS = {'1.1':'Homeostasis I','1.2':'Homeostasis II','2.1':'Fisiología de la sangre','2.2':'Hemostasia y coagulación',
        '2.3':'Grupos sanguíneos','3.1':'Histología y tejido epitelial','3.2':'Tejido conjuntivo','4':'Piel',
        '5':'Introducción a la anatomía','6.1':'Sistema esquelético I','6.2':'Sistema esquelético II',
        '6.3':'Tejido óseo y cartilaginoso','7':'Sistema muscular','8':'Tejido muscular',
        '9.1':'Fisiología del músculo esquelético','9.2':'Músculo cardíaco y liso','10.1':'Sistema nervioso I',
        '10.2':'Sistema nervioso II','11':'Tejido nervioso','12.1':'Potencial de acción','12.2':'Transmisión sináptica',
        '13.1':'Sistema somatosensorial','13.2':'Sistema nervioso autónomo','14':'Mucosa oral','15':'Labios, lengua, paladar'}
ordre = lambda t: [int(x) for x in t.split('.')]
COURTE = 100   # une réponse de 100 caractères ou moins reste une carte Anki (elle est aussi dans les tableaux)


def lire_cartes():
    """tema -> liste de (question, réponse, paquet, guid) des cartes esencial, dans l'ordre du fichier."""
    out = {}
    for f in CARTES.glob('tema-*.txt'):
        t = re.fullmatch(r'tema-([\d.]+)\.txt', f.name).group(1)
        rows = []
        for line in f.read_text(encoding='utf-8').split('\n'):
            if not line.strip() or line.startswith('#'):
                continue
            c = line.split('\t')
            assert len(c) == 5 and c[4] in ('esencial', 'detalle'), (f.name, line[:60])
            if c[4] == 'esencial':
                rows.append(tuple(c[:4]))
        out[t] = rows
    return out


def fusionner(lots, cartes):
    par_tema = {}
    if DONNEES.exists():
        for s in json.loads(DONNEES.read_text(encoding='utf-8')):
            par_tema[s['tema']] = s
    for lot in lots:
        for s in json.loads(Path(lot).read_text(encoding='utf-8')):
            t = str(s['tema'])
            assert t in NOMS, t
            guids = {g for *_, g in cartes[t]}
            assert len(s['cartes']) == len(set(s['cartes'])), (t, 'doublon')
            assert set(s['cartes']) <= guids, (t, set(s['cartes']) - guids)
            for tb in s['tableaux']:
                assert tb['titre'] and len(tb['colonnes']) >= 2, (t, tb.get('titre'))
                for r in tb['lignes']:
                    assert len(r) == len(tb['colonnes']), (t, tb['titre'], r)
            par_tema[t] = {'tema': t, 'nom': NOMS[t], 'tableaux': s['tableaux'], 'cartes': s['cartes']}
    return [par_tema[t] for t in sorted(par_tema, key=ordre) if par_tema[t]['tableaux']]


GABARIT = '''<!DOCTYPE html>
<html lang="fr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>Anat en tableaux</title>
<meta name="claude:search" content="Fiches de révision d'anatomie et physiologie I en tableaux, du tema 1.1 au 15, tirées des cartes Anki trop longues : homéostasie, sang, tissus, peau, squelette, muscles, système nerveux, cavité buccale. On lit un tableau, on le cache et on le redessine de mémoire. Page sobre avec un onglet par cours ; aussi appelée fiche de synthèse ou aide-mémoire.">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;600;700&display=swap" rel="stylesheet">
<style>
:root{color-scheme:light dark;--bg:#ffffff;--ink:#14161a;--mut:#5b6670;--line:#dfe5e8;--acc:#0b5d63;--soft:#eef5f5}
@media (prefers-color-scheme:dark){:root:not([data-theme=light]){--bg:#0d1416;--ink:#e6edef;--mut:#9aa8ae;--line:#22333a;--acc:#62c6cd;--soft:#13222a}}
:root[data-theme=light]{color-scheme:light}
:root[data-theme=dark]{color-scheme:dark;--bg:#0d1416;--ink:#e6edef;--mut:#9aa8ae;--line:#22333a;--acc:#62c6cd;--soft:#13222a}
*{box-sizing:border-box;min-width:0}
html{scroll-padding-top:72px}
body{margin:0;background:var(--bg);color:var(--ink);font:16px/1.5 Inter,system-ui,-apple-system,"Segoe UI",sans-serif;overflow-x:clip}
body::before{content:"";position:fixed;top:0;left:0;right:0;height:env(safe-area-inset-top,0px);background:var(--bg);z-index:3}
.w{max-width:980px;margin:0 auto;padding-left:max(5vw,16px,env(safe-area-inset-left,0px));padding-right:max(5vw,16px,env(safe-area-inset-right,0px))}
header{padding-block:28px 6px}
h1{font-size:clamp(32px,6vw,46px);line-height:1.05;margin:0 0 10px;color:var(--acc)}
.lead{font-size:17px;margin:0 0 12px;max-width:64ch}
.soir{background:var(--soft);border-radius:12px;padding:14px 16px;margin:14px 0 4px}
.soir p{margin:4px 0}
.stats{color:var(--mut);font-size:14px;margin:10px 0 0}
nav{position:sticky;top:env(safe-area-inset-top,0px);background:var(--bg);z-index:2;border-bottom:1px solid var(--line)}
nav .w{display:flex;gap:8px;overflow-x:auto;padding-block:10px}
nav a{flex:none;font-size:14px;padding:10px 14px;border:1px solid var(--line);border-radius:999px;color:var(--ink);text-decoration:none}
nav a:focus-visible,footer a:focus-visible{outline:2px solid var(--acc);outline-offset:2px}
section{padding-block:24px 8px;border-bottom:1px solid var(--line)}
h2{font-size:24px;line-height:1.15;margin:0 0 6px}
h2 small{color:var(--mut);font-weight:600;font-size:15px;margin-left:8px}
h3{font-size:17px;margin:18px 0 0;color:var(--acc)}
.t{overflow-x:auto}
table{width:100%;border-collapse:collapse;font-size:15px;margin:8px 0}
th{text-align:left;font-size:13px;color:var(--mut);font-weight:600;border-bottom:2px solid var(--line);padding:6px 8px}
td{border-bottom:1px solid var(--line);padding:8px;vertical-align:top}
td:first-child{font-weight:600}
.note{color:var(--mut);font-size:14px;margin:2px 0 10px}
footer{padding-block:24px 48px;color:var(--mut);font-size:14px}
footer a{color:var(--acc)}
@media(max-width:600px){table{font-size:14px}.stack thead{display:none}.stack tr{display:grid;padding-block:8px;border-bottom:1px solid var(--line)}.stack td{display:block;border:0;padding:3px 8px}.stack td::before{content:attr(data-l);display:block;font-size:12px;color:var(--mut);font-weight:600}.stack td:first-child::before{display:none}}
</style>
</head>
<body>
<header class="w">
  <h1>Anat en tableaux</h1>
  <p class="lead">Tes cartes d'Anat trop longues, rangées en tableaux, cours par cours. Elles sortent d'Anki : c'est ici que tu les apprends. Les cartes courtes restent dans Anki.</p>
  <div class="soir">
    <p><b>Méthode :</b> lis le tableau 3 min, cache-le, redessine-le de tête, corrige en rouge.</p>
    <p><b>Après chaque cours :</b> ses tableaux, puis ses QCM.</p>
  </div>
  <p class="stats">__STATS__</p>
</header>
<nav aria-label="Cours"><div class="w" id="nav"></div></nav>
<main class="w" id="m"><p>Chargement des tableaux…</p></main>
<footer class="w">
  <p>Tiré de tes cartes esencial d'Anat, sans rien ajouter. Le détail (detalle) n'y est pas.</p>
  <p><a href="https://claude.ai/artifact/XPTzcvLK5pHJPna2ob93a2">Mes tableaux d'Anat (tes pièges)</a> · <a href="https://claude.ai/artifact/4vcH7aPNbP5bzGHQwibx6S">Page QCM</a> · <a href="https://claude.ai/artifact/5EPGPPsGK3z4bYjix6Vo99">Programme des examens</a></p>
</footer>
<script type="application/json" id="data">__DATA__</script>
<script>
{
const D = JSON.parse(document.getElementById('data').textContent);
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const id = t => 't' + t.replace('.', '-');
const tab = tb => `<h3>${esc(tb.titre)}</h3><div class="t"><table class="${tb.colonnes.length > 3 ? 'stack' : ''}"><thead><tr>${
  tb.colonnes.map(c => `<th>${esc(c)}</th>`).join('')}</tr></thead><tbody>${
  tb.lignes.map(r => `<tr>${r.map((c, i) => `<td data-l="${esc(tb.colonnes[i])}">${esc(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>${
  tb.note ? `<p class="note">${esc(tb.note)}</p>` : ''}`;
document.getElementById('m').innerHTML = D.map(s => `<section id="${id(s.tema)}"><h2>${esc(s.tema)} · ${esc(s.nom)}<small>${
  s.tableaux.length} tableau${s.tableaux.length > 1 ? 'x' : ''}</small></h2>${s.tableaux.map(tab).join('')}</section>`).join('');
document.getElementById('nav').innerHTML = D.map(s => `<a href="#${id(s.tema)}">${esc(s.tema)}</a>`).join('');
}
</script>
</body>
</html>
'''


def main():
    anki, lots = sys.argv[1], sys.argv[2:]
    cartes = lire_cartes()
    D = fusionner(lots, cartes)
    DONNEES.write_text(json.dumps(D, ensure_ascii=False, indent=1) + '\n', encoding='utf-8')
    rep = {g: a for v in cartes.values() for q, a, d, g in v}
    couvertes = {g for s in D for g in s['cartes'] if len(rep[g]) > COURTE}
    total = sum(len(cartes[s['tema']]) for s in D)
    ntab = sum(len(s['tableaux']) for s in D)
    r = total - len(couvertes)
    stats = '%d tableaux sur %d cours · sur ces cours, %d cartes passent en tableaux et %d %s dans Anki.' % (
        ntab, len(D), len(couvertes), r, 'reste' if r < 2 else 'restent')
    tous, faits = sorted(NOMS, key=ordre), {s['tema'] for s in D}
    trous, run = [], []
    for t in tous + [None]:
        if t is not None and t not in faits:
            run.append(t)
        elif run:
            trous.append(run[0] if len(run) == 1 else '%s à %s' % (run[0], run[-1])); run = []
    if trous:
        stats += ' Pas encore en tableaux : %s.' % ' et '.join(trous)
    data = json.dumps([{k: s[k] for k in ('tema', 'nom', 'tableaux')} for s in D], ensure_ascii=False).replace('<', '\\u003c')
    PAGE.write_text(GABARIT.replace('__STATS__', html.escape(stats)).replace('__DATA__', data), encoding='utf-8')
    head = ['#separator:Tab', '#html:false', '#notetype:Basique', '#tags:anatomia-1',
            '#deck column:3', '#guid column:4', '#tags column:5']
    rows = []
    for t in sorted(cartes, key=ordre):
        for q, a, deck, g in cartes[t]:
            rows.append('\t'.join([q, a, deck, g, 'tema-%s esencial%s' % (t, ' tableau' if g in couvertes else '')]))
    Path(anki).write_text('\n'.join(head + rows) + '\n', encoding='utf-8')
    for s in D:
        n = len(cartes[s['tema']]); k = len([g for g in s['cartes'] if g in couvertes])
        print('%-5s %2d tableaux · %3d en tableaux · %3d restent' % (s['tema'], len(s['tableaux']), k, n - k))
    print(stats)


if __name__ == '__main__':
    main()
