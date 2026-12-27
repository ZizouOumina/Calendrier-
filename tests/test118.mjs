/* 12 novembre, « je veux tout supprimer en même temps, pas une par une » : les 124 rappels en trop de janvier
   partent d'un coup, à l'ouverture de la Batcave, une seule fois, avant l'envoi du jour -- et un événement du
   relevé que l'agenda ne porte plus ne fait plus retirer la copie restante. */
import { chromium } from 'playwright';
import { readFileSync } from 'fs';
const URL = 'http://127.0.0.1:8199/host.html';
/* 26 décembre : le numéro de la reconstruction se lit dans la page servie. Écrit à la main (30), il restait en arrière à chaque
   reconstruction, et chaque scénario attendait 90 secondes pour rien : 45 minutes à lui seul. */
const TACHES = Number(/GCAL_RECONSTRUCTION_TACHES = (\d+)/.exec(readFileSync(new globalThis.URL('./batcave.html', import.meta.url), 'utf8'))[1]);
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
      /* 26 décembre : une panne du connecteur (__panne), ou un connecteur lent (__lent, en millisecondes) */
      if(window.__panne) return Promise.reject({code:'server_unavailable', retryable:true, message:'indisponible'});
      if(window.__lent && !input.__attendu) return new Promise(r => setTimeout(r, window.__lent)).then(() => { const p = mcp.callTool(server, tool, Object.assign({__attendu:true}, input)); window.__appels.pop(); return p; });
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
  if(local) await ctx.addInitScript(x => { if(sessionStorage.getItem('__a118')) return; sessionStorage.setItem('__a118','1'); Object.keys(x).forEach(k => localStorage.setItem(k, JSON.stringify(x[k]))); }, local);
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
const RELEVE_JANVIER = {'batcave-gcal-2027-01-12': {p20: {id:'amvacjo55pjdp3c9c662dfhk4g', empreinte:'x', cree:true}}};
const ACTIF = {'batcave-gcal-ecriture': {actif:true, depuis:'2026-09-09'}};

console.log('\n== 1) Avant le jour 1 : les 124 partent d\'un coup, puis tout l\'agenda est reposé jusqu\'au 24 janvier ==');
{
  /* 23 novembre : le jour 1 au mardi 24 -- le soir du 12, le controle (J+2 a J+8, du 14 au 20) n'atteint plus le jour 1.
     Le scenario se lit le mardi 17 au soir : le controle relit les 24 et 25, demain (le 18) reste avant le jour 1.
     26 novembre : le jour 1 au samedi 28 (« une derniere fois ») -- le soir du 17, le controle (du 19 au 25) n'atteint plus
     le jour 1. Le scenario se lit le samedi 21 au soir : le controle (J+2 a J+8, du 23 au 29) relit les 28 et 29, demain
     (le 22) reste avant le jour 1.
     30 novembre : le jour 1 au mercredi 2 decembre (« décale. ») -- le soir du 21, le controle (du 23 au 29) n'atteint plus
     le jour 1. Le scenario se lit le mercredi 25 au soir : le controle (J+2 a J+8, du 27 novembre au 3 decembre) relit les
     2 et 3, demain (le 26) reste avant le jour 1. */
  const { ctx, fr, page } = await ouvrir('2026-11-25T22:00:00+01:00', Object.assign({}, ACTIF, RELEVE_JANVIER));
  await page.clock.runFor(7000);
  await fr.waitForFunction(() => !!localStorage.getItem('batcave-gcal-reconstruction'), null, {timeout:60000}).catch(() => {});
  await page.waitForTimeout(500);
  const sup = await appels(fr, 'delete_event');
  const ids = await fr.evaluate(() => window.__bcNettoyageJanvier());
  ok(sup.length === 124, '124 suppressions (' + sup.length + ')');
  ok(sup.every((a, i) => a.input.eventId === ids[i] && a.input.calendarId === 'zizou.oumina@gmail.com' && a.input.notificationLevel === 'NONE'), 'exactement la liste relevée, dans l\'ordre, sans notification');
  ok(ids.length === 124 && ids[0] === 'ejbpepcf6nkjslupv8sitgsog8_20270107T120000Z' && ids[123] === 'ubopd57ud8p8h6skefse6eojg8_20270122T192500Z' && ids.filter(i => /_20270(10[7-9]|11\d|12[0-2])T/.test(i)).length === 123 && ids.includes('amvacjo55pjdp3c9c662dfhk4g'), 'du 7 au 22 janvier : 123 occurrences de séries et 1 doublon');
  const drapeau = await local(fr, 'batcave-gcal-nettoyage-janvier');
  ok(drapeau && drapeau.retires === 124 && drapeau.date === '2026-11-25', 'fait une fois pour toutes : ' + JSON.stringify(drapeau));
  /* la lecture du controle des series (une semaine d'un coup, triee) suit l'envoi : elle ne compte pas parmi les jours */
  const tout = await appels(fr, 'list_events'), lus = tout.filter(a => a.input.orderBy !== 'startTime');
  /* 13 novembre : jour 1 au samedi 14 -- 72 jours, du samedi 14 novembre au dimanche 24 janvier.
     15 novembre : jour 1 au lundi 16 -- 70 jours, du lundi 16 novembre au dimanche 24 janvier.
     18 novembre : jour 1 au jeudi 19 -- 67 jours, du jeudi 19 novembre au dimanche 24 janvier.
     19 novembre : jour 1 au vendredi 20 -- 66 jours, du vendredi 20 novembre au dimanche 24 janvier.
     23 novembre : jour 1 au mardi 24 -- 62 jours, du mardi 24 novembre au dimanche 24 janvier
     26 novembre : jour 1 au samedi 28 -- 58 jours, du samedi 28 novembre au dimanche 24 janvier
     30 novembre : jour 1 au mercredi 2 decembre -- 54 jours, du mercredi 2 decembre au dimanche 24 janvier */
  ok(lus.length === 54 && lus[0].input.startTime.startsWith('2026-12-02T00:00:00') && lus[53].input.startTime.startsWith('2027-01-24T00:00:00'), 'reconstruction : chaque jour du mercredi 2 décembre au dimanche 24 janvier est relu (' + lus.length + ' jours)');
  const ctrl = tout.findIndex(a => a.input.orderBy === 'startTime');
  ok(ctrl === tout.length - 1, 'le controle des series vient apres, une seule lecture (' + (tout.length - lus.length) + ')');
  const crees = await appels(fr, 'create_event');
  /* 26 novembre : 58 jours au lieu de 62 -- le plancher suit (1400 pour 62 jours, 1300 pour 58 : plus de 22 blocs par jour).
     30 novembre : 54 jours -- 1200 (plus de 22 blocs par jour : 54 × 22 = 1 188)
     11 decembre : 52 jours poses (ni le mercredi 9 ni le vendredi 11, malade) -- 1150 (52 × 22 = 1 144)
     13 décembre, 22:30 : le dimanche 13 réel (levé à 15:45) n'a plus sa matinée -- 1 147 posés : le plancher passe à
     1 144 (toujours plus de 22 blocs par jour)
     14 décembre, vers 18:05 (épuisé, au lit à 20:40) : le lundi 14 perd sa soirée (le papier de 21:00, la clôture du cours)
     -- 1 143 posés : le plancher passe à 1 140 (presque 22 blocs par jour)
     15 décembre, 05:55 (« je suis éteint », rendormi jusqu'à 07:25) : le mardi 15 perd son « Anki 1 » de 05:30 -- 1 141
     posés, toujours au-dessus du plancher
     15 décembre, 12:18 (levé à 12:18) : le mardi 15 commence à 12:20 -- il perd le petit-déjeuner, l'Approfondir, Anki 2,
     Étudier en avance, la Question ouverte et la micro-sieste : 1 135 posés, le plancher passe à 1 130
     15 décembre, 13:03 (« J'ai de la fièvre ») : le mardi 15 est malade, sans grille -- rien n'y est posé : 1 120 posés,
     le plancher passe à 1 115
     15 décembre, 14:20 (« je veux pas de boutique jusque apres les exmanes ») : plus de bloc de projet jusqu'au dernier
     examen -- collé à un bloc d'étude, il s'y fond (le mercredi 23, deux blocs de la boutique et le « Lire » de 17:00 ne
     font plus qu'un « Lire » de 15:00 à 18:00) : 1 114 posés, le plancher passe à 1 110
     16 décembre, 15:40 (« le 28 et le 29 decembre je suis en famille je révise pas ») : chaque plage d'étude de ces deux
     jours devient « En famille » d'un seul tenant (6 et 7 blocs de moins) : 1 101 posés, le plancher passe à 1 095 */
  ok(crees.length > 1095 && crees.every(a => a.input.startTime >= '2026-12-02'), 'rien avant le 2 décembre, tout le reste posé (' + crees.length + ' événements)');
  const jours = new Set(crees.map(a => a.input.startTime.slice(0, 10)));
  /* 9 décembre, 05:30 : malade, « on commence tout jeudi » -- le mercredi 9 n'a plus de grille (GRILLES_DATEES : malade) :
     il est relu (pour le nettoyer), rien n'y est posé ; les 53 autres jours ont leurs blocs.
     11 décembre : encore malade, « si je commence demain » -- le vendredi 11 non plus : les 52 autres jours ont leurs blocs
     15 décembre, 13:03 (« J'ai de la fièvre ») : le mardi 15 non plus -- les 51 autres jours ont leurs blocs */
  ok(jours.size === 51 && !jours.has('2026-12-09') && !jours.has('2026-12-11') && !jours.has('2026-12-15'), 'les 51 jours ont leurs blocs, rien le mercredi 9, le vendredi 11 ni le mardi 15 (malade) (' + jours.size + ')');
  const rec = await local(fr, 'batcave-gcal-reconstruction');
  ok(rec && rec.jours === 54 && rec.du === '2026-12-02' && rec.au === '2027-01-24' && rec.date === '2026-11-25' && rec.programme === '2026-12-02', 'reconstruction faite une fois pour toutes, pour ce jour 1 : ' + JSON.stringify(rec && {jours: rec.jours, du: rec.du, au: rec.au, programme: rec.programme}));
  const toast = await fr.evaluate(() => (document.getElementById('toast') || {}).textContent || '');
  ok(/Agenda remis au propre jusqu’au 24 janvier/.test(toast), 'message : ' + toast.slice(0, 110));
  /* 13 novembre : le controle qui suit relit l'agenda reconstruit -- chaque bloc y est, unique ou serie : aucun ecart */
  await fr.waitForFunction(() => { try{ return !!JSON.parse(localStorage.getItem('batcave-gcal-controle')); }catch(e){ return false; } }, null, {timeout:20000}).catch(() => {});
  const controle = await local(fr, 'batcave-gcal-controle');
  ok(controle && controle.ecarts && controle.ecarts.length === 0, 'après la reconstruction, le contrôle ne voit aucun écart (' + (controle && controle.ecarts ? controle.ecarts.length + ' : ' + controle.ecarts.slice(0, 3).map(x => x.type + ' ' + x.titre).join(', ') : 'pas de contrôle') + ')');
  const plan = await fr.evaluate(() => document.getElementById('dash-plan').innerText);
  ok(!/Agenda Google : \d+ séries?/.test(plan), 'et le Plan du jour ne parle d\'aucune série en écart');
  await ctx.close();
}

console.log('\n== 2) Déjà fait : rien ne repart ==');
{
  /* 26 novembre : le jour 1 au samedi 28 -- la reconstruction faite la veille pour ce jour 1 (58 jours), lue le matin du jour 1.
     30 novembre : le jour 1 au mercredi 2 décembre -- la même chose, la veille (le 1er) et le matin du 2 (54 jours)
     8 décembre : la montée repart le mercredi 9 -- GCAL_RECONSTRUCTION_TACHES passe à 5 : le relevé « déjà fait » porte
     taches: 5 (ici et dans les deux scénarios suivants qui ne doivent pas repartir) ; un relevé à 4 repart une fois : 2 septies
     8 décembre, 23:45 : l'espagnol en pause, ses blocs à la boutique -- la valeur passe à 6 ; un relevé à 5 repart une fois : 2 octies.
     9 décembre, 00:35 : le sprint du rattrapage (fini le 24 au matin) et le Luxembourg -- la valeur passe à 7 ; un relevé à 6 repart une fois : 2 nonies.
     9 décembre, 05:30 : malade, « on commence tout jeudi » -- la valeur passe à 8 ; un relevé à 7 repart une fois : 2 decies.
     10 décembre, 13:38 : le Skinoren en pause (les douches) -- la valeur passe à 9 ; un relevé à 8 repart une fois : 2 undecies.
     11 décembre, 10:06 : encore malade, « si je commence demain » -- la valeur passe à 10 ; un relevé à 9 repart une fois : 2 duodecies.
     13 décembre, 03:46 : rien de fait le samedi 12, le rattrapage repart du dimanche 13 -- la valeur passe à 11 ; un relevé à 10
     repart une fois : 2 terdecies.
     13 décembre, 04:21 : les quatre rendus déjà faits sortent du plan -- la valeur passe à 12.
     13 décembre, 04:43 : les journées de 10 h jusqu'au 20 janvier, la salle en pause -- la valeur passe à 13.
     13 décembre, 05:10 : la révision, une matière par bloc -- la valeur passe à 14 ; un relevé à 13 repart une fois : 2 quaterdecies.
     13 décembre, 07:45 : « je veux 10 h de révision chaque jour » -- Anki dans le tram, la relecture papier de 21:00 comptée,
     l'Anki du midi le vendredi, le Luxembourg à 10 h -- la valeur passe à 15 ; un relevé à 14 repart une fois : 2 quindecies.
     13 décembre, 22:30 (levé à 15:45, « on commence tout demain ») : le dimanche 13 réel, le rattrapage du lundi 14 au
     vendredi 25 -- la valeur passe à 16 ; un relevé à 15 repart une fois : 2 sexdecies.
     13 décembre, 23:50 (« à la limite on garde la salle mais le soir avant de dormir ») : la salle du soir, cinq soirs de
     janvier -- la valeur passe à 17 ; un relevé à 16 repart une fois : 2 septdecies.
     14 décembre, 08:20 (couché à 02:00, « je commence a reviser à 8h30 ») : le lundi 14 commence à 08:30 et le rattrapage
     est régénéré (6 temas ce jour-là, les 70 le vendredi 25 vers 16:50) -- la valeur passe à 18 ; un relevé à 17 repart
     une fois : 2 octodecies.
     14 décembre, vers 09:05 (« je vais commencer a reviser a 10h15, la je vais dormir pendant 1h la je suis trop ko ») : le
     bloc de 09:00 du lundi 14 devient sa sieste, le plan commence à 10:20 (4 temas ce jour-là, les 70 le vendredi 25 vers
     18:15) -- la valeur passe à 19 ; un relevé à 18 repart une fois : 2 novodecies.
     14 décembre, 10:01 et 10:07 (« tu as pas compté doccu » ; « et les 7 premiers temas d'anat, j'ai pas ouvert un cours
     frere ») : Documentación, Anatomía 14 et 15, Epidemiología 18 entrent au plan, Anatomía reprend dans l'ordre (1.1 à
     10:20) ; les 81 le dimanche 27 vers 14:45 -- la valeur passe à 20 ; un relevé à 19 repart une fois : 2 vicies.
     14 décembre, vers 18:05 (« ajd j'ai reussi a rien faire je suis ko ») : le lundi 14 sort du plan, sa soirée aussi (au
     lit à 20:40) ; le rattrapage repart le mardi 15 à 05:30 avec Anatomía 1.1, les 81 le lundi 28 vers 11:00 -- la valeur
     passe à 21 ; un relevé à 20 repart une fois : 2 unvicies.
     15 décembre, 05:55 (« je suis éteint wallah trop trop fatigué ») : rendormi jusqu'à 07:25, le mardi 15 commence à 08:15
     avec Anatomía 1.1 (5 temas ce jour-là), les 81 le lundi 28 vers 12:15 -- la valeur passe à 22 ; un relevé à 21 repart
     une fois : 2 duovicies.
     15 décembre, 12:18 (« Et Claude je viens de me lever j'étais trop fatigué ») : levé à 12:18, le mardi 15 commence à
     13:00 avec Anatomía 1.1 (1 tema ce jour-là), les 81 le lundi 28 vers 15:30 -- la valeur passe à 23 ; un relevé à 22
     repart une fois : 2 tervicies.
     15 décembre, 13:03 puis 13:20 (« J'ai de la fièvre mais c'est la dernière fois qu'on décale », « Je dois faire des
     journées de fou pour pouvoir rattraper avant le 26 max ») : le mardi 15 malade, sans grille ; le batch au mercredi 16
     à 12:20 ; la boutique du mercredi 23 à l'étude ; 1 h par tema et 15 cartes : les 81 le samedi 26 vers 10:20 -- la
     valeur passe à 24 ; un relevé à 23 repart une fois : 2 quatervicies.
     15 décembre, 14:20 (« je veux pas de boutique jusque apres les exmanes que des revisoons je veux », « je veux aller
     dans le détail de chaque cours ») : plus aucun bloc de projet jusqu'au dernier examen, le mercredi 20 janvier ; 1 h 30
     par tema et 25 cartes environ : les 81 le mercredi 30 vers 18:40, au Luxembourg -- la valeur passe à 25 ; un relevé à
     24 repart une fois : 2 quinvicies.
     15 décembre, 15:41 (« non pas le 30 cest trop tard, je ne peux pas finir si tard ») : l'ordre des examens -- Anatomía
     finie le lundi 21, Epidemiología le vendredi 25, Biología le lundi 28 ; Documentación et Antropología du mercredi 13
     au samedi 16 janvier -- la valeur passe à 26 ; un relevé à 25 repart une fois : 2 sexvicies.
     15 décembre, 16:59 (« je pense meme que 25 cartes par tema cest pas assez ») : 1 h 45 par tema et 40 cartes (1 h 15
     et 20 en Antropología) -- Anatomía finie le mercredi 23, Epidemiología le lundi 28, Biología le jeudi 31, le jour du
     retour ; janvier ne bouge pas -- la valeur passe à 27 ; un relevé à 26 repart une fois : 2 septvicies.
     16 décembre, 15:40 (« Je stresse à mort wallah j'ai trop de retard ») : le rythme réel -- une minute par diapo, les
     cartes prêtes, Documentación et Antropología en décembre, tout lu le dimanche 27 vers 10:30, le lundi 28 et le mardi 29
     en famille, sans étude -- la valeur passe à 28 ; un relevé à 27 repart une fois : 2 octovicies.
     17 décembre, 13:29 (« hier j'ai dormi à 22 h et je viens juste de me réveiller ») puis 13:55 (« J'ai annulé mon voyage
     au Luxembourg, hein, du coup. Je reste à Alicante. Donc le 28 et le 29, je révise ») : le jeudi 17 tel qu'il est vécu
     (de 13:00 au coucher de 23:00, REVEILS_DATES), le 1.2 à 13:50, plus de séjour ni de jours en famille -- la valeur
     passe à 29 ; un relevé à 28 repart une fois : 2 novovicies.
     17 décembre, 21:06 (« J'ai fait que le 1.1 pour l'instant ») : ni le 1.2 ni la lecture du soir -- le plan repart du
     vendredi 18 (le 1.2 à 05:45, après ses cartes dues), tout lu le dimanche 27 vers 12:15 ; le jeudi 17 n'a plus de tema
     -- la valeur passe à 30 ; un relevé à 29 repart une fois : 2 tricies */
  const { ctx, fr, page } = await ouvrir('2026-12-02T06:00:00+01:00', Object.assign({}, ACTIF, RELEVE_JANVIER, {'batcave-gcal-nettoyage-janvier': {date:'2026-11-12', retires:124}, 'batcave-gcal-reconstruction': {date:'2026-12-01', programme:'2026-12-02', taches:TACHES, jours:54, du:'2026-12-02', au:'2027-01-24'}}));
  await page.clock.runFor(7000);
  await page.waitForTimeout(800);
  const sup = await appels(fr, 'delete_event');
  ok(!sup.some(a => /^ejbpepcf6nkjslupv8sitgsog8_/.test(a.input.eventId)), 'aucune suppression de la liste (' + sup.length + ' suppressions en tout)');
  const lus = (await appels(fr, 'list_events')).filter(a => a.input.orderBy !== 'startTime');
  ok(lus.length < 54, 'pas de seconde reconstruction : l\'envoi habituel seulement (' + lus.length + ' jours relus)');
  await ctx.close();
}
{
  /* Un relevé d'avant le champ « programme », mais déjà fait depuis le jour 1 (30 novembre : le mercredi 2 ; 26 novembre : le samedi 28 ; 23 novembre : le mardi 24) : il compte aussi. */
  const { ctx, fr, page } = await ouvrir('2026-12-02T06:00:00+01:00', Object.assign({}, ACTIF, RELEVE_JANVIER, {'batcave-gcal-nettoyage-janvier': {date:'2026-11-12', retires:124}, 'batcave-gcal-reconstruction': {date:'2026-12-01', taches:TACHES, jours:54, du:'2026-12-02', au:'2027-01-24'}}));
  await page.clock.runFor(7000);
  await page.waitForTimeout(800);
  const lus = (await appels(fr, 'list_events')).filter(a => a.input.orderBy !== 'startTime');
  ok(lus.length < 54, 'une reconstruction depuis le 2, sans le champ « programme », ne repart pas (' + lus.length + ' jours relus)');
  await ctx.close();
}

console.log('\n== 2 quinquies) 4 décembre, « on va commencer tout samedi » : SA reconstruction du 1er (taches: 2) repart une fois ==');
{
  /* Son relevé réel : faite le 1er décembre pour le jour 1 du mercredi 2 (54 jours, 230 mises à jour). Le jour 1 n'a pas
     bougé, mais la montée et le rattrapage repartent du samedi 5 : chaque consigne d'étude change jusqu'au 29. */
  const { ctx, fr, page } = await ouvrir('2026-12-04T10:00:00+01:00', Object.assign({}, ACTIF, RELEVE_JANVIER, {'batcave-gcal-nettoyage-janvier': {date:'2026-11-12', retires:124}, 'batcave-gcal-reconstruction': {date:'2026-12-01', quand:'2026-12-01T07:31:04.309Z', programme:'2026-12-02', taches:2, jours:54, du:'2026-12-02', au:'2027-01-24'}}));
  await page.clock.runFor(7000);
  await fr.waitForFunction(n => { try{ return (JSON.parse(localStorage.getItem('batcave-gcal-reconstruction')) || {}).taches === n; }catch(e){ return false; } }, TACHES, {timeout:90000}).catch(() => {});
  await page.waitForTimeout(500);
  const lus = (await appels(fr, 'list_events')).filter(a => a.input.orderBy !== 'startTime');
  ok(lus.length >= 52, 'elle repart une fois : chaque jour du vendredi 4 décembre au 24 janvier est relu (' + lus.length + ')');
  const rec = await local(fr, 'batcave-gcal-reconstruction');
  ok(rec && rec.taches === TACHES && rec.programme === '2026-12-02' && rec.du === '2026-12-04' && rec.au === '2027-01-24' && rec.jours === 52, 'le relevé le dit : ' + JSON.stringify(rec && {taches: rec.taches, du: rec.du, au: rec.au, jours: rec.jours}));
  ok(!(await appels(fr, 'delete_event')).some(a => /Brossage de dents du matin|Enlever les tapis/.test(JSON.stringify(a.input))), 'aucun rappel protégé n\'est retiré');
  await ctx.close();
}

console.log('\n== 2 sexies) 5 décembre, les accroches : une reconstruction faite le 4 (taches: 3) repart une fois ==');
{
  /* « Je veux que ça aille crescendo. Selon les règles d'accroche d'une habitude […] plusieurs paliers de temps » : la
     douche du matin, le déjeuner, l'écran coupé et la laverie disent la dose du jour (15 s d'eau froide, trois formules,
     2 min d'étirements, 5 pages). Leur description change jusqu'au 20 décembre, jours de cours compris : une Batcave
     ouverte le 4 (taches: 3) relit chaque jour une fois, du samedi 5 au 24 janvier (51 jours). */
  const { ctx, fr, page } = await ouvrir('2026-12-05T16:00:00+01:00', Object.assign({}, ACTIF, RELEVE_JANVIER, {'batcave-gcal-nettoyage-janvier': {date:'2026-11-12', retires:124}, 'batcave-gcal-reconstruction': {date:'2026-12-04', quand:'2026-12-04T09:00:00.000Z', programme:'2026-12-02', taches:3, jours:52, du:'2026-12-04', au:'2027-01-24'}}));
  await page.clock.runFor(7000);
  await fr.waitForFunction(n => { try{ return (JSON.parse(localStorage.getItem('batcave-gcal-reconstruction')) || {}).taches === n; }catch(e){ return false; } }, TACHES, {timeout:90000}).catch(() => {});
  await page.waitForTimeout(500);
  const lus = (await appels(fr, 'list_events')).filter(a => a.input.orderBy !== 'startTime');
  ok(lus.length >= 51, 'elle repart une fois : chaque jour du samedi 5 décembre au 24 janvier est relu (' + lus.length + ')');
  const rec = await local(fr, 'batcave-gcal-reconstruction');
  ok(rec && rec.taches === TACHES && rec.programme === '2026-12-02' && rec.du === '2026-12-05' && rec.au === '2027-01-24' && rec.jours === 51, 'le relevé le dit : ' + JSON.stringify(rec && {taches: rec.taches, du: rec.du, au: rec.au, jours: rec.jours}));
  ok(!(await appels(fr, 'delete_event')).some(a => /Brossage de dents du matin|Enlever les tapis/.test(JSON.stringify(a.input))), 'aucun rappel protégé n\'est retiré');
  await ctx.close();
}

console.log('\n== 2 septies) 8 décembre, « on commence tout demain » : une reconstruction faite le 5 (taches: 4) repart une fois ==');
{
  /* 8 décembre : la montée repart le mercredi 9 -- le jour 1 ne bouge pas (le relevé garde le même « programme »), mais le
     palier et le tema de chaque bloc d'étude changent jusqu'à la fin du plan, et le mercredi 9 a ses consignes datées.
     Une Batcave dont l'agenda a été reposé le 5 (taches: 4) relit chaque jour une fois, du mardi 8 décembre au
     24 janvier (48 jours). */
  const { ctx, fr, page } = await ouvrir('2026-12-08T21:00:00+01:00', Object.assign({}, ACTIF, RELEVE_JANVIER, {'batcave-gcal-nettoyage-janvier': {date:'2026-11-12', retires:124}, 'batcave-gcal-reconstruction': {date:'2026-12-05', quand:'2026-12-05T15:00:00.000Z', programme:'2026-12-02', taches:4, jours:51, du:'2026-12-05', au:'2027-01-24'}}));
  await page.clock.runFor(7000);
  await fr.waitForFunction(n => { try{ return (JSON.parse(localStorage.getItem('batcave-gcal-reconstruction')) || {}).taches === n; }catch(e){ return false; } }, TACHES, {timeout:90000}).catch(() => {});
  await page.waitForTimeout(500);
  const lus = (await appels(fr, 'list_events')).filter(a => a.input.orderBy !== 'startTime');
  ok(lus.length >= 48, 'elle repart une fois : chaque jour du mardi 8 décembre au 24 janvier est relu (' + lus.length + ')');
  const rec = await local(fr, 'batcave-gcal-reconstruction');
  ok(rec && rec.taches === TACHES && rec.programme === '2026-12-02' && rec.du === '2026-12-08' && rec.au === '2027-01-24' && rec.jours === 48, 'le relevé le dit : ' + JSON.stringify(rec && {taches: rec.taches, du: rec.du, au: rec.au, jours: rec.jours}));
  ok(!(await appels(fr, 'delete_event')).some(a => /Brossage de dents du matin|Enlever les tapis/.test(JSON.stringify(a.input))), 'aucun rappel protégé n\'est retiré');
  await ctx.close();
}

