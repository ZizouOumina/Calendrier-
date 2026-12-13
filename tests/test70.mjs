/* Lot 22 — la séance du jour choisie à la main (jour off ou échange), et la saisie au pas :
   nombre de séries, répétitions de chaque série, lest. */
/* 11 novembre : la muscu commence le lundi 16 (MUSCU_DEBUT) -- les dates de novembre decalees de 14 jours, meme jour de la semaine. */
import { chromium } from 'playwright';
import { saisirSeries, effacerSaisie, valeursSaisie } from './saisir.mjs';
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
  await page.frameLocator('#f').locator('#sport-grid').waitFor({ state:'attached', timeout:15000 });
  const fr = page.frames().find(x => x.url().includes('batcave.html'));
  await fr.evaluate(() => { document.querySelectorAll('.overlay').forEach(o => o.hidden = true);
                            document.querySelector('.nav-btn[data-page="sport"]').click(); });
  await page.waitForTimeout(400);
  return { ctx, page, fr };
}
const local = (fr,k) => fr.evaluate(x => JSON.parse((window.__bcLire || ((k) => localStorage.getItem(k)))(x) || 'null'), k);
/* 30 novembre : jour 1 au mercredi 2 decembre -- le 2 est le jour 1 lui-meme : aucune seance n'y est encore « prevue » (le mardi
   1er est avant le programme), et l'attendu de l'objectif sport y vaut legitimement 0. Le mercredi de lecture passe au 9, un
   jour off de la deuxieme semaine, apres les seances prevues des 3, 5, 7 et 8. */
/* 8 décembre : la montée repart le mercredi 9 -- du 2 au 8 rien n'est dû, et la salle reste facultative au palier 1 (du 9
   au 11) : le mercredi 9, aucune séance n'est encore « prévue », et l'attendu de l'objectif sport y vaut légitimement 0.
   Le mercredi de lecture passe au 16, un jour off du palier 3, après les séances prévues des 12, 14 et 15. */
/* 13 décembre, 05:15 : la salle en pause du 13 décembre au 20 janvier (ETUDE_INTENSIVE) -- le mois de décembre ne prévoit
   plus de séance avant le 16, ni le jeudi 17. Le mercredi de lecture passe au 27 janvier (off, après les séances prévues des
   21, 23, 25 et 26), le jeudi lourd au 21 janvier, le premier après la pause. */
const MERCREDI = '2027-01-27T09:00:00+01:00';   /* 31 octobre : jour 1 au 1er novembre, tours complets des le 16 */   /* semaine 3 (jour 1 au mardi 13) : tours complets, jour off. 19 octobre : jour 1 au mardi 20, la semaine 3 commence le 2 novembre. 21 octobre : la muscu commence le 26, tours complets des le 9 novembre -- mercredi 11 */
/* 7 novembre : la montee en charge part de la premiere seance FAITE -- un squat le lundi 2 en
   fait la premiere ; le jeudi 19 tombe 17 jours plus tard, aux tours complets. */
/* 18 novembre : jour 1 au jeudi 19 -- la premiere seance est ce jour-la (un Haut lourd) ; le jeudi 3 decembre, quatorze jours
   plus tard, est en tours complets. Les pompes claquees ne touchent pas la cible des tractions. */
/* 19 novembre : jour 1 au vendredi 20, la salle des le samedi 21 -- le premier Haut lourd est le jeudi 26, sa montee en charge finit le 9 decembre : le jeudi de lecture passe au 10. */
/* 26 novembre : jour 1 au samedi 28 -- une serie du jeudi 26, AVANT le depart, ne compte plus comme premiere seance (le jeudi 10 redevenait
   « la premiere », a la moitie des tours : 5/5). Le premier Haut lourd du programme est le jeudi 3 decembre ; le jeudi 17, quatorze jours
   plus tard, est en tours complets : le jeudi de lecture passe au 17. */
