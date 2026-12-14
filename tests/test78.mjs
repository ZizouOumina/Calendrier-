/* Lot 30 — les corrections de suivi, l'adaptation aux phases et à l'agenda Google,
   le format des durées, la recherche du journal, le rattrapage unique et la voix.
   Tout est éprouvé avec des valeurs fictives connues : on met une entrée, on lit ce qui
   sort, et on compare à ce qu'on avait calculé à la main. */
import { chromium } from 'playwright';
const b = await chromium.launch();
let err = 0;
const ok = (c,m)=>{ if(c) console.log('  ok  '+m); else { err++; console.log('  FAIL '+m); } };
async function ouvrir(seed, quand){
  const ctx = await b.newContext({viewport:{width:1440,height:1300}, timezoneId:'Europe/Madrid', locale:'fr-FR'});
  await ctx.addInitScript(s=>{ window.claude = undefined;
    for(const [k,v] of Object.entries(s||{})) localStorage.setItem(k, JSON.stringify(v)); }, seed || {});
  const page = await ctx.newPage();
  page.on('pageerror', e=>{err++; console.log('  PAGEERROR '+e.message);});
  await page.clock.install({time:new Date(quand)});
  await page.goto('http://127.0.0.1:8199/host.html');
  await page.frameLocator('#f').locator('#dash-focus').waitFor({state:'attached',timeout:20000});
  const fr = page.frames().find(x=>x.url().includes('batcave.html'));
  await fr.evaluate(()=>document.querySelectorAll('.overlay').forEach(o=>o.hidden=true));
  await page.waitForTimeout(450);
  return {ctx, page, fr};
}
const plan   = fr => fr.evaluate(()=>document.getElementById('dash-plan').innerText);
const temps  = fr => fr.evaluate(()=>document.getElementById('dash-temps').innerText.replace(/\n/g,' | '));
const legend = fr => fr.evaluate(()=>[...document.querySelectorAll('#leg-rev,#leg-proj')].map(e=>e.textContent).join(' ‖ '));
const es = (date, min, h='11:20') => ({id:'e'+min, date, debut:Date.parse(date+'T'+h+':00+02:00'),
  fin:Date.parse(date+'T'+h+':00+02:00')+min*60000, duree:min, type:'projet', label:'Español · gramática'});

console.log('\n== 1) Le réacteur et la cellule disent la même chose : projets sans minuteur ==');
/* Depuis le 25 septembre les projets perso n'ont plus de cible ni de minuteur : le reacteur
   ne leur dessine plus d'arc (« projets — sans minuteur »), la cellule dit ce que la grille
   leur donne dans la journee, et 1 h d'espagnol enregistree ne les remplit toujours pas. */
/* 7 novembre : le mois d'espagnol repris court jusqu'au 8 decembre -- le lundi sans phase est le 14 */
/* 18 novembre : le mois va jusqu'au vendredi 18 decembre -- le lundi sans phase est le 21 */
/* 24 novembre : le mois va jusqu'au mercredi 23 decembre -- le lundi sans phase est le 28 */
/* 30 novembre : jour 1 au mercredi 2 decembre, le mois va jusqu'au vendredi 1er janvier -- le premier lundi sans phase est
   le 4 janvier (les vacances : les blocs de projets de la journee sans cours) */
/* 13 décembre, 05:15 : du 13 décembre au 20 janvier, l'étude prend les blocs de projets (ETUDE_INTENSIVE) -- le jour du
   régime combat avec ses projets est le jeudi 21 janvier, après le dernier examen */
