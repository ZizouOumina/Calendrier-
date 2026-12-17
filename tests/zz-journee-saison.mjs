/* 17 novembre, sa demande : « je veux pouvoir cocher dans ma journée […] l'onglet ma journée doit tout afficher
   correctement, il ne peut pas y avoir d'erreurs ». « Ma journée » vérifiée pour chaque jour de la saison, du mercredi 2
   décembre (le jour 1, de nouveau verrouillé le 30 novembre, après « décale. ») au dimanche 6 juin, avec SES données
   (DONNEES=<sauvegarde.json>).
   A. Une seule ouverture, puis chaque jour à la suite (comme les flèches « Lendemain ») :
      - aucune erreur de page ;
      - chaque ligne a son heure (HH:MM, dans l'ordre de la journée) et un titre ; un bloc de travail a sa consigne ;
      - rien d'écrit « undefined », « NaN », « null » ;
      - les deux listes (« Tes habitudes », « La routine ») sont exactement les habitudes qui tombent ce jour-là, recalculées
        ici, à part, depuis leurs jours, leur cycle et leur ancre -- pas lues dans la Batcave.
   B. Chaque jour ouvert comme « aujourd'hui », l'horloge à 07:00 : une case par habitude du jour, toutes cochées une à
      une (« n / n »), puis la première décochée ; au rechargement, les cochées le restent et la décochée aussi.
   node zz-journee-saison.mjs [début] [fin] [A|B|AB] */
import { chromium } from 'playwright';
import fs from 'fs';
const [debut = '2026-12-02', fin = '2027-06-06', quoi = 'AB'] = process.argv.slice(2);
const URL = process.env.BC_HOST || 'http://127.0.0.1:8199/host.html';
const DONNEES = process.env.DONNEES ? JSON.parse(fs.readFileSync(process.env.DONNEES, 'utf8')) : null;
const SEJOUR = ['2000-01-01', '2000-01-01'];   /* 17 décembre, 13:55 : le séjour au Luxembourg annulé (il valait '2026-12-24', '2026-12-31') */
let echecs = 0;
const ko = m => { echecs++; console.log('  FAIL ' + m); };
const isoDe = d => d.toISOString().slice(0, 10);
const jours = []; for (let d = new Date(debut + 'T12:00:00Z'); d <= new Date(fin + 'T12:00:00Z'); d.setUTCDate(d.getUTCDate() + 1)) jours.push(isoDe(d));
const decalage = iso => (iso >= '2027-03-28' && iso < '2027-10-31') ? '+02:00' : '+01:00';
const browser = await chromium.launch();

async function ouvrir(quand){
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, timezoneId: 'Europe/Madrid', locale: 'fr-FR' });
  await ctx.addInitScript(() => { window.claude = undefined; });
  if (DONNEES) await ctx.addInitScript(x => { try { if (!sessionStorage.getItem('__seme')) { Object.keys(x).forEach(k => localStorage.setItem(k, JSON.stringify(x[k]))); sessionStorage.setItem('__seme', '1'); } } catch (e) {} }, DONNEES);
  const page = await ctx.newPage();
  const erreurs = []; page.on('pageerror', e => erreurs.push(e.message));
  await page.clock.install({ time: new Date(quand) });
  await page.goto(URL, { timeout: 30000 }).catch(() => {});
  await page.frameLocator('#f').locator('#dash-plan').waitFor({ state: 'attached', timeout: 30000 });
  const fr = page.frames().find(x => x.url().includes('batcave.html'));
  await fr.evaluate(() => { const r = document.getElementById('ritual-dismiss'); if (r) r.click(); });
  return { ctx, page, fr, erreurs };
}
const versJournee = async (fr, page) => { await fr.evaluate(() => document.querySelector('.nav-btn[data-page="journee"]').click()); await page.waitForTimeout(150); };
async function cadre(page){ return page.frames().find(x => x.url().includes('batcave.html')); }

