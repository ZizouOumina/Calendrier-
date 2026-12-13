/* Lot 16 : grille Español par périodes datées (phases 1-3 à partir du lundi 14 septembre), consignes, Pomodoro
   Español, cellule et relevé du tableau de bord, habitudes du plan, objectifs Espagnol
   relevés, chiffres du dimanche à la clôture, retour à la grille type après mars. */
import { chromium } from 'playwright';
const URL = 'http://127.0.0.1:8199/host.html';
let errs = 0;
const ok = (c,m) => { if(c) console.log('  ok  '+m); else { errs++; console.log('  FAIL '+m); } };
const MOCK = () => {
  const mcp = {
    callTool(){ return Promise.resolve({content:[], payload:{}}); },
    watchTool(server, tool, input, handler){ Promise.resolve().then(() => handler({type:'error', error:{code:'server_not_connected', message:'x'}})); return () => {}; },
    invalidate(){ return Promise.resolve(); }, listTools(){ return Promise.resolve({servers:[]}); }
  };
  window.claude = { use(n){ return Promise.resolve(n === 'mcp' ? mcp : null); } };
};
const ms = (iso, hm) => new Date(iso + 'T' + hm + ':00+02:00').getTime();
/* objectifs semés à l'ancienne (35 h au T1, 12 h en septembre) : la migration doit les relever */
const seed = {
  'batcave-objectifs-seed-v1': true, 'batcave-objectifs-v2-55': true, 'batcave-objectifs-v3-trajet': true, 'batcave-objectifs-v4-dimanche': true,
  'batcave-objectifs': {liste: [
    {id:'T1:espagnol_h', periode:'trimestre', pid:'T1', debut:'2026-09-01', fin:'2026-11-30', metrique:'espagnol_h', cible:35, titre:'Espagnol'},
    {id:'M2026-09:espagnol_h', periode:'mois', pid:'M2026-09', debut:'2026-09-01', fin:'2026-09-30', metrique:'espagnol_h', cible:12, titre:'Espagnol'},
    {id:'M2026-09:projets_h', periode:'mois', pid:'M2026-09', debut:'2026-09-01', fin:'2026-09-30', metrique:'projets_h', cible:62, titre:'Projets perso', semaine:{rev:1745, proj:1005, sport:4}},
    {id:'T1:revision_h', periode:'trimestre', pid:'T1', debut:'2026-09-01', fin:'2026-11-30', metrique:'revision_h', cible:300, titre:'Révision', semaine:{rev:1745, proj:1005, sport:4}}
  ]},
  'batcave-last-open': '2026-09-16'
};
const browser = await chromium.launch();
async function ouvrir(quand, extra, vp){
  const ctx = await browser.newContext({ viewport: vp || {width:1440, height:900}, timezoneId:'Europe/Madrid', locale:'fr-FR' });
  await ctx.addInitScript(MOCK);
  await ctx.addInitScript(x => { Object.keys(x).forEach(k => localStorage.setItem(k, JSON.stringify(x[k]))); }, Object.assign({}, seed, extra || {}));
  const page = await ctx.newPage();
  page.on('pageerror', e => { errs++; console.log('  PAGEERROR: ' + e.message); });
  await page.clock.install({ time: new Date(quand) });
  await page.goto(URL);
  await page.frameLocator('#f').locator('#week-cal').waitFor({ state:'attached', timeout:15000 });
  const fr = page.frames().find(x => x.url().includes('batcave.html'));
  await fr.evaluate(() => { const r = document.getElementById('ritual-dismiss'); if(r && !document.getElementById('opening-ritual-overlay').hidden) r.click(); });
  return { ctx, page, fr };
}

