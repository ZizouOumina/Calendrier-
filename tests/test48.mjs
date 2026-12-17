/* Objectifs par période : semis, comparaison réel / attendu / cible, édition, vues, tableau de bord, migration. */
import { chromium } from 'playwright';
const URL = 'http://127.0.0.1:8199/host.html';
let errs = 0;
const ok = (c,m) => { if(c) console.log('  ok  '+m); else { errs++; console.log('  FAIL '+m); } };
const browser = await chromium.launch();
async function ouvrir(quand, local, mock){
  const ctx = await browser.newContext({ viewport:{width:1440,height:900}, timezoneId:'Europe/Madrid', locale:'fr-FR' });
  if(mock) await ctx.addInitScript(mock.fn, mock.cfg); else await ctx.addInitScript(() => { window.claude = undefined; });
  if(local) await ctx.addInitScript(x => { try{ if(sessionStorage.getItem('__amorce')) return; sessionStorage.setItem('__amorce','1'); }catch(e){} Object.keys(x).forEach(k => localStorage.setItem(k, JSON.stringify(x[k]))); }, local);
  const page = await ctx.newPage();
  page.on('pageerror', e => { errs++; console.log('  PAGEERROR: ' + e.message); });
  await page.clock.install({ time: new Date(quand) });
  await page.goto(URL, {timeout:20000}).catch(() => {});
  await page.frameLocator('#f').locator('#obj-liste').waitFor({ state:'attached', timeout:15000 });
  const fr = page.frames().find(x => x.url().includes('batcave.html'));
  await fr.evaluate(() => { const r = document.getElementById('ritual-dismiss'); if(r) r.click(); });
  await page.waitForTimeout(600);
  return { ctx, page, fr };
}
const aller = async (fr, page, p) => { await fr.evaluate(pg => document.querySelector('.nav-btn[data-page="'+pg+'"]').click(), p); await page.waitForTimeout(250); };
const local = (fr,k) => fr.evaluate(x => JSON.parse((window.__bcLire || ((k) => localStorage.getItem(k)))(x) || 'null'), k);
const ligne = (fr, titre) => fr.evaluate(t => { const r = [...document.querySelectorAll('#obj-liste .obj-row')].find(x => x.querySelector('.titre').innerText.startsWith(t)); return r ? { txt: r.innerText.replace(/\s+/g,' '), led: r.querySelector('.obj-led').className } : null; }, titre);

/* 30 septembre au soir : « on decale tout, demain c'est le vrai jour » -- le jour 1 passe au
   jeudi 1er octobre. Septembre ne porte plus aucun jour de programme : le test lit OCTOBRE. */
const MI_SEPT = '2026-12-09T10:00:00+01:00';   /* 8 decembre : la montee repart le mercredi 9 (« on commence tout demain ») -- le jour 1 reste le mercredi 2, mais du 2 au 8 rien n'est du : le premier matin qui compte est celui du mercredi 9 */   /* 4 decembre : la montee par paliers repart le samedi 5 (« on va commencer tout samedi ») -- le jour 1 reste le mercredi 2, mais du 2 au 4 rien n'est du : le premier matin qui compte est celui du samedi 5 */   /* 30 novembre : le jour 1 passe au mercredi 2 decembre (« decale. », reverrouille) -- novembre n'a plus un seul jour de programme : le test lit DECEMBRE */   /* 26 novembre : le jour 1 passe au samedi 28 (« une derniere fois », verrouille) */   /* 24 novembre : le jour 1 passe au mardi 24 (verrouille) */   /* 19 novembre : le jour 1 passe au vendredi 20 */   /* 18 novembre : le jour 1 passe au jeudi 19 */   /* 15 novembre : le jour 1 passe au lundi 16 */   /* 13 novembre : le jour 1 passe au samedi 14 */   /* 12 novembre : le jour 1 passe au vendredi 13 */   /* 11 novembre : le jour 1 passe au jeudi 12 */   /* le jour 1 (dimanche 1er novembre, depuis le 31 octobre ; octobre ne porte plus aucun jour de programme : le test lit NOVEMBRE) */
/* Le 15 est le JOUR 1 : la regle « trop tot pour juger » met tout « dans les clous ».
   Pour lire de vrais verdicts il faut une periode entamee : mardi 22, une semaine
   plus tard, ou 46,3 % de la revision de septembre et 44,4 % des seances sont passes. */
/* 9 decembre, 05:30 : malade, « on commence tout jeudi » -- le mercredi 9 n'a plus de grille (GRILLES_DATEES : malade) : le
   premier matin qui compte est celui du jeudi 10 ; MI_SEPT reste le 9 (le mois et ses objectifs se lisent pareil), et le 9 a
   10:00, rien n'est attendu */
/* 11 decembre : encore malade, « si je commence demain » -- le jeudi 10 (rien de fait) passe avant le palier 1, le vendredi 11
   est sans grille : le premier matin qui compte est celui du samedi 12 */
const PREMIER_MATIN = '2026-12-12T10:00:00+01:00';
const SEMAINE2 = '2026-12-13T10:00:00+01:00';   /* 11 decembre : encore malade -- le palier 1 va du samedi 12 au lundi 14 (salle facultative) : la premiere seance qui compte est celle du mardi 15, comptee a 21:00 ce jour-la ; le dimanche 13 a 10:00, aucune n'est attendue (le retard se lit le mercredi 16) */   /* 9 decembre, 05:30 : malade -- le palier 1 va du jeudi 10 au samedi 12 (salle facultative) : la premiere seance qui compte est celle du lundi 14 (pas de salle le dimanche), comptee a 21:00 ce jour-la ; le dimanche 13 a 10:00, aucune n'est encore attendue (le retard se lit le mardi 15) */   /* 8 decembre : la montee repart le mercredi 9 -- la salle est facultative jusqu'a la fin du palier 1 (vendredi 11) ; la premiere seance qui compte est celle du samedi 12 a 07:00 : le dimanche 13 a 10:00, elle etait prevue la veille et n'est pas faite, 10,2 % de la revision du mois ecoulee */   /* 4 decembre : la salle est facultative jusqu'a la fin du palier 1 (lundi 7) -- la premiere seance qui compte est celle du mardi 8 a 07:00 ; le mercredi 9 a 10:00, elle etait prevue la veille et n'est pas faite, 9,6 % de la revision du mois ecoulee */   /* 30 novembre : jour 1 au mercredi 2, la salle le jeudi 3 a 07:00 (la seance de reference) -- le vendredi 4 a 10:00, une seance prevue la veille et pas faite, 8 % de la revision du mois ecoulee (le mercredi 2 est off en salle : le jeudi 3 a 10:00, la seance du jour ne compte pas avant 21:00, rien ne serait encore « prevu ») */   /* 26 novembre : jour 1 au samedi 28, la salle ce samedi a 07:00 (la seance de reference) -- le dimanche 29 a 10:00, une seance prevue la veille et pas faite, 52 % de la periode (28-30 novembre) ecoulee */   /* 24 novembre : jour 1 au mardi 24, la salle le mardi 24, le jeudi 26 et le samedi 28 a 07:00 -- le dimanche 29 a 10:00, trois seances prevues et pas faites */   /* 19 novembre : jour 1 au vendredi 20, la salle le samedi 21 a 07:00 -- le dimanche 22 a 10:00, une seance prevue la veille et pas faite */   /* 11 novembre : neuf jours de programme depuis le jeudi 12, la muscu depuis le lundi 16 (trois seances passees) */   /* 31 octobre : le mercredi 11, dix jours de programme (la muscu depuis le lundi 2) */ //   /* une periode entamee : le mercredi 28, sept jours de programme (jour 1 au jeudi 22 depuis le 21 octobre ; la muscu depuis le lundi 26, deux seances passees) */
/* 30 novembre : le mois lu est decembre -- le reel doit y tomber, AVANT les heures de lecture : 4 h par matin (05:30-09:30)
   du mardi 1er (la veille, hors programme) au jeudi 3, soit 12 h ; les nuits des 1er, 2 et 3. Avant : 40 h du 1er au 10
   novembre, quand novembre portait le jour 1. */
