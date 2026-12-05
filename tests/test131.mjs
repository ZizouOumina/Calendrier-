/* 5 décembre, 15:00, ses mots : « Et en fait, je veux que ça aille crescendo. Selon les règles d'accroche d'une habitude.
   C'est-à-dire avoir un élément déclencheur. Plusieurs paliers de temps. Une facilité dans la tâche, pas forcément ne pas
   faire de chose dure mais avoir une facilité d'exécution. Ensuite base-toi sur d'autres principes ».
   Les accroches : chaque case dit APRÈS QUOI elle se fait (son déclencheur), sa DOSE du jour (les cases qui se mesurent
   entrent petites et montent par crans de trois jours à partir de leur palier), et ce qui la rend FACILE à lancer (la
   préparation, affichée pendant son premier cran). Le jour 1 et les paliers ne bougent pas : rien ne recommence.
   1. Les doses, date par date : rien avant le palier de la case, puis les crans, puis la dose entière.
   2. « Ma journée », vendredi 11 : les cases dans l'ordre de la journée, chacune avec son déclencheur ; « Facile » pendant
      le premier cran seulement ; « ensuite … dès le … » tant qu'il reste un cran.
   3. Cocher une case à dose réduite : la même case (même identifiant), son nom enregistré ne change pas ; la clôture du
      soir rappelle ce qui reste à la dose du jour.
   4. « Plus tard » : la première dose, la date d'entrée et les dates des crans suivants.
   5. Les consignes des blocs : l'eau froide, les étirements, les pages, les formules au déjeuner, la laverie.
   6. Le pas-à-pas embarqué dit la même chose, jour par jour, et place la conversation au même endroit que la case.
   7. Une case qu'il a renommée garde son nom ; une case qu'il a supprimée ne revient dans aucune consigne. */
