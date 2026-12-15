import { chromium } from 'playwright';
/* Le plan sommeil, la piscine du mardi et le JJB du 28 (21 octobre, 1 h du matin).
   « Cap sur 05:20 » : le lever revient a l'heure de la grille par crans de trente minutes
   tous les deux jours, le coucher suit, et pas de 05:30 avant le lundi 26 -- la muscu y
   commence, avec la seance de reference. Le jour 1 passe au mercredi 21. La piscine prend
   l'heure qui suit le cours du mardi (17:30) des le 27, et finit par des intervalles des le
   17 novembre ; le JJB commence le mercredi 28. Ce test lit les grilles, les heures de lever
   et de coucher, les cibles de sommeil, le panneau cardio et les tours de la montee en charge. */
const URL = process.env.BC_URL || 'http://127.0.0.1:8199/host.html';
let errs = 0;
const ok = (c, m) => { if(c) console.log('  ok  ' + m); else { errs++; console.log('  FAIL ' + m); } };
const browser = await chromium.launch();

async function ouvrir(quand, seed){
  const ctx = await browser.newContext({ viewport:{width:1440, height:900}, timezoneId:'Europe/Madrid', locale:'fr-FR' });
  await ctx.addInitScript(() => { window.claude = undefined; });
  /* 11 novembre : la graine ne se pose qu'une fois par contexte. Rejouee a chaque rechargement, elle
     remettait l'etat d'avant par-dessus ce que la Batcave venait d'enregistrer (la v4 du snus, le 31). */
  if(seed) await ctx.addInitScript(x => { if(localStorage.getItem('__graine-posee')) return; Object.keys(x).forEach(k => localStorage.setItem(k, JSON.stringify(x[k]))); localStorage.setItem('__graine-posee', '1'); }, seed);
  const page = await ctx.newPage();
  page.on('pageerror', e => { errs++; console.log('  PAGEERROR: ' + e.message); });
  await page.clock.install({ time: new Date(quand) });
  await page.goto(URL);
  await page.frameLocator('#f').locator('#dash-plan').waitFor({ state:'attached', timeout:20000 });
  const fr = page.frames().find(x => x.url().includes('batcave.html'));
  await fr.waitForFunction(() => window.__bcInitFini === true, null, {timeout:20000});
  await fr.evaluate(() => { const r = document.getElementById('ritual-dismiss'); if(r) r.click(); });
  await page.waitForTimeout(300);
  return { ctx, page, fr };
}
const CLE = ['weekend', 'monday', 'tuesday', 'wednesday', 'weekday', 'friday', 'saturday'];
const grille = (fr, iso) => fr.evaluate(([c, i]) => window.__bcGrille(c, i).map(b => b[0] + ' ' + b[1]), [CLE[new Date(iso + 'T12:00:00').getDay()], iso]);

console.log('\n== 1) Les paliers du plan sommeil, matin et soir ==');
{
  const { ctx, fr } = await ouvrir('2026-10-21T07:20:00+02:00');
  const debut = await fr.evaluate(() => window.__bcProgrammeDebut);
  /* 21 octobre au matin : « on commence jeudi matin » -- le jour 1 passe au jeudi 22 ; les
     paliers du plan sommeil, eux, ne bougent pas (le mercredi garde son lever de 07:15).
     31 octobre : rien n'avait commence -- le jour 1 passe au dimanche 1er novembre. Les paliers
     d'octobre restent ecrits (ils sont passes) ; le lever de 05:20 vaut des dimanche.
     10 et 11 novembre : le jour 1 passe au jeudi 12. 12 novembre, la viande jetee : au vendredi 13.
     13 novembre, « on commence tout samedi » : au samedi 14. 15 novembre, « recale tout sur lundi » : au lundi 16.
     18 novembre, « on vas decaler le premier jour a demain, jeudi 19/11 » : au jeudi 19.
     19 novembre, « on commence tout demain vendredi » : au vendredi 20.
     23 novembre, « on decale tout a demain » : au mardi 24, verrouille.
     26 novembre, « on commence tout tout tout samedi [...] une derniere fois » : au samedi 28, de nouveau verrouille.
     30 novembre, « on décale [...] tout tout tout le mercredi », puis « décale. » : au mercredi 2 décembre, de nouveau verrouillé. */
  ok(debut === '2026-12-02', 'le jour 1 est le mercredi 2 décembre (' + debut + ')');
  const mer = await grille(fr, '2026-10-21');
  ok(mer[0] === '07:15 ⏰ Lever' && mer.includes('07:20 Douche + préparation') && mer.includes('07:30 Petit-déjeuner + Coran (1 page)') && mer.includes('07:45 Anki 1'),
     'mercredi 21 : lever 07:15, douche, petit-déjeuner, et le premier bloc à 07:45 (' + mer.slice(0, 4).join(' · ') + ')');
  ok(!mer.some(b => /^0[56]:/.test(b)), 'rien avant le lever : ni Anki matinal ni sport');
  ok(mer.includes('20:45 Temps libre') && mer.includes('21:55 🚿 Douche du soir') && mer.includes('22:10 📖 Écran off — lecture papier') && mer.includes('22:40 Brossage de dents') && mer.slice(-1)[0] === '22:45 Coucher',
     'mercredi 21 au soir : temps libre, douche 21:55, écran off 22:10, dents 22:40, coucher 22:45');
  const jeu = await grille(fr, '2026-10-22'), ven = await grille(fr, '2026-10-23'), sam = await grille(fr, '2026-10-24'), dim = await grille(fr, '2026-10-25');
  ok(jeu[0] === '06:45 ⏰ Lever' && jeu.includes('07:20 Anki 1') && jeu.slice(-1)[0] === '22:45 Coucher', 'jeudi 22 : lever 06:45, Anki à 07:20, coucher 22:45');
  ok(ven[0] === '06:45 ⏰ Lever' && !ven.some(b => /escribir largo/.test(b)) && ven.slice(-1)[0] === '22:15 Coucher', 'vendredi 23 : lever 06:45, pas d\'escribir largo à 05:30, coucher 22:15');
  ok(sam[0] === '06:15 ⏰ Lever' && sam.includes('06:30 Douche + préparation') && sam.includes('06:45 Petit-déjeuner + Coran (1 page)') && sam.slice(-1)[0] === '22:15 Coucher',
     'samedi 24 : lever 06:15, douche et petit-déjeuner à leur heure, coucher 22:15');
  ok(dim[0] === '05:30 Projets perso matinal' && dim.slice(-1)[0] === '21:35 Coucher' && !dim.some(b => /Lever/.test(b)), 'dimanche 25 : la grille, sans palier (05:20 à l\'heure d\'hiver)');
  const h = await fr.evaluate(() => ({
    l21: window.__bcLever('wednesday', '2026-10-21'), c21: window.__bcCoucher('wednesday', '2026-10-21'),
    l24: window.__bcLever('saturday', '2026-10-24'), l26: window.__bcLever('monday', '2026-10-26'),
    s21: window.__bcSommeilCible('2026-10-21'), s22: window.__bcSommeilCible('2026-10-22'), s26: window.__bcSommeilCible('2026-10-26')
  }));
  ok(h.l21 === '07:15' && h.c21 === '22:45' && h.l24 === '06:15' && h.l26 === '05:30', 'lever et coucher lus dans le plan : ' + [h.l21, h.c21, h.l24, h.l26].join(' / '));
  ok(Math.abs(h.s21 - 8.25) < 0.01 && Math.abs(h.s22 - 8) < 0.01 && Math.abs(h.s26 - 7 - 55 / 60) < 0.01,
     'cibles de sommeil : 8 h 15 la première nuit (23:00 → 07:15), 8 h la suivante (22:45 → 06:45), 7 h 55 dès la grille (' + [h.s21, h.s22, h.s26].map(x => x.toFixed(2)).join(' / ') + ')');
  const lever = await fr.evaluate(() => window.__bcConsigne('⏰ Lever', 3, '2026-10-21', '07:15'));
  ok(/loin du lit/.test(lever) && /dehors/.test(lever), 'la consigne du lever : alarme loin du lit, lumière dehors (' + lever.slice(0, 60) + '…)');
  await ctx.close();
}

