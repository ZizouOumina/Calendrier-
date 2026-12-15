/* Lot 33, revu le 19 septembre 2026 — la note de suivi des cours, sans les portes.

   Les trois « portes » ont ete retirees : elles rendaient un bloc Español aux projets quand
   la moyenne tenait, mais il faut 12 jours de cours notes sur une fenetre de 21 et la phase
   Español ne dure que quatre semaines -- la premiere ne pouvait s'ouvrir qu'a quelques jours
   de la bascule automatique du 23 octobre, et la seconde exigeait un examen deja passe en
   espagnol. Elles ne gagnaient qu'une heure.

   Ce qui reste, et que ce fichier protege : la NOTE QUOTIDIENNE (0-3) et sa moyenne
   glissante sur 21 jours, lues pour elles-memes. Eprouve ici : la fenetre et son plancher
   de 12 jours, la moyenne, la tendance contre les 21 jours precedents, le mot juste selon
   le niveau -- et surtout, que la GRILLE NE BOUGE PAS quelle que soit la note. */
import { chromium } from 'playwright';
const URL = 'http://127.0.0.1:8199/host.html';
const b = await chromium.launch();
let err = 0;
const ok = (c, m) => { if(c) console.log('  ok  ' + m); else { err++; console.log('  FAIL ' + m); } };

async function ouvrir(seed, quand){
  const ctx = await b.newContext({viewport:{width:1440, height:1100}, timezoneId:'Europe/Madrid', locale:'fr-FR'});
  await ctx.addInitScript(s => {
    window.claude = undefined;
    for(const [k, v] of Object.entries(s)) localStorage.setItem(k, JSON.stringify(v));
  }, seed || {});
  const page = await ctx.newPage();
  page.on('pageerror', e => { err++; console.log('  PAGEERROR ' + e.message); });
  await page.clock.install({time: new Date(quand)});
  await page.goto(URL, {timeout:20000}).catch(()=>{});
  await page.frameLocator('#f').locator('#dash-plan').waitFor({state:'attached', timeout:20000});
  const fr = page.frames().find(x => x.url().includes('batcave.html'));
  await fr.evaluate(() => document.querySelectorAll('.overlay').forEach(o => o.hidden = true));
  await page.waitForTimeout(400);
  return {ctx, page, fr};
}
const etudes = async (fr, page) => {
  await fr.evaluate(() => document.querySelector('.nav-btn[data-page="etudes"]').click());
  await page.waitForTimeout(400);
};
const carte = fr => fr.evaluate(() => ({
  note: (document.getElementById('portes-note')||{}).textContent || '',
  etat: ((document.getElementById('portes-etat')||{}).textContent || '').replace(/\s+/g, ' ')
}));
/* Des notes de suivi sur les jours de COURS (lun, mar, mer, jeu, ven) précédant `fin`. */
function notes(fin, jours, valeur){
  const out = {}; const d = new Date(fin + 'T00:00:00'); let pris = 0;
  while(pris < jours){
    const dow = d.getDay();
    const iso = d.toISOString().slice(0, 10);
    if(dow >= 1 && dow <= 5 && iso >= '2026-09-14'){ out[iso] = (typeof valeur === 'function') ? valeur(pris) : valeur; pris++; }
    d.setDate(d.getDate() - 1);
    if(d < new Date('2026-09-01T00:00:00')) break;
  }
  return out;
}
const revue = (date, errores) => [{id:'rv1', date, marche:'', coince:'', ajust:'', espanol:{errores, oral:null, drill:null}}];


console.log('\n== 1) Sans un seul jour noté, le panneau le dit et ne calcule rien ==');
{
  const { ctx, page, fr } = await ouvrir({}, '2026-10-05T21:00:00+02:00');
  await etudes(fr, page);
  await fr.evaluate(() => { const t = document.getElementById('portes-toggle'); if(t) t.click(); });
  await page.waitForTimeout(300);
  const c = await carte(fr);
  ok(/Aucun jour de cours noté/.test(c.etat), 'le panneau annonce l\'absence de données');
  ok(!/NaN|undefined|null/.test(c.etat), 'et n\'affiche aucun chiffre bancal : ' + c.etat.slice(0, 90));
  await ctx.close();
}

