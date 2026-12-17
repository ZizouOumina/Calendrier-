/* 26 novembre, le jour 1 au samedi 28 (« on commence tout tout tout samedi ») et l'audit qu'il a demandé
   (« vérifier à 100 % la batcave pour toutes les contradictions ») :
   1. La semaine du départ, avant le jour 1, rien n'est compté : ni cible, ni Pomodoro réclamé, ni cases, ni clôture.
   2. La séance de référence a enfin ses champs : la carte des maximums de l'onglet Sport (référence, puis retests).
   3. Des vacances de Noël au dernier examen, les blocs d'étude disent quelle matière réviser.
   4. Un mardi sans cours, le batch n'est annoncé qu'une fois ; le départ de 15:00 porte la bonne consigne.
   5. Le record d'une série n'est jamais sous la série en cours ; le dimanche, la clôture porte la revue ; le jour 1 sans boîte
      se lit dans l'onglet Repas ; les jours sans cours ne promettent plus un coucher à 21:00.
   30 novembre : le jour 1 passe au mercredi 2 décembre (« décale. ») -- la veille est le mardi 1er (le batch de 19:10, le
   sac du JJB), la séance de référence le jeudi 3, le premier retest le lundi 28 décembre ; le rattrapage court jusqu'au
   vendredi 25 : la révision d'examen prend les blocs d'étude ensuite.
   8 décembre : la montée repart le mercredi 9 -- le jour 1 reste le mercredi 2 ; du 2 au 8, rien n'est demandé au minuteur
   (la semaine du jour 1 n'a plus de cible) ; sans séance faite, la séance de référence glisse au jeudi 10 (facultative
   jusqu'au 11 déc., palier 1) ; le rattrapage va du mercredi 9 décembre au vendredi 1er janvier (24 jours) : la révision
   d'examen prend les blocs qu'il laisse dès l'après-midi du 1er, puis tout dès le samedi 2.
   9 décembre, le sprint (« ok on fais les 4 ») : toute l'étude compte dès le mercredi 9 (3 h 36 ce jour-là, l'heure de 13:00 passée au batch) ; le rattrapage
   finit le jeudi 24 dans la matinée (16 jours, avant l'avion du Luxembourg) : la révision d'examen prend le bloc de 10:00
   du 24, puis tout dès le vendredi 25, y compris au Luxembourg.
   9 décembre, 05:30 : malade, « on commence tout jeudi » -- le mercredi 9 est un jour de repos sans grille (GRILLES_DATEES :
   malade) : rien n'y est demandé au minuteur, ni salle, ni séance de référence (le jour compte quand même dans l'anneau, le 8,
   et sa clôture se fait) ; le palier 1 part du jeudi 10 (jusqu'au samedi 12) : la salle à 07:00, la séance de référence
   (facultative au palier 1), toute l'étude (4 h 16 au minuteur). Le rattrapage va du 10 au jeudi 24 (15 jours) et finit
   dans le bloc de 10:00 du 24 (Epidemiología 21, à 10:55) : la révision d'examen commence le vendredi 25 (J-13). */
import { chromium } from 'playwright';
const URL = 'http://127.0.0.1:8199/host.html';
let errs = 0;
const ok = (c, m) => { if(c) console.log('  ok  ' + m); else { errs++; console.log('  FAIL ' + m); } };
const browser = await chromium.launch();

async function ouvrir(quand, graine, largeur){
  const ctx = await browser.newContext({ viewport:{width: largeur || 1440, height:900}, timezoneId:'Europe/Madrid', locale:'fr-FR' });
  await ctx.addInitScript(() => { window.claude = undefined; });
  if(graine) await ctx.addInitScript(x => { Object.keys(x).forEach(k => localStorage.setItem(k, JSON.stringify(x[k]))); }, graine);
  const page = await ctx.newPage();
  page.on('pageerror', e => { errs++; console.log('  PAGEERROR: ' + e.message); });
  await page.clock.install({ time: new Date(quand) });
  await page.goto(URL, {timeout:20000}).catch(() => {});
  await page.frameLocator('#f').locator('#dash-plan').waitFor({ state:'attached', timeout:20000 });
  const fr = page.frames().find(x => x.url().includes('batcave.html'));
  await fr.waitForFunction(() => window.__bcInitFini === true, null, {timeout:20000});
  await fr.evaluate(() => { document.querySelectorAll('.overlay').forEach(o => o.hidden = true); });
  await page.waitForTimeout(300);
  return { ctx, page, fr };
}
const aller = async (fr, page, p) => { await fr.evaluate(x => document.querySelector('.nav-btn[data-page="' + x + '"]').click(), p); await page.waitForTimeout(250); };
const texte = (fr, id) => fr.evaluate(x => { const e = document.getElementById(x); return e ? e.innerText.replace(/\s+/g, ' ') : null; }, id);
const EXAMENS = {'batcave-examens': {'Anatomía I': '2027-01-07', 'Epidemiología': '2027-01-11', 'Biología celular': '2027-01-13', 'Documentación': '2027-01-18', 'Antropología': '2027-01-20'},
                 'batcave-examens-heures': {'Anatomía I': {debut:'13:30', fin:'15:30'}, 'Epidemiología': {debut:'08:30', fin:'10:30'}, 'Antropología': {debut:'08:30', fin:'10:30'}}};

