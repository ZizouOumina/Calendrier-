# -*- coding: utf-8 -*-
"""Noms des structures des planches d'anatomie et réponses acceptées.

Les noms viennent des planches (datos/dp.json, champ « noms »). Ici : les règles (paréntesis, -oidea/-oides,
hueso, posterior/dorsal…) et les synonymes écrits à la main. `structures(dp)` donne {clé: {n, a}}."""
import re, unicodedata

SUST = [('zigom', 'cigom'), (r'\b(agujero|orificio)', 'foramen'), ('abertura', 'apertura'), (r'\bcanal\b', 'conducto'), ('cisura', 'fisura'),
        ('circunvolucion', 'giro'), ('postcentral', 'poscentral'), (r'\bfibular\b', 'peroneo'), (r'\bfibula\b', 'perone'), (r'\bulnar\b', 'cubital'),
        (r'\bulna\b', 'cubito'), (r'\bpatela\b', 'rotula'), (r'\bpatelar\b', 'rotuliano'), ('omoplato', 'escapula'), ('hiodeo', 'hioideo'), ('hallux', 'dedo gordo')]
VIDE = set('el la los las de del un una unos unas y con en tejido tejidos epitelio celula celulas tipo es fibras fibra musculo musculos nervio nervios'.split())


def norm(s):
    s = ''.join(c for c in unicodedata.normalize('NFD', s.lower()) if unicodedata.category(c) != 'Mn')
    s = s.replace('conectivo', 'conjuntivo').replace('escamoso', 'plano')
    s = re.sub('columnar|prismatico', 'cilindrico', s)
    for a, b in SUST:
        s = re.sub(a, b, s)
    return [w for w in re.sub('[^a-z0-9 ]+', ' ', s).split() if w]


def sig(s):
    w = norm(s)
    k = [v for v in w if v not in VIDE] or w
    return ' '.join(sorted(re.sub('(es|s)$', '', v) if len(v) > 4 else v for v in k))