console.log('\n== 2) Sous 12 jours notés, le chiffre est donné mais annoncé comme indicatif ==');
{
  /* Fin au 14 octobre : dix notes posees jusqu'au 14, dont le 9 et le 12, jours sans cours
     -- il reste six jours de cours notes, tous a partir du jour 1 (lundi 5 octobre depuis le
     4 octobre). Un jour d'avant le programme, ou sans cours, ne compte pas.
     12 octobre : jour 1 au mardi 13 -- fin au 20 : dix notes jusqu'au 20, dont le 12 (sans
     cours) et trois d'avant le programme ; il en reste six, du 13 au 20. */
  /* 15 octobre : jour 1 au vendredi 16 -- fin au 23 : dix notes, six a partir du 16.
     16 octobre : jour 1 au samedi 17 -- toujours fin au 23 : le 17 et le 18 sont sans cours,
     il reste cinq jours de cours notes, du lundi 19 au vendredi 23.
     19 octobre : jour 1 au mardi 20 -- quatre jours de cours notes, du mardi 20 au vendredi 23.
     21 octobre : jour 1 au mercredi 21 -- trois, du mercredi 21 au vendredi 23. Puis au jeudi 22 --
     deux, le jeudi 22 et le vendredi 23.
     31 octobre : jour 1 au dimanche 1er novembre -- deux, le lundi 2 et le mardi 3. */
  /* 11 novembre : jour 1 au jeudi 12 -- deux, le jeudi 12 et le vendredi 13.
     12 novembre : jour 1 au vendredi 13 -- fin au lundi 16 : deux, le vendredi 13 et le lundi 16
     (le samedi 14 et le dimanche 15 sont sans cours).
     13 novembre : jour 1 au samedi 14 -- fin au mardi 17 : deux, le lundi 16 et le mardi 17.
     18 novembre : jour 1 au jeudi 19 -- fin au vendredi 20 : deux, le jeudi 19 et le vendredi 20.
     19 novembre : jour 1 au vendredi 20 -- fin au lundi 23 : deux, le vendredi 20 et le lundi 23. */
  /* 30 novembre : jour 1 au mercredi 2 decembre -- fin au jeudi 3 : deux jours de cours notes, le mercredi 2 et le jeudi 3
     (les huit notes d'avant, du vendredi 20 au mardi 1er, sont d'avant le programme et ne comptent pas) */
  const fin = '2026-12-03';   /* 26 novembre : jour 1 au samedi 28 -- fin au mardi 1er decembre : deux jours de cours notes, le lundi 30 et le mardi 1er (le samedi 28 et le dimanche 29 sont sans cours ; les huit notes d'avant le programme ne comptent pas) */   /* 24 novembre : jour 1 au mardi 24 -- deux jours de cours notes, le mardi 24 et le mercredi 25 */
  const { ctx, page, fr } = await ouvrir({'batcave-cours-suivi': notes(fin, 10, 3)}, '2026-12-03T21:00:00+01:00');
  await etudes(fr, page);
  await fr.evaluate(() => { const t = document.getElementById('portes-toggle'); if(t) t.click(); });
  await page.waitForTimeout(300);
  const c = await carte(fr);
  ok(/3,00 \/ 3/.test(c.etat), 'la moyenne de trois 3 vaut 3,00 / 3 : ' + (c.etat.match(/\d,\d\d \/ 3/) || [''])[0]);
  ok(/2 jours de cours notés/.test(c.etat), 'le nombre de jours est dit : ' + c.etat.slice(0, 160));
  ok(/indicatif/.test(c.etat), 'et le chiffre est annoncé comme indicatif sous le plancher de 12');
  await ctx.close();
}

