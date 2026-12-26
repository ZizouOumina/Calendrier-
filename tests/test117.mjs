import { chromium } from 'playwright';
/* Le soin, la sante et le menage dans la liste (9 novembre au soir). Ses mots : « aussi les produits
   de soin et de sante. je veux meme traquer les produits de nettoyage pour la maison. comme ca tout ce
   que je depense est comptabilise ». Puis sa liste : lessive par 10 kg, adoucissant, poudre de
   lave-vaisselle, degraissant, produit pour les surfaces ; deo, shampoing, gel douche, dentifrice,
   nettoyant visage, papier toilette -- « quoi d'autre ? ».
   Puis, la nuit : « je peux acheter du vinaigre blanc pour le mettre dans le lave vaisselle [...] je peux faire une
   poudre maison moins chere » -- non ; les pastilles « Todo en 1 » de Mercadona, le rincage dedans.
   Ce test verifie : les deux rayons, dus le samedi 14 ; les prix releves en ligne (Mercadona, Alcampo),
   le Skinoren « prix a relever » ; le bouton « fini » (samedi du rachat, annuler, duree mesuree) ; le
   plafond Nourriture inchange ; les postes du budget (Sante -> Soin et sante, Maison et menage) ; le plan
   d'argent qui compte leur moyenne des le 14 ; les vieilles coches des rangs 5 et 6 ; l'iPhone. */
const URL = process.env.BC_URL || 'http://127.0.0.1:8199/host.html';
let errs = 0;
const ok = (c, m) => { if(c) console.log('  ok  ' + m); else { errs++; console.log('  FAIL ' + m); } };
const pres = (a, b, e) => Math.abs(a - b) < (e || 0.02);
const browser = await chromium.launch();

async function ouvrir(quand, opts = {}){
  const ctx = await browser.newContext({ viewport: opts.viewport || {width:1440, height:900}, timezoneId:'Europe/Madrid', locale:'fr-FR' });
  await ctx.addInitScript(() => { window.claude = undefined; });
  if(opts.stock) await ctx.addInitScript(st => { for(const k in st) localStorage.setItem(k, JSON.stringify(st[k])); }, opts.stock);
  const page = await ctx.newPage();
  page.on('pageerror', e => { errs++; console.log('  PAGEERROR: ' + e.message); });
  await page.clock.install({ time: new Date(quand) });
  await page.goto(URL);
  await page.frameLocator('#f').locator('#dash-plan').waitFor({ state:'attached', timeout:20000 });
  const fr = page.frames().find(x => x.url().includes('batcave.html'));
  await fr.waitForFunction(() => window.__bcInitFini === true, null, {timeout:20000});
  await fr.evaluate(() => { const r = document.getElementById('ritual-dismiss'); if(r) r.click(); });
  return {ctx, page, fr};
}
const lignes = fr => fr.evaluate(() => [...document.querySelectorAll('#courses-grid li, #courses-grid-plus li')].map(li => li.textContent));
const versCourses = async (fr, page) => { await fr.evaluate(() => document.querySelector('.nav-btn[data-page="courses"]').click()); await page.waitForTimeout(400); };