console.log('\n== 2 octies) 8 décembre, 23:45, « on abandonne l\'espagnol, je ferai ça au S2 » : une reconstruction faite le 8 (taches: 5) repart une fois ==');
{
  /* L'espagnol s'arrête le mardi 8 : du 9 décembre au S2, ses blocs vont à la boutique (Projets perso), et le programme de
     salle change (le haut trois fois, les jambes aux machines). Les consignes changent jusqu'au 24 janvier : une Batcave
     dont l'agenda a été reposé le 8 au soir (taches: 5) relit chaque jour une fois à son ouverture du mercredi 9, à 05:20,
     du 9 décembre au 24 janvier (47 jours). */
  const { ctx, fr, page } = await ouvrir('2026-12-09T05:20:00+01:00', Object.assign({}, ACTIF, RELEVE_JANVIER, {'batcave-gcal-nettoyage-janvier': {date:'2026-11-12', retires:124}, 'batcave-gcal-reconstruction': {date:'2026-12-08', quand:'2026-12-08T20:30:00.000Z', programme:'2026-12-02', taches:5, jours:48, du:'2026-12-08', au:'2027-01-24'}}));
  await page.clock.runFor(7000);
  await fr.waitForFunction(n => { try{ return (JSON.parse(localStorage.getItem('batcave-gcal-reconstruction')) || {}).taches === n; }catch(e){ return false; } }, TACHES, {timeout:90000}).catch(() => {});
  await page.waitForTimeout(500);
  const lus = (await appels(fr, 'list_events')).filter(a => a.input.orderBy !== 'startTime');
  ok(lus.length >= 47, 'elle repart une fois : chaque jour du mercredi 9 décembre au 24 janvier est relu (' + lus.length + ')');
  const rec = await local(fr, 'batcave-gcal-reconstruction');
  ok(rec && rec.taches === TACHES && rec.programme === '2026-12-02' && rec.du === '2026-12-09' && rec.au === '2027-01-24' && rec.jours === 47, 'le relevé le dit : ' + JSON.stringify(rec && {taches: rec.taches, du: rec.du, au: rec.au, jours: rec.jours}));
  ok(!(await appels(fr, 'delete_event')).some(a => /Brossage de dents du matin|Enlever les tapis/.test(JSON.stringify(a.input))), 'aucun rappel protégé n\'est retiré');
  await ctx.close();
}

console.log('\n== 2 nonies) 9 décembre, 00:35, le sprint et le Luxembourg : une reconstruction faite le 8 au soir (taches: 6) repart une fois ==');
{
  /* « je veux avoir fini avant [le 24] », « ok on fait les 4 », « je reviens le 31 décembre au matin » : l'étude en entier
     dès le 9, plus de JJB jusqu'au 3 janvier, le temps libre du soir au rattrapage jusqu'au 23, puis le Luxembourg du 24 au
     31. Une Batcave dont l'agenda a été reposé le 8 à 23:45 (taches: 6) relit chaque jour une fois à son ouverture du
     mercredi 9, à 05:20, du 9 décembre au 24 janvier (47 jours). */
  const { ctx, fr, page } = await ouvrir('2026-12-09T05:20:00+01:00', Object.assign({}, ACTIF, RELEVE_JANVIER, {'batcave-gcal-nettoyage-janvier': {date:'2026-11-12', retires:124}, 'batcave-gcal-reconstruction': {date:'2026-12-08', quand:'2026-12-08T22:45:00.000Z', programme:'2026-12-02', taches:6, jours:48, du:'2026-12-08', au:'2027-01-24'}}));
  await page.clock.runFor(7000);
  await fr.waitForFunction(n => { try{ return (JSON.parse(localStorage.getItem('batcave-gcal-reconstruction')) || {}).taches === n; }catch(e){ return false; } }, TACHES, {timeout:90000}).catch(() => {});
  await page.waitForTimeout(500);
  const lus = (await appels(fr, 'list_events')).filter(a => a.input.orderBy !== 'startTime');
  ok(lus.length >= 47, 'elle repart une fois : chaque jour du mercredi 9 décembre au 24 janvier est relu (' + lus.length + ')');
  const rec = await local(fr, 'batcave-gcal-reconstruction');
  ok(rec && rec.taches === TACHES && rec.programme === '2026-12-02' && rec.du === '2026-12-09' && rec.au === '2027-01-24' && rec.jours === 47, 'le relevé le dit : ' + JSON.stringify(rec && {taches: rec.taches, du: rec.du, au: rec.au, jours: rec.jours}));
  ok(!(await appels(fr, 'delete_event')).some(a => /Brossage de dents du matin|Enlever les tapis/.test(JSON.stringify(a.input))), 'aucun rappel protégé n\'est retiré');
  await ctx.close();
}

console.log('\n== 2 decies) 9 décembre, 05:30, malade : une reconstruction faite le 9 à 02:00 (taches: 7) repart une fois ==');
{
  /* 9 décembre, 05:30 : malade, « on commence tout jeudi » -- le mercredi 9 vide (repos), la montée et le rattrapage
     repartent du jeudi 10 (la salle à 07:00, les courses et le batch à 11:20). Une Batcave dont l'agenda a été reposé le
     9 à 02:00 (taches: 7) relit chaque jour une fois à son ouverture du 9, à 06:30, du 9 décembre au 24 janvier (47 jours).
     Le mercredi 9 n'a plus de grille, et son agenda est nettoyé quand même : ses « 🦇 » à venir partent (à 05:51,
     l'ancienne Batcave, restée ouverte, avait reposé l'ancien mercredi) ; un « 🦇 » déjà passé, un rappel protégé et ce
     qui n'a pas « 🦇 » restent, et rien n'y est posé. */
  const { ctx, fr, page } = await ouvrir('2026-12-09T06:30:00+01:00', Object.assign({}, ACTIF, RELEVE_JANVIER, {'batcave-gcal-nettoyage-janvier': {date:'2026-11-12', retires:124}, 'batcave-gcal-reconstruction': {date:'2026-12-09', quand:'2026-12-09T01:00:00.000Z', programme:'2026-12-02', taches:7, jours:47, du:'2026-12-09', au:'2027-01-24'}}));
  await fr.evaluate(() => { window.__gcalEvents.push(
    {id:'anki_20261209', recurringEventId:'anki', summary:'🦇 Anki matinal', start:{dateTime:'2026-12-09T05:30:00+01:00'}, end:{dateTime:'2026-12-09T05:50:00+01:00'}, status:'confirmed'},
    {id:'trajet_club', summary:'🦇 Trajet club', start:{dateTime:'2026-12-09T10:20:00+01:00'}, end:{dateTime:'2026-12-09T10:30:00+01:00'}, status:'confirmed'},
    {id:'pp1_20261209', recurringEventId:'pp1', summary:'🦇 Projets perso 1 · boutique', start:{dateTime:'2026-12-09T15:00:00+01:00'}, end:{dateTime:'2026-12-09T16:15:00+01:00'}, status:'confirmed'},
    {id:'tapis_20261209', recurringEventId:'tapis', summary:'🦇 Enlever les tapis', start:{dateTime:'2026-12-09T14:52:00+01:00'}, end:{dateTime:'2026-12-09T14:55:00+01:00'}, status:'confirmed'},
    {id:'centro', summary:'📞 Appelle le centro de salud', start:{dateTime:'2026-12-09T12:00:00+01:00'}, end:{dateTime:'2026-12-09T12:10:00+01:00'}, status:'confirmed'}); });
  await page.clock.runFor(7000);
  await fr.waitForFunction(n => { try{ return (JSON.parse(localStorage.getItem('batcave-gcal-reconstruction')) || {}).taches === n; }catch(e){ return false; } }, TACHES, {timeout:90000}).catch(() => {});
  await page.waitForTimeout(500);
  const lus = (await appels(fr, 'list_events')).filter(a => a.input.orderBy !== 'startTime');
  ok(lus.length >= 47, 'elle repart une fois : chaque jour du mercredi 9 décembre au 24 janvier est relu (' + lus.length + ')');
  const rec = await local(fr, 'batcave-gcal-reconstruction');
  ok(rec && rec.taches === TACHES && rec.programme === '2026-12-02' && rec.du === '2026-12-09' && rec.au === '2027-01-24' && rec.jours === 47, 'le relevé le dit : ' + JSON.stringify(rec && {taches: rec.taches, du: rec.du, au: rec.au, jours: rec.jours}));
  const sup = (await appels(fr, 'delete_event')).map(a => a.input.eventId);
  const ici = ['anki_20261209', 'trajet_club', 'pp1_20261209', 'tapis_20261209', 'centro'].filter(id => sup.includes(id));
  ok(sup.includes('trajet_club') && sup.includes('pp1_20261209'), 'le mercredi 9, malade : ses « 🦇 » à venir partent (' + ici.join(', ') + ')');
  ok(!sup.includes('anki_20261209') && !sup.includes('tapis_20261209') && !sup.includes('centro'), 'restent : le « 🦇 » déjà passé (Anki matinal, 05:30), le rappel protégé (Enlever les tapis) et « 📞 Appelle le centro de salud », sans « 🦇 »');
  ok(!(await appels(fr, 'create_event')).some(a => a.input.startTime.startsWith('2026-12-09')), 'rien n\'est posé le mercredi 9');
  await ctx.close();
}

console.log('\n== 2 undecies) 10 décembre, 13:38, le Skinoren en pause : une reconstruction faite le 9 (taches: 8) repart une fois ==');
{
  /* 10 décembre, « J'en ai marre d'être gluant. J'ai des boutons qui sortent. J'ai plein de boutons malgré le
     traitement » (son visage avait gonflé le 9 après le Skinoren) : le Skinoren en pause (skinorenEnPause) -- la
     description des douches change jusqu'au 24 janvier. Une Batcave dont l'agenda a été reposé le 9 à 06:30 (taches: 8)
     relit chaque jour une fois à son ouverture du 10, à 14:00, du 10 décembre au 24 janvier (46 jours), et les douches
     qu'elle pose disent « Pas de Skinoren ».
     26 décembre : il le reprend (SKINOREN_REPRISE) -- « Pas de Skinoren » jusqu'au vendredi 25 ; dès le samedi 26, le
     Skinoren le matin et le rétinol dans la douche du soir. */
  const { ctx, fr, page } = await ouvrir('2026-12-10T14:00:00+01:00', Object.assign({}, ACTIF, RELEVE_JANVIER, {'batcave-gcal-nettoyage-janvier': {date:'2026-11-12', retires:124}, 'batcave-gcal-reconstruction': {date:'2026-12-09', quand:'2026-12-09T05:30:00.000Z', programme:'2026-12-02', taches:8, jours:47, du:'2026-12-09', au:'2027-01-24'}}));
  await page.clock.runFor(7000);
  await fr.waitForFunction(n => { try{ return (JSON.parse(localStorage.getItem('batcave-gcal-reconstruction')) || {}).taches === n; }catch(e){ return false; } }, TACHES, {timeout:90000}).catch(() => {});
  await page.waitForTimeout(500);
  const lus = (await appels(fr, 'list_events')).filter(a => a.input.orderBy !== 'startTime');
  ok(lus.length >= 46, 'elle repart une fois : chaque jour du jeudi 10 décembre au 24 janvier est relu (' + lus.length + ')');
  const rec = await local(fr, 'batcave-gcal-reconstruction');
  ok(rec && rec.taches === TACHES && rec.programme === '2026-12-02' && rec.du === '2026-12-10' && rec.au === '2027-01-24' && rec.jours === 46, 'le relevé le dit : ' + JSON.stringify(rec && {taches: rec.taches, du: rec.du, au: rec.au, jours: rec.jours}));
  const douches = (await appels(fr, 'create_event')).filter(a => /Douche/.test(a.input.summary) && String(a.input.startTime) >= '2026-12-11');
  const enPause = douches.filter(a => String(a.input.startTime) < '2026-12-26'), reprises = douches.filter(a => String(a.input.startTime) >= '2026-12-26');
  ok(enPause.length >= 12 && enPause.every(a => /Pas de Skinoren/.test(a.input.description) && !/couche fine|le Skinoren, comme le matin/.test(a.input.description)), 'les douches posées du 11 au 25 décembre disent « Pas de Skinoren » (' + enPause.length + ' douches)');
  ok(reprises.length >= 30 && reprises.every(a => !/Pas de Skinoren/.test(a.input.description) && (/préparation/.test(a.input.summary) ? /Skinoren en couche fine/ : /rétinol sur peau sèche/).test(a.input.description)), 'du 26 décembre au 24 janvier : le Skinoren le matin, le rétinol le soir (' + reprises.length + ' douches)');
  await ctx.close();
}

console.log('\n== 2 duodecies) 11 décembre, 10:06, encore malade : une reconstruction faite le 10 (taches: 9) repart une fois ==');
{
  /* 11 décembre, « Tu penses j'ai le temps avant les examens de finir les cours. Si je commence demain. Parce que là je
     suis malade » : le vendredi 11 vide (repos), la montée et le rattrapage repartent du samedi 12 (fini le samedi 26, au
     Luxembourg). Une Batcave dont l'agenda a été reposé le 10 (taches: 9) relit chaque jour une fois à son ouverture du
     11, à 11:00, du 11 décembre au 24 janvier (45 jours). Le vendredi 11 n'a plus de grille : ses « 🦇 » à venir partent ;
     un « 🦇 » déjà commencé, un rappel protégé et ce qui n'a pas « 🦇 » restent, et rien n'y est posé. Le samedi 12 reçoit
     le nouveau plan : à 05:30, sa part de l'actividad 5 d'Antropología. */
  const { ctx, fr, page } = await ouvrir('2026-12-11T11:00:00+01:00', Object.assign({}, ACTIF, RELEVE_JANVIER, {'batcave-gcal-nettoyage-janvier': {date:'2026-11-12', retires:124}, 'batcave-gcal-reconstruction': {date:'2026-12-10', quand:'2026-12-10T13:00:00.000Z', programme:'2026-12-02', taches:9, jours:46, du:'2026-12-10', au:'2027-01-24'}}));
  await fr.evaluate(() => { window.__gcalEvents.push(
    {id:'avance_20261211', recurringEventId:'avance', summary:'🦇 Étudier en avance', start:{dateTime:'2026-12-11T08:20:00+01:00'}, end:{dateTime:'2026-12-11T10:20:00+01:00'}, status:'confirmed'},
    {id:'jumuah_20261211', recurringEventId:'jumuah', summary:'🦇 Jumu\'ah', start:{dateTime:'2026-12-11T12:20:00+01:00'}, end:{dateTime:'2026-12-11T13:00:00+01:00'}, status:'confirmed'},
    {id:'coucher_20261211', recurringEventId:'coucher', summary:'🦇 Coucher', start:{dateTime:'2026-12-11T21:35:00+01:00'}, end:{dateTime:'2026-12-11T21:40:00+01:00'}, status:'confirmed'},
    {id:'brossage_20261211', recurringEventId:'brossage', summary:'🦇 Brossage de dents après le déjeuner', start:{dateTime:'2026-12-11T13:15:00+01:00'}, end:{dateTime:'2026-12-11T13:20:00+01:00'}, status:'confirmed'},
    {id:'aulit', summary:'🛌 Au lit (malade : repos)', start:{dateTime:'2026-12-11T21:00:00+01:00'}, end:{dateTime:'2026-12-11T21:15:00+01:00'}, status:'confirmed'}); });
  await page.clock.runFor(7000);
  await fr.waitForFunction(n => { try{ return (JSON.parse(localStorage.getItem('batcave-gcal-reconstruction')) || {}).taches === n; }catch(e){ return false; } }, TACHES, {timeout:90000}).catch(() => {});
  await page.waitForTimeout(500);
  const lus = (await appels(fr, 'list_events')).filter(a => a.input.orderBy !== 'startTime');
  ok(lus.length >= 45, 'elle repart une fois : chaque jour du vendredi 11 décembre au 24 janvier est relu (' + lus.length + ')');
  const rec = await local(fr, 'batcave-gcal-reconstruction');
  ok(rec && rec.taches === TACHES && rec.programme === '2026-12-02' && rec.du === '2026-12-11' && rec.au === '2027-01-24' && rec.jours === 45, 'le relevé le dit : ' + JSON.stringify(rec && {taches: rec.taches, du: rec.du, au: rec.au, jours: rec.jours}));
  const sup = (await appels(fr, 'delete_event')).map(a => a.input.eventId);
  const ici = ['avance_20261211', 'jumuah_20261211', 'coucher_20261211', 'brossage_20261211', 'aulit'].filter(id => sup.includes(id));
  ok(sup.includes('jumuah_20261211') && sup.includes('coucher_20261211'), 'le vendredi 11, malade : ses « 🦇 » à venir partent (' + ici.join(', ') + ')');
  ok(!sup.includes('avance_20261211') && !sup.includes('brossage_20261211') && !sup.includes('aulit'), 'restent : le « 🦇 » déjà commencé (Étudier en avance, 08:20), le rappel protégé (le brossage d\'après le déjeuner) et « 🛌 Au lit », sans « 🦇 »');
  const crees = await appels(fr, 'create_event');
  ok(!crees.some(a => String(a.input.startTime).startsWith('2026-12-11')), 'rien n\'est posé le vendredi 11');
  /* 13 décembre, 03:46 : le rattrapage repart du dimanche 13 -- l'actividad 5 y passe, à 05:30 (le samedi 12 n'a plus de tema).
     13 décembre, 04:21 : l'actividad 5 est déjà faite -- le dimanche 13 commence par Anatomía 7, à 05:30.
     13 décembre, au matin : la nuit blanche, puis la sieste -- réveil 07:30, Anatomía 7 à 08:00.
     13 décembre, 22:30 : levé à 15:45, « on commence tout demain » -- le dimanche 13 réel (le ménage, le batch, la lecture
     papier à 22:00), sans tema ; Anatomía 7 passe au lundi 14, à 05:30, « jour 1 sur 12 ».
     14 décembre, 08:20 : couché à 02:00 -- le lundi 14 commence à 08:30 (REVEILS_DATES) : Anatomía 7 passe dans
     l'« Anki 2 » de 08:30, « jour 1 sur 12 », et rien n'est posé ce jour-là avant 08:00.
     14 décembre, vers 09:05 : sa sieste de 09:00 à 10:15 -- le plan commence à 10:20 : Anatomía 7 dans le « Lire » de
     10:20, « jour 1 sur 12 ».
     14 décembre, 10:07 : il part de zéro, Anatomía dans l'ordre ; Documentación au plan -- Anatomía 1.1 dans le « Lire »
     de 10:20, « jour 1 sur 14 ».
     14 décembre, vers 18:05 (« ajd j'ai reussi a rien faire je suis ko », après une nuit blanche) : le lundi 14 sort du
     plan -- son Lire de 10:20 n'a plus de tema ; « jour 1 sur 14 » le mardi 15, Anatomía 1.1 à 05:30.
     15 décembre, 05:55 (« je suis éteint », rendormi jusqu'à 07:25) : Anatomía 1.1 à 08:15, dans l'« Approfondir » ; rien
     n'est posé ce jour-là avant 07:25.
     15 décembre, 12:18 (« je viens de me lever ») : Anatomía 1.1 à 13:00, dans le « Lire » ; rien n'est posé ce jour-là
     avant 12:20.
     15 décembre, 13:03 (« J'ai de la fièvre ») : le mardi 15 malade, rien n'y est posé ; Anatomía 1.1 le mercredi 16 à
     05:30, dans l'« Anki matinal », « jour 1 sur 11 ».
     15 décembre, 14:20 (« dans le détail », plus de boutique avant les examens) : 1 h 30 par tema -- toujours Anatomía 1.1
     le mercredi 16 à 05:30, « jour 1 sur 15 ».
     15 décembre, 15:41 (dans l'ordre des examens) : « jour 1 sur 13 » ; 16:59 (40 cartes, 1 h 45 par tema, Biología
     jusqu'au jeudi 31) : « jour 1 sur 16 ».
     16 décembre, 15:40 (le rythme réel) : le mercredi 16 est passé, écrit à la main dans son agenda (le 1.1, le 1.2, la
     première moitié du 2.1) -- plus de tema ; le rattrapage part du jeudi 17, « jour 1 sur 11 », Anatomía 2.1 II à 05:30.
     17 décembre, 13:29 (« hier j'ai dormi à 22 h et je viens juste de me réveiller ») : le jeudi 17 commence à 13:00 --
     « jour 1 sur 11 » dans le « Réexpliquer » de 13:00, Anatomía 1.2. */
  const s12 = crees.filter(a => String(a.input.startTime).startsWith('2026-12-13'));
  const l14 = crees.find(a => String(a.input.startTime).startsWith('2026-12-14T10:20'));
  const m16 = crees.find(a => String(a.input.startTime).startsWith('2026-12-16T05:30') && /Anki matinal/.test(a.input.summary || '')), j17 = crees.find(a => String(a.input.startTime).startsWith('2026-12-18T05:30'));
  ok(s12.some(a => /Ménage/.test(a.input.summary || '')) && !s12.some(a => /📚|Rattrapage, jour/.test(a.input.description || '')) && l14 && /Lire/.test(l14.input.summary || '') && !/📚|Rattrapage, jour/.test(l14.input.description || '') && m16 && !/📚|Rattrapage, jour/.test(m16.input.description || '') && j17 && /📚 Anatomía 1\.2 — Rattrapage, jour 1 sur 10/.test(j17.input.description || '') && !crees.some(a => /^2026-12-14T0[0-7]:/.test(String(a.input.startTime))) && !crees.some(a => String(a.input.startTime).startsWith('2026-12-15')), 'le dimanche 13 réel, le ménage et pas de tema (' + s12.length + ' blocs posés ce jour-là) ; le lundi 14, 10:20 (Lire, après sa sieste) : pas de tema, rien avant 08:00 ; le mardi 15, malade : rien ; le mercredi 16, 05:30 (Anki matinal) : plus de tema ; le vendredi 18, 05:30 : Anatomía 1.2, « jour 1 sur 10 »');
  await ctx.close();
}

console.log('\n== 2 terdecies) 13 décembre, 03:46, rien de fait le samedi 12 : une reconstruction faite le 11 (taches: 10) repart une fois ==');
{
  /* 13 décembre, 03:46, « Frérot j'ai 72 cours a rattraper, cest quoi le plan la??? » : rien de fait le samedi 12 (son
     Notion : les 26 temas d'Anatomía « PAS FAIT ») -- le rattrapage repart du dimanche 13, sa fin reste le samedi 26. Une
     Batcave dont l'agenda a été reposé le 11 (taches: 10) relit chaque jour une fois à son ouverture du 13, à 04:00, du
     13 décembre au 24 janvier (43 jours). Le dimanche 13 reçoit le nouveau plan : à 05:30, « jour 1 sur 14 », sa part de
     l'actividad 5 d'Antropología ; rien n'est posé le samedi 12, passé.
     13 décembre, au matin : réveil 07:30, l'étude à 08:00 ; 07:20, B (1 h 15 par tema, 20 cartes) : les 70 temas finis
     le jeudi 24 à 08:50 -- « jour 1 sur 12 ». */
  const { ctx, fr, page } = await ouvrir('2026-12-13T04:00:00+01:00', Object.assign({}, ACTIF, RELEVE_JANVIER, {'batcave-gcal-nettoyage-janvier': {date:'2026-11-12', retires:124}, 'batcave-gcal-reconstruction': {date:'2026-12-11', quand:'2026-12-11T09:00:00.000Z', programme:'2026-12-02', taches:10, jours:45, du:'2026-12-11', au:'2027-01-24'}}));
  await page.clock.runFor(7000);
  await fr.waitForFunction(n => { try{ return (JSON.parse(localStorage.getItem('batcave-gcal-reconstruction')) || {}).taches === n; }catch(e){ return false; } }, TACHES, {timeout:90000}).catch(() => {});
  await page.waitForTimeout(500);
  const lus = (await appels(fr, 'list_events')).filter(a => a.input.orderBy !== 'startTime');
  ok(lus.length >= 43, 'elle repart une fois : chaque jour du dimanche 13 décembre au 24 janvier est relu (' + lus.length + ')');
  const rec = await local(fr, 'batcave-gcal-reconstruction');
  ok(rec && rec.taches === TACHES && rec.programme === '2026-12-02' && rec.du === '2026-12-13' && rec.au === '2027-01-24' && rec.jours === 43, 'le relevé le dit : ' + JSON.stringify(rec && {taches: rec.taches, du: rec.du, au: rec.au, jours: rec.jours}));
  const crees = await appels(fr, 'create_event');
  ok(!crees.some(a => String(a.input.startTime).startsWith('2026-12-12')), 'rien n\'est posé le samedi 12, passé');
  const s13 = crees.filter(a => String(a.input.startTime).startsWith('2026-12-13'));
  /* 13 décembre, 04:21 : l'actividad 5 est déjà faite -- le dimanche 13 commence par Anatomía 7, à 05:30.
     13 décembre, au matin : à 08:00 (réveil 07:30) ; 07:20, B : « jour 1 sur 12 ».
     13 décembre, 22:30 : levé à 15:45 -- le dimanche 13 réel, sans tema ; « jour 1 sur 12 » le lundi 14, Anatomía 7 à 05:30.
     14 décembre, 08:20 : couché à 02:00 -- le lundi 14 commence à 08:30 (REVEILS_DATES) : « jour 1 sur 12 » dans
     l'« Anki 2 » de 08:30, Anatomía 7.
     14 décembre, vers 09:05 : sa sieste de 09:00 à 10:15 -- « jour 1 sur 12 » dans le « Lire » de 10:20, Anatomía 7.
     14 décembre, 10:07 : Anatomía dans l'ordre, Documentación au plan -- « jour 1 sur 14 », Anatomía 1.1.
     14 décembre, vers 18:05 (nuit blanche, « je suis ko ») : le lundi 14 sort du plan -- « jour 1 sur 14 » le mardi 15,
     Anatomía 1.1 à 05:30 ; le Lire de 10:20 du lundi n'a plus de tema.
     15 décembre, 05:55 (« je suis éteint », rendormi jusqu'à 07:25) : « jour 1 sur 14 » dans l'« Approfondir » de 08:15.
     15 décembre, 12:18 (« je viens de me lever ») : « jour 1 sur 14 » dans le « Lire » de 13:00.
     15 décembre, 13:03 (« J'ai de la fièvre ») : le mardi 15 malade -- « jour 1 sur 11 » dans l'« Anki matinal » du
     mercredi 16, à 05:30, Anatomía 1.1.
     15 décembre, 14:20 (« dans le détail », plus de boutique avant les examens) : « jour 1 sur 15 » dans l'« Anki
     matinal » du mercredi 16, à 05:30, Anatomía 1.1.
     15 décembre, 15:41 : « jour 1 sur 13 » ; 16:59 (40 cartes, 1 h 45 par tema) : « jour 1 sur 16 ».
     16 décembre, 15:40 (le rythme réel) : le mercredi 16, plus de tema ; « jour 1 sur 11 » le jeudi 17 à 05:30, Anatomía
     2.1 II.
     17 décembre, 13:29 (« hier j'ai dormi à 22 h et je viens juste de me réveiller ») : le jeudi 17 commence à 13:00 --
     « jour 1 sur 11 » dans le « Réexpliquer » de 13:00, Anatomía 1.2. */
  const l14 = crees.find(a => String(a.input.startTime).startsWith('2026-12-14T10:20'));
  const m16 = crees.find(a => String(a.input.startTime).startsWith('2026-12-16T05:30') && /Anki matinal/.test(a.input.summary || '')), j17 = crees.find(a => String(a.input.startTime).startsWith('2026-12-18T05:30'));
  ok(s13.some(a => /Ménage/.test(a.input.summary || '')) && !s13.some(a => /📚|Rattrapage, jour/.test(a.input.description || '')) && l14 && /Lire/.test(l14.input.summary || '') && !/📚|Rattrapage, jour/.test(l14.input.description || '') && m16 && !/📚|Rattrapage, jour/.test(m16.input.description || '') && j17 && /📚 Anatomía 1\.2 — Rattrapage, jour 1 sur 10/.test(j17.input.description || '') && !crees.some(a => String(a.input.startTime).startsWith('2026-12-15')), 'le dimanche 13 réel, le ménage et pas de tema (' + s13.length + ' blocs posés ce jour-là) ; le lundi 14, 10:20 (Lire) : pas de tema ; le mardi 15, malade : rien ; le mercredi 16, 05:30 : plus de tema ; le vendredi 18, 05:30 : « jour 1 sur 10 », Anatomía 1.2');
  await ctx.close();
}

