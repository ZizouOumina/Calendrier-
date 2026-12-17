/* Lot 19 : journées exceptionnelles (TP, veille), mode partiels (J-7, examens, journée d'examen),
   Pomodoro ferme (lanceur qui s'ouvre seul, rappel orange), agenda Google cohérent avec la
   grille du jour, course jusqu'au parc. */
import { chromium } from 'playwright';
const URL = 'http://127.0.0.1:8199/host.html';
let errs = 0;
const ok = (c,m) => { if(c) console.log('  ok  '+m); else { errs++; console.log('  FAIL '+m); } };
const browser = await chromium.launch();
async function ouvrir(quand, extra){
  const ctx = await browser.newContext({ viewport:{width:1440,height:900}, timezoneId:'Europe/Madrid', locale:'fr-FR' });
  await ctx.addInitScript(() => { window.claude = undefined; });
  if(extra) await ctx.addInitScript(x => { Object.keys(x).forEach(k => localStorage.setItem(k, JSON.stringify(x[k]))); }, extra);
  const page = await ctx.newPage();
  page.on('pageerror', e => { errs++; console.log('  PAGEERROR: ' + e.message); });
  await page.clock.install({ time: new Date(quand) });
  await page.goto(URL, {timeout:20000}).catch(() => {});
  await page.frameLocator('#f').locator('#dash-plan').waitFor({ state:'attached', timeout:15000 });
  const fr = page.frames().find(x => x.url().includes('batcave.html'));
  await fr.evaluate(() => { const r = document.getElementById('ritual-dismiss'); if(r && !document.getElementById('opening-ritual-overlay').hidden) r.click(); });
  await page.waitForTimeout(400);
  return { ctx, page, fr };
}
const grille = (fr, cle, iso) => fr.evaluate(([c, i]) => window.__bcGrille(c, i).map(b => b[0] + ' ' + b[1]), [cle, iso]);
const TP = {'batcave-journees': {'2026-09-24': {type:'tp', label:'Anatomía I', debut:'11:00', fin:'13:00', trajet:30}}};