console.log('\n== 2) La muscu attend le jeudi 3 décembre, la montée en charge part de là ==');
{
  const { ctx, fr } = await ouvrir('2026-10-21T07:20:00+02:00');
  const r = await fr.evaluate(() => ({
    premier: window.__bcPremierJourSport(),
    types: ['2026-11-21', '2026-11-28', '2026-11-30', '2026-12-01', '2026-12-02', '2026-12-03'].map(d => window.__bcTypeSport(d)),
    f: ['2026-12-03', '2026-12-16', '2026-12-17'].map(d => window.__bcFacteurTours(d))
  }));
  /* 11 novembre : jour 1 au jeudi 12, la salle attend le medecin jusqu'au dimanche 15 (MUSCU_DEBUT).
     18 novembre : la salle reprend avec le jour 1, le jeudi 19 (MUSCU_DEBUT) -- rien le lundi 16 ni le mardi 17.
     19 novembre : jour 1 au vendredi 20, jour sans salle -- la premiere seance est le samedi 21.
     23 novembre : jour 1 au mardi 24, jour de salle -- la premiere seance est ce mardi, le bas complet de reference.
     26 novembre : jour 1 au samedi 28, jour de salle -- la premiere seance est ce samedi, le second bas (charniere), la
     seance de reference ; rien le samedi 21, le lundi 23, le mardi 24 ni le jeudi 26 ; le haut lourd revient le jeudi 3.
     30 novembre : jour 1 au mercredi 2 decembre, jour sans salle (le JJB) -- la premiere seance est le jeudi 3, le haut lourd,
     la seance de reference ; rien le samedi 21 ni le samedi 28 novembre, ni le lundi 30, le mardi 1er ou le mercredi 2. */
  ok(r.premier === '2026-12-03', 'la première séance est le jeudi 3 décembre (' + r.premier + ')');
  ok(r.types.slice(0, 5).every(t => t === 'Off') && r.types[5] === 'Haut lourd',
     'du samedi 21 novembre au mercredi 2 décembre sans muscu, puis haut lourd le jeudi 3 : ' + r.types.join(' / '));
  ok(r.f[0] === 0.5 && r.f[1] === 0.5 && r.f[2] === 1, 'tours × ½ du 3 au 16 décembre, complets le 17 (' + r.f.join(' / ') + ')');
  await ctx.close();
}

console.log('\n== 3) La piscine du mardi, puis les intervalles ; le JJB du 28 ==');
{
  const { ctx, fr } = await ouvrir('2026-10-27T10:00:00+01:00');
  const m20 = await grille(fr, '2026-10-20'), m27 = await grille(fr, '2026-10-27'), m17 = await grille(fr, '2026-11-17');
  ok(!m20.some(b => /Piscine/.test(b)), 'pas de piscine avant le 27');
  ok(m27.includes('17:30 🏊 Piscine') && m27.includes('18:30 Trajet retour') && m27.includes('19:00 Dîner') && m27.includes('19:30 Clore le cours du jour') && m27.includes('19:50 Temps libre'),
     'mardi 27 : piscine 17:30, trajet 18:30, dîner 19:00, Clore 19:30 (vingt minutes), temps libre 19:50');
  /* 30 octobre : plus de piscine (sa decision, PISCINE_FIN) -- le mardi 27 garde la sienne. */
  ok(!m17.some(x => /Piscine/.test(x)) && m17.includes('18:00 Dîner'), 'mardi 17 novembre : plus de piscine, dîner 18:00 (' + m17.filter(x => /^1[78]/.test(x)).join(' · ') + ')');
  const lun = await grille(fr, '2026-10-26'), mer = await grille(fr, '2026-10-28');
  ok(!lun.some(b => /JJB/.test(b)) && mer.includes('10:30 🥋 JJB'), 'pas de JJB le lundi 26, le premier est le mercredi 28');
  const c = await fr.evaluate(() => ({
    cible: window.__bcCibleCardio('2026-10-27'),
    sorties: window.__bcSortiesCardio('2026-10-26').map(x => x.iso + ' ' + (x.combat || x.piscine)),
    consigne: window.__bcConsigne('🏊 Piscine', 2, '2026-10-27', '17:30'),
    intervalles: window.__bcConsigne('🏊 Piscine · intervalles', 2, '2026-11-17', '17:30')
  }));
  ok(c.cible === 35, 'la piscine vise 35 minutes (' + c.cible + ')');
  ok(c.sorties.join(',') === '2026-10-27 piscine,2026-10-28 JJB,2026-10-30 JJB', 'la semaine du 26 au panneau cardio : ' + c.sorties.join(', '));
  ok(/35 minutes/.test(c.consigne) && /sd\.ua\.es/.test(c.consigne) && /tiède/.test(c.consigne), 'consigne de la piscine : ' + c.consigne.slice(0, 70) + '…');
  ok(/8 × \(50 m vite, 50 m tranquille\)/.test(c.intervalles), 'consigne des intervalles : ' + c.intervalles.slice(0, 80) + '…');
  await ctx.close();
}

