# Exercices corrigés

La page privée où il refait à la main les calculs d'Epidemiología, les problèmes de génétique de Biología celular et les exercices de
Documentación (références Vancouver, citations, PICO, plans d'étude, facteur d'impact, indice h, équations de recherche), avec un cas
neuf à chaque fois. Artifact « Exercices corrigés » (d'abord « Calculs et génétique »). Source :
`projets-claude/projet-dentaire/questions-ouvertes/exercices-corriges.html`, un seul fichier, envoyé tel quel. 66 types : 27 d'Epi,
19 de Bio, 20 de Doc. Les formules, les règles et les pages sont celles de ses fiches de révision ; les articles, les livres et les cas sont inventés.

Les générateurs sont dans la page, entre « GÉNÉRATEURS : DÉBUT » et « GÉNÉRATEURS : FIN ». Une question a une seule sorte de réponse :
`v` un nombre, `o` + `v` un choix, `a` un texte écrit (la première forme est celle qu'on montre, les autres sont admises aussi), `c` un
groupe de citations. Dans un texte écrit, chaque signe compte ; majuscules, accents, espaces, longueur des tirets, guillemets et point final, non.

Après chaque changement, dans l'ordre :

1. `node outils/exercices/essai.cjs <dossier>` : 3 000 exercices par type, texte et étapes contrôlés (0 erreur attendue).
2. `python3 -I outils/exercices/juge.py <dossier>` : un second programme refait 400 exercices de chaque type à partir du seul énoncé
   (0 écart attendu). Deux types n'y passent pas : `arbol` (`arbres.py` ne garde que les arbres qu'une seule hérédité explique,
   vraisemblance ≥ 97 %) et `tipo` (deux petites listes de sujets, relues à la main).
3. `node outils/exercices/jouer.mjs <page> epi|bio|doc 360` et `node outils/exercices/suite.mjs <page>` (chemins absolus) : dans un vrai
   navigateur, chaque type joué juste puis faux, tailles, enregistrement, reprise, liens `#epi`, `#bio`, `#doc`.

`arbres.py` refait les 48 arbres généalogiques (8 par hérédité). `EXEMPLE`, à la fin de la page, choisit les exemples de la page de lecture.
