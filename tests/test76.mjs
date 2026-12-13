import { chromium } from 'playwright';
/* 11 novembre : la muscu commence le lundi 16 (MUSCU_DEBUT) -- les dates de novembre decalees de 14 jours, meme jour de la semaine. */
const b = await chromium.launch();
let err = 0;
const ok = (c,m)=>{ if(c) console.log('  ok  '+m); else { err++; console.log('  FAIL '+m); } };
async function jour(quand, local){
  const ctx = await b.newContext({viewport:{width:1440,height:1000}, timezoneId:'Europe/Madrid', locale:'fr-FR'});
  await ctx.addInitScript(()=>{window.claude=undefined;});
  if(local) await ctx.addInitScript(x => { Object.keys(x).forEach(k => localStorage.setItem(k, JSON.stringify(x[k]))); }, local);
  const page = await ctx.newPage();
  page.on('pageerror', e=>{err++; console.log('  PAGEERROR '+quand+' : '+e.message);});
  await page.clock.install({time:new Date(quand)});
  await page.goto('http://127.0.0.1:8199/host.html');
  await page.frameLocator('#f').locator('#dash-focus').waitFor({state:'attached',timeout:20000});
  const fr = page.frames().find(x=>x.url().includes('batcave.html'));
  await fr.evaluate(()=>{document.querySelectorAll('.overlay').forEach(o=>o.hidden=true);});
  await page.waitForTimeout(400);
  return {ctx, page, fr};
}
console.log('\n== tours : moitie deux semaines, puis complet ==');
/* Le programme ouvre le MERCREDI 23 septembre : la semaine de programme court du mercredi
   au mardi. S1 = 23-29 sept., S2 = 30 sept.-6 oct. (toutes deux a moitie des tours),
   S3 des le 7 oct. */
/* Les tractions ouvrent le Haut lourd du LUNDI : on ne compare que des lundis.
   Depuis le depart du mardi 22 : lundi 28 sept. ferme S1, lundi 5 oct. ferme S2 (toutes
   deux a moitie des tours), lundi 12 oct. est en S3, lundi 19 en S4. Le lundi 21 sept.,
   lui, est passe AVANT le programme et n'a plus de facteur du tout. */
/* 28 septembre au soir : jour 1 au mardi 29, semaine de reprise sans muscu. Le premier lundi
   de muscu est le 5 octobre, en S2 (moitie des tours) ; S3 des le lundi 12. */
/* 4 octobre : jour 1 au lundi 5 -- S1 et S2 (5 et 12) a moitie, S3 des le 19. */
/* 12 octobre : jour 1 au mardi 13 -- S1 (jeudi 15) et S2 (lundi 19) a moitie, S3 des le lundi 26
   (apres le changement d'heure du 25 : +01:00). */
/* 7 novembre : les 14 jours a la moitie partent de la premiere seance FAITE -- ici le lundi 2. */
/* 18 novembre : jour 1 au jeudi 19, la premiere seance (un Haut lourd) ce jour-la -- moitie des tours le 19 et le 26, tours
   complets des le jeudi 3 decembre, quatorze jours plus tard. */
/* 19 novembre : jour 1 au vendredi 20, sans salle -- la premiere seance est le samedi 21 (bas, charniere). Quatorze jours a
   moitie a partir d'elle, jusqu'au vendredi 4 decembre : les Haut lourd du 26 novembre et du 3 decembre sont a moitie, le
   jeudi 10 a tours complets. */
/* 24 novembre : jour 1 au mardi 24 (verrouille), la premiere seance ce jour-la (un Bas complet). Quatorze jours a moitie a
   partir d'elle, jusqu'au lundi 7 decembre : les Haut lourd du 26 novembre et du 3 decembre sont a moitie, le jeudi 10 a
   tours complets. */
/* 26 novembre : jour 1 au samedi 28 (« une derniere fois », verrouille), la premiere seance ce jour-la (bas, charniere). Quatorze jours a
   moitie a partir d'elle, jusqu'au vendredi 11 decembre : les Haut lourd du 3 et du 10 decembre sont a moitie, le jeudi 17 a
   tours complets. */
/* 30 novembre : jour 1 au mercredi 2 decembre (« décale. »), off en salle -- la premiere seance est le jeudi 3, le haut lourd
   (la seance de reference). Quatorze jours a moitie a partir d'elle, jusqu'au mercredi 16 : les Haut lourd du 3 et du 10
   sont a moitie, le jeudi 17 a tours complets. Une seance du samedi 28 (avant le programme) ne compterait plus : la
   premiere seance faite est cherchee a partir du depart. */
const PREMIERE = {'batcave-sport-log': [{id:'p0', date:'2026-12-03', type:'Haut lourd', exo:'Développé couché barre', series:[6,6], charge:40, unite:'reps'}]};
/* 8 décembre, 22:50 : le jeudi 10 est un repos daté (SEANCES_DATEES : sa première séance est le mercredi 9) -- le lundi 14, le Haut
   volume (les tractions en tête), est encore à moitié */
