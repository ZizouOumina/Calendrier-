/* Le lot du 12 septembre au soir : le dimanche devient le jour d'entretien.
   Ce que ce fichier garde :
   - les habitudes RETIREES ne reviennent pas, meme rapportees par la synchro cloud ;
   - le cycle de N semaines tombe sur les bonnes dates, ancre comprise ;
   - la serie et le taux d'une habitude a cycle ne comptent QUE les jours dus -- sans ca,
     une coupe de cheveux d'une semaine sur trois se lisait « ratee » deux samedis sur trois ;
   - les mensurations ont bien disparu partout ;
   - et aucune banniere d'incoherence ne s'allume au demarrage, ce qui etait le symptome
     quand un semis listait encore une habitude retiree. */
import { chromium } from 'playwright';
const b = await chromium.launch();
let err = 0;
const ok = (c, m) => { if(c) console.log('  ok  ' + m); else { err++; console.log('  FAIL ' + m); } };

async function jour(quand, local){
  const ctx = await b.newContext({viewport:{width:1440,height:1000}, timezoneId:'Europe/Madrid', locale:'fr-FR'});
  /* 16 novembre : la routine est sans case chez lui ; ce test vérifie les dates des habitudes à rythme, lues dans les cases -- la routine y reste en cases (drapeau posé) */
  await ctx.addInitScript(seed => {
    window.claude = undefined;
    localStorage.setItem('batcave-sans-case-v1', 'true');
    Object.keys(seed || {}).forEach(k => localStorage.setItem(k, JSON.stringify(seed[k])));
    window.__w = [];
    const vrai = Storage.prototype.setItem;
    Storage.prototype.setItem = function(k, v){ window.__w.push(k); return vrai.call(this, k, v); };
  }, local || {});
  const page = await ctx.newPage();
  page.on('pageerror', e => { err++; console.log('  PAGEERROR ' + quand + ' : ' + e.message); });
  await page.clock.install({ time: new Date(quand) });
  await page.goto('http://127.0.0.1:8199/host.html');
  await page.frameLocator('#f').locator('#dash-focus').waitFor({state:'attached', timeout:20000});
  const fr = page.frames().find(x => x.url().includes('batcave.html'));
  await fr.evaluate(() => { document.querySelectorAll('.overlay').forEach(o => o.hidden = true); });
  await page.waitForTimeout(400);
  return { ctx, page, fr };
}
const ids = fr => fr.evaluate(() => JSON.parse((window.__bcLire || ((k) => localStorage.getItem(k)))('batcave-habits') || '[]').map(h => h.id));
const duJour = fr => fr.evaluate(() => { window.__bcJournee.rendre(); return [...document.querySelectorAll('#mj-cases li label, #mj-routine li label')].map(x => x.textContent); });   /* 17 novembre : lues dans « Ma journée » */

console.log('\n== 301) Installation neuve : les retirees ne sont jamais semees ==');
{
  const { ctx, fr } = await jour('2026-09-20T09:00:00+02:00');
  const l = await ids(fr);
  ok(!l.includes('core-gratitude') && !l.includes('core-pesee') && !l.includes('core-photos'),
     'ni gratitude, ni pesée du lundi, ni photos de quinzaine');
  ok(l.includes('core-pesee-dim') && l.includes('core-photos-dim') && l.includes('core-cheveux')
     && l.includes('core-rasage') && l.includes('core-brosse-dents') && l.includes('core-shampoing')
     && l.includes('core-serviette-visage') && l.includes('core-serviette-corps')
     && l.includes('core-draps') && l.includes('core-menage') && l.includes('core-ongles'),
     'les onze nouvelles sont là (' + l.length + ' habitudes au total)');
  await ctx.close();
}

