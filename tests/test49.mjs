/* Priorité réelle des tâches, prévu vs réalisé hebdo, boucle poids → calories. */
import { chromium } from 'playwright';
const URL = 'http://127.0.0.1:8199/host.html';
let errs = 0;
const ok = (c,m) => { if(c) console.log('  ok  '+m); else { errs++; console.log('  FAIL '+m); } };
const browser = await chromium.launch();
async function ouvrir(quand, local){
  const ctx = await browser.newContext({ viewport:{width:1440,height:900}, timezoneId:'Europe/Madrid', locale:'fr-FR' });
  await ctx.addInitScript(() => { window.claude = undefined; });
  if(local) await ctx.addInitScript(x => { Object.keys(x).forEach(k => localStorage.setItem(k, JSON.stringify(x[k]))); }, local);
  const page = await ctx.newPage();
  page.on('pageerror', e => { errs++; console.log('  PAGEERROR: ' + e.message); });
  await page.clock.install({ time: new Date(quand) });
  await page.goto(URL, {timeout:20000}).catch(() => {});
  await page.frameLocator('#f').locator('#dash-plan').waitFor({ state:'attached', timeout:15000 });
  const fr = page.frames().find(x => x.url().includes('batcave.html'));
  await fr.evaluate(() => { const r = document.getElementById('ritual-dismiss'); if(r) r.click(); });
  await page.waitForTimeout(500);
  return { ctx, page, fr };
}
const aller = async (fr, page, p) => { await fr.evaluate(pg => document.querySelector('.nav-btn[data-page="'+pg+'"]').click(), p); await page.waitForTimeout(250); };
const local = (fr,k) => fr.evaluate(x => JSON.parse((window.__bcLire || ((k) => localStorage.getItem(k)))(x) || 'null'), k);
const MERCREDI = '2026-09-02T10:00:00+02:00';
/* La boucle poids -> calories ecarte les pesees anterieures au 11 octobre (trois semaines
   apres PREMIER_JOUR_COURSES, le dimanche 20 septembre -- c'est le jour ou il a vraiment
   de quoi manger le plan, pas le battement du rythme hebdomadaire) : ces trois
   premieres semaines du plan, la balance monte d'un a trois kilos de glycogene, d'eau et
   de contenu digestif, et une pente tracee a travers ce saut dirait n'importe quoi. Ses
   scenarios se jouent donc en novembre. Le 4 novembre est un mercredi, comme le 2
   septembre (neuf semaines pile) : meme rotation, memes macros, 3 135 kcal. */
/* Un JEUDI : le seul jour de semaine sans combat, donc sans collation combat (3 213 kcal depuis le shake et la fin des sauces au skyr, 29 septembre ; 3 161 depuis les 100 g de legumes par repas, 14 octobre ; 3 234 depuis le 21 octobre : les sauces comptees, les sardines du jeudi, les fruits rouges du shake). */
const MERCREDI_KCAL = '2027-01-05T10:00:00+01:00';   /* 26 novembre : jour 1 au samedi 28 -- stabilisation jusqu'au 18 decembre ; les quatorze jours de pesees vont du 23 decembre au 5 janvier (mardi, un jour sans combat, dans les vacances comme le 29). */   /* 24 novembre : jour 1 au mardi 24 -- stabilisation jusqu'au 14 decembre ; les quatorze jours de pesees vont du 16 au 29 (mardi, un jour sans combat). */   /* 15 novembre : jour 1 au lundi 16 -- stabilisation jusqu'au 6 decembre ; les quatorze jours de pesees passent au 11 -> 24 (jeudi, un jour sans combat), douze jours apres la coupure. */   /* 13 novembre : jour 1 au samedi 14 -- stabilisation jusqu'au 4 decembre ; les quatorze jours de pesees vont du 4 au 17 (dates locales, a midi : a minuit en UTC elles reculaient d'un jour), dont treize apres la coupure, sur douze jours. */   /* 11 novembre : jour 1 au jeudi 12 -- stabilisation jusqu'au 3 decembre ; le jeudi 17 porte quatorze jours de pesees (4 -> 17) qui tombent tous apres. */   /* 31 octobre : jour 1 au dimanche 1er novembre, courses du 31 octobre -- stabilisation jusqu'au 22 novembre ; le jeudi 10 decembre porte quatorze jours de pesees qui tombent tous apres. 12 octobre : le jour 1 passe au mardi 13, la stabilisation finit le 3 novembre -- les quatorze jours de pesees doivent tous tomber apres. 16 octobre : jour 1 au samedi 17, stabilisation jusqu'au 7 novembre : le jeudi suivant, le 26. */