console.log('\n== 2 quaterdecies) 13 décembre, 05:10 : une reconstruction faite le 13 à 04:30 (taches: 13) repart une fois ; la salle en pause ==');
{
  /* 13 décembre, 04:43, « minimum 10h par jour » : les journées de 10 h jusqu'au 20 janvier, la salle en pause (son créneau
     devient de l'étude à 07:20) ; 05:25 : la révision donne une matière à chaque bloc. Une Batcave dont l'agenda a été reposé
     le 13 à 04:30 (taches: 13) relit chaque jour une fois à son ouverture du 13, à 06:00, du 13 décembre au 24 janvier
     (43 jours). Le « 🦇 Sport » et le « 🦇 Trajet salle » du lundi 14, posés avant, partent ; le lundi 14 reçoit Anki 2 à 07:20.
     14 décembre, 08:20 : couché à 02:00 -- le lundi 14 commence à 08:30 (REVEILS_DATES) : son Anki 2 y passe, et rien
     n'est posé ce matin-là avant 08:00 (ni la salle, ni Anki 1). */
  const { ctx, fr, page } = await ouvrir('2026-12-13T06:00:00+01:00', Object.assign({}, ACTIF, RELEVE_JANVIER, {'batcave-gcal-nettoyage-janvier': {date:'2026-11-12', retires:124}, 'batcave-gcal-reconstruction': {date:'2026-12-13', quand:'2026-12-13T03:30:00.000Z', programme:'2026-12-02', taches:13, jours:43, du:'2026-12-13', au:'2027-01-24'}}));
  await fr.evaluate(() => { window.__gcalEvents.push(
    {id:'trajetsalle_20261214', recurringEventId:'trajetsalle', summary:'🦇 Trajet salle', start:{dateTime:'2026-12-14T06:40:00+01:00'}, end:{dateTime:'2026-12-14T07:00:00+01:00'}, status:'confirmed'},
    {id:'sport_20261214', recurringEventId:'sport', summary:'🦇 Sport', start:{dateTime:'2026-12-14T07:00:00+01:00'}, end:{dateTime:'2026-12-14T07:55:00+01:00'}, status:'confirmed'}); });
  await page.clock.runFor(7000);
  await fr.waitForFunction(n => { try{ return (JSON.parse(localStorage.getItem('batcave-gcal-reconstruction')) || {}).taches === n; }catch(e){ return false; } }, TACHES, {timeout:90000}).catch(() => {});
  await page.waitForTimeout(500);
  const lus = (await appels(fr, 'list_events')).filter(a => a.input.orderBy !== 'startTime');
  ok(lus.length >= 43, 'elle repart une fois : chaque jour du dimanche 13 décembre au 24 janvier est relu (' + lus.length + ')');
  const rec = await local(fr, 'batcave-gcal-reconstruction');
  ok(rec && rec.taches === TACHES && rec.programme === '2026-12-02' && rec.du === '2026-12-13' && rec.au === '2027-01-24' && rec.jours === 43, 'le relevé le dit : ' + JSON.stringify(rec && {taches: rec.taches, du: rec.du, au: rec.au, jours: rec.jours}));
  const sup = (await appels(fr, 'delete_event')).map(a => a.input.eventId);
  ok(sup.includes('sport_20261214') && sup.includes('trajetsalle_20261214'), 'la salle en pause : le Sport et le trajet du lundi 14 partent');
  const crees = await appels(fr, 'create_event');
  ok(!crees.some(a => /Sport|Trajet salle/.test(a.input.summary || '') && String(a.input.startTime) < '2027-01-21'), 'rien de la salle n\'est posé avant le jeudi 21 janvier');
  ok(crees.some(a => String(a.input.startTime).startsWith('2026-12-14T08:30') && /Anki 2/.test(a.input.summary || '')) && !crees.some(a => /^2026-12-14T0[0-7]:/.test(String(a.input.startTime))), 'le lundi 14 : Anki 2 à 08:30 (couché à 02:00), rien avant 08:00 -- ni la salle, ni Anki 1');
  await ctx.close();
}

console.log('\n== 2 quindecies) 13 décembre, 08:30 : une reconstruction faite le 13 à 06:00 (taches: 14) repart une fois ; le tram et le papier comptent ==');
{
  /* 13 décembre, 07:45, « je veux 10 h de révision chaque jour frère c'est pas compliqué » : les jours de cours, Anki dans le
     tram (aller et retour) et la relecture papier de 21:00 comptent dans l'étude du jour ; le vendredi, l'Anki du midi
     (12:50, avant la mosquée). Une Batcave dont l'agenda a été reposé le 13 à 06:00 (taches: 14) relit chaque jour une fois
     à son ouverture du 13, à 08:30, du 13 décembre au 24 janvier (43 jours). Le lundi 14, le trajet de 17:00 et celui de
     19:30 disent « Dans le tram : Anki » ; le dimanche 13, le bloc de 21:00 dit « Trente minutes sur papier » ; le
     vendredi 18 reçoit l'Anki du midi à 12:50.
     13 décembre, 22:30 : le dimanche 13 réel (levé à 15:45) -- sa lecture papier passe à 22:00 ; celle de 21:00 se lit le
     lundi 14, jour de cours.
     14 décembre, vers 18:05 (nuit blanche, « je suis ko ») : le soir du lundi 14 n'a plus ni Anki au retour ni papier --
     le tram et le papier se lisent le mardi 15 (aller 15:00, retour 17:30, papier 21:00).
     15 décembre, 13:03 (« J'ai de la fièvre ») : le mardi 15 malade, sans grille -- le tram et le papier se lisent le
     mercredi 16 (aller 15:00, retour 19:30, papier 21:00). */
  const { ctx, fr, page } = await ouvrir('2026-12-13T08:30:00+01:00', Object.assign({}, ACTIF, RELEVE_JANVIER, {'batcave-gcal-nettoyage-janvier': {date:'2026-11-12', retires:124}, 'batcave-gcal-reconstruction': {date:'2026-12-13', quand:'2026-12-13T05:00:00.000Z', programme:'2026-12-02', taches:14, jours:43, du:'2026-12-13', au:'2027-01-24'}}));
  await page.clock.runFor(7000);
  await fr.waitForFunction(n => { try{ return (JSON.parse(localStorage.getItem('batcave-gcal-reconstruction')) || {}).taches === n; }catch(e){ return false; } }, TACHES, {timeout:90000}).catch(() => {});
  await page.waitForTimeout(500);
  const lus = (await appels(fr, 'list_events')).filter(a => a.input.orderBy !== 'startTime');
  ok(lus.length >= 43, 'elle repart une fois : chaque jour du dimanche 13 décembre au 24 janvier est relu (' + lus.length + ')');
  const rec = await local(fr, 'batcave-gcal-reconstruction');
  ok(rec && rec.taches === TACHES && rec.programme === '2026-12-02' && rec.du === '2026-12-13' && rec.au === '2027-01-24' && rec.jours === 43, 'le relevé le dit : ' + JSON.stringify(rec && {taches: rec.taches, du: rec.du, au: rec.au, jours: rec.jours}));
  const crees = await appels(fr, 'create_event');
  const a = h => crees.find(x => String(x.input.startTime).startsWith(h));
  const aller = a('2026-12-16T15:00'), retour = a('2026-12-16T19:30'), papier = a('2026-12-13T22:00'), papier16 = a('2026-12-16T21:00'), midi = a('2026-12-18T12:50');
  ok(aller && /Dans le tram : Anki/.test(aller.input.description || '') && retour && /Dans le tram : Anki/.test(retour.input.description || ''), 'le mercredi 16, le trajet de 15:00 et celui de 19:30 : « Dans le tram : Anki » (' + [aller, retour].map(x => x ? x.input.summary : '-').join(' · ') + ')');
  ok(papier && /Trente minutes sur papier, qui comptent dans ton étude du jour/.test(papier.input.description || '') && papier16 && /Trente minutes sur papier, qui comptent dans ton étude du jour/.test(papier16.input.description || ''), 'le dimanche 13 à 22:00 et le mercredi 16 à 21:00 : « Trente minutes sur papier » (' + [papier, papier16].map(x => x ? x.input.summary : '-').join(' · ') + ')');
  ok(midi && /Anki du midi/.test(midi.input.summary || ''), 'le vendredi 18, 12:50 : l\'Anki du midi (' + (midi ? midi.input.summary : '-') + ')');
  await ctx.close();
}

console.log('\n== 2 sexdecies) 14 décembre, 05:30 : une reconstruction faite le 13 à 16:30 (taches: 15) repart une fois ; le rattrapage repart avec Anatomía 7 ==');
{
  /* 13 décembre, 22:30 : levé à 15:45, « on commence tout demain » -- le dimanche 13 réel (ménage et batch), le rattrapage
     du lundi 14 au vendredi 25 (les 70 finis vers midi, au Luxembourg). Une Batcave dont l'agenda a été reposé le 13 à
     16:30 (taches: 15) relit chaque jour une fois à son ouverture du lundi 14, à 05:30, du 14 décembre au 24 janvier
     (42 jours) : rien n'est posé avant le lundi ; le lundi 05:30 porte Anatomía 7 (jour 1 sur 12), 07:20 la fin
     d'Anatomía 7 et Anatomía 8 ; le mardi 15, 07:20, Approfondir ; le jeudi 24 est le jour 11, le vendredi 25 le jour 12,
     le samedi 26 n'a plus de rattrapage.
     14 décembre, 08:20 (couché à 02:00, « je commence a reviser à 8h30 ») : le lundi 14 commence à 08:00 (REVEILS_DATES) --
     ouverte à 05:30, elle ne pose rien avant 08:00 : 08:30, la fin d'Anki 2, porte Anatomía 7 (jour 1 sur 12, 6 temas) ;
     09:00, la fin d'Anatomía 7 puis Anatomía 8 ; le mardi 15, 07:20, Biología 1 puis Antropología 1 ; le jeudi 24 (jour 11)
     finit 3 temas, le vendredi 25 (jour 12) les 6 derniers.
     14 décembre, vers 09:05 (sa sieste de 09:00 à 10:15) : 08:30, l'Anki 2, garde sa consigne ordinaire (il téléchargeait
     ses cours) ; 09:00 est sa sieste ; 10:20 (Lire) porte Anatomía 7 (jour 1 sur 12, 4 temas) ; le mardi 15, 07:20, la fin
     d'Anatomía 1.1 puis Epidemiología 1 ; le vendredi 25 (jour 12) finit les 7 derniers.
     14 décembre, 10:01 et 10:07 (Documentación au plan ; Anatomía dans l'ordre, dès 1.1) : 10:20 (Lire) porte Anatomía 1.1
     (jour 1 sur 14, 4 temas) ; le mardi 15, 07:20, la fin d'Epidemiología 2 puis Biología 2 ; le jeudi 24 (jour 11) finit
     3 temas, le vendredi 25 (jour 12) 7, le samedi 26 (jour 13) 6, le dimanche 27 (jour 14) les 5 derniers.
     14 décembre, vers 18:05 (nuit blanche, « ajd j'ai reussi a rien faire je suis ko ») : le lundi 14 sort du plan -- son
     Lire de 10:20 n'a plus de tema ; le mardi 15, 05:30, Anatomía 1.1 (jour 1 sur 14, 6 temas), 07:20 la fin d'Anatomía 1.1
     puis Epidemiología 1 ; le jeudi 24 est le jour 10 (3 temas), le vendredi 25 le jour 11 (7), le samedi 26 le jour 12 (6),
     le dimanche 27 le jour 13 (6), le lundi 28 le jour 14 (les 3 derniers) ; le mardi 29 n'a plus de rattrapage.
     15 décembre, 05:55 (« je suis éteint », rendormi jusqu'à 07:25) : le mardi 15 commence à 08:15 -- l'« Approfondir » de
     08:15 porte Anatomía 1.1 (jour 1 sur 14, 5 temas), l'« Anki 2 » de 09:00 la fin d'Anatomía 1.1 puis Epidemiología 1 ;
     le lundi 28, le jour 14, finit les 4 derniers.
     15 décembre, 12:18 (« je viens de me lever ») : le mardi 15 commence à 12:20 -- le « Lire » de 13:00 porte Anatomía
     1.1 (jour 1 sur 14, 1 tema), le « Réexpliquer » de 14:00 la fin d'Anatomía 1.1 puis Epidemiología 1 ; le jeudi 24 (jour
     10) finit 4 temas, le vendredi 25 (jour 11) 6, le samedi 26 (jour 12) 7, le dimanche 27 (jour 13) 6, le lundi 28 (jour
     14) les 6 derniers.
     15 décembre, 13:03 (« J'ai de la fièvre ») : le mardi 15 malade, sans grille -- le mercredi 16, l'« Anki matinal » de
     05:30 porte Anatomía 1.1 (jour 1 sur 11, 8 temas), l'« Anki 1 » de 07:20 Epidemiología 1 ; le jeudi 24 (jour 9) finit
     5 temas, le vendredi 25 (jour 10) 8, le samedi 26 (jour 11) les 3 derniers ; le dimanche 27 n'a plus de rattrapage.
     15 décembre, 14:20 (« dans le détail », plus de boutique avant les examens) : 1 h 30 par tema -- le mercredi 16,
     l'« Anki matinal » de 05:30 porte Anatomía 1.1 (jour 1 sur 15, 5 temas), l'« Anki 1 » de 07:20 la fin d'Anatomía 1.1
     puis Epidemiología 1 ; le jeudi 24 (jour 9) finit 3 temas, le vendredi 25 (jour 10) 5, le mercredi 30 (jour 15) les 7
     derniers ; le jeudi 31 n'a plus de rattrapage.
     16 décembre, 15:40 (le rythme réel : une minute par diapo, les cartes prêtes, tout en décembre) : le mercredi 16, écrit
     à la main, n'a plus de tema -- le jeudi 17, l'« Anki 1 » de 05:30 ouvre le jour 1 sur 11 (Anatomía 2.1 II, 11 temas,
     8 h 55), le « Lire » de 07:20 porte Anatomía 2.2 puis 2.3 ; le jeudi 24 (jour 8) finit 1 tema avant l'avion, le
     vendredi 25 (jour 9) 7, le dimanche 27 (jour 11) le dernier, Antropología 10 ; le lundi 28, en famille. */
  const { ctx, fr, page } = await ouvrir('2026-12-14T05:30:00+01:00', Object.assign({}, ACTIF, RELEVE_JANVIER, {'batcave-gcal-nettoyage-janvier': {date:'2026-11-12', retires:124}, 'batcave-gcal-reconstruction': {date:'2026-12-13', quand:'2026-12-13T15:30:00.000Z', programme:'2026-12-02', taches:15, jours:43, du:'2026-12-13', au:'2027-01-24'}}));
  await page.clock.runFor(7000);
  await fr.waitForFunction(n => { try{ return (JSON.parse(localStorage.getItem('batcave-gcal-reconstruction')) || {}).taches === n; }catch(e){ return false; } }, TACHES, {timeout:90000}).catch(() => {});
  await page.waitForTimeout(500);
  const lus = (await appels(fr, 'list_events')).filter(a => a.input.orderBy !== 'startTime');
  ok(lus.length >= 42, 'elle repart une fois : chaque jour du lundi 14 décembre au 24 janvier est relu (' + lus.length + ')');
  const rec = await local(fr, 'batcave-gcal-reconstruction');
  ok(rec && rec.taches === TACHES && rec.programme === '2026-12-02' && rec.du === '2026-12-14' && rec.au === '2027-01-24' && rec.jours === 42, 'le relevé le dit : ' + JSON.stringify(rec && {taches: rec.taches, du: rec.du, au: rec.au, jours: rec.jours}));
  const crees = await appels(fr, 'create_event');
  /* 42 jours, plus de 22 blocs par jour : 42 × 22 = 924
     15 décembre, 05:55 : le mardi 15 perd son « Anki 1 » de 05:30 -- 924 posés : le plancher passe à 920 (presque 22 blocs
     par jour)
     15 décembre, 12:18 : le mardi 15 commence à 12:20 (six blocs de moins) -- 918 posés : le plancher passe à 915
     15 décembre, 13:03 : le mardi 15 malade, sans grille -- 903 posés : le plancher passe à 900
     15 décembre, 14:20 : plus de bloc de projet avant les examens, fondus dans l'étude voisine -- 897 posés : le plancher
     passe à 895
     16 décembre, 15:40 : le lundi 28 et le mardi 29 en famille, sans étude (13 blocs de moins) -- 884 posés : le plancher
     passe à 880 */
  ok(crees.length > 880 && crees.every(a => a.input.startTime >= '2026-12-14T08:00'), 'rien avant le lundi 14 à 08:00, tout le reste posé (' + crees.length + ' événements)');
  const a = h => crees.find(x => String(x.input.startTime).startsWith(h));
  const d = x => x ? String(x.input.description || '') : '';
  const l0830 = a('2026-12-14T08:30'), l0900 = a('2026-12-14T09:00'), l1020 = a('2026-12-14T10:20'), m0530 = a('2026-12-16T05:30'), m0720 = a('2026-12-16T07:20'), j1300 = a('2026-12-18T05:30'), j2025 = a('2026-12-18T07:20');
  const j24 = a('2026-12-24T05:30'), v25 = a('2026-12-25T05:30'), l28 = a('2026-12-28T05:30');
  ok(l0830 && /Anki 2/.test(l0830.input.summary || '') && !/Rattrapage, jour|Anatomía 7/.test(d(l0830)), 'le lundi 14, 08:30 : Anki 2, sa consigne ordinaire -- le plan ne le compte pas (' + d(l0830).slice(0, 90) + ')');
  ok(l0900 && /😴 Micro-sieste/.test(l0900.input.summary || '') && /réveil à 10:15/.test(d(l0900)) && /À 10:20 : Anatomía 1\.1\./.test(d(l0900)), 'le lundi 14, 09:00 : sa sieste, réveil à 10:15 (' + d(l0900).slice(0, 90) + ')');
  ok(l1020 && /Lire/.test(l1020.input.summary || '') && !/📚|Rattrapage, jour/.test(d(l1020)), 'le lundi 14, 10:20 : Lire, sans tema -- le lundi 14 sort du plan (' + d(l1020).slice(0, 90) + ')');
  /* 17 décembre, 13:29 (« hier j'ai dormi à 22 h et je viens juste de me réveiller ») et 13:55 (« J'ai annulé mon voyage au
     Luxembourg, hein, du coup. Je reste à Alicante. Donc le 28 et le 29, je révise ») : le jeudi 17 commence à 13:00, rien
     avant ; « jour 1 sur 11 » dans le « Réexpliquer » de 13:00 (Anatomía 1.2, 4 temas, 4 h 50), puis le « Lire » de 20:25 à
     22:25 (2.1 I, 2.1 II, 2.2, une minute par diapo) ; le jeudi 24, plus d'avion : 8 temas ; le lundi 28, à Alicante, un
     « Anki 1 » ordinaire, sans tema -- tout est lu le dimanche 27. */
  ok(m0530 && /Anki matinal/.test(m0530.input.summary || '') && !/📚|Rattrapage, jour/.test(d(m0530)) && !crees.some(x => /^2026-12-17T(0\d|1[0-2]):/.test(String(x.input.startTime))) && j1300 && /Anki 2/.test(j1300.input.summary || '') && /📚 Anatomía 1\.2 — Rattrapage, jour 1 sur 10 : 8 temas finis aujourd’hui, 7 h 35 au minuteur/.test(d(j1300)) && /Antropología jusqu’au dimanche 27\. Hier, seul le 1\.1 était fait/.test(d(j1300)) && /Hier, seul le 1\.1 était fait : après tes cartes dues dans Anki, le 1\.2, le 2\.1 et le 2\.2 ouvrent ta journée/.test(d(j1300)) && /05:45 → 06:30 : Anatomía 1\.2 · Homeostasis II \(53 diapos\)/.test(d(j1300)) && !crees.some(x => String(x.input.startTime).startsWith('2026-12-15')), 'le mardi 15, malade : rien ; le mercredi 16, 05:30 : plus de tema (écrit à la main) ; le jeudi 17, rien avant 13:00 ; le vendredi 18, 05:30 : ses cartes dues, puis Anatomía 1.2, jour 1 sur 10, 8 temas (' + d(j1300).slice(0, 90) + ')');
  ok(m0720 && /Anki 1/.test(m0720.input.summary || '') && !/📚|Rattrapage, jour/.test(d(m0720)) && j2025 && /Anki 1/.test(j2025.input.summary || '') && String(j2025.input.endTime).startsWith('2026-12-18T08:20') && /📚 Anatomía 1\.2 \(fin\) · Anatomía 2\.1 I — 07:20 → 07:28 : la fin d’Anatomía 1\.2\. 07:28 → 08:11 : Anatomía 2\.1 I · Fisiología de la sangre I \(43 diapos\)/.test(d(j2025)), 'le mercredi 16, 07:20 : Anki 1, sans tema ; le vendredi 18, 07:20 → 08:20 : Anki 1, la fin du 1.2 puis Anatomía 2.1 I -- une minute par diapo (43 diapos) (' + (j2025 ? j2025.input.summary : '-') + ')');
  const j31 = a('2026-12-31T10:00'), d27 = a('2026-12-27T05:30'), ve01 = crees.filter(x => String(x.input.startTime).startsWith('2027-01-01'));
  ok(j24 && /jour 7 sur 10 : 8 temas finis aujourd’hui, 11 h 15 au minuteur/.test(d(j24)) && v25 && /Anki 2/.test(v25.input.summary || '') && /jour 8 sur 10 : 5 temas/.test(d(v25)) && d27 && /jour 10 sur 10 : 3 temas finis aujourd’hui/.test(d(d27)) && l28 && /Anki 1/.test(l28.input.summary || '') && !/Rattrapage, jour|📚/.test(d(l28)) && !crees.some(x => /En famille/.test(String(x.input.summary))) && j31 && !/Rattrapage, jour|📚/.test(d(j31)) && ve01.length && !ve01.some(x => /Rattrapage, jour|📚/.test(d(x))), 'le jeudi 24, plus d\'avion : jour 7 sur 10 (8 temas) ; le vendredi 25, jour 8 (5) ; le dimanche 27, jour 10 sur 10 (le dernier) ; le lundi 28, à Alicante, « Anki 1 » sans tema ; le jeudi 31 et le vendredi 1er janvier, plus de rattrapage');
  await ctx.close();
}

console.log('\n== 2 septdecies) 14 décembre, 12:20 : une reconstruction faite le 14 à 05:30 (taches: 16) repart une fois ; la salle du soir de janvier ==');
{
  /* 13 décembre, 23:50, ses mots : « Tu me mets 10h de révision par jour et à la limite on garde la salle mais le soir avant
     de dormir ». En décembre, aucun soir n'est libre (le mardi soir est le batch) ; en janvier, la salle revient le soir,
     19:30 → 20:45, à la place du temps libre : le mardi 5, le jeudi 7, le lundi 11, le jeudi 14, le lundi 18. Une Batcave
     dont l'agenda a été reposé le 14 à 05:30 (taches: 16) relit chaque jour une fois à son ouverture du 14, à 12:20, du
     14 décembre au 24 janvier (42 jours) : « 🦇 💪 Salle du soir » est posé ces cinq soirs, à 19:30, et nulle part
     ailleurs ; le programme et sa séance de référence restent au jeudi 21. Les soirs libres de janvier viennent de SES
     examens (« batcave-examens » et leurs heures, comme dans sa sauvegarde du 10 décembre) : sans eux, la Batcave
     croit les cours de janvier et ces soirs restent ceux du retour de la fac. */
  const EXAMENS = {'batcave-examens': {'Anatomía I':'2027-01-07', 'Epidemiología':'2027-01-11', 'Biología celular':'2027-01-13', 'Documentación':'2027-01-18', 'Antropología':'2027-01-20'},
                   'batcave-examens-heures': {'Anatomía I':{debut:'13:30', fin:'15:30'}, 'Epidemiología':{debut:'08:30', fin:'10:30'}, 'Biología celular':{debut:'13:30', fin:'15:30'}, 'Documentación':{debut:'08:30', fin:'10:30'}, 'Antropología':{debut:'08:30', fin:'10:30'}}};
  const { ctx, fr, page } = await ouvrir('2026-12-14T12:20:00+01:00', Object.assign({}, ACTIF, RELEVE_JANVIER, EXAMENS, {'batcave-gcal-nettoyage-janvier': {date:'2026-11-12', retires:124}, 'batcave-gcal-reconstruction': {date:'2026-12-14', quand:'2026-12-14T04:30:00.000Z', programme:'2026-12-02', taches:16, jours:42, du:'2026-12-14', au:'2027-01-24'}}));
  await page.clock.runFor(7000);
  await fr.waitForFunction(n => { try{ return (JSON.parse(localStorage.getItem('batcave-gcal-reconstruction')) || {}).taches === n; }catch(e){ return false; } }, TACHES, {timeout:90000}).catch(() => {});
  await page.waitForTimeout(500);
  const lus = (await appels(fr, 'list_events')).filter(a => a.input.orderBy !== 'startTime');
  ok(lus.length >= 42, 'elle repart une fois : chaque jour du lundi 14 décembre au 24 janvier est relu (' + lus.length + ')');
  const rec = await local(fr, 'batcave-gcal-reconstruction');
  ok(rec && rec.taches === TACHES && rec.programme === '2026-12-02' && rec.du === '2026-12-14' && rec.au === '2027-01-24' && rec.jours === 42, 'le relevé le dit : ' + JSON.stringify(rec && {taches: rec.taches, du: rec.du, au: rec.au, jours: rec.jours}));
  const crees = await appels(fr, 'create_event');
  const salle = crees.filter(a => /Salle du soir/.test(a.input.summary || ''));
  const jours = salle.map(a => String(a.input.startTime).slice(0, 16)).sort();
  ok(JSON.stringify(jours) === JSON.stringify(['2027-01-05T19:30', '2027-01-07T19:30', '2027-01-11T19:30', '2027-01-14T19:30', '2027-01-18T19:30']), 'la salle du soir, cinq soirs de janvier à 19:30 (' + jours.join(', ') + ')');
  ok(salle.length === 5 && salle.every(a => /^🦇 💪 Salle du soir$/.test(a.input.summary) && String(a.input.endTime).slice(11, 16) === '20:45' && /Départ 19:30/.test(a.input.description || '') && /jamais jusqu'à l'échec/.test(a.input.description || '')), 'jusqu\'à 20:45, la séance courte dans la consigne (' + (salle[0] ? String(salle[0].input.description).slice(0, 70) : '-') + ')');
  const premiere = salle.find(a => String(a.input.startTime).startsWith('2027-01-05'));
  ok(premiere && /Ce soir, la première/.test(premiere.input.description || '') && salle.filter(a => /Ce soir, la première/.test(a.input.description || '')).length === 1, 'le mardi 5, la première : les charges se cherchent ce soir-là');
  ok(!crees.some(a => /Sport|Trajet salle/.test(a.input.summary || '') && String(a.input.startTime) < '2027-01-21'), 'pas de séance du programme avant le jeudi 21 janvier');
  await ctx.close();
}

