/* Les ponderations relevees dans les onze guias docentes 2026-27.
   Ce fichier existe pour une seule raison : une ponderation fausse ici enverrait
   travailler au mauvais endroit pendant six mois, et rien dans l'application ne
   le signalerait. Il verrouille donc les chiffres, pas seulement l'affichage. */
import { chromium } from 'playwright';
const b = await chromium.launch();
let err = 0;
const ok = (c, m) => { if(c) console.log('  ok  ' + m); else { err++; console.log('  FAIL ' + m); } };

async function jour(quand){
  const ctx = await b.newContext({viewport:{width:1440,height:1000}, timezoneId:'Europe/Madrid', locale:'fr-FR'});
  await ctx.addInitScript(() => { window.claude = undefined; });
  const page = await ctx.newPage();
  page.on('pageerror', e => { err++; console.log('  PAGEERROR ' + quand + ' : ' + e.message); });
  await page.clock.install({ time: new Date(quand) });
  await page.goto('http://127.0.0.1:8199/host.html');
  await page.frameLocator('#f').locator('#dash-focus').waitFor({state:'attached', timeout:20000});
  const fr = page.frames().find(x => x.url().includes('batcave.html'));
  await fr.evaluate(() => { document.querySelectorAll('.overlay').forEach(o => o.hidden = true);
                            document.querySelector('.nav-btn[data-page="etudes"]').click(); });
  await page.waitForTimeout(500);
  /* Le panneau des pondérations est un panneau de RÉFÉRENCE : il est plié par défaut
     depuis le désencombrement du 19 septembre. innerText d'un contenu caché rend la chaîne
     vide, pas le texte — donc on l'ouvre, comme le ferait quelqu'un qui vient le lire. */
  await fr.evaluate(() => { const b = document.getElementById('eval-toggle');
                            if(b && document.getElementById('eval-fold').hidden) b.click(); });
  await page.waitForTimeout(250);
  return { ctx, page, fr };
}

console.log('\n== 320) Chaque matière totalise exactement 100 % ==');
{
  const { ctx, fr } = await jour('2026-09-14T09:00:00+02:00');
  const d = await fr.evaluate(() => window.__bcEvalMatieres.map(m => ({
    court: m.court, sem: m.sem, ects: m.ects, total: m.eval.reduce((a, e) => a + e[1], 0)
  })));
  ok(d.length === 11, '11 matières relevées (' + d.length + ')');
  const faux = d.filter(x => x.total !== 100);
  ok(faux.length === 0, 'aucune pondération fausse' + (faux.length ? ' — ' + faux.map(x => x.court + ':' + x.total).join(', ') : ''));
  const s1 = d.filter(x => x.sem === 1), s2 = d.filter(x => x.sem === 2);
  /* Son emploi du temps place Idioma moderno au S2, pas au S1 : l'annee n'est donc PAS
     equilibree a 30/30 mais a 24/36. La guia d'Idioma dit « Semester 3 » et porte un
     calendrier de premier semestre -- elle se contredit ; l'emploi du temps fait foi. */
  ok(s1.length === 5 && s1.reduce((a, x) => a + x.ects, 0) === 24, 'S1 : 5 matières, 24 ECTS');
  ok(s2.length === 6 && s2.reduce((a, x) => a + x.ects, 0) === 36, 'S2 : 6 matières, 36 ECTS');
  ok(d.filter(x => x.court === 'Idioma moderno')[0].sem === 2, 'Idioma moderno est au semestre 2');
  /* Les noms doivent exister dans la liste des matieres de l'application, sinon le
     panneau parle d'une matiere que les examens et le minuteur ne connaissent pas. */
  const inconnues = await fr.evaluate(() => {
    const noms = window.__bcEvalMatieres.map(m => m.court);
    const connues = [...document.querySelectorAll('#examens-liste .ecell b')].map(x => x.textContent);
    return noms.filter(n => connues.indexOf(n) < 0);
  });
  ok(inconnues.length === 0, 'chaque matière du panneau existe dans les échéances d\'examens' + (inconnues.length ? ' — manque ' + inconnues.join(', ') : ''));
  await ctx.close();
}

console.log('\n== 321) Le semestre en cours est déplié, l\'autre est plié ==');
{
  const { ctx, fr } = await jour('2026-09-14T09:00:00+02:00');
  const t = await fr.evaluate(() => document.getElementById('matieres-eval-corps').innerText);
  ok(/Semestre 1 — en cours/.test(t), 'le 14 septembre : « Semestre 1 — en cours »');
  const plie = await fr.evaluate(() => { const c = document.getElementById('eval-autre-corps'); return c ? c.hidden : null; });
  ok(plie === true, 'le semestre 2 est replié');
  ok(/Anatomía I/.test(t) && /Epidemiología/.test(t) && !/Idioma moderno/.test(t), 'les matières du S1 sont visibles, Idioma n\'en fait pas partie');
  const ouvre = await fr.evaluate(() => { const b = document.getElementById('eval-s-autre'); if(!b) return null; b.click(); return document.getElementById('eval-autre-corps').hidden; });
  ok(ouvre === false, 'le bouton déplie le semestre 2');
  await ctx.close();
}