/* la règle, recalculée ici : les jours de la semaine, puis le cycle (une semaine sur N depuis l'ancre) */
function tombe(h, iso){
  if (!h || h.archived) return false;
  const dow = new Date(iso + 'T12:00:00Z').getUTCDay();
  let js = null;
  if (Array.isArray(h.jours)){ const u = [...new Set(h.jours.filter(j => Number.isInteger(j) && j >= 0 && j <= 6))].sort(); if (u.length && u.length < 7) js = u; }
  if (js === null && Number.isInteger(h.jour) && h.jour >= 0 && h.jour <= 6) js = [h.jour];
  if (js && !js.includes(dow)) return false;
  /* 8 décembre, 23:45, « on abandonne l'apprentissage de l'espagnol, je ferai ça au S2 » : ses trois cases ne tombent pas
     du 9 décembre au 24 janvier (le S2 commence le 25) -- la règle, réécrite ici à part */
  if (['core-es-conversacion', 'core-es-formulas', 'core-es-lectura'].includes(h.id) && iso >= '2026-12-09' && iso <= '2027-01-24') return false;
  /* 9 décembre, 00:35, « je rentre au Luxembourg le 24 », « je reviens le 31 au matin » : du 25 au 30, il était chez sa
     famille -- les cases de l'appartement et « Nouvelles à la famille » ne tombaient pas (la règle, réécrite ici à part).
     17 décembre, 13:55, « J'ai annulé mon voyage au Luxembourg […] Je reste à Alicante » : plus de séjour (SEJOUR_LUX de la
     Batcave à des dates neutres, comme ici ; il valait '2026-12-24', '2026-12-31') -- ces cases tombent à leur jour. */
  if (['core-menage', 'core-draps', 'core-entretien-semaine', 'core-entretien-mois', 'core-frigo', 'core-robot-filtre', 'core-famille'].includes(h.id) && iso > SEJOUR[0] && iso < SEJOUR[1]) return false;
  /* 13 décembre, 05:25 : du 13 au 23 décembre, le ménage du dimanche va à l'étude (les journées de 10 h) -- sa case ne tombe
     pas, ni celles qui se font pendant lui (REGROUPES, plus bas : le rideau, le détartrage, le robot…) ; les draps restent.
     Celles d'un cycle reviennent à leur date suivante, sans report (la règle, réécrite ici à part) */
  if ((h.id === 'core-menage' || REGROUPES['core-menage'].includes(h.id)) && iso >= '2026-12-13' && iso <= '2026-12-23') return false;
  const n = h.cycleSemaines > 1 ? h.cycleSemaines : (h.quinzaine ? 2 : 0);
  if (n < 2) return true;
  const a = h.ancre || (h.quinzaine ? '2026-10-04' : '2026-11-28');   /* PROGRAMME_DEBUT, le jour 1 (26 novembre : le samedi 28, verrouille) */
  const cyc = d => { if (d < a) return false; const j = Math.round((Date.parse(d + 'T12:00:00Z') - Date.parse(a + 'T12:00:00Z')) / 864e5); return Math.floor(j / 7) % n === 0; };
  if (cyc(iso)) return true;
  /* 9 décembre : une tâche rare tombée pendant le séjour au Luxembourg (le frigo du samedi 26, l'entretien du mois et le
     filtre du robot du dimanche 27) revient au même jour de la semaine qui suit -- la règle, réécrite ici à part */
  const avant = new Date(Date.parse(iso + 'T12:00:00Z') - 7 * 864e5).toISOString().slice(0, 10);
  return ['core-menage', 'core-draps', 'core-entretien-semaine', 'core-entretien-mois', 'core-frigo', 'core-robot-filtre', 'core-famille'].includes(h.id) && avant > SEJOUR[0] && avant < SEJOUR[1] && cyc(avant);
}
const libelle = (h, dow) => (h.icon ? h.icon + ' ' : '') + h.label + (h.id === 'core-dhuhr' && dow === 5 ? ' · Jumu’ah' : '');
/* 17 novembre, « et la 5 » : le jour où sa case mère tombe, l'entretien se range dans le ménage du dimanche et le linge rare
   dans les draps (« avec : … », dans cet ordre) -- la règle, réécrite ici à part */