console.log('\n== 302) Une liste venue du cloud avec les retirees est nettoyée, une seule fois ==');
{
  const sale = [{id:'core-lit', label:'Lit fait', icon:'🛏️'},
                {id:'core-gratitude', label:'3 choses', icon:'🙏'},
                {id:'core-pesee', label:'Pesée du lundi, à jeun', icon:'⚖️', jours:[1]}];
  const { ctx, fr } = await jour('2026-09-21T09:00:00+02:00', {
    'batcave-habits': sale, 'batcave-habits-seed-v2': true, 'batcave-habits-seed-v3': true,
    'batcave-habits-seed-v4': true, 'batcave-habits-seed-v5': true, 'batcave-habits-seed-v6': true, 'batcave-habits-seed-v7': true, 'batcave-habits-seed-v8': true });
  const l = await ids(fr);
  ok(!l.includes('core-gratitude') && !l.includes('core-pesee') && l.includes('core-lit'),
     'les deux retirées sont parties, le reste est intact (' + l.join(', ') + ')');
  const n = await fr.evaluate(() => window.__w.filter(k => k === 'batcave-habits').length);
  ok(n === 1, 'une seule réécriture de batcave-habits, pas une par appel (' + n + ')');
  await ctx.close();
}

console.log('\n== 303) Un cloud déjà propre ne déclenche aucune réécriture ==');
{
  /* « Propre » suppose que toutes les generations de semis sont deja passees, la derniere
     comprise : un drapeau manquant n'est pas un cloud propre, c'est un cloud a completer,
     et l'ecriture qui suit est la bonne. v9 = la taie d'oreiller du mercredi (20 septembre),
     v10 = le cou du jeudi soir (30 septembre, retiré le 17 novembre : un cloud propre ne le porte plus). v11 = la douche froide (5 octobre). v12 = la
     lumiere du matin (21 octobre). */
  const propre = [{id:'core-lit', label:'Lit fait', icon:'🛏️'},
                  {id:'core-pesee-dim', label:'Pesée du dimanche, à jeun', icon:'⚖️', jours:[0]},
                  {id:'core-taie-merc', label:'Taie d’oreiller changée', icon:'🛌', jours:[3]},
                  {id:'core-douche-froide', label:'Douche froide — 30 à 60 s en fin de douche', icon:'🚿', jours:[0,3,5]},
                  {id:'core-lumiere', label:'Lumière du matin — 15 min dehors, dès qu’il fait jour', icon:'☀️'},
                  {id:'core-rideau-douche', label:'Rideau de douche à la machine, 40 °C', icon:'🧺', jours:[0], cycleSemaines:4, ancre:'2026-12-13'},
                  {id:'core-entretien-semaine', label:'Robot et aspirateur nettoyés', icon:'🧹', jours:[0]},
                  {id:'core-entretien-mois', label:'Entretien du mois des machines', icon:'🔧', jours:[0], cycleSemaines:4, ancre:'2026-11-29'},
                  {id:'core-machine-filtre', label:'Machine à laver : filtre et joint', icon:'🌀', jours:[0], cycleSemaines:4, ancre:'2026-12-06'},
                  {id:'core-detartrage', label:'Bouilloire et rice cooker détartrés', icon:'☕', jours:[0], cycleSemaines:4, ancre:'2026-12-13'},
                  {id:'core-frigo', label:'Frigo vidé et nettoyé', icon:'🧊', jours:[6], cycleSemaines:4, ancre:'2026-11-28'},
                  {id:'core-robot-filtre', label:'Robot : filtre neuf', icon:'🤖', jours:[0], cycleSemaines:8, ancre:'2026-12-27'},
                  {id:'core-robot-brosse-laterale', label:'Robot : brosse latérale neuve', icon:'🤖', jours:[0], cycleSemaines:16, ancre:'2027-01-24'},
                  {id:'core-robot-brosses', label:'Robot : brosses principales neuves', icon:'🤖', jours:[0], cycleSemaines:36, ancre:'2027-05-16'},
                  {id:'core-aspi-pieces', label:'Aspirateur : brosse et filtre neufs', icon:'🧹', jours:[0], cycleSemaines:16, ancre:'2027-02-21'},
                  {id:'core-oreiller', label:'Oreiller lavé', icon:'🛏️', jours:[0], cycleSemaines:16, ancre:'2027-01-03'},
                  {id:'core-couette', label:'Couette lavée', icon:'🛌', jours:[0], cycleSemaines:26, ancre:'2027-01-17'},
                  {id:'core-matelas', label:'Matelas tourné et aspiré', icon:'🛏️', jours:[0], cycleSemaines:13, ancre:'2026-12-06'},
                  {id:'core-brosses-silicone', label:'Brosses de douche lavées et désinfectées', icon:'🫧', jours:[0], sansCase:true}];   /* v13 = le rideau de douche (14 novembre), v14 = l'entretien des machines (15 novembre), v16 = les brosses de douche (24 novembre) */
  const { ctx, fr } = await jour('2026-09-21T09:00:00+02:00', {
    'batcave-habits': propre, 'batcave-habits-seed-v2': true, 'batcave-habits-seed-v3': true,
    'batcave-habits-seed-v4': true, 'batcave-habits-seed-v5': true, 'batcave-habits-seed-v6': true, 'batcave-habits-seed-v7': true, 'batcave-habits-seed-v8': true, 'batcave-habits-seed-v9': true, 'batcave-habits-seed-v10': true, 'batcave-habits-seed-v11': true, 'batcave-habits-seed-v12': true, 'batcave-habits-seed-v13': true, 'batcave-habits-seed-v14': true, 'batcave-habits-seed-v15': true, 'batcave-habits-seed-v16': true });
  const n = await fr.evaluate(() => window.__w.filter(k => k === 'batcave-habits').length);
  ok(n === 0, 'aucune écriture (' + n + ')');
  await ctx.close();
}

