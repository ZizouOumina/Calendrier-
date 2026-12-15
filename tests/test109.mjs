/* Lot 50 — la Batcave a 100 % : un seul numero de schema, le panneau Sante et son releve,
   le plan de secours en texte, la reprise depuis Drive sur un appareil vide, les bornes de
   saisie, l'annulation par geste, le rappel de cloture dans l'agenda, le changement d'heure
   du 25 octobre, le demarrage en deux temps. */
import { chromium } from 'playwright';
const URL = 'http://127.0.0.1:8199/host.html';
let errs = 0;
const ok = (c, m) => { if(c) console.log('  ok  ' + m); else { errs++; console.log('  FAIL ' + m); } };
const browser = await chromium.launch();
async function ouvrir(quand, seed){
  const ctx = await browser.newContext({ viewport:{width:1440,height:900}, timezoneId:'Europe/Madrid', locale:'fr-FR' });
  await ctx.addInitScript(() => { window.claude = undefined; });
  if(seed) await ctx.addInitScript(x => { Object.keys(x).forEach(k => localStorage.setItem(k, JSON.stringify(x[k]))); }, seed);
  const page = await ctx.newPage();
  page.on('pageerror', e => { errs++; console.log('  PAGEERROR: ' + e.message); });
  await page.clock.install({ time: new Date(quand) });
  await page.goto(URL, {timeout:20000}).catch(() => {});
  await page.frameLocator('#f').locator('#dash-plan').waitFor({ state:'attached', timeout:15000 });
  const fr = page.frames().find(x => x.url().includes('batcave.html'));
  await fr.evaluate(() => { const r = document.getElementById('ritual-dismiss'); if(r) r.click(); });
  await page.waitForTimeout(400);
  return { ctx, page, fr };
}
const lire = (fr, k) => fr.evaluate(k => JSON.parse((window.__bcLire || ((k) => localStorage.getItem(k)))(k) || 'null'), k);

console.log('\n== 400) Un seul numéro de schéma ==');
{
  const { ctx, fr } = await ouvrir('2026-09-28T10:00:00+02:00');
  const r = await fr.evaluate(() => ({ s: window.__bcSchema(), m: window.__bcDrapeaux(), fini: window.__bcInitFini === true }));
  ok(r.s.attendu === 75 && r.s.enregistre === 75, 'batcave-schema écrit au démarrage : ' + r.s.enregistre + ' (attendu ' + r.s.attendu + ')');
  ok(r.m.length === 0, 'toutes les migrations ont posé leur drapeau au premier chargement (manquants : ' + (r.m.join(', ') || 'aucun') + ')');
  ok(await lire(fr, 'batcave-schema') === 75, 'la clé batcave-schema vaut 75 (30 novembre : l\'ancre du dimanche 6 décembre, ancre-dimanche-v7, l\'arrêt du snus au 1er décembre, snus-arret-v5, puis celui de la masturbation, masturbation-arret-v1)');
  ok(r.fini, 'le second temps du démarrage (les autres onglets) est terminé');
  await ctx.close();
}

