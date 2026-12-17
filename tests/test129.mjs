/* 30 novembre, de retour du médecin, ses mots : « je veux me brusquer, pour les snus et le sommeil [...] on décale le
   premier jour de la batcave et de tout tout tout le mercredi », puis, le verrou rappelé, « décale. ». Le jour 1 passe du
   samedi 28 novembre au mercredi 2 décembre :
   1. Le jour 1 : PROGRAMME_DEBUT, « jour 1 sur 187 » au réveil, la saison du 2 décembre au 6 juin.
   2. La veille (mardi 1er) : le plan du jour dit le batch de 19:10 et ce qu'il demande, le sac du JJB, le coucher ; pas
      de sieste ce jour-là ; pas encore de rattrapage.
   3. Le jour 1 : le premier JJB (malade : pas de tatami ; sinon la licence et décembre), le déjeuner et le dîner disent
      quoi manger sans boîte, la matinée va au cuestionario 3 d'Anatomía de 17:30.
   4. La séance de référence est calculée, plus écrite à une date : le jeudi 3 ; le demi-volume jusqu'au mercredi 16 ; le
      premier retest le lundi 28 décembre.
   5. Le mois d'espagnol, du mercredi 2 décembre au vendredi 1er janvier ; l'e-commerce le samedi 2 ; quatre épreuves.
   6. Les migrations : les ancres du dimanche passent au 6 décembre (une date posée à la main reste), l'horizon enregistré
      au 28 novembre suit, le compteur de snus repart du mardi 1er (une rechute plus récente ne bouge pas ; une horloge
      d'avant le 30 novembre n'y touche pas). Le soir même, ses mots : « la même chose pour la masturbation, c'est trop,
      je me masturbe 7 fois par jour » -- son compteur aussi, et chaque carte dit quoi faire quand l'envie arrive.
   7. Le rattrapage : 24 jours, du mercredi 2 au vendredi 25 décembre.
   8 décembre : la montée repart le mercredi 9 -- palier 1 du mercredi 9 au vendredi 11, palier 2 du samedi 12 au lundi 14,
   palier 3 du mardi 15 au jeudi 17, la grille entière le vendredi 18 ; le jour 1 reste le mercredi 2. Le mercredi 9 suit
   une nuit blanche (pas de tatami) : le premier JJB du palier 1 est le vendredi 11, la séance de référence le jeudi 10, le
   demi-volume va jusqu'au mercredi 23, le premier retest tombe le lundi 4 janvier, et le rattrapage va du mercredi 9
   décembre au vendredi 1er janvier (24 jours). L'épreuve d'espagnol part du départ de la montée : trois passages, le
   diagnostic le dimanche 13, puis les 20 et 27 (le dimanche 6 n'a pas eu lieu).
   8 décembre, 23:45, ses mots : « pour les jambes utilises les machines », « je veux faire 3 fois le haut du corps par
   semaine », puis « on abandonne l'apprentissage de l'espagnol, je ferai ça au S2 ». Le mercredi 9, la salle prend la
   place du tatami (sa première séance, la séance de référence) ; le jeudi 10 est un repos ; le demi-volume va du mercredi
   9 au mardi 22. L'espagnol s'arrête le mardi 8 : ses blocs vont à la boutique dès le mercredi 9, plus d'épreuve.
   9 décembre, 05:30, ses mots : « on commence tout jeudi, en fait je suis encore trop trop trop malade, je suis cloué au
   lit ». Le mercredi 9 n'a plus de grille (rien n'est dû : ni tatami, ni salle) et tout glisse d'un jour : le palier 1 du
   jeudi 10 au samedi 12, le palier 2 du dimanche 13 au mardi 15, le palier 3 du mercredi 16 au vendredi 18, la grille
   entière le samedi 19. La séance de référence revient au jeudi 10 à 07:00 (facultative au palier 1), le demi-volume va
   du jeudi 10 au mercredi 23, le premier retest reste le lundi 4 janvier ; la boutique part du jeudi 10 ; le rattrapage
   va du jeudi 10 au jeudi 24 au matin (15 jours), et sa première heure va à sa part d'Actividad 5 d'Antropología. */
import { chromium } from 'playwright';
const URL = 'http://127.0.0.1:8199/host.html';
let errs = 0;
const ok = (c, m) => { if(c) console.log('  ok  ' + m); else { errs++; console.log('  FAIL ' + m); } };
const browser = await chromium.launch();

async function ouvrir(quand, graine){
  const ctx = await browser.newContext({ viewport:{width:1440, height:900}, timezoneId:'Europe/Madrid', locale:'fr-FR' });
  await ctx.addInitScript(() => { window.claude = undefined; });
  if(graine) await ctx.addInitScript(x => { if(!sessionStorage.getItem('__graine')){ Object.keys(x).forEach(k => localStorage.setItem(k, JSON.stringify(x[k]))); sessionStorage.setItem('__graine', '1'); } }, graine);
  const page = await ctx.newPage();
  page.on('pageerror', e => { errs++; console.log('  PAGEERROR: ' + e.message); });
  await page.clock.install({ time: new Date(quand) });
  await page.goto(URL, {timeout:20000}).catch(() => {});
  await page.frameLocator('#f').locator('#dash-plan').waitFor({ state:'attached', timeout:20000 });
  const fr = page.frames().find(x => x.url().includes('batcave.html'));
  await fr.waitForFunction(() => window.__bcInitFini === true, null, {timeout:20000});
  await fr.evaluate(() => { document.querySelectorAll('.overlay').forEach(o => o.hidden = true); });
  await page.waitForTimeout(400);
  return { ctx, page, fr };
}
/* consigneBloc(label, dow, iso, heure) */
const C = (fr, label, iso, heure) => fr.evaluate(([l, i, h]) => window.__bcConsigne(l, new Date(i + 'T12:00:00').getDay(), i, h) || '', [label, iso, heure || '']);
const G = (fr, iso) => fr.evaluate(i => { const d = new Date(i + 'T12:00:00'); return window.__bcGrille(window.__bcCle(d.getDay()), i).map(b => b[1]); }, iso);
const lire = (fr, k) => fr.evaluate(x => JSON.parse((window.__bcLire || (k => localStorage.getItem(k)))(x) || 'null'), k);

console.log('\n== 1) Le jour 1, le mercredi 2 décembre ==');
{
  const { ctx, fr } = await ouvrir('2026-12-02T05:25:00+01:00');
  ok(await fr.evaluate(() => window.__bcProgrammeDebut) === '2026-12-02', 'PROGRAMME_DEBUT = 2026-12-02');
  const corps = await fr.evaluate(() => document.body.innerText);
  ok(/Jour 1 sur 187/.test(corps) || /\/187/.test(corps), 'au réveil : jour 1 sur 187, la saison va du 2 décembre au 6 juin');
  const g = await G(fr, '2026-12-02');
  ok(g.includes('🥋 JJB') && !g.includes('Sport'), 'le jour 1 est un jour de JJB, sans salle (' + g.filter(x => /JJB|Sport/.test(x)).join(', ') + ')');
  await ctx.close();
}

