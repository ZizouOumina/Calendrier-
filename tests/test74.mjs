/* Lot 25 — quatre chantiers du dossier de réflexion :
   R8 réduit  : un chronomètre de séance, pour savoir si les 47-53 min annoncées tiennent ;
   R30        : une journée exceptionnelle qui se répète chaque semaine ;
   R22        : la copie vierge du 14, et le retour exact à cet état ;
   R10        : les rappels d'agenda n'écrivent rien avant le premier jour du programme. */
import { chromium } from 'playwright';
const URL = 'http://127.0.0.1:8199/host.html';
let errs = 0;
const ok = (c,m) => { if(c) console.log('  ok  '+m); else { errs++; console.log('  FAIL '+m); } };
const browser = await chromium.launch();
async function ouvrir(quand, local, avecMcp){
  const ctx = await browser.newContext({ viewport:{width:1440,height:1000}, timezoneId:'Europe/Madrid', locale:'fr-FR' });
  if(avecMcp){
    await ctx.addInitScript(() => {
      window.__appels = [];
      window.claude = { use: async (n) => n === 'mcp' ? {
        callTool: async (server, tool, input) => { window.__appels.push({tool, input}); return {payload: tool === 'create_event' ? {id:'ev'+window.__appels.length} : {items:[]}}; },
        watchTool: () => {}
      } : null };
    });
  } else {
    await ctx.addInitScript(() => { window.claude = undefined; });
  }
  if(local) await ctx.addInitScript(x => { Object.keys(x).forEach(k => localStorage.setItem(k, JSON.stringify(x[k]))); }, local);
  const page = await ctx.newPage();
  page.on('pageerror', e => { errs++; console.log('  PAGEERROR: ' + e.message); });
  await page.clock.install({ time: new Date(quand) });
  await page.goto(URL, {timeout:20000}).catch(() => {});
  await page.frameLocator('#f').locator('#dash-focus').waitFor({ state:'attached', timeout:15000 });
  const fr = page.frames().find(x => x.url().includes('batcave.html'));
  await fr.evaluate(() => { document.querySelectorAll('.overlay').forEach(o => o.hidden = true); });
  await page.waitForTimeout(350);
  return { ctx, page, fr };
}
const local = (fr,k) => fr.evaluate(x => JSON.parse((window.__bcLire || ((k) => localStorage.getItem(k)))(x) || 'null'), k);
const allerSport = async (fr, page) => { await fr.evaluate(() => document.querySelector('.nav-btn[data-page="sport"]').click()); await page.waitForTimeout(400); };

console.log('\n== 305) Chronomètre de séance : la durée réelle, pas celle du programme ==');
{
  /* lundi 14 sept, jour de « Haut lourd » : le programme annonce 57 min depuis l'ajout
     du curl inversé pour les avant-bras (53) puis des élévations latérales (+4, le 23 sept.) */
  const { ctx, fr, page } = await ouvrir('2026-09-14T06:00:00+02:00');
  await allerSport(fr, page);
  let v = await fr.evaluate(() => ({ barre: !document.getElementById('chrono-barre').hidden,
                                     start: !document.getElementById('chrono-start').hidden,
                                     stop: !document.getElementById('chrono-stop').hidden,
                                     aide: document.getElementById('chrono-aide').textContent }));
  ok(v.barre && v.start && !v.stop, 'la barre est là un jour de séance, prête à démarrer');
  /* 25 septembre : la seance lourde perd deux exercices (50 min), puis les releves de jambes suspendus reviennent : 55 min. */
  /* 30 septembre : la seance lourde descend a 40 min (six exercices), puis remonte a 50 le
     soir meme, quand les jambes y reviennent (huit exercices). */
  ok(/55 min/.test(v.aide), 'elle rappelle la durée annoncée par le programme — 55 min le jeudi depuis les tractions serviette, 21 octobre (' + v.aide.slice(0, 60) + ')');

  await fr.evaluate(() => document.getElementById('chrono-start').click());
  await page.waitForTimeout(200);
  v = await fr.evaluate(() => ({ start: !document.getElementById('chrono-start').hidden,
                                 stop: !document.getElementById('chrono-stop').hidden,
                                 compte: !document.getElementById('chrono-compte').hidden }));
  ok(!v.start && v.stop && v.compte, 'lancé : le décompte s\'affiche, « Terminer » remplace « Démarrer »');
  const etat = await local(fr, 'batcave-chrono-seance');
  ok(etat && etat.debut > 0 && etat.date === '2026-09-14', 'l\'état gardé est un HORODATAGE, pas un compteur — il survit à l\'écran éteint');

  /* 44 minutes passent, écran verrouillé : le chrono lit l'horloge, il ne compte pas des ticks */
  await page.clock.setFixedTime(new Date('2026-09-14T06:44:00+02:00'));
  await fr.evaluate(() => document.getElementById('chrono-stop').click());
  await page.waitForTimeout(250);
  const durees = await local(fr, 'batcave-seance-duree');
  ok(durees && durees.length === 1 && durees[0].minutes === 44 && durees[0].date === '2026-09-14', 'séance de 44 min enregistrée (' + (durees && durees[0] && durees[0].minutes) + ')');
  ok((await local(fr, 'batcave-chrono-seance')) === null, 'le chrono en cours est effacé une fois la séance close');
  const aide2 = await fr.evaluate(() => document.getElementById('chrono-aide').textContent);
  ok(/44 min/.test(aide2) && /55 min/.test(aide2), 'la barre compare le réel aux 55 min annoncées (' + aide2.slice(0, 70) + ')');
  const boutons = await fr.evaluate(() => ({start: !document.getElementById('chrono-start').hidden, stop: !document.getElementById('chrono-stop').hidden}));
  ok(!boutons.start && !boutons.stop, 'une fois la séance faite, plus rien à lancer aujourd\'hui');
  await ctx.close();
}

