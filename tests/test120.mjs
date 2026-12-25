/* 14 novembre au soir, sa demande : « tu peux pas mettre tout ce que je dois faire precisement dans la batcave, comme ca
   j'evite de devoir toucher a d'autres artefacts et tout est centralise. au jour le jour ». L'onglet « Ma journee » :
   le pas a pas du guide « Ta semaine », embarque jour par jour (#journees-guide), la ligne en cours, le passe replie,
   les cases du jour cochables ici meme, et la grille vivante quand celle du jour a change depuis l'ecriture. */
import { chromium } from 'playwright';
const URL = process.env.BC_HOST || 'http://127.0.0.1:8199/host.html';
let errs = 0;
const ok = (c,m) => { if(c) console.log('  ok  '+m); else { errs++; console.log('  FAIL '+m); } };
const browser = await chromium.launch();
async function ouvrir(quand, local, vue){
  const ctx = await browser.newContext({ viewport: vue || {width:1440,height:900}, timezoneId:'Europe/Madrid', locale:'fr-FR' });
  await ctx.addInitScript(() => { window.claude = undefined; });
  if(local) await ctx.addInitScript(x => { try{ if(sessionStorage.getItem('__amorce')) return; sessionStorage.setItem('__amorce','1'); }catch(e){} Object.keys(x).forEach(k => localStorage.setItem(k, JSON.stringify(x[k]))); }, local);
  const page = await ctx.newPage();
  page.on('pageerror', e => { errs++; console.log('  PAGEERROR: ' + e.message); });
  await page.clock.install({ time: new Date(quand) });
  await page.goto(URL, {timeout:20000}).catch(() => {});
  await page.frameLocator('#f').locator('#dash-plan').waitFor({ state:'attached', timeout:15000 });
  const fr = page.frames().find(x => x.url().includes('batcave.html'));
  await fr.waitForFunction(() => window.__bcInitFini === true, null, {timeout:20000});
  await fr.evaluate(() => { const r = document.getElementById('ritual-dismiss'); if(r) r.click(); document.querySelectorAll('.overlay').forEach(o => { o.hidden = true; }); });
  await page.waitForTimeout(300);
  return { ctx, page, fr };
}
const ouvrirOnglet = fr => fr.evaluate(() => document.querySelector('.nav-btn[data-page="journee"]').click());
const lignes = (fr, sel) => fr.evaluate(sel => [...document.querySelectorAll('#mj-fil > li' + (sel || ''))].map(li => li.dataset.t + ' ' + li.querySelector('.mj-quoi > b').textContent), sel);
/* SES echeances du 17 au 26 novembre (sa sauvegarde du 18) : la veille de chacune, le bloc du soir devient sa preparation.
   18 novembre : le jour 1 passe au jeudi 19 -- le pas a pas ecrit part du 19, et sa premiere semaine entiere (celle du 23)
   porte trois veilles : l'expose du mardi 24, la Practica 6 du mercredi 25, le jeudi 26.
   23 novembre : le jour 1 au mardi 24 -- le pas a pas ecrit part du 24 ; ses echeances du 1er au 16 decembre (sa sauvegarde
   du 19, celle qui a ecrit le guide) s'ajoutent, pour que les mardis de decembre suivent aussi le pas a pas.
   26 novembre : le jour 1 au samedi 28 (« une derniere fois ») -- le pas a pas ecrit part du 28. Ses echeances du 17 au 26
   novembre restent dans la liste : elles servent hors du guide (le lundi 23 prepare l'expose du mardi 24) ; celles de
   decembre portent les veilles du pas a pas (lundi 30, mardi 1er, jeudi 3, jeudi 10, lundi 14, mardi 15).
   30 novembre : le jour 1 au mercredi 2 decembre (« décale. ») -- le pas a pas ecrit part du 2. Le lundi 30 et le mardi 1er
   sortent du guide ; les veilles du pas a pas sont le jeudi 3, le jeudi 10, le lundi 14 et le mardi 15.
   4 decembre : « on va commencer tout samedi » -- le jour 1 reste le mercredi 2, la montee par paliers repart le samedi 5 et
   le pas a pas ecrit avec elle : il part du 5. Les 2, 3 et 4 sortent du guide (la grille de la Batcave, « avant le palier 1 ») ;
   les veilles du pas a pas sont le jeudi 10, le lundi 14 et le mardi 15.
   8 decembre : « on commence tout demain » -- le jour 1 reste le mercredi 2, la montee par paliers repart le mercredi 9 et
   le pas a pas ecrit avec elle : il part du 9 (47 jours, jusqu'au dimanche 24 janvier). Du 2 au 8, la grille de la Batcave
   (« avant le palier 1 ») ; le mercredi 9 suit une nuit blanche (pas de tatami, pas de sieste, au lit a 21:00), le premier
   JJB est le vendredi 11 ; les veilles du pas a pas restent le jeudi 10, le lundi 14 et le mardi 15.
   9 decembre, 05:30 : malade, « on commence tout jeudi » -- le mercredi 9 n'a plus de grille (GRILLES_DATEES : malade) ;
   la montee par paliers et le pas a pas ecrit partent du jeudi 10 (46 jours, jusqu'au dimanche 24 janvier), apres une
   nuit de sommeil : plus de nuit blanche. Les veilles du pas a pas restent le jeudi 10, le lundi 14 et le mardi 15.
   11 decembre, 10:06 : encore malade, « si je commence demain » -- le vendredi 11 n'a plus de grille non plus ; la montee
   par paliers et le pas a pas ecrit partent du samedi 12 (44 jours, jusqu'au dimanche 24 janvier). Les veilles du pas a
   pas sont le lundi 14 et le mardi 15. */
const ECHEANCES = [
  {id:'e1790127615851', date:'2026-11-17', heure:'15:30', type:'presentation', matiere:'Biología Celular y Genética Humana', label:'Exposiciones Orales', fait:false},
  {id:'e1790127635201', date:'2026-11-18', heure:'15:30', type:'tp', matiere:'Biología Celular y Genética Humana', label:'Práctica 5', fait:false},
  {id:'e1790125975768', date:'2026-11-19', heure:'17:30', type:'tp', matiere:'Anatomia 1', label:'Práctica 2. Sistema nervioso', fait:false},
  {id:'e1790127353435', date:'2026-11-20', heure:'17:30', type:'activite', matiere:'ANTROPOLOGÍA DENTAL E HISTORIA DE LA ODONTOLOGÍA', label:'Actividad 4', fait:false},
  {id:'e1790127677200', date:'2026-11-24', heure:'15:30', type:'presentation', matiere:'Biología Celular y Genética Humana', label:'Exposiciones Orales', fait:false},
  {id:'e1790127691884', date:'2026-11-25', heure:'15:30', type:'tp', matiere:'Biología Celular y Genética Humana', label:'Práctica 6', fait:false},
  {id:'e1790128126448', date:'2026-11-26', heure:'15:30', type:'questionnaire', matiere:'EPIDEMIOLOGÍA, SALUD PUBLICA Y BIOESTADISTICA APLICADA', label:'PROBLEMAS RR y OR en aula', fait:false},
  {id:'e1790125994119', date:'2026-11-26', heure:'17:30', type:'tp', matiere:'Anatomia 1', label:'Práctica 3. Histología', fait:false},
  {id:'e1790127715567', date:'2026-12-01', heure:'15:30', type:'tp', matiere:'Biología Celular y Genética Humana', label:'Problemas Genética', fait:false},
  {id:'e1790126020784', date:'2026-12-02', heure:'17:30', type:'tp', matiere:'Anatomia 1', label:'Láminas anatómicas 3: Sistema muscular', fait:false},
  {id:'e1790126033992', date:'2026-12-02', heure:'17:30', type:'questionnaire', matiere:'Anatomia 1', label:'Q3: Sistema Nervioso', fait:false},
  {id:'e1790127398819', date:'2026-12-04', heure:'17:30', type:'questionnaire', matiere:'ANTROPOLOGÍA DENTAL E HISTORIA DE LA ODONTOLOGÍA', label:'Q3: T7-T10', fait:false},
  {id:'e1790127421783', date:'2026-12-11', heure:'17:30', type:'activite', matiere:'ANTROPOLOGÍA DENTAL E HISTORIA DE LA ODONTOLOGÍA', label:'Actividad 5', fait:false},
  {id:'e1790127733433', date:'2026-12-15', heure:'15:30', type:'tp', matiere:'Biología Celular y Genética Humana', label:'Evaluación Problemas Genética', fait:false},
  {id:'e1790127750083', date:'2026-12-16', heure:'15:30', type:'questionnaire', matiere:'Biología Celular y Genética Humana', label:'Simulacro de prueba', fait:false},
  {id:'e1790126047369', date:'2026-12-16', heure:'17:30', type:'questionnaire', matiere:'Anatomia 1', label:'Q4: Sistema Muscular', fait:false}
];

