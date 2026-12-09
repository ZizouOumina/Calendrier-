/* 5 décembre, 15:00, ses mots : « Et en fait, je veux que ça aille crescendo. Selon les règles d'accroche d'une habitude.
   C'est-à-dire avoir un élément déclencheur. Plusieurs paliers de temps. Une facilité dans la tâche, pas forcément ne pas
   faire de chose dure mais avoir une facilité d'exécution. Ensuite base-toi sur d'autres principes ».
   Les accroches : chaque case dit APRÈS QUOI elle se fait (son déclencheur), sa DOSE du jour (les cases qui se mesurent
   entrent petites et montent par crans de trois jours à partir de leur palier), et ce qui la rend FACILE à lancer (la
   préparation, affichée pendant son premier cran). Le jour 1 et les paliers ne bougent pas : rien ne recommence.
   1. Les doses, date par date : rien avant le palier de la case, puis les crans, puis la dose entière.
   2. « Ma journée », mardi 15 : les cases dans l'ordre de la journée, chacune avec son déclencheur ; « Facile » pendant
      le premier cran seulement ; « ensuite … dès le … » tant qu'il reste un cran.
   3. Cocher une case à dose réduite : la même case (même identifiant), son nom enregistré ne change pas ; la clôture du
      soir rappelle ce qui reste à la dose du jour.
   4. « Plus tard » : la première dose, la date d'entrée et les dates des crans suivants.
   5. Les consignes des blocs : l'eau froide, les étirements, les pages, les formules au déjeuner, la laverie.
   6. Le pas-à-pas embarqué dit la même chose, jour par jour, et place la conversation au même endroit que la case.
   7. Une case qu'il a renommée garde son nom ; une case qu'il a supprimée ne revient dans aucune consigne.
   8 décembre : la montée repart le mercredi 9 -- le jour 1 reste le mercredi 2, rien n'est dû du 2 au 8. Les paliers
   glissent de quatre jours : le palier 1 du mercredi 9 au vendredi 11, le palier 2 du samedi 12 au lundi 14, le palier 3
   (les cases à dose) du mardi 15 au jeudi 17, la grille entière le vendredi 18. Les crans suivent : 15, 18, 21, et le
   24 pour l'eau froide (anciennement 11, 14, 17 et 20). Chaque scénario se lit au jour qui garde son sens :
   - le premier jour du palier 3, hier un vendredi (le 11), est un mardi (le 15) : « Ma journée » se lit ce mardi, et le
     Dhuhr du vendredi à la mosquée se lit le vendredi 11, avec « Plus tard » ;
   - « Plus tard » se lit le vendredi 11 (palier 1, un jour d'eau froide sans salle), la salle facultative le jeudi 10 ;
   - le dimanche de la pesée et des photos reste le 6 : les photos ne sont dues que le 6 décembre puis le 3 janvier, et
     le « Facile » de la pesée ne s'affiche que pendant son premier cran (jusqu'au vendredi 11) ;
   - le premier cran du palier 3 n'a plus de dimanche : le repas frais et la laverie se lisent au cran suivant (le
     dimanche 20 : cinq formules, 10 pages) ;
   - le soir du départ (mercredi 9, la nuit blanche) n'a pas de lecture : la consigne datée et le pas-à-pas le disent
     tous les deux, et le test le vérifie à part ;
   - le pas-à-pas embarqué a 47 jours, du mercredi 9 décembre au dimanche 24 janvier.
   8 décembre, 23:45, ses mots : « on abandonne l'apprentissage de l'espagnol, je ferai ça au S2 ». Les trois cases
   d'espagnol (les pages, les formules, le natif) sont en pause du mercredi 9 décembre au dimanche 24 janvier (ES_PAUSE) :
   ni dose, ni case, ni consigne pendant la pause ; la dose entière au retour. Les crans se lisent désormais sur les
   étirements et l'eau froide ; le jeudi 10 est un repos (la lumière se prend pendant la marche de 06:40). */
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
/* 8 décembre : la montée repart le mercredi 9 -- avant le jour 1, la veille du départ (mardi 8), le départ (mercredi 9),
   la veille du palier 3 (lundi 14), puis chaque cran à son premier et à son dernier jour : 15-17, 18-20, 21-23, et le 24 */
