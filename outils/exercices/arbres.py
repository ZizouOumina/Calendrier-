# Arbres généalogiques : simulés par hérédité, gardés si une seule hérédité explique le dessin (vraisemblance).
# python3 outils/exercices/arbres.py 8 <sortie.json>   → à coller dans la page, à la place de « const ARB=[…]; »
import random, json, sys
Q=0.01
MODES=['AD','AR','XD','XR','Y','MT']
class P:
    __slots__=('s','a','g','pt','ch','gen','x','n','geno')
    def __init__(o,s,gen): o.s=s;o.gen=gen;o.a=0;o.pt=None;o.ch=[];o.x=0;o.n=0;o.geno=0
def genos(m,s):
    if m in('AD','AR'): return (0,1,2)
    if m in('XD','XR'): return (0,1) if s=='H' else (0,1,2)
    if m=='Y': return (0,1) if s=='H' else (0,)
    return (0,1)
def prior(m,s,g):
    if m in('AD','AR') or (m in('XD','XR') and s=='M'): return [(1-Q)**2,2*Q*(1-Q),Q*Q][g]
    if m=='Y' and s=='M': return 1.0
    return [1-Q,Q][g]
def pen(m,s,g):
    if m=='AD': return g>=1
    if m=='AR': return g==2
    if m=='XD': return g>=1
    if m=='XR': return (g==1) if s=='H' else g==2
    return g==1
def gam(n,g):   # probabilité que le gamète porte l'allèle, n copies possibles
    return g/2
def trans(m,sc,gc,gf,gm):
    if m in('AD','AR'):
        a,b=gf/2,gm/2; return [(1-a)*(1-b),a*(1-b)+b*(1-a),a*b][gc]
    if m in('XD','XR'):
        b=gm/2
        if sc=='H': return [1-b,b][gc]
        return [(1-gf)*(1-b),gf*(1-b)+b*(1-gf),gf*b][gc]
    if m=='Y':
        if sc=='H': return 1.0 if gc==gf else 0.0
        return 1.0
    return 1.0 if gc==gm else 0.0
def down(m,i,g):
    if pen(m,i.s,g)!=bool(i.a): return 0.0
    if not i.pt: return 1.0
    t=0
    for gp in genos(m,i.pt.s):
        if pen(m,i.pt.s,gp)!=bool(i.pt.a): continue
        v=prior(m,i.pt.s,gp); gf,gm=(g,gp) if i.s=='H' else (gp,g)
        for c in i.ch:
            v*=sum(trans(m,c.s,gc,gf,gm)*down(m,c,gc) for gc in genos(m,c.s))
            if not v: break
        t+=v
    return t
def lik(m,r): return sum(prior(m,r.s,g)*down(m,r,g) for g in genos(m,r.s))
def pick(ps):
    r=random.random()
    for v,p in ps:
        r-=p
        if r<0: return v
    return ps[-1][0]
def simule(m):
    # couple fondateur : l'un atteint (ou porteur pour AR / XR)
    r=P('H',1); r.pt=P('M',1); f,mo=r,r.pt
    if m=='AD': (random.choice([f,mo])).geno=1
    elif m=='AR': f.geno=mo.geno=1
    elif m=='XD': 
        if random.random()<.6: f.geno=1
        else: mo.geno=1
    elif m=='XR':
        if random.random()<.5: mo.geno=1
        else: f.geno=1
    elif m=='Y': f.geno=1
    else: mo.geno=1
    def enfants(i,n):
        gf,gm=(i.geno,i.pt.geno) if i.s=='H' else (i.pt.geno,i.geno)
        for _ in range(n):
            c=P(random.choice('HM'),i.gen+1)
            c.geno=pick([(g,trans(m,c.s,g,gf,gm)) for g in genos(m,c.s)]); i.ch.append(c)
    enfants(r,random.randint(3,5))
    for c in r.ch:
        if random.random()<.55:
            c.pt=P('M' if c.s=='H' else 'H',2)
            if m=='AR' and c.geno==1 and random.random()<.7: c.pt.geno=1
            enfants(c,random.randint(1,4))
    if random.random()<.45:
        cand=[g for c in r.ch for g in c.ch]
        if cand:
            g=random.choice(cand); g.pt=P('M' if g.s=='H' else 'H',3); enfants(g,random.randint(1,3))
    return r
