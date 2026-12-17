/* 84) L'emploi du temps reel : lundi et mardi, et les cibles hebdo par phase.
   Releve semaine par semaine sur le portail Universidad Europea, 39 semaines. */
import { chromium } from 'playwright';
const URL = 'http://127.0.0.1:8199/host.html';
let ko = 0;
const ok = (c, t) => { console.log((c ? '  ok  ' : '  FAIL ') + t); if (!c) ko++; };

const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport:{width:1440,height:900}, timezoneId:'Europe/Madrid', locale:'fr-FR' });
const page = await ctx.newPage();
/* R16 : la date est injectee, jamais celle de la machine. Toutes les assertions ci-dessous
   passent une date ISO explicite, mais la page doit demarrer sur une horloge maitrisee. */
await page.clock.install({ time: new Date('2026-09-21T09:00:00+02:00') });
await page.goto(URL, { waitUntil:'load', timeout:20000 });
const fr = page.frames().find(f => /batcave/.test(f.url())) || page.mainFrame();
await fr.waitForFunction(() => !!window.__bcGrille && !!window.__bcPrevu && !!window.__bcCle, null, { timeout:20000 });

console.log('\n== 84.1) cleJournee distingue lundi, mardi et le reste ==');
{
  const c = await fr.evaluate(() => [0,1,2,3,4,5,6].map(d => window.__bcCle(d)));
  ok(c[1] === 'monday',   'lundi  -> monday  (' + c[1] + ')');
  ok(c[2] === 'tuesday',  'mardi  -> tuesday (' + c[2] + ')');
  ok(c[4] === 'weekday',  'jeudi  -> weekday (' + c[4] + ')');
  ok(c[3] === 'wednesday' && c[5] === 'friday' && c[6] === 'saturday' && c[0] === 'weekend', 'les autres jours sont inchanges');
}

console.log('\n== 84.2) Les horaires de cours sont ceux du portail ==');
{
  const h = await fr.evaluate(() => {
    const g = c => window.__bcGrille(c, '2026-09-21');
    const cours = c => { const p = g(c), i = p.findIndex(b => b[1] === 'Cours');
      return i < 0 ? null : p[i][0] + '-' + p[i+1][0]; };
    return { lun: cours('monday'), mar: cours('tuesday'), mer: cours('wednesday'),
             jeu: cours('weekday'), ven: cours('friday') };
  });
  ok(h.lun === '17:30-19:30', 'lundi    17:30-19:30 (' + h.lun + ')');
  ok(h.mar === '15:30-17:30', 'mardi    15:30-17:30 (' + h.mar + ')');
  ok(h.mer === '15:30-19:30', 'mercredi 15:30-19:30 (' + h.mer + ')');
  ok(h.jeu === '15:30-19:30', 'jeudi    15:30-19:30 (' + h.jeu + ')');
  ok(h.ven === '15:30-19:30', 'vendredi 15:30-19:30 (' + h.ven + ')');
}

console.log('\n== 84.3) Le trajet suit le cours, il ne reste pas a 15:00 ==');
{
  const t = await fr.evaluate(() => {
    const at = (c, h) => (window.__bcGrille(c, '2026-09-21').find(b => b[0] === h) || [])[1] || null;
    return { lunTrajet: at('monday', '17:00'), lunColl: at('monday', '16:50'),
             marRetour: at('tuesday', '17:30'), lun15: at('monday', '15:00') };
  });
  ok(t.lunTrajet === 'Trajet cours',   'lundi, depart a 17:00 et non 15:00');
  ok(t.lunColl === 'Collation entraînement', 'lundi, la collation suit a 16:50');
  ok(t.marRetour === 'Trajet retour',  'mardi, retour des 17:30');
  ok(t.lun15 !== null && t.lun15 !== 'Cours', 'lundi 15:00 n\'est plus un cours (' + t.lun15 + ')');
}

