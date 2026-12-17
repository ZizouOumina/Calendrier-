# Les pages « semaine jour par jour »

## Le guide de toutes les semaines : `ta-semaine.html`

Une seule page, « Ta semaine, jour par jour » : toutes les semaines, chaque jour heure par heure, ouverte sur
aujourd'hui (les flèches changent de semaine, `#AAAA-MM-JJ` ouvre un jour précis).

```bash
python3 outils/semaine/build_guide.py
```

- Les mêmes jours sont écrits dans `batcave.html` (bloc `#journees-guide`) : c'est l'onglet « Ma journée » de la
  Batcave. Chaque jour y porte la grille d'où il a été écrit (`sig`) ; la Batcave prévient si la sienne a changé depuis.
  Après toute ré-extraction, relancer `build_guide.py` puis republier la Batcave. `build_guide.py` réécrit
  `batcave.html` : relancer `cd tests && bash sync.sh` avant les tests, sinon le serveur de test sert l'ancien guide
  (le 15 décembre, à 12:18, une première passe ciblée l'a vu : « Ma journée » du mardi 15 levait l'alerte de grille
  changée).
- Depuis le 13 décembre, 04:43 (« tout les jours je veux reviser de 5h30 a l'heure des cours. minimum 10h par jour »,
  « 10 cafrtes anki par cours ne suffit vraiment pas, cest des cours de 100 diapositives ») : des journées d'étude de
  10 h du dimanche 13 au mercredi 20 janvier (`ETUDE_INTENSIVE` dans la Batcave) -- la salle en pause, son créneau du
  matin, les blocs de projets, le ménage du dimanche et la soirée libre vont à l'étude jusqu'à 600 minutes (7 h 50 du
  mardi au jeudi et 6 h le vendredi, les jours de cours). 1 h 30 par tema et 20 à 30 cartes (45 min et 10 à 15 cartes
  en Antropología) : 7 temas le dimanche 13, 13 le lundi 14, 44 le dimanche 20, 59 le mercredi 23, 62 le jeudi 24, les
  70 le samedi 26 vers 11:30 (à 06:40, réveillé à 07:30 après une nuit blanche : 5 le dimanche 13, 12 le lundi 14, 42
  le dimanche 20, 57 le mercredi 23, 60 le jeudi 24, les 70 le samedi 26 vers 17:30 ; `REVEILS_DATES`). À 07:20 (« B et
  je veux 10 h de révision chaque jour frère c'est pas compliqué ») : 1 h 15 et 20 cartes par tema (40 min et 10 cartes
  en Antropología) -- 6 temas le dimanche 13, 15 le lundi 14, 50 le dimanche 20, 69 le mercredi 23 au soir, le dernier
  (Epidemiología 21) le jeudi 24 à 08:50 (à 15:45, levé à 15:45 : le dimanche 13 sans étude, `REVEILS_DATES` -- ménage,
  batch à 18:00, coucher 22:30 ; le plan repart du lundi 14, `DEBUT` : 7 temas le lundi 14, 44 le dimanche 20, 62 le
  mercredi 23, les 70 le vendredi 25 à 11:45, au Luxembourg) ; et pendant les journées de 10 h, Anki dans le tram des jours de cours et les
  30 min sur papier de 21:00 comptent comme de l'étude (`etudeHorsBureau`), Anki du midi le vendredi 18, 10 h au
  Luxembourg (le 27 et le 29, le bloc d'avant le temps en famille déborde), le retour du 31 à l'étude : 10 h le mardi,
  9 h 40 le mercredi et le jeudi, 8 h 15 le vendredi. La séance de référence passe au jeudi 21 janvier (`PREMIERE_SALLE`, `premierJourSport`
  cherche au-delà de sept jours), les retests aux lundis 15 février, 22 mars et 26 avril, hors du guide (`RETESTS`
  vide). En révision, chaque bloc a sa matière : l'examen le plus proche, et « Question ouverte ou autre » et
  « Réexpliquer » pour les suivants (`REVISION_SECONDES`) ; Documentación, sans première lecture, la fait les 13 et
  14 janvier (`DOC_PREMIERE_LECTURE`).
- Depuis le 14 décembre, 08:20 (« je me suis réveillé a 5h20 mais j'ai dormi a 2h, je commence a reviser à 8h30 ») :
  le lundi 14 commence à 08:00, l'étude à 08:30 (`REVEILS_DATES` dans la Batcave : la fin d'« Anki 2 », de 08:30 à
  09:00) ; le bloc de 05:30 et la douche du matin sortent, le reste de la journée et le coucher (21:35) ne bougent
  pas. Le rattrapage est régénéré (`outils/rattrapage/plan.py`, `grilles.json` réextraite) : 6 temas le lundi 14
  (Biología 1 passe au mardi 15), 43 le dimanche 20, 61 le mercredi 23, 64 le jeudi 24, les 70 le **vendredi 25 vers
  16:50**, au Luxembourg ; le premier examen blanc d'Anatomía passe au dimanche 27. Semaines du 14 et du 21
  réextraites ; l'en-tête de la semaine du 14 ne cite plus les soirs de salle de janvier.
- Depuis le 14 décembre, vers 09:05 (« je vais commencer a reviser a 10h15, la je vais dormir pendant 1h la je suis trop
  ko ») : le bloc de 09:00 du lundi 14 devient sa sieste, jusqu'à 10:15 (`REVEILS_DATES`, le titre de la micro-sieste,
  avec une consigne datée qui ne vaut qu'à 09:00 : `{a:'09:00', t}` dans `CONSIGNES_DATEES`) ; l'« Anki 2 » de 08:30,
  passé à télécharger ses cours, ne compte plus pour le plan (`PASSES` dans `outils/rattrapage/plan.py`), ni comme de
  l'étude ce matin-là (`typeBlocJour` : 7 h 11 au minuteur, ce qu'il peut encore faire dès 10:20). Le plan
  commence à 10:20 avec Anatomía 7 : 4 temas le lundi 14, 42 le dimanche 20, 60 le mercredi 23, 63 le jeudi 24, les 70
  le **vendredi 25 vers 18:15**. Semaines du 14 et du 21 réextraites. Dans l'agenda, un bloc prend l'événement de son
  titre qui est à SON heure avant le premier libre (les deux siestes du lundi 14 portent le même titre). Le dernier jour,
  quand la file se vide au milieu d'un bloc (le vendredi 25, à 18:15), la fin du bloc est une marge (`allouer`).
