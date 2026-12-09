/* 1er décembre au soir, ses mots : « j'ai trop d'habitudes à développer et je peux pas tout faire du jour au lendemain […]
   j'avais ces habitudes de révision et de bosser auparavant mais j'ai tout perdu. donc je veux y aller crescendo sans pour
   autant gaspiller de temps », puis « je dois absolument me lock in […] je veux maximiser le temps que je passe à bosser,
   sur l'école et sur mon espagnol ».
   Le crescendo : le jour 1 ne bouge pas (mercredi 2 décembre), la grille non plus ; un PLANCHER monte tous les quatre jours
   (40 %, 60 %, 80 % de la cible d'école et d'espagnol), puis la grille entière le lundi 14. Le plancher se fait dans les
   premiers blocs ; au-delà, c'est du bonus. Les cases de « Ma journée » montent de même.
   1. Les paliers et leurs dates ; rien avant le jour 1, rien après le dimanche 13.
   2. La cible du jour suit (le tableau de bord, le plan du jour, la ligne de la semaine).
   3. Les cases : 8 au palier 1, les autres dans « Plus tard » (cochables, jamais comptées).
   4. Le plancher d'étude, bloc par bloc : il vaut la cible, et la consigne du premier bloc dit où il s'arrête.
   5. Les consignes : le plancher puis le bonus (étude, espagnol, clôture du cours) ; le sport facultatif au palier 1.
   6. Le rattrapage : 28 jours, 70 temas le mardi 29 décembre ; une échéance du jour même ne se reporte pas.
   7. Les blocs manqués et les objectifs de temps suivent le plancher, pas la grille entière.
   8. Le lundi 14 : la grille entière, toutes les cases, plus de ligne de palier.
   4 décembre, 02:15, ses mots : « on va commencer tout samedi, donc on va faire en sorte de commencer les habitudes le
   samedi ». Rien de noté les 2, 3 et 4. Le jour 1 reste le mercredi 2 (verrouillé) ; la MONTÉE repart le samedi 5, trois
   jours par palier (5-7, 8-10, 11-13), la grille entière toujours le lundi 14. Du 2 au 4, les jours ne doivent rien
   (« palier 0 ») : ni cible, ni bloc manqué, ni absence, ni retard ; leurs blocs le disent. Le rattrapage part du samedi :
   25 jours, 70 temas le mardi 29.
   8 décembre : la montée repart le mercredi 9 -- ses mots : « on commence tout demain ». Rien de noté du 2 au 8. Le jour 1
   reste le mercredi 2 (verrouillé) ; trois jours par palier (9-11, 12-14, 15-17), la grille entière le vendredi 18. Du 2
   au 8, les jours ne doivent rien (« palier 0 »). Le rattrapage part du mercredi 9 : 24 jours, 70 temas le vendredi
   1er janvier. Chaque scénario se lit au jour qui garde son sens : la veille est le mardi 8 (férié), le premier jour des
   paliers 1, 2 et 3 le mercredi 9, le samedi 12 et le mardi 15, le premier jour à la grille entière le vendredi 18. Le
   mercredi 9 suit une nuit blanche : ni tatami ni sieste ce jour-là, le premier JJB est le vendredi 11.
   9 décembre, 00:35, le sprint du rattrapage (« je rentre au luxembourg le 24 décembre et je veux avoir fini avant », puis
   « ok on fais les 4 alors ») : toute l'étude compte dès le mercredi 9 (plus de plancher ni de bonus : la montée ne règle
   plus que les habitudes et la salle), 1 h 15 par tema, les soirées au rattrapage jusqu'au 23, pas de JJB du 10 décembre
   au 3 janvier (le premier tatami le lundi 4 janvier). Le rattrapage : 16 jours, 70 temas le jeudi 24 au matin. */
import { chromium } from 'playwright';
import fs from 'fs';
const URL = 'http://127.0.0.1:8199/host.html';
let errs = 0;
const ok = (c, m) => { if(c) console.log('  ok   ' + m); else { errs++; console.log('  FAIL ' + m); } };
const browser = await chromium.launch();
async function ouvrir(quand, graine){
  const ctx = await browser.newContext({ viewport:{width:1440, height:900}, timezoneId:'Europe/Madrid', locale:'fr-FR' });
  await ctx.addInitScript(() => { window.claude = undefined; });
  if(graine) await ctx.addInitScript(x => { Object.keys(x).forEach(k => localStorage.setItem(k, JSON.stringify(x[k]))); }, graine);
  const page = await ctx.newPage();
  page.on('pageerror', e => { errs++; console.log('  PAGEERROR: ' + e.message); });
  await page.clock.install({ time: new Date(quand) });
  await page.goto(URL, {timeout:20000}).catch(() => {});
  await page.frameLocator('#f').locator('#dash-plan').waitFor({ state:'attached', timeout:20000 });
  const fr = page.frames().find(x => x.url().includes('batcave.html'));
  await fr.waitForFunction(() => window.__bcInitFini === true, null, {timeout:20000});
  await fr.evaluate(() => { document.querySelectorAll('.overlay').forEach(o => o.hidden = true); });
  await page.waitForTimeout(300);
  return { ctx, page, fr };
}
const aller = async (fr, page, p) => { await fr.evaluate(x => document.querySelector('.nav-btn[data-page="' + x + '"]').click(), p); await page.waitForTimeout(250); };
const texte = (fr, id) => fr.evaluate(x => { const e = document.getElementById(x); return e ? e.innerText.replace(/\s+/g, ' ') : null; }, id);
const C = (fr, label, iso, heure) => fr.evaluate(([l, i, h]) => window.__bcConsigne(l, new Date(i + 'T12:00:00').getDay(), i, h), [label, iso, heure]);
const cible = (fr, iso) => fr.evaluate(i => window.__bcCibleJour(window.__bcCle(new Date(i + 'T12:00:00').getDay()), i), iso);
const DONNEES = process.env.DONNEES && fs.existsSync(process.env.DONNEES) ? JSON.parse(fs.readFileSync(process.env.DONNEES, 'utf8')) : null;

