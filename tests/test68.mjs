/* Lot 20 : cibles calculées depuis la grille (R21, R26), vacances et jour exclu (R1),
   habitudes acquises et revue automatique (R20), rythme modifiable (R23), rappels et
   clôture Pomodoro (R28), histoire des priorités (R4), clôture de saison (R18),
   sauvegardes chiffrées et exercice de restauration (R15), Notion (R6), neuf onglets (R11). */
import { chromium } from 'playwright';
const URL = 'http://127.0.0.1:8199/host.html';
let errs = 0;
const ok = (c,m) => { if(c) console.log('  ok  '+m); else { errs++; console.log('  FAIL '+m); } };
const browser = await chromium.launch();
async function ouvrir(quand, extra){
  const ctx = await browser.newContext({ viewport:{width:1440,height:900}, timezoneId:'Europe/Madrid', locale:'fr-FR' });
  /* 16 novembre : la routine (lit, linge, balai, courses…) est sans case chez lui. Ce test garde la mécanique des cartes
     d'habitude, qui vaut pour toute case remise (« Remettre la case ») : la routine reste en cases ici (drapeau posé). */
  await ctx.addInitScript(() => { window.claude = undefined; try{ localStorage.setItem('batcave-sans-case-v1', 'true'); }catch(e){} });
  if(extra) await ctx.addInitScript(x => { Object.keys(x).forEach(k => localStorage.setItem(k, JSON.stringify(x[k]))); }, extra);
  const page = await ctx.newPage();
  page.on('pageerror', e => { errs++; console.log('  PAGEERROR: ' + e.message); });
  await page.clock.install({ time: new Date(quand) });
  await page.goto(URL, {timeout:20000}).catch(() => {});
  await page.frameLocator('#f').locator('#dash-plan').waitFor({ state:'attached', timeout:15000 });
  const fr = page.frames().find(x => x.url().includes('batcave.html'));
  await fr.evaluate(() => { const r = document.getElementById('ritual-dismiss'); if(r && !document.getElementById('opening-ritual-overlay').hidden) r.click(); });
  await page.waitForTimeout(350);
  return { ctx, page, fr };
}
const local = (fr, k) => fr.evaluate(x => JSON.parse((window.__bcLire || ((k) => localStorage.getItem(k)))(x) || 'null'), k);

console.log('\n== 264) Les cibles sortent de la grille, phase par phase ==');
{
  const { ctx, fr } = await ouvrir('2026-09-15T09:00:00+02:00');
  const p = await fr.evaluate(() => ({
    s14: window.__bcPrevu('2026-09-14'), s16nov: window.__bcPrevu('2026-12-07'), s19oct: window.__bcPrevu('2027-01-04'), s1dec: window.__bcPrevu('2027-01-05')
  }));
  /* Le 14/09 et le 19/10 sont des lundis (4 blocs de projet : 11:20, 13:00, 14:00, 15:00),
     le 01/12 un mardi (5 blocs : 11:20, 13:00, 14:00, 19:00, 20:30). Pauses deduites. */
  ok(p.s14.proj === 0 && p.s14.es === 211, 'phase 1 : aucun projet perso prévu, 211 min d\'espagnol (' + JSON.stringify(p.s14) + ')');
  /* 25 septembre : les projets n'ont plus de minuteur, donc plus rien de PREVU pour eux. */
  /* 7 novembre : le mois d'espagnol repris court du 9 novembre au 8 decembre -- le lundi 16 en fait
     partie ; l'apres-phase se lit le lundi 14 et le mardi 15 decembre.
     18 novembre : jour 1 au jeudi 19, le mois va jusqu'au vendredi 18 decembre -- dans le mois, le lundi 23 novembre ;
     apres, le lundi 21 et le mardi 22 decembre (la veille des vacances).
     24 novembre : jour 1 au mardi 24, le mois va jusqu'au mercredi 23 decembre -- dans le mois, le lundi 30 novembre ;
     apres, le lundi 28 et le mardi 29 decembre.
     26 novembre : jour 1 au samedi 28, le mois va jusqu'au dimanche 27 decembre -- les memes jours tiennent : le lundi 30
     novembre est dans le mois, le lundi 28 decembre est le premier jour d'apres.
     30 novembre : jour 1 au mercredi 2 decembre, le mois va jusqu'au vendredi 1er janvier -- dans le mois, le lundi 7 decembre
     (le lundi 30 novembre est avant lui) ; apres, le lundi 4 et le mardi 5 janvier (encore les vacances, comme les 28 et 29). */
  ok(p.s16nov.es === 156 && p.s16nov.proj === 0, 'le lundi 7 déc., dans le mois repris : 156 min d\'espagnol prévues (' + JSON.stringify(p.s16nov) + ')');
  ok(p.s19oct.proj === 0 && p.s19oct.es === 0, 'le lundi 4 janv., après le mois repris : plus d\'espagnol, et les projets ne sont plus prévus (sans minuteur) (' + JSON.stringify(p.s19oct) + ')');
  ok(p.s1dec.proj === 0 && p.s1dec.es === 0, 'le mardi 5 janv. : même grille, rien de prévu en projets (' + JSON.stringify(p.s1dec) + ')');
  const o = await fr.evaluate(() => { const l = {}; window.__bcObjectifs().forEach(x => l[x.id] = {c:x.cible, a:x.auto}); return l; });
  /* Septembre ne compte qu'à partir du 14, et cette part du mois est entièrement en
     phase 1 : aucun bloc Projets perso, donc cible zéro. Octobre en a un peu (la phase 2
     commence le 19), décembre beaucoup plus (phase 3). */
  ok(o['M2026-09:projets_h'] === undefined && o['M2026-10:projets_h'] === undefined && o['M2026-12:projets_h'] === undefined, 'plus aucune cible « Projets perso » : sans minuteur depuis le 25 septembre');
  /* Les cibles de TRIMESTRE ont disparu avec le passage a un seul palier : c'est sur le
     mois que le drapeau « auto » doit desormais se verifier. */
  ok(o['T1:espagnol_h'] === undefined, 'plus aucune cible de trimestre');
  ok(o['M2026-09:espagnol_h'].a === true && o['M2026-09:revision_h'].a === true, 'ces cibles sont marquées « auto » : elles suivront tout changement de grille');
  await ctx.close();
}

