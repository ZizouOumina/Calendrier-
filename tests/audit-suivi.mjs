/* AUDIT DES PROCÉDÉS DE SUIVI
   Chaque compteur de la Batcave reçoit une entrée connue, et on vérifie ce qui ressort.
   L'idée n'est pas de tester du code mais de tester de l'ARITHMÉTIQUE : une minute
   travaillée doit se retrouver une fois, dans le bon compteur, et une seule fois. */
import { chromium } from 'playwright';
const b = await chromium.launch();
let err = 0, avert = 0;
const ok = (c,m)=>{ if(c) console.log('  ok    '+m); else { err++; console.log('  ERREUR '+m); } };
const note = m => { avert++; console.log('  ⚠     '+m); };

/* 18 novembre : le jour 1 passe au jeudi 19. Les calculs d'un lundi se lisent au premier lundi du programme, le 23 ;
   le jour 1 lui-même (section 10) au jeudi 19. Avant : le lundi 16 (15 novembre), le lundi 14 septembre. */
const JOUR = '2026-12-21';   /* lundi de JJB, dans le mois d'espagnol (19 novembre : pas de JJB avant le 2 decembre, et la semaine du 7 a un ferie). 8 decembre : la montee repart le mercredi 9 -- le lundi 14 est au palier 2 (1 h 56) ; le premier lundi a la grille entiere est le 21. 9 decembre, le sprint du rattrapage : toute l'etude compte, sans JJB jusqu'au 4 janvier -- la cible du lundi 21 est 5 h 16. 13 decembre, 04:43 (« minimum 10h par jour ») : du 13 decembre au 20 janvier, l'etude prend la journee (etudeIntensive) -- la cible du lundi 21 est 9 h 07 */
const JOUR1 = '2026-12-02';  /* mercredi, jour 1 du programme, de nouveau verrouille (30 novembre, « décale. » ; avant, le samedi 28 (« une derniere fois »), le mardi 24, le vendredi 20, le jeudi 19) */
async function ouvrir(seed, quand){
  const ctx = await b.newContext({viewport:{width:1440,height:1200}, timezoneId:'Europe/Madrid', locale:'fr-FR'});
  await ctx.addInitScript(s=>{
    window.claude = undefined;
    for(const [k,v] of Object.entries(s)) localStorage.setItem(k, JSON.stringify(v));
  }, seed || {});
  const page = await ctx.newPage();
  page.on('pageerror', e=>{err++; console.log('  PAGEERROR '+e.message);});
  await page.clock.install({time:new Date(quand || (JOUR+'T21:00:00+01:00'))});
  await page.goto('http://127.0.0.1:8199/host.html');
  await page.frameLocator('#f').locator('#dash-focus').waitFor({state:'attached',timeout:20000});
  const fr = page.frames().find(x=>x.url().includes('batcave.html'));
  await fr.evaluate(()=>document.querySelectorAll('.overlay').forEach(o=>o.hidden=true));
  await page.waitForTimeout(400);
  return {ctx, page, fr};
}
const plan = fr => fr.evaluate(()=>document.getElementById('dash-plan').innerText);
/* Les durées s'écrivent « 4 h 25 », « 55 min », « 0 » : on lit la ligne, pas un nombre. */
const ligneRev = t => {
  const m = t.match(/Révision — (\S[^\n]*?) sur (\S[^\n]*?) — il reste (\S[^\n🍅]*)/);
  return m ? {fait: m[1].trim(), cible: m[2].trim(), reste: m[3].trim()} : null;
};
const faitDe = (t, quoi) => { const m = t.match(new RegExp(quoi + ' — (\\S[^\\n]*?) sur ')); return m ? m[1].trim() : undefined; };
async function objectifs(fr, page){
  await fr.evaluate(()=>document.querySelector('.nav-btn[data-page="objectifs"]').click());
  await page.waitForTimeout(700);
  /* les boutons de navigation portent aussi data-page : viser la SECTION */
  return fr.evaluate(()=>document.querySelector('section.page[data-page="objectifs"]').innerText);
}
const sess = (type,label,duree,date=JOUR)=>({id:'s'+Math.random().toString(36).slice(2),
  date, debut: new Date(date+'T08:00:00+01:00').getTime(),
  fin: new Date(date+'T08:00:00+01:00').getTime()+duree*60000, duree, type, label});