console.log('— samedi 14 novembre, 10:00 : tout est du, le tour de la salle de bain et de la cuisine');
{
  const {ctx, page, fr} = await ouvrir('2026-11-14T10:00:00+01:00');
  await versCourses(fr, page);
  const c = await fr.evaluate(() => {
    const cartes = {};
    document.querySelectorAll('#courses-grid .cat-card').forEach(k => { cartes[k.querySelector('h4').textContent] = k.querySelectorAll('li').length; });
    return {cartes, boutons: document.querySelectorAll('#courses-grid .fini-btn').length,
      boutonsNourriture: [...document.querySelectorAll('#courses-grid .cat-card')].filter(k => !/Soin|Maison/.test(k.querySelector('h4').textContent)).reduce((t, k) => t + k.querySelectorAll('.fini-btn').length, 0),
      resume: document.getElementById('courses-summary').textContent,
      budget: document.getElementById('courses-budget').textContent,
      desc: document.querySelector('#page-courses .desc, [data-page-id="courses"] .desc') ? document.querySelector('#page-courses .desc, [data-page-id="courses"] .desc').textContent : document.body.textContent};
  });
  /* 12 novembre : le gratte-langue rejoint le soin (13 produits) */
  ok(c.cartes['Soin et santé'] === 13 && c.cartes['Maison et ménage'] === 15, 'deux rayons dus le 14 : 13 produits de soin et sante (le gratte-langue compris), 15 de maison et menage (' + JSON.stringify(c.cartes) + ')');
  ok(c.boutons === 28 && c.boutonsNourriture === 0, 'un bouton « fini » sur chacun des 28, aucun sur la nourriture');
  ok(/\/40 articles/.test(c.resume), 'la liste du jour : 40 articles (12 de nourriture + 28) (' + c.resume + ')');
  const L = await lignes(fr);
  const de = n => L.find(t => t.startsWith(n + ' —')) || '';
  /* 12 novembre, l'enveloppe : « 300 EUR par mois pour les courses, la laverie et les produits de sante et de nettoyage ».
     Le soin et le menage n'ont plus de prix : le magasin, la quantite et le rythme restent. */
  ok(/Mercadona/.test(de('Gel douche')) && !/€/.test(de('Gel douche')) && /toutes les 7 semaines/.test(de('Gel douche')), 'gel douche : Mercadona, sans prix, toutes les 7 semaines (' + de('Gel douche') + ')');
  ok(/^Lessive en poudre — 10 kg/.test(de('Lessive en poudre')) && /Alcampo/.test(de('Lessive en poudre')) && /2 sacs de 5 kg/.test(de('Lessive en poudre')) && !/€/.test(de('Lessive en poudre')), 'la lessive par 10 kg, deux sacs Alcampo, sans prix (' + de('Lessive en poudre') + ')');
  ok(/Pharmacie/.test(de('Skinoren')) && /ordonnance/.test(de('Skinoren')) && !/prix à relever/.test(de('Skinoren')) && !/€/.test(de('Skinoren')), 'le Skinoren : pharmacie, avec l\'ordonnance, plus de prix a relever (' + de('Skinoren') + ')');
  ok(/^Gratte-langue — 1 gratte-langue en inox/.test(de('Gratte-langue')) && /Pharmacie/.test(de('Gratte-langue')), 'le gratte-langue, a la pharmacie (' + de('Gratte-langue') + ')');
  ok(['Adoucissant', 'Pastilles lave-vaisselle', 'Dégraissant', 'Multi-surfaces', 'Déodorant', 'Shampoing', 'Dentifrice', 'Nettoyant visage', 'Papier toilette'].every(n => de(n)), 'tout ce qu\'il a cite est la');
  ok(['Sel lave-vaisselle', 'Liquide vaisselle', 'Éponges', 'Sacs poubelle 30 L', 'Sacs congélation', 'Savon pour les mains', 'Gel WC', 'Anticalcaire salle de bain', 'Fil dentaire', 'Brosse à dents', 'Rasoirs jetables'].every(n => de(n)), 'et ce qui lui manquait : le sel du lave-vaisselle, liquide vaisselle, eponges, sacs, savon, WC, anticalcaire, fil, brosse, rasoirs');
  ok(/jamais sur les serviettes, les draps, le kimono ni le sport/.test(de('Adoucissant')), 'l\'adoucissant dit ou il ne va pas');
  ok(/^Pastilles lave-vaisselle — 1 paquet de 30/.test(de('Pastilles lave-vaisselle')) && /Mercadona/.test(de('Pastilles lave-vaisselle')) && /Todo en 1/.test(de('Pastilles lave-vaisselle')) && !de('Poudre lave-vaisselle') && !de('Liquide de rinçage'),
     'les pastilles « Todo en 1 » de Mercadona, les 30 : plus de poudre ni de liquide de rincage, pas de vinaigre (' + de('Pastilles lave-vaisselle') + ')');
  ok(/même avec les pastilles/.test(de('Sel lave-vaisselle')), 'le sel reste, meme avec les pastilles tout-en-un');
  /* 10 novembre : « lave vaisselle 1 fois par jour » -- le paquet de 30 tient 4 semaines, le sel 8. */
  ok(/toutes les 4 semaines/.test(de('Pastilles lave-vaisselle')) && /un lavage par jour/.test(de('Pastilles lave-vaisselle')) && /toutes les 8 semaines/.test(de('Sel lave-vaisselle')),
     'un lavage par jour : les pastilles toutes les 4 semaines, le sel toutes les 8');
  ok(!/estim/i.test(c.budget), 'le panneau du budget de la liste ne dit toujours « estim » nulle part');
  ok(/L’enveloppe : 300,00 € par mois pour la nourriture, le soin, le ménage et la laverie \(8,00 € chaque dimanche\), dès le 25 nov\./.test(c.budget) && /ce qui en reste part dans la cagnotte le 24/.test(c.budget), 'l\'enveloppe : 300 € par mois, nourriture, soin, menage et laverie, des le 25 ; le reste a la cagnotte le 24 (' + c.budget.slice(c.budget.indexOf('L’enveloppe'), c.budget.indexOf('L’enveloppe') + 150) + '…)');
  ok(/Le soin et le ménage n’ont pas de prix/.test(c.budget) && /« fini »/.test(c.budget) && !/Skinoren compté/.test(c.budget) && !/En plus, [\d,]+ € par mois de soin/.test(c.budget), 'le soin et le menage ne sont plus chiffres : on touche « fini », plus de Skinoren compte a part');
  ok(/les trois comptent dans l’enveloppe/.test(c.budget), 'les tickets : Nourriture, Soin et sante, Maison et menage -- les trois dans l\'enveloppe');
  ok(/Mercadona pour le soin et le ménage/.test(c.desc) && /« fini »/.test(c.desc), 'l\'en-tete de l\'onglet dit Mercadona et le bouton « fini »');
  const plan = await fr.evaluate(() => document.getElementById('dash-plan').textContent);
  ok(/le tour de la salle de bain et de la cuisine/.test(plan) && /Soin et santé ou Maison et ménage/.test(plan), 'le plan du jour du 14 : le tour des produits avant de partir, les tickets au retour');
  const h = await fr.evaluate(() => window.__bcCoutHors());
  /* 29 depuis le 15 novembre : le vinaigre blanc (le frigo et le detartrage) rejoint les 28. */
  /* 26 décembre : le Benzac Wash entre dans le rayon soin -- 30 articles sans prix à part */
  ok(h.hebdo === 0 && h.mois === 0 && h.estimes.length === 0 && h.manque.length === 30, 'le soin et le menage ne coutent plus rien a part : ils sont dans l\'enveloppe, vinaigre blanc compris (' + h.hebdo + ', ' + h.mois + ', ' + h.manque.length + ' sans prix)');
  /* 11-12 novembre : les dattes a 5 EUR le kilo -- la nourriture seule, 211,05 EUR par mois en caisse.
     27 novembre : la viande a 100 g par repas (600 g de poulet, 700 g de viande hachee par semaine) -- 227,82 EUR. */
  const am = await fr.evaluate(() => window.__bcCoutAchats());
  /* 1er décembre : le dîner au blanc de poulet (1,3 kg de poulet par semaine, plus de viande hachée) -- 214,17 EUR. */
  ok(pres(am.mois, 214.17, 0.01), 'la nourriture seule dans coutAchatsMoyen : 214,17 € par mois (' + am.mois.toFixed(2) + ')');
  const autre = await fr.evaluate(() => document.querySelector('#dash-plan') && [...document.querySelectorAll('#dash-plan li')].filter(li => /salle de bain/.test(li.textContent)).length);
  ok(autre === 1, 'une seule ligne pour le tour des produits');
  await ctx.close();
}