for(const [d, desc] of [['2027-01-21','regime combat, projets perso au programme'],
                        ['2027-02-15','semestre 2']]){
  const {ctx, fr} = await ouvrir({'batcave-sessions':[es(d,60)]}, d+'T21:00:00+02:00');
  const l = await legend(fr), t = await temps(fr);
  const cel = (t.match(/Projets perso \| 0 \| ([^|]+)/)||[])[1] || '';
  ok(/projets — sans minuteur/.test(l) && /au planning, sans minuteur/.test(cel) && !/Español/.test(cel),
     d + ' (' + desc + ') : réacteur « ' + ((l.match(/projets[^‖]*/)||['?'])[0]).trim() + ' », cellule « ' + cel.trim() + ' » — 1 h d\'espagnol ne remplit pas les projets');
  await ctx.close();
}

console.log('\n== 2) L\'espagnol manqué est une dette d\'espagnol, pas de projets ==');
{
  /* Le programme ouvre le MARDI 29 septembre (depuis le 28 au soir) : avant lui aucun bloc
     n'est du, donc aucun ne peut etre manque. On prend le lundi 5 octobre -- un lundi,
     toujours en phase 1 Espanol, et bien a l'interieur du programme.
     4 octobre : le lundi 5 devient le jour 1 ET le jour des premieres courses -- le plan du
     jour y porte l'inventaire et le ticket. On lit donc le mardi 6 (escribir a 14:00).
     12 octobre : le jour 1 passe au mardi 13 -- on lit le mardi 20 (escribir a 14:00).
     21 octobre : le jour 1 passe au mercredi 21 -- on lit le jeudi 22 (gramática 13:00, escribir 14:00).
     31 octobre : le jour 1 passe au dimanche 1er novembre -- on lit le jeudi 5 (gramática 13:00, escribir 14:00). */
  /* 11 novembre : jour 1 au jeudi 12 -- on lit le jeudi 19 (gramática 13:00, escribir 14:00).
     19 novembre : jour 1 au vendredi 20 -- on lit le jeudi 26.
     26 novembre : jour 1 au samedi 28 -- on lit le jeudi 3 decembre (le rattrapage ne touche pas aux blocs d'espagnol).
     4 decembre : la montee par paliers repart le samedi 5 -- du 2 au 4 rien n'est du. On lit le jeudi 10 (palier 2 : le
     plancher d'espagnol est de 1 h 03, gramática 13:00 en entier et le debut d'escribir 14:00).
     8 décembre : la montée repart le mercredi 9 -- du 2 au 8 rien n'est dû. Le jeudi 10 reste le premier jeudi dû, au
     palier 1 cette fois (40 %) : le plancher d'espagnol est de 42 min, pris dans gramática 13:00. */
  /* 8 décembre, 23:45 (« on abandonne l'apprentissage de l'espagnol, je ferai ça au S2 ») : l'espagnol s'arrête le mardi 8, et
     du 2 au 8 rien n'était dû -- plus aucun jour du programme n'a de bloc d'espagnol avant le S2. Le jeudi 10, les blocs de
     13:00 et 14:00 sont des blocs de projets : aucun bloc manqué ne parle d'espagnol, et la cible d'espagnol est nulle. */
  const {ctx, fr} = await ouvrir({}, '2026-12-10T21:00:00+01:00');
  const t = await plan(fr);
  const l = t.split('\n').filter(x=>/Bloc manqué/.test(x) && /Español|espagnol/.test(x))[0] || '';
  ok(!l, 'jeudi 10 : aucun bloc d\'espagnol manqué, l\'espagnol est en pause (' + (l.trim() || 'aucun') + ')');
  const g = await fr.evaluate(() => window.__bcGrille('weekday', '2026-12-10').filter(b => b[0] === '13:00' || b[0] === '14:00').map(b => b[1]).join(' · '));
  /* 9 décembre, 05:30 : malade, « on commence tout jeudi » -- le jeudi 10 devient le jour du départ : son bloc de 13:00
     (« Projets perso 1 ») devient « Projets perso 3 », l'heure d'étude que les courses et le batch de 11:20 ont prise
     (GRILLES_DATEES) ; 14:00 reste « Projets perso 2 », la boutique. Aucun des deux n'est de l'espagnol. */
  ok(g === 'Projets perso 3 · Projets perso 2', 'les blocs de 13:00 et 14:00 sont des blocs de projets (' + g + ')');
  await ctx.close();
}
{
  /* 2 h reportées en espagnol reviennent bien dans la cible d'espagnol du lendemain.
     Le mardi 15 prévoit 2 h 40 d'espagnol : avec 2 h de report on attend 4 h 40. */
  const {ctx, fr} = await ouvrir({'batcave-report':{date:'2026-09-15', rev:0, proj:0, es:120}}, '2026-09-15T06:00:00+02:00');
  const t = await temps(fr);
  /* dans le panneau Suivi, la cible passe sous la valeur (.mon-suivi .tv small{display:block}) :
     innerText y met un retour a la ligne, que temps() rend par « | ». Le motif l'admet. */
  ok(/Español \| 0 (\| )?\/ 4 h 40/.test(t), 'mardi 15 : 2 h 40 au programme + 2 h reportées = 4 h 40 de cible d\'espagnol' + (/Español \| 0 (\| )?\/ 4 h 40/.test(t) ? '' : ' — obtenu : ' + t));
  await ctx.close();
}