console.log('\n== 118) La priorité des tâches compte enfin ==');
{
  const { ctx, fr, page } = await ouvrir(MERCREDI, { 'batcave-taches': [
    {id:'A', text:'Rendre TP', due:'2026-08-31', priority:'Moyenne', status:'À faire'},
    {id:'B', text:'Inscription examen', due:'2026-08-30', priority:'Haute', status:'À faire'},
    {id:'C', text:'Ranger le bureau', due:'2026-09-02', priority:'Basse', status:'À faire'},
    {id:'D', text:'Préparer le DELE blanc', due:'', priority:'Haute', status:'À faire'},
    {id:'E', text:'Acheter des stylos', due:'', priority:'Moyenne', status:'À faire'}
  ]});
  const plan = await fr.evaluate(() => [...document.querySelectorAll('#dash-plan li')].map(l => l.innerText.replace(/\s+/g,' ')));
  const iB = plan.findIndex(t => /Inscription examen/.test(t)), iA = plan.findIndex(t => /Rendre TP/.test(t)), iD = plan.findIndex(t => /Préparer le DELE/.test(t));
  ok(iB >= 0 && iA >= 0 && iB < iA, 'deux tâches en retard : la Haute avant la Moyenne (' + iB + ' < ' + iA + ')');
  ok(/\(haute\)/.test(plan[iB]), 'la mention (haute) est visible : ' + plan[iB].slice(0, 50));
  ok(iD >= 0 && /Priorité haute — Préparer le DELE blanc/.test(plan[iD]), 'une Haute sans échéance apparaît dans le plan');
  ok(!plan.some(t => /Acheter des stylos/.test(t)), 'une Moyenne sans échéance n\'y apparaît pas');
  await aller(fr, page, 'taches');
  const ordre = await fr.evaluate(() => [...document.querySelectorAll('#taches-list .entry-row b')].map(b => b.innerText));
  ok(ordre[0] === 'Inscription examen' && ordre[1] === 'Préparer le DELE blanc' && ordre[ordre.length - 1] === 'Ranger le bureau', 'liste des tâches : Haute d\'abord, Basse en dernier : ' + ordre.join(' › '));
  await ctx.close();
}

console.log('\n== 119) Prévu vs réalisé — Bilan ==');
{
  /* lundi 7 : 5 h révision + 3 h projets (= 8 h prévues) ; mardi 8 : 4 h révision (8 prévues) ; mercredi 9 : rien encore (8 prévues) */
  const S = (id, date, type, min, h) => ({id, date, type, duree:min, label: type === 'cours' ? 'Anatomía I' : 'Shopify', debut: new Date(date + 'T' + h + ':00:00+02:00').getTime(), fin: new Date(date + 'T' + h + ':00:00+02:00').getTime() + min*60000});
  const { ctx, fr, page } = await ouvrir(MERCREDI, { 'batcave-sessions': [S('a','2026-08-31','cours',300,'07'), S('b','2026-08-31','projet',180,'13'), S('c','2026-09-01','cours',240,'07')] });
  await aller(fr, page, 'bilan');
  const fid = await fr.evaluate(() => [...document.querySelectorAll('#bilan-grid .bilan-card')].map(c => c.innerText.replace(/\s+/g,' ')).find(t => /Fidélité/.test(t)));
  /* 25 septembre : les projets n'entrent plus dans la fidelite (pas de minuteur) : 9 h de revision sur 16 h prevues lun-mer. */
  ok(fid && /56%/.test(fid), 'carte « Fidélité au plan » : 56 % (9 h de révision faites / 16 h prévues lun-mer, les projets ne comptent plus) : ' + (fid || '').slice(0, 60));
  const p = await fr.evaluate(() => ({ txt: document.getElementById('bilan-plan').innerText.replace(/\s+/g,' '), note: document.getElementById('bilan-plan-note').innerText }));
  /* lundi et mardi ont leur propre grille depuis l'emploi du temps reel. Lot 41 : la grille
     du 18 septembre donne 8 h 36 le lundi, 8 h 30 le mardi, 7 h 45 le mercredi. */
  ok(/Lun 8 h \/ 5 h 05/.test(p.txt) && /Mar 4 h \/ 5 h 50/.test(p.txt) && /Mer 0 \/ 5 h 05/.test(p.txt), 'jour par jour (révision seule) : ' + (p.txt.match(/Lun[^M]*Mar[^M]*Mer[^J]*/)||[])[0]);
  ok(/Jeu prévu 5 h 05/.test(p.txt) && /Dim prévu 3 h/.test(p.txt), 'les jours à venir montrent le prévu (jeu 5 h 05, dim 3 h) : ' + (p.txt.match(/Jeu[^D]*Dim prévu [^ ]+ ?[^ ]*/)||[])[0]);
  ok(/Révision 9 h \/ 16 h/.test(p.txt) && /Projets 3 h \/ 0/.test(p.txt), 'totaux par type sur les jours passés (projets faits, jamais prévus) : ' + (p.txt.match(/Révision[^·]*·[^·]*/)||[])[0]);
  ok(/fidélité 56 %/.test(p.note), 'note : ' + p.note);
  await ctx.close();
}

