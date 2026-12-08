/* Synchronisations entre pages : une action sur une page, son effet partout où la donnée est
   lue — puis un rechargement pour prouver que tout est écrit, pas seulement affiché. */
import { chromium } from 'playwright';
import { saisirSeries } from './saisir.mjs';
const URL = 'http://127.0.0.1:8199/host.html';
let errs = 0;
const ok = (c,m) => { if(c) console.log('  ok  '+m); else { errs++; console.log('  FAIL '+m); } };
const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport:{width:1440,height:900}, timezoneId:'Europe/Madrid', locale:'fr-FR' });
await ctx.addInitScript(() => { window.claude = undefined; try{ localStorage.setItem('batcave-duree-bloc', '25'); }catch(e){} });
const page = await ctx.newPage();
page.on('pageerror', e => { errs++; console.log('  PAGEERROR: ' + e.message); });
await page.clock.install({ time: new Date('2026-09-01T10:00:00+02:00') });   /* mardi : Jambes · machines (le Bas complet jusqu'au 8 décembre), Cartes du dernier cours */
await page.goto(URL, {timeout:20000}).catch(() => {});
await page.frameLocator('#f').locator('#dash-plan').waitFor({ state:'attached', timeout:15000 });
let fr = page.frames().find(x => x.url().includes('batcave.html'));
await fr.evaluate(() => { const r = document.getElementById('ritual-dismiss'); if(r) r.click(); });
await page.waitForTimeout(300);
const aller = async (p) => { await fr.evaluate(x => document.querySelector('.nav-btn[data-page="' + x + '"]').click(), p); await page.waitForTimeout(80); };
const txt = (sel) => fr.evaluate(s => (document.querySelector(s) || {}).innerText || (document.querySelector(s) || {}).textContent || '', sel);
const click = async (sel) => { await fr.evaluate(s => document.querySelector(s).click(), sel); await page.waitForTimeout(120); };
const setVal = async (id, v) => { await fr.evaluate(([i, x]) => { const el = document.getElementById(i); el.value = x; el.dispatchEvent(new Event('change', {bubbles:true})); }, [id, v]); await page.waitForTimeout(120); };
const repondre = async (valeur) => { await fr.evaluate(v => { const sel = document.getElementById('ask-select'), inp = document.getElementById('ask-input'); if(!sel.hidden){ sel.value = [...sel.options].some(o => o.value === v) ? v : sel.options[0].value; } else inp.value = v || ''; document.getElementById('ask-ok').click(); }, valeur); await page.waitForTimeout(150); };
const annulerMinuteur = async () => { await aller('etudes'); await click('#timer-cancel'); await repondre(''); await page.waitForTimeout(120); };