const JOURS = ['2026-12-01', '2026-12-08', '2026-12-09', '2026-12-14', '2026-12-15', '2026-12-17', '2026-12-18', '2026-12-20', '2026-12-21', '2026-12-23', '2026-12-24', '2027-02-01'];

console.log('\n== 1) Les doses, date par date : rien avant le palier, puis un cran tous les trois jours ==');
{
  const { ctx, fr } = await ouvrir('2026-12-09T15:10:00+01:00', DONNEES);
  const attendu = {
    'core-etirements':      ['5 min', '', '', '', '2 min', '2 min', '5 min', '5 min', '5 min', '5 min', '5 min', '5 min'],
    /* 8 décembre, 23:45 : l'espagnol en pause du 9 décembre au 24 janvier -- aucune dose ; le 1er février, la dose entière */
    'core-es-lectura':      ['20 pages', '', '', '', '', '', '', '', '', '', '', '20 pages'],
    'core-es-formulas':     ['dix formules', '', '', '', '', '', '', '', '', '', '', 'dix formules'],
    'core-es-conversacion': ['30 min', '', '', '', '', '', '', '', '', '', '', '30 min'],
    'core-douche-froide':   ['30 à 60 s', '', '', '', '', '', '15 s', '15 s', '30 s', '30 s', '30 à 60 s', '30 à 60 s']
  };
  for(const id of Object.keys(attendu)){
    const d = await doses(fr, id, JOURS);
    ok(JSON.stringify(d) === JSON.stringify(attendu[id]), id + ' : ' + d.map(x => x || '—').join(' · '));
  }
  const lib = await libelles(fr, 'core-es-lectura', JOURS);
  ok(lib[0] === '20 pages lues en espagnol' && lib[11] === '20 pages lues en espagnol', 'la lecture en espagnol, avant et après la pause : son nom entier (' + lib[11] + ')');
  const et = await libelles(fr, 'core-etirements', JOURS), fo = await libelles(fr, 'core-es-formulas', JOURS), na = await libelles(fr, 'core-es-conversacion', JOURS), fr2 = await libelles(fr, 'core-douche-froide', JOURS);
  ok(et[4] === 'Étirements — 2 min' && et[6] === 'Étirements faits', 'les étirements : 2 min du 15 au 17, la case entière dès le 18 (' + et[4] + ' · ' + et[6] + ')');
  ok(et[2] === 'Étirements — 2 min', 'avant son palier, la case en attente s\'annonce à sa première dose (' + et[2] + ')');
  ok(fo[11] === 'Les dix formules du jour' && na[11] === '30 min en espagnol avec un natif', 'au retour de l\'espagnol, les formules et le natif à la dose entière (' + fo[11] + ' · ' + na[11] + ')');
  ok(fr2[6] === 'Douche froide — 15 s en fin de douche' && fr2[8] === 'Douche froide — 30 s en fin de douche' && fr2[10] === 'Douche froide — 30 à 60 s en fin de douche', 'l\'eau froide : 15 s le 18, 30 s le 21, 30 à 60 s le 24');
  const h = await fr.evaluate(() => JSON.parse(localStorage.getItem('batcave-habits') || '[]').filter(x => /^core-(es-|etirements|douche-froide)/.test(x.id)).map(x => x.label).sort());
  ok(JSON.stringify(h) === JSON.stringify(['20 pages lues en espagnol', '30 min en espagnol avec un natif', 'Douche froide — 30 à 60 s en fin de douche', 'Les dix formules du jour', 'Étirements faits'].sort()),
     'les noms enregistrés ne changent pas : la dose n\'est qu\'un affichage');
  await ctx.close();
}

