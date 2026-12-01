/* 27 novembre, ses mots : « on m'a dit que je mangeais pas assez de viande », puis « ok passe la viande à 100 g dès
   maintenant ». 100 g de poulet à midi, 100 g de viande hachée le soir, dès la semaine du jour 1 (VIANDE_100_DEBUT, le
   dimanche 22 novembre : l'onglet Meal prep montre la semaine du dimanche au samedi) ; les jours d'avant gardent 70 g.
   1. Les repas : les grammes, les macros du repas et du jour, le libellé de l'item.
   2. La liste de courses et le coût : 600 g de poulet, 700 g de viande hachée, ≈ 228 € par mois en caisse.
   3. Le batch : dimanche 200 g et 300 g (deux fournées), mardi 400 g et 400 g ; au rangement, 400 g et 400 g au congélateur.
   4. Le jour 1 : les consignes des courses et du dîner disent 100 g (800 g de viande hachée au lieu de 700). 30 novembre :
      le jour 1 au mercredi 2 -- la veille, le batch (400 + 400 g) ; le jour 1, les repas à 100 g.
   5. Le jour 1, l'onglet Meal prep ne mêle pas 70 et 100 g.
   1er décembre, ses mots : « je me suis rendu compte que j'aime pas trop la viande hachée, on passe au blanc de poulet pour
   chaque repas ». Le dîner passe au poulet dès le dimanche 29 (POULET_SOIR_DEBUT) : 100 g, la même huile. Les vérifications
   suivent : le dîner (805 kcal, 34 g), les journées (3 317 / 145, 3 280 / 147 le mardi, 3 874 / 156 un jour de JJB,
   3 337 / 141 le dimanche), 1,3 kg de poulet par semaine et plus de viande hachée, 46,48 € par semaine, ≈ 214 € par mois
   en caisse, le batch (500 g le dimanche, 800 g le mardi, en deux fournées). Le samedi 28 et la semaine d'avant gardent la
   viande hachée. */
import { chromium } from 'playwright';
const URL = 'http://127.0.0.1:8199/host.html';
let errs = 0;
const ok = (c, m) => { if(c) console.log('  ok  ' + m); else { errs++; console.log('  FAIL ' + m); } };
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
const sous = async (fr, page, s) => { await fr.evaluate(x => { const b = document.querySelector('.sous-onglet[data-sousnav="' + x + '"]'); if(b) b.click(); }, s); await page.waitForTimeout(250); };
const texte = (fr, id) => fr.evaluate(x => { const e = document.getElementById(x); return e ? e.innerText.replace(/\s+/g, ' ') : null; }, id);
/* consigneBloc(label, dow, iso, heure) */
const C = (fr, label, iso, heure) => fr.evaluate(([l, i, h]) => window.__bcConsigne(l, new Date(i + 'T12:00:00').getDay(), i, h), [label, iso, heure]);