console.log('— samedi 28 : le vinaigre blanc, pour le frigo du jour et le détartrage du 13 décembre');
{
  /* 15 novembre, tard le soir : la consigne du frigo (le 28) et celle du detartrage (le 13 decembre) demandent du
     vinaigre blanc ; il n'etait pas dans la liste. Il tombe aux courses du 28, avant le frigo de 15:30. */
  const {ctx, page, fr} = await ouvrir('2026-11-28T10:00:00+01:00');
  await versCourses(fr, page);
  const m = await fr.evaluate(() => { const k = [...document.querySelectorAll('#courses-grid .cat-card')].find(x => x.querySelector('h4').textContent === 'Maison et ménage'); return k ? [...k.querySelectorAll('li')].map(li => li.textContent) : []; });
  ok(m.some(t => /^Vinaigre blanc — 2 bouteilles de 1 L/.test(t) && /Mercadona/.test(t) && /jamais dans le lave-vaisselle/.test(t)), 'le 28, le vinaigre blanc est dû, chez Mercadona (' + m.join(' | ').slice(0, 220) + ')');
  const ran = await fr.evaluate(() => window.__bcConsigne('Rangement des courses', 6, '2026-11-28', '15:30'));
  ok(/vinaigre blanc/.test(ran), 'et le frigo du jour s\'essuie au vinaigre blanc');
  await ctx.close();
}