console.log('\n== 3) À 12 jours et plus, la moyenne est ferme et le mot suit le niveau ==');
{
  /* Seize notes jusqu'au 30 : quatorze jours de cours une fois retires le 9 et le 12 (12 octobre : jour 1 au 13). */
  /* 11 novembre : jour 1 au jeudi 12 -- dix-sept notes jusqu'au mercredi 2 decembre, treize jours de cours (du 16 au 2).
     18 novembre : jour 1 au jeudi 19 -- dix-sept notes jusqu'au lundi 7 decembre, treize jours de cours (du 19 au 7). */
  /* 30 novembre : jour 1 au mercredi 2 decembre -- treize jours de cours notes, du mercredi 2 au lundi 21 decembre (le 8, ferie) :
     dix-sept notes jusqu'au 21, dont le 8 et les deux d'avant le programme (le lundi 30 et le mardi 1er), plus le vendredi 27 */
  /* 11 decembre : encore malade, « si je commence demain » -- le vendredi 11 n'a plus de grille non plus. Lue le lundi 21, la
     fenetre (1er → 21 decembre) n'a plus que onze jours de cours : la lecture passe au mardi 22, le dernier jour de cours. */
  /* 15 décembre, 13:03 (« J'ai de la fièvre ») : le mardi 15 n'a plus de cours non plus -- décembre ne garde que onze jours de
     cours (du 2 au 22, sans le 8, le 9, le 11 ni le 15) : sous le plancher, quelle que soit la lecture. Elle passe au mardi
     9 février 2027, au second semestre : la fenêtre va du 20 janvier au 9 février, et ses douze jours de cours sont
     notés, du lundi 25 janvier au mardi 9 février (les 20, 21 et 22 janvier n'ont pas de cours). */
  const fin = '2027-02-09';   /* avant le 15 décembre : '2026-12-22', dix-sept notes */   /* 26 novembre : jour 1 au samedi 28 -- treize jours de cours notes, du lundi 30 novembre au jeudi 17 decembre (le 8, ferie). */   /* 24 novembre : jour 1 au mardi 24 -- treize jours de cours notes, du mardi 24 au vendredi 11 decembre (le 8, ferie). */   /* 31 octobre : jour 1 au 1er novembre -- quinze jours de cours notes, du lundi 2 au vendredi 20. 15 octobre : seize notes jusqu'au 4 novembre, quatorze a partir du 16. 21 octobre : dix-sept notes jusqu'au vendredi 6, treize jours de cours a partir du 21 */
  const { ctx, page, fr } = await ouvrir({'batcave-cours-suivi': notes(fin, 12, 3)}, '2027-02-09T21:00:00+01:00');
  await etudes(fr, page);
  await fr.evaluate(() => { const t = document.getElementById('portes-toggle'); if(t) t.click(); });
  await page.waitForTimeout(300);
  const c = await carte(fr);
  /* 9 décembre, 05:30 : malade (« on commence tout jeudi ») -- le mercredi 9 n'a plus de grille, donc plus de cours : sa note
     ne compte pas. Douze jours de cours notés (du 2 au 21, sans le 8 ni le 9) : pile le plancher, et le chiffre est ferme.
     11 décembre : ni le vendredi 11 -- douze jours de cours notés du 2 au 22 (sans le 8, le 9 ni le 11).
     15 décembre, 13:03 : lue le 9 février, douze jours de cours notés du 25 janvier au 9 février. */
  ok(/3,00 \/ 3/.test(c.etat) && /12 jours de cours notés/.test(c.etat), 'douze 3 donnent 3,00 / 3 (' + (c.etat.match(/\d+ jours de cours notés[^.—]*/) || [''])[0] + ')');
  ok(!/indicatif/.test(c.etat), 'à 12 jours, le plancher, plus de réserve');
  ok(/tu suis le fil/.test(c.etat), 'et le mot juste pour 3,00 : « tu suis le fil »');
  await ctx.close();
}

console.log('\n== 4) Une note basse est dite sans détour, et renvoie à la langue ==');
{
  /* 11 novembre : jour 1 au jeudi 12 -- jusqu'au mardi 1er decembre */
  /* 26 novembre : jour 1 au samedi 28 -- quatorze jours de cours, du lundi 30 novembre au vendredi 18 decembre (quinze notes : le mardi 8, ferie, ne compte pas) */
  /* 30 novembre : jour 1 au mercredi 2 decembre -- quatorze jours de cours, du mercredi 2 au mardi 22 decembre, le dernier
     jour de cours (quinze notes : le mardi 8, ferie, ne compte pas) ; la fenetre de 21 jours va pile du 2 au 22 */
  /* 15 décembre, 13:03 (« J'ai de la fièvre ») : sans le mardi 15, décembre n'a plus que onze jours de cours -- la lecture
     passe au mardi 9 février 2027 : douze notes de 1, du lundi 25 janvier au mardi 9 février, douze jours de cours. */
  const fin = '2027-02-09';   /* avant le 15 décembre : '2026-12-22', quinze notes */   /* 12 octobre : quatorze jours de cours, du 13 au 30. 31 octobre : du lundi 2 au jeudi 19 novembre */
  const { ctx, page, fr } = await ouvrir({'batcave-cours-suivi': notes(fin, 12, 1)}, '2027-02-09T21:00:00+01:00');
  await etudes(fr, page);
  await fr.evaluate(() => { const t = document.getElementById('portes-toggle'); if(t) t.click(); });
  await page.waitForTimeout(300);
  const c = await carte(fr);
  /* 9 décembre, 05:30 : le mercredi 9, malade, n'a pas de cours -- treize jours de cours notés, du 2 au 22 (sans le 8 ni le 9).
     11 décembre : le vendredi 11 non plus -- douze (sans le 8, le 9 ni le 11).
     15 décembre, 13:03 : lue le 9 février, douze jours de cours notés du 25 janvier au 9 février. */
  ok(/1,00 \/ 3/.test(c.etat) && /12 jours de cours notés/.test(c.etat), 'douze 1 donnent 1,00 / 3 (' + (c.etat.match(/\d+ jours de cours notés[^.—]*/) || [''])[0] + ')');
  ok(/perds le fil souvent/.test(c.etat), 'le mot ne ménage pas : « tu perds le fil souvent »');
  ok(/c’est la langue, pas la matière|c'est la langue, pas la matière/.test(c.etat),
     'et il nomme la cause probable plutôt que de laisser croire à un problème de matière');
  await ctx.close();
}