console.log('\n== 304) La coupe de cheveux : le SAMEDI, une semaine sur trois ==');
/* Le coiffeur est ferme le dimanche. Coupe le samedi 12 septembre, donc due le 3 octobre,
   puis le 24, puis le 14 novembre. Avant l'ancre, elle ne s'affiche pas du tout : rien n'est
   « en retard » avant d'exister. Le 30 septembre au soir, il saute le coiffeur du mois
   (budget) : l'ancre passe au samedi 31 octobre, puis 21 novembre, 12 decembre. */
for (const [d, nom, du] of [['2026-09-19','sam. 19 sept (avant l\'ancre)',false],
                            ['2026-09-26','sam. 26 sept',false],
                            ['2026-10-03','sam. 3 oct (coiffeur sauté ce mois-ci)',false],
                            ['2026-10-10','sam. 10 oct',false],
                            ['2026-10-24','sam. 24 oct',false],
                            ['2026-10-31','sam. 31 oct',true],
                            ['2026-11-14','sam. 14 nov',false],
                            ['2026-11-21','sam. 21 nov',true],
                            ['2026-10-04','dim. 4 oct (pas un samedi)',false]]) {
  const { ctx, fr } = await jour(d + 'T09:00:00+02:00');
  const l = await duJour(fr);
  ok(l.some(t => /Coupe de cheveux/.test(t)) === du, nom + ' : coupe ' + (du ? 'due' : 'pas due'));
  await ctx.close();
}

console.log('\n== 305) La brosse à dents : douze semaines ==');
/* 28 septembre au soir, « tout commence demain » : l'ancre du dimanche passe au 4 octobre,
   premier dimanche du programme.
   11 novembre, la nuit : le jour 1 est le jeudi 12 novembre -- l'ancre passe au dimanche 15, premier dimanche du
   programme (ancre-dimanche-v3). La brosse neuve le 15 (le paquet s'achete le samedi 14), puis le 7 fevrier.
   15 novembre : jour 1 au lundi 16 -- l'ancre passe au dimanche 22 (ancre-dimanche-v5) : la brosse neuve le 22, puis le 14 fevrier. */