console.log('\n== 1) La veille du jour 1, rien n\'est compté ==');
{
  const { ctx, page, fr } = await ouvrir('2026-12-01T20:30:00+01:00');
  const plan = await texte(fr, 'dash-plan');
  ok(/Demain, jour 1\./.test(plan) && /Ce soir, 19:10 : le batch de mercredi à samedi/.test(plan) && /Le sac du JJB prêt ce soir/.test(plan) && /jeudi à 07:00, la séance de référence/.test(plan) && /coucher 21:35/.test(plan),
     'le plan dit quoi préparer ce soir : le batch de 19:10, le sac du JJB, la séance de référence de jeudi, le coucher');
  ok(!/Clôturer la journée/.test(plan), 'pas de clôture réclamée la veille');
  ok(!/pas encore cochée/.test(plan), 'pas de cases comptées la veille');
  ok(!/Révision — /.test(plan) && !/Hors rythme/.test(plan) && !/Bloc manqué/.test(plan), 'ni révision du jour, ni rythme, ni bloc manqué');
  const dans = await texte(fr, 'pb-dans');
  ok(!/aucun Pomodoro/.test(dans || ''), 'aucun Pomodoro réclamé sur le bloc en cours (' + dans + ')');
  const num = await texte(fr, 'dash-score-num'), note = await texte(fr, 'dash-score-detail');
  ok(num === 'J-1' && /Le programme commence le mercredi 2 décembre\. Rien n’est compté avant\./.test(note), 'l\'anneau : « J-1 », et « Le programme commence le mercredi 2 décembre » (' + num + ' · ' + note + ')');
  const temps = await texte(fr, 'dash-temps');
  ok(!/\/ \d/.test(temps.split('💻')[0]), 'la cellule Révision n\'a pas de cible (' + temps.split('💻')[0].trim() + ')');
  /* 8 décembre : la montée repart le mercredi 9 -- la semaine du jour 1 (du 30 novembre au 6 décembre) est tout entière avant
     le palier 1 : elle ne réclame plus rien, et sa ligne n'a donc plus ni cible, ni reste, ni rythme par jour à compter
     (quand la montée partait le samedi 5, elle comptait ses cinq jours de programme, du mercredi au dimanche) */
  const sem = (await fr.evaluate(() => document.getElementById('dash-semaine').innerHTML)).replace(/<[^>]+>/g, '');
  ok(!/restantes sur|\/jour|de trop/.test(sem) && !/[1-9]/.test(sem), 'la semaine du jour 1 ne réclame rien : ni cible, ni reste, ni rythme par jour (' + sem + ')');
  const releve = await fr.evaluate(() => document.querySelector('#bc-cloture .v').textContent);
  ok(releve === 'dès le jour 1', 'le relevé CLÔTURE : « dès le jour 1 » (' + releve + ')');
  await aller(fr, page, 'journee');
  const mj = await fr.evaluate(() => (document.querySelector('.page.active .mj-alerte') || {}).textContent || '');
  ok(/Le programme commence le mercredi 2 décembre : rien n’est compté avant/.test(mj), '« Ma journée » le dit aussi : ' + mj.slice(0, 80) + '…');
  await ctx.close();
}
{
  const { ctx, fr } = await ouvrir('2026-12-02T20:10:00+01:00');
  const plan = await texte(fr, 'dash-plan'), num = await texte(fr, 'dash-score-num');
  /* 4 décembre : la montée par paliers repart le samedi 5 -- le jour 1 reste le mercredi 2 (l'anneau, la clôture), mais du
     2 au 4 rien n'est demandé au minuteur ; la révision compte de nouveau le samedi 5
     8 décembre : la montée repart le mercredi 9 -- du 2 au 8 rien n'est demandé au minuteur (le samedi 5 non plus) ; la
     révision compte de nouveau le mercredi 9, sur le plancher du palier 1 (1 h 48), et ce jour-là est le jour 8
     9 décembre, 05:30 : malade, « on commence tout jeudi » -- le palier 1 commence le jeudi 10 (le jour 9) ; du 2 au 9, rien
     n'est demandé au minuteur
     11 décembre : encore malade, « si je commence demain » -- le palier 1 commence le samedi 12 (le jour 11) ; du 2 au 11, rien
     n'est demandé au minuteur */
  ok(/Clôturer la journée — 60 secondes/.test(plan) && !/Révision — /.test(plan) && /Le palier 1 commence samedi 12 décembre : aujourd’hui, rien n’est demandé au minuteur/.test(plan), 'le soir du jour 1, la clôture compte de nouveau ; la révision attend le palier 1 (samedi 12)');
  ok(num === '1', 'et l\'anneau dit « 1 » sur 187 (' + num + ')');
  await ctx.close();
  const s5 = await ouvrir('2026-12-05T20:10:00+01:00');
  const plan5 = await texte(s5.fr, 'dash-plan');
  ok(/Clôturer la journée — 60 secondes/.test(plan5) && !/Révision — /.test(plan5) && /Le palier 1 commence samedi 12 décembre : aujourd’hui, rien n’est demandé au minuteur/.test(plan5) && (await texte(s5.fr, 'dash-score-num')) === '4', 'le soir du samedi 5 (l\'ancien départ) : la clôture compte, la révision attend encore, et l\'anneau dit « 4 »');
  await s5.ctx.close();
  /* 9 décembre, 05:30 : malade, « on commence tout jeudi » -- le mercredi 9, sans grille : la clôture se fait (le jour 8 de
     l'anneau), mais rien n'est demandé au minuteur, ni bloc manqué ; le jeudi 10, tout compte : 4 h 16 au minuteur (Anki 1,
     Anki 2, Étudier en avance, l'heure de 13:00 et le bloc de 20:25 ; le bloc de 11:20 est aux courses et au batch) */
  const s9 = await ouvrir('2026-12-09T20:10:00+01:00');
  const plan9 = await texte(s9.fr, 'dash-plan');
  /* (le tableau de bord du 9 le dit avec ses mots : « Malade : aujourd’hui, repos, rien n’est demandé… », à la place de la
     ligne du palier) */
  ok(/Clôturer la journée — 60 secondes/.test(plan9) && !/Révision — /.test(plan9) && !/Bloc manqué/.test(plan9) && /Malade : aujourd’hui, repos, rien n’est demandé\. De l’eau, du sommeil, et au lit tôt\. Le palier 1 commence samedi 12 décembre\./.test(plan9) && !/rien n’est demandé au minuteur/.test(plan9) && (await texte(s9.fr, 'dash-score-num')) === '8', 'le soir du mercredi 9, malade : « repos, rien n’est demandé », la clôture compte, ni minuteur ni bloc manqué, et l\'anneau dit « 8 »');
  await s9.ctx.close();
  /* 11 décembre : le jeudi 10 redevient un jour d'avant le palier (la clôture compte, pas le minuteur) ; le vendredi 11, malade,
     comme le mercredi 9 ; le samedi 12, tout compte : 6 h 09 au minuteur (l'Actividad 5, puis Anatomía 7, 8, 9.1 et 9.2) */
  const s10 = await ouvrir('2026-12-10T20:10:00+01:00');
  const plan10 = await texte(s10.fr, 'dash-plan');
  ok(/Clôturer la journée — 60 secondes/.test(plan10) && !/Révision — /.test(plan10) && /Le palier 1 commence samedi 12 décembre : aujourd’hui, rien n’est demandé au minuteur/.test(plan10) && (await texte(s10.fr, 'dash-score-num')) === '9', 'le soir du jeudi 10 : la clôture compte, la révision attend encore, et l\'anneau dit « 9 »');
  await s10.ctx.close();
  const s11 = await ouvrir('2026-12-11T20:10:00+01:00');
  const plan11 = await texte(s11.fr, 'dash-plan');
  ok(/Clôturer la journée — 60 secondes/.test(plan11) && !/Révision — /.test(plan11) && !/Bloc manqué/.test(plan11) && /Malade : aujourd’hui, repos, rien n’est demandé\. De l’eau, du sommeil, et au lit tôt\. Le palier 1 commence samedi 12 décembre\./.test(plan11) && (await texte(s11.fr, 'dash-score-num')) === '10', 'le soir du vendredi 11, malade : « repos, rien n’est demandé », la clôture compte, et l\'anneau dit « 10 »');
  await s11.ctx.close();
  const s12 = await ouvrir('2026-12-12T20:10:00+01:00');
  const plan12 = await texte(s12.fr, 'dash-plan');
  /* 13 décembre, 03:46 : rien de fait le samedi 12 -- le rattrapage repart du dimanche 13 ; le samedi 12, toute l'étude
     compte encore, sans tema : 4 h 46 au minuteur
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
     17 décembre, 13:55 (« J'ai annulé mon voyage au Luxembourg, hein, du coup. Je reste à Alicante. Donc le 28 et le 29,
     je révise ») : toujours le dimanche 27, mais à Alicante -- la parenthèse ne dit plus « au Luxembourg » */
  ok(/Clôturer la journée — 60 secondes/.test(plan12) && /Révision — 0 sur 4 h 46/.test(plan12) && /toute ton étude compte : 4 h 46 au minuteur \(le rattrapage finit le dimanche 27\)/.test(plan12) && !/Luxembourg/.test(plan12) && (await texte(s12.fr, 'dash-score-num')) === '11', 'le soir du samedi 12, tout compte : la clôture, la révision (toute l\'étude, 4 h 46, le rattrapage fini le dimanche 27, plus « au Luxembourg »), et l\'anneau dit « 11 »');
  await s12.ctx.close();
  /* le mardi matin, veille du jour 1 : le plan n'annonce aucun bloc de travail de la grille type, ni la micro-sieste (pas de
     sieste ce jour-là), il garde les repères réels */
  const v = await ouvrir('2026-12-01T08:00:00+01:00');
  const pv = await texte(v.fr, 'dash-plan');
  ok(!/Étudier en avance|Question ouverte|Projets perso|Anki|Micro-sieste/.test(pv) && /Déjeuner/.test(pv), 'la veille au matin, le plan n\'annonce aucun bloc de travail ni la micro-sieste ; il garde le déjeuner');
  await v.ctx.close();
  const m = await ouvrir('2026-12-02T05:25:00+01:00');
  ok(/Ma journée : \d+ cases pas encore cochées/.test(await texte(m.fr, 'dash-plan')), 'le matin du jour 1, les cases de « Ma journée » sont comptées');
  await m.ctx.close();
}