console.log('\n== 2) La veille, mardi 1er décembre ==');
{
  const { ctx, fr } = await ouvrir('2026-12-01T09:00:00+01:00');
  const plan = await fr.evaluate(() => (document.getElementById('dash-plan') || {}).innerText || '');
  ok(/Demain, jour 1\. Ce soir, 19:10 : le batch de mercredi à samedi, huit boîtes/.test(plan), 'le plan du jour : demain, jour 1 ; ce soir, le batch de mercredi à samedi');
  /* 1er décembre : « on passe au blanc de poulet pour chaque repas » -- 8 × 100 g de poulet, plus de viande hachée */
  ok(/800 g de blanc de poulet, 500 g de pâtes, 320 g de brocoli et 320 g d’épinards surgelés, 9 œufs/.test(plan) && !/viande hachée/.test(plan),
     'ce que le batch demande, si les courses de samedi n\'ont pas eu lieu (8 × 100 g de poulet, midi et soir, 4 × 125 g de pâtes, 4 × 80 g de légumes, les œufs durs de 3 collations)');
  ok(/100 € sur la carte \(la licence et décembre\)/.test(plan) && /Demain : le JJB à 10:30 ; jeudi à 07:00, la séance de référence/.test(plan) && /coucher 21:35 : réveil 05:20/.test(plan),
     'le sac du JJB, 100 € pour le club, demain le JJB, jeudi la référence, coucher 21:35 et réveil 05:20');
  ok(/^Pas de sieste aujourd'hui : tu recales ton sommeil/.test(await C(fr, '😴 Micro-sieste', '2026-12-01', '12:40')), 'pas de micro-sieste la veille : il recale son sommeil d\'un coup');
  ok(/^20 min, alarme mise/.test(await C(fr, '😴 Micro-sieste', '2026-12-02', '12:40')), 'le jour 1, la micro-sieste revient');
  ok(!/Rattrapage/.test(await C(fr, 'Anki 1', '2026-12-01', '05:30')), 'la veille n\'a pas de rattrapage : il part du jour 1');
  await ctx.close();
}