console.log('\n═══ 1. La minute de révision : entrée = sortie ═══');
{
  const {ctx, page, fr} = await ouvrir({'batcave-sessions':[sess('cours','Anatomie',55)]});
  const t = await plan(fr);
  const m = ligneRev(t);
  ok(m && m.fait === '55 min', '55 min de révision → « ' + (m?m.fait:'?') + ' » affichées (55 min attendu)');
  /* 9 décembre, 05:30 : malade, « on commence tout jeudi » -- le lundi 21, le bloc boutique de 15:00 (1 h 41) va au
     rattrapage (« Approfondir », GRILLES_DATEES) : 316 + 101 = 417 min de révision, 6 h 57.
     13 décembre, 04:43 (« minimum 10h par jour ») : l'étude prend la journée (etudeIntensive) -- 547 min, 9 h 07.
     13 décembre, 07:45 (« je veux 10 h de révision chaque jour ») : le tram des jours de cours (Anki, 2 × 30 min) et le
     papier de 21:00 (30 min) comptent (etudeHorsBureau) -- 547 + 90 = 637 min, 10 h 37 */
  ok(m && m.cible === '10 h 37', 'cible du lundi : ' + (m?m.cible:'?') + ' (10 h 37 attendu)');
  /* 637 − 55 = 582 min : la même phrase ne mélange plus heures décimales et heures-minutes */
  ok(m && m.reste === '9 h 42', 'reste = cible − fait : ' + (m?m.reste:'?') + ' (9 h 42 attendu)');
  await ctx.close();
}

console.log('\n═══ 2. Espagnol : ni dans révision, ni dans projets ═══');
{
  const {ctx, page, fr} = await ouvrir({'batcave-sessions':[sess('projet','Español · Conversation',60)]});
  const t = await plan(fr);
  const rev = faitDe(t, 'Révision');
  const pro = faitDe(t, 'Projets perso');
  ok(rev === '0', '1 h d\'espagnol n\'entre PAS dans révision (révision = ' + rev + ')');
  ok(pro === undefined || pro === '0', '1 h d\'espagnol n\'entre PAS dans projets perso (projets = ' + (pro===undefined?'ligne absente':pro) + ')');
  const o = await objectifs(fr, page);
  ok(/Espagnol/.test(o), 'l\'objectif Espagnol existe');
  await ctx.close();
}

console.log('\n═══ 3. Le type « espagnol » hérité d\'anciennes sessions ═══');
{
  const {ctx, page, fr} = await ouvrir({'batcave-sessions':[sess('espagnol','Conversation',60)]});
  const t = await plan(fr);
  const rev = faitDe(t, 'Révision');
  ok(rev === '0', 'une session au vieux type « espagnol » n\'entre PAS dans la révision (révision = ' + rev + ')');
  const lignes = await fr.evaluate(()=>JSON.parse((window.__bcLire || ((k) => localStorage.getItem(k)))('batcave-sessions')||'[]'));
  ok(lignes.length === 1 && lignes[0].type === 'projet' && /^Español/.test(lignes[0].label || ''),
     'et elle a été réécrite au format actuel : ' + lignes.map(x=>x.type + ' / ' + x.label).join(', '));
  await ctx.close();
}

console.log('\n═══ 4. Journal + agrégat le même jour : pas de double compte ═══');
{
  const {ctx, page, fr} = await ouvrir({
    'batcave-sessions':[sess('cours','Anatomie',60)],
    'batcave-revision':[{id:'r1', date:JOUR, duree:60, matieres:{Anatomie:60}}]
  });
  const rev = faitDe(await plan(fr), 'Révision');
  ok(rev === '1 h', '60 min dans le journal + 60 min dans l\'agrégat → ' + rev + ' (1 h attendu, pas 2 h)');
  await ctx.close();
}
{
  const {ctx, page, fr} = await ouvrir({'batcave-revision':[{id:'r1', date:JOUR, duree:90, matieres:{}}]});
  const rev = faitDe(await plan(fr), 'Révision');
  ok(rev === '1 h 30', 'agrégat seul (journée sans journal) → ' + rev + ' (1 h 30 attendu)');
  await ctx.close();
}

console.log('\n═══ 5. Le bloc « Cours » de la fac n\'est pas de la révision ═══');
{
  const {ctx, page, fr} = await ouvrir({});
  const t = await plan(fr);
  const cible = (ligneRev(t) || {}).cible || '';
  /* 2 h de cours magistral en plus feraient 12 h 37 : la cible doit rester à 10 h 37 (13 décembre, 04:43 puis 07:45 : les
     journées de 10 h, le tram et le papier de 21:00, voir la section 1) */
  ok(cible === '10 h 37', 'cible = 10 h 37, les 17:30–19:30 de fac ne sont pas comptés (' + cible + ')');
  await ctx.close();
}

