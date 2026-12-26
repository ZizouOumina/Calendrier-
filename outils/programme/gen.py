# -*- coding: utf-8 -*-
"""PROGRAMME_EXAMENS (21 déc → 20 janv) pour batcave.html. Sortie : programme.js"""
import json, datetime, sys, copy
NOMS = {'Anat': {'1.1':'Homeostasis I','1.2':'Homeostasis II','2.1':'Fisiología de la sangre','2.2':'Hemostasia y coagulación','2.3':'Grupos sanguíneos','3.1':'Histología y tejido epitelial','3.2':'Tejido conjuntivo','4':'Piel','5':'Introducción a la anatomía','6.1':'Sistema esquelético I','6.2':'Sistema esquelético II','6.3':'Tejido óseo y cartilaginoso','7':'Sistema muscular','8':'Tejido muscular','9.1':'Fisiología del músculo esquelético','9.2':'Músculo cardíaco y liso','10.1':'Sistema nervioso I','10.2':'Sistema nervioso II','11':'Tejido nervioso','12.1':'Potencial de acción','12.2':'Transmisión sináptica','13.1':'Sistema somatosensorial','13.2':'Sistema nervioso autónomo','14':'Mucosa oral','15':'Labios, lengua, paladar'},
 'Epi': {'1':'Salud y determinantes','2':'Demografía estática','3':'Demografía dinámica','4':'Sistemas de información sanitaria','5':'Introducción a la estadística','6':'Medidas de asociación y contraste de hipótesis','7':'Epidemiología descriptiva','8':'Casos y controles','9':'Morbilidad y mortalidad','10':'Cohortes','11':'Ensayos clínicos','12':'Inmunización','13':'Enfermedades transmisibles','14':'Transmisión intestinal','15':'VIH','16':'Hepatitis','17':'Tuberculosis y gripe','19':'Cáncer','20':'Diabetes y obesidad','21':'Cardiovasculares y neurodegenerativas'},
 'Bio': {'1':'Introducción','2':'Membrana plasmática','3':'Citoesqueleto','4':'Síntesis y degradación de proteínas','5':'Endomembranas','6':'Mitocondria','7':'Núcleo interfásico','8':'Mitosis','9':'Meiosis','10':'Genética humana','11':'Herencia mendeliana','12':'Transmisión mendeliana','13':'Polimorfismos'},
 'Doc': {'1':'Fuentes de información','2':'Bases de datos','3':'Plagio y citas (Vancouver)','4':'La pregunta de investigación','5':'Hipótesis, diseño y análisis','6':'Tipos de publicaciones','7':'El artículo científico','8':'Ética de la publicación'},
 'Antro': {'1':'Antropología y Ciencias de la Salud','2':'Salud y enfermedad en la historia','3':'Ética profesional','4':'Paleodontología','5':'Odontología en la Antigüedad','6':'Medicina medieval','7':'Odontología renacentista','8':'Siglo XVIII','9':'Siglo XIX','10':'Siglo XX'}}
QTE = {'Anat': {'4':(31,20),'5':(40,44),'6.1':(44,44),'6.2':(26,16),'6.3':(60,42),'7':(56,76),'8':(41,31),'9.1':(67,47),'9.2':(48,30),'10.1':(50,46),'10.2':(26,18),'11':(51,33),'12.1':(58,35),'12.2':(40,26),'13.1':(64,42),'13.2':(37,30),'14':(15,8),'15':(26,22)},
 'Epi': {'1':(32,23),'2':(52,28),'3':(51,32),'4':(35,20),'5':(37,28),'6':(46,37),'7':(27,15),'8':(27,21),'9':(29,27),'10':(27,20),'11':(23,22),'12':(50,33),'13':(24,26),'14':(41,31),'15':(42,22),'16':(54,21),'17':(46,33),'19':(55,27),'20':(54,24),'21':(47,18)},
 'Bio': {'1':(61,46),'2':(98,78),'3':(53,35),'4':(44,32),'5':(64,44),'6':(29,21),'7':(42,33),'8':(49,41),'9':(54,38),'10':(46,29),'11':(36,27),'12':(31,28),'13':(56,42)},
 'Doc': {'1':(39,26),'2':(48,20),'3':(63,43),'4':(77,67),'5':(77,54),'6':(34,22),'7':(86,69),'8':(32,25)},
 'Antro': {'1':(5,28),'2':(10,44),'3':(6,30),'4':(21,71),'5':(9,42),'6':(10,44),'7':(8,31),'8':(6,21),'9':(11,50),'10':(12,48)}}
METHODE = ("But et heure de fin sur ta feuille, téléphone dans une autre pièce. Chaque idée redite en une phrase ; "
           "45 min, 5 min debout, 40 min. Après le cours : 3 min de page blanche, de tête. Cartes : « Bien » dès que tu as l'idée principale. Ce qui reste passe au B5.")
QCM_OK = {'Anat'}  # matières dont la page QCM a déjà la banque
def quoi(m, t):
    d, c = QTE[m][t]; u = 'pages' if m == 'Antro' else 'diapos'
    q = '2 séries de 10 QCM du tema (erreurs dans « Ma fiche »), puis ' if m in QCM_OK else ''
    return '%d %s, puis %s%s' % (d, u, q, ('ses %d cartes esencial' % c) if c else 'ses cartes esencial')
def tema(m, t): return '%s %s · %s' % (m, t, NOMS[m][t])
def etude(spec):
    """'Anat 5' | 'Anat 7 (début)' | 'Anat 7 (fin)' | 'Anat 6.2 → 6.3' | 'Anat 9.1 (fin) → 9.2' """
    m, reste = spec.split(' ', 1)
    if ' → ' in reste:
        a, b = reste.split(' → '); fin = a.endswith(' (fin)'); a = a.replace(' (fin)', '')
        t1 = ('%s : reprends où tu t\'es arrêté, jusqu\'au bout' % tema(m, a)) if fin else ('%s : %s' % (tema(m, a), quoi(m, a)))
        return '%s. Puis %s : %s, tant que le bloc dure. %s' % (t1, tema(m, b), quoi(m, b), METHODE)
    if reste.endswith(' (début)'):
        t = reste[:-8]; return '%s (%s en tout) : dans l\'ordre, %s ; tu t\'arrêtes où tu es à la fin du bloc. %s' % (tema(m, t), quoi(m, t), 'diapos, QCM puis cartes' if m in QCM_OK else 'diapos puis cartes', METHODE)
    if reste.endswith(' (fin)'):
        t = reste[:-6]; return '%s : reprends où tu t\'es arrêté, jusqu\'au bout, puis %s qui restent. %s' % (tema(m, t), 'les QCM et les cartes' if m in QCM_OK else 'les cartes', METHODE)
    return '%s : %s. %s' % (tema(m, reste), quoi(m, reste), METHODE)

R = {  # blocs de révision : label → consigne
 'Anat : 30 QCM chrono': "Examen blanc : 30 QCM d'Anat mélangés (1.1 → 13.2), 45 min chrono, −1/3 par erreur, sans notes. Puis la correction : chaque erreur devient une ligne sur ta feuille d'erreurs.",
 'Anat : images + question écrite': "Images : cráneo de frente, mandíbula, músculos de la cabeza, corte de médula, histología. Cache les noms, dis-les, vérifie. Puis 1 question écrite de physio en 10 min sans notes, et compare avec la réponse modèle.",
 'Anat : tes erreurs': "Ta feuille d'erreurs : refais chaque question ratée sans regarder. Puis 2 séries de 10 QCM sur les temas où tu as le plus d'erreurs.",
 'Anat : examen blanc complet': "Conditions d'examen : QCM mélangés et questions écrites, 90 min chrono, sans notes, téléphone ailleurs.",
 'Anat : correction': "Corrige l'examen blanc : pour chaque erreur, pourquoi, et relis le passage du cours. Tout va sur ta feuille d'erreurs.",
 'Anat : images': "Toutes les images : cache les noms, dis-les, vérifie. Insiste sur celles que tu rates.",
 'Anat : questions écrites': "Les 4 questions écrites, 10 min chacune, sans notes. Puis compare avec les réponses modèles.",
 'Anat : dernier tour': "Léger : ta feuille d'erreurs et les images. Rien de nouveau, pas de chrono.",
 'Anat : finir ce qui reste': "Finis tout ce qui reste d'Anat de la semaine. Si tout est fait : séries de 10 QCM sur 10.1 → 13.2.",
 'Epi : finir 20 → 21': "Finis Epi 20 et 21. Puis une série de 10 QCM sur 19, 20 et 21.",
 'Epi : QCM 1 → 10': "Une série de 10 QCM par tema, de 1 à 10. Chaque erreur sur ta feuille.",
 'Epi : QCM 11 → 21': "Une série de 10 QCM par tema, de 11 à 21. Chaque erreur sur ta feuille.",
 'Epi : examen blanc': "30 QCM d'Epi mélangés, chrono, −1/3, sans notes. Puis la correction.",
 'Epi : correction + erreurs': "Corrige l'examen blanc, puis refais toutes les questions ratées sans regarder.",
 'Epi : calculs': "À la main : tasas de demografía, RR, OR, contraste de hipótesis. Refais chaque type jusqu'à le faire sans regarder.",
 'Epi : tes erreurs': "Ta feuille d'erreurs : refais chaque question ratée sans regarder.",
 'Epi : examen blanc complet': "Conditions d'examen : un examen blanc complet d'Epi, chrono, sans notes.",
 'Epi : correction': "Corrige l'examen blanc : pour chaque erreur, pourquoi, et relis le passage du cours.",
 'Epi : formules': "Une page de tête avec toutes les formules et définitions, puis vérifie. Rien de nouveau. Coucher 22:30.",
 'Bio : QCM': "2 ou 3 séries de 10 QCM de Bio, sur les temas que tu connais le moins.",
 'Bio : QCM 1 → 7': "Une série de 10 QCM par tema, de 1 à 7. Chaque erreur sur ta feuille.",
 'Bio : QCM 8 → 13': "Une série de 10 QCM par tema, de 8 à 13. Chaque erreur sur ta feuille.",
 'Bio : examen blanc': "30 QCM de Bio mélangés, chrono, −1/3, sans notes. Puis la correction.",
 'Bio : tes erreurs': "Ta feuille d'erreurs : refais chaque question ratée sans regarder.",
 'Bio : génétique': "Problèmes de génétique : arbres, croisements, probabilités. Refais chaque type jusqu'à le faire sans regarder.",
 'Bio : images': "Mitose, méiose, organites : dessine et légende de tête, puis vérifie.",
 'Bio : dernier tour': "Léger : ta feuille d'erreurs et les images. Rien de nouveau.",
 'Doc : examen blanc': "30 QCM de Doc mélangés, chrono, −1/3, sans notes. Puis la correction.",
 'Doc : Vancouver + PICO': "Écris 5 références Vancouver de tête (article, livre, page web), puis 3 questions PICO. Vérifie.",
 "Doc : l'article": "IMRyD et les types de publications : une page blanche de tête, puis vérifie.",
 'Doc : tes erreurs': "Ta feuille d'erreurs : refais chaque question ratée sans regarder. Coucher 22:30.",
 'Antro : examen blanc': "30 QCM d'Antro mélangés, chrono, −1/3, sans notes. Puis la correction.",
 'Antro : tes erreurs': "Ta feuille d'erreurs : refais chaque question ratée sans regarder.",
 'Antro 1 → 5 : page blanche': "Pour chaque tema de 1 à 5 : noms, dates et idées de tête sur une page, puis vérifie.",
 'Antro 6 → 10 : page blanche': "Pour chaque tema de 6 à 10 : noms, dates et idées de tête sur une page, puis vérifie.",
 'Epi : page blanche 1 → 10': "Pour chaque tema de 1 à 10 : le plan et les idées clés de tête sur une page, puis vérifie dans le cours. Si t'es vidé après l'examen, 30 min suffisent.",
 'Antro : dernier tour': "Léger : ta feuille d'erreurs. Rien de nouveau. Coucher 22:30.",
 'Doc 1 (si t\'es frais)': "Seulement si t'es frais : " + etude('Doc 1'),
 'Consolidation 1.1 → 3.2': "Tes cartes Anki de 1.1 à 3.2 (le paquet filtré du matin). Chaque carte ratée : relis la diapo, redis-la en une phrase.",
 'QCM 1.1 → 3.2': "Séries de 10 QCM sur 1.1 → 3.2, chaque erreur sur ta feuille. Tu verras que tu en sais plus que tu ne crois.",
}
def B(n, spec):
    lab = 'B%d · %s' % (n, spec)
    return (lab, R[spec] if spec in R else etude(spec))
