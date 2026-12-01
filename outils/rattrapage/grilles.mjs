/* Les grilles réelles de la Batcave, jour par jour, pour le plan de rattrapage.
   DONNEES=<sauvegarde.json> node outils/rattrapage/grilles.mjs <début> <fin> <sortie.json>   (le serveur de tests sur 8199) */
import { chromium } from 'playwright';
import fs from 'fs';
const [debut, fin, sortie] = process.argv.slice(2);
const seed = process.env.DONNEES ? JSON.parse(fs.readFileSync(process.env.DONNEES, 'utf8')) : {};
const b = await chromium.launch();
const ctx = await b.newContext({viewport:{width:1440,height:900}, timezoneId:'Europe/Madrid', locale:'fr-FR'});
await ctx.addInitScript(() => { window.claude = undefined; });
await ctx.addInitScript(x => { Object.keys(x).forEach(k => localStorage.setItem(k, JSON.stringify(x[k]))); }, seed);
const p = await ctx.newPage();
p.on('pageerror', e => console.log('  PAGEERROR ' + e.message));
await p.clock.install({time: new Date(debut + 'T04:00:00+01:00')});
await p.goto('http://127.0.0.1:8199/host.html', {timeout:20000}).catch(()=>{});
await p.frameLocator('#f').locator('#dash-focus').waitFor({state:'attached', timeout:15000});
const fr = p.frames().find(x => x.url().includes('batcave.html'));
await fr.waitForFunction(() => window.__bcInitFini === true, null, {timeout:20000});
const r = await fr.evaluate(([debut, fin]) => {
  const out = {};
  for(let d = new Date(debut + 'T12:00:00'); d <= new Date(fin + 'T12:00:00'); d.setDate(d.getDate() + 1)){
    const iso = d.toISOString().slice(0, 10);
    const g = window.__bcGrille(window.__bcCle(d.getDay()), iso);
    /* 1er décembre (le crescendo) : la quatrième valeur est le travail réel du bloc, pauses déduites (minutesTravail) ;
       la cinquième, l'heure où s'arrête le plancher du palier dans ce bloc ('' hors palier ou hors étude) -- la Batcave
       le calcule (plancherEtude), avec les blocs que le plan prend comptés comme de l'étude : le même chiffre que la
       cible du tableau de bord. PRIS : le même ensemble que dans plan.py. */
    const PRIS = ['Anki 1', 'Anki 2', 'Anki matinal', 'Étudier en avance', 'Question ouverte ou autre', 'Lire', 'Approfondir',
                  "Cartes d'erreurs de la semaine", 'Simulation dentaire', 'Réexpliquer', 'Projets perso 3', 'Projets perso matinal'];
    const mn = h => Number(h.slice(0, 2)) * 60 + Number(h.slice(3)), hm = m => String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0');
    const pl = window.__bcPlancherEtude ? window.__bcPlancherEtude(iso, PRIS) : [];
    out[iso] = g.map((x, i) => {
      const f = i < g.length - 1 ? g[i + 1][0] : '';
      const b = pl.filter(y => y.label === x[1] && y.debut === mn(x[0]))[0];
      return [x[0], f, x[1], f && window.__bcMinutesTravail ? window.__bcMinutesTravail(x[1], mn(f) - mn(x[0])) : 0, b ? hm(b.finPlancher) : ''];
    });
  }
  return out;
}, [debut, fin]);
fs.writeFileSync(sortie, JSON.stringify(r, null, 1));
console.log('ok', Object.keys(r).length, 'jours');
await b.close();
