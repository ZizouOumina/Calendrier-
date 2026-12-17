/* 13 novembre, « je veux que tout soit parfait pour demain » : les consignes ponctuelles d'octobre, perimees, quittent
   sa liste une fois (taches-octobre-v1) ; ses demarches restent ; le plan du jour 1 ne s'ouvre plus sur l'ancien jour 1. */
import { chromium } from 'playwright';
const URL = process.env.BC_HOST || 'http://127.0.0.1:8199/host.html';
let errs = 0;
const ok = (c,m) => { if(c) console.log('  ok  '+m); else { errs++; console.log('  FAIL '+m); } };
const browser = await chromium.launch();
async function ouvrir(quand, local){
  const ctx = await browser.newContext({ viewport:{width:1440,height:900}, timezoneId:'Europe/Madrid', locale:'fr-FR' });
  await ctx.addInitScript(() => { window.claude = undefined; });
  if(local) await ctx.addInitScript(x => { try{ if(sessionStorage.getItem('__amorce')) return; sessionStorage.setItem('__amorce','1'); }catch(e){} Object.keys(x).forEach(k => localStorage.setItem(k, JSON.stringify(x[k]))); }, local);
  const page = await ctx.newPage();
  page.on('pageerror', e => { errs++; console.log('  PAGEERROR: ' + e.message); });
  await page.clock.install({ time: new Date(quand) });
  await page.goto(URL, {timeout:20000}).catch(() => {});
  await page.frameLocator('#f').locator('#dash-plan').waitFor({ state:'attached', timeout:15000 });
  const fr = page.frames().find(x => x.url().includes('batcave.html'));
  await fr.waitForFunction(() => window.__bcInitFini === true, null, {timeout:20000});
  await fr.evaluate(() => { const r = document.getElementById('ritual-dismiss'); if(r) r.click(); });
  await page.waitForTimeout(400);
  return { ctx, page, fr };
}
const lire = (fr, k) => fr.evaluate(k => JSON.parse((window.__bcLire || ((k) => localStorage.getItem(k)))(k) || 'null'), k);
const T = (id, due, status, text, priority) => ({id, due, priority: priority || 'Haute', status, text});
/* SA liste, telle que la sauvegarde du 11 novembre la porte (les textes raccourcis) */
const SIENNE = [
  T('t1792416491554', '2026-10-19', 'Fait', '🤖 Projet Dentaire dans claude.ai'),
  T('t1792416491555', '2026-10-19', 'Fait', '🃏 Anki : importer les paquets'),
  T('t1792416491556', '2026-10-19', 'Fait', '📥 Canvas : télécharger les diapos de la semaine'),
  T('t1792416491564', '2026-10-22', 'À faire', '🌱 Jeudi 22 au matin, jour 1, avant toute saisie : la copie vierge'),
  T('t1792416491557', '2026-10-22', 'À faire', '🍱 Les repas de jeudi (jour 1) : couscous'),
  T('t1792541669672', '2026-10-21', 'À faire', '🛒 À acheter pour le nouveau plan : couscous'),
  T('t1792416491558', '2026-10-22', 'À faire', '🥚 10 œufs durs (10 min) pour les collations de la semaine'),
  T('t1792416491560', '2026-10-21', 'À faire', '📖 Lire « Ta journée, pas à pas »', 'Moyenne'),
  T('t1792416491562', '2026-10-21', 'À faire', '🧹 15 min : bureau dégagé', 'Moyenne'),
  T('t1792416491563', '2026-10-21', 'À faire', '🌙 Ce soir (plan sommeil) : douche 21:55, écran off 22:10, au lit 22:45 — pas avant'),
  T('t1792416491565', '2026-10-21', 'À faire', '✉️ Ambassade du Luxembourg à Madrid'),
  T('t1792416491566', '2026-10-21', 'À faire', '✉️ Fac : revoir le mode de paiement de l\'année'),
  T('t1792416491567', '2026-10-21', 'À faire', '✉️ Contacter IKEA', 'Moyenne'),
  T('t1792416491561', '2026-10-25', 'À faire', '💶 Budget : le suivi commence au virement du mois prochain', 'Moyenne'),
  T('t1792416491559', '2026-10-25', 'À faire', '👟 Dimanche soir : préparer le 05:30 du lundi 26'),
  T('t1792537948512', '2026-10-26', 'À faire', '🏊 Réserver le nado libre du mardi 27', 'Moyenne'),
  T('t1792537948513', '2026-10-27', 'En cours', '🥋 Premier JJB demain 10:30', 'Moyenne')
];

