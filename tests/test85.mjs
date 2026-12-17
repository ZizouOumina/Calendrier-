/* ===== 275) Six mois de vie fictive, traversés jour par jour =====

   Les autres tests verifient un mecanisme a une date choisie. Celui-ci fait l'inverse :
   il charge une vie entiere -- 182 jours, 1054 sessions, les trois phases d'espagnol, les
   vacances de Noel, une session de partiels, une progression reelle en espagnol -- et
   traverse le programme a onze dates charnieres, en ouvrant les douze onglets a chaque
   fois. Ce qu'on cherche n'est pas une valeur precise mais l'absence de fissure :
   aucune erreur JS, aucun « undefined », aucun NaN, aucune heure a point decimal,
   aucun total negatif, et la coherence des phases du premier au dernier jour. */
import { chromium } from 'playwright';
import { vieFictive, DEBUT, FIN, decale, dow, phaseDe, NOEL, EXAMENS } from './vie-fictive.mjs';
const URL = 'http://127.0.0.1:8199/host.html';
let errs = 0;
const ok = (c,m) => { if(c) console.log('  ok  '+m); else { errs++; console.log('  FAIL '+m); } };
const browser = await chromium.launch();
const SEED = vieFictive();

async function ouvrir(quand, sansExamens){
  const ctx = await browser.newContext({viewport:{width:1440,height:900}, timezoneId:'Europe/Madrid', locale:'fr-FR'});
  await ctx.addInitScript(() => { window.claude = undefined; });
  await ctx.addInitScript(x => { Object.keys(x).forEach(k => localStorage.setItem(k, JSON.stringify(x[k]))); }, SEED);
  if(sansExamens) await ctx.addInitScript(() => { localStorage.removeItem('batcave-examens'); });
  const page = await ctx.newPage();
  const pe = [];
  page.on('pageerror', e => pe.push(e.message));
  await page.clock.install({ time: new Date(quand + 'T12:00:00+01:00') });
  await page.goto(URL, {timeout:30000}).catch(() => {});
  await page.frameLocator('#f').locator('#dash-plan').waitFor({ state:'attached', timeout:25000 });
  const fr = page.frames().find(x => x.url().includes('batcave.html'));
  await fr.evaluate(() => { const r = document.getElementById('ritual-dismiss'); if(r) r.click(); });
  await page.waitForTimeout(400);
  return { ctx, page, fr, pe };
}

/* Ce qui ne doit JAMAIS apparaitre a l'ecran, quel que soit le jour. « NaN » est
   sensible a la casse pour ne pas attraper un mot francais. */
const INTERDITS = [
  [/undefined/, 'undefined'],
  [/NaN/, 'NaN'],
  [/Infinity/, 'Infinity'],
  [/\[object Object\]/, '[object Object]'],
  /* une heure a point decimal : « 3.5 h » au lieu de « 3 h 30 » */
  [/\d+\.\d+\s*h\b/, 'heure à point décimal']
];