console.log('\n== 231) Phase 1 (mercredi 16 septembre) : blocs Projets perso renommés Español, type projet, cible du jour, relevé GRILLE, cellule, boutons ==');
{
  const { ctx, page, fr } = await ouvrir('2026-09-16T12:00:00+02:00');
  const g = await fr.evaluate(() => {
    const at = (cle, iso, h) => (window.__bcGrille(cle, iso).find(b => b[0] === h) || [])[1];
    return {
      w1120: at('weekday','2026-09-16','20:30'), w1300: at('weekday','2026-09-16','13:00'), w1400: at('weekday','2026-09-16','14:00'), w1220: at('weekday','2026-09-16','12:20'),
      w0720: at('weekday','2026-09-16','07:20'), w1530: at('weekday','2026-09-16','15:30'),
      f0530: at('friday','2026-09-18','05:30'), f1120: at('friday','2026-09-18','11:20'),
      s1700: at('saturday','2026-09-19','17:00'), s1800: at('saturday','2026-09-19','18:00'),
      s1830: at('saturday','2026-09-19','18:30'),
      d1120: at('weekend','2026-09-20','11:20'), d1330: at('weekend','2026-09-20','13:30'), d0530: at('weekend','2026-09-20','05:30'),
      tEsc: window.__bcTypeBloc('Español · escribir'), tConv: window.__bcTypeBloc('Español · conversación real'), tAnki: window.__bcTypeBloc('Español · Anki'),
      cible: window.__bcCibleEspanol('2026-09-16'), periode: (window.__bcPeriode('2026-09-16') || {}).id,
      grille: document.querySelector('#bc-grille .v').textContent, cellules: [...document.querySelectorAll('#dash-temps .temps-cell .tl')].map(e => e.textContent),
      btnDash: document.getElementById('dash-pomodoro-espanol').hidden, btnTimer: document.getElementById('timer-pomodoro-espanol').hidden,
      habits: (window.__bcJournee.rendre(), [...document.querySelectorAll('#mj-cases label')].map(l => l.textContent))
    };
  });
  ok(g.w1120 === 'Clore le cours du jour' && g.w1300 === 'Español · gramática' && g.w1400 === 'Español · escribir', 'lun-mer-jeu : 13:00 gramática, 14:00 escribir, et 20:30 reste « Clore » : ' + [g.w1120, g.w1300, g.w1400].join(' / '));
  ok(g.w1220 === 'Déjeuner', 'le déjeuner reste le déjeuner : aucun bloc hors Projets perso n\'est renommé (' + g.w1220 + ')');
  ok(g.w0720 === 'Anki 1' && g.w1530 === 'Cours', 'le dentaire ne bouge pas : ' + g.w0720 + ', ' + g.w1530);
  ok(g.f0530 === 'Español · escribir largo' && g.f1120 === 'Español · tutor', 'vendredi : 05:30 escribir largo, 11:20 tutor : ' + g.f0530 + ' / ' + g.f1120);
  /* 18:00 est la course a pied ; depuis le 23 septembre, la seance de muscu du samedi la
     suit a 18:30 (elle a quitte le 05:30 pour rendre une heure de sommeil). La phase
     Español ne touche ni l'une ni l'autre. */
  ok(g.s1700 === 'Español · tutor' && /Course à pied/.test(g.s1800) && g.s1830 === 'Sport',
     'samedi : 17:00 tutor, 18:00 course à pied, 18:30 sport : ' + g.s1700 + ' / ' + g.s1800 + ' / ' + g.s1830);
  ok(g.d0530 === undefined && g.d1120 === 'Español · simulación' && g.d1330 === 'Español · balance de la semana', 'dimanche : plus de bloc à 05:30, simulación et balance : ' + [g.d0530, g.d1120, g.d1330].join(' / '));
  ok(g.tEsc === 'projet' && g.tConv === null && g.tAnki === null, 'type : escribir = projet, conversación real et Anki = hors compteur (' + g.tEsc + ', ' + g.tConv + ', ' + g.tAnki + ')');
  ok(g.cible === 105, 'cible Español du jour = 55 + 50 = 105 min (obtenu ' + g.cible + ')');
  ok(g.periode === 'es-1' && /phase 1 · J-52$/.test(g.grille), 'relevé GRILLE : « Español · phase 1 · J-52 » (es-1 finit le 7 novembre) (obtenu « ' + g.grille + ' »)');
  ok(g.cellules.length === 3 && /Español/.test(g.cellules[2]), 'troisième cellule « Español » sur le tableau de bord : ' + g.cellules.join(' | '));
  ok(!g.btnDash && !g.btnTimer, 'boutons Pomodoro Español visibles (tableau de bord et Études)');
  ok(g.habits.some(h => /formules du jour/.test(h)) && g.habits.some(h => /natif/.test(h)) && g.habits.some(h => /20 pages/.test(h)), 'les trois habitudes du plan sont dans « Ma journée »');

  /* calendrier : libellé de la grille, bloc MAINTENANT = gramática avec sa consigne */
  await fr.evaluate(() => document.querySelector('.nav-btn[data-page="calendrier"]').click());
  await page.waitForTimeout(250);
  const cal = await fr.evaluate(() => ({
    label: document.getElementById('cal-schedule-label').textContent,
    now: (document.querySelector('#cal-timeline li.now .t-label') || {}).textContent,
    consigne: (document.querySelector('#cal-timeline li.now .t-consigne') || {}).textContent || '',
    source: document.getElementById('week-cal-source').textContent,
    semaine: [...document.querySelectorAll('#week-cal .week-cal-day')].map(d => [...d.querySelectorAll('.wc-label')].map(x => x.textContent).filter(t => /Español/.test(t)).length)
  }));
  ok(/Español · phase 1/.test(cal.label), 'libellé du calendrier : ' + cal.label);
  /* Le mercredi, 11:20 est un APPROFONDISSEMENT depuis le 18 septembre. Le créneau ne dit
     que l'heure : la consigne rappelle que le sujet est libre, donne le protocole, et exige
     la saisie à la fin — c'est elle qui déclenche les rappels. */
  ok(cal.now === 'Approfondir' && /toi qui le choisis/.test(cal.consigne) && /teach-back/.test(cal.consigne)
     && /Approfondissements/.test(cal.consigne), 'bloc MAINTENANT = Approfondir, consigne affichée (' + cal.now + ')');
  ok(/Español · phase 1/.test(cal.source) && cal.semaine.every(n => n >= 1), 'vue semaine : chaque jour porte au moins un bloc Español (' + cal.semaine.join(',') + '), source « ' + cal.source + ' »');

  /* Objectifs d'espagnol : calculés depuis les blocs Español de la grille (T1 ≈ 138 h,
     septembre ≈ 39 h). En septembre, la part programmée du mois (du 14 au 30) est
     entièrement en phase 1, où TOUS les blocs Projets perso DEVIENNENT de l'espagnol :
     la cible « Projets perso » de septembre vaut donc zéro, et c'est exact. Les jours
     d'avant le 14 ne comptent plus — c'est ce qui affichait « Projets perso −29,9 h »
     au matin du premier jour. */
  const objs = await fr.evaluate(() => JSON.parse((window.__bcLire || ((k) => localStorage.getItem(k)))('batcave-objectifs')).liste
    .filter(o => /^(T1|M2026-09|M2026-12):(espagnol_h|projets_h|revision_h)$/.test(o.id))
    .reduce((a, o) => { a[o.id] = o.cible; return a; }, {}));
  /* Deux choses ont change depuis l'ecriture de ce test, et toutes les deux a sa demande.
     Le jour 1 est passe au LUNDI 21 : septembre ne porte donc plus que dix jours de
     programme, et la cible d'espagnol du mois tombe de 22,2 a 20,6 h. Et les objectifs
     de TRIMESTRE n'existent plus -- il n'a voulu qu'un seul palier, le mois -- donc
     T1:espagnol_h et T1:revision_h ne sont plus semes du tout. */
  ok(objs['T1:espagnol_h'] === undefined && objs['T1:revision_h'] === undefined,
     'plus aucun objectif de trimestre : un seul palier, le mois (' + JSON.stringify(objs) + ')');
  /* Le depart a glisse deux fois : au MARDI 22 dans la nuit du 20 au 21, puis au
     MERCREDI 23 le soir du 22 -- une nuit blanche et un cours manque. Septembre perd donc
     un jour de programme a chaque fois, et la cible Español descend de 20,6 a 17,4 puis a
     15,1 h -- puis a 13,5 h quand il est passe au JEUDI 24 le matin du 23, apres une
     deuxieme nuit blanche ; puis a 10,2 h avec le regime combat du 28 (le lundi garde
     gramática et hablar, le mardi et le mercredi n'ont plus qu'un bloc de 50 min). Elle n'est jamais ecrite : elle est ce que la grille contient sur le mois, a
     89 %. C'est bien la preuve que rien n'est fige -- deplacer une seule constante a
     recalcule l'objectif du mois tout seul. */
  /* Puis a 3,8 h le 26 septembre : le jour 1 passe au LUNDI 28, septembre ne garde que
     trois jours de programme, tous en regime combat. */
  /* Puis a 1,5 h le 28 septembre au soir : jour 1 au MARDI 29, septembre ne garde que le
     29 et le 30, deux jours qui n'ont chacun qu'un bloc Español de 50 min (et la serie en
     VO le mardi soir, que la Muay Thai reduit). */
  /* Puis a ZERO le 30 septembre au soir : jour 1 au JEUDI 1er octobre, septembre n'a plus un
     seul jour de programme. */
  ok(objs['M2026-09:espagnol_h'] === 0 && objs['M2026-09:projets_h'] === undefined,
     'objectifs Espagnol calcules depuis la grille (septembre = 0 h, depart du jeudi 1er octobre, phase Español close le 31 octobre) ; Projets perso ramene a zero en septembre, ou la phase 1 occupe toute la part programmee du mois : ' + JSON.stringify(objs));

  /* Pomodoro Español : la tâche par défaut est celle du bloc en cours (gramática à 12:00), le bloc part en projet « Español · gramática » */
  await fr.evaluate(() => document.querySelector('.nav-btn[data-page="dashboard"]').click());
  await fr.evaluate(() => document.getElementById('dash-pomodoro-espanol').click());
  await page.waitForTimeout(150);
  const ask = await fr.evaluate(() => ({ visible: !document.getElementById('ask-overlay').hidden, titre: document.getElementById('ask-title').textContent, valeur: document.getElementById('ask-select').value }));
  ok(ask.visible && /Español/.test(ask.titre) && ask.valeur === 'gramática', 'dialogue Español, tâche par défaut = gramática (bloc en cours) : ' + JSON.stringify(ask));
  await fr.evaluate(() => document.getElementById('ask-ok').click());
  await page.waitForTimeout(250);
  const timer = await fr.evaluate(() => ({ sub: document.getElementById('timer-sub').textContent, tag: document.getElementById('timer-dial-tag').textContent, page: document.querySelector('.page.active').dataset.page, st: JSON.parse((window.__bcLire || ((k) => localStorage.getItem(k)))('batcave-timer')) }));
  ok(/Español · gramática/.test(timer.sub) && timer.page === 'etudes' && timer.st.cible === 'projet' && timer.st.projet === 'Español · gramática', 'minuteur lancé en projet « Español · gramática », page Études : ' + timer.sub);
  await fr.evaluate(() => { const st = JSON.parse((window.__bcLire || ((k) => localStorage.getItem(k)))('batcave-timer')); localStorage.setItem('batcave-timer', 'null'); });
  /* une session Español enregistrée compte dans la cellule, dans l'objectif Espagnol, pas dans Projets perso */
  await fr.evaluate(t => { window.__bcLogSession(40, {cible:'projet', projet:'Español · escribir', startedAt: t}); }, ms('2026-09-16','13:02'));
  await fr.evaluate(() => document.querySelector('.nav-btn[data-page="objectifs"]').click());
  await page.waitForTimeout(250);
  const mesure = await fr.evaluate(() => ({
    es: window.__bcMinutesEspanol('2026-09-16'),
    reelEs: (document.querySelector('.obj-row[data-obj-id="M2026-09:espagnol_h"] .val b') || {}).textContent,
    reelProj: (document.querySelector('.obj-row[data-obj-id="M2026-09:projets_h"] .val b') || {}).textContent
  }));
  ok(mesure.es === 40 && mesure.reelEs === '0,7' && mesure.reelProj === undefined, 'objectifs : Espagnol réel 0,7 h, plus d\'objectif Projets perso (sans minuteur) (obtenu ' + mesure.reelEs + ' / ' + mesure.reelProj + ')');
  await ctx.close();
}