console.log('\n== 265) Un jour de TP et les partiels ne créent aucun retard ==');
{
  /* Depuis le 26 septembre le programme part du lundi 28 : la semaine testee est donc celle
     du 28 septembre au 4 octobre, TP le jeudi 1er (la semaine du 21 ne prevoit plus rien).
     4 octobre : le jour 1 passe au lundi 5 -- la semaine testee est celle du 5 au 11, TP le
     jeudi 8.
     12 octobre : le jour 1 passe au mardi 13 -- la semaine testee est celle du 19 au 25 (la
     premiere entiere), TP le jeudi 22.
     31 octobre : le jour 1 passe au dimanche 1er novembre -- la semaine testee est celle du 2 au 8, TP le jeudi 5.
     11 novembre : jour 1 au jeudi 12 -- la semaine testee est celle du 16 au 22, TP le jeudi 19. */
  /* 18 novembre : jour 1 au jeudi 19 -- la semaine testee est celle du 23 au 29, la premiere entiere, TP le jeudi 26 */
  /* 26 novembre : jour 1 au samedi 28 -- la semaine du 23 n'a plus que son week-end dans le programme (un TP le jeudi 26 n'y changeait
     plus rien : 10 h avec comme sans) ; la premiere entiere est celle du 30 novembre au 6 decembre, TP le jeudi 3. Le rattrapage y
     compte « Projets perso 3 » en revision : le jour du TP se compare donc aussi au meme jeudi sans TP, pas seulement au seuil.
     30 novembre : jour 1 au mercredi 2 -- la semaine du 30 novembre garde ses cinq jours de programme (du mercredi 2 au dimanche
     6), le jeudi 3 et son TP compris : rien ne change ici.
     4 decembre : la montee par paliers repart le samedi 5 -- le jeudi 3 ne doit plus rien (un TP n'y change rien : 4 h avec
     comme sans). La semaine testee est la premiere a la grille entiere, celle du 14 au 20 decembre, TP le jeudi 17. */
  const TP = {'batcave-journees': {'2026-12-17': {type:'tp', label:'Anatomía I', debut:'11:00', fin:'13:00', trajet:30}}};
  const { ctx, fr } = await ouvrir('2026-09-15T09:00:00+02:00');
  const sans = await fr.evaluate(() => window.__bcCibleGrille('revision_h', '2026-12-14', '2026-12-20'));
  const prevuSans = await fr.evaluate(() => window.__bcPrevu('2026-12-17'));
  await ctx.close();
  const b = await ouvrir('2026-09-15T09:00:00+02:00', TP);
  const avec = await b.fr.evaluate(() => window.__bcCibleGrille('revision_h', '2026-12-14', '2026-12-20'));
  ok(avec < sans, 'la semaine du TP demande moins de révision : ' + avec + ' h au lieu de ' + sans + ' h');
  const prevuTP = await b.fr.evaluate(() => window.__bcPrevu('2026-12-17'));
  /* 13 décembre, 05:15 : du 13 décembre au 20 janvier, l'étude intensive rend à l'étude la salle, les projets et la soirée
     (jusqu'à 10 h) -- le jeudi 17 prévoit 445 min sans TP, 327 avec : toujours moins, mais plus sous 265 */
  ok(prevuTP.rev < 360 && prevuTP.rev < prevuSans.rev, 'le jour du TP, la grille prévoit moins de révision (' + prevuTP.rev + ' min, contre ' + prevuSans.rev + ' le même jeudi sans TP)');
  await b.ctx.close();
  /* Partiels : depuis le 23 septembre, un jour de partiels est un jour SANS COURS. La cible
     ne tombe donc plus a zero cote projets ; elle suit la grille liberee -- la plage du
     cours rendue a la revision et aux projets. Ce qu'on verifie ici reste la meme idee :
     la cible sort de la grille REELLE du jour, jamais de celle d'un jour de cours, sinon
     les heures de cours absentes deviendraient un faux retard. Reference : le meme
     vendredi, sans examen saisi, avec cours. */
  const c = await ouvrir('2027-01-15T09:00:00+01:00', {'batcave-examens': {'Anatomía I':'2027-01-20'}});
  const pj = await c.fr.evaluate(() => ({ p: window.__bcPrevu('2027-01-15'), sans: window.__bcSansCours('2027-01-15') }));
  await c.ctx.close();
  const d = await ouvrir('2027-01-15T09:00:00+01:00');
  const normal = await d.fr.evaluate(() => window.__bcPrevu('2027-01-15'));
  await d.ctx.close();
  ok(pj.sans === true, 'le 15 janvier, en partiels, est un jour sans cours');
  ok(pj.p.rev > normal.rev && pj.p.proj === 0 && normal.proj === 0,
     'la cible suit la grille libérée : plus de révision qu\'un vendredi de cours, et les projets n\'ont plus de cible (' + JSON.stringify(pj.p) + ' contre ' + JSON.stringify(normal) + ')');
}

