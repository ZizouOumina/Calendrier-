/* 29 novembre, ses mots : « donc c'est quoi le programme pour la peau final ? pas besoin de le revoir ? ». La routine,
   relue contre la notice du Skinoren (« sur les zones atteintes, deux fois par jour, environ 2,5 cm de crème pour tout
   le visage, les mains lavées après ») et contre NICE NG198 (un nettoyant doux, deux fois par jour) :
   1. Le matin : le Skinoren sur toutes les zones où il fait des boutons, la quantité, les mains lavées.
   2. Le soir : le visage au nettoyant, le Skinoren comme le matin, la règle en cas d'irritation.
   3. Les soirs où la douche et les dents vont ensemble (examens de janvier…) : le bloc a enfin sa consigne.
   4. Toute la saison, du 28 novembre au 6 juin : chaque jour porte deux Skinoren et deux nettoyages.
   5. Le nettoyant dure deux fois moins : 5 semaines estimées, « matin et soir ».
   6. « Ta journée, pas à pas » dit la même chose.
   10 décembre : le Skinoren en pause depuis que son visage a gonflé le 9 (skinorenEnPause, test132) -- la routine
   ci-dessus vaut jusqu'au mardi 8 ; dès le jeudi 10, chaque douche garde le nettoyant et dit « Pas de Skinoren ».
   26 décembre : il le reprend (SKINOREN_REPRISE, test132) -- le Skinoren le matin, le rétinol le soir, jamais les deux
   ensemble. */
import { chromium } from 'playwright';
import fs from 'fs';
const URL = 'http://127.0.0.1:8199/host.html';
let errs = 0;
const ok = (c, m) => { if(c) console.log('  ok  ' + m); else { errs++; console.log('  FAIL ' + m); } };
const browser = await chromium.launch();

/* ses examens de janvier (les mêmes que test124) : les soirs d'examen gardent la douche et les dents ensemble */
const EXAMENS = {'batcave-examens': {'Anatomía I': '2027-01-07', 'Epidemiología': '2027-01-11', 'Biología celular': '2027-01-13', 'Documentación': '2027-01-18', 'Antropología': '2027-01-20'},
                 'batcave-examens-heures': {'Anatomía I': {debut:'13:30', fin:'15:30'}, 'Epidemiología': {debut:'08:30', fin:'10:30'}, 'Antropología': {debut:'08:30', fin:'10:30'}}};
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
/* consigneBloc(label, dow, iso, heure) */
const C = (fr, label, iso, heure) => fr.evaluate(([l, i, h]) => window.__bcConsigne(l, new Date(i + 'T12:00:00').getDay(), i, h), [label, iso, heure]);

const { ctx, page, fr } = await ouvrir('2026-11-29T20:30:00+01:00', EXAMENS);

console.log('\n== 1) Le matin : toutes les zones, la quantité, les mains ==');
for(const [iso, jour] of [['2026-11-30', 'un lundi'], ['2026-12-06', 'un dimanche']]){
  const m = await C(fr, 'Douche + préparation', iso, '08:15');
  ok(/Le visage lavé avec ton nettoyant, à la main/.test(m), jour + ' : le visage au nettoyant');
  ok(/le Skinoren en couche fine sur la peau sèche, sur toutes les zones où tu fais des boutons, pas seulement sur les boutons : environ 2,5 cm de crème pour tout le visage\. Les mains lavées après\./i.test(m), jour + ' : le Skinoren sur toutes les zones, ≈ 2,5 cm, les mains lavées après');
  ok(!/là où tu as des boutons/.test(m), jour + ' : plus de « là où tu as des boutons »');
}

console.log('\n== 2) Le soir : le nettoyant, le Skinoren, la règle d\'irritation ==');
{
  const s = await C(fr, '🚿 Douche du soir', '2026-11-30', '20:45');
  ok(/Le visage au nettoyant, à la main ; eau seule sur les cheveux et le corps/.test(s), 'le visage au nettoyant, le reste à l\'eau seule');
  ok(/Sèche en tamponnant ; cinq minutes plus tard, le Skinoren, comme le matin\./.test(s), 'sécher, attendre cinq minutes, le Skinoren comme le matin');
  ok(/S'il brûle ou si la peau pèle : une seule fois par jour, le soir, jusqu'à ce que ça passe\./.test(s), 'la règle de la notice en cas d\'irritation');
  ok(/jamais brûlante/.test(s) && /Lumières basses/.test(s), 'le reste de la consigne ne bouge pas');
}

