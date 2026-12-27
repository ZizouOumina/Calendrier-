/* Rappels Google Calendar : un événement par bloc et par jour, sans doublon, avec un connecteur simulé
   qui répond avec les formes observées en session (create/update/delete renvoient l'événement). */
import { chromium } from 'playwright';
const URL = 'http://127.0.0.1:8199/host.html';
let errs = 0;
const ok = (c,m) => { if(c) console.log('  ok  '+m); else { errs++; console.log('  FAIL '+m); } };
const browser = await chromium.launch();

const MOCK = () => {
  /* 27 décembre : du 27 décembre au 20 janvier, son agenda se tient à la main (GCAL_A_LA_MAIN) et la Batcave n'y écrit plus. Ces
     essais-ci testent l'envoi lui-même : la garde est levée, sauf là où __garderALaMain la redemande (test127, dernier bloc). */
  Object.defineProperty(window, '__bcAgendaALaMain', {configurable:true, set(v){ if(!window.__garderALaMain) v.du = '9999-12-31'; window.__garde = v; }, get(){ return window.__garde; }});
  window.__appels = [];
  window.__gcalEvents = window.__gcalEvents || [];
  let n = 0;
  const mcp = {
    callTool(server, tool, input){
      window.__appels.push({server, tool, input});
      if(server !== 'Google Calendar') return Promise.resolve({content:[], payload:{}});
      if(tool === 'list_events'){
        const a = new Date(input.startTime).getTime(), z = new Date(input.endTime).getTime();
        return Promise.resolve({content:[], payload:{events: window.__gcalEvents.filter(e => { const t = new Date(e.start.dateTime).getTime(); return t >= a && t <= z && e.status !== 'cancelled'; })}});
      }
      if(tool === 'create_event'){
        const ev = {id:'ev' + (++n), summary: input.summary, description: input.description, start:{dateTime: input.startTime, timeZone:'Europe/Madrid'}, end:{dateTime: input.endTime, timeZone:'Europe/Madrid'}, status:'confirmed', overrideReminders: input.overrideReminders, useDefaultReminders: input.overrideReminders ? false : input.useDefaultReminders !== false};
        window.__gcalEvents.push(ev);
        return Promise.resolve({content:[], payload: ev});
      }
      if(tool === 'update_event'){
        const ev = window.__gcalEvents.find(e => e.id === input.eventId);
        /* le rappel comme Google le garde : overrideReminders remplace tout, useDefaultReminders:false seul n'en laisse aucun ;
           posé sur une série, il passe à toutes ses occurrences, même modifiées (vérifié le 17 novembre sur son agenda) */
        const rappel = e => { if(input.overrideReminders){ e.overrideReminders = input.overrideReminders; e.useDefaultReminders = false; }
                              else if('useDefaultReminders' in input){ delete e.overrideReminders; e.useDefaultReminders = input.useDefaultReminders; } };
        if(ev){ if(input.summary) ev.summary = input.summary; if('description' in input) ev.description = input.description; if(input.startTime) ev.start.dateTime = input.startTime; if(input.endTime) ev.end.dateTime = input.endTime; rappel(ev); }
        window.__gcalEvents.filter(e => e.recurringEventId && e.recurringEventId === input.eventId).forEach(rappel);
        return Promise.resolve({content:[], payload: ev || {id: input.eventId}});
      }
      if(tool === 'delete_event'){
        const ev = window.__gcalEvents.find(e => e.id === input.eventId);
        if(ev) ev.status = 'cancelled';
        return Promise.resolve({content:[], payload: ev || {id: input.eventId, status:'cancelled'}});
      }
      return Promise.resolve({content:[], payload:{}});
    },
    watchTool(server, tool, input, handler){ Promise.resolve().then(() => handler({type:'error', error:{code:'server_not_connected', message:'x'}})); return () => {}; },
    invalidate(){ return Promise.resolve(); }, listTools(){ return Promise.resolve({servers:[]}); }
  };
  window.claude = { use(n){ return Promise.resolve(n === 'mcp' ? mcp : null); } };
};

async function ouvrir(quand, local){
  const ctx = await browser.newContext({ viewport:{width:1440,height:900}, timezoneId:'Europe/Madrid', locale:'fr-FR' });
  await ctx.addInitScript(MOCK);
  if(local) await ctx.addInitScript(x => { if(sessionStorage.getItem('__a52')) return; sessionStorage.setItem('__a52','1'); Object.keys(x).forEach(k => localStorage.setItem(k, JSON.stringify(x[k]))); }, local);
  const page = await ctx.newPage();
  page.on('pageerror', e => { errs++; console.log('  PAGEERROR: ' + e.message); });
  await page.clock.install({ time: new Date(quand) });
  await page.goto(URL, {timeout:20000}).catch(() => {});
  await page.frameLocator('#f').locator('#dash-temps').waitFor({ state:'attached', timeout:15000 });
  const fr = page.frames().find(x => x.url().includes('batcave.html'));
  await fr.evaluate(() => { const r = document.getElementById('ritual-dismiss'); if(r) r.click(); document.querySelector('.nav-btn[data-page="agenda"]').click(); });
  await page.waitForTimeout(400);
  return { ctx, page, fr };
}
const local = (fr,k) => fr.evaluate(x => JSON.parse((window.__bcLire || ((k) => localStorage.getItem(k)))(x) || 'null'), k);
const appels = (fr, tool) => fr.evaluate(t => window.__appels.filter(a => a.tool === t), tool);
/* mardi 15 sept 06:30 : Sport 05:30 déjà commencé (la Douche démarre à 06:30 pile) ; il reste 19 blocs sur 20 ; mercredi : 20 */
/* Un MARDI a l'interieur du programme, et son lendemain mercredi. C'etait le 22
   septembre, jour 1 a l'epoque ; le depart est passe au mercredi 23 le soir du 22, et le
   22 s'est retrouve AVANT le programme -- ou la Batcave n'ecrit rien du tout dans
   l'agenda (c'est la regle testee au bloc 310 de test74). Le mardi 29 porte la meme
   grille : meme jour de semaine, meme phase Español, meme semestre. */