console.log('\n== 3) Sans bloc de projets dans la journée, la cellule dit pourquoi, avec la vraie date ==');
{
  const {ctx, fr} = await ouvrir({}, '2026-09-14T09:00:00+02:00');
  const t = await temps(fr), l = await legend(fr);
  /* 7 novembre : es-1 s'arrete le 7 novembre (le mois repart le 9) */
  ok(/Español à leur place jusqu’au 07 nov/.test(t), 'cellule : ' + (t.match(/Español à leur place[^|]*/)||['(absent)'])[0]);
  ok(/projets — sans minuteur/.test(l), 'réacteur : ' + (l.match(/projets[^‖]*/)||['(absent)'])[0].trim());
  await ctx.close();
}
{
  const {ctx, fr} = await ouvrir({}, '2027-01-21T09:00:00+01:00');   /* 13 décembre, 05:15 : jusqu'au 20 janvier, les projets vont à l'étude -- le jeudi 21 ; avant : 30 novembre : le mois repris finit le vendredi 1er janvier, le premier lundi apres lui est le 4 ; 24 novembre : le mois repris finit le mercredi 23 decembre ; 18 novembre : le mois repris finit le vendredi 18 decembre ; la phase Español finit le 15 novembre (depuis le 15 octobre) ; le mois repris, le 8 decembre (7 novembre) */
  const t = await temps(fr);
  ok(!/Español à leur place/.test(t) && /Projets perso \| 0 \| \d+ h( \d+)? au planning, sans minuteur/.test(t),
     'le jeudi 21 janvier, la mention disparaît et la grille redonne des blocs de projets, toujours sans minuteur : ' + (t.match(/Projets perso[^|]*\|[^|]*\|[^|]*/)||[''])[0].trim());
  await ctx.close();
}

