/* lot 30 : durées en heures et minutes. La cible « projets perso » n'est plus
   affichée en septembre : la grille n'en prévoit aucune minute avant le 23 octobre. */
/* Charge réaliste (deux semaines sous 70 % → cible réduite temporaire) et relevé OBJECTIF dans la barre. */
import { chromium } from 'playwright';
const URL = 'http://127.0.0.1:8199/host.html';
let errs = 0;
const ok = (c,m) => { if(c) console.log('  ok  '+m); else { errs++; console.log('  FAIL '+m); } };
const browser = await chromium.launch();
async function ouvrir(quand, local){
  const ctx = await browser.newContext({ viewport:{width:1440,height:900}, timezoneId:'Europe/Madrid', locale:'fr-FR' });
  await ctx.addInitScript(() => { window.claude = undefined; });
  if(local) await ctx.addInitScript(x => { try{ if(sessionStorage.getItem('__a57')) return; sessionStorage.setItem('__a57','1'); }catch(e){} Object.keys(x).forEach(k => localStorage.setItem(k, JSON.stringify(x[k]))); }, local);
  const page = await ctx.newPage();
  page.on('pageerror', e => { errs++; console.log('  PAGEERROR: ' + e.message); });
  await page.clock.install({ time: new Date(quand) });
  await page.goto(URL, {timeout:20000}).catch(() => {});
  await page.frameLocator('#f').locator('#dash-temps').waitFor({ state:'attached', timeout:15000 });
  const fr = page.frames().find(x => x.url().includes('batcave.html'));
  await fr.evaluate(() => { const r = document.getElementById('ritual-dismiss'); if(r) r.click(); });
  await page.waitForTimeout(300);
  return { ctx, page, fr };
}
const local = (fr,k) => fr.evaluate(x => JSON.parse((window.__bcLire || ((k) => localStorage.getItem(k)))(x) || 'null'), k);
const texte = (fr, sel) => fr.evaluate(s => (document.querySelector(s) || {innerText:''}).innerText.replace(/\s+/g,' ').trim(), sel);
/* mardi 22 sept 2026 10:00 ; les semaines du 7 et du 14 ont eu des sessions, mais ~50 % du plan */
/* Un MARDI a l'interieur du programme. C'etait le 22 septembre, jour 1 a l'epoque ; le
   depart est passe au mercredi 23 le soir du 22, et le 22 s'est donc retrouve AVANT le
   programme -- ou l'objectif Revision n'attend rien du tout (attendu 0 h), ce qui vidait
   le sens de ce bloc : on n'y verifie pas que le rythme baisse a partir de zero.
   Le mardi 29 porte la meme grille (meme jour de semaine, meme phase Español, meme
   semestre), et il est dans le programme. */
/* 30 septembre au soir, le jour 1 passe au jeudi 1er octobre : le mardi 29 se retrouve avant
   le programme. Le mardi de reference devient le 6 octobre (meme grille, meme phase), et la
   fenetre des quatorze jours qui le precedent suit : du 22 septembre au 5 octobre. */
/* 12 octobre, le jour 1 passe au mardi 13 : la fenetre des quatorze jours avant le mardi 20
   tomberait a moitie avant le programme. Le mardi de reference devient le 27 (meme grille du
   mardi, sans combat), et la fenetre suit : du 13 au 26 octobre, toute dans le programme. */
/* 18 novembre : jour 1 au jeudi 19 -- le mardi 17 est avant le programme (l'objectif n'y attend rien) : le mardi 24 */
/* 26 novembre : jour 1 au samedi 28 -- le mardi 24 est avant le programme (l'objectif n'y attend rien) : le mardi 1er
   decembre, premier mardi du programme ; la fenetre des quatorze jours qui le precedent suit, du 17 au 30 novembre. */
/* 30 novembre : jour 1 au mercredi 2 decembre -- le mardi 1er est avant le programme ; le mardi 8 est ferie (une grille sans
   cours, une autre cible du jour) : le mardi de reference passe au 15, et la fenetre des deux semaines qui le precedent
   (du lundi 30 novembre au dimanche 13 decembre) ne compte que les jours du programme, du mercredi 2 au dimanche 13. */