/* 30 septembre au soir, le jour 1 passe au jeudi 1er octobre : le mardi 29 se retrouve
   AVANT le programme. Le mardi de reference devient le 6 octobre -- meme grille (regime
   combat, Muay Thai le soir), meme phase Español, et la fenetre de 75 jours garde les
   memes jours sans cours : les comptes ne bougent pas (113). */
/* 12 octobre, le jour 1 passe au mardi 13 : le mardi 6 se retrouve AVANT le programme. Le
   mardi de reference devient le 13, jour 1 lui-meme -- meme grille (regime combat, sans JJB
   jusqu'au 26), meme phase Español. */
/* 14 octobre, le jour 1 passe au jeudi 15 : le mardi 13 se retrouve avant le programme. Le mardi
   de reference devient le 20 -- meme grille (regime combat, sans JJB jusqu'au 26), meme phase. */
/* 18 novembre : jour 1 au jeudi 19 -- le mardi 17 est avant le programme ; le premier mardi du programme est le 24 */
/* 26 novembre : jour 1 au samedi 28 -- le mardi 24 est avant le programme ; le premier mardi du programme est le 1er
   decembre, et son lendemain, le mercredi 2, est le premier jour de JJB. */
/* 30 novembre : jour 1 au mercredi 2 decembre -- le mardi 1er est avant le programme. Le premier mardi du programme, le 8,
   est ferie (l'Immaculee Conception, une grille sans cours) : le mardi de reference passe au 15, un mardi ordinaire, et
   son lendemain, le mercredi 16, un jour de JJB. */
/* 15 décembre, 13:03 (« J'ai de la fièvre ») : le mardi 15 devient un jour malade, sans grille (GRILLES_DATEES) -- le mardi
   de référence passe au 22, le dernier jour de cours (la grille du sprint, sans REVEILS_DATES, le batch le soir), et son
   lendemain, le mercredi 23, le premier jour des vacances (sans cours, la boutique à l'étude). */
const MARDI = '2026-12-22T06:30:00+01:00';
/* 26 décembre : le mardi 22 et le mercredi 23 sont ceux du programme du 21 décembre (lever à 07:30, 24 blocs chacun, la clôture
   comprise) ; à 06:30, rien n'est encore commencé. La nuit du 25 au 26, les jours jusqu'au 20 janvier passent au rythme final :
   419 blocs sur dix-sept journées.
   26 décembre, 14:55 (« Je vais réviser dans la nuit ») : la soirée du dimanche 27 finit le lundi 28 à 01:00 -- trois événements
   de plus le 28, un de moins le mercredi 30 : 421.
   26 décembre, 17:11 (« je commence demain à 5h30 ») : plus de nuit, le 28 et le 30 retrouvent la grille de janvier : 419, comme avant
   14:55. */
const TOTAL = 419, N_MARDI = 24, N_MERCREDI = 24, JOURS = 17, PASSES = 0;   /* 15 décembre, 14:20 : plus de boutique jusqu'au dernier examen -- les blocs de projet se fondent dans l'étude voisine : 386 → 381, le mercredi 23 de 23 à 21. 16 décembre, 15:40 : le lundi 28 et le mardi 29 en famille, sans étude : 381 → 368. 17 décembre, 13:55 : le Luxembourg annulé, il reste à Alicante : 368 → 385 */   /* la composition : 171 */

console.log('\n== 170) Désactivé par défaut, panneau visible avec le connecteur ==');
{
  const { ctx, fr } = await ouvrir(MARDI);
  const p = await fr.evaluate(() => ({ visible: !document.getElementById('gcal-panel').hidden, txt: document.getElementById('gcal-toggle').textContent, statut: document.getElementById('gcal-statut').textContent }));
  ok(p.visible && /Activer/.test(p.txt) && p.statut === 'désactivé', 'panneau : ' + p.txt + ' · ' + p.statut);
  const n = (await appels(fr, 'create_event')).length;
  ok(n === 0, 'rien n\'est écrit tant que l\'option est éteinte (' + n + ' création)');
  await ctx.close();
}

