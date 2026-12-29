import {chromium,URL,G,exo,etat,prog,remplir,debords} from './commun.mjs';
const m=process.argv[3],L=+process.argv[4]||360;const b=await chromium.launch();const c=await b.newContext({viewport:{width:L,height:760},locale:'fr-FR'});const p=await c.newPage();const err=[];p.on('pageerror',e=>err.push(e.message));p.on('console',x=>{if(x.type()==='error'&&!/ERR_|Failed to load/.test(x.text()))err.push(x.text())});
await p.goto(URL+'#'+m);await p.waitForTimeout(200);let n=0,bad=0;const R=(t,x)=>{bad++;console.log('RATÉ',t,x)};
for(const o of await debords(p))R('accueil',o);
for(const t of G.T.filter(t=>t.m===m)){
  await p.click(`[data-t="${t.id}"]`);const vus=new Set();
  for(let k=0;k<4;k++){const x=await etat(p),e=exo(x);vus.add(e.e+(e.c||'')+JSON.stringify([e.tab,e.p.map(q=>[q.q,q.o])])+(e.svg||''));
    if(k===0)for(const o of await debords(p))R(t.id+' avant',o);
    const faux=k===3?Math.floor(e.p.length/2):-1;await remplir(p,e,k%3,faux);await p.click('[type=submit]');n++;
    const h=await p.textContent('#bil h2'),s=(await prog(p))[t.id];
    if(k<3&&h!=='Tout est juste')R(t.id,`essai ${k} : ${h} | ${(await p.locator('.qu:not(.juste)').allTextContents()).join(' / ').slice(0,200)} | saisi ${(await p.locator('.ch input,.ch textarea').evaluateAll(l=>l.map(i=>i.value))).join(' ; ')}`);
    if(k<3&&(s[0]!==k+1||s[2]!==k+1))R(t.id,'progrès '+s);
    if(k===3&&(h!==`${e.p.length-1} sur ${e.p.length}`||s[0]!==0||s[1]!==4||s[2]!==3))R(t.id,`faute non vue : ${h} ${s}`);
    if(k>0)for(const o of await debords(p))R(t.id+' après',o);
    if(k<3)await p.click('[data-a=encore]')}
  if(vus.size<Math.min(4,3))R(t.id,'énoncés répétés '+vus.size);
  await p.click('.barre [data-a=home]');
  if(!(await p.textContent(`[data-t="${t.id}"] .st`)).includes('À refaire'))R(t.id,'état accueil')}
console.log(m,L+'px',n,'exercices joués,',bad,'soucis, erreurs',JSON.stringify(err));await b.close();