console.log('\n== 3) Les soirs où la douche et les dents vont ensemble ==');
{
  /* 26 décembre : le lundi 11 janvier est un jour du programme des examens (« Peau + étirements » à 21:10, les dents à
     21:45) -- le bloc double se lit après, le mardi 26 janvier à 22:30, et porte le rétinol du soir (test132) */
  const r = await fr.evaluate(() => {
    const iso = '2027-01-26', d = new Date(iso + 'T12:00:00'), g = window.__bcGrille(window.__bcCle(d.getDay()), iso);
    const b = g.find(x => x[1] === 'Douche + brossage de dents');
    return {bloc: b || null, consigne: b ? window.__bcConsigne(b[1], d.getDay(), iso, b[0]) : null};
  });
  ok(r.bloc && r.bloc[0] === '22:30', 'le mardi 26 janvier, la grille garde « Douche + brossage de dents » à 22:30');
  ok(r.consigne && /le visage au nettoyant, à la main/.test(r.consigne) && /Les dents, deux minutes, et le fil dentaire : la peau a eu le temps de sécher, puis le rétinol sur peau sèche/.test(r.consigne) && !/puis le Skinoren, comme le matin|Pas de Skinoren/.test(r.consigne), 'et le bloc porte sa consigne : le nettoyant, les dents, puis le rétinol (la reprise du 26 décembre) (' + (r.consigne || 'aucune').slice(-120) + ')');
  ok(r.consigne && /La clôture du jour dans la Batcave/.test(r.consigne) && /Les dents, deux minutes, et le fil dentaire/.test(r.consigne), 'avec la clôture et les dents');
}

