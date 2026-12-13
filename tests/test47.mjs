/* Surcharge progressive : journal series × reps, double progression, cible, PR, courbe. */
/* 11 novembre : la muscu commence le lundi 16 (MUSCU_DEBUT) -- toutes les dates de 2026 decalees de 14 jours, meme jour de la semaine. */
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
  await fr.evaluate(() => { const r = document.getElementById('ritual-dismiss'); if(r) r.click(); document.querySelector('.nav-btn[data-page="sport"]').click(); });
  await page.waitForTimeout(500);
  return { ctx, page, fr };
}
const local = (fr,k) => fr.evaluate(x => JSON.parse((window.__bcLire || ((k) => localStorage.getItem(k)))(x) || 'null'), k);
/* Programme v2 : lundi = Haut lourd (Tractions 4×6-12 en premier). Le programme demarre le
   MARDI 22 sept. 2026, donc la semaine de programme court du mardi au lundi : la semaine 1
   va du 22 au 28 septembre, et son seul lundi -- le 28 -- est le premier Haut lourd qu'on
   puisse observer a demi-charge. Le 21 septembre, lui, est passe AVANT le programme depuis
   la nuit du 20 au 21 : il n'a plus ni semaine ni facteur de tours. */
/* Regime combat (28 septembre) : la seance LOURDE est le JEUDI, le lundi porte le volume. */
const LUNDI = '2027-01-21T06:30:00+01:00';   /* 13 décembre, 05:15 : la salle en pause du 13 décembre au 20 janvier (ETUDE_INTENSIVE) -- le jeudi 17 est off ; le premier Haut lourd après la pause est le jeudi 21 janvier (régime combat jusqu'au 24) : sans séance notée, c'est la première (demi-volume) ; avec celle du jeudi 3 décembre au journal, il est hors montée en charge. */   /* 30 novembre : jour 1 au mercredi 2 décembre -- le premier Haut lourd est toujours le jeudi 3 (la seance de reference) ; note au journal, il sort de la montee en charge le jeudi 17 (le demi-volume va jusqu'au mercredi 16). */   /* 26 novembre : jour 1 au samedi 28, premiere seance ce jour-la (Bas · charniere) -- le premier Haut lourd est le jeudi 3 decembre ; note au journal, il sort de la montee en charge quatorze jours plus tard, le jeudi 17 (le demi-volume va jusqu'au 11). */   /* 19 novembre : jour 1 au vendredi 20, la salle reprend le samedi 21 -- le premier Haut lourd est le jeudi 26 ; note au journal, il fait la premiere seance, et le jeudi 10 decembre, quatorze jours plus tard, sort de la montee en charge. */   /* 31 octobre : jour 1 au dimanche 1er, muscu le lundi 2 -- tours × ½ jusqu'au 15, le jeudi 19 est le premier Haut lourd complet. */   /* jeudi 29 octobre : Haut lourd, semaine 3 (jour 1 au mardi 13 depuis le 12 octobre) : tours complets. 19 octobre : jour 1 au mardi 20, la semaine 3 commence le 2 novembre -- jeudi 5. 21 octobre : la muscu commence le lundi 26, ses deux semaines a demi-charge vont jusqu'au 8 novembre -- jeudi 12 */
const SAMEDI = '2027-01-30T06:30:00+01:00';   /* le premier samedi de muscu apres le regime combat (S2) : hors montee en charge, 3 series */
/* 28 septembre au soir : jour 1 au mardi 29, semaine de reprise en combat seul, la muscu
   commence le lundi 5 octobre -- semaine 2 du programme, encore a demi-charge. */