# nom → autres réponses justes
SIN = {
    # système nerveux
    'Protuberancia': ['puente', 'puente de Varolio', 'protuberancia anular'],
    'Bulbo raquídeo': ['médula oblongada', 'médula oblonga', 'bulbo'],
    'Mesencéfalo': ['cerebro medio'],
    'Acueducto del mesencéfalo (acueducto cerebral)': ['acueducto cerebral', 'acueducto de Silvio', 'acueducto del mesencéfalo', 'acueducto'],
    'Tercer ventrículo': ['III ventrículo', '3 ventrículo', '3er ventrículo'], 'Cuarto ventrículo': ['IV ventrículo', '4 ventrículo', '4to ventrículo'],
    'Piso del cuarto ventrículo': ['suelo del cuarto ventrículo', 'suelo del IV ventrículo', 'piso del IV ventrículo'],
    'Foramen interventricular': ['foramen de Monro'], 'Apertura mediana': ['foramen de Magendie', 'apertura media', 'foramen mediano'],
    'Apertura lateral': ['foramen de Luschka', 'foramen lateral'],
    'Glándula pineal': ['epífisis', 'pineal'], 'Glándula hipófisis': ['hipófisis', 'pituitaria', 'glándula pituitaria', 'glándula hipofisaria'],
    'Colículos superiores': ['tubérculo cuadrigémino superior'], 'Colículo superior': ['tubérculo cuadrigémino superior'],
    'Colículos inferiores': ['tubérculo cuadrigémino inferior'], 'Colículo inferior': ['tubérculo cuadrigémino inferior'],
    'Tienda del cerebelo': ['tentorio del cerebelo', 'tentorio', 'tienda cerebelosa', 'tentorium'], 'Hoz del cerebro': ['hoz cerebral', 'falx cerebri', 'hoz'],
    'Hoz del cerebelo': ['hoz cerebelosa', 'falx cerebelli'], 'Seno sagital superior': ['seno longitudinal superior'], 'Seno sagital inferior': ['seno longitudinal inferior'],
    'Capa perióstica (duramadre)': ['capa perióstica de la duramadre', 'hoja perióstica'], 'Capa meníngea (duramadre)': ['capa meníngea de la duramadre', 'hoja meníngea'],
    'Vellosidad aracnoidea': ['granulación aracnoidea'], 'Piamadre': ['pía madre', 'pía'], 'Duramadre': ['dura madre', 'dura'], 'Aracnoides': ['capa aracnoidea', 'membrana aracnoides'],
    'Septum pellucidum': ['septo pelúcido', 'septum pelúcido', 'tabique pelúcido', 'septo pellucidum'], 'Plexo coroideo': ['plexo coroides', 'plexos coroideos'],
    'Giro poscentral': ['giro parietal ascendente'], 'Giro precentral': ['giro frontal ascendente'],
    'Surco central': ['fisura central', 'surco de Rolando', 'fisura de Rolando'],
    'Surco cerebral lateral': ['surco lateral', 'fisura lateral', 'fisura de Silvio', 'surco de Silvio'], 'Surco parietooccipital': ['fisura parietooccipital', 'surco parieto occipital'],
    'Fisura longitudinal': ['surco longitudinal', 'fisura interhemisférica', 'fisura longitudinal del cerebro'], 'Fisura transversa': ['fisura transversal'],
    'Ínsula': ['lóbulo de la ínsula', 'lóbulo insular'], 'Cerebro': ['telencéfalo'],
    'Área somatosensitiva primaria': ['corteza somatosensitiva primaria', 'área sensitiva primaria', 'área somatosensorial primaria', 'corteza somatosensorial primaria'],
    'Área motora primaria': ['corteza motora primaria', 'corteza motora'], 'Área premotora': ['corteza premotora'], 'Área visual primaria': ['corteza visual primaria', 'corteza visual'],
    'Área auditiva primaria': ['corteza auditiva primaria', 'corteza auditiva'], 'Área gustativa primaria': ['corteza gustativa primaria', 'área gustativa'],
    'Área del campo oculofrontal': ['campo oculofrontal', 'área oculofrontal', 'campo ocular frontal'], 'Corteza prefrontal': ['área prefrontal'],
    'Área de asociación somatosensitiva': ['área de asociación sensitiva', 'corteza de asociación somatosensitiva'], 'Área integradora común': ['área de integración común'],
    'Cuerpo mamilar': ['tubérculo mamilar', 'cuerpos mamilares'], 'Tracto óptico': ['cintilla óptica'], 'Tracto olfatorio': ['cintilla olfatoria'],
    'Pirámides': ['pirámide', 'pirámide bulbar'], 'Oliva': ['oliva bulbar'], 'Decusación de las pirámides': ['decusación piramidal'],
    'Fascículo grácil': ['fascículo de Goll', 'tracto grácil'], 'Fascículo cuneiforme': ['fascículo de Burdach', 'tracto cuneiforme'],
    'Núcleo geniculado medial': ['cuerpo geniculado medial'], 'Núcleo geniculado lateral': ['cuerpo geniculado lateral'],
    'Sustancia blanca (árbol de la vida)': ['sustancia blanca', 'árbol de la vida', 'arbor vitae'], 'Folios': ['folias', 'folia', 'laminillas'],
    'Corteza (sustancia gris)': ['corteza cerebelosa', 'corteza del cerebelo', 'corteza', 'sustancia gris'],
    'Giro cingular': ['giro del cíngulo', 'cíngulo'], 'Giro parahipocampal': ['giro parahipocámpico', 'giro del hipocampo'], 'Fórnix': ['trígono'],
    'Núcleo caudado': ['caudado'], 'Globo pálido': ['pálido', 'globus pallidus'], 'Amígdala': ['cuerpo amigdalino', 'núcleo amigdalino'],
    'Conducto central': ['conducto ependimario', 'conducto del epéndimo', 'epéndimo'], 'Conducto central de la médula espinal': ['conducto central', 'conducto ependimario', 'epéndimo'],
    'Nervio oculomotor (III)': ['motor ocular común', 'oculomotor común'], 'Nervio troclear (IV)': ['patético'], 'Nervio abducens (VI)': ['motor ocular externo', 'abducente', 'abductor'],
    'Nervio vestibulococlear (VIII)': ['auditivo', 'estatoacústico', 'vestíbulo coclear'], 'Nervio accesorio (XI)': ['espinal', 'accesorio espinal'],
    'Nervio hipogloso (XII)': ['hipogloso mayor'], 'Nervio vago (X)': ['neumogástrico'], 'Nervio espinal C1': ['C1', 'nervio cervical C1', 'primer nervio cervical'],
    'Nervio espinal': ['nervio raquídeo'], 'Ganglio de la raíz posterior (dorsal)': ['ganglio espinal', 'ganglio raquídeo', 'ganglio dorsal', 'ganglio posterior', 'ganglio sensitivo'],
    'Ganglio de la raíz dorsal': ['ganglio de la raíz posterior', 'ganglio espinal', 'ganglio raquídeo', 'ganglio dorsal', 'ganglio posterior', 'ganglio sensitivo'],
    'Raíz anterior (ventral) del nervio espinal': ['raíz anterior', 'raíz ventral', 'raíz motora'], 'Raíz posterior (dorsal) del nervio espinal': ['raíz posterior', 'raíz dorsal', 'raíz sensitiva'],
    'Raíz dorsal (posterior)': ['raíz sensitiva', 'raíz dorsal del nervio espinal', 'raíz posterior del nervio espinal'],
    'Raíz ventral (anterior)': ['raíz motora', 'raíz ventral del nervio espinal', 'raíz anterior del nervio espinal'],
    'Comisura blanca anterior': ['comisura blanca', 'comisura blanca ventral'], 'Comisura blanca': ['comisura blanca anterior'],
    'Nervio cubital': ['nervio ulnar'], 'Nervio axilar': ['circunflejo'], 'Nervio peroneo común': ['ciático poplíteo externo'], 'Nervio ciático': ['isquiático'], 'Nervio femoral': ['crural'],
    'Nervio tibial': ['ciático poplíteo interno'], 'Nervio cutáneo femoral lateral': ['nervio cutáneo lateral del muslo', 'femorocutáneo lateral', 'femorocutáneo'],
    'Nervio cutáneo lateral del muslo': ['nervio cutáneo femoral lateral', 'femorocutáneo lateral', 'femorocutáneo'], 'Nervio cutáneo posterior del muslo': ['nervio cutáneo femoral posterior'],
    'Nervio occipital menor': ['occipital menor'], 'Nervio auricular mayor': ['auricular magno'], 'Nervio cervical transverso': ['cutáneo cervical transverso', 'cervical transversal'],
    'Nervio supraclavicular': ['nervios supraclaviculares'], 'Nervio torácico largo': ['torácico de Bell'], 'Nervio subcostal': ['duodécimo intercostal'],
    'Cola de caballo': ['cauda equina', 'cola del caballo'], 'Filum terminal': ['filum terminale', 'filum'], 'Cono medular': ['cono terminal'],
    'Engrosamiento cervical': ['intumescencia cervical'], 'Engrosamiento lumbar': ['intumescencia lumbar', 'engrosamiento lumbosacro', 'intumescencia lumbosacra'],
    'Ligamento dentado': ['ligamentos dentados'], 'Tronco lumbosacro': ['tronco lumbo sacro'],
    'Cuerpo celular de neurona motora somática': ['soma de la motoneurona', 'neurona motora somática', 'motoneurona somática', 'motoneurona'],
    'Cuerpo celular de neurona motora autónoma': ['neurona motora autónoma', 'motoneurona autónoma'], 'Cuerpo celular de neurona sensitiva': ['neurona sensitiva', 'soma de la neurona sensitiva'],
    'Cuerpo celular de interneurona': ['interneurona', 'soma de la interneurona'],
    # tête et cou
    'Aponeurosis epicraneana': ['aponeurosis epicraneal', 'galea aponeurótica', 'gálea'], 'Aponeurosis epicraneal': ['aponeurosis epicraneana', 'galea aponeurótica', 'gálea'],
    'Occipitofrontal (vientre frontal)': ['frontal', 'vientre frontal', 'músculo frontal'], 'Occipitofrontal (vientre occipital)': ['occipital', 'vientre occipital', 'músculo occipital'],
    'Orbicular de los ojos': ['orbicular del ojo', 'orbicular de los párpados'], 'Orbicular de la boca': ['orbicular de los labios'], 'Platisma': ['cutáneo del cuello'],
    'Mentoniano': ['mentalis', 'músculo del mentón', 'borla del mentón'], 'Depresor del ángulo de la boca': ['triangular de los labios'], 'Depresor del labio inferior': ['cuadrado del mentón'],
    'Elevador del ángulo de la boca': ['canino'], 'Corrugador superciliar': ['corrugador de la ceja', 'corrugador', 'superciliar'], 'Auricular posterior': ['auricular'],
    'Esternocleidomastoideo': ['ECM', 'ECOM', 'esterno cleido mastoideo'], 'Elevador de la escápula': ['angular de la escápula'], 'Cartílago tiroides (nuez de Adán)': ['nuez de Adán', 'nuez', 'tiroides'],
    'Cartílago tiroides': ['nuez de Adán', 'tiroides'], 'Cartílago cricoides': ['cricoides'], 'Hueso hioides': ['hioides'], 'Glándula parótida': ['parótida'], 'Glándula lagrimal': ['lagrimal'],
    'Mandíbula': ['maxilar inferior', 'hueso mandibular'], 'Maxilar inferior': ['mandíbula'], 'Maxilar': ['maxilar superior', 'hueso maxilar'], 'Maxilar superior': ['maxilar', 'hueso maxilar'],
    'Rama de la mandíbula': ['rama', 'rama mandibular', 'rama ascendente'], 'Cuerpo de la mandíbula': ['cuerpo', 'cuerpo mandibular'], 'Ángulo de la mandíbula': ['ángulo', 'ángulo mandibular'],
    'Arco cigomático': ['arco del cigomático'], 'Articulación temporomandibular (ATM)': ['temporomandibular', 'articulación témporo mandibular'],
    'Pterigoideo medial': ['pterigoideo interno'], 'Pterigoideo lateral': ['pterigoideo externo'],
    'Recto medio (medial)': ['recto interno'], 'Recto lateral': ['recto externo'], 'Oblicuo superior': ['oblicuo mayor'], 'Oblicuo inferior': ['oblicuo menor'],
    'Anillo tendinoso común': ['anillo de Zinn', 'anillo tendinoso'], 'Globo ocular': ['ojo'], 'Hiogloso': ['hipogloso'], 'Genihioideo': ['geniohioideo'], 'Estilohioideo': ['estilo hioideo'],
    'Constrictor superior': ['constrictor superior de la faringe'], 'Constrictor medio': ['constrictor medio de la faringe'], 'Constrictor inferior': ['constrictor inferior de la faringe'],
    'Apófisis estiloides del hueso temporal': ['apófisis estiloides', 'apófisis estiloidea'], 'Apófisis mastoides del hueso temporal': ['apófisis mastoides', 'mastoides', 'apófisis mastoidea'],
    'Tendón intermedio del digástrico': ['tendón del digástrico'], 'Lazo fibroso para el tendón intermedio del digástrico': ['lazo fibroso', 'lazo fibroso del digástrico'],
    'Semiespinoso de la cabeza': ['complejo mayor'], 'Longísimo de la cabeza': ['complejo menor'], 'Longísimo torácico': ['dorsal largo', 'longísimo del tórax'],
    'Longísimo del cuello': ['longísimo cervical'], 'Iliocostal cervical': ['iliocostal del cuello'], 'Ligamento nucal': ['ligamento de la nuca'],
    'Triángulo submentoniano': ['triángulo submental'], 'Triángulo carotídeo': ['triángulo carótido'], 'Triángulo supraclavicular': ['triángulo omoclavicular', 'triángulo subclavio'],
    'Porción clavicular': ['porción clavicular del esternocleidomastoideo'], 'Porción esternal': ['porción esternal del esternocleidomastoideo'],
    # tronc
    'Oblicuo externo': ['oblicuo mayor', 'oblicuo externo del abdomen'], 'Oblicuo interno': ['oblicuo menor', 'oblicuo interno del abdomen'], 'Transverso del abdomen': ['transverso', 'transverso abdominal'],
    'Recto del abdomen': ['recto abdominal', 'recto anterior del abdomen', 'recto mayor del abdomen'], 'Dorsal ancho': ['gran dorsal', 'latissimus dorsi'], 'Serrato anterior': ['serrato mayor'],
    'Tendón central': ['centro tendinoso', 'centro frénico', 'tendón central del diafragma'], 'Fascia toracolumbar': ['aponeurosis toracolumbar', 'fascia dorsolumbar', 'fascia tóracolumbar'],
    'Costillas': ['costilla'], 'Línea alba': ['línea blanca'], 'Sínfisis del pubis': ['sínfisis púbica', 'sínfisis pubiana'], 'Espina púbica': ['tubérculo púbico', 'espina del pubis'],
    'Cordón espermático': ['funículo espermático'], 'Espina ilíaca anterosuperior': ['espina ilíaca antero superior', 'EIAS'], 'Vena ácigos': ['ácigos'], 'Vena cava inferior': ['cava inferior'],
    'Redondo mayor': ['teres mayor'], 'Redondo menor': ['teres menor'], 'Romboides mayor': ['romboideo mayor'], 'Romboides menor': ['romboideo menor'],
    'Espina de la escápula': ['espina escapular', 'espina'], 'Subclavio': ['músculo subclavio'], 'Apófisis coracoides': ['coracoides'], 'Apófisis xifoides': ['xifoides', 'apéndice xifoides'],
    'Primera vértebra torácica': ['T1', 'vértebra T1', 'primera vértebra dorsal'], 'Segunda vértebra lumbar': ['L2', 'vértebra L2'], 'Tercera vértebra lumbar': ['L3', 'vértebra L3'],
    'Cuarta vértebra lumbar': ['L4', 'vértebra L4'], 'Apófisis espinosa (primera vértebra lumbar)': ['apófisis espinosa de L1', 'apófisis espinosa'],
    'Intersecciones tendinosas': ['intersección tendinosa'], 'Atlas': ['C1', 'primera vértebra cervical'],
    # membres (muscles)
    'Bíceps braquial': ['bíceps'], 'Tríceps braquial': ['tríceps'], 'Braquial': ['braquial anterior'], 'Braquiorradial': ['supinador largo', 'braquio radial'],
    'Bíceps braquial (cabeza larga)': ['cabeza larga del bíceps', 'bíceps cabeza larga', 'bíceps'], 'Bíceps braquial (cabeza corta)': ['cabeza corta del bíceps', 'bíceps cabeza corta', 'bíceps'],
    'Tríceps braquial (cabeza larga)': ['cabeza larga del tríceps', 'tríceps cabeza larga', 'tríceps'], 'Cabeza larga del tríceps braquial': ['cabeza larga del tríceps', 'tríceps braquial', 'tríceps'],
    'Tríceps braquial (cabeza lateral)': ['cabeza lateral del tríceps', 'tríceps cabeza lateral', 'tríceps'], 'Tríceps braquial (cabeza medial)': ['cabeza medial del tríceps', 'tríceps cabeza medial', 'tríceps'],
    'Tendón del pectoral menor': ['tendón del pectoral mayor', 'pectoral mayor', 'pectoral menor'], 'Tendón del dorsal ancho': ['dorsal ancho'],
    'Flexor radial del carpo': ['palmar mayor'], 'Palmar largo': ['palmar menor'], 'Flexor cubital del carpo': ['cubital anterior'], 'Extensor cubital del carpo': ['cubital posterior'],
    'Extensor radial largo del carpo': ['primer radial', 'extensor largo radial del carpo'], 'Extensor radial corto del carpo': ['segundo radial'], 'Supinador': ['supinador corto'],
    'Flexor superficial de los dedos': ['flexor común superficial de los dedos'], 'Flexor profundo de los dedos': ['flexor común profundo de los dedos'], 'Extensor de los dedos': ['extensor común de los dedos'],
    'Retináculo flexor': ['ligamento anular anterior del carpo', 'retináculo de los flexores'], 'Retináculo extensor': ['retináculo de los extensores'], 'Olécranon': ['olecranon del cúbito'],
    'Tendones del bíceps braquial': ['tendón del bíceps braquial', 'tendón del bíceps'], 'Metacarpiano': ['metacarpianos', 'hueso metacarpiano'], 'Interóseos dorsales': ['interóseos'],
    'Lumbricales': ['lumbrical'], 'Hueso pisiforme': ['pisiforme'], 'Hoja parietal': ['hoja parietal de la vaina sinovial'], 'Hoja visceral': ['hoja visceral de la vaina sinovial'],
    'Recto femoral': ['recto anterior', 'recto anterior del muslo'], 'Vasto lateral': ['vasto externo'], 'Vasto medial': ['vasto interno'], 'Vasto intermedio': ['crural'],
    'Grácil': ['recto interno', 'gracilis'], 'Aductor largo': ['aductor mediano'], 'Aductor corto': ['aductor menor'], 'Piriforme': ['piramidal', 'piramidal de la pelvis'],
    'Cuadrado femoral': ['cuadrado crural'], 'Gastrocnemio': ['gemelos', 'gastrocnemios', 'gemelo'], 'Tracto iliotibial': ['cintilla iliotibial', 'banda iliotibial'],
    'Tendón calcáneo (de Aquiles)': ['tendón de Aquiles'], 'Tendón rotuliano': ['tendón del cuádriceps', 'tendón cuadricipital'], 'Ligamento rotuliano': ['ligamento de la rótula'],
    'Cuádriceps femoral': ['cuádriceps'], 'Bíceps femoral': ['bíceps crural'], 'Triángulo femoral': ['triángulo de Scarpa'], 'Tensor de la fascia lata': ['tensor de la fascia'],
    'Extensor largo del dedo gordo': ['extensor propio del dedo gordo'], 'Tercer peroneo': ['peroneo tercero', 'peroneo anterior'], 'Cabeza del peroné': ['cabeza del perone'],
    'Tuberosidad isquiática': ['isquion', 'tuberosidad del isquion'], 'Fosa poplítea': ['hueco poplíteo'], 'Ligamento sacrotuberoso': ['ligamento sacrociático mayor'], 'Hiato aductor': ['hiato del aductor'],
    'Porción de la fascia lata': ['fascia lata'], 'Fémur': ['hueso fémur'], 'Coxal': ['hueso coxal', 'ilíaco', 'hueso ilíaco'], 'Rótula': ['patela'], 'Peroné': ['fíbula'],
    # crâne
    'Hueso propio de la nariz': ['hueso nasal', 'nasal'], 'Hueso nasal': ['nasal', 'hueso propio de la nariz'], 'Hueso lacrimal': ['hueso lagrimal', 'lagrimal', 'unguis'],
    'Hueso cigomático': ['malar', 'pómulo'], 'Hueso zigomático': ['malar', 'pómulo'], 'Cornete nasal inferior': ['concha nasal inferior', 'cornete inferior'],
    'Cornete nasal medio': ['concha nasal media', 'cornete medio'], 'Foramen magno': ['foramen magnum', 'foramen occipital'], 'Foramen lacerum': ['foramen lácero', 'foramen rasgado'],
    'Foramen (canal) óptico': ['foramen óptico', 'conducto óptico'], 'Foramen (conducto) óptico': ['foramen óptico', 'conducto óptico'], 'Conducto hipogloso': ['foramen hipogloso', 'conducto del hipogloso'],
    'Foramen zigomáticofacial': ['foramen cigomático facial'], 'Placa perpendicular del hueso etmoides': ['placa perpendicular', 'lámina perpendicular del etmoides', 'lámina perpendicular'],
    'Placa cribiforme': ['lámina cribosa', 'placa cribosa', 'lámina cribiforme'], 'Crista galli': ['apófisis crista galli'], 'Foramen olfatorio': ['forámenes olfatorios'],
    'Parte mastoidea': ['porción mastoidea'], 'Parte petrosa': ['porción petrosa', 'peñasco'], 'Escama temporal': ['escama del temporal', 'porción escamosa', 'parte escamosa'], 'Escama frontal': ['escama del frontal'],
    'Meato auditivo externo': ['conducto auditivo externo', 'meato acústico externo'], 'Meato auditivo interno': ['conducto auditivo interno', 'meato acústico interno'],
    'Fosa mandibular': ['cavidad glenoidea del temporal', 'fosa glenoidea'], 'Tubérculo articular': ['eminencia articular'], 'Línea superior de la nuca': ['línea nucal superior'],
    'Línea inferior de la nuca': ['línea nucal inferior'], 'Huesos suturales': ['huesos wormianos'], 'Dorso de la silla': ['dorso de la silla turca'], 'Fosa hipofisaria': ['fosa de la hipófisis'],
    'Hueso palatino (placa horizontal)': ['placa horizontal del hueso palatino', 'hueso palatino', 'palatino', 'lámina horizontal del palatino'],
    'Placa horizontal del hueso palatino': ['placa horizontal', 'lámina horizontal del palatino', 'hueso palatino', 'palatino'], 'Apófisis palatina': ['apófisis palatina del maxilar superior', 'apófisis palatina del maxilar'],
    'Apófisis palatina del maxilar superior': ['apófisis palatina', 'apófisis palatina del maxilar', 'paladar duro'], 'Foramen carotídeo': ['conducto carotídeo'], 'Dientes incisivos': ['incisivos'],
    'Seno esfenoidal': ['seno del esfenoides'], 'Seno frontal': ['seno del frontal'], 'Seno maxilar': ['seno del maxilar'], 'Celdillas etmoidales': ['celdas etmoidales', 'seno etmoidal', 'senos etmoidales'],
    'Alas mayores': ['ala mayor', 'ala mayor del esfenoides'], 'Alas menores': ['ala menor', 'ala menor del esfenoides'], 'Ala menor': ['ala menor del esfenoides'], 'Órbita': ['cavidad orbitaria'],
    'Fontanela anterior': ['bregma', 'fontanela bregmática'], 'Fontanela posterior': ['lambda', 'fontanela lambdoidea'], 'Fontanela anterolateral': ['fontanela esfenoidal', 'pterion'],
    'Fontanela posterolateral': ['fontanela mastoidea', 'asterion'], 'Futura sutura coronal': ['sutura coronal'], 'Futura sutura escamosa': ['sutura escamosa'], 'Futura sutura lambdoidea': ['sutura lambdoidea'],
    'Apófisis condílea': ['cóndilo mandibular', 'cóndilo de la mandíbula', 'cóndilo', 'apófisis condilar'], 'Apófisis coronoides': ['coronoides'], 'Escotadura mandibular': ['escotadura sigmoidea'],
    'Foramen mandibular': ['conducto mandibular'], 'Foramen mentoniano': ['foramen mental'], 'Apófisis alveolar': ['proceso alveolar'], 'Asta mayor': ['asta mayor del hioides'], 'Asta menor': ['asta menor del hioides'],
    'Cuerpo del hueso hioides': ['cuerpo', 'cuerpo del hioides'], 'Cuerpo del esfenoides': ['cuerpo', 'cuerpo del hueso esfenoides'],
    # colonne, thorax
    'Coxis': ['cóccix', 'hueso coxis'], 'Curva cervical': ['curvatura cervical', 'lordosis cervical'], 'Curva torácica': ['curvatura torácica', 'cifosis torácica', 'curva dorsal'],
    'Curva lumbar': ['curvatura lumbar', 'lordosis lumbar'], 'Curva sacra': ['curvatura sacra', 'cifosis sacra'], 'Foramen vertebral': ['foramen raquídeo'], 'Foramen intervertebral': ['foramen de conjunción'],
    'Apófisis odontoides': ['diente del axis', 'odontoides', 'diente'], 'Foramen transverso': ['foramen transversario'], 'Lámina': ['lámina vertebral'], 'Pedículo': ['pedículo vertebral'],
    'Cuerpo vertebral': ['cuerpo', 'cuerpo de la vértebra'], 'Nervio raquídeo': ['nervio espinal'], 'Disco intervertebral': ['disco'],
    'Carilla de la apófisis articular superior': ['carilla articular superior', 'faceta articular superior', 'apófisis articular superior'], 'Carilla para la cabeza costal': ['carilla costal', 'faceta costal', 'carilla para la costilla'],
    'Faceta articular superior': ['carilla articular superior', 'apófisis articular superior'], 'Faceta articular inferior': ['carilla articular inferior', 'apófisis articular inferior'],
    'Apófisis articular superior': ['faceta articular superior', 'carilla articular superior'], 'Apófisis articular inferior': ['faceta articular inferior', 'carilla articular inferior'],
    'Faceta para la parte articular del tubérculo costal': ['faceta para el tubérculo costal', 'faceta costal transversa', 'carilla para el tubérculo costal', 'faceta costal de la apófisis transversa'],
    'Semifaceta superior': ['hemifaceta superior', 'faceta costal superior', 'semicarilla superior'], 'Semifaceta inferior': ['hemifaceta inferior', 'faceta costal inferior', 'semicarilla inferior'],
    'Superficie articular para la apófisis odontoides': ['superficie articular para el diente', 'faceta para la odontoides', 'carilla para la odontoides', 'superficie para la apófisis odontoides'],
    'Surco para la arteria vertebral y el primer nervio raquídeo cervical': ['surco para la arteria vertebral', 'surco de la arteria vertebral'],
    'Apófisis espinosa bífida': ['apófisis espinosa'], 'Promontorio sacro anterior': ['promontorio', 'promontorio del sacro', 'promontorio sacro'], 'Promontorio del sacro': ['promontorio', 'promontorio sacro'],
    'Vértice del sacro': ['ápice del sacro'], 'Ala sacra': ['ala del sacro'], 'Conducto sacro': ['conducto del sacro'], 'Hiato sacro': ['hiato del sacro'], 'Sacro': ['hueso sacro'],
    'Cresta sacra mediana': ['cresta sacra media'], 'Asta sacra': ['asta del sacro', 'cuerno sacro'], 'Asta del coxis': ['asta coccígea', 'cuerno del coxis'], 'Superficie articular': ['superficie auricular', 'faceta auricular'],
    'Escotadura supraesternal': ['escotadura yugular'], 'Manubrio': ['manubrio del esternón'], 'Cuerpo del esternón': ['cuerpo'], 'Ángulo esternal': ['ángulo de Louis'],
    'Cartílago costal': ['cartílagos costales'], 'Cartílagos costales': ['cartílago costal'], 'Esternón': ['hueso esternón'],
    # membres (os)
    'Clavícula': ['hueso clavícula'], 'Escápula': ['hueso escápula'], 'Húmero': ['hueso húmero'], 'Cavidad glenoidea': ['fosa glenoidea', 'glenoides', 'cavidad glenoides'],
    'Borde medial (vertebral)': ['borde interno', 'borde espinal'], 'Borde lateral (axilar)': ['borde externo'], 'Escotadura de la escápula': ['escotadura escapular', 'escotadura supraescapular', 'escotadura coracoidea'],
    'Articulación acromioclavicular': ['acromioclavicular'], 'Articulación glenohumeral': ['glenohumeral', 'articulación escapulohumeral'], 'Articulación esternoclavicular': ['esternoclavicular'],
    'Tubérculo mayor': ['troquíter', 'tuberosidad mayor'], 'Tubérculo menor': ['troquín', 'tuberosidad menor'], 'Surco intertubercular': ['corredera bicipital', 'surco bicipital'],
    'Cabeza del cóndilo humeral': ['cóndilo humeral', 'cóndilo del húmero', 'capítulo', 'capitulum', 'cóndilo'], 'Epicóndilo medial': ['epitróclea'], 'Epicóndilo medial del húmero': ['epicóndilo medial', 'epitróclea'],
    'Epicóndilo lateral': ['epicóndilo'], 'Epicóndilo lateral del húmero': ['epicóndilo lateral', 'epicóndilo'], 'Tuberosidad deltoidea': ['V deltoidea', 'tuberosidad del deltoides'], 'Surco radial': ['surco del nervio radial'],
    'Cuerpo (diáfisis)': ['cuerpo', 'diáfisis'], 'Escotadura troclear': ['cavidad sigmoidea mayor'], 'Escotadura radial': ['cavidad sigmoidea menor'], 'Tuberosidad del radio': ['tuberosidad radial', 'tuberosidad bicipital'],
    'Tuberosidad del cúbito': ['tuberosidad cubital'], 'Apófisis coronoides del cúbito': ['apófisis coronoides', 'coronoides'], 'Huesos carpianos': ['carpo', 'huesos del carpo'],
    'Metacarpianos': ['huesos metacarpianos', 'metacarpo'], 'Hueso grande': ['capitado'], 'Hueso ganchoso': ['hamate'], 'Falange media': ['falangina', 'segunda falange', 'falange intermedia'],
    'Falange proximal': ['primera falange'], 'Falange distal': ['tercera falange', 'falangeta'], 'Cabeza del húmero': ['cabeza', 'cabeza humeral'], 'Cabeza del fémur': ['cabeza', 'cabeza femoral'], 'Cuello del fémur': ['cuello', 'cuello femoral'],
    'Foramen obturador': ['foramen obturado'], 'Acetábulo': ['cavidad cotiloidea', 'cótilo', 'cotilo'], 'Estrecho superior de la pelvis': ['estrecho superior'],
    'Ilion': ['hueso ilion', 'ala ilíaca'], 'Isquion': ['hueso isquion'], 'Pubis': ['hueso pubis'], 'Fosa intercondílea': ['escotadura intercondílea', 'fosa intercondilar'],
    'Eminencia intercondílea': ['espina tibial', 'eminencia intercondilar'], 'Tuberosidad tibial': ['tuberosidad de la tibia', 'tuberosidad anterior de la tibia'], 'Borde (cresta) anterior': ['cresta tibial', 'borde anterior de la tibia'],
    'Maléolo lateral': ['maléolo externo', 'maléolo peroneo'], 'Maléolo medial': ['maléolo interno', 'maléolo tibial'], 'Maléolo lateral del peroné': ['maléolo lateral', 'maléolo externo'],
    'Astrágalo': ['talus', 'hueso astrágalo'], 'Navicular': ['hueso navicular', 'escafoides', 'escafoides del tarso'], 'Hueso navicular': ['escafoides', 'escafoides del tarso'], 'Cuboides': ['hueso cuboides'], 'Calcáneo': ['hueso calcáneo'],
    'Hueso cuneiforme medial': ['primer cuneiforme', 'primera cuña', 'cuña medial'], 'Hueso cuneiforme intermedio': ['segundo cuneiforme', 'segunda cuña', 'cuña intermedia'],
    'Hueso cuneiforme lateral': ['tercer cuneiforme', 'tercera cuña', 'cuña lateral'], 'Huesos cuneiformes': ['cuñas'], 'Huesos del tarso': ['tarso', 'huesos tarsianos'], 'Metatarsianos': ['huesos metatarsianos', 'metatarso'],
    'Dedo gordo (hallux)': ['dedo gordo del pie', 'primer dedo'], 'Arco transverso': ['arco transversal'], 'Parte medial del arco longitudinal': ['arco longitudinal medial', 'arco medial'],
    'Parte lateral del arco longitudinal': ['arco longitudinal lateral', 'arco lateral'], 'Base del metatarsiano': ['base'], 'Base del metacarpiano': ['base'], 'Base de la falange': ['base', 'base de la falange proximal'],
    'Cuerpo del metacarpiano': ['cuerpo', 'diáfisis', 'diáfisis del metacarpiano'], 'Cabeza del metacarpiano': ['cabeza'],
    'Cuerpo del metatarsiano': ['cuerpo', 'diáfisis', 'diáfisis del metatarsiano'], 'Cabeza del metatarsiano': ['cabeza'],
    'Cuerpo del húmero (diáfisis)': ['cuerpo', 'cuerpo del húmero', 'diáfisis del húmero'], 'Cuerpo del fémur (diáfisis)': ['cuerpo', 'cuerpo del fémur', 'diáfisis del fémur'],
}
# le mot du dessin ne suffit pas tout seul : (planche, nom) → nom complet
NOM = {('mandib', 'Cuerpo'): 'Cuerpo de la mandíbula', ('mandib', 'Rama'): 'Rama de la mandíbula', ('mandib', 'Ángulo'): 'Ángulo de la mandíbula',
       ('hioides', 'Cuerpo'): 'Cuerpo del hueso hioides', ('esfen', 'Cuerpo'): 'Cuerpo del esfenoides', ('torax', 'Cuerpo'): 'Cuerpo del esternón',
       ('esternon', 'Cuerpo'): 'Cuerpo del esternón', ('escap-post', 'Espina'): 'Espina de la escápula', ('humero', 'Cabeza'): 'Cabeza del húmero',
       ('femur', 'Cabeza'): 'Cabeza del fémur', ('humero', 'Cuerpo (diáfisis)'): 'Cuerpo del húmero (diáfisis)', ('femur', 'Cuerpo (diáfisis)'): 'Cuerpo del fémur (diáfisis)', ('femur', 'Cuello'): 'Cuello del fémur', ('lengua', 'Hipogloso'): 'Hiogloso',
       ('cubito', 'Apófisis coronoides'): 'Apófisis coronoides del cúbito', ('codo', 'Apófisis coronoides'): 'Apófisis coronoides del cúbito',
       ('humero', 'Apófisis coronoides'): 'Apófisis coronoides del cúbito', ('antebr', 'Apófisis coronoides'): 'Apófisis coronoides del cúbito'}
