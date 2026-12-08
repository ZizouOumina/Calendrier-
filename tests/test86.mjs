/* Lot 34, revu le 19 septembre 2026 — la preuve que les portes sont bien parties.

   Ce fichier eprouvait la CONVERSION : une porte franchie rendait un bloc Español aux
   projets, a partir de demain, jamais retroactivement. Les portes ont ete retirees le
   19 septembre (voir test83 pour la raison). Ce qui doit etre protege maintenant, c'est
   la propriete inverse et elle est plus importante : rien ne peut plus toucher a la
   grille par ce chemin -- y compris une conversion qui trainerait dans le stockage d'un
   ancien appareil. */
import { chromium } from 'playwright';
const URL = 'http://127.0.0.1:8199/host.html';
let errs = 0;
const ok = (c,m) => { if(c) console.log('  ok  '+m); else { errs++; console.log('  FAIL '+m); } };
const browser = await chromium.launch();

/* 21 jours avant le 12 octobre 2026, notes de cours du lundi au vendredi (le 9 et le 12,
   sans cours, ne comptent pas ; le programme partant du 19 septembre, treize jours comptent). « note » fixe le
   niveau : 3 partout ouvre les deux portes, 2 n'en ouvre aucune. */
function suivi(note){
  const out = {};
  const dec = (i,k) => { const d = new Date(i+'T00:00:00Z'); d.setUTCDate(d.getUTCDate()+k); return d.toISOString().slice(0,10); };
  for(let k = 20; k >= 0; k--){
    const j = dec('2026-10-12', -k), w = new Date(j+'T00:00:00Z').getUTCDay();
    if(w >= 1 && w <= 5 && j >= '2026-09-14') out[j] = note;
  }
  return out;
}
const SEED = (note, errores) => ({
  'batcave-cours-suivi': suivi(note),
  /* le critere objectif : erreurs pour 100 mots du dernier bilan tombant dans la fenetre */
  'batcave-revue': [{id:'rv1', date:'2026-10-11', marche:'', coince:'', ajust:'', espanol:{errores: errores, oral:6, drill:120}}],
  /* la porte 2 exige en plus un examen deja passe */
  'batcave-examens': {'Anatomía I':'2026-09-25'}
});

async function ouvrir(quand, seed){
  const ctx = await browser.newContext({viewport:{width:1440,height:900}, timezoneId:'Europe/Madrid', locale:'fr-FR'});
  await ctx.addInitScript(() => { window.claude = undefined; });
  if(seed) await ctx.addInitScript(x => { Object.keys(x).forEach(k => localStorage.setItem(k, JSON.stringify(x[k]))); }, seed);
  const page = await ctx.newPage();
  page.on('pageerror', e => { errs++; console.log('  PAGEERROR: ' + e.message); });
  await page.clock.install({ time: new Date(quand) });
  await page.goto(URL, {timeout:25000});
  await page.frameLocator('#f').locator('#dash-plan').waitFor({ state:'attached', timeout:20000 });
  const fr = page.frames().find(x => x.url().includes('batcave.html'));
  await fr.evaluate(() => { const r = document.getElementById('ritual-dismiss'); if(r) r.click(); });
  await page.waitForTimeout(400);
  return { ctx, page, fr };
}
const grille = (fr, iso) => fr.evaluate(i => window.__bcGrille(window.__bcCle(new Date(i+'T12:00:00').getDay()), i).map(b => b[0] + ' ' + b[1]), iso);
const allerEtudes = async (fr, page) => { await fr.evaluate(() => document.querySelector('.nav-btn[data-page="etudes"]').click()); await page.waitForTimeout(300); };


console.log('\n== 281) Aucun bouton de conversion, quelle que soit la note ==');
{
  const { ctx, fr, page } = await ouvrir('2026-10-12T12:00:00+02:00', SEED(3, 1.0));
  await allerEtudes(fr, page);
  const v = await fr.evaluate(() => ({
    convertir: document.querySelectorAll('#portes-etat [data-porte-convertir]').length,
    rendre: document.querySelectorAll('#portes-etat [data-porte-rendre]').length,
    portes: (window.__bcPortes('2026-10-12') || {}).portes.length,
    txt: (document.getElementById('portes-etat') || {}).innerText || ''
  }));
  ok(v.convertir === 0 && v.rendre === 0, 'aucun bouton de conversion ni de retour (' + v.convertir + ' / ' + v.rendre + ')');
  ok(v.portes === 0, 'et aucune porte dans le modèle (' + v.portes + ')');
  ok(/suivi tes cours|Aucun jour de cours noté/.test(v.txt), 'le panneau montre la mesure, pas un portillon');
  await ctx.close();
}

