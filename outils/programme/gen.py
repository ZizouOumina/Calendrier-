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
 'Antro': {'1':(5,28),'2':(10,44),'3':(6,None),'4':(21,None),'5':(9,None),'6':(10,None),'7':(8,None),'8':(6,None),'9':(11,None),'10':(12,None)}}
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
 'Anat : 30 QCM chrono': "Examen blanc : 30 QCM d'Anat mélangés (1.1 → 15), 45 min chrono, −1/3 par erreur, sans notes. Puis la correction : chaque erreur devient une ligne sur ta feuille d'erreurs.",
 'Anat : images + question écrite': "Images : cráneo de frente, mandíbula, músculos de la cabeza, corte de médula, histología. Cache les noms, dis-les, vérifie. Puis 1 question écrite de physio en 10 min sans notes, et compare avec la réponse modèle.",
 'Anat : tes erreurs': "Ta feuille d'erreurs : refais chaque question ratée sans regarder. Puis 2 séries de 10 QCM sur les temas où tu as le plus d'erreurs.",
 'Anat : examen blanc complet': "Conditions d'examen : QCM mélangés et questions écrites, 90 min chrono, sans notes, téléphone ailleurs.",
 'Anat : correction': "Corrige l'examen blanc : pour chaque erreur, pourquoi, et relis le passage du cours. Tout va sur ta feuille d'erreurs.",
 'Anat : images': "Toutes les images : cache les noms, dis-les, vérifie. Insiste sur celles que tu rates.",
 'Anat : questions écrites': "Les 4 questions écrites, 10 min chacune, sans notes. Puis compare avec les réponses modèles.",
 'Anat : dernier tour': "Léger : ta feuille d'erreurs et les images. Rien de nouveau, pas de chrono.",
 'Anat : finir ce qui reste': "Finis tout ce qui reste d'Anat de la semaine. Si tout est fait : séries de 10 QCM sur 10.1 → 15.",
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
T21_B5 = "D'abord finis le 4 : 2 séries de 10 QCM, puis ses cartes (paquet filtré tag:tema-4). Puis le 14 (15 diapos) et le 15 (26 diapos) : les diapos, puis une série de 10 QCM pour chacun. Stop à 22:15 : leurs cartes et ce qui reste passent à l'Anki de demain soir."
T21_REPARER = "Les tableaux 5 à 10 de « Mes tableaux d'Anat » (15 min) : chaque ligne en jaune, redis-la en une phrase. Puis le 3.2 : 2 séries de 10 QCM. Puis le 3.1 : 2 séries. Objectif 8/10 par série ; note les scores sur ta feuille."
T21_PAPIER = "Plus d'écran, mais tu révises encore, sur papier : redessine les tableaux 1 à 4 (les tissus), puis la page blanche du 4, du 14 et du 15. Lumière douce."
T21_COUCHER = "Minuit. Lever à 07:30 demain quand même : c'est l'heure du lever qui cale ton sommeil."
ANKI_22 = "Tes révisions Anki du jour. Puis redessine de tête les 3 tableaux des tissus (5 min) et vérifie. Puis 10 QCM d'Anat sur les temas d'hier (page QCM, une série) : note le score sur ta feuille."
# Lundi 21 (aujourd'hui)
g = []
for h, l, *c in [('08:30','Douche + préparation'),('09:00','Petit-déjeuner + Coran (1 page)'),('09:20','Anki · réglages',C['Anki · réglages']),
    ('09:40',)+B(1,'Consolidation 1.1 → 3.2'),('11:10','Pause',C['Pause']),('11:25',)+B(2,'QCM 1.1 → 3.2'),('13:00','Déjeuner'),
    ('13:30','🚶 Marche au soleil',C['🚶 Marche au soleil']),('14:00','Rendez-vous',C['Rendez-vous']),('15:30','Temps libre'),
    ('17:00','Collation',T21_COLLATION),('17:30','B3 · Anat 3.1 + 3.2 : les tableaux',T21_B3),
    ('18:00',)+B(4,'Anat 4'),('19:15','Dîner','Isha, puis dîner. '+C['Dîner']),('20:00','Anki du soir + bilan',C['Anki du soir + bilan']),
    ('20:30','B5 · Anat 4 (fin) + 14 + 15',T21_B5),('22:15','Collation du soir',C['Collation du soir']),('22:30','B5 · Anat 1.1 → 3.2 : réparer',T21_REPARER),
    ('23:30','Écran off',T21_PAPIER),('23:50','Brossage de dents'),('23:59','Coucher',T21_COUCHER)]:
    g.append([h, l] + list(c))