console.log('\n== 2) Les maximums : la séance de référence, puis les retests ==');
{
  const { ctx, page, fr } = await ouvrir('2026-12-03T07:05:00+01:00', null, 390);
  ok(/Séance de référence — tes maximums d’abord \(tractions, dips, pompes, suspension\), notés dans Sport ; puis la séance du jour, à la moitié des tours/.test(await texte(fr, 'dash-plan')),
     'le plan du jeudi 3, la première séance : les maximums d\'abord, puis la séance du jour');
  ok(/séance de référence : tes maximums d’abord/.test(await texte(fr, 'dash-sport')) && /Haut lourd/.test(await texte(fr, 'dash-sport')), 'la carte Sport du tableau de bord le dit, avec la séance du jour (le haut lourd)');
  const cons = await fr.evaluate(() => window.__bcConsigne('Sport', 4, '2026-12-03', '07:00'));
  /* 1er décembre, le crescendo : au palier 1 (jusqu'au samedi 5), la séance s'annonce facultative avant le reste.
     4 décembre : la montée repart le samedi 5 -- le jeudi 3 est avant le palier 1 (« rien n'est demandé », puis la séance de
     référence, qui glisse à la première séance faite) ; le palier 1 va jusqu'au lundi 7 (lu plus bas, le samedi 5)
     8 décembre : la montée repart le mercredi 9 -- le jeudi 3 reste avant le palier 1, qui commence le mercredi 9 et va
     jusqu'au vendredi 11 (lu plus bas, le jeudi 10)
     9 décembre, 05:30 : malade, « on commence tout jeudi » -- le palier 1 commence le jeudi 10 et va jusqu'au samedi 12
     11 décembre : encore malade -- le palier 1 commence le samedi 12 et va jusqu'au lundi 14 */
  ok(/^Avant le palier 1 \(il commence samedi 12 décembre\) : rien n’est demandé aujourd’hui\. Si tu fais ce bloc, il compte\. Séance de référence : après l'échauffement, tes maximums/.test(cons) && /La salle à 07:00/.test(cons), 'la consigne du bloc Sport aussi (« avant le palier 1 : rien n\'est demandé »), avant la consigne ordinaire');
  await aller(fr, page, 'sport');
  const carte = await fr.evaluate(() => { const x = document.getElementById('sport-maximums'); return { cache: x.hidden, texte: x.innerText.replace(/\s+/g, ' '), champs: [...x.querySelectorAll('input[data-max]')].map(i => i.dataset.max) }; });
  ok(!carte.cache && /Séance de référence : tes maximums/.test(carte.texte) && carte.champs.join() === 'tractions,dips,pompes,suspension', 'l\'onglet Sport porte la carte, quatre champs : ' + carte.champs.join(', '));
  ok(await fr.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth + 1), 'sans débordement à 390 px');
  await fr.evaluate(() => { document.getElementById('max-ok').click(); });
  ok(await fr.evaluate(() => localStorage.getItem('batcave-maximums')) === null, 'rien de saisi : rien n\'est enregistré');
  await fr.evaluate(() => { [['tractions', 6], ['dips', 8], ['pompes', 22], ['suspension', 45]].forEach(([k, v]) => { document.getElementById('max-' + k).value = v; }); document.getElementById('max-ok').click(); });
  await page.waitForTimeout(250);
  const garde = await fr.evaluate(() => JSON.parse(localStorage.getItem('batcave-maximums')));
  ok(JSON.stringify(garde) === JSON.stringify({'2026-12-03': {tractions:6, dips:8, pompes:22, suspension:45}}), 'les quatre chiffres sont gardés au jour dit : ' + JSON.stringify(garde));
  ok(/notés ✓/.test(await texte(fr, 'sport-maximums')) && (await fr.evaluate(() => [...document.querySelectorAll('#sport-maximums input')].map(i => i.value).join())) === '6,8,22,45', 'la carte les relit');
  await aller(fr, page, 'dashboard');
  ok(!/Séance de référence/.test(await texte(fr, 'dash-plan')) && /notés ✓/.test(await texte(fr, 'dash-sport')), 'la ligne quitte le plan du jour, la carte Sport dit « notés ✓ »');
  await ctx.close();
}
{
  const fait = {'batcave-sport-log': [{id: 'l-premiere', date: '2026-12-03', type: 'Haut lourd', exo: 'Développé couché barre', series: [8, 8], charge: 40, unite: 'reps'}],
                'batcave-maximums': {'2026-12-03': {tractions:6, dips:8, pompes:22, suspension:45}}};
  const { ctx, page, fr } = await ouvrir('2026-12-28T07:05:00+01:00', fait);
  await aller(fr, page, 'sport');
  const r = await fr.evaluate(() => { const x = document.getElementById('sport-maximums'); return { texte: x.innerText.replace(/\s+/g, ' '), champs: [...x.querySelectorAll('input[data-max]')].map(i => i.dataset.max) }; });
  ok(/Retest : tractions et dips au maximum/.test(r.texte) && r.champs.join() === 'tractions,dips', 'le lundi 28 décembre, le retest : deux champs (' + r.champs.join(', ') + ')');
  ok(/0?3 déc\. · référence — tractions 6 · dips 8 · pompes 22 · suspension 45 s/.test(r.texte), 'avec la référence du 3 décembre sous les yeux');
  await aller(fr, page, 'dashboard');
  ok(/Retest — tractions et dips au maximum avant la séance, notés dans Sport/.test(await texte(fr, 'dash-plan')), 'le plan du jour annonce le retest');
  ok(/^Retest d'abord : après l'échauffement, tractions au maximum/.test(await fr.evaluate(() => window.__bcConsigne('Sport', 1, '2026-12-28', '07:00'))), 'la consigne du bloc Sport aussi');
  await aller(fr, page, 'sport');
  await fr.evaluate(() => { document.getElementById('max-tractions').value = 9; document.getElementById('max-dips').value = 12; document.getElementById('max-ok').click(); });
  await page.waitForTimeout(250);
  const g = await fr.evaluate(() => JSON.parse(localStorage.getItem('batcave-maximums')));
  ok(g['2026-12-28'] && g['2026-12-28'].tractions === 9 && g['2026-12-28'].dips === 12 && g['2026-12-03'].pompes === 22, 'le retest s\'ajoute, la référence reste');
  await ctx.close();
  const b = await ouvrir('2026-12-07T07:05:00+01:00', fait);
  await aller(b.fr, b.page, 'sport');
  const o = await b.fr.evaluate(() => { const x = document.getElementById('sport-maximums'); return { cache: x.hidden, n: x.querySelectorAll('input').length, texte: x.innerText.replace(/\s+/g, ' ') }; });
  ok(!o.cache && o.n === 0 && /Tes maximums/.test(o.texte) && /0?3 déc\. · référence/.test(o.texte), 'un jour ordinaire (lundi 7) : la liste seule, sans champ');
  ok(!/Séance de référence/.test(await texte(b.fr, 'dash-plan') || ''), 'et aucune séance de référence redemandée');
  await b.ctx.close();
  const c = await ouvrir('2026-12-07T07:05:00+01:00', {'batcave-sport-log': fait['batcave-sport-log']});
  await aller(c.fr, c.page, 'sport');
  ok(await c.fr.evaluate(() => document.getElementById('sport-maximums').hidden), 'rien de noté, séance faite : la carte ne s\'affiche pas');
  await c.ctx.close();
  /* des maximums notés mais aucun exercice coché : la « première séance » glisse, la référence ne se redemande pas */
  const d = await ouvrir('2026-12-05T07:05:00+01:00', {'batcave-maximums': fait['batcave-maximums']});
  ok(!/Séance de référence/.test(await texte(d.fr, 'dash-plan')), 'maximums déjà notés le 3 : le samedi 5, pas de seconde séance de référence');
  await d.ctx.close();
  /* 4 décembre : rien de fait le jeudi 3 -- la séance de référence glisse au samedi 5, facultative au palier 1 (jusqu'au lundi 7) */
  /* 8 décembre : la montée repart le mercredi 9 -- rien de fait depuis le jeudi 3 : la séance de référence glisse au jeudi 10,
     la première séance de salle du palier 1 (le mercredi 9 est off en salle), facultative jusqu'au vendredi 11 ; des
     maximums déjà notés le 3 ne la redemandent pas ce jour-là non plus */
  /* 8 décembre, 23:45 : la salle le mercredi 9 à 10:30, à la place du tatami (SEANCES_DATEES) -- c'est elle, la séance de
     référence ; le jeudi 10 est un repos */
  /* 9 décembre, 05:30 : malade, « on commence tout jeudi » -- le mercredi 9 n'a plus de grille (GRILLES_DATEES : malade) et
     SEANCES_DATEES est vide : la séance de référence est la salle du jeudi 10 à 07:00 (le haut lourd), facultative jusqu'au
     samedi 12 (palier 1) ; le bloc de 11:20 va aux courses et au batch, son heure d'étude passe à 13:00 */
  /* 11 décembre : encore malade -- la séance de référence est la salle du samedi 12 à 07:00, facultative jusqu'au lundi 14
     (palier 1) ; le vendredi 11, malade, n'a pas de grille */
  const d9 = await ouvrir('2026-12-12T07:05:00+01:00', {'batcave-maximums': fait['batcave-maximums']});
  ok(!/Séance de référence/.test(await texte(d9.fr, 'dash-plan')), 'maximums déjà notés le 3 : le samedi 12, pas de seconde séance de référence');
  await d9.ctx.close();
  const e9 = await ouvrir('2026-12-09T07:05:00+01:00');
  const g9 = await e9.fr.evaluate(() => window.__bcGrille(window.__bcCle(3), '2026-12-09'));
  ok(!/Séance de référence/.test(await texte(e9.fr, 'dash-plan')) && Array.isArray(g9) && g9.length === 0, 'rien de noté le 3 : le mercredi 9, malade, une journée sans grille, aucune séance annoncée');
  await e9.ctx.close();
  const e11 = await ouvrir('2026-12-11T07:05:00+01:00');
  const g11 = await e11.fr.evaluate(() => window.__bcGrille(window.__bcCle(5), '2026-12-11'));
  ok(!/Séance de référence/.test(await texte(e11.fr, 'dash-plan')) && Array.isArray(g11) && g11.length === 0, 'rien de noté le 3 : le vendredi 11, malade, une journée sans grille, aucune séance annoncée');
  await e11.ctx.close();
  const e = await ouvrir('2026-12-12T07:05:00+01:00');
  ok(/Séance de référence — tes maximums d’abord \(tractions, dips, pompes, suspension\), notés dans Sport ; puis la séance du jour, à la moitié des tours — facultative jusqu’au 14 déc\. \(palier 1\)/.test(await texte(e.fr, 'dash-plan')),
     'rien de noté le 3 : le samedi 12, le plan annonce la séance de référence, facultative jusqu\'au 14 déc.');
  const cons10 = await e.fr.evaluate(() => window.__bcConsigne('Sport', 6, '2026-12-12', '07:00'));
  ok(/^Palier 1 sur 4 : jusqu’au 14 déc\., la séance est facultative\. Encore malade, ou la poitrine qui tire : pas de séance, vingt minutes de marche dehors à la place\. Séance de référence : après l'échauffement, tes maximums/.test(cons10) && /La salle à 07:00, dès l'ouverture/.test(cons10),
     'et la consigne du bloc Sport de 07:00 : facultative au palier 1, puis la séance de référence');
  const g10 = await e.fr.evaluate(() => window.__bcGrille(window.__bcCle(4), '2026-12-10').map(b => b[0] + ' ' + b[1]));
  ok(g10.includes('07:00 Sport') && g10.includes('11:20 🛒 Courses et batch') && g10.includes('13:00 Projets perso 3') && !g10.some(l => / Lire$| Projets perso 1$/.test(l)),
     'le jeudi 10 : la salle à 07:00, les courses et le batch à 11:20, l\'heure d\'étude à 13:00 (' + g10.filter(l => /^(07:00|11:20|13:00) /.test(l)).join(' · ') + ')');
  await e.ctx.close();
}