const REGROUPES = {
  /* 24 novembre : les brosses de douche en silicone, chaque dimanche, closent le menage */
  'core-menage': ['core-rideau-douche', 'core-detartrage', 'core-entretien-semaine', 'core-entretien-mois', 'core-robot-filtre',
                  'core-robot-brosse-laterale', 'core-robot-brosses', 'core-aspi-pieces', 'core-machine-filtre', 'core-brosses-silicone'],
  'core-draps': ['core-serviette-corps', 'core-matelas', 'core-oreiller', 'core-couette']
};
function regrouper(dus){
  const ids = new Set(dus.map(h => h.id)), mere = {};
  for (const m of Object.keys(REGROUPES)) if (ids.has(m)) for (const c of REGROUPES[m]) if (ids.has(c)) mere[c] = m;
  return dus.filter(h => !mere[h.id]).map(h => ({ h, avec: (REGROUPES[h.id] || []).filter(c => mere[c] === h.id).map(c => dus.find(x => x.id === c)) }));
}
const minus = l => l.charAt(0).toLowerCase() + l.slice(1);
const texte = (x, dow) => libelle(x.h, dow) + (x.avec.length ? ' avec : ' + x.avec.map(c => minus(c.label)).join(' · ') : '');

if (quoi.includes('A')){
  console.log('\n== A) chaque jour à la suite, du ' + debut + ' au ' + fin + ' ==');
  const { ctx, page, fr, erreurs } = await ouvrir(jours[0] + 'T06:00:00' + decalage(jours[0]));
  await versJournee(fr, page);
  const habs = await fr.evaluate(() => JSON.parse(localStorage.getItem('batcave-habits') || '[]'));
  const retirees = habs.filter(h => ['core-revue', 'core-marche', 'core-courses', 'core-cou-jeudi'].includes(h.id));
  if (retirees.length) ko('habitudes retirées encore là : ' + retirees.map(h => h.id).join(', '));
  let nGuide = 0, nVivant = 0, nChange = 0, nLignes = 0, nCases = 0, nMontee = 0;
  for (const iso of jours){
    const dow = new Date(iso + 'T12:00:00Z').getUTCDay();
    const r = await fr.evaluate(x => {
      window.__bcJournee.aller(x);
      const c = document.getElementById('mj-corps');
      const lignes = [...document.querySelectorAll('#mj-fil > li')].map(li => ({ t: li.dataset.t, en: !!li.dataset.en, k: (li.className.match(/mj-k-(\w+)/) || [])[1],
        titre: (li.querySelector('.mj-quoi b') || {}).textContent || '', d: !!li.querySelector('.mj-quoi p'), pas: li.querySelectorAll('.mj-pas li').length }));
      const liste = id => [...document.querySelectorAll('#' + id + ' li')].map(li => li.textContent.replace(/^✓ /, ''));
      return { lignes, texte: c ? c.innerText : '', cases: liste('mj-cases'), routine: liste('mj-routine'),
               change: !!document.querySelector('.mj-alerte:not(.calme)'), calme: !!document.querySelector('.mj-alerte.calme') };
    }, iso);
    if (r.change) nChange++; else if (r.calme) nVivant++; else nGuide++;
    nLignes += r.lignes.length;
    if (iso === '2026-12-09' || iso === '2026-12-11' || iso === '2026-12-15'){   /* 9 décembre, 05:30 : malade, « on commence tout jeudi » ; 11 décembre, 10:06 : encore malade, « si je commence demain » -- deux jours sans grille (GRILLES_DATEES : malade) : aucune ligne, et l'alerte le dit ; 15 décembre, 13:03 : « J'ai de la fièvre » -- le mardi 15 aussi */
      if (r.lignes.length !== 0 || !/Malade : ce jour-là, repos, sans grille ; rien n’est dû\./.test(r.texte)) ko(iso + ' : le jour malade, sans ligne et avec son alerte (' + r.lignes.length + ' lignes)');
    } else if (r.lignes.length < 8) ko(iso + ' : seulement ' + r.lignes.length + ' lignes');
    let avant = -1;
    r.lignes.forEach((l, i) => {
      if (!/^\d\d:\d\d$/.test(l.t || '')) ko(iso + ' ligne ' + i + ' sans heure (' + l.t + ') : ' + l.titre);
      if (!l.titre.trim()) ko(iso + ' ligne ' + i + ' sans titre (' + l.t + ')');
      const m = Number((l.t || '0:0').split(':')[0]) * 60 + Number((l.t || '0:0').split(':')[1]);
      if (!l.en && m < avant) ko(iso + ' ligne ' + i + ' hors de l\'ordre : ' + l.t + ' ' + l.titre);
      if (!l.en) avant = Math.max(avant, m);
      if (/^(etude|esp|projet)$/.test(l.k) && !l.d && !l.pas) ko(iso + ' ' + l.t + ' ' + l.titre + ' : un bloc de travail sans consigne');
    });
    if (/undefined|NaN|\bnull\b|\[object /.test(r.texte)) ko(iso + ' : texte suspect « ' + (r.texte.match(/.{0,40}(undefined|NaN|\bnull\b|\[object ).{0,40}/) || [''])[0] + ' »');
    const dus = habs.filter(h => tombe(h, iso) && !['core-revue', 'core-marche', 'core-courses', 'core-cou-jeudi'].includes(h.id));
    const g = regrouper(dus);
    const attendu = { cases: g.filter(x => !x.h.sansCase).map(x => texte(x, dow)), routine: g.filter(x => x.h.sansCase).map(x => texte(x, dow)) };
    /* 8 décembre : pendant la montée (un palier ouvert, des cases qui attendent le leur, ou une dose encore réduite), les
       deux listes ne sont PAS toutes les habitudes du jour à leur dose entière -- ce recalcul-ci ne connaît ni les paliers
       ni les doses (test130 et test131 les vérifient, date par date). Ces jours-là, seules les lignes sont contrôlées. */
    const montee = await fr.evaluate(([x, w]) => {
      const pleines = {'core-etirements': '5 min', 'core-es-lectura': '20 pages', 'core-es-formulas': 'dix formules', 'core-es-conversacion': '30 min', 'core-douche-froide': '30 à 60 s'};
      return !!(window.__bcPalier && window.__bcPalier(x)) || (window.__bcCasesAttente ? window.__bcCasesAttente(w, x).length > 0 : false)
        || (window.__bcDoseCourte ? Object.keys(pleines).some(id => { const d = window.__bcDoseCourte(id, x); return d && d !== pleines[id]; }) : false);
    }, [iso, dow]);
    if (montee) nMontee++;
    for (const cle of (montee ? [] : ['cases', 'routine'])){
      const a = [...attendu[cle]].sort().join(' | '), b = [...r[cle]].sort().join(' | ');
      if (a !== b) ko(iso + ' ' + cle + ' : attendu [' + a + '] / affiché [' + b + ']');
    }
    nCases += r.cases.length + r.routine.length;
  }
  if (erreurs.length) ko('erreurs de page : ' + erreurs.slice(0, 5).join(' · '));
  console.log('  ' + jours.length + ' jours · ' + nLignes + ' lignes · ' + nCases + ' cases · pas à pas écrit ' + nGuide + ' j, grille de la Batcave ' + nVivant + ' j, grille changée depuis l\'écriture ' + nChange + ' j · ' + nMontee + ' j de montée (cases : test130, test131)');
  await ctx.close();
}

if (quoi.includes('B')){
  console.log('\n== B) chaque jour comme « aujourd\'hui » : tout cocher, en décocher une, recharger ==');
  let n = 0;
  for (const iso of jours){
    const dow = new Date(iso + 'T12:00:00Z').getUTCDay();
    let ouvert;
    try { ouvert = await ouvrir(iso + 'T07:00:00' + decalage(iso)); } catch (e) { ko(iso + ' : ouverture impossible (' + e.message.split('\n')[0] + ')'); continue; }
    const { ctx, page, erreurs } = ouvert;
    let fr = ouvert.fr;
    try {
      await versJournee(fr, page);
      const habs = await fr.evaluate(() => JSON.parse(localStorage.getItem('batcave-habits') || '[]'));
      /* 8 décembre : pendant la montée, les cases qui attendent leur palier ne sont pas affichées -- c'est voulu (elles sont
         dites en une ligne, « elles ouvrent à leur palier »). L'attendu est donc : ce qui tombe ce jour-là, moins celles-là. */
      const attente = await fr.evaluate(([w, x]) => window.__bcCasesAttente ? window.__bcCasesAttente(w, x).map(h => h.id) : [], [dow, iso]);
      const dus = regrouper(habs.filter(h => tombe(h, iso))).map(x => x.h.id).filter(id => !attente.includes(id));
      const ids = await fr.evaluate(() => [...document.querySelectorAll('#mj-cases input[data-mj-hab], #mj-routine input[data-mj-hab]')].map(x => x.dataset.mjHab));
      if ([...ids].sort().join() !== [...dus].sort().join()) ko(iso + ' : cases [' + ids.join(', ') + '] / attendues [' + dus.join(', ') + ']');
      for (const id of ids){
        await fr.evaluate(i => { const cb = document.querySelector('input[data-mj-hab="' + i + '"]'); if (cb && !cb.checked) cb.click(); }, id);
      }
      const apres = await fr.evaluate(() => ({ coches: [...document.querySelectorAll('input[data-mj-hab]')].filter(x => x.checked).length,
        total: document.querySelectorAll('input[data-mj-hab]').length,
        comptes: ['mj-cases-compte', 'mj-routine-compte'].map(i => (document.getElementById(i) || {}).textContent || '') }));
      if (apres.coches !== ids.length) ko(iso + ' : ' + apres.coches + ' cochées sur ' + ids.length + ' après les clics');
      apres.comptes.filter(Boolean).forEach(t => { const m = t.match(/^(\d+) \/ (\d+)$/); if (!m || m[1] !== m[2]) ko(iso + ' : compte « ' + t + ' » après tout coché'); });
      const premiere = ids[0];
      if (premiere) await fr.evaluate(i => { const cb = document.querySelector('input[data-mj-hab="' + i + '"]'); if (cb && cb.checked) cb.click(); }, premiere);
      await page.reload({ timeout: 30000 }).catch(() => {});
      await page.frameLocator('#f').locator('#dash-plan').waitFor({ state: 'attached', timeout: 30000 });
      fr = await cadre(page);
      await fr.evaluate(() => { const r = document.getElementById('ritual-dismiss'); if (r) r.click(); });
      await versJournee(fr, page);
      const relu = await fr.evaluate(() => Object.fromEntries([...document.querySelectorAll('input[data-mj-hab]')].map(x => [x.dataset.mjHab, x.checked])));
      ids.forEach((id, i) => {
        if (!(id in relu)) ko(iso + ' : ' + id + ' a disparu au rechargement');
        else if (relu[id] !== (i !== 0)) ko(iso + ' : ' + id + (i === 0 ? ' décochée, revenue cochée' : ' cochée, revenue décochée') + ' au rechargement');
      });
      if (erreurs.length) ko(iso + ' : erreurs de page : ' + erreurs.slice(0, 3).join(' · '));
      n++;
      if (n % 20 === 0) console.log('  … ' + iso + ' (' + n + ' jours)');
    } catch (e) { ko(iso + ' : ' + e.message.split('\n')[0]); }
    await ctx.close();
  }
  console.log('  ' + n + ' jours ouverts comme aujourd\'hui');
}
await browser.close();
console.log(echecs ? '\n' + echecs + ' ÉCHEC(S)' : '\nTOUT VERT');
process.exit(echecs ? 1 : 0);