console.log('\n== 171) Activer : un événement par bloc, aujourd\'hui (restants) et demain ==');
{
  const { ctx, fr, page } = await ouvrir(MARDI);
  await fr.evaluate(() => document.getElementById('gcal-toggle').click());
  await page.waitForTimeout(600);
  const crees = await appels(fr, 'create_event');
  /* 43 → 41 depuis que le bloc « Cours » n'est plus pousse dans l'agenda : les vrais cours
     y sont deja, avec la matiere et la salle, importes du portail de la fac. Un par jour.
     41 → 82 depuis que les JOURS SANS COURS partent d'avance : au mardi 22 septembre, la
     fenetre de 75 jours en contient deux, le 9 et le 12 octobre. Sans eux, ces journees
     n'auraient porte la bonne grille que la veille de chacune.
     Le bloc « Temps libre » de 21:10 a ete supprime des grilles de semaine (le coucher
     descend a 21:35). Sur un jour TRAVAILLE, « Temps libre » part bien dans l'agenda -- il
     y marque la frontiere de fin de travail -- donc le mercredi perd un evenement. Le
     mardi garde ses 22 blocs : sa soiree n'a pas de temps libre mais un bloc « Projets
     perso 6 », et son coucher reste a 22:00.
     Le jour de reference est passe du 22 au 29 septembre (le 22 est desormais AVANT le
     depart du programme, ou rien n'est ecrit). La fenetre de 75 jours glisse donc d'une
     semaine et contient un JOUR SANS COURS de plus, le 8 decembre. Cinq jours au lieu de
     quatre. La composition, a recalculer si une grille bouge :
       22 (mardi 29, dont 1 deja commence) + 19 (mercredi 30) + 20 (9 oct.) + 19 (12 oct.)
       + 20 (8 dec.) = 100 blocs, moins le bloc deja commence = 99 crees. Les jours sans cours
       ont perdu un bloc le 24 septembre : la Collation soir est sortie du plan (le mardi et
       le mercredi, elle est devenue du Temps libre -- meme nombre de blocs). */
  /* Regime combat (28 septembre) : 22 (mardi 29, dont 1 deja commence) + 21 (mercredi 30) + 22 (9 oct.)
     + 21 (12 oct.) + 23 (8 dec., Muay Thai le soir) = 109 blocs, moins le bloc commence = 108,
     plus le rappel de cloture du soir sur chacun des 5 jours (lot 50) = 113. */
  /* 12 octobre, mardi de reference au 13 : la fenetre de 75 jours va jusqu'au 27 decembre et
     contient quatre jours sans cours -- le 8 decembre et les 23, 24 et 25 (vacances de Noel).
     19 (mardi 13, la cloture comprise, moins le Sport deja commence) + 20 (mercredi 14) + 21
     (8 dec.) + 23 (23 dec.) + 21 (24 dec.) + 23 (25 dec.) = 127. Six journees poussees. */
  /* 14 octobre, mardi de reference au 20 : la fenetre de 75 jours va jusqu'au 3 janvier et
     contient neuf jours sans cours -- le 8 decembre, puis les jours de semaine des vacances de
     Noel (23, 24, 25, 28, 29, 30, 31 decembre, 1er janvier). 19 (mardi 20, la cloture comprise,
     moins le Sport deja commence) + 20 (mercredi 21) + 21 + 23 + 21 + 23 + 22 + 21 + 23 + 21 + 23
     = 237. Onze journees poussees.
     19 octobre, la soiree du sommeil : la douche passe a 20:45, l'ecran off a 21:00 et les
     dents a 21:30 -- deux blocs de plus le mardi 20 (21), un le mercredi 21 (21, le temps
     libre de 21:10 sort), et ainsi de suite : 258.
     21 octobre : jour 1 au mercredi 21 -- le mardi 20 est avant le depart, et le 21 suit le plan
     sommeil. Le mardi de reference passe au 27 (heure d'hiver : +01:00) : la fenetre de 75 jours
     va jusqu'au 10 janvier et contient douze jours sans cours (le 8 decembre, les jours de semaine
     des vacances de Noel, puis les 4, 5 et 6 janvier). 22 (mardi 27, la piscine comprise, moins le
     Sport deja commence) + 23 (mercredi 28, premier JJB) + 23 + 25 + 23 + 25 + 24 + 23 + 25 + 23
     + 25 + 24 + 23 + 25 = 333. Quatorze journees poussees.
     30 octobre : la salle ouvre a 07:00 (SALLE_HORAIRES_DEBUT) -- les jours de muscu de la fenetre
     (8 decembre, 24, 28, 29 et 31 decembre, 4 et 5 janvier) gagnent le trajet et le retour de la
     salle : 7 x 2 = 14 de plus, 347.
     31 octobre : jour 1 au dimanche 1er novembre -- le mardi de reference passe au 3 novembre ; la
     fenetre de 75 jours va jusqu'au 17 janvier et contient les memes douze jours sans cours. 23 (mardi 3,
     la cloture comprise, moins Anki 1 deja commence a 05:30) + 23 (mercredi 4) + 25 (8 dec.) + 25 + 25
     + 25 (23-25 dec.) + 26 (28 dec., muscu) + 25 + 25 + 25 + 25 (29 dec.-1er janv.) + 26 (4 janv.) + 25
     + 25 = 348. Quatorze journees poussees. */
  /* 11 novembre : jour 1 au jeudi 12, la muscu le lundi 16 -- le mardi de reference passe au 17 ; la fenetre de 75 jours
     va jusqu'au 31 janvier et contient, en plus des douze jours sans cours, ceux du 20 au 24 janvier : 23 (mardi 24) + 23
     (mercredi 25) + 25 (8 dec.) + 25 x 3 (23-25 dec.) + 26 (28 dec.) + 25 x 4 + 26 (4 janv.) + 25 + 25 + 25 x 3 (20-22
     janv.) + 22 + 22 (23-24 janv.) = 467. Dix-neuf journees poussees.
     15 novembre : les taches du jour sonnaient dans l'agenda (quatre de plus, 471). 16 novembre, sa decision : « pas
     besoin de plein de notifs, tant que ce que je dois faire s'affiche precisement dans ma journee dans la batcave » --
     plus aucune : 467.
     18 novembre : jour 1 au jeudi 19, le mardi de reference passe au 24 -- la fenetre de 75 jours va jusqu'au 7 fevrier, et
     contient les memes dix-neuf journees (aucun jour sans cours entre le 31 janvier et le 7 fevrier) : 467.
     19 novembre : jour 1 au vendredi 20, pas de JJB avant le 2 decembre -- le mercredi 25 n'a plus la collation combat,
     le trajet du club, le JJB ni le retour du club, mais la question ouverte et le livrable de la semaine : 21 blocs au
     lieu de 23, 465.
     26 novembre : jour 1 au samedi 28, le mardi de reference passe au 1er decembre -- le mercredi 2 est le premier JJB
     (collation combat, trajet du club, JJB, retour du club : 23 blocs de nouveau), et la fenetre de 75 jours, jusqu'au
     14 fevrier, contient les memes dix-neuf journees : 467.
     30 novembre : jour 1 au mercredi 2 decembre, le mardi de reference passe au 15 (le 8, ferie, a une grille sans cours) --
     la fenetre de 75 jours, jusqu'au 28 fevrier, ne contient plus le 8 decembre (passe) et aucun jour sans cours de plus :
     23 (mardi 15, la cloture comprise, moins Anki 1 deja commence) + 23 (mercredi 16, JJB) + 25 x 3 (23-25 dec.) + 26
     (28 dec.) + 25 x 4 + 26 (4 janv.) + 25 + 25 + 25 x 3 (20-22 janv.) + 22 + 22 (23-24 janv.) = 442. Dix-huit journees
     poussees.
     8 decembre au soir, le sprint du rattrapage et le Luxembourg : plus de JJB du 10 decembre au 3 janvier (le mercredi 16
     et le mercredi 23 perdent la collation combat, le trajet du club, le JJB et le retour : 21 et 23 blocs), et le sejour
     au Luxembourg n'a ni salle, ni courses, ni batch : 23 (mardi 15) + 21 (mercredi 16) + 23 (mercredi 23) + 20 (jeudi 24,
     le depart) + 23 (vendredi 25) + 22 (lundi 28) + 23 + 23 (29-30 dec.) + 18 (jeudi 31, le retour) + 23 (1er janv.) + 26
     (4 janv.) + 25 + 25 + 25 x 3 (20-22 janv.) + 22 + 22 (23-24 janv.) = 414. Toujours dix-huit journees poussees.
     9 decembre : le jeudi 31, la douche du matin avant de partir (le Skinoren du matin ne saute pas) -- 19 blocs : 415.
     13 decembre, les journees de 10 h (ETUDE_INTENSIVE, du 13 decembre au 20 janvier) : la salle est en pause. Le mardi 15,
     le jeudi 24, le lundi 4 et le mardi 5 janvier perdent le trajet, la seance et le retour de la salle, et gagnent un bloc
     d'etude a 07:20 (2 de moins chacun) ; au Luxembourg, le creneau de la salle reste un bloc d'etude (le lundi 28 : 22).
     21 (mardi 15, la cloture comprise, moins Anki 1 deja commence) + 21 (mercredi 16) + 23 (mercredi 23) + 18 (jeudi 24)
     + 23 (vendredi 25) + 22 (lundi 28) + 23 + 23 (29-30 dec.) + 19 (jeudi 31) + 23 (1er janv.) + 24 (4 janv.) + 23 (5 janv.)
     + 25 (6 janv.) + 25 x 3 (20-22 janv.) + 22 + 22 (23-24 janv.) = 407. Toujours dix-huit journees poussees.
     15 décembre, 05:55 (« je suis éteint », rendormi jusqu'à 07:25) : le mardi 15 commence à 07:25 (REVEILS_DATES) -- plus
     d'Anki 1 ce jour-là ; à 06:30, rien n'a commencé : toujours 21 (la clôture comprise), 407.
     15 décembre, 12:18 (« je viens de me lever », il a dormi jusque-là) : le mardi 15 commence à 12:20 (REVEILS_DATES) -- la
     douche, le déjeuner de 12:40, le « Lire » de 13:00 ; le petit-déjeuner, l'Approfondir, Anki 2, Étudier en avance, la
     Question ouverte et la micro-sieste sortent : 15 (la clôture comprise), 401.
     15 décembre, 13:03 (« J'ai de la fièvre ») : le mardi 15 malade n'a plus de grille -- le mardi de référence passe au 22,
     le dernier jour de cours ; le mercredi 23 est à la fois le lendemain et un jour sans cours : 21 (mardi 22, la clôture
     comprise, moins Anki 1 déjà commencé) + 23 (mercredi 23, la boutique à l'étude) + 18 (jeudi 24) + 23 (vendredi 25)
     + 22 (lundi 28) + 23 + 23 (29-30 déc.) + 19 (jeudi 31) + 23 (1er janv.) + 24 (4 janv.) + 23 (5 janv.) + 25 (6 janv.)
     + 25 x 3 (20-22 janv.) + 22 + 22 (23-24 janv.) = 386. Dix-sept journées poussées.
     15 décembre, 14:20 (« je veux pas de boutique jusque apres les exmanes ») : chaque bloc de projet devient de l'étude
     jusqu'au 20 janvier -- sans nom d'étude libre, il se fond dans le bloc d'étude voisin : le mercredi 23 (deux blocs), le
     lundi 28, le mercredi 30 et le mardi 5 en perdent un. 21 (mardi 22) + 21 (mercredi 23) + 18 (jeudi 24) + 23 (vendredi
     25) + 21 (lundi 28) + 23 + 22 (29-30 déc.) + 19 (jeudi 31) + 23 (1er janv.) + 24 (4 janv.) + 22 (5 janv.) + 25 (6
     janv.) + 25 x 3 (20-22 janv.) + 22 + 22 (23-24 janv.) = 381. Toujours dix-sept journées poussées.
     16 décembre, 15:40 (« le 28 et le 29 decembre je suis en famille je révise pas ») : ces deux jours n'ont plus de bloc
     d'étude (FAMILLE, jourEnFamille) -- chaque plage d'étude devient « En famille » d'un seul tenant : le lundi 28 passe de
     21 à 15 blocs, le mardi 29 (le rendez-vous de 07:30 compris) de 23 à 16. 381 − 6 − 7 = 368. Toujours dix-sept
     journées poussées.
     17 décembre, 13:55 (« J'ai annulé mon voyage au Luxembourg, hein, du coup. Je reste à Alicante. Donc le 28 et le 29, je
     révise ») : plus de séjour, plus de jours en famille -- le jeudi 24 passe de 18 à 21 blocs (plus de voyage : la journée
     entière, la clôture comprise), le lundi 28 de 15 à 21, le mardi 29 de 16 à 22 (plus de rendez-vous ; le temps libre de
     18:00, celui du batch du mardi), le jeudi 31 de 19 à 21 (plus de retour). 368 + 3 + 6 + 6 + 2 = 385. Toujours dix-sept
     journées poussées. */
  ok(crees.length === TOTAL, TOTAL + ' événements créés : mardi 22 et mercredi 23 décembre, les jours de semaine des vacances de Noël (à Alicante) et les jours sans cours de fin janvier, et la clôture de chaque soir (' + crees.length + ')');
  const cloches = crees.filter(c => /🔔/.test(c.input.summary)).map(c => c.input.startTime.slice(0, 16) + ' ' + c.input.summary);
  ok(cloches.length === 0, 'aucune notification de tâche : les tâches du jour vivent dans « Ma journée » (' + (cloches.join(' | ') || 'aucune') + ')');
  /* Anki 1 (05:30) a commence a 06:30 : il n'est pas envoye. Anki 2, a 09:00, l'est.
     15 décembre : plus d'Anki 1 le mardi 15 (rendormi jusqu'à 07:25) ; la règle du bloc commencé se vérifie en 171 bis.
     15 décembre, 12:18 : plus d'Anki 2 non plus -- le premier bloc d'étude du mardi est le « Lire » de 13:00. */
  /* 26 décembre : le bloc lu est « B3 · Epi 2 », de 13:30 à 15:00 ; les blocs d'étude sonnent à l'heure pile depuis le 21 décembre */
  const rev1 = crees.find(c => c.input.summary === '🦇 B3 · Epi 2' && c.input.startTime.startsWith('2026-12-22'));
  ok(!!rev1 && rev1.input.startTime === '2026-12-22T13:30:00+01:00' && rev1.input.endTime === '2026-12-22T15:00:00+01:00', 'B3 · Epi 2 : 13:30 → 15:00 heure de Madrid (' + (rev1 && rev1.input.startTime) + ')');
  /* 17 novembre, « fais la 2 » : seuls les départs, la clôture et le coucher sonnent ; un bloc d'étude est dans l'agenda sans notification */
  ok(!!rev1 && rev1.input.overrideReminders && rev1.input.overrideReminders.length === 1 && rev1.input.overrideReminders[0].minutes === 0 && rev1.input.timeZone === 'Europe/Madrid' && !!rev1.input.calendarId, 'B3 posé avec un seul rappel, à l\'heure pile, fuseau et agenda précisés');
  const mardi = crees.filter(c => c.input.startTime.startsWith('2026-12-22'));
  const sonnent = mardi.filter(c => c.input.overrideReminders).map(c => c.input.summary.replace('🦇 ', '') + ' ' + c.input.overrideReminders[0].minutes);
  /* 13 décembre : la salle en pause jusqu'au 20 janvier -- le mardi 15 n'a plus de départ pour la salle */
  /* 26 décembre : plus de cours, et les blocs d'étude, l'Anki et l'écran éteint sonnent (programme du 21 décembre) */
  ok(sonnent.slice().sort().join(' | ') === ['Anki matinal 0', 'B1 · Epi 1 0', 'B2 · Anat 5 0', 'B3 · Epi 2 0', 'B4 · Bio 1 0', 'B5 · Anat 6.1 0', 'Écran off 0', 'Clôture du jour 0', 'Coucher 30'].sort().join(' | ') && !sonnent.some(x => /Trajet/.test(x)),
     'mardi 22 décembre, ne sonnent que : ' + sonnent.join(' | '));
  ok(mardi.filter(c => !c.input.overrideReminders).every(c => c.input.useDefaultReminders === false), 'tous les autres blocs du mardi sont posés sans aucun rappel (' + mardi.filter(c => !c.input.overrideReminders).length + ')');
  const coucher = crees.find(c => /Coucher/.test(c.input.summary) && c.input.startTime.startsWith('2026-12-22'));
  ok(!!coucher && coucher.input.summary === '🦇 Coucher' && coucher.input.startTime === '2026-12-22T23:30:00+01:00' && coucher.input.overrideReminders[0].minutes === 30 && coucher.input.availability === 'AVAILABILITY_FREE' && /Écran off/.test(coucher.input.description), 'Coucher 23:30 (même titre que ton agenda), rappel 30 min, écran off en description, n\'occupe pas l\'agenda');
  const ankiDemain = crees.find(c => /Anki matinal/.test(c.input.summary) && c.input.startTime.startsWith('2026-12-23'));
  ok(!!ankiDemain && ankiDemain.input.startTime === '2026-12-23T08:30:00+01:00' && ankiDemain.input.endTime === '2026-12-23T09:15:00+01:00', 'mercredi 23 (vacances) : Anki matinal de demain 08:30 → 09:15');
  const r8 = await local(fr, 'batcave-gcal-2026-12-22'), r9 = await local(fr, 'batcave-gcal-2026-12-23');
  ok(r8 && Object.keys(r8).length === N_MARDI && r9 && Object.keys(r9).length === N_MERCREDI && Object.values(r8).every(x => x.id && x.empreinte && x.cree === true), 'relevés locaux : ' + N_MARDI + ' + ' + N_MERCREDI + ' blocs (la clôture comprise ; le mardi 22 sans la salle, le mercredi 23 sans JJB) avec id, empreinte et marque « créé par la Batcave » (' + (r8 && Object.keys(r8).length) + ' + ' + (r9 && Object.keys(r9).length) + ')');
  const opt = await local(fr, 'batcave-gcal-ecriture');
  ok(opt && opt.actif === true && opt.bilan && opt.bilan.crees === TOTAL && opt.bilan.passes === PASSES, 'option active, bilan : ' + TOTAL + ' créés, ' + PASSES + ' bloc déjà commencé (il est 06:30, la journée commence à 07:30) (' + JSON.stringify(opt && opt.bilan && {crees: opt.bilan.crees, passes: opt.bilan.passes}) + ')');
  const lus = await appels(fr, 'list_events');
  ok(lus.length === JOURS, 'chaque journée poussée est relue dans Google avant l\'envoi (' + lus.length + ' lectures pour ' + JOURS + ' jours)');
  /* second envoi : rien à créer */
  await fr.evaluate(() => document.getElementById('gcal-pousser').click());
  await page.waitForTimeout(400);
  const crees2 = await appels(fr, 'create_event');
  ok(crees2.length === TOTAL, '« Pousser maintenant » ne recrée rien (' + crees2.length + ')');
  const det = await fr.evaluate(() => document.getElementById('gcal-detail').textContent);
  ok(new RegExp(TOTAL + ' inchangés').test(det), 'détail : ' + det.slice(0, 90));
  /* relevé local perdu (autre appareil) : les événements présents sont adoptés, pas doublés */
  await fr.evaluate(() => localStorage.removeItem('batcave-gcal-2026-12-23'));
  await fr.evaluate(() => document.getElementById('gcal-pousser').click());
  await page.waitForTimeout(400);
  const crees3 = await appels(fr, 'create_event');
  const r9b = await local(fr, 'batcave-gcal-2026-12-23');
  ok(crees3.length === TOTAL && r9b && Object.keys(r9b).length === N_MERCREDI && Object.values(r9b).every(x => x.cree === false), 'sans relevé local, les ' + N_MERCREDI + ' événements de demain sont reconnus et adoptés (marqués « pas créés par la Batcave »), aucun doublon');
  const opt2 = await local(fr, 'batcave-gcal-ecriture');
  ok(opt2.bilan.adoptes === N_MERCREDI, 'bilan : ' + N_MERCREDI + ' adoptés (la clôture comprise) (' + opt2.bilan.adoptes + ')');
  /* désactiver retire les rappels envoyés */
  await fr.evaluate(() => document.getElementById('gcal-toggle').click());
  await page.waitForTimeout(500);
  const sup = await appels(fr, 'delete_event');
  /* Le retrait balaie TOUS les releves poses, pas seulement aujourd'hui et demain : depuis
     que les jours sans cours partent d'avance, un releve peut porter sur une date lointaine.
     21 (mardi 29) + 20 (9 oct.) + 19 (12 oct.) + 20 (8 dec.) = 80. Ceux du mercredi,
     adoptes au tour precedent donc marques « pas crees par la Batcave », restent. */
  ok(sup.length === TOTAL - N_MERCREDI, 'désactiver ne retire que ce que la Batcave a créé, sur TOUS les jours poussés (' + TOTAL + ' − les ' + N_MERCREDI + ' adoptés du mercredi) — ' + sup.length);
  const r8c = await local(fr, 'batcave-gcal-2026-12-22');
  ok(r8c === null && (await local(fr, 'batcave-gcal-ecriture')).actif === false, 'relevés effacés, option éteinte');
  await ctx.close();
}

