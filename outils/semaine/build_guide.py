#!/usr/bin/env python3
"""« Ta semaine, jour par jour » : une seule page, toutes les semaines, chaque jour heure par heure.

12 novembre, ses mots : « donc il me faut un guide a la semaine, pour chaque jour, precisement ».

- Depuis le 18 novembre, le guide commence le jeudi 19 (le jour 1 ; la semaine du 16 n'en montre que jeudi -> dimanche) et toutes les semaines (SEMAINES) sont construites a partir de la Batcave seule : semaines/<lundi>.json, sorti par
  tests/zz-semaine.mjs <sortie> <lundi> 7. La consigne de chaque bloc est celle que la Batcave affiche ; les cases a
  cocher sont celles du tableau de bord ce jour-la (cycles compris : photos, ongles, coupe, brosse a dents) ; les
  grammes du batch du mardi se calculent sur les repas de mercredi a samedi.

  python3 outils/semaine/build_guide.py      -> ta-semaine.html a la racine du depot, et les memes jours dans
                                              batcave.html (#journees-guide, l'onglet « Ma journée »)
"""
import json, math, os, re, subprocess

SP = os.path.dirname(os.path.abspath(__file__)) + '/'
# 15 novembre, « recale tout sur lundi » : le jour 1 passe au lundi 16 et la semaine du 16 se construit comme les
# autres, depuis la Batcave et SES donnees (semaines/2026-11-16.json) -- plus de week-end du depart ni de page ecrite a part.
SEMAINES = ['2026-12-07', '2026-12-14', '2026-12-21', '2026-12-28', '2027-01-04', '2027-01-11', '2027-01-18']
# 12 novembre, « que je n'aie plus besoin de toucher quoi que ce soit avant le debut du 2e semestre » : jusqu'au dimanche 24 janvier.
# Les jours sans cours de la Batcave (JOURS_SANS_COURS_LISTE, periodeGrille) : le 8 decembre ferie, les vacances de Noel
# (du 23 decembre au 6 janvier), les partiels (periode « partiels » des semaines extraites), puis les 21 et 22 janvier entre
# les deux semestres.
FERIES = {'2026-12-08': 'l’Immaculée Conception'}
VACANCES = ('2026-12-23', '2027-01-06')
SANS_BOUTIQUE = ('2026-12-15', '2027-01-20')   # 15 décembre, 14:20 : plus de boutique jusqu'au dernier examen (ETUDE_SANS_BOUTIQUE_DES dans la Batcave)
INTERSEMESTRE = ('2027-01-21', '2027-01-22')
ES_FIN = '2026-12-08'                     # le dernier jour du mois d'espagnol (ES_REPRISE_FIN dans la Batcave) : 8 decembre, 23:45 (« on abandonne l'apprentissage de l'espagnol, je ferai ca au S2 ») -- l'espagnol s'arrete le mardi 8, ses blocs vont a la boutique des le 9 ; avant : 30 novembre, un mois pile depuis le mercredi 2 decembre (avant : le 27, le 23, le 19, le 18 decembre)