console.log('\n== 3) Le jour 1 : le JJB, les repas, le cuestionario ==');
{
  const { ctx, fr } = await ouvrir('2026-12-01T21:00:00+01:00');
  const jjb = await C(fr, '🥋 JJB', '2026-12-02', '10:30');
  /* 1er décembre, le crescendo : au palier 1, la séance s'annonce facultative avant le reste.
     4 décembre : la montée repart le samedi 5 -- le mercredi 2 est avant le palier 1 (« rien n'est demandé ») ; le premier JJB
     du palier 1 est le lundi 7, facultatif, et c'est lui qui porte la licence et décembre
     8 décembre : la montée repart le mercredi 9 -- le palier 1 va du mercredi 9 au vendredi 11 ; le mercredi 9 suit une nuit
     blanche (pas de tatami, « le premier JJB est vendredi ») : le premier JJB du palier 1 est le vendredi 11, facultatif, et
     c'est lui qui porte la licence et décembre ; la consigne ordinaire revient au palier 2, le lundi 14
     9 décembre, 05:30 : malade, tout part le jeudi 10 -- le mercredi 2 reste « avant le palier 1 », qui commence jeudi 10
     11 décembre : encore malade, tout part le samedi 12 -- le mercredi 2 reste « avant le palier 1 », qui commence samedi 12 */
  ok(/^Avant le palier 1 \(il commence samedi 12 décembre\) : rien n’est demandé aujourd’hui\. Si tu fais ce bloc, il compte\. Jour 1, premier JJB depuis la pause\. Encore de la fièvre, mal au ventre ou à la gorge \? Pas de tatami aujourd'hui/.test(jjb) && /la licence \(30 €\) et décembre \(70 €\)/.test(jjb) && /1 h 30 de JJB\. Protège-dents/.test(jjb),
     'le JJB du jour 1 : avant le palier 1, rien n\'est demandé ; malade, pas de tatami ; sinon la licence et décembre ; puis la consigne ordinaire');
  /* 9 décembre, le sprint (« économiser 100 € ») : pas de JJB du 10 décembre au 3 janvier -- le premier JJB est le lundi
     4 janvier, et c'est lui qui porte la licence et janvier (décembre ne se paie pas) */
  const jjb4 = await C(fr, '🥋 JJB', '2027-01-04', '10:30');
  ok(/^Premier JJB depuis la pause\. Encore de la fièvre, mal au ventre ou à la gorge \? Pas de tatami aujourd'hui/.test(jjb4) && /la licence \(30 €\) et janvier \(70 €\)/.test(jjb4) && /1 h 30 de JJB\. Protège-dents/.test(jjb4) && !/décembre/.test(jjb4),
     'le JJB du lundi 4 janvier, le premier depuis la pause : malade, pas de tatami ; sinon la licence et janvier ; puis la consigne ordinaire');
  /* 8 décembre, 23:45 : le mercredi 9, la salle à la place du tatami -- sa première séance, la séance de référence
     9 décembre, 05:30 : malade, « on commence tout jeudi » -- le mercredi 9 n'a plus de grille : ni tatami, ni salle. Le
     jeudi 10, la salle à 07:00, facultative au palier 1 (jusqu'au samedi 12), sans licence ni JJB ; la séance de
     référence est calculée : lue d'ici (le 1er), c'est le jeudi 3 ; lue le mercredi 9, le jeudi 10 (section 4)
     11 décembre : encore malade -- le vendredi 11 n'a pas de grille non plus. Le samedi 12, la salle à 07:00, facultative au
     palier 1 (jusqu'au lundi 14) ; la consigne ordinaire revient au palier 2 (le mercredi 16, un jour de JJB) */
  const g9 = await G(fr, '2026-12-09'), g11 = await G(fr, '2026-12-11'), s12 = await C(fr, 'Sport', '2026-12-12', '07:00');
  ok(g9.length === 0 && g11.length === 0 && /^Palier 1 sur 4 : jusqu’au 14 déc\., la séance est facultative\. Encore malade, ou la poitrine qui tire : pas de séance, vingt minutes de marche dehors à la place\./.test(s12) && !/licence|1 h 30 de JJB|tu n'as pas dormi/.test(s12),
     'le mercredi 9 et le vendredi 11, malade : pas de grille, ni tatami ni salle ; le samedi 12, la salle à 07:00, facultative au palier 1');
  ok(/^1 h 30 de JJB\. Protège-dents/.test(await C(fr, '🥋 JJB', '2026-12-16', '10:30')), 'le mercredi 16 (palier 2), la consigne ordinaire');
  ok(!/Jour 1/.test(await C(fr, '🥋 JJB', '2026-12-04', '10:30')), 'le vendredi 4, la consigne ordinaire');
  const dej = await C(fr, 'Déjeuner', '2026-12-02', '12:20'), din = await C(fr, 'Dîner', '2026-12-02', '20:00');
  ok(/^La boîte du jour : les pâtes \(125 g crus, cuites au batch du mardi\), poulet 100 g/.test(dej) && /Jour 1 : pas de boîte \(le batch d'hier soir n'a pas eu lieu\) \? Un repas simple/.test(dej),
     'le déjeuner : la boîte du batch de mardi, sinon un repas simple');
  ok(/poulet 100 g/.test(din) && !/viande hachée/.test(din) && /Pas de boîte ce soir non plus \? Le riz du matin, 3 œufs ou une boîte de thon/.test(din) && /la créatine, 5 g\.$/.test(din),
     'le dîner : la boîte, sinon de quoi manger, la créatine');
  ok(!/pas de boîte/.test(await C(fr, 'Déjeuner', '2026-12-03', '12:20')), 'le jeudi 3, le déjeuner ordinaire');
  const anki = await C(fr, 'Anki matinal', '2026-12-02', '05:30');
  /* 4 décembre : la montée et le rattrapage repartent le samedi 5 -- le mercredi 2 ne porte plus de rattrapage (le
     cuestionario 3 et les láminas 3 sont passés) ; le jour 1 sur 25 est le samedi 5, sur le plancher du palier 1
     8 décembre : la montée repart le mercredi 9 -- le rattrapage aussi : jour 1 sur 24 le mercredi 9, au premier bloc de
     la grille du mercredi (« Anki matinal », 05:30), sur le plancher du palier 1 (1 h 48 au minuteur, jusqu'à 08:35) */
  ok(/^Avant le palier 1 \(il commence samedi 12 décembre\)/.test(anki) && !/Rattrapage/.test(anki), 'le mercredi 2 : plus de rattrapage, « avant le palier 1 »');
  /* 9 décembre, 05:30 : malade -- le rattrapage part du jeudi 10 : jour 1 sur 15, au premier bloc de la grille du jeudi
     (« Anki 1 », 05:30), qui porte sa part d'Actividad 5 d'Antropología (15 %, à rendre avant le 15) ; toute l'étude du
     jour compte, 4 h 16 au minuteur, 2 temas finis (Anatomía 7 et 8) */
  /* 11 décembre : encore malade -- le rattrapage part du samedi 12 : jour 1 sur 15, au premier bloc de la grille du samedi
     (« Anki 1 », 05:30), sa part d'Actividad 5 ; toute l'étude du jour compte, 6 h 09 au minuteur, 4 temas finis
     (Anatomía 7, 8, 9.1 et 9.2) ; la fin le samedi 26, au Luxembourg */
  /* 13 décembre, 03:46 : rien de fait le samedi 12 -- le rattrapage repart du dimanche 13 : jour 1 sur 14, au premier
     bloc du dimanche (« Projets perso matinal », 05:30), sa part d'Actividad 5, puis une heure de génétique ; toute
     l'étude du jour compte, 6 h 48 au minuteur, 4 temas finis (Anatomía 7, 8, 9.1 et 9.2) ; la fin reste le samedi 26.
     13 décembre, 04:21 (« les 4 la je les ai deja fait ») : l'actividad 5, la génétique, le simulacro, le cuestionario 4 et
     l'actividad 3 sont faits -- le premier bloc ouvre sur Anatomía 7 ; 5 temas finis le soir (Anatomía 7 à 9.2 et 1.1) */
  /* 13 décembre, 04:43 (« minimum 10h par jour ») : le bloc de 05:30 s'appelle « Approfondir » (etudeIntensive), 1 h 30 par
     tema, 7 temas finis le soir (Anatomía 7 à 9.2, 1.1, Epidemiología 1, Biología 1), 9 h 33 au minuteur
     13 décembre, au matin : la nuit blanche, puis la sieste -- réveil 07:30, « Approfondir » à 08:00. 07:20, B (1 h 15 par
     tema, 20 cartes) : jour 1 sur 12, 6 temas finis le soir (Anatomía 7 à 9.2, 1.1, Epidemiología 1), la fin le jeudi 24
     avant le Luxembourg ; 07:45, la relecture papier de 21:00 compte : 8 h 41 au minuteur
     13 décembre, 22:30 (levé à 15:45, « on commence tout demain ») : le dimanche 13 n'a plus d'étude (le ménage, le
     batch) -- le rattrapage repart le lundi 14 : jour 1 sur 12, au premier bloc de la grille du lundi (« Anki 1 », 05:30),
     Anatomía 7 ; 7 temas finis le soir (Anatomía 7 à 9.2, 1.1, Epidemiología 1 et Biología 1), 10 h 37 au minuteur ; la
     fin le vendredi 25, au Luxembourg
     14 décembre, 08:20 (couché à 02:00, « je commence a reviser à 8h30 ») : le lundi 14 commence à 08:30 (REVEILS_DATES) --
     le premier bloc d'étude est la fin d'« Anki 2 » (08:30 → 09:00), Anatomía 7 ; 6 temas finis le soir (Anatomía 7 à 9.2,
     1.1 et Epidemiología 1 ; Biología 1 passe au mardi 15), 8 h 49 au minuteur ; la fin le vendredi 25 vers 16:50
     14 décembre, vers 09:05 (« je vais commencer a reviser a 10h15, la je vais dormir pendant 1h ») : sa sieste de 09:00
     à 10:15 ; de 08:30 à 09:00, il téléchargeait ses cours (« Anki 2 » garde sa consigne ordinaire, PASSES) -- le premier
     bloc du rattrapage est « Lire » à 10:20, Anatomía 7 ; 4 temas finis le soir (Anatomía 7 à 9.2 ; Anatomía 1.1 commence
     le soir, Epidemiología 1 passe au mardi 15), 7 h 11 au minuteur (l'« Anki 2 » de 08:30 ne compte plus, typeBlocJour) ;
     la fin le vendredi 25 vers 18:15
     14 décembre, 10:07 (« et les 7 premiers temas d'anat, j'ai pas ouvert un cours frere ») : il part de zéro -- Anatomía
     reprend dans l'ordre, « Lire » à 10:20 ouvre Anatomía 1.1 ; 4 temas finis le soir (Anatomía 1.1, Epidemiología 1,
     Biología 1, Antropología 1 ; Anatomía 1.2 commence le soir), toujours 7 h 11 au minuteur ; Documentación entre au plan
     (« tu as pas compté doccu », 10:01) : 14 jours, la fin le dimanche 27 vers 14:45, au Luxembourg
     14 décembre, vers 18:05 (nuit blanche, « ajd j'ai reussi a rien faire je suis ko ») : le lundi 14 sort du plan -- son
     « Lire » de 10:20 n'a plus de tema ; le rattrapage repart le mardi 15 au premier bloc de la grille (« Anki 1 », 05:30),
     Anatomía 1.1 : jour 1 sur 14, 6 temas finis le soir, 9 h 15 au minuteur ; la fin le lundi 28 vers 11:00
     15 décembre, 05:55 (« je suis éteint », rendormi jusqu'à 07:25) : le mardi 15 commence à 08:15 (REVEILS_DATES) --
     Anatomía 1.1 dans l'« Approfondir » de 08:15, 5 temas finis le soir, 7 h 38 au minuteur ; la fin le lundi 28 vers 12:15
     15 décembre, 12:18 (« je viens de me lever », il a dormi jusque-là) : l'étude du mardi 15 commence à 13:00 --
     Anatomía 1.1 dans le « Lire » de 13:00, 1 tema fini le soir, 3 h 55 au minuteur ; la fin le lundi 28 vers 15:30
     15 décembre, 13:03 (« J'ai de la fièvre ») : le mardi 15, malade, n'a plus de grille ; 13:20 (« des journées de fou »,
     « avant le 26 max ») : 1 h par tema, 15 cartes -- le rattrapage repart le mercredi 16 au premier bloc de la grille
     (« Anki matinal », 05:30), Anatomía 1.1 : jour 1 sur 11, 8 temas finis le soir, 8 h 35 au minuteur ; la fin le samedi
     26 vers 10:20, au Luxembourg
     15 décembre, 14:20 (« je veux aller dans le détail de chaque cours », « je veux pas de boutique jusque apres les
     exmanes ») : 1 h 30 par tema, une carte par détail qui peut tomber (25 environ), tous les blocs de projet à l'étude --
     jour 1 sur 15, 5 temas finis le soir, toujours 8 h 35 au minuteur ; la fin le mercredi 30 vers 18:40, au Luxembourg
     15 décembre, 16:59 (« 25 cartes par tema cest pas assez ») : 1 h 45 par tema, 40 cartes environ, l'ordre des examens --
     jour 1 sur 16, 3 temas finis le soir, toujours 8 h 35 au minuteur ; décembre finit le jeudi 31 vers 18:45, le jour du
     retour
     16 décembre, 15:40 (le rythme réel : une minute par diapo, les cartes prêtes ; « tu penses pas que cest mieux que je
     finisse tout les cours le plus vite possible ») : le mercredi 16, écrit à la main (Anatomía 1.1, 1.2 et la moitié du
     2.1), n'a plus de tema -- le rattrapage repart le jeudi 17 au premier bloc de la grille (« Anki 1 », 05:30 : les cartes
     dues, puis Anatomía 2.1 II à 06:00), jour 1 sur 11, 11 temas finis le soir, 8 h 55 au minuteur ; tout est lu en
     décembre, le dernier jour le dimanche 27 vers 10:33, au Luxembourg ; le 28 et le 29, en famille
     17 décembre, 13:29 (« hier j'ai dormi à 22 h et je viens juste de me réveiller. J'ai pas bossé ») : levé à 13:30, le
     mercredi 16 n'a vu qu'Anatomía 1.1 -- le jeudi 17 commence à 13:00 (REVEILS_DATES, la journée entière écrite) : le
     rattrapage repart à 13:50 dans « Réexpliquer » avec Anatomía 1.2 (sa fin dans la « Question ouverte » de 14:00, ses 47
     cartes à 14:45), puis le soir, dans « Lire » à 20:25, le 2.1 en entier et le 2.2 ; jour 1 sur 11, 4 temas finis le
     soir, 4 h 50 au minuteur. 13:55 (« J'ai annulé mon voyage au Luxembourg [...] Je reste à Alicante ») : plus de séjour
     ni de jours en famille -- Anatomía finie le dimanche 20, Epidemiología le mercredi 23, Biología le jeudi 24,
     Documentación le vendredi 25, tout est lu le dimanche 27 vers 09:40 ; le 24, le 28, le 29 et le 31, des journées d'étude */
  const anki10 = await C(fr, 'Lire', '2026-12-14', '10:20');
  const m16 = await C(fr, 'Anki matinal', '2026-12-16', '05:30'), a17 = await C(fr, 'Réexpliquer', '2026-12-17', '13:00');
  const q17 = await C(fr, 'Question ouverte ou autre', '2026-12-17', '14:00'), l17 = await C(fr, 'Lire', '2026-12-17', '20:25'), g17 = await G(fr, '2026-12-17');
  const anki0830 = await C(fr, 'Anki 2', '2026-12-14', '08:30');
  ok(!/Rattrapage, jour/.test((await G(fr, '2026-12-13')).map(l => l).join(' ')) && (await G(fr, '2026-12-13'))[0] === 'Petit-déjeuner + Coran (1 page)', 'le dimanche 13, levé à 15:45 : la journée commence au petit-déjeuner, sans bloc d\'étude du rattrapage');
  /* 9 décembre, le sprint : toute l'étude compte dès le 9, 1 h 15 par tema -- 16 jours, le dernier le jeudi 24 au matin
     9 décembre, 02:00 : le bloc de 13:00 sort de la grille du 9 (le batch déborde), son heure passe au jeudi 10 à 07:00 --
     3 h 36 au minuteur le 9 (au lieu de 4 h 31), toujours 3 temas finis */
  ok(!/📚|Rattrapage, jour/.test(anki10) && (await G(fr, '2026-12-15')).length === 0 && !/📚|Rattrapage, jour/.test(m16) && g17[0] === 'Réexpliquer' && !g17.includes('Anki 1') && /^📚 Anatomía 1\.2 — Rattrapage, jour 1 sur 11 : 4 temas finis aujourd’hui, 4 h 50 au minuteur\. Tous tes blocs d’étude comptent, dans l’ordre des examens : Anatomía jusqu’au dimanche 20, Epidemiología jusqu’au mercredi 23, Biología jusqu’au jeudi 24, Documentación jusqu’au vendredi 25, Antropología jusqu’au dimanche 27\. Levé à 13:30 : la journée repart cet après-midi\. Hier, seul Anatomía 1\.1 est fait : à 13:50, le 1\.2 ; ce soir, après le dîner, le 2\.1 en entier puis le 2\.2\. Pour chaque cours : une minute par diapo, tes points sur ta feuille, puis tu importes ses cartes dans Anki\./.test(a17) && /tu restes à Alicante, le 24, le 28, le 29 et le 31 sont des journées d’étude\./.test(a17) && /13:50 → 14:00 : Anatomía 1\.2 · Homeostasis II \(53 diapos\) : les dix premières diapos/.test(a17) && !/Luxembourg|en famille/.test(a17) && !/Anatomía 7|Actividad 5|génétique/.test(a17) && !/plancher|Bonus/.test(a17) && /^📚 Anatomía 1\.2 \(fin\) — 14:00 → 14:45 : la fin d’Anatomía 1\.2\. 14:45 → 14:50 : Anki, importe les 47 cartes du 1\.2/.test(q17) && /^📚 Anatomía 2\.1 I · Anatomía 2\.1 II · Anatomía 2\.2 — 20:25 → 21:08 : Anatomía 2\.1 I · Fisiología de la sangre I \(43 diapos\)\. 21:08 → 21:51 : Anatomía 2\.1 II/.test(l17) && /21:51 → 22:22 : Anatomía 2\.2 · Hemostasia y coagulación \(31 diapos\)/.test(l17) && !/Rattrapage, jour|Anatomía/.test(anki0830),
     'le lundi 14, épuisé (nuit blanche), sort du plan : son « Lire » de 10:20 sans tema, « Anki 2 » de 08:30 sans rattrapage ; le mardi 15, malade, sans grille ; le mercredi 16, écrit à la main (seul Anatomía 1.1 est fait), sans tema ; le jeudi 17, levé à 13:30, commence à 13:00 : le rattrapage repart, jour 1 sur 11, Anatomía 1.2 à 13:50 (sa fin à 14:00, ses 47 cartes à 14:45), le 2.1 en entier et le 2.2 le soir dès 20:25 (au rythme réel : une minute par diapo, les cartes prêtes ; Anatomía d\'abord, dans l\'ordre des examens), 4 temas finis le soir, et toute l\'étude compte (4 h 50) ; tout est lu en décembre, le dernier jour le dimanche 27 (Antropología) ; il reste à Alicante : le 24, le 28, le 29 et le 31, des journées d\'étude');
  await ctx.close();
}

