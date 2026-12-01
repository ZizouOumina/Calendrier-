/* 4 octobre : l'ancre des courses passe du samedi 26 septembre au samedi 3 octobre (premieres
   courses le lundi 5) -- toutes les dates de ce fichier glissent d'une semaine. */
/* Les courses a cycle. Le vrai risque n'est pas l'affichage : c'est que l'habitude
   « Courses faites » ne se coche QUE lorsque tout est coche. Ajouter des reserves
   mensuelles sans les sortir du compte l'aurait rendue invalidable a vie, en silence.
   Ce fichier garde cette porte fermee, et verifie les dates du cycle. */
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
                            document.querySelector('.nav-btn[data-page="courses"]').click(); });
  await page.waitForTimeout(400);
  return { ctx, page, fr };
}
/* 20 septembre : les categories non dues ont quitte #courses-grid pour le repli
   #courses-grid-plus. On lit donc les deux, et « due » se lit desormais a la GRILLE qui
   porte la carte -- plus robuste qu'une phrase, et c'est exactement le nouveau contrat. */
const cartes = fr => fr.evaluate(() => [
  ...[...document.querySelectorAll('#courses-grid .cat-card')].map(c => ({c: c, due: true})),
  ...[...document.querySelectorAll('#courses-grid-plus .cat-card')].map(c => ({c: c, due: false}))
].map(x => ({
  titre: x.c.querySelector('h4').textContent,
  due: x.due,
  n: x.c.querySelectorAll('li').length
})));

console.log('\n== 330) Cinq catégories, toutes alimentaires, et le frais seul est hebdomadaire ==');
{
  const { ctx, fr } = await jour('2026-10-03T10:00:00+02:00');
  const c = await cartes(fr);
  /* 20 septembre au soir, sa decision : la liste ne porte plus que de la nourriture.
     Les produits menagers, revenus le 19, ressortent avec l'hygiene et la brosse a dents.
     Cinq categories restent : frais, surgeles, reserves, cinq semaines, trimestriel. */
  /* 9 novembre, la nuit : le soin et le menage reviennent, a sa demande, dans DEUX rayons a eux, en fin de
     liste (test117). Les cinq categories de nourriture ne bougent pas. */
  const nonAlim = x => /^(Soin et santé|Maison et ménage)$/.test(x.titre);
  ok(c.length === 7 && c.filter(x => !nonAlim(x)).length === 5, '5 catégories de nourriture, plus les deux rayons du soin et du ménage (' + c.map(x => x.titre).join(', ') + ')');
  const hebdo = c[0];
  /* HUIT depuis le 22 septembre : le fromage est parti dans « Toutes les 2 semaines ».
     Il n'en consomme que 140 g par semaine et l'édam se vend par paquets de 400 — un
     paquet couvre presque trois semaines. Il portait déjà ce cycle-là tout en restant
     rangé dans le frais, et la catégorie annonçait donc un rythme qu'un de ses articles
     ne suivait pas. */
  /* 1er décembre : le dîner au blanc de poulet, la viande hachée sort -- six articles chaque semaine */
  ok(/Chaque semaine/.test(hebdo.titre) && hebdo.n === 6, 'la liste hebdomadaire fait 6 articles (plus de viande hachée depuis le 1er décembre) — le pain et les fruits sortent le 23 octobre au soir (le volume) ; les amandes entrent le 24 septembre à la place du beurre de cacahuète, les sardines le 21 octobre, le cottage cheese le 27, sorti le 8 novembre (' + hebdo.n + ')');
  const t = await fr.evaluate(() => document.querySelector('.page[data-page="courses"]').textContent);
  ok(!/Riz/.test(hebdo.titre + '') && /Riz — 4 kg/.test(t) && /Pâtes — 3,5 kg/.test(t) && !/Couscous/.test(t), 'le riz est en réserve : 4 kg pour quatre semaines (125 g le soir ; depuis le 16 novembre, les pâtes à midi, 3,5 kg ; plus de semoule ; avant, les mêmes grammes les jours de combat ; avant : 125 g par jour, 170 les jours de combat, depuis le 21 octobre)');
  const tAlim = await fr.evaluate(() => [...document.querySelectorAll('#courses-grid .cat-card, #courses-grid-plus .cat-card')]
    .filter(k => !/^(Soin et santé|Maison et ménage)$/.test(k.querySelector('h4').textContent)).map(k => k.textContent).join(' '));
  ok(!/Shampo+ing|Cotons-tiges|Nettoyant visage|Brosse à dents|Bain de bouche|Brossettes|Crème solaire|Lessive|Dentifrice/.test(tAlim),
     'aucune ligne de santé et hygiène dans les catégories de nourriture');
  ok(!/Éponges|Sacs poubelle|Nettoyant sol|Papier toilette|Essuie-tout|Liquide vaisselle|Anticalcaire|Nettoyant WC|Gants de ménage/.test(tAlim),
     'aucune ligne de maison ni de ménage dans les catégories de nourriture');
  ok(/Créatine monohydrate/.test(t), 'la créatine reste — elle s\'avale');
  await ctx.close();
}

