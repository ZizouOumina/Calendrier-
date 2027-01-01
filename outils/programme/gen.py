# -*- coding: utf-8 -*-
"""PROGRAMME_EXAMENS (21 déc → 20 janv) pour batcave.html. Sortie : programme.js"""
import json, datetime, os, sys, copy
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
        'Antro': "tout est vu, toutes les matières ! Le reste du bloc : page blanche de l'Antro."}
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
def page_fiche(m, t):   # où elle commence dans « Fiches Epi » ou « Fiches Bio » : page 1 le sommaire, puis les fiches dans l'ordre
    n = 2
    for x, k in PAGES_FICHE[m].items():
        if x == t: return n
        n += k
A_LA_MAIN = {'Epi': ('2', '3', '5', '6', '8', '9', '10'), 'Bio': ()}   # les cours où il y a des calculs à refaire
QCM_PRETS = {}   # Doc et Antro : les cours qui ont déjà leurs QCM dans la banque de la page ; les autres matières les ont tous
def a_ses_qcm(m, t): return m not in QCM_PRETS or t in QCM_PRETS[m]
def phrase_fiche(m, t, p):
    de = ("d'" if m[0] in 'AEIOU' else 'de ') + m + ' ' + t
    if p == 'fin': return "Reprends la fiche %s où tu t'es arrêté, jusqu'au bout%s." % (de, ', puis ses 10 QCM' if a_ses_qcm(m, t) else '')
    if p == 'suite': return "Reprends la fiche %s où tu t'es arrêté ; tu t'arrêtes où tu es à la fin du bloc." % de
    s = '%s : ta fiche (page %d du fichier « Fiches %s », %d pages)%s%s.' % (tema(m, t), page_fiche(m, t), m, PAGES_FICHE[m][t], ', chaque calcul refait à la main' if t in A_LA_MAIN[m] else '',
                                                                            ', puis 10 QCM du tema' if a_ses_qcm(m, t) else '')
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
PHRASE_QCM = " Les 10 QCM sont sur la page QCM ; les ratés reviennent tout seuls dans « Mes erreurs »."; assert PHRASE_QCM in METHODE_FICHE
def methode_s(d, fiche=False, qcm=True):
    texte = METHODE_FICHE if fiche else METHODE_S
    if fiche and not qcm: texte = texte.replace(PHRASE_QCM, ' Fin de cours : 3 min de page blanche, de tête.')
    if d == 40: return texte.replace('45 min, 5 min debout, 40 min', "40 min d'une traite")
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
    c = ' Puis '.join(phrase(*s) for s in segs).replace(' Puis Reprends ', ' Puis reprends ').replace(' Puis Le ', ' Puis le ')
    if libre >= 15: c += ' Fini en avance ? ' + FINI[segs[-1][0]][0].upper() + FINI[segs[-1][0]][1:]
    if all(m == 'Revoir' for m, t, p in segs): return ('B%d · %s : tableaux + QCM' % (n, etiquette(segs)), c + ' ' + METHODE_REVOIR)
    return ('B%d · %s' % (n, etiquette(segs)), c + ' ' + (METHODE_S if dur is None else methode_s(d, all(m in PAGES_FICHE for m, t, p in segs), any(a_ses_qcm(m, t) for m, t, p in segs))))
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

# ── Dès le samedi 26 : lever 05:30, au lit à 22:00 ; dès le lundi 28, l'EMOM le matin et la salle le soir ────────────────────
# 25 décembre, vers 20:15 : « je me concentre sur l'école à 100 % et la salle, je veux être en forme, je dors à 22h30 et je
# me lève à 5h30 » ; vers 23:10 : « les plus importants des objectifs sont ma peau, mon corps et mes études ».
# 27 décembre, vers 19:35 : « je veux faire 2 séances par jour, le matin street et le soir muscu », puis « tu me fais une séance
# EMOM le matin, où je fais 100 tractions, 100 pompes et 100 dips. et le soir salle » ; à 20:01 : « je veux finir l'anat le 29
# […], refais un programme pour demain et les prochains jours, je veux revoir tous les cours d'avant, finir l'anat et faire
# tous les tableaux et QCM ».
# La grille, dès le mercredi 30 (le lundi 28 et le mardi 29 sont écrits à la main, plus bas) : 05:30 lever · 05:45 Anki ·
# 06:35 Coran et prière de l'aube · 06:50 un bloc de 40 min · 07:30 EMOM au parc (il fait jour vers 07:45) · 08:20 douche ·
# cinq blocs de 90 min : 08:40, 10:20, 12:00, 14:20, 16:10 · 13:30 déjeuner, 14:00 marche. Le soir avec la salle : 18:00 la
# séance, 19:30 dîner, 20:10 un bloc de 50 min ; sans la salle : 18:05 un bloc de 70 min, 19:15 dîner, 20:00 un bloc de
# 60 min. Puis 21:00 Anki du soir · 21:10 peau et étirements · 21:30 écrans éteints · 22:00 au lit.
# Vendredi, repos : ni EMOM ni salle ; la douche au lever, 90 min dès 06:50, et Jumu'ah (13:15 le trajet, 13:30 la prière,
# 14:30 le déjeuner) : le bloc de midi finit à 13:15, celui de l'après-midi va de 14:50 à 15:50.
# Pas de salle la veille d'un examen, ni quand Basic-Fit ferme à 15:00 (31 décembre, 5 janvier) ou toute la journée (1er et
# 6 janvier). Jour d'examen : rien avant l'épreuve ; la salle le soir des deux examens du lundi matin.
# Minutes de blocs par jour : 540 avec la salle, 620 sans, 625 le vendredi ; en plus, 60 min d'Anki.
# Les shakes : deux par jour, chacun bu en deux moitiés, jamais avec un repas ni dans les 2 h avant la salle : 05:30, 08:20,
# 10:10 et 15:50. Il les mixe à 08:20 et à 15:50 (pas à 05:30 : le bruit) ; la moitié de l'après-midi attend au frigo.
# Les courses : le mardi. La cuisine : dimanche au déjeuner (4 boîtes), mercredi (3 boîtes).
SOIR = {'2027-01-03': 'jambes', '2027-01-04': 'haut', '2027-01-09': 'haut',
        '2027-01-11': 'jambes', '2027-01-14': 'haut', '2027-01-16': 'jambes', '2027-01-18': 'haut'}   # le mardi 29 : 'haut', à la main
EXAMENS = ('2027-01-07', '2027-01-11', '2027-01-13', '2027-01-18', '2027-01-20')
COMPO = "400 ml de lait, 150 g de skyr, 80 g de flocons d'avoine, 1 banane, 30 g d'amandes"
MIXER_1 = "Mixe ton 1er shake (" + COMPO + ") et bois-en la moitié, doucement. L'autre moitié au frigo, pour %s."
MIXER_2 = "Mixe ton 2e shake (" + COMPO + ") et bois-en la moitié, doucement. L'autre moitié au frigo : c'est ton petit-déj de demain, 05:30."
MOITIE = "10 min debout : l'autre moitié de ton shake, doucement, de l'eau, de l'air. Trop plein ? Tu en laisses, sans forcer."
LEVER_5 = ("Debout au premier réveil. Toutes les lumières allumées, les toilettes, la balance, les dents, un grand verre d'eau. "
           "Puis la moitié de shake qui t'attend au frigo depuis hier, doucement.")
ANKI_5 = "Les cartes dues d'abord, toutes (les rouges, puis les révisions). Puis des nouvelles jusqu'à 06:35."
CORAN_REPOS = "Ta page de Coran, puis la prière de l'aube dès qu'elle entre."
PEAU_MATIN = ("Fenêtres ouvertes 10 min. Le visage au nettoyant, le corps au gel doux, le shampoing%s. Sèche en tamponnant%s. Puis le Skinoren en "
              "couche fine, %s ; les mains lavées après. Crème solaire sur le visage avant de sortir au soleil. Ça gonfle : tu arrêtes tout et "
              "tu fais examiner.")
def douche(iso):
    if iso < BENZAC_DES: return PEAU_MATIN % ('', '', 'visage et dos')
    return PEAU_MATIN % (", puis le dos et les épaules au Benzac Wash : peau mouillée, sans frotter, 1 à 5 minutes, et tu rinces bien",
                         ", le dos avec une serviette blanche (il décolore le linge)", 'sur le visage seulement')
def emom(iso, note='', retour='08:20'):
    tot = retour == '08:20'
    pluie = ("Pluie : 100 pompes chez toi, la salle est fermée aujourd'hui." if iso == '2027-01-06' else "Pluie : à la salle, elle ouvre à 06:00." if tot
             else "Pluie : à la salle.")
    return ('🤸 EMOM au parc : 100 tractions, 100 pompes, 100 dips',
            "Pars maintenant. Échauffement 5 min : épaules, coudes, poignets, quelques tractions faciles. Puis le chrono, 30 min, un exercice "
            "par minute : 10 tractions, la minute d'après 10 pompes, la suivante 10 dips, et tu recommences, 10 tours : 100, 100 et 100. Le "
            "reste de chaque minute, tu souffles. Plus moyen d'en faire 10 propres ? Passe à 5 par minute et note ton total : tu montes vers "
            "100 jour après jour. Douleur vive au coude ou à l'épaule : tu arrêtes cet exercice." + note + (" Il fait jour vers 07:45. " if tot else ' ')
            + pluie + " Retour pour %s." % retour)
def salle(iso, quoi):
    debut = "La prière du coucher du soleil d'abord, dès qu'elle entre ; ton riz lancé, et tu pars. Échauffement 5 min, puis %s : " % ('55 min' if quoi == 'jambes' else '1 h')
    if quoi == 'jambes':
        return ('🦵 Salle : jambes + cou', debut + "presse à cuisses 3 × 8–12, 2 min de repos ; mollets à la presse 3 × 10–15, 2 s de pause en "
                "bas ; leg curl assis 3 × 10–15 ; extension lombaire au banc incliné 2 × 10–15 ; cou, flexion puis extension, sans poids, 2 "
                "séries de 12 à 15 chacune, loin de l'échec, sans à-coups ; shrugs aux haltères 3 × 10–15 ; entre les séries de shrugs, "
                "pointes relevées dos au mur 3 × 15–20. 1 min de repos partout ailleurs. Tu arrêtes le cou tout de suite si : fourmillements "
                "dans un bras ou une main, vertige, mal de tête, douleur vive. Tes répétitions dans ton carnet. Retour pour 19:30.")
    tirage = ("Pas d'EMOM ce matin : finis par le tirage vertical à la poulie, 3 × 8–12, 2 min." if iso in EXAMENS
              else "Ni tirage ni dips : c'est fait ce matin.")
    return ('💪 Salle : épaules + bras', debut + "élévations latérales aux haltères 5 × 12–20, 1 min de repos ; développé haltères assis "
            "3 × 6–12, 2 à 3 min ; oiseau à la machine ou face pull 3 × 12–20, 1 min ; curl 3 × 8–12 (la dernière en marteau) et, juste après "
            "chaque série, extension triceps à la poulie au-dessus de la tête 3 × 10–15, puis 1 min ; avant-bras : flexion et extension des "
            "poignets à la suite, 3 × 15–20 chacune, puis 1 min ; et les abdos : relevés de genoux à la chaise romaine ou suspendu à la barre, 3 × 10–15, "
            "sans balancer, 1 min. Tu t'arrêtes 1 ou 2 répétitions avant l'échec. " + tirage
            + " Tes répétitions dans ton carnet. Retour pour 19:30.")
PAUSE_10 = "10 min debout : de l'eau, de l'air, ton squat profond 30 s."
PAUSE_20 = "20 min loin des écrans : debout, de l'eau, de l'air, ton squat profond 30 s."
PAUSE_SOLEIL = ("25 min loin des écrans : debout, de l'eau, de l'air, et ton riz lancé. La prière du coucher du soleil dès qu'elle entre ; si elle "
                "n'est pas entrée à 18:05, tu la fais au début du bloc suivant.")
PAUSE_SALLE = "20 min loin des écrans : de l'eau, de l'air, ton riz lancé, ton sac prêt."
SALADE = ("1 tomate et ¼ de concombre coupés au moment, 10 ml d'huile d'olive (deux cuillères à café) ou une cuillère à soupe de mayo, sel iodé")
BOITE = "ta boîte, réchauffée jusqu'à ce que ça fume : 100 g de pâtes et 100 g de poulet (poids crus). Avec : " + SALADE + ". Pas de boîte ? Des pâtes et 3 œufs."
DEJ_5 = "Prière de midi, puis " + BOITE
DEJ_31 = ("Prière de midi, puis la cuisine des trois prochains jours : 300 g de poulet et 300 g de pâtes, trois boîtes (aujourd'hui, vendredi au frigo, samedi au "
          "congélateur). Tu manges la première, avec : " + SALADE + ". Les boîtes au froid dans l'heure.")
DEJ_VENDREDI = "En rentrant, " + BOITE + " 20 min : le bloc reprend à 14:50."
DEJ_DIMANCHE = ("Prière de midi, puis la cuisine de la semaine : 400 g de poulet et 400 g de pâtes, quatre boîtes (aujourd'hui, lundi et mardi "
                "au frigo, mercredi au congélateur). Tu manges la première, avec : " + SALADE + ". Les boîtes au frigo dans l'heure.")
MARCHE_5 = "10 min dehors, au soleil, sans écouteurs si tu peux. Retour au bureau pour 14:20."
SHAKE_2 = "La prière de l'après-midi. Puis m" + MIXER_2[1:]
PANIER = " Ni bonbons ni sodas dans le panier : ce qui n'est pas chez toi, tu ne le manges pas."
COURSES_26 = ("Pour 4 jours, jusqu'à mardi soir. Regarde d'abord ce que tu as déjà. 3 L de boisson d'avoine au calcium, 7 skyr nature, "
              "1 kg de flocons d'avoine, 7 bananes, 250 g d'amandes nature, 500 g de pâtes, du riz, 400 g de poulet (la cuisine de "
              "demain), 6 œufs, 1 boîte de sardines ou de maquereau, 2 petites boîtes de thon au naturel, 8 tomates, 2 concombres, "
              "4 oranges ; huile d'olive, sel iodé, créatine s'il en manque." + PANIER + " Retour pour 14:30.")
COURSES_SEMAINE = ("Les courses de la semaine. Regarde d'abord ce que tu as déjà. 6 L de lait entier sans lactose, 14 skyr nature, 1,2 kg de "
                   "flocons d'avoine, 14 bananes, 420 g d'amandes nature, 700 g de pâtes, 700 g de riz, 700 g de poulet, 9 œufs, 3 boîtes de "
                   "sardines ou de maquereau, 2 petites boîtes de thon au naturel, 14 tomates, 4 concombres, 3 ou 4 carottes, 7 oranges ; huile "
                   "d'olive, sel iodé, créatine s'il en manque." + PANIER + " Au retour : 400 g de poulet au congélateur pour dimanche, 300 g au "
                   "frigo pour la cuisine de demain soir. Retour pour 19:15.")
COURSES_DEPART = ("Petites courses, seulement de quoi tenir jusqu'à ton départ de vendredi : 2 L de lait entier sans lactose, 5 skyr, "
                  "5 bananes, 200 g de poulet, 3 œufs, 1 boîte de sardines ou de maquereau, 5 tomates, 1 concombre, 2 oranges. Le reste, "
                  "regarde ce que tu as déjà." + PANIER + " Retour pour 19:15.")