for (const [d, nom, du] of [['2026-09-20','dim. 20 sept (avant l\'ancre)',false],
                            ['2026-10-04','dim. 4 oct (l\'ancienne ancre, avant la nouvelle)',false],
                            ['2026-11-08','dim. 8 nov (avant l\'ancre)',false],
                            ['2026-11-15','dim. 15 nov (l\'ancienne ancre, la veille du jour 1)',false],
                            ['2026-11-22','dim. 22 nov (l\'ancienne ancre, avant le jour 1)',false],
                            ['2026-11-29','dim. 29 nov (l\'ancienne ancre, avant le jour 1)',false],
                            ['2026-12-06','dim. 6 déc (la première)',true],
                            ['2027-01-03','dim. 3 janv (l\'ancien rythme)',false],
                            ['2027-02-21','dim. 21 févr',false],
                            ['2027-02-28','dim. 28 févr',true]]) {   /* 24 novembre : jour 1 au mardi 24 -- l'ancre au dimanche 29 (ancre-dimanche-v6) : la brosse neuve le 29, puis le 21 fevrier. 30 novembre : jour 1 au mercredi 2 decembre -- l'ancre au dimanche 6 (ancre-dimanche-v7) : la brosse neuve le 6, puis le 28 fevrier */
  const { ctx, fr } = await jour(d + 'T09:00:00+02:00');
  const l = await duJour(fr);
  ok(l.some(t => /Brosse à dents/.test(t)) === du, nom + ' : brosse ' + (du ? 'due' : 'pas due'));
  await ctx.close();
}

/* 21 octobre au soir : la pesee passe a CHAQUE dimanche (pesee-hebdo-v1). Les photos gardent
   leur cycle de quatre semaines : elles tombent toujours un dimanche de pesee. */
console.log('\n== 305b) Pesée chaque dimanche, photos une fois sur quatre ==');
/* Les deux partent de la MEME ancre, donc une seance photo tombe TOUJOURS un dimanche de
   pesee, jamais l'inverse. Quatre semaines pour les photos parce que la seance sert a deux
   suivis lents : l'acne se juge sur douze semaines, et un corps qui prend un kilo par mois ne
   se voit pas a quinze jours d'ecart.
   L'ancre est au 20 SEPTEMBRE depuis sa decision du 19. Elle etait au 13, une semaine avant
   le jour 1 : sa premiere photo serait tombee le 11 octobre, trois semaines apres le depart,
   et l'image du point de depart n'aurait jamais existe.
   Le shampoing tombe les quatre jours de muscu — lundi, mardi, jeudi, samedi — PLUS le
   dimanche depuis qu'il y court. C'est lui qui l'a releve : ajouter le cardio sans toucher a
   l'hygiene laissait un jour de sueur sans shampooing. Mercredi et vendredi restent secs. */
/* 28 septembre au soir : l'ancre passe au 4 OCTOBRE, premier dimanche du programme -- la
   meme raison qu'au 19 : la photo et la pesee du point de depart tombent au depart. */
/* 11 novembre, la nuit : jour 1 au jeudi 12 novembre, l'ancre au dimanche 15 -- encore la meme raison. Les photos :
   15 novembre, 13 decembre, 10 janvier, 7 fevrier (le dimanche du bilan peau, douze semaines apres la premiere
   serie). Avant le 15, aucune : une seance du 4 octobre ou du 1er novembre n'a jamais eu lieu.
   15 novembre : jour 1 au lundi 16, l'ancre au dimanche 22 -- photos les 22 novembre, 20 decembre, 17 janvier et 14 fevrier. */