console.log('\n== 84.4) Les heures liberees entrent dans le pool, pas en dur ==');
{
  const r = await fr.evaluate(() => {
    const lab = (c, iso, h) => (window.__bcGrille(c, iso).find(b => b[0] === h) || [])[1] || null;
    return {
      es1_lun15: lab('monday',  '2026-09-21', '15:00'),
      es1_mar19: lab('tuesday', '2026-09-22', '20:30'),
      es1_mar20: lab('tuesday', '2026-09-22', '20:30'),
      es1_lun14: lab('monday',  '2026-09-21', '14:00'),
      /* La phase Español se ferme le 22 octobre : le premier mardi d'apres est le 27. */
      es2_mar20: lab('tuesday', '2026-10-27', '20:30'),
      s2_lun15: lab('monday', '2027-03-22', '15:00'),
      s2_lun14: lab('monday', '2027-03-22', '14:00'),
      type_mar20: window.__bcTypeBloc(lab('tuesday', '2026-09-22', '20:30'))
    };
  });
  ok(/^Español/.test(r.es1_lun15), 'phase 1 : lundi 15:00 est de l\'espagnol (' + r.es1_lun15 + ')');
  ok(r.es1_lun14 !== r.es1_lun15, 'lundi 14:00 et 15:00 ne sont pas le meme bloc deux fois (' + r.es1_lun14 + ' / ' + r.es1_lun15 + ')');
  ok(/^Español/.test(r.es1_mar19), 'phase 1 : mardi 20:30 est de l\'espagnol (' + r.es1_mar19 + ')');
  ok(r.es1_mar20 === 'Español · serie en VO', 'phase 1 : mardi 20:30 est la serie en VO (' + r.es1_mar20 + ')');
  ok(r.type_mar20 === 'projet', 'et elle est COMPTEE comme du travail, pas ignoree (' + r.type_mar20 + ')');
  ok(r.es2_mar20 == null, 'après la phase : le mardi 20:30 n\'existe plus (Muay Thai depuis le 28 septembre) (' + r.es2_mar20 + ')');
  /* Le 22 mars 2027 est un lundi du SEMESTRE 2 : le cours ne commence plus a 17:30 mais a
     15:30, et les deux heures liberees du lundi apres-midi n'existent plus. « Projets perso 4 »
     est donc un bloc PROPRE AU SEMESTRE 1 -- ou une phase Español le renomme toujours, les
     trois phases couvrant le semestre entier. Il ne redevient « Projets perso » que par une
     porte franchie et convertie : c'est test86 qui le verifie. Ce qu'on verifie ici, c'est
     que le semestre reprend bien ses deux heures au lieu de les laisser en dur. */
  ok(r.s2_lun15 === 'Trajet cours' && r.s2_lun14 === 'Projets perso 2',
     'semestre 2 : le lundi reprend ses deux heures, 15:00 est le trajet et 14:00 le dernier bloc de projet (' + r.s2_lun15 + ' / ' + r.s2_lun14 + ')');
}

console.log('\n== 84.5) Le mardi, clore le cours remonte a 18:00 ==');
{
  const m = await fr.evaluate(() => {
    const p = window.__bcGrille('tuesday', '2026-09-22');
    const i = p.findIndex(b => /^Clore/.test(b[1]));
    return { h: i < 0 ? null : p[i][0], n: p.filter(b => /^Clore/.test(b[1])).length };
  });
  ok(m.h === '18:00', 'mardi, clore le cours a 18:00 (' + m.h + ')');
  ok(m.n === 1, 'une seule fois dans la journee, pas deux (' + m.n + ')');
}