console.log('\n== 266) Vacances et « aujourd\'hui ne compte pas » ==');
{
  const { ctx, page, fr } = await ouvrir('2026-12-24T10:00:00+01:00', {'batcave-vacances': [{id:'v1', debut:'2026-12-20', fin:'2026-12-31', label:'Noël'}]});
  /* 8 décembre au soir : le jeudi 24 est le jour du départ au Luxembourg, il a sa propre grille -- la plage de cours
     libérée par les vacances se lit la veille, le mercredi 23. */
  const g = await fr.evaluate(() => window.__bcGrille('weekday', '2026-12-23').map(b => b[0] + ' ' + b[1]));
  /* Depuis le 19 septembre, des vacances sont une JOURNÉE SANS COURS, exactement : la plage
     de cours se libère, le reste de la journée de travail tient. Deux façons différentes de ne
     pas avoir cours pour un seul geste, ça n'avait pas lieu d'être. Une vraie coupure se
     déclare jour par jour avec « Aujourd'hui ne compte pas », qui sort le jour des moyennes. */
  ok(!g.some(x => /15:30 Cours/.test(x)) && g.some(x => /Lire/.test(x)) && g.some(x => /Réexpliquer/.test(x)),
     'pendant les vacances, la plage de cours se libère : Lire et Réexpliquer prennent sa place');
  /* 15 décembre, 14:20 (« je veux pas de boutique jusque apres les exmanes ») : jusqu'au dernier examen, plus de bloc de
     projet -- la journée de travail tient en étude : le « Lire » prend 15:00 → 18:00, à la place des deux blocs de la boutique */
  ok(g.some(x => /Anki 1/.test(x)) && g.includes('15:00 Lire') && !g.some(x => /Projets perso|Temps libre/.test(x)),
     'et le reste de la journée de travail tient — ce n\'est pas du temps libre');
  const prevu = await fr.evaluate(() => window.__bcPrevu('2026-12-24'));
  ok(prevu.rev > 0 && prevu.proj === 0, 'la grille prévoit donc bien de la révision (les projets, eux, n\'ont plus de cible) : ' + JSON.stringify(prevu));
  const lab = await fr.evaluate(() => document.getElementById('cal-schedule-label').textContent);
  ok(/Vacances · Noël/.test(lab), 'l\'emploi du temps le dit : ' + lab);
  await fr.evaluate(() => { document.querySelector('.nav-btn[data-page="calendrier"]').click(); document.getElementById('vac-exclu').click(); });
  await page.waitForTimeout(300);
  ok((await local(fr, 'batcave-jours-exclus') || []).indexOf('2026-12-24') > -1, '« Aujourd\'hui ne compte pas » : la journée est enregistrée comme exclue');
  const ex = await fr.evaluate(() => ({ prevu: window.__bcPrevu('2026-12-24'), exclu: window.__bcJourExclu('2026-12-24'), libelle: document.getElementById('cal-schedule-label').textContent }));
  ok(ex.exclu && /ne compte pas/.test(ex.libelle), 'la journée est marquée dans l\'emploi du temps : ' + ex.libelle.slice(-30));
  await ctx.close();
}

