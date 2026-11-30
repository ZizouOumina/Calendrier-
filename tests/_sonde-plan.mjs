/* Le plan du jour (#ritual-plan / tableau de bord) à une date donnée.
   DONNEES=<json> [PORT=8199] node _sonde-plan.mjs <iso datetime> */
import { chromium } from 'playwright';
import fs from 'fs';
const seed = process.env.DONNEES ? JSON.parse(fs.readFileSync(process.env.DONNEES, 'utf8')) : {};
const b = await chromium.launch();
const ctx = await b.newContext({viewport:{width:1440,height:900}, timezoneId:'Europe/Madrid', locale:'fr-FR'});
await ctx.addInitScript(() => { window.claude = undefined; });
await ctx.addInitScript(x => { Object.keys(x).forEach(k => localStorage.setItem(k, JSON.stringify(x[k]))); }, seed);
const p = await ctx.newPage();
p.on('pageerror', e => console.log('PAGEERROR ' + e.message));
await p.clock.install({time:new Date(process.argv[2])});
await p.goto('http://127.0.0.1:' + (process.env.PORT || '8199') + '/host.html', {timeout:20000}).catch(()=>{});
await p.frameLocator('#f').locator('#dash-plan').waitFor({state:'attached', timeout:15000});
const fr = p.frames().find(x => x.url().includes('batcave.html'));
await fr.waitForFunction(() => window.__bcInitFini === true, null, {timeout:20000});
await p.waitForTimeout(400);
const t = await fr.evaluate(() => ({plan: (document.getElementById('dash-plan') || {}).innerText || '', anneau: (document.querySelector('#dash-focus') || {}).innerText || ''}));
console.log('PLAN:\n' + t.plan + '\n\nFOCUS:\n' + t.anneau.slice(0, 600));
await b.close();