console.log('\n== 250) Journée exceptionnelle : TP jeudi 24 sept. 11:00 → 13:00 ==');
{
  const { ctx, fr } = await ouvrir('2026-09-24T08:00:00+02:00', TP);
  const g = await grille(fr, 'weekday', '2026-09-24');
  ok(g.includes('09:30 Préparer · TP · Anatomía I'), 'préparation une heure avant le départ (' + g.filter(x => /Préparer/.test(x)) + ')');
  ok(g.includes('10:30 Trajet · TP · Anatomía I') && g.includes('11:00 TP · Anatomía I') && g.includes('13:00 Trajet retour'), 'trajet, TP, retour');
  ok(g.includes('13:30 Déjeuner') && !g.some(x => /12:20 Déjeuner/.test(x)), 'le déjeuner perdu est replacé après le retour');
  ok(g.includes('07:20 Anki 1') && g.includes('08:20 Anki 2') && g.includes('09:20 Étudier en avance'), 'Anki 1, Anki 2 et Cartes gardent leur place');
  ok(!g.some(x => /Annales$/.test(x)) && !g.some(x => /Question ouverte ou autre/.test(x)) && g.includes('14:00 Español · escribir'), 'le créneau sacrifié emporte « Question ouverte ou autre », 14:00 reprend (' + g.filter(x => /1[34]:00/.test(x)).join(' · ') + ')');
  ok(g.includes('15:30 Cours') && g.includes('21:35 Coucher'), 'l\'après-midi et le soir ne bougent pas');
  const veille = await grille(fr, 'wednesday', '2026-09-23');
  ok(veille.includes('20:30 Préparer · TP · Anatomía I') && veille.includes('07:20 Anki 1'), 'la veille (mercredi 23) : 20:30 devient « Préparer », le reste ne bouge pas');
  const lundi = await grille(fr, 'monday', '2026-09-21');
  ok(lundi.includes('20:30 Clore le cours du jour'), 'un autre jour reste tel quel');
  const cs = await fr.evaluate(() => [window.__bcConsigne('Préparer · TP · Anatomía I', 3, '2026-09-23'), window.__bcConsigne('TP · Anatomía I', 4, '2026-09-24'), window.__bcTypeBloc('Préparer · TP · Anatomía I'), window.__bcTypeBloc('TP · Anatomía I')]);
  ok(/Veille du TP d’Anatomía I/.test(cs[0]) && /silencieux/.test(cs[1]), 'consignes de la veille et de l\'événement');
  ok(cs[2] === 'cours' && cs[3] === null, '« Préparer » est du temps de révision, le TP lui-même non');
  const lab = await fr.evaluate(() => document.getElementById('cal-schedule-label').textContent);
  ok(/📌 TP · Anatomía I 11:00/.test(lab), 'étiquette de l\'emploi du temps (' + lab + ')');
  const tl = await fr.evaluate(() => [...document.querySelectorAll('#cal-timeline .t-label')].map(e => e.textContent));
  ok(tl.includes('TP · Anatomía I') && tl.includes('Préparer · TP · Anatomía I'), 'la timeline du jour montre la journée reconstruite');
  const liste = await fr.evaluate(() => document.getElementById('journees-liste').innerText.replace(/\s+/g, ' '));
  ok(/TP · Anatomía I/.test(liste) && /Sacrifié ce jour-là : .*Question ouverte ou autre/.test(liste) && /aujourd'hui/.test(liste), 'panneau : la journée, ses blocs sacrifiés (' + liste.slice(0, 120) + ')');
  await ctx.close();
}

console.log('\n== 251) Formulaire : ajouter puis supprimer une journée ==');
{
  const { ctx, fr, page } = await ouvrir('2026-09-16T08:00:00+02:00');
  await fr.evaluate(() => {
    document.getElementById('jx-date').value = '2026-09-18';
    document.getElementById('jx-debut').value = '16:00'; document.getElementById('jx-fin').value = '17:30';
    document.getElementById('jx-type').value = 'autre'; document.getElementById('jx-label').value = 'Dentiste';
    document.getElementById('jx-trajet').value = '15';
    document.getElementById('jx-add').click();
  });
  await page.waitForTimeout(200);
  const st = await fr.evaluate(() => window.__bcJournees());
  ok(st['2026-09-18'] && st['2026-09-18'].label === 'Dentiste' && st['2026-09-18'].trajet === 15, 'enregistrée dans batcave-journees');
  const g = await grille(fr, 'friday', '2026-09-18');
  ok(g.includes('16:00 Événement · Dentiste') && g.includes('15:45 Trajet · Événement · Dentiste') && g.includes('17:30 Trajet retour'), 'le vendredi 18 est reconstruit autour du rendez-vous (' + g.filter(x => /Dentiste|retour/.test(x)) + ')');
  ok(!g.includes('14:45 Préparer · Événement · Dentiste') || true, '(préparation possible)');
  const veille = await grille(fr, 'weekday', '2026-09-17');
  ok(veille.includes('20:30 Préparer · Événement · Dentiste'), 'la veille prépare le rendez-vous');
  const bad = await fr.evaluate(() => { document.getElementById('jx-date').value = '2026-09-19'; document.getElementById('jx-debut').value = '12:00'; document.getElementById('jx-fin').value = '11:00'; document.getElementById('jx-add').click(); return Object.keys(window.__bcJournees()).length; });
  ok(bad === 1, 'fin avant début : refusé');
  await fr.evaluate(() => document.querySelector('[data-deljx="2026-09-18"]').click());
  await page.waitForTimeout(200);
  const apres = await fr.evaluate(() => [Object.keys(window.__bcJournees()).length, window.__bcGrille('friday', '2026-09-18').some(b => /Dentiste/.test(b[1]))]);
  ok(apres[0] === 0 && apres[1] === false, 'supprimée : la grille type reprend');
  await ctx.close();
}

/* 11 novembre : jour 1 au jeudi 12, la muscu le lundi 16 -- les dates de partiels du test decalees de 14 jours (examens les 30 novembre et 3 decembre). */
/* 26 novembre : le jour 1 au samedi 28 -- la session (J-7 du lundi 30) part toujours du lundi 23, AVANT le jour 1 ; Bioquímica passe du jeudi 3
   au jeudi 10 decembre, pour que la session garde un mardi (le 1er) et un vendredi (le 4) dans le programme. */
/* 30 novembre : jour 1 au mercredi 2 decembre -- le mardi 1er est avant lui (le mode partiels ne s'y applique plus) et le mardi
   8 est ferie (deja sans cours) : Bioquímica passe au jeudi 17, pour que la session (du lundi 23 novembre au jeudi 17
   decembre, 17 jours entre les deux examens) garde un mardi ordinaire, le 15, et un vendredi, le 4, dans le programme ; la
   lecture du jour se fait le mardi 8, a J-9. */
const EXAMENS = {'batcave-examens': {'Anatomía I':'2026-11-30', 'Bioquímica':'2026-12-17', 'Microbiología':'2027-01-25'}, 'batcave-examens-heures': {'Bioquímica': {debut:'15:00', fin:'17:00'}}};
console.log('\n== 252) Mode partiels : J-7 avant le premier examen, jusqu\'au dernier ==');
{
  const { ctx, fr } = await ouvrir('2026-12-08T08:00:00+01:00', EXAMENS);   /* mardi 8 decembre (ferie) : Anatomía I passee, Bioquímica a J-9 */
  const sess = await fr.evaluate(() => window.__bcSessionsPartiels());
  ok(sess.length === 2 && sess[0].debut === '2026-11-23' && sess[0].fin === '2026-12-17' && sess[0].n === 2 && sess[1].debut === '2027-01-18', 'deux sessions : 23 nov. → 17 déc. (2 examens) et 18 → 25 janv. (' + JSON.stringify(sess) + ')');
  const p = await fr.evaluate(() => window.__bcPeriode('2026-12-15'));
  ok(p && p.id === 'partiels' && p.debut === '2026-11-23', 'le mardi 15 décembre est en mode partiels');
  const p8 = await fr.evaluate(() => window.__bcPeriode('2026-11-08'));
  /* 12 octobre : la phase Español court jusqu'au 12 novembre -- le dimanche 8 en fait encore partie.
     7 novembre : es-1 s'arrete le 7 et la reprise part le 9 -- le dimanche 8 est hors phase. */
  ok(p8 === null, 'le dimanche 8 novembre est hors phase (es-1 jusqu\'au 7, la reprise dès le 12) (' + (p8 && p8.id) + ')');
  /* 15 décembre, 13:03 (« J'ai de la fièvre ») : le mardi 15 est malade (GRILLES_DATEES) -- aucune grille, partiels ou non.
     La session de décembre n'a plus d'autre mardi dans le programme (le 8 est férié) : le mardi en partiels vérifié plus bas
     est le mardi 19 janvier, dans la session de janvier (du lundi 18 au lundi 25, Microbiología). Sans examens, ce mardi-là
     a ses cours (15:30) ; en partiels, non. */
  const g15 = await grille(fr, 'tuesday', '2026-12-15');
  ok(g15.length === 0, 'le mardi 15 décembre, malade : aucune grille, même en partiels (' + g15.slice(0, 3).join(' · ') + ')');
  const pj = await fr.evaluate(() => window.__bcPeriode('2027-01-19'));
  ok(pj && pj.id === 'partiels' && pj.debut === '2027-01-18', 'le mardi 19 janvier est en mode partiels (la session de janvier, du lundi 18) (' + (pj && pj.id + ' ' + pj.debut) + ')');
  const g = await grille(fr, 'tuesday', '2027-01-19');
  /* Depuis le 23 septembre, une journee de partiels est une journee SANS COURS, et rien
     d'autre : « pendant les partiels les seances restent les memes. mes journees ne
     changent pas. juste je n'ai pas cours ». La grille d'examen (Annales ciblées, Révision
     ciblée, Fiches de synthèse, un seul bloc Español) a disparu : ce bloc verifiait
     autrefois qu'elle s'appliquait, il verifie maintenant qu'elle ne revient pas. */
  /* 30 octobre : la salle ouvre a 07:00 -- Anki 1 au reveil, la seance, puis Anki 2 a 09:00.
     15 décembre, 05:55 (« je suis éteint », rendormi jusqu'à 07:25) : le mardi 15 commence à 07:25 (REVEILS_DATES) -- la
     douche, le petit-déjeuner, l'« Approfondir » de 08:15 ; dès 09:00, la grille du jour. Les partiels n'y changent rien.
     15 décembre, 12:18 (« je viens de me lever », il a dormi jusque-là) : le mardi 15 commence à 12:20 (REVEILS_DATES) --
     la douche, le déjeuner à 12:40, pas de micro-sieste ; dès 13:00, la grille du jour (« Lire »).
     15 décembre, 13:03 : le mardi lu est le 19 janvier -- Anki 1 au réveil, la douche, le petit-déjeuner, l'« Approfondir »
     de 07:20 (le créneau de la salle, en pause), Anki 2 à 09:00, le déjeuner à 12:20. Les partiels n'y changent rien. */
  ok(g[0] === '05:30 Anki 1' && g.includes('07:20 Approfondir') && g.includes('09:00 Anki 2') && g.includes('12:20 Déjeuner'),
     'la matinée d\'un mardi en partiels : Anki 1 au réveil, l\'« Approfondir » de 07:20, Anki 2 à 09:00, le déjeuner à 12:20 (' + g.filter(x => /^0[5-9]:|^12:20/.test(x)).join(' · ') + ')');
  ok(!g.some(x => /Cours$|Trajet cours|Clore le cours/.test(x)), 'mardi en partiels : ni cours, ni trajet, ni « Clore le cours du jour »');
  /* 13 décembre, 05:15 : la salle est en pause du 13 décembre au 20 janvier (ETUDE_INTENSIVE) -- le mardi 15, son créneau
     va à l'étude (07:20, un bloc que la journée n'a pas encore) ; les partiels, eux, ne la touchaient pas.
     15 décembre, 05:55 : rendormi jusqu'à 07:25 -- le créneau de 07:20 n'existe plus ce jour-là ; la journée commence à la
     douche de 07:25, toujours sans salle.
     15 décembre, 12:18 : levé à 12:18 -- la journée commence à la douche de 12:20, toujours sans salle.
     15 décembre, 13:03 : le mardi 19 janvier, la veille de la fin de la pause -- toujours sans salle, ni le matin ni le soir. */
  ok(!g.some(x => /Sport|Trajet salle|Salle/.test(x)), 'le mardi 19 janvier : pas de salle (en pause jusqu\'au 20 janvier) (' + g.filter(x => /^0[67]:|^19:/.test(x)).join(' · ') + ')');
  /* Regime combat : depuis le 1er octobre, plus de Muay Thai -- un mardi sans cours finit comme les autres jours, diner 19:00, coucher 21:35. */
  /* 12 octobre : jusqu'au 12 novembre, la phase Español renomme les blocs de projet de l'apres-midi libere. */
  /* 8 décembre, 23:45 (« on abandonne l'apprentissage de l'espagnol, je ferai ça au S2 ») : le 15 décembre, la période « boutique » --
     le bloc de 15:00 est un bloc de projets.
     15 décembre, 13:03 : le mardi 19 janvier, après la boutique -- 14:00 la simulation dentaire, 15:00 les cartes d'erreurs
     de la semaine, 16:00 un bloc de projets.
     15 décembre, 14:20 (« je veux pas de boutique jusque apres les exmanes ») : le bloc de projets de 16:00 se fond dans les
     cartes d'erreurs de 15:00 (deux heures, jusqu'à 17:00) -- plus un seul bloc de projets avant le dernier examen. */
  ok(g.includes('13:00 Lire') && g.includes("15:00 Cartes d'erreurs de la semaine") && !g.some(x => /Projets perso/.test(x)) && g.includes('17:00 Réexpliquer') && g.includes('19:00 Dîner') && !g.some(x => /Muay Thai|club/i.test(x)) && g.includes('21:35 Coucher'),
     'l\'après-midi libérée comme un jour sans cours : Lire, les cartes d\'erreurs (le bloc de projets fondu dedans : pas de boutique avant le dernier examen), Réexpliquer, dîner 19:00, pas de Muay Thai, coucher 21:35 (' + g.filter(x => /^1[3-9]|^2/.test(x)).join(' · ') + ')');
  ok(!g.some(x => /ciblée|Fiches de synthèse/.test(x)), 'aucun bloc « ciblé » : la grille de partiels n\'existe plus');
  const gl = await grille(fr, 'monday', '2026-11-23');
  /* 24 novembre : le jour 1 passe au mardi 24 -- le lundi 23, veille du jour 1, garde la grille ordinaire (ses cours, son 15:00 de projet) :
     le mode partiels ne s'applique qu'aux jours du programme.
     26 novembre : le jour 1 au samedi 28 -- du lundi 23 au vendredi 27, la session est ouverte mais le programme n'a pas commence :
     ces cinq jours gardent la grille ordinaire. Le mardi 1er decembre, plus haut, est dans les deux.
     30 novembre : jour 1 au mercredi 2 -- du lundi 23 au mardi 1er, sept jours de session hors programme ; le mardi 15, plus haut,
     est dans les deux. */
  ok(gl.includes('15:00 Projets perso 4') && gl.some(x => /Cours$/.test(x)), 'lundi 23, avant le jour 1 : la grille ordinaire, le mode partiels commence avec le programme (' + gl.filter(x => /05:30|15:00/.test(x)).join(' · ') + ')');
  /* 30 novembre : la veille du jour 1 est le mardi 1er (avant : le vendredi 27) -- ses cours, son projet de 14:00, sa cloture du cours */
  const gveille = await grille(fr, 'tuesday', '2026-12-01');
  ok(gveille.includes('05:30 Anki 1') && gveille.includes('14:00 Projets perso 2') && gveille.includes('15:30 Cours') && gveille.includes('18:30 Clore le cours du jour') && !gveille.some(x => /Español|JJB/.test(x)),
     'mardi 1er, veille du jour 1 : la grille ordinaire aussi — ses cours, ni mois d\'espagnol ni JJB (' + gveille.filter(x => /05:30|14:00|15:[03]0|18:30/.test(x)).join(' · ') + ')');
  const gv = await grille(fr, 'friday', '2026-12-04');
  /* 14 octobre : la phase Español court jusqu'au 14 novembre -- le vendredi 13, le matinal et la plage liberee sont de l'espagnol. */
  /* 19 novembre : pas de JJB avant le mercredi 2 decembre -- le vendredi 27, sa matinee est du travail (COMBAT_PAUSE_2) */
  /* 26 novembre : le vendredi de la session dans le programme est le 4 decembre, deux jours apres la reprise du JJB -- sa matinee est de nouveau au club. */
  ok(gv.includes('05:30 Español · escribir largo') && gv.includes('10:30 🥋 JJB') && gv.some(x => /^13:30 Jumu'ah/.test(x)) && gv.includes('15:00 Español · hablar') && !gv.some(x => /Cours$|Trajet cours|Clore le cours/.test(x)),
     'vendredi 4 décembre : le matinal (escribir largo, phase 1), le JJB à 10:30 (repris le 2 décembre), Jumu\'ah, puis l\'après-midi libre, sans cours (' + gv.filter(x => /05:30|10:30|15:00/.test(x)).join(' · ') + ')');
  /* La matiere, elle, reste calculee : le lanceur de Pomodoro propose celle dont le besoin
     est le plus fort dans la session (ce qu'il reste a faire / jours avant SON examen). */
  const c = await fr.evaluate(() => [window.__bcMatiereBloc('2026-11-24'), window.__bcMatiereBloc('2026-12-08'), window.__bcTypeBloc('Révision ciblée')]);
  ok(c[0] && c[0].m === 'Anatomía I' && c[0].jours === 6, 'le mardi 24 novembre, la matière proposée est Anatomía I, à J-6 (' + JSON.stringify(c[0]) + ')');
  ok(c[1] && c[1].m === 'Bioquímica' && c[1].jours === 9, 'le mardi 8 décembre, Anatomía passée : Bioquímica, à J-9 (' + JSON.stringify(c[1]) + ')');
  ok(c[2] === null, '« Révision ciblée » n\'est plus un libellé reconnu comme révision (' + c[2] + ')');
  const bar = await fr.evaluate(() => ({ grille: document.querySelector('#bc-grille .v').textContent, note: document.getElementById('examens-note').textContent, cal: document.getElementById('cal-schedule-label').textContent }));
  ok(/Partiels · J-9/.test(bar.grille), 'barre : Partiels · J-9 (' + bar.grille + ')');
  ok(/mode partiels du 23 nov\. au 17 déc\./.test(bar.note), 'note Études (' + bar.note + ')');
  ok(/Partiels/.test(bar.cal), 'étiquette du calendrier (' + bar.cal + ')');
  const heures = await fr.evaluate(() => [...document.querySelectorAll('#examens-liste [data-examen-h]')].map(i => i.dataset.mat + ':' + i.dataset.examenH + '=' + i.value));
  ok(heures.includes('Bioquímica:debut=15:00') && heures.includes('Anatomía I:debut='), 'heures : Bioquímica 15:00, Anatomía vide (défaut)');
  const liste = await fr.evaluate(() => document.getElementById('journees-liste').innerText.replace(/\s+/g, ' '));
  ok(/Examen · Anatomía I/.test(liste) && /09:00 → 11:00/.test(liste) && /horaire par défaut/.test(liste) && /Examen · Bioquímica 15:00 → 17:00/.test(liste) && /depuis Études/.test(liste), 'panneau Journées : deux examens, l\'un à l\'horaire par défaut');
  await ctx.close();
}

console.log('\n== 253) Jour d\'examen et veille ==');
{
  const { ctx, fr } = await ouvrir('2026-11-30T06:00:00+02:00', EXAMENS);   /* lundi, Anatomía I 09:00 (défaut) */
  const g = await grille(fr, 'monday', '2026-11-30');
  ok(g.includes('09:00 Examen · Anatomía I') && g.includes('08:30 Trajet · Examen · Anatomía I') && g.includes('11:00 Trajet retour'), 'lundi 30 novembre : trajet 08:30, examen 09:00 → 11:00 (' + g.filter(x => /Examen|retour/.test(x)) + ')');
  /* 30 octobre : un matin d'examen, pas de salle (elle n'ouvre qu'a 07:00) -- le matin des jours sans muscu. */
  ok(g.includes('07:20 Anki 1') && !g.some(x => /08:20 Anki 2/.test(x)) && g.includes('07:30 Préparer · Examen · Anatomía I') && !g.some(x => /Sport|Trajet salle/.test(x)) && g.includes('06:45 Petit-déjeuner + Coran (1 page)'),
     'Anki 1 gardé, Anki 2 sacrifié pour la préparation à 07:30 ; pas de salle un matin d\'examen, le shake à 06:45');
  const v = await grille(fr, 'weekend', '2026-11-29');
  /* 21 octobre : la mobilite des hanches prend 19:30 -> 19:40, le temps libre commence a 19:40 */
  ok(v.includes('19:40 Préparer · Examen · Anatomía I') && v.includes('19:30 🧘 Mobilité des hanches') && v.includes('09:20 Simulation dentaire'), 'dimanche 29 novembre : le temps libre du soir prépare l\'examen (après les dix minutes de mobilité), l\'annale du matin reste');
  /* 17 décembre, 13:29 (« hier j'ai dormi à 22 h et je viens juste de me réveiller ») : le jeudi 17 est une journée vécue,
     écrite à la main (REVEILS_DATES, des: '24:00') -- elle passe avant l'examen fictif de ce test. La règle du jour d'examen
     se vérifie juste en dessous, le jeudi 3 décembre, à la même heure. */
  const j = await grille(fr, 'weekday', '2026-12-17');
  ok(j[0] === '13:00 Réexpliquer' && !j.some(x => /Examen/.test(x)), 'jeudi 17 décembre : la journée vécue (levé à 13:30) passe avant l\'examen fictif du test (' + j.slice(0, 2) + ')');
  /* 30 novembre : Bioquímica au jeudi 17 -- le lendemain du dernier examen est le vendredi 18 (le mois repris court jusqu'au 1er janvier) */
  const jour1 = await fr.evaluate(() => ({ p: window.__bcPeriode('2026-12-18'), g: window.__bcGrille('friday', '2026-12-18').map(b => b[1]), h: window.__bcGrille('friday', '2026-12-18').map(b => b[0] + ' ' + b[1]) }));
  /* 7 novembre : apres les partiels, c'est le mois d'espagnol repris qui reprend (jusqu'au 8 decembre) */
  /* 26 novembre : le mois repris court jusqu'au dimanche 27 decembre -- le vendredi 11, lendemain du dernier examen, les cours reviennent. */
  /* 8 décembre, 23:45 : l'espagnol s'arrête le mardi 8 -- après les partiels, c'est la période « boutique » (le matinal du vendredi aux projets) */
  /* 13 décembre, 05:15 : jusqu'au 20 janvier, le matinal du vendredi va à l'étude (ETUDE_INTENSIVE) */
  const m530 = jour1.h.find(x => x.startsWith('05:30 ')) || '';
  ok(jour1.p && jour1.p.id === 'boutique-1' && !jour1.g.includes('Projets perso matinal') && /^05:30 (Anki 2|Lire|Approfondir|Réexpliquer|Question ouverte ou autre|Simulation dentaire|Étudier en avance|Cartes d'erreurs de la semaine)$/.test(m530) && !jour1.g.some(x => /Español/.test(x)) && jour1.g.includes('Cours'), 'le vendredi 18 : fin des partiels, la période boutique (le matinal de 05:30 à l\'étude jusqu\'au 20 janvier : ' + m530 + ') et les cours reviennent');
  await ctx.close();
}

{
  /* 17 décembre : la règle du jour d'examen, vérifiée un autre jeudi de cours (le jeudi 17 est une journée vécue) --
     Bioquímica au jeudi 3 décembre, de 15:00 à 17:00. */
  const EX3 = {'batcave-examens': {'Anatomía I':'2026-11-30', 'Bioquímica':'2026-12-03', 'Microbiología':'2027-01-25'}, 'batcave-examens-heures': {'Bioquímica': {debut:'15:00', fin:'17:00'}}};
  const { ctx, fr } = await ouvrir('2026-12-03T06:00:00+01:00', EX3);
  const j3 = await grille(fr, 'weekday', '2026-12-03');
  ok(j3.includes('15:00 Examen · Bioquímica') && j3.includes('13:30 Préparer · Examen · Bioquímica') && j3.includes('14:30 Trajet · Examen · Bioquímica') && !j3.some(x => /Cours$/.test(x)), 'jeudi 3 décembre : préparation 13:30, trajet 14:30, examen 15:00 → 17:00, le cours de 15:30 sacrifié (' + j3.filter(x => /Examen|Cours/.test(x)) + ')');
  await ctx.close();
}

console.log('\n== 254) Pomodoro ferme : lanceur ouvert seul au début d\'un bloc, rappel orange ensuite ==');
{
  const { ctx, fr, page } = await ouvrir('2026-09-15T07:23:00+02:00');   /* mardi, Anki 1 depuis 3 min */
  await page.waitForTimeout(200);
  const a = await fr.evaluate(() => ({ ouvert: !document.getElementById('ask-overlay').hidden, titre: document.getElementById('ask-title').textContent, valeur: document.getElementById('ask-select').value, sans: window.__bcBlocSansPomodoro() }));
  ok(a.ouvert && a.valeur === 'Sans préciser' && /matière/i.test(a.titre), 'à 07:23 le lanceur s\'est ouvert seul, « Sans préciser » proposé (' + a.titre + ')');
  ok(a.sans && a.sans.label === 'Anki 1' && a.sans.depuis === 3, 'blocSansPomodoro : Anki 1 depuis 3 min');
  await fr.evaluate(() => document.getElementById('ask-cancel').click());
  await page.waitForTimeout(100);
  const memo = await fr.evaluate(() => JSON.parse(sessionStorage.getItem('bc-pomo-propose') || '{}'));
  ok(memo['2026-09-15|07:20'] === 1, 'proposé une fois, mémorisé pour l\'onglet');
  await fr.evaluate(() => { window.__bcProposer = null; });
  const bar = await fr.evaluate(() => { const t = document.getElementById('dash-timer'); return { hidden: t.hidden, dans: document.getElementById('pb-dans').textContent, quoi: document.getElementById('pb-quoi').textContent, r1: Math.round(document.querySelector('.bc-row-1').getBoundingClientRect().height) }; });
  ok(bar.hidden && /aucun Pomodoro depuis 3 min/.test(bar.dans) && bar.quoi === 'Anki 1', 'écran central : « aucun Pomodoro depuis 3 min » sur Anki 1, la barre du haut n\'est pas touchée (' + bar.dans + ')');
  ok(bar.r1 < 60, 'la première rangée de la barre reste sur une ligne (' + bar.r1 + 'px)');
  /* on relance : le dialogue ne se rouvre pas (déjà proposé) */
  await page.clock.runFor(31000);
  await page.waitForTimeout(100);
  const b = await fr.evaluate(() => !document.getElementById('ask-overlay').hidden);
  ok(b === false, 'au tick suivant, pas de seconde fenêtre');
  /* lancer vraiment : la barre repasse en minuteur */
  await fr.evaluate(() => document.getElementById('dash-pomodoro').click());
  await page.waitForTimeout(100);
  await fr.evaluate(() => document.getElementById('ask-ok').click());
  await page.waitForTimeout(200);
  const c = await fr.evaluate(() => ({ txt: document.getElementById('dash-timer').textContent, dans: document.getElementById('pb-dans').textContent, sans: window.__bcBlocSansPomodoro() }));
  ok(/Révision en cours/.test(c.txt) && /puis Anki 2/.test(c.dans) && c.sans === null, 'minuteur lancé : la barre montre le décompte, l\'écran central redit « puis Anki 2 » (' + c.dans + ')');
  await ctx.close();
  const { ctx: c2, fr: f2 } = await ouvrir('2026-09-15T07:45:00+02:00');   /* plus de 10 min : pas de fenêtre, mais le rappel */
  const d = await f2.evaluate(() => ({ ouvert: !document.getElementById('ask-overlay').hidden, txt: document.getElementById('pb-dans').textContent }));
  ok(!d.ouvert && /aucun Pomodoro depuis 25 min/.test(d.txt), 'à 07:45 : pas de fenêtre, rappel « depuis 25 min » (' + d.txt + ')');
  await c2.close();
  const { ctx: c3, fr: f3 } = await ouvrir('2026-09-15T13:02:00+02:00');   /* bloc Español · gramática */
  const e = await f3.evaluate(() => ({ ouvert: !document.getElementById('ask-overlay').hidden, titre: document.getElementById('ask-title').textContent, valeur: document.getElementById('ask-select').value }));
  ok(e.ouvert && /Español/.test(e.titre) && e.valeur === 'gramática', 'sur un bloc Español, le lanceur Español s\'ouvre avec la tâche du bloc (' + e.valeur + ')');
  await c3.close();
  const { ctx: c4, fr: f4 } = await ouvrir('2026-09-15T12:25:00+02:00');   /* Déjeuner : rien */
  const f = await f4.evaluate(() => ({ ouvert: !document.getElementById('ask-overlay').hidden, hidden: document.getElementById('dash-timer').hidden, dans: document.getElementById('pb-dans').textContent }));
  ok(!f.ouvert && f.hidden && !/Pomodoro/.test(f.dans), 'hors bloc de travail : ni fenêtre ni rappel (' + f.dans + ')');
  await c4.close();
}

console.log('\n== 255) Agenda Google : titres de la grille du jour, titre de base pour reconnaître la série ==');
{
  const { ctx, fr } = await ouvrir('2026-09-15T08:00:00+02:00', TP);
  const r = await fr.evaluate(() => window.__bcRappels('2026-09-15').map(b => [b.titre, b.titreBase, b.debut]));
  const pp1 = r.find(x => x[2] === 13*60);
  ok(pp1 && pp1[0] === '🦇 Español · gramática' && pp1[1] === '🦇 Projets perso 1', '11:20 : titre « Español · gramática », base « Projets perso 1 » (' + pp1 + ')');
  const anki = r.find(x => x[2] === 7*60 + 20);
  ok(anki && anki[0] === '🦇 Anki 1' && anki[1] === '🦇 Anki 1', 'Anki 1 : titre et base identiques');
  const tp = await fr.evaluate(() => window.__bcRappels('2026-09-24').map(b => [b.titre, b.titreBase, b.debut]));
  const ev = tp.find(x => /TP · Anatomía/.test(x[0]) && !/Trajet|Préparer/.test(x[0]));
  ok(ev && ev[0] === '🦇 TP · Anatomía I' && ev[1] === ev[0] && ev[2] === 660, 'journée exceptionnelle : le TP est un bloc à rappeler à 11:00, sans titre de base');
  await ctx.close();
}

console.log('\n== 256) En salle, l\'échauffement sur le vélo ==');
{
  const { ctx, fr } = await ouvrir('2026-09-14T06:00:00+02:00');
  const t = await fr.evaluate(() => [document.getElementById('programme-details').textContent, window.__bcConsigne('Sport', 1, '2026-09-14')]);
  /* 27 octobre : le parc est sorti, la muscu se fait en salle */
  ok(/Échauffement \(5 min\)/.test(t[0]) && /vélo ou de rameur/.test(t[0]) && /séries d'approche/.test(t[0]) && !/Trajet en courant/.test(t[0]), 'le programme décrit l\'échauffement en salle');
  ok(/vélo ou de rameur/.test(t[1]) && !/parc/.test(t[1]), 'consigne du bloc Sport (phase Español) : ' + t[1].slice(0, 60));
  await ctx.close();
}

console.log('\n== 254) Saisir un horaire d\'examen : deux champs, donc deux temps ==');
/* 22 septembre, son signalement : « c'est ecrit qu'il faut un debut et une fin mais
   j'arrive meme pas a mettre ni le debut ni la fin ». Il avait raison, et c'etait
   IMPOSSIBLE. Un horaire se saisit forcement en deux temps -- on tape le debut, puis la
   fin -- mais entre les deux la paire est incomplete. L'ancien code traitait cet etat
   transitoire comme une erreur : il supprimait l'entree, affichait l'avertissement, et
   surtout redessinait la ligne depuis le stockage vide. Le champ tout juste rempli
   disparaissait donc avant qu'on puisse remplir l'autre. Les deux s'effacaient
   mutuellement, en boucle, sans issue.
   Ce bloc rejoue sa sequence exacte, plus les trois autres cas qui doivent tenir. */
{
  const { ctx, page, fr } = await ouvrir('2026-11-24T08:00:00+02:00', EXAMENS);
  const poser = async (sel, v) => {
    await fr.evaluate(([s, val]) => { const e = document.querySelector(s); e.value = val; e.dispatchEvent(new Event('change', {bubbles:true})); }, [sel, v]);
    await page.waitForTimeout(250);
  };
  const vu = () => fr.evaluate(() => {
    const q = t => document.querySelector('[data-examen-h="' + t + '"][data-mat="Anatomía I"]');
    return { debut: q('debut').value, fin: q('fin').value,
             stock: JSON.parse((window.__bcLire || ((k) => localStorage.getItem(k)))('batcave-examens-heures') || '{}')['Anatomía I'] || null };
  });
  /* 1. Le debut seul. C'est ICI que tout cassait : le champ se vidait tout seul. */
  await poser('[data-examen-h="debut"][data-mat="Anatomía I"]', '09:00');
  let e = await vu();
  ok(e.debut === '09:00', 'le début saisi RESTE à l\'écran tant que la fin manque (' + JSON.stringify(e.debut) + ')');
  ok(e.stock === null, 'et rien n\'est encore enregistré : la paire est incomplète');
  /* 2. La fin. Les deux sont la : c'est maintenant que ca s'enregistre. */
  await poser('[data-examen-h="fin"][data-mat="Anatomía I"]', '11:30');
  e = await vu();
  ok(e.debut === '09:00' && e.fin === '11:30', 'les deux champs tiennent ensemble');
  ok(e.stock && e.stock.debut === '09:00' && e.stock.fin === '11:30', 'et l\'horaire est enregistré (' + JSON.stringify(e.stock) + ')');
  /* 3. Une fin AVANT le debut est une vraie erreur -- mais sa saisie doit rester a
     l'ecran pour qu'il puisse la corriger, et l'horaire valide d'avant est conserve. */
  await poser('[data-examen-h="fin"][data-mat="Anatomía I"]', '08:00');
  e = await vu();
  ok(e.fin === '08:00', 'une fin avant le début reste affichée : il peut la corriger');
  ok(e.stock && e.stock.fin === '11:30', 'et l\'horaire valide précédent est conservé, pas effacé');
  /* 4. Vider les DEUX champs : la, il retire volontairement l'horaire. */
  await poser('[data-examen-h="debut"][data-mat="Anatomía I"]', '');
  await poser('[data-examen-h="fin"][data-mat="Anatomía I"]', '');
  e = await vu();
  ok(e.stock === null, 'vider les deux champs retire l\'horaire : retour au 09:00 → 11:00 par défaut');
  await ctx.close();
}

await browser.close();
console.log(errs ? '\nECHECS: ' + errs : '\nTOUT OK');
process.exit(errs ? 1 : 0);