console.log('\n== 331) Samedi 26 septembre : l\'ancre, tout est dû ==');
/* 26 septembre : l'ancre passe du samedi 19 au samedi 26, ses vraies premieres courses du
   programme (« on va dire que ajd c'est le premier jour de courses »). Tout le fichier
   a glisse d'une semaine avec elle. */
/* Samedi 19 = le battement du rythme. Tous les cycles partent de la, donc tombent
   toujours un samedi. Une categorie est due toute la SEMAINE qui s'ouvre a l'ancre,
   pas seulement ce jour-la : c'est ce qui permet a ses premieres courses du dimanche 20
   de porter la liste entiere. */
{
  const { ctx, fr } = await jour('2026-10-03T10:00:00+02:00');
  const c = await cartes(fr);
  const nonAlim = x => /^(Soin et santé|Maison et ménage)$/.test(x.titre);
  ok(c.filter(x => !nonAlim(x)).every(x => x.due) && c.filter(nonAlim).every(x => !x.due), 'les 5 catégories de nourriture sont dues le 26 (ancre commune) ; le soin et le ménage attendent le 14 novembre');
  const somme = await fr.evaluate(() => document.getElementById('courses-summary').textContent);
  /* Aucun stock n'est suppose : le 19, TOUTES les categories sont dues et toutes leurs
     lignes comptent. 9 frais + 1 surgele + 4 reserves + 2 (cycle de 5 semaines) + 1 pot de
     creatine = 17. Ce qu'il a deja, il le coche quand meme. */
  ok(/\/18 articles/.test(somme), '18 articles le 26 (le Nutella des galettes depuis le 9 novembre ; la viande hachée sortie le 1er décembre) : tout part de zéro (' + somme + ')');
  await ctx.close();
}
{
  const { ctx, fr } = await jour('2026-10-04T10:00:00+02:00');
  const c = await cartes(fr);
  ok(c.filter(x => !/^(Soin et santé|Maison et ménage)$/.test(x.titre)).every(x => x.due), 'et le dimanche 27, le lendemain de ses premières courses, toute la nourriture est encore due');
  await ctx.close();
}
{
  const { ctx, fr } = await jour('2026-10-10T10:00:00+02:00');
  const c = await cartes(fr);
  ok(c[0].due && c.slice(1).every(x => !x.due), 'le samedi 3 octobre : le frais seulement, tout le reste vient d\'être acheté');
  await ctx.close();
}

