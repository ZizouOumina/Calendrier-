/* Lot 27 — le premier matin, et les trois écrans.
   A) le 14 au réveil : aucun objectif en faux retard, et le réacteur annonce le jour 1 ;
   D) la barre du bas ramène l'onglet actif dans le champ de vision sur iPhone ;
   E) une carte Insights muette dit à quelle date elle s'allumera ;
   G) les cibles tactiles font 44 px sur écran tactile. */
import { chromium } from 'playwright';
const URL = 'http://127.0.0.1:8199/host.html';
let errs = 0;
const ok = (c,m) => { if(c) console.log('  ok  '+m); else { errs++; console.log('  FAIL '+m); } };
const browser = await chromium.launch();
async function ouvrir(quand, local, vue){
  const ctx = await browser.newContext({ viewport: vue || {width:1440,height:1000}, timezoneId:'Europe/Madrid', locale:'fr-FR',
                                         hasTouch: !!(vue && vue.width <= 1024) });
  await ctx.addInitScript(() => { window.claude = undefined; });
  if(local) await ctx.addInitScript(x => { Object.keys(x).forEach(k => localStorage.setItem(k, JSON.stringify(x[k]))); }, local);
  const page = await ctx.newPage();
  page.on('pageerror', e => { errs++; console.log('  PAGEERROR: ' + e.message); });
  await page.clock.install({ time: new Date(quand) });
  await page.goto(URL, {timeout:20000}).catch(() => {});
  await page.frameLocator('#f').locator('#dash-focus').waitFor({ state:'attached', timeout:15000 });
  const fr = page.frames().find(x => x.url().includes('batcave.html'));
  await fr.evaluate(() => { document.querySelectorAll('.overlay').forEach(o => o.hidden = true); });
  await page.waitForTimeout(350);
  return { ctx, page, fr };
}

console.log('\n== 311) Le 14 au réveil : aucun objectif en retard des jours d\'avant ==');
{
  /* Un objectif « Projets perso » qui court du 1er au 30 septembre : les projets perso ne
     sont prévus QUE du 1er au 13, avant que le programme commence. Sans garde-fou, le 14
     au matin la période paraît écoulée à 100 % et l'objectif s'affiche en retard de sa
     cible entière — un échec pour des journées où la Batcave ne servait pas encore. */
  const objectifs = { liste: [
    {id:'o1', titre:'Projets perso', cle:'projets_h', debut:'2026-09-01', fin:'2026-09-30', auto:true},
    {id:'o2', titre:'Révision', cle:'revision_h', debut:'2026-09-14', fin:'2026-09-30', auto:true}
  ]};
  const { ctx, fr } = await ouvrir('2026-09-14T06:45:00+02:00', {'batcave-objectifs': objectifs});
  const cmp = await fr.evaluate(() => window.__bcObjectifs().map(o => {
    const c = window.__bcComparer(o);
    return {titre:o.titre, attendu: Math.round(c.attendu * 10) / 10, statut: c.statut};
  }));
  const proj = cmp.filter(o => o.titre === 'Projets perso')[0];
  ok(proj && proj.attendu === 0, 'au matin du 14, rien n\'est encore attendu sur septembre : ' + JSON.stringify(proj));
  ok(cmp.every(o => o.statut !== 'retard'), 'aucun objectif ne s\'ouvre en retard le premier jour : ' + JSON.stringify(cmp));
  await ctx.close();
}