console.log('\n== 267) Plus d\'habitude « acquise » : rien ne se coche tout seul, la clôture ne coche rien (17 novembre) ==');
{
  const log = {}; const j = [];
  for(let i = 1; i <= 60; i++){ const d = new Date(Date.UTC(2026,10,30) - i*86400000); j.push(d.toISOString().slice(0,10)); }
  log['core-lit'] = j.slice();                 /* 60 jours d'affilée : avant le 17 novembre, elle devenait « acquise » et se cochait seule */
  const { ctx, page, fr } = await ouvrir('2026-11-30T20:40:00+01:00', {'batcave-habitlog': log});
  const a = await fr.evaluate(() => { window.__bcJournee.rendre(); const cb = document.querySelector('input[data-mj-hab="core-lit"]');
    return { la: !!cb, cochee: cb ? cb.checked : null, journal: (JSON.parse((window.__bcLire || ((k) => localStorage.getItem(k)))('batcave-habitlog') || '{}')['core-lit'] || []).indexOf('2026-11-30') > -1 }; });
  ok(a.la && a.cochee === false && !a.journal, '« Lit fait », tenue 60 jours, reste une case à cocher aujourd\'hui : rien ne la coche toute seule');
  await fr.evaluate(() => { document.querySelector('.nav-btn[data-page="dashboard"]').click(); window.__bcOuvrirCloture ? window.__bcOuvrirCloture() : document.getElementById('bc-cloture').click(); });
  await page.waitForTimeout(300);
  const ouverte = await fr.evaluate(() => !document.getElementById('cloture-overlay').hidden);
  if(ouverte){
    const avant = JSON.stringify(await local(fr, 'batcave-habitlog'));
    await fr.evaluate(() => document.getElementById('cloture-valider').click());
    await page.waitForTimeout(300);
    const apres = await local(fr, 'batcave-habitlog');
    ok(JSON.stringify(apres) === avant && !(apres['core-revue'] || []).length, 'clôturer la journée ne coche rien (la revue de la veille est retirée)');
  } else ok(false, 'la clôture ne s\'est pas ouverte');
  await ctx.close();
}

console.log('\n== 268) Le rythme des cases se lit, il ne se règle plus dans la Batcave (17 novembre : l\'onglet Habitudes est retiré) ==');
{
  const { ctx, fr } = await ouvrir('2026-09-15T09:00:00+02:00');
  const r = await fr.evaluate(() => ({ jours: window.__bcHabitJours({jours:[5,1,3,1]}), reglage: document.querySelectorAll('[data-hab-rythme]').length, ajout: !!document.getElementById('hab-add') }));
  ok(JSON.stringify(r.jours) === '[1,3,5]', 'habitJours lit toujours les jours d\'une case : ' + JSON.stringify(r.jours));
  ok(r.reglage === 0 && !r.ajout, 'plus de réglage de rythme ni d\'ajout de case dans la Batcave : il me le demande');
  await ctx.close();
}