console.log('\n== 171 bis) Un bloc déjà commencé n\'est pas envoyé : le mardi 22 à 12:35, le déjeuner de 12:30 ==');
{
  /* 15 décembre, 05:55 : rendormi jusqu'à 07:25, le mardi 15 commence par la douche (REVEILS_DATES). Activée à 07:30, la
     Batcave n'envoie pas la douche, commencée depuis cinq minutes ; le petit-déjeuner de 07:40 et tout le reste partent.
     15 décembre, 12:18 : levé à 12:18, le mardi 15 commence par la douche de 12:20. Activée à 12:25, la Batcave n'envoie pas
     la douche, commencée depuis cinq minutes ; le déjeuner de 12:40, le « Lire » de 13:00 et tout le reste partent.
     15 décembre, 13:03 : le mardi 15 malade n'a plus de grille -- le mardi lu est le 22 : activée à 12:25, la Batcave
     n'envoie pas le déjeuner de 12:20, commencé depuis cinq minutes ; la micro-sieste de 12:40, le « Lire » de 13:00 et
     tout le reste partent ; la matinée passée (de 05:30 à 12:20) non plus.
     26 décembre : le programme du 21 décembre -- le déjeuner est à 12:30, la marche à 13:00, « B3 · Epi 2 » à 13:30 : activée à
     12:35, la Batcave laisse les huit premiers blocs du jour (le déjeuner, commencé depuis cinq minutes, compris). */
  const { ctx, fr, page } = await ouvrir('2026-12-22T12:35:00+01:00');
  await fr.evaluate(() => document.getElementById('gcal-toggle').click());
  await page.waitForTimeout(600);
  const crees = await appels(fr, 'create_event');
  const mardi = crees.filter(c => c.input.startTime.startsWith('2026-12-22'));
  const opt = await local(fr, 'batcave-gcal-ecriture');
  /* 386, moins les sept blocs du mardi 22 de 06:30 au déjeuner de 12:20 (la douche, le petit-déjeuner, l'« Approfondir »,
     Anki 2, « Étudier en avance », la « Question ouverte », le déjeuner) : 379 ; huit blocs du jour déjà commencés (Anki 1
     de 05:30 compris) ne partent pas. 15 décembre, 14:20 (plus de boutique) : 381 − 7 = 374. 16 décembre, 15:40 (le 28 et
     le 29 en famille) : 368 − 7 = 361. 17 décembre, 13:55 (le Luxembourg annulé) : 385 − 7 = 378 */
  ok(opt && opt.bilan && opt.bilan.passes === 8 && opt.bilan.crees === TOTAL - 8 && crees.length === TOTAL - 8, 'bilan : ' + (TOTAL - 8) + ' créés, 8 blocs du jour déjà commencés non envoyés, le déjeuner de 12:30 compris (' + JSON.stringify(opt && opt.bilan && {crees: opt.bilan.crees, passes: opt.bilan.passes}) + ')');
  ok(!mardi.some(c => /Déjeuner|Douche \+ préparation|Anki matinal|B1 |B2 /.test(c.input.summary)) && mardi.some(c => c.input.summary === '🦇 🚶 Marche au soleil' && c.input.startTime === '2026-12-22T13:00:00+01:00') && mardi.some(c => c.input.summary === '🦇 B3 · Epi 2' && c.input.startTime === '2026-12-22T13:30:00+01:00'), 'le déjeuner de 12:30 et la matinée ne sont pas posés ; la marche de 13:00 et le bloc de 13:30 le sont (' + mardi.slice(0, 3).map(c => c.input.startTime.slice(11, 16) + ' ' + c.input.summary).join(', ') + ')');
  await ctx.close();
}

