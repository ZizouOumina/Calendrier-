/* Lot 21 : Anki lu par AnkiConnect (et saisi le dimanche), répartition de la révision entre
   les matières d'une session de partiels, test du mois. Le « sport allégé » et le « sommeil
   +30 min » des partiels ont disparu le 23 septembre : une journée de partiels est une
   journée sans cours, et le bloc 276 vérifie désormais que rien d'autre ne bouge. */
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
  await page.waitForTimeout(350);
  return { ctx, page, fr };
}
const local = (fr, k) => fr.evaluate(x => JSON.parse((window.__bcLire || ((k) => localStorage.getItem(k)))(x) || 'null'), k);
/* deux examens à trois jours d'écart : une session, deux matières à répartir */
const EX = {'batcave-examens': {'Anatomía I':'2027-01-20', 'Bioquímica':'2027-01-23'}};

console.log('\n== 275) Partiels : la révision se répartit entre les matières ==');
{
  const heures = { 'batcave-revision': [
    {id:'r1', date:'2027-01-10', duree:600, matieres:{'Anatomía I':600}},
    {id:'r2', date:'2027-01-11', duree:300, matieres:{'Anatomía I':300}}
  ]};
  const { ctx, fr } = await ouvrir('2027-01-15T09:00:00+01:00', Object.assign({}, EX, heures));
  const b = await fr.evaluate(() => window.__bcBesoins('2027-01-15').map(x => ({m:x.m, h:x.heures, j:x.jours})));
  ok(b.length === 2, 'les deux matières de la session sont vues : ' + b.map(x => x.m).join(', '));
  ok(b[0].m === 'Bioquímica', 'Bioquímica passe devant : 0 h faites contre 15 h en anatomie (' + JSON.stringify(b) + ')');
  /* Les « blocs ciblés » qui recevaient chacun une matière ont disparu avec la grille de
     partiels. Le calcul du besoin, lui, sert toujours : c'est lui qui choisit la matière que
     le lanceur de Pomodoro propose sur un bloc de révision. */
  const m = await fr.evaluate(() => [window.__bcMatiereBloc('2027-01-15'), window.__bcBesoins('2027-01-21').map(x => x.m)]);
  ok(m[0] && m[0].m === 'Bioquímica', 'le lanceur propose la matière au plus fort besoin : ' + (m[0] && m[0].m));
  ok(m[1].length === 1 && m[1][0] === 'Bioquímica', 'le 21, Anatomía passée : il ne reste que Bioquímica (' + m[1].join(', ') + ')');
  const g = await fr.evaluate(() => window.__bcGrille('friday', '2027-01-15').map(x => x[1]));
  ok(!g.some(x => /ciblée|Fiches de synthèse/.test(x)), 'aucun bloc « ciblé » dans la grille du jour');
  await ctx.close();
}

console.log('\n== 276) Partiels : le sport et le sommeil ne bougent pas ==');
{
  /* « pendant les partiels les séances restent les mêmes. mes journées ne changent pas.
     juste je n'ai pas cours. » Plus de mardi ni de samedi off, plus de bonus de sommeil :
     la cible suit la grille sans cours (coucher 21:00 la veille), et rien d'autre. */
  const { ctx, fr } = await ouvrir('2027-01-15T09:00:00+01:00', EX);
  const sport = await fr.evaluate(() => ({
    lun: window.__bcTypeSport('2027-01-18'), mar: window.__bcTypeSport('2027-01-19'),
    jeu: window.__bcTypeSport('2027-01-21'), sam: window.__bcTypeSport('2027-01-16'),
    horsMar: window.__bcTypeSport('2026-12-08'), horsSam: window.__bcTypeSport('2026-12-12'), sam23: window.__bcTypeSport('2027-01-23')
  }));
  /* 13 décembre, 05:15 (« minimum 10h par jour ») : du 13 décembre au 20 janvier, la salle est en pause (ETUDE_INTENSIVE) --
     partiels ou pas, le lundi 18, le mardi 19 et le samedi 16 sont off. Après elle, encore en partiels (jusqu'au samedi 23),
     le jeudi 21 et le samedi 23 retrouvent leur séance : les partiels, eux, ne la touchent pas. */
  ok(sport.lun === 'Off' && sport.mar === 'Off' && sport.sam === 'Off', 'jusqu\'au 20 janvier, la salle est en pause, partiels compris (' + [sport.lun, sport.mar, sport.sam].join(' · ') + ')');
  ok(sport.jeu === 'Haut lourd', 'le jeudi 21, après la pause, garde sa séance en partiels (lourd le jeudi depuis le régime combat) (' + sport.jeu + ')');
  /* 8 décembre, 22:50 : les jambes aux machines le mardi, le haut du corps le samedi (« 3 fois le haut du corps par semaine ») */
  ok(sport.horsMar === 'Jambes · machines', 'le mardi est Jambes · machines (' + sport.horsMar + ')');
  ok(sport.sam23 === sport.horsSam && sport.sam23 === 'Haut · bras-épaules', 'le samedi 23, en partiels, garde sa séance -- le haut du corps, bras et épaules (' + sport.sam23 + ')');
  const som = await fr.evaluate(() => ({ cible: window.__bcSommeilCible('2027-01-15'), coucher: window.__bcCoucher(window.__bcCle(4), '2027-01-14'), lever: window.__bcLever(window.__bcCle(5), '2027-01-15') }));
  const [hc, mc] = som.coucher.split(':').map(Number), [hl, ml] = som.lever.split(':').map(Number);
  const attendu = (24 * 60 - (hc * 60 + mc) + hl * 60 + ml) / 60;
  ok(som.coucher === '21:35', 'la veille, jour sans cours, on se couche à 21:35 — la même heure tous les jours au régime combat (' + som.coucher + ')');
  ok(Math.abs(som.cible - attendu) < 0.01, 'la cible de sommeil est celle de la grille, sans bonus (' + som.cible.toFixed(2) + ' h = ' + som.coucher + ' → ' + som.lever + ')');
  const prevu = await fr.evaluate(() => window.__bcPrevu('2027-01-21'));
  ok(prevu.sport === 1, 'un jeudi de partiels, après la pause, compte toujours sa séance prévue (' + prevu.sport + ')');
  await ctx.close();
}