console.log('\n== 1) Un onglet de plus, juste après le tableau de bord ; 2 l\'ouvre, 0 ouvre le dixième ==');
{
  const { ctx, fr } = await ouvrir('2026-12-02T10:00:00+01:00', {'batcave-echeances': ECHEANCES});   /* 30 novembre : le jour 1, le mercredi 2 */
  const v = await fr.evaluate(() => [...document.querySelectorAll('.nav-btn[data-page]')].filter(b => !b.hidden).map(b => b.dataset.page));
  ok(v.length === 10 && v[0] === 'dashboard' && v[1] === 'journee', 'dix onglets, « Ma journée » en deuxième : ' + v.join(' '));
  ok(await fr.evaluate(() => /Ma journée/.test(document.querySelector('.nav-btn[data-page="journee"]').textContent)), 'le bouton s\'appelle « Ma journée »');
  const clav = await fr.evaluate(() => {
    const t = k => { document.dispatchEvent(new KeyboardEvent('keydown', {key:k, bubbles:true}));
                     return [...document.querySelectorAll('.page.active')].map(s => s.dataset.page)[0]; };
    return [t('2'), t('0'), t('1')];
  });
  ok(clav.join(' → ') === 'journee → repas → dashboard', 'les touches 2, 0 et 1 : ' + clav.join(' → '));
  await ctx.close();
}

