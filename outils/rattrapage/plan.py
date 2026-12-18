#!/usr/bin/env python3
"""Le plan de rattrapage des temas, écrit dans la Batcave (RATTRAPAGE_TEMAS).

26 novembre 2026, ses mots : « fais moi un plan pour rattraper les cours », « j'ai pas touché un cours depuis le début
de l'année », « il faut que je rattrape les temas tout en gardant la période d'espagnol dans ma journée », puis « on va
commencer le rattrapage samedi ».

Le plan remplit les blocs d'étude et de projets de la grille RÉELLE (grilles.json, extraite par grilles.mjs avec sa
sauvegarde), jamais l'espagnol, ni la clôture du cours, ni la préparation d'une veille d'échéance :
  1. ce qu'une échéance datée demande passe ce jour-là (FORCE) ;
  2. le reste suit la file, dans l'ordre des examens, une matière après l'autre : Anatomía, Epidemiología, Biología en
     décembre ; Documentación et Antropología en janvier, au lendemain de l'examen de Biología (JANVIER, EN_JANVIER --
     15 décembre, 15:41 ; avant, les trois premières à tour de rôle, un tema court d'Antropología sur quatre) ;
  3. un tema donné en cours après le départ entre dans la file le lendemain, à la suite de sa matière (ARRIVEES).
1 h 30 par tema, 40 min en Antropología ; 15 min d'Anki chaque matin dès le deuxième jour (13 décembre, 04:43 : 1 h 30 et
45 min, Anki au poids des cartes écrites -- voir plus bas).

    python3 outils/rattrapage/plan.py            # écrit les entrées entre les deux repères de batcave.html
    python3 outils/rattrapage/plan.py --voir     # montre le plan sans rien écrire

Pour le régénérer (un départ qui bouge, des temas déjà faits) : changer DEBUT, retirer de FILE ce qui est fait, relancer
grilles.mjs puis ce script, puis ré-extraire les semaines du guide (outils/semaine/LISEZMOI.md).

30 novembre : le jour 1 passe au mercredi 2 décembre (« on décale [...] tout tout tout le mercredi », malade le week-end).
Rien des 28-30 novembre n'a été fait : Antropología 4, Anatomía 10.1 à 13.2 et Biología 10 à 12, que les échéances
passées réclamaient, rentrent dans la file ; l'actividad 1 (avant le 30) n'a plus de bloc. Le cuestionario 3 et les
láminas 3 d'Anatomía sont le jour 1 à 17:30 : la matinée entière pour eux, en tri.

1er décembre, le crescendo (« j'ai trop d'habitudes à développer et je peux pas tout faire du jour au lendemain […] je veux
y aller crescendo sans pour autant gaspiller de temps ») : les douze premiers jours, le plan ne remplit que le PLANCHER du
palier (40 %, 60 %, 80 % de la cible du jour, dans les premiers blocs -- l'heure où il s'arrête vient de la Batcave,
grilles.json, cinquième valeur). Le reste de chaque bloc est écrit en bonus : la suite de la file, simulée sans la
consommer (ce qui est fait en bonus ne se refait pas le lendemain : la consigne le dit). Ce qu'une échéance du jour même
demandait et que le plancher n'a pas couvert ne se reporte pas au lendemain (jour=True) : après l'heure du quiz, il ne
sert plus. 70 temas le mardi 29 décembre, au lieu du vendredi 25.

4 décembre, 02:15 (« on va commencer tout samedi, donc on va faire en sorte de commencer les habitudes le samedi ») : rien
n'a été noté les 2, 3 et 4. Le jour 1 reste le mercredi 2 ; la montée repart le samedi 5, trois jours par palier (la grille
entière le lundi 14), et le plan avec elle : DEBUT au samedi 5. Antropología 7 à 9, que le cuestionario du vendredi 4
réclamait, rentrent dans la file (à la suite des six premiers) ; Biología 13 et Epidemiología 16, donnés les 2 et 3,
aussi ; le cuestionario 3, les láminas 3 et le cuestionario d'Antropología sont passés : plus de bloc.

8 décembre, 21:05 (« on commence tout demain, comment je vais faire pour rattraper tous les cours que j'ai de retard le
plus vite possible ? ») : rien n'a été noté du 5 au 8 (sa sauvegarde du lundi 7 : aucune session). Le jour 1 reste le
mercredi 2 ; la montée repart le mercredi 9 (CRESCENDO_DEBUT), trois jours par palier (la grille entière le vendredi 18),
et le plan avec elle : DEBUT au mercredi 9. Anatomía 7 et 8 passent en tête le 9 (le cuestionario 4, T7 à T9, est le 16) ;
Epidemiología 17 et Antropología 10, donnés avant le 5, sont dans la file au départ.

9 décembre, 00:35 (« je rentre au luxembourg le 24 décembre et je veux avoir fini avant », puis « ok on fait les 4
alors ») : le plan doit finir le mercredi 23. Quatre changements, tous dans la grille réelle que lit ce script : l'étude
en entier dès le 9 (la Batcave ne coupe plus les blocs d'étude au palier : ETUDE_PLEINE_DES, plus de bonus), pas de JJB
jusqu'au 3 janvier (ses matins de club deviennent des blocs d'étude : COMBAT_PAUSE_3), le temps libre du soir au
rattrapage jusqu'au 23 (soireeRattrapage), et 1 h 15 par tema au lieu de 1 h 30 (35 min en Antropología). Avant : le
vendredi 1er janvier au plancher, le mercredi 30 décembre avec tous les blocs d'école.

9 décembre, 05:30 (« on commence tout jeudi, en fait je suis encore trop trop trop malade, je suis cloué au lit, donc je ne
peux pas encore commencer a reviser ») : le mercredi 9 n'a plus de grille (un jour de repos), et le plan repart du jeudi 10
(DEBUT). Ce qu'il demandait passe au 10 : ta part du jeu historique d'Antropología d'abord (actividad 5, avant le 15),
puis Anatomía 7 et 8 (le cuestionario 4 est le 16) ; Epidemiología 17 et Antropología 10 entrent dans la file le 10. Le
jeudi 10, la salle reprend à 07:00 et les courses et le batch prennent le bloc de 11:20 : son heure d'étude passe à 13:00.

11 décembre, 10:06 (« Tu penses j'ai le temps avant les examens de finir les cours. Si je commence demain. Parce que là je
suis malade. Wallah je stresse sa mère ») : rien n'a été coché le jeudi 10 (sa sauvegarde du 10 à 15:38), et le vendredi 11
est un jour malade (sans grille). Le plan repart du samedi 12 (DEBUT) : ce que le jeudi demandait passe au samedi, en
tête (l'actividad 5 d'Antropología, à rendre avant le 15 ; Anatomía 7 et 8, avec 9.1 et 9.2 : le cuestionario 4 est le 16) ;
les temas qui arrivaient le 10 et le 11 entrent dans la file le 12. Deux jours de moins : la fin passe du jeudi 24 au
samedi 26, au Luxembourg (60 temas le mercredi 23 au soir, 63 le 24 au matin) ; le premier examen est le jeudi 7 janvier.

13 décembre, 03:46 (« Frérot j'ai 72 cours a rattraper, cest quoi le plan la??? J'ai peur, et mes potes me disent que 1h30
par cours c'est impossible a faire ») : rien n'a été fait le samedi 12 (son Notion : les 26 temas d'Anatomía « PAS FAIT » ;
aucune sauvegarde de la Batcave depuis le vendredi 22:05). Le plan repart du dimanche 13 (DEBUT) : ce que samedi demandait
passe dimanche, en tête -- l'actividad 5 d'Antropología (à rendre avant le 15), l'heure de problèmes de génétique du jour
(l'évaluation est mardi), puis Anatomía 7, 8, 9.1 et 9.2 (le cuestionario 4 est le 16) ; les temas qui arrivaient le 12
entrent dans la file le 13. Le crescendo ne bouge pas (CRESCENDO_DEBUT reste au samedi 12 dans la Batcave).

13 décembre, 04:21 (« l'actividad 5, à rendre avant le 15 ; la génétique, mardi à 15:30 ; le simulacro de Biología et le
cuestionario 4, mercredi ; l'actividad 3, jeudi. les 4 la je les ai deja fait ») : les quatre rendus sont faits. Leurs blocs
sortent de FORCE (l'actividad 3 n'était que là), la Batcave les marque faits (migration echeances-faites-1213, donc plus de
« Préparer · … » la veille) et grilles.json est réextraite. Le dimanche 13 ouvre sur Anatomía 7 à 05:30, puis 8, 9.1, 9.2
et 1.1 ; chaque tema avance : 5 le dimanche soir, 59 le mercredi 23, les 70 le samedi 26 au matin (Epidemiología 21).

13 décembre, 04:43 (« tout les jours je veux reviser de 5h30 a l'heure des cours. minimum 10h par jour », « 10 cafrtes
anki par cours ne suffit vraiment pas, cest des cours de 100 diapositives ») : 1 h 30 par tema et 20 à 30 cartes
(MIN_TEMA, CARTES_TEMA ; 45 min et 10 à 15 cartes en version courte). La Batcave donne à l'étude le créneau de la salle
(en pause jusqu'au 20 janvier), les blocs de projets, le ménage du dimanche et la soirée libre, jusqu'à 600 minutes par
jour (etudeIntensive) ; grilles.json est réextraite jusqu'au 20 janvier. Anki n'est plus un quart d'heure fixe : son
temps vient des cartes écrites les jours d'avant (charge_anki : 25 s par nouvelle carte, 10 s par révision, retours à
1, 4, 12 et 32 jours). Le lundi 14, Anki dit aussi de régler le paquet (ANKI_REGLAGES : 200 nouvelles cartes par jour,
9999 révisions). Le plan : 7 temas le dimanche 13, 13 le lundi 14, 44 le dimanche 20, 59 le mercredi 23, 62 le jeudi 24,
les 70 le samedi 26 vers 11:30.

13 décembre, 06:40 (« je vais dormir un peu là j'ai bu un café. Je vais dormir et commencer à réviser à 8h », après une
nuit blanche) : le dimanche 13 s'ouvre à 07:30 dans la Batcave (REVEILS_DATES) -- le petit-déjeuner, puis l'étude à 08:00
(« Approfondir », 80 min) ; le bloc de 05:30, Anki 1 et Anki 2 sortent. grilles.json est réextraite (le lundi 28 y prend
aussi sa réparation de 05:55). Le plan perd 1 h 40 ce jour-là : 5 temas le dimanche 13 (Anatomía 7, 8, 9.1, 9.2 et 1.1),
12 le lundi 14, 57 le mercredi 23, 60 le jeudi 24, les 70 le samedi 26 vers 17:30 (Epidemiología 21, au Luxembourg).

13 décembre, 07:20 (« Comment si je fais 7 temas par jour je finirai le 26. C'est pas le 23/24 que je finis ? », puis, entre
A -- 1 h 30 et le samedi 26 -- et B : « B et je veux 10 h de révision chaque jour ») : 1 h 15 par tema et 20 cartes, 40 min
et 10 cartes en version courte (MIN_TEMA, MIN_COURT, CARTES_TEMA, CARTES_COURT). Le plan : 6 temas le dimanche 13
(Anatomía 7, 8, 9.1, 9.2, 1.1 et Epidemiología 1), 15 le lundi 14, 50 le dimanche 20, 69 le mercredi 23 au soir, le
dernier (Epidemiología 21) le jeudi 24 à 08:50, avant le Luxembourg -- qui ne garde que la révision.

13 décembre, 15:45 (« j'ai pas reussi a me lever je viens juste de me reveiller […] jai pas touché un cours », puis « on
commence tout demain ») : le dimanche 13 n'a plus d'étude (REVEILS_DATES dans la Batcave : ménage, batch, coucher à 22:30).
Le plan repart du lundi 14 (DEBUT, FILE_DES) : Anatomía 7 à 9.2 en tête (FORCE), les temas arrivés le 10 et le 11 entrent
le 14 (ARRIVEES). Pas d'Anki le premier jour (aucune carte écrite la veille) : Anatomía 7 ouvre le bloc de 05:30, et le
réglage du paquet passe au mardi 15 (ANKI_REGLAGES). Le plan : 12 jours, le dernier (Epidemiología 21) le vendredi 25 vers
midi, au Luxembourg.

14 décembre, 08:20 (« je me suis réveillé a 5h20 mais j'ai dormi a 2h, je commence a reviser à 8h30 j'ai deconné ») : le
lundi 14 commence à 08:30 (REVEILS_DATES dans la Batcave ; grilles.json réextraite) -- 2 h 10 de moins. 6 temas le lundi 14
(Anatomía 7 à 9.2, 1.1 et Epidemiología 1 ; Biología 1 passe au mardi 15), 43 le dimanche 20, 61 le mercredi 23, 64 le
jeudi 24, les 70 le vendredi 25 vers 16:50, au Luxembourg.

14 décembre, vers 09:05 (« je vais commencer a reviser a 10h15, la je vais dormir pendant 1h la je suis trop ko ») : le
bloc de 09:00 du lundi 14 devient sa sieste (REVEILS_DATES dans la Batcave ; grilles.json réextraite) et l'« Anki 2 » de
08:30, passé à télécharger ses cours, ne compte pas (PASSES) -- 1 h 38 de moins. Le plan commence à 10:20 : 4 temas le
lundi 14 (Anatomía 7 à 9.2 ; Anatomía 1.1 commence le soir, Epidemiología 1 passe au mardi 15), 42 le dimanche 20, 60 le
mercredi 23, 63 le jeudi 24, les 70 le vendredi 25 vers 18:15, au Luxembourg. Epidemiología 21 y finit au milieu du
« Réexpliquer » de 18:00 : la fin du bloc, jusqu'à 19:00, est une marge (allouer, quand la file se vide).

14 décembre, 10:01 (« tu as pas compté doccu tdc va, depche toi de me faire un plan final avant que je commence ») :
Documentación entre au plan, 8 temas -- de vrais cours (des PowerPoint de l'UE), donc 1 h 15 et 20 cartes comme les
autres (DO, do) ; ils arrivent le vendredi 18 et passent en dernier (son examen, le 18 janvier, est l'avant-dernier). Les
cours téléchargés ont aussi donné Anatomía 14 et 15 et Epidemiología 18 (AN, EP, ARRIVEES du 14). Puis 10:07 (« et les 7
premiers temas d'anat, j'ai pas ouvert un cours frere ») : il part de zéro -- plus rien en tête (FORCE du 14 retiré),
Anatomía reprend dans l'ordre, de 1.1 à 15 (A). Le plan : 81 temas en 14 jours ; 4 le lundi 14 (Anatomía 1.1 à 10:20,
Epidemiología 1, Biología 1, Antropología 1 ; Anatomía 1.2 commence le soir), 42 le dimanche 20, 60 le mercredi 23, 63 le
jeudi 24, 70 le vendredi 25, 76 le samedi 26, les 81 le dimanche 27 vers 14:45 (Documentación 8, au Luxembourg).

14 décembre, vers 18:05 (« mais la j'ai pas dormi de la nuit je tiens pas debout », puis « ajd j'ai réussi a rien faire je
suis ko ») : rien du lundi 14 n'est fait -- ce jour-là, il a passé un test sur Anatomía 10.1 et deux examens blancs, hors
plan. Le plan repart du mardi 15 (DEBUT, FILE_DES) : pas d'Anki ce premier jour (aucune carte écrite la veille), Anatomía
1.1 ouvre le bloc de 05:30 ; le réglage du paquet passe au mercredi 16 (ANKI_REGLAGES) ; les temas arrivés le 10 et le 11
entrent le 15 (ARRIVEES). Le plan : 81 temas en 14 jours ; 6 le mardi 15 (Anatomía 1.1, Epidemiología 1, Biología 1,
Antropología 1, Anatomía 1.2, Epidemiología 2), 38 le dimanche 20, 56 le mercredi 23, 59 le jeudi 24, 66 le vendredi 25,
72 le samedi 26, 78 le dimanche 27, les 81 le lundi 28 vers 11:00 (Documentación 8, au Luxembourg).

15 décembre, 05:55 (« Je suis éteint wallah trop trop fatigué » ; couché à 22:30, la gorge qui commence à gratter) : il se
rendort jusqu'à 07:25, et le mardi 15 commence à 08:15 (REVEILS_DATES dans la Batcave ; grilles.json réextraite) -- 1 h 37
de moins. 5 temas le mardi 15 (Anatomía 1.1 à 08:15, Epidemiología 1, Biología 1, Antropología 1, Anatomía 1.2 ;
Epidemiología 2 passe au mercredi 16), 37 le dimanche 20, 55 le mercredi 23, 58 le jeudi 24, 65 le vendredi 25, 71 le
samedi 26, 77 le dimanche 27, les 81 le lundi 28 vers 12:15 (Documentación 8, au Luxembourg).

15 décembre, 12:18 (« Et Claude je viens de me lever j'étais trop fatigué ») : levé à 12:18, le mardi 15 commence à 13:00
(REVEILS_DATES dans la Batcave : la douche à 12:20, le déjeuner à 12:40, pas de micro-sieste ; grilles.json réextraite) --
toute la matinée en moins. 1 tema le mardi 15 (Anatomía 1.1 à 13:00 ; Epidemiología 1 commence à 14:15 et finit le
mercredi 16 à 06:25), 8 le mercredi 16, 34 le dimanche 20, 52 le mercredi 23, 56 le jeudi 24, 62 le vendredi 25, 69 le
samedi 26, 75 le dimanche 27, les 81 le lundi 28 vers 15:30 (Documentación 8, au Luxembourg) : ce jour-là, la révision
commence à 18:00, et le premier examen blanc d'Anatomía passe au mardi 29, 15:00.

15 décembre, 13:03 (« J'ai de la fièvre mais c'est la dernière fois qu'on décale j'ai trop de retard je peux plus me
permettre de rater des cours ») : le mardi 15 est un jour malade (GRILLES_DATEES dans la Batcave : sans grille). Le plan
repart du mercredi 16 (DEBUT, FILE_DES) : pas d'Anki ce premier jour, Anatomía 1.1 ouvre le bloc de 05:30 ; le réglage du
paquet passe au jeudi 17 (ANKI_REGLAGES) ; les temas arrivés le 10 et le 11 entrent le 16 (ARRIVEES). Le batch du mardi
passe au mercredi 16 à 12:20 : « Approfondir » commence à 13:20. Seul, ce décalage finissait le mardi 29 vers 10:00.
Puis, à 13:20 (« Je dois faire des journées de fou pour pouvoir rattraper avant le 26 max. Donc tu peux me rajouter du
temps de reviseion j'ai énormément de cours à rattraper », « je ne sais pas quoi mettre dans les flashcards ») : le
mercredi 23, les trois blocs de la boutique vont au rattrapage (GRILLES_DATEES, 2 h 40) ; 1 h par tema et 15 cartes
(MIN_TEMA, CARTES_TEMA ; Antropología reste à 40 min et 10 cartes). Le sommeil, les cours et la famille au Luxembourg ne
bougent pas. Le plan : 8 temas le mercredi 16, 30 le samedi 19, 47 le lundi 21, 65 le mercredi 23, 78 le vendredi 25, les 81
le samedi 26 vers 10:20 (Documentación 8, au Luxembourg) -- la suite du samedi est une marge. Avec 1 h 15 et 20 cartes, le
lundi 28 vers 15:30.

15 décembre, 14:20 (« non mais tu as pas compris, je veux pas de boutique jusque apres les exmanes que des revisoons je
veux. et je veux aller dans le détail de chaque cours, je veux pas viser le 5, je peux pas prendre le risque d'avoir une
mauvaise note, il ya plein de détailes que je dois connaitre par cours ») : jusqu'au dernier examen, tous les blocs de
projet vont à l'étude (ETUDE_SANS_BOUTIQUE_DES dans la Batcave : 9 h de plus, les 28 et 30 décembre, les 5, 12, 14 et 19
janvier) ; les « Projets perso 3 » et « matinal » des 20 et 23 décembre prennent un nom d'étude ou se fondent dans le
bloc d'étude voisin. 1 h 30 par tema et une carte par détail qui peut tomber, 25 environ (MIN_TEMA, CARTES_TEMA ;
Antropología, 1 h et 15 cartes). Le plan : 5 temas le mercredi 16, 20 le samedi 19, 37 le mardi 22, 44 le mercredi 23,
Anatomía finie le lundi 28 (Anatomía 15), les 81 le mercredi 30 vers 18:40 (Documentación 8, au Luxembourg) -- du jeudi
31 au premier examen, la révision. Avec 1 h 15 et 20 cartes, le lundi 28 ; avec 1 h 30 et 30 cartes, le vendredi 1er janvier.

15 décembre, 15:41 (« non pas le 30 cest trop tard, je ne peux pas finir si tard ») : à 1 h 30 par tema, les 81 demandent
environ 116 h, et ses blocs d'étude en ont environ 80 d'ici le vendredi 25 -- sans sécher un cours (« je peux plus me
permettre de rater des cours ») ni toucher à Noël en famille, tout ne rentre pas avant le 26 dans le détail. Le plan suit
donc l'ordre des examens, une matière après l'autre (ORDRE, a_sa_place) : Anatomía en entier, puis Epidemiología, puis
Biología. Documentación et Antropología, les deux derniers examens (18 et 20 janvier), passent au mercredi 13 janvier, le
soir de celui de Biología (JANVIER, EN_JANVIER ; DES_HEURE : ce jour-là, les blocs d'après l'épreuve seulement) ; entre les
deux, aucun tema : les blocs gardent la révision d'examen de la Batcave (examens blancs, annales, réexplications). 1 h 30
et 25 cartes ne bougent pas. Le plan : Anatomía finie le lundi 21 vers 13:40 (17 jours avant son examen ; avant, le lundi
28), Epidemiología le vendredi 25 vers 18:00, Biología le lundi 28 vers 13:30 -- 63 temas en 13 jours, au Luxembourg ;
puis Documentación du mercredi 13 au soir au jeudi 14 (17:40) et Antropología jusqu'au samedi 16 (08:50), 18 temas en
trois jours et demi. Tout en décembre dans cet ordre : le mercredi 30 (Antropología 10) ; à 1 h 15 et 20 cartes, le mardi
29 ; à 1 h et 15 cartes, le samedi 26.

15 décembre, 16:59 et 17:05 (« je pense meme que 25 cartes par tema cest pas assez, il m'en faut plus pour que ca soit
parfait », puis « tu penses queje devrais me limiter a 25 cartes par tema ou quoi ») : pas de limite à 25 -- une carte par
détail qui peut tomber au QCM, 40 environ pour un cours de 100 diapos (CARTES_TEMA ; 20 en Antropología, CARTES_COURT).
Le tema passe à 1 h 45 (MIN_TEMA : survol 5, partie par partie 50, cartes 40, vérification 10 ; Antropología 1 h 15), et
Anki grossit d'autant les jours suivants (jusqu'à 2 h 50 les 30 et 31 décembre, environ 200 nouvelles cartes et 500
révisions). Le plan : Anatomía finie le mercredi 23 vers 10:45 (15 jours avant son examen), Epidemiología le lundi 28 vers
11:25 (14 jours), Biología le jeudi 31 vers 18:45, le jour du retour (13 jours) ; Documentación du mercredi 13 au soir au
vendredi 15 (08:55) et Antropología jusqu'au samedi 16 (18:15). Essayés : 35 cartes et 1 h 40, Biología le mercredi 30 ;
45 et 1 h 50, le vendredi 1er janvier ; 50 et 2 h, le samedi 2. 17:15 : le dernier bloc d'étude d'un jour dit « la fin
demain matin » (il disait « la fin au bloc suivant », qui est le lendemain).

16 décembre, 12:45 puis 15:40 (« Putain j'en ai marre j'ai pas réussi à à me lever je viens de me lever », « Je stresse à
mort wallah j'ai trop de retard », « Je peux faire comment j'en ai marre j'ai l'impression que je vais rater ») : le mercredi
16, levé à 12:45, il a fait Anatomía 1.1, 1.2 et la première moitié du 2.1. Ses cartes, c'est Claude qui les écrit (« donnes
mois les cartes […] je vais quand meme les ecrire sur une feuille, mais après on va prendre les tiennes ») : un tema n'est
plus 1 h 45 (survol, lecture, 40 min de cartes, vérification), mais sa lecture à une minute par diapo (sa règle), ses points
notés sur sa feuille, puis l'import de ses cartes. Le temps de chaque tema vient donc de ses diapos, comptées dans ses PDF
(PAGES, RYTHME ; Antropología, des résumés denses : 4 min par page), et ses cartes, environ 0,85 par diapo (3 par page en
Antropología). Le plan repart du jeudi 17 (DEBUT), Anki dès le premier matin (les 92 cartes du 1.1 et du 1.2, puis les 65
du 2.1 : ANKI_AVANT, CARTES_VEILLE). Et tout en décembre, dans l'ordre des examens (« tu penses pas que cest mieux que je
finisse tout les cours le plus vite possible histoire de pouvoir faire les cartes anki en boucle et les qcm, sachant que le
28 et le 29 decembre je suis en famille je révise pas ») : Documentación et Antropología suivent Biología (EN_JANVIER vide) ;
le 28 et le 29, la Batcave n'a plus de bloc d'étude (jourEnFamille). Le plan : Anatomía finie le samedi 19, Epidemiología
le mardi 22, Biología le vendredi 25, Documentación le samedi 26, Antropología le dimanche 27, au Luxembourg -- environ 57 h
de lecture, puis la révision. À une minute et quart par diapo, tout est lu le mercredi 30 ; à une minute et demie, le
vendredi 1er janvier. Le jeudi 17, déjà écrit à la main dans son agenda (« Ton agenda de demain est prêt » : la fin du 2.1
de 06:00 à 06:30, après ses cartes dues, puis 2.2 à 6.2, et 40 min du 6.3), est repris tel quel (ECRIT) : la Batcave dit la
même journée que son agenda, et la suite du 6.3 ouvre le vendredi 18.

17 décembre, 13:29 (« Écoute hier j'ai dormi à 22 h et je viens juste de me réveiller. J'ai pas bossé je suis dans la
merde ») : couché le mercredi 16 à 22:00, levé le jeudi 17 à 13:30 -- seul Anatomía 1.1 est fait. Le jeudi est réécrit
(ECRIT, et REVEILS_DATES dans la Batcave) : le 1.2 de 13:50 à 14:45, ses cartes à 14:45 et dans le tram, le cours, puis le
soir de 20:25 à 22:25 le 2.1 en entier et le 2.2 ; le coucher à 23:00. Puis, vers 13:55 (« J'ai annulé mon voyage au
Luxembourg, hein, du coup. Je reste à Alicante. Donc le 28 et le 29, je révise et je gagne le temps de voyage du 24 et du
31 ») : du 24 au 31, des journées d'Alicante -- les vacances, sans cours, à 10 h d'étude -- et plus de jour en famille
(FAMILLE vide).

17 décembre, 21:06 (« Ok là je vais dormir. Je suis ko je me réveille à 4h20 », puis « Comme ça je range avant de
réviser », et « J'ai fait que le 1.1 pour l'instant ») : couché vers 21:10, seul le 1.1 est fait -- ni le 1.2 (13:50),
ni le 2.1 et le 2.2 (de 20:25 à 22:25). Le plan repart du vendredi 18 (DEBUT) : les cartes du 1.1 sont dans Anki
(ANKI_AVANT) ; après ses cartes dues à 05:30, le 1.2 ouvre la journée. Le réveil à 04:20 et le rangement sont posés dans son agenda, hors de la Batcave.

18 décembre, 15:00 (« je vais juste réviser la nuit et dormir comme je fais mtn », puis « je ne vais plus en cours donc on
peut augmenter la cadence direct ») : levé à 14:50, la matinée du vendredi est perdue. Du vendredi 18 au dimanche 27, le
rythme décalé -- lever 12:00, coucher 04:00, plus de cours (REVEILS_DATES dans la Batcave, grilles.json réextraite). Le plan
repart du vendredi 18 à 15:20 ; une nuit appartient à la journée de la veille (NUIT_VEILLE).
"""
import copy, datetime, json, os, sys