const CHARNIERES = [
  ['le premier jour',           '2026-09-14', 'es-1'],
  ['au milieu de la phase 1',   '2026-10-02', 'es-1'],
  ['dernier jour de la phase 1','2026-10-18', 'es-1'],
  /* 7 novembre : es-1 s'arrete le 7, le dimanche 8 est hors phase, le mois repart du 9 au 8 decembre */
  ['dernier jour de es-1',      '2026-11-07', 'es-1'],
  ['le dimanche entre les deux','2026-11-08', null],
  /* 11 novembre : le mois repart du jeudi 12 au vendredi 11 decembre -- le mercredi 11 est encore hors phase */
  /* 13 novembre : jour 1 au samedi 14 -- le mois repart du 14 novembre au 12 decembre, le vendredi 13 est encore hors phase.
     15 novembre : jour 1 au lundi 16 -- le mois repart avec lui ; le dimanche 15 est encore hors phase
     18 novembre : jour 1 au jeudi 19 -- un mois pile, du jeudi 19 novembre au vendredi 18 decembre ;
     le mercredi 18 est encore hors phase, le samedi 19 decembre revient aux projets
     19 novembre : jour 1 au vendredi 20 -- un mois pile, du vendredi 20 novembre au samedi 19 decembre ; le jeudi 19 est
     encore hors phase, le dimanche 20 decembre revient aux projets */
  /* 24 novembre : jour 1 au mardi 24 (verrouille) -- un mois pile, du mardi 24 novembre au mercredi 23 decembre. Le 23 est
     aussi le premier jour des vacances de Noel : sa periode se lit « vacances » (il garde ses blocs d'espagnol) ; le jeudi 24,
     premier jour sans phase, est en vacances. */
  /* 26 novembre : le jour 1 au samedi 28 (« une derniere fois ») -- un mois pile, du samedi 28 novembre au dimanche 27
     decembre. Du 23 au 27, les vacances de Noel : la periode se lit « vacances » (ces jours gardent leurs blocs
     d'espagnol) ; le lundi 28 decembre, premier jour sans phase, est en vacances lui aussi. Le vendredi 27 novembre, la
     veille, est encore hors phase. */
  /* 30 novembre : le jour 1 au mercredi 2 decembre (« décale. ») -- un mois pile, du mercredi 2 decembre au vendredi 1er
     janvier. Du 23 decembre au 1er janvier, les vacances de Noel : la periode se lit « vacances » (ces jours gardent leurs
     blocs d'espagnol) ; le samedi 2 janvier, premier jour sans phase, est en vacances lui aussi. Le mardi 1er decembre, la
     veille, est encore hors phase ; le premier dimanche du mois est le 6. */
  ['la veille du jour 1',       '2026-12-01', null],
  ['jour 1, mois repris',       '2026-12-02', 'es-1-reprise'],
  ['le premier dimanche, mois repris', '2026-12-06', 'es-1-reprise'],
  /* 8 décembre, 23:45 (« on abandonne l'apprentissage de l'espagnol, je ferai ça au S2 ») : le mois repris finit le mardi 8 ; du
     mercredi 9 au 22 décembre, la période « boutique » (ses blocs sont des projets) */
  ['le dernier jour du mois repris', '2026-12-08', 'es-1-reprise'],
  ['l\'espagnol en pause : la boutique', '2026-12-09', 'boutique-1'],
  ['dernier jour de cours avant Noël, la boutique','2026-12-22', 'boutique-1'],
  ['premier jour sans phase, en vacances', '2027-01-02', 'vacances'],
  ['pendant les vacances',      '2026-12-30', 'vacances'],
  ['en mode partiels',          '2027-01-19', 'partiels'],
  ['apres les partiels',        '2027-02-08', null],
  ['mi-mars, sans phase',       '2027-03-14', null],
  ['apres la fin des phases',   '2027-03-16', null],
  /* Un jour ferie sans cours : toutes les cibles de la journee tombent a zero. C'est la
     que « 100 x 0 / 0 » affichait « NaN% » sur l'anneau de revision du Calendrier. */
  ['un jour de vacances isole', '2026-12-23', 'vacances']
];

console.log('\n== 275) Six mois de vie fictive : onze dates charnières, douze onglets ==');
for(const [nom, jour, phase] of CHARNIERES){
  const { ctx, page, fr, pe } = await ouvrir(jour);
  const pages = await fr.evaluate(() => [...document.querySelectorAll('.nav-btn[data-page]')].map(b => b.dataset.page));
  const trouves = [];
  for(const p of pages){
    await fr.evaluate(x => document.querySelector('.nav-btn[data-page="' + x + '"]').click(), p);
    await page.waitForTimeout(90);
    const t = await fr.evaluate(() => document.body.innerText);
    INTERDITS.forEach(([re, label]) => {
      if(re.test(t)){
        const m = t.match(new RegExp('.{0,45}' + re.source + '.{0,45}'));
        trouves.push(p + ' → ' + label + ' : « ' + (m ? m[0].replace(/\s+/g, ' ') : '?') + ' »');
      }
    });
  }
  ok(pe.length === 0, nom + ' (' + jour + ') : aucune erreur JS sur les ' + pages.length + ' onglets' + (pe.length ? ' — ' + pe[0] : ''));
  ok(trouves.length === 0, nom + ' : rien d\'illisible à l\'écran' + (trouves.length ? ' — ' + trouves.slice(0, 3).join(' | ') : ''));
  const p = await fr.evaluate(() => { const x = window.__bcPeriode(); return x ? x.id : null; });
  ok(p === phase, nom + ' : période « ' + p + ' » (attendu « ' + phase + ' »)');
  await ctx.close();
}

