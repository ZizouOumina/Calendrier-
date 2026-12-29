# Refait chaque exercice à partir du seul texte de l'énoncé, sans rien lire du générateur.
# python3 -I outils/exercices/juge.py <dossier où essai.cjs a écrit essai.json>
import json,os,re,sys,itertools
from fractions import Fraction as Q
from collections import Counter
D=json.load(open(sys.argv[1]+'/essai.json',encoding='utf8'))
def f(s): return float(s.replace('.','').replace(',','.'))
NB=r'\d{1,3}(?:\.\d{3})+(?:,\d+)?|\d+(?:,\d+)?'
gras=lambda s:[f(m) for m in re.findall(r'\*\*('+NB+r')',s)]
net=lambda s:s.replace('*','')
def pct(a,b): return float(100*Q(int(a))/Q(int(b)))
def lee(v): return 'Factor de riesgo' if v>1+1e-9 else 'Factor de protección' if v<1-1e-9 else 'No hay asociación'
def cr(g,h):  # croisement de deux génotypes d'un gène, par énumération
    return Counter(''.join(sorted(x+y)) for x in g for y in h)
def deux(g,h): # deux gènes : les 16 cases du tableau de Punnett
    ga=lambda z:[a+b for a in z[:2] for b in z[2:]]
    return Counter(''.join(sorted(x[0]+y[0]))+''.join(sorted(x[1]+y[1])) for x in ga(g) for y in ga(h))
GC=dict(zip([a+b+c for a in 'UCAG' for b in 'UCAG' for c in 'UCAG'],'Phe Phe Leu Leu Ser Ser Ser Ser Tyr Tyr stop stop Cys Cys stop Trp Leu Leu Leu Leu Pro Pro Pro Pro His His Gln Gln Arg Arg Arg Arg Ile Ile Ile Met Thr Thr Thr Thr Asn Asn Lys Lys Ser Ser Arg Arg Val Val Val Val Ala Ala Ala Ala Asp Asp Glu Glu Gly Gly Gly Gly'.split()))
ORD='AB0'
def grupo(al):
    s=set(al)-{'i'}; return 'AB' if len(s)==2 else ('A' if 'A' in s else 'B' if 'B' in s else '0')
GEN=[('A','A'),('A','i'),('B','B'),('B','i'),('A','B'),('i','i')]
# --- Doc : références, citations, PICO, plans d'étude, revues, recherche
REVUES={'J Dent Res','Br Dent J','Int Dent J','J Dent','J Endod','J Periodontol','J Clin Periodontol','Caries Res','N Engl J Med','Oral Dis'}
T7=open(os.path.dirname(os.path.abspath(__file__))+'/../../projets-claude/projet-dentaire/fiches/revision/documentacion/tema-7.md',encoding='utf8').read().split('\n')
SYN=[{'caries','"tooth decay"'},{'child*','teenager*'},{'periodontitis','"gum disease"'},{'smoking','tobacco'},{'bruxism','"tooth grinding"'},{'stress','anxiety'},{'bullying','cyberbullying'},{'prevention','intervention*'},{'implant*','prosthe*'},{'diabetes','diabetic*'},{'"oral cancer"','"mouth neoplasms"'},{'screening','"early diagnosis"'}]
def autores(s):  # « Rossi, D., Moreau, P.A. and Soler, C. » → « Rossi D, Moreau PA, Soler C »
    L=re.findall(r"([A-Z][a-z]+), ((?:[A-Z]\.)+)",s); assert L and re.sub(r"[A-Z][a-z]+, (?:[A-Z]\.)+|, | and ",'',s)=='',s
    return ', '.join(a+' '+b.replace('.','') for a,b in L)
def courte(p,q):  # 312-318 → 312-8, comme « 435-9 » dans l'exercice du cours
    if len(p)!=len(q): return q
    for k in range(len(q)):
        if p[k]!=q[k]: return q[k:]
def h_de(l):
    k=0
    while sum(c>=k+1 for c in l)>=k+1: k+=1
    return k
