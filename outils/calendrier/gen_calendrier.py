#!/usr/bin/env python3
"""Le calendrier heure par heure, du mercredi 16 décembre au mercredi 20 janvier (calendrier-examens.html).

15 décembre, 16:59 : « dcp tu peux me faire un calendrier détaillé, avec chaque cours par heure etc... il faut vraiment que
ca soit parfait ». La page ne pense rien par elle-même : chaque jour vient de la Batcave (les semaines extraites par
tests/zz-semaine.mjs dans outils/semaine/semaines/*.json -- les heures, les blocs, les consignes), et chaque tema du
rattrapage vient de outils/rattrapage/plan.py (le même plan que RATTRAPAGE_TEMAS dans la Batcave). Le script vérifie que
les deux disent les mêmes heures, bloc par bloc ; sinon il s'arrête.

Il écrit calendrier-examens.json (un jour par ligne) et, dans calendrier-examens.html, le bloc <meta-genere> (le protocole
d'un tema, ses minutes, la date du relevé). Les cours de la fac viennent de Google Agenda (relevé du 15 décembre).

    python3 outils/calendrier/gen_calendrier.py
"""
import datetime, json, os, re, subprocess, sys

ICI = os.path.dirname(os.path.abspath(__file__))
RACINE = os.path.normpath(os.path.join(ICI, '..', '..'))
SEMAINES = os.path.join(RACINE, 'outils', 'semaine', 'semaines')
SORTIE_JSON = os.path.join(RACINE, 'calendrier-examens.json')
PAGE = os.path.join(RACINE, 'calendrier-examens.html')
sys.path.insert(0, os.path.join(RACINE, 'outils', 'rattrapage'))
import plan as P   # noqa: E402

DU, AU = '2026-12-16', '2027-01-20'
LUX = ('2026-12-24', '2026-12-31')     # SEJOUR_LUX dans la Batcave
MAT = {'Anatomía': 'ana', 'Epidemiología': 'epi', 'Biología': 'bio', 'Documentación': 'doc', 'Antropología': 'antro'}
JOURS = ['Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi', 'Dimanche']
MOIS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre']

# Les cours de la fac (Google Agenda, relevé du mardi 15 décembre) : le bloc « Cours » de la Batcave dit l'heure, l'agenda
# dit lequel et où. Après le mardi 22, les vacances : plus de cours jusqu'aux examens.
COURS = {
    '2026-12-16': [('15:30', '17:30', 'Biología Celular y Genética Humana', 'VL08'), ('17:30', '19:30', 'Anatomía y Fisiología del Cuerpo Humano I', 'VL08')],
    '2026-12-17': [('15:30', '17:30', 'Epidemiología, Salud Pública y Bioestadística Aplicada', 'VL08'), ('17:30', '19:30', 'Anatomía y Fisiología del Cuerpo Humano I', 'VL05')],
    '2026-12-18': [('15:30', '17:30', 'Epidemiología, Salud Pública y Bioestadística Aplicada', 'VL07'), ('17:30', '19:30', 'Antropología e Historia de la Odontología', 'VL07')],
    '2026-12-21': [('17:30', '19:30', 'Documentación e Introducción a la Metodología de la Investigación', 'VL08')],
    '2026-12-22': [('15:30', '17:30', 'Biología Celular y Genética Humana', 'VL08')],
}

ETUDE = {'Anki 1', 'Anki 2', 'Anki matinal', 'Étudier en avance', 'Question ouverte ou autre', 'Lire', 'Approfondir',
         'Simulation dentaire', 'Réexpliquer', "Cartes d'erreurs de la semaine", 'Anki du midi'}   # ETUDE de build_guide.py
GENRE = {   # les autres blocs : une famille, pour la couleur
    'Petit-déjeuner + Coran (1 page)': 'repas', 'Déjeuner': 'repas', 'Dîner': 'repas', 'Collation entraînement': 'repas',
    'Collation combat': 'repas', 'Collation': 'repas', 'Rangement des courses': 'repas',
    'Douche + préparation': 'soin', 'Douche + brossage de dents': 'soin', 'Brossage de dents': 'soin',
    'Coucher': 'sommeil', "Repos après l'examen": 'sommeil',
    'Trajet club': 'sport', 'Retour du club': 'sport',
    "Jumu'ah (khutba + prière ~14h)": 'foi', 'Trajet mosquée': 'foi',
    'En famille': 'famille', 'Temps libre': 'libre', 'Trajet cours': 'trajet', 'Trajet retour': 'trajet', 'Cours': 'cours',
}
PAR_EMOJI = [('🍲', 'repas'), ('🛒', 'repas'), ('🚿', 'soin'), ('😴', 'sommeil'), ('🥋', 'sport'), ('💪', 'sport'),
             ('🧘', 'sport'), ('✈️', 'voyage'), ('🧳', 'voyage'), ('🧽', 'maison'), ('🩺', 'rdv')]