def tous(r):
    o=[]
    def v(i):
        o.append(i)
        if i.pt: o.append(i.pt)
        for c in i.ch: v(c)
    v(r); return o
def place(r):
    # largeur en cases ; le conjoint à droite de la personne
    def w(i):
        own=2 if i.pt else 1
        return max(own,sum(w(c) for c in i.ch))
    def pos(i,x0):
        W=w(i); own=2 if i.pt else 1
        if i.ch:
            cw=sum(w(c) for c in i.ch); x=x0+(W-cw)/2
            for c in i.ch: pos(c,x); x+=w(c)
            xs=[c.x for c in i.ch]; mid=(min(xs)+max(xs))/2
            i.x=min(max(mid-.5,x0),x0+W-own)
            i.pt.x=i.x+1
        else:
            i.x=x0+(W-own)/2
            if i.pt: i.pt.x=i.x+1
    pos(r,0); return w(r)
ROM=['','I','II','III','IV']
def numerote(l):
    for g in range(1,5):
        for k,i in enumerate(sorted([i for i in l if i.gen==g],key=lambda i:i.x)): i.n=k+1
def nom(i): return f'{ROM[i.gen]}-{i.n}'
def et(l):
    l=[nom(i) for i in l]
    return l[0] if len(l)==1 else ', '.join(l[:-1])+' y '+l[-1]
def fam(l):  # (père, mère, enfants)
    return [((i,i.pt) if i.s=='H' else (i.pt,i))+(i.ch,) for i in l if i.pt and i.ch]
def explique(m,l):
    F=fam(l); A=[i for i in l if i.a]; e=[]
    ah=[i for i in A if i.s=='H']; am=[i for i in A if i.s=='M']
    gens={i.gen for i in l}; ga={i.gen for i in A}
    if m=='AD':
        vv=[(p,c) for p,q,ch in F for c in ch if p.a and not q.a and c.s=='H' and c.a]
        if not(vv and am and ga==gens): return None
        if any(c.a and not(p.a or q.a) for p,q,ch in F for c in ch): return None
        sans=[(p,q) for p,q,ch in F if (p.a or q.a) and any(not c.a for c in ch)]
        if not sans: return None
        p,c=vv[0]
        return ['Hay enfermos en **todas las generaciones**, y cada enfermo tiene un progenitor enfermo: es dominante.',
                f'El varón {nom(p)} la pasa a su hijo {nom(c)}. De varón a varón: no va ligada al X ni es mitocondrial.',
                'Enferman hombres y mujeres: no va ligada al Y.']
    if m=='AR':
        h=[(p,q,c) for p,q,ch in F for c in ch if c.a and not p.a and not q.a and c.s=='M']
        if not h: return None
        p,q,c=h[0]
        return [f'{nom(p)} y {nom(q)} están **sanos** y tienen una hija enferma ({nom(c)}): es recesiva y los dos son **portadores**.',
                f'No va ligada al X: una mujer enferma recibiría un alelo de su padre, y {nom(p)} estaría enfermo.']
    if m=='XR':
        if am or len(ah)<3: return None
        h=[(q,c) for p,q,ch in F for c in ch if c.a and not p.a and not q.a]
        if len(h)<2: return None
        if any(p.a and c.a and c.s=='H' for p,q,ch in F for c in ch): return None
        meres=[]; 
        for q,c in h:
            if q not in meres: meres.append(q)
        r=['Solo enferman **varones**.',
           (f'La madre {nom(meres[0])} está sana: es **portadora**.' if len(meres)==1 else f'Las madres {et(meres)} están sanas: son **portadoras**.')]
        pa=[p for p,q,ch in F if p.a and any(c.s=='H' for c in ch)]
        r.append(f'El varón enfermo {nom(pa[0])} no la pasa a ningún hijo varón: no va ligada al Y.' if pa else 'Los enfermos tienen el padre sano: no va ligada al Y.')
        return r
    if m=='XD':
        h=[(p,[c for c in ch if c.s=='M'],[c for c in ch if c.s=='H']) for p,q,ch in F if p.a and not q.a]
        h=[(p,d,s) for p,d,s in h if d and s and all(c.a for c in d) and not any(c.a for c in s)]
        k=[(q,[c for c in ch if c.a],[c for c in ch if not c.a]) for p,q,ch in F if q.a and not p.a]
        k=[z for z in k if z[1] and z[2]]
        if not h or not k: return None
        p,d,s=h[0]; q,a,b=k[0]
        return [f'El varón {nom(p)} la pasa a '+(f'**todas sus hijas** ({et(d)})' if len(d)>1 else f'**su hija** ({et(d)})')+' y a **ningún hijo varón**'+f' ({et(s)}).',
                f'La mujer {nom(q)} tiene hijos enfermos ({et(a)}) y sanos ({et(b)}).',
                'Con una autosómica dominante, el padre también la pasaría a hijos varones.']
    if m=='Y':
        if am or len(ah)<4: return None
        F2=[(p,ch) for p,q,ch in F if p.a]
        filles=[c for p,ch in F2 for c in ch if c.s=='M']
        fm=[(q,[c for c in ch if c.s=='H']) for p,q,ch in F if not p.a]
        fm=[z for z in fm if z[1]]
        if len(filles)<2 or not fm or len(F2)<2: return None
        if any(c.a==0 for p,ch in F2 for c in ch if c.s=='H'): return None
        return ['Solo enferman **varones**, y cada enfermo la pasa a **todos sus hijos varones**.',
                f'Las hijas están sanas y no la transmiten: '+(f'{et(fm[0][1])}, hijo de {nom(fm[0][0])}, está sano.' if len(fm[0][1])==1 else f'{et(fm[0][1])}, hijos de {nom(fm[0][0])}, están sanos.'),
                'De varón a varón: no va ligada al X.']
    if m=='MT':
        k=[(q,ch) for p,q,ch in F if q.a and not p.a]; h=[(p,ch) for p,q,ch in F if p.a and not q.a]
        if not k or not h: return None
        q,ch=max(k,key=lambda z:len(z[1])); p,cs=max(h,key=lambda z:len(z[1]))
        if len(ch)<3 or len({c.s for c in ch})<2 or len(cs)<2: return None
        return [f'La mujer {nom(q)} la pasa a **todos sus hijos**, varones y mujeres ({et(ch)}).',
                f'El varón {nom(p)} está enfermo, pero sus hijos ({et(cs)}) están sanos: los varones no la transmiten.']