- Depuis le 14 décembre, 10:01 et 10:07 (« tu as pas compté doccu tdc va, depche toi de me faire un plan final avant que
  je commence », puis « et les 7 premiers temas d'anat, j'ai pas ouvert un cours frere ») : Documentación entre au
  rattrapage, 8 temas à 1 h 15 et 20 cartes (de vrais cours en PowerPoint ; seule Antropología reste en version
  courte), en dernier, les samedi 26 et dimanche 27 ; Anatomía 14 et 15 et Epidemiología 18, trouvés dans ses cours,
  aussi. Il part de zéro : Anatomía reprend dans l'ordre, de 1.1 (à 10:20 le lundi 14) à 15 -- plus rien en tête
  (`FORCE`). Le plan : 81 temas en 14 jours, 60 le mercredi 23, 70 le vendredi 25, les 81 le **dimanche 27 vers
  14:45** (Documentación 8), au Luxembourg ; la révision d'examen commence ce jour-là à 17:30. Documentación n'a plus
  de première lecture en janvier (`DOC_PREMIERE_LECTURE` arrêtée au 1er décembre). L'agenda repart une fois
  (`GCAL_RECONSTRUCTION_TACHES` à 20). Semaines du 14 et du 21 réextraites.
- Depuis le 14 décembre, vers 18:05 (« mais la j'ai pas dormi de la nuit je tiens pas debout », puis « ajd j'ai réussi a
  rien faire je suis ko ») : rien du plan du lundi 14. Le soir du 14 n'a plus d'étude -- ni « Clore le cours du jour », ni
  le papier de 21:00, ni Anki dans le tram du retour (`etudeHorsBureau`), ni rappel « Clôture du jour » ; ses consignes
  du soir le disent (`CONSIGNES_DATEES`) -- et le coucher passe à 20:40 (`REVEILS_DATES` : la journée entière, `des` à
  24:00) : 5 h 51 au minuteur ce jour-là, de 10:20 au trajet de l'aller. Le rattrapage
  repart le **mardi 15 à 05:30** avec Anatomía 1.1 (`DEBUT`, `FILE_DES` ; pas d'Anki ce premier jour, son réglage passe
  au mercredi 16, `ANKI_REGLAGES`) : 6 temas le mardi 15, 38 le dimanche 20, 56 le mercredi 23, les 81 le **lundi 28 vers
  11:00** (Documentación 8), au Luxembourg ; la révision commence ce jour-là à 11:20, le premier examen blanc d'Anatomía
  reste le lundi 28 à 15:00. L'agenda repart une fois (`GCAL_RECONSTRUCTION_TACHES` à 21) ; celui du mardi 15 a été mis à
  la main. Semaines du 14 et du 21 réextraites.