def hm(m): return '%02d:%02d' % (m // 60, m % 60)
def mn(h): return int(h[:2]) * 60 + int(h[3:])
def duree(m): return ('%d h %02d' % (m // 60, m % 60)) if m >= 60 else '%d min' % m
def nom_jour(iso):
    d = datetime.date.fromisoformat(iso)
    return '%s %s %s' % (JOURS[d.weekday()], '1er' if d.day == 1 else d.day, MOIS[d.month - 1])
def sans_emoji(l): return re.sub(r'^[^\w«"(]+', '', l).strip()
def matiere_de(nom):
    for m, k in MAT.items():
        if nom.startswith(m): return k
    return ''
def premiere_matiere(c):
    pos = [(c.find(m), k) for m, k in MAT.items() if m in c]
    return min(pos)[1] if pos else ''


def phases(debut, d, total, cartes):
    """Les étapes du protocole couvertes par ce morceau : survol 5, partie par partie, une minute par carte, vérification 10."""
    survol, verif = 5, 10
    lecture = total - survol - cartes - verif
    bornes = [('survol', 0, survol), ('lecture ★', survol, survol + lecture),
              ('cartes', survol + lecture, survol + lecture + cartes), ('vérification', total - verif, total)]
    out = []
    for nom, a, b in bornes:
        x = min(b, debut + d) - max(a, debut)
        if x > 0: out.append([nom, x])
    return out


def main():
    plan, finis, restants, _ = P.construire()
    if restants: raise SystemExit('plan.py : des temas restent sans jour : %s' % restants)
    jours = {}
    for f in sorted(os.listdir(SEMAINES)):
        if not f.endswith('.json'): continue
        for J in json.load(open(os.path.join(SEMAINES, f), encoding='utf-8')):
            if DU <= J['iso'] <= AU: jours[J['iso']] = J
    isos, d = [], datetime.date.fromisoformat(DU)
    while d.isoformat() <= AU:
        if d.isoformat() not in jours: raise SystemExit('semaine manquante pour le %s (outils/semaine/semaines)' % d)
        isos.append(d.isoformat()); d += datetime.timedelta(days=1)

    # chaque morceau de tema, dans l'ordre : pour dire où il reprend, et quelles étapes du protocole il couvre
    morceaux, fait, rang = [], {}, {}
    for iso in sorted(plan):
        for lab, L in plan[iso].items():
            for s in L:
                if s['nom'] != 'Marge': morceaux.append((iso, lab, s))
                if s['nom'] not in ('Anki', 'Marge') and s['nom'] not in rang:
                    m = matiere_de(s['nom']); rang[s['nom']] = 1 + sum(1 for t in rang if matiere_de(t) == m)
    duree_tema = {}
    for iso, lab, s in morceaux:
        if s['nom'] != 'Anki': duree_tema[s['nom']] = duree_tema.get(s['nom'], 0) + s['a'] - s['de']
    suivant = {}
    for i, (iso, lab, s) in enumerate(morceaux):
        if s['suite']:   # Anki reprend le même jour ; un tema, au morceau suivant, quel que soit le jour
            j = next(k for k in range(i + 1, len(morceaux)) if morceaux[k][2]['nom'] == s['nom'] and (s['nom'] != 'Anki' or morceaux[k][0] == iso))
            suivant[id(s)] = morceaux[j]
    def reprise(iso, s):
        iso2, _, s2 = suivant[id(s)]
        if iso2 == iso: return 'à ' + hm(s2['de'])
        demain = (datetime.date.fromisoformat(iso) + datetime.timedelta(days=1)).isoformat()
        return ('demain' if iso2 == demain else nom_jour(iso2).lower()) + ' à ' + hm(s2['de'])

    sortie = []
    for iso in isos:
        J, g = jours[iso], jours[iso]['blocs']
        P_jour = plan.get(iso, {})
        blocs, mats, revs, examen, ratt = [], [], [], None, None
        for i, b in enumerate(g):
            lab, h, c = b['l'], b['h'], b['c']
            fin = g[i + 1]['h'] if i + 1 < len(g) else ''
            B = {'h': h, 'f': fin, 'l': lab}
            if lab in P_jour:
                if not c.startswith('📚 '): raise SystemExit('%s %s : le bloc du plan n’a pas sa consigne de rattrapage dans la semaine extraite' % (iso, lab))
                segs = []
                for s in P_jour[lab]:
                    plage = hm(s['de']) + ' → ' + hm(s['a'])
                    if plage not in c: raise SystemExit('%s %s : %s absent de la Batcave -- semaine à réextraire ?' % (iso, lab, plage))
                    S = {'de': hm(s['de']), 'a': hm(s['a'])}
                    if s['nom'] == 'Marge': S.update(k='marge', x=s['det'])
                    elif s['nom'] == 'Anki':
                        S.update(k='anki', x=s['det'], e=('milieu' if s['suite'] else 'fin') if s['fin_de'] else ('debut' if s['suite'] else 'entier'))
                        if s['suite']: S['q'] = reprise(iso, s)
                    else:
                        m = matiere_de(s['nom'])
                        if m and m not in mats: mats.append(m)
                        debut = fait.get(s['nom'], 0); fait[s['nom']] = debut + s['a'] - s['de']
                        tot = duree_tema[s['nom']]
                        S.update(k='tema', m=m, n=s['nom'], x=s['det'], r=rang[s['nom']],
                                 e=('milieu' if s['suite'] else 'fin') if s['fin_de'] else ('debut' if s['suite'] else 'entier'),
                                 p=phases(debut, s['a'] - s['de'], tot, P.CARTES_COURT if tot == P.MIN_COURT else P.CARTES_TEMA))
                        if s['suite']: S['q'] = reprise(iso, s)
                        if not s['suite']: S['ok'] = 1   # le tema est fini à la fin de ce morceau
                    segs.append(S)
                B.update(k='tema', s=segs)
                titre, corps = c[2:].split(' — ', 1)
                B['t'] = titre.strip()
                corps = corps.split(' Protocole, ')[0]
                m1 = re.search(r'\d\d:\d\d → \d\d:\d\d : ', corps)
                intro = corps[:m1.start()].strip() if m1 else ''
                if intro:
                    m2 = re.match(r'(Rattrapage(?: de janvier)?), jour (\d+) sur (\d+) : (.+?) aujourd’hui, (.+?) au minuteur\.\s*', intro)
                    if not m2: raise SystemExit('%s : début du rattrapage illisible : %s' % (iso, intro[:120]))
                    reste = intro[m2.end():]
                    reste = re.sub(r'^Tous tes blocs d’étude comptent, dans l’ordre des examens : .*?après l’examen de Biología\.\s*', '', reste)
                    reste = re.sub(r'^Documentación puis Antropología, dans l’ordre de leurs examens \(.*?\) : fini le .*?, puis la révision\.\s*', '', reste)
                    ratt = {'t': m2.group(1), 'k': int(m2.group(2)), 'n': int(m2.group(3)), 'faits': m2.group(4), 'min': m2.group(5), 'note': reste.strip()}
                blocs.append(B); continue
            if lab in ETUDE:
                if c.startswith('📚 '): raise SystemExit('%s %s : un bloc de rattrapage que plan.py ne connaît pas' % (iso, lab))
                if not re.search(r'\(J-\d+\)|aujourd’hui', c):   # après le dernier examen : la grille du semestre, le sujet au choix
                    B.update(k='libre-etude', t=lab, m='', c=c); blocs.append(B); continue
                m = premiere_matiere(c)
                if c.startswith('Toutes tes cartes dues'): t, k = 'Anki : toutes tes cartes dues', 'anki'
                elif c.startswith('Les cartes ratées'): t, k = 'Cartes d’erreurs', 'rev'
                elif 'relis dans le cours' in c: t, k = 'Relire le tema le moins sûr', 'rev'
                elif ' — ' in c[:40]: t, k = c.split(' — ', 1)[0], 'rev'
                else: t, k = lab, 'rev'
                if k == 'rev' and m and m not in revs: revs.append(m)
                B.update(k=k, t=t, m=m, c=c); blocs.append(B); continue
            if lab.startswith('Examen · '):
                quoi = lab[len('Examen · '):]
                examen = {'m': premiere_matiere(quoi), 'nom': quoi, 'h': h, 'f': fin}
                B.update(k='exam', t='Examen : ' + quoi, m=examen['m'], c=c); blocs.append(B); continue
            if lab.startswith('Préparer · Examen · '):
                quoi = lab[len('Préparer · Examen · '):]
                B.update(k='prep', t='Préparer l’examen : ' + quoi, m=premiere_matiere(quoi), c=c); blocs.append(B); continue
            if lab.startswith('Trajet · Examen · '):
                B.update(k='trajet', t='Départ pour l’examen', c=c); blocs.append(B); continue
            if lab in ('Trajet cours', 'Trajet retour') and 'Dans le tram : Anki' in c:
                B.update(k='anki', t=('Trajet aller' if lab == 'Trajet cours' else 'Trajet retour') + ' · Anki dans le tram', c=c); blocs.append(B); continue
            if lab == '📖 Écran off — lecture papier' and c.startswith('Trente minutes sur papier'):
                B.update(k='papier', t='Sur papier : ta journée de mémoire', c=c); blocs.append(B); continue
            if lab == 'Clore le cours du jour':
                B.update(k='clore', t='Clore le cours du jour', c=c); blocs.append(B); continue
            if lab == 'Cours':
                cours = COURS.get(iso)
                if not cours: raise SystemExit('%s : un bloc « Cours » sans cours dans le relevé de Google Agenda' % iso)
                if cours[0][0] != h: raise SystemExit('%s : le cours commence à %s dans l’agenda, à %s dans la Batcave' % (iso, cours[0][0], h))
                B.update(k='cours', t='Cours à la fac', cours=[{'de': a, 'a': z, 'nom': n, 'salle': s, 'm': premiere_matiere(n)} for a, z, n, s in cours], c=c)
                blocs.append(B); continue
            k = GENRE.get(lab) or next((v for e, v in PAR_EMOJI if lab.startswith(e)), 'vie')
            t = 'Rendez-vous médical' if k == 'rdv' else sans_emoji(lab)
            B.update(k=k, t=t, c=c); blocs.append(B)
        if iso in COURS and not any(B['k'] == 'cours' for B in blocs): raise SystemExit('%s : l’agenda a des cours, la Batcave n’a pas de bloc « Cours »' % iso)
        rev_min = J['cible']['rev']
        sortie.append({'iso': iso, 'nom': nom_jour(iso), 'lux': 1 if LUX[0] <= iso <= LUX[1] else 0,
                       'etude': duree(rev_min) if rev_min else '', 'ratt': ratt, 'finis': finis.get(iso, []),
                       'mats': mats, 'revs': revs, 'examen': examen, 'b': blocs})

    lignes = [json.dumps(j, ensure_ascii=False, separators=(',', ':')) for j in sortie]
    open(SORTIE_JSON, 'w', encoding='utf-8').write('[\n' + ',\n'.join(lignes) + '\n]\n')

    meta = {'tema': P.MIN_TEMA, 'cartes': P.CARTES_TEMA, 'court': P.MIN_COURT, 'cartesCourt': P.CARTES_COURT,
            'phases': [['survol', 5], ['lecture ★', P.MIN_TEMA - 5 - P.CARTES_TEMA - 10], ['cartes', P.CARTES_TEMA], ['vérification', 10]],
            'phasesCourt': [['survol', 5], ['lecture ★', P.MIN_COURT - 5 - P.CARTES_COURT - 10], ['cartes', P.CARTES_COURT], ['vérification', 10]],
            'temas': {k: sum(1 for t in duree_tema if matiere_de(t) == k) for k in MAT.values()},
            'heures': {k: sum(v for t, v in duree_tema.items() if matiere_de(t) == k) for k in MAT.values()},
            'releve': datetime.datetime.now().strftime('%Y-%m-%d')}
    s = open(PAGE, encoding='utf-8').read()
    a, b = '<script id="meta" type="application/json">', '</script><!-- </meta-genere> -->'
    if s.count(a) != 1 or s.count(b) != 1: raise SystemExit('calendrier-examens.html : repères <meta-genere> introuvables')
    i, j = s.index(a) + len(a), s.index(b)
    open(PAGE, 'w', encoding='utf-8').write(s[:i] + json.dumps(meta, ensure_ascii=False, separators=(',', ':')) + s[j:])
    n_temas = sum(1 for _ in duree_tema)
    print('écrit %s : %d jours, %d temas, %d octets' % (os.path.basename(SORTIE_JSON), len(sortie), n_temas, os.path.getsize(SORTIE_JSON)))


if __name__ == '__main__':
    main()