import { chromium } from 'playwright';
import fs from 'fs';
const URL = 'http://127.0.0.1:8199/host.html';
let errs = 0;
const ok = (c, m) => { if(c) console.log('  ok   ' + m); else { errs++; console.log('  FAIL ' + m); } };
const browser = await chromium.launch();
async function ouvrir(quand, graine){
  const ctx = await browser.newContext({ viewport:{width:1440, height:900}, timezoneId:'Europe/Madrid', locale:'fr-FR' });
  await ctx.addInitScript(() => { window.claude = undefined; });
  if(graine) await ctx.addInitScript(x => { try{ if(!sessionStorage.getItem('__seme')){ Object.keys(x).forEach(k => localStorage.setItem(k, JSON.stringify(x[k]))); sessionStorage.setItem('__seme', '1'); } }catch(e){} }, graine);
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
/* la consigne d'un bloc, à l'heure où la grille du jour le place */
const C = (fr, label, iso) => fr.evaluate(([l, i]) => {
  const dow = new Date(i + 'T12:00:00').getDay(), b = window.__bcGrille(window.__bcCle(dow), i).filter(x => x[1] === l)[0];
  return b ? (window.__bcConsigne(l, dow, i, b[0]) || '') : null;
}, [label, iso]);
const doses = (fr, id, isos) => fr.evaluate(([i, ds]) => ds.map(d => window.__bcDoseCourte(i, d)), [id, isos]);
const libelles = (fr, id, isos) => fr.evaluate(([i, ds]) => { const h = JSON.parse(localStorage.getItem('batcave-habits') || '[]').find(x => x.id === i); return ds.map(d => h ? window.__bcLibelleCase(h, d) : null); }, [id, isos]);
const cases = (fr, sel) => fr.evaluate(s => [...document.querySelectorAll(s + ' > li')].map(li => {
  const cb = li.querySelector('input[data-mj-hab]'), acc = li.querySelector('small.mj-accroche'), sp = li.querySelector('label > span');
  const nom = sp ? [...sp.childNodes].filter(n => n.nodeType === 3).map(n => n.textContent).join('').trim() : '';
  return { id: cb ? cb.getAttribute('data-mj-hab') : '', nom, acc: acc ? acc.textContent : '', tout: li.textContent.replace(/\s+/g, ' ').trim() };
}), sel);
const DONNEES = process.env.DONNEES && fs.existsSync(process.env.DONNEES) ? JSON.parse(fs.readFileSync(process.env.DONNEES, 'utf8')) : null;
const JOURS = ['2026-12-01', '2026-12-04', '2026-12-05', '2026-12-10', '2026-12-11', '2026-12-13', '2026-12-14', '2026-12-16', '2026-12-17', '2026-12-19', '2026-12-20', '2027-02-01'];

console.log('\n== 1) Les doses, date par date : rien avant le palier, puis un cran tous les trois jours ==');
{
  const { ctx, fr } = await ouvrir('2026-12-05T15:10:00+01:00', DONNEES);
  const attendu = {
    'core-etirements':      ['5 min', '', '', '', '2 min', '2 min', '5 min', '5 min', '5 min', '5 min', '5 min', '5 min'],
    'core-es-lectura':      ['20 pages', '', '', '', '5 pages', '5 pages', '10 pages', '10 pages', '20 pages', '20 pages', '20 pages', '20 pages'],
    'core-es-formulas':     ['dix formules', '', '', '', 'trois formules', 'trois formules', 'cinq formules', 'cinq formules', 'dix formules', 'dix formules', 'dix formules', 'dix formules'],
    'core-es-conversacion': ['30 min', '', '', '', '10 min', '10 min', '20 min', '20 min', '30 min', '30 min', '30 min', '30 min'],
    'core-douche-froide':   ['30 à 60 s', '', '', '', '', '', '15 s', '15 s', '30 s', '30 s', '30 à 60 s', '30 à 60 s']
  };
  for(const id of Object.keys(attendu)){
    const d = await doses(fr, id, JOURS);
    ok(JSON.stringify(d) === JSON.stringify(attendu[id]), id + ' : ' + d.map(x => x || '—').join(' · '));
  }
  const lib = await libelles(fr, 'core-es-lectura', JOURS);
  ok(lib[0] === '20 pages lues en espagnol' && lib[4] === '5 pages lues en espagnol' && lib[6] === '10 pages lues en espagnol' && lib[8] === '20 pages lues en espagnol' && lib[11] === '20 pages lues en espagnol',
     'le nom de la case suit : 5 pages le 11, 10 le 14, 20 dès le 17 (' + [lib[4], lib[6], lib[8]].join(' · ') + ')');
  ok(lib[2] === '5 pages lues en espagnol', 'avant son palier, la case en attente s\'annonce à sa première dose (' + lib[2] + ')');
  const et = await libelles(fr, 'core-etirements', JOURS), fo = await libelles(fr, 'core-es-formulas', JOURS), na = await libelles(fr, 'core-es-conversacion', JOURS), fr2 = await libelles(fr, 'core-douche-froide', JOURS);
  ok(et[4] === 'Étirements — 2 min' && et[6] === 'Étirements faits', 'les étirements : 2 min du 11 au 13, la case entière dès le 14 (' + et[4] + ' · ' + et[6] + ')');
  ok(fo[4] === 'Trois formules du jour' && fo[6] === 'Cinq formules du jour' && fo[8] === 'Les dix formules du jour', 'les formules : trois, cinq, puis dix (' + [fo[4], fo[6], fo[8]].join(' · ') + ')');
  ok(na[4] === '10 min en espagnol avec un natif' && na[6] === '20 min en espagnol avec un natif' && na[8] === '30 min en espagnol avec un natif', 'la conversation : 10, 20, puis 30 min (' + [na[4], na[6], na[8]].join(' · ') + ')');
  ok(fr2[6] === 'Douche froide — 15 s en fin de douche' && fr2[8] === 'Douche froide — 30 s en fin de douche' && fr2[10] === 'Douche froide — 30 à 60 s en fin de douche', 'l\'eau froide : 15 s le 14, 30 s le 17, 30 à 60 s le 20');
  const h = await fr.evaluate(() => JSON.parse(localStorage.getItem('batcave-habits') || '[]').filter(x => /^core-(es-|etirements|douche-froide)/.test(x.id)).map(x => x.label).sort());
  ok(JSON.stringify(h) === JSON.stringify(['20 pages lues en espagnol', '30 min en espagnol avec un natif', 'Douche froide — 30 à 60 s en fin de douche', 'Les dix formules du jour', 'Étirements faits'].sort()),
     'les noms enregistrés ne changent pas : la dose n\'est qu\'un affichage');
  await ctx.close();
}

console.log('\n== 2) « Ma journée », vendredi 11 décembre : le déclencheur, la dose, « Facile », « ensuite » ==');
let ETAT = null;
{
  const { ctx, page, fr } = await ouvrir('2026-12-11T05:25:00+01:00', DONNEES);
  await aller(fr, page, 'journee');
  const L = await cases(fr, '#mj-cases ul.mj-hab.mj-acc');
  const par = {}; L.forEach((x, i) => { par[x.id] = Object.assign({rang: i}, x); });
  ok(L.length >= 13 && L.every(x => x.acc), L.length + ' cases du jour, chacune avec son déclencheur');
  const ordre = ['core-fajr', 'core-sadaqah', 'core-es-formulas', 'core-dhuhr', 'core-asr', 'core-maghrib', 'core-isha', 'core-ecran', 'core-etirements', 'core-es-lectura'];
  ok(ordre.every(id => par[id]) && ordre.every((id, i) => i === 0 || par[ordre[i - 1]].rang < par[id].rang), 'dans l\'ordre de la journée : ' + L.map(x => x.id.replace('core-', '')).join(' · '));
  ok(L[L.length - 1].id === 'core-es-lectura', 'la dernière case du jour : la lecture, après les étirements');
  ok(/^À \d\d:\d\d$/.test(par['core-fajr'].acc) && /^À la mosquée, à \d\d:\d\d$/.test(par['core-dhuhr'].acc), 'une prière dit son heure ; le vendredi, Dhuhr se fait à la mosquée (' + par['core-fajr'].acc + ' · ' + par['core-dhuhr'].acc + ')');
  const e = par['core-etirements'], l = par['core-es-lectura'], f = par['core-es-formulas'], n = par['core-es-conversacion'];
  ok(e.nom.indexOf('Étirements — 2 min') > -1 && /^À 21:00, dès que le téléphone est en charge · Facile : .+ · ensuite 5 min dès le 14 déc\.$/.test(e.acc), 'les étirements : ' + e.nom + ' — ' + e.acc);
  ok(l.nom.indexOf('5 pages lues en espagnol') > -1 && /^Après les étirements, sur papier · Facile : .+ · ensuite 10 pages dès le 14 déc\., 20 pages dès le 17 déc\.$/.test(l.acc), 'la lecture : ' + l.nom + ' — ' + l.acc);
  ok(f.nom.indexOf('Trois formules du jour') > -1 && /^Au déjeuner, pendant que ton repas chauffe · Facile : .+ · ensuite cinq formules dès le 14 déc\., dix formules dès le 17 déc\.$/.test(f.acc), 'les formules : ' + f.nom + ' — ' + f.acc);
  ok(n && n.nom.indexOf('10 min en espagnol avec un natif') > -1 && /ensuite 20 min dès le 14 déc\., 30 min dès le 17 déc\.$/.test(n.acc), 'la conversation : ' + (n && n.nom) + ' — ' + (n && n.acc));
  const s = par['core-sadaqah'], t = par['core-ecran'];
  ok(s.acc === 'Au petit-déjeuner, après ta page de Coran' && t.acc === 'À 21:00, après la clôture du jour', 'une case du palier 1, six jours après son entrée : le déclencheur seul, plus de « Facile » (' + s.acc + ')');
  const R = await cases(fr, '#mj-routine ul.mj-hab.mj-acc');
  const lit = R.filter(x => x.id === 'core-lit')[0], cre = R.filter(x => x.id === 'core-creatine')[0];
  ok(lit && lit.acc === 'Au réveil, après ton verre d’eau' && cre && cre.acc === 'Avec le dîner', 'la routine aussi : le lit au réveil, la créatine avec le dîner');
  ok(await fr.evaluate(() => { const u = document.querySelector('#mj-cases ul.mj-acc'); return !!u && getComputedStyle(u.querySelector('small.mj-accroche')).display !== 'none' && u.scrollWidth <= u.clientWidth + 1; }), 'la liste ne déborde pas');
  const rate = await fr.evaluate(() => { const x = document.querySelector('#mj-cases #mj-rate'); return x ? {t: x.textContent, vu: x.getBoundingClientRect().height > 0} : null; });
  ok(rate && rate.vu && /^Déclencheur raté : la plus petite version au suivant, le jour même\. Un jour manqué n’efface rien/.test(rate.t), 'sous les cases du jour, la règle du déclencheur raté');

  console.log('\n== 3) Cocher une case à dose réduite ==');
  await fr.evaluate(() => document.querySelector('#mj-cases input[data-mj-hab="core-es-lectura"]').click());
  await page.waitForTimeout(250);
  const ap = await fr.evaluate(() => ({ fait: !!document.querySelector('#mj-cases li.fait input[data-mj-hab="core-es-lectura"]'), compte: (document.getElementById('mj-cases-compte') || {}).textContent || '',
                                       nom: (JSON.parse(localStorage.getItem('batcave-habits') || '[]').find(x => x.id === 'core-es-lectura') || {}).label }));
  ok(ap.fait && /^1 \/ \d+$/.test(ap.compte) && ap.nom === '20 pages lues en espagnol', 'les 5 pages cochées : la case est faite (' + ap.compte + '), son nom enregistré reste « ' + ap.nom + ' »');
  /* tout le reste coché, sauf les trois autres cases à dose : la clôture les rappelle à la dose du jour */
  await fr.evaluate(() => { [...document.querySelectorAll('#mj-cases input[data-mj-hab], #mj-routine input[data-mj-hab]')].map(c => c.getAttribute('data-mj-hab')).filter(id => ['core-es-formulas', 'core-es-conversacion', 'core-etirements'].indexOf(id) < 0).forEach(id => { const c = document.querySelector('input[data-mj-hab="' + id + '"]'); if(c && !c.checked) c.click(); }); });
  await page.waitForTimeout(250);
  await fr.evaluate(() => document.getElementById('bc-cloture').click());
  await page.waitForTimeout(300);
  const rappel = await fr.evaluate(() => (document.getElementById('cl-journee') || {}).textContent || '');
  ok(/Trois formules du jour/.test(rappel) && /10 min en espagnol avec un natif/.test(rappel) && /Étirements — 2 min/.test(rappel) && !/dix formules|30 min en espagnol|Étirements faits/.test(rappel), 'la clôture rappelle ce qui reste à la dose du jour : ' + rappel);
  ETAT = await fr.evaluate(() => { const o = {}; for(let i = 0; i < localStorage.length; i++){ const k = localStorage.key(i); try{ o[k] = JSON.parse(localStorage.getItem(k)); }catch(err){} } return o; });
  await ctx.close();
}

console.log('\n== 4) « Plus tard », dimanche 6 : la première dose et les dates des crans ==');
{
  const { ctx, page, fr } = await ouvrir('2026-12-06T05:25:00+01:00', DONNEES);
  await aller(fr, page, 'journee');
  const pt = await fr.evaluate(() => { const d = document.getElementById('mj-plus-tard'); if(!d) return null; d.open = true; return { sommaire: d.querySelector('summary').textContent, items: [...d.querySelectorAll('ul > li')].map(li => li.textContent.replace(/\s+/g, ' ').trim()) }; });
  ok(pt && /^Plus tard : \d+ cases qui attendent leur palier$/.test(pt.sommaire), pt ? pt.sommaire : 'pas de « Plus tard »');
  const a = m => (pt ? pt.items : []).filter(x => x.indexOf(m) > -1)[0] || '';
  ok(/5 pages lues en espagnol palier 3, dès le 11 déc\. · ensuite 10 pages dès le 14 déc\., 20 pages dès le 17 déc\./.test(a('pages lues')), a('pages lues'));
  ok(/Étirements — 2 min palier 3, dès le 11 déc\. · ensuite 5 min dès le 14 déc\./.test(a('Étirements')), a('Étirements'));
  ok(/Douche froide — 15 s en fin de douche palier 4, dès le 14 déc\. · ensuite 30 s dès le 17 déc\., 30 à 60 s dès le 20 déc\./.test(a('Douche froide')), a('Douche froide'));
  ok(/Lit fait palier 2, dès le 08 déc\.$/.test(a('Lit fait')), 'une case sans dose : son palier et sa date, rien de plus (' + a('Lit fait') + ')');
  const L = await cases(fr, '#mj-cases ul.mj-hab.mj-acc');
  const pe = L.filter(x => x.id === 'core-pesee-dim')[0], ph = L.filter(x => x.id === 'core-photos-dim')[0];
  ok(pe && ph && L.indexOf(pe) === 0 && L.indexOf(ph) === 1 && /Facile : la balance reste devant le lavabo/.test(pe.acc) && ph.acc === 'Juste après la pesée', 'le dimanche s\'ouvre sur la pesée, puis les photos : ' + (pe && pe.acc));
  const lu = L.filter(x => x.id === 'core-lumiere')[0];
  ok(lu && /^À 08:00, fenêtre grande ouverte · Facile : une alarme à 08:00, pendant ton bloc$/.test(lu.acc), 'un jour sans salle, la lumière : ' + (lu && lu.acc));
  await ctx.close();
}
{
  /* un jour de salle facultative (palier 1) : la marche de vingt minutes porte la lumière si la séance saute */
  const { ctx, page, fr } = await ouvrir('2026-12-07T05:25:00+01:00', DONNEES);
  await aller(fr, page, 'journee');
  const L = await cases(fr, '#mj-cases ul.mj-hab.mj-acc'), lu = L.filter(x => x.id === 'core-lumiere')[0];
  ok(lu && /^Sur le retour de la salle, à pied — sans la salle, pendant ta marche de vingt minutes/.test(lu.acc), 'lundi 7, la salle facultative : ' + (lu && lu.acc));
  await ctx.close();
}

console.log('\n== 5) Les consignes des blocs suivent la dose du jour ==');
{
  const { ctx, fr } = await ouvrir('2026-12-05T15:10:00+01:00', DONNEES);
  const d = {};
  for(const i of ['2026-12-09', '2026-12-14', '2026-12-16', '2026-12-18', '2026-12-20']) d[i] = await C(fr, 'Douche + préparation', i);
  ok(!/eau froide/.test(d['2026-12-09']) && !/eau froide/.test(d['2026-12-14']), 'mercredi 9 (avant le palier de la case) et lundi 14 (pas un jour d\'eau froide) : la douche n\'en parle pas');
  ok(/ ; pour finir, 15 s d'eau froide\. Sèche/.test(d['2026-12-16']) && / ; pour finir, 30 s d'eau froide\. Sèche/.test(d['2026-12-18']) && / ; pour finir, 30 à 60 s d'eau froide\. Sèche/.test(d['2026-12-20']), 'mercredi 16 : 15 s ; vendredi 18 : 30 s ; dimanche 20 : 30 à 60 s');
  const s9 = await C(fr, '🚿 Douche du soir', '2026-12-09'), s16 = await C(fr, '🚿 Douche du soir', '2026-12-16');
  ok(!/eau froide/.test(s9) && /aux pieds\. Sèche en tamponnant/.test(s9) && /la fin à l'eau froide \(dimanche, mercredi, vendredi\) se fait le matin/.test(s16), 'la douche du soir ne renvoie à l\'eau froide du matin qu\'une fois la case ouverte');
  const e = {};
  for(const i of ['2026-12-05', '2026-12-10', '2026-12-11', '2026-12-14', '2026-12-17']) e[i] = await C(fr, '📖 Écran off — lecture papier', i);
  ok(/noir complet\. Un livre papier, sans objectif de pages\.$/.test(e['2026-12-05']) && /Un livre papier, sans objectif de pages\.$/.test(e['2026-12-10']) && !/étirements/.test(e['2026-12-10']), 'avant le palier 3, l\'écran coupé ne demande qu\'un livre papier');
  ok(/noir complet\. Tes 2 min d'étirements\. Tes 5 pages en espagnol, sur papier\.$/.test(e['2026-12-11']), 'vendredi 11 : « Tes 2 min d\'étirements. Tes 5 pages en espagnol, sur papier. »');
  ok(/Tes 5 min d'étirements\. Tes 10 pages en espagnol, sur papier\.$/.test(e['2026-12-14']) && /Tes 5 min d'étirements\. Tes vingt pages en espagnol, sur papier\.$/.test(e['2026-12-17']), 'lundi 14 : 5 min et 10 pages ; jeudi 17 : 5 min et vingt pages');
  const m = {};
  for(const i of ['2026-12-10', '2026-12-11', '2026-12-13', '2026-12-14', '2026-12-17']) m[i] = await C(fr, 'Déjeuner', i);
  ok(!/formules/.test(m['2026-12-10']), 'jeudi 10 : le déjeuner ne parle pas encore des formules');
  ok(/ Pendant que ça chauffe : tes trois formules du jour \(Anki, paquet Español\)\.$/.test(m['2026-12-11']) && / Pendant que ça cuit : tes trois formules du jour \(Anki, paquet Español\)\.$/.test(m['2026-12-13']), 'vendredi 11 : trois formules pendant que ça chauffe ; dimanche 13, repas frais : pendant que ça cuit');
  ok(/tes cinq formules du jour/.test(m['2026-12-14']) && /tes dix formules du jour/.test(m['2026-12-17']), 'cinq le 14, dix le 17');
  const b6 = await C(fr, '🍲 Batch cooking de la semaine', '2026-12-06'), b13 = await C(fr, '🍲 Batch cooking de la semaine', '2026-12-13'), b20 = await C(fr, '🍲 Batch cooking de la semaine', '2026-12-20');
  ok(/\)\. Un livre papier pendant que ça tourne ; de retour/.test(b6) && /\)\. Tes 5 pages en espagnol pendant que ça tourne ; de retour/.test(b13) && /\)\. Tes 20 pages en espagnol pendant que ça tourne ; de retour/.test(b20), 'la laverie : un livre papier le 6, 5 pages le 13, 20 pages le 20');
  await ctx.close();
}