/* 8 décembre : la montée repart le mercredi 9 -- les paliers glissent de quatre jours (9-11, 12-14, 15-17), rien n'est dû
   du 2 au 8, la grille entière revient le vendredi 18 ; le tableau de bord se lit le mercredi 9 à 05:25. */
console.log('\n== 1) Les paliers : trois jours chacun, du mercredi 9 au jeudi 17 ; rien de dû du 2 au 8 ==');
{
  const { ctx, fr } = await ouvrir('2026-12-09T05:25:00+01:00', DONNEES);
  const p = await fr.evaluate(() => ['2026-12-01', '2026-12-02', '2026-12-08', '2026-12-09', '2026-12-11', '2026-12-12', '2026-12-14', '2026-12-15', '2026-12-17', '2026-12-18', '2027-02-01'].map(i => { const x = window.__bcPalier(i); return x ? [x.n, x.sur, x.part, x.du, x.au].join(' ') : 'aucun'; }));
  ok(p[0] === 'aucun', 'le mardi 1er, avant le jour 1 : aucun palier (' + p[0] + ')');
  ok(p[1] === '0 4 0 2026-12-02 2026-12-08' && p[2] === p[1], 'du mercredi 2 (le jour 1, qui ne bouge pas) au mardi 8 : avant le palier 1, part 0 (' + p[1] + ')');
  ok(p[3] === '1 4 0.4 2026-12-09 2026-12-11' && p[4] === p[3], 'du mercredi 9 au vendredi 11 : palier 1 sur 4, 40 % (' + p[3] + ')');
  ok(p[5] === '2 4 0.6 2026-12-12 2026-12-14' && p[6] === p[5], 'du samedi 12 au lundi 14 : palier 2, 60 % (' + p[5] + ')');
  ok(p[7] === '3 4 0.8 2026-12-15 2026-12-17' && p[8] === p[7], 'du mardi 15 au jeudi 17 : palier 3, 80 % (' + p[7] + ')');
  ok(p[9] === 'aucun' && p[10] === 'aucun', 'le vendredi 18 et après : la grille entière, plus de palier');
  ok(await fr.evaluate(() => window.__bcDebutCrescendo()) === '2026-12-09', 'la montée part du mercredi 9 décembre');

  console.log('\n== 2) La cible du jour suit le palier ==');
  /* 8 décembre : la montée repart le mercredi 9 -- le mercredi 16 est maintenant au palier 3, et aucun mercredi de cours
     n'est à la grille entière avant les vacances (le 23). La grille entière se lit donc le mardi 22 (5 h 31 d'école,
     50 min d'espagnol), la référence du mardi 15 ; celle du mercredi (4 h 31, 50 min ; le 9, 3 h 36 : l'heure de 13:00 est au batch) se lit par ses deux paliers, 40 %
     le 9 et 80 % le 16 -- à eux deux ils ne laissent passer que 271 et 50. */
  const c3 = await cible(fr, '2026-12-03'), c8 = await cible(fr, '2026-12-08'), c9 = await cible(fr, '2026-12-09'), c12 = await cible(fr, '2026-12-12'), c15 = await cible(fr, '2026-12-15'), c16 = await cible(fr, '2026-12-16'), c22 = await cible(fr, '2026-12-22');
  /* 8 décembre, 23:45 : l'espagnol s'arrête le mardi 8 (repris au S2, le 25 janvier) -- plus une minute d'espagnol due dès le
     mercredi 9 ; l'école ne bouge pas */
  ok(c22.rev === 331 && c22.es === 0, 'un mardi à la grille entière (le 22) : 5 h 31 d\'école, plus d\'espagnol (' + c22.rev + ' · ' + c22.es + ')');
  ok(c3.rev === 0 && c3.es === 0 && c8.rev === 0 && c8.es === 0, 'le jeudi 3 et le mardi 8, avant le palier 1 : rien n\'est dû (' + c3.rev + ' · ' + c3.es + ', ' + c8.rev + ' · ' + c8.es + ')');
  /* 9 décembre, le sprint : toute l'étude compte dès le 9 -- la cible d'école est la grille entière, chaque jour */
  /* 9 décembre, 02:00 : le batch de 12:20 déborde -- l'heure d'« Approfondir » (13:00) sort de la grille du 9 (GRILLES_DATEES) et
     passe au jeudi 10, 07:00 : 271 - 55 = 216 */
  ok(c9.rev === 216 && c9.es === 0, 'le mercredi 9 : toute l\'étude compte, 3 h 36 d\'école (l\'heure de 13:00 est au batch) (' + c9.rev + ' · ' + c9.es + ')');
  ok(c12.rev === 369 && c12.es === 0, 'le samedi 12 : 6 h 09, la soirée du rattrapage comprise (' + c12.rev + ' · ' + c12.es + ')');
  ok(c15.rev === 331 && c15.es === 0, 'le mardi 15 : 5 h 31, la grille entière (le soir, le batch) (' + c15.rev + ' · ' + c15.es + ')');
  ok(c16.rev === 395 && c16.es === 0, 'le mercredi 16 : 6 h 35, la matinée du club comprise (pas de JJB) (' + c16.rev + ' · ' + c16.es + ')');
  const plan = await texte(fr, 'dash-plan');
  ok(/Palier 1 sur 4 — aujourd’hui, toute ton étude compte : 3 h 36 au minuteur \(le rattrapage finit le jeudi 24 au matin, avant l’avion\)\. Les habitudes montent pas à pas/.test(plan) && !/plancher|bonus/.test(plan), 'le plan du jour dit le palier et que toute l\'étude compte (' + (plan || '').slice(0, 90) + '…)');
  ok(/jusqu’au 11 déc\./.test(plan), 'et jusqu\'à quand');
  ok(/Révision — 0 sur 3 h 36 — il reste 3 h 36/.test(plan) && !/1 h 48/.test(plan), 'la révision du jour se compte sur la grille entière : 3 h 36');
  ok(/Ma journée : 8 cases pas encore cochées/.test(plan), 'huit cases');
  ok(!/Absence/.test(plan), 'aucune « absence » pour les jours du 2 au 8 : ils ne devaient rien');
  const sem = await texte(fr, 'dash-semaine');
  ok(/Palier 1 sur 4 jusqu'au 11 déc\. : l'étude en entier \(le rattrapage finit le 24 au matin\), le reste à 40 %/.test(sem), 'la ligne de la semaine le dit aussi (' + (sem || '').slice(0, 70) + '…)');

  console.log('\n== 3) Les cases de « Ma journée » montent par paliers ==');
  /* 8 décembre : la montée repart le mercredi 9 -- la veille est le mardi 8, le palier 1 s'ouvre le mercredi 9, le palier 2
     le samedi 12, le palier 3 le mardi 15, toutes les cases le vendredi 18. Le dimanche de la pesée et des photos du
     départ reste le 6 (les photos reviennent toutes les quatre semaines) : il tombe avant le palier 1, dont il montre les
     cases. Le premier dimanche de la montée, le 13, est déjà au palier 2 : les draps et le ménage y sont. */
  const cases = await fr.evaluate(() => { const f = (i, g) => g(new Date(i + 'T12:00:00').getDay(), i).map(h => h.label); const o = {};
    ['2026-12-01', '2026-12-04', '2026-12-06', '2026-12-08', '2026-12-09', '2026-12-12', '2026-12-13', '2026-12-15', '2026-12-18'].forEach(i => { o[i] = {ouvertes: f(i, window.__bcCasesDuJour), attente: f(i, window.__bcCasesAttente)}; }); return o; });
  const a9 = cases['2026-12-09'];
  ok(a9.ouvertes.length === 8 && ['Fajr', 'Dhuhr', 'Asr', 'Maghrib', 'Isha', 'Sadaqah du jour', 'Téléphone hors de la chambre'].every(l => a9.ouvertes.includes(l)) && a9.ouvertes.some(l => /Lumière du matin/.test(l)),
     'palier 1 : ses prières, la sadaqah, le téléphone hors de la chambre, la lumière du matin (' + a9.ouvertes.length + ')');
  /* 8 décembre, 23:45 : les cases d'espagnol (lecture, formules, conversation) sont en pause jusqu'au S2 (ES_PAUSE) : ni
     ouvertes, ni en attente */
  const ES_CASES = ['30 min en espagnol avec un natif', 'Les dix formules du jour', '20 pages lues en espagnol'];
  ok(a9.attente.length >= 8 && a9.attente.includes('Lit fait') && !ES_CASES.some(l => a9.attente.includes(l) || a9.ouvertes.includes(l)), 'les autres attendent ; l\'espagnol, en pause, n\'y est pas (' + a9.attente.length + ')');
  ok(cases['2026-12-01'].attente.length === 0, 'avant le jour 1, rien n\'attend');
  ok([cases['2026-12-04'], cases['2026-12-08']].every(a => a.ouvertes.includes('Fajr') && a.ouvertes.includes('Téléphone hors de la chambre') && a.attente.includes('Lit fait')), 'le vendredi 4 comme le mardi 8, avant le palier 1 : les cases du palier 1 (ses prières restent là), le reste attend');
  const a6 = cases['2026-12-06'], a13 = cases['2026-12-13'];
  ok(a6.ouvertes.includes('Pesée, à jeun') && a6.ouvertes.some(l => /^Photos/.test(l)) && a6.attente.includes('Draps et taies d’oreiller changés') && a6.attente.includes('Ménage du dimanche'),
     'le dimanche 6, avant le palier 1 : la pesée et les photos du départ sont là (deux mesures) ; les draps et le ménage attendent le palier 2');
  ok(a13.ouvertes.includes('Pesée, à jeun') && ['Draps et taies d’oreiller changés', 'Ménage du dimanche'].every(l => a13.ouvertes.includes(l) && !a13.attente.includes(l)),
     'le dimanche 13, palier 2 : la pesée, et cette fois les draps et le ménage');
  const a12 = cases['2026-12-12'];
  /* « Vaisselle » est une case à lui (elle n'existe que dans ses données) : palier 2 par son nom */
  ok(['Lit fait', 'Créatine — 5 g', 'Nouvelles à la famille'].concat(DONNEES ? ['Vaisselle'] : []).every(l => a12.ouvertes.includes(l)), 'palier 2, le samedi 12 : le lit, la vaisselle, la créatine, la famille');
  ok(!ES_CASES.some(l => a12.ouvertes.includes(l) || a12.attente.includes(l)) && a12.attente.includes('Étirements faits'), 'les étirements attendent encore ; l\'espagnol est en pause');
  const a15 = cases['2026-12-15'];
  ok(a15.ouvertes.includes('Étirements faits') && !ES_CASES.some(l => a15.ouvertes.includes(l) || a15.attente.includes(l)), 'palier 3, le mardi 15 : les étirements ; pas les cases d\'espagnol (en pause jusqu\'au S2)');
  /* le samedi 12 n'est plus qu'au palier 2 : le shampoing (palier 3) y attend encore, il s'ouvre le mardi 15 ; le coiffeur
     (un soin rare, palier 1) tombe ce samedi et n'attend pas */
  ok(a15.ouvertes.includes('Shampoing') && a12.attente.includes('Shampoing') && a12.ouvertes.includes('Coupe de cheveux') && !a12.attente.includes('Coupe de cheveux'), 'le mardi 15 : le shampoing (le samedi 12, il attend encore) ; le coiffeur du samedi 12 n\'attend pas');
  ok(cases['2026-12-18'].attente.length === 0 && cases['2026-12-18'].ouvertes.length >= 14 && !ES_CASES.some(l => cases['2026-12-18'].ouvertes.includes(l)), 'le vendredi 18 : toutes les cases (' + cases['2026-12-18'].ouvertes.length + '), sauf l\'espagnol en pause ; rien n\'attend');
  await ctx.close();
}
{
  const { ctx, page, fr } = await ouvrir('2026-12-09T05:25:00+01:00', DONNEES);
  await aller(fr, page, 'journee');
  const attendues = await fr.evaluate(() => window.__bcCasesAttente(3, '2026-12-09').length);
  const pt = await fr.evaluate(() => { const d = document.getElementById('mj-plus-tard'); return d ? {n: d.querySelectorAll('input[data-mj-hab]').length, sommaire: d.querySelector('summary').textContent, ouvert: d.open, texte: d.textContent.replace(/\s+/g, ' ')} : null; });
  ok(pt && pt.n === attendues && pt.n >= 8 && new RegExp('Plus tard : ' + attendues + ' cases qui attendent leur palier').test(pt.sommaire) && pt.ouvert === false, '« Ma journée » : les cases en attente repliées sous « Plus tard » (' + (pt ? pt.sommaire : 'absent') + ')');
  /* 8 décembre : la montée repart le mercredi 9 -- le palier 2 dès le 12, le palier 3 dès le 15, puis les crans le 18
     et le 21 */
  /* 8 décembre, 23:45 : la lecture en espagnol est en pause -- la case qui se mesure, ici, ce sont les étirements */
  ok(pt && /Lit fait palier 2, dès le 12 déc\./.test(pt.texte) && /Étirements — 2 min palier 3, dès le 15 déc\. · ensuite 5 min dès le 18 déc\./.test(pt.texte) && !/espagnol/.test(pt.texte), 'chacune dit son palier et sa date ; une case qui se mesure s\'annonce à sa première dose (5 décembre)');
  const avant = await fr.evaluate(() => document.querySelectorAll('#mj-cases input[data-mj-hab], #mj-routine input[data-mj-hab]').length);
  ok(avant === 8, 'huit cases à cocher dans les deux listes du jour (' + avant + ')');
  /* une case en attente reste cochable, et ne compte pas */
  await fr.evaluate(() => { const d = document.getElementById('mj-plus-tard'); d.open = true; const cb = [...d.querySelectorAll('input[data-mj-hab]')].find(x => /Lit fait/.test(x.closest('li').textContent)); cb.click(); });
  await page.waitForTimeout(300);
  const apres = await fr.evaluate(() => { const d = document.getElementById('mj-plus-tard'); const li = [...d.querySelectorAll('li')].find(x => /Lit fait/.test(x.textContent)); return {coche: li.querySelector('input').checked, compte: (document.getElementById('mj-cases-compte') || {}).textContent}; });
  ok(apres.coche === true && /^0 \/ /.test(apres.compte || ''), 'le lit coché en avance reste coché, et le compte du jour ne bouge pas (' + apres.compte + ')');
  await aller(fr, page, 'dashboard');
  const plan = await texte(fr, 'dash-plan');
  ok(/Ma journée : 8 cases pas encore cochées/.test(plan), 'le plan du jour compte toujours les huit du palier');

  console.log('\n== 4) Le plancher d\'étude, bloc par bloc ==');
  /* 8 décembre : la montée repart le mercredi 9 -- aucun plancher du 2 au 8 ; les neuf jours de la montée vont du mercredi 9
     au jeudi 17. Le premier jour de chaque palier : le mercredi 9 (1 h 48 : deux blocs d'une heure, qui comptent 50 min
     chacun au minuteur, puis huit minutes du troisième, arrondies au quart d'heure -- 08:35), le samedi 12 (3 h 14 : les
     deux blocs du matin en donnent 3 h 06, les huit minutes qui manquent tombent dans le bloc de 16:00, jusqu'à 16:15),
     le mardi 15 (4 h 25, jusqu'à 13:35). */
  const pl = await fr.evaluate(() => { const o = {}; ['2026-12-02', '2026-12-08', '2026-12-09', '2026-12-10', '2026-12-11', '2026-12-12', '2026-12-13', '2026-12-14', '2026-12-15', '2026-12-16', '2026-12-17'].forEach(i => {
    const hm = m => String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0');
    const b = window.__bcPlancherEtude(i), dow = new Date(i + 'T12:00:00').getDay(), c = window.__bcCibleJour(window.__bcCle(dow), i);
    const dernier = b.filter(x => x.finPlancher > x.debut).pop(), premier = b[0];
    o[i] = {somme: b.reduce((a, x) => a + x.plancher, 0), cible: c.rev, fin: dernier ? hm(dernier.finPlancher) : null, bouts: b.filter(x => x.finPlancher > x.debut && x.finPlancher < x.fin).map(x => [x.finPlancher - x.debut, x.fin - x.finPlancher]),
            premier: premier ? window.__bcConsigne(premier.label, dow, i, hm(premier.debut)) : ''}; }); return o; });
  ok(pl['2026-12-02'].somme === 0 && pl['2026-12-02'].cible === 0 && pl['2026-12-08'].somme === 0 && pl['2026-12-08'].fin === null, 'du 2 au 8, aucun plancher : rien n\'est dû');
  const jours = Object.keys(pl).filter(i => i >= '2026-12-09');
  ok(jours.every(i => pl[i].somme >= pl[i].cible && pl[i].somme <= pl[i].cible + 45), 'chaque jour de la montée, le plancher couvre la cible sans la dépasser de plus d\'un bloc (' + jours.map(i => i.slice(8) + ':' + pl[i].somme + '/' + pl[i].cible).join(' ') + ')');
  ok(jours.every(i => pl[i].bouts.every(x => x[0] >= 15 && x[1] >= 15)), 'aucun bout de bloc de moins d\'un quart d\'heure, ni côté plancher ni côté bonus');
  /* 9 décembre, le sprint : le plancher, c'est toute l'étude du jour -- il va jusqu'au dernier bloc d'étude (la soirée du
     rattrapage, 20:45 ; le mardi, le soir du batch : 19:10) */
  ok(pl['2026-12-09'].fin === '20:45' && pl['2026-12-12'].fin === '20:45' && pl['2026-12-15'].fin === '19:10', 'toute l\'étude compte : jusqu\'à 20:45 le mercredi 9 et le samedi 12, 19:10 le mardi 15 (' + pl['2026-12-09'].fin + ' · ' + pl['2026-12-12'].fin + ' · ' + pl['2026-12-15'].fin + ')');
  ok(jours.every(i => /Rattrapage, jour \d+ sur 16 : \d+ temas? finis? aujourd’hui, [^.]* au minuteur\. Tous tes blocs d’étude comptent : le rattrapage finit le jeudi 24 décembre, avant le Luxembourg\./.test(pl[i].premier) && !/plancher|Bonus/.test(pl[i].premier)), 'la consigne du premier bloc de chaque jour : le jour du rattrapage, et que tous les blocs comptent');
  ok(jours.every(i => { const m = /aujourd’hui, ([^.]*) au minuteur\./.exec(pl[i].premier); const c = pl[i].cible, h = Math.floor(c / 60), r = c % 60; return m && m[1] === (h ? (r ? h + ' h ' + (r < 10 ? '0' : '') + r : h + ' h') : r + ' min'); }), 'et le même temps au minuteur que le tableau de bord');

  console.log('\n== 5) Les consignes : toute l\'étude compte, plus de bonus ==');
  /* 8 décembre : la montée repart le mercredi 9 -- le premier jour est un mercredi : son plancher (1 h 48) tient dans
     « Anki matinal » (05:30), « Anki 1 » (07:20) et le premier quart d'heure d'« Étudier en avance » (08:20), où il
     s'arrête ; « Approfondir » (13:00) est un bloc entier au-delà du plancher. Le mercredi n'a qu'un bloc d'espagnol :
     le second bloc d'espagnol d'un jour se lit le jeudi 10. La clôture du cours se lit le mercredi 9 et le vendredi 11
     (le premier et le dernier soir du palier 1). Après la montée : le vendredi 18 et le lundi 21. */
  const matin = await C(fr, 'Anki matinal', '2026-12-09', '05:30'), anki = await C(fr, 'Anki 1', '2026-12-09', '07:20'), avance = await C(fr, 'Étudier en avance', '2026-12-09', '08:20'), appr = await C(fr, 'Approfondir', '2026-12-09', '13:00');
  /* 9 décembre, le sprint : 1 h 15 par tema -- Anatomía 7 finit à 07:35, Anatomía 8 à 08:50, puis Anatomía 1.1 ;
     « Approfondir » (13:00) n'est plus du bonus : Epidemiología 1 */
  ok(/^📚 Anatomía 7 — Rattrapage, jour 1 sur 16 : 3 temas finis aujourd’hui, 3 h 36 au minuteur\. Tous tes blocs d’étude comptent : le rattrapage finit le jeudi 24 décembre, avant le Luxembourg\. Le palier 1 commence ce matin\./.test(matin) && !/plancher|Bonus/.test(matin), 'le premier bloc du mercredi 9 : le palier, « jour 1 sur 16 », toute l\'étude compte');
  ok(/07:20 → 07:35 : la fin d’Anatomía 7\. 07:35 → 08:20 : Anatomía 8 · Tejido muscular \(la suite au bloc suivant\)\./.test(anki) && /08:20 → 08:50 : la fin d’Anatomía 8\. 08:50 → 10:05 : Anatomía 1\.1 · Homeostasis I\./.test(avance) && !/Bonus/.test(anki + avance), '1 h 15 par tema, sans bonus (' + avance.slice(0, 80) + '…)');
  /* 9 décembre, 02:00 : le batch de 12:20 déborde (le déjeuner vers 13:15, les dents, la vaisselle) -- « Approfondir » sort de la
     grille du 9 : la micro-sieste sans sieste dure jusqu'à 14:00 et le dit ; Epidemiología 1 passe au jeudi 10, 07:05, dans le
     créneau de la salle devenu « Lire » */
  const g9 = await fr.evaluate(() => window.__bcGrille(window.__bcCle(3), '2026-12-09').map(b => b[0] + ' ' + b[1]));
  const sieste9b = await C(fr, '😴 Micro-sieste', '2026-12-09', '12:40'), lire10 = await C(fr, 'Lire', '2026-12-10', '07:00');
  ok(!g9.some(l => /Approfondir/.test(l)) && g9.includes('12:40 😴 Micro-sieste') && g9.includes('14:00 Projets perso 1') && /Pas d'étude dans ce créneau aujourd'hui : son heure passe à demain, 07:00\. À 14:00, la boutique\./.test(sieste9b),
     'le mercredi 9 : plus de bloc d\'étude à 13:00, le batch le prend (' + sieste9b.slice(0, 50) + '…)');
  ok(/^📚 Actividad 5 d’Antropología \(fin\) · Epidemiología 1 — 07:00 → 07:05 : la fin d’Actividad 5 d’Antropología\. 07:05 → 07:55 : Epidemiología 1 · Concepto de salud/.test(lire10) && !/Bonus/.test(lire10), 'et Epidemiología 1 passe au jeudi 10, 07:05 (' + lire10.slice(0, 60) + '…)');
  /* 8 décembre, 23:45 : l'espagnol en pause -- les blocs d'espagnol du mercredi 9 et du jeudi 10 sont des blocs de projet
     (la boutique), sans palier ni plancher : ils n'ont pas de minuteur */
  const pr9 = await C(fr, 'Projets perso 1', '2026-12-09', '14:00'), g10 = await fr.evaluate(() => window.__bcGrille(window.__bcCle(4), '2026-12-10').map(b => b[1]));
  ok(/^Un devoir ou une présentation à rendre passe en premier/.test(pr9) && /Sinon la boutique/.test(pr9) && !/Palier|plancher/.test(pr9), 'le bloc de 14:00 du mercredi 9 : la boutique, sans plancher (' + pr9.slice(0, 70) + '…)');
  ok(!g10.some(l => /^Español/.test(l)) && g10.filter(l => /^Projets perso/.test(l)).length >= 2, 'le jeudi 10 : plus de bloc d\'espagnol, les projets à leur place (' + g10.filter(l => /^Projets perso/.test(l)).join(', ') + ')');
  const pe = await fr.evaluate(() => ['2026-12-09', '2026-12-10', '2026-12-11', '2026-12-12', '2026-12-13', '2026-12-14', '2026-12-15', '2026-12-16', '2026-12-17'].map(i => { const p = window.__bcPlancherEs(i), c = window.__bcCibleJour(window.__bcCle(new Date(i + 'T12:00:00').getDay()), i); return [Object.keys(p).reduce((a, k) => a + p[k].plancher, 0), c.es]; }));
  ok(pe.every(x => x[0] >= x[1] && x[0] <= x[1] + 10), 'le plancher d\'espagnol vaut la cible d\'espagnol du jour, les neuf jours de la montée (' + pe.map(x => x.join('/')).join(' ') + ')');
  const clore = await C(fr, 'Clore le cours du jour', '2026-12-09', '20:25'), clore11 = await C(fr, 'Clore le cours du jour', '2026-12-11', '20:25');
  ok([clore, clore11].every(t => /^Ce soir, le cours n'a pas été préparé le matin : le rattrapage a pris le créneau\./.test(t) && !/Bonus|plancher/.test(t)), 'la clôture du cours, le mercredi 9 et le vendredi 11 au soir : plus de bonus, la consigne du rattrapage');
  const es21 = await C(fr, 'Español · gramática', '2026-12-21', '14:00'), clore18 = await C(fr, 'Clore le cours du jour', '2026-12-18', '20:25');
  ok(!/Palier|Bonus/.test(es21) && !/Palier|Bonus/.test(clore18), 'après le jeudi 17, les consignes redeviennent celles de la grille');
  const jjb11 = await C(fr, '🥋 JJB', '2026-12-11', '10:30'), sport12 = await C(fr, 'Sport', '2026-12-12', '07:00');
  /* 8 décembre, 22:50 : la séance de référence a lieu le mercredi 9 (à la salle, dans le créneau du JJB) -- le jeudi 10 est un repos */
  /* 9 décembre, 02:00 : le jeudi 10, plus de bloc « Sport » (GRILLES_DATEES) -- le créneau de 07:00 est au rattrapage, le
     « Trajet salle » de 06:40 reste vingt minutes dehors */
  const g10b = await fr.evaluate(() => window.__bcGrille(window.__bcCle(4), '2026-12-10').map(b => b[0] + ' ' + b[1])), trajet10 = await C(fr, 'Trajet salle', '2026-12-10', '06:40');
  ok(!g10b.some(l => / Sport$/.test(l)) && g10b.includes('07:00 Lire') && /^Pas de salle ce matin/.test(trajet10) && /À 07:00, à ton bureau/.test(trajet10) && !/Séance de référence/.test(trajet10), 'la salle du jeudi 10 : repos, le créneau à l\'étude (' + trajet10.slice(0, 50) + '…)');
  /* 9 décembre, le sprint : pas de JJB du 10 décembre au 3 janvier -- le vendredi 11, la matinée du club va à l'étude */
  const g11 = await fr.evaluate(() => window.__bcGrille(window.__bcCle(5), '2026-12-11').map(b => b[0] + ' ' + b[1]));
  ok(!g11.some(l => /JJB|Trajet club|Collation combat/.test(l)) && g11.includes('10:20 Question ouverte ou autre'), 'le vendredi 11 : pas de JJB (la pause jusqu\'au 3 janvier), la matinée du club va à l\'étude');
  ok(!/facultative/.test(sport12), 'dès le palier 2 (le samedi 12), la salle n\'est plus facultative');
  /* 8 décembre : la montée repart le mercredi 9 -- les jours d'avant le palier 1 vont du 2 au 8 : le jeudi 3 et le
     vendredi 4 annoncent maintenant le mercredi 9, comme la veille, le mardi 8 (férié) */
  const a4 = await C(fr, 'Anki 1', '2026-12-04', '07:20'), e4 = await C(fr, 'Español · escribir largo', '2026-12-04', '05:30'), s3 = await C(fr, 'Sport', '2026-12-03', '07:00'), sieste4 = await C(fr, '😴 Micro-sieste', '2026-12-04', '14:30');
  const a8 = await C(fr, 'Anki 1', '2026-12-08', '05:30'), e8 = await C(fr, 'Español · escribir', '2026-12-08', '14:00'), s8 = await C(fr, 'Sport', '2026-12-08', '07:00');
  ok([a4, e4, s3, a8, e8, s8].every(t => /^Avant le palier 1 \(il commence mercredi 9 décembre\) : rien n’est demandé aujourd’hui\. Si tu fais ce bloc, il compte\./.test(t)), 'du 2 au 8, un bloc d\'étude, d\'espagnol ou de sport dit « avant le palier 1 : rien n\'est demandé »');
  ok(!/Rattrapage, jour/.test(a4) && !/Rattrapage, jour/.test(a8), 'et pas de rattrapage ces jours-là');
  ok(/^Pas de sieste aujourd'hui : tu recales ton sommeil/.test(sieste4), 'le vendredi 4, pas de sieste : il était debout à 02:15');
  /* 8 décembre : la montée repart le mercredi 9 -- ce mercredi suit une nuit blanche : pas de sieste non plus, pas de
     tatami (le premier JJB est le vendredi 11), et les repas disent quoi manger sans boîte (aucun batch cette semaine) */
  const sieste9 = await C(fr, '😴 Micro-sieste', '2026-12-09', '12:40'), jjb9 = await C(fr, '🥋 JJB', '2026-12-09', '10:30');
  /* 8 décembre, 22:50 : « je vais cuisiner » -- la sieste cède au batch ; le tatami à la salle, sa première séance */
  ok(/^Pas de sieste aujourd'hui : le batch continue, debout/.test(sieste9) && /^Palier 1 sur 4 : jusqu’au 11 déc\., la séance est facultative/.test(jjb9) && /Pas de tatami aujourd'hui \(tu n'as pas dormi : c'est comme ça qu'on se blesse\) : la salle à la place, ta première séance/.test(jjb9) && /Le premier JJB est le lundi 4 janvier/.test(jjb9), 'le mercredi 9, après la nuit blanche : pas de sieste (le batch), pas de tatami (la salle) — le premier JJB est vendredi');
  const dej5 = await C(fr, 'Déjeuner', '2026-12-05', '12:20'), din5 = await C(fr, 'Dîner', '2026-12-05', '19:30');
  ok(/Pas de boîte \(aucun batch cette semaine\) \? Un repas simple/.test(dej5) && /Pas de boîte ce soir \?/.test(din5) && /Le premier batch est demain, 14:30/.test(din5), 'le samedi 5, les repas disent quoi manger sans boîte');
  const dej9 = await C(fr, 'Déjeuner', '2026-12-09', '12:20'), din9 = await C(fr, 'Dîner', '2026-12-09', '20:00');
  /* 8 décembre, 22:50 : le batch du mercredi 9 à 12:20 (BATCH_MERCREDI) -- le déjeuner sort du batch, le dîner est une boîte */
  ok(/^Le batch, maintenant : la session du mardi de l'onglet Meal prep, les mêmes étapes à partir de 12:20/.test(dej9) && /Ton déjeuner en sort vers 13:15/.test(dej9) && /la boîte du jour : poulet 100 g/.test(din9) && !/Pas de boîte/.test(dej9 + din9), 'le mercredi 9 : le batch à 12:20, le déjeuner en sort ; le soir, une boîte');

  /* 8 décembre : la montée repart le mercredi 9 -- le rattrapage aussi : jour 1 sur 24 le mercredi 9, le dernier le
     vendredi 1er janvier (premier bloc d'étude à 07:20), la grille ordinaire le samedi 2. Le dixième jour est encore le
     premier à la grille entière : le vendredi 18. Antropología 7 tombe le mardi 22. */
  /* 9 décembre, le sprint : 16 jours, du mercredi 9 au jeudi 24 au matin (avant l'avion) ; le 25, au Luxembourg, plus de
     rattrapage. Antropología 7 tombe le mercredi 16. */
  console.log('\n== 6) Le rattrapage : 16 jours, du mercredi 9 au jeudi 24 décembre au matin ==');
  const r1 = await C(fr, 'Anki 1', '2026-12-24', '05:30'), r2 = await C(fr, 'Anki 1', '2026-12-25', '05:30'), r18 = await C(fr, 'Anki 1', '2026-12-18', '07:20');
  ok(/Rattrapage, jour 16 sur 16/.test(r1) && !/Rattrapage, jour/.test(r2 || ''), 'le dernier jour est le jeudi 24 ; le 25, plus de rattrapage');
  ok(/^📚 [^—]* — Rattrapage, jour 10 sur 16 : \d+ temas? finis? aujourd’hui/.test(r18) && !/Palier/.test(r18) && /au minuteur\./.test(r18), 'le vendredi 18 : le rattrapage sans palier, sur toute la grille');
  const j16 = await fr.evaluate(() => { const dow = 3, i = '2026-12-16'; return window.__bcGrille(window.__bcCle(dow), i).map(b => window.__bcConsigne(b[1], dow, i, b[0]) || '').join(' '); });
  ok(/Antropología 7 · El Renacimiento/.test(j16), 'Antropología 7 à 9, que le cuestionario du vendredi 4 réclamait, sont rentrés dans la file (le 7 : mercredi 16)');
  const tout = await fr.evaluate(() => { let t = ''; for(let d = new Date('2026-12-09T12:00:00'); d <= new Date('2026-12-24T12:00:00'); d.setDate(d.getDate() + 1)){ const i = d.toISOString().slice(0, 10), dow = d.getDay(); t += window.__bcGrille(window.__bcCle(dow), i).map(b => window.__bcConsigne(b[1], dow, i, b[0]) || '').join(' '); } return t; });
  ok(!/Cuestionario 3 d’Anatomía|Láminas 3|Cuestionario d’Antropología/.test(tout), 'les deux cuestionarios et les láminas passés ne sont plus dans le plan');
  ok(['Biología 13 · ', 'Epidemiología 16 · ', 'Epidemiología 21 · ', 'Anatomía 13.2 · '].every(x => tout.includes(x)), 'Biología 13 et Epidemiología 16 (donnés les 2 et 3) y sont, comme les derniers de la file');
  const bonus17 = await fr.evaluate(() => ['2026-12-09', '2026-12-10', '2026-12-11', '2026-12-12', '2026-12-13', '2026-12-14', '2026-12-15', '2026-12-16', '2026-12-17'].map(i => { const dow = new Date(i + 'T12:00:00').getDay(); return window.__bcGrille(window.__bcCle(dow), i).filter(b => /Bonus/.test(window.__bcConsigne(b[1], dow, i, b[0]) || '')).length; }));
  ok(bonus17.every(n => n === 0), 'plus aucun bloc ne dit « bonus » du 9 au 17 : toute l\'étude compte (' + bonus17.join(' ') + ')');
  await ctx.close();
}

console.log('\n== 7) Les blocs manqués et les objectifs suivent le plancher ==');
{
  /* 8 décembre : la montée repart le mercredi 9 -- 12:00 le mercredi 9, rien de fait : le manque est le plancher passé
     (1 h 48), pas la matinée entière. Les trois blocs du plancher sont passés : Anki matinal (05:30), Anki 1 (07:20) et
     Étudier en avance (08:20-10:05, dont seul le premier quart d'heure est du plancher). */
  const { ctx, fr } = await ouvrir('2026-12-09T12:00:00+01:00', DONNEES);
  const plan = await texte(fr, 'dash-plan');
  /* 9 décembre, le sprint : toute l'étude compte -- à 12:00, les trois blocs de la matinée en entier, 3 h 16 au minuteur */
  ok(/Bloc manqué — 3 h 16 de révision non faites \(Anki matinal 05:30, Anki 1 07:20, Étudier en avance 08:20\)/.test(plan), 'à 12:00 sans une minute, le plan réclame la matinée entière : 3 h 16, les trois blocs (' + ((/Bloc manqué[^⏰↪✕]*/.exec(plan || '') || [''])[0]).slice(0, 110) + ')');
  /* l'objectif de révision de décembre, calculé sur la montée : test48 le chiffre */
  await ctx.close();
}
{
  /* le plancher fait dans les deux premiers blocs : plus rien de manqué à 12:00 */
  const deb = h => new Date('2026-12-09T' + h + ':00+01:00').getTime();
  const graine = Object.assign({}, DONNEES || {}, {'batcave-sessions': [
    {id:'s1', date:'2026-12-09', type:'cours', label:'Anatomía I', duree:60, debut:deb('05:30'), fin:deb('06:30')},
    {id:'s2', date:'2026-12-09', type:'cours', label:'Anatomía I', duree:50, debut:deb('07:20'), fin:deb('08:10')}]});
  const { ctx, fr } = await ouvrir('2026-12-09T12:00:00+01:00', graine);
  const plan = await texte(fr, 'dash-plan');
  /* 9 décembre, le sprint : la suite de la matinée n'est plus du bonus -- « Étudier en avance » reste à faire */
  ok(/Bloc manqué — [^(]*de révision non faites \(Étudier en avance 08:20\)/.test(plan) && !/non faites \([^)]*Anki/.test(plan), 'avec 1 h 50 faites, Anki matinal et Anki 1 sont couverts ; « Étudier en avance » reste dû (' + ((/Bloc manqué[^⏰↪✕]*/.exec(plan || '') || [''])[0]).slice(0, 110) + ')');
  await ctx.close();
}
{
  /* 8 décembre : la montée repart le mercredi 9 -- la veille est le mardi 8 (férié) : au soir, rien de fait, la journée
     ne devait rien */
  const { ctx, fr } = await ouvrir('2026-12-08T21:00:00+01:00', DONNEES);
  const plan = await texte(fr, 'dash-plan'), sem = await texte(fr, 'dash-semaine');
  ok(/Le palier 1 commence mercredi 9 décembre : aujourd’hui, rien n’est demandé au minuteur/.test(plan) && /dès le 09 déc\./.test(plan), 'le mardi 8 : « le palier 1 commence mercredi 9 décembre : aujourd\'hui, rien n\'est demandé »');
  ok(!/manqué/.test(plan) && !/Révision — /.test(plan) && !/Hors rythme/.test(plan) && !/Absence/.test(plan), 'ni bloc manqué, ni révision due, ni « hors rythme », ni absence');
  ok(/Palier 1 dès le 09 déc\./.test(sem || ''), 'la ligne de la semaine : « palier 1 dès le 09 déc. » (' + (sem || '').slice(0, 60) + '…)');
  await ctx.close();
}

/* 8 décembre : la montée repart le mercredi 9 -- le premier jour à la grille entière est le vendredi 18 */
console.log('\n== 8) Le vendredi 18 décembre : la grille entière ==');
{
  const { ctx, page, fr } = await ouvrir('2026-12-18T05:25:00+01:00', DONNEES);
  const plan = await texte(fr, 'dash-plan'), sem = await texte(fr, 'dash-semaine');
  ok(!/Palier/.test(plan) && !/Palier/.test(sem || ''), 'plus de ligne de palier, ni dans le plan du jour ni dans la semaine');
  const c = await cible(fr, '2026-12-18');
  /* 9 décembre, le sprint : sans JJB, la matinée du club va à l'étude, et la soirée au rattrapage -- 4 h 50 */
  ok(c.rev === 290 && c.es === 0, 'la cible du vendredi : 4 h 50 d\'école (la matinée du club et la soirée comprises), plus d\'espagnol (en pause jusqu\'au S2) (' + c.rev + ' · ' + c.es + ')');
  await aller(fr, page, 'journee');
  ok(await fr.evaluate(() => !document.getElementById('mj-plus-tard')), '« Ma journée » n\'a plus de « Plus tard »');
  await ctx.close();
}

await browser.close();
console.log(errs ? '\nÉCHEC : ' + errs + ' erreur(s)' : '\nTOUT EST VERT');
process.exit(errs ? 1 : 0);
