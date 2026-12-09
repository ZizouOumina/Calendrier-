# Les pages « semaine jour par jour »

## Le guide de toutes les semaines : `ta-semaine.html`

Une seule page, « Ta semaine, jour par jour » : toutes les semaines, chaque jour heure par heure, ouverte sur
aujourd'hui (les flèches changent de semaine, `#AAAA-MM-JJ` ouvre un jour précis).

```bash
python3 outils/semaine/build_guide.py
```

- Les mêmes jours sont écrits dans `batcave.html` (bloc `#journees-guide`) : c'est l'onglet « Ma journée » de la
  Batcave. Chaque jour y porte la grille d'où il a été écrit (`sig`) ; la Batcave prévient si la sienne a changé depuis.
  Après toute ré-extraction, relancer `build_guide.py` puis republier la Batcave.
- Depuis le 8 décembre (« on commence tout demain », après une nuit décalée : couché à 6 h, levé à 17 h, puis une nuit
  blanche pour se recaler d'un coup), le guide commence le **mercredi 9 décembre** (`JOUR_1`) : c'est la montée par
  paliers qui repart (palier 1 du 9 au 11, palier 2 du 12 au 14, palier 3 du 15 au 17, la grille entière le vendredi
  18). Le jour 1 de la Batcave ne bouge pas : il reste le mercredi 2 décembre (son verrou). `SEMAINES` part de la semaine
  du 7 décembre, dont il ne reste que mercredi → dimanche ; `semaines/2026-11-30.json` reste là comme archive. Le
  mercredi 9 suit la nuit blanche (`NUIT_BLANCHE`) : pas de sieste, pas de tatami, et la ligne « Au lit à 21:00 » à la
  place de la lecture, du brossage et du coucher. La première séance de salle est le mercredi 9 à 10:30, dans le créneau
  du JJB (`PREMIERE_SALLE`, la séance de référence ; `SEANCES_DATEES` dans la Batcave), suivie des courses et du batch de
  12:20 ; le jeudi 10 est un repos (vingt minutes de marche à 06:40). Le premier JJB depuis la pause était le vendredi 11 ;
  depuis le sprint du 9 décembre (00:35, « ok on fais les 4 »), c'est le lundi 4 janvier (`PREMIER_JJB` : la licence et
  janvier au club ; `COMBAT_PAUSE_3` dans la Batcave). Le programme depuis le 8 décembre au soir : le haut du corps lundi,
  jeudi et samedi, les jambes aux machines le mardi (`SEANCE`).
  Les photos du point de départ restent ancrées au dimanche 6 (`PREMIERES_PHOTOS`) ; le dimanche 13 les rappelle si
  elles n'ont pas été prises (`RATTRAPAGE_PHOTOS`). Le rattrapage (`outils/rattrapage`) remplit les blocs d'étude du 9
  au jeudi 24 décembre au matin (16 jours : le sprint du 9 décembre, toute l'étude compte, 1 h 15 par tema, la soirée
  libre jusqu'au 23 ; le 9 : Anatomía 7, 8 et 1.1, Epidemiología 1). Du jeudi 24 au jeudi 31, le séjour au Luxembourg
  (`SEJOUR_LUX` dans la Batcave) : ni salle, ni courses, ni batch, ni ménage. Le premier retest suit la première séance : il passe du lundi 28
  décembre au lundi 4 janvier (`RETESTS`). L'espagnol s'arrête le mardi 8 décembre au soir (`ES_FIN`, « je ferai ça au
  S2 ») : ses blocs vont à la boutique dès le 9, ses trois cases et l'épreuve du dimanche sont en pause jusqu'au 24
  janvier (`ES_PAUSE` dans la Batcave), et `CHAQUE_JOUR` ne les liste plus ;
  `prec`/`suiv` traversent les semaines (`PAR_ISO`).
- Avant, depuis le 30 novembre (« on décale le premier jour de la batcave et de tout tout tout le mercredi », puis « décale. »
  après le rappel du verrou), le guide commençait le **mercredi 2 décembre**, le jour 1. Le verrou qu'il avait demandé le 24
  (« Oui, verrouille-le ») a été levé par lui le 26 (« une dernière fois »), puis le 30, malade le week-end, en le sachant ;
  il est **reposé** : s'il redemande de décaler, on lui rappelle le verrou et la ligne du jour ; c'est lui qui tranche.
  `SEMAINES` partait de la semaine du 30 novembre ; `build_guide.py` n'en gardait que mercredi → dimanche. Le jour 1
  était le premier JJB depuis la pause (la licence et décembre au club ; malade, pas de tatami). La première séance de
  salle était le jeudi 3 (`PREMIERE_SALLE`) ; les photos du point de départ, le dimanche 6 (`PREMIERES_PHOTOS`, l'ancre du
  dimanche). Les boîtes de mercredi à samedi venaient du batch du mardi 1er ; sans lui, le déjeuner et le dîner du jour 1
  disaient quoi manger. Le rattrapage (`outils/rattrapage`) remplissait les blocs d'étude du 2 au 25 décembre (le jour 1 : le cuestionario 3 et les láminas 3
  d'Anatomía de 17:30, toute la matinée) ; `prec`/`suiv` traversent les semaines (`PAR_ISO`). Avant : le samedi 28
  novembre (26 novembre), le mardi 24 (verrouillé le 24), le vendredi 20, le jeudi 19, le lundi 16 — `build11.py` et
  `build16.py` ne servent plus qu'aux deux pages d'origine.
- Toutes les semaines (`SEMAINES` dans `build_guide.py`) sont construites depuis la Batcave seule : la consigne de
  chaque bloc telle qu'elle l'affiche, les cases du jour (cycles compris), les grammes du batch du mardi calculés sur
  les repas de mercredi à samedi. Leurs données sont dans `semaines/<lundi>.json` :

```bash
cd tests && DONNEES=<sauvegarde.json> node zz-semaine.mjs ../outils/semaine/semaines/2026-11-23.json 2026-11-23 7
```

Pour ajouter une semaine : l'extraire comme ci-dessus, ajouter son lundi à `SEMAINES`, relancer `build_guide.py`.

Depuis le 12 novembre, les semaines vont jusqu'au dimanche 24 janvier (la veille du 2e semestre) et sont extraites
avec ses vraies données (ses examens, ses devoirs) : `DONNEES=<sauvegarde.json> node zz-semaine.mjs …`. Le
constructeur connaît les jours sans cours (`FERIES`, `VACANCES`, `INTERSEMESTRE`, la période « partiels ») et les blocs
d'examen (« Préparer · … », « Trajet · Examen · … », « Examen · … »).
Un bloc que le constructeur ne connaît pas arrête la construction (« bloc inconnu ») : on lui écrit sa ligne.

## Les deux pages d'origine

Ce dossier reconstruit aussi les deux pages de la racine du dépôt, à l'octet près :

| Page | Générateur | Données lues | Gabarit |
| --- | --- | --- | --- |
| `semaine-du-9-novembre.html` (vendredi 13 → dimanche 15) | `build11.py` | `grille11.json` | `template11.html` |
| `semaine-du-16-novembre.html` (lundi 16 → dimanche 22) | `build16.py` | `semaine16.json` | `template16.html` |

```bash
python3 outils/semaine/build11.py
```

```bash
python3 outils/semaine/build16.py
```

Chaque générateur écrit sa page à la racine et un `dataNN.json` de contrôle dans ce dossier (non suivi).

## D'où viennent les données

Les grilles, les consignes, les grammes et la cible « au minuteur » sont **lus dans la Batcave**, jamais recopiés :
le serveur de test sert `tests/batcave.html`, et deux scripts en extraient les jours.

```bash
cd tests && bash sync.sh && (setsid nohup python3 -m http.server 8199 >/dev/null 2>&1 &)
```

```bash
cd tests && node zz-grilles.mjs 2026-11-13 3 ../outils/semaine/grille11.json 2026-11-12T16:00:00+01:00
```

```bash
cd tests && node zz-semaine.mjs ../outils/semaine/semaine16.json
```

`zz-grilles.mjs <début> <n jours> <sortie> [horloge]` sort la grille de chaque jour ; `zz-semaine.mjs <sortie>
[premier jour] [n jours] [horloge]` sort une semaine (par défaut celle du 16 au 22 novembre ; l'horloge, la veille du
premier jour à midi). Pour une nouvelle semaine : copier `build16.py` et
`template16.html`, changer les dates dans la copie et dans `zz-semaine.mjs`, relire les textes écrits à la main
(les pas de chaque bloc, les « trois choses du jour »), puis comparer la page à la Batcave, bloc par bloc.

## Les autres scripts `tests/zz-*.mjs`

- `zz-scan.mjs <horloge> <début> <n>` : la consigne de chaque bloc de chaque jour ; signale tout ce qui n'est pas
  un texte propre (`[object`, `undefined`, `NaN`…) et liste les blocs sans consigne.
- `zz-audit.mjs <horloge> <sortie>` : le texte de tous les onglets, à une heure donnée.
- `zz-c.mjs <horloge> '<json>'` : quelques consignes, `[["libellé", jour 0-6, "AAAA-MM-JJ", "HH:MM"], …]`.
- `zz-habitudes.mjs <AAAA-MM-JJ> …` : les habitudes du jour telles que le tableau de bord les affiche, date par
  date (cycles compris : photos, ongles, brosse à dents) — à comparer aux « en plus aujourd'hui » des pages.
- `zz-rappels.mjs <horloge> <AAAA-MM-JJ> [motif]` : les événements d'agenda que la Batcave écrirait ce jour-là
  (titre, heures, description), pour les comparer à Google Agenda.
- `zz-g.mjs <AAAA-MM-JJ> …` : la grille de quelques jours (`TOUT=1` pour tous les blocs).
- `zz-cibles.mjs <lundi> [n]` et `zz-projets.mjs <lundi> [n]` : les cibles de révision et d'espagnol, et les heures
  de blocs « Projets perso », semaine par semaine.
- `zz-page.mjs <fichier> [horloge]` : une page autonome du dépôt à la largeur d'un téléphone (erreurs, débordement).
- `zz-rev.mjs [horloge]` : pour chaque jour du 9 au 16 novembre, les blocs de travail, leur type et la cible du jour.
- `zz-besoins.mjs <de> <à>` : ce que mangent ces jours, repas par repas, et le total par ingrédient (`BRUT=1` : le plan
  sans la viande de la première semaine) — la base de la liste de courses d'un départ.
- `zz-es.mjs <de> <à>` : les blocs « Español · … » de la grille entre deux dates, en minutes.
- `zz-pages.mjs [dossier]` : ouvre les deux pages semaine à la largeur d'un téléphone, signale les erreurs, affiche
  le haut de la page ; avec un dossier, y dépose une capture par page.