const sessions = [];
/* 4 decembre : les memes 12 h, du vendredi 4 (la veille du palier 1) au dimanche 6 ; les nuits des 4, 5 et 6 */
/* 8 decembre : la montee repart le mercredi 9 -- les memes 12 h, du mardi 8 (la veille du palier 1) au jeudi 10 ; les nuits des 8, 9 et 10 */
for(let d = 8; d <= 10; d++) sessions.push({id:'s'+d, date:'2026-12-'+String(d).padStart(2,'0'), type:'cours', duree:240, label:'Anatomía I', debut: Date.UTC(2026,11,d,4,30)+1, fin: Date.UTC(2026,11,d,8,30)+1});  /* 12 h, du 8 au 10 decembre */
const journaux = {}; for(let d = 8; d <= 10; d++) journaux['batcave-journal-2026-12-'+String(d).padStart(2,'0')] = {sommeil: 7.5, water: 3000, poids: 64 + (d-7)*0.05};
/* au matin du jour 1, rien de ce qui suit 10:00 n'existe encore */
const sessionsJ1 = sessions.filter(x => x.date <= '2026-12-10'), journauxJ1 = {}; Object.keys(journaux).filter(k => k <= 'batcave-journal-2026-12-10').forEach(k => { journauxJ1[k] = journaux[k]; });