console.log('\n== 120) Boucle poids → calories ==');
{
  const stagne = {};
  for(let i = 13; i >= 0; i--){ const d = new Date('2027-01-05T12:00:00+01:00'); d.setDate(d.getDate() - i); const iso = d.toISOString().slice(0,10); stagne['batcave-journal-' + iso] = {poids: 64.0, water: 0}; }
  const { ctx, fr, page } = await ouvrir(MERCREDI_KCAL, stagne);
  await aller(fr, page, 'repas');
  let k = await fr.evaluate(() => ({ note: document.getElementById('kcal-note').innerText, txt: document.getElementById('kcal-analyse').innerText.replace(/\s+/g,' '), sub: document.getElementById('meal-kcal-sub').innerText, btn: document.getElementById('kcal-appliquer').hidden }));
  ok(/recommandation : \+150 kcal/.test(k.note), 'poids stable deux semaines → +150 kcal recommandé : ' + k.note);
  ok(/Rythme visé : \+0,30 kg \/ semaine/.test(k.txt), 'rythme visé dérivé de l\'objectif poids (64 → 72 sur l\'horizon du 2 décembre au 6 juin ; 30 novembre : le jour 1 au mercredi 2) : ' + (k.txt.match(/Rythme visé[^.]*/) || [''])[0]);
  ok(/Tendance : \+0,00 kg/.test(k.txt) && !k.btn, 'tendance +0,00 kg, bouton « Appliquer » visible');
  /* 23 octobre au soir, le plan dense (riz midi et soir, huile crue, amandes, dattes) : 3 173 kcal ce jour-la. */
  /* 27 novembre : la viande à 100 g par repas dès la semaine du jour 1 (VIANDE_100_DEBUT) -- +73 kcal, 3 311 un mardi.
     1er décembre : le dîner au blanc de poulet (106 kcal pour 100 g, contre 137 la viande hachée) -- −31 kcal, 3 280. */
  ok(/\/ 3280 kcal$/.test(k.sub), 'cible de base 3280 kcal (quatre prises, shake le matin, plan dense du 23 octobre, la boisson d\'avoine du Lidl le 25, plus de sauces et 50 g d\'amandes le 30, 100 g de viande depuis le 27 novembre, du poulet le soir depuis le 1er décembre) : ' + k.sub);
  await fr.evaluate(() => document.getElementById('kcal-appliquer').click());
  await page.waitForTimeout(300);
  const aj = await local(fr, 'batcave-kcal-ajustement');
  ok(aj && aj.valeur === 150 && aj.depuis === '2027-01-05', 'ajustement enregistré : +150 depuis aujourd\'hui');
  k = await fr.evaluate(() => ({ sub: document.getElementById('meal-kcal-sub').innerText, txt: document.getElementById('kcal-analyse').innerText.replace(/\s+/g,' ') }));
  /* La boucle demande +150 kcal, les pates s'ajustent par pas de 10 g : elle en ajoute 144.
     C'est cet ecart REEL entre les deux journees qui s'affiche, sinon la soustraction ment. */
  ok(/\/ 3424 kcal \(plan 3280 \+ 144\)/.test(k.sub), 'la barre Repas vise 3424 kcal : ' + k.sub);
  ok(/Cible calorique actuelle : 3424 kcal/.test(k.txt), 'l\'analyse affiche la cible ajustée (' + ((k.txt.match(/Cible calorique actuelle : [^\n]*/) || [])[0] || '?') + ')');
  /* 16 novembre, sa décision : plus de case aliment par aliment -- la carte dit quoi manger, la pesée dit si c'est assez */
  const cases = await fr.evaluate(() => document.querySelectorAll('#meal-grid input[type="checkbox"]').length);
  ok(cases === 0, 'les repas n\'ont plus de case à cocher (' + cases + ')');
  await fr.evaluate(() => document.getElementById('kcal-reset').click());
  await page.waitForTimeout(300);
  ok(await local(fr, 'batcave-kcal-ajustement') === null, 'retour au plan de base');
  await ctx.close();
}
{
  /* prise trop rapide : 64,0 → 65,0 en une semaine (> 1,5 × 0,31) → −100.
     Le plafond est passe de 2 × a 1,5 × la cible : a 2 ×, il tolerait 0,46 kg par semaine,
     soit deux kilos par mois — au-dela des 0,25 a 0,5 % du poids de corps par semaine
     où la prise reste majoritairement musculaire. */
  const rapide = {};
  for(let i = 13; i >= 0; i--){ const d = new Date('2027-01-05T12:00:00+01:00'); d.setDate(d.getDate() - i); const iso = d.toISOString().slice(0,10); rapide['batcave-journal-' + iso] = {poids: i >= 7 ? 64.0 : 65.0, water: 0}; }
  const { ctx, fr, page } = await ouvrir(MERCREDI_KCAL, rapide);
  await aller(fr, page, 'repas');
  const note = await fr.evaluate(() => document.getElementById('kcal-note').innerText);
  ok(/recommandation : -100 kcal/.test(note), 'prise trop rapide → −100 kcal : ' + note);
  await ctx.close();
}
{
  /* 25 octobre : le plafond suit la science, 0,5 % du poids de corps par semaine (Iraki et al.
     2019 ; Helms et al. 2023). Une marche de 0,55 kg se lit +0,41 kg par semaine : sous les
     1,5 x 0,31 = 0,47 de l'ancienne regle (rien a changer), au-dessus des 0,32 kg qui font
     0,5 % de 64,55 kg -- il faut retirer 100 kcal. */
  const assezVite = {};
  for(let i = 13; i >= 0; i--){ const d = new Date('2027-01-05T12:00:00+01:00'); d.setDate(d.getDate() - i); const iso = d.toISOString().slice(0,10); assezVite['batcave-journal-' + iso] = {poids: i >= 7 ? 64.0 : 64.55, water: 0}; }
  const { ctx, fr, page } = await ouvrir(MERCREDI_KCAL, assezVite);
  await aller(fr, page, 'repas');
  const k = await fr.evaluate(() => ({ note: document.getElementById('kcal-note').innerText, txt: document.getElementById('kcal-analyse').innerText }));
  ok(/recommandation : -100 kcal/.test(k.note) && /Tendance : \+0,4\d kg \/ semaine/.test(k.txt), 'au-dessus de 0,5 % du poids par semaine → −100 kcal, même sous 1,5 × le rythme visé : ' + k.note + ' · ' + ((k.txt.match(/Tendance[^.]*/) || [''])[0]));
  await ctx.close();
}
{
  const { ctx, fr, page } = await ouvrir(MERCREDI_KCAL, { 'batcave-journal-2027-01-04': {poids: 64} });
  await aller(fr, page, 'repas');
  const k = await fr.evaluate(() => ({ note: document.getElementById('kcal-note').innerText, txt: document.getElementById('kcal-analyse').innerText, btn: document.getElementById('kcal-appliquer').hidden }));
  ok(/en attente de pesées/.test(k.note) && /au moins 4 pesées/.test(k.txt) && k.btn, 'pas assez de pesées → pas de recommandation, bouton masqué');
  await ctx.close();
}