console.log('\n== 312) Le réacteur annonce le jour 1, pas un « 0 % » ==');
{
  /* le jour 1 est le mardi 29 (depuis le 28 septembre au soir), premier jour du programme */
  const { ctx, fr, page } = await ouvrir('2026-12-02T07:20:00+01:00');   /* jour 1 (30 novembre : mercredi 2 décembre, « décale. », de nouveau verrouille ; 26 novembre : samedi 28, « une derniere fois », verrouille ; 24 novembre : mardi 24, verrouille ; 19 novembre : vendredi 20 ; 18 novembre : jeudi 19 ; 15 novembre : lundi 16 ; 13 novembre : samedi 14 ; 12 novembre : vendredi 13 ; 11 novembre : jeudi 12) */
  let v = await fr.evaluate(() => ({
    num: document.getElementById('dash-score-num').textContent,
    unite: document.getElementById('dash-score-unit').textContent,
    note: document.getElementById('dash-score-detail').textContent,
    hors: document.getElementById('dash-score-note').textContent
  }));
  /* 172 et non 174 : le depart a glisse au 24 septembre, et le 14 mars ne bouge pas --
     c'est la fin de la saison, pas une duree a reporter. */
  /* 167 depuis le 28 septembre au soir : le depart au mardi 29, le 14 mars toujours fixe. */
  /* 149 depuis le 16 octobre : le depart au samedi 17, le 14 mars toujours fixe.
     146 depuis le 19 octobre : le depart au mardi 20.
     145 depuis le 21 octobre : le depart au mercredi 21. 144 le meme jour : au jeudi 22. 134 depuis le 31 octobre : au dimanche 1er novembre. */
  /* 123 depuis le 11 novembre : le depart au jeudi 12, le 14 mars toujours fixe. 122 depuis le 12 : le vendredi 13. 121 depuis le 13 : le samedi 14. 119 depuis le 15 : le lundi 16. */
  /* 15 novembre, tard le soir : la saison va jusqu'au 6 juin (l'horizon des objectifs, « 72 kg en juin ») -- 200 jours depuis
     le jeudi 19, 199 depuis le vendredi 20 (19 novembre), 195 depuis le mardi 24 (24 novembre), 191 depuis le samedi 28 (26 novembre), 187 depuis le mercredi 2 décembre (30 novembre). */
  ok(v.num === '1' && v.unite === '/187', 'le premier matin affiche « 1/187 » — 2 déc. → 6 juin, pas « 0 % » (' + v.num + v.unite + ')');
  ok(/Premier jour du programme/.test(v.note) && !/À reprendre/.test(v.note), 'la note dit ce que c\'est : ' + v.note);
  ok(v.hors === v.note, 'la même note existe hors de l\'anneau, pour le téléphone');

  /* 17 novembre : une case de « Ma journée » ne touche plus le score -- la séance et le sommeil, oui */
  const lire = () => fr.evaluate(() => ({ num: document.getElementById('dash-score-num').textContent,
                                          unite: document.getElementById('dash-score-unit').textContent,
                                          note: document.getElementById('dash-score-detail').textContent }));
  await fr.evaluate(() => { window.__bcJournee.rendre(); document.querySelector('#mj-corps input[data-mj-hab]').click(); });
  await page.waitForTimeout(350);
  v = await lire();
  ok(v.num === '1' && v.unite === '/187', 'une case cochée dans « Ma journée » ne touche pas le score : toujours « 1/187 »');
  await ctx.close();
}
{
  /* 24 novembre : le mardi 24, jour 1, a la salle -- la premiere serie se coche ce matin-la, la seance de reference */
  /* 26 novembre : le samedi 28, jour 1, a la salle (Bas · charnière) -- meme geste, meme matin */
  /* 30 novembre : jour 1 au mercredi 2 decembre -- un jour off en salle (le JJB) ; la premiere serie se coche le
     lendemain, jeudi 3, la seance de reference (Haut lourd) : le matin du jour 2, rien n'est encore saisi */
  const { ctx, fr, page } = await ouvrir('2026-12-03T07:20:00+01:00');
  await fr.evaluate(() => { const cb = document.querySelector('#sport-grid .sport-card.today input[data-sport]'); if(cb) cb.click(); });
  await page.waitForTimeout(350);
  const v = await fr.evaluate(() => ({ num: document.getElementById('dash-score-num').textContent, unite: document.getElementById('dash-score-unit').textContent,
                                       note: document.getElementById('dash-score-detail').textContent }));
  ok(v.unite === '%' && Number(v.num) > 0, 'dès la première série cochée à la salle (jeudi 3), c\'est un vrai score : ' + v.num + v.unite);
  ok(/la séance et le sommeil/.test(v.note), 'et la note redevient celle du score : ' + v.note);
  await ctx.close();
}