console.log('— samedi 21 sans rien de fini : plus rien du soin et du menage avant leur rythme');
{
  const {ctx, page, fr} = await ouvrir('2026-11-21T10:00:00+01:00');
  await versCourses(fr, page);
  const c = await fr.evaluate(() => [...document.querySelectorAll('#courses-grid .cat-card h4')].map(h => h.textContent));
  ok(!c.includes('Soin et santé') && !c.includes('Maison et ménage'), 'le samedi 21, rien n\'est du : le plus court rythme est de 4 semaines (' + c.join(', ') + ')');
  const cal = await fr.evaluate(() => document.getElementById('courses-calendrier').textContent);
  ok(/12 déc\.[^·]*soin et santé/.test(cal), 'les prochains passages annoncent le soin le 12 decembre (deodorant et Skinoren, 4 semaines) (' + cal + ')');
  await ctx.close();
}

console.log('— mercredi 18 : le gel douche est fini');
{
  const {ctx, page, fr} = await ouvrir('2026-11-18T08:00:00+01:00');
  await versCourses(fr, page);
  await fr.evaluate(() => { const d = document.querySelector('#courses-plus-tard details'); if(d) d.open = true; });
  await fr.evaluate(() => { document.querySelector('[data-fini="Gel douche"]').click(); });
  await page.waitForTimeout(300);
  const r = await fr.evaluate(() => ({ f: JSON.parse((window.__bcLire || (k => localStorage.getItem(k)))('batcave-produits-fini')), L: [...document.querySelectorAll('li')].map(li => li.textContent).find(t => /^Gel douche/.test(t)), annuler: !!document.querySelector('[data-fini-annuler="Gel douche"]') }));
  ok(JSON.stringify(r.f) === JSON.stringify({'Gel douche': [{d:'2026-11-18', a:'2026-11-21'}]}), 'il est rachete le samedi qui suit, le 21 (' + JSON.stringify(r.f) + ')');
  ok(/fini le 18 nov\./.test(r.L) && r.annuler, 'la ligne dit « fini le 18 nov. » et propose d\'annuler');
  await fr.evaluate(() => { document.querySelector('[data-fini-annuler="Gel douche"]').click(); });
  await page.waitForTimeout(300);
  const r2 = await fr.evaluate(() => ({ f: JSON.parse((window.__bcLire || (k => localStorage.getItem(k)))('batcave-produits-fini') || '{}'), fini: !!document.querySelector('[data-fini="Gel douche"]') }));
  ok(!r2.f['Gel douche'] && r2.fini, 'annuler retire le « fini » du jour');
  await fr.evaluate(() => { document.querySelector('[data-fini="Gel douche"]').click(); });
  await ctx.close();
}

console.log('— samedi 21 : le gel douche est sur la liste du jour, et il en repart du 21');
{
  const stock = {'batcave-produits-fini': {'Gel douche': [{d:'2026-11-18', a:'2026-11-21'}]}, 'batcave-courses': {'5-0': true}};
  const {ctx, page, fr} = await ouvrir('2026-11-21T10:00:00+01:00', {stock});
  await versCourses(fr, page);
  const c = await fr.evaluate(() => { const k = [...document.querySelectorAll('#courses-grid .cat-card')].find(k => /Soin/.test(k.querySelector('h4').textContent)); return k ? [...k.querySelectorAll('li')].map(li => li.textContent) : []; });
  ok(c.length === 1 && /^Gel douche/.test(c[0]), 'le 21, « Soin et sante » porte le seul gel douche (' + c.length + ')');
  const coche = await fr.evaluate(() => JSON.parse((window.__bcLire || (k => localStorage.getItem(k)))('batcave-courses') || '{}'));
  ok(!coche['5-0'], 'une vieille coche au rang 5 (copie d\'avant) est partie : il n\'est pas coche d\'office (' + JSON.stringify(coche) + ')');
  const suite = await fr.evaluate(() => window.__bcPlanCourses().find(c => c.cat === 'Soin et santé').items.find(i => i.label === 'Gel douche'));
  ok(suite.ancre === '2026-11-21' && suite.semaines === 7 && !suite.mesure, 'il repart du 21, a son rythme de 7 semaines tant qu\'il n\'est pas mesure');
  /* un samedi apres 16:00 : les courses sont faites, le rachat va au samedi suivant */
  await page.clock.setFixedTime(new Date('2026-11-21T17:30:00+01:00'));
  await fr.evaluate(() => { const d = document.querySelector('#courses-plus-tard details'); if(d) d.open = true; document.querySelector('[data-fini="Shampoing"]').click(); });
  await page.waitForTimeout(300);
  const f = await fr.evaluate(() => JSON.parse((window.__bcLire || (k => localStorage.getItem(k)))('batcave-produits-fini')));
  ok(f['Shampoing'] && f['Shampoing'][0].a === '2026-11-28', 'un « fini » le samedi a 17:30 part au samedi d\'apres, le 28 (' + JSON.stringify(f['Shampoing']) + ')');
  await ctx.close();
}

