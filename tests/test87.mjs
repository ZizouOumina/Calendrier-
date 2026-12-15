/* ===== 285) Le semestre 2, et les jours ouvrés sans cours =====

   Deux choses nouvelles dans la grille, et elles ne sont pas de la meme nature.

   Le SEMESTRE est dans la grille de BASE : 24 h de cours par semaine a partir du
   25 janvier, mardi et mercredi jusqu'a 21:30, et le lundi qui redemarre a 15:30. Il ne
   pouvait pas etre une periode : periodeGrille ne rend qu'une periode par date et la
   phase 3 court jusqu'au 14 mars -- un « semestre 2 » range parmi les periodes aurait
   masque la phase 3 pendant sept semaines. Ce test verifie precisement ce chevauchement.

   Les JOURS SANS COURS liberent la plage de cours : annale complete, correction, puis les
   blocs de projet de la phase en cours -- et le soir du week-end, diner a 19:00, coucher
   a 21:00. Ce qui compte : aucun bloc n'est pose deux fois dans la meme journee, les
   phases Español et le mode partiels s'appliquent par-dessus sans configuration en plus,
   et le coucher, le lever et la cible de sommeil suivent la DATE et non le jour de la
   semaine. */
import { chromium } from 'playwright';
const URL = 'http://127.0.0.1:8199/host.html';
let errs = 0;
const ok = (c,m) => { if(c) console.log('  ok  '+m); else { errs++; console.log('  FAIL '+m); } };
const browser = await chromium.launch();

const SANS19 = {'batcave-jours-sans-cours': {ajoutes:['2026-12-21'], retires:[]}};   /* 19 octobre : le 19 est avant le jour 1 (mardi 20) -- c'est le lundi 26. 21 octobre : le JJB commence le 28 -- le lundi 2 novembre */
/* 14 décembre, vers 18:05 : le lundi 14 est écrit en entier (REVEILS_DATES, des 24:00 : épuisé, au lit à 20:40) -- sa grille ne
   suit plus les jours sans cours ; le lundi déclaré sans cours devient le 21, un lundi du rattrapage lui aussi */
async function ouvrir(quand, seed){
  const ctx = await browser.newContext({viewport:{width:1440,height:900}, timezoneId:'Europe/Madrid', locale:'fr-FR'});
  await ctx.addInitScript(() => { window.claude = undefined; });
  if(seed) await ctx.addInitScript(x => { Object.keys(x).forEach(k => localStorage.setItem(k, JSON.stringify(x[k]))); }, seed);
  const page = await ctx.newPage();
  page.on('pageerror', e => { errs++; console.log('  PAGEERROR: ' + e.message); });
  await page.clock.install({ time: new Date(quand) });
  await page.goto(URL, {timeout:25000});
  await page.frameLocator('#f').locator('#dash-plan').waitFor({ state:'attached', timeout:20000 });
  const fr = page.frames().find(x => x.url().includes('batcave.html'));
  await fr.evaluate(() => { const r = document.getElementById('ritual-dismiss'); if(r) r.click(); });
  await page.waitForTimeout(300);
  return { ctx, page, fr };
}
/* la grille du jour a une date, sous forme « HH:MM Libellé » */
const jour = (fr, iso) => fr.evaluate(i => {
  const cle = window.__bcCle(new Date(i + 'T12:00:00').getDay());
  return window.__bcGrille(cle, i).map(b => b[0] + ' ' + b[1]);
}, iso);
const infos = (fr, iso) => fr.evaluate(i => {
  const cle = window.__bcCle(new Date(i + 'T12:00:00').getDay());
  return { cle, sem: (window.__bcSemestre(i) || {}).id || null, sans: window.__bcSansCours(i),
           per: (window.__bcPeriode(i) || {}).id || null,
           lever: window.__bcLever(cle, i), coucher: window.__bcCoucher(cle, i),
           sommeil: Math.round(window.__bcSommeilCible(i) * 100) / 100,
           cible: window.__bcCibleJour(cle, i) };
}, iso);