ICI = os.path.dirname(os.path.abspath(__file__))
BATCAVE = os.path.join(ICI, '..', '..', 'batcave.html')
G = json.load(open(os.path.join(ICI, 'grilles.json'), encoding='utf-8'))

DEBUT = '2026-12-18'          # le vendredi 18 décembre : jeudi soir, couché vers 21:10 -- seul le 1.1 est fait (ni le 1.2, ni le 2.1, ni le 2.2) ; le plan repart du vendredi matin (avant, le 17 : levé à 13:30, seul le 1.1 fait, le plan repartait du jeudi après-midi ; le 16 à 15:40 : 1.1, 1.2 et 2.1 I comptés faits, le jeudi entier écrit) (le jour 1 reste le mercredi 2 ; avant : le 17, le 16, le 15, le 14, le 13, le 12, le 10, le 9, le 5, le 2, le 28 novembre)
FILE_DES = '2026-12-18'       # la file dès le premier jour du plan
# 18 décembre, 15:00 : du 18 au 27, coucher 04:00 et lever 12:00. Les blocs d'avant 05:00 de ces dates sont la fin de la
# soirée d'avant : le plan les remplit avec elle (le tema du soir continue après minuit), et Anki reste au premier bloc
# après le réveil -- le jour d'Anki change à 04:00, l'heure du coucher. Le lundi 28 : sa nuit est la fin du dimanche 27.
# 18 décembre, vers 18:40 : le retour vers le matin (coucher 03:00, 02:00, 01:00 les nuits du 28, du 29 et du 30) -- les
# nuits du 29, du 30 et du 31 sont encore celles de la veille. Avant : range(19, 29).
NUIT_VEILLE = {'2026-12-%02d' % j for j in range(19, 32)}
NUIT_LABELS = {}              # pour chaque journée : les blocs pris dans la nuit du lendemain (écrits à la date du lendemain)
def lendemain(iso): return (datetime.date.fromisoformat(iso) + datetime.timedelta(days=1)).isoformat()
PRIS = {'Anki 1', 'Anki 2', 'Anki matinal', 'Étudier en avance', 'Question ouverte ou autre', 'Lire', 'Approfondir',
        "Cartes d'erreurs de la semaine", 'Simulation dentaire', 'Réexpliquer', 'Projets perso 3', 'Projets perso matinal'}