console.log('\n== 1) Sa liste : les onze consignes d\'octobre partent, ses démarches et ce qui est fait restent ==');
{
  const { ctx, fr } = await ouvrir('2026-11-14T05:25:00+01:00', {'batcave-taches': SIENNE});
  const t = await lire(fr, 'batcave-taches');
  const ids = t.map(x => x.id);
  ok(t.length === 6, 'six tâches restent (' + t.length + ')');
  ok(['t1792416491565', 't1792416491566', 't1792416491567'].every(i => ids.includes(i)), 'l\'ambassade, la fac et IKEA restent');
  ok(['t1792416491554', 't1792416491555', 't1792416491556'].every(i => ids.includes(i)), 'les trois faites restent, avec leur statut');
  ok(!ids.includes('t1792416491563') && !ids.includes('t1792416491564') && !ids.includes('t1792537948513'), 'le coucher à 22:45, l\'ancien jour 1 et le premier JJB d\'octobre (en cours) sont partis');
  const plan = await fr.evaluate(() => document.getElementById('dash-plan').innerText);
  ok(!/Jeudi 22 au matin|22:45|couscous|nado/.test(plan), 'le plan du jour 1 ne parle plus de l\'ancien jour 1, ni du coucher à 22:45, ni du couscous');
  ok(/Ambassade du Luxembourg/.test(plan), 'ses démarches en retard y restent : ' + ((plan.match(/[^\n]*Ambassade[^\n]*/) || [''])[0]).slice(0, 80));
  const n = await fr.evaluate(() => document.querySelectorAll('#taches-list .entry-row').length);
  ok(n === 6, 'l\'onglet Tâches en montre six (' + n + ')');
  ok(await lire(fr, 'batcave-taches-octobre-v1') === true, 'le drapeau est posé');
  await ctx.close();
}

console.log('\n== 2) Une seule fois : une tâche qu\'il recrée avec le même texte n\'est pas touchée ==');
{
  const reprise = [T('t1799999999999', '2026-11-20', 'À faire', '🌙 Ce soir (plan sommeil) : douche 21:55, écran off 22:10, au lit 22:45 — pas avant')];
  const { ctx, fr } = await ouvrir('2026-11-14T09:00:00+01:00', {'batcave-taches': SIENNE.concat(reprise), 'batcave-taches-octobre-v1': true});
  const t = await lire(fr, 'batcave-taches');
  ok(t.length === SIENNE.length + 1, 'drapeau posé : rien ne bouge (' + t.length + ')');
  await ctx.close();
  const b = await ouvrir('2026-11-14T09:00:00+01:00', {'batcave-taches': reprise});
  const t2 = await lire(b.fr, 'batcave-taches');
  ok(t2.length === 1 && t2[0].id === 't1799999999999', 'une tâche à lui, au même texte mais à un autre identifiant, reste');
  await b.ctx.close();
}

console.log('\n== 3) Une Batcave neuve : rien à retirer, le drapeau posé quand même ==');
{
  const { ctx, fr } = await ouvrir('2026-11-14T09:00:00+01:00');
  ok(await lire(fr, 'batcave-taches-octobre-v1') === true, 'le drapeau est posé au premier chargement');
  const n = await fr.evaluate(() => (window.__bcTachesPerimees ? window.__bcTachesPerimees().length : 0));
  ok(n === 11, 'onze identifiants dans la liste (' + n + ')');
  await ctx.close();
}