console.log('\n== 401) Santé de la Batcave : six contrôles, un relevé qui ne s\'allume qu\'en défaut ==');
{
  const { ctx, fr } = await ouvrir('2026-09-28T10:00:00+02:00');
  const r = await fr.evaluate(() => ({ vide: window.__bcAppVide(), sante: window.__bcSante().map(c => c.id + ':' + (c.ok ? 'ok' : 'KO')), releve: document.getElementById('bc-sante').hidden, banniere: document.getElementById('reprise-banner').hidden }));
  ok(r.vide === true, 'appareil neuf : l\'appli est vide (les charges fixes auto ne comptent pas)');
  ok(r.sante.every(x => /:ok$/.test(x)) && r.sante.length === 6, 'appli neuve : six contrôles, tous verts (' + r.sante.join(' ') + ')');
  ok(r.releve === true, 'le relevé SANTÉ de la barre reste caché quand tout est en ordre');
  ok(r.banniere === true, 'sans connecteur Drive, la bannière « Reprendre depuis Drive » ne s\'affiche pas');
  await ctx.close();
}
{
  /* la clôture n'est due qu'à partir du jour 1 (mardi 13 octobre depuis le 12 octobre ;
     samedi 17 depuis le 16 octobre, mardi 20 depuis le 19, mercredi 21 puis jeudi 22 depuis le 21,
     dimanche 1er novembre depuis le 31) : on lit le jour 1, avec une clôture du mardi 27.
     11 novembre : jour 1 au jeudi 12 -- clôture du samedi 7, cinq jours avant.
     12 novembre : jour 1 au vendredi 13 -- clôture du dimanche 8, cinq jours avant.
     13 novembre : jour 1 au samedi 14 -- clôture du lundi 9, cinq jours avant.
     15 novembre : jour 1 au lundi 16 -- clôture du mercredi 11, cinq jours avant.
     18 novembre : jour 1 au jeudi 19 -- clôture du samedi 14, cinq jours avant.
     19 novembre : jour 1 au vendredi 20 -- clôture du dimanche 15, cinq jours avant.
     24 novembre : jour 1 au mardi 24 -- clôture du jeudi 19, cinq jours avant.
     26 novembre : jour 1 au samedi 28 (« une derniere fois ») -- clôture du lundi 23, cinq jours avant.
     30 novembre : jour 1 au mercredi 2 décembre -- clôture du vendredi 27 novembre, cinq jours avant. */
  const seed = {'batcave-journal-2026-11-27': {sommeil:'7', cloture:'21:20'}};   /* 30 novembre : le jour 1 au mercredi 2 decembre, la derniere cloture cinq jours avant */
  const { ctx, page, fr } = await ouvrir('2026-12-02T10:00:00+01:00', seed);
  const r = await fr.evaluate(() => ({ vide: window.__bcAppVide(), sante: window.__bcSante().filter(c => !c.ok).map(c => c.id), releve: document.getElementById('bc-sante').hidden, txt: document.querySelector('#bc-sante .v').textContent }));
  ok(r.vide === false, 'une clôture suffit : l\'appli n\'est plus neuve');
  ok(r.sante.join(',') === 'sauvegarde,exercice,cloture', 'trois défauts : aucune sauvegarde, aucun exercice, clôture vieille de 5 jours (' + r.sante.join(', ') + ')');
  ok(r.releve === false && /3 défauts/.test(r.txt), 'le relevé SANTÉ s\'allume : ' + r.txt);
  await fr.evaluate(() => document.getElementById('bc-sante').click());
  await page.waitForTimeout(300);
  const p = await fr.evaluate(() => ({ ouvert: !document.getElementById('backup-overlay').hidden, n: document.querySelectorAll('#sante-liste li').length, rouges: document.querySelectorAll('#sante-liste .obj-led.retard').length, resume: document.getElementById('sante-resume').textContent }));
  ok(p.ouvert && p.n === 6 && p.rouges === 3, 'clic : le panneau Sauvegarde s\'ouvre avec les six lignes, trois en rouge (' + p.n + ' / ' + p.rouges + ') — ' + p.resume);
  await ctx.close();
}
{
  const seed = {'batcave-journal-2026-09-30': {sommeil:'7', cloture:'21:20'}, 'batcave-last-manual-backup': '2026-09-30', 'batcave-last-restore-drill': '2026-09-20'};
  const { ctx, fr } = await ouvrir('2026-10-01T10:00:00+02:00', seed);
  const r = await fr.evaluate(() => window.__bcSante().filter(c => !c.ok).map(c => c.id));
  ok(r.length === 0, 'sauvegarde d\'hier, exercice récent, clôture d\'hier : tout vert (' + (r.join(', ') || 'aucun défaut') + ')');
  await ctx.close();
}

