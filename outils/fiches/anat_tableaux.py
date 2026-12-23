#!/usr/bin/env python3
"""Anat en tableaux : le cours d'Anatomía I en tableaux, tirés des cartes esencial.

Entrée : les lots écrits par la conversion (un JSON par lot : une liste de
{"tema", "tableaux": [{"titre", "colonnes", "lignes", "note"?}], "cartes": [guid]}).
Sorties :
  - projets-claude/projet-dentaire/fiches/anat-tableaux.json : les tableaux fusionnés ;
  - projets-claude/projet-dentaire/fiches/anat-en-tableaux.html : la page.
Les cartes Anki légères sont faites à part (anat_cartes_legeres.py).

Usage : python3 outils/fiches/anat_tableaux.py <lot.json>...
"""
import html, json, re, sys
from pathlib import Path

RACINE = Path(__file__).resolve().parents[2]
CARTES = RACINE / 'projets-claude/projet-dentaire/cartes/anatomia-1'
DONNEES = RACINE / 'projets-claude/projet-dentaire/fiches/anat-tableaux.json'
PAGE = RACINE / 'projets-claude/projet-dentaire/fiches/anat-en-tableaux.html'
PIEGES = RACINE / 'projets-claude/projet-dentaire/fiches/anat-pieges.json'  # « Tes pièges » : écrit à la main d'après ses QCM
DETAILS = RACINE / 'projets-claude/projet-dentaire/fiches/anat-details.json'  # « détails relous » : listes, chiffres, detalle, cours par cours
HORS = {'14', '15'}  # pas à l'examen
NOMS = {'1.1':'Homeostasis I','1.2':'Homeostasis II','2.1':'Fisiología de la sangre','2.2':'Hemostasia y coagulación',
        '2.3':'Grupos sanguíneos','3.1':'Histología y tejido epitelial','3.2':'Tejido conjuntivo','4':'Piel',
        '5':'Introducción a la anatomía','6.1':'Sistema esquelético I','6.2':'Sistema esquelético II',
        '6.3':'Tejido óseo y cartilaginoso','7':'Sistema muscular','8':'Tejido muscular',
        '9.1':'Fisiología del músculo esquelético','9.2':'Músculo cardíaco y liso','10.1':'Sistema nervioso I',
        '10.2':'Sistema nervioso II','11':'Tejido nervioso','12.1':'Potencial de acción','12.2':'Transmisión sináptica',
        '13.1':'Sistema somatosensorial','13.2':'Sistema nervioso autónomo','14':'Mucosa oral','15':'Labios, lengua, paladar'}