const PREMIER_LUNDI = '2026-12-07T06:30:00+01:00';   /* 30 novembre : jour 1 au mercredi 2 décembre -- le lundi 30 est avant lui ; le premier Haut volume du programme est le lundi 7 ; sans seance notee, la premiere seance part de lui (semaine 1, demi-volume) */   /* 26 novembre : jour 1 au samedi 28 -- le premier Haut volume reste le lundi 30 ; sans seance notee, la premiere seance part de lui */   /* 24 novembre : jour 1 au mardi 24 -- le premier Haut volume est le lundi 30 ; sans seance notee, la premiere seance part de lui (semaine 1, demi-volume) */   /* 18 novembre : jour 1 au jeudi 19 -- le premier Haut volume est le lundi 23, en semaine 1 de muscu (sans seance notee, elle part de lui) */   /* 31 octobre : le premier Haut volume est le lundi 2 novembre (semaine 2) */   /* 12 octobre : jour 1 au mardi 13, le premier Haut volume est le lundi 19 (semaine 2). 19 octobre : jour 1 au mardi 20 -- le lundi 26 (semaine 2) */

console.log('\n== 107) Première séance : cible = tours × bas de fourchette ==');
{
  const { ctx, fr } = await ouvrir(LUNDI);
  const t = await fr.evaluate(() => document.querySelector('.sport-card.today').innerText);
  ok(/Haut lourd/.test(t) && /Tractions/.test(t) && /première séance/.test(t), 'la séance du jour est Haut lourd et n\'a pas d\'historique');
  /* 27 octobre, en salle : le jeudi lourd, tractions 4 × 5-8.
     7 novembre : sans seance faite, celle-ci EST la premiere -- la moitie des tours (2 sur 4). */
  /* 17 novembre, « ajuste pour la 3 » : tractions 3 × 5-8 le jeudi -- la première séance en fait 2 tours, comme avant */
  ok(/cible 5\/5(?!\/)/.test(t), 'Tractions 3×5-8, première séance faite → 2 tours, cible 5/5 : ' + (t.match(/cible [^\n]*/) || [''])[0]);
  const pre = await valeursSaisie(fr);
  ok(pre === '5/5', 'la saisie au pas s\'ouvre sur la cible (' + pre + ')');
  ok(/1 · Pompes claquées \+ Tractions/.test(t) && /2 · Développé couché barre \+ Rowing barre/.test(t) && /repos 60 s \/ 90 s/.test(t) && !/2 min 30/.test(t) && /un tour des trois repos 30 s entre les trois/.test(t), 'les paires et les repos du jeudi (17 novembre : 60 s / 90 s, pour tenir en 55 min) sont affichés');
  await ctx.close();
}

console.log('\n== 107b) Montée en charge : première semaine de muscu (semaine 1, jour 1 au lundi 5) = moitié des tours ==');
{
  const { ctx, fr } = await ouvrir(PREMIER_LUNDI);
  const t = await fr.evaluate(() => document.querySelector('.sport-card.today').innerText);
  ok(/cible 8\/8(?!\/)/.test(t), 'lundi 7 décembre, premier Haut volume au regime combat : Tractions 3 tours → 2 tours, cible 8/8 : ' + (t.match(/cible [^\n]*/) || [''])[0]);
  const note = await fr.evaluate(() => document.getElementById('programme-note').textContent);
  ok(/semaine 1 de muscu/.test(note) && /½/.test(note), 'note du programme : ' + note);
  const off = await fr.evaluate(() => [...document.querySelectorAll('.sport-card')].map(c => c.innerText).filter(t => /Off/.test(t))[0] || '');
  ok(/Jour off/.test(off), 'la carte Off dit « Jour off » et n\'a rien à cocher');
  await ctx.close();
}