console.log('\n== 4) La séance de référence, le demi-volume, les retests ==');
{
  /* 4 décembre : aucune séance faite le jeudi 3 -- lue le vendredi 4, la première séance est le samedi 5 (la séance de
     référence glisse avec elle), facultative au palier 1 ; la moitié des tours suit : du samedi 5 au vendredi 18
     8 décembre : la montée repart le mercredi 9 -- lue le mercredi 9 (off en salle, comme l'était le vendredi 4), sans séance
     faite, la première séance est le jeudi 10 : la séance de référence glisse avec elle, facultative au palier 1 (jusqu'au
     11 déc.) ; le palier 2 commence le samedi 12 (séance ordinaire) ; la moitié des tours va du jeudi 10 au mercredi 23 */
  const { ctx, fr } = await ouvrir('2026-12-11T12:00:00+01:00');
  /* 8 décembre, 23:45 : la séance de référence a lieu le mercredi 9, à la salle, à la place du tatami (SEANCES_DATEES) ;
     le jeudi 10 est un repos ; la moitié des tours va du mercredi 9 au mardi 22
     9 décembre, 05:30 : malade -- lue le mercredi 9 (sans grille), sans séance faite, la première séance est le jeudi 10 à
     07:00 : la séance de référence, facultative au palier 1 (jusqu'au samedi 12) ; le palier 2 commence le dimanche 13 (le
     lundi 14, la séance ordinaire) ; la moitié des tours va du jeudi 10 au mercredi 23
     11 décembre : encore malade -- lue le vendredi 11 (sans grille), sans séance faite, la première séance est le samedi 12 à
     07:00 : la séance de référence, facultative au palier 1 (jusqu'au lundi 14) ; le palier 2 commence le mardi 15 (la
     séance ordinaire) ; la moitié des tours va du samedi 12 au vendredi 25 */
  ok(await fr.evaluate(() => window.__bcPremierJourSport()) === '2026-12-12', 'aucune séance faite : la première, la séance de référence, est le samedi 12 à 07:00 (le vendredi 11, malade, n\'a pas de grille)');
  /* 9 décembre, 02:00 : le jeudi 10, pas de séance -- le créneau de 07:00 devient un bloc d'étude (« Lire », GRILLES_DATEES) :
     l'heure de 13:00 du mercredi 9, que le batch a prise */
  /* 9 décembre, 05:30 : malade -- le jeudi 10 redevient un jour de salle : le départ à 06:40, la séance de référence à
     07:00 ; le créneau « Lire » de 07:00 (l'heure du batch du mercredi 9) n'existe plus */
  const g10 = await G(fr, '2026-12-12'), t10 = await C(fr, 'Trajet salle', '2026-12-12', '06:40'), s10 = await C(fr, 'Sport', '2026-12-12', '07:00');
  /* 13 décembre, 05:15 : la salle est en pause du 13 décembre au 20 janvier (ETUDE_INTENSIVE) -- le lundi 14 et le mardi
     15 n'ont plus de séance */
  const g14 = await G(fr, '2026-12-14'), g15 = await G(fr, '2026-12-15');
  ok(g10.includes('Trajet salle') && g10.includes('Sport') && /^Départ 06:40/.test(t10) && /^Palier 1 sur 4 : jusqu’au 14 déc\., la séance est facultative/.test(s10) && /Séance de référence : après l'échauffement, tes maximums/.test(s10),
     'samedi 12 : la salle à 07:00, la séance de référence, facultative au palier 1');
  ok(![...g14, ...g15].some(l => l === 'Sport' || l === 'Trajet salle'),
     'lundi 14 et mardi 15 : pas de salle (en pause jusqu\'au 20 janvier)');
  const f = await fr.evaluate(() => [window.__bcFacteurTours('2026-12-12'), window.__bcFacteurTours('2026-12-25'), window.__bcFacteurTours('2026-12-26')]);
  ok(f.join(' ') === '0.5 0.5 1', 'la moitié des tours du samedi 12 au vendredi 25, le programme entier dès le samedi 26 (' + f.join(' ') + ')');
  /* 8 décembre : la montée repart le mercredi 9 -- la semaine du jeudi 10 (celle du lundi 7) est la première : la semaine
     5 commence le lundi 4 janvier, et c'est la date que la Batcave calcule (« 04 janv., 08 févr., 15 mars »). Ce lundi
     tombe APRÈS le mois d'espagnol (fini le vendredi 1er janvier), et la tête « Retest d'abord » n'était écrite que dans
     la consigne « Sport » de ce mois : un défaut de la Batcave, trouvé par cette assertion et corrigé le soir même
     (consigneBlocHorsPalier la pose quelle que soit la période, RETEST_TEXTE). */
  ok(/^Retest d'abord/.test(await C(fr, 'Sport', '2027-01-04', '07:00')) && !/Retest/.test(await C(fr, 'Sport', '2026-12-28', '07:00')),
     'le premier retest : le lundi 4 janvier (semaine 5 de muscu, la semaine du samedi 12 étant la première), pas le 28 décembre');
  await ctx.close();
}