console.log('\n== 4) Un rendez-vous dans l\'agenda Google n\'est pas un bloc manqué ==');
{
  /* On simule la réponse du connecteur : gcalWeekEvents est alimenté par le watch MCP,
     on l'écrit directement pour éprouver la règle sans connecteur. */
  /* Le programme ouvre le MARDI 29 septembre (depuis le 28 au soir) : avant lui aucun bloc
     n'est du, donc aucun ne peut etre manque. On prend le lundi 5 octobre -- un lundi,
     toujours en phase 1 Espanol, et bien a l'interieur du programme. 12 octobre : le lundi 19.
     19 octobre : le jour 1 passe au mardi 20 -- on lit le mardi 20 (Anki 1 et Anki 2 le matin).
     21 octobre : le jour 1 passe au mercredi 21 -- on lit le jeudi 22 (Anki 1 et Anki 2 le matin).
     31 octobre : le jour 1 passe au dimanche 1er novembre, et le jeudi est un jour de salle a 07:00 --
     on lit le mercredi 4 (Anki 1 a 07:20, Étudier en avance a 08:20). */
  /* 11 novembre : jour 1 au jeudi 12 -- on lit le mercredi 18 (Anki 1 a 07:20, Étudier en avance a 08:20). */
  /* 18 novembre : jour 1 au jeudi 19 -- le mercredi 18 est avant le programme ; on lit le mercredi 25 */
  /* 26 novembre : jour 1 au samedi 28 -- le mercredi 25 est avant le programme ; on lit le mercredi 2 decembre (Anki 1 a 07:20,
     Étudier en avance a 08:20, comme tous les mercredis ; le JJB de 10:30 n'entre pas dans le rendez-vous) */
  /* 4 decembre : la montee repart le samedi 5 -- le mercredi 2 ne doit rien ; on lit le mercredi 9 (palier 2 : le plancher
     prend Anki matinal 05:30, Anki 1 07:20 et le debut d'Étudier en avance 08:20 ; le rendez-vous couvre les deux derniers,
     il reste Anki matinal a reprocher) */
  /* 8 décembre : la montée repart le mercredi 9 -- le mercredi 9 est le jour du départ, au palier 1 (40 %) : le plancher
     prend toujours Anki matinal 05:30, Anki 1 07:20 et le début d'Étudier en avance 08:20 ; le rendez-vous couvre les
     deux derniers, il reste les 50 min d'Anki matinal à reprocher */
  /* 9 décembre, 05:30 : malade, « on commence tout jeudi » -- le mercredi 9 n'a plus de grille ; on lit le mercredi 16
     (Anki matinal 05:30, Anki 1 07:20, Étudier en avance 08:20, comme tous les mercredis ; toute l'étude compte) : le
     rendez-vous couvre Anki 1 et le début d'Étudier en avance, il reste Anki matinal (et le reste du jour) à reprocher */
  const {ctx, page, fr} = await ouvrir({}, '2026-12-16T21:00:00+01:00');
  const avant = (await plan(fr)).split('\n').filter(l=>/Bloc manqué/.test(l)).length;
  await fr.evaluate(()=>{
    /* mercredi = 3 ; un vrai rendez-vous couvre Anki 1 et le debut d'Étudier en avance */
    window.__bcSetGcal && window.__bcSetGcal({3:[['07:15','Dentiste — dents de sagesse','09:30']]});
  });
  await page.waitForTimeout(300);
  const apres = await fr.evaluate(()=>{ window.__bcRenderPlan(); return document.getElementById('dash-plan').innerText; });
  ok(/pris par ton agenda|Agenda —/.test(apres), 'la Batcave dit pourquoi ces blocs ne comptent pas : ' +
     ((apres.match(/[^\n]*(?:pris par ton agenda|📅 Agenda —)[^\n]*/)||['(absent)'])[0]).trim());
  const manqueRev = (apres.match(/Bloc manqué — ([^ ]+ ?[^ ]*) de révision/)||[])[1];
  /* la liste entre parentheses est celle des blocs NON FAITS ; Anki 1 et Étudier en avance,
     couverts par le rendez-vous, sont cites a part (« pris par ton agenda ») et n'y sont pas */
  const nonFaits = (apres.match(/de révision non faites \(([^)]*)\)/)||[])[1] || '';
  ok(manqueRev !== undefined ? !/Anki 1|Étudier en avance/.test(nonFaits) : true,
     'Anki 1 et Étudier en avance ne sont plus comptés comme manqués (non faits : ' + (nonFaits||'aucun') + ' ; dette révision : ' + (manqueRev||'aucune') + ')');
  ok(avant >= 1, 'sans agenda, la dette existait bien (' + avant + ' item(s))');
  await ctx.close();
}

