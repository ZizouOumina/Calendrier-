/* 10 décembre, ses mots : « J'ai le visage tout gonflé depuis que j'ai mis du skinoren c'est normal? » (le mercredi 9 à
   19:13), puis le 10 : « J'en ai marre d'être gluant. J'ai des boutons qui sortent. J'ai plein de boutons malgré le
   traitement et j'ai un teint super blanc ». Le Skinoren en pause jusqu'à l'avis d'un médecin (skinorenEnPause) :
   1. Les douches, du jeudi 10 décembre au dimanche 24 janvier : le nettoyant matin et soir, « Pas de Skinoren », plus
      de crème ni de règle d'irritation ; le mardi 8, la routine d'avant ne bouge pas.
   2. Les courses du samedi 12 : le tube n'est plus dû (il l'était : quatre semaines après le 14 novembre) ; sa ligne
      garde sa place, dans le repli, et dit pourquoi. Le déodorant, lui, reste dû.
   3. Le dimanche 28 février : les photos peau vont au médecin (plus de « bilan des 12 semaines »).
   4. « Ma journée » du jeudi 10 au soir le dit.
   25 décembre, vers 22:30 : « Mon visage n'a rien c'est bon. Mets le programme peau avec le retinol » -- la pause finit le
   samedi 26 (SKINOREN_REPRISE). Dès ce jour : le matin, le Skinoren, visage et dos, et la crème solaire ; le soir, le
   rétinol (« Peau + étirements » à 21:10 jusqu'au 20 janvier, la douche du soir ensuite). Les douze semaines repartent
   de là : le 28 février reste un jour de photos. */
import { chromium } from 'playwright';
import fs from 'fs';
const URL = 'http://127.0.0.1:8199/host.html';
let errs = 0;
const ok = (c, m) => { if(c) console.log('  ok  ' + m); else { errs++; console.log('  FAIL ' + m); } };
const browser = await chromium.launch();