console.log('\n== 4) Toute la saison : deux Skinoren et deux nettoyages par jour ==');
{
  const r = await fr.evaluate(() => {
    const faux = [], vus = {}, vides = [];
    for(let d = new Date('2026-11-28T12:00:00'); d <= new Date('2027-06-06T12:00:00'); d.setDate(d.getDate() + 1)){
      const iso = d.toISOString().slice(0, 10); let g = window.__bcGrille(window.__bcCle(d.getDay()), iso);
      /* 26 décembre, 14:55 (« Je vais réviser dans la nuit ») : les soirées du 26 et du 27 finissent après minuit, en tête du
         jour suivant -- la peau se compte sur la journée vécue, du lever au coucher */
      if(iso >= '2026-12-26' && iso <= '2026-12-28'){
        const lever = j => Math.max(0, j.findIndex(b => /^Lever/.test(b[1]))), e = new Date(d); e.setDate(e.getDate() + 1);
        const demain = e.toISOString().slice(0, 10), n = window.__bcGrille(window.__bcCle(e.getDay()), demain);
        g = g.slice(lever(g)).concat(n.slice(0, lever(n)).map(b => Object.assign(b.slice(), {jour: demain})));
      }
      /* 9 décembre, 05:30 : malade (« on commence tout jeudi ») -- le mercredi 9 n'a plus de grille du tout, donc ni douche ni Skinoren.
         11 décembre : encore malade (« si je commence demain ») -- le vendredi 11 non plus */
      if(!g.length){ vides.push(iso); continue; }
      const txt = g.filter(b => /ouche|^Peau /.test(b[1])).map(b => { const j = b.jour || iso; return window.__bcConsigne(b[1], new Date(j + 'T12:00:00').getDay(), j, b[0]) || ''; }).join(' ');
      const sk = (txt.match(/Skinoren/g) || []).length, nett = (txt.match(/nettoyant/g) || []).length, pause = (txt.match(/Pas de Skinoren/g) || []).length;
      g.filter(b => /ouche/.test(b[1])).forEach(b => { vus[b[1]] = (vus[b[1]] || 0) + 1; });
      /* 10 décembre : avant la pause, deux Skinoren ; dès le jeudi 10, deux « Pas de Skinoren » et plus aucune crème */
      if(iso < '2026-12-10'){ if(sk < 2 || pause || nett < 2 || /là où tu as des boutons/.test(txt)) faux.push(iso + ' (' + sk + ' Skinoren, ' + nett + ' nettoyant)'); }
      /* 13 décembre, 06:40 (« je vais dormir un peu […] commencer à réviser à 8h », après une nuit blanche) : le dimanche 13
         s'ouvre à 07:30 sur le petit-déjeuner, l'étude à 08:00 (REVEILS_DATES) -- la douche du matin sort, celle du soir
         reste : ce jour-là, un nettoyant et un « Pas de Skinoren », le soir.
         14 décembre, 08:20 (couché à 02:00, « je commence a reviser à 8h30 ») : le lundi 14 aussi s'ouvre au petit-déjeuner,
         à 08:00 (REVEILS_DATES) -- même chose, le soir seul.
         17 décembre, 13:29 (« hier j'ai dormi à 22 h et je viens juste de me réveiller ») : le jeudi 17 s'ouvre à 13:00
         (REVEILS_DATES), sa douche de cinq minutes prise au lever, dans le premier bloc -- pas de « Douche + préparation »
         ce jour-là : le soir seul, à 22:25. */
      else if(iso === '2026-12-13' || iso === '2026-12-14' || iso === '2026-12-17'){ if(pause !== 1 || nett !== 1 || /couche fine|le Skinoren, comme le matin|S'il brûle/.test(txt)) faux.push(iso + ' (' + pause + ' « Pas de Skinoren », ' + nett + ' nettoyant, le soir seul attendu)'); }
      /* 18 décembre : le rythme décalé -- le vendredi 18 n'a pas de douche dans sa grille ; du 19 au 25, une seule par jour,
         avec le nettoyant et « Pas de Skinoren » */
      else if(iso === '2026-12-18'){ if(sk || nett) faux.push(iso + ' (' + sk + ' Skinoren, ' + nett + ' nettoyant, aucun attendu)'); }
      else if(iso >= '2026-12-19' && iso <= '2026-12-25'){ if(pause !== 1 || nett !== 1 || /couche fine|le Skinoren, comme le matin|S'il brûle/.test(txt)) faux.push(iso + ' (' + pause + ' « Pas de Skinoren », ' + nett + ' nettoyant, un seul attendu)'); }
      /* 26 décembre : la reprise -- le Skinoren du matin (une fois), le rétinol du soir (une fois), deux nettoyants */
      else if(iso >= '2026-12-26'){ const cr = (txt.match(/Le Skinoren en couche fine/g) || []).length, ret = (txt.match(/le rétinol sur peau sèche/gi) || []).length;
        if(pause || cr !== 1 || ret !== 1 || nett < 2 || /le Skinoren, comme le matin/.test(txt)) faux.push(iso + ' (' + cr + ' Skinoren, ' + ret + ' rétinol, ' + nett + ' nettoyant)'); }
      else if(pause < 2 || nett < 2 || /couche fine|le Skinoren, comme le matin|S'il brûle/.test(txt)) faux.push(iso + ' (' + pause + ' « Pas de Skinoren », ' + nett + ' nettoyant)');
    }
    return {faux, vus, vides};
  });
  /* 15 décembre, 13:03 (« J'ai de la fièvre ») : le mardi 15, malade, sans grille lui aussi */
  ok(JSON.stringify(r.vides) === '["2026-12-09","2026-12-11","2026-12-15"]', 'trois jours sans grille sur la saison : le mercredi 9, le vendredi 11 et le mardi 15 décembre, malade (' + JSON.stringify(r.vides) + ')');
  ok(r.faux.length === 0, 'les autres jours : le Skinoren matin et soir jusqu\'au 8 décembre, « Pas de Skinoren » du 10 au 25 (la pause), puis dès le 26 le Skinoren le matin et le rétinol le soir, avec le nettoyant à chaque fois' + (r.faux.length ? ' — manquent : ' + r.faux.slice(0, 6).join(', ') : ''));
  console.log('     blocs de douche vus : ' + JSON.stringify(r.vus));
}

console.log('\n== 5) Le nettoyant, matin et soir : il dure deux fois moins ==');
{
  const it = await fr.evaluate(() => { let x = null; window.__bcPlanCourses().forEach(c => c.items.forEach(i => { if(i.label === 'Nettoyant visage') x = {semaines: i.semaines, estime: i.estime, note: i.note, qte: i.qte}; })); return x; });
  ok(it && it.estime === 5 && /matin et soir/.test(it.note) && /250 ml/.test(it.qte), 'le flacon de 250 ml : 5 semaines estimées, « matin et soir » (' + JSON.stringify(it) + ')');
  await fr.evaluate(() => document.querySelector('.nav-btn[data-page="journee"]').click());
  await page.waitForTimeout(300);
  const mj = await fr.evaluate(() => document.querySelector('.page.active').innerText);
  ok(/Le visage au nettoyant, à la main/.test(mj) && /une seule fois par jour, le soir/.test(mj), '« Ma journée » du dimanche 29 au soir le dit');
}
await ctx.close();

console.log('\n== 6) « Ta journée, pas à pas » dit la même chose ==');
{
  const h = fs.readFileSync(new globalThis.URL('../prise-en-main.html', import.meta.url), 'utf8');
  /* 10 décembre : le Skinoren en pause -- la page le dit, matin et soir */
  ok(/le visage lavé avec ton nettoyant, à la main/.test(h) && /<b>Pas de Skinoren<\/b> : il est en pause depuis que ton visage a gonflé, le 9 décembre, jusqu'à ce qu'un médecin dise oui\./.test(h) && !/2,5 cm de crème/.test(h), 'le matin : le nettoyant, puis « Pas de Skinoren » (la pause)');
  ok(/Douche tiède, dix minutes : le visage au nettoyant, à la main/.test(h) && /Pas de Skinoren, comme le matin : il est en pause jusqu'à l'avis d'un médecin\./.test(h) && !/une seule fois par jour, le soir/.test(h), 'le soir : le nettoyant, et « Pas de Skinoren »');
  ok(!/là où tu as des boutons/.test(h), 'plus de « là où tu as des boutons »');
}

await browser.close();
console.log(errs ? '\nÉCHEC : ' + errs + ' erreur(s)' : '\nTOUT EST VERT');
process.exit(errs ? 1 : 0);