- Depuis le 15 décembre, 05:55 (« Je suis éteint wallah trop trop fatigué » ; couché à 22:30, la gorge qui gratte) : il
  se rendort jusqu'à 07:25. Le mardi 15 commence à 08:15 (`REVEILS_DATES` : douche 07:25, petit-déjeuner 07:40, la fin de
  l'« Approfondir » à 08:15, `des` à 09:00) : le bloc de 05:30 saute, 7 h 38 au minuteur. Le rattrapage (grilles.json
  réextraite, `plan.py`) : 5 temas le mardi 15 (Epidemiología 2 passe au mercredi 16), 37 le dimanche 20, 55 le mercredi
  23, les 81 le **lundi 28 vers 12:15** (Documentación 8) ; la révision commence ce jour-là à 13:00, l'examen blanc reste
  à 15:00. L'agenda repart une fois (`GCAL_RECONSTRUCTION_TACHES` à 22) ; ceux du mardi 15 et du mercredi 16 ont été mis
  à la main. Semaines du 14, du 21 et du 28 réextraites.
- Depuis le 15 décembre, 12:18 (« Et Claude je viens de me lever j'étais trop fatigué ») : levé à 12:18. Le mardi 15
  commence à 13:00 (`REVEILS_DATES` : douche 12:20, déjeuner 12:40 -- qui lance le riz du soir, `CONSIGNES_DATEES` --, pas
  de micro-sieste, `des` à 13:00) : 3 h 55 au minuteur. Le rattrapage (grilles.json réextraite, `plan.py`) : 1 tema le
  mardi 15 (Anatomía 1.1 ; Epidemiología 1 commence à 14:15), 8 le mercredi 16, 34 le dimanche 20, 52 le mercredi 23, les
  81 le **lundi 28 vers 15:30** (Documentación 8) ; la révision commence ce jour-là à 18:00, le premier examen blanc
  d'Anatomía passe au mardi 29 à 15:00. L'agenda repart une fois (`GCAL_RECONSTRUCTION_TACHES` à 23) ; ceux du mardi 15
  (l'après-midi) et du mercredi 16 ont été mis à la main. Semaines du 14, du 21 et du 28 réextraites.
- Depuis le 15 décembre, 13:03 puis 13:20 (« J'ai de la fièvre mais c'est la dernière fois qu'on décale », « Je dois
  faire des journées de fou pour pouvoir rattraper avant le 26 max ») : le mardi 15 est un jour de repos sans grille
  (`GRILLES_DATEES` : `malade`). Le batch du mardi soir passe au mercredi 16 à 12:20 (`BATCHS_DECALES`, le bloc
  `🍲 Batch (session du mardi)`, puis le déjeuner à 13:05, pas de micro-sieste) ; les boîtes de jeudi à samedi en sortent.
  Le mercredi 23, les trois blocs de la boutique vont à l'étude (`GRILLES_DATEES` : `renommer`). Le protocole passe à
  **1 h par tema et 15 cartes** (`MIN_TEMA`, `CARTES_TEMA` dans `plan.py` ; Antropología reste à 40 min et 10 cartes),
  avec les cinq sortes de cartes (une définition, un chiffre, une liste en texte à trous, une cause et son effet, une
  différence entre deux notions). Le rattrapage (`plan.py`, `DEBUT` au 16) : 8 temas le mercredi 16, 39 le dimanche 20,
  65 le mercredi 23, les 81 le **samedi 26 vers 10:20** (Documentación 8) ; la révision commence ce jour-là à 11:20, le
  premier examen blanc d'Anatomía passe au dimanche 27 à 09:20. Le réglage du paquet Anki passe au jeudi 17. L'agenda
  repart une fois (`GCAL_RECONSTRUCTION_TACHES` à 24) ; ceux du mardi 15 (vidé) et du mercredi 16 ont été mis à la main.
  Semaines du 14, du 21 et du 28 réextraites.
- Depuis le 15 décembre, 14:20 (« je veux pas de boutique jusque apres les exmanes que des revisoons je veux. et je veux
  aller dans le détail de chaque cours ») : du 15 décembre au dernier examen (le mercredi 20 janvier), tous les blocs
  « Projets perso » vont à l'étude, sans plafond (`ETUDE_SANS_BOUTIQUE_DES` dans `etudeIntensive` : un nom d'étude libre,
  sinon fondu dans le bloc d'étude voisin ; 9 h de plus, les 28 et 30 décembre, les 5, 12, 14 et 19 janvier). La période
  `boutique-1` s'appelle « Révisions » ; `build_guide.py` le dit (`SANS_BOUTIQUE`). Le protocole passe à **1 h 30 par
  tema, dans le détail** : une ★ à chaque détail qui peut tomber au QCM, une carte par ★, 25 environ (`MIN_TEMA`,
  `CARTES_TEMA` dans `plan.py` ; Antropología, 1 h et 15 cartes). Le rattrapage : 5 temas le mercredi 16, 20 le samedi
  19, 44 le mercredi 23, Anatomía finie le lundi 28, les 81 le **mercredi 30 vers 18:40** (Documentación 8) ; la révision
  commence le jeudi 31 à 10:00, à la maison, le premier examen blanc d'Anatomía le vendredi 1er janvier à 15:00. Le jour
  du retour garde son bloc de 16:00 (`grilleLuxembourg`). L'agenda repart une fois (`GCAL_RECONSTRUCTION_TACHES` à 25) ;
  celui du mercredi 16 a été mis à la main. Les six semaines du 14 décembre au 18 janvier réextraites.
- Depuis le 15 décembre, 15:41 (« non pas le 30 cest trop tard, je ne peux pas finir si tard ») : à 1 h 30 par tema, les
  81 demandent environ 116 h ; ses blocs d'étude jusqu'au vendredi 25 n'en tiennent qu'environ 80 : tout avant le 26,
  dans le détail, ne rentre pas sans sécher les cours ni couper Noël. Le rattrapage suit donc l'ordre des examens, une
  matière après l'autre (`ORDRE` et `a_sa_place` dans `plan.py` : une arrivée se range avec sa matière), et garde 1 h 30
  et 25 cartes : Anatomía finie le lundi 21 vers 13:40 (à 17 jours de son examen), Epidemiología le vendredi 25 vers
  18:00, Biología le lundi 28 vers 13:30, au Luxembourg ; la révision commence ce jour-là à 14:00, le premier examen
  blanc d'Anatomía à 15:00. Documentación et Antropología, les deux derniers examens, passent en janvier (`EN_JANVIER` ;
  `JANVIER` au mercredi 13, le soir de l'examen de Biología : les blocs à partir de 16:00 seulement, `DES_HEURE`, sans
  Anki du plan) : Documentación finie le jeudi 14 vers 17:40, Antropología le samedi 16 vers 08:50. Les autres essais :
  tout en décembre dans cet ordre, le mercredi 30 ; 1 h 15 par tema, le mardi 29 ; 1 h, le samedi 26, moins dans le
  détail. La Batcave connaît la phase de janvier (`rattrapageJanvier`, `datesRattrapage`, `texteJanvierRattrapage`) ;
  `build_guide.py` aussi (`dates_rattrapage`, `jalons_rattrapage` : chaque en-tête de semaine dit quelle matière est
  rattrapée quel jour). L'agenda repart une fois (`GCAL_RECONSTRUCTION_TACHES` à 26). Semaines du 14, du 21, du 28
  décembre et du 11 janvier réextraites.
- Depuis le 15 décembre, 16:59 (« je pense meme que 25 cartes par tema cest pas assez », puis à 17:05 « tu penses queje
  devrais me limiter a 25 cartes par tema ou quoi ») : une carte par détail qui peut tomber, 40 environ pour un cours de
  100 diapos, et 1 h 45 par tema (survol 5, partie par partie 50, cartes 40, vérification 10 ; Antropología 1 h 15 et
  20 cartes) -- `MIN_TEMA`, `CARTES_TEMA` dans `plan.py`, `RATTRAPAGE_PROTOCOLE` dans la Batcave. Anatomía finie le
  mercredi 23 vers 10:45, Epidemiología le lundi 28 vers 11:25, Biología le jeudi 31 vers 18:45, le jour du retour
  (`finRattrapageTexte` et `fin_rattrapage_texte` le disent) ; Documentación jusqu'au vendredi 15 janvier, Antropología
  jusqu'au samedi 16. Le dernier bloc d'étude d'un jour dit « la fin demain matin » (17:15). L'agenda repart une fois
  (`GCAL_RECONSTRUCTION_TACHES` à 27) ; celui du mercredi 16 a été mis à la main. Les six semaines réextraites. Une page
  nouvelle, le calendrier heure par heure (`calendrier-examens.html`, écrit par `outils/calendrier/gen_calendrier.py`
  depuis ces semaines et `plan.py`) : chaque jour du 16 décembre au 20 janvier, chaque tema à son heure et l'étape du
  protocole qu'il couvre, les cours de la fac (relevé de l'agenda) et les examens. À relancer après chaque réextraction.