console.log('\n== 112) Semis : un seul palier, le mois ==');
{
  const { ctx, fr } = await ouvrir(MI_SEPT);
  const o = await local(fr, 'batcave-objectifs');
  /* 19 septembre, sa demande : « je veux trop de paliers, juste ce qui est suffisant ».
     Les objectifs de TRIMESTRE ont ete retires, et les metriques du mois ramenees aux six
     qui se pilotent vraiment (revision, projets, espagnol, sport, sommeil, habitudes) --
     l'eau et les depenses variables sortent, elles se regardent ailleurs. Il reste
     12 mois x 6 metriques = 72 objectifs, contre 140 avant. */
  const parPeriode = {};
  o.liste.forEach(x => parPeriode[x.periode] = (parPeriode[x.periode] || 0) + 1);
  /* 25 septembre : projets_h sort (plus de minuteur sur les projets) -- 12 mois x 5 metriques. */
  /* 17 novembre : « habitudes tenues » sort (plus de suivi des cases) -- quatre métriques par mois, 48 objectifs */
  ok(o.liste.length === 48 && parPeriode.mois === 48 && !parPeriode.trimestre,
     '48 objectifs, tous mensuels, plus aucun trimestre (' + JSON.stringify(parPeriode) + ')');
  const mets = [...new Set(o.liste.map(x => x.metrique))].sort().join(',');
  ok(mets === 'espagnol_h,revision_h,sommeil_moy,sport_seances',
     'quatre métriques et pas une de plus, les habitudes sorties le 17 novembre (' + mets + ')');
  ok(await local(fr, 'batcave-objectifs-seed-v1') === true, 'drapeau de semis posé');
  const m9 = o.liste.find(x => x.id === 'M2026-12:revision_h');
  /* La grille ne prevoit rien avant le jour 1 : la cible de septembre part de la, pas du
     1er. Le jour 1 a bouge plusieurs fois (15, 17, 18, 19, 20, 21, 22) et il l'a pose au
     MERCREDI 23 le soir du 22, apres une nuit blanche et un cours manque. Septembre ne
     porte donc plus que huit jours de programme, et sa cible de revision tombe de 40,7 a
     35,5 h. Elle n'est jamais ecrite a la main : c'est ce que la grille contient sur le
     mois, a 89 %. */
  /* Et au JEUDI 24 le matin du 23, apres une deuxieme nuit blanche : sept jours de
     programme en septembre, la cible passe a 30,3 h. */
  /* Regime combat des le 28 : les 28, 29 et 30 septembre portent moins de revision (JJB, Muay Thai). */
  /* Et au LUNDI 28 le 26 septembre (reveil a 16 h, week-end sans revision) : trois jours de
     programme en septembre, tous en regime combat -- 13,2 h. Puis au MARDI 29 le 28 au
     soir : deux jours, le 29 et le 30 -- 9,7 h. */
  /* Puis au JEUDI 1er octobre le 30 au soir : septembre n'a plus un seul jour de programme,
     et c'est octobre, entier et en regime combat, qui porte la cible -- 119,7 h. */
  /* 15 octobre : jour 1 au vendredi 16 -- octobre ne compte plus que du 16 au 31 : 64,3 h.
     16 octobre : jour 1 au samedi 17 -- du 17 au 31 : 60,5 h.
     19 octobre : jour 1 au mardi 20, « Clore le cours » a vingt minutes les soirs de cours -- 46,8 h.
     21 octobre : jour 1 au mercredi 21, matins du plan sommeil (premier bloc a 07:45 le 21) -- 41,1 h.
     Le meme jour, jour 1 au jeudi 22 -- 37,1 h. */
  /* 30 octobre : la salle a 07:00 -- le samedi 31, Anki 2 saute et le matin perd une demi-heure de revision : 36,8 h. */
  /* 31 octobre : jour 1 au dimanche 1er novembre -- octobre n'a plus un seul jour de programme, et c'est
     novembre, entier (phase Español jusqu'au 15, salle a 07:00, JJB lundi, mercredi et vendredi), qui
     porte la cible : 100,2 h.
     7 novembre : le mois d'espagnol repris court du 9 au 8 decembre -- le mercredi 05:30 reste
     « Anki matinal » (de la revision) les 18 et 25 aussi : 101,7 h. */
  /* 11 novembre : le mois ne compte que du jeudi 12 (jour 1) au 30 -- 70,1 h.
     12 novembre : du vendredi 13 au 30 -- 65,1 h.
     13 novembre : du samedi 14 au 30 -- 61,9 h (le vendredi 13 et ses 3,2 h sortent du mois).
     15 novembre : du lundi 16 au 30 -- 50,7 h (le week-end du rattrapage sort du mois).
     18 novembre : du jeudi 19 au 30 -- 38,9 h.
     19 novembre : du vendredi 20 au 30, sans JJB avant decembre (ses matins redeviennent du travail) -- 41 h.
     24 novembre : du mardi 24 au 30, jour 1 verrouille -- 27 h.
     26 novembre : le rattrapage donne aussi aux revisions les blocs de projets du 27 au 30 -- 31,9 h.
     26 novembre (au soir) : du samedi 28 au 30, jour 1 reverrouille, rattrapage compris -- 14,7 h.
     30 novembre : jour 1 au mercredi 2 decembre -- novembre n'a plus un seul jour de programme, et c'est DECEMBRE, du
     mercredi 2 au jeudi 31 (le rattrapage jusqu'au 25, les vacances de Noel, le mode partiels le 31), qui porte la cible :
     8 322 min de revision au minuteur dans la grille (271 le 2, 256 le 3, 166 le 4…), x 0,89 = 123,4 h.
     1er decembre, le crescendo : les douze premiers jours ne comptent que leur plancher (40, 60, 80 % : 108 min le 2,
     102 le 3, 66 le 4…), et le rattrapage va jusqu'au 29 -- 7 254 min, x 0,89 = 107,6 h. L'objectif du mois suit le
     plan : sans cela, il serait manque d'avance.
     4 decembre : la montee repart le samedi 5, trois jours par palier -- du 2 au 4 rien n'est du, puis 40, 60, 80 % du 5
     au 13 : 6 816 min, x 0,89 = 101,1 h.
     8 decembre : la montee repart le mercredi 9 -- du 2 au 8 rien n'est du, puis 40, 60, 80 % du 9 au 17 (108, 102, 66 ;
     194, 209, 116 ; 265, 217, 205 : 1 483 min), et la grille entiere du vendredi 18 au jeudi 31 (4 278 min, le
     rattrapage jusqu'au bout du mois) : 5 761 min, x 0,89 = 85,4 h.
     8 decembre au soir, le sprint du rattrapage : la montee ne touche plus l'etude -- du 2 au 8 rien n'est du, puis
     chaque bloc d'etude compte en entier des le mercredi 9 (271, 256, 290, 369…), les soirees du 9 au 23 vont au
     rattrapage (sauf le batch du mardi), le Luxembourg du 25 au 30 garde ses revisions : 7 546 min, x 0,89 = 111,9 h.
     9 decembre, 05:30 : malade, « on commence tout jeudi » -- le mercredi 9 n'a plus de grille (ses 216 min sortent) ; le
     jeudi 10 retrouve la salle a 07:00 et met les courses et le batch a 11:20, son heure d'etude passant a 13:00 (311 -> 256
     min) ; les lundis 14 et 21, le bloc boutique de 15:00 va au rattrapage (« Approfondir », 101 min chacun) : 7 546 - 216
     - 55 + 101 + 101 = 7 477 min (du 10 au 31 : 256, 290, 369, 408, 417, 331…), x 0,89 = 110,9 h.
     11 decembre : encore malade, « si je commence demain » -- le jeudi 10 (rien de fait) passe avant le palier 1 et le
     vendredi 11 n'a plus de grille : leurs 256 et 290 min sortent ; le rattrapage, fini le samedi 26, prend aussi l'heure
     de « Projets perso 3 » les 24 et 25 (55 min chacun) : 7 477 - 546 + 110 = 7 041 min (du 12 au 31 : 369, 408, 417,
     331…), x 0,89 = 104,4 h.
     13 decembre, 04:43 (« minimum 10h par jour ») : les journees de 10 h jusqu'au 20 janvier (etudeIntensive) -- du dimanche
     13 au jeudi 31, le creneau de la salle, les blocs de projets, le menage du dimanche et la soiree libre vont a l'etude
     jusqu'a 600 min par jour (hors Luxembourg, hors batch du mardi) : environ 9 525 min, x 0,89 = 141,3 h.
     13 decembre, 05:55 : au Luxembourg, le lundi 28, le creneau de la salle redevient un bloc d'etude (06:40, « Cartes
     d'erreurs de la semaine ») au lieu d'allonger Anki 1 jusqu'a 08:15 -- la cible du jour passe de 582 a 589 min : 141,5 h.
     13 decembre, 06:40 (« je vais dormir un peu […] commencer a reviser a 8h », apres une nuit blanche) : le dimanche 13
     commence a 07:30 (REVEILS_DATES) -- le bloc de 05:30, Anki 1 et Anki 2 sortent, Approfondir passe a 08:00 : ses 573 min
     tombent a 491 (73, 55, 55, 55, 55, 55, 83, 60). Du samedi 12 au jeudi 31 : 9 454 min, x 0,89 = 140,2 h.
     13 decembre, 07:45 (« je veux 10 h de revision chaque jour ») : les jours de cours, Anki dans le tram (aller et retour)
     et la relecture papier de 21:00 comptent dans l'etude (90 min au minuteur), les autres jours le papier (30), le vendredi
     18 l'Anki du midi (25) ; au Luxembourg, le 27 et le 31 gagnent une heure d'etude (55), le 29 dix minutes (9) : 1 134 min
     de plus (521, 637, 555, 530, 535, 455… du 13 au 18), 10 588 min, x 0,89 = 157,1 h.
     13 decembre, 22:30 (leve a 15:45, « on commence tout demain ») : le dimanche 13 n'a plus d'etude (REVEILS_DATES : le
     menage, le batch, au lit a 22:30) -- il ne garde que le papier de 22:00 (25 min au lieu de 521) : 10 092 min, x 0,89 =
     149,7 h.
     14 decembre, 08:20 (couche a 02:00, « je commence a reviser a 8h30 ») : le lundi 14 commence a 08:30 (REVEILS_DATES) --
     Anki 1 (50 min) sort et Anki 2 tombe de 83 a 25 min : 637 -> 529 min ce jour-la, 9 984 min, x 0,89 = 148,1 h.
     14 decembre, vers 09:05 (sa sieste de 09:00 a 10:15) : « Etudier en avance » (73 min) devient la sieste, l'« Anki 2 » de
     08:30 (25 min, ses cours telecharges) ne compte plus : 529 -> 431 min ce jour-la, 9 886 min, x 0,89 = 146,6 h.
     14 decembre, vers 18:05 et 18:10 (nuit blanche, « je suis ko ») : le lundi 14 sort du plan, sa soiree aussi (ni papier,
     ni cloture du cours, ni Anki au retour) : 431 -> 351 min ce jour-la, 9 806 min, x 0,89 = 145,5 h.
     15 decembre, 05:55 (« je suis eteint », rendormi jusqu'a 07:25) : le mardi 15 commence a 08:15 (REVEILS_DATES) --
     l'Anki 1 de 05:30 (50 min) sort, l'Approfondir tombe de 92 a 45 min : 555 -> 458 min ce jour-la, 9 709 min, x 0,89 =
     144,0 h.
     15 decembre, 12:18 (« je viens de me lever », il a dormi jusque-la) : l'etude du mardi 15 commence a 13:00 -- toute la
     matinee sort (Approfondir, Anki 2, Etudier en avance, Question ouverte) : 458 -> 235 min ce jour-la, 9 486 min, x 0,89 =
     140,7 h.
     15 decembre, 13:03 (« J'ai de la fievre ») et 13:20 (« avant le 26 max ») : le mardi 15, malade, n'a plus de grille
     (235 -> 0) ; le mercredi 16 prend le batch du mardi a 12:20 (530 -> 515) ; le mercredi 23, les blocs boutique vont a
     l'etude (579 -> 739) : 9 486 - 235 - 15 + 160 = 9 396 min, x 0,89 = 139,4 h.
     15 decembre, 14:20 (« je veux pas de boutique jusque apres les exmanes ») : les blocs de projet du lundi 28 et du
     mercredi 30 vont a l'etude (619 -> 674, 615 -> 670) : 9 396 + 110 = 9 506 min, x 0,89 = 141,0 h.
     16 decembre, 15:40 (le rythme reel) : le lundi 28 et le mardi 29, en famille, sans etude (FAMILLE, jourEnFamille) --
     leurs 674 et 545 min sortent : 9 506 - 1 219 = 8 287 min, x 0,89 = 122,9 h.
     17 decembre, 13:29 (« hier j'ai dormi a 22 h et je viens juste de me reveiller ») puis 13:55 (« J'ai annule mon voyage
     au Luxembourg [...] Je reste a Alicante ») : le jeudi 17 commence a 13:00 (REVEILS_DATES : la matinee sort, la soiree
     lit jusqu'a 22:25) -- 535 -> 290 min ; plus de sejour : le jeudi 24 et le jeudi 31 deviennent des journees pleines
     (350 -> 675, 323 -> 675), le samedi 26 et le dimanche 27 gagnent 38 et 5 min, le lundi 28 et le mardi 29 sont des
     journees d'etude (0 -> 667, 0 -> 620) : 8 287 + 1 762 = 10 049 min, x 0,89 = 149,1 h. */
  ok(m9 && Math.abs(m9.cible - 149.1) < 0.05, 'révision de décembre calculée depuis la grille, toute l\'étude comptant dès le samedi 12 (journées de 10 h dès le lundi 14, celui-ci de 10:20 au trajet de l\'aller, après sa sieste et sans soirée, le tram et le papier compris, le dimanche 13 sans étude, levé à 15:45, le jeudi 17 dès 13:00, le 9, le 11 et le 15 malades sans rien, le 10 avant le palier 1, le batch du mardi le mercredi 16, la boutique du 23 à l\'étude, puis tous les blocs de projet jusqu\'au dernier examen, les vacances à Alicante, le 28 et le 29 compris) : 149,1 h (' + (m9 && m9.cible) + ')');
  ok(m9 && m9.auto === true, 'la cible est marquée automatique : elle suivra la grille');
  ok(!o.liste.some(x => /exo:|snus|eau_moy|depenses_var/.test(x.metrique)),
     'ni niveaux, ni snus, ni eau, ni dépenses : ils ne sont plus semés du tout');
  await ctx.close();
}

