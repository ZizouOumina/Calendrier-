import {createRequire} from 'module';import fs from 'fs';const require=createRequire('/usr/lib/node_modules/');
export const {chromium}=require('playwright');
export const FICHIER=process.argv[2],URL='file://'+FICHIER;
const h=fs.readFileSync(FICHIER,'utf8'),a=h.match(/const ARB=(\[.*?\]);\n/s)[0],g=h.slice(h.indexOf('/* GÉNÉRATEURS : DÉBUT */'),h.indexOf('/* GÉNÉRATEURS : FIN */'));
export const G=new Function(a+g+'\nreturn{T,RND,F,K,frac,GR,ARB,rango}')();
export const exo=x=>G.T.find(t=>t.id===x.id).gen(G.RND(x.s));
export const etat=p=>p.evaluate(()=>JSON.parse(localStorage.getItem('calc-cours')));
export const prog=p=>p.evaluate(()=>JSON.parse(localStorage.getItem('calc-prog')||'{}'));
// remplit comme un élève : style 0 = virgule, 1 = point sans milliers, 2 = fraction pour une probabilité
// réponse écrite : 0 = forme de la correction, 1 = autre forme admise, en minuscules, tiret long, point final, 2 = espaces en trop ; fausse = une ponctuation en moins
const ecrit=(q,style,faux)=>{const t=q.a[style===1?q.a.length-1:0];if(faux)return/[.,;:]/.test(q.a[0])?q.a[0].replace(/[.,;:]/,''):q.a[0].replace(' ',', ');return style===1?t.toLowerCase().replace(/-/g,'–')+'.':style===2?'  '+t.replace(/ /g,'  ')+' ':t};
const numeros=(q,style,faux)=>{const l=faux?[...q.c.slice(0,-1),q.c.at(-1)+1]:q.c;return style===1?`(${l.join(',')})`:style===2?l.join(', '):G.rango(l)};
export async function remplir(p,e,style=0,faux=-1){
  for(let i=0;i<e.p.length;i++){const q=e.p[i];
    if(q.o){const v=i===faux?(q.v+1)%q.o.length:q.v;await p.locator(`[name=r${i}]`).nth(v).check({force:true});continue}
    if(q.a||q.c){await p.fill(`#r${i}`,(q.a?ecrit:numeros)(q,style,i===faux));continue}
    let v=i===faux?(q.v===0?7:q.v*1.37+3):q.v,t;if(q.pr&&i===faux)v=q.v===50?20:50;
    if(q.pr)t=style===2&&i!==faux?G.frac(v):style===1?String(+v.toFixed(2)):G.K(v)+(style===0?'':' %');else t=style===1?v.toFixed(q.d||0):G.F(v,q.d||0);
    await p.fill(`#r${i}`,t)}
}
export const debords=p=>p.evaluate(()=>{const o=[];if(document.documentElement.scrollWidth>innerWidth)o.push('page '+document.documentElement.scrollWidth+' > '+innerWidth);for(const t of document.querySelectorAll('.tw'))if(t.offsetParent&&t.scrollWidth>t.clientWidth+1)o.push('tableau '+t.scrollWidth+' > '+t.clientWidth);
  for(const b of document.querySelectorAll('button,.op,.ch input,.ch textarea,summary')){const r=b.getBoundingClientRect();if(r.width&&(r.height<43.5||r.width<43.5))o.push('petite cible '+(b.textContent||b.id).trim().slice(0,30)+' '+Math.round(r.width)+'×'+Math.round(r.height))}
  for(const e of document.querySelectorAll('#app *')){if(!e.childElementCount&&e.textContent.trim()&&e.offsetParent!==null){const f=parseFloat(getComputedStyle(e).fontSize);if(f<13&&!e.closest('svg'))o.push('petit texte '+f+' '+e.textContent.slice(0,30))}}
  for(const s of document.querySelectorAll('.arb')){const k=s.getBoundingClientRect().width/s.viewBox.baseVal.width;const f=Math.round(17*k*10)/10;if(f<12)o.push('texte de l\'arbre '+f)}
  for(const t of document.querySelectorAll('.ch textarea'))if(t.scrollHeight>t.clientHeight+2)o.push('réponse cachée dans '+t.id+' '+t.scrollHeight+' > '+t.clientHeight);
  return[...new Set(o)]});