console.log('\n== 2 octodecies) 14 décembre, 08:20 : une reconstruction faite le 13 à 23:40 (taches: 17) repart une fois ; le lundi 14 commence à 08:00, sa sieste à 09:00 ==');
{
  /* 14 décembre, 08:20, ses mots : « je me suis réveillé a 5h20 mais j'ai dormi a 2h, je commence a reviser à 8h30 j'ai
     deconné, tu as besoin de quoi ». Le lundi 14 commence à 08:00 (REVEILS_DATES), l'étude à 08:30, et le rattrapage est
     régénéré. Son agenda porte encore le plan de 05:30 : « 🦇 Anki 2 » de 07:20 à 09:00 (un événement unique) et
     « 🦇 Étudier en avance » à 09:00 avec la consigne d'avant. Une Batcave dont l'agenda a été reposé le 13 à 23:40
     (taches: 17) relit chaque jour une fois à son ouverture du 14 à 08:20 : son Anki 2 est repris tel quel et passe à
     08:30 → 09:00, avec Anatomía 7 (jour 1 sur 12, 6 temas) ; l'Étudier en avance garde son heure et prend la consigne
     du jour ; rien n'est créé avant 08:00 (ni Anki 1 à 05:30, ni douche du matin), ni de second Anki 2.
     14 décembre, vers 09:05 : le bloc de 09:00 est devenu sa sieste et le plan commence à 10:20 (de 08:30 à 09:00, il
     téléchargeait ses cours). La même ouverture de 08:20 le dit aujourd'hui : l'Anki 2 passe à 08:30 → 09:00 avec sa
     consigne ordinaire, la sieste de 09:00 est posée (l'« Étudier en avance » à venir part), et le Lire de 10:20 porte
     Anatomía 7, jour 1 sur 12, 4 temas.
     14 décembre, 10:07 : Anatomía dans l'ordre, Documentación au plan -- la sieste dit « À 10:20 : Anatomía 1.1 », et le
     Lire de 10:20 porte Anatomía 1.1, jour 1 sur 14, 4 temas.
     14 décembre, vers 18:05 (nuit blanche, « je suis ko ») : le lundi 14 sort du plan -- la sieste du matin garde son texte,
     le Lire de 10:20 n'a plus de tema (sa consigne ordinaire) ; le rattrapage repart le mardi 15. */
  const { ctx, fr, page } = await ouvrir('2026-12-14T08:20:00+01:00', Object.assign({}, ACTIF, RELEVE_JANVIER, {'batcave-gcal-nettoyage-janvier': {date:'2026-11-12', retires:124}, 'batcave-gcal-reconstruction': {date:'2026-12-13', quand:'2026-12-13T22:40:00.000Z', programme:'2026-12-02', taches:17, jours:43, du:'2026-12-13', au:'2027-01-24'}}));
  await fr.evaluate(() => { window.__gcalEvents.push(
    {id:'anki2_14', summary:'🦇 Anki 2', description:'Lance le Pomodoro « Anki 2 ». 📚 Anatomía 7 (fin) · Anatomía 8 — 07:20 → 07:35 : la fin d’Anatomía 7. Bloc du planning Batcave.', start:{dateTime:'2026-12-14T07:20:00+01:00', timeZone:'Europe/Madrid'}, end:{dateTime:'2026-12-14T09:00:00+01:00', timeZone:'Europe/Madrid'}, status:'confirmed'},
    {id:'etude_20261214', recurringEventId:'etude', summary:'🦇 Étudier en avance', description:'Lance le Pomodoro « Étudier en avance ». 📚 Anatomía 8 (fin) · Anatomía 9.1 — la consigne d’avant. Bloc du planning Batcave.', start:{dateTime:'2026-12-14T09:00:00+01:00', timeZone:'Europe/Madrid'}, end:{dateTime:'2026-12-14T10:20:00+01:00', timeZone:'Europe/Madrid'}, status:'confirmed'}); });
  await page.clock.runFor(7000);
  await fr.waitForFunction(n => { try{ return (JSON.parse(localStorage.getItem('batcave-gcal-reconstruction')) || {}).taches === n; }catch(e){ return false; } }, TACHES, {timeout:90000}).catch(() => {});
  await page.waitForTimeout(500);
  const rec = await local(fr, 'batcave-gcal-reconstruction');
  ok(rec && rec.taches === TACHES && rec.du === '2026-12-14' && rec.au === '2027-01-24' && rec.jours === 42, 'elle repart une fois, du lundi 14 au 24 janvier : ' + JSON.stringify(rec && {taches: rec.taches, du: rec.du, au: rec.au, jours: rec.jours}));
  const maj = (await appels(fr, 'update_event')).filter(m => m.input.eventId === 'anki2_14');
  const ev = await fr.evaluate(() => window.__gcalEvents.find(e => e.id === 'anki2_14'));
  ok(maj.length >= 1 && ev && String(ev.start.dateTime).slice(0, 16) === '2026-12-14T08:30' && String(ev.end.dateTime).slice(0, 16) === '2026-12-14T09:00', 'son « Anki 2 » de 07:20 est repris et passe à 08:30 → 09:00 (' + (ev && ev.start.dateTime + ' → ' + ev.end.dateTime) + ')');
  ok(ev && /Lance le Pomodoro « Anki 2 »/.test(ev.description || '') && !/Anatomía 7|Rattrapage, jour/.test(ev.description || ''), 'l\'Anki 2 garde sa consigne ordinaire : le plan ne le compte pas, il commence à 10:20 (' + String(ev && ev.description).slice(0, 90) + ')');
  const crees = await appels(fr, 'create_event');
  const sieste = crees.find(a => /^🦇 😴 Micro-sieste$/.test(a.input.summary || '') && String(a.input.startTime).startsWith('2026-12-14T09:00'));
  ok(sieste && String(sieste.input.endTime).slice(11, 16) === '10:20' && /réveil à 10:15/.test(sieste.input.description || '') && /À 10:20 : Anatomía 1\.1\./.test(sieste.input.description || ''), 'sa sieste de 09:00 → 10:20 est posée, réveil à 10:15 (' + String(sieste && sieste.input.description).slice(0, 80) + ')');
  const et = await fr.evaluate(() => window.__gcalEvents.find(e => e.id === 'etude_20261214'));
  ok(et && et.status === 'cancelled', 'l\'« Étudier en avance » de 09:00, à venir, part (' + (et && et.status) + ')');
  const lire = crees.find(a => /^🦇 Lire$/.test(a.input.summary || '') && String(a.input.startTime).startsWith('2026-12-14T10:20'));
  ok(lire && !/📚|Rattrapage, jour/.test(lire.input.description || '') && /Le chapitre que la réponse « estudia »/.test(lire.input.description || ''), 'le Lire de 10:20 : sa consigne ordinaire, sans tema -- le lundi 14 sort du plan (' + String(lire && lire.input.description).slice(0, 100) + ')');
  ok(!crees.some(a => String(a.input.startTime) < '2026-12-14T08:00'), 'rien de créé avant 08:00 : ni Anki 1 à 05:30, ni douche du matin');
  ok(!crees.some(a => /^🦇 Anki 2$/.test(a.input.summary || '') && String(a.input.startTime).startsWith('2026-12-14')), 'pas de second « Anki 2 » le lundi 14');
  await ctx.close();
}

console.log('\n== 2 novodecies) 14 décembre, vers 09:05, sa sieste : une reconstruction faite le 14 à 08:27 (taches: 18) repart une fois à son réveil ; chaque sieste garde SON événement ==');
{
  /* 14 décembre, vers 09:05, ses mots : « je vais commencer a reviser a 10h15, la je vais dormir pendant 1h la je suis trop
     ko ». Le bloc de 09:00 devient sa sieste -- le titre de la micro-sieste de 12:40 -- et le plan commence à 10:20, avec
     Anatomía 7. Son agenda, corrigé à la main pendant sa sieste : l'occurrence de 09:00 de la série « Étudier en avance »
     porte déjà le titre et la consigne de la sieste ; la micro-sieste de 12:40 vient la première dans la liste. À son
     réveil (10:16), sa Batcave relit chaque jour une fois, SANS relevé du lundi 14 : chaque sieste garde son événement, à
     son heure (avant, la sieste de 09:00 prenait le premier du même titre : la micro-sieste de 12:40, déplacée à 09:00),
     aucune n'est créée ni retirée, et le Lire de 10:20 prend le plan du jour (4 temas).
     14 décembre, 10:07 : Anatomía dans l'ordre -- le Lire de 10:20 prend Anatomía 1.1 (jour 1 sur 14).
     14 décembre, vers 18:05 (nuit blanche, « je suis ko ») : le lundi 14 sort du plan -- le Lire de 10:20 garde son
     événement et prend sa consigne ordinaire, sans tema. */
  const { ctx, fr, page } = await ouvrir('2026-12-14T10:16:00+01:00', Object.assign({}, ACTIF, RELEVE_JANVIER, {'batcave-gcal-nettoyage-janvier': {date:'2026-11-12', retires:124}, 'batcave-gcal-reconstruction': {date:'2026-12-14', quand:'2026-12-14T07:27:00.000Z', programme:'2026-12-02', taches:18, jours:42, du:'2026-12-14', au:'2027-01-24'}}));
  await fr.evaluate(() => { window.__gcalEvents.push(
    {id:'sieste_20261214', recurringEventId:'sieste', summary:'🦇 😴 Micro-sieste', description:'20 min, alarme mise. Pas plus, sinon tu dormiras mal ce soir. Bloc du planning Batcave.', start:{dateTime:'2026-12-14T12:40:00+01:00', timeZone:'Europe/Madrid'}, end:{dateTime:'2026-12-14T13:00:00+01:00', timeZone:'Europe/Madrid'}, status:'confirmed'},
    {id:'etude_20261214', recurringEventId:'etude', summary:'🦇 😴 Micro-sieste', description:"Ta sieste, réveil à 10:15, le téléphone loin du lit. Au réveil : debout tout de suite, la lumière, de l'eau froide sur le visage, un grand verre d'eau. À 10:20 : Anatomía 7. Bloc du planning Batcave.", start:{dateTime:'2026-12-14T09:00:00+01:00', timeZone:'Europe/Madrid'}, end:{dateTime:'2026-12-14T10:20:00+01:00', timeZone:'Europe/Madrid'}, status:'confirmed'},
    {id:'lire_20261214', recurringEventId:'lire', summary:'🦇 Lire', description:'Lance le Pomodoro « Lire ». 📚 Anatomía 8 (fin) · Anatomía 9.1 — la consigne d’avant. Bloc du planning Batcave.', start:{dateTime:'2026-12-14T10:20:00+01:00', timeZone:'Europe/Madrid'}, end:{dateTime:'2026-12-14T11:20:00+01:00', timeZone:'Europe/Madrid'}, status:'confirmed'}); });
  await page.clock.runFor(7000);
  await fr.waitForFunction(n => { try{ return (JSON.parse(localStorage.getItem('batcave-gcal-reconstruction')) || {}).taches === n; }catch(e){ return false; } }, TACHES, {timeout:90000}).catch(() => {});
  await page.waitForTimeout(500);
  const rec = await local(fr, 'batcave-gcal-reconstruction');
  ok(rec && rec.taches === TACHES && rec.du === '2026-12-14' && rec.au === '2027-01-24' && rec.jours === 42, 'elle repart une fois, du lundi 14 au 24 janvier : ' + JSON.stringify(rec && {taches: rec.taches, du: rec.du, au: rec.au, jours: rec.jours}));
  const lire = id => fr.evaluate(i => window.__gcalEvents.find(e => e.id === i), id);
  const s9 = await lire('etude_20261214'), s12 = await lire('sieste_20261214'), li = await lire('lire_20261214');
  ok(s9 && s9.status !== 'cancelled' && String(s9.start.dateTime).slice(0, 16) === '2026-12-14T09:00' && String(s9.end.dateTime).slice(0, 16) === '2026-12-14T10:20' && /réveil à 10:15/.test(s9.description || ''), 'sa sieste de 09:00 reste à 09:00 → 10:20, avec sa consigne (' + (s9 && s9.start.dateTime) + ')');
  ok(s12 && s12.status !== 'cancelled' && String(s12.start.dateTime).slice(0, 16) === '2026-12-14T12:40' && String(s12.end.dateTime).slice(0, 16) === '2026-12-14T13:00' && /20 min, alarme mise/.test(s12.description || ''), 'la micro-sieste de 12:40, la première de la liste, reste à 12:40 (' + (s12 && s12.start.dateTime) + ')');
  const crees = await appels(fr, 'create_event');
  ok(!crees.some(a => /Micro-sieste/.test(a.input.summary || '') && String(a.input.startTime).startsWith('2026-12-14')), 'aucune sieste créée le lundi 14');
  ok(!crees.some(a => String(a.input.startTime).startsWith('2026-12-14') && String(a.input.startTime) < '2026-12-14T10:16'), 'rien de créé dans la matinée passée (l\'Anki 2 de 08:30 compris)');
  const sup = (await appels(fr, 'delete_event')).filter(a => /_20261214$/.test(a.input.eventId));
  ok(!sup.length, 'rien de retiré parmi ses événements du lundi 14 (' + sup.map(a => a.input.eventId).join(', ') + ')');
  ok(li && li.status !== 'cancelled' && String(li.start.dateTime).slice(0, 16) === '2026-12-14T10:20' && !/📚|Rattrapage, jour|la consigne d’avant/.test(li.description || '') && /Le chapitre que la réponse « estudia »/.test(li.description || ''), 'le Lire de 10:20 garde son heure et prend la consigne du jour, sans tema (' + String(li && li.description).slice(0, 100) + ')');
  await ctx.close();
}

console.log('\n== 2 vicies) 14 décembre, 10:07, Anatomía dans l\'ordre et Documentación au plan : une reconstruction faite le 14 à 09:10 (taches: 19) repart une fois ==');
{
  /* 14 décembre, 10:01 et 10:07, ses mots : « tu as pas compté doccu tdc va, depche toi de me faire un plan final avant que
     je commence », puis « et les 7 premiers temas d'anat, j'ai pas ouvert un cours frere ». Il part de zéro : Anatomía
     reprend dans l'ordre (1.1 à 10:20), Documentación (8 temas), Anatomía 14 et 15 et Epidemiología 18 entrent au plan --
     81 temas, du lundi 14 au dimanche 27 (Documentación 8, finie vers 14:45). Son agenda porte encore, à 11:20, le
     « Réexpliquer » de l'ancien plan (Anatomía 7 puis 8). Une Batcave dont l'agenda a été reposé le 14 à 09:10 (taches:
     19) relit chaque jour une fois à son ouverture de 10:40, du lundi 14 au 24 janvier (42 jours) : le Réexpliquer de
     11:20 garde son heure et prend la consigne du jour (la fin d'Anatomía 1.1 puis Epidemiología 1) ; rien n'est créé
     dans la matinée passée ; le mardi 15, « Anki 1 » de 05:30 ouvre le jour 2 sur 14 ; le dimanche 27, Documentación 8 à
     13:30, la dernière.
     14 décembre, vers 18:05 (nuit blanche, « je suis ko ») : le lundi 14 sort du plan -- le Réexpliquer de 11:20 garde son
     heure et prend sa consigne ordinaire, sans tema ; le mardi 15, 05:30 ouvre le jour 1 sur 14 (Anatomía 1.1) ; le
     dimanche 27, 13:30, Documentación 4 puis 5 ; le lundi 28, 10:20, la fin de Documentación 8, la dernière.
     15 décembre, 05:55 (« je suis éteint », rendormi jusqu'à 07:25) : le mardi 15, l'« Approfondir » de 08:15 ouvre le
     jour 1 sur 14 (Anatomía 1.1) ; le dimanche 27, 13:30, Documentación 3 puis 4 ; le lundi 28, 11:20, la fin de
     Documentación 8, vers 12:15.
     15 décembre, 12:18 (« je viens de me lever ») : le mardi 15, le « Lire » de 13:00 ouvre le jour 1 sur 14 (Anatomía
     1.1) ; le dimanche 27, 13:30, la fin d'Epidemiología 21 puis Documentación 1 et 2 ; le lundi 28, 15:00, la fin de
     Documentación 8, vers 15:30.
     15 décembre, 13:03 (« J'ai de la fièvre ») : le mardi 15 malade -- l'« Anki matinal » du mercredi 16, à 05:30, ouvre
     le jour 1 sur 11 (Anatomía 1.1) ; le vendredi 25, 10:20, la fin d'Epidemiología 21 puis Documentación 1 ; le samedi
     26, 09:00, Documentación 8, finie à 10:20, puis une marge jusqu'à 11:20.
     15 décembre, 14:20 (« dans le détail », plus de boutique avant les examens) : 1 h 30 par tema -- l'« Anki matinal »
     du mercredi 16 ouvre le jour 1 sur 15 (5 temas) ; le mardi 29, 15:00, la fin d'Epidemiología 21 puis Documentación
     1 ; le mercredi 30, Documentación 8 à 17:10, finie à 18:40, puis une marge jusqu'à 19:00. */
  const { ctx, fr, page } = await ouvrir('2026-12-14T10:40:00+01:00', Object.assign({}, ACTIF, RELEVE_JANVIER, {'batcave-gcal-nettoyage-janvier': {date:'2026-11-12', retires:124}, 'batcave-gcal-reconstruction': {date:'2026-12-14', quand:'2026-12-14T08:10:00.000Z', programme:'2026-12-02', taches:19, jours:42, du:'2026-12-14', au:'2027-01-24'}}));
  await fr.evaluate(() => { window.__gcalEvents.push(
    {id:'reexp_20261214', recurringEventId:'reexp', summary:'🦇 Réexpliquer', description:'Lance le Pomodoro « Réexpliquer ». 📚 Anatomía 7 (fin) · Anatomía 8 — la consigne d’avant. Bloc du planning Batcave.', start:{dateTime:'2026-12-14T11:20:00+01:00', timeZone:'Europe/Madrid'}, end:{dateTime:'2026-12-14T12:20:00+01:00', timeZone:'Europe/Madrid'}, status:'confirmed'}); });
  await page.clock.runFor(7000);
  await fr.waitForFunction(n => { try{ return (JSON.parse(localStorage.getItem('batcave-gcal-reconstruction')) || {}).taches === n; }catch(e){ return false; } }, TACHES, {timeout:90000}).catch(() => {});
  await page.waitForTimeout(500);
  const rec = await local(fr, 'batcave-gcal-reconstruction');
  ok(rec && rec.taches === TACHES && rec.du === '2026-12-14' && rec.au === '2027-01-24' && rec.jours === 42, 'elle repart une fois, du lundi 14 au 24 janvier : ' + JSON.stringify(rec && {taches: rec.taches, du: rec.du, au: rec.au, jours: rec.jours}));
  const re = await fr.evaluate(() => window.__gcalEvents.find(e => e.id === 'reexp_20261214'));
  ok(re && re.status !== 'cancelled' && String(re.start.dateTime).slice(0, 16) === '2026-12-14T11:20' && !/📚|Rattrapage, jour|Anatomía 7|la consigne d’avant/.test(re.description || ''), 'son Réexpliquer de 11:20 garde son heure et prend la consigne du jour, sans tema (' + String(re && re.description).slice(0, 90) + ')');
  const crees = await appels(fr, 'create_event');
  const d = x => x ? String(x.input.description || '') : '';
  ok(!crees.some(a => String(a.input.startTime).startsWith('2026-12-14') && String(a.input.startTime) < '2026-12-14T10:40'), 'rien de créé dans la matinée passée');
  const m16 = crees.find(a => String(a.input.startTime).startsWith('2026-12-16T05:30') && /Anki matinal/.test(a.input.summary || '')), j17 = crees.find(a => String(a.input.startTime).startsWith('2026-12-18T05:30')), t29 = crees.find(a => String(a.input.startTime).startsWith('2026-12-29T15:00')), l28 = crees.find(a => String(a.input.startTime).startsWith('2026-12-28T13:00')), w30 = crees.find(a => String(a.input.startTime).startsWith('2026-12-30T18:00')), j31 = crees.find(a => String(a.input.startTime).startsWith('2026-12-31T18:00'));
  /* 17 décembre, 13:29 (« hier j'ai dormi à 22 h et je viens juste de me réveiller ») et 13:55 (« J'ai annulé mon voyage au
     Luxembourg, hein, du coup. Je reste à Alicante. Donc le 28 et le 29, je révise ») : « jour 1 sur 11 » le jeudi 17 à 13:00,
     Anatomía 1.2 ; le lundi 28 et le mardi 29, à Alicante, les blocs de la grille, sans tema (tout est lu le dimanche 27)
     -- plus d'« En famille ». */
  ok(m16 && !/📚|Rattrapage, jour/.test(d(m16)) && j17 && /📚 Anatomía 1\.2 — Rattrapage, jour 1 sur 10 : 8 temas finis aujourd’hui/.test(String(j17.input.description || '')), 'le mercredi 16, 05:30 : plus de tema ; le vendredi 18, 05:30 : Anatomía 1.2, jour 1 sur 10 (' + d(j17).slice(0, 90) + ')');
  ok(t29 && /Cartes d'erreurs de la semaine/.test(t29.input.summary || '') && !/📚|Rattrapage, jour/.test(d(t29)) && String(t29.input.endTime).startsWith('2026-12-29T17:00') && !crees.some(a => /En famille/.test(String(a.input.summary))), 'le mardi 29, 15:00 : à Alicante, « Cartes d\'erreurs de la semaine » jusqu\'à 17:00, sans tema -- plus d\'« En famille » (' + (t29 ? t29.input.summary : '-') + ')');
  ok(l28 && /Question ouverte ou autre/.test(l28.input.summary || '') && !/📚|Rattrapage, jour/.test(d(l28)) && w30 && /Réexpliquer/.test(w30.input.summary || '') && !/📚|Rattrapage, jour/.test(d(w30))
     && j31 && /Réexpliquer/.test(j31.input.summary || '') && !/📚|Rattrapage, jour/.test(d(j31)), 'le lundi 28, 13:00 : « Question ouverte ou autre », sans tema ; le mercredi 30 et le jeudi 31, 18:00 : Réexpliquer, sans tema -- tout est lu le dimanche 27 (' + d(j31).slice(0, 90) + ')');
  await ctx.close();
}

console.log('\n== 2 unvicies) 14 décembre, vers 18:05, épuisé : une reconstruction faite le 14 à 10:40 (taches: 20) repart une fois ; le rattrapage repart le mardi 15 ==');
{
  /* 14 décembre, vers 17:55 et 18:08, ses mots : « la j'ai pas ormi de la nuit je tiens pas debout », puis « ajd j'ai reussi
     a rien faire je suis ko ». Le lundi 14 sort du plan, et sa soirée aussi (REVEILS_DATES, toute la journée : ni le papier
     de 21:00 ni la clôture du cours ; la douche à 20:25, au lit à 20:40) ; le rattrapage repart le mardi 15 à 05:30 avec
     Anatomía 1.1 (jour 1 sur 14) et finit le lundi 28 vers 11:00 (Documentación 8). Son agenda porte encore le papier de
     21:00 de l'ancien soir. Une Batcave dont l'agenda a été reposé le 14 à 10:40 (taches: 20) relit chaque jour une fois à
     son ouverture de 18:15, du lundi 14 au 24 janvier (42 jours) : le papier de 21:00 part, rien n'est posé après 21:00, le
     coucher est à 20:40 ; le mardi 15, « Anki 1 » de 05:30 ouvre le jour 1 sur 14 avec Anatomía 1.1 ; le lundi 28, « Lire »
     de 10:20 finit Documentación 8, la dernière.
     15 décembre, 05:55 (« je suis éteint », rendormi jusqu'à 07:25) : le mardi 15 commence à 08:15 -- l'« Approfondir »
     de 08:15 ouvre le jour 1 sur 14 avec Anatomía 1.1 (5 temas ce jour-là) ; le lundi 28, l'« Anki 2 » de 11:20 finit
     Documentación 8, vers 12:15 ; la consigne du coucher du lundi 14 reste celle qu'il a lue ce soir-là.
     15 décembre, 12:18 (« je viens de me lever ») : le mardi 15 commence à 12:20 -- le « Lire » de 13:00 ouvre le jour 1
     sur 14 avec Anatomía 1.1 (1 tema ce jour-là) ; le lundi 28, la « Simulation dentaire » de 15:00 finit Documentación 8,
     vers 15:30.
     15 décembre, 13:03 (« J'ai de la fièvre ») : le mardi 15 malade, sans grille -- rien n'y est posé, ni rappel de
     clôture ; l'« Anki matinal » du mercredi 16, à 05:30, ouvre le jour 1 sur 11 avec Anatomía 1.1 ; le samedi 26,
     l'« Approfondir » de 09:00 finit Documentación 8, à 10:20.
     15 décembre, 14:20 (« dans le détail », plus de boutique avant les examens) : l'« Anki matinal » du mercredi 16 ouvre
     le jour 1 sur 15 avec Anatomía 1.1 (5 temas) ; le mercredi 30, le « Réexpliquer » de 18:00 finit Documentación 8, à
     18:40. */
  const { ctx, fr, page } = await ouvrir('2026-12-14T18:15:00+01:00', Object.assign({}, ACTIF, RELEVE_JANVIER, {'batcave-gcal-nettoyage-janvier': {date:'2026-11-12', retires:124}, 'batcave-gcal-reconstruction': {date:'2026-12-14', quand:'2026-12-14T09:40:00.000Z', programme:'2026-12-02', taches:20, jours:42, du:'2026-12-14', au:'2027-01-24'}}));
  await fr.evaluate(() => { window.__gcalEvents.push(
    {id:'papier_20261214', recurringEventId:'papier', summary:'🦇 📖 Écran off — lecture papier', description:'Trente minutes sur papier, qui comptent dans ton étude du jour. Bloc du planning Batcave.', start:{dateTime:'2026-12-14T21:00:00+01:00', timeZone:'Europe/Madrid'}, end:{dateTime:'2026-12-14T21:30:00+01:00', timeZone:'Europe/Madrid'}, status:'confirmed'}); });
  await page.clock.runFor(7000);
  await fr.waitForFunction(n => { try{ return (JSON.parse(localStorage.getItem('batcave-gcal-reconstruction')) || {}).taches === n; }catch(e){ return false; } }, TACHES, {timeout:90000}).catch(() => {});
  await page.waitForTimeout(500);
  const rec = await local(fr, 'batcave-gcal-reconstruction');
  ok(rec && rec.taches === TACHES && rec.du === '2026-12-14' && rec.au === '2027-01-24' && rec.jours === 42, 'elle repart une fois, du lundi 14 au 24 janvier : ' + JSON.stringify(rec && {taches: rec.taches, du: rec.du, au: rec.au, jours: rec.jours}));
  const sup = (await appels(fr, 'delete_event')).map(a => a.input.eventId);
  ok(sup.includes('papier_20261214'), 'le papier de 21:00 de l\'ancien soir est retiré');
  const crees = await appels(fr, 'create_event');
  const d = x => x ? String(x.input.description || '') : '';
  ok(!crees.some(a => String(a.input.startTime).startsWith('2026-12-14') && String(a.input.startTime) < '2026-12-14T18:15'), 'rien de créé dans la journée passée');
  ok(!crees.some(a => String(a.input.startTime) >= '2026-12-14T21:00' && String(a.input.startTime) < '2026-12-15'), 'rien après 21:00 le lundi 14 : ni papier, ni clôture du cours');
  const c14 = crees.find(a => String(a.input.startTime).startsWith('2026-12-14T20:40'));
  ok(c14 && /Coucher/.test(String(c14.input.summary)) && /au lit à 20:40/.test(d(c14)) && /demain à 05:30, Anatomía 1\.1/.test(d(c14)), 'au lit à 20:40, et sa consigne le dit (' + (c14 && c14.input.summary) + ' : ' + d(c14).slice(0, 80) + ')');
  const r14 = crees.find(a => String(a.input.startTime).startsWith('2026-12-14T19:30'));
  ok(r14 && /Trajet retour/.test(String(r14.input.summary)) && /Ce soir, pas d'Anki/.test(d(r14)) && !/Dans le tram : Anki/.test(d(r14)), 'le retour de 19:30 : « Ce soir, pas d\'Anki » (' + d(r14).slice(0, 80) + ')');
  const clotures = crees.filter(a => /^🦇 Clôture du jour$/.test(String(a.input.summary)));
  ok(!clotures.some(a => String(a.input.startTime).startsWith('2026-12-14')) && !clotures.some(a => String(a.input.startTime).startsWith('2026-12-15')) && clotures.some(a => String(a.input.startTime).startsWith('2026-12-16')), 'pas de rappel de clôture le lundi 14 ni le mardi 15 (malade) ; celui du mercredi 16 est posé (' + clotures.slice(0, 2).map(a => String(a.input.startTime).slice(0, 16)).join(', ') + ')');
  /* 17 décembre, 13:29 (« hier j'ai dormi à 22 h et je viens juste de me réveiller ») : le jeudi 17 commence à 13:00 --
     « jour 1 sur 11 » dans le « Réexpliquer » de 13:00, Anatomía 1.2 ; « Hier, seul Anatomía 1.1 est fait ». */
  const m16 = crees.find(a => String(a.input.startTime).startsWith('2026-12-16T05:30') && /Anki matinal/.test(a.input.summary || '')), j17 = crees.find(a => String(a.input.startTime).startsWith('2026-12-18T05:30')), w30 = crees.find(a => String(a.input.startTime).startsWith('2026-12-31T18:00'));
  ok(m16 && !/📚|Rattrapage, jour/.test(d(m16)) && j17 && /📚 Anatomía 1\.2 — Rattrapage, jour 1 sur 10 : 8 temas finis aujourd’hui/.test(String(j17.input.description || '')) && /Hier, seul le 1\.1 était fait : après tes cartes dues dans Anki, le 1\.2, le 2\.1 et le 2\.2 ouvrent ta journée/.test(d(j17)) && !crees.some(a => String(a.input.startTime).startsWith('2026-12-15')), 'le mardi 15, malade : rien ; le mercredi 16, 05:30 : plus de tema ; le vendredi 18, 05:30 : Anatomía 1.2, jour 1 sur 10, « Hier, seul Anatomía 1.1 est fait » (' + d(j17).slice(0, 90) + ')');
  ok(w30 && /Réexpliquer/.test(String(w30.input.summary)) && !/📚|Rattrapage, jour/.test(d(w30)), 'le jeudi 31, 18:00 : Réexpliquer, sans tema -- le rattrapage est fini depuis le dimanche 27 (' + d(w30).slice(0, 90) + ')');
  await ctx.close();
}