console.log('\n== 113) Comparaison sur des données réelles ==');
{
  /* Jour 1 : aucun verdict, meme avec 40 h deja faites ou zero seance. C'est la regle
     « trop tot pour juger » (ecoules <= 1), et elle doit rester visible ici. */
  {
    /* 9 decembre, 05:30 : malade -- le mercredi 9 a 10:00, rien n'est attendu (ni ce jour sans grille, ni ceux d'avant) */
    const j9 = await ouvrir(MI_SEPT, Object.assign({ 'batcave-sessions': sessions.filter(x => x.date <= '2026-12-09') }, {'batcave-journal-2026-12-08': journaux['batcave-journal-2026-12-08'], 'batcave-journal-2026-12-09': journaux['batcave-journal-2026-12-09']}));
    await aller(j9.fr, j9.page, 'objectifs');
    const r9 = await ligne(j9.fr, 'Révision');
    ok(r9 && /attendu 0,0 h/.test(r9.txt) && !/retard/.test(r9.led), 'le mercredi 9 à 10:00, malade : rien n\'est attendu (' + (r9 && (r9.txt.match(/attendu [^ ]+ h/) || [''])[0]) + ')');
    await j9.ctx.close();
    const j1 = await ouvrir(PREMIER_MATIN, Object.assign({ 'batcave-sessions': sessionsJ1 }, journauxJ1));
    await aller(j1.fr, j1.page, 'objectifs');
    const r1 = await ligne(j1.fr, 'Révision'), s1 = await ligne(j1.fr, 'Séances');
    /* 12 novembre : jour 1 au vendredi 13 -- a 10:00, les revisions depuis 07:20 (le 05:30 du vendredi est de l'espagnol) : 2,1 h.
       13 novembre : jour 1 au samedi 14, rattrapage serre -- a 10:00, 05:30-06:30, Anki 1 et 2 et le tiers
       d'Approfondir : 192 min au minuteur, x 0,89 de marge = 2,8 h.
       15 novembre : jour 1 au lundi 16 -- a 10:00, Anki 1 (05:30-06:40) et l'heure d'Étudier en avance, au minuteur : 1,7 h.
       18 novembre : jour 1 au jeudi 19 -- a 10:00, Anki 1 et l'heure qui suit la salle, au minuteur : 1,6 h.
       19 novembre : jour 1 au vendredi 20 -- a 10:00, les revisions depuis 07:20 (le 05:30 du vendredi est de l'espagnol) : 2,1 h.
       24 novembre : jour 1 au mardi 24 -- a 10:00, Anki 1 et Anki 2, au minuteur : 1,6 h
       26 novembre : jour 1 au samedi 28 -- a 10:00, Anki 1 (05:30-06:40) et la premiere heure d'Approfondir (09:00), au minuteur : 1,7 h
       30 novembre : jour 1 au mercredi 2 decembre -- a 10:00, Anki matinal (50 min au minuteur), Anki 1 (50) et 100 des 105
       minutes d'Etudier en avance (91 au minuteur) : 191 min, sur 8 322 dans le mois, x 123,4 h = 2,8 h
       1er decembre, le crescendo : au palier 1, 40 % de ces 191 min -- 76 min sur 7 254, x 107,6 h = 1,1 h
       4 decembre : le premier matin qui compte est celui du samedi 5 -- a 10:00, Anki 1 (58 min au minuteur) et la premiere
       heure d'Approfondir (55 sur 128) : 113 min, a 40 % -- 45 min sur 6 816, x 101,1 h = 0,7 h
       8 decembre : la montee repart le mercredi 9 -- le premier matin qui compte est celui du mercredi 9 : a 10:00, Anki
       matinal (50 min au minuteur), Anki 1 (50) et 100 des 105 minutes d'Etudier en avance (91 sur 96) : 191 min, a 40 % --
       77 min sur 5 761, x 85,4 h = 1,1 h
       8 decembre au soir, le sprint : toute l'etude compte des le mercredi 9 -- les memes 191 min, en entier, sur 7 546,
       x 111,9 h = 2,8 h
       9 decembre, 05:30 : malade, « on commence tout jeudi » -- le premier matin qui compte est celui du jeudi 10 : a 10:00,
       Anki 1 (05:30-06:40, 58 min au minuteur) et Anki 2 (09:00-10:00, 50) ; la salle de 07:00 n'est pas de l'etude, et
       Etudier en avance commence a 10:00 : 108 min sur 7 477, x 110,9 h = 1,6 h
       11 decembre : encore malade -- le premier matin qui compte est celui du samedi 12 : a 10:00, Anki 1 (05:30-06:40, 58
       min au minuteur) et la premiere heure d'Approfondir (09:00-11:20, 55 des 128 min au minuteur) ; la salle de 07:00
       n'est pas de l'etude : 113 min sur 7 041, x 104,4 h = 1,7 h */
    ok(r1 && /attendu 1,7 h/.test(r1.txt), 'au premier matin du sprint (samedi 12, 10:00), toute l\'étude compte : 1,7 h (Anki 1 et la première heure d\'Approfondir, la salle de 07:00 n\'en est pas) — les jours d\'avant ne comptent pas (' + (r1 && (r1.txt.match(/attendu [^ ]+ h/) || [''])[0]) + ')');
    /* Ce que ce bloc garde, c'est qu'AUCUN objectif n'est en RETARD au matin du jour 1 :
       c'est le bug d'origine, « Projets perso −29,9 h » des la premiere ouverture. La
       Revision y lit desormais « atteint » et non « dans les clous », et c'est exact, pas
       un faux verdict : le decalage du depart au 23 a ramene la cible du mois a 35,5 h,
       soit moins que les 40 h deja journalisees par la graine. Un objectif atteint est un
       troisieme etat legitime. Seul le retard serait faux ici. */
    ok(r1 && !/retard/.test(r1.led) && s1 && !/retard/.test(s1.led), 'jour 1 : aucun retard, pas de faux verdict — REV[' + (r1 && r1.led) + '] SEANCES[' + (s1 && s1.led) + ']');
    await j1.ctx.close();
  }
  const { ctx, fr, page } = await ouvrir(SEMAINE2, Object.assign({ 'batcave-sessions': sessions }, journaux));
  await aller(fr, page, 'objectifs');
  const rev = await ligne(fr, 'Révision');
  /* 40 h ont bien été travaillées du 1er au 10 : le RÉEL les garde. L'ATTENTE, elle, ne
     compte que le programme : 30,3 h de cible × la part de septembre écoulée = 6,6 h
     (le programme court du 24 au 30, et le 25 à 10:00 en a consommé un jour et un matin).
     Une séance faite avant le départ compte, mais ne crée pas de retard. */
  /* Octobre (jour 1 le lundi 5, depuis le 4 octobre) : 105,1 h de cible, dont 29,9 h
     attendues le lundi 12 à 10:00. 40 h faites (la graine compte aussi les 1er-4) : en avance. */
  /* 12 novembre : jour 1 au vendredi 13 -- 31,3 h attendues le vendredi 20 a 10:00.
     13 novembre : jour 1 au samedi 14 -- 28,0 h. 15 novembre : jour 1 au lundi 16 -- 16,9 h. 18 novembre : jour 1 au jeudi 19 -- 5,1 h.
     19 novembre : jour 1 au vendredi 20, lu le dimanche 22 a 10:00 -- 9,1 h.
     24 novembre : jour 1 au mardi 24, lu le dimanche 29 a 10:00 -- 22,0 h.
     26 novembre : avec le rattrapage (les blocs de projets du 27, du 28 et du matin du 29) -- 24,9 h.
     26 novembre (au soir) : jour 1 au samedi 28, lu le dimanche 29 a 10:00 (le samedi entier et le matin du dimanche,
     rattrapage compris) -- 7,7 h sur les 14,7 h du mois : les 40 h de la graine depassent la cible, « atteint ».
     30 novembre : jour 1 au mercredi 2 decembre, lu le vendredi 4 a 10:00 -- le mercredi 2 (271 min) et le jeudi 3 (256)
     entiers, plus le matin du vendredi (Anki 1, 50, et 100 des 105 minutes d'Etudier en avance, 91) : 668 min sur 8 322,
     x 123,4 h = 9,9 h ; les 12 h de la graine en font 121 % : « en avance ».
     1er decembre, le crescendo : 40 % de ces 668 min au palier 1 -- 267 min sur 7 254, x 107,6 h = 4,0 h. La part
     ecoulee du mois n'est plus que de 3,7 % : sous 5 %, la Batcave ne juge pas encore (« dans les clous », trop tot pour
     dire « en avance ») -- ce que ce bloc garde tient toujours : aucun retard. */
  /* 4 decembre : lu le mercredi 9 a 10:00 -- les planchers des 5, 6, 7 et 8 (130, 139, 77, 208 min) et le matin du 9 :
     669 min sur 6 816, x 101,1 h = 9,9 h ; 9,8 % du mois ecoule, la Batcave juge : les 12 h de la graine, « en avance ». */
  /* 8 decembre : la montee repart le mercredi 9 -- lu le dimanche 13 a 10:00 : les planchers des 9, 10, 11 et 12 (108, 102,
     66, 194 min) et le matin du 13 (Projets perso matinal, Anki 1, Anki 2 et 40 des 60 minutes de Simulation dentaire :
     192 min, a 60 % -- 115 min) : 587 min sur 5 761, x 85,4 h = 8,7 h ; 10,2 % du mois ecoule, la Batcave juge : les 12 h
     de la graine, « en avance ».
     8 decembre au soir, le sprint : les journees entieres du 9 au 12 (271, 256, 290, 369 min) et le matin du 13 (environ
     190 min au prorata) : 1 376 min sur 7 546, x 111,9 h = 20,4 h. Les 12 h de la graine n'y suffisent plus : « en
     retard », et c'est exact -- le rattrapage demande chaque bloc d'etude depuis le mercredi 9.
     9 decembre, 05:30 : malade, « on commence tout jeudi » -- le mercredi 9 ne doit rien : les journees entieres du 10 au 12
     (256, 290, 369 min) et le matin du 13 (Projets perso matinal 55, Anki 1 50, Anki 2 50 et 40 des 60 minutes de
     Simulation dentaire, 37 : 192 min) : 1 107 min sur 7 477, x 110,9 h = 16,4 h. Les 12 h de la graine n'y suffisent
     toujours pas : « en retard ».
     11 decembre : encore malade, « si je commence demain » -- le jeudi 10 et le vendredi 11 ne doivent rien : la journee
     entiere du samedi 12 (369 min) et le matin du 13 (192 min) : 561 min sur 7 041, x 104,4 h = 8,3 h. Les 12 h de la
     graine (faites du 8 au 10) la depassent : « en avance ».
     13 decembre, 03:46 : rien de fait le samedi 12, le rattrapage repart du dimanche 13 -- le samedi 12 ne doit plus que
     sa grille sans tema ni soiree du rattrapage (286 min au lieu de 369) ; le matin du 13 porte l'Actividad 5, la genetique
     et Anatomia 7 : 7,1 h attendues. Les 12 h de la graine la depassent : « en avance ».
     13 decembre, 06:40 : le dimanche commence a 08:00 (nuit blanche) -- a 10:00, le samedi 12 (286 min), Approfondir de
     08:00 a 09:20 (73) et 40 des 60 minutes de Simulation dentaire (37) : 396 min sur 9 454, x 140,2 h = 5,9 h. Les 12 h
     de la graine la depassent, mais 4,2 % seulement du mois est ecoule : sous 5 %, la Batcave ne juge pas encore (« dans
     les clous », trop tot pour dire « en avance ») -- aucun retard.
     13 decembre, 07:45 : le tram et le papier comptent -- le matin du 13 ne bouge pas : 396 min sur 10 588, x 157,1 h =
     5,9 h ; 3,7 % du mois ecoule, toujours trop tot pour juger.
     13 decembre, 22:30 (leve a 15:45) : le dimanche 13 n'a plus d'etude -- a 10:00, seul le samedi 12 est du (286 min) :
     286 min sur 10 092, x 149,7 h = 4,2 h ; 2,8 % du mois ecoule, trop tot pour juger.
     14 decembre, 08:20 (le lundi 14 des 08:30) : 286 min sur 9 984, x 148,1 h = 4,2 h -- inchange.
     14 decembre, vers 09:05 (sa sieste) : 286 min sur 9 886, x 146,6 h = 4,2 h -- inchange.
     14 decembre, vers 18:10 (le lundi 14 hors du plan, sans soiree) : 286 min sur 9 806, x 145,5 h = 4,2 h -- inchange.
     15 decembre, 05:55 (le mardi 15 des 08:15) : 286 min sur 9 709, x 144,0 h = 4,2 h -- inchange.
     15 decembre, 12:18 (le mardi 15 des 13:00) : 286 min sur 9 486, x 140,7 h = 4,2 h -- inchange.
     15 decembre, 13:03 (le mardi 15 malade) : 286 min sur 9 396, x 139,4 h = 4,2 h -- inchange.
     15 decembre, 14:20 (plus de boutique) : 286 min sur 9 506, x 141,0 h = 4,2 h -- inchange.
     16 decembre, 15:40 (le 28 et le 29 en famille) : 286 min sur 8 287, x 122,9 h = 4,2 h -- inchange. */
  ok(rev && /réel 12,0 h/.test(rev.txt) && /attendu 4,2 h/.test(rev.txt) && /dans les clous/.test(rev.txt) && !/retard/.test(rev.led), 'Révision : réel 12,0 h pour 4,2 h attendues le dimanche 13 à 10:00 (toute l\'étude compte depuis le samedi 12 ; le dimanche 13, levé à 15:45, sans étude) → dans les clous, 2,8 % du mois, trop tôt pour juger : ' + (rev && rev.txt.slice(0, 80)));
  const som = await ligne(fr, 'Sommeil');
    /* 23 septembre : la cible de sommeil est du sommeil REEL (Bevel), le temps au lit × 0,88.
     L'objectif seme a 7,75 h -- une moyenne de temps au lit -- passe a la moyenne reelle
     visee sur une semaine de la grille (7,33 h) : 7,50 h de vrai sommeil l'atteignent. */
  ok(som && /réel 7,50 h/.test(som.txt) && /attendu 7,00 h/.test(som.txt) && /atteint|\bok\b/.test(som.led), 'Sommeil moyen 7,50 h réelles sur 7,00 visées (octobre, régime combat, coucher 21:35 tous les jours) → atteint : ' + (som && som.txt.slice(0, 60)));
  /* Plus de ligne « Eau » : eau_moy est sortie des metriques semees le 19 septembre,
     quand il a ramene les objectifs a un seul palier et aux six mesures qui se pilotent. */
  ok(!(await ligne(fr, 'Eau')), 'plus d\'objectif d\'eau : il ne reste que les six métriques du mois');
  const sport = await ligne(fr, 'Séances');
  /* Semaine de reprise (28 septembre au soir) : aucune seance de muscu avant le lundi 5 octobre,
     septembre n'en attend donc aucune -- zero seance n'y est pas un retard. */
  /* Depuis le 30 au soir, la muscu commence le jour 1 : le 12, six seances sont passees
     (depuis le 4 octobre : lundi 5, mardi 6, jeudi 8, lundi 12). Zero faite, c'est un vrai retard. */
  /* 8 decembre : la montee repart le mercredi 9 -- la salle est facultative jusqu'au vendredi 11 (palier 1) ; douze seances
     comptent ensuite dans le mois, la premiere le samedi 12 a 07:00 : le dimanche 13 au matin, une sur douze est passee
     (0,9 attendue sur les 11 de la cible), zero faite -- un vrai retard.
     9 decembre, 05:30 : malade, « on commence tout jeudi » -- la salle est facultative jusqu'au samedi 12 (palier 1) et le
     dimanche n'en a pas : la premiere seance qui compte est celle du lundi 14 a 07:00, due a 21:00 ce jour-la. Le dimanche
     13 au matin, aucune n'est encore attendue : zero faite n'est pas un retard. Le vrai retard se lit le mardi 15 a
     10:00 : onze seances comptent dans le mois (14, 15, 17, 19, 21, 22, 24, puis les 26, 28, 29 et 31), cible 10 ; celle du
     lundi est passee, 0,9 attendue, zero faite. */
  ok(sport && /réel 0,0 séances/.test(sport.txt) && /attendu 0,0 séances/.test(sport.txt) && !/retard/.test(sport.led), 'Séances de sport : facultatives jusqu\'au samedi 12 (palier 1), pas de salle le dimanche : le dimanche 13 au matin, rien n\'est encore attendu, pas de retard (' + (sport && sport.txt.slice(0, 70)) + ')');
  const resume = await fr.evaluate(() => document.getElementById('obj-resume').innerText);
  /* 11 decembre : la revision est en avance (12 h pour 8,3 attendues) -- plus rien n'est en retard le dimanche 13 */
  ok(/4\/4 dans les clous ou mieux/.test(resume) && /\b0 en retard/.test(resume) && /% de la période/.test(resume), 'résumé : ' + resume);
  await ctx.close();
  /* 11 decembre : encore malade -- la salle est facultative jusqu'au lundi 14 (palier 1) : la premiere seance qui compte est
     celle du mardi 15 a 07:00, due a 21:00 ce jour-la. Le mardi 15 a 10:00, aucune n'est encore attendue ; le vrai retard
     se lit le mercredi 16 a 10:00 : celle du mardi est passee, zero faite. */
  const m15 = await ouvrir('2026-12-15T10:00:00+01:00', Object.assign({ 'batcave-sessions': sessions }, journaux));
  await aller(m15.fr, m15.page, 'objectifs');
  const sport15 = await ligne(m15.fr, 'Séances');
  ok(sport15 && /réel 0,0 séances/.test(sport15.txt) && /attendu 0,0 séances/.test(sport15.txt) && !/retard/.test(sport15.led), 'Séances de sport : le mardi 15 à 10:00 (la salle en pause depuis le 13) : rien d\'attendu, pas de retard (' + (sport15 && sport15.txt.slice(0, 70)) + ')');
  await m15.ctx.close();
  const m16 = await ouvrir('2026-12-16T10:00:00+01:00', Object.assign({ 'batcave-sessions': sessions }, journaux));
  await aller(m16.fr, m16.page, 'objectifs');
  const sport16 = await ligne(m16.fr, 'Séances');
  /* 13 decembre, 05:40 : la salle est en pause du 13 decembre au 20 janvier (ETUDE_INTENSIVE) -- le mardi 15 n'a plus de
     seance : le mercredi 16, rien d'attendu, pas de retard. Le vrai retard se lit le vendredi 22 janvier a 10:00 : la seance
     de reference du jeudi 21 est passee, zero faite. */
  ok(sport16 && /réel 0,0 séances/.test(sport16.txt) && /attendu 0,0 séances/.test(sport16.txt) && !/retard/.test(sport16.led), 'Séances de sport : la salle en pause, le mercredi 16 au matin rien n\'est attendu, pas de retard (' + (sport16 && sport16.txt.slice(0, 70)) + ')');
  await m16.ctx.close();
  const m22 = await ouvrir('2027-01-22T10:00:00+01:00', Object.assign({ 'batcave-sessions': sessions }, journaux));
  await aller(m22.fr, m22.page, 'objectifs');
  const sport22 = await ligne(m22.fr, 'Séances');
  console.log('      ' + (sport22 && sport22.txt) + ' · ' + (sport22 && sport22.led));
  ok(sport22 && /réel 0,0 séances/.test(sport22.txt) && /attendu 0,[1-9] séances/.test(sport22.txt) && /retard/.test(sport22.led), 'Séances de sport : la séance du jeudi 21 janvier est passée, zéro faite le vendredi 22 au matin → en retard (' + (sport22 && sport22.txt.slice(0, 70)) + ')');
  await m22.ctx.close();
}