console.log('\n== 108) Saisir des séries enregistre le journal et coche l\'exercice ==');
{
  const { ctx, fr, page } = await ouvrir(LUNDI);
  await saisirSeries(fr, [8, 7, 6, 6]);   /* Tractions */
  await page.waitForTimeout(250);
  const log = await local(fr, 'batcave-sport-log');
  ok(Array.isArray(log) && log.length === 1 && log[0].exo === 'Tractions' && JSON.stringify(log[0].series) === '[8,7,6,6]', 'journal : Tractions 8/7/6/6 (' + JSON.stringify(log && log[0] && log[0].series) + ')');
  const st = await local(fr, 'batcave-sport-2027-01-21');
  ok(st && st['Haut lourd-1'] === true, 'l\'exercice est coché automatiquement');
  ok(await fr.evaluate(() => document.querySelector('.sport-card.today li:not(.puissance)').classList.contains('checked')), 'la ligne apparaît cochée');
  await effacerSaisie(fr);
  await page.waitForTimeout(200);
  ok((await local(fr, 'batcave-sport-log')).length === 0 && (await local(fr, 'batcave-sport-2027-01-21'))['Haut lourd-1'] === false, 'effacer → journal vide et case décochée');
  await ctx.close();
}

console.log('\n== 109) Double progression ==');
{
  /* 27 octobre, en salle : tractions 4 × 5-8 -- dernière 8/7/6/6 → cible 8/8/7/7 (plafonnée au haut) ;
     rowing barre 3 × 6-10 tout au haut (10/10/10 à 40 kg) → monter : 6/6/6 @42,5 kg */
  /* 7 novembre : une premiere seance faite le lundi 2 -- le jeudi 19 est hors montee en charge.
     18 novembre : jour 1 au jeudi 19 -- la premiere seance (Haut lourd) est le jeudi 19 ; le jeudi 3 decembre, quatorze
     jours plus tard, sort de la montee en charge.
     26 novembre : jour 1 au samedi 28 -- une seance notee avant lui ne compte plus ; le premier Haut lourd est le jeudi
     3 decembre, et le jeudi 17, quatorze jours plus tard, sort de la montee en charge. */
  const { ctx, fr } = await ouvrir(LUNDI, { 'batcave-sport-log': [
    {id:'a', date:'2026-12-03', type:'Haut lourd', exo:'Tractions', series:[8,7,6,6], charge:0, unite:'reps'},
    {id:'b', date:'2026-12-03', type:'Haut lourd', exo:'Rowing barre', series:[10,10,10], charge:40, unite:'reps'}
  ]});
  const t = await fr.evaluate(() => document.querySelector('.sport-card.today').innerText);
  /* 17 novembre, « ajuste pour la 3 » : 3 × 5-8 le jeudi -- la dernière séance (quatre séries) donne les trois cibles suivantes */
  ok(/dernière 8\/7\/6\/6/.test(t) && /cible 8\/8\/7(?!\/)/.test(t), 'Tractions : dernière 8/7/6/6 → cible 8/8/7 (trois séries depuis le 17 novembre)');
  ok(/cible 6\/6\/6 @42,5 kg · monter/.test(t), 'Rowing barre 10/10/10 à 40 kg (haut de 6-10) → monter : 6/6/6 @42,5 kg : ' + (t.match(/cible 6\/6\/6[^\n]*/) || [''])[0]);
  ok(/charge/i.test(t) && /barre et disques, au total/.test(t) && /lest/i.test(t) && /0 = poids du corps/.test(t), 'la saisie dit « Charge » à la barre, « Lest » aux tractions');
  await ctx.close();
  /* Après le régime combat (S2) aussi, le samedi est en salle (le second bas jusqu'au 8 décembre ; le haut, bras et épaules, depuis).
     26 novembre : la premiere seance notee doit etre dans le programme (jour 1 au samedi 28) -- le premier Bas complet est le mardi 1er decembre.
     30 novembre : jour 1 au mercredi 2 decembre -- le mardi 1er est avant lui (une seance notee ce jour-la ne compte plus, et la
     premiere serait celle du 23 janvier, a demi-volume le 30) : le premier Bas complet du programme est le mardi 8 */
  const s2 = await ouvrir(SAMEDI, { 'batcave-sport-log': [{id:'p', date:'2026-12-08', type:'Bas complet', exo:'Squat barre', series:[8,8,8,8], charge:40, unite:'reps'},
                                                            {id:'c', date:'2027-01-23', type:'Haut · bras-épaules', exo:'Relevés de jambes suspendus', series:[15,15,15], charge:0, unite:'reps'}] });
  const t2 = await s2.fr.evaluate(() => document.querySelector('.sport-card.today').innerText);
  /* 8 décembre, 22:50 (« je veux faire 3 fois le haut du corps par semaine ») : le samedi est le haut du corps, bras et épaules ;
     les relevés de jambes y sont, avec la même progression */
  ok(/Haut · bras-épaules/.test(t2) && /cible 8\/8\/8 @2 kg · monter/.test(t2), 'relevés 15/15/15 au poids du corps → un haltère de 2 kg entre les pieds : 8/8/8 @2 kg');
  await s2.ctx.close();
}