console.log('\n== 232) Avant le lundi 14 septembre : aucune période, la grille type ; le 14, phase 1 ==');
{
  const { ctx, fr } = await ouvrir('2026-09-11T08:00:00+02:00');
  const g = await fr.evaluate(() => {
    const at = (grille, h) => (grille.find(b => b[0] === h) || [])[1];
    const gv = window.__bcGrille('friday', '2026-09-11');
    const gl = window.__bcGrille('monday', '2026-09-14');
    return { p11: (window.__bcPeriode('2026-09-11') || {}).id || null, p13: (window.__bcPeriode('2026-09-13') || {}).id || null,
             p14: (window.__bcPeriode('2026-09-14') || {}).id || null,
             v0530: at(gv, '05:30'), v0720: at(gv, '07:20'), v1020: at(gv, '10:20'), v1120: at(gv, '11:20'),
             l0720: at(gl, '07:20'), l0820: at(gl, '08:20'), l0920: at(gl, '09:20'), l1120: at(gl, '11:20'),
             l1220: at(gl, '12:20'), l1300: at(gl, '13:00'), l1400: at(gl, '14:00'), l1500: at(gl, '15:00'), l1730: at(gl, '17:30'),
             releve: document.querySelector('#bc-grille .v').textContent, cache: document.getElementById('bc-grille').hidden,
             sport: document.getElementById('programme-note').textContent };
  });
  ok(g.p11 === null && g.p13 === null, 'les 11, 12 et 13 septembre ne sont dans aucune période (obtenu ' + g.p11 + ' / ' + g.p13 + ')');
  ok(g.v0530 === 'Projets perso matinal' && g.v1020 === undefined && g.v1120 === 'Projets perso 1' && g.v0720 === 'Anki 1',
     'le vendredi 11 garde la grille type : ' + [g.v0530, g.v0720, g.v1020, g.v1120].join(' / '));
  ok(g.cache === true && g.releve === 'grille type', 'relevé GRILLE masqué avant le 14 (« ' + g.releve + ' »)');
  ok(g.p14 === 'es-1', 'le lundi 14 est en phase 1 (obtenu ' + g.p14 + ')');
  /* Le lundi, le cours est a 17:30 et non 15:30 : 15:00 est « Projets perso 4 ». */
  ok(g.l0720 === 'Anki 1' && g.l0820 === 'Anki 2' && g.l0920 === 'Étudier en avance' && g.l1220 === 'Déjeuner' && g.l1730 === 'Cours',
     'le 14 : révision dentaire, déjeuner et cours intacts : ' + [g.l0720, g.l0820, g.l0920, g.l1220, g.l1730].join(' / '));
  ok(g.l1120 === 'Question ouverte ou autre' && g.l1300 === 'Español · gramática' && g.l1400 === 'Español · escribir' && g.l1500 === 'Español · hablar',
     'le 14 : seuls les Projets perso deviennent Español, les quatre du lundi : ' + [g.l1120, g.l1300, g.l1400, g.l1500].join(' / '));
  ok(/muscu à partir du/.test(g.sport) && /03 déc/.test(g.sport), 'sport : avant la première séance, « muscu à partir du 03 déc. » (30 novembre : jour 1 au mercredi 2, off en salle ; la première séance, le jeudi 3) (' + g.sport + ')');
  await ctx.close();
}