PROTEINE_SOIR = {0: "1 boîte de sardines ou de maquereau", 1: "3 œufs", 2: "1 boîte de sardines ou de maquereau", 3: "3 œufs",
                 4: "1 boîte de sardines ou de maquereau", 5: "2 petites boîtes de thon au naturel", 6: "3 œufs"}
def diner(iso, seance=False):
    dow = datetime.date.fromisoformat(iso).weekday()
    c = ("En rentrant : 3 min de douche au gel doux, habits secs. La prière de la nuit. Puis ton riz, 100 g (cru), " if seance
         else "La prière de la nuit dès qu'elle entre. Ton riz, 100 g (cru), ")
    c += "%s, 1 tomate et ¼ de concombre, 10 ml d'huile d'olive, sel iodé. Après, 1 orange et la créatine, 5 g." % PROTEINE_SOIR[dow]
    if iso == '2027-01-20':
        c += (" La dernière cuisine avant ton départ de vendredi : 200 g de poulet et 200 g de pâtes, deux boîtes (jeudi, et vendredi si tu "
              "manges avant de partir).")
    elif dow == 2 and iso >= '2027-01-01':
        c += (" La cuisine du mercredi : 300 g de poulet et 300 g de pâtes, trois boîtes (jeudi et vendredi au frigo, samedi au "
              "congélateur).")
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
# 26 décembre, 17:52, « Mets le Benzac » : dès le jeudi 31, le dos se lave au Benzac Wash le matin, sous la douche (acheté le mercredi 30 à la
# pharmacie) ; la notice déconseille un exfoliant sur la même zone, donc ni rétinol ni Skinoren sur le dos.
BENZAC_DES = '2026-12-31'
PEAU_BENZAC = PEAU.replace("un petit pois pour tout le visage, une couche fine sur le dos, pas au coin des yeux, des narines ni des lèvres ; les mains "
                           "lavées après.", "un petit pois pour tout le visage, pas au coin des yeux, des narines ni des lèvres ; les mains lavées après. "
                           "Sur le dos, rien : le Benzac Wash s'en occupe le matin.")
assert PEAU_BENZAC != PEAU
def peau(iso): return PEAU_BENZAC if iso >= BENZAC_DES else PEAU
ECRAN_5 = ("Écrans éteints. Ton téléphone reste dans la chambre, loin du lit, volume à fond, trois réveils : 05:30, 05:35, 05:40. Tes habits de "
           "demain et ton sac prêts. Lumière douce.")
INSOMNIE = "Pas endormi au bout de 20 min : lève-toi, lumière faible, une fiche sur papier, et reviens quand tes yeux se ferment."
def coucher(veille=None, dernier=False, lever=None):
    if lever: return "Au lit. " + INSOMNIE + " %s, lever à %s." % (('Tout à l\'heure' if lever >= '09:00' else 'Demain'), lever)
    if dernier: return "Au lit. Les examens sont finis : dors."
    if veille == '08:30': return "Au lit. Demain, l'examen à 08:30 : lever à 05:30 comme d'habitude, départ à 07:50. " + INSOMNIE
    if veille == '13:30': return "Au lit. Demain, l'examen à 13:30 : lever à 05:30 comme d'habitude. " + INSOMNIE
    return "Au lit. " + INSOMNIE + " Lever à 05:30."
LIBRE_VEILLE = "Détente, pas de révision : demain c'est l'examen."
def soiree_5(a, iso, b=None, veille=None, dernier=False, seance=False):
    """Du dîner au coucher. b : le bloc du soir, ou None (soirée libre : veille d'examen, ou examens finis). seance : il rentre de la salle."""
    a('19:30' if seance else '19:15', 'Dîner', diner(iso, seance)); h = '20:10' if seance else '20:00'
    if b: a(h, *b)
    else: a(h, 'Temps libre', "Repos." if dernier else LIBRE_VEILLE)
    if not dernier: a('21:00', 'Anki du soir + bilan', ANKI_VEILLE if (veille or not b) else ANKI_SOIR)
    a('21:10', 'Peau + étirements', peau(iso)); a('21:30', 'Écran off', ECRAN_5); a('21:45', 'Brossage de dents')
    a('22:00', 'Coucher', coucher(veille, dernier))
def journee(iso, specs, courses=None, veille=None, anki=None):
    """Journée de 05:30 à 22:00, dès le 30 décembre. veille : l'heure de l'examen du lendemain (pas de salle, soirée libre). specs :
    7 blocs les jours de salle (SOIR), 8 sinon ; une liste de matières (la file), une clé de R, (label, consigne) ou None.
    courses : 'soir' (le mardi, à la place du bloc de 18:05) ou 'avant' (le 5 janvier : à 16:10, les magasins ferment plus tôt ; le
    bloc de 16:10 passe à 17:45)."""
    FAITS['hier'], FAITS['auj'] = FAITS['auj'], []
    dow = datetime.date.fromisoformat(iso).weekday(); ven = dow == 4; soir = SOIR.get(iso)
    assert not (soir and (ven or veille or courses)), iso
    if ven: cr = [('06:50', 90), ('08:40', 90), ('10:20', 90), ('12:00', 75), ('14:50', 60), ('16:10', 90), ('18:05', 70), ('20:00', 60)]
    else:
        cr = [('06:50', 40), ('08:40', 90), ('10:20', 90), ('12:00', 90), ('14:20', 90), ('16:10', 90)]
        cr += [('20:10', 50)] if soir else [('18:05', 70), ('20:00', 60)]
    if courses == 'avant': cr[5:] = [('17:45', 90), ('20:00', 60)]
    assert len(specs) == len(cr), (iso, len(specs), len(cr))
    if courses == 'soir': assert specs[-2] is None, iso
    if veille: assert specs[-1] is None, iso
    bl = [bloc(i + 1, s, cr[i][1]) for i, s in enumerate(specs)]
    g = []
    def a(h, l, c=None): g.append([h, l] + ([c] if c else []))
    a('05:30', 'Lever, lumière, demi-shake', LEVER_5)
    if ven: a('05:40', 'Douche + préparation'); a('05:55', 'Anki matinal', anki or ANKI_5)
    else: a('05:45', 'Anki matinal', anki or ANKI_5)
    a('06:35', 'Prière + Coran (1 page)', CORAN_REPOS)
    if ven: a('08:20', 'Pause + demi-shake', "20 min loin des écrans. " + MIXER_1 % '10:10')
    else: a('07:30', *emom(iso)); a('08:20', 'Demi-shake + douche', MIXER_1 % '10:10' + " Puis la douche. " + douche(iso))
    for (h, _), b in zip(cr[:-1], bl[:-1]):
        if b: a(h, *b)
    a('10:10', 'Pause + demi-shake', MOITIE); a('11:50', 'Pause', PAUSE_10)
    if dow == 6: a('13:30', 'Déjeuner', DEJ_DIMANCHE)
    elif ven: a('13:15', 'Trajet mosquée'); a('13:30', "Jumu'ah (khutba + prière ~14h)"); a('14:30', 'Déjeuner', DEJ_VENDREDI)
    else: a('13:30', 'Déjeuner', DEJ_5); a('14:00', '🚶 Marche au soleil', MARCHE_5)
    a('15:50', 'Prière + demi-shake', SHAKE_2)
    if soir: a('17:40', 'Pause', PAUSE_SALLE); a('18:00', *salle(iso, soir))
    elif courses == 'avant':
        a('16:10', '🛒 Courses', COURSES_SEMAINE.replace('Retour pour 19:15.', "Pars à l'heure : c'est la veille des Rois, les magasins ferment plus tôt, et "
          'demain ils sont fermés. Retour pour 17:20.'))
        a('17:20', 'Pause', "25 min loin des écrans : debout, de l'eau, de l'air. La prière du coucher du soleil entre vers 18:00 : tu la fais dans "
          'les 5 min debout du bloc suivant.')
    else: a('17:40', 'Pause', PAUSE_SOLEIL)
    if courses == 'soir': a('18:05', '🛒 Courses', COURSES_DEPART if iso == '2027-01-19' else COURSES_SEMAINE)
    soiree_5(a, iso, bl[-1], veille, seance=bool(soir))
    return g
PREPARER = ("Sac : carte d'étudiant, pièce d'identité, 2 stylos, de l'eau, une banane. Puis une seule lecture de ta feuille d'erreurs. "
            "Rien de nouveau.")
PREPARER_APREM = "Sac : carte d'étudiant, pièce d'identité, 2 stylos, de l'eau. Rien de nouveau à lire."
TEL_ETEINT = "Téléphone éteint, au fond du sac, avant d'entrer dans la salle."
RETOUR = "En rentrant : ce qui est tombé, en deux lignes dans tes notes. Puis un appel ou un message à ta famille."
SUJET = "Lis tout le sujet d'abord. −1/3 par erreur : si tu peux éliminer au moins une réponse, réponds ; sinon laisse vide."
# Anat : le plan de trabajo (septembre) dit 40 QCM, le simulacro du 13 décembre dit 30 « al igual que el examen final » : on garde 30, le plus récent.
# la forme de chaque examen (planes de trabajo). Points négatifs : écrits pour l'Anat, l'Epi et la Bio ; pas trouvés pour la Doc et l'Antro
QCM_REGLE = "−1/3 par erreur : si tu peux éliminer au moins une réponse, réponds ; sinon laisse vide."
VIDE = "Une réponse vide vaut zéro : écris toujours quelque chose, une idée, une formule, un schéma."
REGARDE = ("Regarde si les erreurs enlèvent des points : si oui, réponds seulement quand tu peux éliminer au moins une réponse, et sinon laisse vide ; si non, réponds à "
           "tout.")
SUJETS = {
 'Anat': "45 min de test : 30 questions, 5 points. Compte-les d'abord : s'il y en a 40, c'est une minute par question. " + QCM_REGLE + " Puis 45 min : les planches, les photos et les questions écrites, 5 points. " + VIDE + " 30 % minimum dans chaque partie.",
 'Epi': "Lis tout le sujet d'abord. Le test : 40 questions, 5 points. " + QCM_REGLE + " Puis 4 questions ouvertes, 5 points. " + VIDE + " 30 % minimum dans chaque partie : garde la moitié du temps pour les questions ouvertes.",
 'Bio': "Lis tout le sujet d'abord. 90 min en tout : 45 min pour le test (40 questions, 5 points), 45 min pour les 4 questions ouvertes (5 points). " + QCM_REGLE + " " + VIDE + " 30 % minimum dans chaque partie.",
 'Antro': "Lis tout le sujet d'abord. 1 h en tout : un test de 25 à 30 questions, et 1 à 4 questions libres. " + REGARDE + " " + VIDE,
 'Doc': "Lis tout le sujet d'abord. " + REGARDE + " " + VIDE}
def matin_examen(a, m):
    a('05:30', 'Lever, lumière, demi-shake', LEVER_5 + " Pas d'EMOM ce matin : l'examen d'abord.")
    a('05:45', 'Anki matinal', "Tes cartes dues, %s d'abord, sans forcer. Rien de nouveau." % m)
    a('06:35', 'Prière + Coran (1 page)', CORAN_REPOS); a('06:50', 'Douche + préparation')
def examen_matin(iso, m, specs, dernier=False):
    """Examen à 08:30. specs : les blocs de 14:20 et 16:10, puis celui de 20:10 (jour de salle) ou ceux de 18:05 et 20:00 ; rien après le
    dernier examen."""
    FAITS['hier'], FAITS['auj'] = FAITS['auj'], []
    dow = datetime.date.fromisoformat(iso).weekday(); soir = SOIR.get(iso)
    g = []
    def a(h, l, c=None): g.append([h, l] + ([c] if c else []))
    matin_examen(a, m)
    a('07:10', 'Préparer · Examen · ' + EXAM[m], MIXER_1 % 'ton retour' + ' ' + PREPARER)
    a('07:50', 'Trajet · Examen · ' + EXAM[m], "Pars maintenant : arrive 20 min en avance. " + TEL_ETEINT)
    a('08:30', 'Examen · ' + EXAM[m], SUJETS.get(m, SUJET)); a('10:30', 'Trajet retour', RETOUR)
    if dernier:
        a('11:00', 'Temps libre', "Fini ! Tous les examens sont faits. L'autre moitié de ton shake, et repos. Ta séance si tu en as envie.")
        a('13:30', 'Déjeuner', DEJ_5); a('14:00', 'Temps libre', "Repos.")
        a('15:50', 'Prière + demi-shake', SHAKE_2); a('16:10', 'Temps libre', "Repos.")
        soiree_5(a, iso, None, None, dernier=True)
        return g
    a('11:00', 'Temps libre', "C'est fait. L'autre moitié de ton shake, et tu souffles, sans révision.")
    assert dow != 4, iso
    a('13:30', 'Déjeuner', DEJ_5); a('14:00', '🚶 Marche au soleil', MARCHE_5)
    durs = [90, 90, 50] if soir else [90, 90, 70, 60]; assert len(specs) == len(durs), iso
    bl = [bloc(i + 4, s, durs[i]) for i, s in enumerate(specs)]
    a('14:20', *bl[0]); a('15:50', 'Prière + demi-shake', SHAKE_2); a('16:10', *bl[1])
    if soir: a('17:40', 'Pause', PAUSE_SALLE); a('18:00', *salle(iso, soir))
    else: a('17:40', 'Pause', PAUSE_SOLEIL); a('18:05', *bl[2])
    soiree_5(a, iso, bl[-1], seance=bool(soir))
    return g