console.log('\n═══ 6. Sport : une séance vaut la part de ses cases cochées ═══');
{
  /* le jeudi du regime combat = « Haut lourd » : 10 exercices depuis le 25 septembre (les relevés de jambes
     suspendus sont revenus en fin de séance ; plus de curl inversé) ; les clés sont « <type>-<index> ».
     15 novembre : le lundi 16, jour 1, est un « Haut volume » et la séance de référence -- la scène se joue le jeudi 19. */
  /* 17 novembre : 11, la flexion du cou ferme la séance du jeudi (en trio avec les tractions serviette et le crunch) */
  /* 19 novembre : jour 1 au vendredi 20, la salle des le samedi 21 -- le premier jeudi de salle est le 26 */
  /* 26 novembre : jour 1 au samedi 28 -- le premier jeudi de salle est le 3 decembre (le 26 novembre est avant le jour 1) */
  const TYPE = 'Haut lourd', N = 11, JEUDI = '2026-12-03';
  for(const n of [0, 3, 4, 5, 7, N]){
    const st = {}; for(let i=0;i<n;i++) st[TYPE+'-'+i] = true;
    const {ctx, page, fr} = await ouvrir({['batcave-sport-'+JEUDI]: st}, JEUDI+'T21:00:00+01:00');
    const o = await objectifs(fr, page);
    const m = o.match(/Séances de sport tenues[\s\S]{0,60}?réel\s*\n?([\d,]+) séances/);
    const v = m ? m[1] : null;
    const attendu = (n / N).toFixed(1).replace('.', ',');
    ok(v === attendu, n + ' case(s) sur ' + N + ' → ' + v + ' séance comptée (' + attendu + ' attendu)');
    await ctx.close();
  }
}

console.log('\n═══ 6 bis. Blocs Español manqués : reportés dans QUEL compteur ? ═══');
{
  /* Le lundi, les blocs de 11:20, 13:00 et 14:00 sont des blocs Español. Manqués, ils sont
     annoncés comme « projets perso » et le report atterrit dans report.proj — alors que la
     cible du jour les range dans « es », jamais dans « proj ». */
  const {ctx, page, fr} = await ouvrir({}, JOUR+'T21:00:00+01:00');
  const t = await plan(fr);
  const ligne = (t.split('\n').filter(l=>/Bloc manqué/.test(l) && /Español/.test(l))[0]) || '';
  if(ligne){
    ok(!/projets perso/.test(ligne), 'des blocs Español manqués ne sont pas annoncés comme « projets perso » — ligne : ' + ligne.trim());
  } else ok(true, 'aucun bloc Español manqué à cette heure');
  await ctx.close();
}
{
  /* et l'effet du report sur la cible du lendemain */
  const {ctx, page, fr} = await ouvrir({'batcave-report':{date:'2026-11-24', rev:0, proj:120}}, '2026-11-24T06:00:00+01:00');
  const t = await plan(fr);
  const l = t.split('\n').filter(x=>/Projets perso —/.test(x))[0] || '(pas de ligne Projets perso)';
  console.log('       mardi 24, avec 2 h reportées dans « proj » : ' + l.trim());
  await ctx.close();
}

console.log('\n═══ 7. Repas : la cible du jour, sans case aliment par aliment ═══');
{
  const {ctx, page, fr} = await ouvrir({['batcave-meals-'+JOUR]: {'0-0':true}});
  /* Ni la cible ni le petit-dejeuner ne sont ecrits ici : on les redemande a la Batcave,
     qui les calcule depuis la table de composition. Un audit qui porte ses propres
     chiffres en dur devient faux des qu'un grammage bouge, et c'est l'audit qu'on
     corrige au lieu du defaut. */
  const s = await fr.evaluate(()=>{
    document.querySelector('.nav-btn[data-page="repas"]').click();
    return {sub: document.getElementById('meal-kcal-sub').textContent,
            jour: window.__bcMacrosJour().kcal,
            pdej: window.__bcMacrosRepas({name:'Petit-déjeuner'}).kcal,
            /* le nombre d'aliments se lit sur la carte, pas ici : 5 jusqu'au 23 septembre,
               6 depuis que le miel et les amandes y sont entres */
            nPdej: ([...document.querySelectorAll('.meal-card')].find(c => /Petit-déjeuner/.test(c.querySelector('.mtitle').textContent)) || document).querySelectorAll('input[type=checkbox]').length,
            nRepas: document.querySelectorAll('.meal-card').length};
  });
  const m = s.sub.match(/(\d+) \/ (\d+) kcal/);
  ok(m && Number(m[2]) === s.jour, 'cible du jour ' + (m?m[2]:'?') + ' kcal = la somme des ' + s.nRepas + ' repas (' + s.jour + ')');
  /* 16 novembre, sa décision : plus de case aliment par aliment -- la carte dit le plan, la pesée dit si c'est assez */
  ok(s.nPdej === 0 && s.pdej > 0, 'le petit-déjeuner (' + s.pdej + ' kcal) n\'a plus de case à cocher (' + s.nPdej + ')');
  await ctx.close();
}