console.log('\n== 306) Le chrono ne fabrique pas de fausses séances ==');
{
  /* chrono laissé en marche la VEILLE : fermé au chargement, sans rien écrire */
  const { ctx, fr, page } = await ouvrir('2026-09-15T06:00:00+02:00',
    {'batcave-chrono-seance': {debut: Date.parse('2026-09-14T06:00:00+02:00'), date:'2026-09-14', type:'Haut lourd'}});
  await allerSport(fr, page);
  ok((await local(fr, 'batcave-chrono-seance')) === null, 'un chrono oublié la veille est fermé au chargement');
  ok((await local(fr, 'batcave-seance-duree')) === null, 'et n\'écrit aucune séance de vingt-quatre heures');

  /* moins d'une minute : rien enregistré */
  await fr.evaluate(() => document.getElementById('chrono-start').click());
  await page.waitForTimeout(150);
  await fr.evaluate(() => document.getElementById('chrono-stop').click());
  await page.waitForTimeout(200);
  const d = await local(fr, 'batcave-seance-duree');
  ok(!d || !d.length, 'une séance de moins d\'une minute n\'est pas une séance');

  /* « annuler » n'écrit rien non plus */
  await fr.evaluate(() => document.getElementById('chrono-start').click());
  await page.waitForTimeout(150);
  await fr.evaluate(() => document.getElementById('chrono-annuler').click());
  await page.waitForTimeout(200);
  ok((await local(fr, 'batcave-chrono-seance')) === null && !((await local(fr, 'batcave-seance-duree')) || []).length, 'annuler ferme le chrono sans rien écrire');

  /* jour de repos : la barre disparaît (mercredi 16 sept) */
  await ctx.close();
  const off = await ouvrir('2026-09-16T06:00:00+02:00');
  await allerSport(off.fr, off.page);
  ok(await off.fr.evaluate(() => document.getElementById('chrono-barre').hidden), 'jour de repos : pas de barre de chrono');
  await off.ctx.close();
}