console.log('\n== 285) Le semestre 2 : 24 h de cours, mardi et mercredi jusqu\'a 21:30 ==');
{
  const { ctx, fr } = await ouvrir('2027-02-02T09:00:00+01:00');
  const lu = await infos(fr, '2027-02-01'), ma = await infos(fr, '2027-02-02');
  const me = await infos(fr, '2027-02-03'), je = await infos(fr, '2027-02-04'), ve = await infos(fr, '2027-02-05');
  ok([lu, ma, me, je, ve].every(x => x.sem === 's2'), 'du 1er au 5 février, semestre 2 : ' + [lu, ma, me, je, ve].map(x => x.sem).join('/'));

  const gl = await jour(fr, '2027-02-01');
  ok(gl.includes('15:30 Cours') && gl.includes('19:30 Trajet retour'),
     'lundi : le cours redémarre à 15:30 (il était à 17:30 au semestre 1) et finit à 19:30');
  ok(!gl.some(x => /Projets perso 4/.test(x)),
     'lundi : les deux heures libres de l\'après-midi du semestre 1 ont disparu — plus de Projets perso 4');

  const gm = await jour(fr, '2027-02-02');
  ok(gm.includes('15:30 Cours') && gm.includes('21:30 Trajet retour') && gm.includes('22:00 Dîner') && gm.includes('22:40 Coucher'),
     'mardi : cours 15:30 → 21:30, dîner 22:00, coucher 22:40');
  ok(!gm.some(x => /Clore le cours du jour/.test(x)),
     'mardi : aucun bloc de travail le soir — il n\'y a plus de soir');
  const gme = await jour(fr, '2027-02-03');
  ok(gme[0] === '06:30 Douche + préparation' && gme.includes('21:30 Trajet retour'),
     'mercredi : lever à 06:30 (le créneau Anki de 05:30 saute après une nuit courte) et cours jusqu\'à 21:30');

  ok(ma.coucher === '22:40' && me.coucher === '22:40' && lu.coucher === '21:35' && je.coucher === '21:35',
     'le coucher suit la DATE : 22:40 mardi et mercredi, 21:35 lundi et jeudi (' + [lu, ma, me, je].map(x => x.coucher).join('/') + ')');
  ok(me.lever === '06:30' && ma.lever === '05:30', 'le lever suit la date aussi : 06:30 le mercredi, 05:30 le mardi');
  /* 7,92 h le mardi depuis le 22 septembre : la cible se lit sur le coucher de la VEILLE,
     et le lundi est passe de 21:55 a 21:35. 21:35 -> 05:30 = 7 h 55 = 7,92 h. */
  ok(ma.sommeil === 7.92 && me.sommeil === 7.83 && je.sommeil === 6.83,
     'la cible de sommeil est celle que l\'emploi du temps permet, pas 8 h : ' + [ma, me, je].map(x => x.sommeil).join(' / ') + ' h');
  /* 30 octobre : la salle a 07:00 -- le trajet prend une demi-heure d'etude a chacun des deux matins (265 -> 236, 285 -> 256). */
  ok(ma.cible.rev === 236 && lu.cible.rev === 256,
     'mardi perd le bloc « Question ouverte ou autre » du soir : 236 min de révision contre 256 le lundi (305 avant que « Clore le cours » passe à vingt minutes, 19 octobre, puis la salle à 07:00, 30 octobre) (' + ma.cible.rev + ' / ' + lu.cible.rev + ')');
  await ctx.close();
}

console.log('\n== 286) Le semestre 2 tourne sans phase Español : tout est en projets ==');
{
  const { ctx, fr } = await ouvrir('2027-02-02T09:00:00+01:00');
  const v = await fr.evaluate(() => ({
    p25: (window.__bcPeriode('2027-01-25') || {}).id || null,
    p314: (window.__bcPeriode('2027-03-14') || {}).id || null,
    p315: (window.__bcPeriode('2027-03-15') || {}).id || null,
    es: (window.__bcGrille('tuesday', '2027-02-02').find(b => b[0] === '13:00') || [])[1],
    apres: (window.__bcGrille('tuesday', '2027-03-16').find(b => b[0] === '13:00') || [])[1]
  }));
  ok(v.p25 === null && v.p314 === null, 'du 25 janvier au 14 mars, plus aucune phase Español (' + v.p25 + ' / ' + v.p314 + ')');
  ok(v.es === 'Projets perso 1', 'le bloc de 13:00 est un bloc de projets un mardi du semestre 2 (' + v.es + ')');
  ok(v.p315 === null && v.apres === 'Projets perso 1', 'le 15 mars ne change rien : le bloc est déjà aux projets');
  await ctx.close();
}