AUT=r'[A-Z][a-z]+ [A-Z]{1,2}(?:, [A-Z][a-z]+ [A-Z]{1,2})*'
def doc(i,x,n,R):
    c=x['c']; q=x['p']; une=lambda k,test:[o for o in q[k]['o'] if test(o)]
    def seule(k,test): L=une(k,test); assert len(L)==1,(q[k]['q'],L); return L[0]
    if i=='vart':
        au,y,ti,rv,v,no,p,z=re.fullmatch(r"(.*) \((\d{4})\), '(.*)', (.*), vol\. (\d+), no\. (\d+), pp\. (\d+)-(\d+)",c).groups(); ab=re.search(r'revista: (.*?)\.$',n)[1]; assert ab in REVUES and ab[0]==rv[0]
        return [{autores(au)},{f'{ti}. {ab}. {y};{v}{m}:{p}-{f_}' for m in ('('+no+')','') for f_ in (z,courte(p,z))}]
    if i=='vlib':
        au,y,re_=re.fullmatch(r"(.*) \((\d{4})\), (.*)",c).groups(); L=re_.split(', '); ed=L.pop(1).replace(' edition','') if 'edition' in L[1] else ''; ti,edi,lu=L
        return [{autores(au)},{f"{ti}. {ed+' ed. ' if ed else ''}{lu}: {edi}; {y}"}]
    if i=='vcap':
        au,y,tc,ed,s,ti,edi,lu,p,z=re.fullmatch(r"(.*) \((\d{4})\), '(.*)', in (.*) \((eds?)\.\), ([^,]*), ([^,]*), ([^,]*), pp\. (\d+)-(\d+)",c).groups(); assert (s=='eds')==(' and ' in ed) and not {a.split()[0] for a in autores(au).split(', ')}&{a.split()[0] for a in autores(ed).split(', ')}
        return [{f'{autores(au)}. {tc}'},{f"In: {autores(ed)}, editor{'s' if s=='eds' else ''}. {ti}"},{f'{lu}: {edi}; {y}. p. {p}-{f_}' for f_ in (z,courte(p,z))}]
    if i=='vcual':
        A=re.compile(r'[A-C] · '+AUT+r'\. [^."]+\. ([^.]+)\. \d{4};\d+\(\d+\):\d+-\d+\.'); L=re.compile(r'[A-C] · '+AUT+r'\. [^.]+\. (London|New York|Boston|Madrid|Berlin|Paris|Dublin|Lisbon): [^.:;]+; \d{4}\.')
        return [seule(0,lambda o:(m:=A.fullmatch(o)) and m[1] in REVUES),seule(1,lambda o:L.fullmatch(o))]
    if i=='estilo':
        def st(s):
            if s.startswith('«'):
                p=re.search(r'\((.*)\)',s)[1]; return 'Vancouver' if re.fullmatch(r'\d+(, \d+-\d+)?',p) else 'APA' if re.search(r', \d{4}$',p) else 'Harvard'
            return 'APA' if ' & ' in s else 'Harvard' if re.match(r'[A-Z][a-z]+, (?:[A-Z]\.)+ and ',s) else 'Vancouver'
        return [st(z['q']) for z in q]
    if i=='cnum':
        k=0;o=[]
        for m in re.finditer(r'(?:([A-Z][a-z]+) )?\(([^)]*)\)',c):
            z=len(re.findall(r'\b(?:19|20)\d\d\b',m[2])); o.append(list(range(k+1,k+z+1))); k+=z; assert q[len(o)-1]['q'] in c
        return o+[k]
    if i=='cran':
        nu=int(re.search(r'«\w+ \((\d+)\)',n)[1]); G=set()
        for z in re.search(r'confirman \((.*?)\)',n)[1].split(', '): a,_,b=z.partition('-'); G|=set(range(int(a),int(b or a)+1))
        assert nu not in G; return [len(G),nu,'Sí' if int(re.search(r'\d+',q[2]['q'])[0]) in G else 'No']
    if i=='orden': L=re.findall(r'\(([A-Z][a-z]+), \d{4}\)',c); assert len(set(L))==4; return [L[0],L[-1],min(L),max(L)]
    if i=='pico':
        d={z[1]:z[0] for z in R}; e=n.strip('«»'); P=re.match(r'En (.*?), ¿',e)[1]; reste=e[e.index('¿')+1:]
        ty='Prognosis' if re.match(r'(qué riesgo|cuál es|cuántos)',reste) else 'Etiología' if re.search(r'aumenta el riesgo|favorecen? ',reste) else 'Diagnosis' if re.search(r'detecta|diagnostica|precisa',reste) else 'Tratamiento'
        o=[z for z in d if z!=P]
        if ty=='Prognosis': I=[z for z in o if (m:=re.search(r'\d+',z)) and m[0] in e]; C=[z for z in o if z=='irrelevante']
        else: I=[z for z in o if reste.startswith(z)]; C=[z for z in o if z not in I and (re.search(r'(que|como) '+re.escape(z),reste) if ty in('Diagnosis','Tratamiento') else re.match(r'no |trabajar de día|dormirse sin',z))]
        assert len(I)==len(C)==1,(e,I,C); O=[z for z in o if z not in I+C]; assert len(O)==1; return [d[P],d[I[0]],d[C[0]],d[O[0]],ty]
    if i=='dise':
        d=('RCT cruzado' if 'El azar decide' in n and 'prueban' in n else 'RCT de grupos paralelos') if 'azar' in n else 'Transversal' if 'una sola visita' in n else 'Cohorte prospectiva' if 'Se recluta hoy' in n and 'Se les sigue' in n else 'Cohorte retrospectiva' if 'archivos' in n and 'hasta hoy' in n else 'Caso-control' if re.search(r'pacientes con (.*?) y a \d+ personas sin \1',n) else '?'
        return ['Interviene' if 'RCT' in d else 'Solo observa','Solo el presente' if d=='Transversal' else 'Del presente al pasado' if d in('Cohorte retrospectiva','Caso-control') else 'Del presente al futuro',d]
    if i=='vari':
        ex,ob=re.fullmatch(r'Experimento\. (.*) Observación\. (.*)',n).groups(); nu=lambda z:re.sub(r'^(el|la|los|las) ','',z); med=re.split(r'[Ss]e (?:mide|cuentan|compara)',ex)[-1]; fijo=re.findall(r'mism[oa]s? (?:tipo de |régimen de )?(\w+)',ex)+re.findall(r'(\w+)s iguales',ex)
        VD=seule(0,lambda o:nu(o).split()[0] in med); K=seule(0,lambda o:nu(o) in fijo); assert VD!=K; VI=seule(0,lambda o:o not in(VD,K))
        return [VI,VD,seule(2,lambda o:o!='la lectura' and not any(p_[:5].lower() in ob.lower() for p_ in nu(o).split() if len(p_)>3))]
    if i=='prec':
        V=f(re.search(r'es ('+NB+')',n)[1]); W=[[f(z[k]) for z in R] for k in(1,2)]; M=[sum(w)/5 for w in W]; D=[abs(m-V) for m in M]; E=[max(w)-min(w) for w in W]; assert abs(D[0]-D[1])>.3 and abs(E[0]-E[1])>.3
        return M+['A' if D[0]<D[1] else 'B','A' if E[0]<E[1] else 'B']
    if i=='fi':
        y=int(re.search(r'JCR de (\d{4})',n)[1]); ci=f(re.search(r'recibido ('+NB+') citas',n)[1]); H=dict(zip(map(int,x['tab'][0][1:]),map(f,R[0][1:]))); v=ci/(H[y-1]+H[y-2]); o=f(re.search('FI de ('+NB+')',q[1]['q'])[1]); assert abs(v-o)>.25; return [v,'Esta' if v>o else 'La otra']
    if i=='cuar': N,p=map(int,re.findall(r'\d+',n)); k=N//4; z=(p-1)//k; assert N%4==0; return [k,f'Q{z+1}',['25 % superior','Media-alta','Media-baja','25 % inferior'][z]]
    if i=='hin': A,B=[list(map(int,z.split(', '))) for z in re.findall(r'[AB]: ([\d, ]+)\.',n)]; assert sum(A)!=sum(B); return [h_de(A),h_de(B),'A' if sum(A)>sum(B) else 'B']
    if i=='ecu':
        def bon(o):
            m=re.fullmatch(r'[A-D] · \((.+?) OR (.+?)\) AND \((.+?) OR (.+?)\)(?: NOT (.+))?',o); return bool(m) and {m[1],m[2]} in SYN and {m[3],m[4]} in SYN and bool(m[5])==('no quieres' in n)
        return [seule(0,bon)]+['Más' if 'OR' in z['q'] or 'asterisco' in z['q'] else 'Menos' for z in q[1:]]
    if i=='trunc':
        ra=re.search(r'Escribes (\w+)∗',n)[1]; L=re.search(r'artículos: (.*)\.$',n)[1].split(' · '); assert len(set(L))==len(L); return [sum(z.startswith(ra) for z in L),seule(1,lambda o:not o.startswith(ra))]
    if i=='crib': w,p,d,a,b,k=[f(z) for z in re.findall(NB,n)]; return [w+p-d,w+p-d-a,w+p-d-a-b-k]
    if i=='frase':
        def sec(s):
            s=s.strip('«»'); T=[k for k,l in enumerate(T7) if '«'+s+'»' in l and l.startswith('|')]; assert len(T)==1,(s,T); k=T[0]
            while not T7[k].startswith('### Los '): k-=1
            return next(z for z in('Introducción','Metodología','Resultados y Discusión','Conclusiones') if z in T7[k]).replace('Discusión','discusión')
        return [sec(z['q']) for z in q]
    if i=='tipo': return [None]*4  # deux listes courtes, relues à la main
    raise KeyError(i)