console.log('\n== 5) La tendance compare aux 21 jours précédents ==');
{
  /* 1 pendant la première quinzaine, 3 ensuite : la fenêtre récente doit être en hausse. */
  /* 12 octobre : les deux fenetres de 21 jours doivent tomber apres le jour 1 (mardi 13). */
  /* 11 novembre : jour 1 au jeudi 12 -- les deux fenetres tombent apres lui jusqu'au mardi 22 decembre. */
  /* 26 novembre : jour 1 au samedi 28 -- le mardi 22 reste le dernier jour de cours avant les vacances ; la fenetre recente (2 → 22 decembre)
     est entiere, la precedente ne garde que deux jours de cours du programme (le lundi 30 et le mardi 1er, notes 1) : la comparaison tient. */
  /* 30 novembre : jour 1 au mercredi 2 decembre -- lu le 22, la fenetre precedente (11 novembre → 1er decembre) n'aurait plus
     aucun jour du programme. Lu le jeudi 24 (vacances) : la fenetre recente (4 → 24 decembre) porte douze jours de cours,
     les dix derniers a 3 ; la precedente ne garde que deux jours de cours du programme (le mercredi 2 et le jeudi 3, notes 1) :
     la comparaison tient. */
  const vieux = notes('2026-12-24', 30, i => (i < 12 ? 3 : 1));
  const { ctx, page, fr } = await ouvrir({'batcave-cours-suivi': vieux}, '2026-12-24T21:00:00+01:00');
  await etudes(fr, page);
  await fr.evaluate(() => { const t = document.getElementById('portes-toggle'); if(t) t.click(); });
  await page.waitForTimeout(300);
  const c = await carte(fr);
  ok(/▲/.test(c.etat), 'la flèche dit la hausse : ' + (c.etat.match(/.{0,14}[▲▼].{0,12}/) || [''])[0]);
  await ctx.close();
}

console.log('\n== 6) Quelle que soit la note, la grille ne bouge pas ==');
{
  /* C'est le point de la suppression des portes : la mesure informe, elle ne décide plus. */
  const fin = '2026-10-16';
  const bloc = async (notesArg) => {
    const { ctx, fr } = await ouvrir({'batcave-cours-suivi': notesArg}, '2026-10-16T21:00:00+02:00');
    const g = await fr.evaluate(() => window.__bcGrille('tuesday', '2026-10-13').map(x => x.join(' ')));
    const portes = await fr.evaluate(() => (window.__bcPortes('2026-10-13') || {}).portes || []);
    await ctx.close();
    return { g, portes };
  };
  const bas = await bloc(notes(fin, 14, 0));
  const haut = await bloc(notes(fin, 14, 3));
  ok(bas.portes.length === 0 && haut.portes.length === 0, 'il n\'y a plus aucune porte (' + haut.portes.length + ')');
  ok(bas.g.join('|') === haut.g.join('|'), 'le mardi 13 octobre est identique avec 0/3 et avec 3/3');
  ok(!haut.g.some(x => /20:30/.test(x)) && !haut.g.some(x => /Muay Thai/.test(x)) && haut.g.some(x => /^19:10 Temps libre/.test(x)),
     'le mardi soir est libre depuis le 1er octobre (plus de Muay Thai) : aucun bloc à 20:30 à rendre (' + (haut.g.filter(x => /19:10/.test(x))[0] || '—') + ')');
  await b.close();
  console.log(err ? '\n' + err + ' ECHEC(S)' : '\nTOUT VERT');
  process.exit(err ? 1 : 0);
}