console.log('\n== 402) Le plan de secours en texte ==');
{
  /* La semaine du 5 octobre : la premiere avec le combat (celle du 28 septembre est sans
     combat depuis le 30 au soir). */
  /* 5 octobre : la semaine du 5 est sans sport le lundi et sans JJB -- on lit celle du 12.
     6 octobre : le JJB est repousse au 26 -- on lit celle du 26.
     21 octobre : le JJB commence le mercredi 28 -- on lit celle du 2 novembre, la premiere aux
     trois matins de combat.
     11 novembre : jour 1 au jeudi 12 -- on lit la semaine du 16, la premiere complete.
     18 novembre : jour 1 au jeudi 19 -- on lit la semaine du 23, la premiere complete.
     19 novembre : pas de JJB avant le 2 decembre, et la semaine du 7 a un ferie -- on lit celle du 14 decembre. */
  const { ctx, fr } = await ouvrir('2026-12-13T20:00:00+01:00');
  const t = await fr.evaluate(() => window.__bcPlanTexte('2026-12-14'));
  ok(/^LA BATCAVE — plan de la semaine du 14 déc\. au 20 déc\./.test(t), 'en-tête : ' + t.split('\n')[0]);
  /* 30 octobre : la salle ouvre a 07:00 -- Anki 1 au reveil, le trajet, la seance a 07:00. */
  /* 8 décembre au soir, le sprint : pas de JJB du 10 décembre au 3 janvier -- le lundi 14 n'est plus un jour de combat ;
     la grille combat se relit le lundi 4 janvier, le premier tatami. */
  /* 13 décembre, 05:15 : la salle est en pause du 13 décembre au 20 janvier (ETUDE_INTENSIVE) -- le créneau de la salle
     devient de l'étude à 07:20 ; ni sport ni JJB le lundi 14. */
  /* 14 décembre, 08:20 (couché à 02:00, « je commence a reviser à 8h30 ») : le lundi 14 commence à 08:00 (REVEILS_DATES) --
     le petit-déjeuner, puis la fin d'Anki 2 à 08:30 ; le bloc de 05:30 et la douche du matin sortent. Le mardi 15 garde la
     grille du sprint (Anki 1 à 05:30, l'étude à 07:20).
     14 décembre, vers 09:05 (« je vais dormir pendant 1h ») : le bloc de 09:00 devient sa sieste, jusqu'à 10:20 (« Lire »).
     15 décembre, 05:55 (« je suis éteint », rendormi jusqu'à 07:25) : le mardi 15 commence à 07:25 (REVEILS_DATES) -- la
     douche, le petit-déjeuner à 07:40, l'« Approfondir » de 08:15 ; « Anki 1 » sort ; la grille du sprint reprend à 09:00.
     15 décembre, 12:18 (« je viens de me lever », il a dormi jusque-là) : le mardi 15 commence à 12:20 (REVEILS_DATES) --
     la douche, le déjeuner à 12:40, pas de micro-sieste ; la grille du sprint reprend à 13:00, au « Lire ». */
  /* 15 décembre, 13:03 (« J'ai de la fièvre ») : le mardi 15 devient un jour malade (GRILLES_DATEES) -- son en-tête le dit,
     sans une ligne ; le batch du mardi soir passe au mercredi 16, à 12:20, avant le déjeuner de 13:05. */
  ok(/LUNDI 14 déc\.\n  08:00  Petit-déjeuner \+ Coran \(1 page\)\n  08:30  Anki 2\n  09:00  😴 Micro-sieste\n  10:20  Lire\n/.test(t) && /MARDI 15 déc\. — malade : repos, sans grille\n\nMERCREDI 16 déc\.\n  05:30  Anki matinal\n/.test(t) && /  11:20  Anki 2\n  12:20  🍲 Batch \(session du mardi\)\n  13:05  Déjeuner\n  13:20  Approfondir\n/.test(t) && !/🥋 JJB|Trajet salle|  Sport\n/.test(t.split('JEUDI')[0]), 'lundi 14 dès 08:00 (couché à 02:00), sa sieste de 09:00 à 10:20 ; mardi 15, malade : repos, sans grille ; mercredi 16, le batch à 12:20 puis le déjeuner à 13:05 ; ni salle ni JJB');
  const t4 = await fr.evaluate(() => window.__bcPlanTexte('2027-01-04'));
  /* 13 décembre, 05:15 : le lundi 4 janvier garde le tatami à 10:30, mais plus la salle (en pause jusqu'au 20 janvier). */
  ok(/LUNDI 04 janv\. — sans cours — combat\n  05:30  Anki 1\n  06:30  Douche \+ préparation\n  06:45  Petit-déjeuner \+ Coran \(1 page\)\n  07:20  Anki 2\n/.test(t4) && /  10:20  Trajet club\n  10:30  🥋 JJB\n/.test(t4) && !/Trajet salle/.test(t4.split('MARDI')[0]), 'lundi 4 janvier : la grille combat, ligne par ligne (le tatami, sans la salle)');
  /* 15 décembre, 13:03 : le mardi 15 malade n'a plus de grille -- le mardi lu est le 22, le dernier jour de cours */
  const t21 = await fr.evaluate(() => window.__bcPlanTexte('2026-12-21'));
  ok(/MARDI 22 déc\.\n[\s\S]*  18:00  Dîner[\s\S]*  21:35  Coucher/.test(t21) && !/Piscine/.test(t21) && !/MARDI 22 déc\. — combat/.test(t21) && !/Muay Thai/.test(t + t21), 'mardi : plus de Muay Thai ni de piscine (30 octobre), dîner 18:00, coucher 21:35 comme les autres jours');
  ok(/DIMANCHE 20 déc\.\n/.test(t) && !/DIMANCHE 20 déc\. — combat/.test(t), 'dimanche : pas de combat');
  const t0 = await fr.evaluate(() => window.__bcPlanTexte('2026-09-28'));
  ok(!/MARDI 29 sept\. — combat/.test(t0) && !/Muay Thai/.test(t0.split('MERCREDI')[0].split('MARDI')[1] || ''), 'la semaine du 28 septembre, sans combat depuis le 30 au soir : pas de Muay Thai le mardi 29');
  ok(/LES 5 QUI COMPTENT\n  Sommeil : /.test(t) && /\n  Argent : /.test(t), 'les cinq qui comptent, avec leur chiffre du jour');
  /* 14 décembre, 08:40 : le lever du pied est celui d'une journée ordinaire (le mardi 15), pas le 08:00 daté du lundi 14. */
  ok(/Lever 05:30 · coucher 21:35 · eau 3,5 L les jours de combat, 3 L sinon\./.test(t), 'pied : lever, coucher, eau — ' + t.split('\n').pop());
  ok(!/undefined|NaN|\[object/.test(t), 'aucune valeur brute dans le texte');
  await ctx.close();
}

console.log('\n== 403) Les bornes de saisie et l\'annulation d\'un geste ==');
{
  const { ctx, page, fr } = await ouvrir('2026-09-28T20:30:00+02:00');
  await fr.evaluate(() => document.getElementById('bc-cloture').click());
  await page.waitForTimeout(300);
  ok(await fr.evaluate(() => !document.getElementById('cloture-overlay').hidden), 'la clôture s\'ouvre depuis la barre');
  await fr.evaluate(() => { document.getElementById('cl-sommeil').value = '25'; document.getElementById('cloture-valider').click(); });
  await page.waitForTimeout(200);
  const r1 = await fr.evaluate(() => ({ toast: document.getElementById('toast').textContent, ouvert: !document.getElementById('cloture-overlay').hidden, actif: document.activeElement && document.activeElement.id }));
  ok(/Valeur impossible : 25 h de sommeil \(attendu entre 0 et 14\)/.test(r1.toast) && r1.ouvert, '25 h de sommeil : refusé, la clôture reste ouverte — ' + r1.toast);
  ok(r1.actif === 'cl-sommeil', 'le curseur revient sur le champ fautif (' + r1.actif + ')');
  ok(await lire(fr, 'batcave-journal-2026-09-28') === null || !(await lire(fr, 'batcave-journal-2026-09-28')).cloture, 'rien n\'est enregistré');
  await fr.evaluate(() => { document.getElementById('cl-sommeil').value = '7'; document.getElementById('cl-poids').value = '700'; document.getElementById('cloture-valider').click(); });
  await page.waitForTimeout(200);
  ok(/Valeur impossible : 700 kg/.test(await fr.evaluate(() => document.getElementById('toast').textContent)), '700 kg : refusé aussi');
  await fr.evaluate(() => { document.getElementById('cl-poids').value = '72'; document.getElementById('cl-aulit').value = '6'; document.getElementById('cloture-valider').click(); });
  await page.waitForTimeout(200);
  ok(/au lit ne peut pas être plus court/.test(await fr.evaluate(() => document.getElementById('toast').textContent)), '6 h au lit pour 7 h de sommeil : refusé');
  await fr.evaluate(() => { document.getElementById('cl-aulit').value = '8'; document.getElementById('cloture-valider').click(); });
  await page.waitForTimeout(300);
  const j = await lire(fr, 'batcave-journal-2026-09-28');
  ok(j && j.cloture && j.sommeil === '7' && j.poids === '72', 'valeurs plausibles : la clôture passe (' + JSON.stringify({s: j && j.sommeil, p: j && j.poids}) + ')');
  const t2 = await fr.evaluate(() => ({ txt: document.getElementById('toast').textContent, bouton: !!document.querySelector('#toast .toast-annuler'), cache: document.getElementById('toast').hidden }));
  ok(/Journée clôturée/.test(t2.txt) && t2.bouton && !t2.cache, 'le toast de clôture porte un bouton « Annuler »');
  /* Annuler : la clôture a écrit le journal, les habitudes et le livrable dans un seul
     geste ; tout doit revenir d'un coup (rechargement de la page). */
  await fr.evaluate(() => document.querySelector('#toast .toast-annuler').click());
  await page.waitForTimeout(1200);
  const fr2 = page.frames().find(x => x.url().includes('batcave.html'));
  const j2 = await fr2.evaluate(() => JSON.parse((window.__bcLire || ((k) => localStorage.getItem(k)))('batcave-journal-2026-09-28') || 'null'));
  ok(!j2 || !j2.cloture, 'après « Annuler », la journée n\'est plus clôturée (' + JSON.stringify(j2) + ')');
  ok(/annulée/.test(await fr2.evaluate(() => document.getElementById('toast').textContent)), 'et la Batcave le dit : ' + (await fr2.evaluate(() => document.getElementById('toast').textContent)));
  await ctx.close();
}
{
  /* les séries de sport : 250 reps ou 300 kg sont des fautes de frappe */
  const { ctx, page, fr } = await ouvrir('2026-10-01T06:00:00+02:00');
  await fr.evaluate(() => { document.querySelector('.nav-btn[data-page="sport"]').click(); });
  await page.waitForTimeout(300);
  const r = await fr.evaluate(() => {
    const avant = (JSON.parse((window.__bcLire || ((k) => localStorage.getItem(k)))('batcave-sport-log') || '[]')).length;
    const ok1 = window.__bcLogSession ? true : true;
    return { avant };
  });
  const res = await fr.evaluate(() => {
    /* saisie directe par la fonction : une série absurde, puis une bonne */
    const ex = {name:'Tractions', reps:'3×5-8'};
    const a = window.__bcEnregistrerSeries('Haut lourd', 0, ex, '250/8/8', '0');
    const toastA = document.getElementById('toast').textContent;
    const b = window.__bcEnregistrerSeries('Haut lourd', 0, ex, '8/8/8', '300');
    const toastB = document.getElementById('toast').textContent;
    const c = window.__bcEnregistrerSeries('Haut lourd', 0, ex, '8/8/8', '5');
    const toastC = document.getElementById('toast').textContent;
    return { a, toastA, b, toastB, c, toastC, n: JSON.parse((window.__bcLire || ((k) => localStorage.getItem(k)))('batcave-sport-log') || '[]').length, bouton: !!document.querySelector('#toast .toast-annuler') };
  });
  ok(res.a === false && /Saisie impossible \(250 reps\)/.test(res.toastA), '250 reps : refusé — ' + res.toastA);
  ok(res.b === false && /Saisie impossible \(300 kg\)/.test(res.toastB), '300 kg : refusé — ' + res.toastB);
  ok(res.c === true && res.n === 1 && /Tractions : 8\/8\/8 @5 kg enregistré/.test(res.toastC) && res.bouton, '8/8/8 @5 kg : enregistré, avec « Annuler » — ' + res.toastC);
  await ctx.close();
}

console.log('\n== 404) Le rappel de clôture part dans l\'agenda, et disparaît une fois la journée close ==');
{
  /* le lundi 28 est passé avant le jour 1 : on lit le lundi 5 et le mardi 6 */
  /* 30 novembre : jour 1 au mercredi 2 décembre -- le lundi 30 et le mardi 1er sont avant lui, le mardi 8 est férié : on lit
     le lundi 14 et le mardi 15 décembre, un lundi et un mardi ordinaires
     14 décembre, vers 18:05 (nuit blanche, « je suis ko ») : le lundi 14 n'a plus de soirée (au lit à 20:40) ni de rappel de
     clôture -- le lundi ordinaire est le lundi 21 */
  const { ctx, fr } = await ouvrir('2026-12-14T10:00:00+01:00');   /* 24 novembre : le lundi 30 et le mardi 1er decembre (jour 1 au mardi 24) ; 18 novembre : le lundi 23 et le mardi 24 (jour 1 au jeudi 19) ; 11 novembre : le lundi 16 et le mardi 17 (jour 1 au jeudi 12) ; 31 octobre : le lundi 2 et le mardi 3 (jour 1 au dimanche 1er) ; 12 octobre : un lundi et un mardi du programme (jour 1 au mardi 13) ; 19 octobre : le 26 et le 27 (jour 1 au mardi 20) */
  const r = await fr.evaluate(() => ({
    lun: window.__bcRappels('2026-12-21').filter(b => b.cle === 'cloture')[0],
    lun14: window.__bcRappels('2026-12-14').filter(b => b.cle === 'cloture').length,
    /* 15 décembre, 13:03 : le mardi 15 malade n'a plus de grille -- le mardi ordinaire est le 22 */
    mar: window.__bcRappels('2026-12-22').filter(b => b.cle === 'cloture')[0],
    avant: window.__bcRappels('2026-09-20').filter(b => b.cle === 'cloture').length,
    ete: window.__bcRappels('2027-07-05').filter(b => b.cle === 'cloture').length
  }));
  ok(r.lun && r.lun.debut === 20 * 60 + 5 && r.lun.fin === r.lun.debut + 5 && r.lun.libre === true && r.lun.rappel === 0 && r.lun.titre === '🦇 Clôture du jour', 'lundi : « Clôture du jour » à 20:05 (coucher 21:35 − 1 h 30), 5 min, n\'occupe pas l\'agenda');
  ok(r.mar && r.mar.debut === 20 * 60 + 5, 'mardi (coucher 21:35, plus de Muay Thai) : à 20:05');
  ok(r.lun14 === 0, 'le lundi 14 (nuit blanche, au lit à 20:40) : pas de rappel de clôture');
  ok(r.avant === 0, 'avant le programme : pas de rappel');
  ok(r.ete === 1, 'l\'été aussi (journées sans cours, elles travaillent) : le rappel y est');
  await ctx.close();
}
{
  const { ctx, fr } = await ouvrir('2026-09-28T21:00:00+02:00', {'batcave-journal-2026-09-28': {sommeil:'7', cloture:'20:40'}});
  const n = await fr.evaluate(() => window.__bcRappels('2026-09-28').filter(b => b.cle === 'cloture').length);
  ok(n === 0, 'journée déjà clôturée : le rappel n\'est plus dans la liste (il sera retiré de l\'agenda)');
  await ctx.close();
}

console.log('\n== 405) Le changement d\'heure du 25 octobre ==');
{
  const { ctx, fr } = await ouvrir('2026-10-25T10:00:00+01:00');
  const r = await fr.evaluate(() => ({
    avant: window.__bcDecalage('2026-10-24'), jour: window.__bcDecalage('2026-10-25'), apres: window.__bcDecalage('2026-10-26'),
    som: window.__bcSommeilCible('2026-10-25'), somLun: window.__bcSommeilCible('2026-10-26'),
    lever: window.__bcLever('weekend', '2026-10-25'),
    premier: window.__bcRappels('2026-10-26')[0], grille: window.__bcGrille('weekend', '2026-10-25').map(b => b[0] + ' ' + b[1]),
    heure: document.getElementById('bc-time') ? document.getElementById('bc-time').textContent : ''
  }));
  ok(r.avant === '+02:00' && r.jour === '+01:00' && r.apres === '+01:00', 'décalage Madrid : +02:00 le 24, +01:00 dès le 25 (' + [r.avant, r.jour, r.apres].join(' / ') + ')');
  /* 21 octobre : la nuit du samedi 24 suit le plan sommeil (coucher 22:15) -- 7 h 15 a l'horloge,
     sans l'heure gagnee ; celle du dimanche retrouve la grille, 7 h 55. */
  ok(Math.abs(r.som - (24 - 22 - 15 / 60 + 5.5)) < 0.01 && Math.abs(r.somLun - (24 - 21 - 35 / 60 + 5.5)) < 0.01, 'la cible de sommeil suit le plan (7 h 15 a l\'horloge), pas l\'heure gagnée cette nuit-là (' + r.som.toFixed(2) + ' h), puis la grille (7 h 55)');
  ok(r.lever === '05:30' && r.grille[0] === '05:30 Projets perso matinal', 'dimanche 25 : lever 05:30, la grille combat du dimanche');
  ok(r.premier && r.premier.debut === 330, 'lundi 26 : le premier rappel part à 05:30 (' + r.premier.debut + ' min)');
  await ctx.close();
}

console.log('\n== 406) Le démarrage en deux temps : un onglet ouvert tout de suite est construit ==');
{
  const ctx = await browser.newContext({ viewport:{width:1440,height:900}, timezoneId:'Europe/Madrid', locale:'fr-FR' });
  await ctx.addInitScript(() => { window.claude = undefined; });
  const page = await ctx.newPage();
  page.on('pageerror', e => { errs++; console.log('  PAGEERROR: ' + e.message); });
  await page.clock.install({ time: new Date('2026-09-28T10:00:00+02:00') });
  await page.goto('http://127.0.0.1:8199/batcave.html', {timeout:20000}).catch(() => {});
  /* juste après le chargement : le tableau de bord est là ; on clique Sport sans attendre */
  const r = await page.evaluate(() => {
    const plan = document.getElementById('dash-plan').innerText.length > 0;
    window.__bcInitFini = window.__bcInitFini || false;
    document.querySelector('.nav-btn[data-page="sport"]').click();
    return { plan, fini: window.__bcInitFini === true, sport: document.getElementById('sport-grid').innerText.length > 50 };
  });
  ok(r.plan, 'le plan du jour est rendu dès le premier temps');
  ok(r.fini && r.sport, 'le clic sur Sport termine l\'initialisation et l\'onglet est plein (' + r.sport + ')');
  await ctx.close();
}

await browser.close();
console.log(errs ? '\nFAILS: ' + errs : '\nALL OK');
process.exit(errs ? 1 : 0);
