/* L'heure de coucher annoncée sur le tableau de bord doit être celle DU JOUR.
   L'alerte « Hors rythme » calculait son déclenchement avec heureCoucher() mais affichait
   « 22h » en dur : une heure qui n'existe dans aucun planning depuis le passage à 21:30 en
   semaine et 21:00 le week-end. Le message contredisait donc son propre calcul. */
import { chromium } from 'playwright';
const URL = 'http://127.0.0.1:8199/host.html';
let errs = 0;
const ok = (c,m) => { if(c) console.log('  ok  '+m); else { errs++; console.log('  FAIL '+m); } };
const browser = await chromium.launch();

async function ouvrir(quand){
  const ctx = await browser.newContext({ viewport:{width:1440,height:900}, timezoneId:'Europe/Madrid', locale:'fr-FR' });
  const page = await ctx.newPage();
  page.on('pageerror', e => { errs++; console.log('  PAGEERROR: ' + e.message); });
  await page.clock.install({ time: new Date(quand) });
  await page.goto(URL);
  await page.frameLocator('#f').locator('#dash-plan').waitFor({ state:'attached', timeout:15000 });
  const fr = page.frames().find(x => x.url().includes('batcave.html'));
  await fr.evaluate(() => { const r = document.getElementById('ritual-dismiss'); if(r) r.click(); });
  await page.waitForTimeout(450);
  return { ctx, fr };
}
const plan = fr => fr.evaluate(() => document.getElementById('dash-plan').innerText);

/* tard dans la soirée, aucune révision saisie → l'alerte de rythme se déclenche à coup sûr */
{
  /* et la veille du jour 1, rien : la journée n'est pas dans le programme (18 novembre : le jour 1 au jeudi 19, la veille est le mercredi 18).
     26 novembre : le jour 1 au samedi 28 -- la veille est le vendredi 27.
     30 novembre : jour 1 au mercredi 2 décembre -- la veille est le mardi 1er. */
  const { ctx, fr } = await ouvrir('2026-12-01T20:00:00+01:00');
  const t = await plan(fr);
  ok(!/Hors rythme/.test(t) && !/Révision — /.test(t), 'mardi 1er décembre, veille du jour 1 : ni « Révision — … » ni « Hors rythme »');
  await ctx.close();
  /* 4 décembre : la montée repart le samedi 5 -- le vendredi 4 au soir, avant le palier 1, rien n'est dû non plus.
     8 décembre : la montée repart le mercredi 9 (« on commence tout demain ») -- le vendredi 4 reste avant le palier 1, et
     sa ligne annonce le mercredi 9 ; la veille est maintenant le mardi 8 : rien n'y est dû non plus.
     9 décembre, 05:30 : malade (« on commence tout jeudi ») -- la montée repart le jeudi 10 : le vendredi 4 et le mardi 8
     annoncent le jeudi 10 ; la veille est le mercredi 9, le jour malade : rien n'y est dû, et sa ligne dit le repos.
     11 décembre : encore malade (« si je commence demain ») -- la montée repart le samedi 12 : le vendredi 4, le mardi 8,
     le mercredi 9 (malade) et le jeudi 10 annoncent le samedi 12 ; la veille est le vendredi 11, malade lui aussi. */
  const v = await ouvrir('2026-12-04T20:00:00+01:00');
  const tv = await plan(v.fr);
  ok(!/Hors rythme/.test(tv) && !/Révision — /.test(tv) && /Le palier 1 commence samedi 12 décembre/.test(tv), 'vendredi 4 décembre, avant le palier 1 : ni « Révision — … » ni « Hors rythme », et la ligne du palier le dit');
  await v.ctx.close();
  const w = await ouvrir('2026-12-08T20:00:00+01:00');
  const tw = await plan(w.fr);
  ok(!/Hors rythme/.test(tw) && !/Révision — /.test(tw) && /Le palier 1 commence samedi 12 décembre/.test(tw), 'mardi 8 décembre, avant le palier 1 : ni « Révision — … » ni « Hors rythme », et la ligne du palier le dit');
  await w.ctx.close();
  const x = await ouvrir('2026-12-09T20:00:00+01:00');
  const tx = await plan(x.fr);
  ok(!/Hors rythme/.test(tx) && !/Révision — /.test(tx) && /Malade : aujourd’hui, repos, rien n’est demandé/.test(tx) && /Le palier 1 commence samedi 12 décembre/.test(tx), 'mercredi 9 décembre, malade : ni « Révision — … » ni « Hors rythme », la ligne dit le repos et le samedi 12 (' + tx.replace(/\s+/g, ' ').slice(0, 160) + ')');
  await x.ctx.close();
  const y = await ouvrir('2026-12-10T20:00:00+01:00');
  const ty = await plan(y.fr);
  ok(!/Hors rythme/.test(ty) && !/Révision — /.test(ty) && !/Malade/.test(ty) && /Le palier 1 commence samedi 12 décembre/.test(ty), 'jeudi 10 décembre, rien de fait, avant le palier 1 : ni « Révision — … » ni « Hors rythme », la ligne du palier annonce le samedi 12');
  await y.ctx.close();
  const z = await ouvrir('2026-12-11T20:00:00+01:00');
  const tz = await plan(z.fr);
  ok(!/Hors rythme/.test(tz) && !/Révision — /.test(tz) && /Malade : aujourd’hui, repos, rien n’est demandé/.test(tz) && /Le palier 1 commence samedi 12 décembre/.test(tz), 'vendredi 11 décembre, malade, veille du palier 1 : ni « Révision — … » ni « Hors rythme », la ligne dit le repos et le samedi 12 (' + tz.replace(/\s+/g, ' ').slice(0, 160) + ')');
  await z.ctx.close();
}
/* 15 novembre : avant le jour 1 (lundi 16), le plan ne reproche plus rien -- les jours se lisent donc dans le programme,
   ou le coucher est a 21:35 tous les soirs, le week-end compris. */