console.log('\n== 269) Pomodoro : le rappel dit quoi lancer, la clôture compte les blocs ==');
{
  const { ctx, page, fr } = await ouvrir('2026-09-15T20:35:00+02:00');
  const r = await fr.evaluate(() => window.__bcRappels('2026-09-15').filter(b => /Anki 1|Question ouverte ou autre/.test(b.titre)).map(b => ({t:b.titre, d:b.description})));
  ok(r.length >= 2 && r.every(x => /^Lance le Pomodoro « /.test(x.d)), 'chaque bloc de travail dit « Lance le Pomodoro « … » » : ' + (r[0] && r[0].d.slice(0, 45)));
  const coucher = await fr.evaluate(() => window.__bcRappels('2026-09-15').filter(b => /Coucher/.test(b.titre))[0]);
  ok(!/Lance le Pomodoro/.test(coucher.description), 'le coucher, lui, ne réclame pas de Pomodoro');
  const bp = await fr.evaluate(() => window.__bcSansPomodoro());
  ok(bp.total > 0 && bp.sans === bp.total, 'aucun Pomodoro aujourd\'hui : ' + bp.sans + ' blocs sur ' + bp.total + ' sans minuteur');
  await fr.evaluate(() => document.getElementById('bc-cloture').click());
  await page.waitForTimeout(300);
  const txt = await fr.evaluate(() => document.getElementById('cl-pomodoro').textContent);
  ok(/blocs? sur \d+ sans Pomodoro/.test(txt), 'la clôture le dit : ' + txt.slice(0, 70));
  await fr.evaluate(() => document.getElementById('cloture-valider').click());
  await page.waitForTimeout(300);
  const jr = await local(fr, 'batcave-journal-2026-09-15');
  ok(jr && jr.sansPomodoro === bp.sans, 'le journal du jour garde le compte (' + (jr && jr.sansPomodoro) + ')');
  await ctx.close();
}

console.log('\n== 270) Une priorité qui revient trois semaines change de ton ==');
{
  const hist = {'Sommeil': {premiere:'2026-08-31', semaines:['2026-08-31','2026-09-07','2026-09-14'], action:'Coucher plus tôt'}};
  const { ctx, fr } = await ouvrir('2026-09-15T09:00:00+02:00', {'batcave-insights-hist': hist});
  const t = await fr.evaluate(() => window.__bcTonPriorite('Sommeil'));
  ok(t.n === 3 && t.niveau === 'insistant' && /3ᵉ semaine/.test(t.prefixe), 'troisième retour : ton insistant (' + t.prefixe + ')');
  const t1 = await fr.evaluate(() => window.__bcTonPriorite('Jamais vue'));
  ok(t1.n === 0 && t1.prefixe === '', 'une priorité neuve reste neutre');
  await ctx.close();
}

console.log('\n== 271) Clôture de saison : nouvel horizon sans rien ressaisir ==');
{
  /* 15 novembre : la saison va du 16 novembre au 6 juin -- J-2, c'est le vendredi 4 juin */
  const { ctx, page, fr } = await ouvrir('2027-06-04T09:00:00+02:00', {'batcave-goals': {poids:68, coran:150, duaas:90}});
  await fr.evaluate(() => document.querySelector('.nav-btn[data-page="objectifs"]').click());
  await page.waitForTimeout(250);
  ok(await fr.evaluate(() => !document.getElementById('saison-cloturer').hidden), 'à J-2, le bouton « Clôturer la saison » apparaît');
  await fr.evaluate(() => window.__bcCloturerSaison());
  await page.waitForTimeout(500);
  const h = await local(fr, 'batcave-horizon'), sa = await local(fr, 'batcave-saisons'), dep = await local(fr, 'batcave-goals-depart');
  ok(h.debut === '2027-06-06' && h.fin === '2027-12-06', 'le nouvel horizon va du 6 juin au 6 décembre (' + h.debut + ' → ' + h.fin + ')');
  ok(sa.length === 1 && sa[0].goals.length === 3, 'la saison précédente est archivée avec ses trois cartes');
  ok(Number(dep.poids) === 68, 'le poids repart de 68 kg, la valeur atteinte');
  const t = await fr.evaluate(() => ({ tri: window.__bcTrimestres().length, mois: window.__bcMois().length,
                                       objs: window.__bcObjectifs().filter(o => o.pid === 'M2027-07').length }));
  ok(t.tri >= 5 && t.mois >= 13, 'les trimestres et les mois de la nouvelle saison existent (' + t.tri + ' trimestres, ' + t.mois + ' mois)');
  ok(t.objs > 0, 'les objectifs de juillet 2027 sont semés tout seuls (' + t.objs + ')');
  await ctx.close();
}