console.log('\n== 84.6) Cibles hebdo : constantes en revision, croissantes en projets ==');
{
  const sem = async (L) => fr.evaluate((L) => {
    const d0 = new Date(L + 'T12:00:00'); let T = {rev:0, proj:0, es:0};
    for (let i = 0; i < 7; i++) { const d = new Date(d0); d.setDate(d.getDate() + i);
      const c = window.__bcPrevu(d.toISOString().slice(0,10)); T.rev += c.rev; T.proj += c.proj; T.es += c.es; }
    return {rev: T.rev/60, proj: T.proj/60, es: T.es/60};
  }, L);
  /* 7 novembre : le mois d'espagnol repris court du 9 novembre au 8 decembre -- l'apres-phase se lit
     les semaines du 14 decembre et du 11 janvier ; la semaine du 16 novembre est dans le mois repris.
     18 novembre : le mois court du jeudi 19 novembre au vendredi 18 decembre, un mois pile. La
     premiere semaine entiere d'apres est celle du 21 decembre, mais les vacances de Noel commencent
     le 23 : la seule semaine ordinaire d'apres est celle du 11 janvier. L'apres-phase se lit donc
     jour par jour : du samedi 19 au mardi 22 decembre, chaque jour porte la revision du meme jour
     de la semaine du 11 janvier. La semaine du 23 novembre est la premiere entiere du mois. */
  /* 24 novembre : le mois court du mardi 24 novembre au mercredi 23 decembre -- l'apres-phase commence avec les vacances de
     Noel : elle se lit le week-end (le samedi 26 et le dimanche 27 valent ceux de la semaine du 11 janvier) et la semaine du
     28 decembre. La premiere semaine entiere du mois est celle du 30 novembre, avec le JJB des le mercredi 2. */
  /* 26 novembre : le mois court du samedi 28 novembre au dimanche 27 decembre -- l'apres-phase commence le lundi 28, en pleines
     vacances de Noel : elle se lit le premier week-end d'apres (le samedi 2 et le dimanche 3 janvier valent ceux de la semaine du
     11 janvier) et la semaine du 28 decembre. La premiere semaine entiere du mois reste celle du 30 novembre. */
  /* 30 novembre : le mois court du mercredi 2 decembre au vendredi 1er janvier -- l'apres-phase commence le samedi 2 janvier :
     elle se lit le premier week-end d'apres (le samedi 2 et le dimanche 3 valent ceux de la semaine du 11 janvier) et la
     semaine du 4 janvier, la premiere entiere d'apres. La premiere semaine entiere du mois, celle du 7 decembre, porte le
     ferie du 8 (une apres-midi d'espagnol de plus) : la semaine ordinaire du mois se lit le 14 decembre. */
  const t = await sem('2026-09-07'), e1 = await sem('2026-09-21'), e2 = await sem('2027-01-04'), e3 = await sem('2027-01-11'), rep = await sem('2026-12-14');
  const pr = x => Math.round(x * 100) / 100;
  const jour = iso => fr.evaluate(iso => window.__bcPrevu(iso), iso);
  /* 19 novembre : le mois va jusqu'au samedi 19 decembre -- l'apres-phase se lit du dimanche 20 au mardi 22 */
  const apres = [['2027-01-02', '2027-01-16'], ['2027-01-03', '2027-01-17']];
  const ecarts = [];
  for (const [a, b] of apres) { const x = await jour(a), y = await jour(b); if (x.rev !== y.rev || x.proj !== y.proj || x.es !== y.es) ecarts.push(a + ' ' + x.rev + '/' + y.rev); }
  /* Regime combat : 29 h 13 de revision par semaine des le 28 septembre (33 h 12 sur la grille type d'avant). */
  ok(ecarts.length === 0,
     'la revision ne bouge plus apres la phase (la période boutique, après le mois repris, finit le vendredi 1er janvier) : le samedi 2 et le dimanche 3 janvier valent ceux de la semaine du 11 janvier ' + (ecarts.join(', ') || ''));
  /* 8 décembre, 23:45 (« on abandonne l'apprentissage de l'espagnol, je ferai ça au S2 ») : le mois repris finit le mardi 8 ; dès
     le mercredi 9, ses blocs vont à la boutique, sans minuteur (aucun temps de projet prévu) */
  const v18 = await jour('2026-12-08'), s19 = await jour('2026-12-09');
  ok(v18.es > 0 && s19.es === 0 && s19.proj === 0,
     'l\'espagnol s\'arrête le mardi 8 décembre (' + v18.es + ' min), plus rien le mercredi 9 (' + s19.es + ')');
  /* 19 octobre : « Clore le cours » a vingt minutes les quatre soirs de cours -- 29 h 13 -> 27 h 53.
     21 octobre : la piscine du mardi -- le Clore du mardi passe a vingt minutes lui aussi : 27 h 33. */
  /* 30 octobre : la salle a 07:00 -- le trajet prend une demi-heure d'etude aux quatre matins de muscu : 25 h 43. */
  /* 30 octobre : plus de piscine -- « Clore le cours » du mardi reprend ses quarante minutes : 26 h 03. */
  /* 13 décembre, 05:15 (« minimum 10h par jour ») : du 13 décembre au 20 janvier, l'étude intensive (ETUDE_INTENSIVE) -- la
     salle en pause, son créneau, les projets et la soirée vont à l'étude jusqu'à 10 h ; la semaine du 11 janvier (les examens
     du lundi 11 et du mercredi 13) porte 49 h 03 (26 h 03 avant)
     13 décembre, 07:45 (« je veux 10 h de révision chaque jour ») : les jours de cours, Anki dans le tram (aller et retour) et
     la relecture papier de 21:00 comptent (1 h 30), le vendredi l'Anki du midi aussi (25 min), les autres jours le papier
     (30 min) ; la grille de ce test, sans ses examens, garde ses cours en janvier : 4 x 1 h 30 + 1 h 55 + 2 x 30 min =
     8 h 55 de plus, 57 h 58 */
  ok(pr(e3.rev) === 57.97 && pr(t.rev) === 33.17, 'revision = 57 h 58 la semaine du 11 janvier, à l\'étude intensive (26 h 03 avant elle), 33 h 12 sur la grille type de septembre (' + pr(e3.rev) + ' / ' + pr(t.rev) + ')');
  /* seule exception : en phase Español le mercredi 05:30 reste « Anki matinal », donc la
     phase 1 porte 50 min de revision de plus. Le 5 novembre, ce bloc passe aux projets ; la premiere semaine entiere d'apres est celle du 9 novembre. */
  ok(pr(e1.rev) === 34, 'phase 1 avant le 28 : 34 h, le mercredi matin est encore de l\'Anki (' + pr(e1.rev) + ')');
  ok(pr(e1.proj) === 0, 'phase 1 : aucun temps de projet, tout va a l\'espagnol (' + pr(e1.proj) + ')');
  ok(e1.es > 15 && e1.es < 15.5, 'phase 1 : 15 h 11 d\'espagnol, serie du mardi comprise (' + pr(e1.es) + ')');
  ok(e1.proj === 0 && e2.proj === e3.proj && e3.proj === t.proj,
     'une seule bascule : zero en phase 1, puis la meme valeur partout : ' + [pr(e1.proj), pr(e2.proj), pr(e3.proj), pr(t.proj)].join(' -> '));
  ok(e1.es > 0 && e2.es === 0 && e3.es === 0, 'l\'espagnol tombe a zero apres le mois repris : ' + [pr(e1.es), pr(e2.es), pr(e3.es)].join(' -> '));
  /* 19 novembre : pas de JJB avant le 2 decembre -- la semaine du 23, ses trois matins de club sont du travail : 30 h 19 de revision au lieu de 26 h 53 */
  /* 26 novembre : le rattrapage du 27 au 6 decembre donne aussi aux revisions les blocs de projets de la semaine (lundi,
     jeudi, samedi et dimanche) -- 33 h 32 de revision ; l'espagnol ne bouge pas
     26 novembre, le soir : jour 1 au samedi 28, le rattrapage court du 28 novembre au 21 decembre -- la semaine du 30 garde les
     memes blocs : toujours 33 h 32
     30 novembre : jour 1 au mercredi 2 decembre -- la semaine ordinaire du mois se lit le 14 decembre (celle du 7 porte le
     ferie du 8) : l'espagnol ne bouge pas, 10 h 36 (lundi 156 min, mardi 50, mercredi 50, jeudi 105, vendredi 55, samedi
     110, dimanche 110) ; la revision, rattrapage compris, le JJB lundi, mercredi et vendredi : 193 + 331 + 271 + 256
     + 166 + 324 + 348 = 1 889 min, 31 h 29 (le lundi 30 novembre, sans JJB, en portait 261) */
  /* 8 décembre, 23:45 : la semaine du 14 est dans la période boutique -- plus d'espagnol ; la révision ne bouge pas (le rattrapage
     garde ses blocs, le mercredi 05:30 reste « Anki matinal ») */
  /* 8 décembre au soir, le sprint du rattrapage : pas de JJB jusqu'au 3 janvier (les matins de club redeviennent de l'étude),
     et la soirée va au rattrapage, sauf le batch du mardi : 316 + 331 + 395 + 256 + 290 + 369 + 408 = 2 365 min, 39 h 25 */
  /* 9 décembre, 05:30 : malade, « on commence tout jeudi » -- pour finir le rattrapage le jeudi 24 malgré le jour perdu, le
     long bloc boutique du lundi 14 (Projets perso 4, 15:00 → 16:50) devient « Approfondir » (GRILLES_DATEES) : le lundi
     passe à 316 + 101 = 417 min ; 417 + 331 + 395 + 256 + 290 + 369 + 408 = 2 466 min, 41 h 06 */
  /* 13 décembre, 05:15 : l'étude intensive -- la salle en pause (07:20), les blocs de la boutique, le ménage du dimanche et la
     soirée vont à l'étude jusqu'à 10 h (sauf le mardi soir, le batch) : 56 h 04
     13 décembre, 07:45 : le tram et le papier comptent, l'Anki du midi le vendredi 18 -- 637 + 555 + 530 + 535 + 455 + 584
     + 603 = 3 899 min, 64 h 59 (8 h 55 de plus)
     14 décembre, 08:20 (couché à 02:00) : le lundi 14 commence à 08:30 (REVEILS_DATES) -- Anki 1 (50 min) sort, Anki 2
     passe de 83 à 25 min : 529 + 555 + 530 + 535 + 455 + 584 + 603 = 3 791 min, 63 h 11
     14 décembre, vers 09:05 (sa sieste de 09:00 à 10:15) : « Étudier en avance » (73 min) devient la sieste, l'« Anki 2 » de
     08:30 (25 min, ses cours téléchargés) ne compte plus : 431 + 555 + 530 + 535 + 455 + 584 + 603 = 3 693 min, 61 h 33
     14 décembre, vers 18:05 et 18:10 (nuit blanche, « je suis ko ») : le lundi 14 sort du plan, sa soirée aussi (ni papier,
     ni clôture du cours, ni Anki au retour) : 351 + 555 + 530 + 535 + 455 + 584 + 603 = 3 613 min, 60 h 13
     15 décembre, 05:55 (« je suis éteint », rendormi jusqu'à 07:25) : le mardi 15 commence à 08:15 (REVEILS_DATES) --
     l'Anki 1 de 05:30 (50 min) sort, l'Approfondir tombe de 92 à 45 min : 351 + 458 + 530 + 535 + 455 + 584 + 603 =
     3 516 min, 58 h 36
     15 décembre, 12:18 (« je viens de me lever », il a dormi jusque-là) : l'étude du mardi 15 commence à 13:00 -- toute la
     matinée sort (Approfondir, Anki 2, Étudier en avance, Question ouverte) : 351 + 235 + 530 + 535 + 455 + 584 + 603 =
     3 293 min, 54 h 53
     15 décembre, 13:03 (« J'ai de la fièvre ») : le mardi 15, malade, n'a plus de grille (235 -> 0) ; le mercredi 16 prend le
     batch du mardi à 12:20 (530 -> 515) : 351 + 0 + 515 + 535 + 455 + 584 + 603 = 3 043 min, 50 h 43
     17 décembre, 13:29 (« hier j'ai dormi à 22 h et je viens juste de me réveiller ») : le jeudi 17 commence à 13:00
     (REVEILS_DATES) -- sa matinée sort, la soirée lit jusqu'à 22:25 (535 -> 290) : 351 + 0 + 515 + 290 + 455 + 584 + 603 =
     2 798 min, 46 h 38 */
  ok(pr(rep.es) === 0 && pr(rep.rev) === 46.63, 'la semaine du 14 decembre, dans la période boutique et l\'étude intensive : plus d\'espagnol, et 46 h 38 de revision (le lundi 14 de 10:20 au trajet de l\'aller, après sa sieste et sans soirée, le mardi 15 malade, sans grille, le batch du mardi le mercredi 16 à 12:20, le jeudi 17 dès 13:00, le mercredi 05:30 reste de l\'Anki, les blocs de projets du rattrapage, les matins sans JJB, les soirées du rattrapage et l\'Approfondir du lundi 14) (' + pr(rep.es) + ' / ' + pr(rep.rev) + ')');
  ok(pr(t.proj) === 0, 'grille type : plus aucun projet prevu, sans minuteur depuis le 25 septembre (' + pr(t.proj) + ')');
}

await browser.close();
console.log(ko ? '\n' + ko + ' ECHEC(S)' : '\nTOUT VERT');
process.exit(ko ? 1 : 0);
