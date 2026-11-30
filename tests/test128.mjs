/* 29 novembre, ses mots : « je veux un corps comme ça, donc ajuste le programme d'alimentation et d'entraînement, je veux
   avoir une très bonne force fonctionnelle ». Le programme v9, trois échanges à la même place :
   1. Mardi : le soulevé de terre à la barre hexagonale (3 × 4-6) remplace le soulevé de terre roumain.
   2. Lundi : les dips (3 × 8-15) remplacent les face pulls ; le développé militaire passe debout.
   3. Le volume de la semaine : pectoraux 12 séries, triceps 9, arrière d'épaule 3 + les rowings.
   4. Les séances tiennent toujours dans 07:00 → 07:55 (le modèle de temps de test123).
   5. Les dips du lundi et du jeudi partagent leur progression, comme les tractions.
   6. La carte du lundi et l'aide de l'onglet Sport le disent. */
import { chromium } from 'playwright';
const URL = 'http://127.0.0.1:8199/host.html';
let errs = 0;
const ok = (c, m) => { if(c) console.log('  ok  ' + m); else { errs++; console.log('  FAIL ' + m); } };
const browser = await chromium.launch();

async function ouvrir(quand, graine){
  const ctx = await browser.newContext({ viewport:{width:1440, height:900}, timezoneId:'Europe/Madrid', locale:'fr-FR' });
  await ctx.addInitScript(() => { window.claude = undefined; });
  if(graine) await ctx.addInitScript(x => { Object.keys(x).forEach(k => localStorage.setItem(k, JSON.stringify(x[k]))); }, graine);
  const page = await ctx.newPage();
  page.on('pageerror', e => { errs++; console.log('  PAGEERROR: ' + e.message); });
  await page.clock.install({ time: new Date(quand) });
  await page.goto(URL, {timeout:20000}).catch(() => {});
  await page.frameLocator('#f').locator('#dash-plan').waitFor({ state:'attached', timeout:20000 });
  const fr = page.frames().find(x => x.url().includes('batcave.html'));
  await fr.waitForFunction(() => window.__bcInitFini === true, null, {timeout:20000});
  await fr.evaluate(() => { document.querySelectorAll('.overlay').forEach(o => o.hidden = true); });
  await page.waitForTimeout(300);
  return { ctx, page, fr };
}
const log = (date, type, exo, series, charge) => ({id: 'l' + date + exo, date, type, exo, series, charge, unite: 'reps'});
/* la première séance faite, le samedi 28 novembre ; un jeudi de dips ; tout le reste vide.
   30 novembre : le jour 1 au mercredi 2 décembre -- la première séance passe au jeudi 3 (le haut lourd), le demi-volume
   court jusqu'au mercredi 16 : le jeudi de dips devient le 17, la lecture le lundi 21, au volume entier. */
const GRAINE = {'batcave-sport-log': [log('2026-12-03', 'Haut lourd', 'Développé couché barre', [8, 8], 40),
                                      log('2026-12-17', 'Haut lourd', 'Dips', [12, 12, 12], 0)]};

const { ctx, page, fr } = await ouvrir('2026-12-21T07:00:00+01:00', GRAINE);
const S = await fr.evaluate(() => { const o = {}; window.__bcSessionsSport().forEach(s => { o[s.type] = JSON.parse(JSON.stringify(s)); }); return o; });
const hv = S['Haut volume'], bc = S['Bas complet'], hl = S['Haut lourd'], bch = S['Bas · charnière'];

console.log('\n== 1) Mardi : la barre hexagonale ==');
{
  const noms = bc.exercises.map(e => e.name), dt = bc.exercises[2];
  ok(noms.join(' | ') === 'Sauts sur box | Squat barre | Soulevé de terre barre hexagonale | Inclinaisons latérales du cou | Sac · rounds techniques', 'les cinq exercices du mardi, à la même place (' + noms.join(', ') + ')');
  ok(dt.reps === '3×4-6' && dt.outil === 'barre', 'le soulevé de terre hexagonal : 3 × 4-6, à la barre (cran de 2,5 kg)');
  ok(!Object.values(S).some(s => s.days.length && s.exercises.some(e => e.name === 'Soulevé de terre roumain barre')), 'plus de soulevé de terre roumain dans les séances au plan');
}

console.log('\n== 2) Lundi : les dips, le développé militaire debout ==');
{
  const noms = hv.exercises.map(e => e.name);
  ok(noms.join(' | ') === 'Tractions | Développé incliné haltères | Rowing haltère poitrine appuyée | Développé militaire haltères debout | Élévations latérales | Curl incliné haltères | Flexion du cou | Extension du cou | Dips', 'les neuf exercices du lundi (' + noms.join(', ') + ')');
  const dips = hv.exercises[8], dev = hv.exercises[3];
  ok(dips.reps === '3×8-15' && !dips.outil, 'les dips du lundi : 3 × 8-15, au poids du corps (lest = ce qui s\'ajoute)');
  ok(dev.reps === '3×8-12' && dev.outil === 'halteres' && dev.pas === 2, 'le développé militaire debout garde sa fourchette et son cran de 2 kg par haltère');
  ok(hv.repos.length === 5 && hv.repos[4] === '90 s', 'les dips, seuls en dernier, ont leur repos : 90 s');
}