console.log('\n== 4) L\'alimentation du 21 octobre : shake, sauces comptées, couscous, collation combat, sardines ==');
{
  const { ctx, fr } = await ouvrir('2026-11-03T08:00:00+01:00');
  const r = await fr.evaluate(() => {
    const c = (n, iso) => window.__bcCompoRepas(n, iso, true).map(x => x.c + ' ' + x.q).join(', ');
    return {
      shake: c('Petit-déjeuner', '2026-11-03'),
      dejLun: c('Déjeuner', '2026-11-02'), dejMar: c('Déjeuner', '2026-11-03'),
      dinMar: c('Dîner', '2026-11-03'), dinLun: c('Dîner', '2026-11-02'), dinMar27: c('Dîner', '2026-10-27'),
      colMar: c('Collation entraînement', '2026-11-03'), colLun: c('Collation entraînement', '2026-11-02'),
      combat: c('Collation combat', '2026-11-02'),
      besoin: window.__bcBesoinSemaine
    };
  });
  ok(/fruitsrouges 100/.test(r.shake) && /miel 20/.test(r.shake), 'shake : 100 g de fruits rouges, 20 g de miel (25 octobre : celui qui lui reste) (' + r.shake + ')');
  /* 23 octobre, le plan de prise de masse : les memes grammes tous les jours -- 140 g de semoule et 120 g
     de poulet a midi, 15 ml d'huile (10 crus) et la harissa ; 120 g de viande hachee le soir. */
  /* 23 octobre au soir, le plan dense : riz 125 g midi et soir, 100 g de viande, 80 g de legumes, l'huile
     crue sur le riz (25 ml a midi, 15 le soir apres la sauce) ; la collation est une poignee. */
  /* 25 octobre : 80 g de viande par repas, 5 ml d'huile crue de plus. */
  ok(/^riz 125, poulet 70, legumes 80/.test(r.dejLun) && /^riz 125, poulet 70/.test(r.dejMar), 'riz à midi : 125 g et 70 g de poulet (0,4 g de protéines par kilo à chaque repas, 25 octobre), le lundi (combat) comme le mardi');
  /* 29 octobre au soir : plus de sauces a partir du 30 -- l'huile crue, le sel iode et les epices,
     les 5 ml d'huile que la sauce remplacait reviennent le soir (25 ml), et 10 g d'amandes de plus a la
     collation rendent le reste (50 g). Les jours d'avant gardent leur sauce comptee. */
  ok(/huile 30$/.test(r.dejLun), 'lundi midi : riz à l\'huile d\'olive, plus de harissa comptée depuis le 30 octobre (' + r.dejLun + ')');
  ok(/huile 30$/.test(r.dejMar) && !/creme/.test(r.dejMar), 'mardi midi : le même riz, sans sauce (' + r.dejMar + ')');
  ok(/^riz 125, hachee 70, legumes 80, huile 25$/.test(r.dinMar), 'mardi soir : riz 125 g, 70 g de viande, 25 ml d\'huile (les 5 ml que la sauce remplaçait reviennent), plus de pesto ni de parmesan (' + r.dinMar + ')');
  ok(/^riz 125, hachee 70, legumes 80, huile 20, pestoverde 15, parmesan 10$/.test(r.dinMar27), 'mardi 27 octobre, avant la fin des sauces : pesto verde et parmesan comptés, 5 ml d\'huile en moins (' + r.dinMar27 + ')');
  /* 26 octobre : plus de fromage -- un 3e oeuf, a la meme place. 27 octobre : 100 g de cottage cheese
     a la place du 3e oeuf ; le mardi et le jeudi, la boite de sardines remplace les oeufs et le cottage. */
  ok(/^amandes 50, sardines 85, cottage 0, dattes 70$/.test(r.colMar) && !/fromage/.test(r.colMar), 'mardi 14:50 : la poignée — amandes, sardines à la place des œufs et du cottage cheese, 7 dattes (' + r.colMar + ')');
  ok(/^amandes 50, oeufs 100, cottage 100, dattes 70$/.test(r.colLun) && !/fromage/.test(r.colLun), 'lundi 14:50 : 50 g d\'amandes depuis la fin des sauces (30 octobre), deux œufs, 100 g de cottage cheese, plus de fromage (' + r.colLun + ')');
  ok(r.combat === 'banane 120, galettes 20, miel 15', 'collation combat : banane, 2 galettes de riz, 15 g de miel (' + r.combat + ')');
  ok(!('creme' in r.besoin) && !('pestoverde' in r.besoin) && r.besoin.sardines === 2 && r.besoin.galettes === 6 && r.besoin.fruitsrouges === 700 && r.besoin.riz === 875 && !('couscous' in r.besoin) && r.besoin.pates === 875 && r.besoin.dattes === 490,
     'courses : les condiments restent hors liste ; 2 sardines, 6 galettes, 700 g de fruits rouges, 875 g de riz (le soir) et 875 g de pâtes (à midi depuis le 16 novembre), plus de semoule, 490 g de dattes (70 g par jour depuis le 25 octobre)');
  await ctx.close();
}