console.log('\n== 322) Au semestre 2, c\'est l\'inverse ==');
{
  const { ctx, fr } = await jour('2027-02-15T09:00:00+02:00');
  const t = await fr.evaluate(() => document.getElementById('matieres-eval-corps').innerText);
  ok(/Semestre 2 — en cours/.test(t), 'le 15 février : « Semestre 2 — en cours »');
  ok(/Bioquímica/.test(t) && /Psicología/.test(t) && /Idioma moderno/.test(t), 'les matières du S2 sont visibles, Idioma comprise');
  await ctx.close();
}

console.log('\n== 323) Les trois avertissements qui décident d\'une année ==');
{
  const { ctx, fr } = await jour('2026-09-14T09:00:00+02:00');
  const t = await fr.evaluate(() => { const b = document.getElementById('eval-s-autre'); if(b) b.click();
                                      return document.getElementById('matieres-eval-corps').innerText; });
  ok(/70 % de présence minimum/.test(t) && /ils ne sont pas corrigés/.test(t), 'Idioma : 70 % de présence, sinon NP');
  ok(/5\/10 à l.\u2019?écrit ET 5\/10 à l.?\u2019?oral/.test(t.replace(/\u2019/g, "'")) || /5\/10 à l'écrit ET 5\/10 à l'oral/.test(t.replace(/\u2019/g, "'")), 'Idioma : les deux seuils séparés');
  ok(/45 % se jouent sur le cuaderno/.test(t), 'Clínica : 45 % sur les TP, pas sur l\'examen');
  ok(/CHAQUE système d'évaluation, séparément/.test(t.replace(/\u2019/g, "'")), 'Psicología : pas de compensation entre systèmes');
  ok(/ISBN 9780521755900/.test(t), 'le livre obligatoire d\'Idioma est nommé');
  ok(/7 janvier/.test(t) && /2ᵉ semaine de décembre/.test(t), 'les dates connues d\'Idioma sont là');
  const g = await fr.evaluate(() => document.getElementById('matieres-eval-panel').innerText);
  /* 11 decembre, « mes camarades me disent 50% » : les plans de trabajo relus (la Normativa General n'a aucun article
     sur la presence). L'ancienne phrase « 70 % ... et 90 % pour les seances obligatoires » etait fausse : 50 % des
     seances en Anatomía I (theorie, sur place), Biología et Epidemiología ; les TP a part ; etre malade ne justifie rien. */
  const g2 = g.replace(/\u2019/g, "'");
  ok(/au moins 50 % des séances en Anatomía I/.test(g2) && /en Biología et en Epidemiología/.test(g2) && /l'examen d'ordinaria n'est pas corrigé/.test(g2), 'la présence : 50 % des séances (Anatomía I, Biología, Epidemiología), sinon l\'examen d\'ordinaria n\'est pas corrigé');
  ok(/les 3 en Anatomía, justifié ou non ; 5 sur 6 en Biología/.test(g2) && /Être malade n'est pas un justificatif/.test(g2) && /sous 15 jours/.test(g2), 'les TP (3 sur 3, 5 sur 6) et ce qui justifie une absence');
  ok(!/70 % de présence à justifier/.test(g2) && !/90 % pour les séances/.test(g2), 'l\'ancienne règle « 70 % / 90 % » n\'est plus écrite');
  /* 11 decembre, « tu es sur a 100% » : le plan d'Anatomía dit que ce 50 % vient du Reglamento de evaluacion, pour tous les
     cursus presentiels (« facultara al profesorado a calificar la asignatura como suspensa en la convocatoria ordinaria ») :
     Antropología et Documentación y sont donc soumises aussi, meme si leurs documents ne l'ecrivent pas. */
  ok(/Antropología et Documentación ne l'écrivent pas/.test(g2) && /règlement d'évaluation de l'université, qui vaut pour tous les cours présentiels/.test(g2) && /le prof a le droit de te mettre échoué en ordinaria/.test(g2), 'Antropología et Documentación : le 50 % du règlement vaut aussi pour elles');
  ok(!/Antropología ne fixe pas de minimum/.test(g2), 'l\'ancienne phrase « Antropología ne fixe pas de minimum » n\'est plus écrite');
  ok(/Campus Virtual/.test(g), 'le renvoi au Campus Virtual est écrit');
  await ctx.close();
}

console.log('\n== 324) La part hors examen est calculée, pas devinée ==');
{
  const { ctx, fr } = await jour('2026-09-14T09:00:00+02:00');
  const note = await fr.evaluate(() => document.getElementById('matieres-eval-note').textContent);
  /* S1 sans Idioma : Anatomía I 30x6 + Biología 50x6 + Epidemiología 50x6
     + Antropología 50x3 + Documentación 50x3 = 1080, / 24 ECTS = 45 %.
     L'examen ORAL d'Idioma compte comme un examen -- c'est un « Knowledge Test »
     dans la guia, pas du controle continu -- et ce test a attrape la confusion
     quand la couleur et le drapeau « examen » etaient le meme champ. */
  ok(/45 % de ta note/.test(note), 'S1 : 45 % hors examen (' + note + ')');
  await ctx.close();
}

await b.close();
console.log(err ? '\n' + err + ' ÉCHEC(S)' : '\nTOUT VERT');
process.exit(err ? 1 : 0);