console.log('\n== 277) Anki : panneau, cache, plan du jour ==');
{
  const cache = {'batcave-anki': {maj: new Date('2026-09-15T07:00:00+02:00').toISOString(), source:'ankiconnect',
    paquets: {'Dentaire': {dus: 240, nouvelles: 50, sangsues: 6}, 'Español': {dus: 30, nouvelles: 20, sangsues: 1}, 'Business': {dus: 0, nouvelles: 0, sangsues: 0}},
    revues: 12, sangsues: 7}};
  const { ctx, page, fr } = await ouvrir('2026-09-15T09:00:00+02:00', cache);
  const p = await fr.evaluate(() => { document.querySelector('.nav-btn[data-page="etudes"]').click(); const el = document.getElementById('anki-panel'); return {visible: !el.hidden, txt: el.innerText.replace(/\s+/g, ' ')}; });
  /* « à revoir » depuis le lot 23 : c'est le mot d'Anki lui-même, colonne de l'écran d'accueil */
  /* 16 novembre, sa décision : Anki compte tout seul -- le panneau des études ne se montre plus */
  ok(!p.visible, 'le panneau Anki des études ne se montre plus');
  const plan = await fr.evaluate(() => { document.querySelector('.nav-btn[data-page="dashboard"]').click(); return document.getElementById('dash-plan').innerText; });
  ok(/270 cartes dues dans Anki/.test(plan), 'le plan du jour remonte les cartes dues : ' + (plan.match(/\d+ cartes? dues[^\n]*/) || [''])[0].slice(0, 70));
  await ctx.close();
}

console.log('\n== 278) Anki : les deux chiffres du dimanche ==');
{
  const { ctx, page, fr } = await ouvrir('2026-09-20T20:40:00+02:00');
  await fr.evaluate(() => document.getElementById('bc-cloture').click());
  await page.waitForTimeout(250);
  const champs = await fr.evaluate(() => ({ r: !!document.getElementById('cl-anki-revues'), c: !!document.getElementById('cl-anki-creees'), revue: !document.getElementById('cl-revue').hidden }));
  ok(champs.revue && champs.r && champs.c, 'le dimanche, la clôture demande les cartes révisées et créées');
  await fr.evaluate(() => { document.getElementById('cl-anki-revues').value = '1200'; document.getElementById('cl-anki-creees').value = '85'; document.getElementById('cloture-valider').click(); });
  await page.waitForTimeout(350);
  const rv = await local(fr, 'batcave-revue'), an = await local(fr, 'batcave-anki');
  ok(rv && rv.length === 1 && rv[0].anki && rv[0].anki.revues === 1200 && rv[0].anki.creees === 85, 'les deux chiffres sont enregistrés dans la revue');
  ok(an && an.source === 'saisie' && an.revues === 1200, 'sans AnkiConnect, la saisie fait office de lecture');
  await ctx.close();
}