console.log('\n== 332) Une semaine plus tard, seul le frais est dû ==');
{
  const { ctx, fr } = await jour('2026-10-10T10:00:00+02:00');
  const c = await cartes(fr);
  ok(c[0].due && c.slice(1).every(x => !x.due), 'le 3 octobre : frais seulement');
  const t = await fr.evaluate(() => document.querySelector('.page[data-page="courses"]').textContent);
  ok(/prochaine fois le 17 oct\./.test(t), 'les surgelés, à deux semaines, annoncent le 17 octobre');
  ok(/prochaine fois le 31 oct\./.test(t), 'les réserves annoncent le 31 octobre');
  ok(/prochaine fois le 07 nov\./.test(t), 'l\'huile, à cinq semaines, annonce le 7 novembre');
  ok(/prochaine fois le 26 déc\./.test(t), 'la créatine, au trimestre, annonce le 26 décembre');
  await ctx.close();
}

console.log('\n== 333) L\'habitude « Courses faites » reste validable ==');
/* Le piege : si le compte incluait les categories non dues, cocher toute la liste
   d'un samedi ordinaire ne suffirait plus jamais, et l'habitude serait morte. */
{
  const { ctx, fr } = await jour('2026-10-10T10:00:00+02:00');
  /* Chaque clic relance renderCourses, qui REMPLACE les noeuds : une liste de cases
     collectee d'avance devient obsolete des le premier clic. On reinterroge le DOM a
     chaque tour, sinon le test ne coche qu'une seule case et ment. */
  let avant = 0;
  for(let i = 0; i < 20; i++){
    const reste = await fr.evaluate(() => {
      const c = document.querySelectorAll('#courses-grid .cat-card')[0];
      const x = [...c.querySelectorAll('input[type=checkbox]')].filter(y => !y.checked)[0];
      if(!x) return false; x.click(); return true;
    });
    if(!reste) break;
    avant++;
    await new Promise(r => setTimeout(r, 120));
  }
  const somme = await fr.evaluate(() => document.getElementById('courses-summary').textContent);
  ok(/^6\/6/.test(somme), 'cocher le frais suffit : ' + somme + ' (' + avant + ' cases)');   /* 1er décembre : six articles frais, la viande hachée sortie */
  /* 16 novembre, sa décision : « Courses faites » est de la routine -- plus de case, la liste de l'onglet Courses fait foi */
  const coche = await fr.evaluate(() => {
    window.__bcJournee.rendre();
    const l = [...document.querySelectorAll('#mj-corps li')].map(x => x.textContent);
    return l.some(x => /Courses faites/.test(x));
  });
  ok(!coche, 'plus de case « Courses faites » le samedi (retirée le 17 novembre) : la liste des courses suffit');
  await ctx.close();
}

console.log('\n== 333b) L\'huile tourne sur cinq semaines ==');
/* Le cycle de cinq semaines venait du beurre de cacahuete (2 kg tombaient pile) ; il est
   sorti du plan le 24 septembre et l'huile y reste seule -- le bidon de 2 L couvre les
   1 575 ml du cycle. */
/* Depuis l'ancre du samedi 19 septembre, les semaines 0, 5, 10 et 15 sont dues :
   19 sept., 24 oct., 28 nov., 2 janv. Toutes les autres ne le sont pas. */
for (const [d, nom, du] of [['2026-10-03','26 sept',true], ['2026-10-10','3 oct',false],
                            ['2026-11-07','31 oct',true],  ['2026-11-14','7 nov',false],
                            ['2026-12-12','5 déc',true]]) {
  const { ctx, fr } = await jour(d + 'T10:00:00+02:00');
  const c = (await cartes(fr)).filter(x => /5 semaines/.test(x.titre))[0];
  ok(!!c && c.due === du, nom + ' : l\'huile due ' + (c ? c.due : '?') + ' (' + du + ' attendu)');
  await ctx.close();
}