console.log('\n== 5) Le mois d\'espagnol, l\'e-commerce, l\'épreuve ==');
{
  const { ctx, page, fr } = await ouvrir('2026-12-02T08:00:00+01:00');
  const es = async iso => (await G(fr, iso)).filter(x => /^Español/.test(x)).length;
  const pr = async iso => (await G(fr, iso)).filter(x => /^Projets perso/.test(x)).length;
  /* 8 décembre, 23:45 : l'espagnol s'arrête le mardi 8 (repris au S2) -- ses blocs vont à la boutique dès le mercredi 9 */
  ok(await es('2026-12-02') > 0 && await es('2026-12-08') > 0 && await es('2026-12-09') === 0 && await es('2027-01-01') === 0, 'des blocs Español du mercredi 2 au mardi 8 décembre, plus aucun dès le mercredi 9');
  /* 9 décembre, 05:30 : malade -- le mercredi 9 n'a plus de grille : la boutique part du jeudi 10 */
  /* 13 décembre, 04:43 : du 13 décembre au 20 janvier, les blocs de projets vont à l'étude (etudeIntensive) -- le samedi 2
     janvier n'en a plus ; ils reviennent le samedi 23 */
  ok((await G(fr, '2026-12-09')).length === 0 && await pr('2026-12-10') > 0 && await es('2027-01-02') === 0 && await pr('2027-01-02') === 0 && await pr('2027-01-23') > 0, 'dès le jeudi 10, les projets (la boutique) -- le mercredi 9, malade, n\'a pas de grille ; le samedi 2 janvier, de l\'étude ; le samedi 23, les projets reviennent');
  const p = await fr.evaluate(() => window.__bcEpreuve().map(x => x.date));
  /* 8 décembre : la montée repart le mercredi 9 -- le dimanche 6 n'a pas eu lieu : l'épreuve part du départ de la montée
     (epreuveDimanches), le diagnostic le dimanche 13, puis les 20 et 27
     8 décembre, 23:45 : l'espagnol est en pause jusqu'au S2 -- plus aucun dimanche d'épreuve */
  ok(p.length === 0, 'plus d\'épreuve du dimanche : l\'espagnol est en pause jusqu\'au S2 (' + p.join(' ') + ')');
  await fr.evaluate(() => document.querySelector('.nav-btn[data-page="etudes"]').click());
  await page.waitForTimeout(300);
  const t = await fr.evaluate(() => document.body.innerText);
  ok(/L’espagnol est en pause du 9 décembre au S2 : ses blocs vont à la boutique\. Il reprend le 25 janvier, et l’épreuve du dimanche avec lui\./.test(t) && !/trois dimanches/.test(t), 'l\'onglet Études : « L\'espagnol est en pause du 9 décembre au S2 [...] Il reprend le 25 janvier »');
  await ctx.close();
  /* 15 décembre, 14:20 (« je veux pas de boutique jusque apres les exmanes que des revisoons je veux ») : du mardi 15 au
     dernier examen, les blocs de l'espagnol vont aux révisions -- l'onglet Études le dit à partir du 15 */
  {
    const { ctx, page, fr } = await ouvrir('2026-12-16T08:00:00+01:00');
    await fr.evaluate(() => document.querySelector('.nav-btn[data-page="etudes"]').click());
    await page.waitForTimeout(300);
    const t16 = await fr.evaluate(() => document.body.innerText);
    ok(/L’espagnol est en pause du 9 décembre au S2 : ses blocs vont aux révisions jusqu’au dernier examen \(le 20 janvier\), puis à la boutique\. Il reprend le 25 janvier, et l’épreuve du dimanche avec lui\./.test(t16),
       'le mercredi 16, l\'onglet Études : « ses blocs vont aux révisions jusqu\'au dernier examen (le 20 janvier), puis à la boutique »');
    await ctx.close();
  }
}