FIN_REV = "Prière du soir d'abord si pas encore faite. Finis ce qui reste de la journée, dans l'ordre. Si tout est fini : 2 séries de 10 QCM d'Anat sur les temas déjà lus."
FIN_AVANT = "Prière du soir d'abord si pas encore faite. Finis ce qui reste de la journée, dans l'ordre. Si tout est fini : commence le premier tema de demain. Chaque minute d'avance, c'est du temps en plus pour les QCM à la fin."
FIN_APRES = "Prière du soir d'abord si pas encore faite. Finis ce qui reste de la journée, dans l'ordre. Si tout est fini : tes cartes Anki dues."
C = {  # consignes des blocs de vie
 'Lever, prière, lumière': "Debout tout de suite, même après une mauvaise nuit. Prière, puis 10 min de lumière du jour.",
 'Pause': "15 min loin des écrans : debout, de l'eau, de l'air.",
 '🚶 Marche au soleil': "Prière de midi, puis 20 min dehors, à la lumière du jour.",
 '🍲 Batch': "Prière de midi, puis riz et poulet de la semaine : 3 jours au frigo, le reste en portions au congélateur.",
 'Collation entraînement': "Prière de l'après-midi, puis amandes, 3 œufs, 7 dattes et un grand verre d'eau.",
 '💪 Salle': "Ta séance, puis une douche rapide.",
 '🚶 Marche 30 min': "30 min dehors, sans écouteurs si tu peux.",
 '🛒 Courses': "Les courses de la semaine : poulet, riz, œufs, lait, dattes, amandes, fruits.",
 'Dîner': "Riz 125 g, poulet 100 g, légumes, 15 ml d'huile d'olive, sel et épices. Créatine 5 g.",
 'Collation du soir': "Shake 2, le grand.",
 'Anki du soir + bilan': "Les cartes Anki encore dues. Puis 5 min de bilan sur ta feuille : ce qui est fait, ce qui reste (ça va au B5 de demain).",
 'Écran off': "Écrans éteints, téléphone qui charge hors de la chambre. Lecture papier, lumière douce.",
 'Anki · réglages': "Les réglages Anki du message de ce matin, une seule fois : import, cartes detalle suspendues, options, paquet filtré 1.1 → 3.2.",
 'Rendez-vous': "Ton rendez-vous. S'il n'y en a pas, le B3 commence maintenant.",
}
ANKI_QCM = "Tes révisions Anki du jour. Puis 10 QCM d'Anat sur les temas d'hier (page QCM, une série) : note le score sur ta feuille."
ANKI_SEUL = "Tes révisions Anki du jour, rien d'autre."
def T(h): return h
EXAM = {'Anat':'Anatomía', 'Epi':'Epidemiología', 'Bio':'Biología', 'Doc':'Documentación', 'Antro':'Antropología'}