/* La phase Español se fermait le 22 octobre depuis la nuit du 20 au 21 septembre ; elle a
   glisse d'un jour le matin du 23 septembre, avec le jour 1. Le premier jour sans phase
   est donc le SAMEDI 24 octobre.
   Le 25 septembre au soir, elle repart d'un mois pile a partir du samedi 26 : dernier jour
   le dimanche 25 octobre, premier jour sans phase le LUNDI 26 octobre.
   Le 28 septembre au soir, avec le jour 1 au mardi 29 : un mois pile depuis lui, dernier
   jour le mercredi 28 octobre, premier jour sans phase le JEUDI 29 octobre.
   Le 30 septembre au soir, avec le jour 1 au jeudi 1er octobre : dernier jour le samedi
   31 octobre, premier jour sans phase le DIMANCHE 1er novembre.
   Le 4 octobre, avec le jour 1 au lundi 5 : dernier jour le mercredi 4 novembre, premier
   jour sans phase le JEUDI 5 novembre.
   Le 12 octobre, avec le jour 1 au mardi 13 : dernier jour le jeudi 12 novembre, premier
   jour sans phase le VENDREDI 13 novembre.
   Le 14 octobre, avec le jour 1 au jeudi 15 : dernier jour le samedi 14 novembre, premier
   jour sans phase le DIMANCHE 15 novembre.
   Le 15 octobre, avec le jour 1 au vendredi 16 : dernier jour le dimanche 15 novembre, premier
   jour sans phase le LUNDI 16 novembre. */