console.log('\n== 6) Les migrations ==');
{
  const habits = [{id:'core-photos-dim', label:'Photos — peau et corps', icon:'📸', jours:[0], cycleSemaines:4, ancre:'2026-11-29'},
                  {id:'core-brosse-dents', label:'Brosse à dents neuve', icon:'🪥', jours:[0], cycleSemaines:12, ancre:'2026-11-29'},
                  {id:'core-ongles', label:'Ongles — mains et pieds', icon:'💅', jours:[0], cycleSemaines:2, ancre:'2026-12-13'}];
  const graine = {'batcave-habits': habits, 'batcave-horizon': {debut:'2026-11-28', fin:'2027-06-06'},
                  'batcave-addictions': {snus:{start:'2026-11-08', record:9, log:[]}, masturbation:{start:'2026-10-31', record:32, log:[]}}};
  const { ctx, fr } = await ouvrir('2026-11-30T21:30:00+01:00', graine);
  const h = await lire(fr, 'batcave-habits'), a = id => (h.find(x => x.id === id) || {}).ancre;
  ok(a('core-photos-dim') === '2026-12-06' && a('core-brosse-dents') === '2026-12-06', 'les photos et la brosse à dents repartent du dimanche 6 décembre (ancre-dimanche-v7)');
  ok(a('core-ongles') === '2026-12-13', 'une date posée à la main ne bouge pas (13 décembre)');
  ok((await lire(fr, 'batcave-horizon') || {}).debut === '2026-12-02', 'l\'horizon enregistré au 28 novembre passe au mercredi 2 décembre');
  const sn = (await lire(fr, 'batcave-addictions') || {}).snus || {};
  ok(sn.start === '2026-12-01' && sn.record === 9, 'le snus : le compteur parti du 8 novembre (il en reprenait) repart du mardi 1er décembre, le record reste 9 (' + sn.start + ', ' + sn.record + ')');
  const ma = (await lire(fr, 'batcave-addictions') || {}).masturbation || {};
  ok(ma.start === '2026-12-01' && ma.record === 32, 'la masturbation aussi : le compteur repart du mardi 1er décembre, le record reste 32 (' + ma.start + ', ' + ma.record + ')');
  ok(await lire(fr, 'batcave-snus-arret-v5') === true && await lire(fr, 'batcave-ancre-dimanche-v7') === true && await lire(fr, 'batcave-masturbation-arret-v1') === true, 'les trois migrations posent leur drapeau');
  ok(Number(await lire(fr, 'batcave-schema')) === 75, 'le schéma passe à 75');
  await fr.evaluate(() => document.querySelector('.nav-btn[data-page="addictions"]').click());
  await new Promise(r => setTimeout(r, 300));
  const cartes = await fr.evaluate(() => document.getElementById('addiction-grid').innerText.replace(/\s+/g, ' '));
  ok(/Une envie dure environ cinq minutes : un grand verre d'eau froide, un chewing-gum sans sucre/.test(cartes) && /Une envie : tu te lèves et tu sors de la pièce/.test(cartes) && /Le téléphone ne va ni au lit ni aux toilettes/.test(cartes),
     'les cartes du snus et de la masturbation disent quoi faire quand l\'envie arrive');
  await ctx.close();
}
{
  const { ctx, fr } = await ouvrir('2026-12-04T09:00:00+01:00', {'batcave-addictions': {snus:{start:'2026-12-03', record:9, log:[{date:'2026-12-03'}]}, masturbation:{start:'2026-12-02', record:0, log:[{date:'2026-12-02'}]}}});
  const ad = await lire(fr, 'batcave-addictions') || {};
  ok((ad.snus || {}).start === '2026-12-03' && (ad.masturbation || {}).start === '2026-12-02', 'un écart noté après le 1er décembre ne bouge pas (snus le 3, masturbation le 2)');
  await ctx.close();
}
{
  /* une horloge du 20 novembre (les tests de novembre), un départ du 10 (après celui de la v4) : la v5 attend */
  const { ctx, fr } = await ouvrir('2026-11-20T09:00:00+01:00', {'batcave-addictions': {snus:{start:'2026-11-10', record:3, log:[]}}});
  ok(((await lire(fr, 'batcave-addictions') || {}).snus || {}).start === '2026-11-10' && await lire(fr, 'batcave-snus-arret-v5') === 'attente',
     'une horloge d\'avant le 30 novembre n\'y touche pas (le drapeau attend)');
  await ctx.close();
}