/* 13 décembre, 05:15 : la salle est en pause du 13 décembre au 20 janvier (ETUDE_INTENSIVE) -- le lundi 14 et le jeudi 17 sont
   off. Dans les quatorze jours : le lundi 7, le Haut volume, à moitié ; après : le jeudi 21 janvier, le premier Haut lourd après
   la pause, à tours complets. */
for (const [q, attendu, moitie] of [['2026-12-03T05:35:00+01:00',2,true],['2026-12-07T05:35:00+01:00',2,true],['2027-01-21T05:35:00+01:00',3,false]]) {   /* 15 octobre : le jeudi 15 est avant le jour 1. 19 octobre : jour 1 au mardi 20, semaines 1-2 du 19 octobre au 1er novembre. 21 octobre : la muscu commence le lundi 26, ses deux semaines a moitie vont jusqu'au 8 novembre */
  const d = q.slice(0, 10);
  const {ctx, fr} = await jour(q, PREMIERE);
  const t = await fr.evaluate(()=>{const c=document.getElementById('dash-sport'); return c?c.innerText.replace(/\s+/g,' '):'';});
  const m = t.match(/Tractions ([\d/]+)/);
  const n = m ? m[1].split('/').length : 0;
  ok(n===attendu && /tours × ½/.test(t)===moitie,
     d+' : tractions '+n+' tours (attendu '+attendu+')' + (/tours × ½/.test(t)?' · bandeau ½ présent':' · pas de bandeau, volume complet'));
  await ctx.close();
}
/* Depuis le 12 septembre, le DIMANCHE est le jour d'entretien. La pesee y tombe une semaine
   sur deux, la seance photo une semaine sur quatre, et les deux partent de la MEME ancre.
   Cette ancre etait au 13 septembre, une semaine avant le jour 1 : sa premiere photo serait
   tombee le 11 octobre, trois semaines apres le depart, et l'image du point de depart
   n'aurait jamais existe. Elle est au 20 septembre depuis sa decision du 19.
   La coupe de cheveux est le samedi (le coiffeur est ferme le dimanche), une semaine sur
   trois, ancree au 3 octobre — elle ne tombe donc sur aucun dimanche, et c'est ce que
   verifie la colonne « coupe ». Le 30 septembre au soir, il saute le coiffeur du mois
   (budget) : l'ancre passe au samedi 31 octobre. */
/* 21 octobre au soir : la pesee passe a CHAQUE dimanche (pesee-hebdo-v1) -- vraie tous les dimanches,
   comme le rasage ; les photos gardent leur cycle de quatre semaines sur l'ancre du 4 octobre. */
console.log('\n== habitudes : pesee chaque dimanche, photos un sur quatre, coupe le samedi ==');
for (const [d, jour_, pesee, coupe] of [
  ['2026-09-14','lundi 14',false,false],
  ['2026-09-13','dimanche 13 (avant l\'ancre)',true,false],
  ['2026-09-20','dimanche 20 (ancienne ancre, avant le jour 1)',true,false],
  ['2026-09-27','dimanche 27',true,false],
  ['2026-10-04','dimanche 4 oct (l\'ancre, premier dimanche du programme)',true,false],
  ['2026-10-11','dimanche 11 oct',true,false],
  ['2026-10-18','dimanche 18 oct',true,false],
  ['2026-10-25','dimanche 25 oct',true,false],
  ['2026-10-03','samedi 3 oct (coiffeur sauté ce mois-ci)',false,false],
  ['2026-10-31','samedi 31 oct',false,true],
  ['2026-09-15','mardi 15',false,false]]) {
  const {ctx, fr} = await jour(d+'T09:00:00+02:00');
  /* 16 novembre : la coupe est de la routine, sans case -- elle se lit dans les habitudes du jour, plus dans la liste à cocher */
  const h = await fr.evaluate((iso)=>{
    /* 17 novembre : les cases du jour se lisent dans « Ma journée » (la console du tableau de bord est retirée) */ window.__bcJournee.rendre(); const l=[...document.querySelectorAll('#mj-cases li label, #mj-routine li label')].map(x=>x.textContent);
    const tout = window.__bcHabitsDuJour(new Date(iso+'T12:00:00').getDay(), iso).map(x => x.label);
    return {pesee: l.some(t=>/Pesée/.test(t)), photos: l.some(t=>/Photos/.test(t)),
            cheveux: tout.some(t=>/Coupe de cheveux/.test(t)), n:l.length};
  }, d);
  /* une seance photo ne peut exister qu'un dimanche de pesee : l'inverse serait un bug
     d'ancrage. Le detail des dates de photo est verifie dans test90. */
  ok(h.pesee===pesee && (!h.photos || h.pesee) && h.cheveux===coupe,
     jour_+' : pesée '+h.pesee+' · photos '+h.photos+' · coupe '+h.cheveux+' ('+h.n+' habitudes)');
  await ctx.close();
}
/* Le jour 1 est le MERCREDI 23, et le mercredi EST off au sport : premierJourSport()
   avance donc au JEUDI 24, un haut volume. La seance de reference y mesure les maximums
   de tractions et de dips -- le meme haut du corps que la seance -- et ceux du bas
   attendent le premier bas complet, le mardi 29. Rien avant le 24, rien apres : le 23,
   jour 1, n'a PAS de seance de reference, et c'est ce que la ligne du 23 verifie. */