/* 7 novembre : es-1 s'arrete le samedi 7, le dimanche 8 est hors phase, et le mois repart en
   entier du lundi 9 au mardi 8 decembre (es-1-reprise) : premier jour sans phase le MERCREDI 9
   DECEMBRE. */
/* 11 novembre : le mois repris va du jeudi 12 novembre au vendredi 11 decembre -- premier jour sans phase le
   SAMEDI 12 DECEMBRE ; le bloc matinal se lit sur le vendredi d'apres, le 18. */
/* 18 novembre : jour 1 au jeudi 19 -- le mois repris va du jeudi 19 novembre au vendredi 18 decembre, un mois pile ;
   premier jour sans phase le SAMEDI 19 DECEMBRE. Les creneaux se lisent sur le premier mardi d'apres, le 22 (la veille
   des vacances), le bloc matinal sur le vendredi 25.
   19 novembre : jour 1 au vendredi 20 -- le mois repris va du vendredi 20 novembre au samedi 19 decembre ; premier jour
   sans phase le DIMANCHE 20 DECEMBRE. Les creneaux se lisent toujours sur le mardi 22 et le vendredi 25.
   24 novembre : jour 1 au mardi 24 (verrouille) -- le mois repris va du mardi 24 novembre au mercredi 23 decembre ;
   premier jour sans phase le JEUDI 24 DECEMBRE. Les creneaux se lisent sur le mardi 29, le bloc matinal sur le vendredi 25.
   26 novembre : jour 1 au samedi 28 (« une derniere fois », reverrouille) -- le mois repris va du samedi 28 novembre au
   dimanche 27 decembre ; premier jour sans phase le LUNDI 28 DECEMBRE. Les creneaux se lisent toujours sur le mardi 29,
   le bloc matinal sur le vendredi 1er janvier, le samedi sur le 2 janvier.
   30 novembre : jour 1 au mercredi 2 decembre -- le mois repris va du mercredi 2 decembre au vendredi 1er janvier ; premier
   jour sans phase le SAMEDI 2 JANVIER. Les creneaux se lisent sur le premier mardi d'apres, le 5 (encore les vacances,
   comme le 29), le bloc matinal sur le vendredi 8, le samedi sur le 2 janvier lui-meme. */