console.log('\n== 110) Record, panneau de progression et courbe ==');
{
  const { ctx, fr, page } = await ouvrir(LUNDI, { 'batcave-sport-log': [
    {id:'a', date:'2026-10-15', type:'Haut lourd', exo:'Tractions', series:[6,5,5,5], charge:0, unite:'reps'},
    {id:'b', date:'2026-10-15', type:'Haut volume', exo:'Tractions', series:[7,6,5,5], charge:0, unite:'reps'}
  ]});
  await saisirSeries(fr, [8, 7, 6, 6]);
  await page.waitForTimeout(250);
  const t = await fr.evaluate(() => document.querySelector('.sport-card.today').innerText);
  ok(/PR/.test(t), 'nouveau volume record → badge PR');
  const p = await fr.evaluate(() => ({ liste: document.getElementById('progression-liste').innerText, svg: !!document.querySelector('#progression-chart svg'), sel: document.getElementById('progression-exo').value }));
  ok(p.sel === 'Tractions' && p.svg, 'courbe de Tractions tracée (3 séances)');
  ok(/Tractions[\s\S]*dernière 8\/7\/6\/6[\s\S]*record 27/.test(p.liste), 'la liste montre dernière séance, tendance et record : ' + p.liste.split('\n')[0]);
  ok(/↑ \+4/.test(p.liste), 'tendance +4 par rapport à la séance précédente (23 → 27)');
  await ctx.close();
}

console.log('\n== 111) Le tableau de bord annonce les cibles du jour, et le jour off ==');
{
  const { ctx, fr } = await ouvrir(LUNDI, { 'batcave-sport-log': [{id:'a', date:'2026-12-03', type:'Haut lourd', exo:'Tractions', series:[8,7,6,6], charge:0, unite:'reps'}] });
  await fr.evaluate(() => { document.querySelector('.nav-btn[data-page="dashboard"]').click(); const b = document.getElementById('dash-more-toggle'); if(document.getElementById('dash-more').hidden) b.click(); });
  const t = await fr.evaluate(() => document.getElementById('dash-sport').innerText);
  ok(/Cibles : Tractions 8\/8\/7(?!\/)/.test(t), 'Sport aujourd\'hui : « Cibles : Tractions 8/8/7 … » (' + t.replace(/\s+/g,' ').slice(0, 90) + ')');
  await ctx.close();
  const off = await ouvrir('2026-12-02T06:30:00+01:00');   /* mercredi : off (21 octobre : le mercredi 21 est avant la muscu, du 26) */
  await off.fr.evaluate(() => { document.querySelector('.nav-btn[data-page="dashboard"]').click(); const b = document.getElementById('dash-more-toggle'); if(document.getElementById('dash-more').hidden) b.click(); });
  const t2 = await off.fr.evaluate(() => document.getElementById('dash-sport').innerText);
  ok(/Jour off/.test(t2) && /Haut lourd/.test(t2), 'mercredi : « Jour off … prochaine séance : Haut lourd » (le jeudi, au regime combat) (' + t2.replace(/\s+/g,' ').slice(0, 80) + ')');
  await off.ctx.close();
}

await browser.close();
console.log(errs ? '\n' + errs + ' ÉCHEC(S)' : '\nTOUT VERT');
process.exit(errs ? 1 : 0);