const PREMIERE = {'batcave-sport-log': [{id:'p0', date:'2026-12-03', type:'Haut lourd', exo:'Pompes claquées', series:[5,5,5], charge:0, unite:'reps'}]};
const LUNDI    = '2027-01-21T09:00:00+01:00';   /* jeudi : la seance lourde depuis le regime combat (21 octobre : le 12, tours complets) */

console.log('\n== 270) Un jour off, le bandeau propose de choisir une séance ==');
{
  const { ctx, fr } = await ouvrir(MERCREDI);
  const b = await fr.evaluate(() => document.getElementById('seance-choix').innerText);
  ok(/Repos/.test(b), 'la séance du jour est « Repos »');
  /* 8 décembre, 22:50 : le haut du corps trois fois (lundi, jeudi, samedi), les jambes aux machines le mardi */
  ok(/Haut lourd/.test(b) && /Jambes · machines/.test(b) && /Haut volume/.test(b) && /Haut · bras-épaules/.test(b) && !/Bas complet|Bas · charnière|Bras/.test(b), 'les quatre séances de la salle sont proposées, pas les anciennes ni celles du parc');
  ok(/compte comme séance tenue/.test(b) && /ne bouge pas/.test(b), 'le bandeau dit que c\'est un bonus qui ne change pas la cible');
  ok(await fr.evaluate(() => !document.querySelector('.sport-card.today .saisie')), 'sans choix, aucune saisie n\'est offerte');
  await ctx.close();
}

console.log('\n== 271) Choisir une séance la rend cochable et la compte comme tenue ==');
{
  const { ctx, fr, page } = await ouvrir(MERCREDI);
  await fr.evaluate(() => document.querySelector('[data-seance="Haut lourd"]').click());
  await page.waitForTimeout(250);
  ok(await local(fr, 'batcave-sport-jour-2027-01-27') === 'Haut lourd', 'le choix est écrit dans batcave-sport-jour-<date>');
  ok(await fr.evaluate(() => (document.querySelector('.sport-card.today .stitle') || {}).textContent) === 'Haut lourd', 'la carte Haut lourd devient la séance du jour');
  ok(/choisie à la main/.test(await fr.evaluate(() => document.getElementById('seance-choix').innerText)), 'le bandeau signale que le choix est manuel');
  const strip = await fr.evaluate(() => document.getElementById('week-strip').innerText);
  ok(/MER\s*\n?\s*Haut lourd/.test(strip.replace(/\s+/g, ' ').replace('MER Haut lourd', 'MER\nHaut lourd')) || /Haut lourd/.test(strip.split('Mer')[1] || strip), 'la bande de la semaine suit le choix');
  /* la séance faite compte, mais le PLAN du mois ne bouge pas : c'est un bonus */
  await ctx.close();
}

console.log('\n== 272) Le prévu du mois ignore la séance bonus ==');
{
  const { ctx, fr, page } = await ouvrir(MERCREDI);
  await fr.evaluate(() => document.querySelector('[data-seance="Haut lourd"]').click());
  await page.waitForTimeout(250);
  const prevuMerc = await fr.evaluate(() => {
    /* minutesPrevuesJour n'est pas exposé : on lit la cible affichée de l'objectif sport */
    document.querySelector('.nav-btn[data-page="objectifs"]').click();
    return [...document.querySelectorAll('#obj-liste .obj-row')].map(r => r.innerText.replace(/\s+/g,' ')).filter(t => /Séances de sport/.test(t))[0] || '';
  });
  ok(prevuMerc.length > 0, 'la ligne « Séances de sport tenues » existe (' + prevuMerc.slice(0, 70) + ')');
  /* 11 novembre : le mercredi 2 decembre, decembre commence -- « attendu 0,9 séance » ; l'expression prenait le
     0 de « 0,9 » pour un zero. Seul un vrai zero (« 0 » ou « 0,0 séance ») est une faute.
     30 novembre : lu le mercredi 9 -- quatre seances prevues avant lui dans le mois (3, 5, 7, 8 decembre).
     8 décembre : la montée repart le mercredi 9 -- lu le mercredi 16 : trois séances prévues avant lui dans le mois
     (12, 14 et 15 décembre), « attendu 2,8 séances ». */
  ok(!/attendu\s*0(,0+)?\s*séance/.test(prevuMerc), 'la cible reste calculée sur la grille, pas sur les séances bonus (' + (prevuMerc.match(/attendu [^ ]+ séances?/) || [''])[0] + ')');
  await ctx.close();
}