console.log('\n== 5) Le sport du 21 octobre : test 400 m, mobilité, mesures notées ==');
{
  const { ctx, page, fr } = await ouvrir('2026-11-03T08:00:00+01:00');
  const t3 = await grille(fr, '2026-11-03'), t10 = await grille(fr, '2026-11-10'), d8 = await grille(fr, '2026-11-08');
  ok(!t3.some(x => /Piscine/.test(x)) && !t10.some(x => /Piscine/.test(x)), 'plus de piscine depuis le 30 octobre : ni test du 400 m le 3, ni séance le 10');
  ok(d8.includes('19:30 🧘 Mobilité des hanches') && d8.includes('19:40 Temps libre'), 'dimanche : dix minutes de mobilité des hanches à 19:30');
  const plan = await fr.evaluate(() => document.getElementById('dash-plan').innerText);
  ok(!/Test du mois à la piscine/.test(plan), 'le plan du jour ne réclame plus le 400 m');
  await fr.evaluate(() => { document.querySelector('.nav-btn[data-page="sport"]').click(); });
  await page.waitForTimeout(300);
  await fr.evaluate(() => { document.getElementById('cardio-tests-toggle').click(); document.getElementById('mesure-nage').value = '8:40'; document.getElementById('mesure-nage-ok').click(); document.getElementById('mesure-fc').value = '62'; document.getElementById('mesure-fc-ok').click(); });
  await page.waitForTimeout(300);
  const st = await fr.evaluate(() => JSON.parse((window.__bcLire || ((k) => localStorage.getItem(k)))('batcave-cardio-tests') || 'null'));
  ok(st && st.nage['2026-11-03'] === 520 && st.fc['2026-11-03'] === 62, '400 m en 8:40 (520 s) et FC 62 bpm enregistrés (' + JSON.stringify(st) + ')');
  const bouton = await fr.evaluate(() => document.getElementById('cardio-tests-toggle').textContent);
  ok(/62 bpm/.test(bouton) && /8:40/.test(bouton), 'le bouton replié dit les derniers chiffres (' + bouton + ')');
  const plan2 = await fr.evaluate(() => { window.__bcRenderPlan && window.__bcRenderPlan(); return document.getElementById('dash-plan').innerText; });
  ok(!/Test du mois à la piscine/.test(plan2), 'une fois noté, le rappel disparaît');
  await ctx.close();
}