console.log('\n== 1) Les repas : 100 g dès la semaine du jour 1, 70 g avant ==');
{
  const { ctx, page, fr } = await ouvrir('2026-11-30T12:30:00+01:00');
  const r = await fr.evaluate(() => {
    const c = (n, iso) => window.__bcCompoRepas(n, iso, false).map(x => x.c + ' ' + x.q).join(', ');
    const m = (n, iso) => window.__bcMacrosRepas({name: n}, iso);
    return {
      dejAvant: c('Déjeuner', '2026-11-21'), dinAvant: c('Dîner', '2026-11-21'), jourAvant: window.__bcMacrosJour('2026-11-21'),
      dejSem: c('Déjeuner', '2026-11-23'), dinSem: c('Dîner', '2026-11-22'),
      dej: c('Déjeuner', '2026-11-30'), din: c('Dîner', '2026-11-30'), dejDim: c('Déjeuner', '2026-12-06'), dinDim: c('Dîner', '2026-12-06'),
      mDej: m('Déjeuner', '2026-11-30'), mDin: m('Dîner', '2026-11-30'),
      sam: window.__bcMacrosJour('2026-11-28'), mar: window.__bcMacrosJour('2026-12-01'), mer: window.__bcMacrosJour('2026-12-02'), dim: window.__bcMacrosJour('2026-12-06'),
      juin: c('Dîner', '2027-06-05'), brut: window.__bcCompoRepas('Dîner', '2026-12-14', true).map(x => x.c + ' ' + x.q).join(', ')
    };
  });
  ok(/poulet 70/.test(r.dejAvant) && /hachee 70/.test(r.dinAvant), 'le samedi 21 novembre garde ses 70 g (' + r.dejAvant + ' · ' + r.dinAvant + ')');
  ok(r.jourAvant.kcal === 3275 && r.jourAvant.p === 131, 'et sa journée : 3 275 kcal, 131 g de protéines (' + r.jourAvant.kcal + ' · ' + r.jourAvant.p + ')');
  ok(/poulet 100/.test(r.dejSem) && /hachee 100/.test(r.dinSem), 'dès le dimanche 22, le début de la semaine du jour 1 : 100 g (' + r.dejSem + ' · ' + r.dinSem + ')');
  ok(r.dej === 'pates 125, poulet 100, legumes 80, huile 30', 'le déjeuner du lundi 30 : pâtes 125, poulet 100, légumes 80, huile 30 (' + r.dej + ')');
  ok(r.din === 'riz 125, poulet 100, legumes 80, huile 25', 'le dîner : riz 125, poulet 100 (plus de viande hachée), légumes 80, huile 25 — l\'huile et le riz ne bougent pas (' + r.din + ')');
  ok(/oeufs 150/.test(r.dejDim) && !/poulet/.test(r.dejDim) && /poulet 100/.test(r.dinDim), 'le dimanche midi reste un repas frais (3 œufs), le soir 100 g de poulet (' + r.dejDim + ')');
  ok(r.mDej.kcal === 849 && r.mDej.p === 40, 'le déjeuner : 849 kcal, 40 g de protéines (' + r.mDej.kcal + ' · ' + r.mDej.p + ')');
  ok(r.mDin.kcal === 805 && r.mDin.p === 34, 'le dîner : 805 kcal, 34 g de protéines (836 et 33 avec la viande hachée) (' + r.mDin.kcal + ' · ' + r.mDin.p + ')');
  ok(r.sam.kcal === 3348 && r.sam.p === 144, 'le samedi 28, avant le poulet du soir : 3 348 kcal, 144 g (' + r.sam.kcal + ' · ' + r.sam.p + ')');
  ok(r.mar.kcal === 3280 && r.mar.p === 147, 'un mardi (sardines) : 3 280 kcal, 147 g (' + r.mar.kcal + ' · ' + r.mar.p + ')');
  ok(r.mer.kcal === 3874 && r.mer.p === 156, 'un jour de JJB : 3 874 kcal, 156 g (' + r.mer.kcal + ' · ' + r.mer.p + ')');
  ok(r.dim.kcal === 3337 && r.dim.p === 141, 'un dimanche : 3 337 kcal, 141 g (' + r.dim.kcal + ' · ' + r.dim.p + ')');
  ok(/poulet 100/.test(r.juin) && /poulet 100/.test(r.brut) && !/hachee/.test(r.juin + r.brut), 'jusqu\'à la fin de la saison, et dans le plan brut de la liste de courses : du poulet le soir');
  await aller(fr, page, 'repas');
  const grille = await texte(fr, 'meal-grid'), desc = await texte(fr, 'repas-desc');
  ok((grille.match(/Protéine crue — Poulet 100g/g) || []).length === 2 && !/Viande hachée/.test(grille), 'l\'onglet Repas écrit « Poulet 100g » midi et soir, plus de viande hachée');
  ok(!/70g/.test(grille.replace(/7 dattes \(70g\)/g, '')), 'plus aucun « 70g » hors des dattes');
  ok(/~849 kcal · P40/.test(grille) && /~805 kcal · P34/.test(grille), 'les macros des deux repas suivent');
  ok(/3317 kcal, P 145 g/.test(desc) && /poulet midi et soir/.test(desc), 'le programme du jour (un lundi sans JJB : il reprend le mercredi 2 décembre), « poulet midi et soir » : ' + desc.slice(0, 70));
  await ctx.close();
}