console.log('\n== 272) Sauvegarde chiffrée et exercice de restauration ==');
{
  const { ctx, page, fr } = await ouvrir('2026-09-15T09:00:00+02:00');
  const r = await fr.evaluate(async () => {
    const clair = JSON.stringify({'batcave-test': 42});
    const chiffre = await window.__bcChiffrer(clair, 'gotham');
    const env = JSON.parse(chiffre);
    let ouvert = null, refus = false;
    try{ ouvert = await window.__bcDechiffrer(env, 'gotham'); }catch(e){}
    try{ await window.__bcDechiffrer(env, 'mauvaise'); }catch(e){ refus = true; }
    return {env: env, ouvert: ouvert, refus: refus, brut: chiffre.indexOf('batcave-test') };
  });
  ok(r.env.batcaveChiffre === 1 && r.brut === -1, 'le contenu chiffré ne laisse rien lire en clair');
  ok(r.ouvert && r.ouvert['batcave-test'] === 42, 'la bonne phrase de passe le rouvre à l\'identique');
  ok(r.refus, 'une mauvaise phrase est refusée');
  ok(await fr.evaluate(() => window.__bcExercice()), 'jamais fait : l\'exercice de restauration est dû');
  const plan = await fr.evaluate(() => document.getElementById('dash-plan').innerText);
  ok(/Exercice de restauration/.test(plan), 'il remonte dans le plan du jour');
  await fr.evaluate(() => { document.querySelector('.backup-trigger').click(); document.getElementById('drill-fait').click(); });
  await page.waitForTimeout(250);
  ok(await local(fr, 'batcave-last-restore-drill') === '2026-09-15', 'l\'exercice est noté à la date du jour');
  ok(!(await fr.evaluate(() => window.__bcExercice())), 'il n\'est plus dû');
  await ctx.close();
}

console.log('\n== 273) Notion : les cours pas faits remontent ==');
{
  const { ctx, page, fr } = await ouvrir('2026-09-15T09:00:00+02:00');
  const r = await fr.evaluate(() => {
    const faux = {results:[
      {'':'PAS FAIT ', 'Fiché':'__NO__', 'Compris':'__NO__', 'Cartes Anki':'__NO__', 'Cours':'Structure du génome', url:'https://n/1'},
      {'':'PAS FAIT ', 'Fiché':'__NO__', 'Compris':'__NO__', 'Cartes Anki':'__NO__', 'Cours':'Mutabilité', url:'https://n/2'},
      {'':'FAIT', 'Fiché':'__YES__', 'Compris':'__YES__', 'Cartes Anki':'__YES__', 'Cours':'Analyse des gènes', url:'https://n/3'}
    ]};
    window.__bcNotion('Anatomía I', faux);
    window.__bcNotion('Psicología', {results:[{'':'FAIT', 'Fiché':'__YES__', 'Cours':'Introduction', url:'https://n/4'}]});
    return {retards: window.__bcNotionRetards(), pasFait: window.__bcCoursPasFait({'':'PAS FAIT ', 'Cours':'x'}), fait: window.__bcCoursPasFait({'':'FAIT', 'Cours':'x'})};
  });
  ok(r.pasFait === true && r.fait === false, 'un cours « PAS FAIT » est reconnu, un cours fait aussi');
  ok(r.retards.length === 1 && r.retards[0].matiere === 'Anatomía I' && r.retards[0].n === 2, 'Anatomía I : 2 cours pas faits sur 3 (' + JSON.stringify(r.retards.map(x => x.matiere + ':' + x.n)) + ')');
  const vue = await fr.evaluate(() => { document.querySelector('.nav-btn[data-page="etudes"]').click(); const p = document.getElementById('notion-panel'); return {visible: !p.hidden, txt: p.innerText.replace(/\s+/g, ' ')}; });
  ok(vue.visible && /Anatomía I — 2 cours pas faits sur 3/.test(vue.txt), 'le panneau Études le montre : ' + vue.txt.slice(60, 130));
  const plan = await fr.evaluate(() => { document.querySelector('.nav-btn[data-page="dashboard"]').click(); return document.getElementById('dash-plan').innerText; });
  ok(/Anatomía I — 2 cours pas faits dans Notion/.test(plan), 'et le plan du jour le remonte');
  ok((await local(fr, 'batcave-notion-cache'))['Anatomía I'].pasFait.length === 2, 'le cache garde la liste, même sans connecteur');
  await ctx.close();
}