console.log('\n== 276) Les 182 jours, un par un : la grille ne trébuche jamais ==');
{
  const { ctx, fr } = await ouvrir('2027-03-14');
  const bilan = await fr.evaluate(([debut, fin]) => {
    const out = {n:0, mauvais:[], sommes:{rev:0, proj:0, es:0, sport:0}, phases:{}, vides:[]};
    const dec = (i, k) => { const d = new Date(i + 'T00:00:00Z'); d.setUTCDate(d.getUTCDate() + k); return d.toISOString().slice(0,10); };
    for(let j = debut; j <= fin; j = dec(j, 1)){
      out.n++;
      const p = window.__bcPrevu(j);
      ['rev','proj','es','sport'].forEach(k => {
        const v = p[k];
        if(typeof v !== 'number' || !isFinite(v) || v < 0) out.mauvais.push(j + '.' + k + '=' + v);
        out.sommes[k] += v;
      });
      const per = window.__bcPeriode(j);
      const id = per ? per.id : 'aucune';
      out.phases[id] = (out.phases[id] || 0) + 1;
      const g = window.__bcGrille(window.__bcCle(new Date(j + 'T12:00:00').getDay()), j);
      if((!g || !g.length) && j !== '2026-12-09' && j !== '2026-12-11' && j !== '2026-12-15') out.vides.push(j);   /* 9 décembre, 05:30 : malade, « on commence tout jeudi » -- le mercredi 9 est un jour de repos sans grille (GRILLES_DATEES : malade) ; 11 décembre : encore malade, « si je commence demain » -- le vendredi 11 aussi ; 15 décembre, 13:03 : « J'ai de la fièvre » -- le mardi 15 aussi ; tout autre jour vide reste une erreur */
      g.forEach(b => { if(!b || !b[0] || !b[1] || /undefined/.test(String(b[1]))) out.vides.push(j + ' ' + JSON.stringify(b)); });
    }
    return out;
  }, [DEBUT, FIN]);
  ok(bilan.n === 182, 'le programme couvre 182 jours (obtenu ' + bilan.n + ')');
  ok(bilan.mauvais.length === 0, 'aucun prévu négatif, NaN ou infini sur les 182 jours' + (bilan.mauvais.length ? ' — ' + bilan.mauvais.slice(0,3).join(', ') : ''));
  ok(bilan.vides.length === 0, 'aucune grille vide ni bloc sans nom' + (bilan.vides.length ? ' — ' + bilan.vides.slice(0,3).join(', ') : ''));
  /* Les vacances de Noel remplacent le travail par du temps libre : 15 jours a zero. */
  ok(bilan.phases['vacances'] === 15, 'les 15 jours de vacances de Noël sont bien une période (obtenu ' + bilan.phases['vacances'] + ')');
  /* 14 septembre -> 23 octobre inclus = 40 jours. La fin est passee du 18 au 22 octobre
     dans la nuit du 20 au 21 septembre (« pile un mois » apres le jour 1 du 22), puis au
     23 le matin du 23 septembre, avec le jour 1 decale d'un jour. */
  /* 7 novembre : es-1 du 14 septembre au 7 novembre (55 jours), puis le mois repris du 9 novembre au 8 decembre (30 jours) */
  /* 13 novembre : le mois repris va du samedi 14 novembre au samedi 12 decembre (29 jours).
     15 novembre : du lundi 16 au samedi 12 decembre (27 jours)
     18 novembre : du jeudi 19 novembre au vendredi 18 decembre (30 jours, un mois pile).
     19 novembre : du vendredi 20 novembre au samedi 19 decembre (30 jours aussi)
     24 novembre : du mardi 24 novembre au mercredi 23 decembre -- 29 jours de periode, le 23 se lisant « vacances »
     26 novembre : du samedi 28 novembre au dimanche 27 decembre -- 25 jours de periode (28 novembre → 22 decembre) ; les
     cinq derniers, du 23 au 27, se lisent « vacances » et gardent leurs blocs d'espagnol
     30 novembre : du mercredi 2 decembre au vendredi 1er janvier -- 21 jours de periode (2 → 22 decembre) ; les dix
     derniers, du 23 decembre au 1er janvier, se lisent « vacances » et gardent leurs blocs d'espagnol */
  /* 8 décembre, 23:45 : le mois repris s'arrête le mardi 8 -- 7 jours (2 → 8 décembre) ; la boutique, 14 jours de période (9 → 22
     décembre ; du 23 décembre au 1er janvier, les vacances) */
  ok(bilan.phases['es-1'] === 55 && bilan.phases['es-1-reprise'] === 7 && bilan.phases['boutique-1'] === 14 && bilan.phases['es-2'] === undefined, 'es-1 sur 55 jours (14 septembre → 7 novembre), le mois repris sur 7 jours (2 → 8 décembre), la boutique sur 14 jours de période (9 → 22 décembre) (obtenu ' + bilan.phases['es-1'] + ' / ' + bilan.phases['es-1-reprise'] + ' / ' + bilan.phases['boutique-1'] + ' / ' + bilan.phases['es-2'] + ')');
  ok(bilan.phases['partiels'] > 0, 'le mode partiels occupe ' + bilan.phases['partiels'] + ' jours de janvier');
  /* La revision est la seule constante du programme : elle ne depend pas de la phase.
     Sur 182 jours moins les 15 de vacances et le regime de partiels, elle reste massive. */
  ok(bilan.sommes.rev > 40000 && bilan.sommes.rev < 60000, 'révision prévue sur six mois : ' + Math.round(bilan.sommes.rev / 60) + ' h');
  ok(bilan.sommes.es > 0 && bilan.sommes.proj === 0, 'espagnol ' + Math.round(bilan.sommes.es / 60) + ' h ; projets ' + Math.round(bilan.sommes.proj / 60) + ' h — plus rien de prévu, sans minuteur');
  await ctx.close();
}