console.log('\n== 2) La liste de courses et le coût ==');
{
  const { ctx, page, fr } = await ouvrir('2026-12-05T13:35:00+01:00');
  const r = await fr.evaluate(() => {
    const b = window.__bcBesoinSemaine, cs = window.__bcCoutSemaine(), am = window.__bcCoutAchats();
    const l = []; window.__bcPlanCourses().forEach(c => c.items.forEach(it => { if(/Poulet|Viande/.test(it.label)) l.push(it.label + ' ' + it.qte + ' ' + it.achat); }));
    return {poulet: b.poulet, hachee: b.hachee, oeufs: b.oeufs, riz: b.riz, pates: b.pates, huile: b.huile, sem: cs.total, mois: am.mois, achats: am.total, lignes: l};
  });
  ok(r.poulet === 1300 && !r.hachee, 'le besoin de la semaine : 1 300 g de poulet (six midis et sept soirs), plus de viande hachée — ' + r.poulet + ' · ' + r.hachee);
  ok(r.oeufs === 18 && r.riz === 875 && r.pates === 875 && r.huile === 375, 'le reste ne bouge pas : 18 œufs, 875 g de riz, 875 g de pâtes, 375 ml d\'huile');
  ok(r.lignes.join(' | ') === 'Poulet 1,3 kg 1300', 'la liste : ' + r.lignes.join(' | '));
  ok(Math.abs(r.sem - 46.48) < 0.01, 'ce qu\'il mange : 46,48 € par semaine (49,63 avec la viande hachée) (' + r.sem.toFixed(2) + ')');
  ok(Math.abs(r.achats - 49.42) < 0.01 && Math.round(r.mois) === 214, 'en caisse : 49,42 € par semaine, ≈ 214 € par mois (228 avec la viande hachée) (' + r.achats.toFixed(2) + ' · ' + r.mois.toFixed(2) + ')');
  await aller(fr, page, 'repas'); await sous(fr, page, 'courses');
  const grille = await texte(fr, 'courses-grid'), budget = await texte(fr, 'courses-budget');
  ok(/Poulet — 1,3 kg/.test(grille) && !/Viande hachée/.test(grille), 'l\'onglet Courses : « Poulet — 1,3 kg », plus de ligne de viande hachée');
  ok(/214,17 € par mois en caisse/.test(budget) && /46,48 € par semaine/.test(budget), 'et son coût : 214,17 € par mois en caisse');
  await ctx.close();
}

