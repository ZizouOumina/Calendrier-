#!/usr/bin/env python3
"""Cartes légères d'Anat : une question, une réponse d'une ligne, un sous-paquet par cours.

Entrée : les lots écrits par la conversion, un JSON par lot :
  [{"tema": "5", "cartes": [{"q": "...", "r": "...", "source": ["dent-ana1-5-001"]}],
    "tableau_seulement": ["dent-ana1-5-017"]}]
  « source » : les cartes d'origine (esencial) dont vient la carte légère ;
  « tableau_seulement » : les cartes d'origine qu'on apprend seulement dans les tableaux.
Sorties :
  - projets-claude/projet-dentaire/cartes/anatomia-1-legeres/tema-X.txt (une par cours) ;
  - le fichier Anki (chemin en argument) : toutes les cartes légères écrites jusqu'ici,
    chaque cours dans son sous-paquet « Dentaire::01 Anatomía y fisiología I::05 … ».

Usage : python3 outils/fiches/anat_cartes_legeres.py <fichier-anki.txt> [<lot.json>...]
"""
import json, re, sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from anat_tableaux import NOMS, lire_cartes, ordre  # noqa: E402

RACINE = Path(__file__).resolve().parents[2]
DOSSIER = RACINE / 'projets-claude/projet-dentaire/cartes/anatomia-1-legeres'
PAQUET = 'Dentaire::01 Anatomía y fisiología I'
MAX = 110   # au-delà, la réponse n'est plus « d'une ligne »
TETE = ['#separator:Tab', '#html:false', '#notetype:Basique', '#tags:anatomia-1',
        '#deck column:3', '#guid column:4', '#tags column:5']


def sous_paquet(t):
    a, _, b = t.partition('.')
    return '%s::%02d%s %s' % (PAQUET, int(a), '.' + b if b else '', NOMS[t])


def propre(x):
    x = re.sub(r'\s+', ' ', str(x)).strip()
    assert x and '\t' not in x and not re.search(r'</?[a-zA-Z]', x), x
    return x


def ecrire_lot(lot, cartes):
    for s in json.loads(Path(lot).read_text(encoding='utf-8')):
        t = str(s['tema'])
        orig = {g for *_, g in cartes[t]}
        seul = set(s.get('tableau_seulement', []))
        vues, lignes, trop = set(), [], []
        for i, c in enumerate(s['cartes'], 1):
            q, r = propre(c['q']), propre(c['r'])
            src = set(c['source'])
            assert src and src <= orig, (t, i, src - orig)
            vues |= src
            if len(r) > MAX:
                trop.append((len(r), q[:50]))
            lignes.append('\t'.join([q, r, sous_paquet(t), 'dent-ana1L-%s-%03d' % (t, i), 'tema-%s legere' % t]))
        assert seul <= orig, (t, seul - orig)
        manque = orig - vues - seul
        DOSSIER.mkdir(parents=True, exist_ok=True)
        (DOSSIER / ('tema-%s.txt' % t)).write_text('\n'.join(TETE + lignes) + '\n', encoding='utf-8')
        print('%-5s %3d cartes d\'origine → %3d cartes légères · %2d dans les tableaux seulement%s%s' % (
            t, len(orig), len(lignes), len(seul),
            ' · SANS CARTE NI TABLEAU : %s' % sorted(manque) if manque else '',
            ' · %d réponses > %d car.' % (len(trop), MAX) if trop else ''))


def main():
    anki, lots = sys.argv[1], sys.argv[2:]
    cartes = lire_cartes()
    for lot in lots:
        ecrire_lot(lot, cartes)
    rows = []
    for f in sorted(DOSSIER.glob('tema-*.txt'), key=lambda f: ordre(f.stem[5:])):
        rows += [l for l in f.read_text(encoding='utf-8').split('\n') if l and not l.startswith('#')]
    Path(anki).write_text('\n'.join(TETE + rows) + '\n', encoding='utf-8')
    print('%d cartes légères dans %s' % (len(rows), anki))


if __name__ == '__main__':
    main()