def solve(x):
    i=x['id'];e=x['e'];t=x['tab'];n=net(e);g=gras(e);R=t[1] if t else None
    c=lambda r,k:f(net(R[r][k]))
    if i=='rr':
        N1,N0=g[0],g[1]
        if t: a,b0=c(0,1),c(1,1); assert a+c(0,2)==N1 and b0+c(1,2)==N0
        else: a,b0=g[2],g[3]
        v=(a/N1)/(b0/N0); return [100*a/N1,100*b0/N0,v,lee(v)]
    if i=='or': v=(c(0,1)/c(1,1))/(c(0,2)/c(1,2)); return [v,lee(v)]
    if i=='dis':
        if 'Nadie está enfermo' in n: return ['RR',(g[2]/g[0])/(g[3]/g[1])]
        P,H,a,b=g; return ['OR',(a/(P-a))/(b/(H-b))]
    if i=='inv':
        v=(c(0,1)/c(1,1))/(c(0,2)/c(1,2)); assert x['p'][0]['q'].endswith('«'+R[0][0]+'»') and x['p'][1]['q'].endswith('«'+R[1][0]+'»'); return [v,1/v,lee(v)]
    if i=='ic':
        L=[[f(z) for z in re.findall(NB,r[2])] for r in R]; o=['Riesgo' if a>1 else 'Protección' if b<1 else 'No significativo' for a,b in L]
        w=[b-a for a,b in L]; assert sorted(w)[1]-min(w)>.02; assert all(a<f(r[1])<b for (a,b),r in zip(L,R)); return o+[R[w.index(min(w))][0]]
    if i=='media': N,X,s=g; m=1.96*s/N**.5; return [m,X-m,X+m]
    if i=='ia': N,P,k=g[0],g[1],g[3] if len(g)>3 else g[2]; return [N-P,100*k/(N-P),100*(P+k)/N]
    if i=='di':
        y=[c(r,1) for r in range(len(R))];k=sum('Sí' in r[2] for r in R); assert len(R)==g[0]; return [100*k/len(R),sum(y),100*k/sum(y)]
    if i=='trab':
        y0,D0=int(re.search(r'enero de (\d{4})',n).group(1)),int(re.search(r'\((\d+) años\)',n).group(1)); fin=int(re.search(r'diciembre de (\d{4})',n).group(1)); assert fin-y0+1==D0
        q=int(re.search(r'(\d{4})$',x['p'][0]['q']).group(1)); A=[int(r[1]) if r[1].isdigit() else None for r in R]
        ris=0
        for a in A:
            for y in range(y0,fin+1):
                if a is None or y<a: ris+=1
        k=sum(a is not None for a in A); return [100*sum(a is not None and a<=q for a in A)/len(A),100*k/len(A),100*k/ris]
    if i=='preva':
        N,a,b=g[0],g[1],g[2]; cur=g[4] if 'curado' in n else 0; v=a+b-cur; return [v,v/N*10000]
    if i=='frec':
        F=[int(c(r,1)) for r in range(6)];N=sum(F);o=[N]
        for q in x['p'][1:]:
            q=q['q']
            if m:=re.match(r'Con (\d)',q): o.append(100*F[int(m[1])]/N)
            elif m:=re.match(r'Menos de (\d)',q): o.append(sum(F[:int(m[1])]))
            elif m:=re.match(r'(\d) \w+ o menos',q): o.append(100*sum(F[:int(m[1])+1])/N)
            elif m:=re.match(r'Entre (\d) y (\d)',q): o.append(100*sum(F[int(m[1]):int(m[2])+1])/N)
        return o
    if i=='mortal': N,B,d=g; return [1000*d/N,1000*(B-d)/N,'Crece' if B>d else 'Disminuye']
    if i=='infantil': B,a,b,_=g; return [1000*a/B,1000*b/B,1000*(a+b)/B]
    if i=='letal': N,k,m=g; return [10000*m/N,100*m/k]
    if i=='tmp':
        G=[c(0,1),c(0,2)];P=[f(z.replace(' %','')) for z in R[1][1:]];a,b=[p*q/100 for p,q in zip(G,P)]; return [a,b,'Igual' if abs(a-b)<1e-9 else 'En A' if a>b else 'En B']
    if i=='apvp':
        L,N=g[0],g[1]; v=sum(max(0,L-f(r[0].replace(' años','')))*f(r[1]) for r in R); return [v,1000*v/N]
    if i=='swa': T=sum(c(r,1) for r in range(3)); v=100*c(2,1)/T; return [T,v,'Adecuada' if v>70 else 'Mala']
    if i=='crec':
        B,d,I,E=g; cv,sm=B-d,I-E; ct=cv+sm; return [cv,sm,ct,'Disminuye' if ct<0 else 'Crece por los dos' if cv>0 and sm>0 else 'Crece solo por las migraciones' if sm>0 else 'Crece solo por los nacimientos']
    if i=='natal': N,M,W,B=g; assert W<M<N; return [1000*B/N,1000*B/W]
    if i=='migra': N,I,E=g; return [1000*I/N,1000*E/N,1000*(I-E)/N]
    if i=='masc': H,M=g; return [100*H/M,100*M/(H+M)]
    if i=='dep': j,a,s=c(0,1),c(1,1),c(2,1); return [100*j/a,100*s/a,100*(j+s)/a]
    if i=='ie': N,j,o=g; assert abs(100*o/N-12)>1.5; return [100*o/j,100*o/N,'Sí' if o/N>.12 else 'No']
    if i=='vejez': q,a,b,v=[c(r,1) for r in range(4)]; S=100*(b+v)/q; assert min(abs(S-30),abs(S-20))>1; return [100*v/(q+a+b+v),S,'Vieja' if S>30 else 'Joven' if S<20 else 'Madura']
    if i=='friz': a,b,_=g; v=100*a/b; assert min(abs(v-160),abs(v-60))>4; return [v,'Joven' if v>160 else 'Vieja' if v<60 else 'Madura']
    if i=='burg': a,b=g; v=100*a/b; return [v,'Estacionaria' if abs(v-100)<4 else 'Progresiva' if v>100 else 'Regresiva']
    if i=='sund': a,b,o=[c(r,1) for r in range(3)]; u,v=100*a/b,100*o/b; return [u,v,'Estacionaria' if abs(u-v)<3 else 'Progresiva' if u>v else 'Regresiva']
    if i=='mono':
        N=g[0]
        if 'dos plantas' in n: p=['Aa','Aa']; assert 'heterocigóticas' in n
        else:
            z=n[:n.index('Salen')]; u,w=z.split(' con otra ',1); p=['AA' if 'raza pura' in u else 'Aa' if 'heterocig' in u else '?', 'Aa' if 'heterocig' in w else 'aa']
        k=cr(*p); T=sum(k.values()); return [100*(T-k['aa'])/T,100*k['Aa']/T,N*k['aa']/T]
    if i=='retro':
        N=g[0]; r=g[2] if len(g)>2 else 0; dd='dos plantas' in n
        if len(g)>1: assert g[1]+r==N
        pr='Todos iguales' if r==0 else '1 : 1' if abs(r/N-.5)<.05 else '3 : 1' if abs(r/N-.25)<.05 else '?'
        return [pr,{(False,'Todos iguales'):'AA × aa',(False,'1 : 1'):'Aa × aa',(True,'3 : 1'):'Aa × Aa',(True,'Todos iguales'):'AA × AA o AA × Aa'}[(dd,pr)]]
    if i=='inter':
        ph=re.findall(r'(?:de flor|del grupo) (\w+)',n); o=[re.sub(r'^(Flor|Grupo) ','',q['q']) for q in x['p']]; G={o[0]:'XX',o[1]:'XY',o[2]:'YY'}; k=cr(G[ph[0]],G[ph[1]]); return [100*k[G[z]]/4 for z in o]
    if i=='gam':
        z=re.search(r'genotipo (\w{4})',n)[1]; L=[a+b for a in z[:2] for b in z[2:]]; q=x['p'][1]['q'][-2:]; return [len(set(L)),100*L.count(q)/4]
    if i in('dihib','geno'):
        a,b=re.search(r'Cruce (\w{4}) × (\w{4})',n).groups(); k=deux(a,b); T=sum(k.values()); assert T==16
        if i=='geno': return [100*k[q['q']]/T for q in x['p']]
        fe=Counter()
        for z,m in k.items(): fe[('Amarillas' if 'A' in z[:2] else 'Verdes')+(' lisas' if 'B' in z[2:] else ' rugosas')]+=m
        return [100*fe[q['q']]/T for q in x['p']]
    if i=='dint':
        a,b=re.search(r'Cruce (\w{4}) × (\w{4})',n).groups(); fe=Counter()
        for u in itertools.product(a[:2],a[2:],b[:2],b[2:]): col={'RR':'roja','BR':'rosa','BB':'blanca'}[''.join(sorted(u[0]+u[2]))]; fe[f"Flor {col}, hoja {'alargada' if 'A' in (u[1],u[3]) else 'pequeña'}"]+=1
        return [100*fe[q['q']]/16 for q in x['p']]
    if i=='ad':
        if 'los dos heterocigotos' in n: p=['Aa','Aa']
        else:
            h,m=re.match(r'Un hombre (.*?),? y una mujer (.*?),? esperan',n).groups(); G=lambda s:'aa' if s.startswith('san') else 'Aa' if 'de una mujer sana' in s or 'heteroc' in s else 'AA' if 'homoc' in s else '?'; p=[G(h),G(m)]
        k=cr(*p); v=100*(4-k['aa'])/4; return [v,v,v*v/100]
    if i=='ar':
        if 'tienen una hija con' in n and 'sanos' in n: p=['Aa','Aa']
        else:
            h,m=re.match(r'Un hombre (.*?),? y una mujer (.*?),? esperan',n).groups(); G=lambda s:'AA' if 'no portador' in s else 'Aa' if s.startswith('portador') or ('san' in s and 'hijo de una mujer con' in s) else 'aa' if s.startswith('con ') else '?'; p=[G(h),G(m)]
        k=cr(*p); return [25*k['aa'],25*k['Aa'],25*k['AA']]
    if i in('xr','xd'):
        m,h=re.match(r'Una mujer (.*?),? y un hombre (.*?) tienen',n).groups()
        if i=='xr': M='AA' if 'no portadora' in m else 'Aa' if m.startswith('portadora') or 'hija de un hombre con' in m else 'aa' if m.startswith('con ') else '?'; H='A' if h=='sano' else 'a'
        else: M='Aa' if 'hija de una mujer sana' in m or 'heteroc' in m else 'AA' if 'homoc' in m else 'aa' if m=='sana' else '?'; H='a' if h=='sano' else 'A'
        so=list(M); da=[''.join(sorted(H+z)) for z in M]
        if i=='xr': return [50*so.count('a'),50*da.count('aa'),50*da.count('Aa')]
        a,b=50*sum('A' in z for z in da),50*so.count('A'); return [a,b,(a+b)/2]
    if i=='ym':
        q=x['p'][2]['q']; pere=n.startswith('Un hombre')
        if 'ligada al Y' in n: return [100,0,100 if 'de sus hijos varones' in q else 0]
        if pere: return [0,0,0]
        return [100,100,100 if 'de sus hijas' in q else 0]
    if i=='ab0':
        h,m=re.match(r'Un hombre del grupo (.*?) y una mujer del grupo (.*?) tienen hijos',n).groups()
        def G(s):
            g0=re.match(r'AB|A|B|0',s)[0]
            if g0=='AB': return ('A','B')
            if g0=='0': return ('i','i')
            return (g0,g0) if 'homocig' in s else (g0,'i') if 'heterocig' in s or 'del grupo 0' in s else None
        k=Counter(grupo(z) for z in itertools.product(G(h),G(m))); return [25*k[z] for z in ['A','B','AB','0']]
    if i=='ab0p':
        m,h=re.findall(r'del grupo (AB|A|B|0)',n)[:2]
        return ['Sí' if any(grupo(a)==m and grupo(b)==p and any(grupo(z)==h for z in itertools.product(a,b)) for a in GEN for b in GEN) else 'No' for p in ['A','B','AB','0']]
    if i=='bomb':
        o=[]
        for r in R: al=['i','i'] if r[2]=='ii' else [z[1:] if z!='i' else 'i' for z in r[2].split(' ')]; o.append('0' if r[1]=='hh' else grupo(al))
        return o
    if i=='trans':
        k=re.search(r'del grupo (AB|A|B|0)',n)[1]; ag=lambda z:set(z)-{'0'}; an=lambda z:{'A','B'}-ag(z)
        return ['No' if (ag(k)&an(z) if n.startswith('Un donante') else ag(z)&an(k)) else 'Sí' for z in ['A','B','AB','0']]
    if i=='vntr':
        pa=lambda s:[int(z) for z in s.split('-')]
        if 'Padre:' in n:
            p,m=pa(re.search(r'Padre: ([\d-]+)',n)[1]),pa(re.search(r'Madre: ([\d-]+)',n)[1]); H={tuple(sorted(z)) for z in itertools.product(p,m)}; return ['Sí' if tuple(sorted(pa(q['q']))) in H else 'No' for q in x['p']]
        m,h=pa(re.search(r'Madre: ([\d-]+)',n)[1]),sorted(pa(re.search(r'Hijo: ([\d-]+)',n)[1])); ok=[o for o in x['p'][0]['o'] if any(sorted(z)==h for z in itertools.product(m,pa(o.split(': ')[1])))]; assert len(ok)==1,ok; return ok
    if i=='mut':
        o=[]
        for q in x['p']:
            z=re.match(r'(\w{3}) \((\w+)\) → (\w{3}) \((\w+)\)',net(q['q']))
            if not z: o.append('Frameshift'); continue
            a,A,b,B=z.groups(); assert GC[a]==A and GC[b]==B and sum(u!=v for u,v in zip(a,b))==1; o.append('Silenciosa' if A==B else 'Nonsense' if B=='stop' else 'Missense')
        return o
    if i=='arbol': return None
    if x['m']=='doc': return doc(i,x,n,R)
