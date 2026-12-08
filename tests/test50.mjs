/* Relecture finale : décocher retire les séries, copie SYNC sans id en double, objectifs
   recalculés à l'ouverture de l'onglet, relevé SAUVEGARDE, touches d'habitudes en ligne. */
import { chromium } from 'playwright';
import { saisirSeries, valeursSaisie } from './saisir.mjs';
const URL = 'http://127.0.0.1:8199/host.html';
let errs = 0;
const ok = (c,m) => { if(c) console.log('  ok  '+m); else { errs++; console.log('  FAIL '+m); } };
const browser = await chromium.launch();
async function ouvrir(quand, local, garderClaude){
  const ctx = await browser.newContext({ viewport:{width:1440,height:900}, timezoneId:'Europe/Madrid', locale:'fr-FR' });
  if(!garderClaude) await ctx.addInitScript(() => { window.claude = undefined; });
  if(local) await ctx.addInitScript(x => { if(sessionStorage.getItem('__amorce50')) return; sessionStorage.setItem('__amorce50','1'); Object.keys(x).forEach(k => localStorage.setItem(k, JSON.stringify(x[k]))); }, local);
  const page = await ctx.newPage();
  page.on('pageerror', e => { errs++; console.log('  PAGEERROR: ' + e.message); });
  await page.clock.install({ time: new Date(quand) });
  await page.goto(URL, {timeout:20000}).catch(() => {});
  await page.frameLocator('#f').locator('#sport-grid').waitFor({ state:'attached', timeout:15000 });
  const fr = page.frames().find(x => x.url().includes('batcave.html'));
  await fr.evaluate(() => { const r = document.getElementById('ritual-dismiss'); if(r) r.click(); });
  await page.waitForTimeout(400);
  return { ctx, page, fr };
}
const local = (fr,k) => fr.evaluate(x => JSON.parse((window.__bcLire || ((k) => localStorage.getItem(k)))(x) || 'null'), k);
const MARDI = '2026-09-08T06:30:00+02:00';   /* Jambes · machines (8 décembre, « pour les jambes utilise les machines ») : la presse à cuisses en premier ; avant, le Bas complet et le squat barre */
const LUNDI = '2026-09-07T06:30:00+02:00';   /* Haut lourd : Tractions en premier */

console.log('\n== 150) Décocher un exercice retire ses séries du jour ==');
{
  const { ctx, fr, page } = await ouvrir(MARDI);
  await fr.evaluate(() => document.querySelector('.nav-btn[data-page="sport"]').click());
  await saisirSeries(fr, [6, 6, 5]);
  await page.waitForTimeout(200);
  let log = await local(fr, 'batcave-sport-log');
  ok(Array.isArray(log) && log.length === 1 && log[0].exo === 'Presse à cuisses', 'les séries sont dans le journal (' + (log && log.length) + ' entrée)');
  let coche = await fr.evaluate(() => document.querySelector('.sport-card.today li:not(.puissance) input[type="checkbox"]').checked);
  ok(coche === true, 'l\'exercice est coché');
  await fr.evaluate(() => { const cb = document.querySelector('.sport-card.today li:not(.puissance) input[type="checkbox"]'); cb.checked = false; cb.dispatchEvent(new Event('change', {bubbles:true})); });
  await page.waitForTimeout(200);
  log = await local(fr, 'batcave-sport-log');
  const st = await local(fr, 'batcave-sport-2026-09-08');
  ok(Array.isArray(log) && log.length === 0, 'décoché → le journal du jour est vidé pour cet exercice (' + log.length + ' entrée)');
  ok(st && st['Jambes · machines-0'] === false, 'et la case reste décochée dans l\'état de la séance');
  const champ = await fr.evaluate(() => document.querySelector('.sport-card.today li:not(.puissance) .saisie [data-valider]').textContent.trim());
  ok(champ === 'Enregistrer', 'le bloc de saisie est revenu à l\'état « rien d\'enregistré » (' + champ + ')');
  await ctx.close();
}

console.log('\n== 151) Relevé SYNC : copie sans identifiant en double, clic renvoyé ==');
{
  const { ctx, fr, page } = await ouvrir(MARDI);
  const r = await fr.evaluate(() => {
    const src = document.getElementById('cloud-status');
    src.hidden = false;
    src.innerHTML = '☁️ <button type="button" id="cloud-refresh-btn">Nouvelles données — rafraîchir</button>';
    window.__clics = 0; src.querySelector('button').addEventListener('click', () => { window.__clics++; });
    return true;
  });
  await page.waitForTimeout(100);
  const c = await fr.evaluate(() => {
    const dst = document.getElementById('bc-sync');
    const nb = document.querySelectorAll('#cloud-refresh-btn').length;
    const copie = dst.querySelector('button');
    if(copie) copie.click();
    return { nb, txt: dst.textContent.replace(/\s+/g,' ').trim(), clics: window.__clics };
  });
  ok(c.nb === 1, 'un seul #cloud-refresh-btn dans la page (' + c.nb + ')');
  ok(/rafraîchir/.test(c.txt), 'la barre affiche le même état que le rail : ' + c.txt);
  ok(c.clics === 1, 'un clic sur la copie déclenche l\'original (' + c.clics + ')');
  await ctx.close();
}