for (const [d, nom, pesee, photos, shamp] of [['2026-09-20','dim. 20 sept (avant l\'ancre)',true,false,true],
                                              ['2026-09-27','dim. 27 sept',true,false,true],
                                              ['2026-10-04','dim. 4 oct (l\'ancienne ancre)',true,false,false],
                                              ['2026-10-11','dim. 11 oct',true,false,false],
                                              ['2026-10-18','dim. 18 oct',true,false,false],
                                              ['2026-11-01','dim. 1er nov',true,false,false],
                                              ['2026-11-15','dim. 15 nov (la veille du jour 1)',true,false,false],
                                              ['2026-11-22','dim. 22 nov (l\'ancienne ancre, avant le jour 1)',true,false,false],
                                              ['2026-11-29','dim. 29 nov (l\'ancienne ancre, avant le jour 1)',true,false,false],
                                              ['2026-12-06','dim. 6 déc (l\'ancre : le point de départ)',true,true,false],
                                              ['2026-12-13','dim. 13 déc (le rideau, pas les photos)',true,false,false],
                                              ['2026-12-20','dim. 20 déc',true,false,false],
                                              ['2026-12-27','dim. 27 déc',true,false,false],
                                              ['2027-01-03','dim. 3 janv',true,true,false],
                                              ['2027-01-10','dim. 10 janv',true,false,false],
                                              ['2027-01-17','dim. 17 janv',true,false,false],
                                              ['2027-01-24','dim. 24 janv',true,false,false],
                                              ['2027-01-31','dim. 31 janv',true,true,false],
                                              ['2027-02-07','dim. 7 févr',true,false,false],
                                              ['2027-02-14','dim. 14 févr',true,false,false],
                                              ['2027-02-21','dim. 21 févr',true,false,false],
                                              ['2027-02-28','dim. 28 févr (le bilan peau)',true,true,false],   /* 24 novembre : l'ancre au dimanche 29 -- photos les 29 novembre, 27 decembre, 24 janvier et 21 fevrier. 30 novembre : jour 1 au mercredi 2 decembre, l'ancre au dimanche 6 (ancre-dimanche-v7) -- photos les 6 decembre, 3 janvier, 31 janvier et 28 fevrier (BILAN_PEAU_ISO) */
                                              ['2026-09-14','lun. 14 (muscu)',false,false,true],
                                              ['2026-09-15','mar. 15 (muscu)',false,false,true],
                                              ['2026-09-16','mer. 16 (repos)',false,false,false],
                                              ['2026-09-17','jeu. 17 (muscu)',false,false,true],
                                              ['2026-09-18','ven. 18 (repos)',false,false,false],
                                              ['2026-09-19','sam. 19 (muscu + course)',false,false,true]]) {
  const { ctx, fr } = await jour(d + 'T09:00:00+02:00');
  const l = await duJour(fr);
  const p = l.some(t => /Photos/.test(t)), pe = l.some(t => /Pesée/.test(t)),
        sh = l.some(t => /Shampoing/.test(t));
  ok(pe === pesee && p === photos && sh === shamp,
     nom + ' : pesée ' + pe + ' · photos ' + p + ' · shampoing ' + sh);
  /* une photo sans pesee le meme matin serait une erreur d'ancrage */
  if(p) ok(pe, nom + ' : la séance photo tombe bien un dimanche de pesée');
  await ctx.close();
}

console.log('\n== 305c) Les ongles : un dimanche sur deux, et les pieds les dimanches de photo ==');
/* Une seule ligne, ancree au 20 septembre comme la pesee -- donc les MEMES dimanches qu'elle.
   Les pieds n'ont pas leur propre habitude : le libelle dit qu'ils tombent les dimanches de
   photo, et comme les photos sont un cycle de quatre semaines sur la meme ancre, un dimanche
   de photo est toujours un dimanche d'ongles. C'est cette implication-la qu'on verrouille
   ici : si quelqu'un deplace une des deux ancres, le libelle devient un mensonge. */
/* 11 novembre, la nuit : l'ancre au dimanche 15 novembre. Avant elle, rien n'est du.
   15 novembre : l'ancre au dimanche 22 (jour 1 au lundi 16). */
