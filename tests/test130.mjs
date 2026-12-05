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
   25 jours, 70 temas le mardi 29. */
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

console.log('\n== 1) Les paliers : trois jours chacun, du samedi 5 au dimanche 13 ; rien de dû du 2 au 4 ==');
{
  const { ctx, fr } = await ouvrir('2026-12-05T05:25:00+01:00', DONNEES);
  const p = await fr.evaluate(() => ['2026-12-01', '2026-12-02', '2026-12-04', '2026-12-05', '2026-12-07', '2026-12-08', '2026-12-10', '2026-12-11', '2026-12-13', '2026-12-14', '2027-02-01'].map(i => { const x = window.__bcPalier(i); return x ? [x.n, x.sur, x.part, x.du, x.au].join(' ') : 'aucun'; }));
  ok(p[0] === 'aucun', 'le mardi 1er, avant le jour 1 : aucun palier (' + p[0] + ')');
  ok(p[1] === '0 4 0 2026-12-02 2026-12-04' && p[2] === p[1], 'du mercredi 2 (le jour 1, qui ne bouge pas) au vendredi 4 : avant le palier 1, part 0 (' + p[1] + ')');
  ok(p[3] === '1 4 0.4 2026-12-05 2026-12-07' && p[4] === p[3], 'du samedi 5 au lundi 7 : palier 1 sur 4, 40 % (' + p[3] + ')');
  ok(p[5] === '2 4 0.6 2026-12-08 2026-12-10' && p[6] === p[5], 'du mardi 8 au jeudi 10 : palier 2, 60 % (' + p[5] + ')');
  ok(p[7] === '3 4 0.8 2026-12-11 2026-12-13' && p[8] === p[7], 'du vendredi 11 au dimanche 13 : palier 3, 80 % (' + p[7] + ')');
  ok(p[9] === 'aucun' && p[10] === 'aucun', 'le lundi 14 et après : la grille entière, plus de palier');
  ok(await fr.evaluate(() => window.__bcDebutCrescendo()) === '2026-12-05', 'la montée part du samedi 5 décembre');

  console.log('\n== 2) La cible du jour suit le palier ==');
  const c3 = await cible(fr, '2026-12-03'), c5 = await cible(fr, '2026-12-05'), c8 = await cible(fr, '2026-12-08'), c11 = await cible(fr, '2026-12-11'), c16 = await cible(fr, '2026-12-16');
  ok(c16.rev === 271 && c16.es === 50, 'un mercredi à la grille entière (le 16) : 4 h 31 d\'école, 50 min d\'espagnol (' + c16.rev + ' · ' + c16.es + ')');
  ok(c3.rev === 0 && c3.es === 0, 'le jeudi 3, avant le palier 1 : rien n\'est dû (' + c3.rev + ' · ' + c3.es + ')');
  ok(c5.rev === Math.round(324 * 0.4) && c5.es === 44, 'le samedi 5, palier 1 : 2 h 10 d\'école, 44 min d\'espagnol (' + c5.rev + ' · ' + c5.es + ')');
  ok(c8.rev === 208 && c8.es === 96, 'le mardi 8, palier 2 : 3 h 28 et 1 h 36 (' + c8.rev + ' · ' + c8.es + ')');
  ok(c11.rev === Math.round(166 * 0.8) && c11.es === 44, 'le vendredi 11, palier 3 : 2 h 13 et 44 min (' + c11.rev + ' · ' + c11.es + ')');
  const plan = await texte(fr, 'dash-plan');
  ok(/Palier 1 sur 4 — ton plancher aujourd’hui : 2 h 10 d’école et 44 min d’espagnol au minuteur, dans tes premiers blocs\. Le reste de la grille est du bonus/.test(plan), 'le plan du jour dit le palier et le plancher (' + (plan || '').slice(0, 90) + '…)');
  ok(/jusqu’au 07 déc\./.test(plan), 'et jusqu\'à quand');
  ok(/Révision — 0 sur 2 h 10 — il reste 2 h 10/.test(plan) && !/5 h 24/.test(plan), 'la révision du jour se compte sur 2 h 10, plus sur 5 h 24');
  ok(/Ma journée : 8 cases pas encore cochées/.test(plan), 'huit cases');
  ok(!/Absence/.test(plan), 'aucune « absence » pour les 2, 3 et 4 : ces jours ne devaient rien');
  const sem = await texte(fr, 'dash-semaine');
  ok(/Palier 1 sur 4 : 40 % de la grille jusqu'au 07 déc\./.test(sem), 'la ligne de la semaine le dit aussi (' + (sem || '').slice(0, 70) + '…)');

  console.log('\n== 3) Les cases de « Ma journée » montent par paliers ==');
  const cases = await fr.evaluate(() => { const f = (i, g) => g(new Date(i + 'T12:00:00').getDay(), i).map(h => h.label); const o = {};
    ['2026-12-01', '2026-12-04', '2026-12-05', '2026-12-06', '2026-12-08', '2026-12-11', '2026-12-12', '2026-12-14'].forEach(i => { o[i] = {ouvertes: f(i, window.__bcCasesDuJour), attente: f(i, window.__bcCasesAttente)}; }); return o; });
  const a5 = cases['2026-12-05'];
  ok(a5.ouvertes.length === 8 && ['Fajr', 'Dhuhr', 'Asr', 'Maghrib', 'Isha', 'Sadaqah du jour', 'Téléphone hors de la chambre'].every(l => a5.ouvertes.includes(l)) && a5.ouvertes.some(l => /Lumière du matin/.test(l)),
     'palier 1 : ses prières, la sadaqah, le téléphone hors de la chambre, la lumière du matin (' + a5.ouvertes.length + ')');
  ok(a5.attente.length >= 8 && a5.attente.includes('Lit fait') && a5.attente.includes('20 pages lues en espagnol'), 'les autres attendent (' + a5.attente.length + ')');
  ok(cases['2026-12-01'].attente.length === 0, 'avant le jour 1, rien n\'attend');
  const a4 = cases['2026-12-04'];
  ok(a4.ouvertes.includes('Fajr') && a4.ouvertes.includes('Téléphone hors de la chambre') && a4.attente.includes('Lit fait'), 'le vendredi 4, avant le palier 1 : les cases du palier 1 (ses prières restent là), le reste attend');
  const a6 = cases['2026-12-06'];
  ok(a6.ouvertes.includes('Pesée, à jeun') && a6.ouvertes.some(l => /^Photos/.test(l)) && a6.attente.includes('Draps et taies d’oreiller changés') && a6.attente.includes('Ménage du dimanche'),
     'le dimanche 6, palier 1 : la pesée et les photos du départ sont là (deux mesures) ; les draps et le ménage attendent le palier 2');
  const a8 = cases['2026-12-08'];
  /* « Vaisselle » est une case à lui (elle n'existe que dans ses données) : palier 2 par son nom */
  ok(['Lit fait', 'Créatine — 5 g', 'Nouvelles à la famille'].concat(DONNEES ? ['Vaisselle'] : []).every(l => a8.ouvertes.includes(l)), 'palier 2, le mardi 8 : le lit, la vaisselle, la créatine, la famille');
  ok(!a8.ouvertes.includes('20 pages lues en espagnol') && a8.attente.includes('20 pages lues en espagnol') && a8.attente.includes('Étirements faits'), 'l\'espagnol et les étirements attendent encore');
  const a11 = cases['2026-12-11'];
  ok(['30 min en espagnol avec un natif', 'Les dix formules du jour', '20 pages lues en espagnol', 'Étirements faits'].every(l => a11.ouvertes.includes(l)), 'palier 3, le vendredi 11 : les trois cases d\'espagnol, les étirements');
  ok(cases['2026-12-12'].ouvertes.includes('Shampoing') && !cases['2026-12-12'].attente.includes('Coupe de cheveux'), 'le samedi 12 : le shampoing ; le coiffeur n\'attend pas');
  ok(cases['2026-12-14'].attente.length === 0 && cases['2026-12-14'].ouvertes.length >= 17, 'le lundi 14 : toutes les cases (' + cases['2026-12-14'].ouvertes.length + '), rien n\'attend');
  await ctx.close();
}
{
  const { ctx, page, fr } = await ouvrir('2026-12-05T05:25:00+01:00', DONNEES);
  await aller(fr, page, 'journee');
  const attendues = await fr.evaluate(() => window.__bcCasesAttente(6, '2026-12-05').length);
  const pt = await fr.evaluate(() => { const d = document.getElementById('mj-plus-tard'); return d ? {n: d.querySelectorAll('input[data-mj-hab]').length, sommaire: d.querySelector('summary').textContent, ouvert: d.open, texte: d.textContent.replace(/\s+/g, ' ')} : null; });
  ok(pt && pt.n === attendues && pt.n >= 8 && new RegExp('Plus tard : ' + attendues + ' cases qui attendent leur palier').test(pt.sommaire) && pt.ouvert === false, '« Ma journée » : les cases en attente repliées sous « Plus tard » (' + (pt ? pt.sommaire : 'absent') + ')');
  ok(pt && /Lit fait palier 2, dès le 08 déc\./.test(pt.texte) && /5 pages lues en espagnol palier 3, dès le 11 déc\. · ensuite 10 pages dès le 14 déc\., 20 pages dès le 17 déc\./.test(pt.texte), 'chacune dit son palier et sa date ; une case qui se mesure s\'annonce à sa première dose (5 décembre)');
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
  const pl = await fr.evaluate(() => { const o = {}; ['2026-12-02', '2026-12-04', '2026-12-05', '2026-12-06', '2026-12-07', '2026-12-08', '2026-12-09', '2026-12-10', '2026-12-11', '2026-12-12', '2026-12-13'].forEach(i => {
    const hm = m => String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0');
    const b = window.__bcPlancherEtude(i), dow = new Date(i + 'T12:00:00').getDay(), c = window.__bcCibleJour(window.__bcCle(dow), i);
    const dernier = b.filter(x => x.finPlancher > x.debut).pop(), premier = b[0];
    o[i] = {somme: b.reduce((a, x) => a + x.plancher, 0), cible: c.rev, fin: dernier ? hm(dernier.finPlancher) : null, bouts: b.filter(x => x.finPlancher > x.debut && x.finPlancher < x.fin).map(x => [x.finPlancher - x.debut, x.fin - x.finPlancher]),
            premier: premier ? window.__bcConsigne(premier.label, dow, i, hm(premier.debut)) : ''}; }); return o; });
  ok(pl['2026-12-02'].somme === 0 && pl['2026-12-02'].cible === 0 && pl['2026-12-04'].somme === 0 && pl['2026-12-04'].fin === null, 'du 2 au 4, aucun plancher : rien n\'est dû');
  const jours = Object.keys(pl).filter(i => i >= '2026-12-05');
  ok(jours.every(i => pl[i].somme >= pl[i].cible && pl[i].somme <= pl[i].cible + 45), 'chaque jour de la montée, le plancher couvre la cible sans la dépasser de plus d\'un bloc (' + jours.map(i => i.slice(8) + ':' + pl[i].somme + '/' + pl[i].cible).join(' ') + ')');
  ok(jours.every(i => pl[i].bouts.every(x => x[0] >= 15 && x[1] >= 15)), 'aucun bout de bloc de moins d\'un quart d\'heure, ni côté plancher ni côté bonus');
  ok(pl['2026-12-05'].fin === '10:20' && pl['2026-12-08'].fin === '11:50' && pl['2026-12-11'].fin === '10:05', 'le samedi 5 il s\'arrête à 10:20, le mardi 8 à 11:50, le vendredi 11 à 10:05 (' + pl['2026-12-05'].fin + ' · ' + pl['2026-12-08'].fin + ' · ' + pl['2026-12-11'].fin + ')');
  ok(jours.every(i => new RegExp('Palier [123] sur 4 — ton plancher du jour : [^;]* au minuteur, jusqu’à ' + pl[i].fin + ' ;').test(pl[i].premier)), 'la consigne du premier bloc de chaque jour dit la même heure que la Batcave');
  ok(jours.every(i => { const m = /ton plancher du jour : ([^,]*) au minuteur/.exec(pl[i].premier); const c = pl[i].cible, h = Math.floor(c / 60), r = c % 60; return m && m[1] === (h ? (r ? h + ' h ' + (r < 10 ? '0' : '') + r : h + ' h') : r + ' min'); }), 'et le même temps au minuteur que le tableau de bord');

  console.log('\n== 5) Les consignes : le plancher, puis le bonus ==');
  const anki = await C(fr, 'Anki 1', '2026-12-05', '05:30'), appr = await C(fr, 'Approfondir', '2026-12-05', '09:00'), cartes = await C(fr, 'Cartes d\'erreurs de la semaine', '2026-12-05', '16:00');
  ok(/Palier 1 sur 4 — ton plancher du jour : 2 h 10 au minuteur, jusqu’à 10:20 ; la suite de la grille est du bonus\. Ce que tu fais en bonus ne se refait pas le lendemain/.test(anki) && /Rattrapage, jour 1 sur 25/.test(anki) && /Le palier 1 commence ce matin/.test(anki), 'le premier bloc du samedi 5 : le palier, le plancher, « jour 1 sur 25 »');
  ok(/09:00 → 09:20 : la fin d’Anatomía 7\. 09:20 → 10:20 : Anatomía 8 · Tejido muscular \(la suite demain matin, ou tout de suite en bonus\)\. Bonus, au-delà du plancher : 10:20 → 10:50 : la fin d’Anatomía 8\./.test(appr), 'le bloc où le plancher s\'arrête : la suite en bonus (' + appr.slice(0, 80) + '…)');
  ok(/^📚 Bonus · Anatomía 1\.1 \(fin\) — Bonus \(palier 1 sur 4\), au-delà du plancher du jour — si tu le fais, il compte :/.test(cartes), 'un bloc entier au-delà du plancher s\'annonce « Bonus » (' + cartes.slice(0, 60) + '…)');
  const es5 = await C(fr, 'Español · gramática', '2026-12-05', '11:20'), es5b = await C(fr, 'Español · tutor', '2026-12-05', '17:00');
  ok(/^Palier 1 sur 4 : les 44 premières minutes sont ton plancher d’espagnol du jour ; la suite du bloc est du bonus\. /.test(es5), 'l\'espagnol du samedi 5 : les 44 premières minutes (' + es5.slice(0, 70) + '…)');
  ok(/^Bonus \(palier 1 sur 4\) : ton plancher d’espagnol du jour est déjà fait plus tôt\. Si tu fais ce bloc, il compte\./.test(es5b), 'le second bloc d\'espagnol du jour : en bonus');
  const pe = await fr.evaluate(() => ['2026-12-05', '2026-12-07', '2026-12-09', '2026-12-12'].map(i => { const p = window.__bcPlancherEs(i), c = window.__bcCibleJour(window.__bcCle(new Date(i + 'T12:00:00').getDay()), i); return [Object.keys(p).reduce((a, k) => a + p[k].plancher, 0), c.es]; }));
  ok(pe.every(x => x[0] >= x[1] && x[0] <= x[1] + 10), 'le plancher d\'espagnol vaut la cible d\'espagnol du jour (' + pe.map(x => x.join('/')).join(' ') + ')');
  const clore = await C(fr, 'Clore le cours du jour', '2026-12-07', '20:25');
  ok(/^Bonus \(palier 1 sur 4\) : ton plancher d’étude du jour est déjà fait plus tôt\. Si tu fais ce bloc, il compte\. /.test(clore), 'la clôture du cours, le lundi 7 au soir : en bonus au palier 1');
  const es14 = await C(fr, 'Español · gramática', '2026-12-14', '14:00'), clore16 = await C(fr, 'Clore le cours du jour', '2026-12-16', '20:25');
  ok(!/Palier|Bonus/.test(es14) && !/Palier|Bonus/.test(clore16), 'après le dimanche 13, les consignes redeviennent celles de la grille');
  const sport5 = await C(fr, 'Sport', '2026-12-05', '07:00'), jjb7 = await C(fr, '🥋 JJB', '2026-12-07', '10:30'), sport8 = await C(fr, 'Sport', '2026-12-08', '07:00');
  ok(/^Palier 1 sur 4 : jusqu’au 07 déc\., la séance est facultative\./.test(sport5) && /Séance de référence/.test(sport5), 'la salle du samedi 5 : facultative au palier 1, la séance de référence ensuite (' + sport5.slice(0, 70) + '…)');
  ok(/^Palier 1 sur 4 : jusqu’au 07 déc\., la séance est facultative/.test(jjb7) && /Premier JJB depuis la pause/.test(jjb7) && /la licence \(30 €\) et décembre \(70 €\)/.test(jjb7), 'le JJB du lundi 7 : facultatif, le premier depuis la pause (la licence et décembre)');
  ok(!/facultative/.test(sport8), 'dès le palier 2, la salle n\'est plus facultative');
  const a4 = await C(fr, 'Anki 1', '2026-12-04', '07:20'), e4 = await C(fr, 'Español · escribir largo', '2026-12-04', '05:30'), s3 = await C(fr, 'Sport', '2026-12-03', '07:00'), sieste4 = await C(fr, '😴 Micro-sieste', '2026-12-04', '14:30');
  ok([a4, e4, s3].every(t => /^Avant le palier 1 \(il commence samedi 5 décembre\) : rien n’est demandé aujourd’hui\. Si tu fais ce bloc, il compte\./.test(t)), 'du 2 au 4, un bloc d\'étude, d\'espagnol ou de sport dit « avant le palier 1 : rien n\'est demandé »');
  ok(!/Rattrapage, jour/.test(a4), 'et plus de rattrapage ces jours-là');
  ok(/^Pas de sieste aujourd'hui : tu recales ton sommeil/.test(sieste4), 'le vendredi 4, pas de sieste : il était debout à 02:15');
  const dej5 = await C(fr, 'Déjeuner', '2026-12-05', '12:20'), din5 = await C(fr, 'Dîner', '2026-12-05', '19:30');
  ok(/Pas de boîte \(aucun batch cette semaine\) \? Un repas simple/.test(dej5) && /Pas de boîte ce soir \?/.test(din5) && /Le premier batch est demain, 14:30/.test(din5), 'le samedi 5, les repas disent quoi manger sans boîte');

  console.log('\n== 6) Le rattrapage sur le plancher : 25 jours, du samedi 5 au mardi 29 décembre ==');
  const r29 = await C(fr, 'Anki 1', '2026-12-29', '05:30'), r30 = await C(fr, 'Anki 1', '2026-12-30', '05:30'), r14 = await C(fr, 'Anki 1', '2026-12-14', '05:30');
  ok(/Rattrapage, jour 25 sur 25/.test(r29) && !/Rattrapage, jour/.test(r30 || ''), 'le dernier jour est le mardi 29 décembre ; le 30, la grille ordinaire');
  ok(/^📚 [^—]* — Rattrapage, jour 10 sur 25 : \d tema/.test(r14) && !/Palier/.test(r14) && /au minuteur\./.test(r14), 'le lundi 14 : le rattrapage sans palier, sur toute la grille');
  const j19 = await fr.evaluate(() => { const dow = 6, i = '2026-12-19'; return window.__bcGrille(window.__bcCle(dow), i).map(b => window.__bcConsigne(b[1], dow, i, b[0]) || '').join(' '); });
  ok(/Antropología 7 · El Renacimiento, version courte/.test(j19), 'Antropología 7 à 9, que le cuestionario du vendredi 4 réclamait, sont rentrés dans la file (le 7 : samedi 19)');
  const tout = await fr.evaluate(() => { let t = ''; for(let d = new Date('2026-12-05T12:00:00'); d <= new Date('2026-12-29T12:00:00'); d.setDate(d.getDate() + 1)){ const i = d.toISOString().slice(0, 10), dow = d.getDay(); t += window.__bcGrille(window.__bcCle(dow), i).map(b => window.__bcConsigne(b[1], dow, i, b[0]) || '').join(' '); } return t; });
  ok(!/Cuestionario 3 d’Anatomía|Láminas 3|Cuestionario d’Antropología/.test(tout), 'les deux cuestionarios et les láminas passés ne sont plus dans le plan');
  ok(['Biología 13 · ', 'Epidemiología 16 · ', 'Epidemiología 21 · ', 'Anatomía 13.2 · '].every(x => tout.includes(x)), 'Biología 13 et Epidemiología 16 (donnés les 2 et 3) y sont, comme les derniers de la file');
  const bonus13 = await fr.evaluate(() => ['2026-12-05', '2026-12-07', '2026-12-09', '2026-12-13'].map(i => { const dow = new Date(i + 'T12:00:00').getDay(); return window.__bcGrille(window.__bcCle(dow), i).filter(b => /Bonus/.test(window.__bcConsigne(b[1], dow, i, b[0]) || '')).length; }));
  ok(bonus13.every(n => n >= 1), 'chaque jour de la montée a au moins un bloc qui dit « bonus » (' + bonus13.join(' ') + ')');
  await ctx.close();
}

console.log('\n== 7) Les blocs manqués et les objectifs suivent le plancher ==');
{
  /* 12:00 le samedi 5, rien de fait : le manque est le plancher passé (2 h 10), pas la matinée entière. (Le deuxième bloc
     du plancher, Approfondir, court de 09:00 à 11:20 : il n'est « passé » qu'après sa fin et le délai de grâce.) */
  const { ctx, fr } = await ouvrir('2026-12-05T12:00:00+01:00', DONNEES);
  const plan = await texte(fr, 'dash-plan');
  ok(/Bloc manqué — 2 h 10 de révision non faites \(Anki 1 05:30, Approfondir 09:00\)/.test(plan), 'à 12:00 sans une minute, le plan réclame le plancher passé : 2 h 10, les deux blocs du plancher (' + ((/Bloc manqué[^⏰↪✕]*/.exec(plan || '') || [''])[0]).slice(0, 110) + ')');
  /* l'objectif de révision de décembre, calculé sur la montée : test48 le chiffre */
  await ctx.close();
}
{
  /* le plancher fait dans les deux premiers blocs : plus rien de manqué à 12:00 */
  const deb = h => new Date('2026-12-05T' + h + ':00+01:00').getTime();
  const graine = Object.assign({}, DONNEES || {}, {'batcave-sessions': [
    {id:'s1', date:'2026-12-05', type:'cours', label:'Anatomía I', duree:60, debut:deb('05:30'), fin:deb('06:30')},
    {id:'s2', date:'2026-12-05', type:'cours', label:'Anatomía I', duree:75, debut:deb('09:00'), fin:deb('10:15')}]});
  const { ctx, fr } = await ouvrir('2026-12-05T12:00:00+01:00', graine);
  const plan = await texte(fr, 'dash-plan');
  ok(!/manqué — [^⏰]*révision/.test(plan), 'avec 2 h 15 faites avant 10:20, aucune révision manquée à 12:00 : la suite de la matinée était du bonus');
  await ctx.close();
}
{
  /* le vendredi 4 au soir, rien de fait : la journée ne devait rien */
  const { ctx, fr } = await ouvrir('2026-12-04T21:00:00+01:00', DONNEES);
  const plan = await texte(fr, 'dash-plan'), sem = await texte(fr, 'dash-semaine');
  ok(/Le palier 1 commence samedi 5 décembre : aujourd’hui, rien n’est demandé au minuteur/.test(plan) && /dès le 05 déc\./.test(plan), 'le vendredi 4 : « le palier 1 commence samedi 5 décembre : aujourd\'hui, rien n\'est demandé »');
  ok(!/manqué/.test(plan) && !/Révision — /.test(plan) && !/Hors rythme/.test(plan) && !/Absence/.test(plan), 'ni bloc manqué, ni révision due, ni « hors rythme », ni absence');
  ok(/Palier 1 dès le 05 déc\./.test(sem || ''), 'la ligne de la semaine : « palier 1 dès le 05 déc. » (' + (sem || '').slice(0, 60) + '…)');
  await ctx.close();
}

console.log('\n== 8) Le lundi 14 décembre : la grille entière ==');
{
  const { ctx, page, fr } = await ouvrir('2026-12-14T05:25:00+01:00', DONNEES);
  const plan = await texte(fr, 'dash-plan'), sem = await texte(fr, 'dash-semaine');
  ok(!/Palier/.test(plan) && !/Palier/.test(sem || ''), 'plus de ligne de palier, ni dans le plan du jour ni dans la semaine');
  const c = await cible(fr, '2026-12-14');
  ok(c.rev === 193 && c.es === 156, 'la cible du lundi : 3 h 13 d\'école, 2 h 36 d\'espagnol (' + c.rev + ' · ' + c.es + ')');
  await aller(fr, page, 'journee');
  ok(await fr.evaluate(() => !document.getElementById('mj-plus-tard')), '« Ma journée » n\'a plus de « Plus tard »');
  await ctx.close();
}

await browser.close();
console.log(errs ? '\nÉCHEC : ' + errs + ' erreur(s)' : '\nTOUT EST VERT');
process.exit(errs ? 1 : 0);
