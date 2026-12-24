# -*- coding: utf-8 -*-
"""PROGRAMME_EXAMENS (21 déc → 20 janv) pour batcave.html. Sortie : programme.js"""
import json, datetime, sys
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
def jour(iso, g): P[iso] = sorted(g, key=lambda b: b[0])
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
 'Anat : QCM 6.1 → 8': "Page QCM, une série de 10 par tema : 6.1, 6.2, 6.3, 7, 8. Objectif 8/10 ; chaque erreur sur ta feuille, en rouge.",
 'Anat : QCM 9.1 → 10.2': "Page QCM, une série de 10 par tema : 9.1, 9.2, 10.1, 10.2. Objectif 8/10 ; chaque erreur sur ta feuille, en rouge.",
 'Anat : QCM 11 → 13.2': "Page QCM, une série de 10 par tema : 11, 12.1, 12.2, 13.1, 13.2. Objectif 8/10 ; chaque erreur sur ta feuille, en rouge.",
 'Anat : QCM 1.1 → 2.3': "Page QCM, une série de 10 par tema : 1.1, 1.2, 2.1, 2.2, 2.3. Objectif 8/10 ; chaque erreur sur ta feuille, en rouge.",
 'Anat : QCM 3.1 → 5': "Page QCM, une série de 10 par tema : 3.1, 3.2, 4, 5 ; puis une série « Erreurs ». Objectif 8/10 ; chaque erreur sur ta feuille, en rouge.",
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
def phrase(m, t, p):
    if p == 'fin': return "Reprends %s %s où tu t'es arrêté, jusqu'au bout." % (m, t)
    if p == 'suite': return "Reprends %s %s où tu t'es arrêté ; tu t'arrêtes où tu es à la fin du bloc." % (m, t)
    s = '%s : %s.' % (tema(m, t), quoi_s(m, t, FILES[m]['series']))
    return s if p == 'entier' else s[:-1] + " ; tu t'arrêtes où tu es à la fin du bloc."
DUR = [90, 90, 90, 90, 90, 75, 90, 90]
FAITS = {'auj': [], 'hier': []}   # cours d'Anat finis la veille, pour le bloc « QCM d'hier »
def bloc(n, spec):
    if spec is None: return None
    if spec == 'QCM_HIER':
        h = FAITS['hier']; assert h
        return ('B%d · Anat : QCM d\'hier (%s)' % (n, h[0] + (' → ' + h[-1] if len(h) > 1 else '')),
                "Les cours d'hier, à froid, sans relire avant : page QCM, une série de 10 par cours (%s). Objectif 8/10 ; "
                "chaque erreur sur ta feuille, en rouge, avec la bonne réponse. Un cours d'hier pas fini ? Saute-le : "
                "sa série viendra avec lui." % ', '.join(h))
    if isinstance(spec, tuple): return ('B%d · %s' % (n, spec[0]), spec[1])
    if isinstance(spec, str): return B(n, spec)
    segs, libre = remplir(spec, DUR[n - 1])
    assert segs, ('file vide', spec, n)
    FAITS['auj'] += [t for m, t, p in segs if m == 'Anat' and p in ('entier', 'fin')]
    c = ' Puis '.join(phrase(*s) for s in segs)
    if libre >= 15: c += ' Fini en avance ? ' + FINI[segs[-1][0]][0].upper() + FINI[segs[-1][0]][1:]
    return ('B%d · %s' % (n, etiquette(segs)), c + ' ' + METHODE_S)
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
jour('2026-12-26', sprint(['QCM_HIER', A, A, 'Anat : marge du sprint', 'Anat : examen blanc 6.1 → 13.2', None, 'Anat : correction',
                           'Anat : tableaux'], apres='salle'))
jour('2026-12-27', sprint(['Anat : QCM 11 → 13.2', E, E, E, E, Bi, Bi, Bi], dim=True))
jour('2026-12-28', sprint(['Anat : QCM 1.1 → 2.3', E, E, E, E, None, Bi, Bi], apres='salle'))
jour('2026-12-29', sprint(['Anat : QCM 3.1 → 5', E, E, E, E + Bi, None, Bi, Bi], apres='courses'))
jour('2026-12-30', sprint(['Anat : QCM 6.1 → 8', Bi, Bi, Bi, Bi + D, None, D, D], apres='salle'))
jour('2026-12-31', sprint(['Anat : QCM 9.1 → 10.2', D, D, D, D + N, N, N, N]))
jour('2027-01-01', sprint(['Anat : examen blanc', 'Anat : correction', N, N, N, N,
                           'Epi : page blanche 1 → 7', 'Marge : finir les cours']))
jour('2027-01-02', sprint(['Anat : tes erreurs', 'Anat : QCM 1.1 → 2.3', 'Anat : QCM 3.1 → 5', 'Epi : page blanche 8 → 14',
                           'Anat : questions écrites', None, 'Bio : page blanche 1 → 5', 'Anat : QCM 6.1 → 8'], apres='salle'))