def hh(m): return '%02d:%02d' % (m // 60, m % 60)
def de(x): return ('d’' if x[:1] in 'AEIOUÁÉÍÓÚHaeiouáéíóúh' else 'de ') + x
def mn(h): a, b = h.split(':'); return int(a) * 60 + int(b)

# ---------- heures de priere (Alicante, Ligue islamique mondiale 18/17, Asr standard) : build16.py, pour toute date ----------
LAT, LNG, TZ = 38.3452, -0.4810, 1
def jd(y, m, d):
    if m <= 2: y -= 1; m += 12
    A = y // 100; B = 2 - A + A // 4
    return math.floor(365.25 * (y + 4716)) + math.floor(30.6001 * (m + 1)) + d + B - 1524.5
def sun(j):
    D = j - 2451545.0
    g = math.radians((357.529 + 0.98560028 * D) % 360); q = (280.459 + 0.98564736 * D) % 360
    L = math.radians((q + 1.915 * math.sin(g) + 0.020 * math.sin(2 * g)) % 360); e = math.radians(23.439 - 0.00000036 * D)
    RA = (math.degrees(math.atan2(math.cos(e) * math.sin(L), math.cos(L))) / 15) % 24
    return math.degrees(math.asin(math.sin(e) * math.sin(L))), ((q / 15 - RA) + 12) % 24 - 12
def tang(a, t, j, avant):
    dc, eq = sun(j + t / 24); dc = math.radians(dc); la = math.radians(LAT)
    h = math.degrees(math.acos((-math.sin(math.radians(a)) - math.sin(dc) * math.sin(la)) / (math.cos(dc) * math.cos(la)))) / 15
    return 12 - eq + (-h if avant else h)
def fmt(h): m = int(round((h + TZ - LNG / 15) * 60)); return '%02d:%02d' % (m // 60, m % 60)
def prieres(iso):
    # 9 décembre : du 25 au 30 décembre, il est au Luxembourg -- les heures de là-bas (même méthode, même fuseau)
    global LAT, LNG
    garde = (LAT, LNG)
    # 17 décembre, 13:55 (« J'ai annulé mon voyage au Luxembourg ») : il reste à Alicante -- LUX est vide, les heures
    # d'Alicante tous les jours ; avant : du 25 au 30 décembre
    if LUX[0] < iso < LUX[1]: LAT, LNG = 49.6116, 6.1319
    try: return _prieres(iso)
    finally: LAT, LNG = garde
def _prieres(iso):
    y, m, d = (int(x) for x in iso.split('-'))
    j = jd(y, m, d) - LNG / 360
    dc, _ = sun(j + 13 / 24)
    asr = tang(-math.degrees(math.atan(1 / (1 + math.tan(math.radians(abs(LAT - dc)))))), 13, j, False)
    return [['Fajr', fmt(tang(18, 5, j, True))], ['Dhuhr', fmt(12 - sun(j + .5)[1] + 1 / 60)], ['Asr', fmt(asr)],
            ['Maghrib', fmt(tang(.833, 18, j, False) + 1 / 60)], ['Isha', fmt(tang(17, 18, j, False))]]

# 17 novembre : le cou du jeudi soir, à la maison, est retiré -- il passe dans la séance du jeudi, à la salle (sa demande)
# 5 décembre, les accroches (« avoir un élément déclencheur, plusieurs paliers de temps ») : les étirements et la lecture
# ont leur déclencheur ici, le téléphone en charge ; ils s'écrivent à la dose du jour (J['doses'], doseCourte dans la
# Batcave) et pas avant le palier de leur case -- le soir ne demande alors qu'un livre papier
PLEINES = {'core-etirements': '5 min', 'core-es-lectura': '20 pages', 'core-es-formulas': 'dix formules',
           'core-es-conversacion': '30 min', 'core-douche-froide': '30 à 60 s'}
def doses_de(J): return J['doses'] if 'doses' in J else PLEINES   # une semaine extraite avant le 5 décembre : la dose entière
def pas_ecrans(doses):
    et, pg = doses.get('core-etirements'), doses.get('core-es-lectura')
    return (['La clôture du jour dans la Batcave (2 min), et un coup d’œil à demain sur cette page.',
             'Téléphone en charge hors de la chambre, réveil posé loin du lit.', 'Fenêtre ouverte 10 min, puis fermée.']
            + ([et + ' d’étirements.'] if et else [])
            + [('Tes ' + pg + ' en espagnol, sur papier.') if pg else 'Un livre papier, sans objectif de pages.'])

JOURS = ['Dimanche', 'Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi']
COURT = ['dim', 'lun', 'mar', 'mer', 'jeu', 'ven', 'sam']
MOIS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre']
def nom_mois(iso): return MOIS[int(iso[5:7]) - 1]
def dates_rattrapage():
    """11 décembre : les dates du plan de rattrapage écrit dans la Batcave (RATTRAPAGE_TEMAS, entre ses repères).
    15 décembre, 15:41 (« non pas le 30 cest trop tard ») : deux temps -- décembre, puis Documentación et Antropología en
    janvier, à partir de rattrapageJanvier() (la même date que JANVIER dans outils/rattrapage/plan.py)."""
    bc = open(SP + '../../batcave.html', encoding='utf-8').read()
    a, b = bc.index('/* <rattrapage-genere> */'), bc.index('/* </rattrapage-genere> */')
    rj = re.search(r"function rattrapageJanvier\(\)\{ return '(\d{4}-\d{2}-\d{2})'; \}", bc).group(1)
    toutes = sorted(re.findall(r'"(\d{4}-\d{2}-\d{2})": \{', bc[a:b]))
    return [d for d in toutes if d < rj], [d for d in toutes if d >= rj]
def jalons_rattrapage():
    """15 décembre, 15:41 : le jour et l'heure où chaque matière finit, tels que le plan les écrit dans la Batcave
    (« Anatomía 15 finit vers 13:40 : Anatomía est rattrapée »)"""
    bc = open(SP + '../../batcave.html', encoding='utf-8').read()
    a, b = bc.index('/* <rattrapage-genere> */'), bc.index('/* </rattrapage-genere> */')
    return [(iso, m, h) for iso, reste in re.findall(r'"(\d{4}-\d{2}-\d{2})": \{(.*)', bc[a:b])
            for h, m in re.findall(r'finit vers (\d\d:\d\d) : (\S+) est rattrapée', reste)]
def fin_rattrapage():
    """la dernière date de décembre (15 décembre, 15:41 : celles de janvier se disent à part)"""
    return dates_rattrapage()[0][-1]
def jour_court(iso):
    import datetime as _dtf
    return JOURS[(_dtf.date.fromisoformat(iso).weekday() + 1) % 7].lower() + ' ' + ('1er' if int(iso[8:]) == 1 else str(int(iso[8:])))
def fin_rattrapage_texte():
    import datetime as _dtf
    dec, jan = dates_rattrapage()
    f = dec[-1]
    t = 'le rattrapage finit le ' + date_longue(f, (_dtf.date.fromisoformat(f).weekday() + 1) % 7)
    # 15 décembre, 16:59 (40 cartes par tema) : la fin passe au jeudi 31, le jour du retour -- ni « au Luxembourg », ni rien après
    t += ('' if f > LUX[1] else ', le jour du retour' if f == LUX[1] else ', au Luxembourg' if f > LUX[0] else ' au matin, avant l’avion' if f == LUX[0] else '')
    return t + ((' ; Documentación et Antropología du ' + jour_court(jan[0]) + ' au ' + jour_court(jan[-1]) + ' janvier, après l’examen de Biología') if jan else '')
def date_longue(iso, dow): return JOURS[dow].lower() + ' ' + ('1er' if int(iso[8:]) == 1 else str(int(iso[8:]))) + ' ' + nom_mois(iso)

ETUDE = {'Anki 1', 'Anki 2', 'Anki matinal', 'Étudier en avance', 'Question ouverte ou autre', 'Lire', 'Approfondir',
         'Simulation dentaire', 'Réexpliquer', "Cartes d'erreurs de la semaine",
         'Anki du midi'}   # 13 décembre : le vendredi de cours, les 25 min après le déjeuner (etudeIntensive dans la Batcave)
PROJ = {'Projets perso 1', 'Projets perso 2', 'Projets perso 3', 'Projets perso 4', 'Projets perso 5', 'Projets perso 6', 'Projets perso matinal'}
ESP = {'Español · gramática': 'Espagnol · gramática', 'Español · hablar': 'Espagnol · hablar', 'Español · escribir': 'Espagnol · escribir',
       'Español · escribir largo': 'Espagnol · escribir largo', 'Español · tutor': 'Espagnol · tutor',
       'Español · simulación': 'Espagnol · l’épreuve du dimanche', 'Español · balance de la semana': 'Espagnol · bilan de la semaine'}
SEANCE = {1: 'haut du corps, en volume', 2: 'les jambes aux machines, puis le sac', 4: 'haut du corps, lourd', 6: 'le haut du corps (bras et épaules), puis le sac'}   # 8 décembre (« pour les jambes utilise les machines », « 3 fois le haut du corps par semaine »)
SAC_JJB = 'le sac de JJB (kimono propre ou short, rashguard, protège-dents, serviette, tongs)'
# 16 novembre, sa décision : la routine (le ménage, le linge, les serviettes, l'entretien, la créatine…) a sa propre liste.
# 17 novembre : elle se coche dans « Ma journée », comme le reste (« je veux pouvoir cocher dans ma journée, pas besoin de
# traquer »). Même liste que ROUTINE_SANS_CASE dans la Batcave.
ROUTINE_IDS = {'core-lit', 'core-shampoing', 'core-serviette-visage', 'core-serviette-corps', 'core-taie-merc',
               'core-draps', 'core-rasage', 'core-menage', 'core-entretien-semaine', 'core-ongles', 'core-brosse-dents', 'core-cheveux',
               'core-frigo', 'core-entretien-mois', 'core-machine-filtre', 'core-matelas', 'core-rideau-douche', 'core-detartrage',
               'core-robot-filtre', 'core-robot-brosse-laterale', 'core-robot-brosses', 'core-aspi-pieces', 'core-oreiller', 'core-couette',
               'core-creatine', 'core-brosses-silicone'}
ROUTINE_LIBELLES = {'Passer le balai', 'Vaisselle', 'Linge'}
# les cases de chaque jour (la Batcave, 12 novembre) : elles ne vont pas dans « en plus aujourd'hui »
QUOTIDIENNES = {'Lit fait', 'Étirements faits', 'Fajr', 'Dhuhr', "Jumu'ah (~14h)", 'Asr', 'Maghrib', 'Isha', 'Téléphone hors de la chambre',
                'Sadaqah du jour', 'Nouvelles à la famille',
                '30 min en espagnol avec un natif', 'Les dix formules du jour', '20 pages lues en espagnol', 'Créatine — 5 g',
                'Lumière du matin — 15 min dehors, dès qu’il fait jour'}
# 17 novembre : les cases qui se rangent dans une autre le jour où celle-ci tombe (le même ordre que REGROUPES dans la Batcave)
REGROUPES = {
    'core-menage': ['core-rideau-douche', 'core-detartrage', 'core-entretien-semaine', 'core-entretien-mois', 'core-robot-filtre',
                    'core-robot-brosse-laterale', 'core-robot-brosses', 'core-aspi-pieces', 'core-machine-filtre', 'core-brosses-silicone'],
    'core-draps': ['core-serviette-corps', 'core-matelas', 'core-oreiller', 'core-couette'],
}
COURTS = {'Robot : filtre neuf': 'Filtre du robot neuf', 'Robot : brosse latérale neuve': 'Brosse latérale du robot', 'Robot : brosses principales neuves': 'Brosses du robot',
          'Aspirateur : brosse et filtre neufs': 'Pièces de l’aspirateur', 'Matelas tourné et aspiré': 'Matelas',
          'Robot et aspirateur nettoyés': 'Entretien du robot et de l’aspirateur', 'Entretien du mois des machines': 'Entretien du mois des machines',
          'Machine à laver : filtre et joint': 'Filtre de la machine à laver', 'Bouilloire et rice cooker détartrés': 'Détartrage', 'Frigo vidé et nettoyé': 'Frigo',
          'Serviette de visage changée': 'Serviette de visage', 'Serviette de corps changée': 'Serviette de corps',
          'Taie d’oreiller changée': 'Taie d’oreiller', 'Draps et taies d’oreiller changés': 'Draps et taies', 'Pesée, à jeun': 'Pesée à jeun',
          'Rasage — aisselles et parties intimes': 'Rasage', 'Douche froide — 30 à 60 s en fin de douche': 'Douche froide',
          'Ménage du dimanche': 'Ménage du dimanche', 'Photos — peau et corps': 'Photos de la peau et du corps',
          'Ongles — mains ; pieds les dimanches de photo': 'Ongles des mains', 'Brosses de douche lavées et désinfectées': 'Brosses de douche'}

# ---------- une consigne de la Batcave, coupee en etapes ----------
def phrases(t):
    t = (t or '').strip()
    if not t: return []
    parts = re.split(r'(?<=[.!?])\s+(?=[A-ZÀ-ÖØ-Ý0-9«(])', t)
    out = []
    for p in parts:
        # « a ; b ; c » hors des parentheses : une etape chacun
        prof, morceaux, cur = 0, [], ''
        i = 0
        while i < len(p):
            ch = p[i]
            if ch == '(': prof += 1
            elif ch == ')': prof = max(0, prof - 1)
            if prof == 0 and p.startswith(' ; ', i):
                morceaux.append(cur); cur = ''; i += 3; continue
            cur += ch; i += 1
        morceaux.append(cur)
        for k, m in enumerate(morceaux):
            m = m.strip()
            if not m: continue
            m = m[0].upper() + m[1:]
            if not m.endswith(('.', '!', '?', '»')): m += '.'
            out.append(m)
    return out

def sport_texte(c, dow):
    noms = ['dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi']
    out = []
    for p in re.split(r'(?<=[.!?])\s+(?=[A-ZÀ-ÖØ-Ý0-9«(])', c.strip()):
        m = re.match(r'(Lundi|Mardi|Mercredi|Jeudi|Vendredi|Samedi|Dimanche)\b', p)
        if m:
            if p.startswith('Mardi et samedi'):
                if dow not in (2, 6): continue
            elif m.group(1).lower() != noms[dow]: continue
        out.append(p)
    return ' '.join(out)

# 4 décembre : chaque semaine est extraite la veille de son lundi, sans aucune séance notée -- la Batcave y annonce donc la
# séance de référence (elle glisse jusqu'à la première séance faite) au premier jour de salle de CHAQUE semaine : le 7, le
# 14, le 21 décembre, le 4 janvier portaient « Séance de référence : … ». Elle n'a lieu qu'une fois, à PREMIERE_SALLE (sa
# ligne à elle) : ailleurs, la phrase sort de la consigne.
def SANS_REFERENCE(c): return re.sub(r"Séance de référence : .*?à la moitié des tours\.\s*", '', c)
# au palier 1 (ou avant), la Batcave dit la séance facultative : les deux phrases de tête de sa consigne
def FACULTATIVE(c):
    m = re.match(r"((?:Palier 1 sur \d+ : [^.]*\., la séance est facultative\.|Avant le palier 1[^:]*: rien n’est demandé aujourd’hui\.)[^.]*\.)\s*", c)
    return (m.group(1) + ' ') if m else ''

def somme(repas, nom, cle): return sum(x['q'] for x in repas.get(nom, []) if x['c'] == cle)

# ---------- un jour construit depuis la Batcave ----------
PAR_ISO = {}   # tous les jours extraits, par date : la veille et le lendemain se lisent d'une semaine a l'autre
def _decale(iso, n):
    import datetime as _dt
    return (_dt.date.fromisoformat(iso) + _dt.timedelta(days=n)).isoformat()

def construire(J, semaine, k):
    iso, dow, g = J['iso'], J['dow'], J['blocs']
    # 26 novembre : la veille d'un lundi et le lendemain d'un dimanche sont dans la semaine voisine. Sans eux, le dimanche
    # soir ne disait ni le sac de salle ni le sac de cours du lundi, ni « demain, examen » (Epidemiologia, le lundi 11 janvier),
    # et le premier jour d'e-commerce, un lundi (le 28 decembre), n'avait pas sa note.
    prec = PAR_ISO.get(_decale(iso, -1)) or (semaine[k - 1] if k > 0 else None)
    suiv = PAR_ISO.get(_decale(iso, 1)) or (semaine[k + 1] if k + 1 < len(semaine) else None)
    labs = [b['l'] for b in g]
    # 1er décembre, le crescendo : une case qui attend son palier ne demande rien ce jour-là -- ni ligne, ni étape, ni rappel
    att = set(J.get('attente') or [])
    pal = J.get('palier') or None
    hab = [h['label'] for h in (J.get('duJour') or []) if h.get('id') not in att]
    a = lambda mot: any(mot in h for h in hab)
    consigne = {b['l']: b['c'] for b in g}
    doses = doses_de(J)
    rows = []

    # le reveil
    premieres_photos = a('Photos') and iso == PREMIERES_PHOTOS
    titre = 'Réveil' + (', puis la pesée' + (' et les photos' if a('Photos') else '') if a('Pesée') else '')
    pas = ['Alarme coupée, loin du lit. Lumières à fond.', 'Toilettes.']
    if a('Pesée'): pas.append('Pesée à jeun et tour de taille, notés dans la Batcave.')
    if premieres_photos: pas.append('Les photos du point de départ, peau et corps : le visage et le dos, le corps de face et de profil. Note l’endroit et la lumière : les suivantes se prennent pareil.')
    elif a('Photos'): pas.append('Les photos de la peau et du corps : même endroit, même lumière qu’au point de départ.')
    pas += ['Un grand verre d’eau.', 'Le lit fait.']
    if iso == NUIT_BLANCHE:
        # 8 décembre : il ne s'est pas couché (son recalage du sommeil) -- pas de réveil ce matin-là, la journée commence
        titre, pas = 'Tu n’as pas dormi : la journée commence', ['Lumières à fond.', 'Un grand verre d’eau.', 'Aujourd’hui : pas de sieste, pas de tatami, au lit à 21:00.']
    rows.append({'t': '05:20', 'k': 'soin', 'titre': titre, 'd': '', 'pas': pas})
    # 15 novembre, « je vois qu'un brossage de dents dans la journée » : le matin avait le sien, cache dans les etapes du
    # reveil ; il a maintenant sa ligne, comme celui du soir
    neuve = a('Brosse à dents')
    rows.append({'t': '05:25', 'k': 'soin', 'titre': 'Brossage de dents', 'd': '', 'pas': (['La brosse à dents neuve aujourd’hui : l’ancienne à la poubelle.'] if neuve else []) + [
        '2 min, avec le dentifrice au fluor : toutes les faces, le bord des gencives.', 'Crache sans rincer : le fluor reste sur l’émail.']})

    creneaux, clore, prepas = [], 0, []
    batch_mardi = None
    tapis = any(b['l'] == 'Trajet cours' and b['h'] == '15:00' for b in g)
    tapis_courses = False
    jjb = '🥋 JJB' in labs and iso != NUIT_BLANCHE   # le lendemain de la nuit blanche : pas de tatami (la Batcave le dit dans le bloc)
    blanche = iso == NUIT_BLANCHE
    for i, b in enumerate(g):
        lab, h, c = b['l'], b['h'], b['c']
        fin = g[i + 1]['h'] if i + 1 < len(g) else ''
        if lab in ETUDE or (lab in PROJ and c.startswith('📚')):
            # 15 novembre, « je veux que toutes les étapes soient dessus » : les blocs d'étude étaient fondus en une
            # ligne « Révisions · 1 h 10 » sans consigne (un reste du rattrapage, où le quoi était libre) ; chacun a
            # maintenant sa ligne et sa consigne, comme dans l'agenda
            creneaux.append((mn(h), mn(fin)))
            titre, d = ('Révisions' if lab in PROJ else lab), c
            # 26 novembre : un bloc du rattrapage s'ouvre sur ce qu'il porte (« 📚 Anatomía 10.1 — … ») : la ligne prend ce
            # titre, et la consigne garde le reste -- « Anki 1 » ou « Révisions » ne disaient pas quel tema faire
            if c.startswith('📚 ') and ' — ' in c:
                titre, d = c[2:].split(' — ', 1)
                titre = titre.strip()
            rows.append({'t': h, 'fin': fin, 'k': 'etude', 'titre': titre, 'd': d})
            continue
        # 13 décembre, 07:45 (« je veux 10 h de révision chaque jour ») : pendant les journées de 10 h, le tram des jours de
        # cours (Anki) et le bloc papier de 21:00 sont de l'étude (etudeHorsBureau dans la Batcave) : leur ligne le dit, et ils
        # comptent dans les révisions de la journée
        if lab in ('Trajet cours', 'Trajet retour') and 'Dans le tram : Anki' in c:
            creneaux.append((mn(h), mn(fin)))
            rows.append({'t': h, 'fin': fin, 'k': 'etude', 'titre': ('Départ pour le cours' if lab == 'Trajet cours' else 'Retour') + ' · Anki dans le tram', 'd': c}); continue
        if lab == '📖 Écran off — lecture papier' and c.startswith('Trente minutes sur papier'):
            creneaux.append((mn(h), mn(fin)))
            et = doses.get('core-etirements')
            rows.append({'t': h, 'fin': fin, 'k': 'etude', 'titre': 'Sur papier · ta journée de mémoire', 'd': '', 'pas': [
                'La clôture du jour dans la Batcave (2 min), puis le minuteur lancé (Révision).',
                'Téléphone en charge hors de la chambre, réveil posé loin du lit. Fenêtre ouverte 10 min, puis fermée.']
                + ([et + ' d’étirements.'] if et else [])
                + ['Une feuille blanche : de mémoire, ce que tu as étudié aujourd’hui — le plan de chaque tema, ce que le prof pourrait demander.',
                   'Ce qui ne revient pas : entoure-le. Demain matin, tu le vérifies dans le cours et tu en fais une carte.']}); continue
        if lab == 'Clore le cours du jour':
            clore += mn(fin) - mn(h)
            rows.append({'t': h, 'fin': fin, 'k': 'etude', 'titre': 'Clore le cours du jour', 'd': c}); continue
        if lab in PROJ:
            if lab == 'Projets perso matinal': t = 'Projet · une tâche décidée la veille'
            elif c.startswith('Fiscalité'): t = 'Projet · fiscalité'
            elif c.startswith('Réserve'): t = 'Projet · réserve'
            elif c.startswith('Bilan de la semaine'): t = 'Projet · bilan de la semaine'
            elif 'finir le livrable' in c: t = 'Le livrable de la semaine'
            elif iso <= ES_FIN: t = 'Le livrable de la semaine, sinon révisions'
            else: t = 'Projet · e-commerce'
            # 26 novembre : la veille et le matin d'un examen, le bloc de projet passe à la révision (consigneBloc dans la Batcave)
            if c.startswith('Examen ') and 'passe à la révision' in c: t = 'Révision · l’examen d’abord'
            rows.append({'t': h, 'fin': fin, 'k': 'projet', 'titre': t, 'd': c}); continue
        if lab in ESP:
            rows.append({'t': h, 'fin': fin, 'k': 'esp', 'titre': ESP[lab], 'd': c}); continue
        # les partiels (12 novembre) : la Batcave pose la veille et le matin « Préparer · Examen · … », le départ, l'examen
        if lab.startswith('Préparer · '):
            # la veille d'un examen, ou d'un devoir a rendre (une presentation orale, un dossier) : a la place de la cloture du soir
            clore += mn(fin) - mn(h)
            quoi = lab[len('Préparer · '):]
            titre = ('Préparer l’examen ' + de(quoi[len('Examen · '):])) if quoi.startswith('Examen · ') else ('Préparer · ' + quoi)
            if not quoi.startswith('Examen · '):
                # 19 novembre : deux echeances le lendemain (« matiere · devoir + matiere · devoir ») -- la note melangeait
                # les matieres ; chacune garde la sienne
                morceaux = []
                for part in quoi.split(' + '):
                    mat, _, quoi2 = part.rpartition(' · ')
                    morceaux.append('« ' + quoi2 + ' »' + (' (' + mat + ')' if mat else ''))
                liste = morceaux[0] if len(morceaux) == 1 else ', '.join(morceaux[:-1]) + ' et ' + morceaux[-1]
                prepas.append('Ce soir à ' + h + ' : prépare ' + liste + ' pour demain, à la place de la clôture du cours.')
            rows.append({'t': h, 'fin': fin, 'k': 'etude', 'titre': titre, 'd': c}); continue
        if lab.startswith('Trajet · Examen · '):
            rows.append({'t': h, 'k': 'cours', 'titre': 'Départ pour l’examen ' + de(lab[len('Trajet · Examen · '):]), 'd': c}); continue
        if lab.startswith('Examen · '):
            rows.append({'t': h, 'fin': fin, 'k': 'rdv', 'titre': 'Examen ' + de(lab[len('Examen · '):]) + ', jusqu’à ' + fin, 'd': c}); continue
        r = None
        if lab == 'Douche + préparation': r = ('soin', 'Aérer, douche et soins', '', phrases(c))
        # 9 décembre : au Luxembourg, les repas ne sortent pas du batch (la Batcave : repasHorsBatch) -- leur consigne suffit
        elif lab == 'Petit-déjeuner + Coran (1 page)' and not J['repas'].get('Petit-déjeuner'): r = ('repas', 'Le petit-déjeuner et une page de Coran', c, None)
        elif lab == 'Déjeuner' and not J['repas'].get('Déjeuner'): r = ('repas', 'Déjeuner' + (', en famille' if 'famille' in c else ''), '', phrases(c))
        elif lab == 'Dîner' and not J['repas'].get('Dîner'): r = ('repas', 'Dîner, en famille', '', phrases(c) + ['Aide à débarrasser la table.'])
        elif lab == 'Petit-déjeuner + Coran (1 page)':
            P = J['repas']['Petit-déjeuner']; q = {x['c']: x['q'] for x in P}
            attendu = {'avoine', 'skyr', 'flocons', 'banane', 'miel', 'amandes', 'fruitsrouges'}
            if set(q) != attendu: raise SystemExit(iso + ' : le shake a changé dans la Batcave : ' + json.dumps(q))
            riz = somme(J['repas'], 'Dîner', 'riz') + somme(J['repas'], 'Déjeuner', 'riz')
            midi = 'à midi, tu cuis des pâtes fraîches' if 'repas frais' in consigne.get('Déjeuner', '') else 'à midi, ce sont les pâtes de ta boîte'
            # 26 novembre : un jour sans boite (le jour 1, sans batch avant lui) -- le riz du soir, et rien a rechauffer a midi
            if 'pas de boîte' in consigne.get('Déjeuner', ''): midi = 'à midi, un repas simple : pas de boîte aujourd’hui'
            # 15 novembre : un jour de salle, le riz part en rentrant, avant la douche (consigne « Retour de la salle ») --
            # a 08:30 il cuit deja ; « lance le riz » ici le faisait lancer deux fois
            salle = any(x['l'] == 'Retour de la salle' and x['h'] < h for x in g)
            # 9 décembre : le matin du départ pour le Luxembourg, pas de riz (le soir, il dîne là-bas) -- ni à lancer, ni à ranger
            sans_riz = riz == 0
            r = ('repas', 'Le shake et une page de Coran' if (salle or sans_riz) else 'Lance le riz, puis le shake et une page de Coran', '', [
                ('Le riz, lancé ' + ('en rentrant de la salle' if 'Sport' in labs else 'avant la douche') + ' : %d g rincés trois fois, l’eau au trait, une pincée de sel iodé — c’est le riz du soir (%s).' if salle else
                 'Le riz : %d g rincés trois fois, l’eau au trait, une pincée de sel iodé. Cuve lancée : c’est le riz du soir (%s).') % (riz, midi),
                'Le shake : %d ml de boisson d’avoine, %d g de skyr, %d g de flocons, une banane, %d g de fruits rouges, %d g de miel, %d g d’amandes. 40 s de mixeur.'
                % (q['avoine'], q['skyr'], q['flocons'], q['fruitsrouges'], q['miel'], q['amandes']),
                'Une page de Coran pendant que tu bois.', 'Le blender rincé.', 'Ta gourde de 1,5 L remplie, à finir avant le déjeuner.',
                'Quand le riz est cuit : en boîte, au frigo dès qu’il est tiède.', 'La sadaqah du jour, même petite.'])
            if sans_riz: r = (r[0], r[1], r[2], ['Pas de riz ce matin : ce soir, tu dînes au Luxembourg.'] + [x for x in r[3] if 'riz' not in x.lower()])
            # 26 novembre : la consigne datee du jour 1 (« s'il te manque de quoi faire le shake ou le riz... ») n'etait que dans
            # le tableau de bord ; la ligne du shake la porte en premier
            if c.startswith('Jour 1'):
                r = (r[0], r[1], r[2], [phrases(c)[0]] + r[3])
            # 9 décembre, 05:30 : le jeudi 10, pas de courses la veille (malade) -- la consigne datée le dit, la ligne aussi
            manque = next((p_ for p_ in phrases(c) if p_.startswith('Il manque quelque chose')), None)
            if manque: r = (r[0], r[1], r[2], r[3] + [manque + ' ' + next((p_ for p_ in phrases(c) if p_.startswith('Fais avec ce que tu as')), '')])
        elif lab == 'Déjeuner':
            r = ('repas', ('Le batch, puis ton déjeuner' if c.startswith('Le batch') else 'Déjeuner' + (', un repas frais' if 'repas frais' in c else '')), '', phrases(c) + ['La vaisselle tout de suite.', 'Ta gourde remplie une deuxième fois.'])
            # 15 décembre, 13:03 : le mercredi 16, le batch a son propre bloc juste avant (12:20) -- le déjeuner en est la première portion
            if '🍲 Batch (session du mardi)' in labs: r = (r[0], 'Déjeuner, la première portion du batch', r[2], r[3])
            # 15 novembre, « rajoute un 3e brossage de dents après le déjeuner » : à la fin du repas, avant la sieste

        elif lab == '😴 Micro-sieste': r = ('soin', 'Pas de sieste aujourd’hui' if (blanche or c.startswith('Pas de sieste')) else 'Micro-sieste', c, None)
        elif lab == 'Collation entraînement': r = ('repas', 'Collation', c, None)
        elif lab == 'Collation combat': r = ('repas', 'Collation' if blanche else 'Collation avant le JJB', c, None)
        elif lab == 'Trajet salle': r = ('sport', 'Vingt minutes dehors, au jour qui se lève' if c.startswith('Pas de salle') else 'Départ pour la salle', c, None)
        elif lab == 'Sport' and iso == PREMIERE_SALLE:
            # 19 novembre : la premiere seance est la seance de reference -- la Batcave le dit au plan du jour (seanceReferenceDue)
            # 4 décembre : au palier 1, la Batcave la dit facultative -- la ligne le garde, avant les maximums
            r = ('sport', 'La salle · la séance de référence', FACULTATIVE(c) + 'Échauffement : 5 minutes de vélo ou de rameur. Puis tes maximums, une série de chaque, 3 min de repos entre deux : tractions, dips, pompes, suspension à la barre (en secondes). Note les quatre chiffres dans l’onglet Sport, dans la carte du haut. Si le médecin n’a pas encore vu tes douleurs à la poitrine : garde une ou deux reps en réserve, et arrête tout au moindre serrement. Ensuite, la séance du jour à la moitié des tours : cherche tes charges, loin de l’échec, et coche chaque exercice.', None)
        elif lab == 'Sport' and iso in RETESTS:
            # 26 novembre : le lundi de retest, la ligne de la salle le dit (la carte des maximums de l'onglet Sport porte les deux champs)
            r = ('sport', 'La salle · le retest, puis ' + SEANCE.get(dow, 'la séance du jour'), (c if 'Retest' in c else 'Retest : après l’échauffement, tractions au maximum, 3 min de repos, dips au maximum, au poids du corps — les deux chiffres dans l’onglet Sport, dans la carte du haut. ' + sport_texte(SANS_REFERENCE(c), dow)), None)
        elif lab == 'Sport' and 'Repos : pas de séance' in c: r = ('sport', 'Repos : pas de salle aujourd’hui', c, None)   # le jeudi 10 (SEANCES_DATEES : Off)
        elif lab == 'Sport': r = ('sport', 'La salle · ' + SEANCE.get(dow, 'la séance du jour'), sport_texte(SANS_REFERENCE(c), dow), None)
        # 9 décembre, 02:00 : le jeudi 10, le créneau de la salle est un bloc d'étude (GRILLES_DATEES) -- il ne rentre de
        # nulle part : ce bloc, c'est le riz lancé avant la douche
        elif lab == 'Retour de la salle': r = ('sport', 'Retour à pied', c, None) if 'Sport' in labs else ('repas', 'Lance le riz', c, None)
        # 8 décembre, 22:50 : le mercredi 9, le créneau du tatami devient sa première séance de salle (la consigne datée le dit)
        elif lab == 'Trajet club': r = ('sport', ('Départ pour la salle' if 'salle' in c else 'Sors de chez toi') if blanche else 'Départ pour le club', c, None)
        elif lab == '🥋 JJB': r = ('sport', ('La salle · ta première séance, le haut du corps' if 'la salle à la place' in c else 'Pas de JJB aujourd’hui') if blanche else 'JJB, jusqu’à ' + fin, c, None)
        elif lab == 'Retour du club': r = ('sport', ('Les courses du batch, puis le shake' if 'Mercadona' in c else 'Le shake') if blanche else 'Retour : le shake de récup, la douche, la machine', '', phrases(c))
        elif lab == 'Trajet cours': r = ('cours', 'Départ pour le cours', c, None)
        elif lab == 'Cours': r = ('cours', 'Cours, jusqu’à ' + fin, c, None)
        elif lab == 'Trajet retour': r = ('cours', 'Retour', '', phrases(c))
        elif lab == 'Dîner':
            r = ('repas', 'Dîner', '', phrases(c) + ['Le lave-vaisselle rempli et lancé (une pastille), la cuve du rice cooker lavée à la main, le plan de travail essuyé.'])
        elif lab == 'Temps libre':
            if 'deuxième session de batch' in c and batch_mardi is None:
                batch_mardi = (h, fin)
                continue
            if 'revue du dimanche' in c: r = ('libre', 'La revue de la semaine, puis libre', c, None)
            else: r = ('libre', 'Temps libre', '' if c.strip() in ('', 'Libre.') else c, None)
        elif lab == "Repos après l'examen": r = ('libre', 'Repos après l’examen', c, None)
        elif lab == '🚿 Douche du soir': r = ('soin', 'Douche du soir', '', phrases(c))
        elif blanche and lab in ('Brossage de dents', 'Coucher'): continue          # ce soir-là, tout est dans la ligne de 21:00
        elif lab == '📖 Écran off — lecture papier' and blanche:
            r = ('soin', 'Au lit à 21:00', '', ['La clôture du jour dans la Batcave (2 min).', 'Les dents : 2 min, et le fil dentaire.',
                 'Téléphone en charge hors de la chambre, réveil à 05:20, posé loin du lit.', 'Pas de lecture ce soir : tu dors.',
                 'Si tu ne dors pas au bout de 20 min, lève-toi, lis 10 min sous une lumière faible, puis reviens.'])
        elif lab == '📖 Écran off — lecture papier': r = ('soin', 'Écrans coupés', '', pas_ecrans(doses))
        elif lab == 'Brossage de dents': r = ('soin', 'Brossage de dents', '', ['2 min, avec le dentifrice au fluor : toutes les faces, le bord des gencives.', 'Le fil dentaire, entre chaque dent.', 'Crache sans rincer.', 'Toilettes.'])
        elif lab == 'Douche + brossage de dents':
            r = ('soin', 'Douche, puis brossage de dents', '', phrases(c) or ['La clôture du jour dans la Batcave (2 min), téléphone en charge hors de la chambre.',
                 'Douche tiède, 10 min.', 'Brossage, 2 min, et le fil dentaire.'])
        elif lab == 'Coucher': r = ('soin', 'Au lit', (c + ' ' if c else '') + 'Si tu ne dors pas au bout de 20 min, lève-toi, lis 10 min sous une lumière faible, puis reviens.', None)
        elif lab == 'Trajet mosquée': r = ('foi', 'Départ pour la mosquée', c + (' Le kimono étendu avant de partir.' if jjb else ''), None)
        elif lab.startswith('Jumu'): r = ('foi', 'Jumu’ah', c + (' ' if c else '') + 'Elle remplace Dhuhr : coche aussi la case Dhuhr.', None)
        elif lab == '🛒 Courses de la semaine':
            coif = a('Coupe de cheveux')
            # 26 novembre : à 14:52, l'heure du rappel « Enlever les tapis », il est aux courses -- les tapis s'enlèvent avant de partir
            tapis_courses = bool(fin) and mn(h) <= mn('14:52') < mn(fin)
            r = ('maison', ('Le coiffeur, puis les courses de la semaine' if coif else 'Les courses de la semaine'),
                 ('Avant de partir, les tapis enlevés du sol : le robot passe à 15:45 et à 18:15. ' if tapis_courses else '') +
                 ('D’abord le coiffeur (30 €, prévu au budget). Puis les courses. ' if coif and 'coiffeur' not in c else '') + c +
                 ' La liste est calculée dans l’onglet Courses de la Batcave (nourriture, soin, ménage) : coche en magasin, le ticket dans Budget le jour même.', None)
        elif lab == 'Rangement des courses':
            r = ('maison', 'Rangement des courses' + (', puis le balai' if a('balai') else ''), '', phrases(c) + (['Le balai passé : cuisine, entrée et salle de bain.'] if a('balai') else []))
        elif lab == '🍲 Batch cooking de la semaine':
            ph = phrases(c)
            coupe = next((n for n, x in enumerate(ph) if x.startswith('Puis, vers 15:30')), len(ph))
            r = ('maison', 'Batch cooking, la première session', '', ph[:coupe] + ['À 15:30, la laverie.'])
        elif lab.startswith('🧽 Ménage'): r = ('maison', 'Ménage', c, None)
        elif lab == '🧘 Mobilité des hanches': r = ('soin', 'Mobilité des hanches', c, None)
        # 13 décembre, 23:50 : la salle du soir de janvier (SALLE_SOIR dans la Batcave), 19:30 → 20:45, trajets compris
        elif lab == '💪 Salle du soir': r = ('sport', 'La salle du soir, jusqu’à ' + fin, c, None)
        elif lab == '🧳 Valise et appartement': r = ('maison', 'La valise et l’appartement', '', phrases(c))
        elif lab == '✈️ Voyage vers le Luxembourg': r = ('rdv', 'Le voyage vers le Luxembourg', c, None)
        elif lab == '✈️ Retour à Alicante': r = ('rdv', 'Le retour à Alicante', c, None)
        elif lab == 'En famille': r = ('libre', 'En famille', c, None)
        elif lab == '🛒 Courses du retour': r = ('maison', 'Les courses du retour', c, None)
        elif lab == '🍲 Batch du retour': r = ('maison', 'Le batch du retour', c, None)
        # 9 décembre, 05:30 : le jeudi 10, les courses et le batch dans le bloc de 11:20 (GRILLES_DATEES dans la Batcave)
        elif lab == '🛒 Courses et batch': r = ('maison', 'Les courses, puis le batch', '', phrases(c))
        # 15 décembre, 13:03 : la fièvre -- le batch du mardi 15 passe au mercredi 16 à 12:20, avant le déjeuner (BATCHS_DECALES dans la Batcave)
        elif lab == '🍲 Batch (session du mardi)': r = ('maison', 'Le batch d’hier soir', '', phrases(c))
        elif lab.startswith('🩺 Rendez-vous ORL'): r = ('rdv', 'Le rendez-vous ORL, à 08:00', c, None)
        elif lab == 'Collation': r = ('repas', 'Collation', c, None)
        if r is None: raise SystemExit(iso + ' : bloc inconnu : ' + lab)
        kk, t, d, p = r
        row = {'t': h, 'k': kk, 'titre': t, 'd': d}
        if p: row['pas'] = p
        rows.append(row)
        if lab == 'Déjeuner' and fin:
            # 8 décembre, 23:45 : le mercredi de la nuit blanche, le déjeuner sort du batch vers 13:15 -- les dents à 13:30
            rows.append({'t': ('13:30' if blanche else fin), 'k': 'soin', 'titre': 'Brossage de dents', 'd': '', '_avant': True, 'pas': [
                '2 min, avec le dentifrice au fluor : toutes les faces, le bord des gencives.', 'Crache sans rincer : le fluor reste sur l’émail.']})

    # les revisions, d'un seul tenant
    creneaux.sort(); blocs = []
    for x, z in creneaux:
        if blocs and x <= blocs[-1][1]: blocs[-1][1] = max(blocs[-1][1], z)
        else: blocs.append([x, z])
    total = sum(z - x for x, z in blocs) + clore
    sans_salle = 'Sport' not in labs
    if sans_salle:
        for r in rows:
            if r.get('k') == 'etude' and r.get('fin') and mn(r['t']) <= mn('08:00') < mn(r['fin']):
                r['pas'] = ['À 08:00 : 15 min de lumière, fenêtre grande ouverte.'] + (r.get('pas') or [])
                break

    # 15 novembre au soir : l'agenda sonne chaque jour à 14:52 (« Enlever les tapis ») ; le départ de 15:00 le dit déjà
    if not any('Tapis enlevés' in b['c'] for b in g) and not tapis_courses and not (LUX[0] <= iso < LUX[1]):
        rows.append({'t': '14:52', 'k': 'maison', 'titre': 'Les tapis enlevés du sol', 'd': 'Le robot passe à 15:45 et à 18:15 : il se bloque sur les tapis. Ils reviennent ce soir.'})
    # ce que la grille n'a pas en bloc
    if 'Collation entraînement' not in labs and 'Collation' not in labs and dow in (6, 0) and not (LUX[0] < iso < LUX[1]):
        texte = '50 g d’amandes, 3 œufs durs, 7 dattes. Tant qu’il reste du fromage de ta mère : une portion en plus (2 Vache qui rit, 30 g de Caprice des Dieux ou 30 g de Philadelphia).'
        # 26 novembre : le jour 1 un samedi, aucun batch avant lui -- les oeufs durs de la semaine ne sont cuits que le dimanche
        if iso == JOUR_1 and dow == 6:
            texte = 'Pas encore d’œufs durs : le batch de demain les cuit. 50 g d’amandes, 7 dattes, et 3 œufs au plat ou brouillés, cinq minutes à la poêle (la boîte d’œufs prise en plus aux courses).'
        # 26 novembre : le dimanche à 15:45, il est à la laverie (départ 15:35) -- la collation part avec lui
        if dow == 0:
            texte = 'À emporter dans une boîte, pour pendant que la machine tourne : ' + texte
        rows.append({'t': '15:45', 'k': 'repas', 'titre': 'Collation' + (', après le rangement' if dow == 6 else ', à la laverie'), 'd': texte})
    if jjb:
        rows.append({'t': '13:10' if 'Trajet mosquée' in labs else '13:00', 'k': 'maison', 'titre': 'Étends le kimono et le rashguard',
                     'd': 'À l’air libre, à l’envers, jamais au sèche-linge.'})
    if batch_mardi:
        h0 = mn(batch_mardi[0])
        q = lambda nom, cle: sum(somme(j['repas'], nom, cle) for j in semaine[k + 1:k + 5])
        # 1er décembre : le dîner au blanc de poulet (« on passe au blanc de poulet pour chaque repas ») -- le poulet du soir
        # se cuit avec celui du midi, en deux fournées au-delà de 450 g ; la ligne de la viande hachée ne reste que s'il y en a
        pates, hachee = q('Déjeuner', 'pates'), q('Dîner', 'hachee')
        poulet = q('Déjeuner', 'poulet') + q('Dîner', 'poulet')
        leg = q('Déjeuner', 'legumes') + q('Dîner', 'legumes')
        pas = ['La machine : tes vêtements de la semaine, programme rapide, 30 à 40 °C, une dose d’adoucissant. La tenue de salle de ce matin attend le kimono de demain : jamais d’adoucissant sur le sport.',
               'Une grande casserole d’eau salée sur le feu. Quand elle bout : %d g de pâtes (mercredi à samedi midi), une minute de moins que le paquet, égouttées, un filet d’huile.' % pates,
               ('Pendant ce temps, le poulet (%d g, décongelé depuis hier soir) à la poêle, feu vif : 4 min par face, puis 3 min à couvert' % poulet) + (', en deux fournées pour qu’il grille au lieu de bouillir.' if poulet > 450 else '.')]
        if hachee: pas.append('La viande hachée (%d g), en deux fournées, 10 min chacune.' % hachee)
        pas += ['Les légumes surgelés (%d g), sans les décongeler : le brocoli 7 min, les épinards 5 min à couvert.' % leg,
                'Tout refroidir 20 min à découvert ; pendant ce temps, la vaisselle et le plan de travail.',
                '8 boîtes, toutes au frigo, le jour écrit dessus : mercredi à samedi, midi (pâtes, poulet, brocoli) et soir (' + ('viande hachée' if hachee else 'poulet') + ', épinards).']
        if iso == _decale(LUX[0], -2):
            # 9 décembre : le mardi 22, avant le Luxembourg -- trois boîtes, pas huit (le jeudi soir, il dîne là-bas)
            pas = [x.replace('(mercredi à samedi midi)', '(mercredi et jeudi midi)') for x in pas]
            pas = [('3 boîtes, toutes au frigo, le jour écrit dessus : mercredi midi et soir, jeudi midi — jeudi soir, tu dînes au Luxembourg.' if x.startswith('8 boîtes') else x) for x in pas]
        rows.append({'t': batch_mardi[0], 'k': 'maison', 'titre': 'Lance la machine, puis la seconde session de batch', 'd': '', 'pas': pas})
        t = h0 + 75
        diner = next((b for b in g if b['l'] == 'Dîner'), None)
        if diner:
            fd = mn(g[g.index(diner) + 1]['h'])
            if mn(diner['h']) <= t < fd: t = fd
        rows.append({'t': hh(t), 'k': 'maison', 'titre': 'Le sol de la cuisine, puis étends le linge',
                     'd': '5 min d’aspirateur-serpillière dans la cuisine (réservoir vidé et rincé après), puis le linge sur l’étendoir.'})
    if '🍲 Batch cooking de la semaine' in labs and dow == 0:
        rows.append({'t': '15:30', 'k': 'maison', 'titre': 'La laverie', 'd': '', 'pas': [
            'Défais le lit : draps, taies, serviettes et lavettes dans le sac.', 'Départ 15:35 : la laverie est à 5 min à pied.',
            'À la laverie : un lavage à 60 °C, sans adoucissant si tu as le choix, puis le séchage — 45 min en tout, 8 €. Le linge sorti vers 16:25, de retour vers 16:30.',
            ('Tes ' + doses['core-es-lectura'] + ' en espagnol pendant que ça tourne.') if doses.get('core-es-lectura') else 'Un livre papier pendant que ça tourne.',
            'Le ticket dans la Batcave : Budget, catégorie Maison et ménage.']})
    # le soir : preparer demain, d'apres la grille de demain
    if suiv is not None or dow == 0:
        ls = [b['l'] for b in suiv['blocs']] if suiv else []
        sacs = []
        # 8 décembre, 23:45 : un jour de repos daté (SEANCES_DATEES : le jeudi 10) garde ses blocs de salle dans la grille --
        # le soir d'avant disait « le sac de salle prêt » pour une séance qui n'existe pas. Et le créneau du JJB qui va à la
        # salle (le mercredi 9) demande le sac de salle, pas le kimono.
        cons = {b['l']: b.get('c') or '' for b in suiv['blocs']} if suiv else {}
        repos = 'Repos : pas de séance' in cons.get('Sport', '')
        salle_jjb = 'la salle à la place' in cons.get('🥋 JJB', '')
        if ('Sport' in ls and not repos) or salle_jjb: sacs.append('le sac de salle (tenue, serviette, gourde, cadenas' + (', bandes et gants pour le sac' if suiv['dow'] in (2, 6) and not salle_jjb else '') + ')')
        if '🥋 JJB' in ls and not salle_jjb: sacs.append(SAC_JJB)
        if 'Cours' in ls: sacs.append('le sac de cours')
        exam = next((l for l in ls if l.startswith('Examen · ')), None)
        if exam: sacs.append('les affaires de l’examen ' + de(exam[len('Examen · '):]) + ' (pièce d’identité, convocation, stylos, montre)')
        d = ''
        # 8 décembre, 23:45 : le mardi 8 n'a pas eu sa machine (le batch est passé au mercredi 9) -- rien à plier le jeudi 10
        plier = dow == 4 and iso not in ('2026-12-10', LUX[0], LUX[1])
        if plier: d = 'Plie et range le linge de mardi (10 min). '
        # 9 décembre, 02:00 : le créneau de la salle du jeudi 10 devient un bloc d'étude (GRILLES_DATEES, « Lire ») -- le
        # « Trajet salle » reste, vingt minutes dehors à 06:40 : la veille le dit toujours
        marche = 'Trajet salle' in ls and 'Pas de salle ce matin' in cons.get('Trajet salle', '')
        if ('Sport' in ls and repos) or marche: d += 'Demain, pas de salle : tes chaussures et une veste près de la porte, pour les vingt minutes dehors de 06:40. '
        if sacs: d += (sacs[0][0].upper() + sacs[0][1:] + (', ' + ', '.join(sacs[1:-1]) if len(sacs) > 2 else '') + (' et ' + sacs[-1] if len(sacs) > 1 else '')) + (' prêts' if len(sacs) > 1 else ' prêt') + ', vêtements posés.'
        else: d += 'Vêtements posés.'
        if dow == 6 and not (LUX[0] < iso < LUX[1]): d += ' Rien à sortir du congélateur : demain midi, un repas frais.'
        # 15 novembre au soir : le robot passe chaque jour à 15:45 et 18:15 (la série « Enlever les tapis » de l'agenda)
        if not (LUX[0] <= iso < LUX[1]): d = 'Les tapis remis, et le bac du robot vidé à la poubelle. ' + d
        if iso == _decale(LUX[0], -1): d += ' La valise à moitié faite : les vêtements, la trousse de toilette, tes affaires de prière.'
        if iso == _decale(LUX[1], -1): d = 'La valise prête : ton billet, ta pièce d’identité et ta carte CNS, les chargeurs. ' + d
        if suiv:
            tp = '20:40'
            for r_ in rows:
                if r_['titre'].startswith('Préparer') and r_.get('fin') and mn(r_['t']) < mn('20:40') < mn(r_['fin']): tp = r_['fin']
            # 18 novembre : une preparation de 20:25 finit a 20:45, l'heure de la douche du soir -- la ligne tombait
            # a 20:45 elle aussi, en meme temps que la douche, et la note du jeudi disait 20:40. Elle passe apres
            # la douche, aux ecrans coupes : le sac et les vetements n'ont pas besoin d'un ecran.
            if any(r_['t'] == tp and 'Douche du soir' in r_['titre'] for r_ in rows):
                apres = sorted(mn(r_['t']) for r_ in rows if mn(r_['t']) > mn(tp))
                if apres: tp = hh(apres[0])
            rows.append({'t': tp, 'k': 'maison', 'titre': ('Plie le linge, puis prépare demain' if plier else 'Prépare demain'), 'd': d})
    # 15 novembre, « je veux que toutes les étapes soient dessus » : ce que la journée demande et qu'aucune ligne ne disait
    texte = lambda r: (r['titre'] + ' ' + (r.get('d') or '') + ' ' + ' '.join(r.get('pas') or [])).lower()
    tout = lambda: ' '.join(texte(r) for r in rows)
    # un soir sans cours (vacances, partiels) n'a pas de bloc « Écran off » : ses étapes manquaient
    coucher = next((b['h'] for b in g if b['l'] == 'Coucher'), None)
    if '📖 Écran off — lecture papier' not in labs and coucher:
        rows.append({'t': hh(mn(coucher) - 35), 'k': 'soin', 'titre': 'Écrans coupés', 'd': '', 'pas': pas_ecrans(doses)})
        for r_ in rows:
            if r_['titre'] == 'Douche, puis brossage de dents' and r_.get('pas') and r_['pas'][0].startswith('La clôture du jour'):
                r_['pas'] = r_['pas'][1:]
    if a('Nouvelles à la famille') and 'famille' not in tout():
        diner_r = next((r_ for r_ in rows if r_['titre'].startswith('Dîner')), None)
        if diner_r: diner_r['pas'] = (diner_r.get('pas') or []) + ['Un appel ou un message à ta famille.']
    if a('Serviette de visage') and 'serviette de visage' not in tout():
        dch = next((r_ for r_ in rows if r_['titre'] == 'Aérer, douche et soins'), None)
        if dch: dch['pas'] = (dch.get('pas') or []) + ['Une serviette de visage propre aujourd’hui.']
    if a('30 min en espagnol') and 'natif' not in tout():
        cible = (next((r_ for r_ in rows if r_['k'] == 'esp' and re.search('tuteur|compañero', texte(r_))), None)
                 or next((r_ for r_ in rows if r_['titre'] == 'Départ pour le cours'), None)
                 or next((r_ for r_ in rows if r_['titre'].startswith('JJB')), None))
        natif = doses.get('core-es-conversacion') or '30 min'
        if cible: cible['d'] = (cible.get('d') or '').rstrip() + ' Ce sont aussi tes ' + natif + ' d’espagnol avec un natif (la case du jour).'
        else:
            soir = next((r_ for r_ in rows if r_['titre'] == 'Temps libre' and mn(r_['t']) >= mn('17:00')), None) or next((r_ for r_ in rows if r_['titre'].startswith('Dîner')), None)
            if soir: soir['pas'] = (soir.get('pas') or []) + ['Tes ' + natif + ' d’espagnol avec un natif, si ce n’est pas fait : un appel à un compañero ou à ton tuteur.']
    # les formules du jour : depuis le 5 décembre, un seul déclencheur, tous les jours -- le déjeuner, pendant que le repas
    # chauffe. La consigne du déjeuner le dit (ACCROCHES_BLOC dans la Batcave) ; cette ligne ne sert que si elle manquait.
    if a('formules') and 'formules' not in tout():
        dej = next((r_ for r_ in rows if r_['titre'].startswith('Déjeuner')), None)
        if dej: dej['pas'] = (dej.get('pas') or []) + ['Pendant que ça chauffe : tes ' + (doses.get('core-es-formulas') or 'dix formules') + ' du jour (Anki, paquet Español).']
    linge_manque = a('Linge') and not re.search('linge|machine', tout())
    rows.sort(key=lambda r: (mn(r['t']), -1 if r.get('_avant') else (3 if r.get('en') else (2 if r.get('fin') else 1))))

    # les cinq prieres, a leur place (build16.py)
    PR = dict((n, t) for n, t in prieres(iso))
    ordre = ['Fajr', 'Dhuhr', 'Asr', 'Maghrib', 'Isha']
    def contexte(tm):
        cx = None
        for r in rows:
            if r.get('en') or r['k'] == 'foi': continue
            if mn(r['t']) <= tm: cx = r
        return cx
    def fin_de(cx):
        return min(mn(r['t']) for r in rows if not r.get('en') and r['k'] != 'foi' and mn(r['t']) > mn(cx['t']))
    diner = next(r for r in rows if r['titre'] in ('Dîner', 'Dîner, en famille'))   # 9 décembre : au Luxembourg, « Dîner, en famille »
    for n_, nom in enumerate(ordre):
        if nom == 'Dhuhr' and any(l.startswith('Jumu') for l in labs): continue
        t = mn(PR[nom]); cx = contexte(t); titre = cx['titre'] if cx else ''
        ensuite = PR[ordre[n_ + 1]] if n_ + 1 < len(ordre) else None
        en, d = True, 'Ablutions, puis la prière (5 min).'
        if titre.startswith('Cours,'):
            if nom == 'Isha': t, en, d = mn(diner['t']), False, 'En rentrant, avant de manger : ablutions, puis la prière.'
            else: d = 'À la première pause du cours, avant ' + ensuite + '.'
        elif titre == 'Retour':
            t, en, d = mn(cx['t']) + 30, False, 'En rentrant : ablutions, puis la prière.'
        elif titre == 'Micro-sieste':
            t, en, d = mn(cx['t']) + 20, False, 'Au réveil de la sieste : ablutions, puis la prière. Le bloc suivant commence 5 min plus tard.'
        elif titre == 'Départ pour le cours':
            d = 'Au cours, à la première pause, avant ' + ensuite + ' : ablutions, puis la prière.'
        elif titre.startswith('Départ pour l’examen') or (cx and cx['k'] == 'rdv' and titre.startswith('Examen ')):
            ex = next(r for r in rows if r['k'] == 'rdv' and r['titre'].startswith('Examen '))
            t, en, d = mn(ex['fin']), False, 'En sortant de l’examen' + (', avant ' + ensuite if ensuite else '') + ' : ablutions, puis la prière.'
        elif titre.startswith('Lance la machine'):
            d = 'Pendant que l’eau des pâtes chauffe : ablutions, puis la prière.'
        elif titre.startswith('Batch cooking'):
            d = 'Pendant que tout refroidit : ablutions, puis la prière.'
        elif titre == 'Les courses du retour':
            # 9 décembre : le 31, les courses de 13:00 et leur rangement finissent à 14:30 -- la prière juste après, avant le batch
            t, en, d = mn('14:30'), False, 'Après le rangement des courses, avant le batch : ablutions, puis la prière.'
        elif titre.startswith('Le coiffeur') or titre.startswith('Les courses'):
            t, en, d = mn('15:45'), False, 'Après le rangement des courses : ablutions, puis la prière.'
        elif titre == 'Espagnol · tutor':
            t, en, d = fin_de(cx), False, 'Juste après le tuteur : ablutions, puis la prière.'
        elif titre.startswith('Déjeuner') or titre.startswith('Dîner'):
            d = 'Juste après le ' + ('déjeuner' if titre.startswith('Déjeuner') else 'dîner') + ' : ablutions, puis la prière.'
        elif cx and cx['k'] in ('etude', 'projet', 'esp'):
            d = 'Une pause de 5 min : ablutions, puis la prière.'
        elif cx and cx['k'] == 'sport':
            d = 'Après la séance : ablutions, puis la prière.'
        rows.append({'t': hh(t), 'k': 'foi', 'en': en, 'titre': nom + (' (' + PR[nom] + ')' if hh(t) != PR[nom] else ''), 'd': d})
    rows.sort(key=lambda r: (mn(r['t']), -1 if r.get('_avant') else (0 if (r['k'] == 'foi' and not r.get('en')) else (3 if r.get('en') else (2 if r.get('fin') else 1)))))
    for r_ in rows: r_.pop('_avant', None)

    # a ne pas oublier
    N = []
    if iso == JOUR_1:
        # 4 décembre : le départ est le samedi 5, le premier jour du palier 1 -- le jour 1 du programme reste le mercredi 2
        N.append(('Le palier 1 commence ce matin.' if (pal and iso == NUIT_BLANCHE) else 'Le palier 1 commence ce matin, réveil 05:20.' if pal else 'Jour 1 : tout commence ce matin, réveil 05:20.') + ' D’abord la copie vierge (bouton Sauvegarde), avant toute saisie.')
        # 8 décembre : le départ suit une nuit blanche (son recalage du sommeil, la version rapide)
        if iso == NUIT_BLANCHE: N.append('Tu n’as pas dormi cette nuit : pas de sieste, pas de tatami. 10:20 : la salle, ta première séance (tes maximums d’abord). En rentrant, les courses chez Mercadona ; 12:20, le batch. Au lit à 21:00 ; demain, réveil 05:20.')
        # 26 novembre : le jour 1 un samedi -- le centro de salud ne donne pas de rendez-vous le week-end ; l'appel passe au lundi
        if dow in (6, 0):
            N.append('Pas encore vu le médecin pour les douleurs à la poitrine ? Le centro de salud ne donne pas de rendez-vous le week-end : prends-le en ligne aujourd’hui (cita previa de la GVA), sinon appelle lundi à 08:00. Une douleur forte, qui serre ou qui coupe le souffle : les urgences, sans attendre.')
        else:
            N.append('Pas encore vu le médecin pour les douleurs à la poitrine ? Appelle le centro de salud à 08:00' + (', en rentrant de la salle' if 'Sport' in labs else '') + ' : rendez-vous et prise de sang.')
        if dow == 6 and 'pas de boîte' in consigne.get('Déjeuner', ''):
            N.append('Pas de boîte aujourd’hui : le premier batch est demain. Ce matin et à midi, mange avec ce que tu as ; aux courses de 13:30, prends en plus de quoi dîner (100 g de viande hachée) et une boîte d’œufs.')
    # le premier lundi apres un jour 1 de week-end : l'appel au centro de salud
    if dow == 1 and _decale(iso, -2) <= JOUR_1 < iso:
        N.append('08:00 : appelle le centro de salud, si le rendez-vous pour les douleurs à la poitrine n’est pas encore pris.')
    # 9 décembre, 05:30 : le mercredi 9 (le premier jour de la pause) n'est plus montré -- la note passe au jeudi 10
    # 11 décembre : le vendredi 11 malade, tout repart le samedi 12 (JOUR_1) -- la note passe au premier jour montré
    if (prec is not None and prec.get('espagnol') and not J.get('espagnol')) or iso == JOUR_1:
        N.append(('L’espagnol est en pause jusqu’au S2 : ses blocs vont à la boutique dès aujourd’hui' if iso in ('2026-12-09', '2026-12-10', JOUR_1) else 'Les blocs Projets perso reviennent : l’e-commerce commence aujourd’hui') + ' (Dossier E-commerce, semaine 1). Chaque bloc dit quoi faire.')
    exam = next((b for b in g if b['l'].startswith('Examen · ')), None)
    if exam:
        dep = next((b['h'] for b in g if b['l'].startswith('Trajet · Examen · ')), None)
        N.append('Examen ' + de(exam['l'][len('Examen · '):]) + ' à ' + exam['h'] + (' : départ ' + dep + ', ' if dep else ' : ') + 'pièce d’identité et convocation.')
    if dow in (1, 2, 3, 4, 5) and 'Cours' not in labs and not exam:
        if J.get('periode') == 'partiels': N.append('Partiels : pas de cours. Chaque bloc d’étude dit quelle matière réviser, l’examen le plus proche d’abord.')
        elif VACANCES[0] <= iso <= VACANCES[1]: N.append('Vacances de Noël : pas de cours. La journée suit la grille de cette page.')
        elif INTERSEMESTRE[0] <= iso <= INTERSEMESTRE[1]: N.append('Entre les deux semestres : pas de cours. Le second commence lundi 25 janvier.')
        else: N.append('Jour férié' + (' (' + FERIES[iso] + ')' if iso in FERIES else '') + ' : pas de cours. L’après-midi suit la grille de cette page.')
    if suiv is not None:
        ex2 = next((b for b in suiv['blocs'] if b['l'].startswith('Examen · ')), None)
        if ex2: N.append('Demain à ' + ex2['h'] + ' : examen ' + de(ex2['l'][len('Examen · '):]) + '. Ce soir, coucher à l’heure.')
    N += prepas
    if 'Sport' in labs and iso == PREMIERE_SALLE: N.append('La salle à 07:00 : la séance de référence. Tes maximums d’abord (tractions, dips, pompes, suspension), notés dans l’onglet Sport ; puis la séance du jour, à la moitié des tours.')
    elif 'Sport' in labs and iso in RETESTS: N.append('La salle à 07:00 : le retest d’abord — tractions et dips au maximum, notés dans l’onglet Sport —, puis la séance.')
    elif 'Sport' in labs and 'Repos : pas de séance' in consigne.get('Sport', ''): N.append('Pas de salle aujourd’hui : repos. À 06:40, vingt minutes de marche dehors.')
    elif 'Sport' in labs: N.append('La salle à 07:00' + (' : bandes et gants dans le sac.' if dow in (2, 6) else '.'))
    # 9 décembre, 02:00 : le jeudi 10, le créneau de la salle est au rattrapage (GRILLES_DATEES) -- la note du repos reste, et dit
    # où va l'heure de 07:00
    elif 'Trajet salle' in labs and 'Pas de salle ce matin' in consigne.get('Trajet salle', ''):
        N.append('Pas de salle aujourd’hui : repos. À 06:40, vingt minutes de marche dehors ; à 07:00, le rattrapage, l’heure d’étude que le batch a prise hier.')
    if jjb and iso == PREMIER_JJB: N.append('Premier JJB depuis la pause. Encore de la fièvre, mal au ventre ou à la gorge ? Pas de tatami aujourd’hui : repos, tu reprends au prochain cours. Sinon : au club, la licence (30 €) et le mois de janvier (70 €), par carte. Les douleurs à la poitrine pas encore montrées au médecin ? Dis-le au professeur, vas-y doucement, et arrête au moindre serrement.')
    if jjb: N.append('JJB à 10:30 : la collation à 10:05, le kimono en machine en rentrant' + (', étendu avant la mosquée.' if 'Trajet mosquée' in labs else '.'))
    if 'Trajet mosquée' in labs: N.append('13:15 : Jumu’ah à la mosquée.')
    if 'passe du congélateur au frigo' in consigne.get('Dîner', ''): N.append('Au dîner : la viande de mardi passe du congélateur au frigo.')
    if batch_mardi: N.append(batch_mardi[0] + ' : la seconde session de batch, avec une machine de vêtements en même temps.')
    if 'sardines' in consigne.get('Collation entraînement', ''): N.append('Collation : les sardines à la place des œufs.')
    if a('Taie d’oreiller changée') and not a('Draps'): N.append('Serviettes et taie d’oreiller propres.')
    if a('Douche froide'): N.append('Douche du matin : finis par ' + (doses.get('core-douche-froide') or '30 à 60 s') + ' d’eau froide.')
    # 9 décembre, 02:00 : la note du jeudi suit « Prépare demain » -- pas de linge à plier le jeudi 10 (pas de machine le
    # mardi 8 : le batch est passé au mercredi 9), ni les jeudis du départ et du retour du Luxembourg
    if dow == 4 and iso not in ('2026-12-10', LUX[0], LUX[1]):
        pl = next((r_ for r_ in rows if r_['titre'].startswith('Plie le linge')), None)
        N.append((pl['t'] if pl else '20:40') + ' : plie et range le linge.')
    if '🛒 Courses de la semaine' in labs:
        N.append('13:30 : ' + ('le coiffeur, puis ' if a('Coupe de cheveux') else '') + 'les courses de la semaine.')
        N.append('Au rangement : la viande de mardi au congélateur, crue.')
    if dow == 0:
        N.append('Au réveil : pesée à jeun et tour de taille' + ((', puis les photos du point de départ : c’est à elles que tu compareras les suivantes.' if iso == PREMIERES_PHOTOS else ', puis les photos du point d’étape.') if a('Photos') else '.'))
        # 8 décembre : le premier dimanche de la montée est le 13 -- les photos du point de départ et la brosse neuve tombaient le 6 (ANCRE_DIMANCHE), rien n'a été fait
        if iso == RATTRAPAGE_PHOTOS: N.append('Les photos du point de départ et la brosse à dents neuve étaient prévues dimanche 6 : pas faites ? C’est ce matin, après la pesée (peau et corps, note l’endroit et la lumière).')
        if 'Español · simulación' in labs:
            m = re.search(r'passage (\d) sur (\d)', consigne['Español · simulación'])
            prem = 'premier passage' in consigne['Español · simulación']
            N.append('11:20 : l’épreuve d’espagnol' + (', passage ' + m.group(1) + ' sur ' + m.group(2) if m else (', le premier passage : le diagnostic, ta ligne de départ' if prem else '')) + ' — les trois chiffres à la clôture du soir.')
        N.append('12:20 : un repas frais, pas de boîte (pâtes, 3 œufs, brocoli).')
        N.append('14:30 : la première session de batch. 15:30 : la laverie, puis le ménage à ton retour.')
        if a('Ongles'): N.append('Les ongles' + (', mains et pieds.' if a('Photos') else ', des mains.'))
        if a('Brosse à dents'): N.append('Une brosse à dents neuve, ce matin.')
    if dow == 1 and suiv is not None:
        sam = next((j for j in semaine if j['dow'] == 6), None)
        if sam and any('Coupe de cheveux' in h['label'] for h in (sam.get('duJour') or [])):
            N.append('Le coiffeur samedi : prends rendez-vous pour 13:30.')
    if J.get('espagnol') and suiv is not None and not suiv.get('espagnol'):
        N.append('Dernier jour du mois d’espagnol : demain, les blocs Projets perso reviennent pour l’e-commerce.')
    if a('Entretien du mois'): N.append('Au ménage : l’entretien du mois des machines — le robot (capteurs, contacts, roue avant, brosse latérale), l’aspirateur-serpillière (brosse lavée, joint), le filtre du lave-vaisselle.')
    if a('Machine à laver : filtre'): N.append('Au ménage : la machine à laver — le filtre en bas à l’avant, le joint du hublot, le bac à lessive.')
    if a('détartrés'): N.append('Pendant le ménage : le détartrage de la bouilloire et du rice cooker (vinaigre blanc ou acide citrique, une heure).')
    if a('Frigo vidé'): N.append('Avant de ranger les courses : le frigo vidé et nettoyé.')
    # 15 novembre, tard le soir (HABIT_SEED_V15) : les tâches rares, chacune son dimanche
    if a('Matelas tourné'): N.append('15:30, le lit défait : le matelas tourné tête-pieds et aspiré.')
    if a('Oreiller lavé'): N.append('À la laverie : l’oreiller aussi, avec les draps.')
    if a('Couette lavée'): N.append('À la laverie : la couette, dans la grande machine (8 à 10 € de plus).')
    if a('Robot : filtre neuf'): N.append('Au ménage : le filtre du robot neuf.')
    if a('brosse latérale neuve'): N.append('Au ménage : la brosse latérale du robot neuve.')
    if a('brosses principales neuves'): N.append('Au ménage : les brosses principales du robot neuves.')
    if a('Aspirateur : brosse et filtre'): N.append('Au ménage : la brosse et le filtre de l’aspirateur-serpillière neufs.')
    if iso[8:] == '24': N.append('Le 24 : les factures et le budget relus (onglet Budget), avant le virement du 25.')
    if linge_manque: N.append('Une machine aujourd’hui : la tenue de salle des derniers jours, 30 °C, à l’envers, sans adoucissant.')
    en_plus, routine = [], []
    du_jour = [hb for hb in (J.get('duJour') or []) if hb.get('id') not in att]
    # 17 novembre, « et la 5 » : comme dans la Batcave (REGROUPES), le jour où sa case mère tombe, l'entretien se range
    # dans le ménage du dimanche et le linge rare dans les draps -- une seule case, « avec : … »
    presents = {hb.get('id'): hb for hb in du_jour}
    mere = {c: m for m, enfants in REGROUPES.items() if m in presents for c in enfants if c in presents}
    for hb in du_jour:
        h = hb['label']
        if hb.get('id') in mere: continue
        est_routine = hb.get('id') in ROUTINE_IDS or h in ROUTINE_LIBELLES
        if h in QUOTIDIENNES and not est_routine: continue
        x = COURTS.get(h, h)
        if x == 'Ongles des mains' and a('Photos'): x = 'Ongles des mains et des pieds'
        if x == 'Créatine — 5 g': x = 'Créatine, 5 g'
        avec = [COURTS.get(presents[c]['label'], presents[c]['label']) for c in REGROUPES.get(hb.get('id'), []) if mere.get(c) == hb.get('id')]
        if avec: x += ', avec : ' + ' · '.join(y[:1].lower() + y[1:] for y in avec)
        (routine if est_routine else en_plus).append(x)
    # 5 décembre, les accroches : la liste « chaque jour » de la page se lit jour par jour pendant la montée -- seulement
    # les cases ouvertes ce jour-là, à leur dose (« Étirements, 2 min », « 5 pages en espagnol »). À la dose entière, elle
    # redevient la liste commune (CHAQUE_JOUR) et le jour n'en porte pas.
    ids = {hb.get('id') for hb in du_jour}
    chaque = []
    if 'core-lumiere' in ids: chaque.append('Lumière du matin')
    if 'core-fajr' in ids: chaque.append('Les cinq prières')
    if 'core-etirements' in ids: chaque.append('Étirements' + ('' if doses.get('core-etirements', '5 min') == '5 min' else ', ' + doses['core-etirements']))
    if 'core-ecran' in ids: chaque.append('Téléphone hors de la chambre')
    if 'core-sadaqah' in ids: chaque.append('Sadaqah')
    if 'core-famille' in ids: chaque.append('Nouvelles à la famille')
    if 'core-es-conversacion' in ids: chaque.append((doses.get('core-es-conversacion') or '30 min') + ' d’espagnol avec un natif')
    if 'core-es-formulas' in ids:
        f = doses.get('core-es-formulas') or 'dix formules'
        chaque.append('Les dix formules' if f == 'dix formules' else f[:1].upper() + f[1:])
    if 'core-es-lectura' in ids: chaque.append((doses.get('core-es-lectura') or '20 pages') + ' en espagnol')
    cib = J.get('cible') or {}
    rev = cib.get('rev') or 0
    duree = lambda m: ((('%d h %02d' % (m // 60, m % 60)) if m % 60 else ('%d h' % (m // 60))) if m >= 60 else ('%d min' % m))
    ligne = 'Révisions : %d h %02d dans la journée' % (total // 60, total % 60)
    if rev:
        ligne += ' · %s au minuteur, comme le tableau de bord' % duree(rev)
    if pal:
        # le crescendo : ce que le palier demande aujourd'hui (la cible du tableau de bord), et jusqu'à quand il dure
        es = cib.get('es') or 0
        import datetime as _dtp
        fin_p = _dtp.date.fromisoformat(pal['au'])
        if iso >= ETUDE_PLEINE_DES:
            # 9 décembre, 00:35 : l'étude en entier dès le 9 (la Batcave : ETUDE_PLEINE_DES) -- le palier ne règle plus que les habitudes
            ligne = 'Palier %d sur %d · toute ton étude compte : %s au minuteur, comme le tableau de bord' % (pal['n'], pal['sur'], duree(rev))
            # 11 décembre : la fin du rattrapage se lit dans le plan de la Batcave (fin_rattrapage), plus en dur -- le samedi 26
            N.insert(1 if iso == JOUR_1 else 0, 'Palier %d sur %d, jusqu’au %s : tous tes blocs d’étude comptent, %s. Les habitudes, elles, montent pas à pas.'
                     % (pal['n'], pal['sur'], date_longue(pal['au'], (fin_p.weekday() + 1) % 7), fin_rattrapage_texte()))
        else:
            ligne = 'Palier %d sur %d · ton plancher : %s d’école%s au minuteur, comme le tableau de bord' % (pal['n'], pal['sur'], duree(rev), (' et %s d’espagnol' % duree(es)) if es else '')
            N.insert(1 if iso == JOUR_1 else 0, 'Palier %d sur %d, jusqu’au %s : seul le plancher est demandé, dans tes premiers blocs. Le reste de la grille est du bonus, et il compte.'
                     % (pal['n'], pal['sur'], date_longue(pal['au'], (fin_p.weekday() + 1) % 7)))
    # 9 décembre, 00:35 : le Luxembourg -- les notes de l'appartement (courses, batch, ménage, laverie, pesée) n'y ont pas cours
    if LUX[0] < iso < LUX[1]:
        N = [n for n in N if n.startswith('Palier')]
        # 13 décembre, 07:45 : 10 h d'étude par jour au Luxembourg aussi (grilleLuxembourg) -- la boutique y est passée à l'étude
        N.insert(0, 'Au Luxembourg, chez ta famille : pas de salle, pas de courses, pas de batch, pas de ménage. 10 h d’étude par jour pour les examens de janvier (Anki, les questions des années passées, les temas de tête), le papier de 21:00 compris ; les repas et les soirées en famille. Les prières à l’heure du Luxembourg.')
        if iso == '2026-12-25': N.append('La prière du vendredi est plus tôt qu’à Alicante (Dhuhr vers 12:40) : vérifie l’heure à la mosquée.')
        if iso == '2026-12-28': N.append('Les douleurs à la poitrine pas encore vues ? Cette semaine, un rendez-vous chez ton médecin traitant au Luxembourg, avec ta carte CNS.')
        if iso == '2026-12-29': N.append('08:00 : le rendez-vous ORL (il est dans ton agenda) — ta carte CNS.')
        if iso == '2026-12-30': N.append('Demain, le retour : ce soir, la valise prête.')
    elif iso == LUX[0]:
        N = [n for n in N if n.startswith('Palier') or n.startswith('La salle')]
        N.insert(0, 'Le départ pour le Luxembourg : la matinée comme d’habitude, la salle comprise. 13:00, la valise et l’appartement ; ton vol décide de l’heure du voyage. Ce soir, en famille.')
    elif iso == LUX[1]:
        N = [n for n in N if n.startswith('Palier')]
        N.insert(0, 'Le retour à Alicante, ce matin. L’étude reprend à 10:00. 13:00 : les courses de trois jours (le 31, Mercadona ferme plus tôt ; le 1er janvier, tout est fermé), puis le batch de 14:30. Samedi 2, les courses de la semaine reprennent.')
    elif iso == _decale(LUX[0], -1):
        N.append('Demain, le Luxembourg : ce soir, la valise à moitié faite.')
    jour = {'iso': iso, 'dow': dow, 'jour': JOURS[dow], 'court': COURT[dow], 'num': int(iso[8:]), 'mois': nom_mois(iso),
            'rattrapage': ligne, 'prieres': prieres(iso), 'notes': N, 'enPlus': en_plus, 'routine': routine, 'rows': rows}
    if chaque != CHAQUE_JOUR: jour['chaque'] = chaque
    return jour

# ---------- l'en-tete de chaque semaine ----------
COMMUNS = ['Les révisions : tu choisis quoi réviser, la page te dit seulement quand.',
           'Tout se coche dans « Ma journée », dans la Batcave. Si un bloc y change, c’est elle qui a raison.',
           'Une envie de snus : bois de l’eau, mâche un chewing-gum, marche 5 minutes. Elle passe.']

def tete(S, jours, lundi=None):
    lundi = lundi or S[0]['iso']
    espagnol = any(j.get('espagnol') for j in S)
    fin_es = next((j for j in S if j.get('espagnol') and j['iso'] == ES_FIN), None)
    debut_ecom = next((j for j in S if not j.get('espagnol')), None) if espagnol else None
    import datetime as _dt
    fin_d = _dt.date.fromisoformat(ES_FIN)
    jour_fin, jour_ecom = date_longue(ES_FIN, (fin_d.weekday() + 1) % 7), JOURS[(fin_d.weekday() + 2) % 7].lower()
    # 15 décembre, 14:20 (« je veux pas de boutique jusque apres les exmanes que des revisoons je veux ») : du 15 au dernier
    # examen, les semaines ne parlent plus d'e-commerce (SANS_BOUTIQUE ; ETUDE_SANS_BOUTIQUE_DES dans la Batcave)
    sans_boutique = any(SANS_BOUTIQUE[0] <= j['iso'] <= SANS_BOUTIQUE[1] for j in S)
    sous = 'Réveil 05:20 · coucher 21:35 · ' + ('mois d’espagnol jusqu’au ' + jour_fin if espagnol and not debut_ecom else
                                                ('fin du mois d’espagnol, l’e-commerce commence ' + jour_ecom if debut_ecom else
                                                 ('que des révisions, pas de boutique jusqu’au dernier examen' if sans_boutique else 'l’e-commerce, une semaine du dossier')))
    examens = [(j, b) for j in S for b in j['blocs'] if b['l'].startswith('Examen · ')]
    partiels = any(j.get('periode') == 'partiels' for j in S)
    vacances = any(VACANCES[0] <= j['iso'] <= VACANCES[1] for j in S)
    inter = any(INTERSEMESTRE[0] <= j['iso'] <= INTERSEMESTRE[1] for j in S)
    if examens: sous = 'Réveil 05:20 · coucher 21:35 · partiels : ' + ', '.join(b['l'][len('Examen · '):] + ' ' + COURT[j['dow']] + '. ' + str(j['num'] if 'num' in j else int(j['iso'][8:])) for j, b in examens)
    elif partiels and vacances: sous = 'Réveil 05:20 · coucher 21:35 · vacances de Noël, puis les partiels'
    elif partiels: sous = 'Réveil 05:20 · coucher 21:35 · partiels'
    elif vacances and any('Cours' in [b['l'] for b in j['blocs']] for j in S): sous = sous + ' · cours jusqu’au mardi 22, puis les vacances de Noël'
    elif vacances: sous = 'Réveil 05:20 · coucher 21:35 · vacances de Noël, pas de cours'
    elif inter: sous = 'Réveil 05:20 · coucher 21:35 · entre les deux semestres'
    # 19 novembre : pas de JJB avant le mercredi 2 decembre (« ce mois ci j'aurais pas assez pour le JJB ») -- la semaine le dit
    jjb = [j for j in S if any(b['l'] == '🥋 JJB' for b in j['blocs'])]
    # 4 décembre : la première semaine ne montre plus que le samedi 5 et le dimanche 6 (la montée repart le samedi) -- deux
    # jours sans tatami : le JJB reprend le lundi 7 (facultatif au palier 1), et la licence se règle ce jour-là
    # 8 décembre : la montée repart le mercredi 9, après une nuit blanche -- pas de tatami ce jour-là : le JJB reprend le vendredi 11
    if lundi == '2026-12-07': club = None   # la première semaine a sa ligne à elle (la salle mercredi, le JJB vendredi)
    elif len(jjb) == 0 and lundi < '2027-01-04': club = 'pas de JJB : il reprend le lundi 4 janvier, lundi, mercredi et vendredi à 10:30'
    elif len(jjb) == 0: club = 'pas de JJB cette semaine : il reprend le mercredi 2 décembre, lundi, mercredi et vendredi à 10:30'
    elif len(jjb) < 3 and lundi <= '2026-12-01': club = 'le JJB reprend le mercredi 2 décembre, lundi, mercredi et vendredi à 10:30'
    else: club = 'le JJB lundi, mercredi et vendredi à 10:30'
    # 8 décembre, 22:50 (« pour les jambes utilise les machines », « je veux faire 3 fois le haut du corps par semaine ») ; la
    # première semaine : la salle le mercredi 9 dans le créneau du tatami, repos le jeudi 10
    # 9 décembre, 00:35 : le JJB en pause jusqu'au Luxembourg (100 € gardés) -- il reprend le lundi 4 janvier (COMBAT_PAUSE_3)
    # 9 décembre, 05:30 : malade -- la première séance revient au jeudi 10 à 07:00
    # 11 décembre : malade le vendredi 11 -- la première séance passe au samedi 12 à 07:00 (premierJourSport)
    # 13 décembre : aucune séance notée le samedi 12 -- la séance de référence glisse au lundi 14 (PREMIERE_SALLE)
    # 13 décembre, 05:15 (« minimum 10h par jour ») : la salle en pause du 13 décembre au 20 janvier (ETUDE_INTENSIVE dans la
    # Batcave) -- ses matins vont à l'étude ; la séance de référence passe au jeudi 21 janvier (PREMIERE_SALLE)
    # 13 décembre, 23:50 (« à la limite on garde la salle mais le soir avant de dormir ») : en janvier, la salle revient le
    # soir, cinq fois, de 19:30 à 20:45 (SALLE_SOIR dans la Batcave) -- le mardi 5, le jeudi 7, le lundi 11, le jeudi 14, le lundi 18
    if club is None: L = ['Les matins de salle vont à l’étude du dimanche 13 au mercredi 20 janvier, le dernier examen ; en janvier, la salle revient le soir, cinq fois, de 19:30 à 20:45 ; ta séance de référence, le jeudi 21 janvier à 07:00. Pas de JJB avant le lundi 4 janvier : il reprend ce jour-là à 10:30 (lundi, mercredi et vendredi ; la licence et janvier au club).']
    elif lundi == '2026-12-21': L = ['Pas de salle (le soir, elle revient en janvier, cinq fois) ni de JJB (il reprend le lundi 4 janvier). Tu restes à Alicante : du mercredi 23 au dimanche 27, des journées d’étude complètes.']
    elif lundi == '2026-12-28': L = ['Tu restes à Alicante : le lundi 28 et le mardi 29 aussi, des journées d’étude (le mardi soir, le batch). La salle revient le soir dès le mardi 5 janvier (19:30 → 20:45) ; le JJB reprend le lundi 4 janvier à 10:30.']
    # 14 décembre, 08:40 : la semaine du 14 tombait dans la branche de janvier (« La salle, le soir : lundi 11 et jeudi 14 », des
    # dates de janvier) -- décembre a sa ligne : pas de salle, elle revient le soir en janvier
    elif lundi < '2027-01-04': L = ['Pas de salle : les matins vont à l’étude jusqu’au mercredi 20 janvier, le dernier examen ; en janvier, elle revient le soir, cinq fois, de 19:30 à 20:45 ; ' + club + '.']
    elif lundi < '2027-01-18': L = ['Les matins vont à l’étude jusqu’au mercredi 20 janvier, le dernier examen. La salle, le soir : ' + ('mardi 5 et jeudi 7' if lundi == '2027-01-04' else 'lundi 11 et jeudi 14') + ', de 19:30 à 20:45 — une séance courte de tout le corps, finie une heure avant le coucher ; ' + club + '.']
    elif lundi == '2027-01-18': L = ['La salle, le soir, lundi 18 (19:30 → 20:45) ; puis elle reprend le jeudi 21 janvier à 07:00 : la séance de référence (tes maximums d’abord), puis samedi ; ' + club + '. La séance du jour est dans l’onglet Sport de la Batcave.']
    else: L = ['La salle lundi, mardi, jeudi et samedi à 07:00 (le haut du corps lundi, jeudi et samedi, les jambes aux machines le mardi) ; ' + club + '. La séance du jour est dans l’onglet Sport de la Batcave.']
    mardi = next((j for j in S if j['dow'] == 2), None)
    hb = next((b['h'] for b in mardi['blocs'] if b['l'] == 'Temps libre' and 'deuxième session de batch' in b['c']), '19:10') if mardi else '19:10'
    if lundi == '2026-12-21': L.append('Des pâtes tous les midis (un repas frais le dimanche), du riz tous les soirs. Le batch cooking : dimanche 14:30 et mardi ' + hb + ' — celui du mardi fait tes boîtes jusqu’au déjeuner de jeudi 24, pas plus.')
    elif lundi == '2026-12-28': L.append('Jeudi 31, le retour : les courses à 13:00 (le 1er janvier, tout est fermé), puis un petit batch à 14:30 pour le dîner du 31 et les 1er et 2 janvier. Dimanche 3, le batch normal.')
    else: L.append('Des pâtes tous les midis (un repas frais le dimanche), du riz tous les soirs. Le batch cooking : ' + ('samedi, les dernières boîtes du batch de jeudi, puis dimanche 18:00' if lundi == '2026-12-07' else 'dimanche 14:30 et mardi ' + hb) + ', tout au frigo.')
    # 18 novembre : le jour 1 au jeudi 19 -- la premiere semaine commence ce jour-la, et le batch de la veille au soir la nourrit.
    # 19 novembre : le jour 1 au vendredi 20 -- la salle reprend le samedi 21, le JJB le mercredi 2 decembre.
    if S[0]['iso'] == JOUR_1:
        # 24 novembre : le jour 1 au mardi 24 -- la salle et le mois d'espagnol partent avec lui ; le batch du dimanche 22 n'a pas eu lieu.
        # 26 novembre : le jour 1 au samedi 28 (« on commence tout tout tout samedi ») -- la salle, le mois d'espagnol et le
        # rattrapage partent avec lui ; pas de batch avant le dimanche 29 : les courses du samedi 13:30 portent le diner.
        # 30 novembre : le jour 1 au mercredi 2 decembre (« décale. ») -- le JJB, le mois d'espagnol et le rattrapage partent
        # avec lui, la salle le jeudi 3 (la seance de reference) ; les boites de mercredi a samedi viennent du batch du mardi 1er.
        # 4 décembre, 02:15 (« on va commencer tout samedi, donc on va faire en sorte de commencer les habitudes le samedi ») : le
        # jour 1 du programme reste le mercredi 2 (verrouillé) ; la montée par paliers repart du samedi 5, trois jours par palier.
        # 8 décembre, 21:05 (« on commence tout demain ») : rien n'a été noté du 5 au 8 ; la montée repart du mercredi 9, le
        # lendemain d'une nuit blanche (son recalage du sommeil) ; le jour 1 du programme reste le mercredi 2.
        # 9 décembre, 05:30 (« on commence tout jeudi […] je suis cloué au lit ») : le mercredi 9, repos ; tout repart le jeudi 10.
        # 11 décembre, 10:06 (« Tu penses j'ai le temps avant les examens de finir les cours. Si je commence demain. ») : rien
        # coché le jeudi 10, malade le vendredi 11 ; tout repart le samedi 12, la fin du rattrapage au samedi 26.
        # 13 décembre, 03:46 (« Frérot j'ai 72 cours a rattraper, cest quoi le plan la??? ») : rien de coché le samedi 12 (son
        # Notion : les 26 temas d'Anatomía « PAS FAIT ») -- le rattrapage repart du dimanche 13 (plan.py), sa fin reste le
        # samedi 26 ; la montée par paliers reste partie du samedi 12 (JOUR_1 ne bouge pas).
        # 13 décembre, 04:21 (« les 4 la je les ai deja fait ») : plus aucun rendu dimanche -- Anatomía 7 dès 05:30, puis 8,
        # 9.1, 9.2 et 1.1 ; 59 temas le mercredi 23, les 70 le samedi 26 au matin.
        # 13 décembre, 04:43 (« tout les jours je veux reviser de 5h30 a l'heure des cours. minimum 10h par jour ») : des
        # journées de 10 h, 1 h 30 par tema et 20 à 30 cartes ; 7 temas le dimanche 13, 59 le mercredi 23, les 70 le samedi 26
        # vers 11:30.
        # 13 décembre, 06:40 (« je vais dormir un peu là j'ai bu un café. Je vais dormir et commencer à réviser à 8h ») : après
        # la nuit blanche, le dimanche commence à 07:30 (REVEILS_DATES dans la Batcave) -- 5 temas le dimanche 13, 57 le
        # mercredi 23, les 70 le samedi 26 vers 17:30.
        # 13 décembre, 07:20 puis 07:45 (« B et je veux 10 h de révision chaque jour frère c'est pas compliqué ») : 1 h 15 et
        # 20 cartes par tema -- 6 temas le dimanche 13, 69 le mercredi 23 au soir, le dernier le jeudi 24 à 08:50 ; Anki dans
        # le tram et 30 min sur papier à 21:00 les jours de cours (10 h le mardi, 9 h 40 le mercredi et le jeudi, 8 h 15 le
        # vendredi).
        # 13 décembre, 15:45 (« j'ai pas reussi a me lever […] on commence tout demain ») : levé à 15:45, le dimanche n'a pas
        # d'étude (ménage, batch à 18:00, coucher 22:30) ; le rattrapage repart le lundi 14 à 05:30 avec Anatomía 7 -- 12 jours,
        # les 70 le vendredi 25 à 11:45, au Luxembourg.
        # 14 décembre, 08:20 (« je me suis réveillé a 5h20 mais j'ai dormi a 2h, je commence a reviser à 8h30 ») : le lundi 14
        # commence à 08:30 (REVEILS_DATES dans la Batcave) -- 6 temas ce jour-là, 61 le mercredi 23, les 70 le vendredi 25
        # vers 16:50, au Luxembourg.
        # 14 décembre, vers 09:05 (« je vais commencer a reviser a 10h15, la je vais dormir pendant 1h la je suis trop ko ») :
        # sa sieste de 09:00 à 10:15, le plan commence à 10:20 -- 4 temas ce jour-là, 60 le mercredi 23, les 70 le vendredi
        # 25 vers 18:15.
        # 14 décembre, 10:07 (« tu as pas compté doccu », « et les 7 premiers temas d'anat, j'ai pas ouvert un cours frere ») :
        # Anatomía dans l'ordre dès 10:20 (1.1), Documentación, Anatomía 14 et 15 et Epidemiología 18 au plan -- 81 temas, finis
        # le dimanche 27 vers 14:45.
        # 14 décembre, vers 18:05 (« mais la j'ai pas dormi de la nuit je tiens pas debout », puis « ajd j'ai réussi a rien faire
        # je suis ko ») : rien du lundi 14, au lit à 20:40 -- le rattrapage repart le mardi 15 à 05:30 avec Anatomía 1.1, les 81
        # le lundi 28 vers 11:00.
        # 15 décembre, 13:03 puis 13:20 (« J'ai de la fièvre mais c'est la dernière fois qu'on décale », « Je dois faire des
        # journées de fou pour pouvoir rattraper avant le 26 max ») : le mardi 15, repos ; le batch passe au mercredi 16 à
        # 12:20 ; le rattrapage repart le mercredi 16 à 05:30 avec Anatomía 1.1, à 1 h par tema et 15 cartes, et la boutique
        # du mercredi 23 va à l'étude -- 65 temas le mercredi 23 au soir, les 81 le samedi 26 vers 10:20.
        # 15 décembre, 14:20 (« je veux pas de boutique jusque apres les exmanes », « je veux aller dans le détail de chaque
        # cours ») : plus de boutique jusqu'au 20 janvier ; 1 h 30 par tema et 25 cartes -- 44 temas le mercredi 23 au soir,
        # Anatomía finie le lundi 28, les 81 le mercredi 30 vers 18:40.
        # 15 décembre, 15:41 (« non pas le 30 cest trop tard, je ne peux pas finir si tard ») : l'ordre des examens --
        # Anatomía finie le lundi 21, Epidemiología le vendredi 25, Biología le lundi 28 vers 13:30 ; Documentación et
        # Antropología du mercredi 13 (le soir, après l'examen de Biología) au samedi 16 janvier.
        # 15 décembre, 16:59 (« 25 cartes par tema cest pas assez ») : 40 cartes et 1 h 45 par tema -- Anatomía finie le
        # mercredi 23, Epidemiología le lundi 28, Biología le jeudi 31, le jour du retour ; janvier ne bouge pas.
        # 16 décembre, 12:45 puis 15:40 (« Je stresse à mort wallah j'ai trop de retard ») : levé à 12:45, il a fait Anatomía 1.1,
        # 1.2 et la moitié du 2.1 ; le rattrapage repart le jeudi 17 au rythme réel (une minute par diapo, ses cartes écrites par
        # Claude), tout en décembre -- Anatomía finie le samedi 19, tout lu le dimanche 27 ; le 28 et le 29, en famille.
        # 17 décembre, 13:29 puis 13:55 (« hier j'ai dormi à 22 h et je viens juste de me réveiller », « J'ai annulé mon voyage
        # au Luxembourg ») : levé à 13:30, seul Anatomía 1.1 est fait ; le rattrapage repart à 13:50 avec le 1.2 -- Anatomía
        # finie le dimanche 20, tout lu le dimanche 27 vers 09:40 ; il reste à Alicante, le 28 et le 29 sont des journées d'étude.
        L.insert(0, 'Vendredi 11, malade : repos. La montée par paliers est repartie le samedi 12 décembre, pour tes habitudes : palier 1 jusqu’au lundi 14, palier 2 du mardi 15 au jeudi 17, palier 3 du vendredi 18 au dimanche 20, tout le lundi 21. Dimanche 13, levé à 15:45 : pas d’étude — le ménage jusqu’à 18:00, le batch de 18:00 à 19:50, au lit à 22:30. Lundi 14, épuisé : rien du plan, au lit à 20:40. Mardi 15, de la fièvre : repos, au lit à 21:35 ; le batch passe au mercredi 16 à 12:20. Mercredi 16, levé à 12:45 : Anatomía 1.1. Jeudi 17, levé à 13:30 : le rattrapage repart à 13:50 avec le 1.2, au rythme réel : une minute par diapo, tes points sur ta feuille, puis l’import de ses cartes, prêtes — en journées d’étude : de 05:30 jusqu’aux cours, Anki dans le tram (aller et retour) et 30 min sur papier à 21:00 — 9 h 40 le jeudi, 8 h 15 le vendredi ; le créneau de la salle et la soirée libre vont à l’étude (sauf le mardi soir, le batch). Plus de boutique jusqu’au dernier examen : tous les blocs de projet sont de la révision. Une matière après l’autre, dans l’ordre des examens, tout en décembre : tout est lu le dimanche 27 au matin — puis la révision d’examen. Tu restes à Alicante pour les vacances : le 28 et le 29 aussi sont des journées d’étude. Le premier examen, Anatomía, est le jeudi 7 janvier. Le jour 1 du programme reste le mercredi 2 : rien ne recommence. L’espagnol est en pause jusqu’au S2 (25 janvier).')
    ev = []   # les evenements de la semaine, dans l'ordre des jours
    for j in S:
        ls = [b['l'] for b in j['blocs']]
        hab = [h['label'] for h in (j.get('duJour') or [])]
        jl = date_longue(j['iso'], j['dow']).capitalize()
        ex = next((b for b in j['blocs'] if b['l'].startswith('Examen · ')), None)
        if ex:
            dep = next((b['h'] for b in j['blocs'] if b['l'].startswith('Trajet · Examen · ')), None)
            ev.append(jl + ' : examen ' + de(ex['l'][len('Examen · '):]) + ' à ' + ex['h'] + (', départ ' + dep if dep else '') + ' — la veille au soir et le matin, sa préparation.')
        elif j['dow'] in (1, 2, 3, 4, 5) and 'Cours' not in ls and j['iso'] in FERIES:
            ev.append(jl + ' : jour férié (' + FERIES[j['iso']] + '), pas de cours — l’après-midi suit la grille.')
        # 15 décembre, 14:20 : un jour malade n'a aucun bloc (GRILLES_DATEES) -- ce n'est pas un jour férié (le mardi 15 le
        # disait, depuis 13:03)
        elif ls and j['dow'] in (1, 2, 3, 4, 5) and 'Cours' not in ls and not (VACANCES[0] <= j['iso'] <= VACANCES[1]) and j.get('periode') != 'partiels' and not (INTERSEMESTRE[0] <= j['iso'] <= INTERSEMESTRE[1]):
            ev.append(jl + ' : jour férié, pas de cours — l’après-midi suit la grille.')
        if 'Español · simulación' in ls:
            m = re.search(r'passage (\d) sur (\d)', next(b['c'] for b in j['blocs'] if b['l'] == 'Español · simulación'))
            prem = 'premier passage' in next(b['c'] for b in j['blocs'] if b['l'] == 'Español · simulación')
            ev.append(jl + ' : l’épreuve d’espagnol' + (', passage ' + m.group(1) + ' sur ' + m.group(2) if m else (', le premier passage (le diagnostic)' if prem else '')) + '.')
        if fin_es is j: ev.append(jl + ' : le dernier jour du mois d’espagnol.')
        if any('Coupe de cheveux' in h for h in hab): ev.append(jl + ' : le coiffeur, avant les courses.')
        if debut_ecom is j: ev.append(jl + ' : les blocs Projets perso reviennent, l’e-commerce commence (Dossier E-commerce).')
        if any('Photos' in h for h in hab): ev.append(jl + (' : les photos du point de départ, au réveil, et une brosse à dents neuve.' if j['iso'] == PREMIERES_PHOTOS else ' : les photos du point d’étape, au réveil.'))
    if vacances:
        L.append('Vacances de Noël : pas de cours du mercredi 23 décembre au mercredi 6 janvier. Tu restes à Alicante : ce sont des journées d’étude. La salle revient le soir le mardi 5 janvier (19:30 → 20:45), le JJB le lundi 4.')
    if partiels:
        L.append('Partiels : la Batcave est en mode partiels (pas de cours) ; chaque examen a sa préparation la veille au soir et le matin, et la page le dit jour par jour. Les cours de la fac restent dans ton agenda.')
    if inter:
        L.append('Jeudi 21 et vendredi 22 janvier : entre les deux semestres, pas de cours. Le second semestre commence lundi 25 janvier.')
    # 15 décembre, 15:41 : l'ordre des examens -- la semaine dit quelle matière y est finie, et quand
    jl_ = [(iso, m, h) for iso, m, h in jalons_rattrapage() if S[0]['iso'] <= iso <= S[-1]['iso']]
    if jl_: L.append('Dans l’ordre des examens : ' + ', '.join(('%s rattrapée le %s vers %s' if k == 0 else '%s le %s vers %s') % (m, jour_court(iso), h) for k, (iso, m, h) in enumerate(jl_)) + '.')
    L += ev
    if not espagnol and sans_boutique: L.append('Pas de boutique jusqu’au dernier examen, le mercredi 20 janvier : tous les blocs de projet sont de la révision. Elle reprend après.')
    elif not espagnol: L.append('Les blocs Projets perso sont à la boutique : chacun dit quoi faire dans le Dossier E-commerce. Un devoir de la fac passe toujours avant.')
    d = int(lundi[8:])
    titre = 'Semaine du ' + (('1er' if d == 1 else str(d)) + ' ' + nom_mois(lundi))
    if S[0]['dow'] != 1:
        p, q = S[0], S[-1]
        titre = 'Du ' + (JOURS[p['dow']].lower() + ' ' + str(int(p['iso'][8:])) if p['iso'][:7] == q['iso'][:7] else date_longue(p['iso'], p['dow'])) + ' au ' + date_longue(q['iso'], q['dow'])
    # 26 novembre : pendant le rattrapage, chaque bloc d'etude dit son tema -- « tu choisis quoi réviser » etait faux ces semaines-la
    communs = list(COMMUNS)
    n_ratt = sum(1 for j in S if any(b['c'].startswith('📚') for b in j['blocs']))
    # 26 novembre : des vacances de Noël au dernier examen, les blocs d'étude disent quelle matière réviser (revisionExamen dans la Batcave)
    n_exam = sum(1 for j in S if any(b['c'].startswith(('Révision d’examen', 'Annales — ', 'Examen blanc — ', 'Première lecture — ', 'Exercices — ', 'Question d’examen — ')) for b in j['blocs']))
    if n_ratt:
        # 30 novembre : la fin du rattrapage se lit dans les jours (elle était écrite « lundi 21 décembre » ; le plan finit le 25)
        dern = max((j for j in S if any(b['c'].startswith('📚') for b in j['blocs'])), key=lambda j: j['iso'])
        # 13 décembre : le rattrapage repart le dimanche 13, le dernier jour de la semaine du 7 -- il y COMMENCE (le samedi 12
        # n'a pas de tema) : la phrase dit d'où il part, pas « jusqu'au dimanche 13 … ensuite, quelle matière réviser »
        prem = min((j for j in S if any(b['c'].startswith('📚') for b in j['blocs'])), key=lambda j: j['iso'])
        # 15 décembre, 15:41 : le rattrapage de janvier (Documentación et Antropología, du mercredi 13 au samedi 16) commence et
        # finit dans la même semaine -- la révision d'examen avant et après
        communs[0] = ('Le rattrapage : chaque bloc d’étude dit quel tema faire, et de quelle heure à quelle heure' + (' ; l’espagnol garde ses blocs.' if espagnol else '.') if n_ratt == len(S)
                      else 'Du ' + date_longue(prem['iso'], prem['dow']) + ' au ' + date_longue(dern['iso'], dern['dow']) + ', le rattrapage de Documentación et d’Antropología : chaque bloc d’étude dit quel tema faire, et de quelle heure à quelle heure ; avant et après, les blocs d’étude disent quelle matière réviser — l’examen le plus proche, et un ou deux blocs par jour pour les suivants.' if prem['iso'] != S[0]['iso'] and dern['iso'] != S[-1]['iso']
                      else 'Le rattrapage à partir du ' + date_longue(prem['iso'], prem['dow']) + ' : chaque bloc d’étude dit quel tema faire, et de quelle heure à quelle heure.' if dern['iso'] == S[-1]['iso']
                      else 'Le rattrapage jusqu’au ' + date_longue(dern['iso'], dern['dow']) + ' : chaque bloc d’étude dit quel tema faire ; ensuite, les blocs d’étude disent quelle matière réviser — l’examen le plus proche, et un ou deux blocs par jour pour les suivants.')
    elif n_exam:
        communs[0] = 'Les révisions : chaque bloc d’étude dit quelle matière réviser — l’examen le plus proche, et un ou deux blocs par jour pour les suivants' + ('.' if n_exam == len(S) else ' ; après le dernier examen, tu choisis.')
    return {'cle': lundi, 'titre': titre, 'sous': sous, 'tete': L + communs, 'jours': jours}

# ---------- les deux premieres semaines, telles qu'elles existent ----------
def entete_gabarit(nom):
    t = open(SP + nom, encoding='utf-8').read()
    h1 = re.search(r'<h1>(.*?)</h1>', t).group(1)
    sous = re.search(r'<p class="sous">(.*?)</p>', t).group(1)
    lis = re.findall(r'<li>(.*?)</li>', re.search(r'<header class="tete">(.*?)</header>', t, re.S).group(1), re.S)
    return h1, sous, [re.sub(r'\s+', ' ', x).strip() for x in lis]

def semaine_ecrite(script, data, gabarit, cle):
    subprocess.run(['python3', SP + script], check=True, stdout=subprocess.DEVNULL)
    D = json.load(open(SP + data, encoding='utf-8')); os.remove(SP + data)
    for j in D['jours']: j['mois'] = nom_mois(j['iso'])
    h1, sous, lis = entete_gabarit(gabarit)
    return {'cle': cle, 'titre': h1, 'sous': sous, 'tete': lis, 'jours': D['jours']}, D

# la grille d'ou chaque jour a ete ecrit, en une ligne (« 05:30 Anki 1|06:30 Douche + préparation|… ») : l'onglet
# « Ma journée » de la Batcave la compare a sa grille vivante et previent si elle a change depuis
def signature(blocs): return '|'.join(b['h'] + ' ' + b['l'] for b in blocs)

# 14 novembre au soir, « tu peux pas mettre tout ce que je dois faire precisement dans la batcave [...] tout est
# centralise » : les memes jours, embarques dans la Batcave (#journees-guide), avec leur grille d'origine
def vers_batcave(data, sig):
    import copy
    d = copy.deepcopy(data)
    for se in d['semaines']:
        for j in se['jours']:
            if j['iso'] not in sig: raise SystemExit(j['iso'] + ' : pas de grille d’origine pour ce jour')
            j['sig'] = sig[j['iso']]
    s = json.dumps(d, ensure_ascii=False, separators=(',', ':'))
    assert '</script' not in s.lower() and '<!--' not in s
    chemin = SP + '../../batcave.html'
    bc = open(chemin, encoding='utf-8').read()
    if bc.count('id="journees-guide"') != 1: raise SystemExit('batcave.html : le bloc #journees-guide est introuvable ou en double')
    m = re.search(r'(<script type="application/json" id="journees-guide">)(.*?)(</script>)', bc, re.S)
    open(chemin, 'w', encoding='utf-8').write(bc[:m.start(2)] + s + bc[m.end(2):])
    return len(s)

JOUR_1 = '2026-12-12'            # le DÉPART : debutCrescendo() dans la Batcave, le samedi 12 décembre (11 décembre, 10:06 : rien coché le jeudi 10, malade le vendredi 11 -- une journée de repos sans grille ; avant, le jeudi 10 : 9 décembre, 05:30 : « on commence tout jeudi, en fait je suis encore trop trop trop malade, je suis cloué au lit » -- le mercredi 9, une journée de repos sans grille ; 8 décembre, 21:05 : « on commence tout demain » -- la montée repart, le jour 1 du programme, PROGRAMME_DEBUT, reste le mercredi 2 ; avant : le mercredi 9, le samedi 5 (4 décembre), le mercredi 2 (30 novembre, de nouveau VERROUILLÉ), le samedi 28, le mardi 24, le vendredi 20, le jeudi 19, le lundi 16 novembre)
NUIT_BLANCHE = None             # 9 décembre, 05:30 : le départ passe au jeudi 10, après une nuit de sommeil (malade, au lit) -- plus de nuit blanche ; avant, le mercredi 9 : le départ suit une nuit sans sommeil (son recalage, « je veux le faire plus rapidement ») : ce jour-là, pas de sieste, pas de tatami, au lit à 21:00 (CONSIGNES_DATEES dans la Batcave)
PREMIERE_SALLE = '2027-01-21'    # 13 décembre, 05:15 : la salle en pause jusqu'au 20 janvier (ETUDE_INTENSIVE) -- la première séance après la pause, le jeudi 21 janvier, porte la référence (premierJourSport cherche maintenant au-delà de sept jours) ; avant : premierJourSport dans la Batcave : le lundi 14 à 07:00, la séance de référence (13 décembre, 03:46 : aucune séance notée le samedi 12, rien de coché -- la Batcave la fait glisser au lundi 14, le guide la suit ; avant, le samedi 12 à 07:00 : 11 décembre : malade le 11, rien le 10 ; avant, le jeudi 10 à 07:00 : 9 décembre, 05:30 : malade, la séance du mercredi 9 n'a pas lieu ; SEANCES_DATEES vide ; avant : le mercredi 9 dans le créneau du JJB, le jeudi 10) (aucune séance faite avant : elle glisse à la première séance ; avant : le samedi 5, le jeudi 3)
# 17 décembre, 13:55 (« J'ai annulé mon voyage au Luxembourg, hein, du coup. Je reste à Alicante. Donc le 28 et le 29, je
# révise ») : plus de séjour -- SEJOUR_LUX est vide dans la Batcave ; avant : LUX = ('2026-12-24', '2026-12-31')
LUX = ('2000-01-01', '2000-01-01')  # avant, 9 décembre, 00:35 : le Luxembourg, du départ (le jeudi 24, l'après-midi) au retour (le jeudi 31, le matin) -- SEJOUR_LUX dans la Batcave
ETUDE_PLEINE_DES = '2026-12-12'  # 9 décembre, 00:35 : l'étude en entier (la Batcave : ETUDE_PLEINE_DES) -- 05:30 : malade, dès le jeudi 10 ; 11 décembre : malade, dès le samedi 12
PREMIER_JJB = '2027-01-04'       # le premier tatami depuis la pause : le lundi 4 janvier (le 9 décembre à 00:35, il coupe le JJB jusqu'au Luxembourg pour garder 100 € : COMBAT_PAUSE_3 dans la Batcave) ; la licence et le mois se paient au club ce jour-là
RETESTS = ()                     # 13 décembre, 05:15 : la première séance au jeudi 21 janvier -- les retests aux lundis 15 février, 22 mars et 26 avril, tous hors du guide ; avant : datesRetest() dans la Batcave, dans les dates du guide : le lundi de la semaine 5 de muscu (8 décembre : la semaine 1 est celle du jeudi 10, la première séance -- le retest passe du lundi 28 décembre au lundi 4 janvier ; les suivants, 8 février et 15 mars, sont hors du guide)
RATTRAPAGE_PHOTOS = '2026-12-13' # le premier dimanche de la montée repartie le jeudi 10 : les photos du point de départ, si celles du 6 n'ont pas été prises
PREMIERES_PHOTOS = '2026-12-06'  # ANCRE_DIMANCHE : le premier dimanche du programme (30 novembre : le 6 decembre, ancre-dimanche-v7)
# 17 novembre, le tri (sa décision) : la marche (les pas ne se notent plus) et la revue du jour (la clôture la fait) sortent
# 8 décembre, 23:45 : l'espagnol en pause jusqu'au S2 (ES_PAUSE dans la Batcave, du 9 décembre au 24 janvier) -- ses trois
# cases (le natif, les formules, les pages) sortent de la liste commune ; elles y reviendront avec le S2.
CHAQUE_JOUR = ['Lumière du matin', 'Les cinq prières', 'Étirements', 'Téléphone hors de la chambre',
               'Sadaqah', 'Nouvelles à la famille']
MOIS_LISTE = ['Le frigo vidé et nettoyé, le samedi des courses, avant de ranger : {frigo}.',
              'Le rideau de douche à la machine, 40 °C, un dimanche sur quatre au début du ménage (13 décembre, 10 janvier, 7 février), puis raccroché humide, déplié : « Ma journée » le dit ces dimanches-là.',
              'L’entretien du mois des machines, au ménage du dimanche : le robot (capteurs de vide, contacts de charge, roue avant, brosse latérale), l’aspirateur-serpillière (brosse lavée, joint du réservoir), le filtre du lave-vaisselle — {entretien}.',
              'La machine à laver, au ménage du dimanche : le filtre en bas à l’avant, le joint du hublot, le bac à lessive — {machine}.',
              'La bouilloire et la cuve du rice cooker détartrées (l’eau d’Alicante est calcaire), pendant le ménage du dimanche du rideau — {detartrage}.',
              'Les factures et le budget relus le 24, avant le virement du 25.']
PLUS_RARE = ['Brosse à dents neuve : toutes les 12 semaines, un dimanche matin (la Batcave te le rappelle) : {brosse}.', 'L’oreiller à la laverie, toutes les 16 semaines : {oreiller}.',
             'Le filtre du robot neuf, toutes les 8 semaines, au ménage du dimanche : {robot_filtre}.',
             'La brosse latérale du robot neuve, toutes les 16 semaines : {robot_laterale}.',
             'Les brosses principales du robot neuves, toutes les 36 semaines : {robot_brosses}. La roue avant : quand elle accroche ou grince.',
             'La brosse-rouleau et le filtre de l’aspirateur-serpillière neufs, toutes les 16 semaines : {aspi}.',
             'Les pièces du robot et de l’aspirateur-serpillière : deux semaines avant chaque changement, le ménage te dit de les commander, si tu n’en as pas d’avance.',
             'Le matelas tourné tête-pieds et aspiré, toutes les 13 semaines, le lit défait à 15:30 : {matelas}.',
             'La couette à la laverie, toutes les 26 semaines, la grande machine : {couette}.']

def main():
    semaines = []
    for lundi in SEMAINES:
        for J in json.load(open(SP + 'semaines/' + lundi + '.json', encoding='utf-8')): PAR_ISO[J['iso']] = J
    for lundi in SEMAINES:
        S = json.load(open(SP + 'semaines/' + lundi + '.json', encoding='utf-8'))
        if len(S) != 7 or S[0]['iso'] != lundi: raise SystemExit(lundi + ' : la semaine extraite ne commence pas ce lundi')
        # 9 décembre, 05:30 : le mercredi 9, malade, n'a plus de grille (GRILLES_DATEES dans la Batcave) -- les jours d'avant
        # le départ ne se construisent plus (rien ne les montre), et un jour sans bloc non plus
        jours = [construire(J, S, k) for k, J in enumerate(S) if J['iso'] >= JOUR_1 and J['blocs']]
        # 18 novembre : le jour 1 au jeudi 19 -- les jours d'avant ne sont pas du programme, la premiere semaine part de lui
        vis = [J for J in S if J['iso'] >= JOUR_1]
        jours = [j for j in jours if j['iso'] >= JOUR_1]
        if not jours: continue
        semaines.append(tete(vis, jours, lundi))
        for J in S:
            for b in J['blocs']:
                if any(m in b['c'] for m in ('[object', 'undefined', 'NaN')): raise SystemExit(J['iso'] + ' : consigne cassée : ' + b['l'])
    coif = sorted({J['iso'] for lundi in SEMAINES for J in json.load(open(SP + 'semaines/' + lundi + '.json', encoding='utf-8'))
                   if J['iso'] >= JOUR_1 and any('Coupe de cheveux' in h['label'] for h in (J.get('duJour') or []))})
    # les tâches rares : leurs prochaines dates, depuis l'ancre et le cycle de leur case (HABIT_SEED_V15 et v13 dans la Batcave)
    import datetime as _dt
    def prochaines(ancre, cycle, n=3):
        d = _dt.date.fromisoformat(ancre); debut = _dt.date.fromisoformat(JOUR_1); out = []
        while d < debut: d += _dt.timedelta(weeks=cycle)
        while len(out) < n: out.append(d.isoformat()); d += _dt.timedelta(weeks=cycle)
        return ', '.join(str(int(i[8:])) + ('er' if i[8:] == '01' else '') + ' ' + nom_mois(i) + ('' if i[:4] == '2026' else ' ' + i[:4]) for i in out)
    rare = [x.format(brosse=prochaines('2026-12-06', 12), oreiller=prochaines('2027-01-03', 16), couette=prochaines('2027-01-17', 26, 2),
                     robot_filtre=prochaines('2026-12-27', 8, 4), robot_laterale=prochaines('2027-01-24', 16, 2), robot_brosses=prochaines('2027-05-16', 36, 2),
                     aspi=prochaines('2027-02-21', 16, 2), matelas=prochaines('2026-12-06', 13, 3)) for x in PLUS_RARE]
    rare.insert(1, 'Coiffeur : toutes les 3 semaines, le samedi avant les courses (' + ', '.join(str(int(i[8:])) + ('er' if i[8:] == '01' else '') + ' ' + nom_mois(i) for i in coif) + '…).')
    # 15 novembre au soir : les tâches du mois disent leurs dates, lues dans les cases des semaines (HABIT_SEED_V14)
    def dates_de(mot):
        isos = sorted({J['iso'] for lundi in SEMAINES for J in json.load(open(SP + 'semaines/' + lundi + '.json', encoding='utf-8'))
                       if J['iso'] >= JOUR_1 and any(mot in h['label'] for h in (J.get('duJour') or []))})
        if not isos: raise SystemExit('aucune date pour « ' + mot + ' » : la graine v14 manque à l’extraction')
        return ', '.join(str(int(i[8:])) + ('er' if i[8:] == '01' else '') + ' ' + nom_mois(i) for i in isos)
    mois = [x.format(frigo=dates_de('Frigo vidé'), entretien=dates_de('Entretien du mois'), machine=dates_de('Machine à laver : filtre'),
                     detartrage=dates_de('détartrés')) for x in MOIS_LISTE]
    data = {'semaines': semaines, 'chaqueJour': CHAQUE_JOUR, 'mois': mois, 'plusRare': rare}
    t = open(SP + 'template-guide.html', encoding='utf-8').read()
    s = json.dumps(data, ensure_ascii=False)
    assert '</script' not in s.lower()
    open(SP + '../../ta-semaine.html', 'w', encoding='utf-8').write(t.replace('__DATA__', s))
    sig = {}
    for lundi in SEMAINES:
        for J in json.load(open(SP + 'semaines/' + lundi + '.json', encoding='utf-8')): sig[J['iso']] = signature(J['blocs'])
    print('Batcave : #journees-guide,', vers_batcave(data, sig), 'caractères')
    for se in semaines:
        print(se['cle'], se['titre'], len(se['jours']), 'jours')
        for j in se['jours'][:7]:
            print('   ', j['iso'], len(j['rows']), 'lignes ·', j['rattrapage'], '· notes', len(j['notes']), '· en plus', ', '.join(j['enPlus']))

if __name__ == '__main__':
    main()