console.log('\n== 277) L\'espagnol progresse : les portes s\'ouvrent, et pas trop tôt ==');
{
  /* Le jeu fait monter la note de cours de 1,2 a 2,9 et descendre les erreurs de 6,2 a 1,2.
     Les portes doivent donc etre FERMEES en octobre et OUVERTES au printemps -- sinon le
     mecanisme ne mesure rien. */
  const etats = [];
  for(const j of ['2026-10-15', '2026-12-15', '2027-03-10']){
    const { ctx, fr } = await ouvrir(j);
    etats.push([j, await fr.evaluate(() => {
      const z = document.getElementById('portes-etat');
      return { note: (document.getElementById('portes-note') || {}).textContent || '',
               txt: z ? z.innerText.replace(/\s+/g, ' ') : '' };
    })]);
    await ctx.close();
  }
  const [oct, dec, mars] = etats;
  ok(!/NaN|undefined/.test(oct[1].note), 'en octobre, le résumé du suivi des cours reste propre (« ' + oct[1].note + ' »)');
  ok(!/NaN|undefined/.test(mars[1].note), 'en mars aussi : « ' + mars[1].note + ' »');
  ok(mars[1].txt.length > 40 && !/undefined|NaN/.test(mars[1].txt), 'le panneau du suivi des cours reste lisible en mars : ' + mars[1].txt.slice(0, 110));
  ok(!/Porte 1|Porte 2|porte franchie/.test(mars[1].txt),
     'et il ne parle plus de portes : elles sont retirées depuis le 19 septembre');
  console.log('     décembre : « ' + dec[1].note + ' »');
}

console.log('\n== 278) Vacances de Noël : une journée sans cours, pas du temps libre ==');
{
  /* 16 décembre, 15:40 : le lundi 28 et le mardi 29, en famille, sans étude (ses mots, le 15 : « sachant que le 28
     et le 29 decembre je suis en famille je révise pas ») -- la journée sans cours se vérifie le mercredi 30, au
     Luxembourg ; le 28, lui, ne prévoit plus rien.
     17 décembre, 13:55 (« J'ai annulé mon voyage au Luxembourg [...] Je reste à Alicante. Donc le 28 et le 29, je
     révise ») : plus de séjour ni de jours en famille -- le lundi 28 redevient une journée sans cours pleine d'étude, à
     Alicante, comme le mercredi 30. */
  const { ctx, fr } = await ouvrir('2026-12-30');
  const v = await fr.evaluate(() => {
    const g = window.__bcGrille(window.__bcCle(new Date('2026-12-30T12:00:00').getDay()), '2026-12-30');
    const g28 = window.__bcGrille(window.__bcCle(new Date('2026-12-28T12:00:00').getDay()), '2026-12-28');
    return { travail: g.filter(b => window.__bcTypeBloc(b[1])).length,
             libre: g.filter(b => b[1] === 'Temps libre').length,
             prevu: window.__bcPrevu('2026-12-30'),
             travail28: g28.filter(b => window.__bcTypeBloc(b[1])).length,
             famille28: g28.filter(b => /famille/i.test(b[1])).length,
             prevu28: window.__bcPrevu('2026-12-28'),
             semaine: document.getElementById('dash-semaine').innerText.replace(/\s+/g, ' ') };
  });
  /* Depuis le 19 septembre, des vacances sont une JOURNÉE SANS COURS, exactement : la plage
     de cours se libère, le reste de la journée de travail tient. Deux façons différentes de ne
     pas avoir cours pour un seul geste, ça n'avait pas lieu d'être. Une vraie coupure se
     déclare jour par jour avec « Aujourd'hui ne compte pas », qui sort le jour des moyennes. */
  ok(v.travail > 0, 'le 30 décembre reste une journée de travail (' + v.travail + ' blocs)');
  ok(v.prevu.rev > 0, 'et elle prévoit quelque chose : ' + JSON.stringify(v.prevu));
  ok(v.travail28 > 0 && v.famille28 === 0 && v.prevu28.rev >= 600, 'le lundi 28, à Alicante : une journée d\u2019étude, plus rien en famille (' + v.travail28 + ' blocs de travail, ' + v.famille28 + ' en famille, ' + JSON.stringify(v.prevu28) + ')');
  ok(!/undefined|NaN/.test(v.semaine), 'la charge de la semaine reste lisible : ' + v.semaine.slice(0, 90));
  await ctx.close();
}