bad=Counter();ok=Counter()
for x in D:
    try: r=solve(x)
    except Exception as ex: bad[x['id']]+=1; print('!!',x['id'],x['s'],repr(ex)[:160],net(x['e'])[:200]) if bad[x['id']]<3 else 0; continue
    if r is None: continue
    q=x['p']
    if len(r)!=len(q): bad[x['id']]+=1; print('nombre de réponses',x['id'],r); continue
    for a,b in zip(r,q):
        if a is None: continue
        if b.get('a') or b.get('c'):
            t=(set(b['a'])==a) if b.get('a') else b['c']==a
            ok[x['id']]+=t; bad[x['id']]+=not t
            if not t and bad[x['id']]<3: print('ÉCART',x['id'],x['s'],b['q'],'page',b.get('a') or b['c'],'juge',a)
            continue
        t=(b['o'][b['v']]==a) if b.get('o') else (not isinstance(a,str) and abs(a-b['v'])<1e-6*max(1,abs(a)))
        if t: ok[x['id']]+=1
        else:
            bad[x['id']]+=1
            if bad[x['id']]<3: print('ÉCART',x['id'],x['s'],b['q'],'page',b['o'][b['v']] if b.get('o') else b['v'],'juge',a,'|',net(x['e'])[:220])
print(len(D),'exercices,',sum(ok.values()),'réponses identiques,',sum(bad.values()),'écarts',dict(bad)); print('types jugés',len(ok))