console.log('\n== 279) Le test du mois ==');
{
  const { ctx, page, fr } = await ouvrir('2026-10-04T10:00:00+02:00');   /* premier dimanche d'octobre */
  ok(await fr.evaluate(() => window.__bcTestAnki()), 'le premier dimanche du mois, le test est dû');
  const plan = await fr.evaluate(() => document.getElementById('dash-plan').innerText);
  ok(/Test du mois Anki/.test(plan), 'il remonte dans le plan du jour');
  await fr.evaluate(() => { const b = document.querySelector('[data-plan-testanki]'); if(b) b.click(); });
  await page.waitForTimeout(250);
  ok(await local(fr, 'batcave-test-anki-2026-10') === '2026-10-04', 'noté fait pour le mois');
  ok(!(await fr.evaluate(() => window.__bcTestAnki())), 'il ne revient pas ce mois-ci');
  await ctx.close();
  const b = await ouvrir('2026-10-07T10:00:00+02:00');   /* un mercredi */
  ok(!(await b.fr.evaluate(() => window.__bcTestAnki())), 'il n\'est proposé que le dimanche');
  await b.ctx.close();
}

console.log('\n== 280) Dix onglets : Business ne compte pas sans boutique ==');
{
  const { ctx, fr } = await ouvrir('2026-09-15T09:00:00+02:00', {'batcave-business': [{id:'b1', moisISO:'2026-09', mois:'Sept. 2026', ca:100, couts:50, benef:50}]});
  const nav = await fr.evaluate(() => [...document.querySelectorAll('.nav-btn[data-page]')].filter(b => !b.hidden).map(b => b.dataset.page));
  /* Neuf onglets depuis le regroupement du 19 septembre : quatre pages sont devenues des
     sous-onglets — Coran sous Habitudes, Meal prep et Courses sous Table, Objectifs sous
     Semaine. Leurs boutons restent dans le DOM, cachés, donc tout ce qui les visait par
     leur nom continue de fonctionner. Dix depuis le 14 novembre : « Ma journée », après le
     tableau de bord, sa demande (« tout est centralisé, au jour le jour »). */
  ok(nav.length === 10, 'dix onglets même avec des chiffres de business : ' + nav.join(' '));
  await ctx.close();
  const b = await ouvrir('2026-09-15T09:00:00+02:00', {'batcave-shopify-boutique': {domain:'ma-boutique.myshopify.com', name:'Ma boutique', currency:'EUR', plan:'basic'}});
  const nav2 = await b.fr.evaluate(() => [...document.querySelectorAll('.nav-btn[data-page]')].filter(x => !x.hidden).map(x => x.dataset.page));
  ok(nav2.length === 11 && nav2.indexOf('business') > -1, 'Business apparaît quand une boutique payante est branchée — onzième onglet');
  await b.ctx.close();
  /* une boutique d'essai, ou une fiche sans plan connu, sans une seule vente : pas d'onglet */
  const inc = await ouvrir('2026-09-15T09:00:00+02:00', {'batcave-shopify-boutique': {domain:'ancienne.myshopify.com', name:'Fiche ancienne', currency:'EUR'}});
  const navInc = await inc.fr.evaluate(() => [...document.querySelectorAll('.nav-btn[data-page]')].filter(x => !x.hidden).map(x => x.dataset.page));
  ok(navInc.length === 10, 'fiche écrite avant le lot 22 (plan inconnu) : dix onglets tant qu\'il n\'y a pas de vente');
  await inc.ctx.close();
  const e = await ouvrir('2026-09-15T09:00:00+02:00', {'batcave-shopify-boutique': {domain:'essai.myshopify.com', name:'Ma boutique 3', currency:'EUR', plan:'trial'}});
  const nav3 = await e.fr.evaluate(() => [...document.querySelectorAll('.nav-btn[data-page]')].filter(x => !x.hidden).map(x => x.dataset.page));
  ok(nav3.length === 10 && nav3.indexOf('business') < 0, 'boutique en essai sans vente : toujours dix onglets (' + nav3.length + ')');
  await e.ctx.close();
  /* la même boutique d'essai, mais avec un mois de ventes : l'onglet sort */
  const v = await ouvrir('2026-09-15T09:00:00+02:00', {'batcave-shopify-boutique': {domain:'essai.myshopify.com', name:'Ma boutique 3', currency:'EUR', plan:'trial'},
                                                       'batcave-business': [{id:'b2', moisISO:'2026-09', mois:'Sept. 2026', ca:240, couts:120, benef:120}]});
  const nav4 = await v.fr.evaluate(() => [...document.querySelectorAll('.nav-btn[data-page]')].filter(x => !x.hidden).map(x => x.dataset.page));
  ok(nav4.length === 11 && nav4.indexOf('business') > -1, 'essai + premières ventes : l\'onglet Business apparaît — onzième onglet');
  await v.ctx.close();
}

await browser.close();
console.log(errs ? '\nFAILS: ' + errs : '\nTOUT OK (test69)');
process.exit(errs ? 1 : 0);
