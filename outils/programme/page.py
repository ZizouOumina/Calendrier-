# -*- coding: utf-8 -*-
"""Page « Programme des examens » : la grille de PROGRAMME_EXAMENS, minute par minute.
python3 outils/programme/page.py <programme.js> <sortie.html>"""
import json, sys
src = open(sys.argv[1], encoding='utf-8').read()
P = json.loads(src[src.index('{'):src.rindex(';')])
X = {  # consignes courtes des blocs que la Batcave remplit elle-même
 'Douche + préparation': "Fenêtres ouvertes 10 min. Douche, habillé avec les vêtements posés hier soir.",
 'Petit-déjeuner + Coran (1 page)': "Le riz du soir au rice cooker (125 g crus), puis le shake. Une page de Coran.",
 'Déjeuner': "La boîte du jour : pâtes 125 g, poulet 100 g, brocoli, 20 ml d'huile d'olive crue, sel et épices.",
 'Brossage de dents': "2 min avec le fluor, puis au lit.",
 'Coucher': "Au lit. Si tu ne dors pas au bout de 20 min, lève-toi, lis 10 min sous une lumière faible, et reviens.",
 'Trajet retour': "Retour tranquille, sans réviser.",
}
# dès le 26 décembre : la douche reprend le Skinoren, le vendredi reprend la mosquée (lever 05:30, au lit à 22:00 dès le lundi 28)
X26 = {
 'Douche + préparation': "Fenêtres ouvertes 10 min. Le visage au nettoyant, le corps au gel doux, le shampoing. Sèche en tamponnant, puis le "
   "Skinoren en couche fine, visage et dos ; les mains lavées après. Crème solaire sur le visage avant de sortir au soleil. Ça gonfle : tu "
   "arrêtes tout et tu fais examiner.",
 'Trajet mosquée': "Avant de fermer : clés, portefeuille, téléphone.",
 "Jumu'ah (khutba + prière ~14h)": "La khutba, puis la prière vers 14 h.",
}
# dès le jeudi 31 décembre (« Mets le Benzac ») : le dos au Benzac Wash sous la douche, le Skinoren sur le visage seulement
X30 = {
 'Douche + préparation': "Fenêtres ouvertes 10 min. Le visage au nettoyant, le corps au gel doux, le shampoing, puis le dos et les épaules au Benzac "
   "Wash : peau mouillée, sans frotter, 1 à 5 minutes, et tu rinces bien. Sèche en tamponnant, le dos avec une serviette blanche (il décolore le "
   "linge). Puis le Skinoren en couche fine, sur le visage seulement ; les mains lavées après. Crème solaire sur le visage avant de sortir au "
   "soleil. Ça gonfle : tu arrêtes tout et tu fais examiner.",
}
for iso_, j_ in P.items():
    if iso_ >= '2026-12-26':
        for b in j_:
            x_ = X30 if iso_ >= '2026-12-31' and b[1] in X30 else X26
            if len(b) == 2 and b[1] in x_: b.append(x_[b[1]])
REGLAGES = ("Une seule fois : 1. Importe les 3 fichiers « -tri » avec « Mettre à jour ». 2. Suspends les detalle : cherche "
            "tag:detalle -is:suspended, puis Cmd+A et Cmd+J. 3. Options : 200 nouvelles par jour, 9999 révisions, les nouvelles "
            "après les révisions. 4. Paquet filtré : deck:Dentaire::01* tag:esencial (tag:tema-1.* OR tag:tema-2.* OR tag:tema-3.*), "
            "limite 300, ordre d'ajout, « replanifier » coché.")
for j in P.values():
    for b in j:
        if b[1] == 'Anki · réglages': b[2] = REGLAGES
def typo(t):
    for a, b in (('« ', '«\u00a0'), (' »', '\u00a0»'), (' :', '\u00a0:'), (' ;', '\u00a0;'), (' ?', '\u00a0?'), (' !', '\u00a0!')): t = t.replace(a, b)
    return t