console.log('\n== 114) Éditer une cible, supprimer, ajouter ==');
{
  const { ctx, fr, page } = await ouvrir(SEMAINE2, { 'batcave-sessions': sessions });
  await aller(fr, page, 'objectifs');
  await fr.evaluate(() => { const i = document.querySelector('[data-obj-cible="M2026-12:revision_h"]'); i.value = '44'; i.dispatchEvent(new Event('change', {bubbles:true})); });
  await page.waitForTimeout(250);
  const rev = await ligne(fr, 'Révision');
  ok((await local(fr, 'batcave-objectifs')).liste.find(x => x.id === 'M2026-12:revision_h').cible === 44, 'cible enregistrée : 44');
  /* 7 novembre : le prevu du mois grandit (Anki matinal les 18 et 25), la part ecoulee baisse un peu : 16,3 h */
  /* 12 novembre : jour 1 au vendredi 13 -- 21,1 h. 13 novembre : jour 1 au samedi 14 -- 44 x 28,0 / 61,9 = 19,9 h. 15 novembre : jour 1 au lundi 16 -- 44 x 16,9 / 50,7 = 14,6 h. 18 novembre : jour 1 au jeudi 19 -- 44 x 5,1 / 38,9 = 5,7 h. 19 novembre : jour 1 au vendredi 20 -- 44 x 9,1 / 41 = 9,7 h. 24 novembre : jour 1 au mardi 24 -- 44 x 22,0 / 27 = 35,9 h. 26 novembre : avec le rattrapage -- 44 x 24,9 / 31,9 = 34,3 h. 26 novembre (au soir) : jour 1 au samedi 28 -- 44 x 7,7 / 14,7 = 23,0 h. 30 novembre : jour 1 au mercredi 2 decembre, lu le vendredi 4 a 10:00 -- 44 x 668 / 8 322 = 3,5 h */
  /* 1er decembre, le crescendo : 44 x 267 / 7 254 = 1,6 h. 4 decembre, lu le mercredi 9 : 44 x 669 / 6 816 = 4,3 h */
  /* 8 decembre : la montee repart le mercredi 9 -- lu le dimanche 13 a 10:00 : 44 x 587 / 5 761 = 4,5 h
     8 decembre au soir, le sprint : 44 x 1 376 / 7 546 = 8,0 h
     9 decembre, 05:30 : malade, le depart au jeudi 10 -- 44 x 1 107 / 7 477 = 6,5 h
     11 decembre : encore malade, le depart au samedi 12 -- 44 x 561 / 7 041 = 3,5 h
     13 decembre : le rattrapage repart du dimanche 13 (le samedi 12 sans tema) -- 3,0 h
     13 decembre, 04:43 : les journees de 10 h -- le mois prevoit plus, la part ecoulee baisse : 2,2 h
     13 decembre, 06:40 : le dimanche commence a 08:00 -- 44 x 396 / 9 454 = 1,8 h ; 4,2 % du mois : « dans les clous »
     13 decembre, 07:45 : le tram et le papier comptent -- 44 x 396 / 10 588 = 1,6 h ; 3,7 % du mois : « dans les clous »
     13 decembre, 22:30 (leve a 15:45) : le dimanche 13 sans etude -- 44 x 286 / 10 092 = 1,2 h ; « dans les clous »
     14 decembre, 08:20 (le lundi 14 des 08:30, 108 min de moins dans le mois) : 44 x 286 / 9 984 = 1,26 -> 1,3 h
     16 decembre, 15:40 (le 28 et le 29 en famille, 1 219 min de moins dans le mois) : 44 x 286 / 8 287 = 1,52 -> 1,5 h
     17 decembre (le jeudi 17 des 13:00, le Luxembourg annule : 1 762 min de plus dans le mois) : 44 x 286 / 10 049 = 1,25 -> 1,3 h */
  ok(rev && /attendu 1,3 h/.test(rev.txt) && /dans les clous/.test(rev.txt) && !/retard/.test(rev.led), 'recalcul immédiat sur une cible de 44 h : attendu 1,3 h, 12 h réelles → dans les clous, sans retard (' + (rev && rev.txt.slice(0, 70)) + ')');
  ok((await local(fr, 'batcave-objectifs')).liste.find(x => x.id === 'M2026-12:revision_h').auto === false, 'une cible saisie à la main sort du calcul automatique');
  const avant = (await local(fr, 'batcave-objectifs')).liste.length;
  await fr.evaluate(() => document.querySelector('[data-obj-del="M2026-12:sommeil_moy"]').click());
  await page.waitForTimeout(150);
  await fr.evaluate(() => document.getElementById('ask-ok').click());
  await page.waitForTimeout(250);
  ok((await local(fr, 'batcave-objectifs')).liste.length === avant - 1 && !(await ligne(fr, 'Sommeil')), 'suppression confirmée → objectif retiré');
  await fr.evaluate(() => { document.getElementById('obj-titre').value = 'Conversation espagnole'; document.getElementById('obj-metrique').value = 'espagnol_h'; document.getElementById('obj-cible').value = '10'; document.getElementById('obj-add').click(); });
  await page.waitForTimeout(250);
  const es = await ligne(fr, 'Conversation espagnole');
  ok(es && /cible/.test(es.txt) && /réel 0,0 h/.test(es.txt), 'nouvel objectif ajouté à la période : ' + (es && es.txt.slice(0, 60)));
  await ctx.close();
}