console.log('\n== 6) Le 21 octobre au soir : shake de récup, pesée chaque dimanche, snus, peau, lumière, sac ==');
{
  /* 11 novembre : le premier lundi du programme est le 16 (jour 1 au jeudi 12).
     18 novembre : jour 1 au jeudi 19 -- le premier lundi du programme est le 23.
     19 novembre : pas de JJB avant le 2 decembre -- le lundi de combat lu est le 14 decembre (le 7 a un ferie le lendemain). */
  const { ctx, page, fr } = await ouvrir('2026-12-14T20:50:00+01:00');
  const r = await fr.evaluate(() => ({
    recup: window.__bcCompoRepas('Récup combat', '2026-12-14', true).map(x => x.c + ' ' + x.q).join(', '),
    kcal: window.__bcMacrosRepas({name:'Récup combat'}, '2026-12-14'),
    /* 8 décembre au soir : pas de JJB du 10 décembre au 3 janvier -- le lundi de combat se lit le 4 janvier, le mardi le 5 */
    lun: window.__bcMacrosJour('2027-01-04').kcal, mar: window.__bcMacrosJour('2027-01-05').kcal,
    avoine: window.__bcBesoinSemaine.avoine,
    habits: JSON.parse((window.__bcLire || ((k) => localStorage.getItem(k)))('batcave-habits') || '[]'),
    snus: JSON.parse((window.__bcLire || ((k) => localStorage.getItem(k)))('batcave-addictions') || '{}').snus
  }));
  ok(r.recup === 'avoine 250, banane 120, flocons 20' && r.kcal.kcal === 292, 'shake de récup : 250 ml de boisson d\'avoine, une banane, 20 g de flocons, 292 kcal (étiquette Lidl depuis le 25 octobre) (' + r.recup + ')');
  /* 23 octobre : plus de semoule en plus les jours de combat -- l'ecart, ce sont la collation combat et le shake de recup (≈ 530 kcal), moins les sardines du mardi. */
  ok(r.lun - r.mar > 400, 'il ne compte que les jours de combat : lundi ' + r.lun + ' kcal, mardi ' + r.mar);
  ok(r.avoine === 3550, 'courses : 2,8 L pour les shakes du matin (400 ml depuis le 23 octobre) + 750 ml pour les trois récups = 3 550 ml (' + r.avoine + ')');
  const pesee = r.habits.filter(h => h.id === 'core-pesee-dim')[0], lumiere = r.habits.filter(h => h.id === 'core-lumiere')[0];
  ok(pesee && !pesee.cycleSemaines && !pesee.ancre, 'la pesée tombe chaque dimanche (' + JSON.stringify(pesee) + ')');
  ok(lumiere && !lumiere.jours, 'la lumière du matin est une habitude de chaque jour (' + JSON.stringify(lumiere) + ')');
  /* 10 novembre (v4) : le compteur part du dimanche 8, le jour ou il a vraiment arrete -- pas du jour 1.
     30 novembre (v5) : il reprenait le snus ; arrêt net le lundi 30 au soir, le compteur part du mardi 1er décembre. */
  ok(r.snus && r.snus.start === '2026-12-01', 'le compteur de snus part du mardi 1er décembre, le premier jour entier sans (' + JSON.stringify(r.snus) + ')');
  await fr.evaluate(() => { document.dispatchEvent(new KeyboardEvent('keydown', {key:'c', bubbles:true})); });
  await page.waitForTimeout(300);
  const sac = await fr.evaluate(() => document.getElementById('cl-sac').textContent);
  /* 15 décembre, 13:03 : le mardi 15, malade (GRILLES_DATEES) -- pas de grille : le sac du mardi n'a ni les cours ni le
     maillot, la gourde seule ; le sac des cours se lit le lundi 21 au soir, pour le mardi 22 (le bloc suivant) */
  ok(!/maillot/.test(sac) && !/cours/.test(sac) && /gourde/.test(sac) && !/kimono/.test(sac), 'lundi 14 au soir, la clôture dit le sac du mardi 15, malade : la gourde seule, ni les cours ni le maillot (' + sac + ')');
  /* 11 novembre : la salle de 07:00 entre dans le sac (lundi, mardi, jeudi, samedi) */
  /* 13 décembre, 05:15 : la salle en pause du 13 décembre au 20 janvier (ETUDE_INTENSIVE) -- le mardi 15, pas de tenue */
  ok(!/tenue de salle|cadenas/.test(sac), 'et pas de salle le mardi 15 (en pause jusqu\'au 20 janvier) : ni tenue ni cadenas');
  await fr.evaluate(() => { document.querySelector('.nav-btn[data-page="addictions"]').click(); });
  await page.waitForTimeout(200);
  const plan = await fr.evaluate(() => document.getElementById('snus-plan').innerText);
  ok(/3 à 5 minutes/.test(plan) && /112/.test(plan), 'le plan anti-envie est sous les compteurs');
  await ctx.close();
}
{
  /* 15 décembre, 13:03 : le mardi 15 malade -- le sac des cours se lit le lundi 21 au soir, pour le mardi 22, le dernier
     jour de cours (la salle en pause jusqu'au 20 janvier, pas de JJB avant le 4 janvier) */
  const { ctx, page, fr } = await ouvrir('2026-12-21T20:50:00+01:00');
  await fr.evaluate(() => { document.dispatchEvent(new KeyboardEvent('keydown', {key:'c', bubbles:true})); });
  await page.waitForTimeout(300);
  const sac = await fr.evaluate(() => document.getElementById('cl-sac').textContent);
  ok(!/maillot/.test(sac) && /cours/.test(sac) && !/kimono/.test(sac) && !/tenue de salle|cadenas/.test(sac), 'lundi 21 au soir, la clôture dit le sac du mardi 22 : les cours, ni maillot, ni kimono, ni salle (' + sac + ')');
  await ctx.close();
}
{
  /* 13 décembre, 05:15 : la salle reprend le jeudi 21 janvier -- le mercredi 20 au soir, la clôture met la tenue dans le sac */
  const { ctx, page, fr } = await ouvrir('2027-01-20T20:50:00+01:00');
  await fr.evaluate(() => { document.dispatchEvent(new KeyboardEvent('keydown', {key:'c', bubbles:true})); });
  await page.waitForTimeout(300);
  const sac = await fr.evaluate(() => document.getElementById('cl-sac').textContent);
  ok(/tenue de salle, serviette, cadenas/.test(sac), 'mercredi 20 janvier au soir : la salle de 07:00 le jeudi 21 — tenue, serviette, cadenas (' + sac + ')');
  await ctx.close();
}
{
  /* Une Batcave d'avant : la pesee portait un cycle de deux semaines, le snus un depart ancien.
     18 novembre : le mardi soir du programme est le 24 (le club du mercredi 25).
     19 novembre : pas de JJB avant le 2 decembre -- le mardi soir lu est le 15 decembre (le club du mercredi 16).
     8 decembre au soir : pas de JJB du 10 decembre au 3 janvier -- le mardi soir lu est le 5 janvier (le club du mercredi 6). */
  const { ctx, page, fr } = await ouvrir('2027-01-05T20:50:00+01:00', {
    'batcave-habits': [{id:'core-pesee-dim', label:'Pesée, à jeun', icon:'⚖️', jours:[0], cycleSemaines:2, ancre:'2026-10-04'}],
    'batcave-addictions': {snus:{start:'2026-09-01', record:4, log:[]}}
  });
  const r = await fr.evaluate(() => ({
    habits: JSON.parse((window.__bcLire || ((k) => localStorage.getItem(k)))('batcave-habits') || '[]'),
    snus: JSON.parse((window.__bcLire || ((k) => localStorage.getItem(k)))('batcave-addictions') || '{}').snus
  }));
  const pesee = r.habits.filter(h => h.id === 'core-pesee-dim')[0];
  ok(pesee && !pesee.cycleSemaines && !pesee.ancre, 'migration : la pesée enregistrée une semaine sur deux passe à chaque dimanche');
  ok(r.snus.start === '2026-12-01' && r.snus.record === 4, 'migration : un départ ancien passe au 1er décembre (v5, après la v4 du 8 novembre), le record ne bouge pas (' + JSON.stringify(r.snus) + ')');
  await fr.evaluate(() => { document.dispatchEvent(new KeyboardEvent('keydown', {key:'c', bubbles:true})); });
  await page.waitForTimeout(300);
  const sac = await fr.evaluate(() => document.getElementById('cl-sac').textContent);
  ok(/kimono/.test(sac) && !/maillot/.test(sac), 'mardi soir : le kimono pour le JJB du mercredi (' + sac + ')');
  await ctx.close();
}
{
  /* Une rechute deja notee apres l'arret : le compteur ne recule pas. (10 novembre : l'arret reel est le
     dimanche 8 -- une rechute notee le 3 est d'avant, la v4 la remplace ; on prend le mardi 10.) */
  const { ctx, fr } = await ouvrir('2026-11-12T09:00:00+01:00', {'batcave-addictions': {snus:{start:'2026-11-10', record:8, log:[{id:'lg1', date:'2026-11-10', note:''}]}}});
  const snus = await fr.evaluate(() => JSON.parse((window.__bcLire || ((k) => localStorage.getItem(k)))('batcave-addictions') || '{}').snus);
  ok(snus.start === '2026-11-10', 'un départ après le 8 (une rechute notée) reste tel quel (' + snus.start + ')');
  await ctx.close();
}
{
  /* 30 novembre (v5) : une rechute notée après le 1er décembre ne recule pas, le record non plus */
  const { ctx, fr } = await ouvrir('2026-12-14T09:00:00+01:00', {'batcave-addictions': {snus:{start:'2026-12-05', record:3, log:[{id:'lg2', date:'2026-12-05', note:''}]}}});
  const snus = await fr.evaluate(() => JSON.parse((window.__bcLire || ((k) => localStorage.getItem(k)))('batcave-addictions') || '{}').snus);
  ok(snus.start === '2026-12-05' && snus.record === 3, 'v5 : un départ après le 1er décembre (une rechute notée le 5) reste tel quel (' + JSON.stringify(snus) + ')');
  await ctx.close();
}
{
  /* 31 octobre : ouverte la veille du jour 1, la migration attend (« attente ») au lieu de se
     clore ; le lendemain, a la premiere ouverture, elle joue. */
  const { ctx, page, fr } = await ouvrir('2026-10-31T20:00:00+01:00', {'batcave-addictions': {snus:{start:'2026-10-22', record:0, log:[]}}});
  const lire = f => f.evaluate(() => ({ snus: JSON.parse((window.__bcLire || ((k) => localStorage.getItem(k)))('batcave-addictions') || '{}').snus, drap: localStorage.getItem('batcave-snus-arret-v3') }));
  const veille = await lire(fr);
  /* 10 novembre : la v4 ne depend pas de l'horloge -- l'arret du dimanche 8 est un fait, elle le pose des
     l'ouverture ; la v3, elle, attend toujours le 1er. */
  ok(veille.snus.start === '2026-11-08' && /attente/.test(veille.drap || ''), 'samedi 31 : la v3 attend, la v4 pose déjà l\'arrêt réel du dimanche 8 (' + JSON.stringify(veille) + ')');
  await page.clock.setSystemTime(new Date('2026-11-01T07:00:00+01:00'));
  await page.reload();
  await page.frameLocator('#f').locator('#dash-plan').waitFor({ state:'attached', timeout:20000 });
  await page.waitForTimeout(500);
  const fr2 = page.frames().find(x => x.url().includes('batcave.html'));
  const jour1 = await lire(fr2);
  ok(jour1.snus.start === '2026-11-08' && jour1.drap === 'true', 'dimanche 1er : la v3 se clôt sans ramener le compteur au 1er (' + JSON.stringify(jour1) + ')');
  await ctx.close();
}
{
  /* 9 novembre : le traitement n'avait pas commencé ; il part du mardi 10, le bilan passe au dimanche 7 février 2027.
     15 novembre : le jour 1 au lundi 16, la premiere serie de photos le dimanche 22 -- le bilan au dimanche 14 fevrier.
     23 novembre : le jour 1 au mardi 24, la premiere serie de photos le dimanche 29 -- le bilan au dimanche 21 fevrier.
     30 novembre : le jour 1 au mercredi 2 décembre, la première série de photos le dimanche 6 -- le bilan au dimanche 28 février.
     10 décembre : le Skinoren en pause depuis que son visage a gonflé (skinorenEnPause) -- le 28 février garde ses
     photos et les envoie au médecin qui suit sa peau (test132). */
  const { ctx, fr } = await ouvrir('2027-02-28T09:00:00+01:00');
  const plan = await fr.evaluate(() => document.getElementById('dash-plan').innerText);
  ok(/Photos peau du jour[^]*montre-les au médecin qui suit ta peau/.test(plan) && !/Bilan peau des 12 semaines/.test(plan), 'dimanche 28 février : le plan du jour demande les photos peau pour le médecin (Skinoren en pause)');
  await ctx.close();
}
for(const ancien of ['2027-02-14', '2027-02-21']){
  const { ctx, fr } = await ouvrir(ancien + 'T09:00:00+01:00');
  const plan = await fr.evaluate(() => document.getElementById('dash-plan').innerText);
  ok(!/Bilan peau|Photos peau du jour/.test(plan), 'et pas un autre dimanche, ni l\'ancien ' + (ancien === '2027-02-14' ? '14' : '21') + ' février');
  await ctx.close();
}