def standard(apres, blocs, dim=False, soir='23:30', anki=ANKI_QCM, fin=FIN_AVANT, decal=0):
    g = []
    def a(h, l, c=None):
        hh, mm = map(int, h.split(':')); t = hh * 60 + mm + decal * 60
        g.append(['%02d:%02d' % (t // 60, t % 60), l] + ([c] if c else []))
    a('07:30', 'Lever, prière, lumière', C['Lever, prière, lumière']); a('07:40', 'Douche + préparation'); a('08:00', 'Petit-déjeuner + Coran (1 page)')
    a('08:30', 'Anki matinal', anki); a('09:15', *blocs[0]); a('10:45', 'Pause', C['Pause']); a('11:00', *blocs[1]); a('12:30', 'Déjeuner')
    a('13:00', '🍲 Batch' if dim else '🚶 Marche au soleil', C['🍲 Batch' if dim else '🚶 Marche au soleil'])
    a('13:30', *blocs[2]); a('15:00', 'Pause', C['Pause']); a('15:15', *blocs[3]); a('16:45', 'Collation entraînement', C['Collation entraînement'])
    if apres == 'salle': a('17:00', '💪 Salle', C['💪 Salle'])
    elif apres == 'courses': a('17:00', '🛒 Courses', C['🛒 Courses'])
    elif apres == 'marche': a('17:00', '🚶 Marche 30 min', C['🚶 Marche 30 min']); a('17:30', 'Temps libre', "Libre jusqu'au B5.")
    elif apres == 'libre': a('17:00', 'Temps libre', "Soirée libre : pas de révision. Sors, vois du monde, repose-toi.")
    if len(blocs) > 4:
        lab, c = blocs[4]; a('18:30', lab, c if c else fin)
    soiree(a, soir, decal_ok=False)
    return g

def soiree(a, soir, decal_ok=True):
    if soir == '22:30':
        a('20:00', 'Dîner', C['Dîner']); a('20:45', 'Collation du soir', C['Collation du soir']); a('21:00', 'Temps libre', "Détente, pas de révision : demain c'est l'examen.")
        a('21:45', 'Écran off', C['Écran off']); a('22:15', 'Brossage de dents'); a('22:30', 'Coucher')
        return
    a('20:00', 'Dîner', C['Dîner']); a('20:45', 'Anki du soir + bilan', C['Anki du soir + bilan']); a('21:15', 'Temps libre', "Appelle quelqu'un que tu aimes, ou détends-toi.")
    a('21:45', 'Collation du soir', C['Collation du soir'])
    if soir == '23:00':
        a('22:00', 'Temps libre', "Détente, pas de révision."); a('22:15', 'Écran off', C['Écran off']); a('22:45', 'Brossage de dents'); a('23:00', 'Coucher')
    else:
        a('22:00', 'Temps libre', "Détente, pas de révision."); a('22:45', 'Écran off', C['Écran off']); a('23:15', 'Brossage de dents'); a('23:30', 'Coucher')

P = {}
NUIT = {}   # la fin d'une nuit (après minuit), écrite en tête du lendemain, avant son « Lever »
def jour(iso, g): P[iso] = sorted(NUIT.pop(iso, []) + g, key=lambda b: b[0])
def b5(spec=None): return B(5, spec) if spec else ('B5 · Finir le jour', None)

# Lundi 21, vers 16:45 : il fait le 4 et le 5 ce soir, revoit 3.1 et 3.2, et se couche à minuit ; Epi 1 passe au B1 du 22.
# Vers 16:50 : pas de salle, il révise de 17:30 à minuit.
# Vers 16:55 : finir le 5 et bien connaître tout ce qui est fait : le dernier B5 passe par tous ses pièges.
# Vers 17:00 : les tableaux ne sont pas faits ; ils ouvrent la soirée à 17:30 et le 4 commence à 18:00.
T21_B3 = "Les tableaux 1 à 4 de « Mes tableaux d'Anat » (les tissus) : lis, cache, redessine de tête, corrige en rouge."
T21_COLLATION = "Amandes, 3 œufs, 7 dattes et un grand verre d'eau. Puis vraie pause jusqu'à 17:30, sans écran. Maghrib : à 18:00, juste après les tableaux."
# Vers 20:15 : le 5 est trop long pour ce soir. Après la fin du 4, il fait le 14 et le 15 (courts) ; le 5 passe au B2 du 22 (avant le 6.1, qui s'appuie dessus), le 6.1 au B5 du 22, et le créneau du 14 → 15 du 31 devient « tes erreurs ».
# Vers 22:25 : deux heures sans réviser. Jusqu'à minuit : les QCM du 4, puis du 3.2 et du 3.1, puis le papier. Le 14 et le 15 retournent au 31 ; le 5 et le 6.1 restent au 22 (le B5 du 22 sert au 6.1).
T21_REPARER = "Le 4 d'abord : 2 séries de 10 QCM (le cours de ce soir). Puis le 3.2 : 2 séries. Puis le 3.1 : 2 séries. Objectif 8/10 par série ; chaque erreur sur ta feuille, en rouge."
T21_PAPIER = "Plus d'écran, mais tu révises encore, sur papier : tes 4 lignes rouges d'abord, puis redessine les tableaux 1 à 4 (les tissus), puis la page blanche du 4. Lumière douce."
T21_COUCHER = "Minuit. Lever à 07:30 demain quand même : c'est l'heure du lever qui cale ton sommeil."
ANKI_22 = "Tes révisions Anki du jour, puis les cartes du 4 (paquet filtré tag:tema-4). Puis redessine de tête les 3 tableaux des tissus (5 min) et vérifie. Puis 10 QCM d'Anat sur les temas d'hier (page QCM, une série) : note le score sur ta feuille."
# Lundi 21 (aujourd'hui)
g = []
for h, l, *c in [('08:30','Douche + préparation'),('09:00','Petit-déjeuner + Coran (1 page)'),('09:20','Anki · réglages',C['Anki · réglages']),
    ('09:40',)+B(1,'Consolidation 1.1 → 3.2'),('11:10','Pause',C['Pause']),('11:25',)+B(2,'QCM 1.1 → 3.2'),('13:00','Déjeuner'),
    ('13:30','🚶 Marche au soleil',C['🚶 Marche au soleil']),('14:00','Rendez-vous',C['Rendez-vous']),('15:30','Temps libre'),
    ('17:00','Collation',T21_COLLATION),('17:30','B3 · Anat 3.1 + 3.2 : les tableaux',T21_B3),
    ('18:00',)+B(4,'Anat 4'),('19:15','Dîner','Isha, puis dîner. '+C['Dîner']),('20:00','Anki du soir + bilan',C['Anki du soir + bilan']),
    ('20:30','Temps libre'),('22:15','Collation du soir',C['Collation du soir']),('22:30','B5 · Anat 4 + 3.2 + 3.1 : QCM',T21_REPARER),
    ('23:30','Écran off',T21_PAPIER),('23:50','Brossage de dents'),('23:59','Coucher',T21_COUCHER)]:
    g.append([h, l] + list(c))
jour('2026-12-21', g)

S = lambda *x: [B(i + 1, s) for i, s in enumerate(x)]
jour('2026-12-22', standard('courses', S('Epi 1', 'Anat 5', 'Epi 2', 'Bio 1') + [b5('Anat 6.1')], anki=ANKI_22))
jour('2026-12-23', standard('salle', S('Anat 6.2 → 6.3', 'Anat 6.3 (fin)', 'Epi 3', 'Bio 2 (début)') + [b5()]))
# ── Dès le jeudi 24 : de 07:30 à minuit ──────────────────────────────────────────────────────────────────────────────────────
# 24 décembre, vers 00:30 : « il me faut un programme pour finir l'anat avant le 26 … demain matin je perfectionne les cours
# que j'ai déjà faits, ensuite on continue les cours », puis « je bosse de 7h30 à minuit, tous les jours, donc il faut vraiment
# que je rattrape tout ». Vers 01:00 : « on peut prendre le 26 aussi … tant que je connais bien l'anat ça me va ».
# La journée type va de 07:30 à minuit : Anki à 07:30, 17:15 et 23:15, 8 blocs (B6 de 75 min ; la salle ou les courses
# prennent sa place, de 17:45 à 19:15). Chaque matière a sa file de cours (1 min par diapo, 1 min 12 en Anat pendant le
# sprint, 4 min par page d'Antro, 30 s par carte, 10 min par série de QCM) : chaque bloc reprend où le précédent s'est arrêté.
# Anat 6.1 → 13.2 du 24 après-midi au 26 : une série de QCM juste après chaque cours, une autre le lendemain matin, à froid
# (« QCM d'hier ») ; le 26 après-midi, la marge, puis un examen blanc 6.1 → 13.2 et sa correction. Epi et Bio du 27 au 30,
# Doc le 30 et le 31, Antro le 31 et le 1er : tout est vu le 1er janvier. L'Anat garde un bloc de QCM chaque matin, puis
# 5 à 7 blocs par jour du 1er au 6 ; ensuite, que des révisions, dans l'ordre des examens.
# Vers 01:30 : les cartes d'Antro 3 à 10 sont faites (« Fais Antro 3 à 10 ») ; leurs cartes esencial comptent comme les autres
# (30 s chacune). Le 1er janvier, l'Antro prend B5 et B6, et la marge passe en B8 (avant : tableaux d'Anat en B6, images en B8).
METHODE_S = ("But et heure de fin sur ta feuille, téléphone dans une autre pièce. Environ 1 min par diapo : comprends, puis redis chaque idée en une phrase ; "
             "45 min, 5 min debout, 40 min. Fin de cours : 3 min de page blanche, de tête. Cartes : « Bien » dès que tu as l'idée "
             "principale. En retard : le bloc suivant de la matière reprend où tu es.")
R.update({
 'Anat : QCM 6.1 → 8': "Page QCM, une série de 10 par tema : 6.1, 6.2, 6.3, 7, 8. Puis « Images d'Anat » : 10 images de 6.3 et 8, et 4 planches du squelette. Objectif 8/10 ; chaque erreur sur ta feuille, en rouge.",
 'Anat : QCM 9.1 → 10.2': "Page QCM, une série de 10 par tema : 9.1, 9.2, 10.1, 10.2. Puis « Images d'Anat » : 4 planches de l'encéphale, 4 de la moelle et des nerfs. Objectif 8/10 ; chaque erreur sur ta feuille, en rouge.",
 'Anat : QCM 11 → 13.2': "Page QCM, une série de 10 par tema : 11, 12.1, 12.2, 13.1, 13.2. Puis « Images d'Anat » : 10 images du 11. Objectif 8/10 ; chaque erreur sur ta feuille, en rouge.",
 'Anat : QCM 1.1 → 2.3': "Page QCM, une série de 10 par tema : 1.1, 1.2, 2.1, 2.2, 2.3. Puis « Images d'Anat » : les photos du sang (2.1). Objectif 8/10 ; chaque erreur sur ta feuille, en rouge.",
 'Anat : QCM 3.1 → 5': "Page QCM, une série de 10 par tema : 3.1, 3.2, 4, 5 ; puis une série « Erreurs ». Puis « Images d'Anat » : 2 fois 10 images de 3.1, 3.2 et 4, les tissus où tu perds des points. Objectif 8/10 ; chaque erreur sur ta feuille, en rouge.",
 'Anat : marge du sprint': "Pas encore au bout du 13.2 ? Finis les cours qui restent, dans l'ordre : cours, série de QCM, cartes. Tout est fini ? Les images de 6.1 → 13.2 : cache les noms, dis-les, vérifie ; insiste sur celles que tu rates.",
 'Marge : finir les cours': "Pas encore tout vu ? Finis ce qui reste, dans l'ordre : Epi, Bio, Doc, puis Antro. Tout est vu ? Page QCM d'Anat, « Mes erreurs ».",
 'Anat : examen blanc 6.1 → 13.2': "Page QCM, « Ma compilation » : coche 6.1 → 13.2, puis examen blanc de 60 questions, chrono, −1/3, sans notes, téléphone ailleurs. Ta note sur ta feuille.",
 'Anat : examen blanc': "Page QCM, examen blanc : 60 questions de 1.1 à 13.2, 90 min chrono, −1/3, sans notes, téléphone ailleurs. Ta note sur ta feuille.",
 'Anat : tableaux': "« Anat en tableaux » : tes pièges, puis les détails relous des cours où tu rates le plus. Lis 3 min, cache, redessine de tête, corrige en rouge.",
 'Anat : 30 QCM chrono': "Examen blanc : 30 QCM d'Anat mélangés (1.1 → 13.2), 45 min chrono, −1/3 par erreur, sans notes. Puis la correction : chaque erreur devient une ligne sur ta feuille d'erreurs.",
 'Epi : page blanche 1 → 7': "Pour chaque tema de 1 à 7 : le plan et les idées clés de tête sur une page, puis vérifie dans le cours. Ce que tu as raté : relis la diapo, redis-la.",
 'Epi : page blanche 8 → 14': "Pour chaque tema de 8 à 14 : le plan et les idées clés de tête sur une page, puis vérifie dans le cours. Ce que tu as raté : relis la diapo, redis-la.",
 'Epi : page blanche 15 → 21': "Pour chaque tema de 15 à 21 : le plan et les idées clés de tête sur une page, puis vérifie dans le cours. Ce que tu as raté : relis la diapo, redis-la.",
 'Bio : page blanche 1 → 5': "Pour chaque tema de 1 à 5 : le plan, les schémas et les idées clés de tête, puis vérifie dans le cours. Ce que tu as raté : relis la diapo, redis-la.",
 'Bio : page blanche 6 → 9': "Pour chaque tema de 6 à 9 : le plan, les schémas et les idées clés de tête, puis vérifie dans le cours. Ce que tu as raté : relis la diapo, redis-la.",
 'Bio : page blanche 10 → 13': "Pour chaque tema de 10 à 13 : le plan, les schémas et les idées clés de tête, puis vérifie dans le cours. Ce que tu as raté : relis la diapo, redis-la.",
 'Doc : page blanche 1 → 4': "Pour chaque tema de 1 à 4 : le plan et les idées clés de tête sur une page, puis vérifie dans le cours.",
 'Doc : page blanche 5 → 8': "Pour chaque tema de 5 à 8 : le plan et les idées clés de tête sur une page, puis vérifie dans le cours.",
 'Doc : dernier tour': "Léger : ta feuille d'erreurs et tes références Vancouver. Rien de nouveau. Coucher 22:30.",
})
def quoi_s(m, t, series):
    d, c = QTE[m][t]; u = 'pages' if m == 'Antro' else 'diapos'
    q = ('%s de 10 QCM du tema (erreurs dans « Ma fiche »)' % ('une série' if series == 1 else '%d séries' % series)) if series else ''
    k = ('ses %d cartes esencial' % c) if c else ''
    return '%d %s' % (d, u) + ''.join(', puis ' + x for x in (q, k) if x)
def duree(m, t, series, rythme=1):
    d, c = QTE[m][t]
    return d * (4 if m == 'Antro' else 1) * rythme + 10 * series + 0.5 * (c or 0)
FILES = {}
def file(m, temas, series=0, rythme=1): FILES[m] = {'series': series, 'rythme': rythme, 'q': [[t, duree(m, t, series, rythme)] for t in temas]}
file('Anat', ['6.1', '6.2', '6.3', '7', '8', '9.1', '9.2', '10.1', '10.2', '11', '12.1', '12.2', '13.1', '13.2'], series=1, rythme=1.2)
file('Epi', [t for t in NOMS['Epi'] if t in QTE['Epi']])
file('Bio', list(QTE['Bio'])); file('Doc', list(QTE['Doc'])); file('Antro', list(QTE['Antro']))
FINI = {'Anat': "l'Anat est finie ! Le reste du bloc : page QCM, « Mes erreurs ».",
        'Epi': "l'Epi est finie : 3 min de page blanche sur chaque tema du jour.",
        'Bio': "la Bio est finie : 3 min de page blanche sur chaque tema du jour.",
        'Doc': "la Doc est finie : 3 min de page blanche sur chaque tema du jour.",
        'Antro': "tout est vu, toutes les matières ! Le reste du bloc : « Anat en tableaux », tes pièges."}
def remplir(mats, dispo):
    segs = []
    for m in mats:
        F = FILES[m]
        while F['q'] and dispo >= 10:
            t, reste = F['q'][0]; entame = reste < duree(m, t, F['series'], F['rythme']) - 0.5
            if reste <= dispo + 10:
                segs.append((m, t, 'fin' if entame else 'entier')); dispo -= reste; F['q'].pop(0)
            else:
                segs.append((m, t, 'suite' if entame else 'début')); F['q'][0][1] = reste - dispo; dispo = 0
    return segs, dispo
def etiquette(segs):
    out = []
    for m, t, p in segs:
        s = t + ('' if p == 'entier' else ' (%s)' % p)
        if out and out[-1][0] == m: out[-1][1].append(s)
        else: out.append([m, [s]])
    return ' · '.join('%s %s' % (m, ', '.join(xs)) for m, xs in out)
PAGES_FICHE = {}   # pages de la fiche de révision de chaque cours (Epi, Bio) ; vide jusqu'aux blocs du 28 décembre
A_LA_MAIN = {'Epi': ('2', '3', '5', '6', '8', '9', '10'), 'Bio': ()}   # les cours où il y a des calculs à refaire
def phrase_fiche(m, t, p):
    de = ("d'" if m[0] in 'AEIOU' else 'de ') + m + ' ' + t
    if p == 'fin': return "Reprends la fiche %s où tu t'es arrêté, jusqu'au bout, puis ses 10 QCM." % de
    if p == 'suite': return "Reprends la fiche %s où tu t'es arrêté ; tu t'arrêtes où tu es à la fin du bloc." % de
    s = '%s : ta fiche de %d pages%s, puis 10 QCM du tema.' % (tema(m, t), PAGES_FICHE[m][t], ', chaque calcul refait à la main' if t in A_LA_MAIN[m] else '')
    return s if p == 'entier' else s[:-1] + " ; tu t'arrêtes où tu es à la fin du bloc."
def phrase(m, t, p):
    if m in PAGES_FICHE: return phrase_fiche(m, t, p)
    if p == 'fin': return "Reprends %s %s où tu t'es arrêté, jusqu'au bout." % (m, t)
    if p == 'suite': return "Reprends %s %s où tu t'es arrêté ; tu t'arrêtes où tu es à la fin du bloc." % (m, t)
    s = '%s : %s.' % (tema(m, t), quoi_s(m, t, FILES[m]['series']))
    return s if p == 'entier' else s[:-1] + " ; tu t'arrêtes où tu es à la fin du bloc."
DUR = [90, 90, 90, 90, 90, 75, 90, 90]
FAITS = {'auj': [], 'hier': []}   # cours d'Anat finis la veille, pour le bloc « QCM d'hier »
SNAP = {}   # les files et les cours finis à l'entrée de chaque bloc de file : pour rendre à la file un bloc qui n'a pas été fait
DEMI = {80: (40, 35), 75: (40, 30), 70: (35, 30), 65: (30, 30), 60: (30, 25), 50: (25, 20)}
METHODE_FICHE = ("Téléphone dans une autre pièce. La fiche, une partie à la fois : tu lis, tu caches, tu redis à voix haute ; les diapos ouvertes à "
                 "côté, pour les figures. Les 10 QCM sont sur la page QCM ; les ratés reviennent tout seuls dans « Mes erreurs ». Pas les cartes : elles "
                 "viennent à l'Anki. 45 min, 5 min debout, 40 min. En retard : le bloc suivant de la matière reprend où tu es.")
def methode_s(d, fiche=False):
    texte = METHODE_FICHE if fiche else METHODE_S
    return texte if d not in DEMI else texte.replace('45 min, 5 min debout, 40 min', '%d min, 5 min debout, %d min' % DEMI[d])
def bloc(n, spec, dur=None):
    """dur : la durée du bloc en minutes (dès le 26 décembre) ; sans elle, DUR (les journées de 07:30 à minuit)."""
    if spec is None: return None
    if spec == 'QCM_HIER':
        h = FAITS['hier']; assert h
        court = dur is not None and 10 * len(h) > dur
        return ('B%d · Anat : QCM d\'hier (%s)' % (n, h[0] + (' → ' + h[-1] if len(h) > 1 else '')),
                "Les cours d'hier, à froid, sans relire avant : page QCM, une série de 10 par cours (%s). Objectif 8/10 ; "
                "chaque erreur sur ta feuille, en rouge, avec la bonne réponse. Un cours d'hier pas fini ? Saute-le : "
                "sa série viendra avec lui." % ', '.join(h)
                + (" Tu t'arrêtes à la fin du bloc : les séries qui restent passent à demain." if court else ""))
    if isinstance(spec, tuple): return ('B%d · %s' % (n, spec[0]), spec[1])
    if isinstance(spec, str): return B(n, spec)
    SNAP[n] = (copy.deepcopy(FILES), list(FAITS['auj']))
    d = dur or DUR[n - 1]
    segs, libre = remplir(spec, d)
    assert segs, ('file vide', spec, n)
    FAITS['auj'] += [t for m, t, p in segs if m == 'Anat' and p in ('entier', 'fin')]
    c = ' Puis '.join(phrase(*s) for s in segs).replace(' Puis Reprends ', ' Puis reprends ')
    if libre >= 15: c += ' Fini en avance ? ' + FINI[segs[-1][0]][0].upper() + FINI[segs[-1][0]][1:]
    return ('B%d · %s' % (n, etiquette(segs)), c + ' ' + (METHODE_S if dur is None else methode_s(d, all(m in PAGES_FICHE for m, t, p in segs))))
LEVER_S = "Debout tout de suite, même après une courte nuit. Prière, puis toutes les lumières allumées."
ANKI_M = "Les cartes dues d'abord, toutes (les rouges, puis les révisions). Puis des nouvelles jusqu'à 08:00."
ANKI_A = "Les cartes dues, puis des nouvelles jusqu'à 17:45."
ANKI_S = "Les cartes encore dues. Puis 5 min de bilan sur ta feuille : où tu en es dans chaque matière."
PAUSE_M = "Prière du coucher du soleil, puis 15 min loin des écrans : debout, de l'eau, de l'air."
SALLE_S = "Prière du coucher du soleil d'abord. Puis ta séance et une douche rapide : retour pour le dîner de 19:15."
DINER_S = "Prière de la nuit, puis : " + C['Dîner']
ECRAN_S = "Écrans éteints. Sur papier, de tête : le plan des cours d'aujourd'hui. Lumière douce."
COUCHER_S = "Minuit, au lit. Lever à 06:45 quand même : c'est l'heure du lever qui cale ton sommeil."
def apres_midi(a, bl, apres, soir):
    a('14:00', *bl[3]); a('15:30', 'Collation entraînement', C['Collation entraînement']); a('15:45', *bl[4])
    soiree_s(a, bl, apres, soir)
def soiree_s(a, bl, apres, soir):
    a('17:15', 'Anki de 17:15', ANKI_A)
    if apres == 'salle': a('17:45', '💪 Salle', SALLE_S)
    else:
        a('17:45', 'Pause', PAUSE_M)
        if apres == 'courses': a('18:00', '🛒 Courses', C['🛒 Courses'])
        else: a('18:00', *bl[5])
    a('19:15', 'Dîner', DINER_S); a('20:00', *bl[6]); a('21:30', 'Collation du soir', C['Collation du soir'])
    if soir == '22:30':
        a('21:45', 'Écran off', C['Écran off']); a('22:15', 'Brossage de dents'); a('22:30', 'Coucher', "Demain, l'examen à 08:30 : lever à 06:30.")
    elif soir == '23:00':
        a('21:45', 'Anki du soir + bilan', "Les cartes dues seulement, 20 min max."); a('22:15', 'Écran off', C['Écran off'])
        a('22:45', 'Brossage de dents'); a('23:00', 'Coucher', "Demain, l'examen à 13:30 : lever à 07:30.")
    else:
        a('21:45', *bl[7]); a('23:15', 'Anki du soir + bilan', ANKI_S); a('23:40', 'Écran off', ECRAN_S)
        a('23:50', 'Brossage de dents'); a('23:59', 'Coucher', COUCHER_S)
def sprint(specs, apres=None, dim=False, soir='minuit', anki=ANKI_M, matin=None):
    """Journée de 07:30 à minuit. specs : 8 blocs ; une liste de matières (la file), une clé de R, (label, consigne),
    'QCM_HIER' ou None."""
    FAITS['hier'], FAITS['auj'] = FAITS['auj'], []
    bl = [bloc(i + 1, s) for i, s in enumerate(specs)]
    g = []
    def a(h, l, c=None): g.append([h, l] + ([c] if c else []))
    if matin is None:
        a('06:45', 'Lever, prière, lumière', LEVER_S); a('06:55', 'Douche + préparation'); a('07:10', 'Petit-déjeuner + Coran (1 page)')
        a('07:30', 'Anki matinal', anki); a('08:00', *bl[0]); a('09:30', 'Pause', C['Pause']); a('09:45', *bl[1])
        a('11:15', 'Pause', C['Pause']); a('11:30', *bl[2])
        a('13:00', '🍲 Batch' if dim else '🚶 Marche au soleil', C['🍲 Batch' if dim else '🚶 Marche au soleil']); a('13:30', 'Déjeuner')
    else:
        g.extend(matin)
    apres_midi(a, bl, apres, soir)
    return g
A, E, Bi, D, N = ['Anat'], ['Epi'], ['Bio'], ['Doc'], ['Antro']
P1 = ('Anat : tes pièges', "« Anat en tableaux », section « Tes pièges » : les 9 tableaux, environ 5 min chacun. Lis 3 min, cache, redessine "
      "de tête, corrige en rouge. Puis, page QCM, 2 séries « Erreurs » avec 3.1 et 3.2 cochés.")
P2 = ('Anat : détails relous 2.1, 5, 2.3', "« Anat en tableaux », « Les autres détails relous » : le 2.1 (6 tableaux), le 5 (6), puis le 2.3 (4). "
      "Lis 3 min, cache, redessine de tête, corrige en rouge.")
P3 = ('Anat : détails relous 1.2, 4, 2.2, 1.1', "Les détails relous qui restent : le 1.2 (5 tableaux), le 4 (5), le 2.2 (3), le 1.1 (4), puis ceux "
      "du 3.1 et du 3.2. Même méthode. À 13:00, tes cours d'avant sont au propre : place aux nouveaux.")
jour('2026-12-24', sprint([P1, P2, P3, A, A, A, A, A], anki="Les 17 cartes rouges d'abord, puis les révisions dues. Puis des nouvelles jusqu'à 08:00."))
jour('2026-12-25', sprint(['QCM_HIER'] + [A] * 7))
# Le B8 du 25 (21:45 : Anat 12.2 et le début du 13.1) n'a pas été fait : couché à 22 h. Sa part de la file revient au 26,
# en premier (« en reprenant ses blocs dans l'ordre, le bloc de 21:45 de ce soir en premier », dit à 20:52).
FILES['Anat']['q'] = SNAP[8][0]['Anat']['q']; FAITS['auj'] = SNAP[8][1]

# ── Dès le samedi 26 : lever 05:30, séance à 7 h, au lit à 22:00 ─────────────────────────────────────────────────────────────
# 25 décembre, vers 20:15 : « je me concentre sur l'école à 100 % et la salle, je veux être en forme, je dors à 22h30 et je
# me lève à 5h30 » ; à 20:45 : « je vais dormir à 22 h ajd et demain matin faire mon sport très tôt. ensuite révisions à
# fond » ; vers 22:30 : « Mets le programme peau avec le rétinol » ; vers 23:10 : « les plus importants des objectifs sont
# ma peau, mon corps et mes études ».
# La journée (programme-annee.html, « Ta journée ») : 05:30 lever et shake · 05:45 Anki · 06:35 Coran et prière de l'aube ·
# 06:50 départ pour la séance (lundi et jeudi SALLE, mercredi et samedi PARC, dimanche JAMBES + COU) · 08:20 douche (la
# Batcave y écrit le Skinoren) · 7 blocs : 08:40, 10:20, 12:00, 14:20, 16:10 (90 min), 18:05 (70 min), 20:00 (60 min) ·
# 13:30 déjeuner, 14:00 marche · 15:50 shake · 19:15 dîner · 21:00 Anki du soir · 21:10 peau et étirements (rétinol) ·
# 21:30 écrans éteints · 22:00 au lit.
# Mardi et vendredi, et la veille d'un examen : pas de séance ; la douche au lever et un bloc de plus, de 06:50 à 08:20
# (8 blocs). Le vendredi, Jumu'ah revient dans la grille, comme dans sa semaine normale (13:15 le trajet, 13:30 la
# prière, 14:30 le déjeuner) : le bloc de midi finit à 13:15, celui de l'après-midi va de 14:50 à 15:50.
# Jour d'examen : rien avant ; après, s'il en a envie. Du 4 au 20 janvier, c'est la semaine plancher de sa page : une
# salle et un parc (lundi 4 et samedi 9, jeudi 14 et samedi 16).
# (Du 26 décembre au 2 janvier, et les 14 et 15 janvier, le programme a été refait le samedi 26 à 10:31 : voir plus bas.)
# Les courses : samedi 26 après le déjeuner (4 jours), puis le mardi à 18:05, à la place du bloc. La cuisine : dimanche
# au déjeuner (4 boîtes), mercredi au dîner (3 boîtes). Plus de collation d'entraînement, de collation du soir, ni de
# salle à 17:45.
# Ce que la journée plus courte coûte (9 h 40 de blocs les jours de séance ; sans séance, 10 h le mardi des courses,
# 10 h 25 le vendredi, 10 h 10 la veille d'un examen ; contre 11 h 45 ; l'Anki, 50 à 60 min par jour au lieu de 85) :
# aucun cours. Le 25 au soir, tout était vu le samedi 2 janvier à 15:50, avec un bloc de marge derrière. Du
# 26 décembre au 6 janvier, 7 065 min de blocs au lieu de 7 845, et sept blocs de révision en moins : les tableaux du 26,
# un 3e passage des QCM 1.1 → 2.3, 3.1 → 5 et 6.1 → 8 (chaque groupe de cours garde ses deux passages), une séance
# d'images sur trois, un « tes erreurs » sur quatre, les formules d'Epi du 5 (elles reviennent le 10). Du 7 au
# 20 janvier, 6 530 min au lieu de 6 945 : la 3e page blanche d'Epi 15 → 21 et un examen blanc d'Antro sur cinq sortent ;
# les matins d'examen de 13:30 gagnent un 2e bloc, à la lecture.
LEVER_5 = ("Debout tout de suite, même après une courte nuit : ton lever ne bouge pas. Toutes les lumières allumées, les toilettes, "
           "la balance, les dents, un grand verre d'eau. Puis ton shake : 400 ml de boisson d'avoine au calcium, 150 g de skyr, 80 g de flocons "
           "d'avoine, 1 banane, 30 g d'amandes.")
LEVER_SEANCE = LEVER_5 + " S'il te pèse pendant la séance : la moitié maintenant, le reste en rentrant."
LEVER_REPOS = LEVER_5 + " Pas de séance aujourd'hui : la douche juste après."
LEVER_EXAMEN = LEVER_5 + " Le shake en entier : pas de séance avant l'examen."
ANKI_5 = "Les cartes dues d'abord, toutes (les rouges, puis les révisions). Puis des nouvelles jusqu'à 06:35."
CORAN_SEANCE = "Ta page de Coran, puis la prière de l'aube dès qu'elle entre. Ton sac est prêt depuis hier soir : de l'eau, ta serviette, ton carnet."
CORAN_REPOS = "Ta page de Coran, puis la prière de l'aube dès qu'elle entre."
def seance_salle(iso):
    jeudi_cou = datetime.date.fromisoformat(iso).weekday() == 3 and iso >= '2027-01-10'   # « le jeudi, dès la 3e semaine »
    return ('💪 Salle', "Pars maintenant : la salle ouvre à 07:00. Échauffement 5 min, puis 55 min, en t'arrêtant 1 ou 2 répétitions avant l'échec : "
            "élévations latérales aux haltères 5 × 12–20 ; développé haltères assis 3 × 6–12 ; tirage vertical à la poulie 3 × 8–12 ; "
            "oiseau à la machine ou face pull 3 × 12–20 ; curl 3 × 8–12 ; extension triceps à la poulie, au-dessus de la tête, 3 × 10–15."
            + (" Pour finir, le cou, sans poids : 2 séries de flexion et 2 d'extension, 12 à 15 répétitions, sans à-coups." if jeudi_cou else "")
            + " Tes répétitions dans ton carnet. Retour pour 08:20.")
def seance_parc(iso):
    return ('🤸 Parc', "Pars maintenant. Échauffement 5 min (10 s'il fait froid), puis 45 min : tractions 4 × 5–10 en alternance avec les dips "
            "4 × 6–12, 90 s entre les deux ; rowing australien 3 × 8–15 en alternance avec les pompes pieds surélevés 3 × 8–15 ; "
            "relevés de genoux, suspendu, 3 × 8–15. Il fait nuit jusque vers 07:45 : parc pas éclairé ? Reste sur tes cartes et pars "
            "à 07:30 ; le B1 commence à ton retour et finit à 10:10 quand même. Pluie : la salle. Tes répétitions dans ton carnet. "
            "Retour pour 08:20.")
def seance_jambes(iso):
    return ('🦵 Jambes + cou', "Pars maintenant : c'est à la salle, elle ouvre à 07:00. Échauffement 5 min, puis 55 min : presse à cuisses 3 × 8–12 ; "
            "mollets à la presse 3 × 10–15, 2 s de pause en bas ; leg curl assis 3 × 10–15 ; extension lombaire au banc incliné "
            "2 × 10–15 ; cou, flexion puis extension, sans poids, 2 séries de 12 à 15 chacune, loin de l'échec, sans à-coups ; shrugs "
            "aux haltères 3 × 10–15 ; entre les séries de shrugs, pointes relevées dos au mur 3 × 15–20. Tu arrêtes le cou tout de "
            "suite si : fourmillements dans un bras ou une main, vertige, mal de tête, douleur vive. En retard sur tes cours ? C'est la séance "
            "qui saute en premier : tu restes, douche, et le B1 commence dès 07:10. Retour pour 08:20.")
SEANCES = {'salle': seance_salle, 'parc': seance_parc, 'jambes': seance_jambes}
JOUR_SEANCE = {0: 'salle', 2: 'parc', 3: 'salle', 5: 'parc', 6: 'jambes'}   # weekday() : lundi = 0
PAUSE_10 = "10 min debout : de l'eau, de l'air, ton squat profond 30 s."
PAUSE_20 = "20 min loin des écrans : debout, de l'eau, de l'air, ton squat profond 30 s."
PAUSE_SOLEIL = ("25 min loin des écrans : debout, de l'eau, de l'air. La prière du coucher du soleil dès qu'elle entre ; si elle n'est pas "
                "entrée à 18:05, tu la fais au début du bloc suivant.")
SALADE = "1 tomate et ¼ de concombre coupés au moment, 10 ml d'huile d'olive (deux cuillères à café), sel iodé"
DEJ_5 = "Prière de midi, puis ta boîte, réchauffée jusqu'à ce que ça fume : 100 g de pâtes et 100 g de poulet (poids crus). Avec : " + SALADE + "."
DEJ_VENDREDI = ("En rentrant, ta boîte, réchauffée jusqu'à ce que ça fume : 100 g de pâtes et 100 g de poulet (poids crus). Avec : " + SALADE
                + ". 20 min : le bloc reprend à 14:50.")
DEJ_DIMANCHE = ("Prière de midi, puis la cuisine de la semaine : 400 g de poulet et 400 g de pâtes, quatre boîtes (aujourd'hui, lundi et mardi "
                "au frigo, mercredi au congélateur). Tu manges la première, avec : " + SALADE + ". Les boîtes au frigo dans l'heure.")
DEJ_26 = ("Prière de midi, puis ton assiette avec ce que tu as chez toi : des pâtes (100 g crus), du poulet, du thon ou 3 œufs, une tomate, "
          "10 ml d'huile d'olive. 20 min, puis les courses.")
MARCHE_5 = "10 min dehors, au soleil, sans écouteurs si tu peux. Retour au bureau pour 14:20."
SHAKE_2 = ("Prière de l'après-midi dès qu'elle entre, puis ton 2e shake, le même que ce matin : 400 ml de boisson d'avoine au calcium, "
           "150 g de skyr, 80 g de flocons d'avoine, 1 banane, 30 g d'amandes.")
PANIER = " Ni bonbons ni sodas dans le panier : ce qui n'est pas chez toi, tu ne le manges pas."
COURSES_26 = ("Pour 4 jours, jusqu'à mardi soir. Regarde d'abord ce que tu as déjà. 3 L de boisson d'avoine au calcium, 7 skyr nature, "
              "1 kg de flocons d'avoine, 7 bananes, 250 g d'amandes nature, 500 g de pâtes, du riz, 400 g de poulet (la cuisine de "
              "demain), 6 œufs, 1 boîte de sardines ou de maquereau, 2 petites boîtes de thon au naturel, 8 tomates, 2 concombres, "
              "4 oranges ; huile d'olive, sel iodé, créatine s'il en manque." + PANIER + " Retour pour 14:30.")
COURSES_SEMAINE = ("Les courses de la semaine : ta liste à cocher est dans « Programme de l'année ». Regarde d'abord ce que tu as déjà. "
                   "6 L de boisson d'avoine au calcium, 14 skyr nature, 1,2 kg de flocons d'avoine, 14 bananes, 420 g d'amandes nature, "
                   "700 g de pâtes, 700 g de riz, 700 g de poulet, 9 œufs, 3 boîtes de sardines ou de maquereau, 2 petites boîtes de thon "
                   "au naturel, 14 tomates, 4 concombres, 3 ou 4 carottes, 7 oranges ; huile d'olive, sel iodé, créatine s'il en manque."
                   + PANIER + " Au retour : 400 g de poulet au congélateur pour dimanche, 300 g au frigo pour la cuisine de demain soir. "
                   "Retour pour 19:15.")
COURSES_DEPART = ("Petites courses, seulement de quoi tenir jusqu'à ton départ de vendredi : 2 L de boisson d'avoine au calcium, 5 skyr, "
                  "5 bananes, 200 g de poulet, 3 œufs, 1 boîte de sardines ou de maquereau, 5 tomates, 1 concombre, 2 oranges. Le reste, "
                  "regarde ce que tu as déjà." + PANIER + " Retour pour 19:15.")
PROTEINE_SOIR = {0: "1 boîte de sardines ou de maquereau", 1: "3 œufs", 2: "1 boîte de sardines ou de maquereau", 3: "3 œufs",
                 4: "1 boîte de sardines ou de maquereau", 5: "2 petites boîtes de thon au naturel", 6: "3 œufs"}
def diner(iso):
    dow = datetime.date.fromisoformat(iso).weekday()
    c = ("La prière de la nuit dès qu'elle entre. Riz 100 g (cru) au rice cooker, %s, 1 tomate et ¼ de concombre, 10 ml d'huile "
         "d'olive, sel iodé. Puis 1 orange et la créatine, 5 g." % PROTEINE_SOIR[dow])
    if iso == '2027-01-20':
        c += (" Pendant que le riz cuit, la dernière cuisine avant ton départ de vendredi : 200 g de poulet et 200 g de pâtes, deux "
              "boîtes (jeudi, et vendredi si tu manges avant de partir).")
    elif dow == 2:
        c += (" Pendant que le riz cuit, la cuisine du mercredi : 300 g de poulet et 300 g de pâtes, trois boîtes (jeudi et vendredi "
              "au frigo, samedi au congélateur).")
    if dow in (1, 4): c += " La boîte de demain midi passe du congélateur au frigo."
    if dow == 5 and iso >= '2027-01-02': c += " Le poulet de demain passe du congélateur au frigo."
    return c
ANKI_SOIR = "Les cartes encore dues, 10 min au plus. Puis deux lignes sur ta feuille : où tu en es dans chaque matière, ce qui passe à demain."
ANKI_VEILLE = "Les cartes dues seulement, 10 min au plus."
PEAU = ("Visage au nettoyant, dos rincé à l'eau tiède (3 min), séché en tamponnant. Tes étirements pendant que la peau sèche : "
        "10 positions, 1 min chacune, de debout à allongé (cou, pectoraux à la porte, mollets au mur, squat profond, fente basse, "
        "posture de l'enfant, papillon, le 4 allongé, jambe tendue vers le plafond, torsion allongée). Puis le rétinol sur peau "
        "sèche : un petit pois pour tout le visage, une couche fine sur le dos, pas au coin des yeux, des narines ni des lèvres ; "
        "les mains lavées après. Les deux premières semaines : un soir sur deux ; ensuite tous les soirs, si ta peau le supporte. "
        "Ça brûle ou ça pèle : un soir sur trois. Ça gonfle : tu arrêtes tout et tu fais examiner. Hydratant si ça tire.")
ECRAN_5 = "Écrans éteints, téléphone qui charge hors de la chambre. Ton sac et tes habits de demain prêts. Lumière douce."
INSOMNIE = "Pas endormi au bout de 20 min : lève-toi, lumière faible, une fiche sur papier, et reviens quand tes yeux se ferment."
def coucher(veille=None, dernier=False, lever=None):
    if lever: return "Au lit. " + INSOMNIE + " %s, lever à %s." % (('Tout à l\'heure' if lever >= '09:00' else 'Demain'), lever)
    if dernier: return "Au lit. Les examens sont finis : dors."
    if veille == '08:30': return "Au lit. Demain, l'examen à 08:30 : lever à 05:30 comme d'habitude, départ à 07:50. " + INSOMNIE
    if veille == '13:30': return "Au lit. Demain, l'examen à 13:30 : lever à 05:30 comme d'habitude. " + INSOMNIE
    return "Au lit, 22:30 dernier délai. " + INSOMNIE + " Demain, lever à 05:30."
LIBRE_VEILLE = "Détente, pas de révision : demain c'est l'examen."
def soiree_5(a, iso, b7=None, veille=None, dernier=False):
    """Du dîner au coucher. b7 : le bloc de 20:00, ou None (soirée libre : veille d'examen, ou examens finis)."""
    a('19:15', 'Dîner', diner(iso))
    if b7: a('20:00', *b7)
    else: a('20:00', 'Temps libre', "Repos." if dernier else LIBRE_VEILLE)
    if not dernier: a('21:00', 'Anki du soir + bilan', ANKI_VEILLE if (veille or not b7) else ANKI_SOIR)
    a('21:10', 'Peau + étirements', PEAU); a('21:30', 'Écran off', ECRAN_5); a('21:45', 'Brossage de dents')
    a('22:00', 'Coucher', coucher(veille, dernier))
def journee(iso, specs, courses=None, veille=None, anki=None, lever=None, seance='auto'):
    """Journée de 05:30 à 22:00. La séance vient du jour de la semaine (JOUR_SEANCE), sauf la veille d'un examen (veille :
    l'heure de l'examen du lendemain). Avec séance : 7 blocs dès 08:40 ; sans : 8 blocs dès 06:50. specs : une liste de
    matières (la file), une clé de R, (label, consigne), 'QCM_HIER' ou None. courses : 'soir' (le mardi, à la place du bloc
    de 18:05)."""
    FAITS['hier'], FAITS['auj'] = FAITS['auj'], []
    dow = datetime.date.fromisoformat(iso).weekday()
    if seance == 'auto': seance = None if veille else JOUR_SEANCE.get(dow)
    cr = [('08:40', 90), ('10:20', 90), ('12:00', 90), ('14:20', 90), ('16:10', 90), ('18:05', 70), ('20:00', 60)]
    if not seance: cr = [('06:50', 90)] + cr
    if dow == 4: assert not seance and courses is None, iso; cr[-5] = ('12:00', 75); cr[-4] = ('14:50', 60)   # Jumu'ah
    assert len(specs) == len(cr), (iso, len(specs), len(cr))
    if courses == 'soir': assert specs[-2] is None, iso
    if veille: assert specs[-1] is None, iso
    bl = [bloc(i + 1, s, cr[i][1]) for i, s in enumerate(specs)]
    g = []
    def a(h, l, c=None): g.append([h, l] + ([c] if c else []))
    a('05:30', 'Lever, lumière, shake', lever or (LEVER_SEANCE if seance else LEVER_REPOS))
    if seance:
        a('05:45', 'Anki matinal', anki or ANKI_5); a('06:35', 'Prière + Coran (1 page)', CORAN_SEANCE)
        a('06:50', *SEANCES[seance](iso)); a('08:20', 'Douche + préparation')
    else:
        a('05:40', 'Douche + préparation'); a('05:55', 'Anki matinal', anki or ANKI_5)
        a('06:35', 'Prière + Coran (1 page)', CORAN_REPOS); a('08:20', 'Pause', PAUSE_20)
    for (h, _), b in zip(cr[:-1], bl[:-1]):
        if b: a(h, *b)
    a('10:10', 'Pause', PAUSE_10); a('11:50', 'Pause', PAUSE_10)
    if dow == 6: a('13:30', 'Déjeuner', DEJ_DIMANCHE)
    elif dow == 4: a('13:15', 'Trajet mosquée'); a('13:30', "Jumu'ah (khutba + prière ~14h)"); a('14:30', 'Déjeuner', DEJ_VENDREDI)
    else: a('13:30', 'Déjeuner', DEJ_5); a('14:00', '🚶 Marche au soleil', MARCHE_5)
    a('15:50', 'Shake', SHAKE_2); a('17:40', 'Pause', PAUSE_SOLEIL)
    if courses == 'soir': a('18:05', '🛒 Courses', COURSES_DEPART if iso == '2027-01-19' else COURSES_SEMAINE)
    soiree_5(a, iso, bl[-1], veille)
    return g
PREPARER = ("Sac : carte d'étudiant, pièce d'identité, 2 stylos, de l'eau, une banane. Puis une seule lecture de ta feuille d'erreurs. "
            "Rien de nouveau.")
PREPARER_APREM = "Sac : carte d'étudiant, pièce d'identité, 2 stylos, de l'eau. Rien de nouveau à lire."
TEL_ETEINT = "Téléphone éteint, au fond du sac, avant d'entrer dans la salle."
RETOUR = "En rentrant : ce qui est tombé, en deux lignes dans tes notes. Puis un appel ou un message à ta famille."
SUJET = "Lis tout le sujet d'abord. −1/3 par erreur : si tu peux éliminer au moins une réponse, réponds ; sinon laisse vide."
def matin_examen(a, m):
    a('05:30', 'Lever, lumière, shake', LEVER_EXAMEN)
    a('05:45', 'Anki matinal', "Tes cartes dues, %s d'abord, sans forcer. Rien de nouveau." % m)
    a('06:35', 'Prière + Coran (1 page)', CORAN_REPOS); a('06:50', 'Douche + préparation')
def examen_matin(iso, m, specs, veille=None, dernier=False):
    """Examen à 08:30. specs : les blocs de 14:20, 16:10, 18:05 et 20:00 (B4 à B7), ou rien après le dernier examen."""
    FAITS['hier'], FAITS['auj'] = FAITS['auj'], []
    dow = datetime.date.fromisoformat(iso).weekday()
    g = []
    def a(h, l, c=None): g.append([h, l] + ([c] if c else []))
    matin_examen(a, m)
    a('07:10', 'Préparer · Examen · ' + EXAM[m], PREPARER)
    a('07:50', 'Trajet · Examen · ' + EXAM[m], "Pars maintenant : arrive 20 min en avance. " + TEL_ETEINT)
    a('08:30', 'Examen · ' + EXAM[m], SUJET); a('10:30', 'Trajet retour', RETOUR)
    if dernier:
        a('11:00', 'Temps libre', "Fini ! Tous les examens sont faits. Repos. Ta séance si tu en as envie.")
        a('13:30', 'Déjeuner', DEJ_5); a('14:00', 'Temps libre', "Repos.")
        a('15:50', 'Shake', SHAKE_2); a('16:10', 'Temps libre', "Repos.")
        soiree_5(a, iso, None, None, dernier=True)
        return g
    a('11:00', 'Temps libre', "C'est fait. Souffle, sans révision. Ta séance si tu en as envie : retour pour 13:30.")
    assert dow != 4, iso
    a('13:30', 'Déjeuner', DEJ_5); a('14:00', '🚶 Marche au soleil', MARCHE_5)
    durs = [90, 90, 70, 60]; bl = [bloc(i + 4, s, durs[i]) for i, s in enumerate(specs)]
    a('14:20', *bl[0]); a('15:50', 'Shake', SHAKE_2); a('16:10', *bl[1]); a('17:40', 'Pause', PAUSE_SOLEIL); a('18:05', *bl[2])
    soiree_5(a, iso, bl[3], veille)
    return g
def examen_aprem(iso, m, fin_ex, b1, b2, b6, b7):
    """Examen à 13:30. Deux blocs légers le matin (07:10 et 09:00), puis ceux de 18:05 et de 20:00."""
    FAITS['hier'], FAITS['auj'] = FAITS['auj'], []
    g = []
    def a(h, l, c=None): g.append([h, l] + ([c] if c else []))
    def plus(h, mn): t = int(h[:2]) * 60 + int(h[3:]) + mn; return '%02d:%02d' % (t // 60, t % 60)
    matin_examen(a, m)
    a('07:10', *bloc(1, b1, 90)); a('08:40', 'Pause', PAUSE_20); a('09:00', *bloc(2, b2, 90))
    a('10:30', '🚶 Marche au soleil', "30 min dehors, sans téléphone si tu peux. Tu sais ce que tu sais.")
    a('11:00', 'Préparer · Examen · ' + EXAM[m], PREPARER_APREM)
    a('11:30', 'Déjeuner', "Ta boîte, réchauffée jusqu'à ce que ça fume : 100 g de pâtes et 100 g de poulet (poids crus). Avec : " + SALADE + ".")
    a('12:00', 'Temps libre', "Tout est prêt. Calme, pas de révision.")
    a('12:45', 'Trajet · Examen · ' + EXAM[m], "Pars maintenant : arrive 20 min en avance. La prière de midi entre juste après ton arrivée : "
      "fais-la avant d'entrer, si tu peux. " + TEL_ETEINT)
    a('13:30', 'Examen · ' + EXAM[m], SUJET); a(fin_ex, 'Trajet retour', RETOUR)
    a(plus(fin_ex, 30), 'Shake', "La prière de midi d'abord, si tu n'as pas pu avant l'examen ; celle de l'après-midi dès qu'elle entre. "
      "Puis ton 2e shake, le même que ce matin.")
    a(plus(fin_ex, 50), 'Temps libre', "C'est fait. Repos, sans révision. Ta séance si tu en as envie : retour pour 17:40.")
    a('17:40', 'Pause', PAUSE_SOLEIL); a('18:05', *bloc(6, b6, 70))
    soiree_5(a, iso, bloc(7, b7, 60))
    return g

for k in ('Epi : formules', 'Antro : dernier tour', 'Doc : dernier tour'): R[k] = R[k].replace(' Coucher 22:30.', '')
R['Doc : tes erreurs'] = "Ta feuille d'erreurs : refais chaque question ratée sans regarder."
R.update({
 'Anat : tableaux, à la lecture': "« Anat en tableaux » : tes pièges, puis les tableaux des cours où tu hésites encore. Tu lis, tu caches, tu redis. Rien de nouveau, pas de chrono, pas de QCM.",
 'Bio : génétique, à la lecture': "Tes problèmes de génétique déjà faits : relis un exemple de chaque type (arbre, croisement, probabilité). Rien de nouveau, pas de chrono.",
})
AE, AB = "Les cartes dues, toutes, Epi d'abord.", "Les cartes dues, toutes, Bio d'abord."
DA, AN = "Les cartes dues, toutes, Doc et Antro d'abord.", "Les cartes dues, toutes, Antro d'abord."
J = lambda iso, *x, **k: jour(iso, journee(iso, *x, **k))
# ── Samedi 26, 10:31 : « je viens de me réveiller. Je panique, j'ai rien fait, je suis encore au cours 6.3 » ──────────────
# Où il en est (sa page QCM) : 1.1 → 6.2 vus, 7,7/10 à l'examen blanc de 60 questions dans la nuit du 24 au 25, points
# négatifs compris. Rien des blocs du 25 n'a été fait. Il reste 12 cours : 6.3, 7, 8, 9.1, 9.2, 10.1, 10.2, 11, 12.1, 12.2,
# 13.1 et 13.2 (598 diapos : 14 h à 1 min 12 par diapo avec une série de QCM par cours, sans les cartes).
# Un cours par bloc, avec sa fiche : six aujourd'hui dès 12:00 (à 10:50 : « je mange là donc je commence à réviser à 12 »), six demain. Les cartes de ces cours passent à l'Anki, à
# partir de demain matin. La séance de ce matin saute, celle de demain aussi (« en retard sur tes cours ? c'est la séance
# qui saute en premier », sa page de l'année) : lever à 07:00, premier bloc à 08:40 ; la salle reprend lundi, lever 05:30.
# Le reste glisse d'un jour : Epi, Bio et Doc du 28 décembre au 2 janvier ; l'Antro (98 pages, examen le 20) passe après
# l'examen de Bio, les 14 et 15 janvier. Les quatre jours pleins d'Anat (3 → 6 janvier) ne bougent pas.
FILES['Anat']['q'] = []
COMMENT_FICHE = {'7': "Ta fiche et ton appli d'anatomie : région par région, tu regardes le muscle, tu caches, tu dis son nom, où il s'attache et ce qu'il fait."}
# 26 décembre, 11:30 : « je dois pouvoir reconnaître les images, donc faut que je m'entraîne là-dessus et j'ai des laminas aussi ». À l'examen, 2,5 points
# sur 10 sont des images (10 structures sur 4 planches, 8 photos d'histologie). La page « Images d'Anat » (outils/images) : à la fin de chaque
# cours qui a des images, dans les blocs de QCM du matin, et dans les blocs « images » du 4 et du 6 janvier.
IMAGES_COURS = {'6.3': '10 images du cours', '8': '10 images du cours', '9.2': '10 images du cours', '11': '10 images du cours', '7': '4 planches de muscles',
                '10.1': "4 planches de l'encéphale", '10.2': '4 planches de la moelle et des nerfs'}
R.update({
 'Anat : images': "« Images d'Anat » : « Comme à l'examen » avec tous les cours cochés (2,5 points), puis « Mes ratées » en « De tête », jusqu'à la dernière. Puis tes 3 láminas de tête : squelette, nerveux, muscles.",
 'Anat : examen blanc complet': "Comme le vrai : 90 min chrono, sans notes, téléphone ailleurs. 45 min : page QCM, examen blanc de 30 questions. Puis 45 min : « Images d'Anat », « Comme à l'examen » (2,5 points), et 3 questions de physio écrites à la main (2,5 points).",
 'Anat : tes erreurs': R['Anat : tes erreurs'] + " Puis « Mes ratées » dans « Images d'Anat ».",
 'Anat : dernier tour': "Léger : ta feuille d'erreurs, puis « Mes ratées » dans « Images d'Anat ». Rien de nouveau, pas de chrono.",
})
def cours_fiche(t, fin, note='', retard=None):
    """Un cours d'Anat dans un bloc, avec sa fiche ; ses cartes viennent à l'Anki."""
    d, c = QTE['Anat'][t]
    return ('Anat ' + t, tema('Anat', t) + '. ' + (COMMENT_FICHE.get(t) or "Ta fiche, une partie à la fois : tu lis, tu caches, tu redis à voix haute. "
            "Les %d diapos ouvertes à côté, pour les images." % d) + " Puis une série de 10 QCM du tema (erreurs dans « Ma fiche »)"
            + (" et, dans « Images d'Anat », " + IMAGES_COURS[t] + " (moins de 10 min)" if t in IMAGES_COURS else '') + ". Pas les cartes : "
            "elles viennent à l'Anki." + note + " Téléphone dans une autre pièce. " + (retard or "Pas fini à %s ? Tu finis d'abord, le cours suivant se décale.").replace('%s', fin))
# ── Samedi 26, 14:55 : « Je vais réviser dans la nuit. Annulé le sommeil à 22h30 » ─────────────────────────────────────────────
# Il commence le 6.3 à 15:00, pas à 12:00. Ce soir : 15:00 → 02:30, les six mêmes cours, plus une heure pour les cours d'avant (« Je dois
# revoir les cours d'avant aussi ») : il ne les relit pas (7,7/10 à son examen blanc), il refait les 112 questions ratées que sa page QCM lui
# rend aujourd'hui (3.1 : 30, 2.1 : 18, 6.1 : 18). Dimanche : lever à 10:30, les six derniers cours, au lit à 01:00. Puis ses nuits
# reviennent d'une heure par jour : lever à 09:00 le 28, 08:00 le 29, 07:00 le 30, 06:00 le 31, 05:30 dès le 1er janvier ; la séance
# reste le matin, après le lever. Du 28 au 31, 2 110 min de blocs au lieu de 2 340 : la marge du 2 janvier paie la différence.
# Ce qui passe minuit va dans NUIT, en tête du lendemain : la Batcave et la page prennent le jour à son « Lever ».
# 15:38 : « Je commence à 17 h la je fais les courses ». Les courses passent avant, le déjeuner à 16:30, le 6.3 à 17:00 ; ce soir cinq
# cours (6.3, 8, 9.1, 9.2, 10.1), les cours d'avant à 00:45, et tout le reste ne bouge plus dès 23:05. Le 10.2 passe à dimanche 21:45,
# juste avant le 13.2 (le système nerveux, dans l'ordre) ; les QCM d'hier de dimanche rejoignent ceux de lundi : un examen blanc de 60.
SHAKE_COMPO = "400 ml de boisson d'avoine au calcium, 150 g de skyr, 80 g de flocons d'avoine, 1 banane, 30 g d'amandes"
LEVER_26 = ("Debout, toutes les lumières allumées, un grand verre d'eau, et tu manges tranquille : ton shake avec ce que tu as (de la boisson "
            "d'avoine, du skyr, des flocons d'avoine, une banane, des amandes). Il manque des choses ? Les courses sont à 15:30.")
CORAN_26 = "La prière de l'aube, rattrapée tout de suite. Ta page de Coran."
DEJ_26 = ("La prière de midi si elle n'est pas faite, puis celle de l'après-midi. Ton assiette : des pâtes (100 g crus), du poulet, du thon "
          "ou 3 œufs, une tomate, 10 ml d'huile d'olive. 30 min, puis le 6.3, à 17:00.")
SHAKE_26 = ("Lance ton riz au rice cooker : il sera prêt à 19:35. La prière du coucher du soleil, entrée vers 17:50. Puis ton 2e shake : "
            + SHAKE_COMPO + ". Pas faim si tôt après ton déjeuner ? Garde-le pour 23:05. 15 min, puis le 8.")
RETINOL = "le rétinol The Ordinary « Retinol 0.2% in Squalane » (8,90 €) et une crème solaire SPF 50"
COURSES_NUIT = COURSES_26.replace('Retour pour 14:30.', "Si un Druni ou un Primor est sur ta route : " + RETINOL + ". Sinon, mardi. Retour pour 16:30.")
assert 'Retour pour 16:30.' in COURSES_NUIT
ERREURS_26 = ('Anat : tes erreurs (1.1 → 6.2)', "Les cours d'avant : tu ne les relis pas, tu refais les 112 questions que tu as ratées. Page QCM : touche 3.1, "
              "2.1 et 6.1 dans « Tes cours », puis « Mes erreurs », 10 par 10 (66 questions). Ensuite « Tous », pour les autres. Environ 30 s par "
              "question. Encore ratée ? Tu lis la correction et tu la redis à voix haute. À 01:35 tu t'arrêtes : le reste revient demain tout seul.")
PAUSE_MANGER = "Loin des écrans : debout, de l'eau, de l'air. Et tu manges un truc : 1 skyr, 1 banane, une poignée d'amandes."
RETARD_26 = "Pas fini à %s ? Tu finis d'abord. Si tout se décale, c'est le bloc de tes erreurs, à 00:45, qui raccourcit, rien d'autre."
ANKI_26 = ("Les cartes dues, jusqu'à 02:05 ; celles qui restent, demain à 11:00. Pas de nouvelles. Puis deux lignes sur ta feuille : où tu en "
           "es, ce qui passe à demain.")
PEAU_26 = "Écrans éteints, téléphone hors de la chambre. " + PEAU + " Pas encore de rétinol ? Le nettoyant, l'hydratant, c'est tout."
LEVER_RETOUR = LEVER_5.replace(" : ton lever ne bouge pas", " : c'est l'heure du lever qui remet tes nuits en place"); assert LEVER_RETOUR != LEVER_5
LOURD = " S'il te pèse pendant la séance : la moitié maintenant, le reste en rentrant."
LEVER_27 = LEVER_RETOUR + " Pas de séance aujourd'hui : tu finis l'Anat. La salle reprend demain matin."
ANKI_27 = "Les cartes dues d'abord, toutes. Puis des nouvelles, celles du 6.3 et du 8 en premier, jusqu'à 11:50."
SAC = " Ton sac : de l'eau, ta serviette, ton carnet."
def anki_jusqua(h): return ANKI_5.replace('06:35', h)
def depart(texte, retour):
    """La séance d'un jour où le lever est encore tard : le même contenu, son heure de retour, et il fait jour."""
    x = texte.replace("Pars maintenant : la salle ouvre à 07:00.", "Pars maintenant.").replace("Retour pour 08:20.", "Retour pour %s." % retour)
    i, j = x.find(" Il fait nuit jusque"), x.find(" Pluie : la salle.")
    if i > -1: x = x[:i] + x[j:]
    assert 'Retour pour ' + retour in x and '07:' not in x, x
    return x
def compose(iso, lignes, nuit=()):
    """Une journée écrite à la main. (heure, label[, consigne]), ou (heure, durée en minutes, spec) pour un bloc, numéroté dans l'ordre.
    nuit : les lignes d'après minuit, dans le même format ; elles vont en tête du lendemain."""
    FAITS['hier'], FAITS['auj'] = FAITS['auj'], []
    n = 0; sortie = []
    for bout in (sorted(lignes, key=lambda x: x[0]), nuit):
        g = []
        for h, x, *c in bout:
            if isinstance(x, int): n += 1; g.append([h, *bloc(n, c[0], x)])
            else: g.append([h, x] + [y for y in c if y])
        sortie.append(g)
    if sortie[1]: NUIT[(datetime.date.fromisoformat(iso) + datetime.timedelta(days=1)).isoformat()] = sortie[1]
    jour(iso, sortie[0])
def soir(anki, peau, ecran, dents, lit, lever, texte_anki=ANKI_SOIR, texte_peau=PEAU):
    return [(anki, 'Anki du soir + bilan', texte_anki), (peau, 'Peau + étirements', texte_peau), (ecran, 'Écran off', ECRAN_5),
            (dents, 'Brossage de dents'), (lit, 'Coucher', coucher(lever=lever))]
MIDI = [('13:30', 'Déjeuner', DEJ_5), ('14:00', '🚶 Marche au soleil', MARCHE_5), ('15:50', 'Shake', SHAKE_2), ('17:40', 'Pause', PAUSE_SOLEIL)]
PEAU_ACHAT = PEAU + " Pas encore de rétinol ? Le nettoyant, l'hydratant, c'est tout."

compose('2026-12-26', [
    ('10:30', 'Lever, lumière, shake', LEVER_26), ('11:20', 'Douche + préparation'), ('11:40', 'Prière + Coran (1 page)', CORAN_26),
    ('12:00', 'Temps libre', "La journée d'étude commence à 17:00."), ('15:30', '🛒 Courses', COURSES_NUIT), ('16:30', 'Déjeuner', DEJ_26),
    ('17:00', 80, cours_fiche('6.3', '18:20', " Tu l'as déjà commencé : reprends où tu es.", RETARD_26)), ('18:20', 'Shake', SHAKE_26),
    ('18:35', 60, cours_fiche('8', '19:35', retard=RETARD_26)), ('19:35', 'Dîner', diner('2026-12-26')),
    ('20:15', 90, cours_fiche('9.1', '21:45', retard=RETARD_26)), ('21:45', 'Pause', PAUSE_10),
    ('21:55', 70, cours_fiche('9.2', '23:05', retard=RETARD_26)),
    ('23:05', 'Pause', "20 min. " + PAUSE_MANGER + " Ou ton shake, si tu l'as gardé."),
    ('23:25', 70, cours_fiche('10.1', '00:35', retard=RETARD_26))],
  nuit=[('00:35', 'Pause', PAUSE_10), ('00:45', 50, ERREURS_26),
    ('01:35', 'Anki du soir + bilan', ANKI_26), ('02:05', 'Peau + étirements', PEAU_26), ('02:20', 'Brossage de dents'),
    ('02:30', 'Coucher', coucher(lever='10:30'))])
compose('2026-12-27', [
    ('10:30', 'Lever, lumière, shake', LEVER_27), ('10:45', 'Prière + Coran (1 page)', CORAN_26), ('11:00', 'Anki matinal', ANKI_27),
    ('11:50', 'Douche + préparation'), ('12:10', 90, cours_fiche('7', '13:40')), ('13:40', 'Déjeuner', DEJ_DIMANCHE),
    ('14:30', 90, cours_fiche('11', '16:00')), ('16:00', 'Shake', SHAKE_2), ('16:15', 85, cours_fiche('12.1', '17:40')), ('17:40', 'Pause', PAUSE_SOLEIL),
    ('18:05', 70, cours_fiche('12.2', '19:15', " Fini en avance ? Tu commences le 13.1.")), ('19:15', 'Dîner', diner('2026-12-27')),
    ('20:00', 90, cours_fiche('13.1', '21:30')), ('21:30', 'Pause', "15 min. " + PAUSE_MANGER),
    ('21:45', 50, cours_fiche('10.2', '22:35', " La suite du 10.1 d'hier soir, et le plus court de la journée.")), ('22:35', 'Pause', PAUSE_10),
    ('22:45', 65, cours_fiche('13.2', '23:50', retard="Le dernier de l'Anat. Pas fini à %s ? Tu finis d'abord, l'Anki attend.")),
    ('23:50', 'Pause', PAUSE_10)],
  nuit=soir('00:00', '00:10', '00:30', '00:45', '01:00', '09:00', texte_peau=PEAU_ACHAT))
# ── Samedi 26, 14:50 : « Lance les fiches des cours de biocell et de épi. Et les qcm » ───────────────────────────────────────
# Un bloc d'Epi ou de Bio se fait donc comme un bloc d'Anat : la fiche, puis 10 QCM du tema ; les cartes passent à l'Anki. Les durées ne
# bougent pas (1 min par diapo et 30 s par carte esencial, soit 8 min par page de fiche et 10 min de QCM) : les blocs non plus.
# En janvier, les blocs de révision d'Epi et de Bio se font sur la page QCM et avec les fiches.
PAGES_FICHE.update({
 'Epi': {'1': 5, '2': 5, '3': 6, '4': 4, '5': 5, '6': 6, '7': 4, '8': 4, '9': 5, '10': 4, '11': 5, '12': 7, '13': 5, '14': 7, '15': 5, '16': 5, '17': 6,
         '19': 6, '20': 7, '21': 5},
 'Bio': {'1': 7, '2': 10, '3': 5, '4': 4, '5': 6, '6': 3, '7': 6, '8': 5, '9': 6, '10': 6, '11': 5, '12': 5, '13': 7}})
FINI['Epi'] = "l'Epi est finie : page QCM, « Mes erreurs » d'Epi."
FINI['Bio'] = "la Bio est finie : page QCM, « Mes erreurs » de Bio."
SERIES = "Page QCM, %s : une série de 10 par tema, de %s à %s%s. Objectif 8/10 ; chaque erreur sur ta feuille, en rouge."
BLANC = "Page QCM, %s : examen blanc de 60 questions sur tous les cours, chrono, −1/3, sans notes, téléphone ailleurs. Ta note sur ta feuille."
CORRIGE = "Corrige l'examen blanc : pour chaque erreur, pourquoi, et relis le passage sur ta fiche."
ERREURS = "Page QCM, %s : « Mes erreurs », jusqu'à la dernière. Puis ta feuille d'erreurs, sans regarder."
R.update({
 'Epi : QCM 1 → 10': SERIES % ('Epidemiología', '1', '10', ''), 'Epi : QCM 11 → 21': SERIES % ('Epidemiología', '11', '21', ' (sans le 18)'),
 'Epi : examen blanc': BLANC % 'Epidemiología', 'Epi : examen blanc complet': BLANC.replace('Page QCM, %s :', 'Comme le vrai, page QCM, %s :') % 'Epidemiología',
 'Epi : correction': CORRIGE + " Puis page QCM, « Mes erreurs ».", 'Epi : correction + erreurs': CORRIGE + " Puis page QCM, « Mes erreurs », jusqu'à la dernière.",
 'Epi : tes erreurs': ERREURS % 'Epidemiología',
 'Epi : calculs': "À la main, sans regarder : les exemples de tes fiches 2, 3, 5, 6, 8, 9 et 10 (tasas, RR, OR, contraste de hipótesis). Refais chaque type "
                  "jusqu'à le réussir du premier coup.",
 'Bio : QCM 1 → 7': SERIES % ('Biología celular', '1', '7', ''), 'Bio : QCM 8 → 13': SERIES % ('Biología celular', '8', '13', ''),
 'Bio : examen blanc': BLANC % 'Biología celular', 'Bio : tes erreurs': ERREURS % 'Biología celular',
})
for k in R:
    if k.startswith(('Epi : page blanche', 'Bio : page blanche')):
        R[k] = R[k].replace('vérifie dans le cours', 'vérifie avec ta fiche').replace('relis la diapo, redis-la', 'relis-le sur ta fiche, redis-le')
QCM_28 = ("Anat : QCM d'hier (6.3 → 13.2)", "Samedi et dimanche, à froid, sans relire avant : page QCM, touche les douze cours du 6.3 au 13.2 dans « Tes cours », "
          "puis un examen blanc de 60 questions. Objectif 8/10 ; chaque erreur sur ta feuille, en rouge, avec la bonne réponse. Puis « Images "
          "d'Anat » : 10 images du 11 et 4 planches de muscles. Un cours d'hier pas fini ? Tu le fais d'abord, les QCM après.")
compose('2026-12-28', MIDI + [
    ('09:00', 'Lever, lumière, shake', LEVER_RETOUR + LOURD), ('09:15', 'Prière + Coran (1 page)', CORAN_26 + SAC),
    ('09:30', seance_salle('2026-12-28')[0], depart(seance_salle('2026-12-28')[1], '11:00')), ('11:00', 'Douche + préparation'),
    ('11:20', 'Anki matinal', anki_jusqua('12:10')), ('12:10', 80, QCM_28), ('14:20', 90, E), ('16:10', 90, E), ('18:05', 70, E),
    ('19:15', 'Dîner', diner('2026-12-28')), ('20:00', 90, E), ('21:30', 'Pause', PAUSE_10), ('21:40', 80, Bi)]
    + soir('23:00', '23:10', '23:30', '23:45', '23:59', '08:00', texte_peau=PEAU_ACHAT))
COURSES_29 = COURSES_SEMAINE.replace(' Retour pour 19:15.', " Pas encore pris ? Druni ou Primor : " + RETINOL + ". Retour pour 19:15."); assert COURSES_29 != COURSES_SEMAINE
compose('2026-12-29', MIDI + [
    ('08:00', 'Lever, lumière, shake', LEVER_RETOUR.replace("Debout tout de suite,", "La prière de l'aube d'abord : elle finit au lever du soleil, vers 08:15. Debout tout de suite,") + " Pas de séance aujourd'hui."),
    ('08:15', 'Prière + Coran (1 page)', "Ta page de Coran ; la prière de l'aube est déjà faite."), ('08:25', 'Douche + préparation'),
    ('08:40', 'Anki matinal', anki_jusqua('09:30')), ('09:30', 80, 'Anat : QCM 1.1 → 2.3'), ('10:50', 'Pause', PAUSE_10),
    ('11:00', 75, E), ('12:15', 'Pause', PAUSE_10), ('12:25', 65, E), ('14:20', 90, E), ('16:10', 90, E), ('18:05', '🛒 Courses', COURSES_29),
    ('19:15', 'Dîner', diner('2026-12-29')), ('20:00', 60, Bi), ('21:00', 'Pause', PAUSE_10), ('21:10', 50, Bi)]
    + soir('22:00', '22:10', '22:30', '22:45', '23:00', '07:00'))
compose('2026-12-30', MIDI + [
    ('07:00', 'Lever, lumière, shake', LEVER_RETOUR + LOURD), ('07:15', 'Prière + Coran (1 page)', "La prière de l'aube, puis ta page de Coran." + SAC),
    ('07:30', seance_parc('2026-12-30')[0], depart(seance_parc('2026-12-30')[1], '08:50')), ('08:50', 'Douche + préparation'),
    ('09:10', 'Anki matinal', anki_jusqua('10:10')), ('10:10', 'Pause', PAUSE_10), ('10:20', 90, 'Anat : QCM 3.1 → 5'), ('11:50', 'Pause', PAUSE_10),
    ('12:00', 90, E), ('14:20', 90, E), ('16:10', 90, E), ('18:05', 70, Bi), ('19:15', 'Dîner', diner('2026-12-30')), ('20:00', 90, Bi)]
    + soir('21:30', '21:40', '22:00', '22:15', '22:30', '06:00'))
compose('2026-12-31', MIDI + [
    ('06:00', 'Lever, lumière, shake', LEVER_RETOUR + LOURD), ('06:15', 'Anki matinal', "Les cartes dues, jusqu'à 06:35 ; le reste ce soir à 21:00."),
    ('06:35', 'Prière + Coran (1 page)', CORAN_SEANCE), ('06:50', *seance_salle('2026-12-31')), ('08:20', 'Douche + préparation'),
    ('08:40', 90, 'Anat : QCM 6.1 → 8'), ('10:10', 'Pause', PAUSE_10), ('10:20', 90, E), ('11:50', 'Pause', PAUSE_10), ('12:00', 90, E + Bi),
    ('14:20', 90, Bi), ('16:10', 90, Bi), ('18:05', 70, Bi), ('19:15', 'Dîner', diner('2026-12-31')), ('20:00', 60, Bi)]
    + soir('21:00', '21:30', '21:50', '22:00', '22:15', '05:30',
           "Les cartes dues que tu n'as pas faites ce matin, jusqu'à 21:30. Puis deux lignes sur ta feuille : où tu en es dans chaque matière, ce qui passe à demain."))
J('2027-01-01', ['Anat : examen blanc', 'Anat : correction', Bi, Bi + D, D, D, D, D])
J('2027-01-02', ['Anat : tes erreurs', Bi + D, D, D, D, D, 'Marge : finir les cours'])
for m, q in FILES.items(): assert m == 'Antro' or not q['q'], ('pas fini', m, q['q'])
J('2027-01-03', ['Anat : examen blanc', 'Anat : correction', 'Anat : QCM 3.1 → 5', 'Anat : QCM 6.1 → 8', 'Anat : questions écrites',
                 'Epi : page blanche 8 → 14', 'Bio : page blanche 6 → 9'])
J('2027-01-04', ['Anat : examen blanc', 'Anat : correction', 'Anat : QCM 9.1 → 10.2', 'Anat : QCM 11 → 13.2', 'Anat : images',
                 'Epi : page blanche 15 → 21', 'Bio : page blanche 10 → 13'])
J('2027-01-05', ['Anat : tes erreurs', 'Anat : examen blanc complet', 'Anat : correction', 'Anat : tableaux', 'Anat : questions écrites',
                 'Epi : calculs', None, 'Bio : génétique'], courses='soir')
# mercredi 6, veille de l'Anat : pas de parc, la journée entière, soirée libre dès 20:00
J('2027-01-06', ['Anat : tes erreurs', 'Anat : 30 QCM chrono', 'Anat : images', 'Anat : questions écrites', 'Anat : tableaux',
                 'Anat : QCM 1.1 → 2.3', 'Anat : dernier tour', None], veille='13:30')
# jeudi 7 : Anat à 13:30 ; le soir, l'Epi revient (page blanche)
jour('2027-01-07', examen_aprem('2027-01-07', 'Anat', '15:00', 'Anat : dernier tour', 'Anat : tableaux, à la lecture',
                                'Epi : page blanche 1 → 7', 'Epi : page blanche 8 → 14'))
J('2027-01-08', ['Epi : QCM 1 → 10', 'Epi : QCM 11 → 21', 'Epi : calculs', 'Epi : page blanche 15 → 21', 'Bio : page blanche 1 → 5',
                 'Epi : examen blanc', 'Epi : correction + erreurs', 'Epi : tes erreurs'], anki=AE)
J('2027-01-09', ['Epi : examen blanc', 'Epi : correction + erreurs', 'Epi : calculs', 'Epi : page blanche 1 → 7', 'Bio : page blanche 6 → 9',
                 'Epi : page blanche 8 → 14', 'Epi : tes erreurs'], anki=AE)
# dimanche 10, veille de l'Epi : pas de jambes + cou
J('2027-01-10', ['Epi : examen blanc complet', 'Epi : correction', 'Epi : calculs', 'Epi : tes erreurs', 'Bio : page blanche 10 → 13',
                 'Bio : génétique', 'Epi : formules', None], veille='08:30', anki=AE)
jour('2027-01-11', examen_matin('2027-01-11', 'Epi', ['Bio : QCM 1 → 7', 'Bio : QCM 8 → 13', 'Bio : tes erreurs', 'Bio : génétique']))
J('2027-01-12', ['Bio : examen blanc', 'Bio : tes erreurs', 'Bio : génétique', 'Bio : page blanche 1 → 5', 'Bio : page blanche 6 → 9',
                 'Bio : page blanche 10 → 13', None, None], courses='soir', veille='13:30', anki=AB)
# mercredi 13 : Bio à 13:30 ; le soir, la Doc revient (page blanche)
jour('2027-01-13', examen_aprem('2027-01-13', 'Bio', '15:30', 'Bio : dernier tour', 'Bio : génétique, à la lecture',
                                'Doc : page blanche 1 → 4', 'Doc : page blanche 5 → 8'))
# jeudi 14 et vendredi 15 : l'Antro se voit ici (98 pages), entre deux blocs de Doc
J('2027-01-14', ['Doc : examen blanc', 'Doc : tes erreurs', N, N, N, N, 'Doc : Vancouver + PICO'], anki=DA)
J('2027-01-15', [N, N, N, 'Doc : examen blanc', 'Doc : tes erreurs', 'Antro : examen blanc', 'Antro : tes erreurs', "Doc : l'article"], anki=DA)
assert not FILES['Antro']['q'], ('pas fini', FILES['Antro']['q'])
J('2027-01-16', ['Doc : examen blanc', 'Doc : tes erreurs', 'Doc : page blanche 1 → 4', 'Doc : page blanche 5 → 8', 'Antro 6 → 10 : page blanche',
                 'Antro : examen blanc', 'Antro : tes erreurs'], anki=DA)
# dimanche 17, veille de la Doc : pas de jambes + cou
J('2027-01-17', ['Doc : examen blanc', 'Doc : tes erreurs', 'Doc : Vancouver + PICO', "Doc : l'article", 'Doc : page blanche 1 → 4',
                 'Doc : page blanche 5 → 8', 'Doc : dernier tour', None], veille='08:30', anki=DA)
jour('2027-01-18', examen_matin('2027-01-18', 'Doc', ['Antro : examen blanc', 'Antro : tes erreurs', 'Antro 1 → 5 : page blanche',
                                                      'Antro 6 → 10 : page blanche']))
J('2027-01-19', ['Antro : examen blanc', 'Antro : tes erreurs', 'Antro 1 → 5 : page blanche', 'Antro 6 → 10 : page blanche', 'Antro : tes erreurs',
                 'Antro : dernier tour', None, None], courses='soir', veille='08:30', anki=AN)
jour('2027-01-20', examen_matin('2027-01-20', 'Antro', [], dernier=True))

# contrôles
d = datetime.date(2026, 12, 21)
while d <= datetime.date(2027, 1, 20):
    iso = d.isoformat(); assert iso in P, iso
    hs = [b[0] for b in P[iso]]; assert len(hs) == len(set(hs)), (iso, hs)
    lev = [i for i, b in enumerate(P[iso]) if b[1].startswith('Lever')]; suite = P.get((d + datetime.timedelta(days=1)).isoformat(), [])
    nuit = suite[:next((i for i, b in enumerate(suite) if b[1].startswith('Lever')), 0)]
    assert sum(b[1] == 'Coucher' for b in P[iso][lev[0] if lev else 0:] + nuit) == 1, iso
    d += datetime.timedelta(days=1)
assert not NUIT, NUIT
js = json.dumps(P, ensure_ascii=False, separators=(',', ':'))
js = js.replace('<', '\\u003c')
open(sys.argv[1], 'w').write('  var PROGRAMME_EXAMENS = ' + js + ';\n')
print(len(P), 'jours', len(js), 'octets')