console.log('\n═══ 8. Sommeil et eau : lus dans le journal du jour ═══');
{
  const {ctx, page, fr} = await ouvrir({['batcave-journal-'+JOUR]: {sommeil: 7, water: 2500}});
  console.log('       journal : 7 h de sommeil, 2 500 ml d\'eau');
  /* Le sommeil reste un objectif du mois, donc il se relit dans Objectifs. */
  const o = await objectifs(fr, page);
  const s = o.match(/Sommeil[\s\S]{0,140}?([\d,]+)\s*h/);
  ok(s && Math.abs(Number(s[1].replace(',','.'))-7) < 0.1, 'sommeil relu : ' + (s?s[1]:'?') + ' h');
  /* 16 novembre, sa décision : l'eau ne se note plus -- le tableau de bord ne la montre plus, le score ne la compte plus.
     Le sommeil, lui, se relit sur le journal du tableau de bord. */
  const e = await fr.evaluate(()=>{ document.querySelector('.nav-btn[data-page="dashboard"]').click();
                                    return document.getElementById('dash-journal').innerText; });
  ok(!/Eau/.test(e) && /Sommeil[\s\S]{0,40}?7\s*h/.test(e), 'le tableau de bord relit le sommeil (7 h), plus l\'eau : ' + e.replace(/\s+/g, ' ').slice(0, 60));
  await ctx.close();
}

console.log('\n═══ 9. Budget : la dépense variable est distinguée de la charge fixe ═══');
{
  const tx = [
    {id:'t1', date:JOUR, type:'Dépense', montant:100, fixed:false, categorie:'Courses'},
    {id:'t2', date:JOUR, type:'Dépense', montant:500, fixed:true,  categorie:'Loyer'},
    {id:'t3', date:JOUR, type:'Revenu',  montant:900, fixed:false, categorie:'Bourse'}
  ];
  const {ctx, page, fr} = await ouvrir({'batcave-transactions': tx});
  /* « Dépenses variables » etait un objectif ; depuis le 19 septembre il ne l'est plus
     (un seul palier, six metriques). La distinction variable / fixe reste le coeur du
     suivi budgetaire, alors on la verifie la ou elle vit : l'onglet Budget. */
  const o = await fr.evaluate(()=>{ document.querySelector('.nav-btn[data-page="budget"]').click();
                                    return document.querySelector('section.page[data-page="budget"]').innerText; });
  await page.waitForTimeout(300);
  ok(/100/.test(o), 'la dépense variable de 100 € apparaît dans Budget');
  ok(/500/.test(o), 'et la charge fixe de 500 € aussi, distinctement');
  const objs = await fr.evaluate(()=>window.__bcObjectifs().map(x=>x.metrique));
  ok(objs.indexOf('depenses_var') === -1, 'mais « Dépenses variables » n\'est plus un objectif semé');
  await ctx.close();
}

console.log('\n═══ 10. Jour 1 : aucun objectif en déficit ═══');
{
  const {ctx, page, fr} = await ouvrir({}, JOUR1+'T06:00:00+01:00');
  const o = await objectifs(fr, page);
  /* la ligne de synthèse fait foi : « X/Y dans les clous ou mieux · N en retard · … » */
  const m = o.match(/(\d+)\/(\d+) dans les clous ou mieux · (\d+) en retard · (\d+) sans données · (\d+) % de la période écoulée/);
  ok(m && m[3] === '0', 'le matin du 24 : ' + (m?m[3]:'?') + ' objectif(s) en retard (0 attendu) — ' + (m?m[0]:'ligne introuvable'));
  ok(m && Number(m[5]) <= 6, 'part de période écoulée le jour 1 : ' + (m?m[5]:'?') + ' % (pas 100 %)');
  await ctx.close();
}