console.log('\n== 2 duovicies) 15 décembre, 05:55, éteint : une reconstruction faite le 14 à 18:15 (taches: 21) repart une fois ; le mardi 15 commence à 07:25 ==');
{
  /* 15 décembre, 05:55, ses mots : « Je suis éteint wallah trop trop fatigué » (couché à 22:30, la gorge qui commençait à
     piquer). Rendormi jusqu'à 07:25 : le mardi 15 commence à 07:25 (REVEILS_DATES : la douche à 07:25, le petit-déjeuner à
     07:40, l'« Approfondir » de 08:15 à 09:00, puis la grille dès 09:00) ; son « Anki 1 » de 05:30 sort de la grille ; le
     rattrapage glisse : 5 temas ce jour-là, Epidemiología 2 ouvre le mercredi 16 (05:30), les 81 le lundi 28 vers 12:15.
     Son agenda porte encore l'ancien matin : l'« Anki 1 » de 05:30, la douche de 06:30, le petit-déjeuner de 06:45,
     l'« Approfondir » de 07:20. Une Batcave dont l'agenda a été reposé le 14 à 18:15 (taches: 21) relit chaque jour une fois
     à son ouverture du mardi 15, à 07:30, du 15 décembre au 24 janvier (41 jours) : la douche, le petit-déjeuner et
     l'« Approfondir » gardent LEUR événement, alignés sur 07:25, 07:40 et 08:15 (l'« Approfondir » prend Anatomía 1.1,
     « jour 1 sur 14 ») ; l'« Anki 1 » de 05:30, passé, reste tel quel ; rien n'est créé avant 07:29 ; le mercredi 16,
     l'« Anki matinal » de 05:30 commence par Epidemiología 2 (« jour 2 sur 14 ») ; le lundi 28, l'« Anki 2 » de 11:20 finit
     Documentación 8.
     15 décembre, 12:18 (« Et Claude je viens de me lever j'étais trop fatigué ») : il a dormi jusqu'à 12:18 -- le mardi 15
     commence à 12:20 (REVEILS_DATES : la douche à 12:20, le déjeuner à 12:40, pas de micro-sieste, la grille dès 13:00).
     La même ouverture de 07:30 lit maintenant ce plan : la douche garde SON événement, alignée sur 12:20 → 12:40 ; le
     petit-déjeuner de 06:45 et l'« Approfondir » de 07:20, déjà commencés et absents de la grille, restent tels quels
     (le ménage ne retire que l'avenir) ; l'« Anki 1 » de 05:30 aussi ; rien n'est créé avant 12:20 ; le « Lire » de 13:00
     ouvre le jour 1 sur 14 avec Anatomía 1.1 (1 tema ce jour-là) ; le mercredi 16, l'« Anki matinal » de 05:30 commence
     par la fin d'Epidemiología 1 (« jour 2 sur 14 », 7 temas) ; le lundi 28, la « Simulation dentaire » de 15:00 finit
     Documentación 8, vers 15:30.
     15 décembre, 13:03 (« J'ai de la fièvre ») : le mardi 15 est malade, sans grille. La même ouverture de 07:30 n'a plus
     rien à aligner : l'« Anki 1 » de 05:30, la douche de 06:30, le petit-déjeuner de 06:45 et l'« Approfondir » de 07:20,
     tous commencés, restent tels quels ; rien n'est créé ce jour-là ; le mercredi 16, l'« Anki matinal » de 05:30 ouvre
     le jour 1 sur 11 avec Anatomía 1.1 (8 temas) ; le samedi 26, l'« Approfondir » de 09:00 finit Documentación 8, à
     10:20.
     15 décembre, 14:20 (« dans le détail », plus de boutique avant les examens) : l'« Anki matinal » du mercredi 16 ouvre
     le jour 1 sur 15 avec Anatomía 1.1 (5 temas) ; le mercredi 30, le « Réexpliquer » de 18:00 finit Documentación 8, à
     18:40. */
  const { ctx, fr, page } = await ouvrir('2026-12-15T07:30:00+01:00', Object.assign({}, ACTIF, RELEVE_JANVIER, {'batcave-gcal-nettoyage-janvier': {date:'2026-11-12', retires:124}, 'batcave-gcal-reconstruction': {date:'2026-12-14', quand:'2026-12-14T17:15:00.000Z', programme:'2026-12-02', taches:21, jours:42, du:'2026-12-14', au:'2027-01-24'}}));
  await fr.evaluate(() => { window.__gcalEvents.push(
    {id:'anki1_20261215', recurringEventId:'anki1', summary:'🦇 Anki 1', description:'Lance le Pomodoro « Anki 1 ». 📚 Anatomía 1.1 — Rattrapage, jour 1 sur 14 : 6 temas finis aujourd’hui. Bloc du planning Batcave.', start:{dateTime:'2026-12-15T05:30:00+01:00', timeZone:'Europe/Madrid'}, end:{dateTime:'2026-12-15T06:30:00+01:00', timeZone:'Europe/Madrid'}, status:'confirmed'},
    {id:'douche_20261215', recurringEventId:'douche', summary:'🦇 Douche + préparation', description:'Fenêtres grandes ouvertes, 10 min. Bloc du planning Batcave.', start:{dateTime:'2026-12-15T06:30:00+01:00', timeZone:'Europe/Madrid'}, end:{dateTime:'2026-12-15T06:45:00+01:00', timeZone:'Europe/Madrid'}, status:'confirmed'},
    {id:'pdj_20261215', recurringEventId:'pdj', summary:'🦇 Petit-déjeuner + Coran (1 page)', description:'Avant le shake. Bloc du planning Batcave.', start:{dateTime:'2026-12-15T06:45:00+01:00', timeZone:'Europe/Madrid'}, end:{dateTime:'2026-12-15T07:20:00+01:00', timeZone:'Europe/Madrid'}, status:'confirmed'},
    {id:'appro_20261215', recurringEventId:'appro', summary:'🦇 Approfondir', description:'Lance le Pomodoro « Approfondir ». 📚 Anatomía 1.1 (fin) · Epidemiología 1 — 07:20 → 08:05. Bloc du planning Batcave.', start:{dateTime:'2026-12-15T07:20:00+01:00', timeZone:'Europe/Madrid'}, end:{dateTime:'2026-12-15T09:00:00+01:00', timeZone:'Europe/Madrid'}, status:'confirmed'}); });
  await page.clock.runFor(7000);
  await fr.waitForFunction(n => { try{ return (JSON.parse(localStorage.getItem('batcave-gcal-reconstruction')) || {}).taches === n; }catch(e){ return false; } }, TACHES, {timeout:90000}).catch(() => {});
  await page.waitForTimeout(500);
  const rec = await local(fr, 'batcave-gcal-reconstruction');
  ok(rec && rec.taches === TACHES && rec.du === '2026-12-15' && rec.au === '2027-01-24' && rec.jours === 41, 'elle repart une fois, du mardi 15 au 24 janvier : ' + JSON.stringify(rec && {taches: rec.taches, du: rec.du, au: rec.au, jours: rec.jours}));
  const majs = await appels(fr, 'update_event');
  const d = x => x ? String(x.input.description || '') : '';
  ok(!majs.some(a => /_20261215$/.test(a.input.eventId)), 'le mardi 15, malade : rien n\'est aligné, pas même la douche de 06:30 (' + majs.filter(a => /_20261215$/.test(a.input.eventId)).map(a => a.input.eventId).join(', ') + ')');
  const sup = (await appels(fr, 'delete_event')).map(a => a.input.eventId);
  ok(!sup.some(id => /^(anki1|douche|pdj|appro)_20261215$/.test(id)), 'l\'« Anki 1 » de 05:30, la douche de 06:30, le petit-déjeuner de 06:45 et l\'« Approfondir » de 07:20, déjà commencés, restent tels quels ; rien n\'est retiré');
  const crees = await appels(fr, 'create_event');
  ok(!crees.some(a => String(a.input.startTime).startsWith('2026-12-15')), 'rien de créé le mardi 15 : ni seconde douche, ni « Lire », ni micro-sieste');
  /* 17 décembre, 13:29 (« hier j'ai dormi à 22 h et je viens juste de me réveiller ») : le jeudi 17 commence à 13:00 --
     Anatomía 1.2 ouvre la journée dans le « Réexpliquer » de 13:00, « jour 1 sur 11 », 4 temas. */
  const m16 = crees.find(a => String(a.input.startTime).startsWith('2026-12-16T05:30')), j17 = crees.find(a => String(a.input.startTime).startsWith('2026-12-18T05:30')), w30 = crees.find(a => String(a.input.startTime).startsWith('2026-12-31T18:00'));
  ok(m16 && /Anki matinal/.test(String(m16.input.summary)) && !/📚|Rattrapage, jour/.test(d(m16)) && j17 && /📚 Anatomía 1\.2 — Rattrapage, jour 1 sur 10 : 8 temas finis aujourd’hui/.test(String(j17.input.description || '')), 'le mercredi 16, 05:30 : plus de tema ; le vendredi 18, 05:30 : Anatomía 1.2 ouvre la journée, jour 1 sur 10, 8 temas (' + d(j17).slice(0, 90) + ')');
  ok(w30 && /Réexpliquer/.test(String(w30.input.summary)) && !/📚|Rattrapage, jour/.test(d(w30)), 'le jeudi 31, 18:00 : Réexpliquer, sans tema -- tout est lu le dimanche 27 (' + d(w30).slice(0, 90) + ')');
  await ctx.close();
}

console.log('\n== 2 tervicies) 15 décembre, 12:18, levé : une reconstruction faite le 15 à 07:30 (taches: 22) repart une fois ; le mardi 15 commence à 12:20 ==');
{
  /* 15 décembre, 12:18, ses mots : « Et Claude je viens de me lever j'étais trop fatigué ». Il a dormi jusqu'à 12:18 : le
     mardi 15 commence à 12:20 (REVEILS_DATES : la douche à 12:20, le déjeuner à 12:40 -- le riz du soir lancé au rice
     cooker --, pas de micro-sieste, la grille dès 13:00) ; le rattrapage glisse : 1 tema ce jour-là (Anatomía 1.1 dans le
     « Lire » de 13:00), la fin d'Epidemiología 1 ouvre le mercredi 16 (05:30), les 81 le lundi 28 vers 15:30. Son agenda
     porte encore le matin de 07:25 : la douche de 07:25, le petit-déjeuner de 07:40, l'« Approfondir » de 08:15, « Anki 2 »,
     « Étudier en avance », la « Question ouverte », puis le déjeuner de 12:20, la micro-sieste de 12:40 et le « Lire » de
     13:00 avec l'ancienne consigne. Une Batcave dont l'agenda a été reposé le 15 à 07:30 (taches: 22) relit chaque jour
     une fois à son ouverture de 12:25, du 15 décembre au 24 janvier (41 jours) : la douche et le déjeuner gardent LEUR
     événement, alignés sur 12:20 et 12:40 (la douche, commencée depuis cinq minutes, est alignée, pas recréée) ; la
     micro-sieste de 12:40, à venir et absente de la grille, part ; le « Lire » et le « Réexpliquer » prennent la consigne
     du jour ; la matinée passée reste telle quelle ; rien n'est créé avant 12:24.
     15 décembre, 13:03 (« J'ai de la fièvre ») : le mardi 15 est malade, sans grille. La même ouverture de 12:25 n'aligne
     plus rien : la micro-sieste de 12:40, le « Lire » de 13:00 et le « Réexpliquer » de 14:00, à venir, partent ; la
     matinée passée et le déjeuner de 12:20, commencé, restent tels quels ; rien n'est créé ce jour-là ; le mercredi 16,
     l'« Anki matinal » de 05:30 ouvre le jour 1 sur 11 avec Anatomía 1.1 ; le samedi 26, Documentación 8 finit à 10:20.
     15 décembre, 14:20 (« dans le détail », plus de boutique avant les examens) : 1 h 30 par tema -- le mercredi 16 ouvre
     le jour 1 sur 15 (5 temas) ; Documentación 8 finit le mercredi 30 à 18:40, au Luxembourg. */
  const { ctx, fr, page } = await ouvrir('2026-12-15T12:25:00+01:00', Object.assign({}, ACTIF, RELEVE_JANVIER, {'batcave-gcal-nettoyage-janvier': {date:'2026-11-12', retires:124}, 'batcave-gcal-reconstruction': {date:'2026-12-15', quand:'2026-12-15T06:30:00.000Z', programme:'2026-12-02', taches:22, jours:41, du:'2026-12-15', au:'2027-01-24'}}));
  const ev = (id, titre, de, a, desc) => ({id: id + '_20261215', recurringEventId: id, summary: '🦇 ' + titre, description: desc || 'Bloc du planning Batcave.', start:{dateTime:'2026-12-15T' + de + ':00+01:00', timeZone:'Europe/Madrid'}, end:{dateTime:'2026-12-15T' + a + ':00+01:00', timeZone:'Europe/Madrid'}, status:'confirmed'});
  const MATIN = [ev('douche', 'Douche + préparation', '07:25', '07:40'), ev('pdj', 'Petit-déjeuner + Coran (1 page)', '07:40', '08:15'),
    ev('appro', 'Approfondir', '08:15', '09:00', 'Lance le Pomodoro « Approfondir ». 📚 Anatomía 1.1 — Rattrapage, jour 1 sur 14 : 5 temas finis aujourd’hui, 7 h 38 au minuteur. Bloc du planning Batcave.'),
    ev('anki2', 'Anki 2', '09:00', '10:00'), ev('avance', 'Étudier en avance', '10:00', '11:20'), ev('question', 'Question ouverte ou autre', '11:20', '12:20'),
    ev('dej', 'Déjeuner', '12:20', '12:40', 'La boîte du jour. Bloc du planning Batcave.'), ev('sieste', '😴 Micro-sieste', '12:40', '13:00'),
    ev('lire', 'Lire', '13:00', '14:00', 'Lance le Pomodoro « Lire ». 📚 Biología 2 (fin) · Antropología 2 — la consigne d’avant. Bloc du planning Batcave.'),
    ev('reexp', 'Réexpliquer', '14:00', '14:50', 'Lance le Pomodoro « Réexpliquer ». 📚 Antropología 2 (fin) — la consigne d’avant. Bloc du planning Batcave.')];
  await fr.evaluate(m => { window.__gcalEvents.push(...m); }, MATIN);
  await page.clock.runFor(7000);
  await fr.waitForFunction(n => { try{ return (JSON.parse(localStorage.getItem('batcave-gcal-reconstruction')) || {}).taches === n; }catch(e){ return false; } }, TACHES, {timeout:90000}).catch(() => {});
  await page.waitForTimeout(500);
  const rec = await local(fr, 'batcave-gcal-reconstruction');
  ok(rec && rec.taches === TACHES && rec.du === '2026-12-15' && rec.au === '2027-01-24' && rec.jours === 41, 'elle repart une fois, du mardi 15 au 24 janvier : ' + JSON.stringify(rec && {taches: rec.taches, du: rec.du, au: rec.au, jours: rec.jours}));
  const majs = await appels(fr, 'update_event');
  const d = x => x ? String(x.input.description || '') : '';
  ok(!majs.some(a => /_20261215$/.test(a.input.eventId)), 'le mardi 15, malade : rien n\'est aligné ni réécrit, ni la douche, ni le déjeuner de 12:20 (' + majs.filter(a => /_20261215$/.test(a.input.eventId)).map(a => a.input.eventId).join(', ') + ')');
  const sup = (await appels(fr, 'delete_event')).map(a => a.input.eventId);
  ok(['sieste', 'lire', 'reexp'].every(k => sup.includes(k + '_20261215')), 'la micro-sieste de 12:40, le « Lire » de 13:00 et le « Réexpliquer » de 14:00, à venir, sont retirés (' + sup.filter(id => /_20261215$/.test(id)).join(', ') + ')');
  ok(!sup.some(id => /^(douche|pdj|appro|anki2|avance|question|dej)_20261215$/.test(id)), 'la matinée passée (la douche, le petit-déjeuner, l\'« Approfondir », Anki 2, « Étudier en avance », la « Question ouverte ») et le déjeuner de 12:20, commencé, restent tels quels');
  const crees = await appels(fr, 'create_event');
  ok(!crees.some(a => String(a.input.startTime).startsWith('2026-12-15')), 'rien de créé le mardi 15 : ni seconde douche, ni second déjeuner, ni « Lire » ou « Réexpliquer »');
  /* 17 décembre, 13:29 (« hier j'ai dormi à 22 h et je viens juste de me réveiller ») : le jeudi 17 commence à 13:00 --
     Anatomía 1.2 ouvre la journée dans le « Réexpliquer » de 13:00, « jour 1 sur 11 », 4 temas. */
  const m16 = crees.find(a => String(a.input.startTime).startsWith('2026-12-16T05:30')), j17 = crees.find(a => String(a.input.startTime).startsWith('2026-12-18T05:30')), w30 = crees.find(a => String(a.input.startTime).startsWith('2026-12-31T18:00'));
  ok(m16 && /Anki matinal/.test(String(m16.input.summary)) && !/📚|Rattrapage, jour/.test(d(m16)) && j17 && /📚 Anatomía 1\.2 — Rattrapage, jour 1 sur 10 : 8 temas finis aujourd’hui/.test(String(j17.input.description || '')), 'le mercredi 16, 05:30 : plus de tema ; le vendredi 18, 05:30 : Anatomía 1.2 ouvre la journée, jour 1 sur 10, 8 temas (' + d(j17).slice(0, 90) + ')');
  ok(w30 && /Réexpliquer/.test(String(w30.input.summary)) && !/📚|Rattrapage, jour/.test(d(w30)), 'le jeudi 31, 18:00 : Réexpliquer, sans tema -- tout est lu le dimanche 27 (' + d(w30).slice(0, 90) + ')');
  await ctx.close();
}

console.log('\n== 2 quatervicies) 15 décembre, 13:03, de la fièvre : une reconstruction faite le 15 à 12:25 (taches: 23) repart une fois ; le mardi 15 n\'a plus de grille, le batch passe au mercredi 16 ==');
{
  /* 15 décembre, 13:03 puis 13:20, ses mots : « J'ai de la fièvre mais c'est la dernière fois qu'on décale j'ai trop de
     retard je peux plus me permettre de rater des cours », puis « Je dois faire des journées de fou pour pouvoir rattraper
     avant le 26 max ». Le mardi 15 devient un jour de repos (GRILLES_DATEES : malade) ; le batch du mardi soir passe au
     mercredi 16, 12:20 → 13:05 (le déjeuner en sort à 13:05, pas de micro-sieste ce jour-là) ; la boutique du mercredi 23
     va à l'étude ; 1 h par tema et 15 cartes : les 81 le samedi 26 vers 10:20. Son agenda porte encore l'après-midi de
     12:18 : le déjeuner de 12:40 (passé), le « Lire » de 13:00 (commencé), le « Réexpliquer » de 14:00, la collation de
     14:50, le trajet de 15:00, le dîner de 20:00 et le coucher de 21:35 ; le cours de Biología (sans « 🦇 ») et les tapis
     (protégés). Une Batcave dont l'agenda a été reposé le 15 à 12:25 (taches: 23) relit chaque jour une fois à son
     ouverture de 13:45, du 15 décembre au 24 janvier (41 jours) : le mardi 15, ses « 🦇 » à venir partent ; le déjeuner
     passé, le « Lire » commencé, les tapis et le cours restent, et rien n'y est posé. Le mercredi 16 reçoit Anatomía 1.1
     à 05:30 (« jour 1 sur 11 », 8 temas), le batch à 12:20 et le déjeuner à 13:05 ; le mercredi 23, le bloc boutique de
     15:00 porte la fin d'Anatomía 12.1 ; le samedi 26, Documentación 8 finit à 10:20.
     15 décembre, 14:20 (« dans le détail », plus de boutique avant les examens) : 1 h 30 par tema et 25 cartes environ --
     le mercredi 16 ouvre le jour 1 sur 15 (5 temas) ; le mercredi 23, les deux blocs de la boutique et le « Lire » de
     17:00 ne font plus qu'un « Lire » de 15:00 à 18:00 (la fin de Biología 11, Anatomía 5, le début d'Epidemiología 12) ;
     Documentación 8 finit le mercredi 30 à 18:40, au Luxembourg. */
  const { ctx, fr, page } = await ouvrir('2026-12-15T13:45:00+01:00', Object.assign({}, ACTIF, RELEVE_JANVIER, {'batcave-gcal-nettoyage-janvier': {date:'2026-11-12', retires:124}, 'batcave-gcal-reconstruction': {date:'2026-12-15', quand:'2026-12-15T11:25:00.000Z', programme:'2026-12-02', taches:23, jours:41, du:'2026-12-15', au:'2027-01-24'}}));
  const ev = (id, titre, de, a) => ({id: id + '_20261215', recurringEventId: id, summary: titre, description: 'Bloc du planning Batcave.', start:{dateTime:'2026-12-15T' + de + ':00+01:00', timeZone:'Europe/Madrid'}, end:{dateTime:'2026-12-15T' + a + ':00+01:00', timeZone:'Europe/Madrid'}, status:'confirmed'});
  const APRES = [ev('dej', '🦇 Déjeuner', '12:40', '13:00'), ev('lire', '🦇 Lire', '13:00', '14:00'), ev('reexp', '🦇 Réexpliquer', '14:00', '14:50'),
    ev('collation', '🦇 Collation', '14:50', '15:00'), ev('tapis', '🦇 Enlever les tapis', '14:52', '14:55'), ev('trajet', '🦇 Trajet cours', '15:00', '15:30'),
    ev('cours', 'Biología celular (T11)', '15:30', '17:30'), ev('diner', '🦇 Dîner', '20:00', '20:25'), ev('coucher', '🦇 Coucher', '21:35', '21:40')];
  await fr.evaluate(m => { window.__gcalEvents.push(...m); }, APRES);
  await page.clock.runFor(7000);
  await fr.waitForFunction(n => { try{ return (JSON.parse(localStorage.getItem('batcave-gcal-reconstruction')) || {}).taches === n; }catch(e){ return false; } }, TACHES, {timeout:90000}).catch(() => {});
  await page.waitForTimeout(500);
  const rec = await local(fr, 'batcave-gcal-reconstruction');
  ok(rec && rec.taches === TACHES && rec.du === '2026-12-15' && rec.au === '2027-01-24' && rec.jours === 41, 'elle repart une fois, du mardi 15 au 24 janvier : ' + JSON.stringify(rec && {taches: rec.taches, du: rec.du, au: rec.au, jours: rec.jours}));
  const sup = (await appels(fr, 'delete_event')).map(a => a.input.eventId);
  ok(['reexp', 'collation', 'trajet', 'diner', 'coucher'].every(k => sup.includes(k + '_20261215')), 'le mardi 15, malade : ses « 🦇 » à venir partent (' + sup.filter(id => /_20261215$/.test(id)).join(', ') + ')');
  ok(!['dej', 'lire', 'tapis', 'cours'].some(k => sup.includes(k + '_20261215')), 'restent : le déjeuner passé, le « Lire » commencé, les tapis (protégés) et le cours, sans « 🦇 »');
  const crees = await appels(fr, 'create_event');
  const d = x => x ? String(x.input.description || '') : '';
  const c = t => crees.find(a => String(a.input.startTime).startsWith(t));
  ok(!crees.some(a => String(a.input.startTime).startsWith('2026-12-15')), 'rien n\'est posé le mardi 15');
  /* 17 décembre, 13:29 (« hier j'ai dormi à 22 h et je viens juste de me réveiller ») et 13:55 (« J'ai annulé mon voyage au
     Luxembourg, hein, du coup. Je reste à Alicante. Donc le 28 et le 29, je révise ») : « jour 1 sur 11 » le jeudi 17 à 13:00,
     Anatomía 1.2, une minute par diapo et les cartes prêtes ; le mercredi 23 à 15:00, la fin de Biología 3, puis Biología 4
     à 7. */
  const m16 = c('2026-12-16T05:30'), b16 = c('2026-12-16T12:20'), d16 = c('2026-12-16T13:05'), j17 = c('2026-12-18T05:30');
  ok(m16 && /Anki matinal/.test(String(m16.input.summary)) && !/📚|Rattrapage, jour/.test(d(m16)) && j17 && /📚 Anatomía 1\.2 — Rattrapage, jour 1 sur 10 : 8 temas finis aujourd’hui/.test(String(j17.input.description || '')) && /une minute par diapo, tes points sur ta feuille, puis tu importes ses cartes dans Anki/.test(d(j17)) && /elles sont prêtes, Claude te les envoie/.test(d(j17)), 'le mercredi 16, 05:30 : plus de tema ; le vendredi 18, 05:30 : Anatomía 1.2, jour 1 sur 10, une minute par diapo et les cartes prêtes (' + d(j17).slice(0, 90) + ')');
  ok(b16 && /🍲 Batch \(session du mardi\)/.test(String(b16.input.summary)) && String(b16.input.endTime).startsWith('2026-12-16T13:05') && /que la fièvre a sautée/.test(d(b16)) && /800 g/.test(d(b16)), 'le mercredi 16, 12:20 → 13:05 : le batch d\'hier soir, sans courses (' + d(b16).slice(0, 90) + ')');
  ok(d16 && /Déjeuner/.test(String(d16.input.summary)) && /Le batch se termine/.test(d(d16)) && /Les sept autres au frigo/.test(d(d16)), 'le mercredi 16, 13:05 : le déjeuner, la première portion du batch (' + d(d16).slice(0, 90) + ')');
  ok(!crees.some(a => String(a.input.startTime).startsWith('2026-12-16') && /Micro-sieste/.test(String(a.input.summary))), 'pas de micro-sieste le mercredi 16 : le batch a pris sa place');
  const p23 = c('2026-12-23T15:00'), w30 = c('2026-12-31T18:00');
  ok(p23 && /Lire/.test(String(p23.input.summary)) && String(p23.input.endTime).startsWith('2026-12-23T18:00') && /📚 Biología 2 \(fin\) · Biología 3 · Biología 4/.test(d(p23)), 'le mercredi 23, 15:00 → 18:00 : un seul « Lire » à la place de la boutique, la fin de Biología 2, puis Biología 3 et 4, et le début du 5 (' + d(p23).slice(0, 90) + ')');
  ok(!crees.some(a => /Projets perso/.test(String(a.input.summary)) && String(a.input.startTime) < '2027-01-21'), 'aucun bloc de projet n\'est posé jusqu\'au dernier examen, le 20 janvier');
  ok(w30 && /Réexpliquer/.test(String(w30.input.summary)) && !/📚|Rattrapage, jour/.test(d(w30)), 'le jeudi 31, 18:00 : Réexpliquer, sans tema -- tout est lu le dimanche 27 (' + d(w30).slice(0, 90) + ')');
  await ctx.close();
}

