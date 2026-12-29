/* Essai de la page « Questions ouvertes » : node outils/questions/essai.cjs [dossier des images]
   Vérifie les données (colonnes, cases, cours), le parcours complet et la largeur sur téléphone. */
const {chromium}=require('playwright'),path=require('path'),fs=require('fs'),vm=require('vm');
const D=path.resolve(__dirname,'../../projets-claude/projet-dentaire/questions-ouvertes'),SORTIE=process.argv[2]||'';
let ok=0,ko=0;const v=(c,t)=>{c?ok++:(ko++,console.log('✗',t))};
const W={BANCO:{}};vm.runInNewContext(fs.readdirSync(D+'/banco').filter(f=>f.endsWith('.js')).map(f=>fs.readFileSync(D+'/banco/'+f,'utf8')).join('\n'),{window:W});
const vus=new Set();
for(const [m,b] of Object.entries(W.BANCO)){
  const pris=new Set();
  b.ex.forEach((x,i)=>{v(x.length===4,`${m} examen ${i+1} : ${x.length} questions`);x.forEach((q,j)=>{const ou=`${m} ${i+1}.${j+1}`;pris.add(String(q.t));v(b.tema[q.t],ou+' cours inconnu');v(!vus.has(q.e),ou+' énoncé en double');vus.add(q.e);
    q.s.forEach((s,k)=>{v(!!s.l!==!!s.r,ou+' apartado '+k);if(s.l)s.l.forEach(r=>v(r.length===s.c.length+1,ou+' colonnes : '+r[0]));
      const t=s.l?s.l.flatMap(r=>r.slice(1)).filter(c=>c[0]!=='='):s.r;t.forEach(r=>{v(/\*\*.+?\*\*/.test(r),ou+' sans mot clé : '+r);v((r.match(/\*\*/g)||[]).length%2===0,ou+' étoiles : '+r)})})})});
  Object.entries(b.tema).forEach(([t,x])=>{v(pris.has(t),`${m} : aucune question sur le cours ${t}`);v(/^P\d+$/.test(t)?x.length===1:x[1]>0,`${m} : page du cours ${t}`)});
}
(async()=>{
  const nav=await chromium.launch();
  for(const [L,H,nuit] of [[360,740,0],[720,900,1],[1200,850,0]]){
    const ctx=await nav.newContext({viewport:{width:L,height:H},colorScheme:nuit?'dark':'light',deviceScaleFactor:1}),p=await ctx.newPage(),err=[];p.setDefaultTimeout(5000);
    p.on('pageerror',e=>err.push(e.message));
    await p.route(/fonts\.g/,r=>r.abort());
    for(const m of Object.keys(W.BANCO)){
      await p.goto('file://'+D+'/questions-ouvertes.html#'+m);await p.waitForSelector('.exs button');
      const large=()=>p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth&&[...document.querySelectorAll('.tw')].every(t=>t.scrollWidth<=t.clientWidth+1));
      const img=async n=>SORTIE&&p.screenshot({path:`${SORTIE}/${m}-${L}-${n}.png`,fullPage:true});
      v(await large(),`${m} ${L} accueil trop large`);await img('accueil');
      for(let e=0;e<W.BANCO[m].ex.length;e++){
        await p.click(`.exs [data-e="${e}"]`);v(await p.locator('.q').count()===4,`${m} ${L} examen ${e+1}`);v(await large(),`${m} ${L} examen ${e+1} trop large (vide)`);
        if(e<2)await img('ex'+(e+1)+'-vide');
        await p.click('[data-a=corr]');v(await large(),`${m} ${L} examen ${e+1} trop large (corrigé)`);
        const n=await p.locator('.c').count(),att=W.BANCO[m].ex[e].reduce((a,q)=>a+q.s.reduce((b,s)=>b+(s.l?s.l.reduce((c,r)=>c+r.slice(1).filter(x=>x[0]!=='=').length,0):s.r.length),0),0);
        v(n===att,`${m} ${L} examen ${e+1} : ${n} cases au lieu de ${att}`);
        await p.evaluate(()=>{document.querySelectorAll('[data-t]').forEach(b=>b.click());document.querySelectorAll('.c[aria-checked=false]').forEach(c=>c.click())});
        v((await p.textContent('#h')).trim()==='5,00 / 5',`${m} ${L} examen ${e+1} : note ${await p.textContent('#h')}`);
        if(e===1){await p.locator('.c').first().click();await p.locator('.c').last().click()}
        if(e<2)await img('ex'+(e+1)+'-corrige');
        await p.locator('.barre [data-a=home]').click();await p.waitForSelector('.exs button');
      }
      v(await p.locator('.st.f').count()===W.BANCO[m].ex.length,`${m} ${L} notes à l'accueil`);
      await p.reload();await p.waitForSelector('.exs button');v(await p.locator('.st.f').count()===W.BANCO[m].ex.length,`${m} ${L} notes perdues après fermeture`);
      await p.click('[data-a=manque]');v(await p.locator('.man').count()===2,`${m} ${L} ce qui manquait : ${await p.locator('.man').count()}`);v(await large(),`${m} ${L} manque trop large`);await img('manque');
      await p.click('[data-a=home]');
      const t=Object.keys(W.BANCO[m].tema)[0];await p.selectOption('#cours',t);v(await p.locator('.q').count()===W.BANCO[m].ex.flat().filter(q=>String(q.t)===t).length,`${m} ${L} cours ${t}`);
      await p.reload();v(await p.locator('.q').count()>0,`${m} ${L} examen en cours perdu`);await p.click('[data-a=home]');
      await p.evaluate(()=>localStorage.clear());
    }
    v(!err.length,`${L} erreurs : ${err.join(' | ')}`);await ctx.close();
  }
  await nav.close();console.log(`${ok} vérifications réussies, ${ko} échec(s)`);process.exit(ko?1:0);
})();
