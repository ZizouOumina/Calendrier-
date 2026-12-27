/* 29 novembre : dans son agenda, le lundi 30 n'avait plus de « Douche du soir ». Le relevé range les blocs par leur
   place dans la grille (« p14 ») ; quand la grille d'un jour a gagné ou perdu un bloc entre deux envois, deux places
   pouvaient viser le même événement : la douche, « déjà envoyée », pointait vers l'événement que le brossage de dents
   avait repris. Un événement ne porte plus qu'un bloc :
   1. Le relevé corrompu de cette façon (la douche vers l'événement du brossage, la sienne disparue) : au prochain envoi,
      la douche revient, le brossage reste, aucun doublon, chaque événement à un seul bloc.
   2. Même chose quand la douche a changé de consigne entre-temps (c'était le cas le 29 novembre : le nettoyant du soir).
   3. Un envoi de plus ne change rien. */
import { chromium } from 'playwright';
const URL = 'http://127.0.0.1:8199/host.html';
let errs = 0;
const ok = (c, m) => { if(c) console.log('  ok  ' + m); else { errs++; console.log('  FAIL ' + m); } };
const browser = await chromium.launch();

/* le connecteur simulé de test52 : create/update/delete renvoient l'événement */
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
        return Promise.resolve({content:[], payload:{events: window.__gcalEvents.filter(e => { const t = new Date(e.start.dateTime).getTime(); return t >= a && t <= z && e.status !== 'cancelled'; }).map(e => JSON.parse(JSON.stringify(e)))}});
      }
      if(tool === 'create_event'){
        const ev = {id:'ev' + (++n), summary: input.summary, description: input.description, start:{dateTime: input.startTime, timeZone:'Europe/Madrid'}, end:{dateTime: input.endTime, timeZone:'Europe/Madrid'}, status:'confirmed', overrideReminders: input.overrideReminders, useDefaultReminders: input.useDefaultReminders};
        window.__gcalEvents.push(ev);
        return Promise.resolve({content:[], payload: ev});
      }
      if(tool === 'update_event'){
        const ev = window.__gcalEvents.find(e => e.id === input.eventId);
        if(ev){ if(input.summary) ev.summary = input.summary; if('description' in input) ev.description = input.description; if(input.startTime) ev.start.dateTime = input.startTime; if(input.endTime) ev.end.dateTime = input.endTime;
                if(input.overrideReminders){ ev.overrideReminders = input.overrideReminders; ev.useDefaultReminders = false; } else if('useDefaultReminders' in input){ delete ev.overrideReminders; ev.useDefaultReminders = input.useDefaultReminders; } }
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

async function ouvrir(quand, garde){
  const ctx = await browser.newContext({ viewport:{width:1440, height:900}, timezoneId:'Europe/Madrid', locale:'fr-FR' });
  await ctx.addInitScript(MOCK);
  if(garde) await ctx.addInitScript(() => { window.__garderALaMain = true; });
  const page = await ctx.newPage();
  page.on('pageerror', e => { errs++; console.log('  PAGEERROR: ' + e.message); });
  await page.clock.install({ time: new Date(quand) });
  await page.goto(URL, {timeout:20000}).catch(() => {});
  await page.frameLocator('#f').locator('#dash-temps').waitFor({ state:'attached', timeout:15000 });
  const fr = page.frames().find(x => x.url().includes('batcave.html'));
  await fr.waitForFunction(() => window.__bcInitFini === true, null, {timeout:20000});
  await fr.evaluate(() => { const r = document.getElementById('ritual-dismiss'); if(r) r.click(); document.querySelector('.nav-btn[data-page="agenda"]').click(); });
  await page.waitForTimeout(400);
  return { ctx, page, fr };
}
const pousser = async (fr, page) => { await fr.evaluate(() => document.getElementById('gcal-pousser').click()); await page.waitForTimeout(900); };
/* 30 novembre : jour 1 au mercredi 2 décembre -- le mardi 1er est avant le programme, où rien n'est envoyé (pousserRappels) :
   le mardi de référence passe au 15, comme dans test52, et son lendemain, le mercredi 16, a la même grille que le 2. */
const JOUR = '2026-12-16';   /* le mercredi 16 décembre, demain du mardi 15 : poussé en entier */

/* l'état du jour dans l'agenda simulé, et le relevé de la Batcave */
const etat = fr => fr.evaluate(j => {
  const evs = window.__gcalEvents.filter(e => e.status !== 'cancelled' && e.start.dateTime.slice(0, 10) === j);
  const blocs = window.__bcRappels(j), rel = JSON.parse((window.__bcLire || (k => localStorage.getItem(k)))('batcave-gcal-' + j) || '{}');
  const hm = s => new Date(s).toLocaleTimeString('fr-FR', {hour:'2-digit', minute:'2-digit', timeZone:'Europe/Madrid'});
  const parBloc = blocs.map(b => { const ev = rel[b.cle] && evs.find(e => e.id === rel[b.cle].id); return {cle: b.cle, titre: b.titre, ok: !!ev && ev.summary === b.titre && hm(ev.start.dateTime) === String(Math.floor(b.debut / 60)).padStart(2, '0') + ':' + String(b.debut % 60).padStart(2, '0')}; });
  const ids = Object.values(rel).map(r => r.id), dupIds = ids.filter((x, i) => ids.indexOf(x) !== i);
  const cles = evs.map(e => e.summary + ' ' + hm(e.start.dateTime)), doublons = cles.filter((x, i) => cles.indexOf(x) !== i);
  return {n: evs.length, blocs: blocs.length, faux: parBloc.filter(x => !x.ok).map(x => x.titre), dupIds, doublons,
          douche: evs.filter(e => e.summary === '🦇 🚿 Douche du soir').map(e => hm(e.start.dateTime)),
          brossage: evs.filter(e => e.summary === '🦇 Brossage de dents').map(e => hm(e.start.dateTime))};
}, JOUR);

/* corrompt le relevé comme son agenda le montrait : la douche vise l'événement du brossage, la sienne a disparu */
const corrompre = (fr, autreConsigne) => fr.evaluate(([j, autre]) => {
  const k = 'batcave-gcal-' + j, rel = JSON.parse((window.__bcLire || (x => localStorage.getItem(x)))(k) || '{}');
  const blocs = window.__bcRappels(j), d = blocs.find(b => b.titre === '🦇 🚿 Douche du soir'), br = blocs.find(b => b.titre === '🦇 Brossage de dents');
  const evDouche = window.__gcalEvents.find(e => e.id === rel[d.cle].id);
  evDouche.status = 'cancelled';
  rel[d.cle] = {id: rel[br.cle].id, empreinte: autre ? 'une ancienne consigne' : rel[d.cle].empreinte, cree: true};
  localStorage.setItem(k, JSON.stringify(rel));
  return {douche: d.cle, brossage: br.cle, id: rel[br.cle].id};
}, [JOUR, !!autreConsigne]);

for(const [titre, autre] of [['1) La douche, « déjà envoyée », visait l\'événement du brossage', false],
                             ['2) Même chose, la consigne de la douche ayant changé entre-temps', true]]){
  console.log('\n== ' + titre + ' ==');
  const { ctx, page, fr } = await ouvrir('2026-12-15T06:30:00+01:00');
  await fr.evaluate(() => document.getElementById('gcal-toggle').click());
  await page.waitForTimeout(900);
  const avant = await etat(fr);
  ok(avant.faux.length === 0 && avant.douche.join() === '20:45' && avant.brossage.join() === '21:30', 'premier envoi : chaque bloc du mercredi 16 a son événement (' + avant.n + ' pour ' + avant.blocs + ' blocs)');
  const c = await corrompre(fr, autre);
  ok(c.id && c.douche !== c.brossage, 'le relevé corrompu : ' + c.douche + ' (douche) et ' + c.brossage + ' (brossage) visent le même événement, celui de la douche a disparu');
  await pousser(fr, page);
  const apres = await etat(fr);
  ok(apres.douche.join() === '20:45', 'la douche du soir revient, à 20:45 (' + (apres.douche.join(', ') || 'absente') + ')');
  ok(apres.brossage.join() === '21:30', 'le brossage de dents reste, à 21:30 (' + (apres.brossage.join(', ') || 'absent') + ')');
  ok(apres.faux.length === 0, 'chaque bloc retrouve SON événement, au bon titre et à la bonne heure' + (apres.faux.length ? ' — faux : ' + apres.faux.join(', ') : ''));
  ok(apres.dupIds.length === 0 && apres.doublons.length === 0 && apres.n === avant.n, 'aucun événement partagé par deux blocs, aucun doublon (' + apres.n + ' événements)');
  await pousser(fr, page);
  const encore = await etat(fr), majs = await fr.evaluate(j => window.__appels.slice(-60).filter(a => (a.tool === 'update_event' || a.tool === 'create_event' || a.tool === 'delete_event') && String((a.input.startTime || '')).slice(0, 10) === j).length, JOUR);
  ok(encore.n === apres.n && encore.faux.length === 0 && encore.dupIds.length === 0, 'un envoi de plus ne change rien (' + encore.n + ' événements, ' + majs + ' écriture datée du jour)');
  await ctx.close();
}

console.log('\n== 27 décembre, 15:34 : du 27 décembre au 20 janvier, son agenda se tient à la main -- la Batcave rouverte n\'y écrit plus rien ==');
{
  const ecritures = async fr => (await fr.evaluate(() => window.__appels.filter(a => ['create_event', 'update_event', 'delete_event'].includes(a.tool)).map(a => ({tool: a.tool, jour: String(a.input.startTime || '').slice(0, 10), id: a.input.eventId || ''}))));
  /* le dimanche 27 : un jour refait à la main, que la grille ne connaît pas (le 8 à 16:30, « Peau » à 23:50) */
  const { ctx, page, fr } = await ouvrir('2026-12-27T15:34:00+01:00', true);
  await fr.evaluate(() => { window.__gcalEvents.push(
    {id:'main1', summary:'\ud83e\udd87 B1 · Anat 8', description:'à la main', start:{dateTime:'2026-12-27T16:30:00+01:00'}, end:{dateTime:'2026-12-27T17:30:00+01:00'}, status:'confirmed'},
    {id:'main2', summary:'\ud83e\udd87 Peau + étirements', description:'à la main', start:{dateTime:'2026-12-27T23:50:00+01:00'}, end:{dateTime:'2026-12-28T00:10:00+01:00'}, status:'confirmed'},
    {id:'main3', summary:'\ud83e\udd87 Lever, lumière, shake', description:'à la main', start:{dateTime:'2026-12-28T07:45:00+01:00'}, end:{dateTime:'2026-12-28T08:00:00+01:00'}, status:'confirmed'}); });
  const avant = await fr.evaluate(() => JSON.stringify(window.__gcalEvents));
  await fr.evaluate(() => document.getElementById('gcal-toggle').click());
  await page.waitForTimeout(1500);
  const e1 = await ecritures(fr);
  ok(!e1.some(x => x.id.startsWith('main')) && !e1.some(x => x.jour && x.jour <= '2027-01-20'), 'activée le 27 : rien d\'écrit avant le 21 janvier (' + e1.length + ' écritures, toutes après)');
  ok(await fr.evaluate(a => JSON.stringify(window.__gcalEvents.filter(e => String(e.id).startsWith('main'))) === a, avant), 'les trois événements refaits à la main n\'ont pas bougé');
  const panneau = await fr.evaluate(() => ({st: document.getElementById('gcal-statut').textContent, bouton: document.getElementById('gcal-pousser').hidden}));
  ok(/en pause · ton agenda est tenu à la main jusqu’au 20 janv/.test(panneau.st) && panneau.bouton, 'le panneau le dit, sans bouton « Pousser maintenant » : ' + panneau.st);
  await ctx.close();
  /* le mercredi 20, après le dernier examen : le lendemain part de nouveau, le 20 reste à lui */
  const b = await ouvrir('2027-01-20T18:00:00+01:00', true);
  await b.fr.evaluate(() => document.getElementById('gcal-toggle').click());
  await b.page.waitForTimeout(1500);
  const e2 = await ecritures(b.fr);
  ok(e2.some(x => x.jour === '2027-01-21') && !e2.some(x => x.jour && x.jour <= '2027-01-20'), 'le 20 au soir : le jeudi 21 part, pas le 20 (' + e2.filter(x => x.jour === '2027-01-21').length + ' blocs le 21)');
  await b.ctx.close();
  const c = await ouvrir('2027-01-21T07:00:00+01:00', true);
  await c.fr.evaluate(() => document.getElementById('gcal-toggle').click());
  await c.page.waitForTimeout(1500);
  const e3 = await ecritures(c.fr), p3 = await c.fr.evaluate(() => ({st: document.getElementById('gcal-statut').textContent, bouton: document.getElementById('gcal-pousser').hidden}));
  ok(e3.some(x => x.jour === '2027-01-21') && /^actif/.test(p3.st) && !p3.bouton, 'dès le 21 : l\'envoi habituel a repris (' + p3.st + ')');
  await c.ctx.close();
}

await browser.close();
console.log(errs ? '\nÉCHEC : ' + errs + ' erreur(s)' : '\nTOUT EST VERT');
process.exit(errs ? 1 : 0);