console.log('\n== 6) Le pas-à-pas embarqué dit la même chose, jour par jour ==');
{
  const { ctx, fr } = await ouvrir('2026-12-05T15:10:00+01:00', DONNEES);
  const r = await fr.evaluate(() => {
    const D = JSON.parse(document.getElementById('journees-guide').textContent), J = [];
    D.semaines.forEach(s => s.jours.forEach(j => J.push(j)));
    const habits = JSON.parse(localStorage.getItem('batcave-habits') || '[]'), natif = habits.find(x => x.id === 'core-es-conversacion');
    const txt = r => (r.titre + ' ' + (r.d || '') + ' ' + (r.pas || []).join(' '));
    const out = { jours: J.length, ecarts: [], anciens: 0, natifVus: 0, natifEcarts: [], commune: D.chaqueJour, par: {} };
    J.forEach(j => {
      const dose = id => window.__bcDoseCourte(id, j.iso), tout = j.rows.map(txt).join(' ');
      if(/Les 5 dernières minutes : les dix formules/.test(tout)) out.anciens++;
      const ec = j.rows.filter(r => r.titre === 'Écrans coupés')[0], pas = ec ? (ec.pas || []) : [];
      const et = dose('core-etirements'), pg = dose('core-es-lectura'), fo = dose('core-es-formulas'), na = dose('core-es-conversacion'), fd = dose('core-douche-froide');
      if(!ec) out.ecarts.push(j.iso + ' : pas de ligne « Écrans coupés »');
      if(et ? pas.indexOf(et + ' d’étirements.') < 0 : pas.some(p => /étirements/.test(p))) out.ecarts.push(j.iso + ' étirements : ' + pas.join(' | '));
      if(pas.indexOf(pg ? 'Tes ' + pg + ' en espagnol, sur papier.' : 'Un livre papier, sans objectif de pages.') < 0) out.ecarts.push(j.iso + ' pages : ' + pas.join(' | '));
      const dej = j.rows.filter(r => /^Déjeuner/.test(r.titre))[0], pd = dej ? (dej.pas || []) : [];
      if(fo ? !pd.some(p => new RegExp('^Pendant que ça (chauffe|cuit) : tes ' + fo + ' du jour \\(Anki, paquet Español\\)\\.$').test(p)) : /formules/.test(tout)) out.ecarts.push(j.iso + ' formules : ' + pd.join(' | '));
      const froide = j.notes.filter(n => /eau froide/.test(n))[0] || '';
      if(froide && froide !== 'Douche du matin : finis par ' + fd + ' d’eau froide.') out.ecarts.push(j.iso + ' eau froide : ' + froide + ' (dose ' + fd + ')');
      if(!fd && /eau froide/.test(j.rows.filter(r => /douche/i.test(r.titre)).map(txt).join(' '))) out.ecarts.push(j.iso + ' : une douche parle d’eau froide avant le palier de la case');
      /* la conversation : la ligne du pas-à-pas et le déclencheur de la case, les jours où la grille vivante est celle du guide */
      const dow = new Date(j.iso + 'T12:00:00').getDay(), sig = window.__bcGrille(window.__bcCle(dow), j.iso).map(b => b[0] + ' ' + b[1]).join('|');
      const ligne = j.rows.filter(r => /d’espagnol avec un natif/.test(txt(r)))[0];
      if(na && !ligne) out.ecarts.push(j.iso + ' : la conversation n’a pas sa ligne');
      if(!na && ligne) out.ecarts.push(j.iso + ' : la conversation a une ligne avant son palier');
      if(ligne && txt(ligne).indexOf('tes ' + na + ' d’espagnol avec un natif') < 0 && txt(ligne).indexOf('Tes ' + na + ' d’espagnol avec un natif') < 0) out.ecarts.push(j.iso + ' : la conversation n’est pas à ' + na + ' : ' + txt(ligne).slice(-120));
      if(na && ligne && natif && sig === j.sig){
        const a = window.__bcAccroche(natif, j.iso).apres, m = /^À (\d\d:\d\d), /.exec(a);
        const juste = m ? ligne.t === m[1] : (/^En cours/.test(a) ? ligne.titre === 'Départ pour le cours' : (/^Au JJB/.test(a) ? /^JJB/.test(ligne.titre) : (/^Après le dîner/.test(a) ? ligne.titre === 'Dîner' : false)));
        out.natifVus++;
        if(!juste) out.natifEcarts.push(j.iso + ' : la case dit « ' + a + ' », le pas-à-pas ' + ligne.t + ' ' + ligne.titre);
      }
      out.par[j.iso] = { chaque: j.chaque || null, pas };
    });
    return out;
  });
  ok(r.jours >= 50 && r.ecarts.length === 0, r.jours + ' jours : les étirements, les pages, les formules et l\'eau froide à la dose de la Batcave' + (r.ecarts.length ? ' — ' + r.ecarts.slice(0, 4).join(' ; ') : ''));
  ok(r.anciens === 0, 'plus de « Les 5 dernières minutes : les dix formules » : un seul déclencheur, le déjeuner');
  ok(r.natifVus >= 20 && r.natifEcarts.length === 0, r.natifVus + ' jours comparés : la conversation est au même endroit dans la case et dans le pas-à-pas' + (r.natifEcarts.length ? ' — ' + r.natifEcarts.slice(0, 4).join(' ; ') : ''));
  const c5 = r.par['2026-12-05'].chaque, c11 = r.par['2026-12-11'].chaque, c18 = r.par['2026-12-18'].chaque;
  ok(JSON.stringify(c5) === JSON.stringify(['Lumière du matin', 'Les cinq prières', 'Téléphone hors de la chambre', 'Sadaqah']), 'samedi 5, « chaque jour » : les quatre cases du palier 1 (' + (c5 || []).join(' · ') + ')');
  ok(c11 && c11.indexOf('Étirements, 2 min') > -1 && c11.indexOf('10 min d’espagnol avec un natif') > -1 && c11.indexOf('Trois formules') > -1 && c11.indexOf('5 pages en espagnol') > -1 && c11.length === 9, 'vendredi 11 : neuf cases, à leur dose (' + (c11 || []).join(' · ') + ')');
  ok(c18 === null && r.commune.indexOf('20 pages en espagnol') > -1, 'vendredi 18, la dose entière : la liste commune');
  await ctx.close();
}