console.log('\n== 307) Une journée exceptionnelle qui revient chaque semaine ==');
{
  const { ctx, fr, page } = await ouvrir('2026-09-14T09:00:00+02:00');
  await fr.evaluate(() => document.querySelector('.nav-btn[data-page="calendrier"]').click());
  await page.waitForTimeout(400);
  await fr.evaluate(() => {
    document.getElementById('jx-date').value = '2026-09-17';
    document.getElementById('jx-debut').value = '11:00';
    document.getElementById('jx-fin').value = '13:00';
    document.getElementById('jx-type').value = 'tp';
    document.getElementById('jx-label').value = 'Anatomía I';
    document.getElementById('jx-jusqua').value = '2026-11-05';
    document.getElementById('jx-add').click();
  });
  await page.waitForTimeout(500);
  const j = await local(fr, 'batcave-journees');
  const dates = Object.keys(j || {}).sort();
  ok(dates.length === 8, 'huit jeudis posés en une saisie, du 17 sept au 5 nov (' + dates.length + ')');
  ok(dates[0] === '2026-09-17' && dates[dates.length-1] === '2026-11-05', 'du ' + dates[0] + ' au ' + dates[dates.length-1]);
  ok(dates.every(d => new Date(d + 'T00:00:00').getDay() === 4), 'toutes tombent un jeudi');
  const serie = j[dates[0]].serie;
  ok(!!serie && dates.every(d => j[d].serie === serie && j[d].label === 'Anatomía I'), 'elles portent le même identifiant de série');

  const lignes = await fr.evaluate(() => [...document.querySelectorAll('#journees-liste .entry-row')].map(l => l.innerText.replace(/\s+/g, ' ')));
  ok(lignes.length === 1, 'le panneau n\'affiche qu\'UNE ligne, pas huit (' + lignes.length + ')');
  ok(/chaque jeudi/.test(lignes[0]) && /8 sur 8 à venir/.test(lignes[0]), 'la ligne dit la récurrence et ce qui reste (' + lignes[0].slice(0, 110) + ')');

  /* la grille du 17 est bien reconstruite : le TP y est */
  const prevu = await fr.evaluate(() => window.__bcPrevu('2026-09-17'));
  const normal = await fr.evaluate(() => window.__bcPrevu('2026-09-10'));
  ok(prevu.rev + prevu.proj + prevu.es < normal.rev + normal.proj + normal.es, 'le jeudi de TP prévoit moins de travail qu\'un jeudi normal');

  /* supprimer la série retire les huit d'un coup */
  await fr.evaluate(() => document.querySelector('#journees-liste [data-delserie]').click());
  await page.waitForTimeout(400);
  const j2 = await local(fr, 'batcave-journees');
  ok(!j2 || !Object.keys(j2).length, 'un seul geste retire toute la série (' + Object.keys(j2 || {}).length + ' restantes)');
  await ctx.close();
}

console.log('\n== 308) La copie vierge : revenir exactement au 21, premier jour du programme ==');
{
  /* 4 octobre : le jour 1 passe au lundi 5 octobre. 12 octobre : au mardi 13. 14 octobre : au jeudi 15. 15 octobre : au vendredi 16. 16 octobre : au samedi 17. */
  /* 4 décembre : la copie se prend le matin du DÉPART (la montée, le samedi 5), plus le jour 1 du calendrier (le mercredi 2) :
     le guide et la liste « une fois » la placent samedi au réveil */
  /* 8 décembre : la montée repart le mercredi 9 -- la copie se prend le matin du mercredi 9 ; la veille est le mardi 8 */
  /* 9 décembre, 05:30 : malade, « on commence tout jeudi » -- le départ passe au jeudi 10 : la copie se prend le matin du jeudi 10,
     au réveil (05:25, avant l'Anki de 05:30) ; la veille est le mercredi 9, malade, et le panneau dit déjà quand la prendre */
  /* 11 décembre : encore malade, « si je commence demain » -- le départ passe au samedi 12 : la copie se prend le matin du
     samedi 12, au réveil ; la veille est le vendredi 11, malade */
  {
    const tot = await ouvrir('2026-12-11T10:00:00+01:00');
    const planTot = await tot.fr.evaluate(() => document.getElementById('dash-plan').innerText);
    const etatTot = await tot.fr.evaluate(() => { document.querySelector('.backup-trigger').click(); return document.getElementById('vierge-etat').textContent; });
    ok(!/Copie vierge à/.test(planTot) && /À prendre le 12 déc\. au matin/.test(etatTot), 'le vendredi 11, malade, la veille du départ, le plan ne la réclame pas encore ; le panneau dit « ' + etatTot.slice(0, 70) + ' »');
    await tot.ctx.close();
  }
  const { ctx, fr, page } = await ouvrir('2026-12-12T05:25:00+01:00');   /* 11 décembre : le départ au samedi 12, au réveil */   /* 9 décembre, 05:30 : malade, « on commence tout jeudi » -- le départ au jeudi 10, au réveil */   /* 8 décembre : le départ au mercredi 9. 4 décembre : le départ au samedi 5. 30 novembre : au mercredi 2 decembre (« decale. », reverrouille). 26 novembre : au samedi 28 (« une derniere fois », verrouille). 24 novembre : au mardi 24 (verrouille). 19 novembre : au vendredi 20. 18 novembre : au jeudi 19. 15 novembre : au lundi 16. 13 novembre : au samedi 14. 12 novembre : au vendredi 13. 11 novembre : au jeudi 12. 31 octobre : au dimanche 1er novembre. 19 octobre : au mardi 20. 21 octobre : au mercredi 21, lever 07:15, puis au jeudi 22, lever 06:45 */
  const item = await fr.evaluate(() => [...document.querySelectorAll('#dash-plan li')].map(l => l.innerText).join(' | '));
  ok(/Copie vierge à prendre/.test(item), 'le samedi 12 décembre, le départ, le plan du jour la réclame avant la première saisie');

  await fr.evaluate(() => document.querySelector('[data-plan-vierge]').click());
  await page.waitForTimeout(400);
  const v = await local(fr, 'batcave-copie-vierge');
  ok(v && v.date === '2026-12-12' && v.n > 0, 'copie prise : ' + (v && v.n) + ' entrées, état du ' + (v && v.date));
  ok(v && !v.data['batcave-copie-vierge'], 'la copie ne se contient jamais elle-même');
  const item2 = await fr.evaluate(() => [...document.querySelectorAll('#dash-plan li')].map(l => l.innerText).join(' | '));
  ok(!/Copie vierge à prendre/.test(item2), 'une fois prise, le rappel disparaît du plan');
  await ctx.close();
}