jour('2026-12-21', g)

S = lambda *x: [B(i + 1, s) for i, s in enumerate(x)]
jour('2026-12-22', standard('courses', S('Epi 1', 'Anat 5', 'Epi 2', 'Bio 1') + [b5('Anat 6.1')], anki=ANKI_22))
jour('2026-12-23', standard('salle', S('Anat 6.2 → 6.3', 'Anat 6.3 (fin)', 'Epi 3', 'Bio 2 (début)') + [b5()]))
jour('2026-12-24', standard('marche', S('Anat 7 (début)', 'Anat 7 (fin)', 'Epi 4', 'Bio 2 (fin)') + [b5()]))
jour('2026-12-25', standard('marche', S('Anat 8', 'Anat 9.1 (début)', 'Epi 5', 'Bio 3') + [b5()]))
jour('2026-12-26', standard('salle', S('Anat 9.1 (fin) → 9.2', 'Anat 9.2 (fin)', 'Epi 6', 'Bio 4') + [b5()]))
jour('2026-12-27', standard('marche', S('Anat 10.1 (début)', 'Anat 10.1 (fin) → 10.2', 'Epi 7 → 8', 'Bio 5') + [b5()], dim=True))
jour('2026-12-28', standard('salle', S('Anat 11', 'Anat 12.1 (début)', 'Epi 9', 'Bio 6') + [b5()]))
jour('2026-12-29', standard('courses', S('Anat 12.1 (fin) → 12.2', 'Anat 12.2 (fin)', 'Epi 10', 'Bio 7') + [b5()]))
jour('2026-12-30', standard('salle', S('Anat 13.1 (début)', 'Anat 13.1 (fin) → 13.2', 'Epi 11', 'Bio 8') + [b5()]))
jour('2026-12-31', standard('libre', S('Anat : finir ce qui reste', 'Anat : tes erreurs', 'Epi 12', 'Bio 9')))
REV = ['Anat : 30 QCM chrono', 'Anat : images + question écrite']
# vendredi 1er : tout une heure plus tard, pas de B5 (marche à 18:00)
g = standard('aucun', S(*REV, 'Epi 13', 'Bio 10'), anki=ANKI_SEUL, decal=1)
g = [b for b in g if b[0] < '20:00' and b[1] not in ('Temps libre',)]
g += [['17:45', 'Collation entraînement', C['Collation entraînement']]] if not any(b[1] == 'Collation entraînement' for b in g) else []
g += [['18:00', '🚶 Marche 30 min', C['🚶 Marche 30 min']], ['18:30'] + list(B(5, 'Anat : tes erreurs'))]
a2 = []; soiree(lambda h, l, c=None: a2.append([h, l] + ([c] if c else [])), '23:30'); g += a2
jour('2027-01-01', g)
jour('2027-01-02', standard('salle', S(*REV, 'Epi 14', 'Bio 11') + [b5('Anat : tes erreurs')], anki=ANKI_SEUL))
jour('2027-01-03', standard('marche', S(*REV, 'Epi 15', 'Bio 12') + [b5('Anat : tes erreurs')], dim=True, anki=ANKI_SEUL))
jour('2027-01-04', standard('salle', S(*REV, 'Epi 16', 'Bio 13') + [b5()], anki=ANKI_SEUL, fin=FIN_REV))
jour('2027-01-05', standard('courses', S(*REV, 'Epi 17', 'Epi 19') + [b5('Anat : tes erreurs')], anki=ANKI_SEUL))
jour('2027-01-06', standard('marche', S('Anat : examen blanc complet', 'Anat : correction', 'Anat : images', 'Anat : questions écrites') + [b5('Anat : tes erreurs')], soir='23:00', anki=ANKI_SEUL))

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

# jeudi 7 : Anat 13:30
g = matin_examen_aprem('Anat', '15:00', 'Anat : dernier tour') + [['15:30', 'Temps libre', "C'est fait. Repos jusqu'au B5."],
    ['16:45', 'Collation entraînement', C['Collation entraînement']], ['17:00', 'Temps libre', "Repos jusqu'au B5."], ['18:30'] + list(B(5, 'Epi : page blanche 1 → 10'))] + soir_std()