console.log('\n== 7) Le rattrapage, du jeudi 17 au dimanche 27 décembre ==');
{
  const { ctx, fr } = await ouvrir('2026-12-02T08:00:00+01:00');
  const r = await fr.evaluate(() => {
    const out = {};
    ['2026-12-02', '2026-12-05', '2026-12-08', '2026-12-09', '2026-12-10', '2026-12-11', '2026-12-12', '2026-12-13', '2026-12-14', '2026-12-15', '2026-12-16', '2026-12-17', '2026-12-18', '2026-12-19', '2026-12-20', '2026-12-21', '2026-12-22', '2026-12-23', '2026-12-24', '2026-12-25', '2026-12-26', '2026-12-27', '2026-12-28', '2026-12-29', '2026-12-30', '2026-12-31', '2027-01-01', '2027-01-02', '2027-01-12', '2027-01-13', '2027-01-14', '2027-01-15', '2027-01-16', '2027-01-17'].forEach(iso => {
      const d = new Date(iso + 'T12:00:00'), g = window.__bcGrille(window.__bcCle(d.getDay()), iso);
      out[iso] = g.map(b => window.__bcConsigne(b[1], d.getDay(), iso, b[0]) || '').join(' ');
    });
    return out;
  });
  /* 1er décembre, le crescendo : le plan ne remplit que le plancher les douze premiers jours -- quatre jours de plus.
     4 décembre : il repart le samedi 5 (rien du 2 au 4), 25 jours, et finit toujours le mardi 29
     8 décembre : la montée repart le mercredi 9 -- le rattrapage aussi (rien du 2 au 8, ni le samedi 5, l'ancien départ) :
     24 jours, le mardi 29 n'est plus que le jour 21, le dernier jour est le vendredi 1er janvier, plus rien le samedi 2 */
  /* 9 décembre, le sprint : 16 jours, du mercredi 9 au jeudi 24 au matin (avant l'avion) ; le 25, au Luxembourg, plus rien */
  /* 9 décembre, 05:30 : malade -- 15 jours, du jeudi 10 au jeudi 24 au matin ; le mercredi 9, sans grille, ne porte rien */
  /* 11 décembre : encore malade -- 15 jours, du samedi 12 au samedi 26 vers 07:00, au Luxembourg ; le jeudi 10 ne porte plus
     rien, le vendredi 11, sans grille, non plus */
  /* 13 décembre, 03:46 : rien de fait le samedi 12 -- 14 jours, du dimanche 13 au samedi 26 (vers 19:15), au Luxembourg ;
     le samedi 12 ne porte plus rien
     13 décembre, 07:20 : B, 1 h 15 par tema -- 12 jours, du dimanche 13 au jeudi 24 (08:50), avant l'avion ; le vendredi 25
     et le samedi 26, au Luxembourg, plus rien
     13 décembre, 22:30 (levé à 15:45, « on commence tout demain ») : 12 jours, du lundi 14 au vendredi 25 (11:45), au
     Luxembourg ; le dimanche 13 (le ménage, le batch) ne porte plus rien, le samedi 26 et le dimanche 27 non plus
     14 décembre, 10:01 (« tu as pas compté doccu ») : Documentación entre au plan, au bout -- 14 jours, du lundi 14 au
     dimanche 27 (Documentación 8, vers 14:45), au Luxembourg ; le lundi 28, plus rien
     14 décembre, vers 18:05 (nuit blanche, « je suis ko ») : le lundi 14 sort du plan -- 14 jours, du mardi 15 au lundi 28
     (Documentación 8, vers 11:00), au Luxembourg ; le mardi 29, plus rien
     15 décembre, 13:03 (« J'ai de la fièvre ») et 13:20 (« avant le 26 max ») : le mardi 15, malade, sans grille ; 1 h par
     tema -- 11 jours, du mercredi 16 au samedi 26 (Documentación 8, jusqu'à 10:20), au Luxembourg ; le dimanche 27, plus
     rien (la révision commence le samedi 26 à 11:20)
     15 décembre, 14:20 (« dans le détail », « pas de boutique jusque apres les exmanes ») : 1 h 30 par tema -- 15 jours,
     du mercredi 16 au mercredi 30 (Documentación 8, jusqu'à 18:40), au Luxembourg ; du jeudi 31 au samedi 2, plus rien
     (la révision commence le jeudi 31 à 10:00, à la maison)
     15 décembre, 15:41 (« non pas le 30 cest trop tard ») : l'ordre des examens -- 13 jours en décembre, du mercredi 16 au
     lundi 28 (Anatomía 15 le lundi 21, Biología 14 le lundi 28, jusqu'à 13:30), au Luxembourg ; du mardi 29 au mardi 12
     janvier, plus rien (la révision commence le lundi 28 à 14:00) ; Documentación et Antropología, 4 jours en janvier, du
     mercredi 13 au soir (après l'examen de Biología) au samedi 16 ; le dimanche 17, plus rien
     15 décembre, 16:59 (« 25 cartes par tema cest pas assez ») : 1 h 45 par tema et 40 cartes -- 16 jours en décembre, du
     mercredi 16 au jeudi 31, le jour du retour (Anatomía 15 le mercredi 23, Epidemiología 21 le lundi 28, Biología 14 le
     jeudi 31, jusqu'à 18:45) ; du vendredi 1er au mardi 12 janvier, plus rien (la révision commence le vendredi 1er à
     08:20) ; janvier ne bouge pas : du mercredi 13 au soir au samedi 16
     16 décembre, 15:40 (le rythme réel : une minute par diapo, les cartes prêtes ; « tu penses pas que cest mieux que je
     finisse tout les cours le plus vite possible », « le 28 et le 29 decembre je suis en famille je révise pas ») : le
     mercredi 16, écrit à la main, ne porte plus rien -- 11 jours, du jeudi 17 (Anatomía 2.1 II à 06:00) au dimanche 27, au
     Luxembourg : Anatomía 15 le samedi 19 (Epidemiología 1 le soir), Epidemiología 21 le mardi 22 (Biología 1 ensuite),
     Biología 14 le mercredi 23 (Documentación 1 le soir), Documentación 8 le vendredi 25, Antropología 1 à 10 le samedi 26
     et le dimanche 27 (fini vers 10:33 ; la révision commence vers 11:20) ; le lundi 28 et le mardi 29, en famille, plus
     rien ; plus rien en janvier non plus : tout est lu en décembre
     17 décembre, 13:29 (« hier j'ai dormi à 22 h et je viens juste de me réveiller ») puis 13:55 (« J'ai annulé mon voyage
     au Luxembourg [...] Je reste à Alicante ») : levé à 13:30, le jeudi 17 commence à 13:00 -- 11 jours, du jeudi 17
     (Anatomía 1.2 à 13:50, le 2.1 et le 2.2 le soir) au dimanche 27, à Alicante : jusqu'à Anatomía 6.1 le vendredi 18,
     jusqu'à Anatomía 11 le samedi 19 (le 12.1 commence le soir), Anatomía 15 le dimanche 20 (Epidemiología 1 à 3
     l'après-midi), Epidemiología 21 le mercredi 23 (Biología 1 ensuite), Biología 14 le jeudi 24 (Documentación 1
     ensuite), Documentación 8 le vendredi 25 (Antropología 1 ensuite), Antropología 2 à 9 le samedi 26 (le 10 commence le
     soir), Antropología 10 fini le dimanche 27 vers 09:40 ; le lundi 28 et le mardi 29, des journées d'étude à Alicante,
     sans rattrapage : la révision ; plus rien en janvier non plus */
  ok(!/Rattrapage, jour/.test(['2026-12-02', '2026-12-05', '2026-12-08', '2026-12-09', '2026-12-10', '2026-12-11', '2026-12-12', '2026-12-13', '2026-12-14', '2026-12-15', '2026-12-16'].map(i => r[i]).join(' ')) && !/📚/.test(r['2026-12-16']) && /Rattrapage, jour 1 sur 11/.test(r['2026-12-17']) && /📚 Anatomía 1\.2 — /.test(r['2026-12-17']) && /📚 Anatomía 2\.1 I · Anatomía 2\.1 II · Anatomía 2\.2 — /.test(r['2026-12-17']) && /Rattrapage, jour 2 sur 11/.test(r['2026-12-18']) && /📚 Anatomía 6\.1 — /.test(r['2026-12-18']) && /Rattrapage, jour 3 sur 11/.test(r['2026-12-19']) && /📚 Anatomía 10\.1 \(fin\) · Anatomía 10\.2 · Anatomía 11 — /.test(r['2026-12-19']) && /📚 Anatomía 12\.1 — /.test(r['2026-12-19']) && !/Epidemiología \d/.test(r['2026-12-19']) && /Rattrapage, jour 4 sur 11/.test(r['2026-12-20']) && /📚 Anatomía 14 · Anatomía 15 — /.test(r['2026-12-20']) && /📚 Epidemiología 1 · /.test(r['2026-12-20']) && /Rattrapage, jour 5 sur 11/.test(r['2026-12-21']) && !/Biología \d/.test(r['2026-12-21']) && /Rattrapage, jour 6 sur 11/.test(r['2026-12-22']) && /Epidemiología 20 — /.test(r['2026-12-22']) && !/Biología \d/.test(r['2026-12-22']) && /Rattrapage, jour 7 sur 11/.test(r['2026-12-23']) && /📚 Epidemiología 21 \(fin\) · Biología 1 — /.test(r['2026-12-23']) && /Rattrapage, jour 8 sur 11/.test(r['2026-12-24']) && /Biología 14 · Documentación 1/.test(r['2026-12-24']) && /Rattrapage, jour 9 sur 11/.test(r['2026-12-25']) && /📚 Documentación 8 · Antropología 1 — /.test(r['2026-12-25']) && /Rattrapage, jour 10 sur 11/.test(r['2026-12-26']) && /📚 Antropología 2 · /.test(r['2026-12-26']) && /📚 Antropología 10 — /.test(r['2026-12-26']) && /Rattrapage, jour 11 sur 11/.test(r['2026-12-27']) && /Antropología 10 \(fin\)/.test(r['2026-12-27']) && !/Rattrapage|📚/.test(['2026-12-28', '2026-12-29', '2026-12-30', '2026-12-31', '2027-01-01', '2027-01-02', '2027-01-12', '2027-01-13', '2027-01-14', '2027-01-15', '2027-01-16', '2027-01-17'].map(i => r[i]).join(' ')),
     'rien du 2 au 16 (le mercredi 9, le vendredi 11 et le mardi 15, malade, sans grille ; le samedi 12, rien de fait ; le dimanche 13, levé à 15:45 ; le lundi 14, nuit blanche ; le mercredi 16, écrit à la main), jour 1 sur 11 le jeudi 17 (Anatomía 1.2 à 13:50, le 2.1 et le 2.2 le soir), jour 2 le vendredi 18 (jusqu\'à Anatomía 6.1), jour 3 le samedi 19 (jusqu\'à Anatomía 11, le 12.1 le soir), jour 4 le dimanche 20 (Anatomía finie, Epidemiología commence l\'après-midi), jour 5 le lundi 21 et jour 6 le mardi 22 (toujours Epidemiología), jour 7 le mercredi 23 (Epidemiología finie, Biología commence), jour 8 le jeudi 24 (Biología finie, Documentación commence), jour 9 le vendredi 25 (Documentación finie, Antropología commence le soir), jour 10 le samedi 26, jour 11 sur 11 le dimanche 27 (Antropología 10) ; plus rien le lundi 28 et le mardi 29 (des journées de révision, à Alicante), ni après : plus rien en janvier, tout est lu en décembre');
  await ctx.close();
}

await browser.close();
console.log(errs ? '\nÉCHEC : ' + errs + ' erreur(s)' : '\nTOUT EST VERT');
process.exit(errs ? 1 : 0);