console.log('\n== 308 bis) Une copie d\'un ancien départ (la sienne, du 22 septembre) : le jour 1 la fait refaire ==');
{
  const ancienne = {'batcave-copie-vierge': {date:'2026-09-22', pris:'2026-09-22T18:46:59.448Z', n: 79, data:{'batcave-poids':[{date:'2026-09-20', valeur:64}]}}};
  const avant = await ouvrir('2026-12-11T21:00:00+01:00', ancienne);   /* 11 décembre : la veille du départ est le vendredi 11, malade */   /* 9 décembre, 05:30 : malade, « on commence tout jeudi » -- la veille du départ est le mercredi 9, malade */   /* 8 décembre : la montée repart le mercredi 9 -- la veille du départ est le mardi 8 (4 décembre : le vendredi 4 ; 30 novembre : la veille du jour 1 était le mardi 1er) */
  const etat0 = await avant.fr.evaluate(() => { document.querySelector('.backup-trigger').click(); return document.getElementById('vierge-etat').textContent; });
  ok(/prise avant le départ/.test(etat0) && /\b12 déc/.test(etat0), 'la veille, le panneau dit qu\'elle date d\'avant le départ (' + etat0.slice(0, 110) + ')');
  const plan0 = await avant.fr.evaluate(() => document.getElementById('dash-plan').innerText);
  ok(!/Copie vierge à/.test(plan0), 'et le plan de la veille n\'en parle pas encore');
  await avant.ctx.close();
  const { ctx, fr, page } = await ouvrir('2026-12-12T05:22:00+01:00', ancienne);   /* 11 décembre : le réveil du départ, le samedi 12 */   /* 8 décembre : le réveil du départ, le mercredi 9 */   /* 9 décembre, 05:30 : malade, « on commence tout jeudi » -- le réveil du départ, le jeudi 10 */
  const item = await fr.evaluate(() => [...document.querySelectorAll('#dash-plan li')].map(l => l.innerText).join(' | '));
  ok(/Copie vierge à refaire — celle du 22 sept/.test(item), 'le samedi 12 au réveil, le plan la fait refaire : ' + ((item.match(/Copie vierge[^|]*/) || [''])[0]).slice(0, 110));
  await fr.evaluate(() => document.querySelector('[data-plan-vierge]').click());
  await page.waitForTimeout(300);
  const q = await fr.evaluate(() => document.getElementById('ask-msg').textContent);
  ok(/22 sept/.test(q) && /remplacer/i.test(q), 'elle demande de remplacer l\'ancienne (' + q.slice(0, 90) + ')');
  await fr.evaluate(() => document.getElementById('ask-ok').click());
  await page.waitForTimeout(400);
  const v = await local(fr, 'batcave-copie-vierge');
  ok(v && v.date === '2026-12-12', 'la copie est celle du samedi 12 (' + (v && v.date) + ')');
  const item2 = await fr.evaluate(() => [...document.querySelectorAll('#dash-plan li')].map(l => l.innerText).join(' | '));
  ok(!/Copie vierge à/.test(item2), 'puis le rappel disparaît');
  await ctx.close();
}