console.log('\n== 3) Des vacances de Noël au dernier examen, les blocs d\'étude disent quoi réviser ==');
{
  const { ctx, fr } = await ouvrir('2026-11-28T10:00:00+01:00', EXAMENS);
  const C = (iso, label, heure) => fr.evaluate(([i, l, h]) => window.__bcConsigne(l, new Date(i + 'T12:00:00').getDay(), i, h), [iso, label, heure]);
  /* 9 décembre, le sprint : le rattrapage finit le jeudi 24 dans la matinée (jour 16 sur 16) -- le bloc « Anki 2 » de 09:00
     y porte la fin d'Epidemiología 21, le dernier tema ; la révision d'examen prend le bloc de 10:00, puis tout dès le
     vendredi 25 : au Luxembourg aussi, les blocs d'étude révisent Anatomía I (J-13 le 25) */
  /* 11 décembre : encore malade -- le rattrapage part du samedi 12 et finit le samedi 26 vers 07:00, au Luxembourg (jour 15 sur
     15) : « Anki 1 » de 05:30 y porte Epidemiología 21, le dernier tema, et « Lire » de 06:40 sa fin ; le jeudi 24 et le
     vendredi 25, encore le rattrapage ; la révision d'examen commence le samedi 26 (les annales de 09:00, J-12) */
  /* 13 décembre, 03:46 : rien de fait le samedi 12 -- le rattrapage repart du dimanche 13 et finit toujours le samedi 26, au
     Luxembourg (jour 14 sur 14), mais tout le samedi : six temas, Epidemiología 17 dans « Anki 1 » de 05:30, le dernier,
     Epidemiología 21, de 18:00 à 19:15 (« Projets perso 3 ») ; « Approfondir » de 09:00 porte encore le rattrapage. La
     révision d'examen commence le dimanche 27 ; les annales, le samedi 2 janvier (lues plus bas) */
  /* 13 décembre, 04:43 (« minimum 10h par jour ») : 1 h 30 par tema, les journées de 10 h -- le rattrapage finit le samedi
     26 à 11:25, au Luxembourg (jour 14 sur 14 : Epidemiología 20 et 21) ; la révision d'examen prend la suite du samedi */
  /* 13 décembre, 07:20 : B, 1 h 15 par tema et 20 cartes -- le rattrapage finit le jeudi 24 à 08:50, avant l'avion (jour 12
     sur 12) : « Anki 1 » de 05:30 y porte l'Anki du rattrapage, « Approfondir » de 07:20 sa fin et celle d'Epidemiología 21,
     le dernier tema. La révision d'examen prend la suite dès « Anki 2 » (09:00, J-14), puis tout au Luxembourg ; le samedi
     26, « Approfondir » fait des annales (J-12). */
  /* 13 décembre, 22:30 (levé à 15:45, « on commence tout demain ») : le rattrapage repart le lundi 14 (jour 1 sur 12) et
     finit le vendredi 25 à 11:45, au Luxembourg (jour 12 sur 12) : le jeudi 24, quatre temas avant l'avion (jusqu'à
     12:20) ; le vendredi 25, « Anki 2 » de 05:30 porte l'Anki du rattrapage, « Approfondir » de 11:20 la fin
     d'Epidemiología 21, le dernier tema. La révision d'examen prend la suite le vendredi après-midi (l'examen blanc de
     15:00, J-13), puis tout ; le samedi 26, « Approfondir » fait des annales (J-12). */
  /* 14 décembre, 08:20 (couché à 02:00, « je commence a reviser à 8h30 ») : le lundi 14 commence à 08:30 -- 6 temas ce
     jour-là au lieu de 7, tout le plan glisse d'un tema : le mercredi 23 à 08:20, Epidemiología 15 puis Anatomía 10.1 ; le
     lundi 21 à 15:00, la fin de Biología 12 puis Anatomía 6.1 ; le jeudi 24, 3 temas avant l'avion (jour 11), le vendredi
     25 les 6 derniers (jour 12) : Epidemiología 21 finit à 16:50, dans « Cartes d'erreurs de la semaine » ; le bloc de
     15:00 (l'examen blanc) va au rattrapage. La révision d'examen commence le vendredi à 17:00 (« Lire », J-13) ; le
     premier examen blanc d'Anatomía I, le dimanche 27 à 09:20 (J-11). */
  /* 14 décembre, vers 09:05 (« je vais commencer a reviser a 10h15 ») : sa sieste de 09:00 à 10:15, le lundi 14 commence à
     10:20 -- 4 temas ce jour-là au lieu de 6, tout le plan glisse de deux temas : le mercredi 23 à 08:20, la fin
     d'Epidemiología 14 puis Anatomía 6.3 ; le lundi 21 à 15:00, Epidemiología 12 puis Biología 12 ; le jeudi 24, toujours 3
     temas avant l'avion (jour 11), le vendredi 25 les 7 derniers (jour 12) : Epidemiología 21 commence dans « Lire » à 17:00
     et finit à 18:15, dans « Réexpliquer » ; la fin de ce bloc, jusqu'à 19:00, est une marge (plan.py, quand la file se
     vide au milieu d'un bloc). La révision d'examen commence le samedi 26 ; le premier examen blanc d'Anatomía I reste le
     dimanche 27 à 09:20 (J-11). */
  /* 14 décembre, 10:01 et 10:07 (« tu as pas compté doccu » ; « et les 7 premiers temas d'anat, j'ai pas ouvert un cours
     frere ») : Anatomía dans l'ordre, dès 1.1 ; Anatomía 14 et 15, Epidemiología 18 et les 8 temas de Documentación entrent
     au plan -- 81 temas, 14 jours : le mercredi 23 à 08:20, Anatomía 8 puis 9.1 ; le lundi 21 à 15:00, la fin de Biología 13
     puis Anatomía 6.2 ; le jeudi 24, toujours 3 temas avant l'avion (jour 11) ; le vendredi 25, 7 temas (jour 12 : Anatomía
     14 et 15 à 08:20, Epidemiología 18 à 15:00, Biología 14 à 17:00, puis Epidemiología 19 jusqu'à 19:00) ; le samedi 26,
     encore le rattrapage (jour 13 : Epidemiología 20 et 21, Documentación 1 à 4) ; le dimanche 27, le dernier jour (jour
     14 : Documentación 4 à 8, la dernière de 13:30 à 14:45, puis une marge jusqu'à 15:30). La révision d'examen commence le
     dimanche 27 à 17:30 (J-11) ; les premières annales et le premier examen blanc d'Anatomía I, le lundi 28 (J-10). */
  /* 14 décembre, vers 18:05 (« ajd j'ai reussi a rien faire je suis ko ») : le lundi 14 sort du plan, le rattrapage repart
     le mardi 15 (jour 1 sur 14) -- tout glisse d'un jour : le mercredi 23 à 08:20, la fin d'Epidemiología 14, Anatomía 6.3
     puis Epidemiología 15 ; le lundi 21 à 15:00, Epidemiología 12 puis Biología 12 ; le jeudi 24, toujours 3 temas avant
     l'avion (jour 10) ; le vendredi 25, 7 temas (jour 11 : Anatomía 11 à 15, la dernière jusqu'à 18:45) ; le samedi 26
     (jour 12 : Epidemiología 17 à 21, Antropología 10, Biología 14) ; le dimanche 27 (jour 13 : Documentación 1 à 6) ; le
     lundi 28, le dernier jour (jour 14 : Documentación 6 à 8, la dernière finie à 11:00, puis une marge jusqu'à 11:20).
     La révision d'examen commence le lundi 28 à 11:20 (J-10) ; les premières annales et le premier examen blanc d'Anatomía
     I, le même après-midi (J-10). */
  /* 15 décembre, 05:55 (« je suis éteint », rendormi jusqu'à 07:25) : le mardi 15 commence à 08:15 -- 5 temas ce jour-là au
     lieu de 6, tout le plan glisse d'un tema : le mercredi 23 à 08:20, la fin d'Anatomía 6.2, Epidemiología 14 puis Anatomía
     6.3 ; le lundi 21 à 15:00, Anatomía 5 puis Epidemiología 12 ; le jeudi 24, toujours 3 temas avant l'avion (jour 10 :
     Anatomía 9.1 à 10.1) ; le vendredi 25, 7 temas (jour 11 : Anatomía 10.2 à 14, la dernière jusqu'à 18:45) ; le samedi
     26 (jour 12 : Anatomía 15, Epidemiología 17 et 18, Antropología 10, Biología 14, Epidemiología 19) ; le dimanche 27
     (jour 13 : Epidemiología 20 et 21, Documentación 1 à 4) ; le lundi 28, le dernier jour (jour 14 : Documentación 5 à 8,
     la dernière finie vers 12:15 dans l'« Anki 2 » de 11:20, puis une marge jusqu'à 12:20). La révision d'examen commence
     le lundi 28 à 13:00 (des exercices d'Epidemiología, J-14) ; les annales de 14:00 et le premier examen blanc d'Anatomía
     I de 15:00 ne bougent pas (J-10). */
  /* 15 décembre, 12:18 (« je viens de me lever », il a dormi jusque-là) : l'étude du mardi 15 commence à 13:00 -- 1 tema ce
     jour-là au lieu de 5, tout le plan glisse de quatre temas : le mercredi 23 à 08:20, la fin d'Epidemiología 13 puis
     Biología 13 ; le lundi 21 à 15:00, Epidemiología 11 puis Biología 11 ; le jeudi 24, 4 temas avant l'avion (jour 10 :
     la fin d'Anatomía 7, Epidemiología 16, Anatomía 8, Anatomía 9.1) ; le vendredi 25, 6 temas (jour 11 : Anatomía 9.2 à
     12.2, puis Anatomía 13.1 de 18:00 à 19:00, la suite le samedi matin) ; le samedi 26 (jour 12 : Anatomía 13.1 à 15,
     Epidemiología 17 et 18, Antropología 10) ; le dimanche 27 (jour 13 : Biología 14, Epidemiología 19 à 21, Documentación
     1 et 2) ; le lundi 28, le dernier jour (jour 14 : Documentación 3 à 8, la dernière finie vers 15:30 dans la «
     Simulation dentaire » de 15:00, puis une marge jusqu'à 16:50). La révision d'examen commence le lundi 28 à 18:00 («
     Réexpliquer », Biología celular, J-16) ; les premiers exercices d'Epidemiología, les premières annales et le premier
     examen blanc d'Anatomía I, le mardi 29 (11:20, 14:00, 15:00 ; J-13 et J-9). */
  /* 15 décembre, 13:03 (« J'ai de la fièvre », puis « Je dois faire des journées de fou pour pouvoir rattraper avant le 26
     max ») : le mardi 15 malade, sans grille ; le rattrapage repart le mercredi 16 (jour 1 sur 11) à 1 h par tema et 15
     cartes, le mercredi 23 la boutique aussi -- le mercredi 23 à 08:20, la fin d'Anatomía 8, Anatomía 9.1 puis 9.2 ; le
     lundi 21 à 15:00, Epidemiología 13 puis Biología 13 ; le jeudi 24, 5 temas avant l'avion (jour 9 : la fin d'Anatomía
     15, Epidemiología 17 et 18, Antropología 10, Biología 14) ; le vendredi 25, 8 temas (jour 10 : Epidemiología 19 à 21,
     puis Documentación 1 à 5, Documentación 6 de 18:35 à 19:00, la suite le samedi matin) ; le samedi 26, le dernier jour
     (jour 11 : Documentación 6 à 8, la dernière finie à 10:20 dans l'« Approfondir » de 09:00, puis une marge jusqu'à
     11:20). La révision d'examen commence le samedi 26 à 11:20 (Anatomía I, J-12) ; « Réexpliquer », Biología celular,
     à 18:00 (J-18) ; le premier examen blanc d'Anatomía I, les premières annales et les premiers exercices
     d'Epidemiología, le dimanche 27 (09:20, 11:20, 13:30 ; J-11 et J-15). */
  /* 15 décembre, 14:20 (« je veux aller dans le détail de chaque cours », « je veux pas de boutique jusque apres les
     exmanes ») : 1 h 30 par tema (Antropología en 1 h), tous les blocs de projet à l'étude -- le rattrapage (jour 1 sur 15
     le mercredi 16) : le mercredi 23 à 08:20, la fin d'Epidemiología 10 puis Biología 10 ; le lundi 21 à 15:00, la fin
     d'Antropología 8 puis Anatomía 3.2 ; le jeudi 24, 3 temas avant l'avion (jour 9 : la fin de Biología 12, Anatomía 6.1,
     Epidemiología 13) ; le vendredi 25, 5 temas (jour 10 : Anatomía 6.3 à 15:00, Epidemiología 15, puis Anatomía 7 de
     18:00 à 19:00, la suite le samedi matin) ; le samedi 26 (jour 11 : Anatomía 7 à 10.1) ; le lundi 28 (jour 13 : Anatomía
     13.2 à 15 -- Anatomía finie --, Epidemiología 17 et 18, Antropología 10) ; le mardi 29 (jour 14 : Epidemiología 19 à
     21, Documentación 1) ; le mercredi 30, le dernier jour (jour 15 : Documentación 2 à 8, la dernière finie à 18:40 dans
     le « Réexpliquer » de 18:00, puis une marge jusqu'à 19:00). La révision d'examen commence le jeudi 31 à 10:00, à la
     maison (Anatomía I, J-7), les annales à 11:20, « Réexpliquer » Biología celular à 18:00 (J-13) ; les premiers
     exercices d'Epidemiología et le premier examen blanc d'Anatomía I, le vendredi 1er janvier (10:20, 15:00 ; J-10 et
     J-6). */
  /* 15 décembre, 15:41 (« non pas le 30 cest trop tard, je ne peux pas finir si tard ») : 1 h 30 et 25 cartes restent, la
     file suit l'ordre des examens -- le rattrapage de décembre (jour 1 sur 13 le mercredi 16) : Anatomía finie le lundi 21
     à 13:40 (Epidemiología 1 et 2 l'après-midi : à 15:00, la fin d'Epidemiología 1 puis Epidemiología 2) ; le mercredi 23
     à 08:20, la fin d'Epidemiología 7 puis Epidemiología 8 ; le jeudi 24, 3 temas avant l'avion (jour 9 : la fin
     d'Epidemiología 14, Epidemiología 15 et 16) ; le vendredi 25, 5 temas (jour 10 : Epidemiología 17 à 21, finie à 18:00,
     puis Biología 1 de 18:00 à 19:00) ; le samedi 26, Biología 1 à 3 le matin ; le lundi 28, le dernier jour (jour 13 :
     Biología 12 à 14, la dernière finie à 13:30, une marge jusqu'à 14:00). La révision d'examen commence ce jour-là à
     14:00 (les annales d'Anatomía I, J-10) ; le premier examen blanc d'Anatomía I à 15:00 ; les mardi 29 et mercredi 30,
     la révision. Documentación et Antropología, en janvier : du mercredi 13 à 17:00, après l'examen de Biología (jour 1
     sur 4), au samedi 16 (Antropología 10 finie à 08:50) ; l'après-midi du 16, la révision de ces deux examens. */
  /* 15 décembre, 16:59 (« 25 cartes par tema cest pas assez ») : 1 h 45 par tema et 40 cartes (Antropología, 1 h 15 et 20),
     l'ordre des examens reste -- le rattrapage de décembre (jour 1 sur 16 le mercredi 16) : le lundi 21 à 15:00, la fin
     d'Anatomía 12.1 puis 12.2 (la suite le mardi matin) ; le mercredi 23 à 08:20, la fin d'Anatomía 14 puis Anatomía 15
     (Anatomía finie vers 10:45) ; le jeudi 24, 2 temas avant l'avion (jour 9) ; le vendredi 25, 5 temas (jour 10 :
     Epidemiología 10 et 11 l'après-midi) ; le samedi 26, Epidemiología 12 et 13 ; le lundi 28 (jour 13), Epidemiología
     finie vers 11:25, puis Biología 1 à 3 ; le mercredi 30 à 18:00, la suite de Biología 13 (« la fin demain matin ») ;
     le jeudi 31, le jour du retour, le dernier jour (jour 16 : Anki à 10:00 et 11:20, la fin de Biología 13 à 16:30,
     Biología 14 finie à 18:45, une marge jusqu'à 19:00). La révision d'examen commence le vendredi 1er janvier (08:20,
     Anatomía I, J-6 ; les exercices d'Epidemiología à 10:20, les annales à 11:20, le premier examen blanc d'Anatomía I
     à 15:00). Documentación et Antropología, en janvier : du mercredi 13 à 17:00 (jour 1 sur 4) au samedi 16
     (Antropología 10 finie à 18:15) ; le soir du 16, l'examen blanc de Documentación (J-2). */
  /* 16 décembre, 15:40 (le rythme réel : une minute par diapo, les cartes prêtes ; « le 28 et le 29 decembre je suis en
     famille je révise pas ») : le rattrapage repart du jeudi 17 (jour 1 sur 11, Anatomía 2.1 II à 05:30), toujours dans
     l'ordre des examens, Documentación et Antropología revenues en décembre -- Anatomía finie le samedi 19 ; Epidemiología
     du samedi 19 au soir au mardi 22 (le lundi 21 à 15:00, Epidemiología 18 et 19 ; Epidemiología 21 finie vers 12:07 le
     mardi 22) ; Biología du mardi 22 à 13:00 au mercredi 23 (à 08:20, la fin d'Anki, la fin de Biología 2 puis Biología
     3 ; Biología 14 finie vers 20:15) ; le jeudi 24, avant l'avion, Anki presque toute la matinée, puis la fin de
     Documentación 1 et le début de Documentación 2 (jour 8 : 1 tema) ; le vendredi 25, au Luxembourg, Documentación 2 à 8
     (jour 9 : 7 temas, Documentación 8 finie vers 18:58) ; le samedi 26, Antropología 1 à 9 ; le dimanche 27, le dernier
     jour (jour 11 : Antropología 10 finie vers 10:33, une marge jusqu'à 11:20, « tout est lu »). La révision d'examen
     commence ce jour-là : les annales d'Anatomía I à 11:20 (J-11), les exercices d'Epidemiología à 13:30 (J-15), la
     révision d'Anatomía I à 17:30. Le lundi 28 et le mardi 29, en famille : aucun bloc d'étude. Le mercredi 30 et le
     jeudi 31, le jour du retour, la révision (Anatomía I, J-8 et J-7 ; « Réexpliquer », Biología celular, J-14 et J-13).
     En janvier, plus rien du rattrapage : du mercredi 13, après l'examen de Biología, au samedi 16, les blocs révisent
     Documentación (J-5 à J-2) et Antropología ; le soir du 16, l'examen blanc de Documentación (J-2). */
  /* 17 décembre, 13:29 (« hier j'ai dormi à 22 h et je viens juste de me réveiller ») : le mercredi 16, seul Anatomía 1.1
     est fait ; le rattrapage repart le jeudi 17 à 13:50 avec le 1.2 (jour 1 sur 11), au rythme réel, toujours dans
     l'ordre des examens. 13:55 (« J'ai annulé mon voyage au Luxembourg, hein, du coup. Je reste à Alicante. Donc le 28 et
     le 29, je révise ») : plus d'avion le jeudi 24, plus de Luxembourg, plus « En famille » -- tout se passe à Alicante.
     Anatomía finie le dimanche 20 vers 14:11 ; Epidemiología du dimanche 20 au mercredi 23 (le lundi 21 à 15:00, la fin
     d'Epidemiología 12, puis 13, 14 et le début de 15 ; le mercredi 23 à 08:20, la fin d'Anki, la fin d'Epidemiología 20
     puis Epidemiología 21, finie vers 10:26) ; Biología du mercredi 23 (Biología 1 à 10:26) au jeudi 24 (Biología 14
     finie vers 15:58) ; le jeudi 24, Anki jusqu'à 11:45, puis la fin de Biología 10 (jour 8 : 8 temas) ; Documentación
     du jeudi 24 (Documentación 1 à 15:58) au vendredi 25 (jour 9 : 6 temas, Documentación 8 finie vers 18:32, puis
     Antropología 1) ; le samedi 26, Antropología 2 à 9, et 10 le soir ; le dimanche 27, le dernier jour (jour 11 :
     Antropología 10 finie vers 09:38, une marge jusqu'à 10:20, « tout est lu »). La révision d'examen commence ce jour-là
     à 10:20 (« Réexpliquer », Biología celular, J-17), puis les annales d'Anatomía I à 11:20 (J-11), les exercices
     d'Epidemiología à 13:30 (J-15), la révision d'Anatomía I à 17:30. Le lundi 28 et le mardi 29, des journées d'étude
     entières : la révision (Anatomía I, J-10 et J-9). Le mercredi 30 et le jeudi 31, la révision aussi ; en janvier, rien
     ne change. */
  ok(/^📚 /.test(await C('2026-12-21', 'Étudier en avance', '09:00')) && /^📚 Epidemiología 20 \(fin\) · Epidemiología 21 — 08:20 → 09:30 : la fin d’Anki, là où tu t’es arrêté\. 09:30 → 09:39 : la fin d’Epidemiología 20\. 09:39 → 10:20 : Epidemiología 21 · Enfermedades cardiovasculares/.test(await C('2026-12-23', 'Étudier en avance', '08:20')), 'lundi 21 et mercredi 23 décembre : encore le rattrapage (le mercredi 23 à 08:20, la fin d\'Anki, la fin d\'Epidemiología 20 puis Epidemiología 21)');
  /* 9 décembre, 05:30 : malade, « on commence tout jeudi » -- le rattrapage part du jeudi 10 (15 jours) ; les lundis 14 et 21,
     le bloc boutique de 15:00 va au rattrapage (« Approfondir ») : le dernier tema, Epidemiología 21, commence dans « Anki 2 »
     à 09:40 et finit dans « Étudier en avance » à 10:55, avant l'avion ; la révision d'examen commence le vendredi 25 (J-13) */
  /* 17 décembre, 13:29 (levé à 13:30, le rattrapage repart à 13:50 avec le 1.2) : le lundi 21 à 15:00, la fin
     d'Epidemiología 12, Epidemiología 13 et 14, puis Epidemiología 15 jusqu'à 16:50 (la suite le mardi 22 à 09:45) */
  ok(/^📚 Epidemiología 12 \(fin\) · Epidemiología 13 · Epidemiología 14 — 15:00 → 15:13 : la fin d’Epidemiología 12\. 15:13 → 15:37 : Epidemiología 13 · Enfermedades transmisibles \(24 diapos\)\. 15:37 → 16:18 : Epidemiología 14 · Transmisión intestinal \(41 diapos\)\. 16:18 → 16:50 : Epidemiología 15 · VIH \(42 diapos\) \(la suite demain matin\)\.$/.test(await C('2026-12-21', 'Approfondir', '15:00')), 'lundi 21, 15:00 : le bloc de la boutique porte le rattrapage (« Approfondir ») -- la fin d\'Epidemiología 12, Epidemiología 13 et 14, puis Epidemiología 15 jusqu\'à 16:50 (la suite le mardi matin), une minute par diapo');
  /* 17 décembre, 13:55 (« Je reste à Alicante ») : plus d'avion le jeudi 24 -- huit temas ce jour-là ; le vendredi 25, six */
  ok(/^📚 Anki — Rattrapage, jour 8 sur 11 : 8 temas finis aujourd’hui/.test(await C('2026-12-24', 'Anki 1', '05:30')) && /^📚 Anki — Rattrapage, jour 9 sur 11 : 6 temas finis aujourd’hui/.test(await C('2026-12-25', 'Anki 2', '05:30')), 'jeudi 24, « Anki 1 » de 05:30 : jour 8 sur 11, huit temas (à Alicante, plus d\'avion) ; vendredi 25 : « Anki 2 » de 05:30, jour 9 sur 11, six temas');
  /* 17 décembre, 13:55 (« J'ai annulé mon voyage au Luxembourg, hein, du coup. Je reste à Alicante ») : le jeudi 24, à
     Alicante, l'Anki du matin jusqu'à 11:45, puis la fin de Biología 10 ; le vendredi 25, Documentación 5 à 8, puis
     Antropología 1 ; le samedi 26 (la grille d'Alicante : les courses à 13:30), Antropología 2 et 3 à 10:10, 7 à 9 à 18:00
     (« Question ouverte ou autre »), 10 à 20:00 ; le dimanche 27, Antropología 10 finie à 09:38, une marge jusqu'à 10:20,
     puis la révision ; le jeudi 31 n'est plus le jour du retour : les annales à 07:20 */
  ok(/^📚 Anki — 07:20 → 09:00 : la suite d’Anki, là où tu t’es arrêté \(la fin au bloc suivant\)\.$/.test(await C('2026-12-24', 'Approfondir', '07:20')) && /^📚 Biología 10 \(fin\) — 11:20 → 11:45 : la fin d’Anki, là où tu t’es arrêté\. 11:45 → 12:10 : la fin de Biología 10\. 12:10 → 12:20 : marge, tes cartes du jour dans Anki\.$/.test(await C('2026-12-24', 'Question ouverte ou autre', '11:20')) && /^📚 Documentación 5 \(fin\) — 15:00 → 15:57 : la fin de Documentación 5\. 15:57 → 16:00 : marge, tes cartes du jour dans Anki\.$/.test(await C('2026-12-25', 'Simulation dentaire', '15:00')) && /^📚 Documentación 6 · Documentación 7 — 16:00 → 16:34 : Documentación 6 · Tipos de publicaciones científicas \(34 diapos\)\. 16:34 → 17:00 : Documentación 7 · El artículo científico \(86 diapos\) \(la suite au bloc suivant\)\.$/.test(await C('2026-12-25', "Cartes d'erreurs de la semaine", '16:00')) && /^📚 Documentación 7 \(fin\) — 17:00 → 18:00 : la fin de Documentación 7\.$/.test(await C('2026-12-25', 'Lire', '17:00')) && /^📚 Documentación 8 · Antropología 1 — 18:00 → 18:32 : Documentación 8 · Ética de la publicación y de la investigación \(32 diapos\)\. 18:32 → 18:52 : Antropología 1 · Introducción a la Antropología \(5 pages de résumé\)\. 18:52 → 19:00 : marge, tes cartes du jour dans Anki\.$/.test(await C('2026-12-25', 'Réexpliquer', '18:00')) && /^📚 Anki — 07:20 → 09:00 : la suite d’Anki, là où tu t’es arrêté \(la fin au bloc suivant\)\.$/.test(await C('2026-12-26', 'Anki 2', '07:20')) && /^📚 Antropología 2 · Antropología 3 — 09:00 → 10:10 : la fin d’Anki, là où tu t’es arrêté\. 10:10 → 10:50 : Antropología 2 · Los modelos asistenciales \(10 pages de résumé\)\. 10:50 → 11:14 : Antropología 3 · La ética profesional \(6 pages de résumé\)\. 11:14 → 11:20 : marge, tes cartes du jour dans Anki\.$/.test(await C('2026-12-26', 'Approfondir', '09:00')) && /^📚 Antropología 7 \(fin\) · Antropología 8 · Antropología 9 — 18:00 → 18:12 : la fin d’Antropología 7\. 18:12 → 18:36 : Antropología 8 · El siglo XVIII \(6 pages de résumé\)\. 18:36 → 19:20 : Antropología 9 · El siglo XIX \(11 pages de résumé\)\. 19:20 → 19:30 : marge, tes cartes du jour dans Anki\.$/.test(await C('2026-12-26', 'Question ouverte ou autre', '18:00')) && /^📚 Antropología 10 — 20:00 → 20:45 : Antropología 10 · El siglo XX \(12 pages de résumé\) \(la suite demain matin\)\.$/.test(await C('2026-12-26', 'Simulation dentaire', '20:00')) && /^📚 Antropología 10 \(fin\) — 09:20 → 09:35 : la fin d’Anki, là où tu t’es arrêté\. 09:35 → 09:38 : la fin d’Antropología 10\. 09:38 → 10:20 : marge, tes cartes du jour dans Anki, et ce qui a pris du retard\.$/.test(await C('2026-12-27', 'Simulation dentaire', '09:20')) && /^Réexpliquer — Biología celular, le mercredi 13 janvier \(J-17\)/.test(await C('2026-12-27', 'Réexpliquer', '10:20')) && /^Exercices — Epidemiología, le lundi 11 janvier \(J-15\)/.test(await C('2026-12-27', 'Question ouverte ou autre', '13:30')) && /^Révision d’examen — Anatomía I, le jeudi 7 janvier \(J-11\) d’abord\./.test(await C('2026-12-27', 'Étudier en avance', '17:30')) && /^Révision d’examen — Anatomía I, le jeudi 7 janvier \(J-8\) d’abord\./.test(await C('2026-12-30', 'Étudier en avance', '08:20')) && /^Réexpliquer — Biología celular, le mercredi 13 janvier \(J-14\)/.test(await C('2026-12-30', 'Réexpliquer', '18:00')) && /^Annales — Anatomía I, le jeudi 7 janvier \(J-7\)\./.test(await C('2026-12-31', 'Approfondir', '07:20')) && /^Révision d’examen — Anatomía I, le jeudi 7 janvier \(J-7\) d’abord\./.test(await C('2026-12-31', 'Étudier en avance', '10:00')) && /^Réexpliquer — Biología celular, le mercredi 13 janvier \(J-13\)/.test(await C('2026-12-31', 'Réexpliquer', '18:00')) && /^Exercices — Epidemiología, le lundi 11 janvier \(J-10\)/.test(await C('2027-01-01', 'Question ouverte ou autre', '10:20')) && /^Examen blanc — Anatomía I, le jeudi 7 janvier \(J-6\)/.test(await C('2027-01-01', 'Simulation dentaire', '15:00')), 'jeudi 24, à Alicante : l\'Anki du matin jusqu\'à 11:45, puis la fin de Biología 10 ; vendredi 25 : Documentación 5 à 8 l\'après-midi, Documentación 8 finie à 18:32, puis Antropología 1 ; samedi 26 : Anki jusqu\'à 10:10, Antropología 2 et 3, Antropología 7 à 9 à 18:00, Antropología 10 à 20:00 ; dimanche 27, le dernier jour : Antropología 10 finie à 09:38, une marge jusqu\'à 10:20, puis la révision (« Réexpliquer », Biología celular, J-17 ; les exercices d\'Epidemiología à 13:30, J-15 ; Anatomía I à 17:30, J-11) ; mercredi 30 et jeudi 31, la révision (Anatomía I, J-8 et J-7, les annales le jeudi à 07:20 ; « Réexpliquer », Biología celular, J-14 et J-13) ; le vendredi 1er janvier : les exercices d\'Epidemiología (10:20, J-10) et l\'examen blanc d\'Anatomía I (15:00, J-6)');
  /* 16 décembre, 15:40 : le lundi 28 et le mardi 29, en famille -- chaque plage d'étude devient « En famille », aucun bloc
     d'étude ces deux jours-là ; le dimanche 27, l'Anki de 05:30 le dit */
  /* 17 décembre, 13:55 (« J'ai annulé mon voyage au Luxembourg, hein, du coup. Je reste à Alicante. Donc le 28 et le 29,
     je révise ») : plus « En famille » -- le lundi 28 et le mardi 29 sont des journées d'étude entières (neuf blocs
     d'étude chacun) : la révision d'examen, Anatomía I d'abord (J-10 et J-9) ; le dimanche 27, l'Anki de 05:30 ne parle
     plus ni de famille ni du Luxembourg */
  const famille = await fr.evaluate(() => ['2026-12-28', '2026-12-29'].map(i => window.__bcGrille(window.__bcCle(new Date(i + 'T12:00:00').getDay()), i).map(b => b[1])));
  const etude = g => g.filter(l => /^(Anki|Étudier en avance|Approfondir|Lire|Réexpliquer|Question ouverte|Simulation dentaire|Cartes d'erreurs)/.test(l)).length;
  const a27 = await C('2026-12-27', 'Lire', '05:30');
  ok(famille.every(g => !g.includes('En famille') && etude(g) === 9) && /^Révision d’examen — Anatomía I, le jeudi 7 janvier \(J-10\) d’abord\./.test(await C('2026-12-28', 'Étudier en avance', '09:00')) && /^Examen blanc — Anatomía I, le jeudi 7 janvier \(J-10\)/.test(await C('2026-12-28', 'Simulation dentaire', '14:00')) && /^Révision d’examen — Anatomía I, le jeudi 7 janvier \(J-9\) d’abord\./.test(await C('2026-12-29', 'Étudier en avance', '10:00')) && /^Réexpliquer — Biología celular, le mercredi 13 janvier \(J-15\)/.test(await C('2026-12-29', 'Réexpliquer', '17:00')) && !/famille|Luxembourg/.test(a27), 'lundi 28 et mardi 29, à Alicante : des journées d\'étude entières (' + famille.map(etude).join(' et ') + ' blocs d\'étude, aucun « En famille ») -- la révision d\'Anatomía I (J-10 et J-9), l\'examen blanc du lundi, « Réexpliquer » Biología celular ; le dimanche 27 au matin, l\'Anki de 05:30 ne parle plus de famille');
  ok(/^📚 Anki — 10:00 → 11:20 : la suite d’Anki, là où tu t’es arrêté \(la fin au bloc suivant\)\.$/.test(await C('2026-12-24', 'Étudier en avance', '10:00')) && /^📚 Anki — 08:20 → 10:20 : la suite d’Anki, là où tu t’es arrêté \(la fin au bloc suivant\)\.$/.test(await C('2026-12-25', 'Étudier en avance', '08:20')) && /^📚 Documentación 4 \(fin\) · Documentación 5 — 11:20 → 12:00 : la fin de Documentación 4\. 12:00 → 12:20 : Documentación 5 · El método científico: hipótesis, diseño y análisis \(77 diapos\) \(la suite au bloc suivant\)\.$/.test(await C('2026-12-25', 'Approfondir', '11:20')) && /^📚 Antropología 4 — 11:20 → 12:20 : Antropología 4 · Paleodontología y paleopatologías \(21 pages de résumé\) \(la suite au bloc suivant\)\.$/.test(await C('2026-12-26', 'Lire', '11:20')), 'jeudi 24 à 10:00 et vendredi 25 à 08:20, à Alicante : encore le rattrapage, l\'Anki du matin ; vendredi 25 à 11:20, la fin de Documentación 4 puis Documentación 5 ; samedi 26 à 11:20 (« Lire ») : Antropología 4');
  /* 17 décembre, 13:29 puis 13:55 : Anatomía rattrapée le dimanche 20 vers 14:11, Epidemiología le mercredi 23 vers 10:26,
     Biología le jeudi 24 vers 15:58, Documentación le vendredi 25 vers 18:32, Antropología le dimanche 27 vers 09:38 */
  ok(/Anatomía 15 finit vers 14:11 : Anatomía est rattrapée, à 18 jours de son examen\./.test(await C('2026-12-20', 'Approfondir', '05:30')) && /^📚 Anki — Rattrapage, jour 6 sur 11 : 5 temas finis aujourd’hui/.test(await C('2026-12-22', 'Anki 1', '05:30')) && !/finit vers/.test(await C('2026-12-22', 'Anki 1', '05:30')) && /Epidemiología 21 finit vers 10:26 : Epidemiología est rattrapée, à 19 jours de son examen\./.test(await C('2026-12-23', 'Anki matinal', '05:30')) && /Biología 14 finit vers 15:58 : Biología est rattrapée, à 20 jours de son examen\./.test(await C('2026-12-24', 'Anki 1', '05:30')) && /Documentación 8 finit vers 18:32 : Documentación est rattrapée, à 24 jours de son examen\./.test(await C('2026-12-25', 'Anki 2', '05:30')) && /^📚 Anki — Rattrapage, jour 11 sur 11 : 1 tema fini aujourd’hui/.test(await C('2026-12-27', 'Lire', '05:30')) && /Antropología 10 finit vers 09:38 : Antropología est rattrapée, à 24 jours de son examen\. Tout est lu\./.test(await C('2026-12-27', 'Lire', '05:30')) && /^Annales — Anatomía I, le jeudi 7 janvier \(J-11\)\./.test(await C('2026-12-27', 'Approfondir', '11:20')), 'dimanche 20 : Anatomía rattrapée vers 14:11 (J-18) ; mardi 22 : jour 6 sur 11, cinq temas, aucune matière finie ; mercredi 23 : Epidemiología vers 10:26 (J-19) ; jeudi 24 : Biología vers 15:58 (J-20) ; vendredi 25 : Documentación vers 18:32 (J-24) ; dimanche 27, le dernier jour du rattrapage : Antropología vers 09:38 (J-24), « tout est lu » ; les premières annales d\'Anatomía I le dimanche 27 à 11:20 (J-11)');
  /* 17 décembre, 13:29 puis 13:55 : le mardi 22, encore Epidemiología ; Biología du mercredi 23 à 10:26 au jeudi 24 à
     15:58, puis Documentación 1 */
  ok(/^📚 Epidemiología 18 \(fin\) · Epidemiología 19 — 13:00 → 13:10 : la fin d’Epidemiología 18\./.test(await C('2026-12-22', 'Lire', '13:00')) && /^📚 Epidemiología 21 \(fin\) · Biología 1 — 10:20 → 10:26 : la fin d’Epidemiología 21\. 10:26 → 11:20 : Biología 1 · Introducción a la Biología Celular \(61 diapos\) \(la suite au bloc suivant\)\.$/.test(await C('2026-12-23', 'Question ouverte ou autre', '10:20')) && /^📚 Biología 3 \(fin\) · Biología 4 · Biología 5 — 15:00 → 15:03 : la fin de Biología 3\. 15:03 → 15:47 : Biología 4 · Síntesis y degradación de proteínas \(44 diapos\)\. 15:47 → 16:51 : Biología 5 · Sistema de endomembranas \(64 diapos\)\. 16:51 → 17:20 : Biología 6 · Mitocondria \(29 diapos\)\. 17:20 → 18:00 : Biología 7 · El núcleo interfásico/.test(await C('2026-12-23', 'Lire', '15:00')) && /^📚 Biología 7 \(fin\) · Biología 8 — 18:00 → 18:02 : la fin de Biología 7\. 18:02 → 18:51 : Biología 8 · Mitosis \(49 diapos\)\./.test(await C('2026-12-23', 'Réexpliquer', '18:00')) && /^📚 Biología 9 · Biología 10 — 19:30 → 20:24 : Biología 9 · Meiosis \(54 diapos\)\. 20:24 → 20:45 : Biología 10 · Aspectos generales de la genética humana \(46 diapos\) \(la suite demain matin\)\.$/.test(await C('2026-12-23', 'Simulation dentaire', '19:30')) && /^📚 Biología 13 \(fin\) · Biología 14 · Documentación 1 — 15:00 → 15:13 : la fin de Biología 13\. 15:13 → 15:58 : Biología 14 · Técnicas de análisis en genética humana \(45 diapos\)\. 15:58 → 16:37 : Documentación 1 · Fuentes de información, primarias y secundarias \(39 diapos\)\./.test(await C('2026-12-24', 'Lire', '15:00')) && /^Anatomía I, le jeudi 7 janvier \(J-6\) : relis/.test(await C('2027-01-01', 'Lire', '17:00')), 'mercredi 23 et jeudi 24, à Alicante : Biología (le mardi 22 à 13:00, encore Epidemiología ; Biología 1 le mercredi 23 à 10:26, Biología 4 à 7 dans « Lire » de 15:00, Biología 8 à 18:02, Biología 9 à 19:30 ; le jeudi 24, Biología 14 de 15:13 à 15:58, puis Documentación 1) ; vendredi 1er, la révision d\'Anatomía I (« Lire » relit le tema le moins sûr, J-6)');
  ok(/^Annales — Documentación, le lundi 18 janvier \(J-5\)\./.test(await C('2027-01-13', 'Approfondir', '13:00')) && /^Documentación, le lundi 18 janvier \(J-5\) : relis/.test(await C('2027-01-13', 'Lire', '17:00')) && /^Réexpliquer — Antropología, le mercredi 20 janvier \(J-7\)/.test(await C('2027-01-13', 'Réexpliquer', '18:00')) && /^Documentación, le lundi 18 janvier \(J-4\) : relis/.test(await C('2027-01-14', 'Lire', '15:00')) && /^Révision d’examen — Documentación, le lundi 18 janvier \(J-3\) d’abord\./.test(await C('2027-01-15', 'Étudier en avance', '08:20')) && /^Réexpliquer — Antropología, le mercredi 20 janvier \(J-4\)/.test(await C('2027-01-16', 'Réexpliquer', '17:00')) && /^Question d’examen — Documentación, le lundi 18 janvier \(J-2\)/.test(await C('2027-01-16', 'Question ouverte ou autre', '18:00')) && /^Examen blanc — Documentación, le lundi 18 janvier \(J-2\)/.test(await C('2027-01-16', 'Simulation dentaire', '20:00')), 'janvier : plus rien du rattrapage -- après l\'examen de Biología, le mercredi 13, les blocs révisent Documentación (les annales à 13:00, « Lire » à 17:00, J-5) et « Réexpliquer » passe à Antropología (J-7) ; le jeudi 14 et le vendredi 15, Documentación (J-4, J-3) ; le samedi 16, Antropología à 17:00 (J-4), une question d\'examen de Documentación à 18:00 et, le soir, l\'examen blanc de Documentación (J-2)');
  ok(/^Révision d’examen — Anatomía I, le jeudi 7 janvier \(J-6\) d’abord\./.test(await C('2027-01-01', 'Étudier en avance', '08:20')), 'vendredi 1er janvier : la révision d\'examen (J-6)');
  ok(/^Révision d’examen — Anatomía I, le jeudi 7 janvier \(J-3\) d’abord\./.test(await C('2027-01-04', 'Étudier en avance', '09:00')), 'lundi 4 janvier, le rattrapage fini : « Révision d\'examen — Anatomía I, le jeudi 7 janvier (J-3) »');
  ok(/^Annales — Anatomía I, le jeudi 7 janvier \(J-5\)\./.test(await C('2027-01-02', 'Approfondir', '09:00')), 'samedi 2 janvier : « Approfondir » devient des annales d\'Anatomía I');
  ok(/^Examen blanc — Anatomía I, le jeudi 7 janvier \(J-4\)/.test(await C('2027-01-03', 'Simulation dentaire', '09:20')), 'dimanche 3 janvier : la simulation est un examen blanc d\'Anatomía I');
  ok(/^Anatomía I, le jeudi 7 janvier \(J-6\) : relis/.test(await C('2027-01-01', 'Lire', '17:00')) && /^Anatomía I, le jeudi 7 janvier \(J-3\) : relis/.test(await C('2027-01-04', 'Lire', '18:00')), 'vendredi 1er janvier (17:00) et lundi 4 : « Lire » relit le tema le moins sûr');
  ok(/Anatomía I, demain d’abord/.test(await C('2027-01-06', 'Étudier en avance', '08:20')), 'la veille : « demain »');
  ok(/Anatomía I, aujourd’hui d’abord/.test(await C('2027-01-07', 'Étudier en avance', '10:00')), 'le matin de l\'épreuve : « aujourd\'hui »');
  ok(/^Epidemiología, le lundi 11 janvier \(J-4\) : relis/.test(await C('2027-01-07', 'Lire', '17:00')), 'après l\'épreuve de 13:30, le bloc de 17:00 passe à Epidemiología (J-4)');
  ok(/^Le chapitre que la réponse « estudia »/.test(await C('2027-01-20', 'Lire', '17:00')), 'après le dernier examen (mercredi 20, 08:30), la consigne ordinaire revient');
  ok(/^Un tema que le prof n'a pas encore donné/.test(await C('2027-01-21', 'Étudier en avance', '10:00')), 'jeudi 21 janvier : « Étudier en avance » prépare le second semestre');
  ok(/^Un tema que le prof n'a pas encore donné/.test(await C('2027-03-30', 'Étudier en avance', '10:00')), 'un jour sans cours de mars, loin des examens : rien ne change');
  ok(/^Veille de l’examen d’Anatomía I : un dernier passage sur tes cartes/.test(await C('2027-01-06', 'Préparer · Examen · Anatomía I', '19:30')), 'la veille au soir : « Veille de l\'examen d\'Anatomía I : un dernier passage… »');
  ok(/^Avant l’examen d’Anatomía I : tes cartes les plus floues/.test(await C('2027-01-07', 'Préparer · Examen · Anatomía I', '12:00')), 'le matin même : « Avant l\'examen d\'Anatomía I », plus « Veille de… »');
  ok(/^Veille de « Problemas » : documents et matériel prêts, protocole ou programme relu/.test(await C('2026-12-14', 'Préparer · Problemas', '20:25')), 'la veille d\'un TP ou d\'un devoir garde son texte');
  /* la veille et le matin d'un examen, un bloc de projet passe à la révision ; après l'épreuve, la boutique reprend */
  ok(/^Examen d’Anatomía I demain : ce bloc passe à la révision — les études d’abord/.test(await C('2027-01-06', 'Projets perso 1', '14:00')), 'mercredi 6 janvier, veille d\'Anatomía I : le bloc de projet passe à la révision');
  ok(/^Examen d’Anatomía I aujourd’hui : ce bloc passe à la révision/.test(await C('2027-01-07', 'Projets perso 3', '11:20')), 'jeudi 7, 11:20, avant l\'épreuve de 13:30 : la révision aussi');
  ok(!/passe à la révision/.test(await C('2027-01-07', 'Projets perso 4', '16:00')) && !/passe à la révision/.test(await C('2027-01-05', 'Projets perso 1', '14:00')), 'après l\'épreuve, et l\'avant-veille : la consigne ordinaire du bloc de projet');
  ok(/^Examen d’Epidemiología demain/.test(await C('2027-01-10', 'Projets perso 3', '17:30')), 'dimanche 10 : « Examen d\'Epidemiología demain »');
  await ctx.close();
  const s = await ouvrir('2026-11-28T10:00:00+01:00');
  /* 8 décembre : la montée repart le mercredi 9 -- le rattrapage fini, le premier « Étudier en avance » est celui du lundi 4 janvier */
  ok(/^Un tema que le prof n'a pas encore donné/.test(await s.fr.evaluate(() => window.__bcConsigne('Étudier en avance', 1, '2027-01-04', '09:00'))), 'sans date d\'examen saisie : aucune révision d\'examen inventée (lundi 4 janvier, le rattrapage fini)');
  await s.ctx.close();
}

console.log('\n== 4) Le batch du mardi une seule fois ; le départ de 15:00 ==');
{
  const { ctx, fr } = await ouvrir('2026-12-01T15:05:00+01:00');
  const C = (iso, label, heure) => fr.evaluate(([i, l, h]) => window.__bcConsigne(l, new Date(i + 'T12:00:00').getDay(), i, h), [iso, label, heure]);
  const g = await fr.evaluate(() => window.__bcGrille(window.__bcCle(2), '2026-12-08').filter(x => x[1] === 'Temps libre').map(x => x[0]));
  ok(g.length === 2, 'le mardi 8 décembre, férié, a deux « Temps libre » : ' + g.join(' et '));
  ok(/^La deuxième session de batch cooking/.test(await C('2026-12-08', 'Temps libre', g[0])), 'le premier porte le batch');
  ok(/^Libre : le batch est fait/.test(await C('2026-12-08', 'Temps libre', g[1])), 'le second est libre');
  ok(/^La deuxième session de batch cooking/.test(await C('2026-12-01', 'Temps libre', '19:10')), 'un mardi de cours : le batch à 19:10, comme avant');
  ok(/revue de la semaine : elle est dans la clôture de ce soir/.test(await C('2026-11-29', 'Temps libre', '19:40')), 'le dimanche : la revue de la semaine est dans la clôture');
  const pb = await fr.evaluate(() => ({ quoi: document.getElementById('pb-quoi').textContent, consigne: document.getElementById('pb-consigne').textContent }));
  ok(pb.quoi === 'Trajet cours' && /Arrivé avant 15:30/.test(pb.consigne) && /Tapis enlevés/.test(pb.consigne), 'mardi 15:05, le bloc en cours « Trajet cours » : le texte du départ de 15:00 (' + pb.consigne.slice(0, 60) + '…)');
  await ctx.close();
}

console.log('\n== 5) Record, clôture du dimanche, jour 1 sans boîte, coucher des jours sans cours ==');
{
  const ad = {'batcave-addictions': {snus: {start:'2026-11-08', record:9, log:[]}, masturbation: {start:'2026-10-31', record:32, log:[]}, malbouffe: {start:null, record:0, log:[]}, sucreries: {start:null, record:0, log:[]}}};
  const { ctx, page, fr } = await ouvrir('2026-11-28T12:30:00+01:00', ad);
  const tuiles = await texte(fr, 'dash-stats');
  ok(/Snus 20j · rec\. 20/.test(tuiles) && /Masturbation 28j · rec\. 32/.test(tuiles), 'le record n\'est jamais sous la série en cours : ' + tuiles.slice(0, 60));
  await aller(fr, page, 'addictions');
  ok(/RECORD 20j/.test(await texte(fr, 'addiction-grid')), 'dans l\'onglet aussi : RECORD 20j');
  /* 9 décembre, 05:30 : malade -- un commentaire du code dit que le coucher à 21:00 du mercredi 9 est posé à la main dans
     l'agenda : ce n'est pas une promesse des jours sans cours, on le retire avant de chercher */
  const corps = (await fr.evaluate(() => document.body.innerHTML)).replace(/le coucher à 21:00 y sont, posés à la main/g, '');
  ok(!/coucher à 21:00/.test(corps) && /le coucher ne bouge pas/.test(corps), 'plus aucun « coucher à 21:00 » les jours sans cours');
  await ctx.close();
  /* 30 novembre : le jour 1 au mercredi 2 -- l'onglet Repas dit ce que le déjeuner et le dîner ajoutent ce jour-là */
  const j1 = await ouvrir('2026-12-02T12:30:00+01:00');
  await aller(j1.fr, j1.page, 'repas');
  const desc = await texte(j1.fr, 'repas-desc');
  ok(/Aujourd’hui, exception : Déjeuner — Jour 1 : pas de boîte/.test(desc) && /Dîner — Pas de boîte ce soir non plus/.test(desc), 'le jour 1, l\'onglet Repas dit l\'exception du déjeuner et du dîner (sans le batch de mardi)');
  await j1.ctx.close();
  const d = await ouvrir('2026-12-06T20:10:00+01:00');
  ok(/Clôturer la journée — avec la revue de la semaine, dix minutes/.test(await texte(d.fr, 'dash-plan')), 'le dimanche soir : « Clôturer la journée — avec la revue de la semaine »');
  await aller(d.fr, d.page, 'repas');
  ok(!/exception/.test(await texte(d.fr, 'repas-desc')), 'et le dimanche 6, l\'onglet Repas n\'annonce aucune exception');
  await d.ctx.close();
  /* 8 décembre : la montée repart le mercredi 9 -- le rattrapage commence le mercredi 9 : le dimanche 6 n'en fait plus partie,
     l'onglet Études se lit le dimanche 13 ; 9 décembre, le sprint : il finit le jeudi 24 ; 11 décembre : le samedi 26 ;
     13 décembre, 07:20, B : de nouveau le jeudi 24 ; 13 décembre, 22:30 (levé à 15:45) : le vendredi 25, au Luxembourg ;
     14 décembre, 10:01 (Documentación au plan) : le dimanche 27 ; 14 décembre, vers 18:05 (rien de fait le lundi 14) : le
     lundi 28 ; 15 décembre, 13:03 (de la fièvre, 1 h par tema) : le samedi 26 ; 15 décembre, 14:20 (1 h 30 par tema, plus
     de boutique) : le mercredi 30 ; 15 décembre, 15:41 (l'ordre des examens) : le lundi 28, puis Documentación et
     Antropología du mercredi 13 au samedi 16 janvier ; 15 décembre, 16:59 (40 cartes, 1 h 45 par tema) : le jeudi 31, le jour
     du retour ; 16 décembre, 15:40 (le rythme réel : une minute par diapo, les cartes prêtes) : le dimanche 27, au
     Luxembourg -- plus rien du rattrapage en janvier */
  const r13 = await ouvrir('2026-12-13T20:10:00+01:00');
  await aller(r13.fr, r13.page, 'etudes');
  ok(/Jusqu’au dimanche 27 décembre, les créneaux « Approfondir » portent le rattrapage : rien à écrire ici/.test(await r13.fr.evaluate(() => document.querySelector('.page.active').innerText)), 'Études : pendant le rattrapage, les créneaux « Approfondir » sont pris, et la Batcave le dit');
  await r13.ctx.close();
}

await browser.close();
console.log(errs ? '\n' + errs + ' ÉCHEC(S)' : '\nTOUT EST VERT');
process.exit(errs ? 1 : 0);