# textes du dessin qui ne sont pas des structures à nommer
SAUTE = {'Hacia el plexo braquial', 'Contribución de L4 al nervio femoral'}
MED = re.compile(r'\b(asta|raíz|raicillas|columna|surco|fisura|ganglio)\b', re.I)
clave = lambda n: re.sub('[^a-z0-9]+', '_', ''.join(c for c in unicodedata.normalize('NFD', n.lower()) if unicodedata.category(c) != 'Mn')).strip('_')


def variantes(n):
    """Réponses acceptées en plus du nom, par règles."""
    v = set()
    m = re.match(r'^(.*?)\s*\(([^)]*)\)\s*(.*)$', n)
    if m:
        a, b, c = m.groups()
        v.add((a + ' ' + c).strip())                                 # sans la parenthèse
        if re.fullmatch('[IVX]+', b):
            v |= {b, 'par ' + b}                                      # nerf crânien : le numéro seul
        elif b in ('dorsal', 'ventral', 'anterior', 'posterior', 'vertebral', 'axilar', 'medial'):
            v.add((' '.join(a.split()[:-1]) + ' ' + b + ' ' + c).strip())  # « posterior (dorsal) » → dorsal
        elif b.startswith(('vientre', 'cabeza')):
            v.add('%s del %s' % (b, a))
    for x in list(v) + [n]:
        if x.startswith('Hueso '):
            v.add(x[6:])
        if x.startswith('Huesos '):
            v.add(x[7:])
        for p, q in (('oidea', 'oides'), ('oides', 'oidea')):
            if re.match('(Apófisis|Parte|Tuberosidad)', x) and p in x:
                v.add(x.replace(p, q))
    return v