console.log('\n== 233) Fin du mois repris (mardi 8 décembre) puis la suite : les projets reviennent ==');
{
  const { ctx, fr } = await ouvrir('2027-01-02T12:00:00+01:00');
  const g = await fr.evaluate(() => {
    const at = (cle, iso, h) => (window.__bcGrille(cle, iso).find(b => b[0] === h) || [])[1];
    /* Le vendredi n'a pas de bloc a 11:20 (Jumu'ah) : les trois creneaux se lisent donc sur
       le premier MARDI d'apres la phase, le 15 decembre ; le bloc matinal, sur le vendredi 11. */
    return { p: (window.__bcPeriode('2027-01-02') || {}).id, p25: (window.__bcPeriode('2027-01-01') || {}).id,
             p8: (window.__bcPeriode('2026-12-01') || {}).id, p16: (window.__bcPeriode('2026-12-02') || {}).id,
             pFinEs: (window.__bcPeriode('2026-12-08') || {}).id, pBoutique: (window.__bcPeriode('2026-12-09') || {}).id, w1400: at('wednesday','2026-12-16','14:00'),   /* 9 décembre, 05:30 : malade, « on commence tout jeudi » -- le mercredi 9 n'a plus de grille (GRILLES_DATEES : malade) : le bloc de 14:00 du mercredi se lit le 16 */
             a1120: at('tuesday','2027-01-05','11:20'), a1300: at('tuesday','2027-01-05','13:00'), a1400: at('tuesday','2027-01-05','14:00'),
             /* 13 décembre, 05:15 : du 13 décembre au 20 janvier, les blocs de projets vont à l'étude (ETUDE_INTENSIVE) --
                les projets se relisent après : le mardi 26 janvier (hors combat), le vendredi 22, le samedi 23. */
             b1300: at('tuesday','2027-01-26','13:00'), b1400: at('tuesday','2027-01-26','14:00'),
             f0530: at('friday','2027-01-22','05:30'), releve: document.querySelector('#bc-grille .v').textContent,
             ds1800: at('saturday','2027-01-23','18:00') };
  });
  /* Regime combat : le mardi, 13:00 est « Lire » et les projets sont a 14:00. */
  /* 13 décembre, 05:15 : le mardi 5 janvier, le bloc de projets de 14:00 est de l'étude (ETUDE_INTENSIVE) ; les projets
     reviennent après le 20 janvier. */
  ok(g.p === undefined && g.a1120 === 'Question ouverte ou autre' && g.a1300 === 'Lire' && g.a1400 === 'Simulation dentaire', 'dès le 2 janvier : plus de phase ; le mardi 5, 13:00 reste « Lire » (combat), 14:00 est de l\'étude ('+[g.p,g.a1300,g.a1400].join(' / ')+')');
  ok(g.b1300 === 'Projets perso 1' && g.b1400 === 'Projets perso 2' && g.f0530 === 'Projets perso matinal', 'après le 20 janvier, les blocs reviennent aux projets ('+[g.b1300,g.b1400,g.f0530].join(' / ')+')');
  /* 8 décembre, 23:45 (« on abandonne l'apprentissage de l'espagnol, je ferai ça au S2 ») : le mois repris finit le mardi 8 ;
     du mercredi 9 au vendredi 1er janvier, la période « boutique » -- ses blocs sont des blocs de projets */
  ok(g.pFinEs === 'es-1-reprise' && g.p16 === 'es-1-reprise' && g.pBoutique === 'boutique-1' && g.p25 === 'boutique-1' && g.w1400 === 'Lire', 'le mardi 8 décembre est le dernier jour du mois repris, le mercredi 2 décembre (jour 1) en fait partie ; dès le 9, la boutique ; le bloc de 14:00 du mercredi 16, de l\'étude depuis le 13 (' + [g.pFinEs, g.p16, g.pBoutique, g.p25, g.w1400].join(' / ') + ')');
  ok(g.p8 === undefined, 'le mardi 1er décembre, veille du jour 1, est hors phase (' + g.p8 + ')');
  ok(!/phase/.test(g.releve), 'relevé GRILLE : ' + g.releve);
  ok(g.ds1800 === 'Projets perso 3', 'le samedi 18:00 reste un bloc de projets depuis le régime combat, après la pause d\'étude (' + g.ds1800 + ')');
  await ctx.close();
}