console.log('\n== 2) « Ma journée », mardi 15 décembre : le déclencheur, la dose, « Facile », « ensuite » ==');
let ETAT = null;
{
  /* 8 décembre : la montée repart le mercredi 9 -- le premier jour du palier 3 est le mardi 15 */
  const { ctx, page, fr } = await ouvrir('2026-12-15T05:25:00+01:00', DONNEES);
  await aller(fr, page, 'journee');
  const L = await cases(fr, '#mj-cases ul.mj-hab.mj-acc');
  const par = {}; L.forEach((x, i) => { par[x.id] = Object.assign({rang: i}, x); });
  /* 8 décembre, 23:45 : les trois cases d'espagnol en pause -- dix cases ce mardi, les étirements les dernières */
  ok(L.length >= 10 && L.every(x => x.acc), L.length + ' cases du jour, chacune avec son déclencheur');
  const ordre = ['core-fajr', 'core-sadaqah', 'core-dhuhr', 'core-asr', 'core-maghrib', 'core-isha', 'core-ecran', 'core-etirements'];
  ok(ordre.every(id => par[id]) && ordre.every((id, i) => i === 0 || par[ordre[i - 1]].rang < par[id].rang), 'dans l\'ordre de la journée : ' + L.map(x => x.id.replace('core-', '')).join(' · '));
  ok(L[L.length - 1].id === 'core-etirements', 'la dernière case du jour : les étirements');
  ok(!L.some(x => /^core-es-/.test(x.id)), 'aucune case d\'espagnol : en pause jusqu\'au S2');
  /* le mardi, Dhuhr se fait chez lui, à son heure ; le vendredi à la mosquée : c'est lu le vendredi 11, avec « Plus tard » */
  ok(/^À \d\d:\d\d$/.test(par['core-fajr'].acc) && /^À \d\d:\d\d$/.test(par['core-dhuhr'].acc), 'une prière dit son heure (' + par['core-fajr'].acc + ' · ' + par['core-dhuhr'].acc + ')');
  const e = par['core-etirements'];
  ok(e.nom.indexOf('Étirements — 2 min') > -1 && /^À 21:00, dès que le téléphone est en charge · Facile : .+ · ensuite 5 min dès le 18 déc\.$/.test(e.acc), 'les étirements : ' + e.nom + ' — ' + e.acc);
  const s = par['core-sadaqah'], t = par['core-ecran'];
  ok(s.acc === 'Au petit-déjeuner, après ta page de Coran' && t.acc === 'À 21:00, après la clôture du jour', 'une case du palier 1, six jours après son entrée : le déclencheur seul, plus de « Facile » (' + s.acc + ')');
  const R = await cases(fr, '#mj-routine ul.mj-hab.mj-acc');
  const lit = R.filter(x => x.id === 'core-lit')[0], cre = R.filter(x => x.id === 'core-creatine')[0];
  ok(lit && lit.acc === 'Au réveil, après ton verre d’eau' && cre && cre.acc === 'Avec le dîner', 'la routine aussi : le lit au réveil, la créatine avec le dîner');
  ok(await fr.evaluate(() => { const u = document.querySelector('#mj-cases ul.mj-acc'); return !!u && getComputedStyle(u.querySelector('small.mj-accroche')).display !== 'none' && u.scrollWidth <= u.clientWidth + 1; }), 'la liste ne déborde pas');
  const rate = await fr.evaluate(() => { const x = document.querySelector('#mj-cases #mj-rate'); return x ? {t: x.textContent, vu: x.getBoundingClientRect().height > 0} : null; });
  ok(rate && rate.vu && /^Déclencheur raté : la plus petite version au suivant, le jour même\. Un jour manqué n’efface rien/.test(rate.t), 'sous les cases du jour, la règle du déclencheur raté');

  console.log('\n== 3) Cocher une case à dose réduite ==');
  /* 8 décembre, 23:45 : la lecture en espagnol en pause -- la case à dose réduite, ce mardi, ce sont les étirements (2 min) :
     cochée, elle est faite et garde son nom ; décochée, la clôture la rappelle à sa dose */
  await fr.evaluate(() => document.querySelector('#mj-cases input[data-mj-hab="core-etirements"]').click());
  await page.waitForTimeout(250);
  const ap = await fr.evaluate(() => ({ fait: !!document.querySelector('#mj-cases li.fait input[data-mj-hab="core-etirements"]'), compte: (document.getElementById('mj-cases-compte') || {}).textContent || '',
                                       nom: (JSON.parse(localStorage.getItem('batcave-habits') || '[]').find(x => x.id === 'core-etirements') || {}).label }));
  ok(ap.fait && /^1 \/ \d+$/.test(ap.compte) && ap.nom === 'Étirements faits', 'les 2 min cochées : la case est faite (' + ap.compte + '), son nom enregistré reste « ' + ap.nom + ' »');
  await fr.evaluate(() => document.querySelector('#mj-cases input[data-mj-hab="core-etirements"]').click());
  await page.waitForTimeout(250);
  /* tout le reste coché, sauf la case à dose : la clôture la rappelle à la dose du jour */
  await fr.evaluate(() => { [...document.querySelectorAll('#mj-cases input[data-mj-hab], #mj-routine input[data-mj-hab]')].map(c => c.getAttribute('data-mj-hab')).filter(id => id !== 'core-etirements').forEach(id => { const c = document.querySelector('input[data-mj-hab="' + id + '"]'); if(c && !c.checked) c.click(); }); });
  await page.waitForTimeout(250);
  await fr.evaluate(() => document.getElementById('bc-cloture').click());
  await page.waitForTimeout(300);
  const rappel = await fr.evaluate(() => (document.getElementById('cl-journee') || {}).textContent || '');
  ok(/Étirements — 2 min/.test(rappel) && !/Étirements faits|espagnol|formules/.test(rappel), 'la clôture rappelle ce qui reste à la dose du jour : ' + rappel);
  ETAT = await fr.evaluate(() => { const o = {}; for(let i = 0; i < localStorage.length; i++){ const k = localStorage.key(i); try{ o[k] = JSON.parse(localStorage.getItem(k)); }catch(err){} } return o; });
  await ctx.close();
}