console.log('\n== 313) Une carte Insights muette dit quand elle s\'allume ==');
{
  const { ctx, fr } = await ouvrir('2026-09-14T06:45:00+02:00');
  const ins = await fr.evaluate(() => window.__bcInsights().map(i => ({t:i.title, s:i.score, txt:i.text})));
  const muettes = ins.filter(i => i.s === 0);
  ok(muettes.length >= 4, muettes.length + ' cartes sont encore muettes le premier jour — c\'est normal');
  /* Toute carte muette doit dire quand elle parlera. Quand c'est le TEMPS qui manque, elle
     donne une date ; quand c'est une donnée qu'on n'a pas encore saisie (les échéances de
     partiels), aucune date n'existe : elle nomme alors ce qu'il manque. */
  const muettes2 = muettes.filter(i => !/s’allume/.test(i.txt)).map(i => i.t);
  ok(muettes2.length === 0, 'chacune dit quand elle s\'allume' + (muettes2.length ? ' — sauf : ' + muettes2.join(', ') : ''));
  const dates = muettes.map(i => (i.txt.match(/s’allume au plus tôt le ([^,]+),/) || [])[1]).filter(Boolean);
  ok(dates.length >= muettes.length - 1 && dates.every(d => /\d/.test(d)), dates.length + ' cartes sur ' + muettes.length + ' donnent une vraie date : ' + [...new Set(dates)].join(' · '));
  const sansDate = muettes.filter(i => !/au plus tôt le /.test(i.txt));
  ok(sansDate.every(i => /onglet [ÉE]tudes/.test(i.txt)), 'celle qui ne peut pas dater dit ce qu\'il lui manque : ' + (sansDate.map(i => i.t).join(', ') || 'aucune'));
  await ctx.close();
}

console.log('\n== 314) iPhone : le Plan du jour passe devant le réacteur ==');
{
  const { ctx, fr } = await ouvrir('2026-09-14T06:45:00+02:00', null, {width:390,height:844});
  const pos = await fr.evaluate(() => {
    const plan = document.querySelector('.dash-wall > .mon-plan').getBoundingClientRect();
    const cent = document.querySelector('.dash-wall > .mon-central').getBoundingClientRect();
    const anneau = document.querySelector('.mon-central > .reactor').getBoundingClientRect();
    return {plan: Math.round(plan.top), central: Math.round(cent.top), anneau: Math.round(anneau.width),
            note: getComputedStyle(document.getElementById('dash-score-note')).display};
  });
  ok(pos.plan < pos.central, 'le Plan du jour est au-dessus de l\'écran central (' + pos.plan + ' < ' + pos.central + ')');
  ok(pos.anneau <= 130, 'l\'anneau tient en ' + pos.anneau + ' px et ne mange plus l\'écran');
  ok(pos.note === 'block', 'la note du score est visible hors de l\'anneau');
  await ctx.close();
}

console.log('\n== 315) iPhone : la barre du bas ramène l\'onglet actif sous les yeux ==');
{
  const { ctx, fr, page } = await ouvrir('2026-09-14T06:45:00+02:00', null, {width:390,height:844});
  const rail = await fr.evaluate(() => { const s = document.querySelector('.sidebar'); return {sw:s.scrollWidth, cw:s.clientWidth, x:s.scrollLeft}; });
  ok(rail.sw > rail.cw + 40, 'la barre défile vraiment (' + rail.sw + ' px de contenu pour ' + rail.cw + ' visibles)');
  await fr.evaluate(() => document.querySelector('.nav-btn[data-page="courses"]').click());
  await page.waitForTimeout(700);
  const apres = await fr.evaluate(() => {
    const s = document.querySelector('.sidebar'), b = document.querySelector('.nav-btn[data-page="courses"]');
    const rs = s.getBoundingClientRect(), rb = b.getBoundingClientRect();
    return {defile: Math.round(s.scrollLeft), dedans: rb.left >= rs.left - 1 && rb.right <= rs.right + 1};
  });
  ok(apres.defile > 0 && apres.dedans, 'après un saut vers Courses, l\'onglet actif est dans le champ de vision (défilement ' + apres.defile + ' px)');
  await ctx.close();
}

console.log('\n== 316) Écran tactile : 44 px sous le doigt ==');
{
  const { ctx, fr, page } = await ouvrir('2026-09-14T06:45:00+02:00', null, {width:390,height:844});
  /* 17 novembre : les cases vivent dans « Ma journée » ; toute la ligne est un <label>, donc toute la ligne répond */
  const puce = await fr.evaluate(() => {
    document.querySelector('.nav-btn[data-page="journee"]').click();
    const lab = document.querySelector('#mj-cases li label');
    return {h: Math.round(lab.getBoundingClientRect().height), couvre: !!lab.querySelector('input[data-mj-hab]')};
  });
  ok(puce.h >= 44, 'une case de « Ma journée » fait ' + puce.h + ' px de haut (44 minimum)');
  ok(puce.couvre, 'toute la ligne répond au doigt, pas seulement la case');
  await fr.evaluate(() => document.querySelector('.nav-btn[data-page="sport"]').click());
  await page.waitForTimeout(500);
  const pas = await fr.evaluate(() => {
    const b = document.querySelector('.pas button');
    if(!b) return null;
    const r = b.getBoundingClientRect();
    return {w: Math.round(r.width), h: Math.round(r.height)};
  });
  ok(pas && pas.w >= 44 && pas.h >= 44, 'les touches +/− des séries font ' + (pas ? pas.w + '×' + pas.h : 'introuvables') + ' px');
  await ctx.close();
}