def structures(dp):
    """dp = liste des planches ; renomme les points (NOM) et rend {clé: {n, a}}."""
    P, med = {}, set()
    for x in dp:
        x['pts'] = [p for p in x['pts'] if x['noms'][p[2]] not in SAUTE]
        for p in x['pts']:
            n = x['noms'][p[2]]
            n2 = NOM.get((x['id'], n), n)
            if n2 != n:
                p[2] = clave(n2)
                x['noms'][p[2]] = n2
            P.setdefault(p[2], {'n': n2, 'a': set()})
            if x['t'] == 'med':
                med.add(p[2])
    for k, e in P.items():
        n = e['n']
        a = variantes(n) | set(SIN.get(n, []))
        if k in med and MED.search(n):
            for x in list(a) + [n]:
                for p, q in (('posterior', 'dorsal'), ('dorsal', 'posterior'), ('anterior', 'ventral'), ('ventral', 'anterior')):
                    if p in x and q not in x:
                        a.add(x.replace(p, q))
            for x in list(a) + [n]:
                y = re.sub(r'\bmedi([oa])\b', r'median\1', x)
                a.add(y)
                y = x.replace('Asta gris', 'Asta').replace('Columna blanca', 'Cordón').replace('columna blanca', 'cordón')
                a.add(y)
                a.add(x.replace('Asta gris', 'Asta de la sustancia gris'))
        vu, out = {sig(n)}, []
        for x in sorted(a, key=lambda s: (len(s), s)):
            if sig(x) not in vu:
                vu.add(sig(x))
                out.append(x)
        P[k] = {'n': n, 'a': out} if out else {'n': n}
    return P


def controle(dp, P):
    """Sur une même planche, deux structures ne doivent pas accepter la même réponse."""
    pb = []
    for x in dp:
        vu = {}
        for k in {p[2] for p in x['pts']}:
            for r in [P[k]['n']] + P[k].get('a', []):
                s = sig(r)
                if s in vu and vu[s] != k:
                    pb.append('%s : « %s » vaut pour %s et %s' % (x['id'], r, P[vu[s]]['n'], P[k]['n']))
                vu.setdefault(s, k)
    noms = {sig(e['n']) for e in P.values()} | {sig(NOM[c]) for c in NOM}
    inutil = [n for n in SIN if sig(n) not in noms]
    return pb, inutil