console.log('\n== 115) Deux vues seulement : le mois et les 6 mois ==');
{
  const { ctx, fr, page } = await ouvrir(MI_SEPT, { 'batcave-sport-log': [{id:'a', date:'2026-08-20', type:'Pull', exo:'Tractions', series:[6,5,5], charge:0, unite:'reps'}, {id:'b', date:'2026-09-10', type:'Pull', exo:'Tractions', series:[8,7,6], charge:0, unite:'reps'}], 'batcave-journal-2026-09-30': {poids: 65.2} });
  await aller(fr, page, 'objectifs');
  /* 19 septembre : il ne voulait plus « trop de paliers ». La pastille « Le trimestre » a
     disparu -- il ne reste que le mois, qui se pilote, et les 6 mois, qui ne se pilotent
     pas mais donnent le cap. */
  const vues = await fr.evaluate(() => [...document.querySelectorAll('[data-obj-vue]')].map(b => b.dataset.objVue));
  ok(vues.length === 2 && vues.join(',') === 'mois,horizon', 'deux vues et pas trois : le mois, les 6 mois (' + vues.join(',') + ')');
  ok((await fr.evaluate(() => document.getElementById('obj-periode').innerText)) === 'Décembre 2026', 'la vue s\'ouvre sur le mois en cours (30 novembre : décembre, le mois du jour 1)');
  await fr.evaluate(() => document.getElementById('obj-next').click());
  await page.waitForTimeout(150);
  ok((await fr.evaluate(() => document.getElementById('obj-periode').innerText)) === 'Janvier 2027', '▶ passe au mois suivant');
  const oct = await ligne(fr, 'Révision');
  ok(oct && /pas encore de données/.test(oct.txt), 'janvier n\'a pas commencé : pas encore de données');
  await fr.evaluate(() => document.querySelector('[data-obj-vue="horizon"]').click());
  await page.waitForTimeout(200);
  const h = await fr.evaluate(() => ({ n: document.querySelectorAll('#obj-liste .obj-row').length, inputs: document.querySelectorAll('#obj-liste input').length, dels: document.querySelectorAll('#obj-liste [data-obj-del]').length, form: document.getElementById('obj-form').hidden }));
  ok(h.n === 4 && h.inputs === 0 && h.dels === 0 && h.form === true, '6 mois : 4 objectifs fixes (poids, Coran, duaas, Shopify), non éditables ici');
  const poids = await ligne(fr, 'Poids');
  ok(poids && /réel 65,2 kg/.test(poids.txt) && /départ 64,0 kg/.test(poids.txt), 'Poids lu dans le journal : 65,2 kg, départ 64');
  await ctx.close();
}