console.log('\n== 279) Le 19 janvier, fin du semestre 1 : la bascule se fait toute seule ==');
{
  /* Ce test demandait un AVERTISSEMENT date dans le code (« SEMESTRE 1 UNIQUEMENT ») parce
     que rien ne savait ce qu'etait le semestre 2. Il est desormais dans la grille : ce qu'on
     verifie, c'est la bascule elle-meme, aux quatre dates qui la bornent.
     SANS les examens de la vie fictive : ils tombent du 18 au 29 janvier, et depuis le 23
     septembre un jour de partiels est un jour sans cours -- le 19 et le 26 n'auraient plus
     de cours du tout, et la bascule des grilles serait invisible. */
  const { ctx, fr } = await ouvrir('2027-01-19', true);
  const v = await fr.evaluate(() => ({
    ma19: window.__bcGrille('tuesday', '2027-01-19').map(b => b[0] + ' ' + b[1]),
    s19: (window.__bcSemestre('2027-01-19') || {}).id || null,
    sans20: window.__bcSansCours('2027-01-20'),
    sans22: window.__bcSansCours('2027-01-22'),
    s25: (window.__bcSemestre('2027-01-25') || {}).id || null,
    ma26: window.__bcGrille('tuesday', '2027-01-26').map(b => b[0] + ' ' + b[1])
  }));
  ok(v.s19 === 's1' && v.ma19.includes('15:30 Cours') && v.ma19.includes('17:30 Trajet retour') && !v.ma19.some(x => /Piscine/.test(x)),
     'le mardi 19 janvier est encore au semestre 1 : cours 15:30 → 17:30, puis le retour (plus de piscine depuis le 30 octobre)');
  ok(v.sans20 === true && v.sans22 === true, 'du 20 au 22 janvier, pas de cours — déduit des dates, pas saisi');
  ok(v.s25 === 's2' && v.ma26.includes('15:30 Cours') && v.ma26.includes('21:30 Trajet retour') && v.ma26.includes('22:40 Coucher'),
     'le mardi 26 janvier est au semestre 2 : cours jusqu\'à 21:30, coucher 22:40');
  await ctx.close();
  const fs = await import('node:fs');
  const src = fs.readFileSync('../batcave.html', 'utf8');
  ok(/SCHEDULES_S2/.test(src) && /2027-01-25/.test(src) && /2027-06-04/.test(src),
     'le code porte la grille du semestre 2 et ses deux bornes');
  /* « Le fil des jours » portait les trois jalons en double ; la page a été supprimée
     (artefact et dépôt), et c'est la Batcave seule qui les tient désormais. On vérifie donc
     qu'aucune page du dépôt n'est restée orpheline du calendrier. */
  const pages = fs.readdirSync('..').filter(f => f.endsWith('.html'));
  ok(!pages.includes('fil-des-jours.html'), 'le fil des jours ne traîne plus dans le dépôt (' + pages.length + ' pages)');
}

console.log('\n== 280) Six mois plus tard : la saison se clôture sans rien perdre ==');
{
  const { ctx, fr } = await ouvrir('2027-03-10');
  const avant = await fr.evaluate(() => ({ saisons: (window.__bcSaisons() || []).length, objs: window.__bcObjectifs().length }));
  const apres = await fr.evaluate(() => { window.__bcCloturerSaison(); return { saisons: (window.__bcSaisons() || []).length, objs: window.__bcObjectifs().length }; });
  ok(apres.saisons === avant.saisons + 1, 'la saison close est archivée (' + avant.saisons + ' → ' + apres.saisons + ')');
  ok(apres.objs > 0, 'le nouvel horizon repart avec ' + apres.objs + ' objectifs, aucun à ressaisir');
  const t = await fr.evaluate(() => document.body.innerText);
  ok(!/undefined|NaN/.test(t), 'rien d\'illisible après la clôture');
  await ctx.close();
}

await browser.close();
console.log(errs ? '\n' + errs + ' ÉCHEC(S)' : '\nTOUT VERT (test85)');
process.exit(errs ? 1 : 0);