console.log('\n== 274) Dix onglets, et rien de perdu ==');
{
  const { ctx, page, fr } = await ouvrir('2026-09-15T09:00:00+02:00');
  const nav = await fr.evaluate(() => [...document.querySelectorAll('.nav-btn[data-page]')].filter(b => !b.hidden).map(b => b.dataset.page));
  /* Neuf onglets depuis le regroupement du 19 septembre : quatre pages sont devenues des
     sous-onglets — Coran sous Habitudes, Meal prep et Courses sous Table, Objectifs sous
     Semaine. Leurs boutons restent dans le DOM, cachés, donc tout ce qui les visait par
     leur nom continue de fonctionner. Dix depuis le 14 novembre : « Ma journée », après le
     tableau de bord, sa demande (« tout est centralisé, au jour le jour »). */
  ok(nav.length === 10, 'dix onglets visibles : ' + nav.join(' '));
  ok(nav.indexOf('business') < 0, 'Business reste caché tant qu\'aucune boutique n\'est branchée');
  const sem = await fr.evaluate(() => { document.querySelector('.nav-btn[data-page="bilan"]').click();
    return {actives: [...document.querySelectorAll('.page.active')].map(p => p.dataset.page),
            revue: !!document.querySelector('.page[data-page="bilan"] #revue-panel'),
            journal: !!document.querySelector('.page[data-page="bilan"] #journal-hist-panel')}; });
  ok(sem.actives.join(' ') === 'bilan insights', '« Semaine » ouvre le bilan ET les insights');
  ok(sem.revue && sem.journal, 'la revue de la semaine et l\'historique du journal y sont rangés');
  const corps = await fr.evaluate(() => { document.querySelector('.nav-btn[data-page="addictions"]').click(); return [...document.querySelectorAll('.page.active')].map(p => p.dataset.page); });
  ok(corps.join(' ') === 'addictions vie', '« Corps » ouvre Dépendances et Santé');
  const etudes = await fr.evaluate(() => { document.querySelector('.nav-btn[data-page="etudes"]').click(); return [...document.querySelectorAll('.page.active')].map(p => p.dataset.page); });
  ok(etudes.join(' ') === 'etudes agenda', '« Études » ouvre Études et l\'agenda du travail');
  const dash = await fr.evaluate(() => { document.querySelector('.nav-btn[data-page="dashboard"]').click(); return [...document.querySelectorAll('.page.active')].map(p => p.dataset.page); });
  ok(dash.join(' ') === 'dashboard taches', 'le tableau de bord porte les tâches');
  /* le journal a rejoint la clôture */
  await fr.evaluate(() => document.getElementById('bc-cloture').click());
  await page.waitForTimeout(250);
  const cl = await fr.evaluate(() => ({ coran: !!document.getElementById('cl-coran'), duaa: !!document.getElementById('cl-duaa'),
                                        comp: document.querySelectorAll('#cl-complements .chip').length }));
  ok(cl.coran && cl.duaa && cl.comp > 0, 'page de Coran, duaa et compléments sont passés dans la clôture (' + cl.comp + ' compléments)');
  await fr.evaluate(() => { document.getElementById('cl-coran').value = '42'; document.getElementById('cl-duaa').value = 'duaa du voyage';
                            document.querySelector('#cl-complements .chip').click(); document.getElementById('cloture-valider').click(); });
  await page.waitForTimeout(300);
  const jr = await local(fr, 'batcave-journal-2026-09-15');
  ok(jr && jr.coran === '42' && /voyage/.test(jr.duaa) && jr.complements.length === 1, 'la clôture les enregistre dans le journal du jour');
  await ctx.close();
}

await browser.close();
console.log(errs ? '\nFAILS: ' + errs : '\nTOUT OK (test68)');
process.exit(errs ? 1 : 0);