for (const [d, nom, du] of [['2026-09-20','dim. 20 sept (avant l\'ancre)',false],
                            ['2026-09-27','dim. 27 sept',false],
                            ['2026-10-04','dim. 4 oct (l\'ancienne ancre)',false],
                            ['2026-10-11','dim. 11 oct',false],
                            ['2026-10-18','dim. 18 oct',false],
                            ['2026-11-15','dim. 15 nov (la veille du jour 1)',false],
                            ['2026-11-22','dim. 22 nov (l\'ancienne ancre, avant le jour 1)',false],
                            ['2026-11-29','dim. 29 nov (l\'ancienne ancre, avant le jour 1)',false],
                            ['2026-12-06','dim. 6 déc',true],
                            ['2026-12-13','dim. 13 déc',false],
                            ['2026-12-20','dim. 20 déc',true],
                            ['2026-12-27','dim. 27 déc',false],
                            ['2027-02-14','dim. 14 févr',true],
                            ['2027-02-21','dim. 21 févr',false],
                            ['2027-02-28','dim. 28 févr',true],   /* 24 novembre : l'ancre au dimanche 29 (jour 1 au mardi 24). 30 novembre : l'ancre au dimanche 6 decembre (jour 1 au mercredi 2) */
                            ['2026-09-14','lun. 14',false],
                            ['2026-09-19','sam. 19',false]]) {
  const { ctx, fr } = await jour(d + 'T09:00:00+02:00');
  const l = await duJour(fr);
  const on = l.some(t => /Ongles/.test(t)), ph = l.some(t => /Photos/.test(t)),
        pe = l.some(t => /Pesée/.test(t));
  ok(on === du, nom + ' : ongles ' + on + ' (' + du + ' attendu)');
  /* depuis le 21 octobre la pesee tombe chaque dimanche : un dimanche d'ongles est toujours un dimanche de pesee */
  if(on) ok(pe, nom + ' : les ongles tombent un dimanche de pesée');
  /* le libelle promet « pieds les dimanches de photo » : une photo sans ongles le rendrait faux */
  if(ph) ok(on, nom + ' : jour de photo, donc jour d\'ongles — les pieds ont bien une case');
  await ctx.close();
}
{
  const { ctx, fr } = await jour('2026-12-06T09:00:00+01:00');   /* 30 novembre : le premier dimanche d'ongles, le 6 decembre */
  const t = (await duJour(fr)).find(x => /Ongles/.test(x)) || '';
  ok(/mains/.test(t) && /pieds les dimanches de photo/.test(t),
     'le libellé porte la règle : « ' + t.trim() + ' »');
  await ctx.close();
}

console.log('\n== 306) Série et taux ne comptent que les jours dus ==');
{
  /* Deux coupes tenues, le 4 et le 25 octobre. Les dimanches intermediaires ne sont pas des
     echecs : la serie doit valoir 2 et le taux 100 %, pas 2 sur 4. */
  /* Depuis le 30 septembre, la coupe part du 31 octobre (coiffeur sauté en octobre). */
  const log = {'core-cheveux': ['2026-10-31','2026-11-21']};
  const { ctx, fr } = await jour('2026-11-21T20:00:00+01:00', {'batcave-habitlog': log});
  /* 17 novembre : plus de série ni de taux (plus de suivi des cases) -- reste le bon jour : la coupe tombe le samedi 21,
     se coche dans « Ma journée », et la coche du jour s'y lit */
  const r = await fr.evaluate(() => { window.__bcJournee.rendre(); const cb = document.querySelector('input[data-mj-hab="core-cheveux"]'); return cb ? cb.checked : null; });
  ok(r === true, 'samedi 21 : la coupe est dans « Ma journée », cochée (' + r + ')');
  await ctx.close();
}