console.log('— samedi 2 janvier : le second « fini » mesure la vraie duree');
{
  const stock = {'batcave-produits-fini': {'Gel douche': [{d:'2026-11-18', a:'2026-11-21'}, {d:'2027-01-02', a:'2027-01-02'}]}};
  const {ctx, page, fr} = await ouvrir('2027-01-02T10:00:00+01:00', {stock});
  const it = await fr.evaluate(() => window.__bcPlanCourses().find(c => c.cat === 'Soin et santé').items.find(i => i.label === 'Gel douche'));
  ok(it.semaines === 6 && it.mesure && it.ancre === '2027-01-02', 'du 21 novembre au 2 janvier : 6 semaines, mesurees (' + it.semaines + ')');
  await versCourses(fr, page);
  const L = await lignes(fr);
  ok(/toutes les 6 semaines \(durée mesurée\)/.test(L.find(t => /^Gel douche/.test(t)) || ''), 'la ligne dit « toutes les 6 semaines (duree mesuree) »');
  const h = await fr.evaluate(() => window.__bcCoutHors().hebdo);
  ok(h === 0, 'la duree mesuree ne change aucun montant : le soin est dans l\'enveloppe (' + h + ')');
  await ctx.close();
}

console.log('— le budget : « Sante » devient « Soin et sante », « Maison et menage » arrive');
{
  const stock = {'batcave-transactions': [{id:'s1', date:'2026-11-05', type:'Dépense', categorie:'Santé', montant:12.5, methode:'Carte', label:'Pharmacie'}],
                 'batcave-budget-limits': {'Nourriture': 200, 'Santé': 20}};
  const {ctx, page, fr} = await ouvrir('2026-11-09T21:00:00+01:00', {stock});
  const r = await fr.evaluate(() => ({ bl: JSON.parse((window.__bcLire || (k => localStorage.getItem(k)))('batcave-budget-limits')) }));
  /* 12 novembre : l'enveloppe remplace les trois plafonds -- un seul chiffre, 300 EUR, pour les trois postes. */
  ok(r.bl['Soin et santé'] === undefined && r.bl['Santé'] === undefined && r.bl['Maison et ménage'] === undefined && r.bl['Nourriture'] === undefined, 'plafonds : plus de Nourriture, Soin et sante, Maison et menage -- l\'enveloppe les remplace ; plus de Sante non plus (' + JSON.stringify(r.bl) + ')');
  await fr.evaluate(() => document.querySelector('.nav-btn[data-page="budget"]').click());
  await page.waitForTimeout(400);
  const b = await fr.evaluate(() => ({ cats: [...document.querySelectorAll('#budget-cats-list .bc-nom')].map(x => x.textContent), liste: document.getElementById('tx-list').textContent, sel: [...document.querySelectorAll('#tx-cat option')].map(o => o.textContent) }));
  ok(b.cats.includes('Soin et santé') && b.cats.includes('Maison et ménage') && !b.cats.includes('Santé'), 'les postes du budget : Soin et sante, Maison et menage, plus de Sante (' + b.cats.join(', ') + ')');
  const env = await fr.evaluate(() => (document.querySelector('.bud-env') || {}).textContent || '');
  ok(/L’enveloppe · courses, soin, ménage, laverie/.test(env) && /13 \/ 300 € · 4%/.test(env) && /Reste 288 € : il part dans la cagnotte le 24/.test(env), 'la barre de l\'enveloppe compte la pharmacie deja saisie (12,50 €) : 13 / 300 €, le reste a la cagnotte (' + env + ')');
  ok(/Soin et santé/.test(b.liste) && !/\bSanté\b/.test(b.liste.replace(/Soin et santé/g, '')), 'la depense de pharmacie deja saisie suit dans Soin et sante (' + b.liste.slice(0, 80) + ')');
  ok(b.sel.includes('Soin et santé') && b.sel.includes('Maison et ménage'), 'et on peut y saisir un ticket');
  await ctx.close();
}