def examen_aprem(iso, m, fin_ex, b1, b2, b6, b7):
    """Examen à 13:30. Deux blocs légers le matin (07:10 et 09:00), puis ceux de 18:05 et de 20:00."""
    FAITS['hier'], FAITS['auj'] = FAITS['auj'], []
    g = []
    def a(h, l, c=None): g.append([h, l] + ([c] if c else []))
    def plus(h, mn): t = int(h[:2]) * 60 + int(h[3:]) + mn; return '%02d:%02d' % (t // 60, t % 60)
    matin_examen(a, m)
    a('07:10', *bloc(1, b1, 90)); a('08:40', 'Pause + demi-shake', "20 min loin des écrans. " + MIXER_1 % 'ton retour'); a('09:00', *bloc(2, b2, 90))
    a('10:30', '🚶 Marche au soleil', "30 min dehors, sans téléphone si tu peux. Tu sais ce que tu sais.")
    a('11:00', 'Préparer · Examen · ' + EXAM[m], PREPARER_APREM)
    a('11:30', 'Déjeuner', BOITE[0].upper() + BOITE[1:])
    a('12:00', 'Temps libre', "Tout est prêt. Calme, pas de révision.")
    a('12:45', 'Trajet · Examen · ' + EXAM[m], "Pars maintenant : arrive 20 min en avance. La prière de midi entre juste après ton arrivée : "
      "fais-la avant d'entrer, si tu peux. " + TEL_ETEINT)
    a('13:30', 'Examen · ' + EXAM[m], SUJETS.get(m, SUJET)); a(fin_ex, 'Trajet retour', RETOUR)
    a(plus(fin_ex, 30), 'Prière + demi-shake', "La prière de midi d'abord, si tu n'as pas pu avant l'examen ; celle de l'après-midi dès qu'elle entre. "
      "Puis l'autre moitié du shake de ce matin.")
    a(plus(fin_ex, 50), 'Temps libre', "C'est fait. Repos, sans révision. Ta séance si tu en as envie : retour pour 17:40.")
    a('17:40', 'Pause', MIXER_2 + ' ' + PAUSE_SOLEIL[0].upper() + PAUSE_SOLEIL[1:]); a('18:05', *bloc(6, b6, 70))
    soiree_5(a, iso, bloc(7, b7, 60))
    return g

for k in ('Epi : formules', 'Antro : dernier tour', 'Doc : dernier tour'): R[k] = R[k].replace(' Coucher 22:30.', '')
R['Doc : tes erreurs'] = "Ta feuille d'erreurs : refais chaque question ratée sans regarder."
R.update({
 'Anat : tableaux, à la lecture': "« Anat en tableaux » : tes pièges, puis les tableaux des cours où tu hésites encore. Tu lis, tu caches, tu redis. Rien de nouveau, pas de chrono, pas de QCM.",
 'Bio : génétique, à la lecture': "Page « Exercices corrigés », onglet Bio, « Formules et exemples » : relis les formules et un exemple corrigé de chaque type. Rien de nouveau, pas de chrono.",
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
PAGE_ANAT = {'6.3': 47, '7': 52, '8': 66, '9.1': 70, '9.2': 75, '10.1': 79, '10.2': 85, '11': 88, '12.1': 93, '12.2': 97, '13.1': 101, '13.2': 107}   # « Fiches Anat » (outils/fiches/toutes.py)
COMMENT_FICHE = {'7': "Ta fiche (page 52 du fichier « Fiches Anat ») et ton appli d'anatomie : région par région, tu regardes le muscle, tu caches, tu dis son nom, où il s'attache et ce qu'il fait."}
# 26 décembre, 11:30 : « je dois pouvoir reconnaître les images, donc faut que je m'entraîne là-dessus et j'ai des laminas aussi ». À l'examen, 2,5 points
# sur 10 sont des images (10 structures sur 4 planches, 8 photos d'histologie). La page « Images d'Anat » (outils/images) : à la fin de chaque
# cours qui a des images, dans les blocs de QCM du matin, et dans les blocs « images » du 4 et du 6 janvier.
IMAGES_COURS = {'6.3': '10 images du cours', '8': '10 images du cours', '9.2': '10 images du cours', '11': '10 images du cours', '7': '4 planches de muscles',
                '10.1': "4 planches de l'encéphale", '10.2': '4 planches de la moelle et des nerfs'}
R.update({
 'Anat : images': "« Images d'Anat » : « Comme à l'examen » avec tous les cours cochés (2,5 points), puis « Mes ratées » en « De tête », jusqu'à la dernière. Puis tes 3 láminas de tête : squelette, nerveux, muscles.",
 'Anat : examen blanc complet': "Comme le vrai : 90 min chrono, sans notes, téléphone ailleurs. 45 min : page QCM, examen blanc de 30 questions. Puis 45 min à la main : « Images d'Anat », « Comme à l'examen » (2,5 points), et « Questions de physio », l'examen 3 (4 questions, 2,5 points). Tu corriges les questions écrites à 12:00, pas avant.",
 'Anat : tes erreurs': R['Anat : tes erreurs'] + " Puis « Mes ratées » dans « Images d'Anat ».",
 'Anat : dernier tour': "Léger : ta feuille d'erreurs, puis « Mes ratées » dans « Images d'Anat ». Rien de nouveau, pas de chrono.",
})
def cours_fiche(t, fin, note='', retard=None, avant=''):
    """Un cours d'Anat dans un bloc, avec sa fiche ; ses cartes viennent à l'Anki. avant : ce qu'il lit en premier ; note : le découpage du bloc."""
    d, c = QTE['Anat'][t]
    fiche = COMMENT_FICHE.get(t) or ("Ta fiche (page %d du fichier « Fiches Anat »), une partie à la fois : tu lis, tu caches, tu redis à voix haute. Les %d "
                                     "diapos ouvertes à côté, pour les images." % (PAGE_ANAT[t], d))
    if avant.endswith(' : '): fiche = fiche[0].lower() + fiche[1:]
    return ('Anat ' + t, tema('Anat', t) + '. ' + avant + fiche + " Puis une série de 10 QCM du tema"
            + (" et, dans « Images d'Anat », " + IMAGES_COURS[t] + " (moins de 10 min)" if t in IMAGES_COURS else '') + ". Pas les cartes : "
            "elles viennent à l'Anki." + note + " Téléphone dans une autre pièce. " + (retard or "Pas fini à %s ? Tu finis d'abord, le cours suivant se décale.").replace('%s', fin))
# Mardi 29, 17:22 : « ça me prend beaucoup de temps à faire un cours d'anat, et je sais que je ne maîtrise pas les anciens cours. je veux pouvoir avoir fini l'anat demain
# soir et maîtriser les cours ». Chaque bloc a donc l'heure où la fiche se ferme : les 10 QCM passent toujours (ce sont eux qui ramènent le cours), et le bloc finit à l'heure.
CHRONO = {'7': "Ta fiche (page 52 du fichier « Fiches Anat ») et ton appli d'anatomie, région par région : tu regardes le muscle, tu caches, tu dis son nom et ce qu'il fait. Les origines "
               "et les insertions, c'est pour « Revoir 7 », dimanche 3."}
SUIVANT = "%s : cours suivant, même si c'est flou. Ce qui te manque revient dans les blocs « Revoir »."
SAUTE = " En retard ? C'est l'ancien cours qui saute, jamais le cours suivant."
A_TABLE = "%s : tu manges, même si c'est flou. Ce qui te manque revient dans les blocs « Revoir »."
# Mardi 29, 19:35, ses 60 QCM du 8 finis (8,7/10) : « avant demain soir je veux avoir revu tous les cours, les tableaux, les QCM, et finir l'anat », puis « toutes les láminas
# aussi » et « les images ». Ses vraies vitesses, lues sur sa page QCM : 16 s par question en série, 30 s en examen blanc ; une série de 10 prend 3 min, pas 15. Les minutes
# gagnées à la fin de chaque bloc du mercredi 30 passent donc à un ancien cours : ses tableaux à 2 min, à voix haute, puis ses erreurs (RESTE). Les 242 questions jamais vues
# de 1.1 → 6.2 restent dans les blocs « Revoir » ; toutes les planches et toutes les photos, dans les blocs d'images du 4, du 5 et du 6 janvier.
VITE = "2 min chacun : tu lis, tu caches, tu redis à voix haute"
def ancien(t):
    return (" Puis un ancien cours, le %s : ses %d tableaux (« Anat en tableaux », onglet %s), %s. Puis page QCM, touche %s dans « Tes cours » et « Mes erreurs » : %d questions."
            % (t, RESTE[t][0], t, VITE, t, RESTE[t][2]))
def cours_chrono(t, stop, fin, avant='', note='', apres=SUIVANT, vieux=None, plus=''):
    """Un cours d'Anat au chrono : la fiche jusqu'à stop, puis 10 QCM (et les images), puis un ancien cours (vieux) ; à fin, on passe à la suite. Pas de copie, pas de cartes, les
    diapos pour les images."""
    fiche = CHRONO.get(t) or ("Ta fiche (page %d du fichier « Fiches Anat »), une partie à la fois : tu lis, tu caches, tu redis à voix haute. Tu ne recopies rien ; les %d diapos, "
                              "seulement pour les images." % (PAGE_ANAT[t], QTE['Anat'][t][0]))
    return ('Anat ' + t, tema('Anat', t) + '. ' + avant + fiche + note + " À %s, tu fermes la fiche, finie ou pas : une série de 10 QCM du tema" % stop
            + (" et, dans « Images d'Anat », " + IMAGES_COURS[t] if t in IMAGES_COURS else plus) + "." + (ancien(vieux) if vieux else '') + " Pas les cartes : elles viennent à l'Anki. "
            "Téléphone dans une autre pièce. " + apres.replace('%s', fin))
DEBOUT_45 = " 5 min debout au bout de 45 min."
# ── Samedi 26 : le départ repoussé trois fois (12:00, 15:00, 17:00), puis, à 17:11, « je commence demain à 5h30 […] ce soir dodo super tôt et
# demain matin révisions à fond » ─────────────────────────────────────────────────────────────────────────────────────────────────
# Ce soir, zéro révision, au lit à 21:30. Dès demain, lever à 05:30 : ses nuits reviennent d'un coup à l'heure des examens, et les journées du
# 28 au 31 retrouvent la grille de janvier (2 340 min de blocs au lieu de 2 110) : c'est ce qui paie la soirée. Dimanche, huit cours, un par
# bloc (10 h) ; lundi matin et début d'après-midi, les quatre derniers (la physio du système nerveux), puis l'Epi. Mardi, un examen blanc sur ces
# douze cours. « Je dois revoir les cours d'avant aussi » : il ne les relit pas (7,7/10 à son examen blanc), il refait les 112 questions
# ratées de 1.1 → 6.2 (3.1 : 30, 2.1 : 18, 6.1 : 18), mercredi (1.1 → 5 : 90) et jeudi (6.1 et 6.2 : 22).
SHAKE_COMPO = "400 ml de boisson d'avoine au calcium, 150 g de skyr, 80 g de flocons d'avoine, 1 banane, 30 g d'amandes"
LEVER_26 = ("Debout, toutes les lumières allumées, un grand verre d'eau, et tu manges tranquille : ton shake avec ce que tu as (de la boisson "
            "d'avoine, du skyr, des flocons d'avoine, une banane, des amandes). Il manque des choses ? Les courses sont à 15:30.")
CORAN_26 = "La prière de l'aube, rattrapée tout de suite. Ta page de Coran."
DEJ_26 = ("La prière de midi si elle n'est pas faite, puis celle de l'après-midi. Ton assiette : des pâtes (100 g crus), du poulet, du thon "
          "ou 3 œufs, une tomate, 10 ml d'huile d'olive.")
RETINOL = "le rétinol The Ordinary « Retinol 0.2% in Squalane » (8,90 €) et une crème solaire SPF 50"
COURSES_NUIT = COURSES_26.replace('Retour pour 14:30.', "Si un Druni ou un Primor est sur ta route : " + RETINOL + ". Sinon, mardi. Retour pour 16:30.")
assert 'Retour pour 16:30.' in COURSES_NUIT
SOIR_26 = ("Pas de révision ce soir. La laverie, et tu ranges l'appart pendant que ça tourne. Puis tes rendez-vous. Vers 17:50 : la prière du coucher "
           "du soleil. À 19:00 : ton riz au rice cooker.")
VEILLE_27 = ("Prépare demain : la fiche du 6.3 ouverte sur ton bureau, ton réveil à 05:30, loin du lit. Lumières basses.")
PEAU_ACHAT = PEAU + " Pas encore de rétinol ? Le nettoyant, l'hydratant, c'est tout."
# 29 décembre, 05:20 : la page « Questions de physio » (projets-claude/projet-dentaire/questions-ouvertes/questions-physio.html), 8 examens de 4
# questions comme la partie Fisiología du simulacro (2,5 points, 25 min), avec les réponses modèles. Un seul examen par bloc serait trop court : deux.
def physio(a, b, fin=''):
    return ('Anat : questions écrites', "Page « Questions de physio » : examens %d et %d, 25 min chacun, à la main sur une feuille, sans notes, téléphone ailleurs. "
            "Après chaque examen, « Corriger » : tu coches ce que tu avais écrit, tu ajoutes le reste en rouge. Il te reste du temps ? « Ce qui manquait »%s" % (a, b, fin or '.'))
CORRECTION_5 = ('Anat : correction', "Corrige l'examen blanc. Les questions écrites d'abord : « Questions de physio », examen 3, « Corriger », tu coches ce que tu avais "
                "écrit, le reste en rouge. Puis les QCM : pour chaque erreur, pourquoi, et relis le passage sur ta fiche. Redessine de tête les tableaux de ces "
                "cours. Puis page QCM, « Mes erreurs », jusqu'à la dernière.")
DUREES = {}   # « jour heure » → minutes, pour les blocs écrits à la main : l'agenda en a besoin (python3 gen.py programme.js durees.json)
def nuit(iso, n, lignes):
    """La fin d'une nuit de travail (après minuit), écrite en tête du lendemain ; n : le numéro du dernier bloc d'avant minuit."""
    g = []
    for h, x, *c in lignes:
        if isinstance(x, int): n += 1; g.append([h, *bloc(n, c[0], x)]); DUREES[iso + ' ' + h] = x
        else: g.append([h, x] + [y for y in c if y])
    NUIT[iso] = g
def compose(iso, lignes):
    """Une journée écrite à la main. (heure, label[, consigne]), ou (heure, durée en minutes, spec) pour un bloc, numéroté dans l'ordre."""
    FAITS['hier'], FAITS['auj'] = FAITS['auj'], []
    n = 0; g = []
    for h, x, *c in sorted(lignes, key=lambda x: x[0]):
        if isinstance(x, int): n += 1; g.append([h, *bloc(n, c[0], x)]); DUREES[iso + ' ' + h] = x
        else: g.append([h, x] + [y for y in c if y])
    jour(iso, g)
def retouche(iso, label, texte):
    """La consigne d'une ligne d'une journée standard, remplacée."""
    b = [x for x in P[iso] if x[1] == label]; assert len(b) == 1, (iso, label, len(b))
    b[0][2:] = [texte]

compose('2026-12-26', [
    ('10:30', 'Lever, lumière, shake', LEVER_26), ('11:20', 'Douche + préparation'), ('11:40', 'Prière + Coran (1 page)', CORAN_26),
    ('12:00', 'Temps libre', "Repos."), ('15:30', '🛒 Courses', COURSES_NUIT), ('16:30', 'Déjeuner', DEJ_26), ('17:00', 'Temps libre', SOIR_26),
    ('19:20', 'Dîner', diner('2026-12-26') + " Prépare ton shake de demain dans le blender, au frigo."), ('20:00', 'Temps libre', VEILLE_27),
    ('20:30', 'Écran off', "Écrans éteints, téléphone qui charge hors de la chambre. Lumière douce."), ('20:40', 'Peau + étirements', PEAU_ACHAT),
    ('21:15', 'Brossage de dents'), ('21:30', 'Coucher', coucher(lever='05:30'))])
# Dimanche 27, tel qu'il s'est passé : levé à 13:05, la salle à 17:15, au lit à 20:15 ; pas de cours (« ce soir j'ai rien fait »).
compose('2026-12-27', [
    ('13:05', 'Lever, lumière, shake', "Ton shake."), ('13:20', 'Temps libre', "11 cours d'Anat sur 23, de 1.1 à 6.2. Le 6.3 est le prochain."),
    ('14:45', 'Déjeuner', DEJ_DIMANCHE), ('17:15', '💪 Salle', "Épaules, dos, bras, avant-bras."), ('19:10', 'Douche + préparation'),
    ('20:15', 'Coucher', "Au lit. Réveils à 07:30, 07:35 et 07:40, téléphone loin du lit, volume à fond.")])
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
 'Epi : QCM 1 → 10': SERIES % ('Epidemiología', '1', '10', ''), 'Epi : QCM 11 → 21': SERIES % ('Epidemiología', '11', '21', ''),
 'Epi : examen blanc': BLANC % 'Epidemiología', 'Epi : examen blanc complet': BLANC.replace('Page QCM, %s :', 'Comme le vrai, page QCM, %s :') % 'Epidemiología',
 'Epi : correction': CORRIGE + " Puis page QCM, « Mes erreurs ».", 'Epi : correction + erreurs': CORRIGE + " Puis page QCM, « Mes erreurs », jusqu'à la dernière.",
 'Epi : tes erreurs': ERREURS % 'Epidemiología',
 # la page « Exercices corrigés » (projets-claude/projet-dentaire/questions-ouvertes/exercices-corriges.html, 29 décembre) : un cas neuf à chaque fois
 'Epi : calculs': "Page « Exercices corrigés », onglet Epi : 27 types d'exercices, des chiffres neufs à chaque fois. Tu calcules à la main sur une feuille, sans "
                  "ouvrir la formule, puis tu tapes ton résultat. Raté ? Tu lis les étapes et tu en refais un tout de suite. Objectif : les 27 types une "
                  "fois, avant 15:50.",
 'Epi : formules': "Sur une page, de tête : toutes les formules et les définitions d'Epi. Puis vérifie : « Exercices corrigés », onglet Epi, « Formules et exemples ». "
                   "Rien de nouveau.",
 'Bio : génétique': "Page « Exercices corrigés », onglet Bio : 19 types d'exercices (croisements, maladies héréditaires, arbres, groupes sanguins, mutations), un cas "
                    "neuf à chaque fois. Sur une feuille, sans ouvrir la formule, puis tu tapes ton résultat. Raté ? Tu lis les étapes et tu en refais un tout de "
                    "suite. Objectif : les 19 types acquis mardi 12 à 07:30.",
 'Bio : QCM 1 → 7': SERIES % ('Biología celular', '1', '7', ''), 'Bio : QCM 8 → 14': SERIES % ('Biología celular', '8', '14', ''),
 'Bio : examen blanc': BLANC % 'Biología celular', 'Bio : tes erreurs': ERREURS % 'Biología celular',
})
for k in R:
    if k.startswith(('Epi : page blanche', 'Bio : page blanche')):
        R[k] = R[k].replace('vérifie dans le cours', 'vérifie avec ta fiche').replace('relis la diapo, redis-la', 'relis-le sur ta fiche, redis-le')
# ── Mardi 29 décembre, 11:45 : la moitié de la note d'Epi et de Bio, ce sont 4 questions ouvertes ───────────────────────────────────────────
# Les planes de trabajo le disent (40 QCM + 4 questions ouvertes, 30 % minimum dans chaque partie). Les pages blanches d'Epi et de Bio deviennent donc
# des examens de 4 questions (page « Questions ouvertes », projets-claude/projet-dentaire/questions-ouvertes/questions-ouvertes.html : 11 en Epi, 12 en Bio dont
# deux sur les pratiques de labo), et chaque examen blanc prend la forme du vrai. Les 5 premiers d'Epi et les 4 premiers de Bio couvrent tous les cours une fois.
# L'Epi 18 et le Bio 14, retrouvés ce matin, entrent le jeudi 7 au soir et le vendredi 8. Rien ne change du 30 décembre au 3 janvier.
NOMS['Epi']['18'] = 'Estilos de vida y salud'; NOMS['Bio']['14'] = 'Técnicas de análisis en genética humana'
CORRIGER_O = ("Puis « Corriger » : tu coches ce que tu avais, tu ajoutes le reste en rouge. Un cours où il te manque plus de la moitié : relis-le sur ta fiche, et "
              "refais la question de tête.")
def ouvertes(m, *n, avant='', fin=''):
    """Un bloc de questions ouvertes : un examen de 4 (blocs de 50 à 75 min) ou deux (blocs de 90 min). En Antro, l'examen entier dure 1 h : 30 min."""
    q = "l'examen %d, %d min" % (n[0], 30 if m == 'Antro' else 35) if len(n) == 1 else "les examens %d et %d, 30 min chacun" % n
    return ('%s : questions ouvertes' % m, avant + "Page « Questions ouvertes », onglet %s : %s, à la main, sans notes. Les idées, les mots exacts, les calculs : pas de "
            "longues phrases. %s%s" % (m, q, CORRIGER_O, fin))
NOTE_O = "À l'examen %s, 4 questions ouvertes valent la moitié de la note : c'est à ça que tu t'entraînes. "
def blanc_40(m, nom, n, label='examen blanc'):
    return ('%s : %s' % (m, label), "Comme le vrai : 90 min chrono, sans notes, téléphone ailleurs. 45 min : page QCM, %s, examen blanc de 40 questions, −1/3. Puis 45 min à la "
            "main : « Questions ouvertes », onglet %s, l'examen %d. Tu le corriges au bloc d'après." % (nom, m, n))
CORRIGE_40 = ("D'abord page « Questions ouvertes », onglet %s, « Corriger » : tu coches ce que tu avais écrit, le reste en rouge. Puis les QCM : pour chaque erreur, pourquoi, "
              "et relis le passage sur ta fiche. Puis page QCM, « Mes erreurs », jusqu'à la dernière. Tes deux notes sur ta feuille.")
SANS_CARTES = " Pas de cartes Anki pour ce cours : la fiche et les QCM suffisent. Téléphone dans une autre pièce."
EPI_18 = ('Epi 18', "Epi 18 · Estilos de vida y salud : ta fiche (page 108 du fichier « Fiches Epi », 4 pages), une partie à la fois : tu lis, tu caches, tu redis à voix "
          "haute. Puis 10 QCM du tema. Puis sa question ouverte : page « Questions ouvertes », onglet Epi, « Un seul cours », le 18." + SANS_CARTES)
BIO_14 = ('Bio 14', "Bio 14 · Técnicas de análisis en genética humana : ta fiche (page 77 du fichier « Fiches Bio », 5 pages), une partie à la fois : tu lis, tu caches, tu "
          "redis à voix haute. Puis 10 QCM du tema." + SANS_CARTES)
R.update({
 'Epi : correction': CORRIGE_40 % 'Epi' + " Il te reste du temps ? « Questions ouvertes », l'examen 11.", 'Epi : correction + erreurs': CORRIGE_40 % 'Epi',
 'Epi : formules': R['Epi : formules'].replace(" Rien de nouveau.", " Puis « Questions ouvertes », onglet Epi, « Ce qui manquait » : tu lis la question, tu réponds de tête, tu "
                                               "regardes. Rien de nouveau."),
 'Bio : correction + erreurs': CORRIGE_40 % 'Bio',
 'Bio : dernier tour': "Léger : « Questions ouvertes », onglet Bio, « Ce qui manquait » : tu lis la question, tu réponds de tête, tu regardes. Puis tes schémas, de tête : mitose, "
                       "méiose, membrane, mitochondrie. Rien de nouveau.",
})
assert 'Ce qui manquait' in R['Epi : formules']
LISTE_29 = COURSES_SEMAINE[COURSES_SEMAINE.index('6 L de lait'):COURSES_SEMAINE.index(", créatine s'il en manque")]
COURSES_29 = ("La pharmacie d'abord, elle ferme avant le supermarché : le Benzac Wash (gel lavant, sans ordonnance), pour ton dos dès demain matin ; il décolore le "
              "linge, il te faut une serviette blanche. Puis les courses, selon ce que tu as déjà : " + LISTE_29 + "." + PANIER + " Pas encore pris ? Druni ou Primor : "
              + RETINOL + ". Au retour : 400 g de poulet au congélateur pour dimanche, 300 g au frigo pour la cuisine de demain midi, et ton riz lancé à 19:35.")
# ── Dimanche 27, 20:01 : tous les tableaux et tous les QCM d'Anat ─────────────────────────────────────────────────────────────
# Ce qui reste, cours par cours : (tableaux, où ils sont, QCM ratés à la dernière réponse, QCM jamais vus), d'après sa page QCM lue le
# 27 décembre à 15:42 (1.1 → 6.3 et 8 : relue le 29 à 19:35) ; pour les autres, la première série de 10 est déjà ôtée. 3 min par tableau, 36 s par question.
# « page » : les pièges et les détails de « Anat en tableaux » (les résumés pour 6.1 → 7, qui n'ont pas de détails) ; « fiche » : les
# tableaux de sa fiche de révision (8 → 13.2). Le total : 1 233 min, dont 467 pour les douze cours d'avant.
RESTE = {'1.1': (4, 'page', 6, 0), '1.2': (5, 'page', 8, 0), '2.1': (7, 'page', 25, 41), '2.2': (4, 'page', 11, 1), '2.3': (4, 'page', 8, 0),
         '3.1': (6, 'page', 39, 39), '3.2': (4, 'page', 12, 49), '4': (5, 'page', 10, 6), '5': (6, 'page', 9, 39), '6.1': (10, 'page', 22, 23),
         '6.2': (3, 'page', 7, 44), '6.3': (8, 'page', 12, 13), '7': (16, 'page', 0, 83), '8': (5, 'fiche', 6, 7), '9.1': (6, 'fiche', 15, 0),
         '9.2': (3, 'fiche', 8, 0), '10.1': (15, 'fiche', 0, 74), '10.2': (6, 'fiche', 0, 43), '11': (8, 'fiche', 0, 46), '12.1': (6, 'fiche', 0, 54),
         '12.2': (8, 'fiche', 0, 48), '13.1': (9, 'fiche', 0, 54), '13.2': (11, 'fiche', 0, 47)}
def phrase_revoir(t):
    n, ou, r, j = RESTE[t]
    return "Le %s : ses %d tableaux (%s), puis, page QCM, touche %s dans « Tes cours » et %s." % (t, n, '« Anat en tableaux », onglet %s' % t if ou == 'page' else 'ta fiche du %s' % t, t,
        ('« Série de 10 » à la chaîne : %d questions jamais vues%s' % (j, ', et tes erreurs qui reviennent' if r else '')) if j else '« Mes erreurs » : %d questions' % r)
METHODE_REVOIR = ("Tu ne relis pas le cours. Un tableau, 3 min : tu lis, tu caches, tu redessines de tête, tu corriges en rouge. Téléphone dans une autre "
                  "pièce.")
def revoir(*ts, note=''):
    return ('Revoir %s : tableaux + QCM' % (', '.join(ts[:-1]) + ' et ' + ts[-1] if len(ts) > 1 else ts[0]), ' '.join(phrase_revoir(t) for t in ts) + ' ' + METHODE_REVOIR + note)
R.update({
 'Anat : tes erreurs': "Page QCM, Anatomía : « Mes erreurs », jusqu'à la dernière. Puis « Mes ratées » dans « Images d'Anat ».",
 'Anat : correction': "Corrige l'examen blanc : pour chaque erreur, pourquoi, et relis le passage sur ta fiche. Redessine de tête les tableaux de ces "
                      "cours. Puis page QCM, « Mes erreurs », jusqu'à la dernière.",
})
MATIN = 'La prière de l\'aube, puis ta page de Coran.'
# ── Lundi 28, 17:12 : « je vais réviser jusque 4 h du matin » ; 17:50 : « je n'ai pas fait le 6.3 » ; 21:48 : « je commence à 22h00 » ─────────────
# Mardi 29, 17:04 : « je veux finir l'anat pour demain soir max. ce soir je vais dormir tard, et dormir 6h ». Le 6.3 est fini à 16:00 ; après une petite sieste, cinq cours
# mardi soir (8, 9.1, 9.2, 10.1, 10.2 : 18:00 → 00:50), six mercredi (11, 12.1, 12.2, 13.1, 13.2, 7 : 08:40 → 18:20), un cours entier par bloc. Un cours qui manque
# encore : jeudi 31, 18:05. Lever 08:00 mercredi, 05:30 jeudi. La pharmacie et les courses passent au mercredi soir, la cuisine du midi au jeudi, le Benzac au jeudi matin.
# Les anciens cours du mardi et du mercredi soir : le 3.1 au jeudi 31 à 20:00, le 4 et le 5 au mercredi 6 janvier, avec le 6.1. Ni EMOM ni salle avant le jeudi 31, un seul shake le mercredi, puis tout reprend.
FINIS = "Pas fini à %s ? Tu finis d'abord, puis tu manges."
PAUSE_LOIN = "10 min debout : de l'eau, de l'air, loin des écrans."
COUPE_90 = " 45 min, 5 min debout, 40 min."
def ecran(h): x = ECRAN_5.replace('05:30, 05:35, 05:40', h); assert x != ECRAN_5; return x
compose('2026-12-28', [
    ('13:00', 'Lever, lumière', "Debout, toutes les lumières allumées, de l'eau par petites gorgées."), ('14:15', 'Douche', douche('2026-12-28')),
    ('14:35', 'Prière + manger léger', "La prière de midi (avant 15:30). Puis de l'eau par petites gorgées, et un peu de riz blanc ou de pâtes nature, avec une "
     "banane. Petite quantité, doucement."),
    ('15:00', 'Temps libre', "Les cours commencent ce soir à 22:00, jusqu'à 04:00."),
    ('17:50', 'Prière + pause', "La prière du coucher du soleil dès qu'elle entre (vers 17:50). De l'eau, une banane si tu as faim."), ('18:10', 'Temps libre'),
    ('20:25', 'Dîner', "La prière de la nuit d'abord. Du riz blanc, 100 g (cru), peu gras, avec 2 œufs si tu as faim. Commence par la moitié. Pas de créatine ce soir."),
    ('21:05', 'Temps libre', "Ta fiche du 6.3 ouverte sur ton bureau, un grand verre d'eau."),
    ('22:00', 75, cours_fiche('6.3', '23:15', " 40 min, 5 min debout, 30 min.")),
    ('23:15', 'Pause', "10 min debout : de l'eau, de l'air. Pas de Red Bull ni de café : tu dors à 04:20."), ('23:25', 'Temps libre')])
nuit('2026-12-29', 1, [
    ('04:20', 'Coucher', "Au lit. Pas endormi au bout de 20 min : lève-toi, lumière faible, une lecture sur papier, et reviens quand tes yeux se ferment.")])
compose('2026-12-29', [
    ('10:30', 'Lever, lumière', "Debout au premier réveil. Toutes les lumières allumées, les toilettes, un grand verre d'eau."),
    ('10:40', 'Petit-déj + douche', "Une banane et un skyr, ou un peu de riz blanc. Pas de shake aujourd'hui. Puis la douche. " + douche('2026-12-29')),
    ('11:10', 'Temps libre'), ('14:45', 75, cours_fiche('6.3', '16:00')), ('16:05', 'Déjeuner', "Et dix questions à l'oral sur les cours 1.1 à 3.1."),
    ('17:05', 'Temps libre', "Une petite sieste : réveil à 17:40, un deuxième à 17:45, ton téléphone loin du lit."),
    ('17:40', 'Prière + goûter', "Debout au premier réveil : toutes les lumières allumées, un grand verre d'eau. La prière de l'après-midi si elle te manque (avant 17:50), puis celle du "
     "coucher du soleil dès qu'elle entre (vers 17:55). Une banane ou un skyr, si tu as faim. Il te manque à manger pour demain midi ? Va vite au supermarché, et commence à 18:30."),
    ('18:00', 60, cours_chrono('8', '18:35', '19:00', "Cinq cours ce soir, dans l'ordre ; les six derniers demain. ")), ('19:00', 'Pause', PAUSE_LOIN),
    ('19:10', 'Temps libre', "Examen blanc du 8 : 60 QCM, 8,7/10. Puis 20 min de sieste, réveil à 20:25."),
    ('20:30', 95, ('Anat 9.1', tema('Anat', '9.1') + ". Commencé ce soir : la fin de la fiche et ses 10 QCM sont demain à 08:40.")),
    ('22:05', 'Prière', "La prière de la nuit, un grand verre d'eau."), ('22:10', 'Temps libre', "Le reste du 9.1 attend demain matin."),
    ('23:40', 'Peau (version courte)', "Sans les étirements ce soir. Le visage au nettoyant, l'hydratant si ça tire."), ('23:45', 'Brossage de dents'),
    ('23:50', 'Écran off', "Écrans éteints. Ton téléphone reste dans la chambre, loin du lit, volume à fond, trois réveils : 07:30, 07:35, 07:40."),
    ('23:55', 'Coucher', "Au lit. Pas endormi au bout de 20 min : lève-toi, lumière faible, une lecture sur papier, et reviens quand tes yeux se ferment. Lever à 07:30.")])
# du jeudi 31 au dimanche 3 : l'Epi (1 053 min) puis la Bio (910 min) dans les blocs de 90 min ; les anciens cours d'Anat tôt le matin et le soir (6.3,
# 8 et 9.2 vendredi, 9.1 lundi 4, 6.2 mardi 5 ; les autres lundi 4 et mercredi 6). La Bio s'arrête le dimanche 3 à 07:30, au cours 8 : l'Anat d'abord. Ses cours 8 (fin)
# à 13 passent aux blocs du vendredi 8 (12:00), du samedi 9 (14:20, 16:10) et du dimanche 10 (14:20), à la place de trois séries de questions ouvertes (Epi 3, 7 et 8 ;
# Bio 1 à 4), qui restent en réserve sur la page.
# Mardi 29, 23:41 : « j'ai envie de dormir, j'ai même pas fini le 9.1 ». Mercredi 30 : reprise à 15:05 avec 60 QCM du 9.1 (45 justes), puis, à 15:27, « je vais faire le cours 9.2 ».
# Ses vitesses mesurées : la fiche du 8 en 1 h, celle du 9.1 en près de 1 h 30, soit 18,5 mots par minute ; 21 s par QCM. Chaque bloc a donc l'heure où la fiche se ferme.
# Le lever avance de 30 min par jour : 10:00 jeudi 31, puis 09:30, 09:00, 08:30, 08:00, 07:30, 07:00, 06:30 (examen d'Anat), 06:00, et 05:30 dès le samedi 9, deux jours avant
# l'examen de 08:30. Jusqu'au mercredi 6, chaque journée est écrite à la main, un cours entier par bloc.
# Les fiches impriment en gris les lignes « detalle » : 31 % des mots en Epi, 9 % en Bio. Au premier passage, il les saute ; les QCM ramènent les plus utiles. Sans elles, et avec
# 10 QCM par cours : 1 297 min pour les 21 cours d'Epi, 1 120 pour les 14 de Bio. Le 30 au soir, il manque huit cours d'Anat : ils prennent le jeudi 31 et le vendredi 1er jusqu'à 16:35. L'Epi 1 → 4
# passe au vendredi soir, 5 → 11 au samedi 2, 12 et 13 aux lundi 4 et mardi 5 (à la place de deux examens de questions écrites, d'un bloc d'erreurs et de 30 QCM chrono), 14 et 15 au
# jeudi 7 au soir, 16 → 21 au vendredi 8 avant 15:40. La Bio du vendredi 8 (16:10) au mardi 12, avec un bloc de plus le lundi 11 à 12:00 ; elle prend les blocs « QCM 1 → 21 »,
# « questions ouvertes » et le deuxième bloc de calculs d'Epi. Les deux examens blancs d'Epi restent.
# Les shakes de ces jours-là : la moitié d'hier au lever ; le 1er mixé en fin de matinée (une moitié, l'autre à la prière de l'après-midi) ; le 2e mixé à ce moment-là et gardé entier
# au frigo (une moitié le soir, l'autre au réveil) : un seul bol, et pas de mixeur la nuit.
def loin(spec): return (spec[0], spec[1].replace('Téléphone dans une autre pièce.', 'Téléphone loin de toi.'))
PASSE = "%s : tu passes à la suite, même si c'est flou. Ce qui te manque revient dans les blocs « Revoir »."
STOP = "%s : stop, même si c'est flou. Ce qui te manque revient dans les blocs « Revoir »."
compose('2026-12-30', [
    ('15:00', 'Lever, lumière', "Debout, toutes les lumières allumées, un grand verre d'eau."),
    ('15:05', 20, ('Anat 9.1 (fin)', tema('Anat', '9.1') + ". Fini : 60 QCM du cours, 45 justes.")),
    ('15:30', 75, loin(cours_chrono('9.2', '16:35', '16:45', apres=PASSE))),
    ('16:45', 'Prière + pause', "La prière de l'après-midi. Un skyr et une banane, de l'eau, de l'air."),
    ('17:00', 100, loin(cours_chrono('10.1', '18:30', '18:40', note=DEBOUT_45, apres=PASSE))),
    ('18:40', 'Prière + pause', "La prière du coucher du soleil (avant 19:20), un verre d'eau, de l'air."),
    ('18:55', 50, loin(cours_chrono('10.2', '19:35', '19:45', "La suite du 10.1. ", apres=A_TABLE))),
    ('19:45', 'Dîner', diner('2026-12-30').replace("La prière de la nuit dès qu'elle entre.", "La prière de la nuit d'abord, pendant que le riz cuit.")
     .replace("Après, 1 orange et la créatine, 5 g.", "Après, 1 orange. Il te manque quelque chose ? Des pâtes et 3 œufs. Les courses sont demain.")),
    ('20:30', 90, loin(cours_chrono('11', '21:50', '22:00', note=DEBOUT_45))), ('22:00', 'Pause', PAUSE_10),
    ('22:10', 85, loin(cours_chrono('12.1', '23:25', '23:35', note=DEBOUT_45, apres=STOP))),
    ('23:35', 'Pause', "10 min debout : de l'eau, de l'air. Une banane et une poignée d'amandes."),
    ('23:45', 70, loin(cours_chrono('12.2', '00:45', '00:55', "Le bonus de la soirée. Trop fatigué pour lire ? Au lit : il passe à demain, en premier. ", apres=STOP)))])
PEAU_COURTE = ("Sans les étirements ce soir. Visage au nettoyant, dos rincé à l'eau tiède, séché en tamponnant. Si c'est ton soir de rétinol : un petit pois pour tout le visage, sur peau "
               "sèche, pas au coin des yeux, des narines ni des lèvres ; les mains lavées après. Hydratant si ça tire. Sur le dos, rien.")
nuit('2026-12-31', 7, [('00:55', 'Peau (version courte)', PEAU_COURTE), ('01:05', 'Brossage de dents'), ('01:10', 'Écran off', ecran('10:00, 10:05, 10:10')),
                       ('01:30', 'Coucher', coucher(lever='10:00'))])
SUITE_E = "%s : cours suivant, même si c'est flou. Ce qui te manque revient avec les QCM."
STOP_E = "%s : stop, même si c'est flou. Ce qui te manque revient avec les QCM."
GRIS = " Les lignes grises « detalle », tu les sautes : les QCM ramènent les plus utiles."
def fiche_chrono(m, t, debut, duree, avant='', apres=SUITE_E, partie=None):
    """Un cours d'Epi ou de Bio au chrono : la fiche sans ses lignes grises jusqu'à 5 min de la fin, puis 10 QCM. partie : 'début' ou 'fin' d'un cours coupé en deux."""
    fin = int(debut[:2]) * 60 + int(debut[3:]) + duree
    def h(x): return '%02d:%02d' % (x // 60, x % 60)
    coeur = COEUR.get(m, {}).get(t + (' ' + partie if partie else ''))
    comment = "une seule lecture, pour comprendre, puis tu caches et tu redis l'idée avec tes mots, pas mot pour mot." if coeur else "tu lis, tu caches, tu redis à voix haute."
    fiche = "Ta fiche, là où tu t'es arrêté : " + comment if partie == 'fin' else (
        "Ta fiche (page %d du fichier « Fiches %s »), une partie à la fois : " % (page_fiche(m, t), m) + comment)
    if coeur: avant = (avant + temps_de(duree)).strip() + ' '; fiche += " Les lignes grises « detalle », tu les sautes. Par cœur, juste ça : %s." % coeur
    ferme = " À %s, tu t'arrêtes où tu es : la fin et les 10 QCM sont au bloc suivant %s." % (h(fin), {'Epi': "d'Epi", 'Bio': 'de Bio'}[m]) if partie == 'début' else (
        " À %s, tu fermes la fiche, finie ou pas : une série de 10 QCM du tema." % h(fin - 5))
    return ('%s %s' % (m, t) + (' (%s)' % partie if partie else ''), tema(m, t) + '. ' + avant + fiche + ('' if coeur else GRIS) + (" Chaque calcul, tu le refais à la main." if t in A_LA_MAIN[m] else '')
            + (DEBOUT_45 if duree >= 75 and 'min debout' not in avant else '') + ferme + " Pas de cartes : les QCM suffisent. Téléphone dans une autre pièce."
            + ('' if partie == 'début' else ' ' + apres.replace('%s', h(fin))))
COEUR = {}   # matière → cours → la seule chose à savoir par cœur dans ce cours ; le reste, il le comprend
def temps_de(d): return ('%d min' % d if d < 60 else '1 h' + (' %02d' % (d - 60) if d > 60 else '')) + ", pas plus. "
def cours(m, t, debut, duree, *x, **k): return (debut, duree, fiche_chrono(m, t, debut, duree, *x, **k))
def rev(debut, duree, *ts, note=''):
    fin = int(debut[:2]) * 60 + int(debut[3:]) + duree
    return (debut, duree, revoir(*ts, note=note + " %02d:%02d : stop. Les questions qui restent reviennent dans tes séries." % (fin // 60, fin % 60)))
RATTRAPEE = "La prière de l'aube, rattrapée tout de suite. Puis ta page de Coran."
AUBE = "La prière de l'aube d'abord (avant 08:18), puis ta page de Coran."
def anki(h): return ANKI_5.replace('06:35', h)
def anki_nuit(h): return ANKI_5.replace('06:35', h) + " Et deux lignes sur ta feuille : où tu en es dans chaque matière, ce qui passe à demain."
def mixer(iso, h): return MIXER_1 % h + " Puis la douche. " + douche(iso)
def mixer_2(h): return ("La prière de l'après-midi. Puis l'autre moitié de ton 1er shake, doucement. Ensuite, mixe le 2e (" + COMPO + ") et mets-le au frigo sans y toucher : une "
                        "moitié à %s, l'autre demain au réveil." % h)
MOITIE_SOIR = "10 min debout : la moitié de ton 2e shake, doucement, de l'eau, de l'air. L'autre moitié reste au frigo pour demain matin. Trop plein ? Tu en laisses, sans forcer."
def marche(h): return MARCHE_5.replace('14:20', h)
PAUSE_COURTE = "10 min debout : de l'eau, de l'air, ton squat profond 30 s."
# ── Jeudi 31 et vendredi 1er : les huit derniers cours d'Anat, puis l'Epi 1 → 4 ──
# Mercredi 30 au soir : le 9.2 fini à 18:38 (57 QCM, 8,3/10) ; rien du 10.1 ni de la suite à 23:40. Ses cours lui prennent environ 2 h, QCM compris (il les fait tous) : cinq cours
# le jeudi et non sept, un bloc pour ce qui manque, trois cours le vendredi. L'Epi commence vendredi à 16:55, un jour plus tard que prévu. Pas d'EMOM le jeudi : il commence samedi.
COURSES_31 = (COURSES_29.replace("La pharmacie d'abord, elle ferme avant le supermarché :", "La pharmacie d'abord : le 31, elle ferme tôt, souvent à 14:00. Il te faut")
              .replace('pour ton dos dès demain matin ; il décolore le linge, il te faut une serviette blanche', "pour ton dos dès la douche de 13:45, et une serviette blanche : il décolore le linge")
              .replace('300 g au frigo pour la cuisine de demain midi, et ton riz lancé à 19:35.', "300 g pour la cuisine de ce midi, et l'eau des pâtes lancée avant ta douche. Demain, "
                       "les magasins sont fermés. Retour pour 13:45."))
assert all(x in COURSES_31 for x in ('Il te faut le Benzac', 'la douche de 13:45', 'Retour pour 13:45'))
# Jeudi 31, 12:46 : « j'ai fait que le 7 et le 9.2, il me reste tous les cours après, je les finis aujourd'hui ». Sept cours dès 14:45, sans les lignes grises : 422 min de fiche à
# 18,5 mots par minute, et 10 QCM chacun. Le 13.1 en dernier (0,2 point au simulacro) : s'il en manque un, c'est lui, et il passe à vendredi 10:10. Pas d'Anki ce soir.
COURSES_31 = COURSES_31.replace('la douche de 13:45', 'la douche de 14:00').replace('Retour pour 13:45', 'Retour pour 14:00')
assert COURSES_31.count('14:00') == 3
def vite(t, stop, fin, avant='', debout='', apres=STOP):
    """Un cours d'Anat sans ses lignes grises, et sans renvoi à l'Anki."""
    lab, txt = cours_chrono(t, stop, fin, avant, note=GRIS + debout, apres=apres)
    return lab, txt.replace(" Pas les cartes : elles viennent à l'Anki.", '')
# Jeudi 31, 13:36 : « je prenais trop de temps parce que j'apprenais par cœur. Donne-moi le temps à passer par cours ». Une seule lecture pour comprendre (environ 32 mots par minute,
# redite comprise), un seul tableau à savoir par cœur par cours, 10 QCM : 5 h pour les sept cours au lieu de 8 h. Le bloc de 21:35 rattrape le cours qui manque. Le retard se lit ce soir.
SUITE_C = "%s : tu passes à la suite, même si c'est flou. Les QCM t'apprendront le reste."
def comprendre(t, stop, fin, coeur, avant='', apres=SUITE_C):
    """Un cours d'Anat au chrono, pour comprendre et pas pour réciter : une lecture, l'idée redite avec ses mots, un seul tableau par cœur, 10 QCM."""
    lab, txt = cours_chrono(t, stop, fin, avant, note=" Les lignes grises « detalle », tu les sautes. Par cœur, juste ça : %s." % coeur, apres=apres)
    for x, y in ((" Pas les cartes : elles viennent à l'Anki.", ''),
                 ("une partie à la fois : tu lis, tu caches, tu redis à voix haute. Tu ne recopies rien ; ", "une partie à la fois : une seule lecture, pour comprendre, puis tu caches et tu redis "
                  "l'idée avec tes mots, pas mot pour mot. Tu ne recopies rien ; ")):
        assert txt.count(x) == 1, (t, x)
        txt = txt.replace(x, y)
    return lab, txt
# Jeudi 31, 17:48 : le 10.1 vient de finir (17:40 au lieu de 15:45 ; 60 questions en 15 min, 51 justes, 8,3/10). « J'avance trop lentement. » Cinq cours ce soir, avec un peu plus de temps
# chacun (225 min au lieu de 195), 10 QCM et pas 60 ; le 13.1 (0,2 point au simulacro) passe à vendredi 10:10, l'examen blanc à 11:00 et les points faibles à 12:25. L'Epi garde 15:00.
MINUTEUR = "%s, pas plus : mets un minuteur. 10 QCM, pas 60 : demain, l'examen blanc reprend tout. "
compose('2026-12-31', [
    ('10:00', 'Lever, lumière, petit-déj', LEVER_5.replace("Puis la moitié de shake qui t'attend au frigo depuis hier, doucement.", "Puis une banane et un skyr (pas de shake au frigo ce matin).")),
    ('10:20', 'Prière + Coran (1 page)', RATTRAPEE), ('12:55', '🛒 Courses', COURSES_31), ('14:00', 'Douche', douche('2026-12-31')), ('14:15', 'Déjeuner', DEJ_31),
    ('14:45', 60, comprendre('10.1', '15:35', '15:45', "les 12 nerfs crâniens (sensitif, moteur ou mixte)", "1 h, pas plus. ")),
    ('15:45', 'Prière + pause', "La prière de l'après-midi, un verre d'eau, de l'air."),
    ('16:00', 115, ('Anat 10.1 (fin)', "Fini à 17:40, 60 QCM compris.")),
    ('17:55', 'Prière + demi-shake', "La prière du coucher du soleil dès qu'elle entre (vers 18:00). Puis mixe ton shake du jour (" + COMPO + ") et bois-en la moitié, doucement. L'autre moitié au frigo : "
     "c'est ton petit-déj de demain, 09:30. Trop plein ? Tu en laisses, sans forcer."),
    ('18:15', 60, ('Anat 10.2', "Fini à 19:14, 53 QCM compris.")), ('19:35', 80, ('Anat 12.1', "La fiche finie à 20:40, puis les premiers QCM. Les autres reviennent dans tes séries.")),
    ('21:00', 'Retour de la BU'), ('21:25', 'Dîner', diner('2026-12-31')),
    ('22:05', 50, comprendre('12.2', '22:50', '22:55', "les récepteurs : muscariniques et nicotiniques, α et β", "Le dernier de ce soir. 50 min, pas plus : mets un minuteur. ")),
    ('22:55', 'Marge : le 13.2, si tu as de l\'énergie', "Encore de l'énergie ? Commence le 13.2 : ce que tu lis ce soir, tu ne l'as plus demain. Sinon, soirée libre."),
    ('23:30', 'Peau + étirements', peau('2026-12-31'))])
nuit('2027-01-01', 7, [('00:10', 'Écran off', ecran('09:30, 09:35, 09:40')), ('00:15', 'Brossage de dents'), ('00:30', 'Coucher', coucher(lever='09:30'))])
# ── Jeudi 31, 12:50 : « demain matin je revois l'anat. Puis je finis l'épi en 2-3 jours maximum. Puis la biocell en 2-3 jours aussi. Je dois finir la biocell avant anat aussi » ──
# Vendredi 1er janvier, 14:24 : une journée de repos, et « j'ai l'épidémiologie et la biocelle à faire, les examens sont super approchés ». Le plan, refait à partir du samedi 2 :
# samedi, les quatre derniers cours d'Anat (5 h 50), sans sport, avec de vraies pauses ; l'Epi, 21 cours, du dimanche 3 au jeudi 7 au soir ; la Bio, 14 cours, du jeudi 7 au soir au lundi 11 au soir.
# Le mercredi 6 et jusqu'à l'examen, c'est que de l'Anat. Entre-temps l'Anat garde un bloc par jour : cartes et images dimanche et lundi, l'examen blanc complet mardi à 13:50 (l'heure du vrai), sa
# correction le soir ; mercredi, les tableaux, les images, les questions écrites, les erreurs. Le week-end du 9 et du 10 va à l'Epi (examen le 11), le mardi 12 à la Bio (examen le 13) ; un cours qui manque
# y prend la place d'un bloc de questions ouvertes. Pas de cartes Anki en Epi ni en Bio : les QCM. L'Anki, c'est l'Anat, jusqu'au 7. En retard, l'ordre reste (Anat, Epi, Bio). Si le samedi saute aussi, tout
# glisse d'un jour : l'Anat dimanche, l'Epi vue vendredi 8, la Bio mardi 12 au matin, et c'est l'entraînement qui raccourcit.
PAGES_FICHE['Epi']['18'] = 4; PAGES_FICHE['Bio']['14'] = 5   # retrouvés le 29 : à la fin des fichiers
assert page_fiche('Epi', '18') == 108 and page_fiche('Bio', '14') == 77
# ── Jeudi 31, 13:40 : « pareil pour tout le reste » ; « tu penses que je devrais comprendre ou apprendre par cœur ? » ──
# Le temps de chaque cours : sa fiche sans les lignes grises à 32 mots par minute (une lecture, l'idée redite avec ses mots), 5 min pour 10 QCM, 5 à 10 min de plus s'il y a des calculs à la main.
# Epi : 21 cours, 875 min (elle en prenait 1 300) ; Bio : 14 cours, 710 min (au lieu de 1 120). Le par cœur, c'est une seule chose par cours : ce qui n'a pas de « pourquoi » (des noms,
# des valeurs, des formules, un tableau). L'Epi tient de vendredi 15:00 à dimanche 14:35, la Bio jusqu'à mardi 18:20 : les 14 cours sont vus avant l'examen d'Anat, et mercredi reste à l'Anat.
# Chaque soir a sa marge pour le cours qui manque : 45, 60, 30, 75 et 45 min, puis mercredi matin jusqu'à 10:00. Le vrai test, c'est jeudi 31 au soir : sept cours d'Anat à ces temps-là.
# ── Jeudi 31, 23:35 : sa vraie vitesse ──
# Le 10.2 : 621 mots en 39 min ; le 12.1 : 1 178 mots en 80 min environ, avec cinq explications demandées en route. Donc 15 mots par minute tout compris, 21 sans les questions, et non 32.
# L'Epi et la Bio passent à 20 mots par minute, plus 5 min pour 10 QCM : environ 1 h par cours d'Epi, 1 h 15 par cours de Bio. Les blocs « ce qui manque » du soir partent dans ces temps-là.
# Mercredi 6 reste à l'Anat : ses tableaux du matin (2.1 à 6.3) pèsent 4 points sur 10 au simulacro. S'il va plus vite, il prend le cours suivant, et la Bio finit plus tôt.
# À vérifier : sa vitesse en Epi, dimanche 3 (cours 1 à 7).
TEMPS = {'Epi': dict(zip(map(str, range(1, 22)), (55, 65, 75, 40, 60, 85, 35, 55, 75, 50, 55, 75, 55, 70, 55, 50, 75, 50, 55, 55, 40))),
         'Bio': dict(zip(map(str, range(1, 15)), (80, 130, 70, 60, 85, 45, 70, 70, 85, 60, 70, 80, 85, 70)))}
assert sum(TEMPS['Epi'].values()) == 1230 and sum(TEMPS['Bio'].values()) == 1060
COEUR.update({
 'Epi': {
  '1': "les définitions de l'OMS et de Terris, les 4 déterminants de Lalonde, les 3 niveaux de prévention",
  '2': "les 3 pyramides et les formules des indices",
  '3': "les formules des taux (natalité, fécondité, mortalité, mortalité infantile)",
  '4': "les 3 façons de déclarer une EDO, et le cas sospechoso, probable, confirmado",
  '5': "les types de variables, avec le graphique de chacun, et les types de muestreo",
  '6': "les formules (IA, DI, prévalence, RR, OR), et les erreurs de type I et II",
  '6 début': "les formules (IA, DI, prévalence, RR, OR)", '6 fin': "les erreurs de type I et II",
  '7': "les 4 échelles de mesure, et brote, epidemia, endemia, pandemia",
  '8': "la formule de l'OR, et Berkson contre Neyman",
  '9': "les formules (mortalité, létalité, mortalité infantile, prévalence, incidence)",
  '10': "la formule du RR, et le tableau cohortes contre casos y controles",
  '11': "les 4 phases du médicament, et simple, doble, triple ciego",
  '12': "quels vaccins sont vivants atténués et lesquels inactivés, et les intervalles",
  '13': "les 6 maillons de la chaîne, et les 4 types de transmission avec leurs exemples",
  '14': "le tableau des 4 bactéries : réservoir, incubation, symptômes",
  '14 début': "le tableau des 4 bactéries : l'agent et son réservoir", '14 fin': "le même tableau : incubation et symptômes",
  '15': "les 3 phases, le periodo ventana et les liquides qui transmettent",
  '16': "le tableau A, B, C, D, E : transmission, incubation, vaccin, gravité",
  '17': "le Mantoux (les mm), la quimioprofilaxis primaire et secondaire, et la grippe A, B, C, D",
  '18': "les 4 caractéristiques et les 6 stratégies",
  '19': "les tableaux « agente / cáncer » et « cáncer / prueba »",
  '20': "les valeurs (glycémie, HbA1c, IMC), et type 1 contre type 2",
  '21': "les valeurs de la tension, et les facteurs modifiables ou non"},
 'Bio': {
  '1': "procariota contre eucariota, la fonction de chaque organite, et l'unité et la liaison des 4 biomolécules",
  '1 début': "procariota contre eucariota, et la fonction de chaque organite", '1 fin': "l'unité et la liaison des 4 biomolécules",
  '2 début': "les transports, passif ou actif, avec un exemple de chaque",
  '2 fin': "le tableau des 6 uniones : le filament et la fonction de chacune",
  '3': "le tableau des 3 filaments : diamètre, protéine, fonction",
  '4': "les sites du ribosome (E, P, A) et le rôle des 3 ARN",
  '5': "clatrina, COP-I et COP-II ; RER contre REL ; lisosoma contre peroxisoma",
  '6': "membrane externe contre interne, et ce qui se passe dans la matrice et sur les crêtes",
  '7': "les 2 niveaux de compactage, et eucromatina contre heterocromatina",
  '8': "les 5 phases de la mitose et les 3 points de contrôle",
  '9': "les 5 étapes de la profase I et les 2 arrêts de l'ovocyte",
  '10': "le tableau des dates : qui, quand, quoi",
  '11': "les 3 lois de Mendel, avec leurs proportions",
  '12': "les critères pour reconnaître chaque type d'hérédité sur un arbre",
  '13': "le tableau AB0 (antigènes, anticorps, génotypes) et les types de mutations",
  '14': "quelle technique pour quoi, et les 3 étapes de la PCR avec leurs températures"}})
RATTRAPE = "Il manque un cours d'hier ? C'est lui d'abord, et tu suis l'ordre. "
COUCHANT = "La prière du coucher du soleil dès qu'elle entre, vers 18:00 : ce sont tes 5 min debout. "
A_TABLE_E = "%s : tu manges, même si c'est flou. Ce qui te manque revient avec les QCM."
def vu(m, t, debut, *x, **k):
    """Un cours entier au temps de TEMPS."""
    return cours(m, t, debut, TEMPS[m][t], *x, **k)
def anki_anat(h): return "Que l'Anat : tes cartes dues, celles que tu peux jusqu'à %s. Rien de nouveau. Plus de cartes dues ? Page QCM, « Mes erreurs » d'Anat." % h
def cartes_images(h, fin=''):
    return ('Anat : cartes + le 7 (muscles)', "Pour garder l'Anat en tête : 10 min de cartes Anki dues (que l'Anat, rien de nouveau). Puis le 7 : page QCM, touche 7 et fais deux « Série de 10 ». Puis « Images d'Anat », « Muscles tête et cou », « De tête », 3 séries. "
            "%s : stop.%s" % (h, fin))
def anat_13_1(partie, h, fin=None):
    """Le 13.1, coupé en deux par la prière du coucher du soleil."""
    lire = ", une partie à la fois : une seule lecture, pour comprendre, puis tu caches et tu redis l'idée avec tes mots, pas mot pour mot. "
    if partie == 'début':
        return ('Anat 13.1 (début)', tema('Anat', '13.1') + ". Le dernier cours d'Anat. Ta fiche (page %d du fichier « Fiches Anat »), parties 1 à 4" % PAGE_ANAT['13.1'] + lire + "Tu ne recopies rien ; "
                "les 64 diapos, seulement pour les images. Les lignes grises « detalle », tu les sautes. Par cœur, juste ça : les 3 voies : ce qu'elles conduisent, et où elles croisent. À %s, tu " % h
                + "t'arrêtes où tu es : la fin après la prière. Téléphone dans une autre pièce.")
    return ('Anat 13.1 (fin)', tema('Anat', '13.1') + ". Ta fiche, parties 5 et 6" + lire + "Les lignes grises « detalle », tu les sautes. À %s, tu fermes la fiche, finie ou pas : une série de 10 QCM du tema. " % h
            + "Téléphone dans une autre pièce. %s : toute l'Anat est vue." % fin)
assert QTE['Anat']['13.1'][0] == 64
# Vendredi 1er, tel qu'il est : du repos. Le 12.2 le soir, seulement s'il en a envie ; il ouvre le samedi de toute façon.
compose('2027-01-01', [
    ('12:55', 'Lever, lumière', "Une journée de repos : de l'eau, et tu te poses. Le plan reprend demain à 09:30."), ('14:30', 'Déjeuner', DEJ_VENDREDI.replace(' 20 min : le bloc reprend à 14:50.', '')),
    ('15:00', 'Repos', "Rien à réviser cet après-midi."), ('16:35', 'Prière + demi-shake', mixer_2('21:40')), ('16:55', 'Repos', "Rien à réviser."),
    ('17:50', 'Prière + pause', "La prière du coucher du soleil dès qu'elle entre (vers 18:00), un verre d'eau, de l'air."),
    ('18:05', 65, ('Anat 12.2', tema('Anat', '12.2') + ". Seulement si tu te sens bien : sinon tu sautes, il passe demain en premier. 25 min, 5 min de pause, 25 min. Ta fiche (page %d du fichier « Fiches Anat ») : une "
                   "seule lecture, pour comprendre. Les lignes grises « detalle », tu les sautes. Par cœur, juste ça : les récepteurs muscariniques et nicotiniques, α et β. 19:10 : stop, même si c'est flou."
                   % PAGE_ANAT['12.2'])),
    ('19:10', 'Repos', "Ton riz lancé, puis tu te poses."), ('19:50', 'Dîner', diner('2027-01-01')), ('20:35', 'Temps libre', "Quelque chose de calme. Rien à réviser ce soir."),
    ('21:40', 'Pause + demi-shake', MOITIE_SOIR), ('21:50', 'Peau', PEAU_COURTE), ('22:00', 'Écran off', ecran('09:00, 09:05, 09:10')), ('22:15', 'Brossage de dents'),
    ('22:30', 'Coucher', coucher(lever='09:00').replace("Tout à l'heure, lever", 'Demain, lever'))])
# ── Samedi 2 : les quatre derniers cours d'Anat, un par bloc, et rien d'autre (ni EMOM ni salle) ──
compose('2027-01-02', [
    ('09:00', 'Lever, lumière, demi-shake', LEVER_5 + " Pas de shake au frigo ? Une banane et un skyr."), ('09:15', 'Prière + Coran (1 page)', RATTRAPEE),
    ('09:30', 65, comprendre('12.2', '10:30', '10:35', "les récepteurs : muscariniques et nicotiniques, α et β", "Les 4 derniers cours d'Anat aujourd'hui, et rien d'autre. Celui-là, déjà lu hier soir ? Une "
                             "série de 10 QCM, et tu passes au 13.2. 1 h 05, pas plus : mets un minuteur. ", "%s : pause, même si c'est flou. Les QCM t'apprendront le reste.")),
    ('10:35', 'Demi-shake + douche', mixer('2027-01-02', '16:05')),
    ('11:10', 90, comprendre('13.2', '12:30', '12:40', "le tableau sympathique et parasympathique, organe par organe", "De tes derniers cours, c'est celui qui rapporte le plus. 1 h 30, pas plus : "
                             "mets un minuteur, et 5 min debout au milieu. ", "%s : pause, même si c'est flou. Les QCM t'apprendront le reste.")),
    ('12:40', 'Pause', "25 min loin des écrans : de l'eau, de l'air."), ('13:05', 'Déjeuner', DEJ_5 + " Puis 10 min dehors, au soleil."),
    ('13:50', 'Repos', "40 min, allongé si tu veux : réveil à 14:25."),
    ('14:30', 95, comprendre('11', '15:50', '16:05', "le tableau des cellules de la glie", "1 h 35, pas plus : mets un minuteur, et 5 min debout au milieu. ", "%s : pause, même si c'est flou. Les QCM "
                             "t'apprendront le reste.")),
    ('16:05', 'Prière + demi-shake', mixer_2('21:35')), ('16:25', 55, anat_13_1('début', '17:20')),
    ('17:20', 'Prière + pause', "Une vraie pause, 55 min loin des écrans : de l'eau, de l'air, allongé si tu veux. La prière du coucher du soleil dès qu'elle entre (vers 18:00)."),
    ('18:15', 45, anat_13_1('fin', '18:55', '19:00')), ('19:00', 'Pause', "Ton riz lancé, et tu souffles."), ('19:30', 'Dîner', diner('2027-01-02')),
    ('20:15', "Le cours qui manque, sinon repos", "Il te manque un cours d'Anat ? C'est lui, 1 h, pas plus : mets un minuteur. Tout est vu ? Soirée libre."),
    ('21:35', 'Pause + demi-shake', MOITIE_SOIR), ('21:45', 'Anki du soir + bilan', ANKI_SOIR), ('22:00', 'Peau + étirements', peau('2027-01-02')),
    ('22:20', 'Écran off', ecran('08:30, 08:35, 08:40')), ('22:40', 'Brossage de dents'), ('23:00', 'Coucher', coucher(lever='08:30'))])
# ── Dimanche 3 : l'Epi 1 → 7 ; le premier EMOM ──
compose('2027-01-03', [
    ('08:30', 'Lever, lumière, demi-shake', LEVER_5), ('08:45', 'Prière + Coran (1 page)', RATTRAPEE),
    vu('Epi', '1', '08:55', "Il manque un cours d'Anat d'hier ? C'est lui d'abord, et tu suis l'ordre. L'Epi commence : ses 21 cours d'ici à jeudi soir, un par bloc. ", apres=STOP_E),
    vu('Epi', '2', '09:55', apres=STOP_E), ('11:15',) + emom('2027-01-03', retour='12:05'), ('12:05', 'Demi-shake + douche', mixer('2027-01-03', '15:40')),
    vu('Epi', '4', '12:25', "Avant le 3, exprès : c'est lui qui tient ici. ", apres=A_TABLE_E), ('13:05', 'Déjeuner', DEJ_DIMANCHE), ('13:50', '🚶 Marche au soleil', marche('14:05')),
    vu('Epi', '3', '14:05', apres=STOP_E), ('15:40', 'Prière + demi-shake', mixer_2('21:40')), vu('Epi', '5', '15:55', apres=STOP_E), ('16:55', 40, cartes_images('17:35')),
    ('17:35', 'Pause', PAUSE_SALLE), ('18:00',) + salle('2027-01-03', 'jambes'), ('19:30', 'Dîner', diner('2027-01-03', True)),
    vu('Epi', '6', '20:15', "Le plus long de l'Epi. Le RR et l'OR reviennent demain, aux cours 8 et 10 : comprends bien ces deux-là. ", apres=STOP_E),
    ('21:40', 'Pause + demi-shake', MOITIE_SOIR), vu('Epi', '7', '21:50', "Après lui, il en reste 14. ", apres=STOP_E), ('22:30', 'Anki du soir + bilan', ANKI_SOIR),
    ('22:45', 'Peau + étirements', peau('2027-01-03')), ('23:05', 'Écran off', ecran('08:00, 08:05, 08:10')), ('23:25', 'Brossage de dents'), ('23:45', 'Coucher', coucher(lever='08:00'))])
for lab, x in ((emom('')[0], "Le premier. Pas en forme ? 20 min de marche à la place. "), (salle('2027-01-03', 'jambes')[0], "Pas en forme ? Repos à la place. ")):
    b = [y for y in P['2027-01-03'] if y[1] == lab]; assert len(b) == 1, lab
    b[0][2] = x + b[0][2]
# Les images avant l'examen : le squelette lundi (40 planches), le système nerveux et les muscles mercredi (52), et six séries de photos. Une série : 4 planches de 5 noms, ou 10 photos.
IMAGES_4 = ('Anat : cartes + images', "10 min de cartes Anki dues (que l'Anat, rien de nouveau). Puis le 7 : page QCM, touche 7 et une « Série de 10 ». Puis « Images d'Anat », toutes les láminas du squelette, 40 planches : touche Crâne, Colonne et thorax, Os des "
            "membres, puis « De tête », 10 séries. Puis « Mes ratées ». 17:50 : stop, ton sac.")
IMAGES_6 = ('Anat : images', "« Images d'Anat ». Les láminas du système nerveux et des muscles, 52 planches : touche Encéphale, Moelle et nerfs, Muscles tête et cou, Muscles du tronc, Muscles des "
            "membres, puis « De tête », 13 séries. Puis les photos : touche 2.1, 3.1, 3.2, 4, 6.3, 8 et 9.2, 11, et 6 séries. Puis « Comme à l'examen » avec tous les cours (2,5 points), et "
            "« Mes ratées ».")
# ── Lundi 4 : l'Epi 8 → 14 ──
compose('2027-01-04', [
    ('08:00', 'Lever, lumière, demi-shake', LEVER_5), ('08:10', 'Prière + Coran (1 page)', AUBE), vu('Epi', '8', '08:25', RATTRAPE, apres=STOP_E), vu('Epi', '9', '09:25', apres=STOP_E),
    ('10:40',) + emom('2027-01-04', retour='11:30'), ('11:30', 'Demi-shake + douche', mixer('2027-01-04', '15:40')),
    vu('Epi', '12', '11:50', "Avant le 10, exprès : c'est lui qui tient ici. ", apres=A_TABLE_E), ('13:05', 'Déjeuner', DEJ_5), ('13:35', '🚶 Marche au soleil', marche('13:50')),
    vu('Epi', '10', '13:50', "Son RR va avec l'OR du 8, vu ce matin. ", apres=STOP_E), vu('Epi', '11', '14:45', apres=STOP_E), ('15:40', 'Prière + demi-shake', mixer_2('21:35')),
    vu('Epi', '13', '15:55', apres=STOP_E), ('16:50', 60, IMAGES_4), ('18:00',) + salle('2027-01-04', 'haut'), ('19:30', 'Dîner', diner('2027-01-04', True)),
    vu('Epi', '14', '20:15', "Après lui, il en reste 7. ", apres=STOP_E), ('21:35', 'Pause + demi-shake', MOITIE_SOIR), ('21:45', 'Anki du soir + bilan', ANKI_SOIR),
    ('22:00', 'Peau + étirements', peau('2027-01-04')), ('22:20', 'Écran off', ecran('07:30, 07:35, 07:40')), ('22:45', 'Brossage de dents'), ('23:15', 'Coucher', coucher(lever='07:30'))])
# mardi 5 : l'examen blanc complet à 13:50, l'heure du vrai ; les courses à 16:10, les magasins ferment plus tôt la veille des Rois
R['Anat : examen blanc complet'] = "Ne le saute pas, même en retard. " + R['Anat : examen blanc complet'].replace('Tu corriges les questions écrites à 12:00, pas avant.', 'Tu corriges ce soir à 20:00, pas avant.')
assert 'ce soir à 20:00' in R['Anat : examen blanc complet']
CORRECTION_6 = (CORRECTION_5[0], CORRECTION_5[1].replace("Corrige l'examen blanc.", "Corrige l'examen blanc de 13:50.") + " 21:20 : stop."); assert '13:50' in CORRECTION_6[1]
compose('2027-01-05', [
    ('07:30', 'Lever, lumière, demi-shake', LEVER_5), ('07:45', 'Prière + Coran (1 page)', AUBE), vu('Epi', '15', '08:00', RATTRAPE, apres=STOP_E), vu('Epi', '16', '09:00', apres=STOP_E),
    vu('Epi', '18', '09:55', "Avant le 17, exprès : le 17, c'est jeudi soir. ", apres=STOP_E), ('10:50',) + emom('2027-01-05', retour='11:40'), ('11:40', 'Demi-shake + douche', mixer('2027-01-05', '15:55')),
    vu('Epi', '19', '12:05', apres=A_TABLE_E),
    ('13:05', 'Déjeuner', DEJ_5), ('13:35', '🚶 Marche au soleil', marche('13:50')), ('13:50', 90, 'Anat : examen blanc complet'), ('15:20', 'Anki', anki_anat('15:55')),
    ('15:55', 'Prière + demi-shake', mixer_2('21:25')),
    ('16:10', '🛒 Courses', COURSES_SEMAINE.replace('Retour pour 19:15.', "Pars à l'heure : c'est la veille des Rois, les magasins ferment plus tôt, et demain ils sont fermés. Retour pour 17:20.")),
    ('17:20', 'Pause', "15 min loin des écrans : debout, de l'eau, de l'air."), vu('Epi', '20', '17:35', COUCHANT, apres=STOP_E),
    vu('Epi', '21', '18:30', "Après lui, il ne reste que le 17, pour jeudi soir. ", apres=A_TABLE_E), ('19:15', 'Dîner', diner('2027-01-05')), ('20:00', 80, CORRECTION_6), ('21:25', 'Pause + demi-shake', MOITIE_SOIR), ('21:35', 'Anki du soir + bilan', ANKI_SOIR), ('21:45', 'Peau + étirements', peau('2027-01-05')),
    ('22:05', 'Écran off', ecran('07:00, 07:05, 07:10')), ('22:25', 'Brossage de dents'), ('22:45', 'Coucher', coucher(lever='07:00'))])
# mercredi 6, veille de l'Anat : que de l'Anat ; soirée libre dès 20:00. Le matin, les tableaux des anciens cours qui ont rapporté le plus de points au simulacro (2.1, 2.2, 3.1, 3.2, 6.1, 6.3) :
# « je sais que je ne maîtrise pas les anciens cours ». L'Epi et la Bio attendent le jeudi soir. Les examens écrits 3 (mardi), 1, 7, 5 et 6 couvrent à eux cinq 13 des 14 cours de physio.
def tableaux_6(ts, n, h, avant=''):
    """Les tableaux d'anciens cours, la veille de l'examen : n tableaux à 3 min, puis une série de 10 sur ces cours."""
    ts = ', '.join(ts[:-1]) + ' et ' + ts[-1] if len(ts) > 1 else ts[0]
    return ('Anat : tableaux ' + ts, avant + "« Anat en tableaux », les %d tableaux du %s, 3 min chacun : tu lis, tu caches, tu redessines de tête, tu corriges en rouge. Puis, page QCM, touche ces cours "
            "dans « Tes cours » et « Série de 10 » à la chaîne. Téléphone dans une autre pièce. %s : stop." % (n, ts, h))
compose('2027-01-06', [
    ('07:00', 'Lever, lumière, demi-shake', LEVER_5), ('07:15', 'Prière + Coran (1 page)', AUBE), ('07:30', 75, tableaux_6(('2.1', '2.2', '3.1', '3.2'), 21, '08:45', "Que de l'Anat aujourd'hui : l'Epi et la Bio attendent demain soir. ")),
    ('08:50', 65, tableaux_6(('6.1', '6.3'), 18, '09:55')), ('10:00', 'Anki', anki_anat('10:30')),
    ('10:35',) + emom('2027-01-06', retour='11:25'), ('11:25', 'Demi-shake + douche', mixer('2027-01-06', '15:35')), ('11:45', 80, physio(1, 7, ". 13:05 : stop.")),
    ('13:15', 'Déjeuner', DEJ_5), ('13:45', '🚶 Marche au soleil', marche('14:00')), ('14:00', 90, IMAGES_6), ('15:35', 'Prière + demi-shake', mixer_2('20:45')),
    ('15:55', 75, physio(5, 6, ", tous les cours. 17:10 : stop.")), ('17:10', 'Pause', PAUSE_20), ('17:30', 60, 'Anat : tes erreurs'),
    ('18:30', 'Prière + pause', "La prière du coucher du soleil (avant 19:20), un verre d'eau, de l'air. Les révisions sont finies pour aujourd'hui."), ('19:15', 'Dîner', diner('2027-01-06')),
    ('20:00', 'Temps libre', LIBRE_VEILLE + " À 20:45, la moitié de ton 2e shake ; l'autre reste au frigo pour demain matin."), ('21:00', 'Anki du soir + bilan', ANKI_VEILLE),
    ('21:10', 'Peau + étirements', peau('2027-01-06')), ('21:30', 'Écran off', ecran('06:30, 06:35, 06:40')), ('21:50', 'Brossage de dents'),
    ('22:15', 'Coucher', "Au lit. Demain, l'examen à 13:30 : lever à 06:30. " + INSOMNIE)])
def matin(iso, avant, lignes):
    """Les lignes d'une journée standard d'avant l'heure « avant », remplacées par celles-ci (même écriture que compose)."""
    n = 0; g = []
    for h, x, *c in lignes:
        if isinstance(x, int): n += 1; g.append([h, *bloc(n, c[0], x)]); DUREES[iso + ' ' + h] = x
        else: g.append([h, x] + [y for y in c if y])
    P[iso] = g + [b for b in P[iso] if b[0] >= avant]
# ── Jeudi 7 au soir, le dernier cours d'Epi, puis la Bio : 1 cours ce soir-là, 7 le vendredi 8, 2 le samedi 9, 4 le lundi 11. Le week-end du 9, l'Epi s'entraîne ; le mardi 12, la Bio ──
EPI, BIO = 'Epidemiología', 'Biología celular'
def bloc_cours(m, t, debut, duree, avant=''): return fiche_chrono(m, t, debut, duree, avant, STOP_E)
MANQUE_E = "Il te manque un cours d'Epi ou de Bio ? C'est lui à la place, l'Epi d'abord. "
MANQUE_B = "Il te manque un cours de Bio ? C'est lui à la place. "
R.update({
 'Epi : QCM 1 → 21': SERIES % (EPI, '1', '21', '') + " À ta vitesse, une série prend 4 min : les 21 tiennent dans le bloc.",
 'Bio : génétique': R['Bio : génétique'].replace('Objectif : les 19 types acquis mardi 12 à 07:30.', "Commence par les types que tu as ratés hier. Objectif : chaque type une fois, avant 08:40.")})
assert 'avant 08:40' in R['Bio : génétique']
# jeudi 7 : Anat à 13:30 ; le soir, le dernier cours d'Epi et le premier de Bio
jour('2027-01-07', examen_aprem('2027-01-07', 'Anat', '15:00', 'Anat : dernier tour', 'Anat : tableaux, à la lecture',
                                bloc_cours('Epi', '17', '18:05', 70, "L'Anat est derrière toi. Le dernier cours d'Epi : après lui, les 21 sont vus. "),
                                bloc_cours('Bio', '10', '20:00', 60, "La Bio commence ce soir, par un cours léger. Les 13 autres suivent, de demain matin à lundi 11 au soir. ")))
DUREES.update({'2027-01-07 18:05': 70, '2027-01-07 20:00': 60})
matin('2027-01-07', '10:30', [
    ('06:30', 'Lever, lumière, demi-shake', LEVER_5 + " Pas d'EMOM ce matin : l'examen d'abord."),
    ('06:45', 'Prière + Coran (1 page)', "La prière de l'aube dès qu'elle entre (vers 06:45), puis ta page de Coran."),
    ('07:00', 'Anki matinal', "Tes cartes dues, Anat d'abord, sans forcer. Rien de nouveau."), ('07:25', 'Douche + préparation'), ('07:45', 75, 'Anat : dernier tour'),
    ('09:00', 'Pause + demi-shake', "15 min loin des écrans. " + MIXER_1 % 'ton retour'), ('09:15', 75, 'Anat : tableaux, à la lecture')])
retouche('2027-01-07', 'Pause', MIXER_2.replace('05:30', '06:00') + ' ' + PAUSE_SOLEIL[0].upper() + PAUSE_SOLEIL[1:])
retouche('2027-01-07', 'Écran off', ecran('06:00, 06:05, 06:10')); retouche('2027-01-07', 'Coucher', coucher(lever='06:00'))
def qcm_matin(nom, h): return "Plus de cartes : page QCM, %s, « Mes erreurs », puis « Série de 10 » à la chaîne jusqu'à %s." % (nom, h)
compose('2027-01-08', [
    ('06:00', 'Lever, lumière, demi-shake', LEVER_5), ('06:10', 'Douche + préparation'), ('06:20', 'QCM du matin', qcm_matin(EPI, '06:35')), ('06:35', 'Prière + Coran (1 page)', CORAN_REPOS),
    vu('Bio', '1', '06:50', RATTRAPE, apres=STOP_E), ('08:20', 'Pause + demi-shake', "15 min loin des écrans. " + MIXER_1 % '11:25'), cours('Bio', '2', '08:35', 70, partie='début'),
    ('09:50', 'Pause', PAUSE_COURTE), cours('Bio', '2', '10:00', 60, partie='fin', apres=STOP_E), ('11:25', 'Pause + demi-shake', MOITIE),
    vu('Bio', '3', '11:40', apres="%s : tu te prépares pour la mosquée, même si c'est flou. Ce qui te manque revient avec les QCM."),
    ('13:15', 'Trajet mosquée'), ('13:30', "Jumu'ah (khutba + prière ~14h)"), ('14:30', 'Déjeuner', DEJ_VENDREDI), vu('Bio', '5', '14:50', "Avant le 4, exprès : c'est lui qui tient ici. ", apres=STOP_E),
    ('16:15', 'Prière + demi-shake', SHAKE_2),
    vu('Bio', '7', '16:35', apres=STOP_E), ('17:50', 'Pause', PAUSE_SOLEIL.replace('25 min', '15 min')), vu('Bio', '8', '18:05', apres=A_TABLE_E), ('19:15', 'Dîner', diner('2027-01-08')),
    vu('Bio', '4', '20:00', "Après lui, il en reste 6. ", apres=STOP_E), ('21:00', 'Anki du soir + bilan', ANKI_SOIR), ('21:10', 'Peau + étirements', peau('2027-01-08')),
    ('21:30', 'Écran off', ECRAN_5), ('21:45', 'Brossage de dents'), ('22:00', 'Coucher', coucher())])
J('2027-01-09', ['Epi : tes erreurs', blanc_40('Epi', EPI, 4), 'Epi : correction + erreurs', ouvertes('Epi', 2, 3, avant=MANQUE_E + NOTE_O % "d'Epi"), 'Epi : calculs',
                 bloc_cours('Bio', '9', '16:10', 90), bloc_cours('Bio', '6', '20:10', 50, "Après lui, il en reste 4, pour lundi. ")], anki=qcm_matin(EPI, '06:35'))
J('2027-01-10', ['Epi : tes erreurs', blanc_40('Epi', EPI, 10, 'examen blanc complet'), 'Epi : correction', ouvertes('Epi', 1, 5, avant=MANQUE_E), 'Epi : QCM 1 → 21',
                 ('Epi : calculs', R['Epi : calculs'].replace('Objectif : les 27 types une fois, avant 15:50.', "Objectif : les types ratés hier, acquis avant 17:40.")), 'Epi : formules', None],
  veille='08:30', anki=qcm_matin(EPI, '06:35'))
assert 'ratés hier' in str(P['2027-01-10'])
# lundi 11, après l'examen d'Epi : les quatre derniers cours de Bio (11 à 14), un par bloc ; le dernier prend 1 h 10, la soirée glisse de quelques minutes et les QCM du soir sautent
jour('2027-01-11', examen_matin('2027-01-11', 'Epi', [bloc_cours('Bio', '12', '14:20', 80), bloc_cours('Bio', '13', '16:10', 85),
     bloc_cours('Bio', '14', '20:10', 70, "Le dernier : après lui, les 14 cours de Bio sont vus. ")]))
k = [n for n, x in enumerate(P['2027-01-11']) if x[0] == '11:00']; assert len(k) == 1 and P['2027-01-11'][k[0]][1] == 'Temps libre'
P['2027-01-11'][k[0]][2:] = ["C'est fait. L'autre moitié de ton shake, et tu souffles une heure, sans révision."]
P['2027-01-11'].insert(k[0] + 1, ['12:00', *bloc(3, bloc_cours('Bio', '11', '12:00', 70, "La Bio reprend : ses 4 derniers cours, aujourd'hui. "), 70)])
DUREES.update({'2027-01-11 12:00': 70, '2027-01-11 14:20': 80, '2027-01-11 16:10': 85, '2027-01-11 20:10': 70})
GLISSE = {'21:10': '21:20', '21:30': '21:40', '21:45': '21:50', '22:00': '22:05'}
assert set(GLISSE) | {'21:00'} <= {b[0] for b in P['2027-01-11']}
P['2027-01-11'] = [[GLISSE.get(b[0], b[0])] + b[1:] for b in P['2027-01-11'] if b[0] != '21:00']
# mardi 12 : que de la Bio. Les examens ouverts 1 à 4 couvrent les 14 cours ; la génétique, 40 min ce matin-là, puis 1 h 30 le matin de l'examen
GENETIQUE_12 = ('Bio : génétique', "Page « Exercices corrigés », onglet Bio : les types des cours 11, 12 et 13, ceux d'hier (croisements, maladies héréditaires, arbres, groupes sanguins, mutations). Un cas de "
                "chaque, sur une feuille, sans ouvrir la formule, puis tu tapes ton résultat. Raté ? Tu lis les étapes et tu en refais un tout de suite. 07:30 : stop, la suite demain matin à 07:10.")
J('2027-01-12', [GENETIQUE_12, blanc_40('Bio', BIO, 3), 'Bio : correction + erreurs', ouvertes('Bio', 1, 2, avant=MANQUE_B + NOTE_O % 'de Bio aussi'), blanc_40('Bio', BIO, 4),
                 ('Bio : correction + erreurs', R['Bio : correction + erreurs'] + " Il te reste du temps ? « Questions ouvertes », l'examen 11 : tes pratiques de labo peuvent aussi tomber, ton cahier de "
                  "pratiques à côté pour corriger."), None, None],
  courses='soir', veille='13:30', anki=qcm_matin(BIO, '06:35'))
# l'Anat est passée, et l'Epi et la Bio n'ont pas de cartes : le matin, des QCM
for iso, nom in (('2027-01-09', EPI), ('2027-01-10', EPI), ('2027-01-11', EPI), ('2027-01-12', BIO)):
    b = [x for x in P[iso] if x[1] == 'Anki matinal']; assert len(b) == 1, iso
    b[0][1] = 'QCM du matin'
    if iso == '2027-01-11': b[0][2:] = ["Page QCM, %s, « Mes erreurs », sans forcer, jusqu'à 06:35. Rien de nouveau." % nom]
for iso, nom in (('2027-01-07', EPI), ('2027-01-08', EPI), ('2027-01-09', EPI), ('2027-01-10', EPI), ('2027-01-12', BIO)):
    b = [x for x in P[iso] if x[1] == 'Anki du soir + bilan']; assert len(b) == 1, iso
    b[0][1:] = ['QCM du soir + bilan', "Page QCM, %s, « Mes erreurs », 10 min au plus." % nom + ('' if iso in ('2027-01-10', '2027-01-12') else ' ' + ANKI_SOIR.split('10 min au plus. ')[1])]
# mercredi 13 : Bio à 13:30. Le soir, la Doc commence : ses 8 cours (619 min) passent après l'examen de Bio, finis le jeudi 14 à 17:40. Avant, elle
# était vue le 1er et le 2 janvier : c'est ce qui paie les tableaux et les QCM d'Anat (« faire tous les tableaux et QCM »).
# Leurs fiches sont faites (mardi 29, dans la nuit). Les QCM entrent dans la banque lot par lot : un cours qui les a le dit dans son bloc, et les examens
# blancs passent à la page QCM quand tous les cours de la matière les ont.
PAGES_FICHE.update({
 'Doc': {'1': 4, '2': 4, '3': 7, '4': 10, '5': 8, '6': 4, '7': 8, '8': 4},
 'Antro': {'1': 4, '2': 6, '3': 4, '4': 9, '5': 5, '6': 6, '7': 5, '8': 4, '9': 8, '10': 7}})
A_LA_MAIN.update({'Doc': (), 'Antro': ()})
def prets(f):
    f = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../projets-claude/projet-dentaire/qcm', f)
    return {q['tema'] for q in json.load(open(f, encoding='utf-8'))} if os.path.exists(f) else set()
QCM_PRETS.update({'Doc': prets('documentacion.json'), 'Antro': prets('antropologia.json')})
for m, nom, de in (('Doc', 'Documentación', 'de Doc'), ('Antro', 'Antropología', "d'Antro")):
    for k in R:
        if k.startswith(m) and 'page blanche' in k: R[k] = R[k].replace('puis vérifie dans le cours.', 'puis vérifie avec ta fiche.').replace('puis vérifie.', 'puis vérifie avec ta fiche.')
    if QCM_PRETS[m] >= set(PAGES_FICHE[m]):
        R[m + ' : examen blanc'] = (BLANC % nom).replace('60 questions', '30 questions') + ' ' + CORRIGE
        R[m + ' : tes erreurs'] = ERREURS % nom
        FINI[m] = {'Doc': "la Doc est finie : page QCM, « Mes erreurs » de Doc.",
                   'Antro': "tout est vu, toutes les matières ! Le reste du bloc : page QCM, « Mes erreurs » d'Antro."}[m]
# ── Mardi 29 décembre, 12:15 : l'examen d'Antro a aussi 1 à 4 questions à réponse libre (plan de trabajo). Dix examens de 4 questions sont prêts, calés sur
# les activités du cours (paléopathologies, cas éthiques, « Médicos del tiempo », dates) ; les trois premiers couvrent les dix cours. Sept sont placés, trois
# en réserve. Les pages blanches deviennent des questions ouvertes, plus un bloc de noms et de dates ; deux blocs d'erreurs deviennent des séries de QCM.
def blanc_30(n, avant=''):
    return ('Antro : examen blanc', avant + "Comme le vrai : 1 h chrono, sans notes, téléphone ailleurs. 30 min : page QCM, Antropología, examen blanc de 30 questions. Puis 30 min "
            "à la main : « Questions ouvertes », onglet Antro, l'examen %d. Puis tu corriges, 30 min : tu coches ce que tu avais écrit, le reste en rouge ; et pour chaque QCM "
            "raté, pourquoi. Tes deux notes sur ta feuille." % n)
R.update({
 'Antro : QCM 1 → 5': SERIES % ('Antropología', '1', '5', '') + " Puis « Mes erreurs », jusqu'à la dernière.",
 'Antro : QCM 6 → 10': SERIES % ('Antropología', '6', '10', '') + " Puis « Mes erreurs », jusqu'à la dernière.",
 'Antro : noms et dates': "Les six chronologies de tes fiches : cours 2, 3, 6, 7, 9 et 10. Tu caches les noms, puis les dates, et tu redis à voix haute ; les ratés en rouge sur une "
                          "feuille, puis tu les refais. Ensuite, pareil avec les cinq civilisations (cours 5) et « qui a fait quoi » (cours 8). Il te reste du temps ? "
                          "« Questions ouvertes », onglet Antro, l'examen 8.",
 'Antro : dernier tour': "Léger : « Questions ouvertes », onglet Antro, « Ce qui manquait » : tu lis la question, tu réponds de tête, tu regardes. Puis ta feuille d'erreurs. "
                         "Rien de nouveau.",
})
R["Doc : l'article"] = "IMRAD et les 9 types de publications : une page blanche de tête, puis vérifie avec tes fiches 7 et 6."
R['Doc : Vancouver + PICO'] = ("Page « Exercices corrigés », onglet Doc : 20 types d'exercices (références Vancouver, citations, PICO, types d'études, facteur d'impact, indice h…), "
                               "un cas neuf à chaque fois. Tu écris toute la réponse sur une feuille, puis tu la tapes : chaque point, chaque virgule compte. Raté ? Tu lis "
                               "les étapes et tu en refais un tout de suite. Objectif : les 20 types acquis dimanche 17 à 17:40.")
R['Doc : dernier tour'] = "Léger : ta feuille d'erreurs, puis « Exercices corrigés », onglet Doc, « Règles et exemples ». Rien de nouveau."
jour('2027-01-13', examen_aprem('2027-01-13', 'Bio', '15:30', 'Bio : génétique', 'Bio : dernier tour', D, D))
J('2027-01-14', [D] * 6 + ['Doc : Vancouver + PICO'], anki=DA)
assert not FILES['Doc']['q'], ('pas fini', FILES['Doc']['q'])
# vendredi 15 : l'Antro, ses 10 cours (98 pages)
J('2027-01-15', [N] * 8, anki=DA)
assert not FILES['Antro']['q'], ('pas fini', FILES['Antro']['q'])
J('2027-01-16', ["Doc : l'article", 'Doc : examen blanc', 'Doc : tes erreurs', 'Doc : page blanche 1 → 4', 'Doc : page blanche 5 → 8',
                 blanc_30(1, avant="À l'examen d'Antro, il y a aussi 1 à 4 questions à réponse libre : tu les travailles dès maintenant. "),
                 ouvertes('Antro', 2)], anki=DA)
J('2027-01-17', ['Doc : tes erreurs', 'Doc : examen blanc', 'Doc : tes erreurs', 'Doc : page blanche 1 → 4', 'Doc : page blanche 5 → 8',
                 'Doc : Vancouver + PICO', 'Doc : dernier tour', None], veille='08:30', anki=DA)
jour('2027-01-18', examen_matin('2027-01-18', 'Doc', [blanc_30(3), 'Antro : QCM 1 → 5', ouvertes('Antro', 4)]))
J('2027-01-19', ['Antro : tes erreurs', blanc_30(5), 'Antro : QCM 6 → 10', ouvertes('Antro', 6, 7), 'Antro : noms et dates',
                 'Antro : dernier tour', None, None], courses='soir', veille='08:30', anki=AN)
jour('2027-01-20', examen_matin('2027-01-20', 'Antro', [], dernier=True))

# Les flocons : 50 g par shake pendant deux semaines (80 g : trop lourd pour commencer), puis 80 g dès le lundi 11 janvier.
for iso in P:
    if '2026-12-28' <= iso < '2027-01-11':
        for b in P[iso]:
            if len(b) > 2: b[2] = b[2].replace("80 g de flocons d'avoine", "50 g de flocons d'avoine")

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
if len(sys.argv) > 2: json.dump(DUREES, open(sys.argv[2], 'w'), indent=1)
print(len(P), 'jours', len(js), 'octets')
