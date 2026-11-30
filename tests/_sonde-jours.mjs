/* La grille et la consigne de chaque bloc, pour quelques jours, vues à une date donnée.
   DONNEES=<json> [PORT=8199] [QUAND=<iso datetime>] node _sonde-jours.mjs <iso> [<iso> …] */
import { chromium } from 'playwright';
import fs from 'fs';
const seed = process.env.DONNEES ? JSON.parse(fs.readFileSync(process.env.DONNEES, 'utf8')) : {};
const jours = process.argv.slice(2), port = process.env.PORT || '8199';
const b = await chromium.launch();
const ctx = await b.newContext({viewport:{width:1440,height:900}, timezoneId:'Europe/Madrid', locale:'fr-FR'});
await ctx.addInitScript(() => { window.claude = undefined; });
await ctx.addInitScript(x => { Object.keys(x).forEach(k => localStorage.setItem(k, JSON.stringify(x[k]))); }, seed);
const p = await ctx.newPage();
p.on('pageerror', e => console.log('PAGEERROR ' + e.message));
await p.clock.install({time:new Date(process.env.QUAND || '2026-11-30T21:00:00+01:00')});
await p.goto('http://127.0.0.1:' + port + '/host.html', {timeout:20000}).catch(()=>{});
await p.frameLocator('#f').locator('#dash-focus').waitFor({state:'attached', timeout:15000});
const fr = p.frames().find(x => x.url().includes('batcave.html'));
await fr.waitForFunction(() => window.__bcInitFini === true, null, {timeout:20000});
const r = await fr.evaluate(js => js.map(iso => {
  const d = new Date(iso + 'T12:00:00'), g = window.__bcGrille(window.__bcCle(d.getDay()), iso);
  return {iso, blocs: g.map(x => [x[0], x[1], window.__bcConsigne(x[1], d.getDay(), iso, x[0]) || ''])};
}), jours);
for(const j of r){ console.log('\n=== ' + j.iso); j.blocs.forEach(x => console.log(x[0] + ' ' + x[1] + ' :: ' + x[2])); }
await b.close();