- Depuis le 16 décembre, 15:40 (levé à 12:45, « Je stresse à mort wallah j'ai trop de retard », puis « donnes mois les
  cartes ») : le rythme réel. Il lit à une minute par diapo et note ses points sur papier ; ses cartes Anki sont écrites
  pour lui, prêtes à importer (`projets-claude/projet-dentaire/cartes/`). `plan.py` compte les diapos de chaque PDF
  (`PAGES`, `diapos`, `RYTHME`, `CARTES_PAR_DIAPO` ; Antropología, des résumés : `MIN_PAGE_COURT` et
  `CARTES_PAGE_COURT`) ; Documentación et Antropología repassent en décembre (`EN_JANVIER` vide) ; le lundi 28 et le
  mardi 29 sont en famille, sans étude (`FAMILLE` ; `jourEnFamille` dans la Batcave, les grilles de ces deux jours
  refaites). Le plan repart le jeudi 17 à 05:30 ; ce jeudi-là est écrit à la main, à l'identique de son agenda
  (`ECRIT`, `ecrire_jour`) : la fin du 2.1, du 2.2 au 6.2, le début du 6.3. Puis Anatomía finie le samedi 19,
  Epidemiología le mardi 22, Biología le mercredi 23, Documentación le vendredi 25, Antropología le dimanche 27 vers
  10:33 : les 78 temas, environ 57 h ; la révision ce jour-là dès 11:20. Le premier Anki du jeudi rappelle les deux
  limites à 9999 (`LIMITES_ANKI`). L'agenda repart une fois (`GCAL_RECONSTRUCTION_TACHES` à 28). Semaines du 14, du 21,
  du 28 décembre et du 11 janvier réextraites ; le calendrier heure par heure repart du jeudi 17 (`DU`), son protocole
  dit le vrai rythme.