console.log('\n== 282) Une conversion qui traîne dans le stockage ne convertit plus rien ==');
{
  /* Le cas qui compte : un ancien appareil, ou une sauvegarde d'avant le 19 septembre,
     rapporte « c1 : converti depuis le 8 octobre ». La grille ne doit pas y obéir. */
  const { ctx, fr } = await ouvrir('2026-10-12T12:00:00+02:00',
    Object.assign(SEED(3, 1.0), {'batcave-portes': {p1:true, p2:true, c1:'2026-10-08', c2:'2026-10-08'}}));
  const g = await grille(fr, '2026-10-13');
  ok(!g.some(x => /20:30/.test(x)) && !g.some(x => /Muay Thai/.test(x)) && g.some(x => /19:10.*Temps libre/.test(x)),
     'le mardi soir est libre (plus de Muay Thai depuis le 1er octobre) : ' + (g.filter(x => /19:10/.test(x))[0] || '—'));
  ok(g.some(x => /14:00 Español · escribir/.test(x)),
     'et 14:00 reste de l\'espagnol (13:00 est « Lire » le mardi) : ' + (g.filter(x => /^14:00/.test(x))[0] || '—'));
  await ctx.close();
}

console.log('\n== 283) La note du jour se pose toujours, et se retire ==');
{
  /* La mesure survit aux portes : c'est tout l'intérêt de ne pas avoir supprimé la note. */
  const { ctx, fr, page } = await ouvrir('2026-10-13T21:00:00+02:00', SEED(2, 2.0));
  await allerEtudes(fr, page);
  const v = await fr.evaluate(() => {
    window.__bcNoterCours('2026-10-13', 3);
    const a = window.__bcNoterCours && JSON.parse((window.__bcLire || ((k) => localStorage.getItem(k)))('batcave-cours-suivi') || '{}')['2026-10-13'];
    window.__bcNoterCours('2026-10-13', null);
    const b = JSON.parse((window.__bcLire || ((k) => localStorage.getItem(k)))('batcave-cours-suivi') || '{}')['2026-10-13'];
    return { pose: a, retire: b };
  });
  ok(v.pose === 3, 'la note se pose (3)');
  ok(v.retire === undefined, 'et se retire');
  await ctx.close();
}

console.log('\n== 284) Le mode partiels n\'est pas touché par la suppression ==');
{
  /* 14 octobre : jour 1 au jeudi 15 -- un jour de partiels n'est sans cours que dans le
     programme. L'examen passe au vendredi 23, on lit le mardi 20. 21 octobre : jour 1 au mercredi 21 -- on lit le jeudi 22.
     31 octobre : jour 1 au dimanche 1er novembre -- l'examen passe au vendredi 6, on lit le jeudi 5. */
  /* 11 novembre : jour 1 au jeudi 12 -- les partiels du test passent apres lui (examen le vendredi 20).
     19 novembre : jour 1 au vendredi 20 -- l'examen passe au mercredi 25, on lit le mardi 24 (escribir a 14:00).
     26 novembre : jour 1 au samedi 28 (« une derniere fois ») -- le mardi 24 est desormais avant le programme (ni phase
     d'espagnol, ni jour sans cours) : l'examen passe au mercredi 2 decembre, on lit le mardi 1er (escribir a 14:00). */
  /* 30 novembre : jour 1 au mercredi 2 decembre -- le mardi 1er est avant le programme, le mardi 8 est ferie (sans cours de
     toute facon) : l'examen passe au mercredi 16, on lit le mardi 15 (escribir a 14:00, un mardi de cours ordinaire). */
  /* 8 décembre, 23:45 : l'espagnol s'arrête le mardi 8 -- la période d'après (« boutique », jusqu'au 1er janvier) ne garde qu'un
     renommage : le matinal du mercredi, « Anki matinal ». L'examen passe au jeudi 17, on lit le mercredi 16. */
  const { ctx, fr } = await ouvrir('2026-12-14T12:00:00+01:00',
    Object.assign(SEED(3, 1.2), {'batcave-examens': {'Anatomía I':'2026-12-17'}}));
  const p = await fr.evaluate(() => { const x = window.__bcPeriode('2026-12-16'); return x ? x.id : null; });
  ok(p === 'partiels', 'le mercredi 16 décembre est en mode partiels (' + p + ')');
  const g = await grille(fr, '2026-12-16');
  /* Garde-fou du 23 septembre : les partiels ne remplacent plus rien, donc ils n'effacent
     plus la phase Español en dessous -- ils lui empruntent ses renommages. Sans ca, une
     semaine d'examen en octobre rendait tous les blocs Español au dropshipping. */
  ok(g.some(x => /^05:30 Anki matinal/.test(x)), 'et 05:30 reste le matinal renommé de la période : les partiels ne l\'effacent pas (' + g.filter(x => /^05:30/.test(x)) + ')');
  ok(!g.some(x => /Cours$/.test(x)), 'le 16 décembre en partiels : pas de cours');
  await ctx.close();
}

await browser.close();
console.log(errs ? '\n' + errs + ' ÉCHEC(S)' : '\nTOUT VERT (test86)');
process.exit(errs ? 1 : 0);