console.log('\n== 172) Option active au démarrage : envoi automatique ; bloc déplacé → mise à jour ==');
{
  /* 13 décembre : la salle en pause, le mardi 15 commence par Anki 1, la douche, le petit-déjeuner et un bloc d'étude à
     07:20 -- Anki 2 (09:00) est son cinquième bloc : la clé de relevé « p4 » (c'était « p6 » avec la salle).
     15 décembre, 05:55 (rendormi jusqu'à 07:25) : le mardi 15 commence par la douche de 07:25, le petit-déjeuner et
     l'« Approfondir » de 08:15 -- Anki 2 est son quatrième bloc : « p3 ».
     15 décembre, 12:18 (levé à 12:18) : le mardi 15 commence par la douche de 12:20 et le déjeuner -- plus d'Anki 2 ; le
     bloc déplacé est le « Lire » de 13:00, son troisième bloc : « p2 ».
     15 décembre, 13:03 (le mardi 15 malade) : le mardi lu est le 22, la grille du sprint -- le « Lire » de 13:00 est son
     dixième bloc : « p9 ».
     26 décembre : son dixième bloc est « B3 · Epi 2 », à 13:30 ; dans l'agenda, il est encore à 13:10. */
  const { ctx, fr, page } = await ouvrir(MARDI, {'batcave-gcal-ecriture': {actif:true, depuis:'2026-09-14'},
    'batcave-gcal-2026-12-22': {'p9': {id:'ancien1', empreinte:'2026-12-22T13:10:00+01:00|2026-12-22T14:40:00+01:00|🦇 B3 · Epi 2'}}});
  /* 12 novembre : l'événement du relevé doit EXISTER dans l'agenda -- un identifiant du relevé que l'agenda ne
     porte plus ne compte plus (supprimé à la main, ou doublon retiré), le bloc repart du titre. */
  await fr.evaluate(() => window.__gcalEvents.push({id:'ancien1', summary:'🦇 B3 · Epi 2', description:'', start:{dateTime:'2026-12-22T13:10:00+01:00', timeZone:'Europe/Madrid'}, end:{dateTime:'2026-12-22T14:40:00+01:00', timeZone:'Europe/Madrid'}, status:'confirmed'}));
  await page.clock.runFor(7000);
  await page.waitForTimeout(600);
  const maj = await appels(fr, 'update_event');
  ok(maj.length === 1 && maj[0].input.eventId === 'ancien1' && maj[0].input.startTime === '2026-12-22T13:30:00+01:00', 'le bloc dont l\'heure a changé est mis à jour, pas recréé');
  const crees = await appels(fr, 'create_event');
  ok(crees.length === TOTAL - 1, 'les ' + (TOTAL - 1) + ' autres sont créés au démarrage (' + crees.length + ')');   /* 30 novembre : 442 − 1 (le mardi de référence au 15). 8 décembre au soir : 414 − 1. 9 décembre : 415 − 1. 13 décembre : 407 − 1. 15 décembre, 12:18 : 401 − 1. 15 décembre, 13:03 : 386 − 1 (le mardi de référence au 22). 16 décembre, 15:40 : 368 − 1. 17 décembre, 13:55 : 385 − 1 */
  const st = await fr.evaluate(() => document.getElementById('gcal-statut').textContent);
  ok(/actif · dernier envoi/.test(st), 'statut : ' + st);
  await ctx.close();
}