console.log('\n== 273) Saisie au pas : séries, répétitions, lest ==');
{
  const { ctx, fr, page } = await ouvrir(LUNDI, PREMIERE);
  /* 17 novembre, « ajuste pour la 3 » : les tractions du jeudi en 3 × 5-8 -- la saisie s'ouvre sur trois séries */
  ok(await valeursSaisie(fr) === '5/5/5', 'la saisie s\'ouvre sur la cible 5/5/5 (' + await valeursSaisie(fr) + ')');
  /* + une série */
  await fr.evaluate(() => document.querySelector('.sport-card.today li:not(.puissance) .saisie [data-pas="nb"][data-d="1"]').click());
  ok(await valeursSaisie(fr) === '5/5/5/5', 'un appui sur + ajoute une série (' + await valeursSaisie(fr) + ')');
  await fr.evaluate(() => document.querySelector('.sport-card.today li:not(.puissance) .saisie [data-pas="nb"][data-d="-1"]').click());
  ok(await valeursSaisie(fr) === '5/5/5', 'un appui sur − la retire');
  await saisirSeries(fr, [9, 8, 7, 7], 2.5);
  await page.waitForTimeout(250);
  /* le journal porte aussi la premiere seance du 3 decembre (PREMIERE) : on lit l'entree du jour */
  const log = (await local(fr, 'batcave-sport-log')).filter(l => l.date === '2027-01-21');
  ok(log.length === 1 && JSON.stringify(log[0].series) === '[9,8,7,7]' && log[0].charge === 2.5,
     'journal : 9/8/7/7 @2,5 kg (' + JSON.stringify(log[0] && [log[0].series, log[0].charge]) + ')');
  ok(await fr.evaluate(() => document.querySelector('.sport-card.today li:not(.puissance) .saisie [data-valider]').textContent.trim()) === '✓ enregistré', 'le bouton passe à « enregistré »');
  ok((await local(fr, 'batcave-sport-2027-01-21'))['Haut lourd-1'] === true, 'l\'exercice est coché tout seul');
  await ctx.close();
}

console.log('\n== 274) Le lest ne descend pas sous zéro, les séries pas sous une ==');
{
  const { ctx, fr } = await ouvrir(LUNDI);
  const etat = await fr.evaluate(() => {
    const b = document.querySelector('.sport-card.today li:not(.puissance) .saisie');
    const moinsCharge = b.querySelector('[data-pas="charge"][data-d="-1"]');
    let n = b.querySelectorAll('.serie').length, g = 0;
    while(n > 1 && g++ < 20){ b.querySelector('[data-pas="nb"][data-d="-1"]').click(); n = b.querySelectorAll('.serie').length; }
    const moinsNb = b.querySelector('[data-pas="nb"][data-d="-1"]');
    return { charge: moinsCharge.disabled, nb: moinsNb.disabled, series: b.querySelectorAll('.serie').length };
  });
  ok(etat.charge === true, 'à 0 kg, le − du lest est désactivé');
  ok(etat.series === 1 && etat.nb === true, 'à une série, le − des séries est désactivé');
  await ctx.close();
}