console.log('\n== 120b) Le saut de depart ne doit JAMAIS faire retirer des calories ==');
/* Avant le 20 septembre Zizou mangeait autour d'un tiers du plan. En passant a 3 130 kcal
   et 377 g de glucides, la balance monte d'un a trois kilos en deux semaines qui ne sont
   ni du muscle ni du gras : le glycogene se remplit (chaque gramme retient ~3 g d'eau) et
   le tube digestif porte 2,5 kg de nourriture au lieu de 400 g. Une droite tracee a
   travers ce saut lit +0,5 kg par semaine et conclut « trop rapide, retire 100 kcal » :
   le contresens exact que cette boucle existe pour eviter. */
{
  const saut = {};
  /* La coupure de stabilisation a bouge plusieurs fois (10, 17, 11, 17, puis 20 octobre :
     21 jours apres le jour 1 du mardi 29, qui suit ses premieres courses du 26 septembre ;
     puis 22 octobre, le jour 1 passe au jeudi 1er le 30 au soir ; 3 novembre, le jour 1 au
     mardi 13 le 12 octobre) :
     il faut toujours quatre pesees APRES elle pour que la pente se lise. */
  [['2026-09-20',64.0],['2026-10-04',66.4],['2026-10-18',66.6],['2026-11-01',66.8],['2026-11-15',67.0],
   ['2026-11-29',67.2],['2026-12-13',67.4],['2026-12-27',67.6],['2027-01-10',67.8],['2027-01-24',68.0],['2027-02-07',68.2]].forEach(([d,v]) => { saut['batcave-journal-' + d] = {poids: v}; });
  /* 31 octobre : stabilisation jusqu'au 22 novembre -- il faut la pesee du 10 janvier pour en avoir quatre apres. */
  /* 11 novembre : stabilisation jusqu'au 3 decembre -- il faut la pesee du 24 janvier pour en avoir quatre apres. */
  /* 24 novembre : stabilisation jusqu'au 14 decembre -- il faut la pesee du 7 fevrier pour en avoir quatre apres. */
  /* 26 novembre : stabilisation jusqu'au 18 decembre (jour 1 au samedi 28) -- les memes quatre : 27 decembre, 10 et 24 janvier, 7 fevrier. */
  const { ctx, fr, page } = await ouvrir('2027-02-07T10:00:00+01:00', saut);
  await aller(fr, page, 'repas');
  const k = await fr.evaluate(() => ({ note: document.getElementById('kcal-note').innerText,
                                       txt: document.getElementById('kcal-analyse').innerText.replace(/\s+/g,' ') }));
  ok(!/-100 kcal/.test(k.note), 'le saut de depart ne fait pas retirer de calories : ' + k.note);
  /* La pente lue ne porte que sur les pesees d'apres stabilisation : 67,2 -> 67,8. */
  ok(/4 pes\u00e9es/.test(k.txt) && /67,6 \u2192 68,2 kg/.test(k.txt),
     'seules les 4 pes\u00e9es d\'apr\u00e8s le 18 d\u00e9cembre comptent : ' + ((k.txt.match(/Tendance[^.]*/) || [''])[0]));
  await ctx.close();
}
{
  /* Et tant qu'on est dans les trois premieres semaines, la Batcave DIT pourquoi elle se tait. */
  const { ctx, fr, page } = await ouvrir('2026-10-04T10:00:00+02:00', {'batcave-journal-2026-09-20': {poids: 64.0}, 'batcave-journal-2026-10-04': {poids: 66.4}});
  await aller(fr, page, 'repas');
  const txt = await fr.evaluate(() => document.getElementById('kcal-analyse').innerText.replace(/\s+/g,' '));
  /* 31 octobre : jour 1 au dimanche 1er novembre, trois semaines plus tard -- rien avant le 22 novembre.
     12 novembre : jour 1 au vendredi 13 -- rien avant le 4 decembre.
     13 novembre : jour 1 au samedi 14 -- rien avant le 5 decembre.
     15 novembre : jour 1 au lundi 16 -- rien avant le 7 decembre.
     18 novembre : jour 1 au jeudi 19 -- rien avant le 10 decembre.
     19 novembre : jour 1 au vendredi 20 -- rien avant le 11 decembre.
     24 novembre : jour 1 au mardi 24 -- rien avant le 15 decembre.
     26 novembre : jour 1 au samedi 28 -- rien avant le 19 decembre.
     30 novembre : jour 1 au mercredi 2 decembre -- rien avant le 23 decembre. */
  ok(/rien avant le 23 d\u00e9c\./.test(txt) && /glyc\u00e8ne|glycog\u00e8ne/.test(txt),
     'elle explique l\'attente au lieu de rester muette : ' + txt.slice(-190));
  await ctx.close();
}

await browser.close();
console.log(errs ? '\n' + errs + ' ÉCHEC(S)' : '\nTOUT VERT');
process.exit(errs ? 1 : 0);
