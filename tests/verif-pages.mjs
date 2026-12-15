/* Vérification de toutes les pages autonomes : erreurs console, débordement horizontal,
   titre, liens internes cassés, et thème sombre. Écran large et 390 px. */
import { chromium } from 'playwright';
import { readdirSync, existsSync, statSync } from 'fs';
const pages = readdirSync('/home/user/Calendrier-').filter(f => f.endsWith('.html') && f !== 'batcave.html');
/* 15 décembre : le calendrier heure par heure (calendrier-examens.html) lit ses jours dans calendrier-examens.json,
   publié à côté de la page. En file://, Chromium refuse tout fetch, et la page restait vide (« n'a pas pu se
   charger ») : les pages sont donc servies par HTTP, comme sur claude.ai -- une origine factice, chaque requête
   vers elle servie depuis le disque par Playwright ; un fichier absent répond 404 et compte comme une erreur. */
const ORIGINE = 'http://pages.calendrier.test';
const servir = route => {
  const fichier = '/home/user/Calendrier-' + decodeURIComponent(new URL(route.request().url()).pathname);
  return existsSync(fichier) && statSync(fichier).isFile() ? route.fulfill({path: fichier}) : route.fulfill({status: 404, body: ''});
};
const b = await chromium.launch();
let ko = 0;
for(const f of pages){
  for(const [nom, w, theme] of [['large', 1200, null], ['téléphone', 390, null], ['sombre', 1200, 'dark']]){
    const ctx = await b.newContext({viewport:{width:w, height:1000}, colorScheme: theme === 'dark' ? 'dark' : 'light'});
    await ctx.route(ORIGINE + '/**', servir);
    const page = await ctx.newPage();
    const err = [];
    page.on('pageerror', e => err.push(e.message));
    /* Chromium n'utilise pas le proxy du conteneur : la feuille de style Google Fonts
       n'y est jamais joignable, alors que curl la charge. C'est un artefact du bac à
       sable, pas un défaut des pages — on l'écarte pour ne garder que le vrai signal. */
    page.on('console', m => { const t = m.text();
      /* Le proxy du bac a sable presente son propre certificat : le refus arrive tantot
         en ERR_CONNECTION_RESET, tantot en ERR_CERT_AUTHORITY_INVALID, et ce dernier
         message ne porte pas l'URL. Ces pages ne chargent rien d'externe hors Google
         Fonts : ecarter les deux ne masque aucun vrai defaut. */
      if(m.type() === 'error' && !/ERR_CONNECTION_RESET|ERR_CERT_AUTHORITY_INVALID|fonts\.g(oogleapis|static)/.test(t))
        err.push('console: ' + t.slice(0,80)); });
    page.on('requestfailed', r => { if(!/fonts\.g(oogleapis|static)/.test(r.url())) err.push('requête échouée : ' + r.url().slice(0,60)); });
    /* « load » attend la feuille Google Fonts, que le proxy du bac a sable refuse : chaque
       page partait alors au bout de la temporisation par defaut, et la campagne entiere
       finissait par se bloquer, navigateur perdu. « domcontentloaded » n'attend pas les
       ressources externes -- ce sont justement celles qu'on a deja decide d'ignorer
       (voir le filtre de console ci-dessus). Plafond explicite par securite. */
    page.on('response', rep => { if(rep.url().startsWith(ORIGINE) && rep.status() >= 400 && !/\/favicon\.ico$/.test(rep.url())) err.push('introuvable : ' + rep.url().slice(ORIGINE.length, ORIGINE.length + 60)); });
    await page.goto(ORIGINE + '/' + f, {waitUntil:'domcontentloaded', timeout:15000});
    await page.waitForTimeout(700);
    const r = await page.evaluate(() => {
      const debord = document.documentElement.scrollWidth > window.innerWidth + 1;
      const ancres = [...document.querySelectorAll('a[href^="#"]')].map(a => a.getAttribute('href').slice(1)).filter(Boolean);
      const casses = [...new Set(ancres.filter(id => !document.getElementById(id)))];
      const bg = getComputedStyle(document.body).backgroundColor;
      const fg = getComputedStyle(document.body).color;
      const familles = getComputedStyle(document.body).fontFamily;
      const echec = /pas pu se charger/.test(document.body.innerText);   // le calendrier, sans ses données
      return {debord, casses, titre: document.title, bg, fg, familles, echec,
              repli: /(-apple-system|Arial|Georgia|Helvetica|sans-serif|serif|monospace)/.test(familles),
              transparent: bg === 'rgba(0, 0, 0, 0)' || bg === 'transparent'};
    });
    const soucis = [];
    if(err.length) soucis.push(err.length + ' erreur(s) : ' + err[0]);
    if(r.debord) soucis.push('débordement horizontal');
    if(r.casses.length) soucis.push('ancres cassées : ' + r.casses.join(', '));
    if(!r.titre) soucis.push('pas de <title>');
    if(r.echec) soucis.push('« n’a pas pu se charger » à l’écran');
    if(r.transparent) soucis.push('fond du body transparent');
    if(!r.repli) soucis.push('aucune police de repli : ' + r.familles);
    if(soucis.length){ ko++; console.log('  FAIL ' + f + ' [' + nom + '] · ' + soucis.join(' · ')); }
    else console.log('  ok   ' + f.padEnd(28) + ' [' + nom.padEnd(9) + '] · « ' + r.titre + ' » · fond ' + r.bg);
    await ctx.close();
  }
}
await b.close();
console.log(ko ? '\n' + ko + ' PROBLÈME(S)' : '\nTOUTES LES PAGES SONT SAINES');
process.exit(ko ? 1 : 0);