/* 8 decembre : la montee repart le mercredi 9 (« on commence tout demain ») -- le mardi 15 est au palier 3 : 80 % de la
   grille (4 h 25 et non 5 h 31), et pas de proposition de charge pendant la montee (elle monte deja par paliers). Le mardi
   de reference passe au 22, premier mardi sur la grille entiere (elle revient le vendredi 18) : meme grille que le 15,
   5 h 31 (le mardi 29 en porte une autre, 5 h 46). La fenetre des deux semaines qui le precedent (du lundi 7 au dimanche
   20) ne compte que les jours ou quelque chose est du, du mercredi 9 au dimanche 20. */
const MARDI29 = '2026-12-22T10:00:00+01:00';   /* 31 octobre : jour 1 au dimanche 1er novembre -- le premier mardi dont les quatorze jours d'avant sont tous dans le programme */
function sessionsMoitieDu(jours){
  const out = [];
  jours.forEach((iso, i) => {
    const t0 = new Date(iso + 'T07:20:00+01:00').getTime();
    out.push({id:'cx' + i, date: iso, type:'cours', label:'Anatomía', duree:150, debut:t0, fin:t0 + 150*60000});
    out.push({id:'px' + i, date: iso, type:'projet', label:'Shopify', duree:60, debut:t0 + 5*3600e3, fin:t0 + 6*3600e3});
  });
  return out;
}
function sessionsMoitie(){
  const out = [];
  /* Les quatorze jours qui PRECEDENT le mardi de reference. Ils couraient du 7 au 20
     quand ce mardi etait le 22 ; le depart du programme est passe au 23 septembre, le
     mardi de reference au 29, et la fenetre suit : du 14 au 27. Sans ce decalage, la
     semaine du 21 au 27 serait vide et la regle « non-usage n'est pas infidelite »
     supprimerait la proposition -- le bloc ne testerait plus rien. */
  /* 30 novembre : du mercredi 2 au lundi 14 decembre, les jours du programme d'avant le mardi 15 (le lundi 30 et le mardi 1er
     sont hors programme : une session ces jours-la gonflerait la fidelite d'une semaine qui ne les prevoit pas) */
  /* 4 decembre : la montee par paliers repart le samedi 5 -- du mercredi 2 au vendredi 4 rien n'est prevu (une session ces
     jours-la gonflerait la fidelite d'une semaine qui ne les compte pas) : les sessions vont du samedi 5 au lundi 14.
     ≈ 45 % la premiere semaine (357 min prevues les 5 et 6), ≈ 32 % la seconde (1 743 min du 7 au 13). */
  /* 8 decembre : la montee repart le mercredi 9 -- du mercredi 2 au mardi 8 rien n'est prevu (une session ces jours-la
     gonflerait la fidelite d'une semaine qui ne les compte pas) : les sessions vont du mercredi 9 au lundi 21, la veille
     du mardi 22. L'heure d'etude par jour (les projets n'ont plus de minuteur : ils ne comptent pas) fait 34 % la
     premiere semaine (895 min prevues du 9 au 13, 300 faites), 19 % la seconde (2 174 min du 14 au 20, 420 faites). */
  /* 13 decembre, 22:30 (leve a 15:45, « on commence tout demain ») : le dimanche 13 n'a plus d'etude (le papier de 22:00
     seul, 25 min) ; du mercredi 9 au vendredi 11, rien n'est du (malade, avant le palier 1) -- la premiere semaine ne
     prevoit plus que 311 min (286 le samedi 12, 25 le dimanche 13) : les heures des 9, 10 et 11 la porteraient a 96 %.
     Les sessions vont du samedi 12 au lundi 21 : 120 min sur 311, 39 % la premiere semaine ; la seconde, sur les journees
     de 10 h, reste bien sous 70 %. */
  const jours = ['2026-12-12','2026-12-13','2026-12-14','2026-12-15','2026-12-16','2026-12-17','2026-12-18','2026-12-19','2026-12-20','2026-12-21'];
  jours.forEach((iso, i) => {
    const t0 = new Date(iso + 'T07:20:00+01:00').getTime();
    /* 1er décembre, le crescendo : du 2 au 13, la cible est le plancher du palier (40, 60, 80 % de la grille) -- 2 h 30 par
       jour y feraient 78 à 130 % de fidélité, plus aucune proposition. Une heure d'étude et vingt minutes de projet par
       jour : ≈ 49 % la première semaine (809 min prévues du 2 au 6), ≈ 30 % la seconde (1 886 min du 7 au 13). */
    out.push({id:'c' + i, date: iso, type:'cours', label:'Anatomía', duree:60, debut:t0, fin:t0 + 60*60000});
    out.push({id:'p' + i, date: iso, type:'projet', label:'Shopify', duree:20, debut:t0 + 5*3600e3, fin:t0 + 5*3600e3 + 20*60000});
  });
  return out;
}

