#!/usr/bin/env python3
"""Monte la page « Questions ouvertes » : modelo.html + banco/<matière>.js → questions-ouvertes.html.

    python3 -B outils/questions/construire.py

Les réponses modèles se corrigent dans banco/*.js, jamais dans la page finale.
"""
import pathlib
D = pathlib.Path(__file__).resolve().parents[2] / 'projets-claude/projet-dentaire/questions-ouvertes'
bancs = [D / 'banco' / f'{m}.js' for m in ('epi', 'bio', 'antro')]
corps = ''.join(f'<script>\n{b.read_text(encoding="utf8").strip()}\n</script>\n' for b in bancs if b.exists())
assert '</script' not in ''.join(b.read_text(encoding='utf8') for b in bancs if b.exists())
page = (D / 'modelo.html').read_text(encoding='utf8')
assert page.count('<!-- BANCO -->\n') == 1
(D / 'questions-ouvertes.html').write_text(page.replace('<!-- BANCO -->\n', corps), encoding='utf8')
print('questions-ouvertes.html :', len(page) + len(corps), 'caractères,', sum(b.exists() for b in bancs), 'matière(s)')
