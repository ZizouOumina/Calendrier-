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
   8. Le lundi 14 : la grille entière, toutes les cases, plus de ligne de palier. */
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

console.log('\n== 1) Les paliers : quatre jours chacun, du mercredi 2 au dimanche 13 ==');
{
  const { ctx, fr } = await ouvrir('2026-12-02T05:25:00+01:00', DONNEES);
  const p = await fr.evaluate(() => ['2026-12-01', '2026-12-02', '2026-12-05', '2026-12-06', '2026-12-09', '2026-12-10', '2026-12-13', '2026-12-14', '2027-02-01'].map(i => { const x = window.__bcPalier(i); return x ? [x.n, x.sur, x.part, x.du, x.au].join(' ') : 'aucun'; }));
  ok(p[0] === 'aucun', 'le mardi 1er, la veille : aucun palier (' + p[0] + ')');
  ok(p[1] === '1 4 0.4 2026-12-02 2026-12-05' && p[2] === p[1], 'du mercredi 2 au samedi 5 : palier 1 sur 4, 40 % (' + p[1] + ')');
  ok(p[3] === '2 4 0.6 2026-12-06 2026-12-09' && p[4] === p[3], 'du dimanche 6 au mercredi 9 : palier 2, 60 % (' + p[3] + ')');
  ok(p[5] === '3 4 0.8 2026-12-10 2026-12-13' && p[6] === p[5], 'du jeudi 10 au dimanche 13 : palier 3, 80 % (' + p[5] + ')');
  ok(p[7] === 'aucun' && p[8] === 'aucun', 'le lundi 14 et après : la grille entière, plus de palier');

  console.log('\n== 2) La cible du jour suit le palier ==');
  const c2 = await cible(fr, '2026-12-02'), c6 = await cible(fr, '2026-12-06'), c10 = await cible(fr, '2026-12-10'), c16 = await cible(fr, '2026-12-16');
  ok(c16.rev === 271 && c16.es === 50, 'un mercredi à la grille entière (le 16) : 4 h 31 d\'école, 50 min d\'espagnol (' + c16.rev + ' · ' + c16.es + ')');
  ok(c2.rev === Math.round(271 * 0.4) && c2.es === 20, 'le mercredi 2, palier 1 : 1 h 48 d\'école, 20 min d\'espagnol (' + c2.rev + ' · ' + c2.es + ')');
  ok(c6.rev === Math.round(348 * 0.6) && c6.es === 66, 'le dimanche 6, palier 2 : 3 h 29 et 1 h 06 (' + c6.rev + ' · ' + c6.es + ')');
  ok(c10.rev === Math.round(256 * 0.8) && c10.es === 84, 'le jeudi 10, palier 3 : 3 h 25 et 1 h 24 (' + c10.rev + ' · ' + c10.es + ')');
  const plan = await texte(fr, 'dash-plan');
  ok(/Palier 1 sur 4 — ton plancher aujourd’hui : 1 h 48 d’école et 20 min d’espagnol au minuteur, dans tes premiers blocs\. Le reste de la grille est du bonus/.test(plan), 'le plan du jour dit le palier et le plancher (' + (plan || '').slice(0, 90) + '…)');
  ok(/jusqu’au 05 déc\./.test(plan), 'et jusqu\'à quand');
  ok(/Révision — 0 sur 1 h 48 — il reste 1 h 48/.test(plan) && !/4 h 31/.test(plan), 'la révision du jour se compte sur 1 h 48, plus sur 4 h 31');
  ok(/Ma journée : 8 cases pas encore cochées/.test(plan), 'huit cases, plus vingt');
  const sem = await texte(fr, 'dash-semaine');
  ok(/Palier 1 sur 4 : 40 % de la grille jusqu'au 05 déc\./.test(sem), 'la ligne de la semaine le dit aussi (' + (sem || '').slice(0, 70) + '…)');

  console.log('\n== 3) Les cases de « Ma journée » montent par paliers ==');
  const cases = await fr.evaluate(() => { const f = (i, g) => g(new Date(i + 'T12:00:00').getDay(), i).map(h => h.label); const o = {};
    ['2026-12-01', '2026-12-02', '2026-12-06', '2026-12-10', '2026-12-12', '2026-12-14'].forEach(i => { o[i] = {ouvertes: f(i, window.__bcCasesDuJour), attente: f(i, window.__bcCasesAttente)}; }); return o; });
  const a2 = cases['2026-12-02'];
  ok(a2.ouvertes.length === 8 && ['Fajr', 'Dhuhr', 'Asr', 'Maghrib', 'Isha', 'Sadaqah du jour', 'Téléphone hors de la chambre'].every(l => a2.ouvertes.includes(l)) && a2.ouvertes.some(l => /Lumière du matin/.test(l)),
     'palier 1 : ses prières, la sadaqah, le téléphone hors de la chambre, la lumière du matin (' + a2.ouvertes.length + ')');
  ok(a2.attente.length === 12 && a2.attente.includes('Lit fait') && a2.attente.includes('20 pages lues en espagnol') && a2.attente.some(l => /Douche froide/.test(l)), 'les douze autres attendent (' + a2.attente.length + ')');
  ok(cases['2026-12-01'].attente.length === 0, 'la veille du jour 1, rien n\'attend : le crescendo commence avec le programme');
  const a6 = cases['2026-12-06'];
  /* « Vaisselle » est une case à lui (elle n'existe que dans ses données) : palier 2 par son nom */
  ok(['Lit fait', 'Créatine — 5 g', 'Nouvelles à la famille', 'Pesée, à jeun', 'Draps et taies d’oreiller changés', 'Ménage du dimanche'].concat(DONNEES ? ['Vaisselle'] : []).every(l => a6.ouvertes.includes(l)) && a6.ouvertes.some(l => /^Photos/.test(l)),
     'palier 2, le dimanche 6 : le lit, la vaisselle, la créatine, la famille, la pesée, les photos, les draps, le ménage');
  ok(!a6.ouvertes.includes('20 pages lues en espagnol') && a6.attente.includes('20 pages lues en espagnol') && a6.attente.includes('Étirements faits'), 'l\'espagnol et les étirements attendent encore');
  const a10 = cases['2026-12-10'];
  ok(['30 min en espagnol avec un natif', 'Les dix formules du jour', '20 pages lues en espagnol', 'Étirements faits', 'Shampoing'].every(l => a10.ouvertes.includes(l)), 'palier 3, le jeudi 10 : les trois cases d\'espagnol, les étirements, le shampoing');
  ok(cases['2026-12-12'].ouvertes.includes('Coupe de cheveux') || !cases['2026-12-12'].attente.includes('Coupe de cheveux'), 'le coiffeur du samedi 12 n\'attend pas');
  ok(cases['2026-12-14'].attente.length === 0 && cases['2026-12-14'].ouvertes.length >= 17, 'le lundi 14 : toutes les cases (' + cases['2026-12-14'].ouvertes.length + '), rien n\'attend');
  await ctx.close();
}
{
  const { ctx, page, fr } = await ouvrir('2026-12-02T05:25:00+01:00', DONNEES);
  await aller(fr, page, 'journee');
  const pt = await fr.evaluate(() => { const d = document.getElementById('mj-plus-tard'); return d ? {n: d.querySelectorAll('input[data-mj-hab]').length, sommaire: d.querySelector('summary').textContent, ouvert: d.open, texte: d.textContent.replace(/\s+/g, ' ')} : null; });
  ok(pt && pt.n === 12 && /Plus tard : 12 cases qui attendent leur palier/.test(pt.sommaire) && pt.ouvert === false, '« Ma journée » : douze cases repliées sous « Plus tard » (' + (pt ? pt.sommaire : 'absent') + ')');
  ok(pt && /Lit fait palier 2, dès le 06 déc\./.test(pt.texte) && /20 pages lues en espagnol palier 3, dès le 10 déc\./.test(pt.texte) && /palier 4, dès le 14 déc\./.test(pt.texte), 'chacune dit son palier et sa date');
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
  const pl = await fr.evaluate(() => { const o = {}; ['2026-12-02', '2026-12-03', '2026-12-04', '2026-12-05', '2026-12-06', '2026-12-07', '2026-12-08', '2026-12-09', '2026-12-10', '2026-12-11', '2026-12-12', '2026-12-13'].forEach(i => {
    const hm = m => String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0');
    const b = window.__bcPlancherEtude(i), dow = new Date(i + 'T12:00:00').getDay(), c = window.__bcCibleJour(window.__bcCle(dow), i);
    const dernier = b.filter(x => x.finPlancher > x.debut).pop(), premier = b[0];
    o[i] = {somme: b.reduce((a, x) => a + x.plancher, 0), cible: c.rev, fin: dernier ? hm(dernier.finPlancher) : null, bouts: b.filter(x => x.finPlancher > x.debut && x.finPlancher < x.fin).map(x => [x.finPlancher - x.debut, x.fin - x.finPlancher]),
            premier: premier ? window.__bcConsigne(premier.label, dow, i, hm(premier.debut)) : ''}; }); return o; });
  const jours = Object.keys(pl);
  ok(jours.every(i => pl[i].somme >= pl[i].cible && pl[i].somme <= pl[i].cible + 45), 'chaque jour, le plancher couvre la cible sans la dépasser de plus d\'un bloc (' + jours.map(i => i.slice(8) + ':' + pl[i].somme + '/' + pl[i].cible).join(' ') + ')');
  ok(jours.every(i => pl[i].bouts.every(x => x[0] >= 15 && x[1] >= 15)), 'aucun bout de bloc de moins d\'un quart d\'heure, ni côté plancher ni côté bonus');
  ok(pl['2026-12-02'].fin === '08:35' && pl['2026-12-06'].fin === '10:20' && pl['2026-12-11'].fin === '10:05', 'le mercredi 2 il s\'arrête à 08:35, le dimanche 6 à 10:20, le vendredi 11 à 10:05 (' + pl['2026-12-02'].fin + ' · ' + pl['2026-12-06'].fin + ' · ' + pl['2026-12-11'].fin + ')');
  ok(jours.every(i => new RegExp('Palier [123] sur 4 — ton plancher du jour : [^;]* au minuteur, jusqu’à ' + pl[i].fin + ' ;').test(pl[i].premier)), 'la consigne du premier bloc de chaque jour dit la même heure que la Batcave');
  ok(jours.every(i => { const m = /ton plancher du jour : ([^,]*) au minuteur/.exec(pl[i].premier); const c = pl[i].cible, h = Math.floor(c / 60), r = c % 60; return m && m[1] === (h ? (r ? h + ' h ' + (r < 10 ? '0' : '') + r : h + ' h') : r + ' min'); }), 'et le même temps au minuteur que le tableau de bord');

  console.log('\n== 5) Les consignes : le plancher, puis le bonus ==');
  const anki = await C(fr, 'Anki matinal', '2026-12-02', '05:30'), etu = await C(fr, 'Étudier en avance', '2026-12-02', '08:20'), appro = await C(fr, 'Approfondir', '2026-12-02', '13:00');
  ok(/Palier 1 sur 4 — ton plancher du jour : 1 h 48 au minuteur, jusqu’à 08:35 ; la suite de la grille est du bonus\. Ce que tu fais en bonus ne se refait pas le lendemain/.test(anki) && /Rattrapage, jour 1 sur 28/.test(anki), 'le premier bloc du jour 1 : le palier, le plancher, « jour 1 sur 28 »');
  ok(/08:20 → 08:35 : la suite de Cuestionario 3 d’Anatomía \(la fin tout de suite, en bonus : c’est pour aujourd’hui\)\. Bonus, au-delà du plancher : 08:35 → 09:20 : la fin de Cuestionario 3 d’Anatomía\. 09:20 → 10:05 : Láminas 3/.test(etu), 'le bloc où le plancher s\'arrête : la fin du tri et les láminas en bonus, le jour même');
  ok(/^📚 Bonus · Láminas 3 \(fin\) · Anatomía 1\.1 — Bonus \(palier 1 sur 4\), au-delà du plancher du jour — si tu le fais, il compte :/.test(appro), 'un bloc entier au-delà du plancher s\'annonce « Bonus » (' + appro.slice(0, 60) + '…)');
  const es2 = await C(fr, 'Español · gramática', '2026-12-02', '14:00'), es3a = await C(fr, 'Español · gramática', '2026-12-03', '13:00'), es3b = await C(fr, 'Español · escribir', '2026-12-03', '14:00');
  ok(/^Palier 1 sur 4 : les 20 premières minutes sont ton plancher d’espagnol du jour ; la suite du bloc est du bonus\. /.test(es2), 'l\'espagnol du mercredi 2 : les 20 premières minutes (' + es2.slice(0, 70) + '…)');
  ok(/^Palier 1 sur 4 : les 42 premières minutes sont ton plancher d’espagnol du jour/.test(es3a) && /^Bonus \(palier 1 sur 4\) : ton plancher d’espagnol du jour est déjà fait plus tôt\. Si tu fais ce bloc, il compte\./.test(es3b), 'le jeudi 3 : 42 minutes du premier bloc, le second en bonus');
  const pe = await fr.evaluate(() => ['2026-12-02', '2026-12-03', '2026-12-07', '2026-12-12'].map(i => { const p = window.__bcPlancherEs(i), c = window.__bcCibleJour(window.__bcCle(new Date(i + 'T12:00:00').getDay()), i); return [Object.keys(p).reduce((a, k) => a + p[k].plancher, 0), c.es]; }));
  ok(pe.every(x => x[0] >= x[1] && x[0] <= x[1] + 10), 'le plancher d\'espagnol vaut la cible d\'espagnol du jour (' + pe.map(x => x.join('/')).join(' ') + ')');
  const clore = await C(fr, 'Clore le cours du jour', '2026-12-02', '20:25');
  ok(/^Bonus \(palier 1 sur 4\) : ton plancher d’étude du jour est déjà fait plus tôt\. Si tu fais ce bloc, il compte\. /.test(clore), 'la clôture du cours, le soir : en bonus au palier 1');
  const es14 = await C(fr, 'Español · gramática', '2026-12-14', '14:00'), clore16 = await C(fr, 'Clore le cours du jour', '2026-12-16', '20:25');
  ok(!/Palier|Bonus/.test(es14) && !/Palier|Bonus/.test(clore16), 'après le dimanche 13, les consignes redeviennent celles de la grille');
  const sport3 = await C(fr, 'Sport', '2026-12-03', '07:00'), jjb4 = await C(fr, '🥋 JJB', '2026-12-04', '10:30'), sport7 = await C(fr, 'Sport', '2026-12-07', '07:00');
  ok(/^Palier 1 sur 4 : jusqu’au 05 déc\., la séance est facultative\./.test(sport3) && /Séance de référence/.test(sport3), 'la salle du jeudi 3 : facultative au palier 1, la séance de référence ensuite (' + sport3.slice(0, 70) + '…)');
  ok(/^Palier 1 sur 4 : jusqu’au 05 déc\., la séance est facultative/.test(jjb4), 'le JJB du vendredi 4 aussi');
  ok(!/facultative/.test(sport7), 'dès le palier 2, la salle n\'est plus facultative');

  console.log('\n== 6) Le rattrapage sur le plancher : 28 jours, le mardi 29 décembre ==');
  const r29 = await C(fr, 'Anki 1', '2026-12-29', '05:30'), r30 = await C(fr, 'Anki 1', '2026-12-30', '05:30'), r3 = await C(fr, 'Anki 1', '2026-12-03', '05:30'), r4 = await C(fr, 'Étudier en avance', '2026-12-04', '08:20'), r14 = await C(fr, 'Anki 1', '2026-12-14', '05:30');
  ok(/Rattrapage, jour 28 sur 28/.test(r29) && !/Rattrapage, jour/.test(r30 || ''), 'le dernier jour est le mardi 29 décembre ; le 30, la grille ordinaire');
  ok(/Palier 1 sur 4/.test(r3) && /05:45 → 06:25 : Antropología 7/.test(r3) && !/Cuestionario 3/.test(r3) && !/Láminas/.test(r3), 'le jeudi 3 : Antropología 7, et rien du cuestionario de la veille (une échéance du jour même ne se reporte pas)');
  ok(/08:20 → 08:40 : la fin de Cuestionario d’Antropología\. Bonus, au-delà du plancher : 08:40 → 10:05 : Anatomía 1\.1/.test(r4), 'le vendredi 4 : le cuestionario d\'Antropología tient dans le plancher, Anatomía 1.1 en bonus');
  ok(/^📚 [^—]* — Rattrapage, jour 13 sur 28 : \d tema/.test(r14) && !/Palier/.test(r14) && /au minuteur\./.test(r14), 'le lundi 14 : le rattrapage sans palier, sur toute la grille');
  const bonus13 = await fr.evaluate(() => ['2026-12-02', '2026-12-05', '2026-12-09', '2026-12-13'].map(i => { const dow = new Date(i + 'T12:00:00').getDay(); return window.__bcGrille(window.__bcCle(dow), i).filter(b => /Bonus/.test(window.__bcConsigne(b[1], dow, i, b[0]) || '')).length; }));
  ok(bonus13.every(n => n >= 1), 'chaque jour de la montée a au moins un bloc qui dit « bonus » (' + bonus13.join(' ') + ')');
  await ctx.close();
}

console.log('\n== 7) Les blocs manqués et les objectifs suivent le plancher ==');
{
  /* 10:40 le jour 1, rien de fait : le manque se compte sur 40 % des blocs passés, pas sur leur total */
  const { ctx, fr } = await ouvrir('2026-12-02T10:40:00+01:00', DONNEES);
  const plan = await texte(fr, 'dash-plan');
  const m = /Bloc(?:s)? manqué(?:s)?[^·]*?(\d+ h \d+|\d+ h|\d+ min) de révision/.exec(plan || '');
  ok(/manqué/.test(plan) && !/3 h 1\d de révision|3 h 2\d de révision/.test(plan), 'à 10:40 sans une minute, le plan réclame le plancher passé (≈ 1 h 20), pas les 3 h 16 de la matinée entière (' + (m ? m[0] : (plan || '').slice(0, 120)) + ')');
  /* l'objectif de révision de décembre, calculé sur la montée : test48 le chiffre (107,6 h au lieu de 123,4) */
  await ctx.close();
}
{
  /* le plancher fait dans les deux premiers blocs : plus rien de manqué à 10:40 */
  const deb = h => new Date('2026-12-02T' + h + ':00+01:00').getTime();
  const graine = Object.assign({}, DONNEES || {}, {'batcave-sessions': [
    {id:'s1', date:'2026-12-02', type:'cours', label:'Anatomía I', duree:55, debut:deb('05:30'), fin:deb('06:25')},
    {id:'s2', date:'2026-12-02', type:'cours', label:'Anatomía I', duree:55, debut:deb('07:20'), fin:deb('08:15')}]});
  const { ctx, fr } = await ouvrir('2026-12-02T10:40:00+01:00', graine);
  const plan = await texte(fr, 'dash-plan');
  ok(!/manqué/.test(plan), 'avec 1 h 50 faites avant 08:20, rien n\'est manqué à 10:40 : la suite de la matinée était du bonus');
  ok(!/Révision — /.test(plan) || /Révision — 1 h 50 sur 1 h 48/.test(plan), 'et la révision du jour est atteinte (' + ((/Révision — [^⏱📚📋🍅]*/.exec(plan) || [''])[0]).slice(0, 60) + ')');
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