console.log('\n== 2 quinvicies) 15 décembre, 14:20, plus de boutique avant les examens : une reconstruction faite le 15 à 13:25 (taches: 24) repart une fois ; les blocs de projet partent ==');
{
  /* 15 décembre, vers 14:20, ses mots : « non mais tu as pas compris, je veux pas de boutique jusque apres les exmanes que
     des revisoons je veux. et je veux aller dans le détail de chaque cours, je veux pas viser le 5 ». Plus aucun bloc de
     projet jusqu'au dernier examen, le mercredi 20 janvier (ETUDE_SANS_BOUTIQUE_DES) : chacun passe à l'étude -- un nom
     d'étude libre, ou fondu dans le bloc d'étude qui le précède ; après un bloc qui n'est pas de l'étude, le bloc d'étude
     suivant commence plus tôt. 1 h 30 par tema et 25 cartes environ : les 81 le mercredi 30 vers 18:40. Son agenda porte
     encore ce que la reconstruction de 13:25 (taches: 24) a posé : les six blocs de projet à venir (le dimanche 20 à 17:30,
     le mercredi 23 à 15:00 et à 16:00, le lundi 28 à 17:00, le mercredi 30 et le mardi 5 janvier à 16:00), les blocs
     d'étude voisins à leur ancienne heure, et l'« Anki matinal » du mercredi 16 à l'ancienne consigne (1 h par tema, 15
     cartes). Une Batcave ouverte à 14:45 relit chaque jour une fois, du 15 décembre au 24 janvier (41 jours) : les blocs de
     projet partent ; les « Cartes d'erreurs » du dimanche 20 vont jusqu'à 19:00, le « Lire » du mercredi 23 prend 15:00 →
     18:00, le « Réexpliquer » du lundi 28 commence à 17:00 ; l'« Anki matinal » du 16 prend la consigne du jour ; rien
     n'est posé le mardi 15, malade. Depuis 15:41 (l'ordre des examens), le « Lire » du 23 porte Epidemiología 11 à 13,
     le mercredi 16 est le jour 1 sur 13, et le mercredi 30 n'a plus de tema : la révision d'examen. */
  const { ctx, fr, page } = await ouvrir('2026-12-15T14:45:00+01:00', Object.assign({}, ACTIF, RELEVE_JANVIER, {'batcave-gcal-nettoyage-janvier': {date:'2026-11-12', retires:124}, 'batcave-gcal-reconstruction': {date:'2026-12-15', quand:'2026-12-15T12:25:00.000Z', programme:'2026-12-02', taches:24, jours:41, du:'2026-12-15', au:'2027-01-24'}}));
  const ev = (id, iso, titre, de, a, desc) => ({id: id + '_' + iso.replace(/-/g, ''), recurringEventId: id, summary: '🦇 ' + titre, description: desc || 'Bloc du planning Batcave.', start:{dateTime: iso + 'T' + de + ':00+01:00', timeZone:'Europe/Madrid'}, end:{dateTime: iso + 'T' + a + ':00+01:00', timeZone:'Europe/Madrid'}, status:'confirmed'});
  const AVANT = [
    ev('ankim', '2026-12-16', 'Anki matinal', '05:30', '06:30', 'Lance le Pomodoro « Anki matinal ». 📚 Anatomía 1.1 — Rattrapage, jour 1 sur 11 : 8 temas finis aujourd’hui, 9 h 05 au minuteur. Le rattrapage repart ce matin avec Anatomía 1.1, à 1 h par tema — 15 cartes. Bloc du planning Batcave.'),
    ev('cartes', '2026-12-20', 'Cartes d\'erreurs de la semaine', '16:30', '17:30'), ev('pp3', '2026-12-20', 'Projets perso 3', '17:30', '19:00'),
    ev('pp3', '2026-12-23', 'Projets perso 3', '15:00', '16:00'), ev('ppm', '2026-12-23', 'Projets perso matinal', '16:00', '17:00'), ev('lire', '2026-12-23', 'Lire', '17:00', '18:00'),
    ev('pp5', '2026-12-28', 'Projets perso 5', '17:00', '18:00'), ev('reexp', '2026-12-28', 'Réexpliquer', '18:00', '19:00'),
    ev('pp5', '2026-12-30', 'Projets perso 5', '16:00', '17:00'), ev('pp5', '2027-01-05', 'Projets perso 5', '16:00', '17:00')];
  await fr.evaluate(m => { window.__gcalEvents.push(...m); }, AVANT);
  await page.clock.runFor(7000);
  await fr.waitForFunction(n => { try{ return (JSON.parse(localStorage.getItem('batcave-gcal-reconstruction')) || {}).taches === n; }catch(e){ return false; } }, TACHES, {timeout:90000}).catch(() => {});
  await page.waitForTimeout(500);
  const rec = await local(fr, 'batcave-gcal-reconstruction');
  ok(rec && rec.taches === TACHES && rec.du === '2026-12-15' && rec.au === '2027-01-24' && rec.jours === 41, 'elle repart une fois, du mardi 15 au 24 janvier : ' + JSON.stringify(rec && {taches: rec.taches, du: rec.du, au: rec.au, jours: rec.jours}));
  const sup = (await appels(fr, 'delete_event')).map(a => a.input.eventId);
  ok(['pp3_20261220', 'pp3_20261223', 'ppm_20261223', 'pp5_20261228', 'pp5_20261230', 'pp5_20270105'].every(id => sup.includes(id)), 'les six blocs de projet à venir partent, du dimanche 20 au mardi 5 janvier (' + sup.filter(id => /^pp/.test(id)).join(', ') + ')');
  /* 17 décembre, 13:29 (« hier j'ai dormi à 22 h et je viens juste de me réveiller ») et 13:55 (« J'ai annulé mon voyage au
     Luxembourg, hein, du coup. Je reste à Alicante. Donc le 28 et le 29, je révise ») : le lundi 28 n'est plus en famille --
     son « Réexpliquer » reste et prend 17:00 → 19:00 ; « jour 1 sur 11 » le jeudi 17 à 13:00, Anatomía 1.2 ; le mercredi 23
     à 15:00, la fin de Biología 3. */
  ok(!['ankim_20261216', 'cartes_20261220', 'lire_20261223', 'reexp_20261228'].some(id => sup.includes(id)), 'les blocs d\'étude restent : ils sont repris, pas recréés -- le « Réexpliquer » du lundi 28 aussi, à Alicante');
  const crees = await appels(fr, 'create_event');
  ok(!crees.some(a => /Projets perso/.test(String(a.input.summary)) && String(a.input.startTime) < '2027-01-21'), 'aucun bloc de projet n\'est posé jusqu\'au dernier examen, le 20 janvier');
  ok(!crees.some(a => String(a.input.startTime).startsWith('2026-12-15')), 'rien n\'est posé le mardi 15, malade');
  const majs = await appels(fr, 'update_event');
  const maj = id => majs.filter(a => a.input.eventId === id).reduce((o, a) => Object.assign(o, a.input), {});
  const t = (x, k) => String((x && x[k]) || '');
  const m16 = maj('ankim_20261216'), c20 = maj('cartes_20261220'), l23 = maj('lire_20261223'), j17 = crees.find(a => String(a.input.startTime).startsWith('2026-12-18T05:30')), r28 = maj('reexp_20261228');
  ok(t(m16, 'description') && !/📚|Rattrapage, jour/.test(t(m16, 'description')) && j17 && /📚 Anatomía 1\.2 — Rattrapage, jour 1 sur 10 : 8 temas finis aujourd’hui/.test(String(j17.input.description || '')), 'le mercredi 16, 05:30 : l\'« Anki matinal » prend la consigne ordinaire du bloc, sans tema ; le vendredi 18, 05:30 : jour 1 sur 10, Anatomía 1.2 (' + t(m16, 'description').slice(0, 90) + ')');
  ok(t(c20, 'startTime').startsWith('2026-12-20T16:30') && t(c20, 'endTime').startsWith('2026-12-20T19:00'), 'le dimanche 20 : les « Cartes d\'erreurs » de 16:30 vont jusqu\'à 19:00, le bloc de projet fondu dedans (' + t(c20, 'startTime') + ' → ' + t(c20, 'endTime') + ')');
  ok(t(l23, 'startTime').startsWith('2026-12-23T15:00') && t(l23, 'endTime').startsWith('2026-12-23T18:00') && /📚 Biología 2 \(fin\) · Biología 3 · Biología 4/.test(t(l23, 'description')), 'le mercredi 23 : le « Lire » prend 15:00 → 18:00, à la place des deux blocs de la boutique (' + t(l23, 'startTime') + ' → ' + t(l23, 'endTime') + ')');
  ok(t(r28, 'startTime').startsWith('2026-12-28T17:00') && t(r28, 'endTime').startsWith('2026-12-28T19:00') && !crees.some(a => String(a.input.startTime).startsWith('2026-12-28T17:00')) && !crees.some(a => /En famille/.test(String(a.input.summary))), 'le lundi 28, à Alicante : son « Réexpliquer » prend 17:00 → 19:00, le bloc de projet fondu dedans -- plus d\'« En famille » (' + t(r28, 'startTime') + ' → ' + t(r28, 'endTime') + ')');
  const w30 = crees.find(a => String(a.input.startTime).startsWith('2026-12-30T18:00')), v01 = crees.find(a => String(a.input.startTime).startsWith('2027-01-01T18:00'));
  ok(w30 && !/📚|Rattrapage, jour/.test(String(w30.input.description || '')) && v01 && !/📚|Rattrapage, jour/.test(String(v01.input.description || '')), 'le mercredi 30 et le vendredi 1er, 18:00 : plus de tema -- tout est lu le dimanche 27 (sans dates d\'examen enregistrées, la consigne ordinaire du bloc) (' + String((v01 && v01.input.description) || '').slice(0, 90) + ')');
  await ctx.close();
}

console.log('\n== 2 sexvicies) 15 décembre, 15:41, « pas le 30, c\'est trop tard » : une reconstruction faite le 15 à 14:45 (taches: 25) repart une fois ; le rattrapage suit l\'ordre des examens ==');
{
  /* 15 décembre, 15:41, ses mots : « non pas le 30 cest trop tard, je ne peux pas finir si tard ». 1 h 30 par tema et 25
     cartes restent ; la file suit l'ordre des examens : Anatomía finie le lundi 21 vers 13:40, Epidemiología le vendredi
     25, Biología le lundi 28 vers 13:30 ; Documentación et Antropología du mercredi 13 janvier au soir, après l'examen de
     Biología, au samedi 16 (rattrapageJanvier). Son agenda porte ce que la reconstruction de 14:45 (taches: 25) a posé :
     l'« Anki matinal » du 16 au « jour 1 sur 15 », Biología 4 le lundi 21 à 13:00, Documentación 2 le mardi 29 à 10:00, la
     révision le mercredi 13 janvier à 17:00 et le samedi 16 à 07:20. Une Batcave ouverte à 16:10 relit chaque jour une
     fois, du 15 décembre au 24 janvier (41 jours) : chaque bloc prend le tema du nouveau plan, le mardi 29 la révision
     d'examen. */
  const EXAMENS = {'batcave-examens': {'Anatomía I':'2027-01-07', 'Epidemiología':'2027-01-11', 'Biología celular':'2027-01-13', 'Documentación':'2027-01-18', 'Antropología':'2027-01-20'},
                   'batcave-examens-heures': {'Anatomía I':{debut:'13:30', fin:'15:30'}, 'Epidemiología':{debut:'08:30', fin:'10:30'}, 'Biología celular':{debut:'13:30', fin:'15:30'}, 'Documentación':{debut:'08:30', fin:'10:30'}, 'Antropología':{debut:'08:30', fin:'10:30'}}};
  const { ctx, fr, page } = await ouvrir('2026-12-15T16:10:00+01:00', Object.assign({}, ACTIF, RELEVE_JANVIER, EXAMENS, {'batcave-gcal-nettoyage-janvier': {date:'2026-11-12', retires:124}, 'batcave-gcal-reconstruction': {date:'2026-12-15', quand:'2026-12-15T13:45:00.000Z', programme:'2026-12-02', taches:25, jours:41, du:'2026-12-15', au:'2027-01-24'}}));
  const ev = (id, iso, titre, de, a, desc) => ({id: id + '_' + iso.replace(/-/g, ''), recurringEventId: id, summary: '🦇 ' + titre, description: desc || 'Bloc du planning Batcave.', start:{dateTime: iso + 'T' + de + ':00+01:00', timeZone:'Europe/Madrid'}, end:{dateTime: iso + 'T' + a + ':00+01:00', timeZone:'Europe/Madrid'}, status:'confirmed'});
  const AVANT = [
    ev('ankim', '2026-12-16', 'Anki matinal', '05:30', '06:30', 'Lance le Pomodoro « Anki matinal ». 📚 Anatomía 1.1 — Rattrapage, jour 1 sur 15 : 5 temas finis aujourd’hui, 9 h 20 au minuteur. Tous tes blocs d’étude comptent : les 81 le mercredi 30 vers 18:40. Bloc du planning Batcave.'),
    ev('qo', '2026-12-21', 'Question ouverte ou autre', '13:00', '14:00', 'Lance le Pomodoro « Question ouverte ou autre ». 📚 Biología 4 — 13:00 → 14:00 : Biología 4. Bloc du planning Batcave.'),
    ev('etav', '2026-12-29', 'Étudier en avance', '10:00', '11:20', 'Lance le Pomodoro « Étudier en avance ». 📚 Documentación 2 — 10:00 → 11:20 : Documentación 2. Bloc du planning Batcave.'),
    ev('lire', '2027-01-13', 'Lire', '17:00', '18:00', 'Lance le Pomodoro « Lire ». Documentación, le lundi 18 janvier (J-5) : relis dans le cours le tema que tu as le moins bien redit. Bloc du planning Batcave.'),
    ev('anki2', '2027-01-16', 'Anki 2', '07:20', '09:00', 'Lance le Pomodoro « Anki 2 ». Toutes tes cartes dues de dentaire. Bloc du planning Batcave.')];
  await fr.evaluate(m => { window.__gcalEvents.push(...m); }, AVANT);
  await page.clock.runFor(7000);
  await fr.waitForFunction(n => { try{ return (JSON.parse(localStorage.getItem('batcave-gcal-reconstruction')) || {}).taches === n; }catch(e){ return false; } }, TACHES, {timeout:90000}).catch(() => {});
  await page.waitForTimeout(500);
  const rec = await local(fr, 'batcave-gcal-reconstruction');
  ok(rec && rec.taches === TACHES && rec.du === '2026-12-15' && rec.au === '2027-01-24' && rec.jours === 41, 'elle repart une fois, du mardi 15 au 24 janvier : ' + JSON.stringify(rec && {taches: rec.taches, du: rec.du, au: rec.au, jours: rec.jours}));
  const sup = (await appels(fr, 'delete_event')).map(a => a.input.eventId);
  ok(!['ankim_20261216', 'qo_20261221', 'etav_20261229', 'lire_20270113', 'anki2_20270116'].some(id => sup.includes(id)), 'les blocs restent : ils sont repris, pas recréés -- l\'« Étudier en avance » du mardi 29 aussi, à Alicante');
  const crees = await appels(fr, 'create_event');
  ok(!crees.some(a => String(a.input.startTime).startsWith('2026-12-15')), 'rien n\'est posé le mardi 15, malade');
  const majs = await appels(fr, 'update_event');
  const maj = id => majs.filter(a => a.input.eventId === id).reduce((o, a) => Object.assign(o, a.input), {});
  const t = (x, k) => String((x && x[k]) || '');
  const m16 = maj('ankim_20261216'), q21 = maj('qo_20261221'), l13 = maj('lire_20270113'), a16 = maj('anki2_20270116'), e29 = maj('etav_20261229'), j17 = crees.find(a => String(a.input.startTime).startsWith('2026-12-18T05:30'));
  /* 15 décembre, 16:59 : la Batcave suit le plan à 40 cartes -- jour 1 sur 16, Anatomía jusqu'au mercredi 23 ; le lundi 21
     à 13:00, la fin d'Anatomía 11 ; le mardi 29 à 10:00, encore Biología (la fin de Biología 4, puis Biología 5).
     16 décembre, 15:40 (le rythme réel) : le mercredi 16 n'a plus de tema, le jour 1 sur 11 est le jeudi 17 (Anatomía
     jusqu'au samedi 19) ; le lundi 21 à 13:00, Epidemiología 16 ; le mardi 29, en famille : son « Étudier en avance »
     part ; janvier n'a plus de rattrapage -- le mercredi 13 à 17:00 et le samedi 16 à 07:20, la révision de
     Documentación.
     17 décembre, 13:29 (« hier j'ai dormi à 22 h et je viens juste de me réveiller ») et 13:55 (« J'ai annulé mon voyage au
     Luxembourg, hein, du coup. Je reste à Alicante. Donc le 28 et le 29, je révise ») : le jour 1 sur 11 est le jeudi 17 à 13:00
     (Anatomía 1.2, Anatomía jusqu'au dimanche 20) ; le lundi 21 à 13:00, Epidemiología 6 ; le mardi 29, à Alicante,
     son « Étudier en avance » reste et révise Anatomía I (J-9), plus d'« En famille ». */
  ok(t(m16, 'description') && !/📚|Rattrapage, jour/.test(t(m16, 'description')) && j17 && /📚 Anatomía 1\.2 — Rattrapage, jour 1 sur 10 : 8 temas finis aujourd’hui/.test(String(j17.input.description || '')) && /dans l’ordre des examens : Anatomía jusqu’au dimanche 20/.test(String(j17.input.description || '')), 'le mercredi 16, 05:30 : plus de tema ; le vendredi 18, 05:30 : jour 1 sur 10 -- dans l\'ordre des examens, Anatomía jusqu\'au dimanche 20 (' + String((j17 && j17.input.description) || '').slice(0, 110) + ')');
  ok(/📚 Epidemiología 6 — 13:00 → 13:46 : Epidemiología 6 · Medidas de asociación y contraste de hipótesis \(46 diapos\)\./.test(t(q21, 'description')), 'le lundi 21, 13:00 : Epidemiología 6 -- Anatomía est finie le dimanche 20 (' + t(q21, 'description').slice(0, 110) + ')');
  ok(/Révision d’examen — Anatomía I, le jeudi 7 janvier \(J-9\)/.test(t(e29, 'description')) && crees.some(a => String(a.input.startTime).startsWith('2026-12-29T09:00') && /Anki 2/.test(String(a.input.summary)) && /Anatomía I, le jeudi 7 janvier \(J-9\), un tema de tête/.test(String(a.input.description || ''))) && !crees.some(a => /En famille/.test(String(a.input.summary))), 'le mardi 29, à Alicante : la révision d\'Anatomía I (J-9), dans son « Étudier en avance » de 10:00 et l\'« Anki 2 » de 09:00 -- plus d\'« En famille » (' + t(e29, 'description').slice(0, 90) + ')');
  ok(/Documentación, le lundi 18 janvier \(J-5\) : relis dans le cours le tema que tu as le moins bien redit/.test(t(l13, 'description')) && !/📚|Rattrapage, jour/.test(t(l13, 'description')), 'le mercredi 13 janvier, 17:00, après l\'examen de Biología : la révision de Documentación (J-5) -- plus de rattrapage en janvier (' + t(l13, 'description').slice(0, 110) + ')');
  ok(/Toutes tes cartes dues de dentaire, les révisions d’abord/.test(t(a16, 'description')) && /Documentación, le lundi 18 janvier \(J-2\)/.test(t(a16, 'description')) && !/📚|Rattrapage, jour/.test(t(a16, 'description')), 'le samedi 16 janvier, 07:20 : tes cartes dues, puis Documentación de tête (J-2) -- plus de rattrapage en janvier (' + t(a16, 'description').slice(0, 110) + ')');
  await ctx.close();
}

console.log('\n== 2 septvicies) 15 décembre, 16:59, « 25 cartes par tema cest pas assez » : une reconstruction faite le 15 à 16:00 (taches: 26) repart une fois ; 40 cartes et 1 h 45 par tema ==');
{
  /* 15 décembre, 16:59, ses mots : « je pense meme que 25 cartes par tema cest pas assez, il m'en faut plus pour que ca soit
     parfait ». 17:05 : 40 cartes environ et 1 h 45 par tema (Antropología : 20 cartes et 1 h 15) ; l'ordre des examens reste
     -- Anatomía finie le mercredi 23 vers 10:45, Epidemiología le lundi 28 vers 11:25, Biología le jeudi 31 vers 18:45, le
     jour du retour ; Documentación et Antropología du mercredi 13 janvier au soir au samedi 16 (vers 18:15). Son agenda
     porte ce que la reconstruction de 16:00 (taches: 26) a posé : l'« Anki matinal » du 16 au « jour 1 sur 13 », la fin
     d'Anatomía 15 le lundi 21 à 13:00, la révision le mardi 29 à 10:00 et le jeudi 31 à 18:00. Une Batcave ouverte à 17:20
     relit chaque jour une fois, du 15 décembre au 24 janvier (41 jours) : chaque bloc prend le tema du nouveau plan.
     16 décembre, 15:40 (le rythme réel) : le nouveau plan est celui du 16 -- le mercredi 16 sans tema, le jour 1 sur 11
     le jeudi 17 ; le lundi 21 à 13:00, Epidemiología 16 ; le mardi 29, en famille, son « Étudier en avance » part ; le
     jeudi 31 à 18:00, la révision de Biología ; le samedi 16 janvier, la révision de Documentación.
     17 décembre, 13:29 (« hier j'ai dormi à 22 h et je viens juste de me réveiller ») et 13:55 (« J'ai annulé mon voyage au
     Luxembourg, hein, du coup. Je reste à Alicante. Donc le 28 et le 29, je révise ») : le jour 1 sur 11 est le jeudi 17 à 13:00,
     Anatomía 1.2 ; le lundi 21 à 13:00, Epidemiología 6 ; le mardi 29, à Alicante, son « Étudier en avance » reste
     et révise Anatomía I (J-9), plus d'« En famille ». */
  const EXAMENS = {'batcave-examens': {'Anatomía I':'2027-01-07', 'Epidemiología':'2027-01-11', 'Biología celular':'2027-01-13', 'Documentación':'2027-01-18', 'Antropología':'2027-01-20'},
                   'batcave-examens-heures': {'Anatomía I':{debut:'13:30', fin:'15:30'}, 'Epidemiología':{debut:'08:30', fin:'10:30'}, 'Biología celular':{debut:'13:30', fin:'15:30'}, 'Documentación':{debut:'08:30', fin:'10:30'}, 'Antropología':{debut:'08:30', fin:'10:30'}}};
  const { ctx, fr, page } = await ouvrir('2026-12-15T17:20:00+01:00', Object.assign({}, ACTIF, RELEVE_JANVIER, EXAMENS, {'batcave-gcal-nettoyage-janvier': {date:'2026-11-12', retires:124}, 'batcave-gcal-reconstruction': {date:'2026-12-15', quand:'2026-12-15T15:00:00.000Z', programme:'2026-12-02', taches:26, jours:41, du:'2026-12-15', au:'2027-01-24'}}));
  const ev = (id, iso, titre, de, a, desc) => ({id: id + '_' + iso.replace(/-/g, ''), recurringEventId: id, summary: '🦇 ' + titre, description: desc || 'Bloc du planning Batcave.', start:{dateTime: iso + 'T' + de + ':00+01:00', timeZone:'Europe/Madrid'}, end:{dateTime: iso + 'T' + a + ':00+01:00', timeZone:'Europe/Madrid'}, status:'confirmed'});
  const AVANT = [
    ev('ankim', '2026-12-16', 'Anki matinal', '05:30', '06:30', 'Lance le Pomodoro « Anki matinal ». 📚 Anatomía 1.1 — Rattrapage, jour 1 sur 13 : 5 temas finis aujourd’hui, 8 h 35 au minuteur. Bloc du planning Batcave.'),
    ev('qo', '2026-12-21', 'Question ouverte ou autre', '13:00', '14:00', 'Lance le Pomodoro « Question ouverte ou autre ». 📚 Anatomía 15 (fin) · Epidemiología 1 — 13:00 → 13:40 : la fin d’Anatomía 15. Bloc du planning Batcave.'),
    ev('etav', '2026-12-29', 'Étudier en avance', '10:00', '11:20', 'Lance le Pomodoro « Étudier en avance ». Révision d’examen — Anatomía I, le jeudi 7 janvier (J-9) d’abord. Bloc du planning Batcave.'),
    ev('reexp', '2026-12-31', 'Réexpliquer', '18:00', '19:00', 'Lance le Pomodoro « Réexpliquer ». Réexpliquer — Biología celular, le mercredi 13 janvier (J-13). Bloc du planning Batcave.'),
    ev('anki2', '2027-01-16', 'Anki 2', '07:20', '09:00', 'Lance le Pomodoro « Anki 2 ». 📚 Antropología 9 (fin) · Antropología 10. Bloc du planning Batcave.')];
  await fr.evaluate(m => { window.__gcalEvents.push(...m); }, AVANT);
  await page.clock.runFor(7000);
  await fr.waitForFunction(n => { try{ return (JSON.parse(localStorage.getItem('batcave-gcal-reconstruction')) || {}).taches === n; }catch(e){ return false; } }, TACHES, {timeout:90000}).catch(() => {});
  await page.waitForTimeout(500);
  const rec = await local(fr, 'batcave-gcal-reconstruction');
  ok(rec && rec.taches === TACHES && rec.du === '2026-12-15' && rec.au === '2027-01-24' && rec.jours === 41, 'elle repart une fois, du mardi 15 au 24 janvier : ' + JSON.stringify(rec && {taches: rec.taches, du: rec.du, au: rec.au, jours: rec.jours}));
  const sup = (await appels(fr, 'delete_event')).map(a => a.input.eventId);
  ok(!['ankim_20261216', 'qo_20261221', 'etav_20261229', 'reexp_20261231', 'anki2_20270116'].some(id => sup.includes(id)), 'les blocs restent : ils sont repris, pas recréés -- l\'« Étudier en avance » du mardi 29 aussi, à Alicante');
  const crees = await appels(fr, 'create_event');
  ok(!crees.some(a => String(a.input.startTime).startsWith('2026-12-15')), 'rien n\'est posé le mardi 15, malade');
  const majs = await appels(fr, 'update_event');
  const maj = id => majs.filter(a => a.input.eventId === id).reduce((o, a) => Object.assign(o, a.input), {});
  const t = (x, k) => String((x && x[k]) || '');
  const m16 = maj('ankim_20261216'), q21 = maj('qo_20261221'), r31 = maj('reexp_20261231'), a16 = maj('anki2_20270116'), e29 = maj('etav_20261229'), j17 = crees.find(a => String(a.input.startTime).startsWith('2026-12-18T05:30'));
  ok(t(m16, 'description') && !/📚|Rattrapage, jour/.test(t(m16, 'description')) && j17 && /📚 Anatomía 1\.2 — Rattrapage, jour 1 sur 10 : 8 temas finis aujourd’hui/.test(String(j17.input.description || '')) && /une minute par diapo, tes points sur ta feuille, puis tu importes ses cartes dans Anki/.test(String(j17.input.description || '')) && /elles sont prêtes, Claude te les envoie/.test(String(j17.input.description || '')) && /Antropología jusqu’au dimanche 27\. Hier, seul le 1\.1 était fait/.test(String(j17.input.description || '')), 'le mercredi 16, 05:30 : plus de tema ; le vendredi 18, 05:30 : jour 1 sur 10, une minute par diapo, les cartes prêtes, tout lu le dimanche 27, à Alicante (' + String((j17 && j17.input.description) || '').slice(0, 110) + ')');
  ok(/📚 Epidemiología 6 — 13:00 → 13:46 : Epidemiología 6 · Medidas de asociación y contraste de hipótesis \(46 diapos\)\./.test(t(q21, 'description')), 'le lundi 21, 13:00 : Epidemiología 6 -- Anatomía est finie le dimanche 20 (' + t(q21, 'description').slice(0, 110) + ')');
  ok(/Révision d’examen — Anatomía I, le jeudi 7 janvier \(J-9\)/.test(t(e29, 'description')) && crees.some(a => String(a.input.startTime).startsWith('2026-12-29T09:00') && /Anki 2/.test(String(a.input.summary)) && /Anatomía I, le jeudi 7 janvier \(J-9\), un tema de tête/.test(String(a.input.description || ''))) && !crees.some(a => /En famille/.test(String(a.input.summary))), 'le mardi 29, à Alicante : la révision d\'Anatomía I (J-9), dans son « Étudier en avance » de 10:00 et l\'« Anki 2 » de 09:00 -- plus d\'« En famille » (' + t(e29, 'description').slice(0, 90) + ')');
  ok(/Réexpliquer — Biología celular, le mercredi 13 janvier \(J-13\)/.test(t(r31, 'description')) && !/📚|Rattrapage, jour/.test(t(r31, 'description')), 'le jeudi 31, 18:00 : Réexpliquer Biología celular (J-13) -- tout est lu depuis le dimanche 27 (' + t(r31, 'description').slice(0, 110) + ')');
  ok(/Toutes tes cartes dues de dentaire, les révisions d’abord/.test(t(a16, 'description')) && /Documentación, le lundi 18 janvier \(J-2\)/.test(t(a16, 'description')) && !/📚|Rattrapage, jour/.test(t(a16, 'description')), 'le samedi 16 janvier, 07:20 : tes cartes dues, puis Documentación de tête (J-2) -- plus de rattrapage en janvier (' + t(a16, 'description').slice(0, 110) + ')');
  await ctx.close();
}