console.log('\n== 306b) La balance énergétique a quitté les analyses ==');
/* 16 novembre, sa décision : les repas ne se cochent plus aliment par aliment -- la carte « Balance énergétique », qui
   croisait les calories cochées et la pente du poids, n'a plus de données : elle sort. La boucle poids → calories, qui
   ne lit que les pesées, reste (Repas). */
{
  const j = {};
  [0, 14, 28, 42].forEach(n => {
    const d = new Date('2026-11-15T12:00:00Z'); d.setDate(d.getDate() - n);
    j['batcave-journal-' + d.toISOString().slice(0, 10)] = {poids: 64 + n * 0.03, water: 0};
  });
  const { ctx, fr } = await jour('2026-11-15T09:00:00+01:00', j);
  const r = await fr.evaluate(() => ({ balance: window.__bcInsights().some(i => /Balance énergétique/.test(i.title)), n: window.__bcInsights().length }));
  ok(!r.balance && r.n === 7, 'plus de carte « Balance énergétique » (ni « Habitude la plus délaissée », 17 novembre) : ' + r.n + ' analyses');
  await ctx.close();
}

console.log('\n== 307) Les mensurations ont disparu ==');
{
  const { ctx, fr, page } = await jour('2026-10-01T09:00:00+02:00');
  const plan = await fr.evaluate(() => document.getElementById('dash-plan').innerText);
  ok(!/Mensuration/i.test(plan), 'plus de rappel dans le plan du jour');
  const sport = await fr.evaluate(() => {
    document.querySelector('.nav-btn[data-page="sport"]').click();
    return { panneau: !!document.getElementById('mesures-panel'), champ: !!document.getElementById('ms-cou'),
             txt: document.querySelector('section.page[data-page="sport"]').innerText };
  });
  ok(!sport.panneau && !sport.champ, 'plus de panneau ni de champ dans l\'onglet Sport');
  ok(!/Mensuration/i.test(sport.txt), 'le mot n\'apparaît plus dans l\'onglet');
  const cle = await fr.evaluate(() => Object.keys(localStorage).filter(k => /mesures/.test(k)));
  ok(cle.length === 0, 'aucune clé « mesures » écrite (' + JSON.stringify(cle) + ')');
  await ctx.close();
}

console.log('\n== 308) Le ménage du dimanche : dans la grille, donc dans l\'agenda ==');
{
  const { ctx, fr } = await jour('2026-10-11T09:00:00+02:00');
  const r = await fr.evaluate(() => {
    const g = window.__bcGrilleBase ? window.__bcGrilleBase('weekend', '2026-10-11') : [];
    const i = g.findIndex(x => /Ménage/.test(x[1]));
    return { heure: i > -1 ? g[i][0] : null, suivant: i > -1 && g[i+1] ? g[i+1].join(' ') : null,
             rappels: (window.__bcBlocsARappeler ? window.__bcBlocsARappeler('2026-10-11') : []).map(x => x.titre || x[1] || '') };
  });
  ok(r.heure === '16:30', 'le ménage est à 16:30 (' + r.heure + ')');
  /* Ce n'est plus le repos qui suit le menage : la course a pied lui prend sa premiere
     demi-heure depuis le 19 septembre. Le repos reprend a 18:00. */
  ok(/^17:30 Projets perso 3/.test(r.suivant || ''), 'un bloc de projets suit à 17:30 (la course est sortie avec le régime combat) (' + r.suivant + ')');
  await ctx.close();
}

console.log('\n== 309) Aucune bannière d\'incohérence au démarrage ==');
for (const d of ['2026-09-14','2026-09-20','2026-10-04','2026-12-13']) {
  const { ctx, fr } = await jour(d + 'T09:00:00+02:00');
  const banniere = await fr.evaluate(() => {
    const e = document.getElementById('coherence-banner');
    return e && !e.hidden && e.offsetHeight > 0 ? e.innerText.replace(/\s+/g, ' ') : '';
  });
  ok(banniere === '', d + ' : rien à signaler' + (banniere ? ' — ' + banniere.slice(0, 110) : ''));
  await ctx.close();
}

await b.close();
console.log(err ? '\n' + err + ' ÉCHEC(S)' : '\nTOUT VERT');
process.exit(err ? 1 : 0);