jour('2027-01-03', sprint(['Anat : examen blanc', 'Anat : correction', 'Anat : QCM 9.1 → 10.2', 'Anat : QCM 11 → 13.2', 'Epi : page blanche 15 → 21',
                           'Anat : images', 'Bio : page blanche 6 → 9', 'Anat : tableaux'], dim=True))
jour('2027-01-04', sprint(['Anat : examen blanc', 'Anat : correction', 'Anat : tes erreurs', 'Anat : questions écrites', 'Epi : calculs',
                           None, 'Bio : page blanche 10 → 13', 'Anat : QCM 1.1 → 2.3'], apres='salle'))
jour('2027-01-05', sprint(['Anat : examen blanc complet', 'Anat : correction', 'Anat : images', 'Anat : QCM 3.1 → 5', 'Bio : génétique',
                           None, 'Epi : formules', 'Anat : tes erreurs'], apres='courses'))
jour('2027-01-06', sprint(['Anat : tes erreurs', 'Anat : 30 QCM chrono', 'Anat : images', 'Anat : questions écrites', 'Anat : tableaux',
                           'Anat : QCM 6.1 → 8', 'Anat : dernier tour', None], soir='23:00'))
for m, q in FILES.items(): assert not q['q'], ('pas fini', m, q['q'])

def matin_examen_aprem(m, fin_ex, b1):
    return [['07:30', 'Lever, prière, lumière', C['Lever, prière, lumière']], ['07:40', 'Douche + préparation'], ['08:00', 'Petit-déjeuner + Coran (1 page)'],
            ['08:30', 'Anki matinal', "Tes révisions Anki du jour, sans forcer."], ['09:15'] + list(B(1, b1)), ['10:45', 'Pause', C['Pause']],
            ['11:00', 'Préparer · Examen · ' + EXAM[m], "Sac : carte d'étudiant, pièce d'identité, 2 stylos, de l'eau. Rien de nouveau à lire."],
            ['11:30', 'Déjeuner'], ['12:00', 'Temps libre', "Tout est prêt. Calme, pas de révision."],
            ['12:45', 'Trajet · Examen · ' + EXAM[m], "Pars maintenant : arrive 20 min en avance."],
            ['13:30', 'Examen · ' + EXAM[m], "Lis tout le sujet d'abord. −1/3 par erreur : si tu peux éliminer au moins une réponse, réponds ; sinon laisse vide."],
            [fin_ex, 'Trajet retour']]
def matin_examen_830(m):
    return [['06:30', 'Lever, prière, lumière', C['Lever, prière, lumière']], ['06:40', 'Douche + préparation'], ['07:00', 'Petit-déjeuner + Coran (1 page)'],
            ['07:25', 'Préparer · Examen · ' + EXAM[m], "Sac : carte d'étudiant, pièce d'identité, 2 stylos, de l'eau. Rien de nouveau à lire."],
            ['07:50', 'Trajet · Examen · ' + EXAM[m], "Pars maintenant : arrive 20 min en avance."],
            ['08:30', 'Examen · ' + EXAM[m], "Lis tout le sujet d'abord. −1/3 par erreur : si tu peux éliminer au moins une réponse, réponds ; sinon laisse vide."],
            ['10:30', 'Trajet retour']]
def soir_std():
    a2 = []; soiree(lambda h, l, c=None: a2.append([h, l] + ([c] if c else [])), '23:30'); return a2


R['Doc : tes erreurs'] = "Ta feuille d'erreurs : refais chaque question ratée sans regarder."
AE, AB = "Les cartes dues, toutes, Epi d'abord.", "Les cartes dues, toutes, Bio d'abord."
DA, AN = "Les cartes dues, toutes, Doc et Antro d'abord.", "Les cartes dues, toutes, Antro d'abord."
def apres_830(anki):
    return [['11:00', 'Anki matinal', anki], ['11:45', 'Temps libre', "C'est fait. Souffle."],
            ['13:00', '🚶 Marche au soleil', C['🚶 Marche au soleil']], ['13:30', 'Déjeuner']]
def apres_aprem(m, fin_ex, b1, apres, b6, b7, b8):
    g = matin_examen_aprem(m, fin_ex, b1) + [[('%02d:%s' % (int(fin_ex[:2]) + (1 if fin_ex[3:] == '30' else 0), '00' if fin_ex[3:] == '30' else '30')),
                                               'Temps libre', "C'est fait. Repos, sans révision."],
                                              ['16:45', 'Collation entraînement', C['Collation entraînement']]]
    soiree_s(lambda h, l, c=None: g.append([h, l] + ([c] if c else [])), [None] * 5 + [bloc(6, b6), bloc(7, b7), bloc(8, b8)], apres, 'minuit')
    return g