async function ouvrir(quand){
  const ctx = await browser.newContext({ viewport:{width:1440, height:900}, timezoneId:'Europe/Madrid', locale:'fr-FR' });
  await ctx.addInitScript(() => { window.claude = undefined; });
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
const C = (fr, label, iso, heure) => fr.evaluate(([l, i, h]) => window.__bcConsigne(l, new Date(i + 'T12:00:00').getDay(), i, h), [label, iso, heure]);
const PAUSE = "Pas de Skinoren : il est en pause depuis que ton visage a gonflé, le 9 décembre, jusqu'à ce qu'un médecin dise oui. Rien d'autre sur le visage.";

console.log('\n== 1) Les douches : le nettoyant reste, le Skinoren sort ==');
{
  const { ctx, fr } = await ouvrir('2026-12-10T14:00:00+01:00');
  const m = await C(fr, 'Douche + préparation', '2026-12-11', '06:30');
  ok(m.includes('Le visage lavé avec ton nettoyant, à la main') && m.includes('serviette de visage propre. ' + PAUSE + ' Déodorant.') && !/couche fine|2,5 cm/.test(m), 'vendredi 11, 06:30 : le nettoyant, puis « Pas de Skinoren », puis le déodorant');
  const di = await C(fr, 'Douche + préparation', '2026-12-13', '08:15');
  ok(di.includes('le rasage (aisselles et parties intimes)') && di.includes(PAUSE) && !/couche fine/.test(di), 'dimanche 13 (le rasage) : pareil');
  const s = await C(fr, '🚿 Douche du soir', '2026-12-10', '20:45');
  ok(s.startsWith('Dix minutes, eau bien tiède — agréable, jamais brûlante. Une heure avant le coucher') && s.includes('Le visage au nettoyant, à la main') && s.includes('Sèche en tamponnant. ' + PAUSE + ' Lumières basses'), 'jeudi 10, 20:45 : le nettoyant, sécher, « Pas de Skinoren » (' + s.slice(-150) + ')');
  ok(!/visage et dos restent tièdes \(Skinoren\)|cinq minutes plus tard|S'il brûle/.test(s), 'le soir : plus d\'attente de cinq minutes, ni de règle d\'irritation, ni d\'eau tiède « pour le Skinoren »');
  const avant = await C(fr, 'Douche + préparation', '2026-12-08', '08:15'), avantSoir = await C(fr, '🚿 Douche du soir', '2026-12-08', '20:45');
  ok(/Le Skinoren en couche fine sur la peau sèche/.test(avant) && /cinq minutes plus tard, le Skinoren, comme le matin/.test(avantSoir) && !/Pas de Skinoren/.test(avant + avantSoir), 'mardi 8, avant la pause : la routine d\'avant, inchangée');
  const r = await fr.evaluate(() => {
    const faux = [];
    let n = 0, matin = 0, soir = 0;
    for(let d = new Date('2026-12-10T12:00:00'); d <= new Date('2027-01-24T12:00:00'); d.setDate(d.getDate() + 1)){
      const iso = d.toISOString().slice(0, 10), g = window.__bcGrille(window.__bcCle(d.getDay()), iso);
      g.filter(b => /Douche|^Peau /.test(b[1])).forEach(b => {   /* « Douche », pas « ouche » : le Coucher n'est pas une douche */
        const t = window.__bcConsigne(b[1], d.getDay(), iso, b[0]) || '';
        if(iso < '2026-12-26'){
          n++;
          if(!/nettoyant/.test(t) || !/Pas de Skinoren/.test(t) || /couche fine|le Skinoren, comme le matin|S'il brûle/.test(t)) faux.push(iso + ' ' + b[0] + ' ' + b[1]);
          return;
        }
        const auMatin = b[1] === 'Douche + préparation';
        if(auMatin) matin++; else soir++;
        /* 26 décembre, « Mets le Benzac » : dès le mercredi 30, le dos au Benzac Wash le matin sous la douche ; les deux crèmes, sur le visage seulement */
        const benzac = iso >= '2026-12-30';
        const creme = auMatin ? (benzac ? /Le Skinoren en couche fine sur la peau sèche, sur le visage seulement/.test(t) && /le dos et les épaules au Benzac Wash : .*1 à 5 minutes/.test(t) && /serviette blanche/.test(t) && !/visage et dos/.test(t)
                                        : /Le Skinoren en couche fine sur la peau sèche, visage et dos/.test(t) && !/Benzac/.test(t)) && /Crème solaire/.test(t) && !/rétinol/.test(t)
                              : /le rétinol sur peau sèche/.test(t) && /un soir sur deux/.test(t) && !/Skinoren/.test(t)
                                && (benzac ? /Sur le dos, rien : le Benzac Wash s'en occupe le matin/.test(t) && !/couche fine sur le dos/.test(t) : /une couche fine sur le dos/.test(t) && !/Benzac/.test(t));
        if(!/nettoyant/.test(t) || !creme || /Pas de Skinoren/.test(t) || !/a gonfle : tu arrêtes tout et tu fais examiner/.test(t)) faux.push(iso + ' ' + b[0] + ' ' + b[1]);
      });
    }
    return {n, matin, soir, faux};
  });
  /* du 19 au 25 décembre, une seule douche par jour (les 11, 15 et 18, aucune dans la grille) : 16 douches pendant la pause */
  ok(r.n === 16 && r.faux.length === 0, 'du 10 au 25 décembre : ' + r.n + ' douches, chacune avec le nettoyant et « Pas de Skinoren »' + (r.faux.length ? ' — fausses : ' + r.faux.slice(0, 5).join(', ') : ''));
  ok(r.matin === 30 && r.soir === 30 && r.faux.length === 0, 'du 26 décembre au 24 janvier : ' + r.matin + ' matins au Skinoren (crème solaire ; le dos au Benzac Wash dès le 30), ' + r.soir + ' soirs au rétinol (le visage seul dès le 30), jamais les deux ensemble, et « ça gonfle : tu arrêtes tout »');
  await ctx.close();
}

console.log('\n== 2) Les courses du samedi 12 : le tube n\'est plus dû ==');
{
  const { ctx, page, fr } = await ouvrir('2026-12-12T10:00:00+01:00');
  await fr.evaluate(() => document.querySelector('.nav-btn[data-page="courses"]').click());
  await page.waitForTimeout(400);
  const L = await fr.evaluate(() => ({
    dus: [...document.querySelectorAll('#courses-grid li')].map(li => li.textContent),
    tard: [...document.querySelectorAll('#courses-grid-plus li')].map(li => li.textContent)}));
  ok(!L.dus.some(t => /^Skinoren/.test(t)), 'le Skinoren n\'est pas dans la liste du jour');
  ok(L.dus.some(t => /^Déodorant/.test(t)), 'le déodorant, lui, y est (le soin et la santé tombent bien ce samedi)');
  const sk = L.tard.find(t => /^Skinoren/.test(t)) || '';
  ok(/en pause depuis le 9 décembre \(ton visage a gonflé\) : rien à acheter avant l’avis du médecin/.test(sk) && !/ordonnance/.test(sk), 'sa ligne reste, dans le repli, et dit pourquoi (' + sk + ')');
  await ctx.close();
}

console.log('\n== 3) Le dimanche 28 février : les photos peau vont au médecin ==');
{
  const { ctx, fr } = await ouvrir('2027-02-28T09:00:00+01:00');
  const plan = await fr.evaluate(() => document.getElementById('dash-plan').innerText);
  /* 26 décembre : il l'a repris ce jour-là -- neuf semaines le 28 février, pas douze : les photos, pas encore le bilan */
  ok(/Photos peau du jour \(même lumière, même endroit\), comparées à ta première série : montre-les au médecin qui suit ta peau\./.test(plan) && !/Bilan peau des 12 semaines/.test(plan), 'le plan du jour : les photos, pour le médecin (plus de bilan des 12 semaines de Skinoren)');
  await ctx.close();
}

console.log('\n== 4) « Ma journée » du jeudi 10 au soir ==');
{
  const { ctx, page, fr } = await ouvrir('2026-12-10T20:30:00+01:00');
  await fr.evaluate(() => document.querySelector('.nav-btn[data-page="journee"]').click());
  await page.waitForTimeout(400);
  const mj = await fr.evaluate(() => document.querySelector('.page.active').innerText);
  ok(/Pas de Skinoren/.test(mj) && !/le Skinoren, comme le matin/.test(mj) && !/couche fine/.test(mj), '« Ma journée » : « Pas de Skinoren », plus de crème');
  await ctx.close();
}

console.log('\n== 5) « Ta journée, pas à pas » ==');
{
  const h = fs.readFileSync(new globalThis.URL('../prise-en-main.html', import.meta.url), 'utf8');
  ok(/Dimanche 28 février · les photos peau/.test(h) && /montre-les au médecin qui suit ta peau/.test(h) && !/Douze semaines de Skinoren/.test(h), 'le 28 février : les photos peau, pour le médecin');
}

await browser.close();
console.log(errs ? '\nÉCHEC : ' + errs + ' erreur(s)' : '\nTOUT EST VERT');
process.exit(errs ? 1 : 0);