ordre = lambda t: [int(x) for x in t.split('.')]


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
<meta name="claude:search" content="Fiches de révision d'anatomie et physiologie I en tableaux : d'abord les pièges tirés des erreurs de QCM, puis les détails longs à apprendre, cours par cours (listes, chiffres, séquences, qui fait quoi), et les résumés de chaque cours repliés en bas. On lit un tableau, on le cache et on le redessine de mémoire. Page sobre avec un onglet par cours, comme un cahier de fiches.">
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
h2.g{font-size:21px;margin:30px 0 4px}
details>summary{cursor:pointer;font-weight:700;font-size:20px;padding:18px 0;border-bottom:1px solid var(--line)}
details>summary:focus-visible{outline:2px solid var(--acc);outline-offset:2px}
summary small{color:var(--mut);font-weight:600;font-size:15px;margin-left:8px}
footer a{color:var(--acc)}
@media(max-width:600px){table{font-size:14px}.stack thead{display:none}.stack tr{display:grid;padding-block:8px;border-bottom:1px solid var(--line)}.stack td{display:block;border:0;padding:3px 8px}.stack td::before{content:attr(data-l);display:block;font-size:12px;color:var(--mut);font-weight:600}.stack td:first-child::before{display:none}}
</style>
</head>
<body>
<header class="w">
  <h1>Anat en tableaux</h1>
  <p class="lead">Les détails relous d'Anat en tableaux : les listes, les chiffres et les « où on trouve quoi » que les cartes font mal apprendre, plus le detalle suspendu dans ton Anki. D'abord tes pièges (d'après tes QCM), puis le reste, cours par cours. Les résumés de cours sont repliés tout en bas.</p>
  <div class="soir">
    <p><b>Méthode :</b> lis le tableau 3 min, cache-le, redessine-le de tête, corrige en rouge.</p>
    <p><b>Après chaque cours :</b> ses tableaux, puis ses cartes Anki, puis ses QCM.</p>
    <p><b>Pour ne pas oublier :</b> redessine chaque tableau le lendemain, puis 3 jours après.</p>
  </div>
  <p class="stats">__STATS__</p>
</header>
<nav aria-label="Cours"><div class="w" id="nav"></div></nav>
<main class="w" id="m"><p>Chargement des tableaux…</p></main>
<footer class="w">
  <p>Tiré de tes cartes d'Anat (esencial et detalle), sans rien ajouter. Les résumés de cours ne prennent que les cartes esencial.</p>
  <p><a href="https://claude.ai/artifact/XPTzcvLK5pHJPna2ob93a2">Mes tableaux d'Anat (tes pièges)</a> · <a href="https://claude.ai/artifact/4vcH7aPNbP5bzGHQwibx6S">Page QCM</a> · <a href="https://claude.ai/artifact/5EPGPPsGK3z4bYjix6Vo99">Programme des examens</a></p>
</footer>
<script type="application/json" id="data">__DATA__</script>
<script type="application/json" id="pieges">__PIEGES__</script>
<script type="application/json" id="details">__DETAILS__</script>
<script>
{
const D = JSON.parse(document.getElementById('data').textContent);
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const id = t => 't' + t.replace('.', '-');
const tab = tb => `<h3>${esc(tb.titre)}</h3><div class="t"><table class="${tb.colonnes.length > 3 ? 'stack' : ''}"><thead><tr>${
  tb.colonnes.map(c => `<th>${esc(c)}</th>`).join('')}</tr></thead><tbody>${
  tb.lignes.map(r => `<tr>${r.map((c, i) => `<td data-l="${esc(tb.colonnes[i])}">${esc(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>${
  tb.note ? `<p class="note">${esc(tb.note)}</p>` : ''}`;
const P = JSON.parse(document.getElementById('pieges').textContent);
const pg = P.tableaux.length ? `<section id="pieges"><h2>Tes pièges<small>${P.tableaux.length} tableaux</small></h2><p class="lead">${esc(P.intro)}</p>${
  P.tableaux.map(tb => tab(Object.assign({}, tb, {titre: tb.tema + ' · ' + tb.titre}))).join('')}</section>` : '';
const X = JSON.parse(document.getElementById('details').textContent);
const did = t => 'd' + t.replace('.', '-');
const nb = n => n + ' tableau' + (n > 1 ? 'x' : '');
const temas = [...new Set(X.tableaux.map(tb => tb.tema))];
const nomDe = t => (D.find(s => s.tema === t) || {}).nom || '';
const dx = temas.length ? `<section id="details"><h2>Les autres détails relous<small>${nb(X.tableaux.length)}</small></h2><p class="lead">${esc(X.intro)}</p>${
  temas.map(t => {
    const xs = X.tableaux.filter(tb => tb.tema === t), ps = P.tableaux.filter(tb => tb.tema.split(' y ').includes(t));
    return `<h2 class="g" id="${did(t)}">${esc(t)} · ${esc(nomDe(t))}<small>${nb(xs.length)}</small></h2>${
      ps.length ? `<p class="note">Aussi dans « Tes pièges » : ${ps.map(tb => esc(tb.titre)).join(' · ')}.</p>` : ''}${xs.map(tab).join('')}`;
  }).join('')}</section>` : '';
const rs = `<details id="resumes"><summary>Le résumé de chaque cours<small>${nb(D.reduce((n, s) => n + s.tableaux.length, 0))}, si tu veux tout revoir</small></summary>${
  D.map(s => `<section id="${id(s.tema)}"><h2>${esc(s.tema)} · ${esc(s.nom)}<small>${nb(s.tableaux.length)}</small></h2>${s.tableaux.map(tab).join('')}</section>`).join('')}</details>`;
document.getElementById('m').innerHTML = pg + dx + rs;
document.getElementById('nav').innerHTML = (pg ? '<a href="#pieges">Pièges</a>' : '') + temas.map(t => `<a href="#${did(t)}">${esc(t)}</a>`).join('') + '<a href="#resumes">Résumés</a>';
const ouvre = () => { const c = document.getElementById(location.hash.slice(1)); const d = c && c.closest('details'); if (d) d.open = true; };
addEventListener('hashchange', ouvre); ouvre();
}
</script>
</body>
</html>
'''


def main():
    lots = sys.argv[1:]
    cartes = lire_cartes()
    D = fusionner(lots, cartes)
    DONNEES.write_text(json.dumps(D, ensure_ascii=False, indent=1) + '\n', encoding='utf-8')
    ntab = sum(len(s['tableaux']) for s in D)
    stats = '%d tableaux sur %d cours.' % (ntab, len(D))
    tous, faits = sorted((t for t in NOMS if t not in HORS), key=ordre), {s['tema'] for s in D}
    trous, run = [], []
    for t in tous + [None]:
        if t is not None and t not in faits:
            run.append(t)
        elif run:
            trous.append(run[0] if len(run) == 1 else '%s à %s' % (run[0], run[-1])); run = []
    if trous:
        stats += ' Pas encore en tableaux : %s.' % ' et '.join(trous)
    data = json.dumps([{k: s[k] for k in ('tema', 'nom', 'tableaux')} for s in D], ensure_ascii=False).replace('<', '\\u003c')
    P = json.loads(PIEGES.read_text(encoding='utf-8')) if PIEGES.exists() else {'intro': '', 'tableaux': []}
    X = json.loads(DETAILS.read_text(encoding='utf-8')) if DETAILS.exists() else {'intro': '', 'tableaux': []}
    for tb in P['tableaux'] + X['tableaux']:
        assert tb['titre'] and len(tb['colonnes']) >= 2, tb.get('titre')
        assert all(len(r) == len(tb['colonnes']) for r in tb['lignes']), tb['titre']
    if X['tableaux']:
        tx = [tb['tema'] for tb in X['tableaux']]
        assert all(t in NOMS for t in tx) and tx == sorted(tx, key=ordre), tx
        stats = 'Détails relous : %d pièges et %d tableaux (%s à %s). Résumés : ' % (len(P['tableaux']), len(tx), tx[0], tx[-1]) + stats
    elif P['tableaux']:
        stats = '%d tableaux de pièges, puis ' % len(P['tableaux']) + stats
    details = json.dumps(X, ensure_ascii=False).replace('<', '\\u003c')
    pieges = json.dumps(P, ensure_ascii=False).replace('<', '\\u003c')
    PAGE.write_text(GABARIT.replace('__STATS__', html.escape(stats)).replace('__DATA__', data).replace('__PIEGES__', pieges).replace('__DETAILS__', details), encoding='utf-8')
    for s in D:
        print('%-5s %2d tableaux · %3d cartes reprises' % (s['tema'], len(s['tableaux']), len(s['cartes'])))
    print(stats)


if __name__ == '__main__':
    main()