# jeudi 7 : Anat à 13:30 ; le soir, l'Epi revient (page blanche)
jour('2027-01-07', apres_aprem('Anat', '15:00', 'Anat : dernier tour', None, 'Epi : page blanche 1 → 7', 'Epi : page blanche 8 → 14', 'Epi : page blanche 15 → 21'))
jour('2027-01-08', sprint(['Epi : QCM 1 → 10', 'Epi : QCM 11 → 21', 'Epi : calculs', 'Epi : page blanche 15 → 21', 'Bio : page blanche 1 → 5',
                           None, 'Epi : examen blanc', 'Epi : correction + erreurs'], apres='salle', anki=AE))
jour('2027-01-09', sprint(['Epi : examen blanc', 'Epi : correction + erreurs', 'Epi : calculs', 'Epi : page blanche 1 → 7', 'Bio : page blanche 6 → 9',
                           None, 'Epi : page blanche 8 → 14', 'Epi : tes erreurs'], apres='salle', anki=AE))
jour('2027-01-10', sprint(['Epi : examen blanc complet', 'Epi : correction', 'Epi : calculs', 'Epi : tes erreurs', 'Bio : page blanche 10 → 13',
                           'Bio : génétique', 'Epi : formules', None], dim=True, soir='22:30', anki=AE))
jour('2027-01-11', sprint([None, None, None, 'Bio : QCM 1 → 7', 'Bio : QCM 8 → 13', None, 'Bio : tes erreurs', 'Bio : génétique'],
                          apres='salle', matin=matin_examen_830('Epi') + apres_830(AB)))
jour('2027-01-12', sprint(['Bio : examen blanc', 'Bio : tes erreurs', 'Bio : génétique', 'Bio : page blanche 1 → 5', 'Bio : page blanche 6 → 9',
                           None, 'Bio : page blanche 10 → 13', None], apres='courses', soir='23:00', anki=AB))
# mercredi 13 : Bio à 13:30 ; le soir, la Doc revient (page blanche)
jour('2027-01-13', apres_aprem('Bio', '15:30', 'Bio : dernier tour', 'salle', None, 'Doc : page blanche 1 → 4', 'Doc : page blanche 5 → 8'))
jour('2027-01-14', sprint(['Doc : examen blanc', 'Doc : tes erreurs', 'Doc : Vancouver + PICO', "Doc : l'article", 'Antro 1 → 5 : page blanche',
                           'Antro 6 → 10 : page blanche', 'Doc : page blanche 1 → 4', 'Doc : page blanche 5 → 8'], anki=DA))
jour('2027-01-15', sprint(['Doc : examen blanc', 'Doc : tes erreurs', 'Antro : examen blanc', 'Antro : tes erreurs', 'Doc : Vancouver + PICO',
                           None, "Doc : l'article", 'Antro 1 → 5 : page blanche'], apres='salle', anki=DA))
jour('2027-01-16', sprint(['Doc : examen blanc', 'Doc : tes erreurs', 'Doc : page blanche 1 → 4', 'Doc : page blanche 5 → 8', 'Antro 6 → 10 : page blanche',
                           None, 'Antro : examen blanc', 'Antro : tes erreurs'], apres='salle', anki=DA))
jour('2027-01-17', sprint(['Doc : examen blanc', 'Doc : tes erreurs', 'Doc : Vancouver + PICO', "Doc : l'article", 'Doc : page blanche 1 → 4',
                           'Doc : page blanche 5 → 8', 'Doc : dernier tour', None], dim=True, soir='22:30', anki=DA))
jour('2027-01-18', sprint([None, None, None, 'Antro : examen blanc', 'Antro : tes erreurs', 'Antro 1 → 5 : page blanche', 'Antro 6 → 10 : page blanche',
                           'Antro : examen blanc'], matin=matin_examen_830('Doc') + apres_830(AN)))
jour('2027-01-19', sprint(['Antro : examen blanc', 'Antro : tes erreurs', 'Antro 1 → 5 : page blanche', 'Antro 6 → 10 : page blanche', 'Antro : tes erreurs',
                           None, 'Antro : dernier tour', None], apres='courses', soir='22:30', anki=AN))
g = matin_examen_830('Antro') + [['11:00', 'Temps libre', "Fini ! Tous les examens sont faits. Repos."], ['12:30', 'Déjeuner'], ['13:00', 'Temps libre', "Repos."]] + [x if x[1] != 'Anki du soir + bilan' else [x[0], 'Temps libre', "Repos."] for x in soir_std()]
jour('2027-01-20', g)

# contrôles
d = datetime.date(2026, 12, 21)
while d <= datetime.date(2027, 1, 20):
    iso = d.isoformat(); assert iso in P, iso
    hs = [b[0] for b in P[iso]]; assert len(hs) == len(set(hs)), (iso, hs)
    assert any(b[1] == 'Coucher' for b in P[iso]), iso
    d += datetime.timedelta(days=1)
js = json.dumps(P, ensure_ascii=False, separators=(',', ':'))
js = js.replace('<', '\\u003c')
open(sys.argv[1], 'w').write('  var PROGRAMME_EXAMENS = ' + js + ';\n')
print(len(P), 'jours', len(js), 'octets')
