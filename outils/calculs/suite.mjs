import {chromium,URL,G,exo,etat,prog,remplir,debords} from './commun.mjs';
const b=await chromium.launch();const c=await b.newContext({viewport:{width:390,height:800},locale:'fr-FR'});const base={docs:{},ecrits:0};
await c.exposeFunction('__lire',k=>base.docs[k]?JSON.parse(JSON.stringify(base.docs[k])):null);
await c.exposeFunction('__ecrire',(k,v,maj)=>{base.ecrits++;if(maj){const d=base.docs[k];d.q={...d.q,...v.q};d.t=v.t}else base.docs[k]=v});
await c.addInitScript(()=>{const doc=k=>({get:async()=>{const d=await __lire(k);return{exists:!!d,data:()=>d}},set:v=>__ecrire(k,v,false),update:v=>__ecrire(k,v,true)});window.claude={use:async n=>n==='db'?{doc}:null}});
const p=await c.newPage();const err=[];p.on('pageerror',e=>err.push(e.message));let r=0;const ok=(n,x)=>{if(!x)r++;console.log(x?'OK  ':'RATÉ',n)};
await p.goto(URL);await p.waitForTimeout(300);
ok('rien écrit au chargement',base.ecrits===0);
ok('Epi par défaut avant le 11 janvier',await p.getAttribute('[data-m=epi]','aria-pressed')==='true');
ok('bouton Commencer, premier type',/Commencer.*Riesgo relativo/.test(await p.textContent('.big1')));
await p.click('.big1');let x=await etat(p),e=exo(x);ok('premier type : rr',x.id==='rr');
await p.fill('#r0','12,5');await p.reload();await p.waitForTimeout(300);
ok('exercice repris après rechargement',(await etat(p)).s===x.s&&await p.inputValue('#r0')==='12,5');
await p.click('[type=submit]');ok('vide : message',await p.isVisible('#mq'));ok('pas encore corrigé',!(await p.$('#bil')));ok('rien compté',!(await prog(p)).rr);
ok('le curseur va au premier vide',await p.evaluate(()=>document.activeElement.id)==='r1');
await p.click('[type=submit]');ok('deuxième appui : corrigé',!!(await p.$('#bil')));ok('« Pas rempli » affiché',(await p.textContent('#qs')).includes('Pas rempli. La réponse'));
await p.waitForTimeout(1000);ok('base : rr raté',base.docs['progreso/calc']?.q.rr?.slice(0,3).join()==='0,1,0');
await p.reload();await p.waitForTimeout(300);ok('correction reprise après rechargement',!!(await p.$('#bil')));
ok('bouton principal : refaire',await p.textContent('#bil .btn.main')==="Refaire avec d'autres chiffres");
await p.click('#bil .btn.main');x=await etat(p);e=exo(x);ok('même type, autres chiffres',x.id==='rr');
// unité
await p.fill('#r0',(e.p[0].v/100).toFixed(4).replace('.',','));await p.fill('#r1',G.F(e.p[1].v,1)+' %');await p.fill('#r2',G.F(e.p[2].v,2));await p.locator('[name=r3]').nth(e.p[3].v).check({force:true});await p.click('[type=submit]');
ok('0,098 pour 9,8 % : unité fausse',(await p.locator('.qu').first().textContent()).includes("l'unité est fausse"));
// formule ouverte
await p.click('#bil .btn.main');x=await etat(p);e=exo(x);await remplir(p,e);await p.click('[data-a=aide]');ok('formule ouverte',await p.isVisible('#fo'));ok('réponses gardées',await p.inputValue('#r2')===G.F(e.p[2].v,2));
await p.click('[type=submit]');ok('juste avec la formule : ne compte pas',(await prog(p)).rr[0]===0&&(await prog(p)).rr[2]===1);ok('message formule',(await p.textContent('#bil')).includes('sans ouvrir la formule'));
// clavier : Entrée passe au champ suivant puis corrige
await p.click('#bil .btn.main');x=await etat(p);e=exo(x);await p.locator('[name=r3]').nth(e.p[3].v).check({force:true});await p.focus('#r0');await p.keyboard.type(e.p[0].v.toFixed(1));await p.keyboard.press('Enter');ok('Entrée : champ suivant',await p.evaluate(()=>document.activeElement.id)==='r1');
await p.keyboard.type(e.p[1].v.toFixed(1));await p.keyboard.press('Enter');await p.keyboard.type(e.p[2].v.toFixed(2));await p.keyboard.press('Enter');ok('Entrée au dernier : corrigé et juste',await p.textContent('#bil h2').catch(()=>'')==='Tout est juste');
ok('1 sur 2 : encore une',(await p.textContent('#bil')).includes('Encore une réussite'));ok('bouton principal : type suivant',await p.textContent('#bil .btn.main')==='Type suivant');
await p.keyboard.press('Enter');x=await etat(p);ok('Entrée sur le bouton : type suivant = or',x.id==='or');
// signe
await p.click('[data-a=home]');await p.click('[data-t=crec]');for(let k=0;k<30;k++){x=await etat(p);e=exo(x);if(e.p[0].v<0&&e.p[1].v>0)break;await p.click('[data-a=home]');await p.click('[data-t=crec]')}
await p.fill('#r0',G.F(-e.p[0].v));await p.fill('#r1',String(e.p[1].v));await p.fill('#r2',String(Math.abs(e.p[2].v)));if(e.p[2].v<0)await p.click('[data-s="2"]');await p.locator('[name=r3]').nth(e.p[3].v).check({force:true});
ok('bouton ± garde le nombre',e.p[2].v>=0||(await p.inputValue('#r2')).startsWith('−'));await p.click('[type=submit]');
ok('signe faux signalé',(await p.locator('.qu').first().textContent()).includes('le signe est faux'));ok('milliers sans point et ± acceptés',await p.textContent('#bil h2')==='3 sur 4');
await p.click('[data-a=home]');await p.click('[data-t=crec]');await p.click('[data-s="0"]');ok('± sur un champ vide',await p.inputValue('#r0')==='−');await p.click('[data-s="0"]');ok('± deux fois = vide',await p.inputValue('#r0')==='');
// arbres : quatre de suite
await p.click('[data-a=home]');await p.click('[data-m=bio]');ok('onglet Bio',await p.getAttribute('[data-m=bio]','aria-pressed')==='true');await p.click('[data-t=arbol]');
for(let k=1;k<=4;k++){e=exo(await etat(p));const n=await p.locator('.arb rect,.arb circle').count(),t=G.ARB.find(a=>a.x[0]===e.s[0]&&a.x.length===e.s.length-1&&a.i.length===n);if(!t)ok('dessin complet',false);await remplir(p,e);await p.click('[type=submit]');if(k<4){ok(`arbre ${k} : encore ${4-k}`,(await p.textContent('#bil p')).includes(k===3?'Encore une réussite':`Encore ${4-k} réussites`)&&await p.textContent('#bil .btn.main')==='Un autre arbre');await p.click('#bil .btn.main')}}
ok('arbres acquis',(await p.textContent('#bil p')).includes('acquis')&&await p.textContent('#bil .btn.main')==='Type suivant');
await p.click('[data-a=home]');ok('Bio : 1 type acquis sur 19',(await p.textContent('.cap')).replace(/\s+/g,' ').includes('1type acquis sur 19'));
await p.waitForTimeout(1000);ok('base : arbol 4',base.docs['progreso/calc'].q.arbol[0]===4);
// lecture
await p.click('[data-a=lire]');ok('lecture : 19 types',await p.locator('.lit').count()===19);await p.click('[data-a=tous]');ok('tous les exemples ouverts',await p.locator('details[open]').count()===24);for(const o of await debords(p))ok('lecture '+o,false);
await p.click('[data-a=home]');
// un autre appareil a fait mieux
base.docs['progreso/calc'].q.rr=[2,9,8,Date.now()+5000];await p.goto('about:blank');await p.goto(URL+'#epi');await p.waitForTimeout(500);ok('le plus récent gagne',await p.textContent('[data-t=rr] .st')==='Acquis');ok('lien #epi',await p.getAttribute('[data-m=epi]','aria-pressed')==='true');
await p.goto('about:blank');await p.goto(URL+'#bio');await p.waitForTimeout(300);ok('lien #bio',await p.getAttribute('[data-m=bio]','aria-pressed')==='true');
// tout acquis
base.docs['progreso/calc'].q=Object.fromEntries(G.T.map((t,i)=>[t.id,[4,4,4,Date.now()+9000+i]]));await p.reload();await p.waitForTimeout(400);ok('tout acquis : message',(await p.textContent('#app')).includes('Tout est acquis'));ok('repart du plus ancien',(await p.textContent('.big1')).includes('Un carácter'));
console.log(r,'raté(s), erreurs',JSON.stringify(err),'écritures',base.ecrits);await b.close();