console.log('\n== 4) « Plus tard », vendredi 11 : la première dose et les dates des crans ==');
{
  /* 8 décembre : la montée repart le mercredi 9 -- le palier 1 va du mercredi 9 au vendredi 11 ; le vendredi 11 est un
     jour d'eau froide, sans salle, et le jour de la mosquée */
  const { ctx, page, fr } = await ouvrir('2026-12-11T05:25:00+01:00', DONNEES);
  await aller(fr, page, 'journee');
  const pt = await fr.evaluate(() => { const d = document.getElementById('mj-plus-tard'); if(!d) return null; d.open = true; return { sommaire: d.querySelector('summary').textContent, items: [...d.querySelectorAll('ul > li')].map(li => li.textContent.replace(/\s+/g, ' ').trim()) }; });
  ok(pt && /^Plus tard : \d+ cases qui attendent leur palier$/.test(pt.sommaire), pt ? pt.sommaire : 'pas de « Plus tard »');
  const a = m => (pt ? pt.items : []).filter(x => x.indexOf(m) > -1)[0] || '';
  ok(pt && !pt.items.some(x => /espagnol|formules/.test(x)), '« Plus tard » n\'annonce aucune case d\'espagnol : en pause jusqu\'au S2');
  ok(/Étirements — 2 min palier 3, dès le 15 déc\. · ensuite 5 min dès le 18 déc\./.test(a('Étirements')), a('Étirements'));
  ok(/Douche froide — 15 s en fin de douche palier 4, dès le 18 déc\. · ensuite 30 s dès le 21 déc\., 30 à 60 s dès le 24 déc\./.test(a('Douche froide')), a('Douche froide'));
  ok(/Lit fait palier 2, dès le 12 déc\.$/.test(a('Lit fait')), 'une case sans dose : son palier et sa date, rien de plus (' + a('Lit fait') + ')');
  const L = await cases(fr, '#mj-cases ul.mj-hab.mj-acc');
  const lu = L.filter(x => x.id === 'core-lumiere')[0];
  ok(lu && /^À 08:00, fenêtre grande ouverte · Facile : une alarme à 08:00, pendant ton bloc$/.test(lu.acc), 'un jour sans salle, la lumière : ' + (lu && lu.acc));
  const dh = L.filter(x => x.id === 'core-dhuhr')[0];
  ok(dh && /^À la mosquée, à \d\d:\d\d$/.test(dh.acc), 'le vendredi, Dhuhr se fait à la mosquée (' + (dh && dh.acc) + ')');
  await ctx.close();
}
{
  /* 8 décembre : la montée repart le mercredi 9 -- le dimanche de la pesée et des photos reste le 6. Les photos ne sont
     dues que le dimanche 6 décembre puis le 3 janvier, et le « Facile » de la pesée ne s'affiche que pendant son premier
     cran, jusqu'au vendredi 11 : le dimanche 6 est le seul où les deux se lisent ensemble. */
  const { ctx, page, fr } = await ouvrir('2026-12-06T05:25:00+01:00', DONNEES);
  await aller(fr, page, 'journee');
  const L = await cases(fr, '#mj-cases ul.mj-hab.mj-acc');
  const pe = L.filter(x => x.id === 'core-pesee-dim')[0], ph = L.filter(x => x.id === 'core-photos-dim')[0];
  ok(pe && ph && L.indexOf(pe) === 0 && L.indexOf(ph) === 1 && /Facile : la balance reste devant le lavabo/.test(pe.acc) && ph.acc === 'Juste après la pesée', 'le dimanche s\'ouvre sur la pesée, puis les photos : ' + (pe && pe.acc));
  await ctx.close();
}
{
  /* un jour de salle facultative (palier 1) : la marche de vingt minutes porte la lumière si la séance saute */
  /* 8 décembre : la montée repart le mercredi 9 -- le seul jour de salle du palier 1 est le jeudi 10
     8 décembre, 22:50 : la salle passe au mercredi 9 (dans le créneau du JJB) ; le jeudi 10 est un repos -- la lumière se
     prend pendant la marche de 06:40 */
  const { ctx, page, fr } = await ouvrir('2026-12-10T05:25:00+01:00', DONNEES);
  await aller(fr, page, 'journee');
  const L = await cases(fr, '#mj-cases ul.mj-hab.mj-acc'), lu = L.filter(x => x.id === 'core-lumiere')[0];
  ok(lu && /^Pendant ta marche de vingt minutes, à 06:40/.test(lu.acc), 'jeudi 10, jour de repos : ' + (lu && lu.acc));
  await ctx.close();
}