console.log('\n== 2) Samedi 12 décembre à 10:25, le premier jour du palier 1 : la ligne en cours, la carte « Maintenant », le passé replié ==');
{
  /* 8 décembre : la montée repart le mercredi 9 -- le premier jour du palier 1 est un mercredi, lendemain de nuit blanche ; lu
     à 08:25, dans le bloc de révision où finit le plancher (08:35), comme le samedi 5 se lisait à 10:00 (plancher à 10:20) */
  /* 9 décembre, 05:30 : malade, « on commence tout jeudi » -- le premier jour du palier 1 est le jeudi 10, après une nuit de
     sommeil ; lu à 10:25, dans l'Étudier en avance de 10:00 à 11:20, un bloc de révision avec son Pomodoro */
  /* 11 décembre : encore malade, « si je commence demain » -- le premier jour du palier 1 est le samedi 12 ; lu à 10:25, dans
     l'Approfondir de 09:00 à 11:20, un bloc de révision avec son Pomodoro */
  const { ctx, fr } = await ouvrir('2026-12-12T10:25:00+01:00', {'batcave-echeances': ECHEANCES});
  await ouvrirOnglet(fr);
  await fr.waitForTimeout(200);
  const r = await fr.evaluate(() => ({
    titre: document.getElementById('mj-titre').textContent, sous: document.getElementById('mj-sous').textContent,
    carte: document.getElementById('mj-maintenant').innerText, pomo: !!document.querySelector('#mj-maintenant [data-mj-pomodoro]'),
    notes: [...document.querySelectorAll('#mj-notes li')].map(li => li.textContent),
    prieres: [...document.querySelectorAll('.mj-prieres li')].map(li => li.textContent),
    alerte: !!document.querySelector('.mj-alerte'),
    reveil: document.querySelector('#mj-fil > li[data-t="05:20"]').className,
    espagnol: document.querySelector('#mj-fil > li[data-t="17:00"]').className,
    actividad: [...document.querySelectorAll('#mj-fil > li[data-t="05:30"] .mj-quoi > b')].map(b => b.textContent).join(' | '),
    pasVisibles: [...document.querySelectorAll('#mj-fil > li[data-t="05:20"] .mj-pas')].some(o => o.offsetParent !== null)
  }));
  /* 30 novembre : le jour 1 au mercredi 2 -- 5 h 05 de révisions dans la journée (le guide, build_guide.py) */
  /* 1er décembre, le crescendo : pendant la montée, le sous-titre dit le palier et son plancher (la cible du tableau de bord) */
  /* 4 décembre : le départ au samedi 5 -- le plancher du palier 1 un samedi : 2 h 10 d'école (5 h 25 × 0,4) et 44 min d'espagnol */
  /* 8 décembre : la montée repart le mercredi 9 -- le plancher du palier 1 un mercredi : 1 h 48 d'école et 20 min d'espagnol */
  /* 8 décembre, 23:45 : l'espagnol en pause jusqu'au S2 -- le plancher ne compte plus que l'école */
  /* 9 décembre, le sprint (« ok on fais les 4 ») : plus de plancher -- toute l'étude compte dès le 9 (3 h 36 au minuteur ce jour-là :
     l'heure de 13:00 est passée au batch, GRILLES_DATEES) */
  /* 9 décembre, 05:30 : malade, « on commence tout jeudi » -- le jeudi 10 : 4 h 16 au minuteur, soit Anki 1 (58 min), Anki 2
     (50), l'Étudier en avance (73), le bloc de 13:00 (55, l'heure d'étude que le batch de 11:20 a prise) et la préparation de
     l'Actividad 5 à 20:25 (20) : 256 min */
  /* 11 décembre : le samedi 12, 6 h 09 au minuteur (369 min) : l'Actividad 5 à 05:30, puis Anatomía 7, 8, 9.1 et 9.2 */
  /* 13 décembre, 03:46 : rien de fait le samedi 12 -- le rattrapage repart du dimanche 13 : le samedi 12 reste le premier jour
     du palier 1, toute l'étude y compte, sans tema : 4 h 46 au minuteur (286 min) */
  ok(r.titre === 'Ma journée' && /^Samedi 12 décembre · Palier 1 sur 4 · toute ton étude compte : 4 h 46 au minuteur$/.test(r.sous), 'le titre et la date : ' + r.sous);
  const now = await lignes(fr, '.now');
  /* 15 novembre : un bloc d'étude = une ligne, avec sa consigne (avant : « Révisions · 1 h 05 », sans rien dedans) */
  /* 19 novembre : jour 1 au vendredi 20, sans JJB -- 08:20 Étudier en avance jusqu'a 10:20, puis la question ouverte.
     23 novembre : jour 1 au mardi 24, la salle a 07:00 -- 10:00 Étudier en avance jusqu'a 11:20, puis la question ouverte
     26 novembre : jour 1 au samedi 28, la salle a 07:00 -- l'Approfondir de 09:00 a 11:20 porte le rattrapage (la fin de
     l'Actividad 1 d'Antropología, puis Anatomía 10.1 : la ligne prend le titre du tema), puis l'espagnol de 11:20
     30 novembre : jour 1 au mercredi 2, sans salle (le JJB a 10:30) -- l'Étudier en avance de 08:20 a 10:05 porte le
     rattrapage (la fin du tri du cuestionario 3 d'Anatomía, puis les láminas 3 : la ligne prend leurs titres), puis la
     collation d'avant le JJB a 10:05 */
  /* le plancher du jour 1 s'arrête à 08:35 dans ce bloc : la fin du tri et les láminas y sont en bonus, le titre ne nomme que le plancher */
  /* 4 décembre : le samedi 5, la salle à 07:00 -- l'Approfondir de 09:00 à 11:20 porte le rattrapage (la fin d'Anatomía 7,
     puis Anatomía 8 ; le plancher s'arrête à 10:20 dans ce bloc, la suite y est en bonus), puis l'espagnol de 11:20 */
  /* 8 décembre : la montée repart le mercredi 9 -- le mercredi 9, sans salle : l'Étudier en avance de 08:20 à 10:05 porte la
     suite d'Anatomía 8 (le plancher s'arrête à 08:35 dans ce bloc, la fin d'Anatomía 8 y est en bonus jusqu'à 09:20), puis
     la collation de 10:05 */
  /* 9 décembre, le sprint : 1 h 15 par tema -- l'Étudier en avance de 08:20 à 10:05 porte la fin d'Anatomía 8 (jusqu'à 08:50),
     puis Anatomía 1.1 ; plus de bonus : tout le bloc compte */
  /* 9 décembre, 05:30 : malade, « on commence tout jeudi » -- le jeudi 10, l'Étudier en avance de 10:00 à 11:20 porte la fin
     d'Anatomía 7 (jusqu'à 10:15), puis Anatomía 8 ; ensuite, à 11:20, les courses et le batch */
  /* 11 décembre : le samedi 12, l'Approfondir de 09:00 à 11:20 porte Anatomía 7 (jusqu'à 10:15), puis Anatomía 8 ; ensuite,
     à 11:20, le bloc de projet (la réserve de la boutique). L'Actividad 5 a ouvert la journée, à 05:30 */
  /* 13 décembre : le samedi 12, sans tema -- l'Approfondir de 09:00 à 11:20 garde sa consigne ordinaire (le sujet que tu
     choisis) ; l'Actividad 5 ouvre le dimanche 13, à 05:30 */
  ok(now.join(' | ') === '09:00 Approfondir', 'la ligne en cours : ' + now.join(' | '));
  ok(/Maintenant · 09:00 → 11:20/.test(r.carte) && /ensuite 11:20 · Projet · réserve/.test(r.carte) && /Le sujet, c'est toi qui le choisis/.test(r.carte) && !/Anatomía 7|Bonus|plancher/.test(r.carte), 'la carte « Maintenant » dit le bloc et le suivant, sans tema ; ni bonus ni plancher (' + r.carte.replace(/\s+/g, ' ').slice(0, 120) + '…)');
  ok(r.actividad !== 'Actividad 5 d’Antropología' && !/Actividad/.test(r.actividad), 'la journée du samedi 12 ne s\'ouvre plus sur l\'Actividad 5 : elle passe au dimanche 13 (' + r.actividad + ')');
  ok(r.pomo, 'un bloc de révision : le bouton du Pomodoro est dans la carte');
  /* 26 novembre : le jour 1 est un samedi sans batch -- pas de boite (le premier batch est le dimanche), les courses a 13:30.
     30 novembre : le jour 1 est un mercredi, le premier JJB depuis la pause -- la licence et decembre au club, sauf s'il
     est encore malade ; la collation a 10:05. Ni salle, ni « pas de boîte » (le batch du mardi soir fait les boîtes), ni
     courses, ni Jumu’ah un mercredi. */
  /* 4 décembre : le départ est un samedi -- la séance de référence à 07:00 (facultative au palier 1), les courses à 13:30,
     le rendez-vous médical à prendre en ligne (le centro de salud ne répond pas le week-end) ; ni JJB ni Jumu’ah un samedi.
     « Jour 1 » ne s'écrit plus : le jour 1 du programme reste le mercredi 2. */
  /* 8 décembre : la montée repart le mercredi 9 -- le départ est un mercredi, après une nuit blanche : pas de sieste, pas de
     tatami, au lit à 21:00 (plus de « réveil 05:20 » ce matin-là : il n'a pas dormi) ; le médecin se joint par téléphone à
     08:00 (un jour de semaine) ; ni séance de référence (elle est le jeudi 10), ni courses (le samedi 12), ni JJB, ni
     Jumu’ah ce mercredi -- la séance de référence et les courses se lisent à leur jour, à la fin de ce bloc. */
  /* 8 décembre, 22:50 : « demain premiere seance de sport et je vais cuisiner » -- 10:20, la salle à la place du tatami (sa
     première séance, les maximums d'abord) ; en rentrant, les courses du batch ; 12:20, le batch. 23:45 : l'espagnol en
     pause, ses blocs vont à la boutique : une note le dit ce matin-là */
  /* 9 décembre, 05:30 : malade, « on commence tout jeudi » -- le départ est un jeudi, après une nuit de sommeil : réveil 05:20,
     la copie vierge d'abord ; 07:00, la salle, la séance de référence (ses maximums, puis la moitié des tours) ; le médecin
     à 08:00, en rentrant de la salle ; l'espagnol en pause, ses blocs à la boutique ; ce soir, la préparation de l'Actividad 5.
     Ni JJB (en pause jusqu'au 4 janvier), ni Jumu’ah un jeudi, ni nuit blanche, ni « Jour 1 » */
  /* 11 décembre : encore malade, « si je commence demain » -- le départ est un samedi : réveil 05:20, la copie vierge d'abord ;
     07:00, la salle, la séance de référence ; le médecin se prend en ligne (le centro de salud ne répond pas le week-end) ;
     l'espagnol en pause, ses blocs à la boutique ; 13:30, le coiffeur et les courses. Ni JJB, ni Jumu’ah un samedi, ni « Jour 1 »
     13 décembre, 07:20 : B, 1 h 15 par tema -- le rattrapage finit le jeudi 24 au matin, avant l'avion
     13 décembre, 22:30 (levé à 15:45, « on commence tout demain ») : le rattrapage repart le lundi 14 -- il finit le
     vendredi 25, au Luxembourg
     14 décembre, 10:01 (« tu as pas compté doccu ») : Documentación entre au plan, au bout -- le dimanche 27, au Luxembourg
     14 décembre, vers 18:05 (épuisé, rien de fait) : le rattrapage repart le mardi 15 -- le lundi 28, au Luxembourg
     15 décembre, 13:03 (de la fièvre, « avant le 26 max ») : le mardi 15 malade, 1 h par tema -- le samedi 26, au Luxembourg
     15 décembre, 14:20 (« dans le détail », plus de boutique) : 1 h 30 par tema -- le mercredi 30, au Luxembourg
     15 décembre, 15:41 (« pas le 30, c'est trop tard ») : l'ordre des examens -- le lundi 28, au Luxembourg ; Documentación
     et Antropología du mercredi 13 au samedi 16 janvier, après l'examen de Biología
     15 décembre, 16:59 (« 25 cartes, c'est pas assez ») : 40 cartes et 1 h 45 par tema -- le jeudi 31, le jour du retour
     16 décembre, 15:40 (le rythme réel : une minute par diapo, les cartes prêtes) : Documentación et Antropología reviennent
     en décembre -- tout est lu le dimanche 27, au Luxembourg ; plus rien du rattrapage en janvier
     17 décembre, 13:55 (« J'ai annulé mon voyage au Luxembourg, hein, du coup. Je reste à Alicante ») : tout est lu le
     dimanche 27, à Alicante -- la phrase ne dit plus « au Luxembourg » */
  ok(/^Le palier 1 commence ce matin, réveil 05:20\. D’abord la copie vierge/.test(r.notes[0]) && /^Palier 1 sur 4, jusqu’au lundi 14 décembre : tous tes blocs d’étude comptent, le rattrapage finit le dimanche 27 décembre\. Les habitudes, elles, montent pas à pas\.$/.test(r.notes[1]) && !r.notes.some(n => /séance de référence/.test(n)) && r.notes.some(n => /^Pas encore vu le médecin pour les douleurs à la poitrine \? Le centro de salud ne donne pas de rendez-vous le week-end : prends-le en ligne aujourd’hui/.test(n)) && r.notes.some(n => /^L’espagnol est en pause jusqu’au S2 : ses blocs vont à la boutique dès aujourd’hui/.test(n)) && r.notes.some(n => /^13:30 : le coiffeur, puis les courses de la semaine\.$/.test(n)) && !r.notes.some(n => /JJB|Jumu|Jour 1|pas dormi|tatami/.test(n)),
     'les rappels du jour : le palier 1 commence (réveil 05:20, la copie vierge), le médecin en ligne (un samedi), l\'espagnol en pause, le coiffeur et les courses à 13:30 ; la séance de référence est passée au lundi 14 (13 décembre : aucune séance notée) ; ni JJB, ni Jumu’ah un samedi, ni « Jour 1 » (' + r.notes.length + ')');
  ok(r.prieres.length === 5 && /^Fajr 06:35/.test(r.prieres[0]), 'les cinq prières : ' + r.prieres.join(', '));   /* 8 décembre : le 9 décembre, Fajr à 06:32 (06:29 le 5, 06:27 le 2) */   /* 9 décembre : le jeudi 10, Fajr à 06:33 */   /* 11 décembre : le samedi 12, Fajr à 06:35 */
  ok(!r.alerte, 'la grille du jour est celle du pas à pas : aucune alerte');
  ok(/\bpast\b/.test(r.reveil) && /\breplie\b/.test(r.reveil) && !r.pasVisibles, 'le réveil est passé, ses étapes repliées');
  ok(!/\bpast\b|\breplie\b/.test(r.espagnol), 'le bloc de 17:00 (la boutique, depuis le 8 décembre au soir), à venir, garde son détail');
  await fr.evaluate(() => document.querySelector('#mj-fil > li[data-t="05:20"] .mj-quoi > b').click());
  const ouvert = await fr.evaluate(() => { const li = document.querySelector('#mj-fil > li[data-t="05:20"]'); return { c: li.className, n: li.querySelectorAll('.mj-pas li').length, vis: li.querySelector('.mj-pas').offsetParent !== null }; });
  /* 8 décembre : la montée repart le mercredi 9 -- ce matin-là, le réveil est « Tu n'as pas dormi : la journée commence », en
     trois étapes (les lumières, le verre d'eau, la consigne du jour) au lieu des quatre du réveil ordinaire */
  /* 9 décembre, 05:30 : malade, « on commence tout jeudi » -- plus de nuit blanche : le réveil du jeudi 10 est le réveil
     ordinaire, en quatre étapes */
  ok(/\bouvert\b/.test(ouvert.c) && ouvert.vis && ouvert.n === 4, 'un toucher rouvre ses ' + ouvert.n + ' étapes');
  await fr.evaluate(() => document.querySelector('#mj-fil > li[data-t="05:20"] .mj-quoi > b').click());
  ok(await fr.evaluate(() => /\breplie\b/.test(document.querySelector('#mj-fil > li[data-t="05:20"]').className)), 'un second toucher les replie');
  /* la vue resserree : tout se replie, sauf la ligne en cours */
  await fr.evaluate(() => document.getElementById('mj-compact').click());
  const cp = await fr.evaluate(() => ({ esp: document.querySelector('#mj-fil > li[data-t="17:00"]').className, now: document.querySelector('#mj-fil > li.now').className, b: document.getElementById('mj-compact').textContent }));
  ok(/\breplie\b/.test(cp.esp) && !/\breplie\b/.test(cp.now) && cp.b === 'Afficher les détails', '« Masquer les détails » replie tout sauf la ligne en cours');
  await fr.evaluate(() => document.getElementById('mj-compact').click());
  /* l'horloge avance : la ligne en cours suit */
  await fr.evaluate(() => window.__bcJournee.rendre());
  /* 8 décembre : la montée repart le mercredi 9 -- les deux rappels que portait le samedi 5 se lisent à leur nouveau jour : la
     séance de référence le jeudi 10 (la première séance de salle), les courses le samedi 12 (avec le coiffeur, dû ce
     samedi-là) */
  /* 9 décembre, 05:30 : malade, « on commence tout jeudi » -- la séance de référence et les courses du batch sont aujourd'hui
     (lues plus haut) ; hier, le mercredi 9, malade, n'a plus de grille : aucun bloc de travail, aucun rappel
     11 décembre : encore malade -- hier, c'est le vendredi 11, sans grille lui aussi */
  const h9 = await fr.evaluate(() => { window.__bcJournee.aller('2026-12-11'); return { titre: document.getElementById('mj-titre').textContent, sous: document.getElementById('mj-sous').textContent,
    travail: [...document.querySelectorAll('#mj-fil > li')].filter(li => /mj-k-(etude|sport|cours|projet)/.test(li.className)).length, notes: document.querySelectorAll('#mj-notes li').length,
    alerte: (document.querySelector('.mj-alerte.calme') || {}).textContent || '' }; });
  ok(h9.titre === 'Vendredi 11 décembre' && h9.sous === 'Hier' && h9.travail === 0 && h9.notes === 0 && /^Malade : ce jour-là, repos, sans grille ; rien n’est dû\./.test(h9.alerte), 'hier, vendredi 11, malade : l\'avis le dit, ni bloc de travail ni rappel (' + h9.travail + ', ' + h9.notes + ', ' + h9.alerte.slice(0, 50) + ')');
  const n12 = await fr.evaluate(() => { window.__bcJournee.aller('2026-12-12'); return [...document.querySelectorAll('#mj-notes li')].map(li => li.textContent); });
  ok(n12.some(n => /^13:30 : le coiffeur, puis les courses de la semaine\.$/.test(n)) && !n12.some(n => /JJB|Jumu|Jour 1/.test(n)), 'samedi 12 : les courses de 13:30 ; ni JJB ni Jumu’ah un samedi (' + n12.length + ')');
  await ctx.close();
}
{
  /* le mercredi 2 decembre, le premier JJB du programme (pas de JJB en novembre, 19 novembre) -- et, depuis le 30 novembre, le jour 1 */
  /* 4 décembre : le pas à pas part du samedi 5 -- son premier JJB est le lundi 7 (facultatif au palier 1) */
  /* 8 décembre : la montée repart le mercredi 9 -- pas de tatami le mercredi 9 (nuit blanche) : le premier JJB du pas à pas est
     le vendredi 11, facultatif au palier 1 (jusqu'au 11 déc.) */
  /* 9 décembre, le sprint : pas de JJB du jeudi 10 au dimanche 3 janvier (100 € gardés) -- le premier JJB du pas à pas est le
     lundi 4 janvier, avec la licence et janvier au club ; plus de palier ce jour-là */
  const { ctx, page, fr } = await ouvrir('2027-01-04T11:25:00+01:00', {'batcave-echeances': ECHEANCES});
  await ouvrirOnglet(fr);
  await fr.waitForTimeout(200);
  ok((await lignes(fr, '.now')).join(' | ') === '10:30 JJB, jusqu’à 12:00', 'lundi 4 janvier à 11:25, c\'est le JJB (' + (await lignes(fr, '.now')).join(' | ') + ')');
  ok(await fr.evaluate(() => /Premier JJB depuis la pause\./.test(document.getElementById('mj-maintenant').innerText) && /au club, la licence \(30 €\) et janvier \(70 €\)/.test(document.getElementById('mj-maintenant').innerText) && !/Palier/.test(document.getElementById('mj-maintenant').innerText)), 'la carte dit que c\'est le premier JJB depuis la pause, avec la licence et janvier au club ; plus de palier');
  ok(await fr.evaluate(() => /Maintenant · 10:30 → 12:00/.test(document.getElementById('mj-maintenant').innerText) && !document.querySelector('#mj-maintenant [data-mj-pomodoro]')), 'sans fin écrite, la carte la prend à la ligne suivante : 10:30 → 12:00, et pas de Pomodoro au JJB');
  await page.clock.runFor(60 * 60 * 1000);
  await fr.waitForTimeout(100);
  ok((await lignes(fr, '.now')).join(' | ') === '12:20 Déjeuner', 'une heure plus tard, sans recharger : le déjeuner (' + (await lignes(fr, '.now')).join(' | ') + ')');
  ok(await fr.evaluate(() => /Maintenant · 12:20/.test(document.getElementById('mj-maintenant').innerText) && !document.querySelector('#mj-maintenant [data-mj-pomodoro]')), 'la carte suit, sans Pomodoro pour un repas');
  await ctx.close();
}

console.log('\n== 3) Les cases du jour se cochent ici, et seulement ici (17 novembre) ==');
{
  /* 8 décembre : la montée repart le mercredi 9 -- le mercredi 16 est au palier 3 (deux cases y attendent encore sous « Plus
     tard ») ; le premier mercredi à la grille entière (elle revient le vendredi 18) est le 23 */
  /* 9 décembre, 05:30 : malade, « on commence tout jeudi » -- le mercredi 16 ouvre le palier 3 et la grille entière revient le
     samedi 19 : le premier mercredi entier reste le 23 */
  const { ctx, fr } = await ouvrir('2026-12-23T10:00:00+01:00', {'batcave-echeances': ECHEANCES});   /* 1er décembre, le crescendo : un mercredi à la grille entière (le 23) -- pendant la montée, une partie des cases attend sous « Plus tard » (test130) */
  const avant = await fr.evaluate(() => document.getElementById('leg-hab').textContent);
  await ouvrirOnglet(fr);
  await fr.waitForTimeout(200);
  /* 17 novembre, sa décision : tout se coche ici -- ses habitudes, puis la routine dans sa propre liste */
  const n = await fr.evaluate(() => ({ cases: document.querySelectorAll('#mj-cases input[data-mj-hab]').length, dues: window.__bcHabitsDuJour(3, '2026-12-23').filter(h => !h.sansCase).length,
                                        routine: document.querySelectorAll('#mj-routine input[data-mj-hab]').length, duesR: window.__bcHabitsDuJour(3, '2026-12-23').filter(h => h.sansCase).length }));
  ok(n.cases === n.dues && n.cases > 10 && n.routine === n.duesR && n.routine > 0, 'une case par habitude due aujourd\'hui, et la routine aussi, dans sa liste (' + n.cases + ' + ' + n.routine + ')');
  await fr.evaluate(() => document.querySelector('#mj-cases input[data-mj-hab="core-etirements"]').click());
  await fr.waitForTimeout(150);
  const r = await fr.evaluate(() => ({ compte: document.getElementById('mj-cases-compte').textContent, fait: document.querySelector('#mj-cases input[data-mj-hab="core-etirements"]').closest('li').className,
                                        dash: document.getElementById('leg-hab').textContent,
                                        log: (JSON.parse(localStorage.getItem('batcave-habitlog') || '{}')['core-etirements'] || []).indexOf('2026-12-23') > -1 }));
  ok(/^1 \//.test(r.compte) && /fait/.test(r.fait), 'cochée ici : ' + r.compte);
  ok(r.log && r.dash !== avant, 'l\'anneau « ma journée » du tableau de bord suit (' + avant + ' → ' + r.dash + ')');
  await fr.evaluate(() => document.querySelector('#mj-cases input[data-mj-hab="core-etirements"]').click());
  await fr.waitForTimeout(150);
  ok(await fr.evaluate(() => (JSON.parse(localStorage.getItem('batcave-habitlog') || '{}')['core-etirements'] || []).indexOf('2026-12-23') < 0 && /^0 \//.test(document.getElementById('mj-cases-compte').textContent)), 'décochée ici, décochée partout');
  await ctx.close();
}

console.log('\n== 4) Hier, demain : la journée d\'un autre jour, sans « maintenant » ; hors du guide, la grille de la Batcave ==');
{
  const { ctx, fr } = await ouvrir('2026-12-11T08:25:00+01:00', {'batcave-echeances': ECHEANCES});   /* 11 décembre : encore malade -- aujourd'hui, le vendredi 11, sans grille ; demain, le samedi 12, le départ */   /* 8 décembre : la montée repart le mercredi 9 -- le mercredi 9, le premier jour du pas à pas (4 décembre : c'était le samedi 5) */
  await ouvrirOnglet(fr);
  /* 9 décembre, 05:30 : malade, « on commence tout jeudi » -- aujourd'hui, le mercredi 9, est un jour malade, sans grille : l'avis
     dit « repos, rien n'est dû », « Heure par heure » dit « rien ce jour-là », ni « maintenant », ni palier, ni rappel */
  const j9 = await fr.evaluate(() => ({ titre: document.getElementById('mj-titre').textContent, sous: document.getElementById('mj-sous').textContent,
    alerte: (document.querySelector('.mj-alerte.calme') || {}).textContent || '', carte: !!document.getElementById('mj-maintenant') && !document.getElementById('mj-maintenant').hidden,
    fil: !!document.getElementById('mj-fil'), lignes: document.querySelectorAll('#mj-fil > li').length, notes: document.querySelectorAll('#mj-notes li').length,
    heure: [...document.querySelectorAll('.sub-head')].filter(h => /Heure par heure/.test(h.textContent)).map(h => (h.querySelector('.sub-note') || {}).textContent || '')[0] }));
  ok(j9.titre === 'Ma journée' && j9.sous === 'Vendredi 11 décembre' && /^Malade : ce jour-là, repos, sans grille ; rien n’est dû\./.test(j9.alerte), 'aujourd\'hui, vendredi 11, malade : ' + j9.sous + ' — ' + j9.alerte.slice(0, 60));
  ok(!j9.carte && j9.fil && j9.lignes === 0 && j9.heure === 'rien ce jour-là' && j9.notes === 0, 'ni « maintenant », ni ligne (« ' + j9.heure + ' »), ni rappel (' + j9.lignes + ', ' + j9.notes + ')');
  await fr.evaluate(() => document.getElementById('mj-suiv').click());
  await fr.waitForTimeout(150);
  const d = await fr.evaluate(() => ({ titre: document.getElementById('mj-titre').textContent, sous: document.getElementById('mj-sous').textContent,
    carte: !!document.getElementById('mj-maintenant'), now: document.querySelectorAll('#mj-fil > li.now, #mj-fil > li.past').length,
    cases: document.querySelectorAll('#mj-cases input').length, puces: document.querySelectorAll('#mj-cases .mj-puces li').length,
    prec: document.getElementById('mj-prec').textContent, suiv: document.getElementById('mj-suiv').textContent,
    auj: document.getElementById('mj-auj').classList.contains('btn-primary') }));
  /* 8 décembre : la montée repart le mercredi 9 -- demain est le jeudi 10, au palier 1 : 1 h 42 d'école et 42 min d'espagnol */
  /* 9 décembre, 05:30 : malade, « on commence tout jeudi » -- demain, le jeudi 10, ouvre le palier 1 : 4 h 16 au minuteur (lu en 2) */
  /* 11 décembre : demain, le samedi 12, ouvre le palier 1 : 6 h 09 au minuteur (lu en 2) */
  ok(d.titre === 'Samedi 12 décembre' && /^Demain · Palier 1 sur 4 · toute ton étude compte : 4 h 46 au minuteur$/.test(d.sous), 'demain : ' + d.titre + ' — ' + d.sous);   /* 9 décembre : le sprint, plus de plancher */   /* 8 décembre, 23:45 : plus d'espagnol */
  ok(!d.carte && d.now === 0, 'pas de « maintenant », rien de passé');
  ok(d.cases === 0 && d.puces > 5, 'les cases de ce jour-là, à cocher le jour même (' + d.puces + ')');
  ok(d.prec === '‹ Veille' && d.suiv === 'Lendemain ›' && d.auj, 'les boutons se disent par rapport au jour affiché, et « Aujourd\'hui » ramène');
  /* 30 novembre : le mardi 1er est avant le jour 1, hors du guide ; le mardi 8 est férié -- le mardi lu est le 15
     15 décembre, 13:03 (« J'ai de la fièvre ») : le mardi 15 malade, sans grille -- sa session de batch passe au mercredi 16
     à 12:20 (« Le batch d’hier soir ») ; le mardi lu est le 22 */
  const batch = await fr.evaluate(() => { const lire = iso => { window.__bcJournee.aller(iso); return { titre: document.getElementById('mj-titre').textContent, alerte: !!document.querySelector('.mj-alerte'),
    lignes: [...document.querySelectorAll('#mj-fil > li')].map(li => li.dataset.t + ' ' + li.textContent) }; }; return { m16: lire('2026-12-16'), m22: lire('2026-12-22') }; });
  ok(batch.m22.titre === 'Mardi 22 décembre' && !batch.m22.alerte && batch.m22.lignes.some(t => /^19:10 .*seconde session de batch/.test(t)), 'mardi 22 décembre : la seconde session de batch est dans la journée, à 19:10');
  ok(batch.m16.titre === 'Mercredi 16 décembre' && !batch.m16.alerte && batch.m16.lignes.some(t => /^12:20 .*Le batch d’hier soir/.test(t)), 'mercredi 16 décembre : la session du mardi 15, sautée (la fièvre), à 12:20 (« Le batch d’hier soir »)');
  await fr.evaluate(() => document.getElementById('mj-auj').click());
  /* 9 décembre, 05:30 : malade, « on commence tout jeudi » -- le mercredi 9, malade, n'a pas de « maintenant » (11 décembre : le vendredi 11) */
  ok(await fr.evaluate(() => document.getElementById('mj-titre').textContent === 'Ma journée' && document.getElementById('mj-sous').textContent === 'Vendredi 11 décembre' && !!document.getElementById('mj-maintenant') && document.getElementById('mj-maintenant').hidden), '« Aujourd\'hui » revient au vendredi 11, malade : la carte « Maintenant » reste cachée');
  await fr.evaluate(() => document.getElementById('mj-prec').click());
  /* 4 décembre : la veille du départ, le vendredi 4, est dans le programme (jour 3) mais hors du pas à pas écrit -- l'avis
     dit d'où part le pas à pas, la grille de la Batcave s'affiche avec ses consignes (« avant le palier 1 ») */
  /* 8 décembre : la montée repart le mercredi 9 -- la veille du départ est le mardi 8 (jour 7 du programme, férié), hors du pas
     à pas écrit, qui va du mercredi 9 décembre au dimanche 24 janvier */
  /* 9 décembre, 05:30 : malade, « on commence tout jeudi » -- le pas à pas écrit va du jeudi 10 décembre au dimanche 24 janvier ; le
     palier 1 commence le jeudi 10
     11 décembre : encore malade -- la veille d'aujourd'hui est le jeudi 10, hors du pas à pas écrit, qui va du samedi 12 décembre
     au dimanche 24 janvier ; le palier 1 commence le samedi 12 */
  const v8 = await fr.evaluate(() => ({ titre: document.getElementById('mj-titre').textContent, sous: document.getElementById('mj-sous').textContent, alerte: (document.querySelector('.mj-alerte.calme') || {}).textContent || '',
    avant: [...document.querySelectorAll('#mj-fil > li .mj-quoi p')].filter(p => /^Avant le palier 1 \(il commence samedi 12 décembre\) : rien n’est demandé aujourd’hui\./.test(p.textContent)).length }));
  ok(v8.titre === 'Jeudi 10 décembre' && v8.sous === 'Hier' && /^Le pas à pas écrit va du samedi 12 décembre au dimanche 24 janvier\. Pour ce jour, voici la grille de la Batcave/.test(v8.alerte), 'hier, le jeudi 10, hors du pas à pas : ' + v8.alerte.slice(0, 70) + '…');
  ok(v8.avant >= 3, 'ses blocs de travail disent « avant le palier 1 : rien n\'est demandé aujourd\'hui » (' + v8.avant + ')');
  await fr.evaluate(() => window.__bcJournee.aller('2026-12-01'));
  const h = await fr.evaluate(() => ({ titre: document.getElementById('mj-titre').textContent, alerte: (document.querySelector('.mj-alerte.calme') || {}).textContent || '',
    n: document.querySelectorAll('#mj-fil > li').length, grille: window.__bcGrille(window.__bcCle(2), '2026-12-01').length,
    prep: [...document.querySelectorAll('#mj-fil > li')].map(li => li.dataset.t + ' ' + li.querySelector('.mj-quoi > b').textContent).filter(x => /Préparer|Clore le cours du jour/.test(x)),
    consignes: document.querySelectorAll('#mj-fil > li .mj-quoi p').length,
    matin: [...document.querySelectorAll('#mj-fil > li')].slice(0, 3).map(li => li.dataset.t + ' ' + li.querySelector('.mj-quoi > b').textContent),
    dents: [...document.querySelectorAll('#mj-fil > li')].filter(li => /brossage de dents/i.test(li.querySelector('.mj-quoi > b').textContent)).map(li => li.dataset.t) }));
  /* 26 novembre (audit) : avant le jour 1, l'avis dit que le programme n'a pas commencé -- « rien n'est compté avant » */
  ok(h.titre === 'Mardi 1ᵉʳ décembre' && /Le programme commence le mercredi 2 décembre : rien n’est compté avant\. Pour ce jour, voici la grille type de la Batcave/.test(h.alerte), 'le mardi 1er, la veille du jour 1, hors du guide : ' + h.alerte.slice(0, 70) + '…');
  /* 30 novembre : la veille du jour 1 est le mardi 1er, la veille des deux échéances du mercredi 2 -- hors du guide, sa grille
     les prépare ensemble à 18:30, à la place de la clôture du cours. Un soir sans échéance le lendemain garde la clôture : le
     vendredi 27 (le samedi 28 n'en a pas) ; et le lundi 23 prépare l'exposé du mardi 24. */
  ok(h.prep.join(' | ') === '18:30 Préparer · Anatomia 1 · Láminas anatómicas 3: Sistema muscular + Anatomia 1 · Q3: Sistema Nervioso', 'la veille des deux échéances du mercredi 2, sa grille les prépare à 18:30 (' + h.prep.join(' | ') + ')');
  const l27 = await fr.evaluate(() => { window.__bcJournee.aller('2026-11-27'); const r = { titre: document.getElementById('mj-titre').textContent, alerte: (document.querySelector('.mj-alerte.calme') || {}).textContent || '',
    prep: [...document.querySelectorAll('#mj-fil > li')].map(li => li.dataset.t + ' ' + li.querySelector('.mj-quoi > b').textContent).filter(x => /Préparer|Clore le cours du jour/.test(x)) }; window.__bcJournee.aller('2026-12-01'); return r; });
  ok(l27.titre === 'Vendredi 27 novembre' && /Le programme commence le mercredi 2 décembre/.test(l27.alerte) && l27.prep.join(' | ') === '20:25 Clore le cours du jour', 'sans échéance le samedi 28, la grille du vendredi 27 garde la clôture du cours (' + l27.prep.join(' | ') + ')');
  const l23 = await fr.evaluate(() => { window.__bcJournee.aller('2026-11-23'); const r = { titre: document.getElementById('mj-titre').textContent, alerte: (document.querySelector('.mj-alerte.calme') || {}).textContent || '',
    prep: [...document.querySelectorAll('#mj-fil > li')].map(li => li.dataset.t + ' ' + li.querySelector('.mj-quoi > b').textContent).filter(x => /Préparer|Clore le cours du jour/.test(x)) }; window.__bcJournee.aller('2026-12-01'); return r; });
  ok(l23.titre === 'Lundi 23 novembre' && /Le programme commence le mercredi 2 décembre/.test(l23.alerte) && l23.prep.join(' | ') === '20:25 Préparer · Biología Celular y Genética Humana · Exposiciones Orales', 'et le lundi 23, hors du guide lui aussi : sa grille prépare l\'exposé du mardi 24, à la place de la clôture du cours (' + l23.prep.join(' | ') + ')');
  ok(h.n === h.grille + 3 && h.consignes > 5, 'la grille de la Batcave, bloc par bloc avec sa consigne, plus le réveil, le brossage du matin et celui d\'après le déjeuner (' + h.n + ' lignes, ' + h.consignes + ' consignes)');
  ok(/^05:20 Réveil/.test(h.matin[0]) && h.matin[1] === '05:25 Brossage de dents' && /^05:30 /.test(h.matin[2]), 'le matin hors du guide : ' + h.matin.join(' | '));
  ok(h.dents.length === 3, 'trois brossages dans la journée, comme dans le guide (' + h.dents.join(', ') + ')');
  /* apres le guide : un lundi de fevrier, la grille vivante a aussi ses deux brossages */
  const f = await fr.evaluate(() => { window.__bcJournee.aller('2027-02-01'); return { alerte: (document.querySelector('.mj-alerte.calme') || {}).textContent || '',
    matin: [...document.querySelectorAll('#mj-fil > li')].slice(0, 2).map(li => li.dataset.t + ' ' + li.querySelector('.mj-quoi > b').textContent),
    dents: [...document.querySelectorAll('#mj-fil > li')].filter(li => /brossage de dents/i.test(li.querySelector('.mj-quoi > b').textContent)).map(li => li.dataset.t),
    etapes: [...document.querySelectorAll('#mj-fil > li')][1].querySelectorAll('.mj-pas li').length,
    premier: window.__bcGrille(window.__bcCle(1), '2027-02-01')[0][0] }; });
  ok(/Le pas à pas écrit va du/.test(f.alerte) && f.premier === '05:30' && f.matin.join(' | ') === '05:20 Réveil | 05:25 Brossage de dents' && f.etapes === 2, 'lundi 1er février : ' + f.matin.join(' | ') + ', avant le ' + f.premier + ' (' + f.etapes + ' étapes)');
  ok(f.dents.length === 3, 'et trois brossages (' + f.dents.join(', ') + ')');
  await ctx.close();
}

console.log('\n== 5) La grille a changé depuis l\'écriture : l\'onglet le dit et montre la grille vivante ==');
{
  /* sans ses echeances, le lundi 23 de la Batcave garde « Clore le cours du jour » ; le pas a pas, ecrit avec, prepare l'expose
     du mardi 24 (19 novembre : le jeudi 19 n'est plus dans le pas a pas).
     23 novembre : le lundi 23 n'est plus dans le pas a pas -- le mardi 24, ecrit avec ses echeances, prepare la Practica 6 du 25
     26 novembre : le mardi 24 n'est plus dans le pas a pas (jour 1 au samedi 28) -- le mardi 1er decembre, ecrit avec ses
     echeances, prepare les deux du mercredi 2 (les laminas 3 et le Q3 d'Anatomia) ; lu la veille du jour 1 au soir
     30 novembre : le mardi 1er n'est plus dans le pas a pas (jour 1 au mercredi 2) -- le mardi 15, ecrit avec ses echeances,
     prepare les deux du mercredi 16 (le simulacro de Biología et le Q4 d'Anatomía) ; lu la veille du jour 1 au soir */
  /* 13 décembre, 04:21 (« les 4 la je les ai deja fait ») : l'évaluation de génétique du 15, le simulacro et le Q4 du 16 sont
     faits (echeances-faites-1213) -- le pas à pas n'a plus de « Préparer » en décembre. Ce qu'il garde de ses données, ce
     sont ses examens : sans eux, la Batcave laisse « Temps libre » à 19:30 le mercredi 6 janvier ; le pas à pas, écrit
     avec, y prépare l'examen d'Anatomía I du lendemain. */
  const { ctx, fr } = await ouvrir('2026-12-01T21:00:00+01:00');
  await ouvrirOnglet(fr);
  await fr.evaluate(() => window.__bcJournee.aller('2027-01-06'));
  await fr.waitForTimeout(150);
  /* 26 décembre : le mercredi 6 janvier est un jour du programme des examens (21 décembre → 20 janvier) -- « Ma journée » n'y
     montre que ce programme, sans alerte, sans bouton vers le vieux pas à pas et sans ses notes. L'alerte et le pas à pas
     d'origine se lisent le samedi 19 décembre (le rythme décalé), avant le programme. */
  const p = await fr.evaluate(() => ({ alerte: !!document.querySelector('.mj-alerte'), origine: !!document.querySelector('[data-mj-origine]'), sous: document.getElementById('mj-sous').textContent,
    notes: [...document.querySelectorAll('#mj-notes li')].filter(li => /^Ce soir à|les courses de la semaine/.test(li.textContent)).length }));
  let l = await lignes(fr);
  ok(!p.alerte && !p.origine && !p.notes && /Révisions : 10 h 10, en 7 blocs/.test(p.sous), 'le mercredi 6 janvier, jour du programme : ni alerte, ni vieux pas à pas, ni vieilles notes (' + p.sous + ')');
  ok(/^05:30 Lever/.test(l[0]) && l.includes('20:00 Temps libre') && l.includes('22:00 Coucher') && !l.some(x => /Réveil|Préparer/.test(x)), 'sa journée : du lever de 05:30 au coucher de 22:00, le soir libre la veille de l\'examen (' + l.length + ' lignes)');
  await fr.evaluate(() => window.__bcJournee.aller('2026-12-19'));
  await fr.waitForTimeout(150);
  const a = await fr.evaluate(() => ({ alerte: (document.querySelector('.mj-alerte:not(.calme)') || {}).textContent || '' }));
  ok(/La grille de ce jour a changé dans la Batcave/.test(a.alerte), 'le samedi 19 décembre, l\'alerte : « La grille de ce jour a changé… »');
  const vivante = (await lignes(fr)).join(' | ');
  await fr.evaluate(() => document.querySelector('[data-mj-origine]').click());
  l = await lignes(fr);
  ok(l.length > 10 && l.join(' | ') !== vivante && await fr.evaluate(() => /Tu regardes le pas à pas tel qu’il a été écrit/.test(document.querySelector('.mj-alerte').textContent)),
     'le pas à pas écrit reste consultable, et le dit');
  await ctx.close();
}
{
  /* avec ses echeances : la Batcave et le pas a pas disent la meme chose, et le soir passe par la preparation */
  /* 26 novembre : le jour 1 au samedi 28 -- les quatre soirs se lisent dans le pas a pas : le vendredi 4 decembre (un soir
     ordinaire), le mardi 1er (la veille des deux echeances du mercredi 2), le lundi 30 novembre (la veille des problemes de
     genetique) et le jeudi 17 decembre (le linge, rien a preparer).
     30 novembre : le jour 1 au mercredi 2 -- le mardi 1er et le lundi 30 sortent du pas a pas ; leurs pareils sont le mardi 15
     (la veille des deux echeances du mercredi 16) et le lundi 14 (la veille de l'evaluation des problemes de genetique).
     13 décembre, 04:21 : ces échéances sont faites -- le lundi 14 et le mardi 15 sont des soirs ordinaires ; la veille d'une
     préparation se lit le mercredi 6 janvier (l'examen d'Anatomía I du jeudi 7), avec ses examens.
     15 décembre, 13:03 (« J'ai de la fièvre ») : le mardi 15 malade n'a plus de soir -- le mardi ordinaire lu est le 22. */
  const EXAMENS = {'batcave-examens': {'Anatomía I': '2027-01-07', 'Epidemiología': '2027-01-11', 'Biología celular': '2027-01-13', 'Documentación': '2027-01-18', 'Antropología': '2027-01-20'},
                   'batcave-examens-heures': {'Anatomía I': {debut:'13:30', fin:'15:30'}, 'Epidemiología': {debut:'08:30', fin:'10:30'}, 'Antropología': {debut:'08:30', fin:'10:30'}}};
  const { ctx, fr } = await ouvrir('2026-12-01T21:00:00+01:00', Object.assign({'batcave-echeances': ECHEANCES}, EXAMENS));
  await ouvrirOnglet(fr);
  /* 11 décembre : le vendredi 11, malade, sort du pas à pas -- le soir ordinaire lu est le vendredi 18 */
  const r = await fr.evaluate(() => ['2026-12-18','2026-12-22','2026-12-14','2026-12-17','2027-01-06'].map(iso => { window.__bcJournee.aller(iso); return { iso, alerte: !!document.querySelector('.mj-alerte'),
    prep: [...document.querySelectorAll('#mj-fil > li')].map(li => li.dataset.t + ' ' + li.querySelector('.mj-quoi > b').textContent).filter(x => /Préparer|Prépare demain|prépare demain/.test(x)),
    note: [...document.querySelectorAll('#mj-notes li')].map(li => li.textContent).filter(n => /^Ce soir à/.test(n))[0] || '' }; }));
  /* 4 décembre : le vendredi 4 n'est plus dans le pas à pas (il part du samedi 5) -- le soir ordinaire lu est le vendredi 11 */
  ok(r.every(x => !x.alerte), 'avec ses échéances et ses examens, aucune alerte : ni le 14, le 17, le 18 ou le 22 décembre, ni le 6 janvier (' + r.filter(x => x.alerte).map(x => x.iso).join(', ') + ')');
  /* 19 novembre : le vendredi 20 n'a pas de veille d'echeance -- « Prepare demain » a 20:40, comme un soir ordinaire.
     18 novembre : un soir de preparation finit a 20:45, a l'heure de la douche -- « Prepare demain » passe apres elle, a 21:00.
     23 novembre : le mardi, la preparation prend 18:30, avant le batch de 19:10 -- « Prepare demain » garde 20:40 */
  ok(r[0].prep.join(' | ') === '20:40 Prépare demain', 'vendredi 18 décembre : ' + r[0].prep.join(' | '));
  ok(r[1].prep.join(' | ') === '20:40 Prépare demain' && r[2].prep.join(' | ') === '20:40 Prépare demain' && !r[1].note && !r[2].note, 'lundi 14 (les échéances faites) et mardi 22 décembre : des soirs ordinaires (' + r[2].prep.join(' | ') + ' / ' + r[1].prep.join(' | ') + ')');
  const m15 = await fr.evaluate(() => { window.__bcJournee.aller('2026-12-15'); return { calme: (document.querySelector('.mj-alerte.calme') || {}).textContent || '', lignes: document.querySelectorAll('#mj-fil > li').length }; });
  ok(/^Malade : ce jour-là, repos, sans grille/.test(m15.calme) && m15.lignes === 0, 'mardi 15, malade : ni soir, ni préparation (' + m15.calme.slice(0, 50) + ', ' + m15.lignes + ' lignes)');
  ok(r[3].prep.join(' | ') === '20:40 Plie le linge, puis prépare demain', 'jeudi 17 : le linge, rien à préparer (' + r[3].prep.join(' | ') + ')');
  ok(r[4].prep.join(' | ') === '19:30 Préparer l’examen d’Anatomía I | 21:00 Prépare demain', 'mercredi 6 janvier, la veille d\'Anatomía I : la préparation de 19:30, puis « Prépare demain » à 21:00 (' + r[4].prep.join(' | ') + ')');
  await ctx.close();
}

console.log('\n== 6) Le guide embarqué : du samedi 12 décembre au dimanche 24 janvier, chaque jour avec sa grille d\'origine ==');
{
  const { ctx, fr } = await ouvrir('2026-12-11T08:25:00+01:00', {'batcave-echeances': ECHEANCES});
  const g = await fr.evaluate(() => { const G = window.__bcJournee.guide(); return { n: G.isos.length, premier: G.isos[0], dernier: G.isos[G.isos.length - 1],
    sansSig: G.isos.filter(i => !G.parIso[i].jour.sig).length, minLignes: Math.min(...G.isos.map(i => G.parIso[i].jour.rows.length)),
    identiques: ['2026-12-12','2026-12-13','2026-12-17','2026-12-18','2026-12-19'].filter(i => G.parIso[i].jour.sig === window.__bcJournee.signature(i)).length,
    mois: G.mois.length, rare: G.plusRare.length }; });
  /* 30 novembre : le jour 1 au mercredi 2 -- 54 jours, du 2 décembre au 24 janvier.
     4 décembre : le pas à pas part du samedi 5 (la montée par paliers) -- 51 jours, du 5 décembre au 24 janvier
     8 décembre : la montée repart le mercredi 9 -- le pas à pas part du 9 : 47 jours, du 9 décembre au 24 janvier ; les cinq
     jours sans échéance lus plus haut sont les 9, 12, 13, 17 et 18 (les 5, 6 et 7 sont sortis du guide)
     9 décembre, 05:30 : malade, « on commence tout jeudi » -- le pas à pas part du jeudi 10 : 46 jours (22 en décembre, 24 en
     janvier), du 10 décembre au 24 janvier ; le 9 sort du guide, le samedi 19 (sans échéance, la grille entière) le remplace
     parmi les cinq jours lus
     11 décembre : encore malade, « si je commence demain » -- le pas à pas part du samedi 12 : 44 jours (20 en décembre, 24 en
     janvier), du 12 décembre au 24 janvier ; les cinq jours sans échéance lus sont les 12, 13, 17, 18 et 19
     15 décembre, 13:03 (« J'ai de la fièvre ») : le mardi 15 malade sort du guide -- 43 jours (19 en décembre, 24 en janvier) */
  ok(g.n === 43 && g.premier === '2026-12-12' && g.dernier === '2027-01-24', '43 jours, du samedi ' + g.premier + ' au ' + g.dernier + ', sans le mardi 15 (malade)');
  ok(g.sansSig === 0 && g.minLignes >= 20, 'chacun avec sa grille d\'origine et au moins ' + g.minLignes + ' lignes');
  ok(g.identiques === 5, 'les jours sans échéance ont la même grille qu\'une Batcave neuve (' + g.identiques + '/5)');
  ok(g.mois >= 4 && g.rare >= 3, 'une fois par mois (' + g.mois + '), plus rarement (' + g.rare + ')');
  ok(await fr.evaluate(() => /un dimanche sur quatre/.test(window.__bcJournee.guide().mois.join(' '))), 'le rideau de douche est dans « une fois par mois »');
  /* 15 novembre : trois brossages chaque jour, celui de midi juste après le déjeuner ; chaque bloc d'étude a sa ligne et sa consigne */
  const b3 = await fr.evaluate(() => { const G = window.__bcJournee.guide(); const out = {jours: 0, trois: 0, apresDej: 0, etudeVide: 0, etudes: 0, fusion: 0};
    G.isos.forEach(i => { const rows = G.parIso[i].jour.rows; out.jours++;
      const d = rows.filter(r => /brossage de dents/i.test(r.titre));
      /* 8 décembre : la montée repart le mercredi 9 -- ce soir-là (nuit blanche, au lit à 21:00), le brossage du soir n'a plus sa
         ligne de 21:30 : il est une étape de « Au lit à 21:00 » (« Les dents : 2 min, et le fil dentaire. »). Ce jour-là
         seulement, le troisième brossage se lit donc dans cette ligne */
      /* 9 décembre, 05:30 : malade, « on commence tout jeudi » -- le 9 sort du guide (plus de nuit blanche) : chaque jour du
         pas à pas a ses trois lignes de brossage */
      /* 13 décembre, 22:30 (levé à 15:45, « on commence tout demain ») : le dimanche 13 réel (REVEILS_DATES) commence par le
         petit-déjeuner de 15:45 et n'a pas de déjeuner -- ni brossage de midi, ni règle commune ce jour-là : il garde le
         brossage du soir, à 22:25, avant le coucher de 22:30 */
      /* 17 décembre, 13:29 (« hier j'ai dormi à 22 h et je viens juste de me réveiller ») : le jeudi 17 réel (REVEILS_DATES)
         commence à 13:00, sa boîte du midi mangée au lever -- ni petit-déjeuner ni déjeuner dans la grille, donc ni brossage
         du matin ni brossage de midi : il garde le brossage du soir, à 22:55, avant le coucher de 23:00 */
      if(i === '2026-12-13'){ out.d13 = d.map(r => r.t).join(','); out.sansDej13 = !G.parIso[i].jour.sig.split('|').some(x => / Déjeuner$/.test(x)); out.jours--; }
      else if(i === '2026-12-17'){ out.d17 = d.map(r => r.t).join(','); out.sansDej17 = !G.parIso[i].jour.sig.split('|').some(x => / Déjeuner$/.test(x)); out.jours--; }
      else if(d.length === 3) out.trois++;
      /* a l'heure ou le dejeuner finit dans la grille (le bloc qui le suit) : 12:40, 13:10, 13:15 le vendredi, 17:00 un jour d'examen */
      const sig = G.parIso[i].jour.sig.split('|'), kd = sig.findIndex(x => / Déjeuner$/.test(x));
      /* 8 décembre, 23:45 : le mercredi 9, le déjeuner sort du batch vers 13:15 -- son brossage est à 13:30 */
      /* 9 décembre, 05:30 : malade, « on commence tout jeudi » -- le 9 sort du guide ; le jeudi 10, le batch finit à 12:20 et
         le déjeuner à 12:40 : son brossage suit la règle commune */
      const apres = kd > -1 && sig[kd + 1] ? sig[kd + 1].slice(0, 5) : '';
      if(i !== '2026-12-13' && i !== '2026-12-17' && apres && d.some(r => r.titre === 'Brossage de dents' && r.t === apres)) out.apresDej++;
      rows.filter(r => r.k === 'etude').forEach(r => { out.etudes++; if(!(r.d || (r.pas && r.pas.length))) out.etudeVide++; if(/^Révisions · /.test(r.titre)) out.fusion++; }); });
    return out; });
  /* 15 décembre, 13:03 : le mardi 15 malade sort du guide -- 42 jours, hors le dimanche 13.
     17 décembre, 13:29 : le jeudi 17 réel (levé à 13:30) se lit à part, comme le dimanche 13 -- 41 jours */
  ok(b3.trois === b3.jours && b3.apresDej === b3.jours && b3.jours === 41, 'trois brossages par jour, celui de midi à la fin du déjeuner (' + b3.trois + ' et ' + b3.apresDej + ' sur ' + b3.jours + ', hors le dimanche 13 et le jeudi 17)');
  ok(b3.sansDej17 === true && /(^|,)22:55$/.test(b3.d17 || ''), 'le jeudi 17 (levé à 13:30, sans déjeuner) : le brossage du soir à 22:55, avant le coucher de 23:00 (' + b3.d17 + ')');
  ok(b3.sansDej13 === true && /(^|,)22:25$/.test(b3.d13 || ''), 'le dimanche 13 (levé à 15:45, sans déjeuner) : le brossage du soir à 22:25, avant le coucher (' + b3.d13 + ')');
  /* 18 novembre : 67 jours au lieu de 70 -- 290 lignes d'etude (plus de 300 sur 70 jours). 23 novembre : 62 jours, 276 lignes.
     26 novembre : 58 jours, 272 lignes -- le rattrapage fait des blocs de projet du 28 novembre au 21 decembre des lignes d'etude.
     30 novembre : 54 jours, 252 lignes (4,7 par jour, comme avant) -- le rattrapage du 2 au 25 decembre ; plancher a 240. */
  /* 4 décembre : 51 jours, 242 lignes (4,7 par jour) -- le rattrapage du 5 au 29 décembre ; plancher à 230. */
  /* 8 décembre : la montée repart le mercredi 9 -- 47 jours, 223 lignes (4,7 par jour, comme avant) -- le rattrapage du 9
     décembre au 1er janvier ; plancher à 210. */
  /* 9 décembre, 05:30 : malade, « on commence tout jeudi » -- 46 jours, 234 lignes (5,1 par jour : depuis le sprint, la
     soirée du rattrapage et les blocs de projet qu'il prend sont des lignes d'étude, de 5 à 9 par jour du 10 au 23 ; les
     lundis 14 et 21, l'Approfondir de 15:00) ; plancher à 220.
     11 décembre : encore malade -- 44 jours, 226 lignes (le rattrapage du 12 au 26) ; le plancher reste à 220.
     13 décembre, 07:45 (« je veux 10 h de révision chaque jour ») : le tram (Anki), le papier de 21:00 et l'Anki du midi du
     vendredi 18 sont des lignes d'étude, chacune avec sa consigne -- 389 lignes. L'Anki du midi n'en avait pas : sa
     consigne était rangée dans la table de la période d'espagnol (corrigé le jour même). */
  ok(b3.etudes > 220 && b3.etudeVide === 0 && b3.fusion === 0, 'chaque bloc d\'étude a sa ligne et sa consigne (' + b3.etudes + ' lignes, ' + b3.etudeVide + ' vides, ' + b3.fusion + ' fondues)');
  await ctx.close();
}

console.log('\n== 7) Téléphone : l\'heure en marge, rien ne déborde ; le Pomodoro de la carte ouvre le lanceur ==');
{
  const { ctx, fr } = await ouvrir('2026-12-12T10:25:00+01:00', {'batcave-echeances': ECHEANCES}, {width:390, height:844});   /* 11 décembre : le samedi 12, 10:25, l'Approfondir */   /* 8 décembre : la montée repart le mercredi 9 -- le mercredi 9, 08:25, un bloc de révision (4 décembre : le samedi 5, 10:00) */   /* 9 décembre, 05:30 : malade, « on commence tout jeudi » -- le jeudi 10, 10:25, l'Étudier en avance */
  await ouvrirOnglet(fr);
  await fr.waitForTimeout(200);
  const r = await fr.evaluate(() => {
    const li = document.querySelector('#mj-fil > li'), h = li.querySelector('.mj-h').getBoundingClientRect(), q = li.querySelector('.mj-quoi').getBoundingClientRect(), b = li.getBoundingClientRect();
    return { large: document.documentElement.scrollWidth, h: h.left - b.left, q: Math.round(q.width), cols: getComputedStyle(document.querySelector('.mj-hab')).gridTemplateColumns.split(' ').length };
  });
  ok(r.large <= 390, 'aucun débordement horizontal (' + r.large + ' px)');
  ok(r.h >= 0 && r.q > 200, 'l\'heure dans sa marge, le texte sur toute la largeur (' + r.q + ' px)');
  /* 5 décembre, les accroches : chaque case porte son déclencheur sous son nom -- sur téléphone, une seule colonne */
  ok(r.cols === 1, 'les cases du jour sur une colonne, chacune avec son déclencheur (' + r.cols + ')');
  await fr.evaluate(() => document.querySelector('[data-mj-pomodoro]').click());
  await fr.waitForTimeout(250);
  ok(await fr.evaluate(() => [...document.querySelectorAll('.overlay')].some(o => !o.hidden)), 'le bouton 🍅 ouvre le lanceur du Pomodoro');
  await ctx.close();
}

await browser.close();
console.log(errs ? '\n' + errs + ' ÉCHEC(S)' : '\nTOUT VERT');
process.exit(errs ? 1 : 0);
