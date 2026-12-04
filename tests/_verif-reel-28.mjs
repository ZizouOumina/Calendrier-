/* Ouvre la Batcave avec SES DONNÉES RÉELLES (DONNEES=<fichier.json>) : le samedi 5 décembre au réveil (le départ de la
   montée ; 4 décembre : avant, le mercredi 2, jour 1 ; 30 novembre : avant, le samedi 28), le vendredi 4 à midi sur
   téléphone (la veille, hors pas à pas) et le dimanche 6 (ménage, brosses, photos du départ). Signale erreurs, débordements, et montre « Ma journée ».
   Puis compare, pour chaque jour du pas à pas embarqué, sa grille d'origine à la grille vivante de la Batcave. */
import { chromium } from 'playwright';
import fs from 'fs';
const seed = JSON.parse(fs.readFileSync(process.env.DONNEES, 'utf8'));
console.log('clés réelles chargées :', Object.keys(seed).length);
const b = await chromium.launch();
let errs = 0;
for(const [w, h, quand, voir] of [[1440, 900, '2026-12-05T05:25:00+01:00', 'jour1'], [390, 844, '2026-12-04T12:00:00+01:00', 'veille'], [390, 844, '2026-12-06T15:00:00+01:00', 'dimanche']]){
  const ctx = await b.newContext({viewport:{width:w,height:h}, timezoneId:'Europe/Madrid', locale:'fr-FR'});
  await ctx.addInitScript(() => { window.claude = undefined; });
  await ctx.addInitScript(x => { Object.keys(x).forEach(k => localStorage.setItem(k, JSON.stringify(x[k]))); }, seed);
  const p = await ctx.newPage();
  p.on('pageerror', e => { errs++; console.log('  PAGEERROR ' + w + 'px : ' + e.message); });
  await p.clock.install({time:new Date(quand)});
  await p.goto('http://127.0.0.1:8199/host.html', {timeout:20000}).catch(()=>{});
  await p.frameLocator('#f').locator('#dash-focus').waitFor({state:'attached', timeout:15000});
  const fr = p.frames().find(x => x.url().includes('batcave.html'));
  await fr.evaluate(() => { document.querySelectorAll('.overlay').forEach(o => o.hidden = true); });
  await p.waitForTimeout(500);
  const onglets = await fr.evaluate(() => [...document.querySelectorAll('.nav-btn[data-page]')].filter(x => !x.hidden).map(x => x.dataset.page));
  console.log('\n' + quand + ' · ' + w + 'px · ' + onglets.length + ' onglets');
  for(const pg of onglets){
    await fr.evaluate(x => document.querySelector('.nav-btn[data-page="' + x + '"]').click(), pg);
    await p.waitForTimeout(120);
    const r = await fr.evaluate(() => ({sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth,
                                        vide: (document.querySelector('.page.active') || {}).innerText ? document.querySelector('.page.active').innerText.trim().length : 0}));
    if(r.sw > r.cw + 1){ errs++; console.log('  DÉBORDEMENT ' + pg + ' : +' + (r.sw - r.cw) + 'px'); }
    if(r.vide < 40){ errs++; console.log('  PAGE VIDE ' + pg + ' (' + r.vide + ')'); }
  }
  const coherence = await fr.evaluate(() => { const c = document.getElementById('coherence-banner'); return c && !c.hidden ? c.innerText.replace(/\s+/g,' ') : ''; });
  if(coherence) console.log('  ⚠️ bannière de cohérence : ' + coherence.slice(0, 300));
  await fr.evaluate(() => document.querySelector('.nav-btn[data-page="dashboard"]').click());
  const plan = await fr.evaluate(() => document.getElementById('dash-plan').innerText.split('\n').filter(Boolean).slice(0, 8).join(' / '));
  console.log('  plan : ' + plan.slice(0, 900));
  if(voir){
    await fr.evaluate(() => document.querySelector('.nav-btn[data-page="journee"]').click());
    await p.waitForTimeout(300);
    const txt = await fr.evaluate(() => document.querySelector('.page.active').innerText);
    const lignes = txt.split('\n').map(x => x.trim()).filter(Boolean);
    if(voir === 'jour1' || voir === 'veille') console.log('  MA JOURNÉE (début) :\n    ' + lignes.slice(0, voir === 'veille' ? 22 : 45).join('\n    ').slice(0, 4500));
    else {
      const cles = lignes.filter(x => /brosses|Ménage|Photos|Pesée|Ongles|Brosse à dents|draps|Draps|laverie|Rasage/i.test(x));
      console.log('  DIMANCHE, lignes utiles :\n    ' + cles.join('\n    ').slice(0, 5000));
    }
  }
  if(voir === 'jour1'){
    const g = await fr.evaluate(() => { const G = window.__bcJournee.guide();
      return { n: G.isos.length, premier: G.isos[0], dernier: G.isos[G.isos.length - 1], differents: G.isos.filter(i => G.parIso[i].jour.sig !== window.__bcJournee.signature(i)) }; });
    console.log('  PAS À PAS : ' + g.n + ' jours, du ' + g.premier + ' au ' + g.dernier + ' · grilles différentes de la Batcave : ' + (g.differents.length ? g.differents.join(' ') : 'aucune'));
    if(g.differents.length) errs++;
  }
  await ctx.close();
}
await b.close();
console.log(errs ? '\n' + errs + ' PROBLÈME(S)' : '\nAUCUN PROBLÈME AVEC LES DONNÉES RÉELLES');