console.log('\n== 5) Les consignes des blocs suivent la dose du jour ==');
{
  /* 8 décembre : la montée repart le mercredi 9 -- la case de l'eau froide s'ouvre le vendredi 18 (15 s), 30 s le lundi 21,
     30 à 60 s le jeudi 24 ; les étirements, les pages et les formules s'ouvrent le mardi 15, montent le 18 et le 21. Le
     premier cran du palier 3 (mardi 15 au jeudi 17) n'a pas de dimanche : le repas frais et la laverie se lisent au
     cran suivant, le dimanche 20 (cinq formules, 10 pages). */
  const { ctx, fr } = await ouvrir('2026-12-09T15:10:00+01:00', DONNEES);
  const d = {};
  for(const i of ['2026-12-16', '2026-12-19', '2026-12-18', '2026-12-23', '2026-12-27']) d[i] = await C(fr, 'Douche + préparation', i);
  ok(d['2026-12-16'] && d['2026-12-19'] && !/eau froide/.test(d['2026-12-16']) && !/eau froide/.test(d['2026-12-19']), 'mercredi 16 (avant le palier de la case) et samedi 19 (pas un jour d\'eau froide) : la douche n\'en parle pas');
  ok(/ ; pour finir, 15 s d'eau froide\. Sèche/.test(d['2026-12-18']) && / ; pour finir, 30 s d'eau froide\. Sèche/.test(d['2026-12-23']) && / ; pour finir, 30 à 60 s d'eau froide\. Sèche/.test(d['2026-12-27']), 'vendredi 18 : 15 s ; mercredi 23 : 30 s ; dimanche 27 : 30 à 60 s');
  const s16 = await C(fr, '🚿 Douche du soir', '2026-12-16'), s23 = await C(fr, '🚿 Douche du soir', '2026-12-23');
  ok(!/eau froide/.test(s16) && /aux pieds\. Sèche en tamponnant/.test(s16) && /la fin à l'eau froide \(dimanche, mercredi, vendredi\) se fait le matin/.test(s23), 'la douche du soir ne renvoie à l\'eau froide du matin qu\'une fois la case ouverte');
  const e = {};
  for(const i of ['2026-12-09', '2026-12-10', '2026-12-14', '2026-12-15', '2026-12-18', '2026-12-21']) e[i] = await C(fr, '📖 Écran off — lecture papier', i);
  /* le soir du départ, la nuit blanche : la consigne datée envoie au lit, sans lecture ; le livre papier se lit dès le jeudi 10 */
  ok(/^Ce soir, pas de lecture : les dents, et au lit tout de suite \(21:00\)\./.test(e['2026-12-09']) && !/étirements|pages/.test(e['2026-12-09']), 'mercredi 9, la nuit blanche : pas de lecture, au lit à 21:00 (' + e['2026-12-09'] + ')');
  ok(/noir complet\. Un livre papier, sans objectif de pages\.$/.test(e['2026-12-10']) && /Un livre papier, sans objectif de pages\.$/.test(e['2026-12-14']) && !/étirements/.test(e['2026-12-14']), 'avant le palier 3, l\'écran coupé ne demande qu\'un livre papier');
  /* 8 décembre, 23:45 : les pages en espagnol en pause -- le livre papier, sans objectif de pages */
  ok(/noir complet\. Tes 2 min d'étirements\. Un livre papier, sans objectif de pages\.$/.test(e['2026-12-15']), 'mardi 15 : « Tes 2 min d\'étirements. Un livre papier, sans objectif de pages. »');
  ok(/Tes 5 min d'étirements\. Un livre papier, sans objectif de pages\.$/.test(e['2026-12-18']) && /Tes 5 min d'étirements\. Un livre papier, sans objectif de pages\.$/.test(e['2026-12-21']), 'vendredi 18 et lundi 21 : 5 min d\'étirements, un livre papier');
  const m = {};
  for(const i of ['2026-12-14', '2026-12-15', '2026-12-20', '2026-12-18', '2026-12-21']) m[i] = await C(fr, 'Déjeuner', i);
  ok(m['2026-12-14'] && !/formules/.test(m['2026-12-14']), 'lundi 14 : le déjeuner ne parle pas encore des formules');
  ok(['2026-12-15', '2026-12-18', '2026-12-20', '2026-12-21'].every(i => m[i] && !/formules/.test(m[i])), 'les formules en pause : le déjeuner n\'en parle pas, ni le 15, ni le 18, ni le 20 (repas frais), ni le 21');
  const b13 = await C(fr, '🍲 Batch cooking de la semaine', '2026-12-13'), b20 = await C(fr, '🍲 Batch cooking de la semaine', '2026-12-20'), b27 = await C(fr, '🍲 Batch cooking de la semaine', '2026-12-27');
  /* 8 décembre au soir : le dimanche 27, il est au Luxembourg -- ni batch, ni laverie */
  ok([b13, b20].every(b => /\)\. Un livre papier pendant que ça tourne ; de retour/.test(b)) && !/Un livre papier pendant que ça tourne/.test(b27 || ''), 'la laverie : un livre papier le 13 et le 20 (l\'espagnol en pause) ; le 27, au Luxembourg, pas de laverie');
  await ctx.close();
}