mn = lambda h: int(h[:2]) * 60 + int(h[3:])
hm = lambda m: '%02d:%02d' % ((m // 60) % 24, m % 60)   # 18 décembre : une minute d'après minuit (1440 et plus) se lit à son heure

AN = {'1.1': 'Homeostasis I', '1.2': 'Homeostasis II', '2.1 I': 'Fisiología de la sangre I', '2.1 II': 'Fisiología de la sangre II',
      '2.2': 'Hemostasia y coagulación', '2.3': 'Grupos sanguíneos y tipos de sangre', '3.1 a': 'Introducción a la histología', '3.1 b': 'Tejido epitelial',
      '3.2': 'Tejido conjuntivo', '4 I': 'Piel I', '4 II': 'Piel II', '5': 'Introducción a la anatomía', '6.1': 'Sistema esquelético I',
      '6.2': 'Sistema esquelético II', '6.3': 'Tejido óseo y cartilaginoso', '10.1': 'Sistema nervioso I', '10.2': 'Sistema nervioso II',
      '11': 'Tejido nervioso', '12.1': 'Potencial de acción', '12.2': 'Transmisión sináptica', '13.1': 'Sistema somatosensorial',
      '13.2': 'Sistema nervioso autónomo', '7': 'Sistema muscular', '8': 'Tejido muscular',
      '9.1': 'Fisiología del músculo esquelético', '9.2': 'Fisiología del músculo cardíaco y liso',
      '14': 'Mucosa oral, características generales', '15': 'Órganos de la cavidad oral: labios, lengua, paladar'}   # 14 décembre, 10:01 : 14 et 15, absents du plan jusque-là
BI = {'1': 'Introducción a la Biología Celular', '2': 'Membrana plasmática', '3': 'Citoesqueleto', '4': 'Síntesis y degradación de proteínas',
      '5': 'Sistema de endomembranas', '6': 'Mitocondria', '7': 'El núcleo interfásico', '8': 'Mitosis', '9': 'Meiosis',
      '10': 'Aspectos generales de la genética humana', '11': 'Herencia mendeliana', '12': 'Transmisión de caracteres mendelianos',
      '13': 'Polimorfismos genéticos', '14': 'Técnicas de análisis en genética humana'}
EP = {'1': 'Concepto de salud y determinantes', '2': 'Demografía estática', '3': 'Demografía dinámica', '4': 'Sistemas de información sanitaria',
      '5': 'Introducción a la estadística', '6': 'Medidas de asociación y contraste de hipótesis', '7': 'Epidemiología descriptiva',
      '8': 'Estudios de casos y controles', '9': 'Estudios de morbilidad y mortalidad', '10': 'Estudios de cohortes',
      '11': 'Ensayos clínicos', '12': 'Inmunización activa y pasiva', '13': 'Enfermedades transmisibles', '14': 'Transmisión intestinal', '15': 'VIH',
      '16': 'Hepatitis', '17': 'Transmisión aérea, tuberculosis y gripe', '18': 'Estilos de vida y salud', '19': 'Cáncer', '20': 'Diabetes y obesidad',
      '21': 'Enfermedades cardiovasculares y neurodegenerativas'}
AT = {'1': 'Introducción a la Antropología', '2': 'Los modelos asistenciales', '3': 'La ética profesional', '4': 'Paleodontología y paleopatologías',
      '5': 'La Antigüedad', '6': 'La Edad Media', '7': 'El Renacimiento', '8': 'El siglo XVIII', '9': 'El siglo XIX', '10': 'El siglo XX'}
# Avant le 16 décembre, 15:40 : MIN_TEMA, MIN_COURT = 105, 75 -- 15 décembre, 16:59 et 17:05 (« je pense meme que 25 cartes par tema cest pas assez, il m'en faut
                               # plus pour que ca soit parfait », « tu penses queje devrais me limiter a 25 cartes par tema ou quoi ») :
                               # une carte par détail qui peut tomber, 40 environ pour un cours de 100 diapositives -- 1 h 45 par tema
                               # (survol 5, lecture 50, cartes 40, vérification 10), 1 h 15 et 20 cartes en Antropología. Avant :
                               # 15 décembre, 14:20 (« je veux aller dans le détail de chaque cours, je veux pas viser le 5, je peux
                               # pas prendre le risque d'avoir une mauvaise note ») : 1 h 30 par tema et une carte par détail qui peut
                               # tomber (25 environ), 1 h et 15 cartes en Antropología -- gardés à 15:41 (« pas le 30 ») : l'ordre des
                               # examens et janvier pour Documentación et Antropología, plutôt que moins de détail (de 13:20 à 14:20 : 60 et 40, 15 et 10 cartes, fini le samedi 26 ; du 13 décembre, 07:20,
                               # au 15 : 75 min et 20 cartes ; de 04:43 à 07:20 : 90 et 45, 20 à 30 cartes ; du 9 au 13 décembre : 75 et
                               # 35 ; avant le 9 décembre, 90 et 40)
# et CARTES_TEMA, CARTES_COURT = 40, 20 : les cartes écrites par tema -- elles font le temps d'Anki des jours suivants (25 et 15 le 15 décembre de 14:20 à 16:59 ; 15 et 10 le 15 décembre de 13:20 à 14:20 ; 20 et 10 du 13 au 15 décembre ; 25 et 12 de 04:43 à 07:20)
def duree(m): return '%d h %02d' % (m // 60, m % 60) if m % 60 else '%d h' % (m // 60)   # 15 décembre, 16:59 : « 1 h 45 », lu dans MIN_TEMA
# 16 décembre, 15:40 (« donnes mois les cartes », puis « Je stresse à mort wallah j'ai trop de retard ») : ses cartes sont
# prêtes (Claude les écrit) -- un tema, c'est sa lecture à une minute par diapo (RYTHME, sa règle), ses points notés sur sa
# feuille, puis l'import de ses cartes, environ 0,85 par diapo (CARTES_PAR_DIAPO). Les diapos de chaque cours sont comptées
# dans ses PDF (pdfinfo) ; Epidemiología 18 (trop lourd pour le connecteur Drive) et Biología 14 (pas encore en ligne) sont
# estimés. Antropología : des résumés denses (5 à 21 pages), 4 minutes et 3 cartes par page.
PAGES = {
 'Anatomía': {'1.1': 53, '1.2': 53, '2.1': 86, '2.2': 31, '2.3': 24, '3.1': 84, '3.2': 53, '4': 31, '5': 40, '6.1': 44,
              '6.2': 26, '6.3': 60, '7': 56, '8': 41, '9.1': 67, '9.2': 48, '10.1': 50, '10.2': 26, '11': 51, '12.1': 58,
              '12.2': 40, '13.1': 64, '13.2': 37, '14': 15, '15': 26},
 'Epidemiología': {'1': 32, '2': 52, '3': 51, '4': 35, '5': 37, '6': 46, '7': 27, '8': 27, '9': 29, '10': 27, '11': 23,
                   '12': 50, '13': 24, '14': 41, '15': 42, '16': 54, '17': 46, '18': 50, '19': 55, '20': 54, '21': 47},
 'Biología': {'1': 61, '2': 98, '3': 53, '4': 44, '5': 64, '6': 29, '7': 42, '8': 49, '9': 54, '10': 46, '11': 36, '12': 31,
              '13': 56, '14': 45},
 'Documentación': {'1': 39, '2': 48, '3': 63, '4': 77, '5': 77, '6': 34, '7': 86, '8': 32},
 'Antropología': {'1': 5, '2': 10, '3': 6, '4': 21, '5': 9, '6': 10, '7': 8, '8': 6, '9': 11, '10': 12},
}
RYTHME, CARTES_PAR_DIAPO = 1, 0.85             # minutes et cartes par diapo
MIN_PAGE_COURT, CARTES_PAGE_COURT = 4, 3       # Antropología : par page de résumé
def diapos(mat, k):
    """les diapos d'un tema ; une moitié (I et II, a et b) en prend la moitié, la première l'éventuelle diapo de plus"""
    for suf, part in ((' II', 1), (' I', 0), (' b', 1), (' a', 0)):
        if k.endswith(suf):
            n = PAGES[mat][k[:-len(suf)]]
            return n // 2 + (n % 2 if part == 0 else 0)
    return PAGES[mat][k]
CARTES = {}                                     # les cartes de chaque tema, par nom : elles font le temps d'Anki des jours suivants
def tema(nom, det, n, court=False):
    CARTES[nom] = round(n * (CARTES_PAGE_COURT if court else CARTES_PAR_DIAPO))
    return {'nom': nom, 'det': det + (' (%d pages de résumé)' % n if court else ' (%d diapos)' % n),
            'min': max(15, n * MIN_PAGE_COURT) if court else max(10, round(n * RYTHME)), 'tema': True}
def an(k): return tema('Anatomía ' + k.replace(' a', ' (introducción)').replace(' b', ' (epitelial)'), AN[k], diapos('Anatomía', k))
def bi(k): return tema('Biología ' + k, BI[k], diapos('Biología', k))
def ep(k): return tema('Epidemiología ' + k, EP[k], diapos('Epidemiología', k))
def at(k): return tema('Antropología ' + k, AT[k], diapos('Antropología', k), court=True)   # 16 décembre : 4 min par page (avant : 1 h 15 par tema)
# 14 décembre, 10:01 (« tu as pas compté doccu », « dépêche-toi de me faire un plan final ») : Documentación entre au plan,
# 8 temas -- de vrais cours (des PowerPoint en 4 parties, pas des résumés comme Antropología) : 1 h 15 et 20 cartes
DO = {'1': 'Fuentes de información, primarias y secundarias', '2': 'Bases de datos en Ciencias de la Salud',
      '3': 'Honestidad académica, plagio y citas (Vancouver)', '4': 'El método científico: la pregunta de investigación',
      '5': 'El método científico: hipótesis, diseño y análisis', '6': 'Tipos de publicaciones científicas',
      '7': 'El artículo científico', '8': 'Ética de la publicación y de la investigación'}   # les titres de ses PDF (« Tema 1…8 »)
def do(k): return tema('Documentación ' + k, DO[k], diapos('Documentación', k))
def x(nom, det, m, jour=False): return {'nom': nom, 'det': det, 'min': m, 'tema': False, 'jour': jour}   # jour=True : pour une échéance du jour même, ne se reporte pas
# 13 décembre, 04:43 : le temps d'Anki se calcule chaque matin à partir des cartes écrites les jours d'avant (au lieu de 15 min) :
# une carte écrite un jour entre dans Anki le lendemain (« Nouvelles cartes/jour » à 150), puis revient environ 1, 4, 12 et
# 32 jours plus tard (les intervalles d'Anki réglé par défaut quand on répond « Bien ») ; 15 % de révisions en plus pour les
# oublis. 25 s par nouvelle carte (ses trois passages du premier jour), 10 s par révision. Arrondi aux 5 minutes.
RETOURS = (1, 4, 12, 32)
def charge_anki(nouvelles):
    """nouvelles : les cartes entrées dans Anki chaque jour, jusqu'à aujourd'hui compris -> (minutes, nouvelles, révisions)"""
    k = len(nouvelles) - 1
    rev = round(1.15 * sum(nouvelles[k - r] for r in RETOURS if k - r >= 0))
    sec = nouvelles[k] * 25 + rev * 10
    return (max(15, -(-sec // 300) * 5) if sec else 0), nouvelles[k], rev
# 17 décembre : les cartes du 1.1 (45) sont entrées dans Anki le mercredi 16 ; celles du 1.2 (47), le jeudi 17, importées à
# 14:45 et faites dans le tram (0 plus bas) ; les 65 du 2.1 entrent avec sa seconde moitié, le soir (0 pour la première).
# Avant (16 décembre) : [92], 65 -- le 1.1 et le 1.2 le mercredi 16, le 2.1 le jeudi matin
# 17 décembre, 21:10 (« J'ai fait que le 1.1 pour l'instant ») : dans Anki, les 45 du 1.1 (mercredi 16), rien le jeudi 17 ;
# le vendredi matin, Anki n'a que ses cartes dues (avant : [45], 47, départ le jeudi 17)
ANKI_AVANT, CARTES_VEILLE = [45, 0], 0
ANKI_REGLAGES = '2026-12-17'   # le premier matin d'Anki : les limites du paquet, une fois pour toutes (15 décembre, 16:59 : jusqu'à 240 nouvelles cartes un jour de 6 temas -- les nouvelles à 9999 aussi, plus à 200) (le jeudi 17 : le mercredi 16, premier jour du plan, n'a pas d'Anki ; avant, le mercredi 16, le mardi 15)
def ANKI(minutes=15, nouv=0, rev=0, iso=None):
    parts = (['%d nouvelles cartes' % nouv] if nouv else []) + (['%d révisions' % rev] if rev else [])
    det = 'environ ' + ' et '.join(parts) if parts else 'les cartes des jours d’avant'
    if iso == ANKI_REGLAGES: det += LIMITES_ANKI
    return x('Anki', det, minutes)
LIMITES_ANKI = ' (avant de commencer, une fois pour toutes : dans les options du paquet, « Nouvelles cartes/jour » et « Révisions maximales/jour » à 9999, pour qu’Anki ne te cache aucune carte)'

# Ce que les échéances demandent, au jour dit (cronogramas de le-semestre.html et ses échéances saisies dans la Batcave)
FORCE = {
 # 14 décembre, 10:07 (« et les 7 premiers temas d'anat, j'ai pas ouvert un cours frere ») : il part de zéro -- Anatomía
 # reprend dans l'ordre (1.1 à 10:20), 7 à 9.2 à leur place, après 6.3 ; plus rien en tête ce jour-là. Avant :
 # '2026-12-14': [an('7'), an('8'), an('9.1'), an('9.2')],   # 13 décembre, 15:45 : rien fait le dimanche 13 -- ils passent au lundi 14, en tête. Avant : ce que le samedi 12 demandait (rien fait) passait au dimanche 13, en tête. 04:21 : l'actividad 5, la génétique, le simulacro, le cuestionario 4 et l'actividad 3 sont faits (ses mots) -- plus de bloc pour eux ; Anatomía 7 à 9.2 restent en tête, comme annoncé
}
# Ce que la journée a de particulier : dit dans le premier bloc
NOTE = {
 '2026-12-18': 'Tu commences à 18:00 : ta journée va jusqu’à 03:30 cette nuit. Ton rythme jusqu’au 27 : lever 12:00, coucher 04:00, plus de cours. Après tes cartes dues dans Anki, le 1.2 ouvre ta journée, puis tu continues dans l’ordre. Pour chaque cours : une minute par diapo, tes points sur ta feuille, puis tu importes ses cartes dans Anki. En retard sur les heures ? Rien n’est perdu : tu continues dans l’ordre, sans sauter, et les blocs suivants prennent la suite.',   # 18 décembre, 17:36 (« je vais commencer à réviser à 18 h là »)
 # avant, à 15:00 : '2026-12-18': 'Levé à 14:50 : ta journée part à 15:20 et va jusqu’à 03:30 cette nuit. Ton rythme jusqu’au 27 : lever 12:00, coucher 04:00, plus de cours. Après tes cartes dues dans Anki, le 1.2 ouvre ta journée, puis tu continues dans l’ordre. Pour chaque cours : une minute par diapo, tes points sur ta feuille, puis tu importes ses cartes dans Anki. En retard sur les heures ? Rien n’est perdu : tu continues dans l’ordre, sans sauter, et les blocs suivants prennent la suite.',   # 18 décembre, 15:00 (« je vais juste réviser la nuit et dormir comme je fais mtn », « je ne vais plus en cours »)
 '2026-12-19': 'Ton rythme jusqu’au 27 : lever 12:00, coucher 04:00. Au réveil, trente minutes dehors à la lumière du jour (aujourd’hui, les courses en tiennent lieu) ; pas de café après 22:00 ; à 03:30, écran off et ta feuille.',
 # avant, le 17 à 21:06 : '2026-12-18': 'Hier, seul le 1.1 était fait : après tes cartes dues dans Anki, le 1.2, le 2.1 et le 2.2 ouvrent ta journée, puis tu continues dans l’ordre. Pour chaque cours : une minute par diapo, tes points sur ta feuille, puis tu importes ses cartes dans Anki. En retard sur les heures ? Rien n’est perdu : tu continues dans l’ordre, sans sauter, et les blocs suivants prennent la suite.',   # 17 décembre, 21:06 (« Ok là je vais dormir. Je suis ko je me réveille à 4h20 », puis « J'ai fait que le 1.1 pour l'instant »)
 '2026-12-17': 'Levé à 13:30 : la journée repart cet après-midi. Hier, seul Anatomía 1.1 est fait : à 13:50, le 1.2 ; ce soir, après le dîner, le 2.1 en entier puis le 2.2. Pour chaque cours : une minute par diapo, tes points sur ta feuille, puis tu importes ses cartes dans Anki. Tout reste en décembre, dans l’ordre des examens ; tu restes à Alicante, le 24, le 28, le 29 et le 31 sont des journées d’étude. En retard sur les heures ? Rien n’est perdu : tu continues dans l’ordre, sans sauter, et les blocs suivants prennent la suite.',   # 17 décembre, 13:29 (« Écoute hier j'ai dormi à 22 h et je viens juste de me réveiller »)
 # avant, le 16 à 15:40 (« Je stresse à mort wallah j'ai trop de retard ») : 'Le rythme réel, dès ce matin : une minute par diapo, et tes cartes sont prêtes — pour chaque cours, tu lis, tu notes tes points sur ta feuille, puis tu importes ses cartes dans Anki. Hier : Anatomía 1.1, 1.2 et la première moitié du 2.1. Tout est en décembre, dans l’ordre des examens ; le 28 et le 29, en famille. En retard sur les heures ? Rien n’est perdu : tu continues dans l’ordre, sans sauter, et les blocs suivants prennent la suite.'
 # avant, le 16 : 'Hier, malade, ne doit rien : le rattrapage repart ce matin avec Anatomía 1.1, à ' + duree(MIN_TEMA) + ' par tema, dans le détail — une carte par détail qui peut tomber, %d environ. Anatomía d’abord, en entier : son examen est le premier. Plus de boutique jusqu’au dernier examen : tous tes blocs sont de la révision. À 12:20, le batch d’hier soir, puis ton déjeuner.' % CARTES_TEMA,   # 15 décembre, 13:03, 13:20, 14:20, 15:41 puis 16:59 (40 cartes, 1 h 45) : la fièvre, « avant le 26 max », « je veux aller dans le détail de chaque cours » et « pas de boutique jusque apres les exmanes », puis « pas le 30 » (l'ordre des examens)
 # avant, à 14:20 : la même, sans « Anatomía d’abord, en entier : son examen est le premier. »
 # avant, à 13:20 : 'Hier, malade, ne doit rien : le rattrapage repart ce matin avec Anatomía 1.1, à 1 h par tema et 15 cartes. À 12:20, le batch d’hier soir, puis ton déjeuner.'
 # avant, le 15 : 'Le rattrapage commence à 13:00, avec Anatomía 1.1 ; le reste de ta journée ne bouge pas.' -- 15 décembre, 12:18 : levé à 12:18 (avant : « Le rattrapage repart ce matin avec Anatomía 1.1 : les temas d’hier sont dans ta journée. » -- 14 décembre, vers 18:05 : rien de fait le lundi 14 ; avant, le 14 : « Après ta sieste, le rattrapage commence à 10:20, avec Anatomía 1.1. »)
}
# 17 décembre, 13:29 (« Écoute hier j'ai dormi à 22 h et je viens juste de me réveiller. J'ai pas bossé je suis dans la
# merde ») : levé à 13:30, seul Anatomía 1.1 est fait. Le jeudi est écrit à la main dans son agenda -- le 1.2 de 13:50 à
# 14:45, ses cartes à 14:45 et dans le tram, le cours, puis le soir de 20:25 à 22:25 : le 2.1 en entier et le 2.2 -- ; le
# plan le reprend tel quel, pour que la Batcave dise la même journée (et que la reconstruction de l'agenda y remette les
# mêmes heures). Avant, le 16 à 14:55 : le jeudi entier, du 2.1 II au début du 6.3 (plus bas, en commentaire). Chaque ligne : bloc, début, fin, ce qui s'y fait, son
# détail (None : celui du tema) ; « demain » : le tema continue le lendemain, en tête. Un tema finit à sa dernière ligne.
# 17 décembre, 21:10 : le jeudi est passé, le plan repart du vendredi 18 -- plus rien d'écrit à la main (avant, le jeudi 17 :)
ECRIT = {}
ECRIT_JEUDI_17 = {'2026-12-17': [
 ('Réexpliquer', '13:50', '14:00', 'Anatomía 1.2', 'Homeostasis II (53 diapos) : les dix premières diapos'),
 ('Question ouverte ou autre', '14:00', '14:45', 'Anatomía 1.2', None),
 ('Question ouverte ou autre', '14:45', '14:50', 'Anki', 'importe les 47 cartes du 1.2 et synchronise ; dans le tram, celles du 1.1 et du 1.2, les nouvelles d’abord'),
 ('Lire', '20:25', '21:08', 'Anatomía 2.1 I', None),
 ('Lire', '21:08', '21:51', 'Anatomía 2.1 II', 'Fisiología de la sangre II (43 diapos) : la fin du 2.1 ; fini, importe ses 65 cartes'),
 ('Lire', '21:51', '22:22', 'Anatomía 2.2', None),
 ('Lire', '22:22', '22:25', 'Anki', 'importe les cartes du 2.2 et synchronise ; celles du 2.1 et du 2.2 se font demain matin'),
]}
# avant (16 décembre, 14:55), le jeudi entier écrit à la main -- il s'est levé à 13:30 :
# ECRIT = {'2026-12-17': [
#  ('Anki 1', '05:30', '06:00', 'Anki', 'les cartes dues, celles du 1.1 et du 1.2'),
#  ('Anki 1', '06:00', '06:30', 'Anatomía 2.1 II', 'Fisiología de la sangre II (43 diapos) : la fin du 2.1, là où tu t’es arrêté hier soir ; fini, importe ses 65 cartes'),
#  ('Lire', '07:20', '07:50', 'Anatomía 2.2', None),
#  ('Lire', '07:50', '08:15', 'Anatomía 2.3', None),
#  ('Lire', '08:15', '09:00', 'Anatomía 3.1 (introducción)', None),
#  ('Anki 2', '09:00', '09:40', 'Anatomía 3.1 (epitelial)', None),
#  ('Anki 2', '09:40', '10:00', 'Anki', 'les nouvelles cartes (le 2.1 d’abord, puis le 2.2 et le 2.3) ; ce qui reste passe au tram'),
#  ('Étudier en avance', '10:00', '10:55', 'Anatomía 3.2', None),
#  ('Étudier en avance', '10:55', '11:10', 'Anatomía 4 I', None),
#  ('Étudier en avance', '11:10', '11:20', 'Anatomía 4 II', None),
#  ('Approfondir', '11:20', '11:25', 'Anatomía 4 II', None),
#  ('Approfondir', '11:25', '12:05', 'Anatomía 5', None),
#  ('Approfondir', '12:05', '12:20', 'Anatomía 6.1', None),
#  ('Réexpliquer', '13:00', '13:30', 'Anatomía 6.1', None),
#  ('Réexpliquer', '13:30', '14:00', 'Anatomía 6.2', None),
#  ('Question ouverte ou autre', '14:00', '14:10', 'Question ouverte', 'ta réponse d’hier soir sur l’estomac, comparée à la réponse modèle de la fiche ; note-toi sur 10 avec le barème'),
#  ('Question ouverte ou autre', '14:10', '14:50', 'Anatomía 6.3', None, 'demain'),
# ]}
# Les temas donnés en cours après le départ : dans la file le lendemain du cours, à la suite de leur matière (a_sa_place)
ARRIVEES = {
 '2026-12-18': [ep('17'), ep('18'), bi('14'), ep('19'), ep('20'), ep('21')],   # 17 décembre, au soir : le plan repart du vendredi 18, ceux du jeudi 17 entrent avec le 21 (avant : le 17, et le 21 le 18)   # 14 décembre, 10:01 : Epidemiología 18 avec eux   # ceux du 10 et du 11 entrent au départ (13 décembre, 15:45 : le plan repartait du lundi 14 ; 14 décembre, vers 18:05 : du mardi 15 ; 15 décembre, 13:03 : du mercredi 16 ; 16 décembre, 15:40 : du jeudi 17)
 # '2026-12-18': [ep('21')],   # 15 décembre, 15:41 : Documentación passe en janvier (EN_JANVIER) ; avant, ses 8 temas entraient ici, tout au bout de la file
}
# 15 décembre, 15:41 (« non pas le 30 cest trop tard, je ne peux pas finir si tard ») : à 1 h 30 par tema, les 81
# demandent environ 116 h, et ses blocs d'étude en ont environ 80 d'ici le vendredi 25 -- sans sécher un cours ni toucher à
# Noël en famille, tout ne rentre pas avant le 26. Le plan suit donc l'ordre des examens : Anatomía (jeudi 7 janvier) en
# entier, puis Epidemiología (lundi 11), puis Biología (mercredi 13), en décembre ; Documentación (lundi 18) et Antropología
# (mercredi 20), les deux derniers examens, entrent dans la file le mercredi 13 janvier, le soir de celui de Biología.
# Entre les deux, aucun tema : ses blocs gardent la révision d'examen de la Batcave (examens blancs, annales, réexplications).
ORDRE = ['Anatomía', 'Epidemiología', 'Biología', 'Documentación', 'Antropología']   # l'ordre des examens : 7, 11, 13, 18 et 20 janvier
EXAMENS = {'Anatomía': '2027-01-07', 'Epidemiología': '2027-01-11', 'Biología': '2027-01-13', 'Documentación': '2027-01-18', 'Antropología': '2027-01-20'}
JANVIER = '2027-01-13'        # le mercredi 13 janvier, le soir de l'examen de Biología : Documentación, puis Antropología
# Le jour de l'examen de Biología (13:30 → 15:30), le plan ne prend que les blocs d'après l'épreuve (Lire à 17:00, Réexpliquer
# à 18:00) ; le matin garde la révision de Biología, Anki compris (toutes les cartes dues) -- pas d'Anki du plan ce jour-là.
# Sans eux, ces deux blocs demandaient de relire Documentación et de réexpliquer Antropología avant de les avoir apprises.
DES_HEURE = {'2027-01-13': '16:00'}
FAMILLE = ()   # 17 décembre (« J'ai annulé mon voyage au Luxembourg […] Donc le 28 et le 29, je révise ») : plus de jour en famille ; avant, le 16 : ('2026-12-28', '2026-12-29') (« le 28 et le 29 decembre je suis en famille je révise pas »)
# 16 décembre, 15:40 (« finisse tout les cours le plus vite possible », « ya pas bcp de docu et de anthropo ») : au rythme
# réel, tout rentre en décembre -- Documentación et Antropología suivent Biología dans la file (D, T) ; janvier n'a plus de
# tema (avant : EN_JANVIER = Documentación 1 à 8, puis Antropología 1 à 10, du mercredi 13 au soir au samedi 16)
EN_JANVIER = []
def rang(y):
    m = y['nom'].split(' ')[0]
    return ORDRE.index(m) if m in ORDRE else -1                              # ce qui n'est pas un tema (une échéance) reste devant
def a_sa_place(file, y):
    """un tema qui entre dans la file se range à la suite de sa matière, avant la première matière d'un examen plus tardif"""
    file.insert(next((i for i, z in enumerate(file) if rang(z) > rang(y)), len(file)), y)
# La file au départ : ce qui a été donné avant le 27 novembre et qu'aucune échéance ne réclame à une date précise
A = [an(k) for k in ['1.2', '2.1 I', '2.1 II', '2.2', '2.3', '3.1 a', '3.1 b', '3.2', '4 I', '4 II', '5', '6.1', '6.2', '6.3',
                     '7', '8', '9.1', '9.2', '10.1', '10.2', '11', '12.1', '12.2', '13.1', '13.2', '14', '15']]   # 10 à 13 : vus en tri le jour 1, étudiés ici ; 1.1 : fait le mercredi 16 ; le 1.2, prévu le jeudi 17, ne l'est pas (17 décembre, au soir ; avant, le 16 : 1.1, 1.2 et 2.1 I)
CARTES['Anatomía 1.2'] = 47      # ses 47 cartes, le jour où il le lit (17 décembre, au soir ; avant, le 17 : 0, entrées le jour même par CARTES_VEILLE)
CARTES['Anatomía 2.1 I'], CARTES['Anatomía 2.1 II'] = 0, 65   # les 65 du 2.1 entrent avec sa seconde moitié (avant : 0 pour le 2.1 II, CARTES_VEILLE)
E = [ep(k) for k in ['1', '2', '3', '4', '5', '6', '7', '8', '9', '10', '11', '12', '13', '14', '15', '16']]
B = [bi(k) for k in ['1', '2', '3', '4', '5', '6', '7', '8', '9', '10', '11', '12', '13']]
# Documentación (8 temas) et Antropología (1 à 10, avec 7 à 9 : le cuestionario du vendredi 4 est passé, ils restent pour
# l'examen) : en décembre, après Biología (16 décembre, 15:40 ; du 15 décembre, 15:41, au 16 : en janvier, EN_JANVIER ;
# avant, un tema d'Antropología sur quatre dans la file de décembre)
D = [do(k) for k in '12345678']
T = [at(k) for k in ['1', '2', '3', '4', '5', '6', '7', '8', '9', '10']]

# 9 décembre, 00:35 : du 9 décembre au 24 janvier, les blocs d'espagnol vont à la boutique (ES_PAUSE dans la Batcave). Le
# vendredi, « Español · escribir largo » (05:30) y devient « Projets perso matinal » -- le même nom que le bloc de projet
# du dimanche matin, que le rattrapage prend depuis le 26 novembre. Celui du vendredi reste à la boutique.
# 14 décembre, vers 09:05 : « je vais commencer a reviser a 10h15, la je vais dormir pendant 1h la je suis trop ko » -- de
# 08:30 à 09:00, il téléchargeait ses cours (rien d'étudié) : le bloc passé ne compte pas, le rattrapage commence à 10:20
# (avec Anatomía 1.1 depuis 10:07 ; avant, Anatomía 7).
PASSES = {'2026-12-14': {'Anki 2'}}
def hors_plan(iso, lab):
    import datetime
    if lab in PASSES.get(iso, ()): return True
    return lab == 'Projets perso matinal' and datetime.date.fromisoformat(iso).weekday() == 4 and '2026-12-09' <= iso <= '2027-01-24'

def allouer(blocs, a_faire, file, iso, segs):
    """Remplit les blocs (début, fin, libellé) avec a_faire puis la file ; a_faire et file sont consommés."""
    i, t0 = 0, 0
    while i < len(blocs):
        deb, fin, lab = blocs[i]
        t0 = max(t0, deb)
        if t0 >= fin: i += 1; continue
        if not a_faire:
            if iso >= FILE_DES and file: a_faire.append(file.pop(0))
            elif iso >= FILE_DES:                                             # la file est vide : les blocs suivants gardent leur consigne
                # 14 décembre : la file se vide au milieu d'un bloc (le vendredi 25, Epidemiología 21 finit à 18:15 dans le
                # « Réexpliquer » de 18:00, qui va jusqu'à 19:00) -- la fin de ce bloc est une marge, pas 45 minutes sans consigne
                if segs[lab] and t0 > deb:
                    segs[lab].append({'nom': 'Marge', 'det': 'tes cartes du jour dans Anki, et ce qui a pris du retard', 'de': t0, 'a': fin, 'suite': False, 'fin_de': False})
                break
            else:
                segs[lab].append({'nom': 'Marge', 'det': 'tes cartes du jour dans Anki, et ce qui a pris du retard', 'de': t0, 'a': fin, 'suite': False, 'fin_de': False}); t0 = fin; continue
        it = a_faire[0]
        dispo = fin - t0
        if dispo < 20 and it['min'] > dispo and not it.get('_entame'):       # on ne commence pas un morceau de moins de 20 min
            segs[lab].append({'nom': 'Marge', 'det': 'tes cartes du jour dans Anki', 'de': t0, 'a': fin, 'suite': False, 'fin_de': False}); t0 = fin; continue
        pris = min(dispo, it['min'])
        segs[lab].append({'nom': it['nom'], 'det': it['det'], 'de': t0, 'a': t0 + pris, 'suite': pris < it['min'], 'fin_de': bool(it.get('_entame')), 'tema': it['tema'], 'jour': bool(it.get('jour'))})
        t0 += pris; it['min'] -= pris
        if it['min'] <= 0: a_faire.pop(0)
        else: it['_entame'] = True

def ecrire_jour(iso, lignes_ecrites, a_faire, file, segs, bornes):
    """Un jour écrit à la main (ECRIT) : ses morceaux tels quels. Les temas qu'il prend sortent de la file (ou de ce qui
    restait d'hier) ; celui qui continue « demain » revient en tête le lendemain, avec ses minutes restantes."""
    derniere = {}
    for i, l in enumerate(lignes_ecrites): derniere[l[3]] = i
    pris, reste, anki_vu = {}, None, False
    for i, l in enumerate(lignes_ecrites):
        lab, d, f, nom, det, demain = l[0], mn(l[1]), mn(l[2]), l[3], l[4], (len(l) > 5 and l[5] == 'demain')
        if lab not in segs or not (bornes[lab][0] <= d < f <= bornes[lab][1]):
            raise SystemExit('ECRIT %s : %s %s-%s hors de son bloc dans grilles.json' % (iso, lab, l[1], l[2]))
        if matiere(nom) not in ORDRE:                                         # Anki, une question ouverte : pas un tema
            if nom == 'Anki' and not anki_vu and iso == ANKI_REGLAGES:
                det += LIMITES_ANKI                                             # les limites du paquet, le premier matin
            anki_vu = anki_vu or nom == 'Anki'
            segs[lab].append({'nom': nom, 'det': det, 'de': d, 'a': f, 'suite': False, 'fin_de': False, 'tema': False, 'jour': False})
            continue
        if nom not in pris:
            src = next((L for L in (a_faire, file) if any(y['nom'] == nom for y in L)), None)
            if src is None: raise SystemExit('ECRIT %s : %s n’est pas dans la file' % (iso, nom))
            pris[nom] = src.pop(next(j for j, y in enumerate(src) if y['nom'] == nom))
        y = pris[nom]
        suite = i != derniere[nom] or demain
        segs[lab].append({'nom': nom, 'det': det or y['det'], 'de': d, 'a': f, 'suite': suite, 'fin_de': bool(y.get('_entame')), 'tema': True, 'jour': False})
        y['_entame'], y['min'] = True, y['min'] - (f - d)
        if demain and i == derniere[nom]: reste = dict(y, min=max(10, y['min']))
    return reste

def construire():
    # 15 décembre, 15:41 : dans l'ordre des examens, une matière après l'autre (avant : Anatomía, Epidemiología et
    # Biología à tour de rôle, un tema court d'Antropología sur quatre -- Anatomía finissait le lundi 28, à 10 jours de son examen)
    file = [dict(y) for y in A + E + B + D + T]                                  # 16 décembre : Documentación et Antropología en décembre
    jours = [d for d in sorted(G) if d >= DEBUT]
    plan, finis, reste, paliers = {}, {}, None, {}
    entrees, cartes_veille = list(ANKI_AVANT), CARTES_VEILLE                    # les cartes qui entrent dans Anki chaque matin (16 décembre : déjà là au départ)
    janvier = [dict(y) for y in EN_JANVIER]
    for k, iso in enumerate(jours):
        for y in ARRIVEES.get(iso, []): a_sa_place(file, dict(y))
        if iso >= JANVIER and janvier:
            for y in janvier: a_sa_place(file, y)
            janvier = []
        lignes = [(mn(r[0]), mn(r[1]), r[2], (r[4] if len(r) > 4 else '')) for r in G[iso] if r[1] and not hors_plan(iso, r[2])
                  and (iso not in DES_HEURE or mn(r[0]) >= mn(DES_HEURE[iso]))   # 15 décembre, 15:41 : le soir de l'examen de Biología
                  and not (iso in NUIT_VEILLE and r[0] < '05:00')]                # 18 décembre : sa nuit est à la veille
        dem = lendemain(iso)
        nuit = [r for r in G.get(dem, []) if dem in NUIT_VEILLE and r[0] < '05:00' and r[1] and not hors_plan(dem, r[2])]
        # la nuit, en minutes d'après minuit (1440 et plus) ; un jour de palier : un bloc de nuit sans plancher compte en entier
        palier_ = any(fp for _, _, _, fp in lignes)
        p24 = lambda h: '%02d:%02d' % (mn(h) // 60 + 24, mn(h) % 60)
        lignes += [(mn(r[0]) + 1440, mn(r[1]) + 1440, r[2], p24(r[4]) if len(r) > 4 and r[4] else (p24(r[1]) if palier_ and r[2] in PRIS else '')) for r in nuit]
        NUIT_LABELS[iso] = {r[2] for r in nuit if r[2] in PRIS}
        assert not (NUIT_LABELS[iso] & {lab for d, f, lab, fp in lignes if d < 1440}), iso   # un libellé par journée
        en_palier = any(fp for _, _, _, fp in lignes)                           # un jour du crescendo : la Batcave a donné un plancher
        if en_palier and any(lab in PRIS and not fp for _, _, lab, fp in lignes):
            raise SystemExit('grilles.json : un bloc du plan sans plancher le %s (PRIS diffère entre grilles.mjs et plan.py ?)' % iso)
        blocs = [(d, (mn(fp) if en_palier else f), lab) for d, f, lab, fp in lignes if lab in PRIS and (not en_palier or mn(fp) > d)]
        bonus = [(mn(fp), f, lab) for d, f, lab, fp in lignes if lab in PRIS and en_palier and mn(fp) < f]
        entrees.append(cartes_veille)
        a_faire = ([ANKI(*charge_anki(entrees), iso=iso)] if (k > 0 or ANKI_AVANT) and iso not in DES_HEURE else []) + list(FORCE.get(iso, []))
        if a_faire and a_faire[0]['nom'] == 'Anki' and a_faire[0]['min'] < 15: a_faire[0]['min'] = 15
        if reste: a_faire.insert(1 if a_faire and a_faire[0]['nom'] == 'Anki' else 0, reste); reste = None
        if not [y for y in a_faire if y['nom'] != 'Anki'] and not file:
            if janvier: cartes_veille = 0; continue                             # la pause de janvier : la révision d'examen, rien d'écrit
            break                                                               # plus rien à rattraper : la grille ordinaire revient
        segs = {lab: [] for _, _, lab, _ in lignes if lab in PRIS}               # dans l'ordre de la grille
        if iso in ECRIT:                                                          # 16 décembre : un jour déjà écrit dans son agenda
            reste = ecrire_jour(iso, ECRIT[iso], a_faire, file, segs, {lab: (d, f) for d, f, lab, _ in lignes if lab in PRIS})
            for y in reversed([y for y in a_faire if y['nom'] != 'Anki' and not y.get('jour')]): file.insert(0, y)
            if en_palier: paliers[iso] = {'fin': None}
            plan[iso] = {lab: L for lab, L in segs.items() if L}
            finis[iso] = [s['nom'] for L in segs.values() for s in L if s.get('tema') and not s['suite']]
            cartes_veille = sum(CARTES.get(n, 0) for n in finis[iso])
            continue
        allouer(blocs, a_faire, file, iso, segs)
        if en_palier:
            # au-delà du plancher : la suite, simulée sur des copies -- la vraie file n'avance qu'avec le plancher
            af2, f2, sb = copy.deepcopy(a_faire), copy.deepcopy(file), {lab: [] for lab in segs}
            allouer(bonus, af2, f2, iso, sb)
            for lab, L in sb.items():
                for s_ in L: s_['bonus'] = True
                segs[lab] += L
            fins = [mn(fp) for d, f, lab, fp in lignes if fp and mn(fp) > d]
            paliers[iso] = {'fin': max(fins) if fins else None}
        a_faire[:] = [y for y in a_faire if not y.get('jour')]                    # pour une échéance d'aujourd'hui : ne se reporte pas
        if a_faire:                                                               # ce qui déborde passe à demain, en tête
            reste = a_faire[0] if a_faire[0]['min'] > 0 else None
            for y in reversed(a_faire[1:]): file.insert(0, y)
        plan[iso] = {lab: L for lab, L in segs.items() if L}
        finis[iso] = [s['nom'] for L in segs.values() for s in L if s.get('tema') and not s['suite'] and not s.get('bonus')]
        cartes_veille = sum(CARTES.get(n, 0) for n in finis[iso])               # 16 décembre : les cartes de chaque tema, d'après ses diapos (avant : 40, 20 en Antropología)
    return plan, finis, [y['nom'] for y in file] + ([reste['nom']] if reste else []), paliers

def de(n): return ("d’" if n[0] in 'AEIOUÁÉÍÓÚaeiou' else 'de ') + n

PAS, N_PALIERS = 3, 4          # le crescendo : trois jours par palier depuis DEBUT (4 décembre ; quatre avant), le quatrième est la grille entière (CRESCENDO_PAS, CRESCENDO_PARTS)
def numero_palier(iso):
    import datetime
    return (datetime.date.fromisoformat(iso) - datetime.date.fromisoformat(DEBUT)).days // PAS + 1

JOURS_FR = ['lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi', 'dimanche']
MOIS_FR = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre']
def date_fr(iso):
    import datetime
    d = datetime.date.fromisoformat(iso)
    return JOURS_FR[d.weekday()] + ' ' + ('1er' if d.day == 1 else str(d.day)) + ' ' + MOIS_FR[d.month - 1]

def jour_fr(iso): return date_fr(iso).rsplit(' ', 1)[0]                       # « lundi 21 », sans le mois
def matiere(n): return n.split(' ')[0]

def entrees(plan, finis, paliers):
    jours, out, par_date = sorted(plan), [], {}   # par_date : 18 décembre, une journée écrit aussi la nuit du lendemain
    # 15 décembre, 15:41 : deux temps -- décembre (Anatomía, Epidemiología, Biología) et janvier (Documentación,
    # Antropología, après l'examen de Biología) ; chacun compte ses jours, et la fin de chaque matière se dit le jour où elle tombe
    dec, jan = [d for d in jours if d < JANVIER], [d for d in jours if d >= JANVIER]
    fin_mat, dernier_de = {}, {}
    for d in jours:
        for n in finis[d]: fin_mat[matiere(n)], dernier_de[matiere(n)] = d, n
    mats_dec = [m for m in ORDRE if fin_mat.get(m, JANVIER) < JANVIER]
    mats_jan = [m for m in ORDRE if fin_mat.get(m, '') >= JANVIER]
    def et(L): return ', '.join(L[:-1]) + ' et ' + L[-1] if len(L) > 1 else ''.join(L)
    def horizon(iso):
        if iso < JANVIER:
            t = ' Tous tes blocs d’étude comptent, dans l’ordre des examens : ' + ', '.join('%s jusqu’au %s' % (m, jour_fr(fin_mat[m])) for m in mats_dec)
            # 15 décembre, 16:59 : 40 cartes -- Biología finit le jeudi 31, le jour du retour (l'avion à 05:45, Biología 14 à la maison)
            # 17 décembre : le séjour au Luxembourg est annulé, la fin ne se situe plus par rapport à lui (avant : « , le jour du
            # retour », « , au Luxembourg » ou « , avant le Luxembourg »)
            return t + ((' ; %s, du %s au %s janvier, après l’examen de Biología.' % (et(mats_jan), jour_fr(jan[0]), jour_fr(jan[-1]))) if jan else '.')
        return ' %s, dans l’ordre de leurs examens (le lundi 18 et le mercredi 20) : fini le %s, puis la révision.' % (' puis '.join(mats_jan), jour_fr(jan[-1]))
    def jalons(iso):
        ph = []
        for m in ORDRE:
            if fin_mat.get(m) != iso: continue
            a = max(s['a'] for L in plan[iso].values() for s in L if s['nom'] == dernier_de[m] and not s['suite'] and not s.get('bonus'))
            ph.append('%s finit vers %s : %s est rattrapée%s.' % (dernier_de[m], hm(a) + (' cette nuit' if a >= 1440 else ''), m, (', à %d jours de son examen' % (datetime.date.fromisoformat(EXAMENS[m]) - datetime.date.fromisoformat(iso)).days) if m in EXAMENS else ''))
        if iso == (dec[-1] if dec else None) and jan:
            ph.append('Ensuite, jusqu’à l’examen de Biología (le mercredi 13 janvier), la révision des examens : tes blocs reprennent leurs consignes (examens blancs, annales, réexplications).')   # la fenêtre de janvier est déjà dans la première phrase
        elif iso == (dec[-1] if dec else None):
            # 16 décembre, 15:40 : tout en décembre -- le dernier jour dit la suite, et les deux jours en famille s'ils viennent après
            fam = [d for d in FAMILLE if d > iso]
            ph.append('Tout est lu. Ensuite, la révision des examens : tes blocs reprennent leurs consignes (Anki, examens blancs, annales, réexplications)'
                      + ((' ; le ' + ' et le '.join(jour_fr(d) for d in fam) + ', en famille.') if fam else '.'))
        if jan and iso == jan[0]:
            ph.insert(0, ('L’examen de Biología est fait : ce soir, Documentación commence.' if iso == EXAMENS['Biología'] else 'Hier, l’examen de Biología.')
                      + ' Comme en décembre : une minute par diapo, et tes cartes sont prêtes.')   # 16 décembre (avant : 1 h 45 par tema et 40 cartes, lus dans les constantes)
        return ph
    for iso in jours:
        ph_ = jan if iso >= JANVIER else dec
        k, n_jours = ph_.index(iso) + 1, len(ph_)
        blocs, labs, lignes = plan[iso], list(plan[iso]), []
        pal = paliers.get(iso)
        # 9 décembre, 00:35 : l'étude en entier dès le 9 -- un jour de palier sans bonus d'étude se dit comme un jour
        # ordinaire (« la suite de la grille est du bonus » n'y a plus de sens)
        if pal and not any(s.get('bonus') for lab in labs for s in blocs[lab]): pal = None
        plancher = [s for lab in labs for s in blocs[lab] if not s.get('bonus')]
        dernier = plancher[-1] if (pal and plancher) else None                 # le dernier morceau du plancher : sa suite est demain, ou en bonus
        def phrase(s, bi_):
            plage = hm(s['de']) + ' → ' + hm(s['a'])
            if s['nom'] == 'Marge': return plage + ' : marge, ' + s['det'] + '.'
            # 13 décembre, 05:45 : Anki coupé en deux blocs (1 h 50 le lundi 21) disait deux fois « environ 137 nouvelles cartes et
            # 300 révisions » -- comme s'il fallait les faire deux fois. Le second morceau dit « la fin d'Anki », là où il s'est arrêté.
            if s['nom'] == 'Anki':
                if s['fin_de']: return plage + ' : la ' + ('suite' if s['suite'] else 'fin') + ' d’Anki, là où tu t’es arrêté' + ((' (la fin au bloc suivant)' if bi_ < len(labs) - 1 else ' (la fin demain matin)') if s['suite'] else '') + '.'
                return plage + ' : Anki, ' + s['det'] + '.' + ((' À ' + hm(s['a']) + ', arrête-toi où tu en es : la fin ' + ('au bloc suivant.' if bi_ < len(labs) - 1 else 'demain matin.')) if s['suite'] else '')
            if s.get('bonus'):
                if s['fin_de']: return plage + ' : ' + ('la suite ' if s['suite'] else 'la fin ') + de(s['nom']) + '.'
                return plage + ' : ' + s['nom'] + ' · ' + s['det'] + (' (à continuer)' if s['suite'] else '') + '.'
            # 15 décembre, 17:15 : le dernier bloc d'étude du jour disait « (la fin au bloc suivant) » -- le bloc suivant est
            # demain matin (mercredi 16, Lire 14:00 → 14:50, la suite d'Anatomía 2.1 II) ; il le dit, comme « la suite demain matin »
            if s['fin_de'] and s['suite']: return plage + ' : la suite ' + de(s['nom']) + ((' (la fin tout de suite, en bonus : c’est pour aujourd’hui).' if s.get('jour') else ' (la fin demain matin, ou tout de suite en bonus).') if s is dernier else (' (la fin au bloc suivant).' if bi_ < len(labs) - 1 else ' (la fin demain matin).'))
            if s['fin_de']: return plage + ' : la fin ' + de(s['nom']) + '.'
            suite = ''
            if s['suite']:
                suite = (' (la suite tout de suite, en bonus : c’est pour aujourd’hui)' if s.get('jour') else ' (la suite demain matin, ou tout de suite en bonus)') if s is dernier else (' (la suite au bloc suivant)' if bi_ < len(labs) - 1 else ' (la suite demain matin)')
            return plage + ' : ' + s['nom'] + ' · ' + s['det'] + suite + '.'
        for bi_, lab in enumerate(labs):
            segs, noms = blocs[lab], []
            du_plancher, en_bonus = [s for s in segs if not s.get('bonus')], [s for s in segs if s.get('bonus')]
            for s in (du_plancher or en_bonus):
                if s['nom'] in ('Marge', 'Anki'): continue
                n = s['nom'] + ((' (suite)' if s['suite'] else ' (fin)') if s['fin_de'] else '')
                if n not in noms: noms.append(n)
            if not noms: noms = ['Anki' if any(s['nom'] == 'Anki' for s in segs) else 'Marge']
            if not du_plancher: noms.insert(0, 'Bonus')
            phrases = []
            if bi_ == 0:
                n = len(finis[iso])
                # 4 décembre : un jour de palier court (le lundi 7 : 1 h 17 de plancher) ne finit aucun tema sans qu'une échéance
                # en soit la cause -- « les échéances d'abord » ne se dit que si le jour en porte une (FORCE, hors tema)
                faits = (('%d tema%s fini%s' % (n, 's' if n > 1 else '', 's' if n > 1 else '')) if n
                         else 'les échéances d’abord' if any(not f.get('tema') for f in FORCE.get(iso, [])) else 'un tema avancé')
                titre = 'Rattrapage de janvier' if iso >= JANVIER else 'Rattrapage'
                if pal:
                    phrases.append('Palier %d sur %d — ton plancher du jour : {MINUTEUR} au minuteur%s ; la suite de la grille est du bonus. Ce que tu fais en bonus ne se refait pas le lendemain : tu prends la suite. %s, jour %d sur %d : %s aujourd’hui.'
                                   % (numero_palier(iso), N_PALIERS, (', jusqu’à ' + hm(pal['fin'])) if pal.get('fin') else '', titre, k, n_jours, faits))
                else:
                    phrases.append('%s, jour %d sur %d : %s aujourd’hui, {MINUTEUR} au minuteur.' % (titre, k, n_jours, faits) + horizon(iso))
                if NOTE.get(iso): phrases.append(NOTE[iso])
                phrases += jalons(iso)
            phrases += [phrase(s, bi_) for s in du_plancher]
            if en_bonus:
                phrases.append(('Bonus, au-delà du plancher :' if du_plancher else 'Bonus (palier %d sur %d), au-delà du plancher du jour — si tu le fais, il compte :' % (numero_palier(iso), N_PALIERS)))
                phrases += [phrase(s, bi_) for s in en_bonus]
            txt = ' · '.join(noms[:3]) + ' — ' + ' '.join(phrases)
            if lendemain(iso) in NUIT_VEILLE: txt = txt.replace('demain matin', 'au réveil')   # 18 décembre : levé à 12:00
            lignes.append((lendemain(iso) if lab in NUIT_LABELS.get(iso, ()) else iso,
                           '%s: {t:%s%s}' % (json.dumps(lab, ensure_ascii=False), json.dumps(txt, ensure_ascii=False), ', p:1' if bi_ == 0 else '')))
        for d_, l_ in lignes: par_date.setdefault(d_, []).append(l_)
    for d_ in sorted(par_date):
        out.append('    %s: {%s}' % (json.dumps(d_), ',\n                   '.join(par_date[d_])))
    return ',\n'.join(out)

if __name__ == '__main__':
    plan, finis, restants, paliers = construire()
    total = 0
    for iso in sorted(plan):
        total += len(finis[iso])
        print(iso, ('· palier %d' % numero_palier(iso)) if iso in paliers else '', '· %d fini(s), %d en tout :' % (len(finis[iso]), total), ', '.join(finis[iso]))
        if '--voir' in sys.argv:
            for lab, L in plan[iso].items():
                print('     ', lab, '|', ' ; '.join(('[bonus] ' if s.get('bonus') else '') + hm(s['de']) + '-' + hm(s['a']) + ' ' + ('fin ' if s['fin_de'] else '') + s['nom'] + (' →' if s['suite'] else '') for s in L))
    print(len(plan), 'jours ·', total, 'temas finis · restent', len(restants), restants)
    if '--voir' in sys.argv: sys.exit(0)
    js = entrees(plan, finis, paliers)
    s = open(BATCAVE, encoding='utf-8').read()
    a, b = '    /* <rattrapage-genere> */\n', '\n    /* </rattrapage-genere> */'
    if s.count(a) != 1 or s.count(b) != 1: raise SystemExit('repères <rattrapage-genere> introuvables dans batcave.html')
    if ("function rattrapageJanvier(){ return '%s'; }" % JANVIER) not in s:   # 15 décembre, 15:41 : la Batcave dit la fin de décembre avec la même date
        raise SystemExit('batcave.html : rattrapageJanvier() ne rend pas %s (JANVIER)' % JANVIER)
    i, j = s.index(a) + len(a), s.index(b)
    open(BATCAVE, 'w', encoding='utf-8').write(s[:i] + js + s[j:])
    print('écrit dans batcave.html :', len(js), 'caractères')