g = [b for b in g if not (b[1] == 'Anki du soir + bilan')] + [['20:45', 'Anki du soir + bilan', "Seulement les cartes dues, 20 min max. Puis ta feuille : demain, Epi."]]
jour('2027-01-07', g)
FINA = FIN_APRES
jour('2027-01-08', standard('salle', S('Epi 20', 'Epi 21', 'Epi : finir 20 → 21', 'Epi : QCM 1 → 10') + [b5('Epi : QCM 11 → 21')], anki="Tes révisions Anki du jour, Epi d'abord.", fin=FINA))
jour('2027-01-09', standard('salle', S('Epi : examen blanc', 'Epi : correction + erreurs', 'Epi : calculs', 'Bio : QCM') + [b5('Epi : tes erreurs')], anki="Tes révisions Anki du jour, Epi d'abord.", fin=FINA))
jour('2027-01-10', standard('marche', S('Epi : examen blanc complet', 'Epi : correction', 'Epi : calculs', 'Epi : tes erreurs') + [b5('Epi : formules')], dim=True, soir='22:30', anki="Tes révisions Anki du jour, Epi d'abord.", fin=FINA))
g = matin_examen_830('Epi') + [['11:00', 'Anki matinal', "Tes révisions Anki du jour, Bio d'abord."], ['11:45', 'Temps libre', "C'est fait. Souffle."], ['12:30', 'Déjeuner'],
    ['13:00', '🚶 Marche au soleil', C['🚶 Marche au soleil']], ['13:30'] + list(B(3, 'Bio : QCM 1 → 7')), ['15:00', 'Pause', C['Pause']], ['15:15'] + list(B(4, 'Bio : QCM 8 → 13')),
    ['16:45', 'Collation entraînement', C['Collation entraînement']], ['17:00', '💪 Salle', C['💪 Salle']], ['18:30'] + list(B(5, 'Bio : tes erreurs'))] + soir_std()
jour('2027-01-11', g)
jour('2027-01-12', standard('courses', S('Bio : examen blanc', 'Bio : tes erreurs', 'Bio : génétique', 'Bio : images') + [b5('Bio : dernier tour')], anki="Tes révisions Anki du jour, Bio d'abord.", fin=FINA))
g = matin_examen_aprem('Bio', '15:30', 'Bio : dernier tour') + [['16:00', 'Temps libre', "C'est fait. Souffle."], ['16:45', 'Collation entraînement', C['Collation entraînement']],
    ['17:00', '💪 Salle', C['💪 Salle']], ['18:30'] + list(B(5, "Doc 1 (si t'es frais)"))] + soir_std()
g = [b for b in g if b[1] != 'Anki du soir + bilan'] + [['20:45', 'Anki du soir + bilan', "Importe les cartes de Doc et d'Antro (« Mettre à jour »), suspends les detalle (tag:detalle -is:suspended). Puis les cartes dues."]]
jour('2027-01-13', g)
DA = "Tes révisions Anki du jour, Doc et Antro d'abord."
jour('2027-01-14', standard('marche', S('Doc 2', 'Doc 3', 'Antro 1', 'Antro 2') + [('B5 · Finir le jour', "Prière du soir d'abord si pas encore faite. Finis ce qui reste de la journée ; Doc 1 si pas encore fait.")], anki=DA, fin=FINA))
jour('2027-01-15', standard('salle', S('Doc 4 (début)', 'Doc 4 (fin) → 5', 'Doc 5 (fin)', 'Antro 3') + [b5()], anki=DA, fin=FINA))
jour('2027-01-16', standard('salle', S('Doc 6 → 7', 'Doc 7 (fin)', 'Doc 8', 'Antro 4') + [b5()], anki=DA, fin=FINA))
jour('2027-01-17', standard('marche', S('Doc : examen blanc', 'Doc : Vancouver + PICO', "Doc : l'article", 'Antro 5') + [b5('Doc : tes erreurs')], dim=True, soir='22:30', anki=DA, fin=FINA))
g = matin_examen_830('Doc') + [['11:00'] + list(B(2, 'Antro 6')), ['12:30', 'Déjeuner'], ['13:00', '🚶 Marche au soleil', C['🚶 Marche au soleil']],
    ['13:30'] + list(B(3, 'Antro 7 → 8')), ['15:00', 'Pause', C['Pause']], ['15:15'] + list(B(4, 'Antro 9')), ['16:45', 'Collation entraînement', C['Collation entraînement']],
    ['17:00', '🚶 Marche 30 min', C['🚶 Marche 30 min']], ['17:30', 'Temps libre', "Libre jusqu'au B5."], ['18:30'] + list(B(5, 'Antro 10'))] + soir_std()
jour('2027-01-18', g)
jour('2027-01-19', standard('courses', S('Antro : examen blanc', 'Antro : tes erreurs', 'Antro 1 → 5 : page blanche', 'Antro 6 → 10 : page blanche') + [b5('Antro : dernier tour')], soir='22:30', anki="Tes révisions Anki du jour, Antro d'abord.", fin=FINA))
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