console.log('\n== 4) La météo prend le nom que claude.ai affiche chez lui (« AccuWeather », sans le ®) ==');
{
  for(const [nom, attendu] of [['AccuWeather', 'AccuWeather'], [null, 'AccuWeather®']]){
    const ctx = await browser.newContext({ viewport:{width:1440,height:900}, timezoneId:'Europe/Madrid', locale:'fr-FR' });
    await ctx.addInitScript((nom) => {
      window.__watches = [];
      const mcp = {
        callTool(){ return Promise.resolve({content:[], payload:{}}); },
        watchTool(server, tool, input, handler){
          window.__watches.push(server + '/' + tool);
          Promise.resolve().then(() => {
            if(tool === 'widgets-current-claude') handler({type:'data', result:{payload:{location:{localizedName:'Alicante'}, currentConditions:{temperatureValue:20.3, phrase:'Plutôt dégagé', extended:{uv:{value:0}}}}}});
            else handler({type:'error', error:{code:'server_not_connected', message:'x'}});
          });
          return () => {};
        },
        invalidate(){ return Promise.resolve(); },
        listTools(){ return Promise.resolve({servers: nom ? [{server: nom, authStatus:'connected', tools:[{name:'widgets-current-claude', description:''}]}, {server:'AccuWeather®', authStatus:'connected', tools:[]}] : []}); }
      };
      window.claude = { use(n){ return Promise.resolve(n === 'mcp' ? mcp : null); } };
    }, nom);
    const page = await ctx.newPage();
    page.on('pageerror', e => { errs++; console.log('  PAGEERROR: ' + e.message); });
    await page.clock.install({ time: new Date('2026-11-14T07:00:00+01:00') });
    await page.goto(URL, {timeout:20000}).catch(() => {});
    await page.frameLocator('#f').locator('#dash-plan').waitFor({ state:'attached', timeout:15000 });
    const fr = page.frames().find(x => x.url().includes('batcave.html'));
    await page.waitForTimeout(800);
    const w = await fr.evaluate(() => window.__watches.filter(x => /AccuWeather/.test(x)));
    const meteo = await fr.evaluate(() => (document.getElementById('dash-weather') || {}).textContent || '');
    ok(w.length === 3 && w.every(x => x.startsWith(attendu + '/')), (nom ? 'branché sous « ' + nom + ' »' : 'listTools muet') + ' : les trois lectures météo partent sous « ' + attendu + ' » (' + w.join(', ') + ')');
    ok(/20°C/.test(meteo) && /Alicante/.test(meteo), 'et la météo s\'affiche : ' + meteo);
    await ctx.close();
  }
}