/* 4 décembre : la montée par paliers repart le samedi 5 -- du mercredi 2 au vendredi 4 les jours ne doivent rien (ni
   « Révision — … » ni alerte) ; les quatre jours se lisent donc dans la première semaine à la grille entière, celle du 14.
   8 décembre : la montée repart le mercredi 9 -- les jours ne doivent rien jusqu'au mardi 8, et la grille entière revient le
   vendredi 18. Les mêmes dates tiennent : le mercredi 16 est au palier 3 (80 % de la grille : un plancher d'école, pas fait à 20:00 --
   l'alerte se déclenche), le vendredi 18, le samedi 19 et le dimanche 20 sont à la grille entière. */
const JOURS = [
  ['mercredi',  '2026-12-16T20:00:00+01:00', '21:35'],
  ['vendredi',  '2026-12-18T19:00:00+01:00', '21:35'],
  ['samedi',    '2026-12-19T20:00:00+01:00', '21:35'],
  ['dimanche',  '2026-12-20T19:00:00+01:00', '21:35']
];

console.log('\n== 93) L\'alerte de rythme annonce le coucher du jour ==');
for(const [nom, quand, attendu] of JOURS){
  const { ctx, fr } = await ouvrir(quand);
  const t = await plan(fr);
  ok(/Hors rythme/.test(t), nom + ' : l\'alerte de rythme est bien déclenchée');
  ok(t.includes('coucher prévu (' + attendu + ')'), nom + ' : coucher annoncé à ' + attendu);
  ok(!/\(22h\)|22:00/.test(t), nom + ' : plus aucune trace de 22h');
  await ctx.close();
}

console.log('\n== 94) Aucune heure de coucher écrite en dur dans le code ==');
{
  const { ctx, fr } = await ouvrir(JOURS[0][1]);
  /* le seul « 22:00 » toléré est le repli défensif de heureCoucher(), jamais un texte affiché */
  const dur = await fr.evaluate(() => {
    const src = document.documentElement.outerHTML;
    return (src.match(/coucher prévu \(2\dh?\d*\)/g) || []);
  });
  ok(dur.length === 0, 'aucun « coucher prévu (…) » figé dans le HTML rendu');
  await ctx.close();
}

await browser.close();
console.log(errs ? '\n' + errs + ' ÉCHEC(S)' : '\nTOUT VERT');
process.exit(errs ? 1 : 0);