console.log('\n== 312b) Avant le premier jour, aucun bloc n\'est reproche ==');
/* Le 14 septembre est la rentree universitaire, mais le programme ouvre le 15 : la grille
   montre deja a quoi ressemble un lundi, et le plan du jour ouvrait sur « Bloc manque :
   50 min de revision non faites ». Un reproche pour une journee que l'application compte
   elle-meme comme hors plan -- exactement le faux echec que le jour 1 evite deja. */
{
  const { ctx, fr } = await ouvrir('2026-09-14T09:00:00+02:00');
  const t = await fr.evaluate(() => document.getElementById('dash-plan').innerText);
  ok(!/Bloc manqu\u00e9/.test(t), 'la veille du départ, aucun bloc manqué n\'est signalé');
  await ctx.close();
}
{
  /* Et des le jour 1, la detection reprend : un bloc echu et non fait est bien signale. */
  /* 4 decembre : la montee par paliers repart le samedi 5 -- du mercredi 2 (le jour 1, qui ne bouge pas) au vendredi 4,
     les jours ne doivent rien : aucun bloc manque. La detection reprend le samedi 5, sur le plancher du palier 1. */
  /* 8 decembre : la montee repart le mercredi 9 (« on commence tout demain ») -- du mercredi 2 au mardi 8, les jours ne
     doivent rien : le samedi 5, l'ancien depart, ne reproche plus rien non plus. La detection reprend le mercredi 9, sur
     le plancher du palier 1 (il s'arrete a 08:35). */
  const a = await ouvrir('2026-12-02T12:00:00+01:00');
  ok(!/Bloc manqu\u00e9/.test(await a.fr.evaluate(() => document.getElementById('dash-plan').innerText)), 'le mercredi 2 décembre à midi, avant le palier 1 : aucun bloc manqué n\'est signalé');
  await a.ctx.close();
  const b5 = await ouvrir('2026-12-05T12:00:00+01:00');
  ok(!/Bloc manqu\u00e9/.test(await b5.fr.evaluate(() => document.getElementById('dash-plan').innerText)), 'le samedi 5 décembre à midi, l\'ancien départ, avant le palier 1 : aucun bloc manqué n\'est signalé');
  await b5.ctx.close();
  /* 9 décembre, 05:30 : malade, « on commence tout jeudi » -- le mercredi 9 n'a plus de grille (GRILLES_DATEES : malade) :
     rien n'y est manqué ; le premier jour du palier 1 est le jeudi 10 */
  const b9 = await ouvrir('2026-12-09T12:00:00+01:00');
  ok(!/Bloc manqu\u00e9/.test(await b9.fr.evaluate(() => document.getElementById('dash-plan').innerText)), 'le mercredi 9 décembre à midi, malade, un jour sans grille : aucun bloc manqué n\'est signalé');
  await b9.ctx.close();
  /* 11 décembre : encore malade, « si je commence demain » -- le jeudi 10 ne doit plus rien (avant le palier 1), le vendredi 11
     n'a pas de grille ; le premier jour du palier 1 est le samedi 12 */
  const b10 = await ouvrir('2026-12-10T12:00:00+01:00');
  ok(!/Bloc manqu\u00e9/.test(await b10.fr.evaluate(() => document.getElementById('dash-plan').innerText)), 'le jeudi 10 décembre à midi, avant le palier 1 : aucun bloc manqué n\'est signalé');
  await b10.ctx.close();
  const b11 = await ouvrir('2026-12-11T12:00:00+01:00');
  ok(!/Bloc manqu\u00e9/.test(await b11.fr.evaluate(() => document.getElementById('dash-plan').innerText)), 'le vendredi 11 décembre à midi, malade, un jour sans grille : aucun bloc manqué n\'est signalé');
  await b11.ctx.close();
  const { ctx, fr } = await ouvrir('2026-12-12T12:00:00+01:00');
  const t = await fr.evaluate(() => document.getElementById('dash-plan').innerText);
  ok(/Bloc manqu\u00e9/.test(t), 'le samedi 12 décembre à midi, premier jour du palier 1, les blocs échus du plancher non faits sont de nouveau signalés');
  await ctx.close();
}

await browser.close();
console.log(errs ? '\n' + errs + ' ECHEC(S)' : '\nTOUT VERT');
process.exit(errs ? 1 : 0);