console.log('\n== 172b) Ton agenda porte déjà le planning en événements récurrents : adoptés, jamais doublés ==');
{
  const ctx = await browser.newContext({ viewport:{width:1440,height:900}, timezoneId:'Europe/Madrid', locale:'fr-FR' });
  await ctx.addInitScript(() => {
    window.__gcalEvents = [
      {id:'rec1_20260908', recurringEventId:'rec1', summary:'🦇 B3 · Epi 2', start:{dateTime:'2026-12-22T13:30:00+01:00'}, end:{dateTime:'2026-12-22T15:00:00+01:00'}, status:'confirmed'},
      {id:'rec2_20260908', recurringEventId:'rec2', summary:'🦇 Coucher', start:{dateTime:'2026-12-22T21:00:00+01:00'}, end:{dateTime:'2026-12-22T21:15:00+01:00'}, status:'confirmed'},
      {id:'rec3_20260908', recurringEventId:'rec3', summary:'🦇 Déjeuner', start:{dateTime:'2026-12-22T12:35:00+01:00'}, end:{dateTime:'2026-12-22T12:55:00+01:00'}, status:'confirmed', description:'Réchauffage — repas préparés le dimanche.'}
    ];
  });
  await ctx.addInitScript(MOCK);
  const page = await ctx.newPage();
  page.on('pageerror', e => { errs++; console.log('  PAGEERROR: ' + e.message); });
  await page.clock.install({ time: new Date(MARDI) });
  await page.goto(URL, {timeout:20000}).catch(() => {});
  await page.frameLocator('#f').locator('#dash-temps').waitFor({ state:'attached', timeout:15000 });
  const fr = page.frames().find(x => x.url().includes('batcave.html'));
  await fr.evaluate(() => { const r = document.getElementById('ritual-dismiss'); if(r) r.click(); document.querySelector('.nav-btn[data-page="agenda"]').click(); });
  await page.waitForTimeout(400);
  await fr.evaluate(() => document.getElementById('gcal-toggle').click());
  await page.waitForTimeout(600);
  const crees = await appels(fr, 'create_event'), maj = await appels(fr, 'update_event');
  /* 15 décembre, 12:18 : le mardi 15 n'a plus d'Anki 2 (levé à 12:18) -- la série adoptée est celle du « Lire » de 13:00
     15 décembre, 13:03 : le mardi 15 malade -- le mardi lu est le 22 : le « Lire » de 13:00, son dixième bloc (« p9 ») */
  /* 26 décembre : la série adoptée est celle de « B3 · Epi 2 », à 13:30 */
  ok(!crees.some(c => c.input.summary === '🦇 B3 · Epi 2' && c.input.startTime.startsWith('2026-12-22')), 'B3 de mardi, déjà là à la bonne heure : adopté, pas recréé');
  ok(!crees.some(c => c.input.summary === '🦇 Coucher' && c.input.startTime.startsWith('2026-12-22')) && maj.some(m => m.input.eventId === 'rec2_20260908' && m.input.startTime === '2026-12-22T23:30:00+01:00'), 'Coucher déjà là à 21:00 : l\'instance est alignée sur le planning (23:30), pas doublée');
  /* 26 décembre : le rappel va sur l'événement du jour, jamais sur sa série (Google le reporterait sur tous ses autres jours) */
  ok(maj.some(m => m.input.eventId === 'rec1_20260908' && m.input.overrideReminders && m.input.overrideReminders[0].minutes === 0) && maj.some(m => m.input.eventId === 'rec2_20260908' && m.input.overrideReminders && m.input.overrideReminders[0].minutes === 30), 'les rappels sont posés sur l\'événement du jour : à l\'heure pile pour la révision, 30 min pour le coucher');
  ok(!maj.some(m => /^rec\d$/.test(m.input.eventId)), 'la série récurrente n\'est jamais touchée');
  ok(crees.length === TOTAL - 3, (TOTAL - 3) + ' créations seulement (' + TOTAL + ' − 3 adoptés) — ' + crees.length);
  /* 31 octobre : la description d'une serie de septembre (« Réchauffage — repas préparés le dimanche. »)
     ne reste pas sur l'instance du jour : elle reprend la consigne du jour. */
  /* 24 novembre : le mardi 24 est le jour 1, sans boite (le batch du dimanche 22 n'a pas eu lieu) -- sa consigne datee.
     26 novembre : le jour 1 est le samedi 28 ; le mardi 1er decembre a sa boite, la consigne ordinaire du dejeuner. */
  ok(maj.some(m => m.input.eventId === 'rec3_20260908' && /La boîte du jour : les pâtes/.test(m.input.description || '') && !/Réchauffage — repas préparés le dimanche/.test(m.input.description || '')), 'le déjeuner adopté reprend la consigne du jour (la boîte de pâtes), pas la description de septembre');
  const r8 = await local(fr, 'batcave-gcal-2026-12-22');
  ok(r8 && r8['p9'] && r8['p9'].id === 'rec1_20260908' && r8['p9'].cree === false, 'le relevé pointe sur l\'instance récurrente adoptée, marquée « pas créée par la Batcave »');
  /* désactiver : les 3 événements adoptés (les tiens) restent, seuls les 38 créés partent */
  await fr.evaluate(() => document.getElementById('gcal-toggle').click());
  await page.waitForTimeout(700);
  const sup = await appels(fr, 'delete_event');
  ok(sup.length === TOTAL - 3 && !sup.some(d => /^rec/.test(d.input.eventId)), 'désactiver retire les ' + (TOTAL - 3) + ' créés et jamais tes événements adoptés (' + sup.length + ')');
  await ctx.close();
}

