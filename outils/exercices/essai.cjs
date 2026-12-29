// Tire des milliers d'exercices de chaque type et contrôle chacun : texte propre, valeurs finies, chaque réponse écrite dans les étapes.
// node outils/exercices/essai.cjs <dossier de sortie> [exercices par type]   → <dossier>/essai.json, à relire avec juge.py
const fs=require('fs'),h=fs.readFileSync(__dirname+'/../../projets-claude/projet-dentaire/questions-ouvertes/exercices-corriges.html','utf8');
const arb=h.match(/const ARB=(\[.*?\]);\n/s)[0],gen=h.slice(h.indexOf('/* GÉNÉRATEURS : DÉBUT */'),h.indexOf('/* GÉNÉRATEURS : FIN */'));
const {T,RND,F,K,frac,rango}=new Function(arb+gen+'\nreturn{T,RND,F,K,frac,rango}')();
const N=+process.argv[3]||3000,out=[];let bad=0,ids=new Set();const err=(id,s,m)=>{if(bad++<40)console.log('ERREUR',id,s,m)};
const plat=s=>String(s).replace(/\*\*/g,'');
for(const t of T){if(ids.has(t.id))err(t.id,0,'id en double');ids.add(t.id);let vus=new Set(),lon=0;const val={};
  for(let s=1;s<=N;s++){let x;try{x=t.gen(RND(s*7919+t.id.length*31))}catch(e){err(t.id,s,e.message);continue}
    const js=JSON.stringify(x);if(/undefined|NaN|null,"p"|\[object|Infinity/.test(js.replace('"tab":null','')))err(t.id,s,js.slice(0,300));
    if(/\s{2,}|\s[,.;](?!\d)|\(\s|\.\.(?!\.)/.test(plat(x.e)))err(t.id,s,'ponctuation : '+x.e);
    if((js.match(/\*\*/g)||[]).length%2)err(t.id,s,'gras impair');
    vus.add(plat(x.e)+(x.c||'')+JSON.stringify(x.tab||'')+(x.svg||''));lon=Math.max(lon,plat(x.e).length);
    const st=x.s.map(plat).join(' ');
    x.p.forEach((p,i)=>{if(!p.q)err(t.id,s,'sans libellé');
      if(p.a){if(!p.a.length||p.a.some(a=>!a||a!==a.trim()||/\s{2}|\.\.|\s[.,;:]/.test(a)))err(t.id,s,'réponse '+JSON.stringify(p.a));if(!st.includes(p.a[0]))err(t.id,s,`« ${p.a[0]} » absent des étapes`);return}
      if(p.c){if(!p.c.length||p.c.some((n,j)=>!Number.isInteger(n)||j&&n<=p.c[j-1]))err(t.id,s,'numéros '+p.c);if(!st.includes(rango(p.c)))err(t.id,s,'numéros absents des étapes');return}
      if(p.o){if(new Set(p.o).size!==p.o.length)err(t.id,s,'deux choix identiques : '+p.o.join(' | '));if(!(p.v>=0&&p.v<p.o.length))err(t.id,s,'option '+i);(val[i]||(val[i]={}))[p.v]=(val[i][p.v]||0)+1}
      else{if(!Number.isFinite(p.v))err(t.id,s,'valeur '+i);const a=p.pr?K(p.v):F(p.v,p.d||0);if(!st.includes(a))err(t.id,s,`« ${p.q} » = ${a} absent des étapes : ${st.slice(0,260)}`);if(p.pr&&!frac(p.v))err(t.id,s,'fraction '+p.v);if(p.x&&Math.abs(p.v-Math.round(p.v))>1e-9)err(t.id,s,'pas entier '+p.v)}});
    if(s<=400)out.push({id:t.id,m:t.m,s,e:x.e,c:x.c||null,tab:x.tab||null,p:x.p,st:x.s,svg:x.svg?1:0})}
  console.log(t.id.padEnd(9),String(vus.size).padStart(5),'énoncés différents ; le plus long',lon,'; choix',JSON.stringify(val))}
fs.writeFileSync(process.argv[2]+'/essai.json',JSON.stringify(out));console.log(T.length,'types,',bad,'erreurs');