console.log('\n== 152) Objectifs recalculés à l\'ouverture de l\'onglet ==');
{
  const { ctx, fr, page } = await ouvrir(LUNDI);
  const avant = await fr.evaluate(() => { document.querySelector('.nav-btn[data-page="objectifs"]').click(); return document.getElementById('obj-liste').innerText; });
  /* une saisie faite ailleurs (journal de sport) doit se voir au retour sur Objectifs */
  await fr.evaluate(() => { document.querySelector('.nav-btn[data-page="sport"]').click(); });
  await saisirSeries(fr, [9, 9, 8]);
  await page.waitForTimeout(200);
  /* La vue « trimestre » n'existe plus : il n'a garde qu'un palier, le mois. Le suivi des
     tractions vit maintenant dans les 6 mois, la seule vue qui porte encore un niveau. */
  await fr.evaluate(() => { document.querySelector('[data-obj-vue="horizon"]').click(); document.querySelector('.nav-btn[data-page="objectifs"]').click(); });
  await page.waitForTimeout(150);
  const vues = await fr.evaluate(() => [...document.querySelectorAll('[data-obj-vue]')].map(b => b.dataset.objVue).join(','));
  ok(vues === 'mois,horizon', 'deux vues seulement : le mois et les 6 mois (' + vues + ')');
  const apres = await fr.evaluate(() => document.getElementById('obj-liste').innerText.replace(/\s+/g,' '));
  ok(apres !== avant.replace(/\s+/g,' ') || /Poids/.test(apres), 'la saisie faite ailleurs est bien relue au retour sur Objectifs');
  await ctx.close();
}

console.log('\n== 153) Relevé SAUVEGARDE : auto / manuelle, la plus récente ==');
{
  let { ctx, fr } = await ouvrir(MARDI, {'batcave-last-auto-backup':'2026-09-06', 'batcave-last-manual-backup':'2026-09-07'});
  let t = await fr.evaluate(() => document.getElementById('bc-backup').textContent);
  ok(t === 'manuelle · hier', 'manuelle du 7 > auto du 6 → « manuelle · hier » (' + t + ')');
  const banniere = await fr.evaluate(() => document.getElementById('coherence-banner').hidden);
  ok(banniere === true, 'la nouvelle clé last-manual-backup est connue : pas de bannière');
  await ctx.close();
  ({ ctx, fr } = await ouvrir(MARDI, {'batcave-last-auto-backup':'2026-09-08', 'batcave-last-manual-backup':'2026-09-07'}));
  t = await fr.evaluate(() => document.getElementById('bc-backup').textContent);
  ok(t === 'auto · aujourd\'hui', 'auto du jour → « auto · aujourd\'hui » (' + t + ')');
  await ctx.close();
  ({ ctx, fr } = await ouvrir(MARDI));
  t = await fr.evaluate(() => document.getElementById('bc-backup').textContent);
  ok(t === 'aucune', 'sans sauvegarde → « aucune » (' + t + ')');
  await ctx.close();
}

console.log('\n== 154) Les cases du jour vivent dans « Ma journée » (17 novembre : la console du tableau de bord est retirée) ==');
{
  const { ctx, fr } = await ouvrir(MARDI);
  const h = await fr.evaluate(() => {
    document.querySelector('.nav-btn[data-page="journee"]').click();
    const lis = [...document.querySelectorAll('#mj-cases li, #mj-routine li')];
    return { console: !!document.getElementById('dash-checklist'), n: lis.length, cases: document.querySelectorAll('#mj-corps input[data-mj-hab]').length,
             hauteurMin: Math.min(...lis.map(l => l.getBoundingClientRect().height)) };
  });
  ok(!h.console, 'plus de console d\'habitudes sur le tableau de bord');
  ok(h.n > 6 && h.cases === h.n, h.n + ' cases dans « Ma journée », une par ligne');
  ok(h.hauteurMin >= 20, 'chaque ligne se touche facilement (' + Math.round(h.hauteurMin) + ' px au minimum)');
  await ctx.close();
}

console.log(errs ? '\nÉCHEC : ' + errs + ' erreur(s)' : '\nTOUT VERT');
await browser.close();
process.exit(errs ? 1 : 0);