console.log('\n== 5) Les durées s\'écrivent en heures et minutes, jamais en dixièmes ==');
{
  /* 15 novembre : avant le jour 1, le plan ne reproche plus la révision -- la scène se joue le lundi 23, dans le programme */
  /* 24 novembre : le lundi 23 est avant le jour 1 -- le lundi 30, meme grille (le mois d'espagnol, pas encore de JJB) */
  /* 30 novembre : jour 1 au mercredi 2 decembre -- le lundi 30 est avant le programme ; le lundi 7, le premier du programme
     (le mois d'espagnol, le JJB de 10:30, le rattrapage) */
  /* 8 décembre : la montée repart le mercredi 9 -- le lundi 7 ne doit rien (palier 0) ; le premier lundi de la montée est
     le 14, même grille (Anki 1 05:30, Étudier en avance 09:00, la question ouverte 13:00 : 3 h 13 au minuteur) */
  const {ctx, fr} = await ouvrir({'batcave-sessions':[{id:'s1',date:'2026-12-14',
    debut:Date.parse('2026-12-14T05:30:00+01:00'), fin:Date.parse('2026-12-14T06:25:00+01:00'),
    duree:55, type:'cours', label:'Anatomie'}]}, '2026-12-14T21:00:00+01:00');
  const t = await plan(fr), c = await temps(fr), l = await legend(fr);
  const ligne = t.split('\n').filter(x=>/Révision —/.test(x))[0] || '';
  /* 19 novembre : pas de JJB avant le 2 decembre -- le lundi 23, la matinee du club est du travail : 4 h 21 au lieu de 3 h 13.
     26 novembre : le rattrapage du 30 donne aussi le bloc de projets de 11:20 aux revisions -- 5 h 16
     30 novembre : le lundi 7 decembre, le JJB de 10:30 prend la matinee -- Anki 1 (05:30), Étudier en avance (09:00) et la
     question ouverte (13:00) : 3 h 35 dans la journee, 3 h 13 au minuteur (le guide dit la meme chose) ; 55 min faites,
     il reste 2 h 18 */
  /* 1er décembre, le crescendo : le lundi 7 est au palier 2 (60 % de la grille) -- 3 h 13 x 0,6 = 1 h 56 au minuteur ;
     55 min faites, il reste 1 h 01.
     4 décembre : la montée repart le samedi 5, trois jours par palier -- le lundi 7 est le dernier jour du palier 1
     (40 %) : 3 h 13 x 0,4 = 1 h 17 au minuteur ; 55 min faites, il reste 22 min
     8 décembre : la montée repart le mercredi 9 -- le lundi 14 est le dernier jour du palier 2 (60 %) :
     3 h 13 x 0,6 = 1 h 56 au minuteur ; 55 min faites, il reste 1 h 01
     8 décembre au soir, le sprint du rattrapage : toute l'étude compte dès le 9, la matinée du club (pas de JJB jusqu'au
     3 janvier) et la soirée vont au travail -- 5 h 16 au minuteur ; 55 min faites, il reste 4 h 21
     9 décembre, 05:30 : malade, « on commence tout jeudi » -- pour finir le rattrapage le jeudi 24 malgré le jour perdu, le
     long bloc boutique du lundi 14 (Projets perso 4, 15:00 → 16:50) devient « Approfondir » (GRILLES_DATEES) : 1 h 41 de
     plus au minuteur, 6 h 57 ; 55 min faites, il reste 6 h 02
     13 décembre, 05:15 (« minimum 10h par jour ») : la salle en pause, son créneau (07:20) et le reste de la boutique vont à
     l'étude jusqu'à 10 h de blocs (ETUDE_INTENSIVE) -- 9 h 07 au minuteur ; 55 min faites, il reste 8 h 12
     13 décembre, 07:45 (« je veux 10 h de révision chaque jour ») : Anki dans le tram (17:00, 19:30) et la relecture papier
     de 21:00 comptent -- 10 h 37 au minuteur ; 55 min faites, il reste 9 h 42
     14 décembre, 08:20 (couché à 02:00, « je commence a reviser à 8h30 ») : le lundi 14 commence à 08:30 (REVEILS_DATES)
     -- Anki 1 (50 min) sort, Anki 2 passe de 83 à 25 min : 8 h 49 au minuteur ; les 55 min du scénario (une séance de
     05:30, hors de la grille du jour) comptent toujours : il reste 7 h 54
     14 décembre, vers 09:05 (sa sieste de 09:00 à 10:15) : « Étudier en avance » (73 min) devient la sieste, l'« Anki 2 » de
     08:30 (25 min, ses cours téléchargés) ne compte plus : 7 h 11 au minuteur, il reste 6 h 16
     14 décembre, vers 18:05 (épuisé, rien de fait, au lit à 20:40) : la soirée sort (REVEILS_DATES, toute la journée) -- ni
     le papier de 21:00 (30 min) ni la clôture du cours (20 min) : 6 h 21 au minuteur, il reste 5 h 26
     14 décembre, vers 18:10 : pas d'Anki dans le tram du retour (30 min) : 5 h 51 au minuteur, il reste 4 h 56 */
  ok(/Révision — 55 min sur 5 h 51 — il reste 4 h 56/.test(ligne), 'plan : ' + ligne.trim());
  ok(!/\d,\dh|\d,\d h/.test(t + c + l), 'plus une seule durée en dixièmes d\'heure sur le tableau de bord');
  ok(/55 min/.test(c), 'cellule : ' + (c.match(/Révision[^|]*\|[^|]*/)||[''])[0].trim());
  await ctx.close();
}