console.log('\n== 334b) Aucun stock n\'est supposé : il coche ce qu\'il a ==');
/* Modeliser un fond de placard etait une fausse bonne idee : il fallait le tenir a jour,
   et la liste mentait des qu'il mangeait autre chose. Tout part de zero le 19, et une
   case cochee dit « je l'ai deja ». Rien ne doit donc rester d'un calcul de stock. */
{
  const { ctx, fr } = await jour('2026-10-03T10:00:00+02:00');
  const t = await fr.evaluate(() => document.querySelector('.page[data-page="courses"]').textContent);
  ok(!/tu en as|il t’en reste|à racheter le/.test(t), 'aucune ligne ne parle de stock ni de date de rachat');
  ok(!/Beurre de cacahuète/.test(t), 'le beurre de cacahuète est sorti de la liste (24 septembre)');
  ok(/Amandes ou noix nature — 600 g/.test(t) && /demande 560 g/.test(t), 'amandes : 3 sachets de 200 g, pour 560 g demandés (30 g le matin, 50 g à 14:50 depuis la fin des sauces, le 30 octobre ; plus d\'amandes dans la collation combat depuis le 21 octobre)');
  ok(/Huile d'olive — 2 L/.test(t) && /demande 1\u202f875 ml/.test(t), 'huile : un bidon de 2 L, pour 1 875 ml demandés (20 ml le dimanche midi depuis le 22 novembre, les œufs ont leur gras ; 30 ml à midi et 25 le soir depuis la fin des sauces, le 30 octobre : l\'huile crue sur le riz, des calories sans volume)');
  await ctx.close();
}
{
  /* Le 17 octobre les reserves reviennent, aux memes quantites : aucun report. */
  const { ctx, fr } = await jour('2026-10-31T10:00:00+02:00');
  const t = await fr.evaluate(() => document.querySelector('.page[data-page="courses"]').textContent);
  ok(/Riz — 4 kg/.test(t), 'le 24 octobre, le riz revient à la même quantité');
  await ctx.close();
}

console.log('\n== 334c) Le nombre d\'articles du jour est calculé, jamais compté à la main ==');
/* Ce bloc verifiait aussi le TOTAL EN EUROS. Le 19 septembre il a demande que l'estimation
   de budget disparaisse : les prix etaient des estimations Alicante 2026, affichees par
   article et additionnees par semaine, par cycle et par mois -- une precision que la donnee
   n'avait pas. Reste le nombre d'articles, qui lui est vrai, et qu'on recompte ici
   INDEPENDAMMENT depuis les cartes affichees. */
for (const d of ['2026-10-03', '2026-10-10', '2026-10-31', '2026-12-05']) {
  const { ctx, fr } = await jour(d + 'T10:00:00+02:00');
  const r = await fr.evaluate(() => {
    const ligne = document.getElementById('courses-summary').innerText;
    let n = 0;
    document.querySelectorAll('#courses-grid .cat-card').forEach(c => {
      if(/pas cette semaine/.test(c.innerText)) return;
      n += c.querySelectorAll('li').length;
    });
    const mn = ligne.match(/(\d+) à prendre/);
    return {n, annonceN: mn ? Number(mn[1]) : -1, prix: /€/.test(ligne)};
  });
  ok(r.annonceN === r.n && r.n > 0, d + ' : ' + r.n + ' articles, annoncés et comptés pareil (' + r.annonceN + ')');
  ok(!r.prix, d + ' : et aucun montant dans le résumé');
  await ctx.close();
}
{
  const { ctx, fr } = await jour('2026-10-03T10:00:00+02:00');
  const t = await fr.evaluate(() => document.querySelector('.page[data-page="courses"]').textContent);
  /* 14 par semaine : 2 par jour au petit-dejeuner, tire du plan de repas. Mais on
     n'achete pas 14 oeufs : une boite de 12 plus une de 6 font 18. */
  ok(/Œufs — 18\D[^—]*— 3 boîtes de 6(?! · le plan en demande)/.test(t), 'les œufs : 18 achetés pour les 18 du plan (les 3 du dimanche midi depuis le 22 novembre ; trois à la collation depuis le 8 novembre, quand le cottage cheese sort, les sardines le mardi et le jeudi depuis le 21 octobre ; collation ; le petit-déjeuner est un shake depuis le 29 septembre)');
  await ctx.close();
}

console.log('\n== 334d) La liste ne porte QUE de la nourriture ==');
/* Ce bloc testait l'inverse : que chaque flacon d'hygiene affiche son rythme et le calcul
   qui le justifie. Le 20 septembre il a tranche autrement -- « tu traques trop mal, dans
   l'onglet courses tu vas juste laisser les aliments et la bouffe cest tout ».
   Il a raison sur le fond : ces rythmes etaient calcules sur des volumes d'usage SUPPOSES
   (8 ml de shampooing par lavage, 10 ml de gel douche par douche). Rien dans la Batcave ne
   mesure ca, et un chiffre qu'on ne sait pas mesurer n'a rien a faire dans une liste qui
   se veut exacte. Ce qui reste sort du plan de repas, au gramme pres, et se verifie.
   La porte tient donc maintenant dans l'autre sens : aucune ligne non alimentaire, et
   chaque ligne restante adossee au plan -- sauf la creatine, qui s'avale. */
{
  const { ctx, fr } = await jour('2026-10-03T10:00:00+02:00');
  /* 9 novembre, la nuit : le soin et le menage ont leurs deux rayons, en fin de liste (test117) ; ce test-ci
     garde la liste ALIMENTAIRE, ligne par ligne. */
  const lignes = await fr.evaluate(() =>
    [...document.querySelectorAll('#courses-grid .cat-card, #courses-grid-plus .cat-card')]
      .filter(k => !/^(Soin et santé|Maison et ménage)$/.test(k.querySelector('h4').textContent))
      .flatMap(k => [...k.querySelectorAll('label')])
      .map(l => l.textContent.split(' \u2014 ')[0].trim()));
  /* Le fromage n'est plus la 6e ligne du frais : depuis le 22 septembre il est range
     dans « Toutes les 2 semaines », derriere les surgeles, parce que c'est le cycle
     qu'il portait deja. L'ordre attendu suit donc le DOM, categorie par categorie. */
  /* 23 octobre au soir, le plan dense : le pain et les fruits sortent, le riz remplace semoule et
     pates (une seule ligne), les dattes entrent en fin des « 2 semaines ». */
  /* 1er décembre : « on passe au blanc de poulet pour chaque repas » -- la viande hachée sort */
  const ATTENDU = ['Poulet', 'Skyr', 'Œufs',
                   'Bananes',
                   'Amandes ou noix nature',
                   /* 21 octobre : les sardines, en fin de « Chaque semaine » */
                   'Sardines ou maquereau (boîte)',
                   /* 27 octobre : le cottage cheese de la collation, en fin de « Chaque semaine » ;
                      8 novembre : il sort, le 3e oeuf revient */
                   /* 26 octobre : le fromage sort, la boisson d'avoine remonte d'un cran */
                   'Légumes verts surgelés',
                   /* 29 septembre : la boisson d'avoine du shake, un pack de 6 L toutes les deux semaines */
                   'Boisson d\'avoine',
                   /* 21 octobre : les fruits rouges du shake et les galettes de riz de la collation combat */
                   'Fruits rouges surgelés', 'Galettes de riz', 'Dattes',
                   'Riz', 'Flocons d\'avoine',
                   /* 9 novembre : les pâtes du midi, en fin des réserves de quatre semaines */
                   'Pâtes',
                   /* 26 septembre : le miel passe au cycle de cinq semaines, en pot de 750 g */
                   'Huile d\'olive', 'Miel',
                   /* 9 novembre : le Nutella des galettes du JJB, en fin des réserves de cinq semaines */
                   'Nutella', 'Créatine monohydrate'];
  ok(lignes.length === 18, '18 lignes, pas une de plus (' + lignes.length + ')');
  ok(JSON.stringify(lignes) === JSON.stringify(ATTENDU),
     'et ce sont exactement les dix-huit attendues' +
     (JSON.stringify(lignes) === JSON.stringify(ATTENDU) ? '' : ' — reçu : ' + lignes.join(' · ')));
  /* Nommement, les rayons qui sont sortis : hygiene, maison, menage, brosse a dents. */
  const SORTIS = ['Shampooing', 'Après-shampooing', 'Gel douche', 'Nettoyant visage', 'Dentifrice',
                  'Déodorant', 'Cotons-tiges', 'Rasoirs jetables', 'Fil dentaire', 'Lessive',
                  'Détachant', 'Bain de bouche', 'Brossettes interdentaires', 'Crème hydratante',
                  'Crème solaire', 'Mouchoirs', 'Papier toilette', 'Sacs poubelle 30 L',
                  'Sacs poubelle salle de bain', 'Liquide vaisselle', 'Éponges + grattoirs',
                  'Essuie-tout', 'Nettoyant sol (fregasuelos)', 'Anticalcaire salle de bain',
                  'Multi-usage dégraissant', 'Nettoyant WC', 'Gants de ménage', 'Brosse à dents'];
  const restes = SORTIS.filter(x => lignes.indexOf(x) > -1);
  ok(restes.length === 0, 'les 28 lignes non alimentaires ont toutes disparu' +
     (restes.length ? ' — reste : ' + restes.join(' · ') : ''));
  /* La brosse a dents n'est pas perdue pour autant : son habitude du dimanche la suit,
     une semaine sur douze. 17 novembre : l'onglet Habitudes est retire -- on lit la liste
     des habitudes elle-meme (une sonde absente rendrait l'assertion toujours vraie). */
  const brosse = await fr.evaluate(() => JSON.parse((window.__bcLire || ((k) => localStorage.getItem(k)))('batcave-habits') || '[]').map(h => h.label).join(' | '));
  ok(/Brosse à dents changée/.test(brosse),
     'la brosse à dents reste suivie par son habitude du dimanche, hors des courses');
  await ctx.close();
}

console.log('\n== 334) Ses prix a lui, releves en magasin -- et rien d\'invente ==');
/* Le panneau annoncait d'abord « Budget estimé : ~X € / semaine … (prix estimés Alicante
   2026) » : trois chiffres inventes, lus comme des vrais. Le 19 septembre il a fait sauter
   tout ca -- « enleve l'estimation de budget, des que j'acheterai je t'enverrai les
   factures ». Le 20 et le 21 il est alle au magasin et a releve QUINZE prix sur seize, avec
   la boutique et la date. Ils sont donc revenus, et la regle testee ici a change de sens :
   ce n'est plus « aucun prix », c'est « aucun prix INVENTE ». Ce qui doit tenir :
     - le panneau chiffre le mois et la semaine, et dit que le calcul vient de SES releves ;
     - le mot « estim » n'apparait nulle part ;
     - AUCUNE ligne n'est sans prix. Le beurre de cacahuete l'a ete une journee, faute
       d'avoir lu la fiche Alcampo qu'il avait envoyee le 21 a 15:39 ; ses 5,30 EUR/kg y
       etaient. Le panneau ne doit donc plus annoncer de ligne hors total ;
     - le panneau continue de renvoyer vers Budget, ou vivent les montants vraiment payes ;
     - chaque ligne alimentaire porte son prix, ou dit qu'il manque -- jamais un chiffre
       pose a la place. */
{
  const { ctx, fr } = await jour('2026-10-03T10:00:00+02:00');
  const t = await fr.evaluate(() => document.getElementById('courses-budget').innerText);
  ok(!/estim/i.test(t), 'le mot « estimation » a disparu du panneau (' + t.slice(0, 60) + ')');
  ok(/€ par mois/.test(t) && /€ par semaine/.test(t) && /relevés en magasin/.test(t),
     'un montant par mois et par semaine, calculé sur ses relevés : ' + t.slice(0, 80));
  /* Le pendant exact de l'assertion d'avant : plus aucune ligne hors total, parce que
     les seize sont chiffrees. Si un prix disparaissait de PRIX, le panneau se remettrait
     a l'annoncer -- et ce test le dirait. */
  /* 24 septembre : une ligne n'a plus de prix -- les amandes, qu'il n'a pas encore
     relevees. Le panneau le DIT, la nomme, et la sort du total : c'est le trou qu'on
     montre, jamais un chiffre invente pour le boucher. */
  /* 25 septembre au soir : leur prix est releve (12 EUR/kg) -- plus de ligne hors total. */
  /* 29 septembre : la boisson d\'avoine du shake n'a pas encore son prix (il attend son ticket) -- le
     panneau le nomme, et c'est la seule ligne hors total. */
  /* 21 octobre : couscous, fruits rouges, galettes de riz et sardines attendent son ticket. */
  ok(!/Amandes/.test((t.match(/[^.]*hors total[^.]*/) || [''])[0]),
     'hors total : seulement les articles qui attendent son ticket — les amandes ont leur prix (' + t.slice(0, 120) + ')');
  ok(/Budget/.test(t) && /Nourriture/.test(t),
     'et il dit toujours où vivent les montants payés : Budget → Nourriture');
  /* Les prix sur les lignes elles-memes. La creatine est hors plan de repas -- elle
     n'a ni besoin hebdomadaire ni prix releve -- donc elle n'affiche rien, et c'est
     juste : un chiffre pose la serait invente. */
  /* textContent, PAS innerText : les pastilles sont mises en capitales par le CSS, et
     innerText rend le texte TRANSFORMÉ — « ALCAMPO PRIX À RELEVER », « 7,50 €/KG ».
     Les assertions ci-dessous cherchent ce que le code ÉCRIT, pas ce que le CSS affiche. */
  const lignes = await fr.evaluate(() =>
    [...document.querySelectorAll('#courses-grid .cat-card li')].map(l => l.textContent));
  const muettes = lignes.filter(l => !/€|Créatine|^Boisson d\'avoine|^(Couscous|Fruits rouges|Galettes de riz|Sardines|Dattes|Cottage cheese|Nutella)/.test(l));
  ok(lignes.length > 0 && muettes.length === 0,
     'les ' + lignes.length + ' lignes du jour portent toutes leur prix' +
     (muettes.length ? ' — muettes : ' + muettes.join(' · ') : ''));
  ok(lignes.filter(l => /prix à relever/.test(l)).every(l => /^(Boisson d\'avoine|Couscous|Fruits rouges|Galettes de riz|Sardines|Dattes|Cottage cheese|Nutella)/.test(l)) && lignes.some(l => /^Amandes/.test(l) && /12,00 €\/kg/.test(l)),
     'seuls les articles des 21, 23 et 27 octobre et le Nutella du 9 novembre disent « prix à relever » ; les amandes à 12 €/kg');
  ok(!lignes.some(l => /Beurre de cacahuète/.test(l)), 'plus de beurre de cacahuète');
  ok(lignes.some(l => /Poulet/.test(l) && /7,50 €\/kg/.test(l)),
     'le poulet porte le prix de sa boucherie : 7,50 €/kg');
  await ctx.close();
}

console.log('\n== 334e) Les deux choses que la Batcave ne peut pas deviner sont demandées ==');
/* Le stock inscrit est une photo du 13 septembre, et la liste ne chiffre plus rien : le
   seul montant vrai viendra de son ticket. Le jour de ses PREMIÈRES courses, le plan du
   jour lui demande les deux. Ni avant, ni après — et sans jamais écrire dans ses tâches.

   Ce jour-là n'est PAS l'ancre du rythme. ANCRE_COURSES est au samedi 19 et doit rester
   un samedi, sinon tous les rachats suivants tombent le mauvais jour ; mais le 19 au soir
   il a repoussé sa sortie à dimanche matin. Confondus, ces deux rappels tombaient le 19,
   un jour où il n'y allait pas, et ne revenaient jamais. D'où PREMIER_JOUR_COURSES. */
{
  const lire = async iso => {
    const { ctx, fr } = await jour(iso + 'T08:00:00+02:00');
    const r = await fr.evaluate(() => ({
      txt: document.getElementById('dash-plan').innerText,
      btn: document.querySelectorAll('#dash-plan [data-ouvrir="courses"]').length,
      taches: JSON.parse((window.__bcLire || ((k) => localStorage.getItem(k)))('batcave-taches') || 'null')
    }));
    await ctx.close();
    return r;
  };
  /* 26 septembre : ses premieres vraies courses du programme sont le samedi 26 -- un jour de
     l'ancre, cette fois. La veille et le lendemain restent muets.
     4 octobre : elles passent au lundi 5, jour 1 (magasins fermes le dimanche 4).
     31 octobre : ses premieres courses du programme sont faites le samedi 31, la veille du jour 1. */
  const veille = await lire('2026-10-30'), jourJ = await lire('2026-10-31'), apres = await lire('2026-11-01');
  ok(/Avant de partir/.test(jourJ.txt) && /aucun stock/.test(jourJ.txt), 'le samedi 31, le plan réclame le relevé du stock avant de partir');
  ok(/ticket de caisse/.test(jourJ.txt) && /Budget → Nourriture/.test(jourJ.txt), 'et le ticket au retour, en disant où il va');
  ok(jourJ.btn === 2, 'chacun porte un bouton qui ouvre la liste de courses (' + jourJ.btn + ')');
  ok(!/Avant de partir/.test(veille.txt) && !/ticket de caisse/.test(veille.txt), 'le 4, la veille, rien n\'est demandé');
  ok(!/Avant de partir/.test(apres.txt) && !/ticket de caisse/.test(apres.txt), 'le lendemain non plus : la demande ne traîne pas');
  ok(jourJ.taches === null, 'et rien n\'est écrit dans ses tâches — la Batcave demande, elle ne remplit pas sa liste');
}

console.log('\n== 331b) Le fromage sort : les coches de « Toutes les 2 semaines » suivent leur article ==');
{
  /* 26 octobre (courses-plan-v11). Un profil d'avant : toutes les migrations faites sauf la v11,
     et des coches dans la categorie 1 -- surgeles (1-0), fromage (1-1), boisson d'avoine (1-2),
     dattes (1-5). Apres : surgeles 1-0, avoine 1-1, dattes 1-4 ; la coche du fromage disparait,
     celles des autres categories ne bougent pas. */
  const ctx = await b.newContext({viewport:{width:1440,height:1000}, timezoneId:'Europe/Madrid', locale:'fr-FR'});
  await ctx.addInitScript(() => {
    window.claude = undefined;
    for(let v = 2; v <= 10; v++) localStorage.setItem('batcave-courses-plan-v' + v, 'true');
    localStorage.setItem('batcave-courses', JSON.stringify({'0-3': true, '1-0': true, '1-1': true, '1-2': true, '1-5': true, '2-0': true}));
  });
  const page = await ctx.newPage();
  page.on('pageerror', e => { err++; console.log('  PAGEERROR 331 : ' + e.message); });
  await page.clock.install({ time: new Date('2026-10-26T10:00:00+01:00') });
  await page.goto('http://127.0.0.1:8199/host.html');
  await page.frameLocator('#f').locator('#dash-focus').waitFor({state:'attached', timeout:20000});
  const fr = page.frames().find(x => x.url().includes('batcave.html'));
  const r = await fr.evaluate(() => ({ etat: JSON.parse(window.__bcLire ? window.__bcLire('batcave-courses') : localStorage.getItem('batcave-courses')),
                                       v11: JSON.parse(window.__bcLire ? window.__bcLire('batcave-courses-plan-v11') : localStorage.getItem('batcave-courses-plan-v11')) }));
  const cles = Object.keys(r.etat || {}).filter(k => r.etat[k]).sort().join(',');
  ok(cles === '0-3,1-0,1-1,1-4,2-0' && r.v11 === true, 'avoine 1-2 → 1-1, dattes 1-5 → 1-4, la coche du fromage part, le reste ne bouge pas (' + cles + ')');
  await ctx.close();
}

await b.close();
console.log(err ? '\n' + err + ' ÉCHEC(S)' : '\nTOUT VERT');
process.exit(err ? 1 : 0);