console.log('\n== 7) Une case renommée garde son nom ; une case supprimée ne revient nulle part ==');
{
  const etat = JSON.parse(JSON.stringify(ETAT));
  etat['batcave-habits'] = etat['batcave-habits'].filter(h => h.id !== 'core-es-formulas').map(h => h.id === 'core-es-lectura' ? Object.assign({}, h, {label: '15 pages lues en espagnol'}) : h);
  const { ctx, page, fr } = await ouvrir('2026-12-12T05:25:00+01:00', etat);
  const lib = await libelles(fr, 'core-es-lectura', ['2026-12-12', '2026-12-20']);
  ok(lib[0] === '15 pages lues en espagnol' && lib[1] === '15 pages lues en espagnol', 'la case qu\'il a renommée garde son nom, sans dose imposée (' + lib[0] + ')');
  const dej = await C(fr, 'Déjeuner', '2026-12-12'), f = await doses(fr, 'core-es-formulas', ['2026-12-12', '2026-12-20']);
  ok(f[0] === '' && f[1] === '' && !/formules/.test(dej), 'les formules supprimées : ni dose, ni phrase au déjeuner');
  await aller(fr, page, 'journee');
  const L = await cases(fr, '#mj-cases ul.mj-hab.mj-acc');
  ok(!L.some(x => x.id === 'core-es-formulas') && L.some(x => x.id === 'core-es-lectura' && x.nom.indexOf('15 pages lues en espagnol') > -1 && /^Après les étirements, sur papier/.test(x.acc)), '« Ma journée » : pas de case « formules », et la lecture sous son nom à lui, avec son déclencheur');
  await ctx.close();
}

await browser.close();
console.log(errs ? '\nÉCHEC : ' + errs + ' erreur(s)' : '\nTOUT EST VERT');
process.exit(errs ? 1 : 0);