console.log('\n== 6) Le pas-à-pas embarqué dit la même chose, jour par jour ==');
{
  /* 8 décembre : la montée repart le mercredi 9 -- le pas-à-pas va du mercredi 9 décembre au dimanche 24 janvier (47 jours) */
  const { ctx, fr } = await ouvrir('2026-12-09T15:10:00+01:00', DONNEES);
  const r = await fr.evaluate(() => {
    const D = JSON.parse(document.getElementById('journees-guide').textContent), J = [];
    D.semaines.forEach(s => s.jours.forEach(j => J.push(j)));
    const habits = JSON.parse(localStorage.getItem('batcave-habits') || '[]'), natif = habits.find(x => x.id === 'core-es-conversacion');
    const txt = r => (r.titre + ' ' + (r.d || '') + ' ' + (r.pas || []).join(' '));
    const out = { jours: J.length, ecarts: [], anciens: 0, natifVus: 0, natifEcarts: [], commune: D.chaqueJour, par: {}, sansLecture: [] };
    J.forEach(j => {
      const dose = id => window.__bcDoseCourte(id, j.iso), tout = j.rows.map(txt).join(' ');
      if(/Les 5 dernières minutes : les dix formules/.test(tout)) out.anciens++;
      const ec = j.rows.filter(r => r.titre === 'Écrans coupés')[0], pas = ec ? (ec.pas || []) : [];
      const et = dose('core-etirements'), pg = dose('core-es-lectura'), fo = dose('core-es-formulas'), na = dose('core-es-conversacion'), fd = dose('core-douche-froide');
      /* 8 décembre : la montée repart le mercredi 9 -- le soir où la consigne datée de la Batcave dit « pas de lecture » (la
         nuit blanche du départ), le pas-à-pas n'a pas de ligne « Écrans coupés » : sa ligne du coucher le dit, et rien
         dans la journée ne demande de livre ni de pages. Tous les autres soirs, la ligne et sa lecture sont exigées. */
      const dj = new Date(j.iso + 'T12:00:00').getDay(), be = window.__bcGrille(window.__bcCle(dj), j.iso).filter(b => b[1] === '📖 Écran off — lecture papier')[0];
      const sansLecture = !!be && /pas de lecture/.test(window.__bcConsigne(be[1], dj, j.iso, be[0]) || '');
      if(sansLecture){
        out.sansLecture.push(j.iso);
        const lit = j.rows.filter(r => /^Au lit à \d\d:\d\d$/.test(r.titre))[0];
        if(ec) out.ecarts.push(j.iso + ' : une ligne « Écrans coupés » un soir sans lecture');
        if(!lit || (lit.pas || []).indexOf('Pas de lecture ce soir : tu dors.') < 0) out.ecarts.push(j.iso + ' : la ligne du coucher ne dit pas « Pas de lecture ce soir »');
        if(/livre papier|pages en espagnol/.test(tout)) out.ecarts.push(j.iso + ' : une lecture demandée un soir sans lecture');
      } else if(!ec) out.ecarts.push(j.iso + ' : pas de ligne « Écrans coupés »');
      if(et ? pas.indexOf(et + ' d’étirements.') < 0 : pas.some(p => /étirements/.test(p))) out.ecarts.push(j.iso + ' étirements : ' + pas.join(' | '));
      if(!sansLecture && pas.indexOf(pg ? 'Tes ' + pg + ' en espagnol, sur papier.' : 'Un livre papier, sans objectif de pages.') < 0) out.ecarts.push(j.iso + ' pages : ' + pas.join(' | '));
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
  ok(r.jours >= 47 && r.ecarts.length === 0, r.jours + ' jours : les étirements, les pages, les formules et l\'eau froide à la dose de la Batcave' + (r.ecarts.length ? ' — ' + r.ecarts.slice(0, 4).join(' ; ') : ''));
  ok(JSON.stringify(r.sansLecture) === JSON.stringify(['2026-12-09']), 'un seul soir sans lecture, le mercredi 9 (la nuit blanche) : pas de ligne « Écrans coupés », le coucher dit « Pas de lecture ce soir » (' + r.sansLecture.join(' ') + ')');
  ok(r.anciens === 0, 'plus de « Les 5 dernières minutes : les dix formules » : un seul déclencheur, le déjeuner');
  /* 8 décembre, 23:45 : l'espagnol en pause sur tout le pas-à-pas (du 9 décembre au 24 janvier) -- aucune ligne de natif */
  ok(r.natifVus === 0 && r.natifEcarts.length === 0, 'aucune conversation avec un natif dans le pas-à-pas : l\'espagnol est en pause (' + r.natifVus + ')');
  const c9 = r.par['2026-12-09'].chaque, c15 = r.par['2026-12-15'].chaque, c21 = r.par['2026-12-21'].chaque;
  ok(JSON.stringify(c9) === JSON.stringify(['Lumière du matin', 'Les cinq prières', 'Téléphone hors de la chambre', 'Sadaqah']), 'mercredi 9, « chaque jour » : les quatre cases du palier 1 (' + (c9 || []).join(' · ') + ')');
  ok(c15 && c15.indexOf('Étirements, 2 min') > -1 && !c15.some(x => /espagnol|formules/i.test(x)) && c15.length === 6, 'mardi 15 : six cases, à leur dose, sans l\'espagnol (' + (c15 || []).join(' · ') + ')');
  ok(c21 === null && r.commune.indexOf('Étirements') > -1 && !r.commune.some(x => /espagnol|formules/i.test(x)), 'lundi 21, la dose entière : la liste commune, sans l\'espagnol (' + r.commune.join(' · ') + ')');
  await ctx.close();
}

console.log('\n== 7) Une case renommée garde son nom ; une case supprimée ne revient nulle part ==');
{
  const etat = JSON.parse(JSON.stringify(ETAT));
  /* 8 décembre, 23:45 : les cases d'espagnol en pause ne s'affichent plus -- la case renommée, ce sont les étirements ; la
     case supprimée, l'eau froide */
  etat['batcave-habits'] = etat['batcave-habits'].filter(h => h.id !== 'core-douche-froide').map(h => h.id === 'core-etirements' ? Object.assign({}, h, {label: 'Étirements du soir, 10 min'}) : h);
  /* 8 décembre : la montée repart le mercredi 9 -- le lendemain du mardi 15 (mercredi 16, palier 3), et le jeudi 24 pour la dose entière */
  const { ctx, page, fr } = await ouvrir('2026-12-16T05:25:00+01:00', etat);
  const lib = await libelles(fr, 'core-etirements', ['2026-12-16', '2026-12-24']);
  ok(lib[0] === 'Étirements du soir, 10 min' && lib[1] === 'Étirements du soir, 10 min', 'la case qu\'il a renommée garde son nom, sans dose imposée (' + lib[0] + ')');
  const dou = await C(fr, 'Douche + préparation', '2026-12-18'), f = await doses(fr, 'core-douche-froide', ['2026-12-18', '2026-12-24']);
  ok(f[0] === '' && f[1] === '' && dou && !/eau froide/.test(dou), 'l\'eau froide supprimée : ni dose, ni phrase sous la douche du vendredi 18');
  await aller(fr, page, 'journee');
  const L = await cases(fr, '#mj-cases ul.mj-hab.mj-acc');
  ok(!L.some(x => x.id === 'core-douche-froide') && L.some(x => x.id === 'core-etirements' && x.nom.indexOf('Étirements du soir, 10 min') > -1 && /^À 21:00, dès que le téléphone est en charge/.test(x.acc)), '« Ma journée » : pas de case « eau froide », et les étirements sous son nom à lui, avec leur déclencheur');
  await ctx.close();
}

await browser.close();
console.log(errs ? '\nÉCHEC : ' + errs + ' erreur(s)' : '\nTOUT EST VERT');
process.exit(errs ? 1 : 0);