console.log('\n== 173) Nettoyage des vestiges et bannière de cohérence ==');
{
  const { ctx, fr } = await ouvrir(MARDI, {'batcave-matieres': [{annales:[], ressenti:null}, {annales:[], ressenti:null}], 'batcave-gcal-ecriture': true});
  const m = await local(fr, 'batcave-matieres'), g = await local(fr, 'batcave-gcal-ecriture');
  ok(m === null && g === null, 'matières vides et ancien drapeau booléen retirés au démarrage');
  const banniere = await fr.evaluate(() => document.getElementById('coherence-banner').hidden);
  ok(banniere === true, 'plus de bannière d\'incohérence');
  await ctx.close();
  const o = await ouvrir(MARDI, {'batcave-matieres': [{annales:['2025 : QCM 1'], ressenti:'dur'}]});
  const m2 = await local(o.fr, 'batcave-matieres');
  const b2 = await o.fr.evaluate(() => ({ cache: document.getElementById('coherence-banner').hidden, txt: document.getElementById('coherence-liste').innerText }));
  ok(Array.isArray(m2) && m2.length === 1 && b2.cache === false && /batcave-matieres/.test(b2.txt), 'des matières avec des données sont gardées et signalées, jamais effacées');
  await o.ctx.close();
}

console.log(errs ? '\nÉCHEC : ' + errs + ' erreur(s)' : '\nTOUT VERT');
await browser.close();
process.exit(errs ? 1 : 0);