console.log('\n== 6) La recherche du journal ==');
{
  const {ctx, page, fr} = await ouvrir({
    'batcave-journal-2026-09-08':{notes:'Journée dure, mal au ventre toute la matinée.', mood:2, sommeil:6},
    'batcave-journal-2026-09-07':{notes:'Bonne session Anki, 120 cartes.', mood:4, sommeil:7.5},
    'batcave-journal-2026-09-05':{notes:'Ventre gonflé après le lait du matin.', mood:3}
  }, '2026-09-14T21:00:00+02:00');
  await fr.evaluate(()=>document.querySelector('.nav-btn[data-page="bilan"]').click());
  await page.waitForTimeout(400);
  const cpt = () => fr.evaluate(()=>document.getElementById('journal-hist-count').textContent);
  ok((await cpt()) === '3 journées', 'sans filtre : ' + await cpt());
  const chercher = async q => { await fr.evaluate(v=>{const c=document.getElementById('journal-recherche'); c.value=v; c.dispatchEvent(new Event('input'));}, q); await page.waitForTimeout(300); };
  await chercher('ventre');
  ok((await cpt()) === '2 sur 3 journées', '« ventre » (une majuscule, un accent) : ' + await cpt());
  ok((await fr.evaluate(()=>document.querySelectorAll('#journal-hist mark').length)) === 2, 'les deux occurrences sont surlignées');
  await chercher('septembre');
  ok((await cpt()) === '3 sur 3 journées', '« septembre » cherche aussi dans la date écrite : ' + await cpt());
  await chercher('licorne');
  ok(/Aucune journée/.test(await fr.evaluate(()=>document.getElementById('journal-hist').innerText)), 'un mot absent le dit clairement');
  await ctx.close();
}