console.log('\n== 7) Le rattrapage serré : retiré le 15 novembre, le jour 1 passe au lundi 16, une semaine normale ==');
{
  /* 3 novembre : « mes parents partent vendredi matin à 5 h, il faut absolument que je rattrape
     40 cours sur la fin de semaine et toute la semaine prochaine ». Le plan repart du vendredi 6 ;
     les 4 et 5, seulement la survie des cuestionarios. Il prend aussi les blocs d'espagnol, sauf
     l'épreuve du dimanche, et coupe un tema long en deux dans la même journée. */
  const { ctx, fr } = await ouvrir('2026-11-06T07:20:00+01:00');
  const c = await fr.evaluate(() => ({
    dim1: window.__bcConsigne('Anki 1', 0, '2026-11-01', '07:20'),
    mer4: window.__bcConsigne('Anki 1', 3, '2026-11-04', '07:20'),
    mer4b: window.__bcConsigne('Étudier en avance', 3, '2026-11-04', '08:20'),
    ven6: window.__bcConsigne('Anki 1', 5, '2026-11-06', '07:20'),
    sam7: window.__bcConsigne('Approfondir', 6, '2026-11-07', '09:00'),
    sam7es: window.__bcConsigne('Español · gramática', 6, '2026-11-07', '11:20'),
    /* 7 novembre au soir : le plan refait, du lundi 9 au dimanche 15, la fin jusqu'au mardi 24 */
    dim8: window.__bcConsigne('Anki 1', 0, '2026-11-08', '07:20'),
    lun9: window.__bcConsigne('Anki 1', 1, '2026-11-09', '05:30'),
    lun9sport: window.__bcConsigne('Sport', 1, '2026-11-09', '07:00'),
    lun9es: window.__bcConsigne('Español · gramática', 1, '2026-11-09', '14:00'),
    mar10: window.__bcConsigne('Anki 2', 2, '2026-11-10', '09:00'),
    jeu12m: window.__bcConsigne('Anki 1', 4, '2026-11-12', '05:30'),
    ven13: window.__bcConsigne('Anki 1', 5, '2026-11-13', '07:20'),
    ven13b: window.__bcConsigne('Étudier en avance', 5, '2026-11-13', '08:20'),
    sam14: window.__bcConsigne('Projets perso matinal', 6, '2026-11-14', '05:30'),
    sam14a: window.__bcConsigne('Anki 1', 6, '2026-11-14', '07:20'),
    sam14b: window.__bcConsigne('Anki 2', 6, '2026-11-14', '08:20'),
    dim15: window.__bcConsigne('Projets perso matinal', 0, '2026-11-15', '05:30'),
    dim6sim: window.__bcConsigne('Español · simulación', 0, '2026-12-06', '11:20'),
    dim13sim: window.__bcConsigne('Español · simulación', 0, '2026-12-13', '11:20'),
    dim20sim: window.__bcConsigne('Español · simulación', 0, '2026-12-20', '11:20'),
    lun16: window.__bcConsigne('Anki 1', 1, '2026-11-16', '05:30'),
    fin: window.__bcConsigne('Anki 2', 2, '2026-11-24', '09:00'),
    apres: window.__bcConsigne('Anki 1', 3, '2026-11-25', '07:20')
  }));
  ok(!/Rattrapage/.test(c.dim1), 'dimanche 1er : plus l\'ancien plan (ses parents sont là jusqu\'au 6)');
  ok(/Cuestionario 2 d'Anatomía/.test(c.mer4) && /Toujours la préparation du cuestionario/.test(c.mer4b), 'mercredi 4 : la survie du cuestionario 2, sur Anki 1 et Étudier en avance');
  ok(/jour 1 sur 10/.test(c.ven6) && /Antropología 4/.test(c.ven6) && /cuestionario d'Antropología/.test(c.ven6), 'vendredi 6, jour 1 sur 10 : Antropología 4 et 5 d\'abord, le cuestionario est le soir (l\'ancien plan, gardé pour l\'historique)');
  ok(/Anatomía T2/.test(c.sam7) && /Biología celular 10/.test(c.sam7es), 'samedi 7 : l\'ancien plan (Anatomía T2, et le bloc d\'espagnol au rattrapage), gardé pour l\'historique');
  ok(!/Rattrapage|Anatomía|Biología/.test(c.dim8), 'dimanche 8 : rien, c\'est le jour du batch cooking');
  ok(/jour 1 sur 7/.test(c.lun9) && /Anatomía T2/.test(c.lun9) && /centro de salud/.test(c.lun9) && /pas de salle ni de JJB/.test(c.lun9), 'lundi 9, jour 1 sur 7 : Anatomía T2 avant la practica, l\'appel au centro de salud, pas de salle ni de JJB cette semaine');
  ok(/Antropología 1/.test(c.lun9sport), 'lundi 9 : le créneau de la salle sert au rattrapage (' + c.lun9sport.slice(0, 60) + '…)');
  ok(!/Rattrapage|Anatomía|Biología|Epidemiología/.test(c.lun9es), 'les blocs d\'espagnol restent à l\'espagnol');
  ok(/Anatomía T12/.test(c.mar10), 'mardi 10 : le système nerveux (T10 à T12) bien avant la practica 2');
  /* 10 novembre : « tu me dis juste de quand a quand reviser, pas quoi ». 11 novembre : le jour 1 au jeudi 12. */
  /* 12 novembre : la viande jetee, le jour 1 au vendredi 13 -- trois jours serres, du vendredi au dimanche ;
     le jeudi 12 redevient la veille, sans rien de date. */
  ok(!/Rattrapage|jour \d sur/.test(c.jeu12m), 'jeudi 12, la veille : plus de rattrapage daté (' + c.jeu12m.slice(0, 50) + '…)');
  /* 13 novembre : reveille trop tard, le jour 1 passe au samedi 14 -- deux jours serres, le samedi et le dimanche ;
     le vendredi 13 redevient la veille, sans rien de date (le batch de 11:00 reste : la viande de jeudi). */
  ok(!/Rattrapage|jour \d sur/.test(c.ven13) && !/Rattrapage|jour \d sur/.test(c.ven13b), 'vendredi 13, la veille : plus de rattrapage daté (' + c.ven13.slice(0, 50) + '…)');
  /* 15 novembre, « on s'en fout de cette semaine [...] recale tout sur lundi » : plus de rattrapage le samedi 14 ni le dimanche 15 */
  ok(!/Rattrapage|jour \d sur/.test(c.sam14 + c.sam14a + c.sam14b), 'samedi 14 : plus de rattrapage daté (' + c.sam14.slice(0, 60) + '…)');
  ok(!/Rattrapage|jour \d sur/.test(c.dim15), 'dimanche 15 : plus de rattrapage non plus, c\'est la veille du jour 1 (' + c.dim15.slice(0, 60) + '…)');
  /* 30 novembre : jour 1 au mercredi 2 décembre -- le premier dimanche du mois repris est le 6.
     8 décembre : la montée repart le mercredi 9 -- le dimanche 6 n'a pas eu lieu ; l'épreuve part du départ de la montée :
     le diagnostic le dimanche 13, puis les 20 et 27 (trois passages). Le 6 redevient une simulación ordinaire. */
  /* 8 décembre, 23:45 : l'espagnol s'arrête le mardi 8 (repris au S2) -- plus aucun dimanche d'épreuve, ni le 13 ni le 20 */
  ok(!/passage|diagnostic/.test(c.dim13sim), 'le dimanche 13 décembre n\'est plus un jour d\'épreuve : l\'espagnol est en pause jusqu\'au S2');
  ok(!/passage/.test(c.dim6sim) && /Deux réponses de type examen/.test(c.dim6sim), 'le dimanche 6 décembre (avant le départ) n\'est plus un jour d\'épreuve');
  ok(!/passage/.test(c.dim20sim), 'le dimanche 20 non plus (' + c.dim20sim.slice(0, 80) + '…)');
  ok(!/📚|Rattrapage/.test(c.lun16) && !/📚|Rattrapage/.test(c.fin), 'dès le lundi 16, la grille ordinaire : plus rien de daté, ni le 16 ni le 24');
  ok(!/Rattrapage/.test(c.apres), 'mercredi 25 : plus de rattrapage');
  await ctx.close();
}

console.log('\n== 8) Le 11 novembre au soir : la tenue de salle avec le kimono, les bandes les jours de sac ==');
{
  /* 18 novembre : jour 1 au jeudi 19, le premier club le vendredi 20 -- lu la veille au soir.
     19 novembre : pas de JJB en novembre -- le premier club est le mercredi 2 decembre, la semaine pleine celle du 14.
     23 novembre : la salle reprend le mardi 24 -- le sac se lit sur la premiere semaine, du mardi 24 au lundi 30.
     26 novembre : la salle reprend le samedi 28 -- le sac se lit sur ses quatre premieres seances, du samedi 28 au jeudi 3
     decembre (samedi 28, lundi 30, mardi 1er, jeudi 3), lu la veille du jour 1 au soir.
     30 novembre : jour 1 au mercredi 2 décembre, le premier club ; la salle reprend le jeudi 3 -- le mercredi 2 n'a aucune
     tenue de salle d'avant (pas de salle le mardi 1er, avant le programme), et le sac se lit sur les premières séances :
     jeudi 3, samedi 5, lundi 7, et le mardi 15 (le mardi 8 est férié), lu la veille du jour 1 au soir. */
  const { ctx, fr } = await ouvrir('2026-12-01T20:00:00+01:00');
  const c = await fr.evaluate(() => ({
    ven20: window.__bcConsigne('Retour du club', 3, '2026-12-02', '12:00'),
    /* 13 décembre, 05:15 : la salle en pause du 13 décembre au 20 janvier -- les retours du club se lisent avant elle */
    lun23: window.__bcConsigne('Retour du club', 1, '2026-12-07', '12:00'),
    mer25: window.__bcConsigne('Retour du club', 3, '2026-12-09', '12:00'),
    ven27: window.__bcConsigne('Retour du club', 5, '2026-12-04', '12:00'),
    sal19: window.__bcConsigne('Trajet salle', 4, '2026-12-03', '06:40'),
    sal21: window.__bcConsigne('Trajet salle', 6, '2026-12-05', '06:40'),
    sal23: window.__bcConsigne('Trajet salle', 1, '2026-12-07', '06:40'),
    sal24: window.__bcConsigne('Trajet salle', 2, '2026-12-08', '06:40')
  }));
  ok(/à l'envers — jamais d'adoucissant/.test(c.ven20) && !/tenue de salle/.test(c.ven20), 'mercredi 2 décembre, le premier club : le kimono seul — aucune tenue de salle d\'avant (' + c.ven20.slice(0, 120) + '…)');
  ok(/avec la tenue de salle de mardi —/.test(c.mer25) && /avec la tenue de salle de jeudi —/.test(c.ven27), 'mercredi : celle de mardi ; vendredi : celle de jeudi');
  ok(/avec la tenue de salle de ce matin et celle de samedi —/.test(c.lun23), 'lundi 7 décembre : celle de ce matin et celle de samedi');
  ok(/jamais d'adoucissant sur le sport/.test(c.ven20), 'et jamais d\'adoucissant sur le sport');
  ok(!/bandes/.test(c.sal19) && !/bandes/.test(c.sal23) && /cadenas, bandes et gants pour le sac/.test(c.sal24) && /bandes et gants pour le sac/.test(c.sal21), 'départ pour la salle : les bandes et les gants le mardi et le samedi (le sac de frappe), pas le jeudi ni le lundi');
  await ctx.close();
}

console.log('\n== 9) Une consigne datée rend toujours son texte ==');
{
  /* 11 novembre au soir : une consigne datee ecrite {t:"…"} sans « puis » rendait l'objet lui-meme -- le diner du 11
     (la viande au congelateur) et les courses du samedi 14 s'affichaient « [object Object] », dans la Batcave et
     dans la description de l'agenda. Les quatre formes : texte seul, texte suivi de la consigne habituelle,
     fonction, et un jour sans rien de date. */
  const { ctx, fr } = await ouvrir('2026-11-11T19:00:00+01:00');
  const c = await fr.evaluate(() => ({
    diner11: window.__bcConsigne('Dîner', 3, '2026-11-11', '20:00'),
    courses14: window.__bcConsigne('🛒 Courses de la semaine', 6, '2026-11-14', '13:30'),
    libre14: window.__bcConsigne('Temps libre', 6, '2026-11-14', '19:30'),
    dej12: window.__bcConsigne('Déjeuner', 4, '2026-11-12', '12:20'),
    diner12: window.__bcConsigne('Dîner', 4, '2026-11-12', '20:00'),
    batch13: window.__bcConsigne('🍲 Batch cooking de la semaine', 5, '2026-11-13', '11:00'),
    diner13: window.__bcConsigne('Dîner', 5, '2026-11-13', '20:00'),
    rappel: (window.__bcRappels('2026-11-11').filter(b => b.titre === '🦇 Dîner')[0] || {}).description || ''
  }));
  const tous = [c.diner11, c.courses14, c.libre14, c.dej12, c.diner12, c.batch13, c.diner13];
  ok(tous.every(t => typeof t === 'string' && t.length > 4 && !/\[object|undefined/.test(t)), 'sept consignes, sept textes (' + tous.map(t => typeof t).join(', ') + ')');
  ok(/la viande achetée lundi au congélateur/.test(c.diner11) && /demain à 11:00, le batch la cuit sans la décongeler/.test(c.diner11), 'mercredi 11, le dîner : la viande au congélateur — ' + String(c.diner11).slice(0, 60) + '…');
  ok(/28 produits/.test(c.courses14) && /3 paquets de pâtes/.test(c.courses14), 'samedi 14, les courses : les deux rayons et les pâtes');
  /* 12 novembre : la viande de lundi jetee, celle du jour gardee au frigo -- le batch du vendredi 13 la cuit
     fraiche, ses quatre boites tiennent au frigo jusqu'au dimanche midi : plus rien au congelateur. */
  ok(/^Libre/.test(c.libre14) && !/congélateur/.test(c.libre14), 'samedi 14, le temps libre : plus de boîte à sortir du congélateur (' + c.libre14 + ')');
  ok(/pas encore de boîte/.test(c.dej12) && /pas encore de boîte/.test(c.diner12) && /9 œufs/.test(c.diner12) && /tu n'y touches pas/.test(c.diner12), 'jeudi 12, la veille : midi et soir sans boîte, la viande du jour et 9 œufs gardés pour le batch');
  ok(/achetée hier, gardée au frigo/.test(c.batch13) && /toutes au frigo/.test(c.batch13) && !/congel/.test(c.batch13), 'vendredi 13 : le batch cuit la viande achetée la veille, quatre boîtes au frigo, rien au congélateur');
  ok(/viande hachée 70 g/.test(c.diner13) && !/congélateur/.test(c.diner13), 'vendredi 13 : le dîner, la première boîte du batch');
  ok(/la viande achetée lundi au congélateur/.test(c.rappel) && !/\[object/.test(c.rappel), 'et le rappel de l\'agenda porte le même texte (' + c.rappel.slice(0, 50) + '…)');
  await ctx.close();
}

await browser.close();
console.log(errs ? '\n' + errs + ' ÉCHEC(S)' : '\nTOUT VERT');
process.exit(errs ? 1 : 0);