console.log('\n== 3) Le volume de la semaine ==');
{
  const tours = e => Number(e.reps.split('×')[0]);
  const somme = (re) => [hv, hl, bc, bch].reduce((t, s) => t + s.exercises.filter(e => re.test(e.name)).reduce((u, e) => u + tours(e), 0), 0);
  const pecs = somme(/^(Développé incliné|Développé couché|Dips)/), triceps = somme(/^(Dips|Extension triceps)/), arriere = somme(/^Face pulls/), lat = somme(/^Élévations latérales/), dos = somme(/^(Tractions|Rowing)/);
  ok(pecs === 12, 'pectoraux : 12 séries (incliné et dips le lundi, couché et dips le jeudi), au lieu de 9 (' + pecs + ')');
  ok(triceps === 9, 'triceps : 9 séries directes ou presque (dips lundi et jeudi, extension au-dessus de la tête), au lieu de 3 (' + triceps + ')');
  ok(arriere === 3 && lat === 10 && dos === 14, 'arrière d\'épaule 3 (+ les rowings), élévations latérales 10, dos 14 : la largeur ne bouge pas (' + [arriere, lat, dos].join(', ') + ')');
}

console.log('\n== 4) Les séances tiennent dans 07:00 → 07:55 ==');
{
  /* le modèle de test123 : une série lourde ≈ 35 s, explosive ≈ 15 s, d'isolation ≈ 40-45 s, le cou 40 s (80 s des deux
     côtés), le split squat 90 s (les deux jambes), un round de sac 180 s ; l'échauffement 7 min, 1 min par changement de poste */
  const serie = { 'Tractions': 35, 'Développé incliné haltères': 40, 'Rowing haltère poitrine appuyée': 40, 'Développé militaire haltères debout': 40,
                  'Élévations latérales': 45, 'Curl incliné haltères': 40, 'Flexion du cou': 40, 'Extension du cou': 40, 'Dips': 35,
                  'Sauts sur box': 15, 'Squat barre': 35, 'Soulevé de terre barre hexagonale': 30, 'Inclinaisons latérales du cou': 80, 'Sac · rounds techniques': 180 };
  const sec = t => { const m = /(\d+)\s*min(?:\s*(\d+))?/.exec(t), x = /(\d+)\s*s/.exec(t); return m ? Number(m[1]) * 60 + Number(m[2] || 0) : (x ? Number(x[1]) : 0); };
  const tours = e => Number(e.reps.split('×')[0]);
  const duree = (s, approche) => {
    let total = 7 * 60 + approche, ex = s.exercises, k = 0;
    for(let i = 0; i < ex.length; k++){
      const [r1, r2] = String(s.repos[k] || '60 s').split('/').map(sec);
      if(i + 1 >= ex.length || /^Sac/.test(ex[i + 1].name) && /^Sac/.test(ex[i].name)){ const n = tours(ex[i]); total += n * serie[ex[i].name] + (n - 1) * r1; i++; }
      else if(/^Sac/.test(ex[i].name)){ const n = tours(ex[i]); total += n * serie[ex[i].name] + (n - 1) * r1; i++; }
      else {
        const A = ex[i], B = ex[i + 1], n = Math.max(tours(A), tours(B));
        for(let j = 0; j < n; j++){ if(j < tours(A)) total += serie[A.name] + r1; if(j < tours(B)) total += serie[B.name] + (j < n - 1 ? r2 : 0); }
        i += 2;
      }
      if(i < ex.length) total += 60;
    }
    return Math.round(total / 60);
  };
  const lundi = duree(hv, 0), mardi = duree(bc, 120);
  ok(lundi <= 55, 'lundi : environ ' + lundi + ' min (les dips, 35 s la série, remplacent les face pulls, 45 s)');
  ok(mardi <= 55, 'mardi : environ ' + mardi + ' min, les deux séries d\'approche de la barre hexagonale comprises, plus les bandes et les gants');
}

console.log('\n== 5) Les dips partagent leur progression, comme les tractions ==');
{
  const c = await fr.evaluate(() => { const s = window.__bcSessionsSport().filter(x => x.type === 'Haut volume')[0]; return window.__bcCibleProchaine(s.exercises[8]); });
  ok(c.charge === 0 && c.series.join('/') === '13/13/13' && !c.monter, 'lundi 21 décembre : après 12/12/12 au poids du corps le jeudi 17, la cible des dips est 13/13/13 (' + c.series.join('/') + ' @ ' + c.charge + ' kg)');
}

console.log('\n== 6) La carte du lundi et l\'aide de l\'onglet Sport ==');
{
  await fr.evaluate(() => document.querySelector('.nav-btn[data-page="sport"]').click());
  await page.waitForTimeout(400);
  const carte = await fr.evaluate(() => (document.querySelector('.sport-card.today') || {}).innerText || '');
  ok(/5 · Dips, seul repos 90 s/.test(carte.replace(/\s+/g, ' ')) && /Développé militaire haltères debout/.test(carte), 'la carte du lundi : « 5 · Dips, seul, repos 90 s » et le développé debout');
  const aide = await fr.evaluate(() => document.body.innerHTML);
  ok(/Soulevé de terre à la barre hexagonale \(mardi\)/.test(aide) && /Sans barre hexagonale : le soulevé de terre classique/.test(aide) && /garde une ou deux reps en réserve/.test(aide), 'l\'aide : la technique de la barre hexagonale, la variante sans elle, la prudence tant que le médecin n\'a pas vu la poitrine');
  ok(/Développé militaire debout et dips \(lundi\)/.test(aide) && !/soulevé de terre roumain\)/.test(aide), 'l\'aide : le développé debout et les dips du lundi ; plus de « soulevé de terre roumain » dans les repos');
}
await ctx.close();

await browser.close();
console.log(errs ? '\nÉCHEC : ' + errs + ' erreur(s)' : '\nTOUT EST VERT');
process.exit(errs ? 1 : 0);