console.log('\n== 287) Un jour sans cours : la plage se libère, sans jamais doubler un bloc ==');
{
  /* 12 octobre : le jour 1 passe au mardi 13 -- le lundi 12 (Fiesta Nacional) est avant le
     programme, ou aucun jour n'est sans cours. Aucun ferie ne tombe ensuite dans la phase
     Español : on declare le lundi 19 sans cours, la meme journee (lundi, phase 1, pas de JJB). */
  /* 19 octobre : le jour 1 passe au mardi 20 -- le lundi 19 est avant le programme. Le lundi
     declare sans cours devient le 26, premier jour de JJB : le club garde sa matinee. */
  const { ctx, fr } = await ouvrir('2026-12-21T09:00:00+01:00', SANS19);
  const i = await infos(fr, '2026-12-21'), g = await jour(fr, '2026-12-21');
  /* 11 novembre : jour 1 au jeudi 12, la muscu et le JJB le lundi 16 -- le lundi declare sans cours devient le 16, dans le mois d'espagnol repris.
     18 novembre : jour 1 au jeudi 19 -- le lundi 16 est avant le programme ; le lundi declare sans cours devient le 23, premier lundi du mois repris.
     19 novembre : pas de JJB avant le 2 decembre -- le lundi declare sans cours devient le 14 decembre, un lundi de JJB encore dans le mois repris */
  /* 8 décembre, 23:45 : l'espagnol s'arrête le mardi 8 -- le lundi 14 est dans la période « boutique » (ses blocs sont des projets) */
  ok(i.sans === true && i.per === 'boutique-1', 'le lundi 21 décembre (déclaré sans cours) est sans cours, et dans la période boutique (' + i.per + ')');
  ok(!g.some(x => /Cours|Trajet cours|Trajet retour/.test(x)), 'plus de cours, plus de trajets : ' + g.slice(13, 16).join(' | '));
  /* 6 octobre : plus de JJB avant le 26, « Lire » prend la place du club a 10:20 ; la plage du soir
     passe donc au suivant, « Réexpliquer ». Toujours un seul « Lire » dans la journee. */
  /* 8 décembre au soir, le sprint du rattrapage : pas de JJB du 10 décembre au 3 janvier -- comme le 6 octobre, « Lire »
     prend la matinée du club à 10:20, et la plage libérée passe au suivant, « Réexpliquer ». */
  /* 15 décembre, 14:20 (« je veux pas de boutique jusque apres les exmanes ») : plus de bloc de projet jusqu'au dernier
     examen, le 20 janvier -- le bloc de 17:00 passe à l'étude ; après la collation, « Réexpliquer » commence plus tôt, à 17:00. */
  ok(g.includes('16:50 Collation entraînement') && g.includes('17:00 Réexpliquer') && !g.some(x => /Projets perso/.test(x))
     && g.filter(x => / Lire$/.test(x)).length === 1 && g.includes('10:20 Lire') && !g.some(x => /JJB|Trajet club/.test(x)),
     'la plage devient « Réexpliquer » dès 17:00, sans bloc de projet jusqu\'au dernier examen — sans JJB jusqu\'au 3 janvier, « Lire » prend la matinée du club à 10:20');
  ok(g.includes('19:00 Dîner') && g.includes('21:35 Coucher'), 'le soir : dîner 19:00, coucher 21:35 (la même heure tous les jours au régime combat)');
  /* 9 décembre, 05:30 : malade, « on commence tout jeudi » -- les lundis 14 et 21, le long bloc boutique de 15:00
     (Projets perso 4) va au rattrapage (GRILLES_DATEES : « Approfondir ») : il n'est reposé nulle part ailleurs, et
     « Approfondir » n'est qu'une fois dans la journée (la soirée du rattrapage prend un autre nom). */
  const pp4 = g.filter(x => /Projets perso 4$/.test(x)), appr = g.filter(x => / Approfondir$/.test(x));
  ok(pp4.length === 0 && appr.length === 1 && appr[0] === '15:00 Approfondir',
     'le bloc que le lundi du semestre 1 portait déjà à 15:00 (le 21, au rattrapage : « Approfondir ») n\'est pas reposé une seconde fois (' + pp4.concat(appr).join(' / ') + ')');
  ok(i.coucher === '21:35' && Math.abs(i.sommeil - 7.9167) < 0.01, 'coucher 21:35 et 7 h 55 au lit visées — la même nuit que les autres (' + i.coucher + ', ' + i.sommeil + ')');

  /* le jeudi 1er avril 2027 : sans cours, hors phase Español -- les blocs de projet restent des projets */
  const a = await jour(fr, '2027-04-01');
  ok(a.includes('15:00 Projets perso 4') && a.includes('16:00 Projets perso 5') && a.includes('17:00 Lire') && a.includes('18:00 Réexpliquer'),
     'hors phase, la plage libérée porte deux blocs de projet, Lire et Réexpliquer : ' + a.slice(-9, -5).join(' | '));
  const doublons = a.filter((x, k) => a.some((y, l) => l !== k && y.slice(6) === x.slice(6) && x.slice(6) !== 'Temps libre'));
  ok(doublons.length === 0, 'aucun libellé en double dans la journée' + (doublons.length ? ' : ' + doublons.join(' / ') : ''));

  /* le vendredi 26 mars 2027 (Semana Santa) : la Jumu'ah est intacte, PP1 du matin non redouble */
  const f = await jour(fr, '2027-03-26');
  ok(f.some(x => /Jumu'ah/.test(x)) && f.includes('11:20 Projets perso 1') && f.includes('15:00 Projets perso 4') && f.filter(x => /Projets perso 1$/.test(x)).length === 1,
     'le vendredi garde sa Jumu\'ah, et Projets perso 1 du matin n\'est pas redoublé l\'après-midi');
  await ctx.close();
}

console.log('\n== 288) L\'entre-deux des semestres se déduit des dates, il n\'est dans aucune liste ==');
{
  const { ctx, fr } = await ouvrir('2027-01-21T09:00:00+01:00');
  const v = await fr.evaluate(() => ({
    j19: window.__bcSansCours('2027-01-19'), j20: window.__bcSansCours('2027-01-20'),
    j22: window.__bcSansCours('2027-01-22'), j25: window.__bcSansCours('2027-01-25'),
    liste: window.__bcJoursSansCours(),
    g: window.__bcGrille('weekday', '2027-01-21').map(b => b[0] + ' ' + b[1])
  }));
  ok(v.j19 === false && v.j20 === true && v.j22 === true && v.j25 === false,
     'le 19 il y a cours, du 20 au 22 non, le 25 le semestre 2 démarre (' + [v.j19, v.j20, v.j22, v.j25].join('/') + ')');
  ok(!v.liste.ajoutes.length && !v.liste.retires.length, 'et rien n\'a été saisi pour cela : c\'est déduit des dates de semestre');
  /* le regime combat court jusqu'au 24 janvier, veille du S2 : coucher 21:35, pas 21:00 */
  ok(v.g.includes('15:00 Projets perso 4') && v.g.includes('18:00 Réexpliquer') && v.g.includes('21:35 Coucher'), 'le jeudi 21 janvier a bien l\'agenda d\'un jour sans cours du régime combat (coucher 21:35)');
  await ctx.close();
}

console.log('\n== 289) Le mode partiels passe devant, même un jour sans cours ==');
{
  /* un examen le 4 janvier 2027 ouvre les partiels du 28 decembre au 4 janvier : le
     28 decembre est un lundi de vacances de Noel ET en mode partiels. Les partiels passent
     devant les vacances : la semaine d'un examen, on travaille. Depuis le 23 septembre, ce
     travail est simplement la journee sans cours -- plus de grille « ciblée ». */
  /* 30 novembre : jour 1 au mercredi 2 decembre -- le mois d'espagnol va jusqu'au vendredi 1er janvier : le lundi 28 decembre
     porte encore ses blocs d'espagnol. Le lundi de vacances d'apres le mois est le 4 janvier : un examen le lundi 11 ouvre
     les partiels du 4 au 11, et le 4 est un lundi de vacances de Noel ET en mode partiels. */
  const { ctx, fr } = await ouvrir('2027-01-04T09:00:00+01:00', {'batcave-examens':{'Anatomía I':'2027-01-11'}});
  const v = await fr.evaluate(() => ({
    p: (window.__bcPeriode('2027-01-04') || {}).id || null, sans: window.__bcSansCours('2027-01-04'),
    g: window.__bcGrille('monday', '2027-01-04').map(b => b[0] + ' ' + b[1]),
    c: window.__bcCibleJour('monday', '2027-01-04')
  }));
  ok(v.p === 'partiels' && v.sans === true, 'le 4 janvier : sans cours ET en mode partiels');
  ok(v.g.includes('05:30 Anki 1') && v.g.includes('09:00 Étudier en avance') && v.g.includes('13:00 Question ouverte ou autre'),
     'les vacances ne gagnent pas : la matinée de travail est là, avec le JJB du lundi (' + v.g.filter(x => /07:20|09:20|11:20/.test(x)).join(' · ') + ')');
  /* 13 décembre, 05:15 (« minimum 10h par jour ») : jusqu'au 20 janvier, la salle est en pause et l'étude prend les blocs de
     projets et la soirée jusqu'à 10 h (ETUDE_INTENSIVE) -- 07:20 Anki 2 à la place de la salle, 17:00 « Simulation dentaire »
     à la place de Projets perso 5 */
  ok(!v.g.some(x => /Sport|Trajet salle/.test(x)) && v.g.includes('07:20 Anki 2') && v.g.includes('17:00 Simulation dentaire') && v.g.includes('21:35 Coucher'),
     'c\'est la journée sans cours d\'un lundi, à l\'étude intensive : pas de salle (07:20 Anki 2), l\'après-midi à l\'étude, coucher 21:35 (' + v.g.filter(x => /^0[79]:|^1[5-9]:/.test(x)).join(' · ') + ')');
  ok(!v.g.some(x => /ciblée|Fiches de synthèse|Español/.test(x)), 'ni bloc « ciblé », ni bloc Español (le mois d\'espagnol a fini le vendredi 1er janvier)');
  ok(v.c.proj === 0 && v.c.rev > 0, 'la cible du jour suit cette grille : révision ' + v.c.rev + ' min, projets sans cible (' + v.c.proj + ')');
  await ctx.close();
}

console.log('\n== 290) L\'en-tête « Emploi du temps » lit la plage dans la grille ==');
{
  const { ctx, fr } = await ouvrir('2027-02-02T09:00:00+01:00');
  const a = await fr.evaluate(() => document.getElementById('cal-schedule-label').textContent);
  ok(/mardi \(cours 15:30 → 21:30\)/.test(a), 'un mardi du semestre 2 : « ' + a + ' »');
  await ctx.close();
}
{
  const { ctx, fr } = await ouvrir('2026-12-21T09:00:00+01:00', SANS19);
  const b = await fr.evaluate(() => ({ l: document.getElementById('cal-schedule-label').textContent,
                                       g: document.querySelector('#bc-grille .v').textContent }));
  ok(/lundi \(pas de cours\)/.test(b.l), 'un lundi sans cours : « ' + b.l + ' »');
  ok(/pas de cours/.test(b.g), 'le relevé GRILLE du tableau de bord le dit aussi : « ' + b.g + ' »');
  await ctx.close();
}
{
  const { ctx, fr } = await ouvrir('2026-09-18T09:00:00+02:00');
  const c = await fr.evaluate(() => document.getElementById('cal-schedule-label').textContent);
  ok(/vendredi \(Jumu'ah · cours 15:30 → 19:30\)/.test(c), 'le vendredi garde sa mention Jumu\'ah devant la plage : « ' + c + ' »');
  await ctx.close();
}

await browser.close();
console.log(errs ? '\n' + errs + ' ECHEC(S)' : '\nTOUT VERT');
process.exit(errs ? 1 : 0);