console.log('— 6 decembre : l\'enveloppe se compte sur sa periode, du 25 au 24, pas sur le mois civil');
{
  /* Sa question du 6 decembre : « c'est quoi le budget courses estime restant pour le mois ». Le ticket du 28 novembre
     et la laverie du 29 sont dans l'enveloppe qui finit le 24 decembre ; celui du 20 novembre est dans celle d'avant. */
  const tx = [
    {id:'e0', date:'2026-11-20', type:'Dépense', categorie:'Nourriture', montant:40, methode:'Carte', label:'Courses, la periode d\'avant'},
    {id:'e1', date:'2026-11-28', type:'Dépense', categorie:'Nourriture', montant:67.47, methode:'Carte', label:'Courses'},
    {id:'e2', date:'2026-11-29', type:'Dépense', categorie:'Maison et ménage', montant:8, methode:'Carte', label:'Laverie'},
    {id:'e3', date:'2026-12-05', type:'Dépense', categorie:'Nourriture', montant:32.01, methode:'Carte', label:'Courses'},
    {id:'e4', date:'2026-12-03', type:'Dépense', categorie:'Autres', montant:22, methode:'Carte', label:'Hors enveloppe'}
  ];
  const postes = fr => fr.evaluate(() => { const o = {}; document.querySelectorAll('#budget-cats-list .bud-cat').forEach(x => { const n = x.querySelector('.bc-nom'), r = x.querySelector('.bc-reglage'); if(n && r) o[n.textContent] = r.textContent.trim(); }); return o; });
  {
    const {ctx, page, fr} = await ouvrir('2026-12-06T06:30:00+01:00', {stock: {'batcave-transactions': tx}});
    await fr.evaluate(() => document.querySelector('.nav-btn[data-page="budget"]').click());
    await page.waitForTimeout(400);
    const env = await fr.evaluate(() => (document.querySelector('.bud-env') || {}).textContent || '');
    ok(/107 \/ 300 € · 36%/.test(env), 'le 6 decembre : 67,47 + 8 + 32,01 comptes, le ticket du 20 novembre non — 107 / 300 € (' + env + ')');
    ok(/Du 25 nov\. au 24 déc\. · Reste 193 € : il part dans la cagnotte le 24/.test(env), 'la periode est ecrite, et le reste est le sien : 193 € (' + env + ')');
    const P = await postes(fr);
    ok(/^99 € · dans l’enveloppe/.test(P['Nourriture'] || '') && /^8 € · dans l’enveloppe/.test(P['Maison et ménage'] || '') && /^0 € · dans l’enveloppe/.test(P['Soin et santé'] || ''), 'les trois postes sur la meme periode : 99 + 8 + 0 = le total de l\'enveloppe (' + JSON.stringify([P['Nourriture'], P['Maison et ménage'], P['Soin et santé']]) + ')');
    /* « Autres » porte aussi le coiffeur, charge fixe posee le 1er (30 €) : 22 + 30, sur le mois civil. */
    ok(/^52 \/ 30 €/.test(P['Autres'] || ''), 'un poste hors enveloppe reste au mois civil : 22 saisis + 30 du coiffeur (' + P['Autres'] + ')');
    await ctx.close();
  }
  {
    const suite = tx.concat([{id:'e5', date:'2026-12-26', type:'Dépense', categorie:'Nourriture', montant:30, methode:'Carte', label:'Courses'}]);
    const {ctx, page, fr} = await ouvrir('2026-12-26T16:30:00+01:00', {stock: {'batcave-transactions': suite}});
    await fr.evaluate(() => document.querySelector('.nav-btn[data-page="budget"]').click());
    await page.waitForTimeout(400);
    const env = await fr.evaluate(() => (document.querySelector('.bud-env') || {}).textContent || '');
    ok(/30 \/ 300 € · 10%/.test(env) && /Du 25 déc\. au 24 janv\. · Reste 270 € : il part dans la cagnotte le 24/.test(env), 'le 26 decembre : une enveloppe neuve, le ticket du 5 decembre n\'y est plus — 30 / 300 € (' + env + ')');
    const P = await postes(fr);
    ok(/^30 € · dans l’enveloppe/.test(P['Nourriture'] || ''), 'et la Nourriture ne compte que le ticket du 26 (' + P['Nourriture'] + ')');
    await ctx.close();
  }
}
{
  const {ctx, fr} = await ouvrir('2026-11-09T21:00:00+01:00');
  const bl = await fr.evaluate(() => JSON.parse((window.__bcLire || (k => localStorage.getItem(k)))('batcave-budget-limits')));
  ok(bl['Soin et santé'] === undefined && bl['Maison et ménage'] === undefined && bl['Nourriture'] === undefined, 'installation neuve : aucun des trois plafonds, l\'enveloppe seule (' + JSON.stringify(bl) + ')');
  await ctx.close();
}
{
  /* 10 novembre : la veille, le plafond Maison et menage avait ete pose a 14 ; un lave-vaisselle par jour le fait
     suivre a 15 (postes-soin-maison-v2) -- seulement s'il vaut encore 14.
     11 novembre : la lessive baisse (le linge de maison a la laverie), la v2 le laisse donc a 14 ; la v3 le prend
     a 14 comme a 15 et le porte a 50, la laverie comprise. */
  const veille = {'batcave-budget-limits': {'Nourriture': 200, 'Soin et santé': 28, 'Maison et ménage': 14}, 'batcave-postes-soin-maison-v1': true};
  const {ctx, fr} = await ouvrir('2026-11-10T09:00:00+01:00', {stock: veille});
  const bl = await fr.evaluate(() => JSON.parse((window.__bcLire || (k => localStorage.getItem(k)))('batcave-budget-limits')));
  ok(bl['Maison et ménage'] === undefined && bl['Soin et santé'] === undefined && bl['Nourriture'] === undefined, 'le plafond pose le 9 (14), Batcave pas rouverte depuis : l\'enveloppe le remplace (' + JSON.stringify(bl) + ')');
  await ctx.close();
}
{
  const sien = {'batcave-budget-limits': {'Nourriture': 200, 'Soin et santé': 28, 'Maison et ménage': 25}, 'batcave-postes-soin-maison-v1': true};
  const {ctx, fr} = await ouvrir('2026-11-10T09:00:00+01:00', {stock: sien});
  const bl = await fr.evaluate(() => JSON.parse((window.__bcLire || (k => localStorage.getItem(k)))('batcave-budget-limits')));
  ok(bl['Maison et ménage'] === undefined, 'meme un plafond qu\'il avait pose lui-meme (25) : c\'est lui qui a demande l\'enveloppe unique (' + bl['Maison et ménage'] + ')');
  await ctx.close();
}
{
  /* 11 novembre : le plafond de la v2 (15) suit la laverie -- 14,34 + 8 x 52 / 12, arrondi au-dessus */
  const v2 = {'batcave-budget-limits': {'Nourriture': 200, 'Soin et santé': 28, 'Maison et ménage': 15}, 'batcave-postes-soin-maison-v1': true, 'batcave-postes-soin-maison-v2': true};
  const {ctx, fr} = await ouvrir('2026-11-11T21:00:00+01:00', {stock: v2});
  const bl = await fr.evaluate(() => JSON.parse((window.__bcLire || (k => localStorage.getItem(k)))('batcave-budget-limits')));
  ok(bl['Maison et ménage'] === undefined && bl['Soin et santé'] === undefined, 'le plafond de la v2 (15) aussi : l\'enveloppe (' + JSON.stringify(bl) + ')');
  await ctx.close();
}