console.log('\n== 309) La copie vierge survit à un nouveau départ ==');
{
  /* 8 décembre : la montée repart le mercredi 9 -- la copie du départ est celle du mercredi 9, relue le lendemain (jeudi 10) */
  /* 9 décembre, 05:30 : malade, « on commence tout jeudi » -- la copie du départ est celle du jeudi 10 (prise à 05:22), relue le
     lendemain (vendredi 11) */
  /* 11 décembre : la copie du départ est celle du samedi 12 (prise à 05:22), relue le lendemain (dimanche 13) */
  const { ctx, fr } = await ouvrir('2026-12-13T09:00:00+01:00',
    {'batcave-copie-vierge': {date:'2026-12-12', pris:'2026-12-12T04:22:00.000Z', n: 3, data:{'batcave-poids':[{date:'2026-12-12', valeur:64}]}}});   /* 30 novembre : le jour 1 au mercredi 2 decembre (26 novembre : au samedi 28 ; 24 novembre : au mardi 24) */
  const garde = await fr.evaluate(() => window.__bcReinitGarder ? window.__bcReinitGarder('batcave-copie-vierge') : null);
  ok(garde === true, '« Remettre à zéro » ne l\'efface pas — sinon elle ne protège de rien');
  const etat = await fr.evaluate(() => { document.querySelector('.backup-trigger').click(); return document.getElementById('vierge-etat').textContent; });
  ok(/\b12 déc/.test(etat) && /état du départ/.test(etat), 'le panneau reconnaît une copie prise le matin du départ (' + etat.slice(0, 80) + ')');
  const boutons = await fr.evaluate(() => ({ restaurer: !document.getElementById('vierge-restaurer').hidden,
                                             prendre: document.getElementById('vierge-prendre').textContent }));
  ok(boutons.restaurer && /Remplacer/.test(boutons.prendre), 'le retour est proposé, et reprendre une copie dit clairement qu\'on remplace');
  await ctx.close();
}

console.log('\n== 310) Les rappels d\'agenda n\'écrivent rien avant le 15 ==');
{
  /* activés le 9 : l'agenda ne doit pas se remplir de blocs d'une semaine qu'on ne suit pas */
  const av = await ouvrir('2026-09-09T09:00:00+02:00', {'batcave-gcal-ecriture': {actif:true, depuis:'2026-09-09'}}, true);
  await av.page.clock.runFor(7000);
  await av.page.waitForTimeout(700);
  const creesAvant = await av.fr.evaluate(() => window.__appels.filter(a => a.tool === 'create_event').length);
  ok(creesAvant === 0, 'aucun événement créé avant le premier jour du programme (' + creesAvant + ')');
  const statut = await av.fr.evaluate(() => { document.querySelector('.nav-btn[data-page="etudes"]').click(); return document.getElementById('gcal-statut').textContent; });
  ok(/premiers rappels le/.test(statut), 'le panneau le DIT, au lieu de laisser croire à une panne (' + statut + ')');
  await av.ctx.close();

  /* le dimanche 1er novembre, premier jour du programme (depuis le 31 octobre), ils partent */
  const ap = await ouvrir('2026-12-02T04:30:00+01:00', {'batcave-gcal-ecriture': {actif:true, depuis:'2026-09-09'}}, true);   /* 30 novembre : le jour 1 au mercredi 2 decembre. 26 novembre : le jour 1 au samedi 28. 24 novembre : le jour 1 au mardi 24. 19 novembre : le jour 1 au vendredi 20 ; 18 novembre : au jeudi 19 */
  await ap.page.clock.runFor(7000);
  await ap.page.waitForTimeout(700);
  const creesApres = await ap.fr.evaluate(() => window.__appels.filter(a => a.tool === 'create_event').length);
  ok(creesApres > 20, 'le mercredi 2 au matin, jour 1, les rappels partent (' + creesApres + ' événements)');
  await ap.ctx.close();
}

await browser.close();
console.log(errs ? '\n' + errs + ' ECHEC(S)' : '\nTOUT VERT');
process.exit(errs ? 1 : 0);
