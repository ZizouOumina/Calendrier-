# Calculs et génétique

La page privée où il refait à la main les calculs d'Epidemiología et les problèmes de génétique de Biología celular, avec un
exercice neuf à chaque fois. Artifact « Calculs et génétique ». Source : `projets-claude/projet-dentaire/questions-ouvertes/calculs-genetique.html`,
un seul fichier, envoyé tel quel. 46 types : 27 d'Epi, 19 de Bio. Les formules et les pages sont celles de ses fiches de révision.

Les générateurs sont dans la page, entre « GÉNÉRATEURS : DÉBUT » et « GÉNÉRATEURS : FIN ». Après chaque changement, dans l'ordre :

1. `node outils/calculs/essai.cjs <dossier>` : 3 000 exercices par type, texte et étapes contrôlés (0 erreur attendue).
2. `python3 -I outils/calculs/juge.py <dossier>` : un second programme refait 400 exercices de chaque type à partir du seul énoncé
   (0 écart attendu). Les arbres n'y passent pas : `arbres.py` ne garde que ceux qu'une seule hérédité explique (vraisemblance ≥ 97 %).
3. `node outils/calculs/jouer.mjs <page> epi|bio 360` et `node outils/calculs/suite.mjs <page>` (chemins absolus) : dans un vrai
   navigateur, chaque type joué juste puis faux, tailles, enregistrement, reprise.

`arbres.py` refait les 48 arbres généalogiques (8 par hérédité).
