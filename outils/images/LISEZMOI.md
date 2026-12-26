# Images d'Anat

La page privée où il s'entraîne à reconnaître les images de l'examen d'Anatomía I (2,5 points sur 10) : les photos
d'histologie et les planches d'anatomie (láminas) de ses cours, noms effacés. Artifact « Images d'Anat ».

- `diccionario.py` : tissus, cellules et structures d'histologie (nom, réponses acceptées, signes, mauvais choix).
- `laminas.py` : noms complets et réponses acceptées pour les planches ; `controle()` liste les noms qui se marchent dessus.
- `datos/` : ce qui est montré sur chaque image (coordonnées en % et noms). Aucune image ici.
- `construire.py <sortie> [groupes]` : vérifie tout et écrit `<sortie>/index.html` à partir du gabarit
  `projets-claude/projet-dentaire/images/images-anat.html`.
- `laminas/` : la fabrication des planches à partir des dessins des cours (lecture des noms, traits suivis, noms effacés).
  `spec.py` est le seul fichier à corriger quand un trait ou un nom est faux, puis `S=<dossier de travail> tout.sh <planche>`.

Les images viennent des diapos et du simulacro : elles restent hors du dépôt, dans la page privée seulement.