console.log('\n== 7) Rattrapage unique après une absence ==');
{
  /* Le programme ouvre le MARDI 29 (depuis le 28 septembre au soir), donc rien avant n'est une
     journee manquee ; ouvert le 16, revenu le 1er octobre : deux journees sans cloture, le 29 et le 30. C'est bien DEUX
     qu'il faut ici -- tout l'objet du test est qu'une absence ne fasse qu'UN item, et
     une seule journee ne le prouverait pas. Le retour etait au 24 quand le depart etait
     au 22, au 25 quand il etait au 23 ; il glisse avec lui. Depuis le 30 septembre au soir,
     le jour 1 est le jeudi 1er octobre : retour le samedi 3, les 1er et 2 sans cloture.
     Depuis le 4 octobre, le jour 1 est le lundi 5 : retour le mercredi 7, les 5 et 6 sans cloture.
     Depuis le 12 octobre, le jour 1 est le mardi 13 : retour le jeudi 15, les 13 et 14 sans cloture.
     Depuis le 14 octobre, le jour 1 est le jeudi 15 : retour le samedi 17, les 15 et 16 sans cloture.
     Depuis le 15 octobre, le jour 1 est le vendredi 16 : retour le dimanche 18, les 16 et 17 sans cloture.
     Depuis le 16 octobre, le jour 1 est le samedi 17 : retour le lundi 19, les 17 et 18 sans cloture.
     Depuis le 19 octobre, le jour 1 est le mardi 20 : retour le jeudi 22, les 20 et 21 sans cloture.
     Depuis le 21 octobre, le jour 1 est le mercredi 21 : retour le vendredi 23, les 21 et 22 sans cloture.
     Le meme jour, au jeudi 22 : retour le samedi 24, les 22 et 23 sans cloture.
     Depuis le 31 octobre, le jour 1 est le dimanche 1er novembre : retour le mardi 3, les 1er et 2 sans cloture. */
  /* 11 novembre : jour 1 au jeudi 12 -- retour le samedi 14, les 12 et 13 sans cloture.
     12 novembre : jour 1 au vendredi 13 -- retour le dimanche 15, les 13 et 14 sans cloture.
     13 novembre : jour 1 au samedi 14 -- retour le lundi 16, les 14 et 15 sans cloture.
     15 novembre : jour 1 au lundi 16 -- retour le mercredi 18, les 16 et 17 sans cloture.
     18 novembre : jour 1 au jeudi 19 -- retour le samedi 21, les 19 et 20 sans cloture.
     19 novembre : jour 1 au vendredi 20 -- retour le dimanche 22, les 20 et 21 sans cloture.
     24 novembre : jour 1 au mardi 24 -- retour le jeudi 26, les 24 et 25 sans cloture.
     26 novembre : jour 1 au samedi 28 -- retour le lundi 30, les 28 et 29 sans cloture. */
  /* 30 novembre : jour 1 au mercredi 2 decembre -- retour le vendredi 4, les 2 et 3 sans cloture.
     4 decembre : la montee repart le samedi 5 -- les 2, 3 et 4 ne devaient rien, ils ne sont pas des journees manquees ;
     retour le lundi 7, les 5 et 6 sans cloture.
     8 décembre : la montée repart le mercredi 9 -- du 2 au 8 rien n'était dû, ce ne sont pas des journées manquées ;
     retour le vendredi 11, les 9 et 10 sans clôture. */
  /* 9 décembre, 05:30 : malade, « on commence tout jeudi » -- le mercredi 9, sans grille, ne doit rien : ce n'est pas une
     journée manquée. Retour le samedi 12, les 10 et 11 sans clôture.
     11 décembre : encore malade, « si je commence demain » -- la montée repart le samedi 12 : du 2 au 11, rien n'était dû.
     Retour le lundi 14, les 12 et 13 sans clôture. */
  const {ctx, page, fr} = await ouvrir({'batcave-last-open':'2026-09-16'}, '2026-12-14T10:00:00+01:00');
  const t = await plan(fr);
  const l = t.split('\n').filter(x=>/Absence —/.test(x))[0] || '';
  ok(/2 journées sans clôture \(12 déc\., 13 déc\.\)/.test(l), 'un seul item pour toute l\'absence : ' + l.trim().slice(0, 90));
  ok((t.match(/Absence —/g)||[]).length === 1, 'un seul, pas un par jour manqué');
  ok(/Rien n'a été rempli à ta place/.test(l), 'aucune donnée inventée à la place des jours manqués');
  await fr.evaluate(()=>document.querySelector('[data-plan-rattrapage]').click());
  await page.waitForTimeout(400);
  ok(!/Absence —/.test(await plan(fr)), 'une fois vu, il ne revient pas');
  await ctx.close();
}
{
  const {ctx, fr} = await ouvrir({'batcave-last-open':'2026-10-16'}, '2026-10-17T10:00:00+02:00');
  ok(!/Absence —/.test(await plan(fr)), 'ouvert hier : aucun rattrapage');
  await ctx.close();
}


console.log('\n== 8) Une sauvegarde du vieux format : l\'espagnol ne gonfle plus la révision ==');
{
  /* Trois lignes fictives d'une sauvegarde d'avant le changement de format : type
     « espagnol », le type que plus aucun bouton ne produit. Elles doivent atterrir dans
     Español, pas dans la révision — et être réécrites au format actuel. */
  const D = '2026-11-16';   /* phase 2 : la grille prévoit à la fois des projets et de l'espagnol */
  const vieille = (h, min, quoi) => ({id:'v'+h, date:D, debut:Date.parse(D+'T'+h+':00:00+01:00'),
    fin:Date.parse(D+'T'+h+':00:00+01:00')+min*60000, duree:min, type:'espagnol', label:quoi});
  const {ctx, page, fr} = await ouvrir({'batcave-sessions':[
    vieille('11', 60, 'Conversation'), vieille('13', 30, 'Español · annales'), vieille('16', 30, '')
  ]}, D+'T21:00:00+01:00');
  const t = await temps(fr);
  const cel = (nom) => (t.match(new RegExp(nom + ' \\| ([^|]+)'))||[])[1] || '';
  ok(/^\s*0/.test(cel('Révision')), 'la révision reste à zéro : ' + cel('Révision').trim());
  ok(/2 h/.test(cel('Español')), 'les 2 h atterrissent dans Español : ' + cel('Español').trim());
  ok(/^\s*0/.test(cel('Projets perso')), 'et pas dans les projets perso : ' + cel('Projets perso').trim());

  /* la normalisation a réécrit les lignes au format actuel, une fois pour toutes */
  const apres = await fr.evaluate(()=>JSON.parse((window.__bcLire || ((k) => localStorage.getItem(k)))('batcave-sessions')||'[]'));
  ok(apres.length === 3 && apres.every(x => x.type === 'projet'), 'les trois lignes sont passées en « projet » : ' + apres.map(x=>x.type).join(', '));
  ok(apres.every(x => /^Español/.test(x.label)), 'et leur libellé commence par « Español » : ' + apres.map(x=>x.label).join(' · '));
  ok(apres.filter(x => x.label === 'Español · annales').length === 1, 'un libellé déjà correct n\'est pas préfixé deux fois');
  ok(apres.filter(x => x.label === 'Español · Conversación').length === 1, 'un libellé vide reçoit un nom lisible');

  /* et la répartition par tâche du panneau Español les voit */
  const parTache = await fr.evaluate(()=>{ document.querySelector('.nav-btn[data-page="etudes"]').click();
                                           return document.getElementById('es-taches-7').innerText.replace(/\s+/g,' '); });
  ok(/Conversation/.test(parTache) && /annales/.test(parTache), 'le panneau Español les répartit par tâche : ' + parTache.slice(0, 80));

  /* le vérificateur de cohérence ne doit rien signaler une fois normalisé */
  const reste = await fr.evaluate(()=>JSON.parse((window.__bcLire || ((k) => localStorage.getItem(k)))('batcave-sessions')||'[]').filter(x=>x.type==='espagnol').length);
  ok(reste === 0, 'plus aucune ligne au vieux format (' + reste + ')');
  await ctx.close();
}

await b.close();
console.log(err? '\n'+err+' ECHEC(S)' : '\nTOUT VERT');
process.exit(err?1:0);