console.log('\n== 5) Pas de viande jeudi, pas de batch vendredi : le week-end du départ tient quand même ==');
{
  const { ctx, fr, page } = await ouvrir('2026-11-14T13:00:00+01:00');
  const r = await fr.evaluate(() => {
    const t = (iso, re) => (window.__bcRappels(iso).filter(b => re.test(b.titre))[0] || {}).description || '';
    return { dej14: t('2026-11-14', /Déjeuner/), din14: t('2026-11-14', /Dîner/), range14: t('2026-11-14', /Rangement/), courses14: t('2026-11-14', /Courses/),
             dej15: t('2026-11-15', /Déjeuner/), din15: t('2026-11-15', /Dîner/), batch13: window.__bcRappels('2026-11-13').some(b => /Batch/.test(b.titre)) };
  });
  ok(/repas frais/.test(r.dej14) && /3 œufs/.test(r.dej14) && /placard/.test(r.dej14) && !/boîte du jour/.test(r.dej14), 'samedi midi : un repas frais, 3 œufs, sinon le placard');
  ok(/repas frais/.test(r.dej15) && /courses d'hier/.test(r.dej15) && !/dernière boîte/.test(r.dej15), 'dimanche midi : un repas frais aussi, plus de « dernière boîte du batch »');
  ok(/cuite sur le moment/.test(r.din14) && /70 g émiettés/.test(r.din14), 'samedi soir : la viande hachée des courses, cuite sur le moment');
  ok(/la boîte du jour/.test(r.din15), 'dimanche soir : la boîte de la session du dimanche, comme prévu');
  ok(/70 g de viande hachée de ce soir/.test(r.range14) && /3 œufs/.test(r.range14), 'au rangement : la viande du soir au frigo, 3 œufs durs pour la collation');
  ok(/Pas de batch hier/.test(r.courses14), 'les courses le disent');
  ok(!r.batch13, 'plus de batch le vendredi 13');
  /* « je vois des oeufs le samedi midi » : l'en-tete de l'onglet Repas disait « poulet a midi » au-dessus de la carte des oeufs */
  await fr.evaluate(() => document.querySelector('.nav-btn[data-page="repas"]').click());
  await page.waitForTimeout(300);
  const d14 = await fr.evaluate(() => document.getElementById('repas-desc').textContent);
  ok(/3 œufs à midi \(un repas frais, sans boîte\), viande hachée le soir/.test(d14) && !/poulet à midi/.test(d14), 'l\'onglet Repas du samedi 14 dit « 3 œufs à midi », comme sa carte');
  await fr.evaluate(() => document.querySelector('.nav-btn[data-page="courses"]').click());
  await page.waitForTimeout(400);
  const c = await fr.evaluate(() => document.getElementById('courses-grid').innerText);
  /* 27 novembre : la viande à 100 g par repas -- la semaine type (celle du 14 décembre) demande 700 g de viande hachée ; le
     dîner du samedi 14, lui, garde ses 70 g (avant VIANDE_100_DEBUT) : 770 g. */
  /* 1er décembre : la semaine type n'a plus de viande hachée (le dîner au poulet) -- la liste du samedi 14 ne garde que les
     70 g du soir, ceux de ce jour-là, sur la ligne qui revient pour eux seuls. */
  ok(/Viande hachée 5 % — 70 g/.test(c) && /dont 70 g pour samedi soir/.test(c), 'la liste du samedi 14 : les 70 g de viande hachée du soir seuls (la semaine type n\'en a plus depuis le 1er décembre)');
  ok(/Œufs — 24/.test(c) && /21 œufs/.test(c), 'et 24 œufs pour les 21 du plan');
  await ctx.close();
  const b = await ouvrir('2026-11-21T09:00:00+01:00');
  await b.fr.evaluate(() => document.querySelector('.nav-btn[data-page="courses"]').click());
  await b.page.waitForTimeout(400);
  const c2 = await b.fr.evaluate(() => document.getElementById('courses-grid').innerText);
  ok(!/Viande hachée/.test(c2) && /Poulet — 1,3 kg/.test(c2) && /Œufs — 18/.test(c2) && !/samedi soir/.test(c2), 'le samedi 21, la semaine type revient : 1,3 kg de poulet, plus de viande hachée, 18 œufs');
  await b.fr.evaluate(() => document.querySelector('.nav-btn[data-page="repas"]').click());
  await b.page.waitForTimeout(300);
  const d21 = await b.fr.evaluate(() => document.getElementById('repas-desc').textContent);
  ok(/Pâtes à midi \(125 g, du batch\)/.test(d21) && /poulet à midi, viande hachée le soir/.test(d21), 'le samedi 21 : les pâtes et le poulet du batch à midi');
  await b.ctx.close();
}

console.log('\n== 6) Le rideau de douche à la machine, un dimanche sur quatre dès le 13 décembre ==');
{
  const { ctx, fr } = await ouvrir('2026-11-14T21:00:00+01:00', {'batcave-taches': SIENNE});
  const r = await fr.evaluate(() => {
    const vaut = iso => window.__bcHabitsDuJour(new Date(iso + 'T00:00:00').getDay(), iso).some(h => h.id === 'core-rideau-douche');
    const menage = iso => (window.__bcRappels(iso).filter(b => /Ménage/.test(b.titre))[0] || {}).description || '';
    return { j: ['2026-11-15','2026-11-22','2026-12-06','2026-12-13','2027-01-10','2027-02-07'].map(vaut),
             m13: menage('2026-12-13'), m10: menage('2027-01-10'), m6: menage('2026-12-06'),
             stock: JSON.parse(localStorage.getItem('batcave-habits') || '[]').filter(h => h.id === 'core-rideau-douche').length };
  });
  /* 13 décembre, 05:25 : du 13 au 23 décembre, les cases du ménage sont en pause (menageEnPause, les journées de 10 h) --
     le rideau du dimanche 13 saute ; le suivant est le 10 janvier, puis le 7 février */
  ok(JSON.stringify(r.j) === JSON.stringify([false, false, false, false, true, true]), 'dû les 10 janvier et 7 février — pas avant, ni le 13 décembre (le ménage en pause) (' + r.j.join(', ') + ')');
  /* 13 décembre, 05:15 : du 13 au 23 décembre, le ménage du dimanche va à l'étude (MENAGE_INTENSIF) -- le 13, pas de bloc
     « Ménage » ; le dimanche 10 janvier, le ménage revient et commence par le rideau
     13 décembre, 22:30 (levé à 15:45, « la je vais ranger mon appart ») : le dimanche 13 réel (REVEILS_DATES) a son bloc
     de ménage, de 16:15 à 18:00 -- sans le rideau, dont la case reste en pause jusqu'au 23 (le suivant, le 10 janvier) */
  ok(/^À ton retour de la laverie/.test(r.m13) && !/rideau/.test(r.m13) && /^D'abord le rideau de douche à la machine/.test(r.m10) && !/rideau/.test(r.m6), 'ces dimanches-là, le ménage commence par le rideau (le 10 janvier ; le 13 décembre, levé à 15:45, le ménage sans le rideau, en pause) ; les autres, rien ne change (' + r.m10.slice(0, 50) + ' · ' + r.m13.slice(0, 40) + ')');
  ok(r.stock === 1, 'une seule fois dans le stockage (' + r.stock + ')');
  await ctx.close();
}
{
  /* Une Batcave déjà semée jusqu'à la v12 : la v13 ajoute le rideau sans toucher au reste */
  const base = [{id:'core-lit', label:'Lit fait', icon:'🛏️'}];
  const graines = {'batcave-habits-seed-v14': true, 'batcave-habits-seed-v15': true, 'batcave-habits-seed-v16': true}; for(let v = 2; v <= 12; v++) graines['batcave-habits-seed-v' + v] = true;
  const { ctx, fr } = await ouvrir('2026-11-14T21:00:00+01:00', Object.assign({'batcave-habits': base}, graines));
  const h = await fr.evaluate(() => JSON.parse(localStorage.getItem('batcave-habits') || '[]').map(x => x.id));
  ok(h.includes('core-lit') && h.includes('core-rideau-douche') && h.length === 2, 'ajouté à une Batcave existante, sans toucher au reste (' + h.join(', ') + ')');
  await ctx.close();
}

console.log('\n== 7) Le premier libellé du rideau, trop long au téléphone, est raccourci chez lui ==');
{
  const graines = {}; for(let v = 2; v <= 13; v++) graines['batcave-habits-seed-v' + v] = true;
  const LONG = 'Rideau de douche à la machine — 40 °C, pendant le ménage';
  const avec = label => Object.assign({'batcave-habits': [{id:'core-lit', label:'Lit fait', icon:'🛏️'},
    {id:'core-rideau-douche', label, icon:'🧺', jours:[0], cycleSemaines:4, ancre:'2026-12-13'}]}, graines);
  const lu = async local => {
    const { ctx, fr } = await ouvrir('2026-11-14T21:00:00+01:00', local);
    const r = await fr.evaluate(() => ({
      stock: JSON.parse(localStorage.getItem('batcave-habits') || '[]').filter(h => h.id === 'core-rideau-douche').map(h => h.label)[0],
      /* 13 décembre, 05:25 : le dimanche 13, le ménage est en pause (menageEnPause) -- le libellé se lit le 10 janvier */
      ecran: window.__bcHabitsDuJour(0, '2027-01-10').filter(h => h.id === 'core-rideau-douche').map(h => h.label)[0] }));
    await ctx.close(); return r;
  };
  const a = await lu(avec(LONG));
  ok(a.stock === 'Rideau de douche à la machine, 40 °C' && a.ecran === a.stock, 'l\'ancien libellé exact devient « ' + a.stock + ' », à l\'écran comme dans le stockage');
  const b = await lu(avec('Rideau à laver'));
  ok(b.stock === 'Rideau à laver', 'un libellé qu\'il a choisi lui-même n\'est pas touché (' + b.stock + ')');
}

console.log('\n== 8) L\'entretien des machines (v14) : le robot, l\'aspirateur-serpillière, la machine à laver, le lave-vaisselle, le frigo ==');
{
  /* 15 novembre au soir, « même le nettoyage de mon aspirateur serpillère [...] même le nettoyage de mon roomba » */
  const base = [{id:'core-lit', label:'Lit fait', icon:'🛏️'}];
  const graines = {'batcave-habits-seed-v15': true, 'batcave-habits-seed-v16': true}; for(let v = 2; v <= 13; v++) graines['batcave-habits-seed-v' + v] = true;
  const { ctx, fr } = await ouvrir('2026-11-15T21:00:00+01:00', Object.assign({'batcave-habits': base}, graines));
  const r = await fr.evaluate(() => {
    const ids = JSON.parse(localStorage.getItem('batcave-habits') || '[]').map(x => x.id);
    const du = (id, iso) => window.__bcHabitsDuJour(new Date(iso + 'T00:00:00').getDay(), iso).some(h => h.id === id);
    const jours = (id, isos) => isos.filter(i => du(id, i));
    const dims = ['2026-11-22','2026-11-29','2026-12-06','2026-12-13','2026-12-20','2026-12-27','2027-01-03','2027-01-10'];
    const men = iso => window.__bcConsigne('🧽 Ménage — sols, salle de bain, poussière', 0, iso, '16:30');
    const ran = iso => window.__bcConsigne('Rangement des courses', 6, iso, '15:30');
    return { ids, semaine: jours('core-entretien-semaine', dims).length, mois: jours('core-entretien-mois', dims), machine: jours('core-machine-filtre', dims),
             detartrage: jours('core-detartrage', dims), frigo: jours('core-frigo', ['2026-11-21','2026-11-28','2026-12-05','2026-12-26','2027-01-02']),
             m22: men('2026-11-22'), m29: men('2026-11-29'), m06: men('2026-12-06'), m10: men('2027-01-10'), r28: ran('2026-11-28'), r21: ran('2026-11-21'), r26: ran('2026-12-26') };
  });
  ok(['core-lit','core-entretien-semaine','core-entretien-mois','core-machine-filtre','core-detartrage','core-frigo'].every(i => r.ids.includes(i)) && r.ids.length === 6,
     'cinq cases ajoutées à une Batcave existante, sans toucher au reste (' + r.ids.join(', ') + ')');
  /* 9 décembre : du 24 au 31, il est au Luxembourg -- le dimanche 27 n'a pas de ménage ; la tâche du mois et le frigo du
     samedi 26 reviennent la semaine du retour (le 3 janvier, le 2), sans sauter un cycle */
  /* 13 décembre, 05:25 : du 13 au 23 décembre, le ménage du dimanche va à l'étude et ses cases sont en pause
     (menageEnPause) -- l'entretien du robot saute les 13 et 20 ; le détartrage du 13 saute aussi, le suivant est le 10 janvier */
  /* 17 décembre, 13:55 (« J'ai annulé mon voyage au Luxembourg, hein, du coup. Je reste à Alicante. Donc le 28 et le 29, je
     révise ») : plus de séjour -- le dimanche 27, à Alicante, a son ménage (16:30, après le batch) : l'entretien du robot y
     revient, et la tâche du mois à son cycle (le 29 novembre, le 27 décembre) ; le frigo reste au samedi 26, le jour des
     courses. Le 3 janvier ne garde que la machine à laver. */
  ok(r.semaine === 6, 'l\'entretien du robot et de l\'aspirateur, chaque dimanche, sauf les 13 et 20 décembre (le ménage en pause) ; le 27, à Alicante, il revient (' + r.semaine + '/8)');
  ok(r.mois.join() === '2026-11-29,2026-12-27' && r.machine.join() === '2026-12-06,2027-01-03' && r.detartrage.join() === '2027-01-10',
     'les tâches du mois, chacune son dimanche : ' + r.mois.join(' ') + ' · ' + r.machine.join(' ') + ' · ' + r.detartrage.join(' '));
  ok(r.frigo.join() === '2026-11-28,2026-12-26' && /^D'abord le frigo/.test(r.r26), 'le frigo, le samedi des courses toutes les quatre semaines (celui du 26 décembre, à Alicante, à son jour : le rangement commence par lui) : ' + r.frigo.join(' '));
  ok(/brosses démêlées/.test(r.m22) && /réservoir d'eau sale vidé et rincé/.test(r.m22) && !/entretien du mois/.test(r.m22) && /bonde de la douche/.test(r.m22) && /éponge/.test(r.m22),
     'le ménage de chaque dimanche : le robot, l\'aspirateur-serpillière, la bonde, l\'éponge');
  ok(/entretien du mois/.test(r.m29) && /contacts de charge/.test(r.m29) && /lave-vaisselle/.test(r.m29), 'le 29 novembre : l\'entretien du mois (capteurs, contacts, roue, lave-vaisselle)');
  ok(/machine à laver : le petit filtre/.test(r.m06) && !/machine à laver/.test(r.m10) && /détartrage/.test(r.m10) && !/détartrage/.test(r.m06),
     'le 6 décembre la machine à laver, le 10 janvier le détartrage (le dimanche du rideau)');
  ok(/^D'abord le frigo/.test(r.r28) && !/^D'abord le frigo/.test(r.r21), 'le samedi du frigo, le rangement commence par lui ; les autres samedis, non');
  await ctx.close();
}

console.log('\n== 9) Les tâches rares à date (v15), dans « Ma journée » -- sans notification, et la commande des pièces ==');
{
  /* 15 novembre, tard le soir : « comment je sais quand est-ce que je devrais remplacer ma brosse à dents [...] est-ce que
     j'aurais une notif ? ». 16 novembre : « pas besoin de plein de notifs, tant que ce que je dois faire s'affiche
     précisément dans ma journée dans la batcave » -- et pas les modèles : le ménage dit de commander les pièces. */
  const graines = {'batcave-habits-seed-v16': true}; for(let v = 2; v <= 14; v++) graines['batcave-habits-seed-v' + v] = true;
  const base = [{id:'core-lit', label:'Lit fait', icon:'🛏️'}, {id:'core-pesee-dim', label:'Pesée, à jeun', icon:'⚖️', jours:[0]},
                {id:'core-photos-dim', label:'Photos — peau et corps', icon:'📸', jours:[0], cycleSemaines:4, ancre:'2026-11-22'},
                {id:'core-brosse-dents', label:'Brosse à dents changée', icon:'🪥', jours:[0], cycleSemaines:12, ancre:'2026-11-22'},
                {id:'core-entretien-mois', label:'Entretien du mois des machines', icon:'🔧', jours:[0], cycleSemaines:4, ancre:'2026-11-29'}];
  const { ctx, fr } = await ouvrir('2026-11-15T21:00:00+01:00', Object.assign({'batcave-habits': base}, graines));
  const r = await fr.evaluate(() => {
    const ids = JSON.parse(localStorage.getItem('batcave-habits') || '[]').map(x => x.id);
    const du = (id, iso) => window.__bcHabitsDuJour(new Date(iso + 'T00:00:00').getDay(), iso).some(h => h.id === id);
    const dims = []; for(let d = new Date('2026-11-22T12:00:00'); d <= new Date('2027-06-06T12:00:00'); d.setDate(d.getDate() + 7)) dims.push(d.toISOString().slice(0, 10));
    const quand = id => dims.filter(i => du(id, i));
    const notifs = iso => window.__bcRappels(iso).filter(b => /🔔/.test(b.titre)).map(b => String(Math.floor(b.debut / 60)).padStart(2, '0') + ':' + String(b.debut % 60).padStart(2, '0') + ' ' + b.titre);
    const batch = iso => window.__bcConsigne('🍲 Batch cooking de la semaine', 0, iso, '14:30');
    const men = iso => window.__bcConsigne('🧽 Ménage — sols, salle de bain, poussière', 0, iso, '16:30');
    return { ids, filtre: quand('core-robot-filtre'), laterale: quand('core-robot-brosse-laterale'), brosses: quand('core-robot-brosses'), aspi: quand('core-aspi-pieces'),
             oreiller: quand('core-oreiller'), couette: quand('core-couette'), matelas: quand('core-matelas'),
             n22: notifs('2026-11-22'), n27: notifs('2026-12-27'), n29: notifs('2026-11-29'), n23: notifs('2026-11-23'), n15: notifs('2026-11-15'),
             b06: batch('2026-12-06'), b03: batch('2027-01-03'), b17: batch('2027-01-17'), b13: batch('2026-12-13'), m27: men('2026-12-27'), m03: men('2027-01-03'),
             m13: men('2026-12-13'), m10: men('2027-01-10'), m07: men('2027-02-07'), m02: men('2027-05-02'), m20: men('2026-12-20') };
  });
  ok(['core-robot-filtre','core-robot-brosse-laterale','core-robot-brosses','core-aspi-pieces','core-oreiller','core-couette','core-matelas'].every(i => r.ids.includes(i)) && r.ids.length === 12,
     'sept cases ajoutées, sans toucher au reste (' + r.ids.length + ')');
  /* 9 décembre : le filtre du 27 décembre (au Luxembourg) se change le dimanche du retour, le 3 janvier */
  /* 17 décembre, 13:55 (« J'ai annulé mon voyage au Luxembourg [...] Je reste à Alicante ») : le filtre se change à son
     jour, le dimanche 27, au ménage -- sa commande tombait deux semaines avant, le dimanche 13 ; le 20 et le 3 janvier
     n'en disent rien */
  ok(r.filtre.join() === '2026-12-27,2027-02-21,2027-04-18' && r.laterale.join() === '2027-01-24,2027-05-16' && r.brosses.join() === '2027-05-16' && r.aspi.join() === '2027-02-21',
     'les pièces du robot et de l\'aspirateur, aux dimanches de l\'entretien du mois : ' + [r.filtre, r.laterale, r.brosses, r.aspi].map(x => x.join(' ')).join(' · '));
  ok(r.oreiller.join() === '2027-01-03,2027-04-25' && r.couette.join() === '2027-01-17' && r.matelas.join() === '2026-12-06,2027-03-07,2027-06-06',
     'l\'oreiller, la couette, le matelas : ' + [r.oreiller, r.couette, r.matelas].map(x => x.join(' ')).join(' · '));
  ok(/matelas tourné/.test(r.b06) && /oreiller aussi/.test(r.b03) && /couette dans un second sac/.test(r.b17) && !/matelas|oreiller|couette/.test(r.b13),
     'la laverie du dimanche les emporte leur jour, et pas les autres');
  ok(/filtre du robot est neuf/.test(r.m27) && /entretien du mois/.test(r.m27) && !/filtre du robot est neuf|entretien du mois/.test(r.m03), 'le 27 décembre, à Alicante, le ménage : l\'entretien du mois et le filtre du robot neuf (le 3 janvier, plus rien de tout ça)');
  ok(r.n22.length === 0 && r.n27.length === 0 && r.n29.length === 0 && r.n23.length === 0 && r.n15.length === 0,
     'aucune notification de tâche dans l\'agenda, ni le 22 novembre, ni le 27 décembre : tout est dans « Ma journée » (' + [].concat(r.n22, r.n27, r.n29).join(' | ') + ')');
  ok(/commande aujourd'hui un filtre pour le robot \(le modèle est écrit sous l'appareil\) : le changement est dans deux semaines, au ménage du 27 décembre/.test(r.m13) && !/commande aujourd'hui un filtre/.test(r.m20),
     'le 13 décembre, le ménage dit de commander le filtre du robot pour le 27 (le 20 ne dit rien) : ' + (r.m13.match(/Si tu n'as pas de rechange[^.]*\./) || [''])[0]);
  ok(/commande aujourd'hui une brosse latérale pour le robot/.test(r.m10) && /au ménage du 24 janvier/.test(r.m10), 'le 10 janvier, la brosse latérale pour le 24');
  ok(/commande aujourd'hui un filtre pour le robot et une brosse-rouleau et un filtre pour l'aspirateur-serpillière/.test(r.m07) && /au ménage du 21 février/.test(r.m07), 'le 7 février, le filtre du robot et les pièces de l\'aspirateur, pour le 21');
  ok(/commande aujourd'hui une brosse latérale pour le robot et les deux brosses principales du robot/.test(r.m02) && /au ménage du 16 mai/.test(r.m02), 'le 2 mai, la brosse latérale et les brosses principales, pour le 16');
  ok(!/commande aujourd'hui/.test(r.m27) && !/commande aujourd'hui/.test(r.m20) && !/commande aujourd'hui/.test(r.m03), 'les autres dimanches (le 20 et le 27 décembre, le 3 janvier), rien à commander');
  await ctx.close();
}

console.log('\n== 10) Les brosses de douche en silicone (v16) : lavées et désinfectées chaque dimanche, avec le ménage ==');
{
  /* 24 novembre, la nuit : « j'ai des brosses en silicone pour la douche, rajoute a ma journée que je dois les laver et
     desinfecter, selon le temps que tu desires » -- chaque dimanche, dans le ménage, sans case à part. */
  const base = [{id:'core-lit', label:'Lit fait', icon:'🛏️'}];
  const graines = {}; for(let v = 2; v <= 15; v++) graines['batcave-habits-seed-v' + v] = true;
  const { ctx, fr } = await ouvrir('2026-11-24T06:00:00+01:00', Object.assign({'batcave-habits': base}, graines));
  const r = await fr.evaluate(() => {
    const ids = JSON.parse(localStorage.getItem('batcave-habits') || '[]').map(x => x.id);
    const du = (id, iso) => window.__bcHabitsDuJour(new Date(iso + 'T00:00:00').getDay(), iso).some(h => h.id === id);
    const men = iso => window.__bcConsigne('🧽 Ménage — sols, salle de bain, poussière', 0, iso, '16:30');
    return { ids, dims: ['2026-11-29', '2026-12-06', '2026-12-27', '2027-03-07'].filter(i => du('core-brosses-silicone', i)).length,
             semaine: ['2026-11-24', '2026-11-25', '2026-11-28', '2026-11-30'].filter(i => du('core-brosses-silicone', i)).length,
             m29: men('2026-11-29'), m06: men('2026-12-06') };
  });
  ok(r.ids.includes('core-lit') && r.ids.includes('core-brosses-silicone') && r.ids.length === 2, 'ajoutée à une Batcave existante, sans toucher au reste (' + r.ids.join(', ') + ')');
  ok(r.dims === 4 && r.semaine === 0, 'chaque dimanche, jamais en semaine (' + r.dims + '/4 dimanches, ' + r.semaine + ' en semaine)');
  ok(/brosses de douche en silicone/.test(r.m29) && /bouilloire/.test(r.m29) && /suspendues pour sécher/.test(r.m29) && /brosses de douche en silicone/.test(r.m06),
     'le ménage du dimanche dit comment : liquide vaisselle, eau chaude de la bouilloire, séchage suspendu');
  await ctx.close();
}

await browser.close();
console.log(errs ? '\n' + errs + ' ÉCHEC(S)' : '\nTOUT VERT');
process.exit(errs ? 1 : 0);