console.log('\n== 3) Le batch : les quantités à cuire ==');
{
  const { ctx, page, fr } = await ouvrir('2026-11-29T14:35:00+01:00');
  const dim = await C(fr, '🍲 Batch cooking de la semaine', '2026-11-29', '14:30');
  ok(/le poulet \(500 g\) à la poêle, feu vif : 4 min par face, puis 3 min à couvert, en deux fournées pour qu'il grille au lieu de bouillir/.test(dim) && !/viande hachée/i.test(dim), 'le dimanche 29 : 500 g de poulet (midi et soir) en deux fournées, plus de viande hachée');
  const rangement = await C(fr, 'Rangement des courses', '2026-12-05', '15:30');
  ok(/800 g de poulet \(mercredi à samedi, midi et soir\), coupé en morceaux/.test(rangement) && !/viande hachée/.test(rangement.replace(/Le reste de la viande/, '')), 'au rangement du samedi : 800 g de poulet au congélateur, pour la session du mardi');
  const midi = await C(fr, 'Déjeuner', '2026-11-30', '12:20'), soir = await C(fr, 'Dîner', '2026-11-30', '20:00');
  ok(/poulet 100 g/.test(midi) && /poulet 100 g/.test(soir) && !/viande hachée/.test(soir), 'les consignes des repas : « poulet 100 g » midi et soir');
  await aller(fr, page, 'repas'); await sous(fr, page, 'prep');
  const cuire = await texte(fr, 'prep-cuire'), ordre = await texte(fr, 'prep-ordre');
  ok(/Poulet 500 g crus/.test(cuire) && /Poulet 800 g crus/.test(cuire) && !/Viande hachée/.test(cuire), 'l\'onglet Meal prep : 500 g de poulet le dimanche, 800 g le mardi, plus de viande hachée');
  ok(/Le poulet — 500 g, en deux fournées/.test(ordre) && /Le poulet — 800 g, en deux fournées/.test(ordre) && !/viande hachée/.test(ordre), 'et l\'ordre minuté : deux fournées de poulet aux deux sessions');
  ok(/14:33 Le poulet — 500 g/.test(ordre) && /15:05 Les légumes surgelés/.test(ordre) && /15:15 Tout refroidir/.test(ordre), 'les deux fournées (14:33 → ≈ 14:55) tiennent avant les légumes de 15:05 et le refroidissement de 15:15');
  await ctx.close();
}

console.log('\n== 4) Le jour 1, mercredi 2 : la veille, le batch ; le jour, les repas à 100 g ==');
{
  /* 30 novembre : le jour 1 au mercredi 2 décembre -- plus de courses ni de dîner datés (le samedi 28 est avant le
     programme, ses consignes sont retirées). La veille, le plan du jour dit ce que le batch de mercredi à samedi demande,
     à 100 g par repas ; le jour 1, les consignes ordinaires disent 100 g, et le repli sans boîte aussi. */
  const v = await ouvrir('2026-12-01T13:35:00+01:00');
  const plan = await texte(v.fr, 'dash-plan');
  ok(/800 g de blanc de poulet, 500 g de pâtes/.test(plan) && !/viande hachée/.test(plan), 'la veille, le plan du jour : le batch de mercredi à samedi demande 800 g de poulet (8 × 100 g), plus de viande hachée');
  await v.ctx.close();
  const { ctx, page, fr } = await ouvrir('2026-12-02T12:30:00+01:00');
  const dej = await C(fr, 'Déjeuner', '2026-12-02', '12:20'), diner = await C(fr, 'Dîner', '2026-12-02', '20:00');
  ok(/poulet 100 g/.test(dej) && /poulet 100 g/.test(diner) && !/70 g/.test(dej + diner), 'le déjeuner et le dîner du jour 1 : 100 g de poulet, plus aucun 70 g');
  await aller(fr, page, 'journee');
  const mj = await fr.evaluate(() => document.querySelector('.page.active').innerText);
  ok(/poulet 100 g/.test(mj) && !/poulet 70 g|hachée 70 g/.test(mj), '« Ma journée » le dit aussi, sans reste des anciens grammes');
  await aller(fr, page, 'repas');
  const desc = await texte(fr, 'repas-desc');
  ok(/3874 kcal, P 156 g/.test(desc) && /Jour 1 : pas de boîte/.test(desc), 'l\'onglet Repas : 3 874 kcal et 156 g (le jour 1 est un jour de JJB), et l\'exception du jour 1 (' + desc.slice(0, 70) + '…)');

  console.log('\n== 5) Le jour 1, l\'onglet Meal prep ne mêle pas 70 et 100 g ==');
  await sous(fr, page, 'prep');
  const cuire = await texte(fr, 'prep-cuire'), ordre = await texte(fr, 'prep-ordre');
  ok(!/310 g/.test(cuire + ordre) && !/140 g/.test(cuire + ordre) && !/210 g/.test(cuire + ordre), 'ni « 310 g » ni les anciens 140 et 210 g');
  ok(/Poulet 500 g crus/.test(cuire) && /Poulet 800 g crus/.test(cuire) && !/Viande hachée/.test(cuire), 'les mêmes quantités que la liste de courses : 500 + 800 g de poulet');
  await sous(fr, page, 'courses');
  const grille = await texte(fr, 'courses-grid');
  ok(/Poulet — 1,3 kg/.test(grille) && !/Viande hachée/.test(grille), 'en face, la liste : 1,3 kg de poulet');
  await ctx.close();
}

await browser.close();
console.log(errs ? '\nÉCHEC : ' + errs + ' erreur(s)' : '\nTOUT EST VERT');
process.exit(errs ? 1 : 0);