console.log('\n== 116) Tableau de bord : objectifs du mois ==');
{
  const { ctx, fr, page } = await ouvrir(SEMAINE2, Object.assign({ 'batcave-sessions': sessions }, journaux));
  await fr.evaluate(() => { if(document.getElementById('dash-more').hidden) document.getElementById('dash-more-toggle').click(); });
  const d = await fr.evaluate(() => ({ n: document.querySelectorAll('#dash-goals li').length, leds: document.querySelectorAll('#dash-goals .obj-led').length, txt: document.getElementById('dash-goals').innerText.replace(/\s+/g,' '), note: document.getElementById('dash-goals-note').innerText }));
  /* 25 septembre : le tableau de bord porte « Les 5 qui comptent » -- sommeil, fac, corps, deen, argent. */
  ok(d.n === 5 && d.leds === 5, 'les 5 qui comptent, avec leur LED (' + d.n + ')');
  ok(/Fac ?révisions 12,0 h/.test(d.txt), 'ligne Fac : révisions 12,0 h (30 novembre : la graine de décembre) : ' + d.txt.slice(0, 80));
  ok(/en retard/.test(d.note), 'note : ' + d.note);
  await ctx.close();
}

console.log('\n== 117) Le semis survit à l\'hydratation du cloud (jamais le drapeau seul) ==');
{
  const MOCK = (cfg) => {
    window.__cloud = Object.assign({}, cfg);
    const db = { doc(p){ const k = p.replace(/^state\//,''); return { set(v){ window.__cloud[k] = v && v.v; return Promise.resolve(); }, delete(){ delete window.__cloud[k]; return Promise.resolve(); } }; },
      collection(){ return { onSnapshot(cb){ const i = Object.assign({}, window.__cloud); cb({ empty:false, docs:Object.keys(i).map(k => ({id:k, data: () => ({v:i[k]})})) }); return () => {}; } }; } };
    window.claude = { use(n){ return Promise.resolve(n === 'db' ? db : null); } };
    try{ sessionStorage.setItem('batcave-cloud-reload-at', String(Date.now())); }catch(e){}
  };
  const { ctx, fr, page } = await ouvrir(MI_SEPT, null, { fn: MOCK, cfg: { 'batcave-goals': {poids:'64'} } });
  await page.waitForTimeout(500);
  const cl = await fr.evaluate(() => window.__cloud);
  const n = cl['batcave-objectifs'] && cl['batcave-objectifs'].liste ? cl['batcave-objectifs'].liste.length : 0;
  ok(n === 48 && cl['batcave-objectifs-seed-v1'] === true, 'le cloud reçoit les 48 objectifs ET le drapeau (' + n + ')');
  await ctx.close();
}

await browser.close();
console.log(errs ? '\n' + errs + ' ÉCHEC(S)' : '\nTOUT VERT');
process.exit(errs ? 1 : 0);