data = typo(json.dumps(P, ensure_ascii=False, separators=(',', ':'))).replace('<', '\\u003c')
extra = typo(json.dumps(X, ensure_ascii=False, separators=(',', ':'))).replace('<', '\\u003c')
html = r'''<title>Programme des examens</title>
<meta name="claude:search" content="Un emploi du temps minute par minute, du 21 décembre au 20 janvier : révisions, séances de sport, repas et sommeil, avec la consigne de chaque bloc. En haut, le bloc en cours, le temps qui reste et le bloc suivant ; dessous, la journée entière, et une rangée de jours pour passer d'un jour à l'autre. Chaque bloc de révision ouvre directement la page qu'il demande (images, QCM, tableaux, questions écrites, exercices). Sobre : fond blanc, une couleur par matière, comme un planning de révisions.">
<meta name="claude:viewport-fit-sides" content="cover">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap" rel="stylesheet">
<style>
:root{color-scheme:light dark;--bg:light-dark(#fff,#0d1416);--ink:light-dark(#14161a,#e8eef0);--mute:light-dark(#5b6670,#9aa8ae);--line:light-dark(#e3e7ea,#22302f);--soft:light-dark(#f3f6f6,#142022);--acc:light-dark(#0b5d63,#5ec7cc);--on:light-dark(#fff,#06282b);
--anat:light-dark(#b4232c,#ff8088);--epi:light-dark(#1d4ed8,#86a8ff);--bio:light-dark(#15803d,#62d690);--doc:light-dark(#7e22ce,#c9a2ff);--antro:light-dark(#b45309,#ffb766);--exam:light-dark(#14161a,#e8eef0)}
:root[data-theme=light]{color-scheme:light}:root[data-theme=dark]{color-scheme:dark}
*{box-sizing:border-box;min-width:0}
body{margin:0;background:var(--bg);color:var(--ink);font:16px/1.55 Inter,system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;overflow-x:clip}
.w{max-width:880px;margin:0 auto;padding-block:22px 56px;padding-left:max(5vw,16px,env(safe-area-inset-left,0px));padding-right:max(5vw,16px,env(safe-area-inset-right,0px))}
h1{font-size:clamp(32px,6.5vw,46px);line-height:1.05;margin:0;letter-spacing:-.02em;font-weight:800}
.sub{color:var(--mute);margin:8px 0 18px}
.now{background:var(--acc);color:var(--on);border-radius:18px;padding:22px 22px 20px}
.now .k{font-size:14px;opacity:.85;font-weight:600}
.now .t{font-size:clamp(26px,5.5vw,38px);line-height:1.1;font-weight:800;margin:6px 0 4px;letter-spacing:-.01em}
.now .h{font-size:16px;font-weight:600;opacity:.9}
.now .c{font-size:17px;margin:12px 0 0;line-height:1.5}
.bar{height:6px;border-radius:6px;background:color-mix(in srgb,var(--on) 25%,transparent);margin-top:14px;overflow:hidden}
.bar i{display:block;height:100%;background:var(--on);border-radius:6px}
.go{display:flex;flex-wrap:wrap;gap:8px;margin:12px 0 0}
.go a{display:inline-flex;align-items:center;min-height:44px;padding:6px 14px;border-radius:12px;border:1px solid var(--line);color:var(--acc);font-size:15px;font-weight:600;text-decoration:none}
.go a:focus-visible{outline:3px solid var(--acc);outline-offset:2px}
.now .go a{color:var(--acc);background:var(--on);border-color:transparent}
.now .go a:focus-visible{outline-color:var(--on)}
.pages{display:flex;flex-wrap:wrap;align-items:center;gap:8px 12px;margin:14px 0 2px;font-size:14px;color:var(--mute)}
.pages .go{margin:0}
.next{margin-top:14px;padding-top:12px;border-top:1px solid color-mix(in srgb,var(--on) 25%,transparent);font-size:15px}
.exams{display:flex;flex-wrap:wrap;gap:8px 16px;margin:18px 0 6px;font-size:14px;color:var(--mute)}
.exams b{color:var(--ink);font-weight:600}
.days{display:flex;gap:8px;overflow-x:auto;scroll-snap-type:x mandatory;padding:14px 2px 10px;margin:0 -2px}
.days button{flex:none;scroll-snap-align:start;min-height:44px;padding:6px 12px;border-radius:12px;border:1px solid var(--line);background:var(--bg);color:var(--ink);font:500 14px/1.2 inherit;cursor:pointer;text-align:center}
.days button small{display:block;font-size:13px;color:var(--mute);font-weight:500}
.days button.ex{border-color:var(--ink)}
.days button[aria-pressed=true]{background:var(--ink);color:var(--bg);border-color:var(--ink)}
.days button[aria-pressed=true] small{color:var(--bg);opacity:.8}
.days button:focus-visible,.nav button:focus-visible{outline:3px solid var(--acc);outline-offset:2px}
.nav{display:flex;align-items:center;justify-content:space-between;gap:10px;margin:8px 0 6px}
.nav h2{font-size:22px;margin:0;font-weight:700}
.nav button{min-width:44px;min-height:44px;border-radius:12px;border:1px solid var(--line);background:var(--bg);color:var(--ink);font-size:18px;cursor:pointer}
.obj{color:var(--mute);margin:0 0 10px;font-size:15px}
ol{list-style:none;margin:0;padding:0}
li{display:grid;grid-template-columns:5.6em minmax(0,1fr);gap:4px 14px;padding:12px 0;border-top:1px solid var(--line)}
li .hh{font-weight:600;font-variant-numeric:tabular-nums;font-size:15px}
li .hh small{display:block;color:var(--mute);font-weight:500;font-size:13px}
li .l{font-weight:650;display:flex;align-items:baseline;gap:8px}
li .l i{flex:none;width:10px;height:10px;border-radius:50%;background:var(--m,transparent);transform:translateY(-1px)}
li .c{grid-column:2;color:var(--mute);font-size:15px;line-height:1.5}
li.passe{opacity:.45}
li.ici{background:var(--soft);border-radius:12px;border-top-color:transparent;padding-inline:10px;margin-inline:-10px}
li.ici .l::after{content:"maintenant";font-size:13px;font-weight:600;color:var(--on);background:var(--acc);border-radius:6px;padding:1px 7px;margin-left:auto}
.m-anat{--m:var(--anat)}.m-epi{--m:var(--epi)}.m-bio{--m:var(--bio)}.m-doc{--m:var(--doc)}.m-antro{--m:var(--antro)}.m-exam{--m:var(--exam)}
h3{font-size:20px;margin:34px 0 8px}
.rules{margin:0;padding-left:1.1em}.rules li{display:list-item;border:0;padding:4px 0}
</style>
<div class="w">
<h1>Programme des examens</h1>
<p class="sub">Du lundi 21 décembre au mercredi 20 janvier, minute par minute. La page suit l'heure : en haut, ce que tu fais maintenant.</p>
<section class="now" id="now" aria-live="polite"><div class="k">Maintenant</div><div class="t">Chargement…</div></section>
<div class="exams" id="exams"></div>
<div class="pages"><span>Tes pages</span><div class="go" id="pages"></div></div>
<div class="days" id="days" role="toolbar" aria-label="Jours"></div>
<div class="nav"><button id="prev" aria-label="Jour précédent">‹</button><h2 id="titre"></h2><button id="suiv" aria-label="Jour suivant">›</button></div>
<p class="obj" id="obj"></p>
<ol id="liste"></ol>
<h3>Les règles</h3>
<ul class="rules">
<li>Chaque bloc : but et heure de fin sur ta feuille, téléphone dans une autre pièce. 45 min, 5 min debout, puis le reste du bloc.</li>
<li>Comprendre d'abord : une seule lecture, une partie à la fois, puis tu caches et tu redis l'idée avec tes mots. Par cœur, une seule chose par cours : elle est écrite dans son bloc. Le reste s'apprend en corrigeant tes QCM.</li>
<li>Un cours, un bloc : c'est l'heure écrite qui décide. À cette heure-là, tu fermes la fiche, finie ou pas, et tu fais tes 10 QCM.</li>
<li>Fiches d'Epi et de Bio : au premier passage, tu sautes les lignes grises « detalle ». Les QCM ramènent les plus utiles.</li>
<li>L'ordre : l'Anat finie vendredi 1er à 18:50, l'Epi 1 à 21 de vendredi 18:55 à lundi 11:05, la Bio 1 à 7 de lundi 12:15 à mardi 18:20. Mercredi 6, que de l'Anat. La Bio 8 à 14 après l'examen d'Anat, de jeudi 7 à 18:05 à vendredi 8 à 16:15. Tu vas plus vite ? Tu prends le cours d'après.</li>
<li>En retard ? Tu gardes l'ordre : le cours qui manque va dans le bloc « ce qui manque, sinon QCM » du jour, sinon il ouvre le lendemain. L'Epi d'abord, puis la Bio. Les blocs d'Anat ne sautent jamais. Mercredi 6 à 10:00, ce qui reste passe après l'examen d'Anat.</li>
<li>Revoir un cours d'Anat : ses tableaux de tête, puis ses QCM. Tu ne relis pas le cours.</li>
<li>La Doc et l'Antro commencent le 13 janvier au soir, après l'examen de Bio : avant, seulement l'Anat, l'Epi et la Bio.</li>
<li>En avance : tu continues la liste de la matière.</li>
<li>Les cartes : que l'Anat jusqu'au 7 janvier, celles qui sont dues, rien de nouveau. En Epi et en Bio, les QCM les remplacent.</li>
<li>Lever à 09:30 vendredi 1er, puis 30 min plus tôt chaque jour : 09:00 samedi, 08:30 dimanche, jusqu'à 06:30 jeudi 7 (examen d'Anat) et 05:30 dès le samedi 9. Levé plus tard ? Tu commences quand même par le premier bloc, et tu suis l'ordre. Écrans éteints une demi-heure avant le lit. Sieste : 20 min au plus, avant 15:00.</li>
<li>L'EMOM commence samedi 2, en fin de matinée jusqu'au mercredi 6, puis à 07:30 dès le samedi 9, sauf le vendredi et les matins d'examen. La salle à 18:00 dès le samedi 2 janvier, sauf le vendredi, la veille d'un examen et quand elle est fermée. Séance ratée : elle ne se rattrape pas.</li>
<li>Un shake jeudi 31, puis deux par jour, chacun en deux moitiés, jamais avec un repas.</li>
<li>QCM à −1/3 : si tu peux éliminer une réponse, réponds ; sinon laisse vide.</li>
</ul>
</div>
<script type="application/json" id="data">''' + data + r'''</script>
<script type="application/json" id="extra">''' + extra + r'''</script>
<script>
{
const P = JSON.parse(document.getElementById('data').textContent);
const X = JSON.parse(document.getElementById('extra').textContent);
const JOURS = Object.keys(P).sort();
const J = ['dim.','lun.','mar.','mer.','jeu.','ven.','sam.'], JL = ['dimanche','lundi','mardi','mercredi','jeudi','vendredi','samedi'];
const M = ['janv.','févr.','mars','avr.','mai','juin','juil.','août','sept.','oct.','nov.','déc.'], ML = ['janvier','février','mars','avril','mai','juin','juillet','août','septembre','octobre','novembre','décembre'];
const EX = [['2027-01-07','13:30','Anatomía'],['2027-01-11','08:30','Epidemiología'],['2027-01-13','13:30','Biología'],['2027-01-18','08:30','Documentación'],['2027-01-20','08:30','Antropología']];
const iso = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
const dt = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
const mn = h => { const [a, b] = h.split(':').map(Number); return a * 60 + b; };
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const PAGES = [['Images d\'Anat', /Images d'Anat/, 'https://claude.ai/artifact/Bz6siCG6usUVbVeTZ4VGfT'], ['QCM', /page QCM|\d QCM/i, 'https://claude.ai/artifact/4vcH7aPNbP5bzGHQwibx6S'], ['Anat en tableaux', /Anat en tableaux/, 'https://claude.ai/artifact/S7zBvxqHP971V8oQm8Uakt'], ['Questions de physio', /Questions de physio/, 'https://claude.ai/artifact/PVkkNLSEsPmaes22gnZLf3'], ['Exercices corrigés', /Exercices corrigés/, 'https://claude.ai/artifact/QQednc7aYtvAsjSDCBsbGS'], ['Questions ouvertes', /«\s?Questions ouvertes/, 'https://claude.ai/artifact/4XgYwTPTpfrU2ME1MBecUb']];
const nom = l => String(l).replace(/^B\d+ · /, '');
const lien = (p, i, l, t) => '<a href="' + p[2] + (/^(Exercices|Questions ouvertes)/.test(p[0]) && /onglet (Epi|Bio|Doc|Antro)/.test(t || '') ? '#' + RegExp.$1.toLowerCase() : '') + '" target="_blank" rel="noopener">' + esc(p[0]) + '</a>';
const liens = t => { const l = PAGES.filter(p => p[1].test(t || '')); return l.length ? '<div class="go">' + l.map((p, i) => lien(p, i, l, t)).join('') + '</div>' : ''; };
const mat = l => /Examen/.test(l) ? 'exam' : /Anat|Revoir|Consolidation|QCM 1\.1/.test(l) ? 'anat' : /\bEpi\b/.test(l) ? 'epi' : /\bBio\b/.test(l) ? 'bio' : /\bDoc\b/.test(l) ? 'doc' : /Antro/.test(l) ? 'antro' : /^Examen/.test(l) ? 'exam' : '';
const blocs = j => { const b = P[j] || []; const n = P[JOURS[JOURS.indexOf(j) + 1]];
  return b.map((x, i) => ({h: x[0], l: x[1], c: x[2] || X[x[1]] || '', fin: i + 1 < b.length ? b[i + 1][0] : (n ? n[0][0] : null), demain: i + 1 >= b.length})); };
/* la journée vécue : du lever jusqu'au coucher, même passé minuit (la fin de la nuit est écrite en tête du jour suivant) */
const rangLever = b => Math.max(0, b.findIndex(x => /^Lever/.test(x.l)));
const dates = j => blocs(j).map((x, i) => ({...x, j, i}));
const vecue = j => { const b = dates(j), n = JOURS[JOURS.indexOf(j) + 1], t = n ? dates(n) : []; return b.slice(rangLever(b)).concat(t.slice(0, rangLever(t))); };
const jourVecu = c => c.i < rangLever(c.b) && JOURS.indexOf(c.j) > 0 ? JOURS[JOURS.indexOf(c.j) - 1] : c.j;
const examDe = j => EX.find(e => e[0] === j);
function courant(){
  const d = new Date(), t = d.getHours() * 60 + d.getMinutes(), auj = iso(d);
  if(P[auj]){ const b = blocs(auj); let k = -1; b.forEach((x, i) => { if(mn(x.h) <= t) k = i; }); if(k >= 0) return {j: auj, i: k, b, t}; }
  const y = new Date(d); y.setDate(y.getDate() - 1); const yj = iso(y);
  if(P[yj] && (P[auj] || t < 360)){ const b = blocs(yj); return {j: yj, i: b.length - 1, b, t: t + 1440}; }
  return null;
}
let sel = null;
function rendNow(cur){
  const el = document.getElementById('now');
  if(!cur){ const avant = iso(new Date()) < JOURS[0];
    el.innerHTML = '<div class="k">Maintenant</div><div class="t">' + (avant ? 'Le programme commence le 21 décembre' : 'Les examens sont finis') + '</div>'; return; }
  const x = cur.b[cur.i], deb = mn(x.h);
  let fin = x.fin ? mn(x.fin) + (x.demain ? 1440 : 0) : null;
  const reste = fin !== null ? Math.max(0, fin - cur.t) : null, tot = fin !== null ? fin - deb : null;
  const nxt = cur.b[cur.i + 1] || (blocs(JOURS[JOURS.indexOf(cur.j) + 1])[0]);
  const dort = x.l === 'Coucher';
  const dur = m => m >= 60 ? Math.floor(m / 60) + ' h ' + String(m % 60).padStart(2, '0') : m + ' min';
  el.innerHTML = '<div class="k">Maintenant' + (reste !== null ? ' · encore ' + dur(reste) : '') + '</div>'
    + '<div class="t">' + esc(dort ? 'Dors' : nom(x.l)) + '</div>'
    + '<div class="h">' + esc(x.h) + (x.fin ? ' → ' + esc(x.fin) : '') + '</div>'
    + (x.c ? '<p class="c">' + esc(x.c) + '</p>' : '') + liens(x.c)
    + (tot ? '<div class="bar"><i style="width:' + Math.min(100, Math.round(100 * (cur.t - deb) / tot)) + '%"></i></div>' : '')
    + (nxt ? '<div class="next">Ensuite, à ' + esc(nxt.h) + '\u00a0: <b>' + esc(nom(nxt.l)) + '</b></div>' : '');
}
function rendExams(){
  const auj = dt(iso(new Date()));
  document.getElementById('exams').innerHTML = EX.map(e => { const n = Math.round((dt(e[0]) - auj) / 864e5);
    const d = dt(e[0]); return '<span><b>' + e[2] + '</b> ' + J[d.getDay()] + ' ' + d.getDate() + ' à ' + e[1] + (n > 0 ? ' · J−' + n : n === 0 ? " · aujourd'hui" : ' · fait') + '</span>'; }).join('');
}
function rendJours(){
  const auj = iso(new Date());
  document.getElementById('days').innerHTML = JOURS.map(j => { const d = dt(j);
    return '<button type="button" data-j="' + j + '" aria-pressed="' + (j === sel) + '"' + (examDe(j) ? ' class="ex"' : '') + '>' + J[d.getDay()] + ' ' + d.getDate()
      + '<small>' + (j === auj ? "aujourd'hui" : examDe(j) ? 'examen' : M[d.getMonth()]) + '</small></button>'; }).join('');
  const r = document.getElementById('days'), b = r.querySelector('[aria-pressed=true]'); if(b) r.scrollLeft = b.offsetLeft - r.offsetLeft - (r.clientWidth - b.offsetWidth) / 2;
}
function rendJour(cur){
  const d = dt(sel), b = vecue(sel);
  document.getElementById('titre').textContent = JL[d.getDay()][0].toUpperCase() + JL[d.getDay()].slice(1) + ' ' + (d.getDate() === 1 ? '1er' : d.getDate()) + ' ' + ML[d.getMonth()];
  const etudes = [...new Set(b.filter(x => /^B\d+ · /.test(x.l)).map(x => nom(x.l).replace(/ :/g, '\u00a0:')))];
  const ex = examDe(sel);
  document.getElementById('obj').textContent = (ex ? 'Examen ' + (/^[AE]/.test(ex[2]) ? "d'" : 'de ') + ex[2] + ' à ' + ex[1] + '. ' : '') + (etudes.length ? 'Au programme\u00a0: ' + etudes.join(' · ') : '');
  const auj = iso(new Date());
  document.getElementById('liste').innerHTML = b.map((x, i) => {
    const ici = cur && cur.j === x.j && cur.i === x.i, passe = cur ? x.j < cur.j || (x.j === cur.j && x.i < cur.i) : x.j < auj;
    const m = mat(x.l);
    return '<li class="' + (ici ? 'ici' : passe ? 'passe' : '') + '"><div class="hh">' + esc(x.h) + (x.fin && i + 1 < b.length ? '<small>→ ' + esc(x.fin) + '</small>' : '') + '</div>'
      + '<div class="l' + (m ? ' m-' + m : '') + '"><i></i>' + esc(nom(x.l)) + '</div>' + (x.c ? '<div class="c">' + esc(x.c) + liens(x.c) + '</div>' : '') + '</li>'; }).join('');
}
function tout(){
  const cur = courant();
  if(!sel){ const auj = iso(new Date()); sel = P[auj] ? auj : (auj < JOURS[0] ? JOURS[0] : JOURS[JOURS.length - 1]); if(cur) sel = jourVecu(cur); }
  rendNow(cur); rendExams(); rendJours(); rendJour(cur);
}
document.getElementById('days').addEventListener('click', e => { const b = e.target.closest('button'); if(!b) return; sel = b.dataset.j; tout(); });
const pas = n => { const k = JOURS.indexOf(sel) + n; if(k >= 0 && k < JOURS.length){ sel = JOURS[k]; tout(); } };
document.getElementById('prev').addEventListener('click', () => pas(-1));
document.getElementById('suiv').addEventListener('click', () => pas(1));
document.addEventListener('keydown', e => { if(e.key === 'ArrowLeft') pas(-1); if(e.key === 'ArrowRight') pas(1); });
document.getElementById('pages').innerHTML = PAGES.map(lien).join('');
tout();
setInterval(() => { const cur = courant(); rendNow(cur); rendJour(cur); }, 30000);
}
</script>
'''
i, j = html.index('<div class="w">'), html.index('<script type="application/json" id="data">')
html = html[:i] + typo(html[i:j]) + html[j:]
open(sys.argv[2], 'w', encoding='utf-8').write(html)
print(len(html), 'octets')
