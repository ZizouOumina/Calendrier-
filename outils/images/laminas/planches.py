# id | type | titre | tema/fichier | boîte en % (x0,y0,x1,y1) | CX (côté où chercher le trait)
L = '''
cran-lat|esq|Cráneo, vista lateral derecha|6.1/p05-002|0,0,100,52|.45
cran-post|esq|Cráneo, vista posterior e inferior|6.1/p06-002|5,5,100,96|.5
cran-inf|esq|Cráneo, base vista desde abajo|6.1/p07-001|0,0,100,94|.5
cran-sup|esq|Base del cráneo, vista desde arriba|6.1/p07-002|0,0,100,91|.5
esfen|esq|Hueso esfenoides, vista anterior|6.1/p08-001|0,0,100,90|.5
fontan|esq|Cráneo del recién nacido (fontanelas)|6.1/p10-002|0,0,100,91|.5
mandib|esq|Mandíbula, vista lateral derecha|6.1/p14-001|0,0,100,93|.5
senos|esq|Senos paranasales, vista lateral|6.1/p16-001|40,0,100,49|.95
hioides|esq|Hueso hioides, vista anterior|6.1/p17-001|0,51,100,71|.3
columna|esq|Columna vertebral, vista lateral|6.1/p18-001|48,0,100,93|.35
vert-sup|esq|Vértebra típica, vista superior|6.1/p22-001|2,21,53,76|.5
vert-lat|esq|Vértebras, vista posterolateral|6.1/p22-001|37,5,100,92|.6
atlas|esq|Atlas (C1), vista superior|6.1/p26-001|0,14,64,82|.5
cervical|esq|Vértebra cervical típica, vista superior|6.1/p26-001|48,5,100,76|.5
axis|esq|Axis (C2), vista superior|6.1/p27-001|0,3,61,90|.35
torac-sup|esq|Vértebra torácica, vista superior|6.1/p28-002|0,3,100,41|.5
torac-lat|esq|Vértebra torácica, vista lateral|6.1/p28-002|0,54,100,95|.5
lumbar|esq|Vértebra lumbar, vista superior|6.1/p29-001|2,61,50,97|.4
sacro-ant|esq|Sacro y coxis, vista anterior|6.1/p31-001|13,17,58,91|.75
sacro-post|esq|Sacro y coxis, vista posterior|6.1/p31-001|50,16,100,91|.5
torax|esq|Esqueleto del tórax, vista anterior|6.1/p38-001|9,8,100,90|.5
esternon|esq|Esternón, vista anterior|6.1/p41-002|55,22,95,90|.5
cint-ant|esq|Cintura escapular, vista anterior|6.2/p04-001|0,25,48,92|.3
cint-post|esq|Cintura escapular, vista posterior|6.2/p04-001|50,16,100,92|.5
escap-post|esq|Escápula, vista posterior|6.2/p07-001|0,2,100,92|.5
escap-ant|esq|Escápula, vista anterior|6.2/p07-002|24,0,100,89|.5
msup|esq|Miembro superior, vista anterior|6.2/p08-001|37,4,96,97|.3
humero|esq|Húmero, vista anterior y posterior|6.2/p09-001|0,0,100,94|.4
antebr|esq|Cúbito y radio, vista anterior y posterior|6.2/p10-001|0,0,100,96|.45
codo|esq|Codo, vista lateral|6.2/p11-001|12,3,100,40|.5
cubito|esq|Cúbito, extremo proximal|6.2/p11-001|4,50,43,97|.3
mano|esq|Mano, vista anterior y posterior|6.2/p12-001|0,0,100,95|.4
pelvis|esq|Cintura pélvica, vista anterior|6.2/p14-001|3,25,100,95|.5
coxal|esq|Hueso coxal, vista lateral|6.2/p14-002|3,14,100,97|.45
minf|esq|Miembro inferior, vista anterior|6.2/p16-001|0,0,100,100|.3
femur|esq|Fémur, vista anterior y posterior|6.2/p17-001|0,0,100,95|.45
tibia|esq|Tibia y peroné, vista anterior y posterior|6.2/p18-001|26,0,100,96|.4
pie|esq|Pie, vista superior e inferior|6.2/p19-001|18,2,100,96|.42
pie-lat|esq|Pie, vista lateral (arcos)|6.2/p20-001|8,0,100,89|.4
musc-ant|mus|Músculos de la cara y del cuello, vista anterior|7/p05-001|0,2,100,96|.5
ojo|mus|Músculos extrínsecos del ojo|7/p06-002|3,1,72,42|.5
mastic|mus|Músculos de la masticación|7/p07-002|0,0,100,100|.5
lengua|mus|Músculos de la lengua y suprahioideos|7/p08-001|2,0,100,96|.5
cuello-sup|mus|Cuello, suelo de la boca y músculos del hueso hioides|7/p10-001|1,3,100,92|.5
cuello-prof|mus|Músculos infrahioideos|7/p10-002|4,4,100,92|.5
cuello-post|mus|Cuello, vista posterior|7/p11-001|6,0,92,49|.5
triang|mus|Triángulos del cuello|7/p11-001|6,55,96,96|.5
tronco-ant|mus|Tórax y abdomen, vista anterior|7/p15-002|0,3,100,95|.5
diafr|mus|Diafragma, vista inferior|7/p16-002|10,0,100,97|.5
torax-prof|mus|Tórax, vista anterior profunda|7/p17-002|0,0,100,97|.5
espalda|mus|Espalda y hombro, vista posterior|7/p18-002|0,1,100,95|.5
hombro|mus|Hombro y brazo, vista anterior profunda|7/p19-001|0,0,100,100|.5
brazo|mus|Brazo, vista anterior y posterior|7/p27-001|0,0,100,94|.42
antebr-ant|mus|Antebrazo, músculos anteriores|7/p29-001|0,0,100,97|.2
antebr-post|mus|Antebrazo, músculos posteriores|7/p30-002|0,0,100,95|.35
mano-m|mus|Músculos de la mano, vista anterior|7/p32-002|22,3,88,48|.5
abdomen|mus|Pared abdominal, vista anterior|7/p34-001|0,0,100,95|.5
muslo-ant|mus|Muslo, vista anterior|7/p41-001|0,2,100,98|.5
muslo-prof|mus|Muslo, músculos aductores|7/p42-002|0,0,100,95|.4
gluteo|mus|Glúteos, vista posterior superficial|7/p44-001|0,0,50,45|.3
muslo-post|mus|Muslo y glúteos, vista posterior|7/p41-002|0,1,100,95|.5
pierna-ant|mus|Pierna, vista anterior y lateral|7/p47-001|0,0,100,95|.3
pierna-post|mus|Pierna, vista posterior|7/p47-002|0,2,100,93|.4
menin|ner|Meninges craneales, corte frontal|10.1/p15-004|32,1,100,42|.5
durama|ner|Extensiones de la duramadre, corte sagital|10.1/p15-004|13,51,90,97|.45
ventric|ner|Ventrículos del encéfalo|10.1/p17-004|2,4,100,94|.5
transv|ner|Encéfalo, corte transverso|10.1/p18-004|15,9,68,90|.9
lcr|ner|Circulación del LCR, corte frontal|10.1/p19-002|3,0,80,60|.45
tronco|ner|Tronco del encéfalo, corte sagital|10.1/p21-002|0,0,100,100|.5
enc-inf|ner|Encéfalo, cara inferior|10.1/p22-005|3,15,100,95|.5
bulbo|ner|Bulbo raquídeo, cara anterior|10.1/p35-002|31,2,100,92|.5
tronco-post|ner|Tronco del encéfalo, vista posterior|10.1/p35-003|20,2,100,93|.4
cerebelo|ner|Cerebelo y tronco, corte mediosagital|10.1/p25-004|0,51,65,92|.1
dienc|ner|Encéfalo, corte sagital|10.1/p27-006|31,1,100,93|.6
hipotal|ner|Hipotálamo, corte sagital|10.1/p27-005|22,8,100,92|.5
diencef|ner|Diencéfalo|10.1/p26-004|0,0,100,94|.5
lob-lat|ner|Lóbulos del cerebro, vista lateral|10.1/p29-002|13,60,94,96|.45
lob-sup|ner|Cerebro, vista superior|10.1/p29-002|40,4,100,49|.5
basales|ner|Núcleos basales, corte frontal|10.1/p30-004|22,48,94,95|.45
limbico|ner|Sistema límbico, corte sagital|10.1/p30-005|8,9,100,90|.5
areas|ner|Áreas funcionales de la corteza|10.1/p31-004|0,3,100,92|.5
pares|ner|Nervios craneales, cara inferior del encéfalo|10.1/p34-003|0,0,100,100|.5
med-raices|ner|Médula espinal y raíces, corte transversal|10.2/p08-007|3,3,100,90|.4
med-corte|ner|Médula espinal, corte transversal|10.2/p11-007|33,0,100,100|.3
med-3d|ner|Médula espinal, vista anterolateral|10.2/p12-005|0,0,100,94|.45
nervios|ner|Nervios espinales y plexos, vista posterior|10.2/p10-007|3,0,100,95|.4
med-men|ner|Meninges espinales|10.2/p14-007|8,1,94,93|.4
plx-cerv|ner|Plexo cervical|10.2/p17-007|33,6,100,92|.55
plx-braq|ner|Plexo braquial|10.2/p18-007|28,2,100,73|.5
plx-lumb|ner|Plexo lumbar|10.2/p20-007|40,1,90,86|.5
plx-sacro|ner|Plexo sacro|10.2/p21-007|41,3,100,92|.35
'''
P = [dict(zip(('id', 't', 'ti', 'src', 'box', 'cx'), l.split('|'))) for l in L.strip().split('\n')]