- Depuis le 17 décembre, 13:29 puis 13:55 (« Écoute hier j'ai dormi à 22 h et je viens juste de me réveiller. J'ai pas
  bossé », puis « J'ai annulé mon voyage au Luxembourg, hein, du coup. Je reste à Alicante. Donc le 28 et le 29, je
  révise et je gagne le temps de voyage du 24 et du 31 ») : levé à 13:30 ; le mercredi 16, seul Anatomía 1.1 est fait.
  Le jeudi 17 est écrit à la main dans la Batcave (`REVEILS_DATES`, `des: '24:00'` : Réexpliquer à 13:00, les cours,
  la lecture de 20:25 à 22:25, le coucher à 23:00) et dans `plan.py` (`ECRIT` : le 1.2 dès 13:50, le 2.1 et le 2.2 le
  soir ; `ANKI_AVANT`, `CARTES_VEILLE`). Plus de séjour : `SEJOUR_LUX`, `LUX_RDV` et `BATCH_RETOUR` sont vides et
  `jourEnFamille` ne rend plus rien dans la Batcave ; `FAMILLE` est vide dans `plan.py`, `LUX` dans `build_guide.py`
  (les prières à l'heure d'Alicante tous les jours, plus de note « au Luxembourg », les têtes des semaines du 21 et du
  28 réécrites). Du jeudi 24 au jeudi 31, des journées d'étude à Alicante, le lundi 28 et le mardi 29 compris ; les
  courses le samedi 26, le batch et le ménage le dimanche 27. Le plan : 80 temas, environ 58 h 35 -- Anatomía finie le
  dimanche 20 vers 14:10, Epidemiología le mercredi 23 vers 10:25, Biología le jeudi 24 vers 16:00, Documentación le
  vendredi 25 vers 18:30, Antropología le dimanche 27 vers 09:40 ; la révision ce jour-là dès 10:20. L'agenda repart
  une fois (`GCAL_RECONSTRUCTION_TACHES` à 29). Semaines du 14, du 21 et du 28 décembre réextraites, le calendrier heure
  par heure régénéré.