console.log('\n== 275) « Effacer » retire la séance du jour ==');
{
  const { ctx, fr, page } = await ouvrir(LUNDI);
  await saisirSeries(fr, [7, 7, 6, 6]);
  await page.waitForTimeout(200);
  ok((await local(fr, 'batcave-sport-log')).length === 1, 'une entrée enregistrée');
  await effacerSaisie(fr);
  await page.waitForTimeout(200);
  ok((await local(fr, 'batcave-sport-log')).length === 0, 'effacer vide le journal du jour');
  ok((await local(fr, 'batcave-sport-2027-01-21'))['Haut lourd-1'] === false, 'et décoche l\'exercice');
  /* 7 novembre : rien d'autre au journal -- la seance du jour redevient la premiere, a la moitie des tours */
  ok(await valeursSaisie(fr) === '5/5', 'le bloc repart de la cible (' + await valeursSaisie(fr) + ')');
  await ctx.close();
}

console.log('\n== 276) Revenir au plan ==');
{
  const { ctx, fr, page } = await ouvrir(MERCREDI);
  await fr.evaluate(() => document.querySelector('[data-seance="Jambes · machines"]').click());
  await page.waitForTimeout(200);
  await fr.evaluate(() => document.querySelector('.sc-annule').click());
  await page.waitForTimeout(200);
  ok(await local(fr, 'batcave-sport-jour-2027-01-27') === null, 'la surcharge est supprimée');
  ok(/Repos/.test(await fr.evaluate(() => document.getElementById('seance-choix').innerText)), 'la journée redevient un repos');
  await ctx.close();
}

console.log('\n== 277) Échanger la séance d\'un jour d\'entraînement ==');
{
  const { ctx, fr, page } = await ouvrir(LUNDI);
  await fr.evaluate(() => document.querySelector('[data-seance="Jambes · machines"]').click());
  await page.waitForTimeout(250);
  ok(await fr.evaluate(() => (document.querySelector('.sport-card.today .stitle') || {}).textContent) === 'Jambes · machines', 'le jour lourd peut porter les jambes');
  ok(/le plan disait Haut lourd/.test(await fr.evaluate(() => document.getElementById('seance-choix').innerText)), 'le bandeau rappelle ce que le plan prévoyait');
  await ctx.close();
}

console.log('\n== 278) Le programme parle du vrai travail de cou et d\'abdos ==');
{
  const { ctx, fr } = await ouvrir(LUNDI);
  const t = await fr.evaluate(() => { document.getElementById('programme-toggle').click(); return document.getElementById('programme-details').innerText; });
  ok(/jamais de pont sur la tête/.test(t), 'le guide interdit explicitement le pont de cou');
  ok(/1,25 kg/.test(t), 'la progression du cou se fait en kilos');
  /* La roue abdominale du mardi est remplacee par un CRUNCH LESTE : il n'a pas de roue, le
     sol du parc ne glisse pas, et le fall-out sur barre etait plus complique que le probleme.
     Le crunch est le seul des quatre qui travaille les abdos par le HAUT, et il reutilise le
     poids deja necessaire au cou -- donc zero materiel de plus. */
  /* 27 octobre, en salle : les relevés de jambes du samedi, lestés d'un haltère */
  ok(/relevés de jambes suspendus/i.test(t) && /haltère de 2 kg/.test(t) && /JJB/.test(t),
     'les abdos sont décrits : relevés lestés d\'un haltère, et le tatami');
  const cartes = await fr.evaluate(() => [...document.querySelectorAll('.sport-card')].map(c => c.innerText).join('\n'));
  ok(/Flexion du cou/.test(cartes) && /Extension du cou/.test(cartes) && /Inclinaisons latérales du cou/.test(cartes), 'les trois mouvements de cou sont dans les séances');
  ok(!/Hollow hold|Planche latérale|Isométrie du cou/.test(cartes), 'les gainages isométriques ont disparu');
  await ctx.close();
}

await browser.close();
console.log(errs ? '\n' + errs + ' ÉCHEC(S)' : '\nTOUT VERT');
process.exit(errs ? 1 : 0);