console.log('\n== 234) Dimanche 20 septembre, clôture : les chiffres du dimanche entrent dans la revue ==');
{
  const { ctx, page, fr } = await ouvrir('2026-09-20T20:00:00+02:00', {'batcave-last-open':'2026-09-20'});
  await fr.evaluate(() => { const o = document.getElementById('cloture-overlay'); if(o.hidden) document.getElementById('bc-cloture').click(); });
  await page.waitForTimeout(200);
  const av = await fr.evaluate(() => ({ ouvert: !document.getElementById('cloture-overlay').hidden, revue: !document.getElementById('cl-revue').hidden, es: !document.getElementById('cl-espanol').hidden, constats: document.getElementById('cl-constats').textContent }));
  ok(av.ouvert && av.revue && av.es, 'clôture du dimanche : bloc revue et bloc chiffres Español visibles');
  ok(/Espagnol/.test(av.constats) && /blocs Español/.test(av.constats), 'constat Espagnol de la semaine dans la revue guidée : ' + av.constats.slice(0, 120));
  await fr.evaluate(() => {
    document.getElementById('cl-es-errores').value = '4.5'; document.getElementById('cl-es-oral').value = '2';
    document.getElementById('cl-rv-marche').value = 'les formules';
    document.getElementById('cloture-valider').click();
  });
  await page.waitForTimeout(250);
  const rv = await fr.evaluate(() => { const l = JSON.parse((window.__bcLire || ((k) => localStorage.getItem(k)))('batcave-revue') || '[]'); return l[l.length - 1]; });
  ok(rv && rv.espanol && rv.espanol.errores === 4.5 && rv.espanol.oral === 2, 'revue enregistrée avec les chiffres Español : ' + JSON.stringify(rv && rv.espanol));
  await fr.evaluate(() => document.querySelector('.nav-btn[data-page="objectifs"]').click());
  await page.waitForTimeout(200);
  const liste = await fr.evaluate(() => document.getElementById('rv-list').textContent);
  ok(/🇪🇸 4,5 err\. \/ 100 mots · 2,0 min d'oral sans pause/.test(liste), 'la revue affiche la ligne Español : ' + liste.slice(0, 160));
  await ctx.close();
}

console.log('\n== 235) Après le 14 mars 2027 : grille type, boutons cachés, plus de cellule Español ==');
{
  const { ctx, fr } = await ouvrir('2027-03-20T12:00:00+01:00', {'batcave-last-open':'2027-03-20'});
  const g = await fr.evaluate(() => ({
    p: window.__bcPeriode('2027-03-20'), a1120: (window.__bcGrille('saturday','2027-03-20').find(b => b[0] === '11:20') || [])[1],
    releve: document.querySelector('#bc-grille .v').textContent, btn: document.getElementById('dash-pomodoro-espanol').hidden,
    cellules: document.querySelectorAll('#dash-temps .temps-cell').length, mardi: (window.__bcGrille('tuesday','2027-03-16').find(b => b[0] === '13:00') || [])[1]
  }));
  ok(g.p === null && g.a1120 === 'Projets perso 1' && g.mardi === 'Projets perso 1', 'grille type revenue d\'elle-même');
  /* la cellule Español reste affichée hors phase (à 0,0 h, sans cible) : c'est ce qui dit
     où atterrissent ces heures quand il y en a. Le bouton Pomodoro Español, lui, disparaît. */
  ok(g.releve === 'grille type' && g.btn && g.cellules === 3, 'relevé « grille type », bouton Español caché, trois cellules');
  await ctx.close();
}

await browser.close();
console.log(errs ? ('\nFAILS: ' + errs) : '\nTOUT OK (test64)');
process.exit(errs ? 1 : 0);