- Depuis le 17 décembre, 21:06 (« Ok là je vais dormir. Je suis ko je me réveille à 4h20 », puis « J'ai fait que le 1.1
  pour l'instant ») : couché vers 21:10, ni le 1.2 ni la lecture du soir (le 2.1 et le 2.2). Le plan repart du **vendredi
  18** (`DEBUT`, `FILE_DES` dans `plan.py`) : à 05:30, ses cartes dues dans Anki (les 45 du 1.1, `ANKI_AVANT` à [45, 0]),
  puis le 1.2, le 2.1 et le 2.2, et la suite dans l'ordre ; `ECRIT` est vide. 80 temas en 10 jours : Anatomía finie le
  dimanche 20, Epidemiología le mercredi 23, Biología le jeudi 24, Documentación le samedi 26, Antropología le **dimanche
  27 vers 12:15** (avant : 09:40). L'agenda repart une fois (`GCAL_RECONSTRUCTION_TACHES` à 30) ; celui du vendredi matin
  a été mis à la main, avec « ⏰ Réveil + rangement » de 04:20 à 05:25, sans 🦇 (la Batcave n'y touche pas). Semaines du
  14 et du 21 réextraites (celle du 28 n'a pas changé) ; le calendrier heure par heure part du vendredi 18 (`DU`).
- Depuis le 13 décembre, 23:50 (« Tu me mets 10h de révision par jour et à la limite on garde la salle mais le soir
  avant de dormir ») : la salle revient le soir, cinq fois en janvier, de 19:30 à 20:45, trajets compris, à la place
  de la soirée libre (`SALLE_SOIR` dans la Batcave, `💪 Salle du soir` dans le guide) : les mardi 5, jeudi 7, lundi 11,
  jeudi 14 et lundi 18 -- les autres soirs sont le batch du mardi, le JJB ou la veille d'un examen, et décembre n'a
  pas de soir libre avant le Luxembourg. Ni les 10 h ni le coucher (21:35) ne bougent ; une séance courte de tout le
  corps, finie une heure avant le coucher. Hors du programme : la séance de référence reste au jeudi 21 janvier.
- Depuis le 11 décembre (« Tu penses j'ai le temps avant les examens de finir les cours. Si je commence demain. Parce
  que là je suis malade »), le guide commence le **samedi 12 décembre** (`JOUR_1`, `ETUDE_PLEINE_DES`) : encore
  malade, il n'a vécu ni le jeudi 10 ni le vendredi 11. Le vendredi 11 est un jour de repos sans grille
  (`GRILLES_DATEES` : `malade`). La montée par paliers repart le samedi 12 : palier 1 jusqu'au lundi 14, palier 2 du
  mardi 15 au jeudi 17, palier 3 du vendredi 18 au dimanche 20, la grille entière le lundi 21.
- Depuis le 13 décembre, 03:46 (« Frérot j'ai 72 cours a rattraper, cest quoi le plan la??? ») : rien de fait le
  samedi 12 (son Notion : les 26 temas d'Anatomía « PAS FAIT »). Le rattrapage (`outils/rattrapage`, `DEBUT` au 13)
  remplit les blocs d'étude du dimanche 13 au **samedi 26 décembre**, au Luxembourg (14 jours : 59 temas sur 70 le
  mercredi 23 au soir, 62 le jeudi 24, les 70 le samedi 26 vers 08:00 -- 11:30 depuis 04:43, 1 h 30 par tema ; 17:30
  depuis 06:40, le dimanche 13 commencé à 08:00 ; depuis 07:20, « B » : 1 h 15 par tema, la fin le **jeudi 24 à 08:50**,
  avant l'avion ; depuis 15:45, levé à 15:45, le plan repart du lundi 14 : la fin le **vendredi 25 à 11:45**, au
  Luxembourg) ; le dimanche 13 commence par Anatomía 7 (à 08:00 depuis 06:40 :
  « je vais dormir et commencer à réviser à 8h »), puis 8, 9.1, 9.2 et 1.1. À 04:21 (« les 4 la je les ai deja fait ») : l'actividad 5, la génétique, le simulacro, le Q4
  et l'actividad 3 sont faits -- la Batcave les marque faits (migration `echeances-faites-1213`), plus de « Préparer · … ».
  La montée ne bouge pas (`JOUR_1` reste au samedi 12) ; sans séance notée samedi, la séance de référence glisse au
  lundi 14 (`PREMIERE_SALLE`), comme dans la Batcave (`premierJourSport`). La semaine du 7 montre le samedi 12 sans
  tema : la phrase du rattrapage dit d'où il part (« à partir du dimanche 13 »). La fin du rattrapage, dans la note du
  palier, se lit dans la Batcave (`fin_rattrapage`, la dernière date de `RATTRAPAGE_TEMAS`), plus en dur. Le batch du
  jeudi 10 (`BATCH_MERCREDI`) n'a pas bougé : samedi, ses dernières boîtes, s'il a été fait.
- Avant, depuis le 9 décembre au matin (« on commence tout jeudi, en fait je suis encore trop trop trop malade, je suis cloué
  au lit »), le guide commençait le **jeudi 10 décembre** (`JOUR_1`) : c'est la montée par paliers qui repart (palier 1
  du 10 au 12, palier 2 du 13 au 15, palier 3 du 16 au 18, la grille entière le samedi 19). Le mercredi 9 est un jour de
  repos, sans grille (`GRILLES_DATEES` dans la Batcave : `malade`). Le jour 1 de la Batcave ne bouge pas : il reste le
  mercredi 2 décembre (son verrou). `SEMAINES` part de la semaine du 7 décembre, dont il ne reste que jeudi → dimanche ;
  `semaines/2026-11-30.json` reste là comme archive. Plus de nuit blanche (`NUIT_BLANCHE` vaut `None`). La première
  séance de salle est le jeudi 10 à 07:00, le haut lourd du jeudi (`PREMIERE_SALLE`, la séance de référence ;
  `SEANCES_DATEES` est vide dans la Batcave), puis les courses et le batch de 11:20 (`BATCH_MERCREDI` : six portions,
  jusqu'au samedi soir). Le premier JJB depuis la pause était le vendredi 11 ; depuis le sprint du 9 décembre (00:35,
  « ok on fais les 4 »), c'est le lundi 4 janvier (`PREMIER_JJB` : la licence et janvier au club ; `COMBAT_PAUSE_3` dans
  la Batcave). Le programme depuis le 8 décembre au soir : le haut du corps lundi, jeudi et samedi, les jambes aux
  machines le mardi (`SEANCE`).
  Les photos du point de départ restent ancrées au dimanche 6 (`PREMIERES_PHOTOS`) ; le dimanche 13 les rappelle si
  elles n'ont pas été prises (`RATTRAPAGE_PHOTOS`). Le rattrapage (`outils/rattrapage`) remplit les blocs d'étude du 10
  au jeudi 24 décembre au matin (15 jours : le sprint, toute l'étude compte, 1 h 15 par tema, la soirée libre jusqu'au
  23 ; les lundis 14 et 21, le bloc boutique de 15:00 devient « Approfondir », pour finir le 24). Du jeudi 24 au jeudi
  31, le séjour au Luxembourg (`SEJOUR_LUX` dans la Batcave) : ni salle, ni courses, ni batch, ni ménage. Le premier
  retest suit la première séance : il passe du lundi 28 décembre au lundi 4 janvier (`RETESTS`). L'espagnol s'arrête le
  mardi 8 décembre au soir (`ES_FIN`, « je ferai ça au S2 ») : ses blocs vont à la boutique dès le 9, ses trois cases et
  l'épreuve du dimanche sont en pause jusqu'au 24 janvier (`ES_PAUSE` dans la Batcave), et `CHAQUE_JOUR` ne les liste
  plus ; `prec`/`suiv` traversent les semaines (`PAR_ISO`).
- Avant, le 8 décembre (« on commence tout demain », après une nuit décalée), le guide commençait le **mercredi 9
  décembre**, après une nuit blanche pour se recaler (`NUIT_BLANCHE`) : pas de sieste, pas de tatami, la salle à 10:30
  dans le créneau du JJB, les courses et le batch de 12:20, le jeudi 10 en repos. Malade, il ne l'a pas vécu.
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