console.log('\n== 210) Deux semaines à ~50 % : la proposition apparaît dans le plan ==');
{
  const { ctx, fr, page } = await ouvrir(MARDI29, {'batcave-sessions': sessionsMoitie()});
  const plan = await texte(fr, '#dash-plan');
  ok(/réduire la cible du jour de 20 %/.test(plan), 'proposition dans le plan : ' + (plan.match(/Fidélité[^?]*\?/) || [''])[0].slice(0, 90));
  const temps = await texte(fr, '#dash-temps');
  /* Mardi 29 septembre, regime combat : Anki 1 et 2, Étudier, question ouverte, Lire, Clore = 6 h.
     21 octobre : la piscine du mardi (17:30) -- « Clore le cours » passe a 19:30 et dure vingt
     minutes, au lieu des quarante de 18:30 a 19:10 : 5 h 40.
     30 octobre : la salle a 07:00 et plus de piscine -- 5 h 31 (comme le mardi du bloc 212). */
  /* 13 décembre, 05:15 (« minimum 10h par jour ») : jusqu'au 20 janvier, la salle en pause donne son créneau à l'étude (07:20,
     1 h 40) et les blocs de la boutique aussi, jusqu'à 10 h ; le mardi soir reste au batch -- 7 h 45 le mardi 22.
     13 décembre, 07:45 (« je veux 10 h de révision chaque jour ») : les jours de cours, Anki dans le tram (aller et retour)
     et la relecture papier de 21:00 comptent dans l'étude -- 1 h 30 de plus, 9 h 15 le mardi 22. */
  ok(/\/ 9 h 15/.test(temps), 'avant : cible du jour 9 h 15 de révision, à l\'étude intensive (tram et papier compris) (' + temps.slice(0, 40) + ')');
  const objAvant = await fr.evaluate(() => { document.querySelector('.nav-btn[data-page="objectifs"]').click(); const r = [...document.querySelectorAll('#obj-liste .obj-row')].find(x => /^Révision/.test(x.innerText)); return r ? r.innerText.replace(/\s+/g,' ') : ''; });
  const attenduAvant = Number((objAvant.match(/attendu ([\d,]+)/) || ['', '0'])[1].replace(',', '.'));
  await fr.evaluate(() => document.querySelector('.nav-btn[data-page="dashboard"]').click());
  await fr.evaluate(() => document.querySelector('[data-plan-charge-oui]').click());
  await page.waitForTimeout(250);
  const ch = await local(fr, 'batcave-charge');
  /* 8 decembre : la montee repart le mercredi 9 -- acceptee le mardi 22, la reduction court quatorze jours, jusqu'au lundi 4 janvier */
  ok(ch && ch.facteur === 0.8 && ch.depuis === '2026-12-22' && ch.jusqua === '2027-01-04', 'charge réduite de 20 % pendant deux semaines, du 22 déc. au 4 janv. (' + JSON.stringify(ch) + ')');
  const temps2 = await texte(fr, '#dash-temps');
  /* 13 décembre, 07:45 : 9 h 15 x 0,8 = 7 h 24 */
  ok(/\/ 7 h 2[34]/.test(temps2), 'après : cible du jour réduite de 20 % (≈ 7 h 24 au lieu de 9 h 15) (' + temps2.slice(0, 50) + ')');
  const sem = await texte(fr, '#dash-semaine');
  ok(/Charge réduite de 20 % jusqu'au 04 janv\./.test(sem), 'la note de la semaine le dit : ' + sem.slice(0, 60));
  const objApres = await fr.evaluate(() => { document.querySelector('.nav-btn[data-page="objectifs"]').click(); const r = [...document.querySelectorAll('#obj-liste .obj-row')].find(x => /^Révision/.test(x.innerText)); return r ? r.innerText.replace(/\s+/g,' ') : ''; });
  const attenduApres = Number((objApres.match(/attendu ([\d,]+)/) || ['', '0'])[1].replace(',', '.'));
  ok(attenduAvant > 0 && attenduApres < attenduAvant, 'le rythme attendu de l\'objectif Révision baisse (' + attenduAvant + ' → ' + attenduApres + ' h), la cible du mois ne bouge pas');
  ok(!/réduire la cible du jour/.test(await texte(fr, '#dash-plan')), 'la proposition ne revient pas tant que la réduction est active');
  await ctx.close();
}

console.log('\n== 211) Refuser : plus proposé cette semaine ; sans aucune session : jamais proposé ==');
{
  const { ctx, fr, page } = await ouvrir(MARDI29, {'batcave-sessions': sessionsMoitie()});
  await fr.evaluate(() => document.querySelector('[data-plan-charge-non]').click());
  await page.waitForTimeout(200);
  const ch = await local(fr, 'batcave-charge');
  /* 8 decembre : la montee repart le mercredi 9 -- refusee le mardi 22, la proposition est ecartee pour la semaine du lundi 21 */
  ok(ch && ch.refus === '2026-12-21', 'le refus est noté pour la semaine du 21 déc. (' + JSON.stringify(ch) + ')');
  ok(!/réduire la cible du jour/.test(await texte(fr, '#dash-plan')), 'et la proposition disparaît');
  ok(/\/ 9 h 15/.test(await texte(fr, '#dash-temps')), 'la cible reste à 9 h 15');
  await ctx.close();
  const o = await ouvrir(MARDI29);
  ok(!/réduire la cible du jour/.test(await texte(o.fr, '#dash-plan')), 'sans aucune session les deux semaines précédentes : pas de proposition (non-usage ≠ infidélité)');
  await o.ctx.close();
}

console.log('\n== 212) La réduction se termine toute seule ==');
{
  /* 30 novembre : le mardi 1er est avant le jour 1 (aucune cible) -- le mardi 15, au lendemain d'une reduction du 1er au 14 */
  /* 8 decembre : la montee repart le mercredi 9 -- le mardi 15 est au palier 3 (4 h 25, quelle que soit la reduction) : le
     mardi 22, sur la grille entiere, au lendemain d'une reduction du 8 au 21 */
  const { ctx, fr } = await ouvrir('2026-12-22T10:00:00+01:00', {'batcave-charge': {facteur:0.8, depuis:'2026-12-08', jusqua:'2026-12-21', motif:'test'}});
  /* 30 octobre : la salle a 07:00 -- le mardi 10 novembre perd la demi-heure du trajet (5 h 40 -> 5 h 11). */
  /* 30 octobre : plus de piscine -- « Clore le cours » du mardi reprend ses quarante minutes (5 h 11 -> 5 h 31). */
  /* 13 décembre, 07:45 : le tram et le papier comptent -- 9 h 15 */
  ok(/\/ 9 h 15/.test(await texte(fr, '#dash-temps')), 'le 22 décembre, la veille passée : cible de nouveau pleine, 9 h 15 (la salle en pause, son créneau à l\'étude ; le tram et le papier comptent)');
  ok(!/Charge réduite/.test(await texte(fr, '#dash-semaine')), 'plus de mention de charge réduite');
  await ctx.close();
}

console.log('\n== 213) Relevé OBJECTIF dans la barre ==');
{
  /* Au matin du jour 1, la grille n'a presque rien attendu encore, et les quinze jours de
     sessions d'avant le programme mettent tout « en avance ». Pour voir un retard il faut
     une date ou le mois en cours a deja tourne sans lui : le 20 octobre, ou les sessions
     se sont arretees le 5. 19 octobre : le 20 devient le jour 1 -- on lit le vendredi 30, quatre
     jours apres la fin des sessions (le 26). 31 octobre : jour 1 au 1er novembre -- on lit le
     vendredi 20 novembre, quatre jours apres la fin des sessions (le 16).
     19 novembre : jour 1 au vendredi 20 -- on lit le mardi 24, quatre jours de programme a moitie de la grille. */
  /* 24 novembre : jour 1 au mardi 24 -- on lit le samedi 28, quatre jours de programme a moitie de la grille. */
  /* 26 novembre : jour 1 au samedi 28 -- on lit le samedi 5 decembre, apres quatre jours de decembre (du mardi 1er au
     vendredi 4) a moitie de la grille.
     30 novembre : jour 1 au mercredi 2 -- on lit toujours le samedi 5, apres les trois jours du programme (du mercredi 2 au
     vendredi 4) a moitie de la grille ; plus de sessions d'avant (elles tomberaient desormais apres le 5). */
  /* 4 decembre : la montee par paliers repart le samedi 5 -- du 2 au 4 rien n'est du, et le samedi 5 a 10:00 le mois vient
     a peine de commencer (« dans les clous », trop tot pour juger). On lit le vendredi 11 a 10:00 : des sessions les 5, 6
     et 7 (2 h 30 par jour), puis plus rien -- 7,5 h faites pour ≈ 13,8 h attendues (les planchers du 5 au 10 et le matin
     du 11) : en retard. */
  /* 8 decembre : la montee repart le mercredi 9 -- du 2 au 8 rien n'est du, et le vendredi 11 a 10:00 les sessions depassent
     encore les planchers (« mois dans les clous »). On lit le mardi 15 a 10:00 : des sessions les 9, 10 et 11 (2 h 30 par
     jour), puis plus rien -- 7,5 h faites pour 13,1 h attendues (les planchers du 9 au 14 et le matin du 15), et aucune
     des deux seances de salle qui comptent deja (samedi 12, lundi 14 : 1,8 attendue) : en retard. */
  const { ctx, fr } = await ouvrir('2026-12-15T10:00:00+01:00', {'batcave-sessions': sessionsMoitieDu(['2026-12-09','2026-12-10','2026-12-11'])});
  const r = await fr.evaluate(() => ({ txt: document.querySelector('#bc-objectif .v').textContent, titre: document.querySelector('#bc-objectif .v').title }));
  /* Lot 42 : le relevé ne montre plus un écart négatif nu (« Révision −90,7 h »), qui ne
     dit pas quoi faire, mais le réel sur l'attendu du jour. */
  ok(/^(Révision|Projets perso|Séances de sport tenues|Espagnol|Habitudes tenues|Eau moyenne \/ jour|Sommeil moyen \/ nuit) [\d,]+ \/ [\d,]+ /.test(r.txt), 'le pire objectif du mois est affiché, réel sur attendu : ' + r.txt);
  ok(/de retard sur le mois/.test(r.titre) && /attendu à ce jour/.test(r.titre), 'le détail est dans l\'info-bulle : ' + r.titre.slice(0, 80));
  await fr.evaluate(() => document.getElementById('bc-objectif').click());
  ok(await fr.evaluate(() => document.querySelector('.page[data-page="objectifs"]').classList.contains('active')), 'un clic ouvre la page Objectifs');
  await ctx.close();
  /* tout dans les clous : premier jour du mois, rien n'est en retard */
  const o = await ouvrir('2026-09-01T10:00:00+02:00');
  const t2 = await o.fr.evaluate(() => document.querySelector('#bc-objectif .v').textContent);
  ok(t2 === 'mois dans les clous' || t2 === '—', 'sans retard : « ' + t2 + ' »');
  await o.ctx.close();
}

console.log(errs ? '\nÉCHEC : ' + errs + ' erreur(s)' : '\nTOUT VERT');
await browser.close();
process.exit(errs ? 1 : 0);