/* 26 septembre : le jour 1 passe au LUNDI 28, un jour de sport (haut volume) -- la seance de
   reference est le jour 1 lui-meme. Rien du 25 au 27, rien le 29. */
/* 28 septembre au soir : jour 1 au mardi 29, muscu le lundi 5 octobre -- c'est la seance de
   reference. Rien pendant la semaine de reprise, rien le mardi 6. */
/* 30 septembre au soir : jour 1 au jeudi 1er octobre, et la muscu commence le jour meme
   (street workout seul la premiere semaine) -- la seance de reference est le 1er. Rien
   avant, rien le samedi 3 (le bas complet ou se prennent les maximums du bas), rien le 5. */
/* 4 octobre : jour 1 au lundi 5, la seance de reference est le haut volume du 5. */
/* 12 octobre : jour 1 au mardi 13, la seance de reference est le bas complet du 13.
   14 octobre : jour 1 au jeudi 15, la seance de reference est le haut lourd du 15.
   15 octobre : jour 1 au vendredi 16 (off au sport), la seance de reference est celle du samedi 17.
   19 octobre : jour 1 au mardi 20, la seance de reference est le bas complet du 20. */
console.log('\n== seance de reference : la premiere seance de MUSCU du programme, jeudi 3 decembre ==');
/* 30 novembre : jour 1 au mercredi 2 decembre, off en salle (le JJB) -- la reference est le jeudi 3, le haut lourd. Rien
   avant (ni le samedi 28, ni le lundi 30, ni la veille), rien le jour 1, rien le vendredi 4 (off). Une seance faite le
   jeudi 3 : le samedi 5 n'est plus la reference. Rien de fait le 3 : la reference glisse au samedi 5 (le second bas). */
/* 7 novembre : la reference est la premiere seance FAITE. Une seance faite le lundi 2 : le mardi 3
   n'est plus la reference. Rien de fait le 2 : la reference glisse au mardi 3, et ainsi de suite. */
for (const [d, attendu, local] of [['2026-10-06',false],['2026-10-13',false],['2026-10-20',false],['2026-10-26',false],['2026-10-27',false],['2026-11-15',false],['2026-11-18',false],['2026-11-19',false],['2026-11-20',false],['2026-11-21',false],['2026-11-23',false],['2026-11-24',false],['2026-11-26',false],['2026-11-27',false],['2026-11-28',false],['2026-11-29',false],['2026-11-30',false],['2026-12-01',false],['2026-12-02',false],['2026-12-03',true],['2026-12-04',false],['2026-12-05',false,PREMIERE],['2026-12-05',true]]) {   /* 26 novembre : jour 1 au samedi 28 -- rien avant (ni le mardi 24, ni le jeudi 26, ni la veille) ; la reference est la seance du samedi 28 ; faite, le lundi 30 n'en est plus une ; pas faite, elle glisse au lundi 30 ; le dimanche 29, off, n'en porte pas */   /* 24 novembre : jour 1 au mardi 24 -- la reference est sa seance ; faite, le jeudi 26 n'en est plus une ; pas faite, elle glisse au jeudi 26 */   /* 19 novembre : jour 1 au vendredi 20, sans salle -- la reference est la seance du samedi 21 ; faite, le lundi 23 n'est plus la reference ; rien de fait le 21, elle glisse au lundi 23 */   /* 18 novembre : jour 1 au jeudi 19 -- la reference est le Haut lourd du 19 ; rien de fait ce jour-la, elle glisse au samedi 21 */   /* la reference passe au mardi 20, puis au lundi 26 (21 octobre : la muscu attend le plan sommeil), puis au lundi 2 novembre (31 octobre : jour 1 au dimanche 1er) */
  const {ctx, fr} = await jour(d+'T05:35:00+02:00', local);
  const p = await fr.evaluate(()=>document.getElementById('dash-plan').innerText);
  ok(/Séance de référence/.test(p)===attendu, d+(local ? ' (séance faite le 3)' : '')+' : séance de référence dans le plan = '+/Séance de référence/.test(p));
  await ctx.close();
}
await b.close();
console.log(err? '\n'+err+' ECHEC(S)' : '\nTOUT VERT');
process.exit(err?1:0);