console.log('\n== 190) Un Pomodoro de révision se voit sur six pages ==');
{
  await aller('etudes');
  await click('#timer-pomodoro'); await repondre('Anatomía I');
  await page.clock.fastForward('00:25:01'); await page.waitForTimeout(400);
  await annulerMinuteur();
  ok(/Aujourd'hui[\s\S]*?25 min/.test(await txt('#rev-stats')), 'Études : aujourd\'hui 25 min');
  ok(/Anatomía I[\s\S]*?25 min/.test(await txt('#rev-matieres-7')), 'Études : par matière, Anatomía I 25 min');
  await aller('dashboard');
  ok(/Révision[\s\S]*?25 min/.test(await txt('#dash-temps')), 'Tableau de bord : temps du jour 25 min');
  /* « 5 h 50 » porte deja son unite : pas de « h » en trop derriere (ce test figeait le bug). */
  ok(/révision 25 min \/ 5 h 50(?! h)/.test(await txt('#leg-rev')), 'Réacteur : légende révision 25 min / 5 h 50, sans unité en double (' + await txt('#leg-rev') + ')');
  await aller('calendrier');
  ok(/25 min sur 5 h 50 visées/.test(await txt('#cal-revision-sub')), 'Calendrier : 25 min sur 5 h 50 visées');
  await aller('agenda');
  ok(/25 min · 1 bloc/.test(await txt('#ag-jtotal')), 'Agenda Batcave : 25 min · 1 bloc (' + await txt('#ag-jtotal') + ')');
  await aller('bilan');
  ok(/Révision[\s\S]*?25 min/.test(await txt('#bilan-grid')), 'Bilan : révision 25 min cette semaine');
  await aller('objectifs');
  const rev = await fr.evaluate(() => [...document.querySelectorAll('#obj-liste .obj-row')].map(r => r.innerText.replace(/\s+/g,' ')).find(t => /^Révision/.test(t)) || '');
  ok(/réel 0,4 h/.test(rev), 'Objectifs (mois) : révision réel 0,4 h (' + rev.slice(0, 50) + ')');
}

console.log('\n== 191) Un Pomodoro de projet perso se voit sur Business, le tableau de bord et l\'agenda ==');
{
  await aller('dashboard');
  await click('#dash-pomodoro-projet'); await repondre('Shopify');
  await page.clock.fastForward('00:25:01'); await page.waitForTimeout(400);
  await annulerMinuteur();
  await aller('business');
  ok(/Aujourd'hui[\s\S]*?25 min/.test(await txt('#proj-stats')), 'Business : aujourd\'hui 25 min');
  ok(/Shopify[\s\S]*?25 min/.test(await txt('#proj-by-name')), 'Business : par projet, Shopify 25 min');
  await aller('dashboard');
  ok(/Projets perso[\s\S]*?25 min/.test(await txt('#dash-temps')), 'Tableau de bord : projets 25 min');
  ok(/50 min au total/.test(await txt('#dash-temps-total')), 'Score du jour : 50 min au total');
  await aller('agenda');
  ok(/50 min · 2 blocs/.test(await txt('#ag-jtotal')), 'Agenda Batcave : 50 min · 2 blocs');
  const pastilles = await fr.evaluate(() => document.querySelectorAll('#ag-grid .cal-day.aujourdhui .cal-pt').length);
  ok(pastilles === 2, 'la case du jour porte deux pastilles (révision + projet)');
}

console.log('\n== 192) Case cochée dans « Ma journée » → l\'anneau du tableau de bord, et rien d\'autre (17 novembre) ==');
{
  await aller('journee');
  const id = await fr.evaluate(() => document.querySelector('#mj-corps input[data-mj-hab]').dataset.mjHab);
  await click('#mj-corps input[data-mj-hab]');
  await aller('dashboard');
  const compte = await txt('#leg-hab');
  ok(/^ma journée 1\//.test(compte), 'l\'anneau « ma journée » : ' + compte);
  ok(!!id, 'la case cochée : ' + id);
  await aller('bilan');
  ok(!/Habitudes tenues/.test(await txt('#bilan-grid')), 'Bilan : plus de ligne « Habitudes tenues »');
}

console.log('\n== 193) Eau, sommeil, poids : Calendrier et Journal → tableau de bord, Objectifs, Bilan ==');
{
  await aller('calendrier');
  /* 16 novembre, sa décision : l'eau ne se note plus -- la tuile et ses boutons sont masqués */
  ok(await fr.evaluate(() => document.getElementById('cal-water-actions').hidden && document.getElementById('cal-water-pct').closest('.stat-tile').hidden), 'Calendrier : plus de compteur d\'eau');
  /* La page « Journal » est supprimee : sommeil et poids se saisissent dans la cloture
     du soir, et l'eau garde son compteur sur le Calendrier, verifie juste au-dessus. */
  await fr.evaluate(() => document.body.dispatchEvent(new KeyboardEvent('keydown', {key:'c', bubbles:true})));
  await page.waitForTimeout(250);
  await fr.evaluate(() => {
    const s = document.getElementById('cl-sommeil'), p = document.getElementById('cl-poids');
    s.value = '8'; s.dispatchEvent(new Event('change', {bubbles:true}));
    p.value = '64.5'; p.dispatchEvent(new Event('change', {bubbles:true}));
    document.getElementById('cloture-valider').click();
  });
  await page.waitForTimeout(300);
  await aller('dashboard');
  const rel = await txt('#dash-releves');
  ok(/Sommeil[\s\S]*?8 h/.test(rel) && /Poids[\s\S]*?64,5/.test(rel), 'Relevés : sommeil 8 h, poids 64,5 kg');
  ok(!/Eau/.test(await txt('#dash-journal')), 'Journal du jour (tableau de bord) : plus d\'eau');
  await aller('objectifs');
  ok(/1 pesée/.test(await txt('#weight-chart-sub')), 'Objectifs : courbe de poids, 1 pesée');
  await aller('bilan');
  ok(/Sommeil \/ nuit[\s\S]*?8 h/.test(await txt('#bilan-grid')), 'Bilan : sommeil 8 h');
  await aller('repas');
  /* Le 1er septembre precede la stabilisation (20 octobre) : la boucle ECARTE cette
     pesee -- elle decrit l'ancienne alimentation -- et elle dit pourquoi au lieu de se taire.
     Les trois semaines partent de ses PREMIERES courses (20 sept.), donc du 11 octobre. */
  /* stabilisation : 21 jours apres le jour 1 (mardi 29 septembre, apres ses premieres courses du 26) -> 20 octobre */
  /* 15 octobre : jour 1 au vendredi 16 -> stabilisation jusqu'au 6 novembre.
     16 octobre : jour 1 au samedi 17 -> jusqu'au 7 novembre.
     19 octobre : jour 1 au mardi 20 -> jusqu'au 10 novembre.
     21 octobre : jour 1 au mercredi 21 -> jusqu'au 11 novembre, puis au jeudi 22 -> rien avant le 12. */
  /* 11 novembre : jour 1 au jeudi 12 -> rien avant le 3 decembre. 12 novembre : jour 1 au vendredi 13 -> le 4. 13 novembre : jour 1 au samedi 14 -> le 5 */
  /* 15 novembre : jour 1 au lundi 16 -> le 7 decembre. 18 novembre : jour 1 au jeudi 19 -> le 10. 19 novembre : jour 1 au vendredi 20 -> le 11. 24 novembre : jour 1 au mardi 24 -> le 15. 26 novembre : jour 1 au samedi 28 -> le 19. 30 novembre : jour 1 au mercredi 2 decembre -> le 23 */
  ok(/rien avant le 23 déc\./.test(await txt('#kcal-analyse')), 'Boucle poids → calories : la pesée d\'avant le plan est écartée, et la Batcave dit pourquoi (rien avant le 23 déc., jour 1 au mercredi 2 + 21 jours)');
}

console.log('\n== 194) Repas cochés → tableau de bord et score ==');
{
  await aller('repas');
  /* 16 novembre, sa décision : plus de case aliment par aliment, ni de panneau des repas au tableau de bord */
  ok(await fr.evaluate(() => document.querySelectorAll('#meal-grid input[type="checkbox"]').length === 0 && document.querySelectorAll('#meal-grid li').length > 0), 'Repas : la carte du jour, sans case à cocher');
  ok(await fr.evaluate(() => !!document.getElementById('dash-meals').closest('.panel[hidden]')), 'Tableau de bord : plus de panneau « Repas du jour »');
}

console.log('\n== 195) Séries de sport → Sport, tableau de bord, Objectifs ==');
{
  await aller('sport');
  await saisirSeries(fr, [10, 10]);
  await page.waitForTimeout(200);
  ok(await fr.evaluate(() => document.querySelector('.sport-card.today li:not(.puissance)').classList.contains('checked')), 'Sport : la presse à cuisses cochée');
  await aller('dashboard');
  await fr.evaluate(() => { const b = document.getElementById('dash-more-toggle'); if(document.getElementById('dash-more').hidden) b.click(); });
  /* 7 novembre (v8) : cinq exercices le mardi -- le sac remplace les mollets et le leg curl */
  /* 8 décembre, 22:50 (« pour les jambes utilise les machines ») : cinq exercices le mardi -- presse, leg curl, leg extension, le cou, le sac */
  ok(/Jambes · machines[\s\S]*?1\/5/.test(await txt('#dash-sport')), 'Tableau de bord : Jambes · machines 1/5 (le sac en fin de séance)');
}

console.log('\n== 196) Tâche, dépense, Coran → tableau de bord et Bilan ==');
{
  await aller('taches');
  await setVal('tk-text', 'Réviser anatomie'); await setVal('tk-due', '2026-09-01'); await click('#tk-add');
  await aller('dashboard');
  ok(/Réviser anatomie/.test(await txt('#dash-taches')), 'Tableau de bord : la tâche est listée');
  ok(/À faire aujourd'hui — Réviser anatomie/.test(await txt('#dash-plan')), 'Plan du jour : « À faire aujourd\'hui — Réviser anatomie »');
  await aller('budget');
  await setVal('tx-montant', '12'); await click('#tx-add');
  await aller('dashboard');
  ok(/Dépenses[\s\S]*?\d+ €/.test(await txt('#dash-budget')), 'Tableau de bord : dépenses du mois mises à jour');
  await aller('bilan');
  ok(/Dépenses variables[\s\S]*?12€/.test(await txt('#bilan-grid')), 'Bilan : 12 € de dépenses variables');
  await aller('coran');
  await setVal('cq-sourate', 'Al-Fatiha'); await setVal('cq-page', '3'); await click('#cq-add');
  await aller('dashboard');
  ok(/Coran[\s\S]*?3 \/ 180 p\./.test(await txt('#dash-coran')), 'Tableau de bord : Coran 3 / 180 p.');
  ok(/Coran[\s\S]*?3/.test(await txt('#dash-releves')), 'Relevés : Coran 3');
}

console.log('\n== 197) Rechargement : tout est écrit, rien n\'était seulement affiché ==');
{
  await page.reload({ timeout:20000 }).catch(() => {});
  await page.frameLocator('#f').locator('#dash-plan').waitFor({ state:'attached', timeout:15000 });
  fr = page.frames().find(x => x.url().includes('batcave.html'));
  await page.waitForTimeout(300);
  const d = await fr.evaluate(() => ({ temps: document.getElementById('dash-temps').innerText, total: document.getElementById('dash-temps-total').innerText, compte: document.getElementById('leg-hab').textContent, releves: document.getElementById('dash-releves').innerText, meals: document.getElementById('dash-meals').innerText, taches: document.getElementById('dash-taches').innerText, coran: document.getElementById('dash-coran').innerText }));
  ok(/Révision[\s\S]*?25 min/.test(d.temps) && /Projets perso[\s\S]*?25 min/.test(d.temps) && /50 min au total/.test(d.total), 'temps du jour conservé (25 + 25 min)');
  /* 17 novembre : la clôture ne coche plus rien (la revue de la veille est retirée) -- une seule case, celle du §192 */
  ok(/^ma journée 1\//.test(d.compte), 'la case cochée est conservée, et la clôture n\'en a pas ajouté (' + d.compte + ')');
  ok(/64,5/.test(d.releves) && /8 h/.test(d.releves) && /Coran[\s\S]*?3/.test(d.releves), 'poids, sommeil et Coran conservés');
  ok(/Réviser anatomie/.test(d.taches) && /3 \/ 180/.test(d.coran), 'tâche et Coran conservés');
  const bannière = await fr.evaluate(() => document.getElementById('coherence-banner').hidden);
  ok(bannière === true, 'aucune incohérence signalée après tout ça');
}

await browser.close();
console.log(errs ? '\n' + errs + ' ÉCHEC(S)' : '\nTOUT VERT');
process.exit(errs ? 1 : 0);