console.log('\n═══ 11. Le réacteur et les cellules disent-ils la même chose ? ═══');
{
  /* Depuis le 25 septembre les projets perso n'ont ni cible ni minuteur : le réacteur ne
     leur dessine plus d'arc et le dit, la cellule dit ce que la grille leur donne dans la
     journée, et 1 h d'espagnol enregistrée ne les remplit toujours pas. Deux jours où la
     grille prévoit des blocs « Projets perso » : le 21 décembre (régime combat, l'e-commerce, après le mois d'espagnol
     -- 18 novembre : le mois va jusqu'au vendredi 18 décembre ; avant, le 14 décembre) et le 15 février (semestre 2). On
     fait 1 h d'espagnol et rien d'autre. Le 14 décembre est dans le mois d'espagnol : ses blocs de projets SONT de
     l'espagnol, la cellule le dit (« Español à leur place jusqu'au 18 déc. »). */
  {
    const d = '2026-12-14';
    const {ctx, page, fr} = await ouvrir({}, d+'T21:00:00+01:00');
    const cel = await fr.evaluate(()=>((document.getElementById('dash-temps').innerText.replace(/\n/g,' ').match(/Projets perso 0 ([^·]+)/)||[])[1] || ''));
    /* 26 novembre : le mois d'espagnol va du samedi 28 novembre au dimanche 27 decembre.
       30 novembre : du mercredi 2 decembre au vendredi 1er janvier.
       8 décembre, 23:45 (« on abandonne l'apprentissage de l'espagnol, je ferai ça au S2 ») : l'espagnol s'arrête le mardi 8 ;
       dès le 9, ses blocs sont des blocs de projets (la boutique). Le lundi 14 n'a plus d'espagnol à la place des projets :
       la cellule dit ce que la grille leur donne, sans minuteur, comme les autres jours.
       13 décembre, 04:43 (« minimum 10h par jour ») : du 13 décembre au 20 janvier, les blocs de projets vont à l'étude
       (etudeIntensive) -- le lundi 14, la grille ne leur donne plus rien, et la cellule le dit. */
    ok(/pas de bloc aujourd/.test(cel) && !/Español/.test(cel), d + ' : l\'espagnol en pause, les blocs de projets à l\'étude — « Projets perso 0 ' + cel.trim() + ' »');
    await ctx.close();
  }
  for(const d of ['2027-01-04','2027-02-15']){   /* 24 novembre : le mois d'espagnol va jusqu'au 23 decembre -- le 28, l'e-commerce. 30 novembre : il va jusqu'au 1er janvier -- le lundi 4, l'e-commerce */
    const {ctx, page, fr} = await ouvrir({'batcave-sessions':[
      {id:'sa', date:d, debut:Date.parse(d+'T11:20:00+01:00'), fin:Date.parse(d+'T12:20:00+01:00'),
       duree:60, type:'projet', label:'Español · gramática'}]}, d+'T21:00:00+01:00');
    const r = await fr.evaluate(()=>({
      reacteur: (document.getElementById('leg-proj')||{}).textContent || '',
      cellules: document.getElementById('dash-temps').innerText.replace(/\n/g,' ')
    }));
    const cel = (r.cellules.match(/Projets perso 0 ([^·]+)/)||[])[1] || '';
    /* 13 décembre, 04:43 (« minimum 10h par jour ») : le lundi 4 janvier est dans les journées d'étude (etudeIntensive,
       jusqu'au 20) -- ses blocs de projets vont à l'étude, la cellule dit « pas de bloc aujourd'hui » ; le 15 février, la
       grille leur rend leurs blocs */
    const attendu = d <= '2027-01-20' ? /pas de bloc aujourd/ : /au planning, sans minuteur/;
    ok(/^projets — sans minuteur$/.test(r.reacteur.trim()) && attendu.test(cel) && !/Español/.test(cel),
       d + ' : réacteur « ' + r.reacteur.trim() + ' », cellule « Projets perso 0 ' + cel.trim() + ' » — sans minuteur des deux côtés, l\'espagnol n\'y entre pas');
    await ctx.close();
  }
}

await b.close();
console.log('\n' + (err ? err + ' ERREUR(S)' : 'AUCUNE ERREUR DE CALCUL') + ' · ' + avert + ' point(s) d\'attention');
process.exit(err?1:0);