console.log('\n== 2 octovicies) 16 décembre, 15:40, le rythme réel : une reconstruction faite le 16 (taches: 27) repart une fois ; depuis le 17, le jeudi 17 tel qu\'il est vécu, le 28 et le 29 à l\'étude ==');
{
  /* 16 décembre, 15:40, ses mots : « Je stresse à mort wallah j'ai trop de retard », puis « Je peux faire comment j'en ai
     marre j'ai l'impression que je vais rater ». Le rythme réel : une minute par diapo, ses cartes prêtes (il ne les écrit
     plus) ; tout est lu le dimanche 27 vers 10:30, Documentación et Antropología comprises ; le lundi 28 et le mardi 29 en
     famille, sans étude. Son agenda porte ce que la reconstruction du 16 au matin (taches: 27) a posé, et le jeudi 17 écrit
     à la main aux heures de la grille. Une Batcave ouverte le jeudi 17 à 05:20 relit chaque jour une fois, du 17 décembre au
     24 janvier (39 jours) : les blocs du jeudi gardent leurs heures et prennent les mots de la Batcave ; le « Réexpliquer »
     du lundi 28 et l'« Étudier en avance » du mardi 29 partent.
     17 décembre, 13:29 : « hier j'ai dormi à 22 h et je viens juste de me réveiller » ; 13:55 : « J'ai annulé mon voyage au
     Luxembourg, hein, du coup. Je reste à Alicante. Donc le 28 et le 29, je révise ». Le scénario garde son intention (un
     relevé à 27 repart une fois, du 17 décembre au 24 janvier), mais ce qu'il attend des jours suit la Batcave d'aujourd'hui :
     le jeudi 17 commence à 13:00 (REVEILS_DATES), l'« Anki 1 » de 05:30 part et rien n'est posé avant 13:00 ; le
     « Réexpliquer » de 13:00 ouvre le jour 1 sur 11 par l'Anatomía 1.2 ; le « Lire » écrit à la main passe à 20:25 → 22:25
     (2.1 I, 2.1 II, 2.2) ; le lundi 21 à 13:00, Epidemiología 9 et 10 ; tout est lu le dimanche 27 à 09:38 ; le
     « Réexpliquer » du 28 et l'« Étudier en avance » du 29 restent et révisent, sans aucun « En famille ». */
  const EXAMENS = {'batcave-examens': {'Anatomía I':'2027-01-07', 'Epidemiología':'2027-01-11', 'Biología celular':'2027-01-13', 'Documentación':'2027-01-18', 'Antropología':'2027-01-20'},
                   'batcave-examens-heures': {'Anatomía I':{debut:'13:30', fin:'15:30'}, 'Epidemiología':{debut:'08:30', fin:'10:30'}, 'Biología celular':{debut:'13:30', fin:'15:30'}, 'Documentación':{debut:'08:30', fin:'10:30'}, 'Antropología':{debut:'08:30', fin:'10:30'}}};
  const { ctx, fr, page } = await ouvrir('2026-12-17T05:20:00+01:00', Object.assign({}, ACTIF, RELEVE_JANVIER, EXAMENS, {'batcave-gcal-nettoyage-janvier': {date:'2026-11-12', retires:124}, 'batcave-gcal-reconstruction': {date:'2026-12-16', quand:'2026-12-16T04:30:00.000Z', programme:'2026-12-02', taches:27, jours:40, du:'2026-12-16', au:'2027-01-24'}}));
  const ev = (id, iso, titre, de, a, desc) => ({id: id + '_' + iso.replace(/-/g, ''), recurringEventId: id, summary: '🦇 ' + titre, description: desc || 'Bloc du planning Batcave.', start:{dateTime: iso + 'T' + de + ':00+01:00', timeZone:'Europe/Madrid'}, end:{dateTime: iso + 'T' + a + ':00+01:00', timeZone:'Europe/Madrid'}, status:'confirmed'});
  const AVANT = [
    ev('anki1', '2026-12-17', 'Anki 1', '05:30', '06:30', 'Anatomía 2.1 II, une minute par diapo, puis tes cartes du 2.1. Bloc du planning Batcave.'),
    ev('lire', '2026-12-17', 'Lire', '07:20', '09:00', 'Anatomía 2.2 puis 2.3, une minute par diapo. Bloc du planning Batcave.'),
    ev('qo', '2026-12-21', 'Question ouverte ou autre', '13:00', '14:00', 'Lance le Pomodoro « Question ouverte ou autre ». 📚 Anatomía 11 (fin) — 13:00 → 13:45 : la fin d’Anatomía 11. Bloc du planning Batcave.'),
    ev('reexp', '2026-12-28', 'Réexpliquer', '17:00', '19:00', 'Lance le Pomodoro « Réexpliquer ». 📚 Epidemiología 9 — 17:00 → 18:00 : Epidemiología 9. Bloc du planning Batcave.'),
    ev('etav', '2026-12-29', 'Étudier en avance', '10:00', '11:20', 'Lance le Pomodoro « Étudier en avance ». 📚 Biología 4 (fin) · Biología 5. Bloc du planning Batcave.')];
  await fr.evaluate(m => { window.__gcalEvents.push(...m); }, AVANT);
  await page.clock.runFor(7000);
  await fr.waitForFunction(n => { try{ return (JSON.parse(localStorage.getItem('batcave-gcal-reconstruction')) || {}).taches === n; }catch(e){ return false; } }, TACHES, {timeout:90000}).catch(() => {});
  await page.waitForTimeout(500);
  const rec = await local(fr, 'batcave-gcal-reconstruction');
  ok(rec && rec.taches === TACHES && rec.du === '2026-12-17' && rec.au === '2027-01-24' && rec.jours === 39, 'elle repart une fois, du jeudi 17 au 24 janvier : ' + JSON.stringify(rec && {taches: rec.taches, du: rec.du, au: rec.au, jours: rec.jours}));
  const sup = (await appels(fr, 'delete_event')).map(a => a.input.eventId);
  ok(sup.includes('anki1_20261217') && !['lire_20261217', 'qo_20261221', 'reexp_20261228', 'etav_20261229'].some(id => sup.includes(id)), 'l\'« Anki 1 » de 05:30 part (le jeudi 17 commence à 13:00) ; le « Lire » du 17, le bloc du lundi 21, le « Réexpliquer » du lundi 28 et l\'« Étudier en avance » du mardi 29 restent (' + sup.filter(id => /^(anki1|lire|qo|reexp|etav)_/.test(id)).join(', ') + ')');
  const crees = await appels(fr, 'create_event');
  ok(!crees.some(a => String(a.input.startTime).startsWith('2026-12-16')), 'rien n\'est reposé le mercredi 16, la veille');
  ok(!crees.some(a => /^2026-12-17T(0\d|1[0-2]):/.test(String(a.input.startTime))), 'le jeudi 17 : rien n\'est posé avant 13:00');
  const c13 = crees.find(a => String(a.input.startTime).startsWith('2026-12-18T05:30'));
  ok(c13 && /Anki 2/.test(String(c13.input.summary)) && /📚 Anatomía 1\.2 — Rattrapage, jour 1 sur 10 : 8 temas finis aujourd’hui, 7 h 35 au minuteur/.test(String(c13.input.description || '')) && /05:45 → 06:30 : Anatomía 1\.2 · Homeostasis II \(53 diapos\)/.test(String(c13.input.description || '')), 'le vendredi 18, 05:30 : l\'« Anki 2 » ouvre le jour 1 sur 10 -- ses cartes dues, puis Anatomía 1.2, 8 temas, 7 h 35 au minuteur (' + String((c13 && c13.input.description) || '').slice(0, 110) + ')');
  const majs = await appels(fr, 'update_event');
  const maj = id => majs.filter(a => a.input.eventId === id).reduce((o, a) => Object.assign(o, a.input), {});
  const t = (x, k) => String((x && x[k]) || '');
  const l17 = maj('lire_20261217'), q21 = maj('qo_20261221'), r28 = maj('reexp_20261228'), e29 = maj('etav_20261229');
  ok(!/📚/.test(t(l17, 'description')) && t(l17, 'startTime').startsWith('2026-12-17T20:25') && t(l17, 'endTime').startsWith('2026-12-17T22:25'), 'le jeudi 17 : le « Lire » écrit à la main passe à 20:25 → 22:25, sans tema depuis le 17 au soir (' + t(l17, 'startTime').slice(11, 16) + ' → ' + t(l17, 'endTime').slice(11, 16) + ', ' + t(l17, 'description').slice(0, 110) + ')');
  ok(/📚 Epidemiología 6 — 13:00 → 13:46 : Epidemiología 6 · Medidas de asociación y contraste de hipótesis \(46 diapos\)/.test(t(q21, 'description')), 'le lundi 21, 13:00 : Epidemiología 6 (' + t(q21, 'description').slice(0, 110) + ')');
  const etude = a => /📚|Rattrapage, jour|Révision d’examen|Réexpliquer —|Annales —/.test(String(a.input.description || ''));
  ok(/Réexpliquer — Biología celular, le mercredi 13 janvier \(J-16\)/.test(t(r28, 'description')) && /Révision d’examen — Anatomía I, le jeudi 7 janvier \(J-9\)/.test(t(e29, 'description')) && ['2026-12-28', '2026-12-29'].every(j => crees.some(a => String(a.input.startTime).startsWith(j) && etude(a))) && !crees.some(a => /^2026-12-2[89]/.test(String(a.input.startTime)) && /En famille/.test(String(a.input.summary))), 'le lundi 28 et le mardi 29, à Alicante : le « Réexpliquer » du 28 et l\'« Étudier en avance » du 29 restent et révisent, d\'autres blocs d\'étude s\'y ajoutent, aucun « En famille » (' + t(r28, 'description').slice(0, 70) + ' | ' + t(e29, 'description').slice(0, 70) + ')');
  const s27 = crees.find(a => String(a.input.startTime).startsWith('2026-12-27T09:20'));
  const a27 = crees.find(a => String(a.input.startTime).startsWith('2026-12-27T11:20'));
  ok(s27 && /Simulation dentaire/.test(String(s27.input.summary)) && /📚 Anki — 09:20 → 10:10 : la fin d’Anki/.test(String(s27.input.description || '')) && a27 && /Approfondir/.test(String(a27.input.summary)) && /11:28 → 12:16 : Antropología 10 · El siglo XX \(12 pages de résumé\)\. 12:16 → 12:20 : marge/.test(String(a27.input.description || '')), 'le dimanche 27 : à 09:20 la fin d\'Anki, puis Antropología 10 de 11:28 à 12:16 -- tout est lu à 12:16 (' + String((a27 && a27.input.description) || '').slice(0, 110) + ')');
  await ctx.close();
}

console.log('\n== 2 novovicies) 17 décembre, 13:55, le voyage au Luxembourg annulé : une reconstruction faite le 16 (taches: 28) repart une fois ; ce soir « Lire » de 20:25 à 22:25 et le coucher à 23:00, le 28 et le 29 à l\'étude ==');
{
  /* 17 décembre, 13:29 : « hier j'ai dormi à 22 h et je viens juste de me réveiller » ; 13:55 : « J'ai annulé mon voyage au
     Luxembourg, hein, du coup. Je reste à Alicante. Donc le 28 et le 29, je révise et je gagne le temps de voyage du 24 et
     du 31 ». Son agenda porte ce que la reconstruction du 16 (taches: 28) a posé : le soir du jeudi 17 à l'ancienne (« Clore
     le cours du jour » à 20:25, la douche à 20:45, le coucher à 21:35), le voyage du 24, « En famille » le 28, un rendez-vous
     le 29, le retour du 31 -- et un rendez-vous que la famille a posé elle-même, sans 🦇. Une Batcave ouverte le jeudi 17 à
     19:35 relit chaque jour une fois, du 17 décembre au 24 janvier (39 jours) : ce soir, « Lire » de 20:25 à 22:25 (2.1 I,
     2.1 II, 2.2), la douche à 22:25, le coucher à 23:00, sans doublon ; les blocs 🦇 du séjour partent, celui de la famille
     reste ; le 28 et le 29 portent des blocs d'étude ; l'« Anki 2 » du vendredi 18 ne parle plus du Luxembourg. */
  const EXAMENS = {'batcave-examens': {'Anatomía I':'2027-01-07', 'Epidemiología':'2027-01-11', 'Biología celular':'2027-01-13', 'Documentación':'2027-01-18', 'Antropología':'2027-01-20'},
                   'batcave-examens-heures': {'Anatomía I':{debut:'13:30', fin:'15:30'}, 'Epidemiología':{debut:'08:30', fin:'10:30'}, 'Biología celular':{debut:'13:30', fin:'15:30'}, 'Documentación':{debut:'08:30', fin:'10:30'}, 'Antropología':{debut:'08:30', fin:'10:30'}}};
  const { ctx, fr, page } = await ouvrir('2026-12-17T19:35:00+01:00', Object.assign({}, ACTIF, RELEVE_JANVIER, EXAMENS, {'batcave-gcal-nettoyage-janvier': {date:'2026-11-12', retires:124}, 'batcave-gcal-reconstruction': {date:'2026-12-16', quand:'2026-12-16T15:00:00.000Z', programme:'2026-12-02', taches:28, jours:40, du:'2026-12-16', au:'2027-01-24'}}));
  const ev = (id, iso, titre, de, a, desc) => ({id: id + '_' + iso.replace(/-/g, ''), recurringEventId: id, summary: '🦇 ' + titre, description: desc || 'Bloc du planning Batcave.', start:{dateTime: iso + 'T' + de + ':00+01:00', timeZone:'Europe/Madrid'}, end:{dateTime: iso + 'T' + a + ':00+01:00', timeZone:'Europe/Madrid'}, status:'confirmed'});
  const AVANT = [
    ev('clore', '2026-12-17', 'Clore le cours du jour', '20:25', '20:45'),
    ev('douche', '2026-12-17', '🚿 Douche du soir', '20:45', '21:00'),
    ev('ecran', '2026-12-17', '📖 Écran off — lecture papier', '21:00', '21:30'),
    ev('dents', '2026-12-17', 'Brossage de dents', '21:30', '21:35'),
    ev('coucher', '2026-12-17', 'Coucher', '21:35', '21:50'),
    ev('voyage', '2026-12-24', '✈️ Voyage vers le Luxembourg', '13:30', '19:00'),
    ev('famille', '2026-12-28', 'En famille', '17:00', '19:00'),
    ev('orl', '2026-12-29', '🩺 Rendez-vous ORL', '07:30', '09:30'),
    ev('retour', '2026-12-31', '✈️ Retour à Alicante', '05:45', '10:00'),
    {id:'rdvfamille_20261229', summary:'Rendez-vous (posé par la famille)', start:{dateTime:'2026-12-29T08:00:00+01:00', timeZone:'Europe/Luxembourg'}, end:{dateTime:'2026-12-29T09:00:00+01:00', timeZone:'Europe/Luxembourg'}, status:'confirmed'}];
  await fr.evaluate(m => { window.__gcalEvents.push(...m); }, AVANT);
  await page.clock.runFor(7000);
  await fr.waitForFunction(n => { try{ return (JSON.parse(localStorage.getItem('batcave-gcal-reconstruction')) || {}).taches === n; }catch(e){ return false; } }, TACHES, {timeout:90000}).catch(() => {});
  await page.waitForTimeout(500);
  const rec = await local(fr, 'batcave-gcal-reconstruction');
  ok(rec && rec.taches === TACHES && rec.du === '2026-12-17' && rec.au === '2027-01-24' && rec.jours === 39, 'elle repart une fois, du jeudi 17 au 24 janvier : ' + JSON.stringify(rec && {taches: rec.taches, du: rec.du, au: rec.au, jours: rec.jours}));
  const sup = (await appels(fr, 'delete_event')).map(a => a.input.eventId);
  ok(['clore_20261217', 'voyage_20261224', 'famille_20261228', 'orl_20261229', 'retour_20261231'].every(id => sup.includes(id)) && !sup.includes('rdvfamille_20261229'), '« Clore le cours du jour », le voyage du 24, « En famille » le 28, le rendez-vous 🦇 du 29 et le retour du 31 partent ; le rendez-vous posé par la famille reste (' + sup.join(', ') + ')');
  const majs = await appels(fr, 'update_event');
  const maj = id => majs.filter(a => a.input.eventId === id).reduce((o, a) => Object.assign(o, a.input), {});
  const t = (x, k) => String((x && x[k]) || '');
  const soir = ['douche', 'ecran', 'dents', 'coucher'].map(id => maj(id + '_20261217'));
  ok(['22:25', '22:40', '22:55', '23:00'].every((h, i) => t(soir[i], 'startTime').startsWith('2026-12-17T' + h)) && t(soir[3], 'endTime').startsWith('2026-12-17T23:15'), 'ce soir, les blocs déjà dans l\'agenda changent d\'heure : la douche à 22:25, l\'écran off à 22:40, les dents à 22:55, le coucher à 23:00 (' + soir.map(x => t(x, 'startTime').slice(11, 16)).join(' · ') + ')');
  const crees = await appels(fr, 'create_event');
  const l17 = crees.find(a => String(a.input.startTime).startsWith('2026-12-17T20:25'));
  ok(l17 && /Lire/.test(String(l17.input.summary)) && String(l17.input.endTime).startsWith('2026-12-17T22:25') && !/📚/.test(String(l17.input.description || '')), 'ce soir, 20:25 → 22:25 : « 🦇 Lire », sans tema depuis le 17 au soir (' + String((l17 && l17.input.description) || '').slice(0, 110) + ')');
  const vivants = await fr.evaluate(() => window.__gcalEvents.filter(e => e.status !== 'cancelled' && String(e.start.dateTime).startsWith('2026-12-17')).map(e => e.start.dateTime.slice(11, 16) + ' ' + e.summary).sort());
  ok(new Set(vivants.map(x => x.slice(6))).size === vivants.length && !vivants.some(x => /Clore le cours du jour/.test(x)) && JSON.stringify(vivants.filter(x => x >= '20:25')) === JSON.stringify(['20:25 🦇 Lire', '22:25 🦇 🚿 Douche du soir', '22:40 🦇 📖 Écran off — lecture papier', '22:55 🦇 Brossage de dents', '23:00 🦇 Coucher']), 'le jeudi 17 dans son agenda, sans doublon ni l\'ancien soir : ' + vivants.join(' · '));
  const etude = a => /📚|Rattrapage, jour|Révision d’examen|Réexpliquer —|Annales —/.test(String(a.input.description || ''));
  const r28 = crees.find(a => String(a.input.startTime).startsWith('2026-12-28T17:00'));
  const e29 = crees.find(a => String(a.input.startTime).startsWith('2026-12-29T10:00'));
  ok(r28 && /Réexpliquer/.test(String(r28.input.summary)) && String(r28.input.endTime).startsWith('2026-12-28T19:00') && etude(r28) && e29 && /Étudier en avance/.test(String(e29.input.summary)) && etude(e29) && !crees.some(a => /^2026-12-2[89]/.test(String(a.input.startTime)) && /En famille/.test(String(a.input.summary))), 'le lundi 28 et le mardi 29, à Alicante : « Réexpliquer » de 17:00 à 19:00 le 28, « Étudier en avance » à 10:00 le 29, des mots de révision, aucun « En famille » (' + String((r28 && r28.input.description) || '').slice(0, 70) + ' | ' + String((e29 && e29.input.description) || '').slice(0, 70) + ')');
  ok(!crees.some(a => /Luxembourg|En famille|Valise et appartement|Retour à Alicante|Courses du retour|Batch du retour|🩺/.test(String(a.input.summary))), 'aucun bloc du séjour n\'est reposé, du 24 au 31');
  const a18 = crees.find(a => String(a.input.startTime).startsWith('2026-12-18T05:30'));
  ok(a18 && /Anki 2/.test(String(a18.input.summary)) && /Biología jusqu’au jeudi 24, Documentación jusqu’au samedi 26, Antropología jusqu’au dimanche 27/.test(String(a18.input.description || '')) && !/Luxembourg/.test(String(a18.input.description || '')), 'le vendredi 18, 05:30, « Anki 2 » : Biología jusqu\'au jeudi 24, Documentación jusqu\'au samedi 26, Antropología jusqu\'au dimanche 27, sans Luxembourg (' + String((a18 && a18.input.description) || '').slice(0, 110) + ')');
  await ctx.close();
}

console.log('\n== 2 tricies) 17 décembre, 21:06, seul le 1.1 est fait : une reconstruction faite le 17 à 13:55 (taches: 29) repart une fois le vendredi 18 à 04:25 ; ses cartes dues puis le 1.2 à 05:30, le réveil posé à la main reste ==');
{
  /* 17 décembre, 21:06 : « Ok là je vais dormir. Je suis ko je me réveille à 4h20 », « Comme ça je range avant de réviser »,
     puis « J'ai fait que le 1.1 pour l'instant ». Son agenda porte ce que la reconstruction du 17 (taches: 29) a posé, les
     blocs du vendredi matin réécrits à la main par Claude, et « ⏰ Réveil + rangement » de 04:20 à 05:25, posé sans 🦇. Une
     Batcave ouverte le vendredi 18 à 04:25 relit chaque jour une fois, du 18 décembre au 24 janvier (38 jours) : l'« Anki 2 »
     de 05:30 ouvre le jour 1 sur 10 (ses cartes dues, puis Anatomía 1.2), l'« Anki 1 » de 07:20 finit le 1.2 et lit le
     2.1 I ; le réveil reste, sans doublon dans la matinée. */
  const EXAMENS = {'batcave-examens': {'Anatomía I':'2027-01-07', 'Epidemiología':'2027-01-11', 'Biología celular':'2027-01-13', 'Documentación':'2027-01-18', 'Antropología':'2027-01-20'},
                   'batcave-examens-heures': {'Anatomía I':{debut:'13:30', fin:'15:30'}, 'Epidemiología':{debut:'08:30', fin:'10:30'}, 'Biología celular':{debut:'13:30', fin:'15:30'}, 'Documentación':{debut:'08:30', fin:'10:30'}, 'Antropología':{debut:'08:30', fin:'10:30'}}};
  const { ctx, fr, page } = await ouvrir('2026-12-18T04:25:00+01:00', Object.assign({}, ACTIF, RELEVE_JANVIER, EXAMENS, {'batcave-gcal-nettoyage-janvier': {date:'2026-11-12', retires:124}, 'batcave-gcal-reconstruction': {date:'2026-12-17', quand:'2026-12-17T12:55:00.000Z', programme:'2026-12-02', taches:29, jours:39, du:'2026-12-17', au:'2027-01-24'}}));
  const ev = (id, iso, titre, de, a, desc) => ({id: id + '_' + iso.replace(/-/g, ''), recurringEventId: id, summary: '🦇 ' + titre, description: desc || 'Bloc du planning Batcave.', start:{dateTime: iso + 'T' + de + ':00+01:00', timeZone:'Europe/Madrid'}, end:{dateTime: iso + 'T' + a + ':00+01:00', timeZone:'Europe/Madrid'}, status:'confirmed'});
  const AVANT = [
    ev('anki2', '2026-12-18', 'Anki 2', '05:30', '06:30', 'Écrit à la main hier soir : 05:30 → 05:45 Anki, tes cartes dues ; 05:45 → 06:30 le 1.2.'),
    ev('anki1', '2026-12-18', 'Anki 1', '07:20', '08:20', 'Écrit à la main hier soir : la fin du 1.2, puis le 2.1 I.'),
    {id:'reveil_20261218', summary:'⏰ Réveil + rangement', description:'Levé à 04:20, puis tu ranges l\'appartement, une heure au plus.', start:{dateTime:'2026-12-18T04:20:00+01:00', timeZone:'Europe/Madrid'}, end:{dateTime:'2026-12-18T05:25:00+01:00', timeZone:'Europe/Madrid'}, status:'confirmed'}];
  await fr.evaluate(m => { window.__gcalEvents.push(...m); }, AVANT);
  await page.clock.runFor(7000);
  await fr.waitForFunction(n => { try{ return (JSON.parse(localStorage.getItem('batcave-gcal-reconstruction')) || {}).taches === n; }catch(e){ return false; } }, TACHES, {timeout:90000}).catch(() => {});
  await page.waitForTimeout(500);
  const rec = await local(fr, 'batcave-gcal-reconstruction');
  ok(rec && rec.taches === TACHES && rec.du === '2026-12-18' && rec.au === '2027-01-24' && rec.jours === 38, 'elle repart une fois, du vendredi 18 au 24 janvier : ' + JSON.stringify(rec && {taches: rec.taches, du: rec.du, au: rec.au, jours: rec.jours}));
  const sup = (await appels(fr, 'delete_event')).map(a => a.input.eventId);
  ok(!['reveil_20261218', 'anki2_20261218', 'anki1_20261218'].some(id => sup.includes(id)), 'le réveil posé sans 🦇 reste, les deux blocs Anki du matin aussi (' + sup.length + ' suppressions)');
  const majs = await appels(fr, 'update_event');
  const maj = id => majs.filter(a => a.input.eventId === id).reduce((o, a) => Object.assign(o, a.input), {});
  const t = (x, k) => String((x && x[k]) || '');
  const a2 = maj('anki2_20261218'), a1 = maj('anki1_20261218');
  ok(/📚 Anatomía 1\.2 — Rattrapage, jour 1 sur 10 : 8 temas finis aujourd’hui, 7 h 35 au minuteur/.test(t(a2, 'description')) && /Hier, seul le 1\.1 était fait : après tes cartes dues dans Anki, le 1\.2, le 2\.1 et le 2\.2 ouvrent ta journée/.test(t(a2, 'description')) && /05:30 → 05:45 : Anki, les cartes des jours d’avant\. 05:45 → 06:30 : Anatomía 1\.2 · Homeostasis II \(53 diapos\)/.test(t(a2, 'description')), '05:30, « Anki 2 » : ses cartes dues, puis Anatomía 1.2 -- jour 1 sur 10, 8 temas (' + t(a2, 'description').slice(0, 90) + ')');
  ok(/📚 Anatomía 1\.2 \(fin\) · Anatomía 2\.1 I — 07:20 → 07:28 : la fin d’Anatomía 1\.2\. 07:28 → 08:11 : Anatomía 2\.1 I · Fisiología de la sangre I \(43 diapos\)/.test(t(a1, 'description')), '07:20, « Anki 1 » : la fin du 1.2, puis Anatomía 2.1 I (' + t(a1, 'description').slice(0, 90) + ')');
  const matin = await fr.evaluate(() => window.__gcalEvents.filter(e => e.status !== 'cancelled' && String(e.start.dateTime).startsWith('2026-12-18') && e.start.dateTime.slice(11, 16) < '09:00').map(e => e.start.dateTime.slice(11, 16) + ' ' + e.summary).sort());
  ok(new Set(matin.map(x => x.slice(6))).size === matin.length && matin.filter(x => /Réveil \+ rangement/.test(x)).length === 1 && matin.filter(x => / 🦇 Anki 2$/.test(x)).length === 1 && matin.filter(x => / 🦇 Anki 1$/.test(x)).length === 1, 'le vendredi 18 au matin, sans doublon : ' + matin.join(' | '));
  await ctx.close();
}

console.log('\n== 2 ter) 16 novembre, plus de notifications de tâches : sa reconstruction du 15 ne repart pas, et ce que ses relevés gardent part ==');
{
  /* SON état du 16 : la reconstruction du 15 au soir (taches: 1) avait posé les notifications des tâches. Sa décision du
     16 : « pas besoin de plein de notifs, tant que ce que je dois faire s'affiche précisément dans ma journée dans la
     batcave ». Les 33 ont été retirées de son agenda ; ici, trois sont encore là, et ses relevés les gardent.
     23 novembre : le jour 1 au mardi 24 -- avant lui, l'envoi habituel ne part pas ; le scénario se joue le samedi 28 et le dimanche 29.
     26 novembre : le jour 1 au samedi 28 -- le scénario garde ses deux jours (le jour 1 et le lendemain) ; sa reconstruction
     est celle de ce jour 1 (58 jours depuis le 28).
     30 novembre : le jour 1 au mercredi 2 décembre -- les deux jours deviennent le mercredi 2 et le jeudi 3 ; sa
     reconstruction est celle de ce jour 1 (54 jours depuis le 2). */
  const releves = {
    'batcave-gcal-2026-12-02': {'h1300': {id:'cl1', empreinte:'2026-12-02T13:00:00+01:00|2026-12-02T13:05:00+01:00|🦇 🔔 Coiffeur', cree:true}},
    'batcave-gcal-2026-12-03': {'h0521': {id:'cl2', empreinte:'x', cree:true}, 'h0524': {id:'cl3', empreinte:'x', cree:true}}
  };
  const { ctx, fr, page } = await ouvrir('2026-12-02T06:00:00+01:00', Object.assign({}, ACTIF, RELEVE_JANVIER, {'batcave-gcal-nettoyage-janvier': {date:'2026-11-12', retires:124}, 'batcave-gcal-reconstruction': {date:'2026-12-01', programme:'2026-12-02', taches:TACHES, jours:54, du:'2026-12-02', au:'2027-01-24'}}, releves));
  await fr.evaluate(() => { window.__gcalEvents.push(
    {id:'cl1', summary:'🦇 🔔 Coiffeur', start:{dateTime:'2026-12-02T13:00:00+01:00'}, end:{dateTime:'2026-12-02T13:05:00+01:00'}, status:'confirmed'},
    {id:'cl2', summary:'🦇 🔔 Pesée à jeun + Photos', start:{dateTime:'2026-12-03T05:21:00+01:00'}, end:{dateTime:'2026-12-03T05:26:00+01:00'}, status:'confirmed'},
    {id:'cl3', summary:'🦇 🔔 Brosse à dents neuve', start:{dateTime:'2026-12-03T05:24:00+01:00'}, end:{dateTime:'2026-12-03T05:29:00+01:00'}, status:'confirmed'}); });
  await page.clock.runFor(7000);
  await page.waitForTimeout(800);
  const crees = (await appels(fr, 'create_event')).filter(a => /🔔/.test(a.input.summary));
  const sup = (await appels(fr, 'delete_event')).map(a => a.input.eventId);
  const lus = (await appels(fr, 'list_events')).filter(a => a.input.orderBy !== 'startTime');
  ok(crees.length === 0, 'aucune notification de tâche n\'est posée (' + crees.length + ')');
  ok(['cl1', 'cl2', 'cl3'].every(id => sup.includes(id)), 'les trois que ses relevés gardaient partent au premier envoi de leur jour (' + sup.filter(x => /^cl/.test(x)).join(', ') + ')');
  ok(lus.length < 54, 'la reconstruction faite pour ce jour 1 ne repart pas pour rien (' + lus.length + ' jours relus)');
  const r03 = await local(fr, 'batcave-gcal-2026-12-03');
  ok(r03 && !r03.h0521 && !r03.h0524, 'et son relevé du 3 les oublie');
  await ctx.close();
}