console.log('— le plan d\'argent : leur moyenne, des le samedi 14');
{
  const {ctx, fr} = await ouvrir('2026-11-09T21:00:00+01:00');
  const a = await fr.evaluate(() => { const a = window.__bcMoisArgent('2026-11-09'); return {cagnotte: a.cagnotte, soins: a.periode.soins, bal: a.periode.balayage, ligne: a.lignes.find(l => l.soins) || null, somme: a.lignes.slice(1).reduce((t, l) => t + l.montant, 0), fin: a.lignes[a.lignes.length - 1].solde, ordre: a.lignes.map(l => l.soins ? 'S' : l.laverie ? 'L' : l.courses ? 'C' : l.cagnotte ? 'K' : '.').join(''), soinsMois: a.soinsMois, lav: a.lignes.find(l => l.laverie) || null}; });
  /* 12 novembre, l'enveloppe : la cagnotte se lit sur les periodes de 300 EUR (des le 25 novembre) -- 700 moins les
     charges fixes du mois le plus cher de l'annee (celui de la licence, novembre 2027), moins 300, moins la marge
     Basic-Fit : 100 EUR, chaque mois. */
  ok(a.cagnotte === 100, 'la cagnotte : 100 € le 25, chaque mois (' + a.cagnotte + ')');
  ok(a.soins === 0 && !a.ligne, 'plus de ligne « Soin et maison » : le soin et le menage n\'ont plus de prix (' + a.soins + ')');
  ok(a.lav && a.lav.action === 'La laverie × 2' && a.lav.montant === 16 && /60 °C/.test(a.lav.detail) && /Maison et ménage/.test(a.lav.detail), 'la periode en cours (avant l\'enveloppe) garde la laverie : deux dimanches, le 15 et le 22, 16 € (' + (a.lav && a.lav.action) + ')');
  ok(/CLK$/.test(a.ordre), 'le fil finit par les courses, la laverie, puis le balayage (' + a.ordre + ')');
  const dec = await fr.evaluate(() => { const a = window.__bcMoisArgent('2026-11-25'); return {cagnotte: a.cagnotte, env: a.lignes.find(l => /L’enveloppe/.test(l.action)) || null, ordre: a.lignes.map(l => l.cagnotte ? 'K' : l.courses ? 'C' : l.laverie ? 'L' : '.').join(''), bal: a.lignes[a.lignes.length - 1].montant, somme: a.lignes.slice(1).reduce((t, l) => t + l.montant, 0), fin: a.lignes[a.lignes.length - 1].solde}; });
  ok(dec.cagnotte === 100 && dec.env && dec.env.montant === 300 && /CK$/.test(dec.ordre) && !/L/.test(dec.ordre), 'du 25 novembre : 100 € a la cagnotte, une seule ligne « L\'enveloppe » de 300 € (courses, soin, menage, laverie), puis le balayage (' + dec.ordre + ')');
  /* 9 décembre, le sprint (« économiser 100 € ») : pas de JJB avant le lundi 4 janvier, l'abonnement de décembre (70 €,
     le 5) ne se paie pas -- 61,51 + 70 = 131,51 € balayés le 24 */
  ok(pres(dec.bal, 131.51, 0.02) && pres(dec.somme, 700) && Math.abs(dec.fin) < 0.001, 'le 24 : 131,51 € balayes (le club de décembre ne se paie pas), plus ce qui reste de l\'enveloppe ; le compte finit a zero (' + dec.bal.toFixed(2) + ')');
  const club = await fr.evaluate(() => { const a = window.__bcMoisArgent('2026-11-25'), b = window.__bcMoisArgent('2026-12-25'); return {dec: a.lignes.find(l => /club/i.test(l.action)) || null, jan: b.lignes.find(l => /club/i.test(l.action)) || null}; });
  ok(club.dec && club.dec.montant === 0 && /rien ce mois-ci/.test(club.dec.action) && /4 janvier/.test(club.dec.detail) && club.jan && club.jan.montant === 70 && /Paie le club/.test(club.jan.action),
     'le fil le dit : « le club : rien ce mois-ci » jusqu\'au 24 décembre, puis 70 € le 5 janvier (' + (club.dec && club.dec.action) + ' · ' + (club.jan && club.jan.action + ' ' + club.jan.montant) + ')');
  ok(pres(a.somme, 700) && Math.abs(a.fin) < 0.001, 'le fil fait toujours 700 €, et le compte finit a zero');
  const sept = await fr.evaluate(() => { const a = window.__bcMoisArgent('2026-09-25'); return {soins: a.periode.soins, ligne: !!a.lignes.find(l => l.soins)}; });
  ok(sept.soins === 0 && !sept.ligne, 'avant le 14 novembre, rien n\'est compte (la liste n\'existait pas)');
  await ctx.close();
}

console.log('— iPhone : pas de debordement');
{
  const {ctx, page, fr} = await ouvrir('2026-11-14T10:00:00+01:00', {viewport:{width:390, height:844}});
  await versCourses(fr, page);
  const m = await fr.evaluate(() => { const de = document.documentElement; return {w: de.scrollWidth, c: de.clientWidth, deb: [...document.querySelectorAll('.fini-btn')].filter(b => b.getBoundingClientRect().right > de.clientWidth + 1).length}; });
  ok(m.w <= m.c && m.deb === 0, 'la page tient en 390 px, les boutons « fini » aussi (' + JSON.stringify(m) + ')');
  await ctx.close();
}

await browser.close();
console.log(errs ? '\n' + errs + ' ECHEC(S)' : '\nTOUT VERT');
process.exit(errs ? 1 : 0);