random.seed(20261229)
SEUIL=.97; N=int(sys.argv[1]) if len(sys.argv)>1 else 8
out=[]; stats={}
for m in MODES:
    pris=[]; formes=set(); essais=0
    while len(pris)<N and essais<400000:
        essais+=1
        r=simule(m); l=tous(r)
        if not 9<=len(l)<=17: continue
        for i in l: i.a=int(pen(m,i.s,i.geno))
        if m!='XR' and sum(i.a for i in l)<(2 if m=='AR' else 4): continue
        W=place(r)
        if W>8: continue
        numerote(l)
        x=explique(m,l)
        if not x: continue
        L={k:lik(k,r) for k in MODES}; tot=sum(L.values())
        if L[m]/tot<SEUIL: continue
        cle=json.dumps([[i.gen,i.s,i.a] for i in l])
        if cle in formes: continue
        # variété : pas deux arbres de même taille de fratrie et même fondateur atteint plus de deux fois
        sig=(len(r.ch),r.a,r.pt.a,max(i.gen for i in l))
        if sum(1 for z in pris if z[0]==sig)>=3: continue
        formes.add(cle)
        idx={id(i):k for k,i in enumerate(l)}
        f=[[idx[id(i)],idx[id(i.pt)],[idx[id(c)] for c in i.ch]] for i in l if i.pt]
        pris.append((sig,{'m':MODES.index(m),'w':W,'i':[[i.gen,round(i.x,2),0 if i.s=='H' else 1,i.a,i.n] for i in l],'f':f,'x':x},round(L[m]/tot,4)))
    stats[m]=(len(pris),essais,[z[2] for z in pris],[len(z[1]['i']) for z in pris])
    out+=[z[1] for z in pris]
json.dump(out,open(sys.argv[2],'w',encoding='utf8'),ensure_ascii=False,separators=(',',':'))
for m,v in stats.items(): print(m,v)
print(len(out),'arbres',len(json.dumps(out,ensure_ascii=False,separators=(',',':'))),'octets')
for o in (out[0],out[N],out[2*N],out[3*N],out[4*N],out[5*N]): print(MODES[o['m']],o['x'])