console.log('\n== 2 quater) 17 novembre, « fais la 2 » : sa reconstruction (taches: 1) repart une fois pour les rappels ; ce qui est déjà juste ne coûte rien ==');
{
  /* SON état du 17 : la reconstruction du 15 au soir (taches: 1), chaque bloc avec un rappel 5 min avant. Seuls les départs,
     la clôture et le coucher sonnent désormais : la remise au propre repart une fois, et chaque événement n'est touché que
     là où il diffère.
     26 novembre : le jour 1 au samedi 28 -- le scénario se joue l'après-midi du jour 1, avec une reconstruction faite pour
     ce jour 1 mais avant les rappels (taches: 1). Les blocs lus : le mercredi 2 décembre (Anki matinal, trajet des cours,
     coucher), le mercredi 9 (la seconde occurrence d'Anki matinal) et le jeudi 3 (le déjeuner, un événement unique).
     30 novembre : le jour 1 au mercredi 2 décembre -- le scénario se joue l'après-midi du 2 ; ses blocs, une semaine plus
     tard, restent à venir : le mercredi 9 (Anki matinal, trajet des cours, coucher), le mercredi 16 (la seconde
     occurrence d'Anki matinal) et le jeudi 10 (le déjeuner).
     9 décembre, 05:30 : malade, « on commence tout jeudi » -- le mercredi 9 n'a plus de grille : les blocs se lisent le
     mercredi 16 (Anki matinal, trajet des cours, coucher) et le mercredi 23 (la seconde occurrence d'Anki matinal) ; le
     déjeuner reste celui du jeudi 10. */
  const { ctx, fr, page } = await ouvrir('2026-12-02T15:00:00+01:00', Object.assign({}, ACTIF, RELEVE_JANVIER, {'batcave-gcal-nettoyage-janvier': {date:'2026-11-12', retires:124}, 'batcave-gcal-reconstruction': {date:'2026-12-01', programme:'2026-12-02', taches:1, jours:54, du:'2026-12-02', au:'2027-01-24'}}));
  const p25x = await fr.evaluate(() => window.__bcRappels('2026-12-16')), p02 = await fr.evaluate(() => window.__bcRappels('2026-12-23')), p26 = await fr.evaluate(() => window.__bcRappels('2026-12-10'));
  const pris = (p, re) => p.find(b => re.test(b.titre));
  const a25x = pris(p25x, /Anki matinal/), a02 = pris(p02, /Anki matinal/), t25 = pris(p25x, /^🦇 Trajet cours$/), d26 = pris(p26, /^🦇 Déjeuner/), c25 = pris(p25x, /^🦇 Coucher/);
  ok(!!(a25x && a02 && t25 && d26 && c25) && a25x.rappel === 0 && a02.rappel === 0 && t25.rappel === 5 && c25.rappel === 30 && d26.rappel === null, 'la grille : Anki matinal à l\'heure pile (depuis le programme du 21 décembre), le déjeuner sans rappel, le trajet des cours 5 min, le coucher 30 min');
  const hm = m => String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0');
  const ev = (id, rec, iso, b, rappels) => Object.assign({id, summary: b.titre, description: b.description, start:{dateTime: iso + 'T' + hm(b.debut) + ':00+01:00'}, end:{dateTime: iso + 'T' + hm(b.fin) + ':00+01:00'}, status:'confirmed'}, rec ? {recurringEventId: rec} : {}, rappels);
  const cinq = {overrideReminders:[{method:'popup', minutes:5}], useDefaultReminders:false};
  await fr.evaluate(liste => { window.__gcalEvents.push(...liste); localStorage.setItem('batcave-gcal-2026-12-10', JSON.stringify({})); }, [
    ev('anki_20261216', 'anki', '2026-12-16', a25x, cinq), ev('anki_20261223', 'anki', '2026-12-23', a02, cinq),
    ev('trajet_20261216', 'trajet', '2026-12-16', t25, cinq), ev('coucher_20261216', 'coucher', '2026-12-16', c25, cinq),
    ev('dej10', null, '2026-12-10', d26, cinq)]);
  await fr.evaluate(([cle]) => { const r = {}; r[cle] = {id:'dej10', empreinte:'ancienne', cree:true}; localStorage.setItem('batcave-gcal-2026-12-10', JSON.stringify(r)); }, [d26.cle]);
  await page.clock.runFor(7000);
  await fr.waitForFunction(n => { try{ return (JSON.parse(localStorage.getItem('batcave-gcal-reconstruction')) || {}).taches === n; }catch(e){ return false; } }, TACHES, {timeout:90000}).catch(() => {});
  await page.waitForTimeout(500);
  const lus = (await appels(fr, 'list_events')).filter(a => a.input.orderBy !== 'startTime');
  ok(lus.length >= 54, 'elle repart une fois : chaque jour d\'aujourd\'hui au 24 janvier est relu (' + lus.length + ')');
  const maj = await appels(fr, 'update_event');
  const vers = id => maj.filter(m => m.input.eventId === id).map(m => m.input);
  /* 26 décembre : le rappel va sur l'événement du jour, jamais sur sa série -- Google reporte le rappel d'une série sur
     tous ses autres jours, et la même série porte « B1 » un jour, « Pause » le lendemain. */
  const seulRappel = i => !i.startTime && !i.endTime && !i.summary && !('description' in i);
  ok(['anki', 'trajet', 'coucher'].every(id => vers(id).length === 0), 'aucune série entière n\'est touchée : le rappel d\'un jour ne change jamais celui des autres');
  ok(['anki_20261216', 'anki_20261223'].every(id => { const a = vers(id); return a.length === 1 && a[0].overrideReminders && a[0].overrideReminders.length === 1 && a[0].overrideReminders[0].minutes === 0 && seulRappel(a[0]); }), 'chaque « Anki matinal », déjà à l\'heure et à la consigne du jour : seul son rappel part');
  const etat = await fr.evaluate(() => window.__gcalEvents.filter(e => /^anki_/.test(e.id)).map(e => ({id: e.id, o: e.overrideReminders || null, d: e.useDefaultReminders})));
  ok(etat.length === 2 && etat.every(e => e.o && e.o.length === 1 && e.o[0].minutes === 0), 'et tous deux sonnent à l\'heure pile (' + JSON.stringify(etat) + ')');
  ok(vers('trajet').length === 0 && vers('trajet_20261216').length === 0,'le trajet des cours sonnait déjà 5 min avant : rien n\'est envoyé');
  const cc = vers('coucher_20261216');
  ok(cc.length === 1 && cc[0].overrideReminders && cc[0].overrideReminders[0].minutes === 30 && seulRappel(cc[0]), 'le coucher de ce soir-là passe à 30 min, et rien d\'autre ne part (' + JSON.stringify(cc) + ')');
  const d = vers('dej10');
  ok(d.length === 1 && d[0].useDefaultReminders === false && !d[0].overrideReminders && !d[0].startTime && !('description' in d[0]) && !d[0].summary, 'le déjeuner du jeudi 10, un événement unique déjà juste : seul son rappel part, rien d\'autre (' + JSON.stringify(d) + ')');
  ok(!(await appels(fr, 'create_event')).some(a => /Anki matinal|Trajet cours|Coucher/.test(a.input.summary) && a.input.startTime.startsWith('2026-12-16')), 'aucun doublon le mercredi 16');
  const rec = await local(fr, 'batcave-gcal-reconstruction');
  ok(rec && rec.taches === TACHES && rec.programme === '2026-12-02' && rec.au === '2027-01-24', 'faite une fois pour toutes, avec les rappels : ' + JSON.stringify(rec && {taches: rec.taches, du: rec.du, au: rec.au}));
  await ctx.close();
}

console.log('\n== 2 quinquies) 26 décembre : une même série porte deux blocs différents d\'un jour à l\'autre -- chacun garde son rappel, même celui que le relevé croit « déjà envoyé » ==');
{
  /* Relevé dans son agenda la nuit du 25 au 26 : ses séries de l'été servent au programme des examens, et une même série
     porte « B1 » un jour et « Pause » le lendemain. Le rappel posé sur la série changeait tous les autres jours : 57
     rappels faux du 26 décembre au 24 janvier. Ici, chaque bloc d'étude du dimanche 27 et chaque pause du lundi 28 (et
     l'inverse) partagent une série ; un déjeuner sonne à tort alors que le relevé du jour le croit « déjà envoyé ». */
  const { ctx, fr, page } = await ouvrir('2026-12-26T05:35:00+01:00', Object.assign({}, ACTIF, RELEVE_JANVIER, {'batcave-gcal-nettoyage-janvier': {date:'2026-11-12', retires:124}, 'batcave-gcal-reconstruction': {date:'2026-12-23', programme:'2026-12-02', taches: TACHES - 1, jours:33, du:'2026-12-23', au:'2027-01-24'}}));
  const hm = m => String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0');
  const jours = {'2026-12-27': await fr.evaluate(() => window.__bcRappels('2026-12-27')), '2026-12-28': await fr.evaluate(() => window.__bcRappels('2026-12-28'))};
  const sonne = j => jours[j].filter(b => b.rappel === 0 && b.type === 'bloc'), muet = j => jours[j].filter(b => b.rappel === null && b.type === 'bloc');
  const liste = [], n = Math.min(sonne('2026-12-27').length, muet('2026-12-28').length, 4), m = Math.min(muet('2026-12-27').length, sonne('2026-12-28').length, 4);
  const ev = (id, serie, iso, b, rappels) => Object.assign({id: id + '_' + iso.replace(/-/g, ''), recurringEventId: serie, summary: b.titre, description: b.description, start:{dateTime: iso + 'T' + hm(b.debut) + ':00+01:00'}, end:{dateTime: iso + 'T' + hm(b.fin) + ':00+01:00'}, status:'confirmed'}, rappels);
  const muets = {useDefaultReminders:false}, zero = {overrideReminders:[{method:'popup', minutes:0}], useDefaultReminders:false};
  for(let i = 0; i < n; i++) liste.push(ev('a' + i, 'a' + i, '2026-12-27', sonne('2026-12-27')[i], muets), ev('a' + i, 'a' + i, '2026-12-28', muet('2026-12-28')[i], zero));
  for(let i = 0; i < m; i++) liste.push(ev('b' + i, 'b' + i, '2026-12-27', muet('2026-12-27')[i], zero), ev('b' + i, 'b' + i, '2026-12-28', sonne('2026-12-28')[i], muets));
  ok(n >= 3 && m >= 3, 'le programme : ' + n + ' + ' + m + ' séries partagées entre un bloc qui sonne et un bloc muet');
  const connu = muet('2026-12-28')[0], id0 = 'a0_20261228';   /* le relevé du 28 le croit déjà envoyé, avec la bonne empreinte */
  const empreinte = await fr.evaluate(([iso, cle]) => window.__bcEmpreinte(iso, window.__bcRappels(iso).find(b => b.cle === cle)), ['2026-12-28', connu.cle]);
  await fr.evaluate(([l, cle, emp, id]) => { window.__gcalEvents.push(...l); const r = {}; r[cle] = {id, empreinte: emp, cree: false}; localStorage.setItem('batcave-gcal-2026-12-28', JSON.stringify(r)); }, [liste, connu.cle, empreinte, id0]);
  await page.clock.runFor(7000);
  await fr.waitForFunction(k => { try{ return (JSON.parse(localStorage.getItem('batcave-gcal-reconstruction')) || {}).taches === k; }catch(e){ return false; } }, TACHES, {timeout:90000}).catch(() => {});
  await page.waitForTimeout(400);
  const maj = await appels(fr, 'update_event');
  ok(maj.length > 0 && !maj.some(u => /^[ab]\d$/.test(u.input.eventId)), 'aucun appel ne vise une série entière (' + maj.length + ' mises à jour)');
  const faux = await fr.evaluate(() => { const hm2 = x => String(Math.floor(x / 60)).padStart(2, '0') + ':' + String(x % 60).padStart(2, '0'), out = [];
    ['2026-12-27', '2026-12-28'].forEach(iso => window.__bcRappels(iso).forEach(b => {
      const e = window.__gcalEvents.find(x => x.status !== 'cancelled' && x.start.dateTime.startsWith(iso + 'T' + hm2(b.debut)) && (x.summary === b.titre || x.summary.split(' · ')[0] === b.titre.split(' · ')[0]));
      const r = !e ? 'absent' : (e.overrideReminders && e.overrideReminders.length ? e.overrideReminders[0].minutes : null);
      if(r !== b.rappel) out.push(iso + ' ' + hm2(b.debut) + ' ' + b.titre + ' : ' + r + ' au lieu de ' + b.rappel); })); return out; });
  ok(faux.length === 0, 'le dimanche 27 et le lundi 28, chaque bloc sonne (ou se tait) comme prévu' + (faux.length ? ' : ' + faux.slice(0, 4).join(' | ') : ''));
  await ctx.close();
}

console.log('\n== 2 sexagies) 26 décembre, 05:35 : l\'agenda ne répond pas (comme le vendredi 25 à 19:59) -- la page le dit, n\'insiste pas, et refait tout à l\'ouverture suivante ==');
{
  /* Avant, une panne complète finissait sur « Agenda remis au propre jusqu'au 24 janvier », et le message « laisse la Batcave
     ouverte quelques minutes » partait au bout de trois secondes. */
  const { ctx, fr, page } = await ouvrir('2026-12-26T05:35:00+01:00', Object.assign({}, ACTIF, RELEVE_JANVIER, {'batcave-gcal-nettoyage-janvier': {date:'2026-11-12', retires:124}, 'batcave-gcal-reconstruction': {date:'2026-12-23', programme:'2026-12-02', taches: TACHES - 1, jours:33, du:'2026-12-23', au:'2027-01-24'}}));
  const message = f => f.evaluate(() => { const t = document.getElementById('toast'); return t.hidden ? '' : t.textContent; });
  await fr.evaluate(() => { window.__panne = true; });
  await page.clock.runFor(7000); await page.clock.runFor(5000);
  await page.waitForTimeout(400);
  const lus = await appels(fr, 'list_events');
  const parJour = {}; lus.forEach(x => { const j = x.input.startTime.slice(0, 10); parJour[j] = (parJour[j] || 0) + 1; });
  ok(Object.keys(parJour).length <= 5 && Object.values(parJour).every(x => x <= 2), 'cinq jours essayés au plus, une seule nouvelle tentative chacun, puis plus rien (' + JSON.stringify(parJour) + ')');
  ok(!(await appels(fr, 'create_event')).length && !(await appels(fr, 'update_event')).length && !(await appels(fr, 'delete_event')).length, 'aucune écriture');
  const dit = await message(fr);
  ok(/Ton agenda n’a pas bougé/.test(dit) && /rouvre la Batcave dans quelques minutes/.test(dit) && !/remis au propre/.test(dit), 'le message dit la panne : ' + dit);
  const detail = await fr.evaluate(() => document.getElementById('gcal-detail').textContent);
  ok(/Google Agenda ne répond pas/.test(detail) && !/Connecteurs/.test(detail), 'le panneau aussi : ' + detail);
  ok((await local(fr, 'batcave-gcal-reconstruction')).taches === TACHES - 1, 'la remise au propre reste à faire');
  /* l'ouverture suivante : l'agenda répond, lentement */
  await page.goto(URL, {timeout:20000}).catch(() => {});
  await page.frameLocator('#f').locator('#dash-temps').waitFor({ state:'attached', timeout:15000 });
  const f2 = page.frames().find(x => x.url().includes('batcave.html'));
  await f2.evaluate(() => { window.__lent = 250; });
  await page.clock.runFor(7000); await page.clock.runFor(9000);
  const pendant = await message(f2), fait = /(\d+) jours? sur 30/.exec(pendant);
  ok(fait && Number(fait[1]) >= 1 && Number(fait[1]) < 30 && /Laisse la Batcave ouverte/.test(pendant), 'le compte des jours reste à l\'écran pendant le travail : ' + pendant);
  for(let i = 0; i < 40 && (await local(f2, 'batcave-gcal-reconstruction')).taches !== TACHES; i++) await page.clock.runFor(5000);
  const fin = await message(f2);
  ok((await local(f2, 'batcave-gcal-reconstruction')).taches === TACHES && /Agenda remis au propre jusqu’au 24 janvier/.test(fin), 'puis tout est fait : ' + fin.slice(0, 110));
  ok(!(await local(f2, 'batcave-gcal-ecriture')).erreur, 'la panne est oubliée');
  await page.clock.runFor(13000);
  ok((await message(f2)) === '', 'et le message s\'en va');
  await ctx.close();
}

console.log('\n== 2 bis) Faite pour un ancien jour 1 (le samedi 14) : elle repart une fois, depuis le mercredi 2 décembre ==');
{
  /* SON relevé, le 14 au soir : la remise au propre faite pour le samedi 14 */
  const { ctx, fr, page } = await ouvrir('2026-11-15T09:00:00+01:00', Object.assign({}, ACTIF, RELEVE_JANVIER, {'batcave-gcal-nettoyage-janvier': {date:'2026-11-12', retires:124}, 'batcave-gcal-reconstruction': {date:'2026-11-13', programme:'2026-11-14', jours:72, du:'2026-11-14', au:'2027-01-24'}}));
  await page.clock.runFor(7000);
  await fr.waitForFunction(() => { try{ return (JSON.parse(localStorage.getItem('batcave-gcal-reconstruction')) || {}).programme === '2026-12-02'; }catch(e){ return false; } }, null, {timeout:60000}).catch(() => {});
  await page.waitForTimeout(500);
  const lus = (await appels(fr, 'list_events')).filter(a => a.input.orderBy !== 'startTime');
  ok(lus.length === 54 && lus[0].input.startTime.startsWith('2026-12-02T00:00:00'), 'les 54 jours du mercredi 2 décembre au 24 janvier sont repris (' + lus.length + ', dès ' + (lus[0] && lus[0].input.startTime.slice(0, 10)) + ')');
  const crees = await appels(fr, 'create_event');
  ok(!crees.some(a => a.input.startTime < '2026-12-02'), 'rien n\'est posé avant le mercredi 2, le jour 1');
  const rec = await local(fr, 'batcave-gcal-reconstruction');
  ok(rec && rec.programme === '2026-12-02' && rec.du === '2026-12-02' && rec.jours === 54, 'le relevé porte le nouveau jour 1 : ' + JSON.stringify(rec && {programme: rec.programme, du: rec.du, jours: rec.jours}));
  await ctx.close();
}

console.log('\n== 3) Un agenda qui n\'a jamais reçu janvier (installation neuve) : rien ==');
{
  const { ctx, fr, page } = await ouvrir('2026-11-12T22:00:00+01:00', ACTIF);
  await page.clock.runFor(7000);
  await page.waitForTimeout(500);
  ok((await appels(fr, 'delete_event')).length === 0, 'aucune suppression');
  ok((await local(fr, 'batcave-gcal-nettoyage-janvier')) === null && (await local(fr, 'batcave-gcal-reconstruction')) === null, 'pas de drapeau : rien de lancé');
  ok((await appels(fr, 'list_events')).filter(a => a.input.orderBy !== 'startTime').length === 0, 'et rien de relu avant le 13 (le controle des series seul)');
  await ctx.close();
}

console.log('\n== 4) Demain matin, pas encore fait : le nettoyage d\'abord, l\'envoi ensuite ==');
{
  const { ctx, fr, page } = await ouvrir('2026-11-13T06:00:00+01:00', Object.assign({}, ACTIF, RELEVE_JANVIER));
  await page.clock.runFor(7000);
  await fr.waitForFunction(() => !!localStorage.getItem('batcave-gcal-reconstruction'), null, {timeout:60000}).catch(() => {});
  await page.waitForTimeout(1500);
  const tous = await fr.evaluate(() => window.__appels.filter(a => a.server === 'Google Calendar').map(a => a.tool + ':' + (a.input.eventId || '')));
  const dernierNettoyage = tous.map((t, i) => /^delete_event:.*_2027/.test(t) || t === 'delete_event:amvacjo55pjdp3c9c662dfhk4g' ? i : -1).reduce((a, b) => Math.max(a, b), -1);
  const premiereLecture = tous.indexOf(tous.find(t => t.startsWith('list_events')));
  ok(dernierNettoyage > -1 && premiereLecture > dernierNettoyage, 'les 124 suppressions passent avant la première lecture de l\'agenda (' + dernierNettoyage + ' < ' + premiereLecture + ')');
  ok((await appels(fr, 'create_event')).length > 400, 'puis l\'envoi du jour se fait');
  await ctx.close();
}

console.log('\n== 5) Un événement du relevé supprimé : la copie restante est adoptée, pas retirée ==');
{
  /* 13 novembre : jour 1 au samedi 14 -- avant lui, l'envoi habituel ne part pas ; le scénario se joue le jour 1 (15 novembre : le lundi 16) */
  const { ctx, fr, page } = await ouvrir('2026-12-02T06:00:00+01:00', Object.assign({}, ACTIF, {'batcave-gcal-nettoyage-janvier': {date:'2026-11-12', retires:124}}));   /* 30 novembre : le jour 1 au mercredi 2 décembre ; 26 novembre : au samedi 28 ; 23 novembre : au mardi 24 ; 19 novembre : au vendredi 20 */
  /* le 8 décembre (férié) : le relevé dit « Douche du soir » = un événement supprimé ; l'agenda porte l'autre copie */
  const douche = await fr.evaluate(() => { const b = window.__bcRappels ? window.__bcRappels('2026-12-08') : null; return b && b.find(x => /Douche du soir/.test(x.titre)); });
  ok(!!douche, 'le 8 décembre a bien un bloc « Douche du soir » (' + (douche && douche.cle) + ')');
  if(douche){
    const hh = String(Math.floor(douche.debut / 60)).padStart(2, '0') + ':' + String(douche.debut % 60).padStart(2, '0');
    const fh = String(Math.floor(douche.fin / 60)).padStart(2, '0') + ':' + String(douche.fin % 60).padStart(2, '0');
    await fr.evaluate(([cle, hh, fh]) => {
      const r = {}; r[cle] = {id:'mort', empreinte:'ancienne', cree:true};
      localStorage.setItem('batcave-gcal-2026-12-08', JSON.stringify(r));
      window.__gcalEvents.push({id:'serie_20261208', summary:'🦇 🚿 Douche du soir', description:'', start:{dateTime:'2026-12-08T' + hh + ':00+01:00', timeZone:'Europe/Madrid'}, end:{dateTime:'2026-12-08T' + fh + ':00+01:00', timeZone:'Europe/Madrid'}, status:'confirmed'});
    }, [douche.cle, hh, fh]);
    await page.clock.runFor(7000);
    await page.waitForTimeout(1500);
    const sup = (await appels(fr, 'delete_event')).map(a => a.input.eventId);
    const maj = (await appels(fr, 'update_event')).map(a => a.input.eventId);
    const r = await local(fr, 'batcave-gcal-2026-12-08');
    ok(!sup.includes('serie_20261208'), 'la copie restante n\'est pas retirée');
    ok(!maj.includes('mort'), 'aucune mise à jour envoyée à l\'événement supprimé');
    ok(r && r[douche.cle] && r[douche.cle].id === 'serie_20261208' && r[douche.cle].cree === false, 'elle est adoptée : ' + JSON.stringify(r && r[douche.cle]));
    const crees = (await appels(fr, 'create_event')).filter(a => a.input.summary === '🦇 🚿 Douche du soir' && a.input.startTime.startsWith('2026-12-08'));
    ok(crees.length === 0, 'pas de doublon recréé le 8 décembre (' + crees.length + ')');
  }
  await ctx.close();
}

console.log('\n== 6) Reconstruction : l\'occurrence au bon titre prend la consigne du jour, l\'ancienne série et le trajet du férié partent ==');
{
  const { ctx, fr, page } = await ouvrir('2026-11-12T22:00:00+01:00', Object.assign({}, ACTIF, RELEVE_JANVIER, {'batcave-gcal-nettoyage-janvier': {date:'2026-11-12', retires:124}}));
  /* 23 novembre : le jour 1 au mardi 24 -- la reconstruction ne touche plus le vendredi 20 ; le scenario passe au vendredi 27,
     dans le mois d'espagnol repris
     26 novembre : le jour 1 au samedi 28 -- le vendredi 27 est avant lui ; le scenario passe au vendredi 4 decembre, dans le
     mois d'espagnol repris */
  const plan = await fr.evaluate(() => window.__bcRappels('2026-12-04'));
  const diner = plan.find(x => x.titre === '🦇 Dîner'), p0 = plan[0];
  ok(!!diner && /Español/.test(p0.titre), 'le vendredi 4 décembre : ' + p0.titre + ' à l\'aube, un dîner');
  const hm = m => String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0');
  await fr.evaluate(([diner, p0, dd, df, pd, pf]) => {
    window.__gcalEvents.push({id:'diner_20261204', recurringEventId:'diner', summary:'🦇 Dîner', description:'pâtes, skyr à l\'ail (septembre)', start:{dateTime:'2026-12-04T' + dd + ':00+01:00'}, end:{dateTime:'2026-12-04T' + df + ':00+01:00'}, status:'confirmed', overrideReminders:[{method:'popup', minutes: diner.rappel}]});
    window.__gcalEvents.push({id:'pp1_20261204', recurringEventId:'pp1', summary:'🦇 Projets perso 1', description:'', start:{dateTime:'2026-12-04T' + pd + ':00+01:00'}, end:{dateTime:'2026-12-04T' + pf + ':00+01:00'}, status:'confirmed'});
    window.__gcalEvents.push({id:'trajet_20261208', recurringEventId:'trajet', summary:'🦇 Trajet cours', description:'', start:{dateTime:'2026-12-08T07:55:00+01:00'}, end:{dateTime:'2026-12-08T08:30:00+01:00'}, status:'confirmed'});
  }, [diner, p0, hm(diner.debut), hm(diner.fin), hm(p0.debut), hm(p0.fin)]);
  await page.clock.runFor(7000);
  await fr.waitForFunction(() => !!localStorage.getItem('batcave-gcal-reconstruction'), null, {timeout:60000}).catch(() => {});
  await page.waitForTimeout(500);
  const maj = (await appels(fr, 'update_event')).filter(a => a.input.eventId === 'diner_20261204');
  ok(maj.length === 1 && maj[0].input.description === diner.description, 'le dîner du 4 décembre garde son événement et prend la consigne du jour (' + (maj[0] && String(maj[0].input.description).slice(0, 60)) + ')');
  const crees = await appels(fr, 'create_event');
  ok(!crees.some(a => a.input.startTime.startsWith('2026-12-04') && a.input.summary === '🦇 Dîner'), 'pas de second dîner');
  ok(crees.some(a => a.input.startTime.startsWith('2026-12-04') && a.input.summary === p0.titre), p0.titre + ' est posé à son heure');
  const sup = (await appels(fr, 'delete_event')).map(a => a.input.eventId);
  ok(sup.includes('pp1_20261204'), 'l\'ancienne « Projets perso 1 » du 4 décembre est retirée');
  ok(sup.includes('trajet_20261208'), 'le « Trajet cours » du 8 décembre (férié) est retiré');
  await ctx.close();
}

await browser.close();
console.log(errs ? '\n' + errs + ' échec(s)' : '\nTout est bon.');
process.exit(errs ? 1 : 0);
