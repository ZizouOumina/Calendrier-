/* Preguntas abiertas de Biología celular y genética: 12 exámenes de 4 preguntas (1,25 puntos cada una, 5 en total).
   Una pregunta = {t: tema, e: enunciado, s: apartados}. Un apartado = {q, r: [ideas que puntúan]} o {q, c: columnas, l: filas}.
   **negrita** = la palabra que hace falta · una casilla que empieza por «=» ya viene dada (no puntúa).
   La primera pregunta de cada examen es un problema de genética. Todo sale de las fiches/revision/biologia-celular/tema-<n>.md.
   Exámenes 11 y 12: las 6 prácticas (P1 a P6), según los criterios del plan de trabajo; hechas sin su cuaderno, así que manda el cuaderno. */
(window.BANCO=window.BANCO||{}).bio={nom:'Bio',titre:'Biología celular y genética',fichier:'Fiches Bio',
tema:{1:['Introducción a la biología celular',2],2:['Membrana plasmática',9],3:['Citoesqueleto',19],4:['Síntesis y degradación de proteínas',24],5:['Sistema de endomembranas',28],6:['Mitocondria',34],7:['El núcleo interfásico',37],8:['Mitosis',43],9:['Meiosis',48],10:['Genética humana, aspectos generales',54],11:['Herencia mendeliana',60],12:['Transmisión de caracteres',65],13:['Polimorfismos genéticos',70],14:['Técnicas de análisis',77],
 P1:['Microscopio, micropipetas y diluciones'],P2:['Tinción y observación de células'],P3:['Mitosis en la raíz de cebolla'],P4:['Extracción y cuantificación de ADN'],P5:['PCR y electroforesis'],P6:['Genética humana: STR y parentesco']},
ex:[
[ /* ——— examen 1 ——— */
{t:11,e:'En los ratones, el pelaje oscuro domina sobre el claro. Se cruza un macho oscuro heterocigoto con una hembra clara y nacen 60 crías.',s:[
 {q:'Elige las letras y escribe el genotipo de los dos progenitores, con sus gametos.',r:['**A** = oscuro (dominante) · **a** = claro (recesivo)','Macho oscuro: **Aa** → gametos **A** y **a**','Hembra clara: **aa** → solo gametos **a**']},
 {q:'Completa el cuadro de Punnett.',c:['Gameto a (hembra)'],l:[['Gameto A (macho)','**Aa**'],['Gameto a (macho)','**aa**']]},
 {q:'¿Qué genotipos y fenotipos salen, y en qué proporción?',r:['Genotipos: **1 Aa : 1 aa**','Fenotipos: **50 % oscuros y 50 % claros**']},
 {q:'¿Cuántas crías de cada color se esperan?',r:['60 × 1/2 = **30 oscuras y 30 claras**']},
 {q:'Otro macho oscuro, con la misma hembra, da 60 crías, todas oscuras. ¿Qué genotipo tiene y cómo se llama este cruce?',r:['Es **AA**, homocigoto: todas las crías son Aa','Es el **retrocruzamiento** (cruce prueba), con un homocigoto **recesivo**']}]},
{t:3,e:'Los tres filamentos del citoesqueleto.',s:[
 {q:'Completa la tabla.',c:['Microtúbulos','Microfilamentos','Intermedios'],l:[['Proteína','**tubulina**','**actina**','varias: **queratina**, desmina, vimentina…'],['Diámetro','**25 nm**','**7 nm**','**≈10 nm**'],['Dinamismo','**inestabilidad dinámica**','recambio continuo, **más rápido**','los **más estables**'],['Función','orgánulos, **transporte**, división','**forma y movimiento**','**resistencia mecánica**']]},
 {q:'En la división celular, ¿cuál forma el huso mitótico y cuál el anillo contráctil?',r:['El huso: los **microtúbulos**','El anillo contráctil: la **actina** (con miosina)']},
 {q:'¿Qué hacen las proteínas motoras y hacia dónde va cada una?',r:['Se unen a un filamento, gastan **ATP** y se desplazan por él con su cargamento','**Dineína**: hacia el extremo **menos** (−)','**Quinesina**: hacia el extremo **más** (+)']},
 {q:'¿Qué es la lámina nuclear y qué le pasa en la mitosis?',r:['**Filamentos intermedios** que revisten el núcleo por dentro y le dan forma','Se **fosforila** y se desorganiza: así se **rompe la envoltura nuclear**']}]},
{t:8,e:'Práctica: al microscopio, un corte teñido de la punta de una raíz de cebolla, con células en todas las fases del ciclo.',s:[
 {q:'La mayoría de las células está en interfase. ¿Por qué?',r:['Es la fase **más larga**: el **95 %** del ciclo']},
 {q:'Ordena las fases de la cariocinesis y di qué hacen los cromosomas en cada una.',c:['Fase','Los cromosomas'],l:[['1.ª','**profase**','se **condensan**: 2 cromátidas unidas por el centrómero'],['2.ª','**prometafase**','se unen al **huso** por los cinetocoros'],['3.ª','**metafase**','están en el **ecuador**, con la máxima condensación'],['4.ª','**anafase**','las **cromátidas hermanas** se separan hacia los polos'],['5.ª','**telofase**','se **descondensan**, en dos núcleos nuevos']]},
 {q:'¿En qué fase se hace el cariograma y con qué se bloquea la célula?',r:['En **metafase**: es cuando están más condensados','Con **colchicina**']},
 {q:'Las células de la cebolla son 2n = 16. Completa la cuenta.',c:['Cromosomas','Cromátidas en total'],l:[['En G1','=16','**16**'],['En metafase','**16**','**32**'],['Cada célula hija','**16**','**16**']]}]},
{t:4,e:'Los ribosomas, la fábrica de proteínas.',s:[
 {q:'Completa con los coeficientes de sedimentación.',c:['Ribosoma','Grande','Pequeña'],l:[['Eucariotas','**80S**','**60S**','**40S**'],['Procariotas y mitocondrias','**70S**','**50S**','**30S**']]},
 {q:'¿De qué están hechos? ¿Tienen membrana?',r:['De **ARNr** (60 %) y **proteínas** (40 %)','**No** tienen membrana']},
 {q:'Cita los 3 tipos y qué sintetiza cada uno.',r:['**Libres**: proteínas para el citosol, el núcleo, las mitocondrias y los peroxisomas','**Unidos al RER**: proteínas de membrana, de las endomembranas y de secreción','**Polirribosomas**: varios (de 5 a 20) que traducen a la vez el mismo ARNm']},
 {q:'¿Cómo se forman en una célula eucariota? Da los 3 pasos, con el lugar.',r:['Síntesis por separado: el ARNr en el **nucléolo**, las proteínas en el **citoplasma**','Cada subunidad se ensambla en el **nucléolo**','Las 2 subunidades salen por los poros y se unen en el **citoplasma**']}]}
],
[ /* ——— examen 2 ——— */
{t:13,e:'Un hombre del grupo A y una mujer del grupo B tienen un hijo del grupo 0.',s:[
 {q:'Escribe el genotipo de los tres. ¿Cómo lo sabes?',r:['El hijo: **ii**, el único genotipo del grupo 0','El padre **IA i** y la madre **IB i**: cada uno le ha dado un alelo i']},
 {q:'Completa el cuadro de Punnett con el genotipo y el grupo.',c:['Gameto IB','Gameto i'],l:[['Gameto IA','IA IB: grupo **AB**','IA i: grupo **A**'],['Gameto i','IB i: grupo **B**','ii: grupo **0**']]},
 {q:'¿Qué probabilidad tiene el próximo hijo de ser AB?',r:['**25 %** (1 de 4)','El hijo anterior no cambia nada: cada nacimiento es **independiente**']},
 {q:'¿Qué relación hay entre los alelos IA, IB e i?',r:['IA e IB son **codominantes**: en el grupo AB se expresan los dos','Los dos **dominan sobre i**, que es recesivo']},
 {q:'¿Puede el hijo dar sangre a su padre? ¿Y recibirla de él? Justifícalo.',r:['Dar, **sí**: sus eritrocitos no llevan **ni A ni B**','Recibir, **no**: su suero tiene **anti-A**, que aglutina los eritrocitos del padre']}]},
{t:2,e:'Cómo cruzan la membrana las moléculas pequeñas.',s:[
 {q:'Completa la tabla.',c:['Transporte pasivo','Transporte activo'],l:[['Energía','**no gasta**','**gasta energía**'],['Sentido','**a favor** de gradiente','**en contra** de gradiente'],['Tipos','difusión **simple** y **facilitada**','**primario** y **secundario**']]},
 {q:'¿Por dónde cruza cada una?',c:['Cómo cruza'],l:[['O₂ y CO₂','por la bicapa: **difusión simple**'],['Agua (sobre todo)','por las **acuaporinas**'],['Iones','por proteínas **canal**'],['Glucosa','con una proteína **transportadora** (carrier)']]},
 {q:'Explica la bomba Na⁺-K⁺.',r:['Transporte activo **primario**: usa la hidrólisis del **ATP**','Saca **3 Na⁺** y mete **2 K⁺**, contra gradiente']},
 {q:'¿De dónde saca la energía el transporte activo secundario? Pon un ejemplo.',r:['Del **gradiente electroquímico** de un ion','Ejemplo: el simporte **Na⁺-glucosa** o el antiporte Na⁺-H⁺']},
 {q:'¿Y las macromoléculas? Nombra las 3 vías.',r:['En **vesículas**, con gasto de energía','**Exocitosis**, **endocitosis** y **transcitosis**']}]},
{t:6,e:'La mitocondria, la central de energía de la célula.',s:[
 {q:'Nombra sus partes, de fuera a dentro.',r:['**Membrana externa** → espacio **intermembranoso**','→ **membrana interna**, con **crestas** → **matriz**']},
 {q:'¿Qué ocurre en la matriz y qué en las crestas?',r:['Matriz: ciclo de **Krebs** y **β-oxidación** de los ácidos grasos, para obtener electrones','Crestas: **cadena de transporte de electrones** y fosforilación oxidativa, que da el **ATP**']},
 {q:'Explica paso a paso cómo se fabrica el ATP en las crestas.',r:['Los **electrones** de los nutrientes recorren la cadena hasta el **O₂**, que pasa a H₂O','La cadena bombea **H⁺** al espacio intermembranoso: se forma un **gradiente**','Ese gradiente impulsa la **ATP sintasa**: ADP + Pi → ATP']},
 {q:'¿Por qué importa que la membrana interna sea casi impermeable?',r:['Porque permite el **gradiente de protones**','La externa, en cambio, es muy permeable: tiene **porinas**']},
 {q:'¿Quién codifica las proteínas de la mitocondria y dónde se hacen?',r:['Casi todas, el **ADN nuclear**: se hacen en los ribosomas del **citoplasma**','Solo el **1 %**, el ADN **mitocondrial**, en los ribosomas de la mitocondria']}]},
{t:9,e:'Mitosis y meiosis, comparadas.',s:[
 {q:'Completa la tabla.',c:['Mitosis','Meiosis'],l:[['Divisiones tras duplicar el ADN','**1**','**2**'],['Células hijas','**2 diploides**','**4 haploides**'],['Información genética','**idéntica** a la madre','con **recombinación**'],['Cromosomas','**independientes**','en **bivalentes**'],['Para qué','**crecimiento** y renovación de los tejidos','formar los **gametos**']]},
 {q:'¿Con qué 2 mecanismos da variabilidad la meiosis?',r:['La **recombinación** (crossing-over) entre homólogos, en la profase I','El **reparto al azar** de los homólogos, en la 1.ª división']},
 {q:'Sigue el número de cromosomas (N) y el contenido de ADN (C).',c:['Mitosis','Meiosis'],l:[['Al principio','=2N 2C','=2N 2C'],['Tras replicar el ADN','**2N 4C**','**2N 4C**'],['Tras la 1.ª división','**2N 2C**','**N 2C**'],['Tras la 2.ª división','=—','**N C**']]},
 {q:'¿Qué se separa en la anafase I y qué en la anafase II?',r:['Anafase I: los cromosomas **homólogos**, cada uno con sus 2 cromátidas','Anafase II: las **cromátidas hermanas**']}]}
],
[ /* ——— examen 3 ——— */
{t:12,e:'Una pareja sana tiene un hijo albino. El albinismo depende de un gen autosómico.',s:[
 {q:'¿Es dominante o recesivo? ¿Por qué?',r:['**Recesivo**','Los **padres están sanos**: llevan el alelo sin expresarlo']},
 {q:'Escribe los genotipos y haz el cruce.',r:['Padres: **Aa × Aa**, portadores sanos · hijo albino: **aa**','Descendencia: **1 AA : 2 Aa : 1 aa**']},
 {q:'¿Qué probabilidad tiene el próximo hijo de ser albino? ¿Y de ser portador sano?',r:['Albino (aa): **25 %**','Portador sano (Aa): **50 %**']},
 {q:'Distingue el riesgo de incidencia y el de recurrencia. ¿Cuánto valen aquí?',r:['Incidencia: la probabilidad de que enferme el **primer hijo**','Recurrencia: la de que enfermen también **los siguientes**','Los dos valen **25 %**: cada nacimiento es independiente']},
 {q:'El hijo albino tendrá hijos con una mujer sana que no es portadora. ¿Cómo serán?',r:['aa × AA → **todos Aa**','Todos **portadores sanos**, ninguno albino']},
 {q:'¿Por qué hay más casos en las parejas consanguíneas?',r:['Los dos pueden llevar el **mismo gen recesivo** de la familia','Es más probable un hijo **homocigoto** (aa)']}]},
{t:5,e:'El viaje de una proteína de secreción, desde su síntesis hasta su salida.',s:[
 {q:'Ordena el recorrido.',r:['**Ribosoma** libre → **RER** → vesículas de transición','→ Golgi: cara **cis** → intermedio → cara **trans**','→ vesícula secretora → **exocitosis**']},
 {q:'¿Qué la envía al RER? Explica los pasos.',r:['Su **péptido señal**, hidrofóbico','La **PRS** se une a él y al ribosoma: la síntesis hace una **pausa**','La PRS se une a su **receptor** del RE','El ribosoma queda en un **translocador** y la proteína pasa al **lumen**']},
 {q:'¿En qué se diferencia una proteína transmembrana?',r:['Tiene además un **péptido de anclaje** hidrofóbico','Se detiene en la bicapa y queda **anclada**: no se libera al lumen']},
 {q:'¿Qué le hacen el RER y el Golgi?',r:['RER: la **glicosila** (le une un oligosacárido) y puede almacenarla','Golgi: termina su **maduración** y la **distribuye** a su destino']},
 {q:'Compara la secreción constitutiva y la regulada.',r:['Constitutiva: **continua**, sin señal, en todas las células eucariotas','Regulada: solo **tras una señal**, en células especializadas; por ejemplo, la **insulina**']}]},
{t:7,e:'En un núcleo de 5-8 µm caben unos 2 metros de ADN.',s:[
 {q:'¿Para qué se compacta el ADN?',r:['Para **caber** en el núcleo','y mantener intactas sus **funciones genéticas**']},
 {q:'Completa los niveles de compactación.',c:['Primer nivel','Segundo nivel'],l:[['Estructura','**nucleosoma**','**fibra de cromatina**'],['Diámetro','**10-11 nm**','**30 nm**'],['Histonas','octámero de **H2A, H2B, H3 y H4**','**H1**']]},
 {q:'Compara eucromatina y heterocromatina.',c:['Eucromatina','Heterocromatina'],l:[['Aspecto','**dispersa**, grisácea','**condensada**, manchas oscuras'],['Sus genes','**se transcriben**','**silentes**']]},
 {q:'¿Qué 2 tipos de heterocromatina hay?',r:['**Constitutiva**: siempre condensada, nunca se transcribe','**Facultativa**: se transcribe según el tipo celular y el desarrollo']},
 {q:'Cromatina y cromosoma, ¿qué relación hay?',r:['Son **dos estados de lo mismo**','Difusa en la **interfase**, muy condensada en la **mitosis**']}]},
{t:14,e:'La PCR, la técnica para copiar ADN.',s:[
 {q:'¿Qué es?',r:['La **reacción en cadena de la polimerasa**','**Amplifica** un segmento de ADN elegido con los cebadores']},
 {q:'Cita los componentes de la mezcla.',r:['El **ADN** molde','Los **cebadores** (primers): marcan el inicio','Los **dNTP**: los nucleótidos de las cadenas nuevas','La **ADN polimerasa termostable** (Taq): copia y resiste el calor','El **tampón** y el agua']},
 {q:'Completa un ciclo.',c:['Nombre','Temperatura','Qué ocurre'],l:[['1.er paso','**desnaturalización**','**94-95 ºC**','se **separan** las 2 hebras'],['2.º paso','**alineamiento**','**55-65 ºC**','los **cebadores** hibridan'],['3.er paso','**polimerización**','**72 ºC**','se **alargan** las cadenas nuevas']]},
 {q:'Se parte de 1 molécula. ¿Cuántas copias hay tras 5 ciclos? ¿Y tras n?',r:['2⁵ = **32**','**2ⁿ**: la amplificación es **exponencial**']},
 {q:'¿Qué añaden la RT-PCR y la qPCR?',r:['RT-PCR: parte del **ARNm**, lo pasa a ADNc y estudia la **expresión génica**','qPCR: mide la cantidad de ADN **en tiempo real**, por **fluorescencia**']}]}
],
[ /* ——— examen 4 ——— */
{t:13,e:'Prueba de paternidad con un VNTR (número de repeticiones de cada alelo). Madre: 4-9. Hijo: 6-9. Presunto padre 1: 6-12. Presunto padre 2: 5-9.',s:[
 {q:'¿Qué alelo del hijo viene de la madre y cuál del padre?',r:['De la madre, el **9**: ella no tiene el 6','Del padre, el **6**']},
 {q:'¿Quién puede ser el padre? Justifícalo.',r:['El **presunto padre 1**: tiene el alelo 6','El 2 queda **excluido**: no lo tiene']},
 {q:'¿Qué hijos pueden tener la madre y el padre 1?',r:['**4-6, 4-12, 6-9 y 9-12**','Cada combinación, con un **25 %**']},
 {q:'En el gel, ¿qué banda queda más abajo, la del 4 o la del 12? ¿Por qué?',r:['La del **4**: menos repeticiones, fragmento **más corto**','Pesa menos y **corre más**']},
 {q:'Explica qué son un VNTR, un STR y un SNP.',r:['VNTR (**minisatélite**): repeticiones en tándem en número variable','STR (**microsatélite**): repeticiones en tándem cortas','SNP: el cambio de **un solo nucleótido**']},
 {q:'Entre dos personas, ¿qué cambia en un VNTR? ¿A quién no distingue un perfil genético?',r:['El **número de repeticiones**, no la secuencia','A los **gemelos monocigóticos**']}]},
{t:1,e:'Procariotas, eucariotas y formas acelulares.',s:[
 {q:'Completa la tabla.',c:['Procariota','Eucariota'],l:[['Tamaño','**1-10 µm**','**10-100 µm**'],['ADN','uno, **circular**, en el **nucleoide**','varios, **lineales**, en el **núcleo**'],['Ribosomas','**70S**','**80S**'],['Orgánulos membranosos','**no**','**sí**'],['División','**bipartición**','**mitosis**']]},
 {q:'¿Qué 3 cosas tienen en común?',r:['**Membrana celular**, **citoplasma** y **ADN**']},
 {q:'¿Por qué un virus no es un ser vivo?',r:['No tiene **estructura celular** ni **metabolismo propio**','Solo se multiplica **dentro de una célula** huésped']},
 {q:'¿Qué es un prión? Pon un ejemplo de enfermedad.',r:['Una **proteína mal plegada** que transmite la enfermedad','**Creutzfeldt-Jakob**, kuru o vacas locas']},
 {q:'Una célula tiene Golgi, lisosomas, ribosomas y centriolos. ¿De qué ser vivo es?',r:['Es eucariota: tiene **orgánulos membranosos**','Es **animal**: los **centriolos** faltan en la mayoría de las plantas']}]},
{t:9,e:'La formación de los gametos en el hombre y en la mujer.',s:[
 {q:'Completa la tabla.',c:['Espermatogénesis','Ovogénesis'],l:[['Lugar','el **testículo** (túbulos seminíferos)','el **ovario**'],['Inicio','en la **pubertad**','**antes de nacer**'],['Ritmo','**continua**, toda la vida','**1 vez al mes**, con pausas'],['Gametos por célula de partida','**4**','**1**']]},
 {q:'¿Dónde se para la meiosis del ovocito, las 2 veces, y hasta cuándo?',r:['Ovocito primario: en el **diploteno** de la profase I, hasta la **pubertad**','Ovocito secundario: en la **metafase II**, hasta la **fecundación**']},
 {q:'Sigue la ploidía en la espermatogénesis.',r:['Espermatogonia y espermatocito primario: **2n**','Espermatocito secundario, espermátida y espermatozoide: **n**']},
 {q:'¿Qué es la espermiogénesis? Cita 2 cambios.',r:['La **maduración** de la espermátida en espermatozoide, **sin división**','Un cambio: el Golgi forma el **acrosoma**','Otro: la cromatina se condensa con **protamina**, o un centriolo forma el **flagelo**']},
 {q:'¿Qué célula se ovula y cuándo?',r:['El **ovocito secundario**','El día **14** del ciclo, con el pico hormonal']}]},
{t:10,e:'Cómo se demostró que el material genético es el ADN.',s:[
 {q:'Completa el experimento de Griffith (1928): la bacteria S es patógena; la R, inofensiva.',c:['El ratón'],l:[['S viva','**muere**'],['R viva','**vive**'],['S muerta por calor','**vive**'],['S muerta + R viva','**muere**']]},
 {q:'¿Qué concluyó?',r:['Una sustancia de la S muerta **transforma** la R en patógena']},
 {q:'¿Qué hicieron Avery, MacLeod y McCarty (1944) y qué demostraron?',r:['Trataron el extracto de S con **enzimas** que destruyen cada tipo de molécula','Solo con la **ADNasa** deja de transformar','El principio transformante es el **ADN**']},
 {q:'¿Qué aportaron Beadle y Tatum (1941)? ¿Y Watson y Crick (1953)?',r:['Beadle y Tatum: la hipótesis **«un gen-una enzima»**','Watson y Crick (con Wilkins y Franklin): la **doble hélice**']},
 {q:'¿Qué sugería el emparejamiento de las bases en la doble hélice?',r:['Un mecanismo de **copia** del ADN']}]}
],
[ /* ——— examen 5 ——— */
{t:11,e:'En una planta, el heterocigoto entre flor roja (R) y flor amarilla (A) da flor naranja. La posición axial (T) domina sobre la terminal (t). Se cruzan dos plantas naranjas y axiales, heterocigotas para los dos caracteres, y se obtienen 160 plantas.',s:[
 {q:'¿Qué herencia sigue cada carácter?',r:['El color: **intermedia**, el heterocigoto tiene un fenotipo intermedio','La posición: **dominante**']},
 {q:'Escribe el cruce y los gametos.',r:['**RA Tt × RA Tt**','Gametos de cada planta: **RT, Rt, AT y At**']},
 {q:'Completa las proporciones.',c:['Axial','Terminal'],l:[['Roja','**3/16**','**1/16**'],['Naranja','**6/16**','**2/16**'],['Amarilla','**3/16**','**1/16**']]},
 {q:'¿Cuántas plantas naranjas y axiales se esperan? ¿Y rojas y terminales?',r:['Naranjas y axiales: 160 × 6/16 = **60**','Rojas y terminales: 160 × 1/16 = **10**']},
 {q:'¿En qué ley de Mendel se basa? Explícala.',r:['La **3.ª**: la **transmisión independiente**','Al formarse los gametos, los alelos de un carácter se reparten **sin depender** de los del otro']}]},
{t:2,e:'Las células epiteliales están unidas entre sí y a la matriz.',s:[
 {q:'Completa la tabla.',c:['Filamento','Qué une'],l:[['Unión estrecha','=—','célula-célula: **impide el paso** entre ellas'],['Unión adherente','**actina**','**célula-célula**'],['Desmosoma','**intermedios**','**célula-célula**'],['Hemidesmosoma','**intermedios**','**célula-matriz**'],['Unión gap','=—','célula-célula: deja pasar **iones y moléculas pequeñas**']]},
 {q:'Ordénalas de apical a basal.',r:['**Estrecha** → **adherente** → **desmosoma** → **gap** → **hemidesmosoma**']},
 {q:'¿De qué está hecho el canal de una unión gap?',r:['De 2 **conexones** en continuidad, uno de cada célula','Cada conexón tiene **6 unidades**']},
 {q:'¿Qué moléculas de adhesión usan?',r:['Uniones adherentes y desmosomas: **cadherinas**, que dependen del **Ca²⁺**','Hemidesmosomas y adhesiones focales: **integrinas**']},
 {q:'¿Qué son las microvellosidades y para qué sirven?',r:['Prolongaciones de la cara **apical**, sostenidas por **actina**','Más superficie sin más volumen: más **absorción**']}]},
{t:4,e:'La célula degrada sus proteínas por dos vías.',s:[
 {q:'Completa la tabla.',c:['Proteasoma','Lisosoma (autofagia)'],l:[['Qué proteínas','**dañadas** o de **vida corta**','de **vida larga**'],['Dónde','en el **citosol**','en los **lisosomas**'],['Un ejemplo','las mal plegadas del RER, o las **ciclinas**','las de **membrana**, a reciclar']]},
 {q:'¿Cómo se marca una proteína para el proteasoma?',r:['Con una cadena de **ubiquitina**, unida de forma covalente','La ponen 3 enzimas, **E1 → E2 → E3**, y se gasta **ATP**']},
 {q:'Explica los 3 tipos de autofagia.',r:['**Microautofagia**: el lisosoma engulle por **invaginación** de su membrana','**Mediada por chaperonas**: la llevan hasta un **receptor** del lisosoma','**Macroautofagia**: la envuelve un **autofagosoma**, que se fusiona con el lisosoma']},
 {q:'¿Qué tiene que ver el proteasoma con el ciclo celular?',r:['Allí se degradan las **ciclinas**','Sin ciclina, el **MPF** se inactiva y la célula vuelve a la **interfase**']}]},
{t:8,e:'El ciclo celular y su control.',s:[
 {q:'¿Qué ocurre en cada etapa de la interfase?',c:['Qué ocurre'],l:[['G1','**crecimiento** y duplicación de los orgánulos'],['S','**replicación del ADN**'],['G2','preparación de la división; se duplican los **centriolos**']]},
 {q:'En la fase S, ¿se duplica el número de cromosomas?',r:['**No**: se duplica el **contenido de ADN**','Cada cromosoma pasa a tener **2 cromátidas hermanas**']},
 {q:'¿Qué comprueba cada punto de control?',c:['Qué comprueba'],l:[['G1 (restricción)','tamaño, ambiente favorable y **ADN intacto**'],['G2 → M','ADN **todo replicado** y sin daños'],['M (metafase)','cromosomas **alineados y unidos al huso**']]},
 {q:'¿Qué complejo hace avanzar el ciclo? ¿Qué cambia en cada parte?',r:['El complejo **ciclina-CDC**','La **cantidad** de ciclina sube y baja','La CDC es constante: cambia su **actividad**']},
 {q:'¿Qué hace una célula sin la señal adecuada en G1? ¿Y una célula tumoral?',r:['Pasa a **G0**: no se divide y puede diferenciarse','La tumoral tiene los **checkpoints inactivados** por mutaciones y evita la muerte celular']}]}
],
[ /* ——— examen 6 ——— */
{t:12,e:'La hemofilia es recesiva y ligada al X. Una mujer portadora tiene hijos con un hombre sano. (XH = alelo normal, Xh = hemofilia)',s:[
 {q:'Completa el cuadro con el genotipo y el fenotipo.',c:['Gameto XH','Gameto Y'],l:[['Gameto XH','XH XH: mujer **sana**','XH Y: hombre **sano**'],['Gameto Xh','XH Xh: mujer **portadora**','Xh Y: hombre **hemofílico**']]},
 {q:'¿Qué probabilidad hay de que un hijo cualquiera sea hemofílico? ¿Y si ya se sabe que es varón?',r:['Un hijo cualquiera: **25 %**','Un varón: **50 %**']},
 {q:'¿Pueden tener una hija hemofílica? ¿Por qué?',r:['**No**: todas reciben el **XH del padre**','La mitad de las hijas son **portadoras**']},
 {q:'Un hombre hemofílico tiene hijos con una mujer sana no portadora. ¿Cómo son?',r:['Todas las hijas, **portadoras** sanas','Todos los hijos, **sanos**: del padre reciben el **Y**']},
 {q:'¿Por qué la padecen más los hombres?',r:['Tienen un solo X (**hemicigosis**): les basta un alelo','La mujer necesita los dos alelos: **homocigosis**']},
 {q:'¿Cómo la reconoces en un árbol?',r:['Casi solo hay enfermos **varones**, hijos de madres **portadoras**','**Nunca** pasa de **varón a varón**']}]},
{t:5,e:'Lisosomas y peroxisomas, dos vesículas parecidas.',s:[
 {q:'Completa la tabla.',c:['Lisosoma','Peroxisoma'],l:[['Origen','el **Golgi**','la membrana sale por gemación del **RE**'],['Enzimas','**hidrolasas ácidas** (pH ~5)','**oxidativas**: oxidasa y catalasa'],['Función','**digestión celular**','lípidos y **detoxificación**']]},
 {q:'¿Qué hace la catalasa y por qué es necesaria?',r:['Pasa el **H₂O₂** a agua y O₂','El H₂O₂ que genera la oxidasa es **tóxico**']},
 {q:'Compara heterofagia y autofagia.',c:['Heterofagia','Autofagia'],l:[['Qué digiere','sustancias **exógenas**','moléculas y orgánulos **propios**'],['Qué se forma','**fagolisosoma**','**autofagolisosoma**']]},
 {q:'Un fagocito ingiere una bacteria. Da los pasos.',r:['La bacteria queda en un **fagosoma**','Se une a un **lisosoma**: fagolisosoma, donde se digiere','Los restos salen por **exocitosis**']},
 {q:'¿Por qué es tan importante la membrana del lisosoma?',r:['Separa las hidrolasas: si se abriese, la célula **se destruiría**','Mantiene el pH ácido con **bombas de H⁺**']}]},
{t:6,e:'El origen y la herencia de las mitocondrias.',s:[
 {q:'Explica la teoría endosimbiótica.',r:['Eran **procariotas aeróbicos** de vida libre','Entraron en una célula eucariota **anaeróbica**','Vivieron en **simbiosis** y pasaron a ser parte de la célula']},
 {q:'Da 3 datos de la mitocondria que la apoyan.',r:['Tiene ADN propio, **circular**','Sus ribosomas son **70S**, como los de las bacterias','Tiene **doble membrana**, o se divide por **fisión**']},
 {q:'Enfermedad del ADN mitocondrial: ¿cómo son los hijos de un padre enfermo y una madre sana? ¿Y al revés?',r:['Padre enfermo: **ninguno** afectado','Madre enferma: **todos** afectados','Porque se hereda **solo por vía materna**']},
 {q:'¿Qué falla en estas enfermedades y qué órganos sufren más?',r:['La **fosforilación oxidativa**: falta energía','Los que más gastan: el **sistema nervioso** y el **músculo**']},
 {q:'¿A quién le debemos más ADN, al padre o a la madre?',r:['A la **madre**: el nuclear viene de los dos, el **mitocondrial** solo de ella']}]},
{t:14,e:'Elegir la técnica según la alteración genética.',s:[
 {q:'Completa la tabla.',c:['Cromosómica','Génica'],l:[['Tamaño','**grande**','**pequeña** o puntual'],['Qué cambia','el **número** o la **estructura**','un **nucleótido**, dentro de un gen'],['Cómo se detecta','**cariotipo** y **FISH**','**PCR**, RT-PCR y **secuenciación**']]},
 {q:'¿Qué es la FISH?',r:['**Hibridación fluorescente in situ**','Una **sonda** de ADN con un **fluoróforo** se une a su secuencia **complementaria**']},
 {q:'Da los pasos.',r:['Cromosomas en un **portaobjetos** y sonda **marcada**','**Desnaturalizar** el ADN e **hibridar** la sonda','Mirar en un **microscopio de fluorescencia**']},
 {q:'Se sospecha un síndrome de Down en un recién nacido. ¿Qué técnica usas y qué se ve?',r:['El **cariotipo** o la **FISH**','**Tres cromosomas 21**: una aneuploidía']},
 {q:'¿Para qué se usa la FISH en odontología?',r:['Para estudiar la **microbiota oral**','cuando las bacterias son difíciles de **cultivar** o hay poco material']}]}
],
[ /* ——— examen 7 ——— */
{t:13,e:'El codón AAG codifica lisina. Se estudian cuatro mutaciones de ese codón.',s:[
 {q:'¿De qué tipo es cada mutación?',c:['Codifica','Tipo de mutación'],l:[['AAA','=lisina','**silenciosa**'],['UAG','=STOP','**nonsense** (sin sentido)'],['AGG','=arginina, básica como la lisina','**missense conservadora**'],['ACG','=treonina, polar','**missense no conservadora**']]},
 {q:'¿Qué le pasa a la proteína con UAG?',r:['Aparece un **codón de parada prematuro**','La proteína queda **incompleta**']},
 {q:'¿Por qué existen mutaciones silenciosas?',r:['El código genético es **redundante**: varios codones dan el mismo aminoácido']},
 {q:'Se pierde un nucleótido al principio del gen. ¿Qué ocurre? ¿Y si se pierden los tres de un codón?',r:['Uno: cambia el **marco de lectura** (**frameshift**) en todos los codones siguientes','Tres: el marco no cambia, pero **falta un aminoácido**']},
 {q:'¿Qué mutación pasa a los hijos, la germinal o la somática? ¿Por qué?',r:['La **germinal**: está en un **gameto**','La somática, **nunca**: solo la tienen las células que descienden de la mutada']},
 {q:'Pon un ejemplo de enfermedad por missense.',r:['La **anemia falciforme**: una base cambiada, **Glu → Val**']}]},
{t:3,e:'Cilios y flagelos, microtúbulos en movimiento.',s:[
 {q:'Nombra sus 3 partes. ¿Cómo están los microtúbulos en la primera y en la última?',r:['**Cuerpo basal**: 9 **tripletes**, como el centriolo','**Zona de transición**','**Axonema**: 9 **dobletes** + 2 centrales']},
 {q:'¿Qué 3 elementos mantienen la estructura del axonema?',r:['La **vaina central**','Los **puentes** entre dobletes vecinos','Las **fibras radiales**']},
 {q:'Compara cilios y flagelos.',c:['Cilio','Flagelo'],l:[['Diámetro','=0,25 µm','**0,25 µm**'],['Longitud','**5-10 µm**','**50 µm o más**']]},
 {q:'¿Qué proteína motora llevan los dobletes y cómo se mueve el axonema?',r:['La **dineína**, en los brazos externo e interno','El axonema se mueve por **flexión**']},
 {q:'¿Qué célula humana tiene flagelo y de qué centriolo sale?',r:['El **espermatozoide**','Del centriolo **distal**']}]},
{t:10,e:'Del gen a la proteína en una célula eucariota.',s:[
 {q:'Completa la tabla.',c:['Qué se hace','Con qué','Dónde'],l:[['Replicación','ADN → **ADN**','**ADN polimerasa**','**núcleo**'],['Transcripción','ADN → **ARN**','**ARN polimerasa**','**núcleo**'],['Traducción','ARN → **proteína**','**ribosoma**','**citoplasma**']]},
 {q:'Nombra las 3 partes de un gen humano.',r:['Las **secuencias reguladoras**','El **promotor**: donde se reconoce el inicio de la transcripción','La **unidad de transcripción**: el molde del ARN']},
 {q:'¿Qué pasa con los exones y los intrones?',r:['Los dos se **transcriben**','Los **intrones se eliminan** (splicing) y quedan los **exones**']},
 {q:'¿Qué otras 2 modificaciones recibe el ARNm antes de salir del núcleo?',r:['La **caperuza** (cap) en 5′','La cola **poli-A**']},
 {q:'¿Qué son el genoma, el transcriptoma y el proteoma?',r:['Genoma: **todo el ADN**','Transcriptoma: los genes que **se expresan** en un momento dado','Proteoma: las **proteínas** que se sintetizan']}]},
{t:1,e:'De qué está hecha la materia viva.',s:[
 {q:'Completa la tabla de las biomoléculas orgánicas.',c:['Unidades','Una función'],l:[['Glúcidos','**monosacáridos**','**energía** a corto plazo, reserva o estructura'],['Lípidos','**ácidos grasos** y otros','formar las **membranas**, o energía a largo plazo'],['Proteínas','**aminoácidos**','**enzimas**, estructura, transporte o defensa'],['Ácidos nucleicos','**nucleótidos**','la **información genética**']]},
 {q:'¿Qué enlace une los aminoácidos? ¿Y los nucleótidos?',r:['Los aminoácidos: el **peptídico**','Los nucleótidos: el **fosfodiéster**']},
 {q:'Clasifica los bioelementos, con ejemplos.',r:['Primarios (~96 %): **C, H, O, N, P, S**','Secundarios (<4 %): **Na⁺, K⁺, Mg²⁺, Ca²⁺, Cl⁻**','Oligoelementos (<0,1 %): **Fe, Cu, Zn, F, I**']},
 {q:'Cita 2 funciones del agua y 2 de las sales minerales.',r:['Agua: **transporta** sustancias y ayuda a mantener la **temperatura**','Sales: forman **esqueletos** y regulan el **pH** o la presión **osmótica**']},
 {q:'¿Cuáles son los 3 postulados de la teoría celular?',r:['Todos los organismos están hechos de **células**','La célula es la **unidad básica** de la vida','Toda célula viene de **otra célula** (Virchow)']}]}
],
[ /* ——— examen 8 ——— */
{t:11,e:'Se cruzan cobayas negras con cobayas blancas, de razas puras. Toda la F1 es negra. Cruzada entre sí, da una F2 de 45 negras y 15 blancas.',s:[
 {q:'¿Qué color domina? ¿Cómo lo sabes?',r:['El **negro**: toda la **F1** es negra','El blanco es **recesivo**: desaparece en la F1 y reaparece en la F2']},
 {q:'Escribe los genotipos de los padres y de la F1. ¿Qué ley se cumple?',r:['Padres: **NN × nn** · F1: todas **Nn**','La **1.ª ley**: la F1 es **uniforme**']},
 {q:'Haz el cuadro de la F2.',c:['Gameto N','Gameto n'],l:[['Gameto N','**NN**','**Nn**'],['Gameto n','**Nn**','**nn**']]},
 {q:'¿Qué proporción de fenotipos sale? ¿Qué ley la explica?',r:['45 : 15 = **3 : 1**','La **2.ª ley**: la **segregación** de los alelos al formarse los gametos']},
 {q:'De las 45 negras, ¿cuántas se espera que sean homocigotas y cuántas heterocigotas?',r:['Homocigotas (NN), 1 de cada 3: **15**','Heterocigotas (Nn), 2 de cada 3: **30**']},
 {q:'¿Cómo averiguas si una negra concreta es homocigota?',r:['Con un **retrocruzamiento**: la cruzas con una **blanca (nn)**','Todas las crías negras → **NN**; mitad blancas → **Nn**']}]},
{t:2,e:'Cómo se comunican las células.',s:[
 {q:'Completa los 4 tipos de señalización.',c:['Distancia','Cómo es'],l:[['Endocrina','**larga**','**hormonas** que viajan por la sangre'],['Paracrina','**corta**','actúa sobre las células **próximas**'],['Autocrina','la **misma célula**','o células del **mismo tipo**'],['Neuronal','**larga**, por un camino dirigido','**neurotransmisores**']]},
 {q:'¿Dónde está el receptor según el ligando?',r:['Ligando pequeño e **hidrófobo** (hormonas esteroideas): receptor **intracelular**','Ligando que no cruza la membrana: receptor de **superficie**']},
 {q:'Cita los 3 tipos de receptores de superficie.',r:['Ligado a un **canal iónico**','Ligado a una **enzima**','Ligado a una **proteína G**']},
 {q:'Ordena los 5 pasos de la cascada.',r:['**Captación** de la señal → **activación del receptor**','→ **transducción** al interior','→ activación de las **proteínas efectoras** → **respuesta**']},
 {q:'La acetilcolina frena el corazón y contrae el músculo esquelético. ¿Qué demuestra?',r:['Una **misma señal** da **respuestas distintas** según la célula']}]},
{t:7,e:'El núcleo: sus puertas y sus cromosomas.',s:[
 {q:'¿De qué consta la envoltura nuclear?',r:['2 **membranas**: la externa es continua con el **RER**','El **espacio perinuclear**','La **lámina nuclear** y los **complejos de poro**']},
 {q:'¿Cómo se cruza el poro?',c:['Transporte','Con qué'],l:[['Moléculas pequeñas','**difusión pasiva**','el **canal** acuoso'],['Proteínas y ARN','**selectivo**','una **señal** y un receptor (carioferina)']]},
 {q:'¿Qué necesita una proteína para entrar en el núcleo? ¿Qué sale de él?',r:['La **SLN**, su señal de localización nuclear','Salen los **ARN** y las **subunidades ribosomales**']},
 {q:'Nombra las partes de un cromosoma metafásico.',r:['2 **cromátidas** hermanas unidas por el **centrómero**','Brazo **p** (corto) y brazo **q** (largo)','Los **telómeros**, en los extremos']},
 {q:'¿Qué es un cariotipo y qué detecta? Describe el de una mujer.',r:['El **conjunto de cromosomas** de un individuo','Detecta **mutaciones cromosómicas**, como la trisomía 21','Mujer: **22 pares** de autosomas + **XX**']}]},
{t:9,e:'La profase I, la fase más larga de la meiosis.',s:[
 {q:'Ordena sus 5 etapas y di qué pasa en cada una.',c:['Etapa','Qué ocurre'],l:[['1.ª','**leptoteno**','los cromosomas se unen a la envoltura por los **telómeros**'],['2.ª','**zigoteno**','**sinapsis**: se aparean los homólogos'],['3.ª','**paquiteno**','**crossing-over**'],['4.ª','**diploteno**','empiezan a separarse, unidos por los **quiasmas**'],['5.ª','**diacinesis**','muy condensados: se ven las 4 partes de las **tétradas**']]},
 {q:'¿Entre qué cromátidas se hace el crossing-over y para qué sirve?',r:['Entre cromátidas **no hermanas** de cromosomas **homólogos**','Cada gameto lleva una combinación distinta: **variabilidad**']},
 {q:'¿Qué es el complejo sinaptonémico?',r:['Una estructura **proteica** en escalera que facilita la **sinapsis**']},
 {q:'¿En qué etapa se paran los ovocitos humanos y hasta cuándo?',r:['En el **diploteno**','Desde el 7.º mes embrionario hasta la **pubertad**']},
 {q:'Una célula 2n = 46 hace la meiosis. Completa.',c:['Cromosomas por célula','Cromátidas por cromosoma'],l:[['Tras la meiosis I','**23**','**2**'],['Tras la meiosis II','**23**','**1**']]}]}
],
[ /* ——— examen 9 ——— */
{t:12,e:'La osteogénesis imperfecta es autosómica dominante. Una mujer enferma, hija de padre enfermo y madre sana, tiene hijos con un hombre sano.',s:[
 {q:'¿Qué genotipo tiene la mujer? ¿Cómo lo sabes?',r:['**Aa**','Su madre sana (aa) solo pudo darle el **alelo a**']},
 {q:'Haz el cruce. ¿Qué probabilidad hay de un hijo enfermo?',r:['**Aa × aa** → 1 Aa : 1 aa','**50 %**']},
 {q:'Ya tienen un hijo enfermo. ¿Qué riesgo tiene el siguiente?',r:['El mismo, **50 %**: es el riesgo de **recurrencia**','Cada nacimiento es **independiente**']},
 {q:'Uno de sus hijos está sano. ¿Puede transmitir la enfermedad?',r:['**No**: es **aa**']},
 {q:'¿Cómo reconoces esta herencia en un árbol? Da 3 criterios.',r:['Aparece en **todas las generaciones**','Cada afectado tiene **un progenitor afectado**','Afecta **igual a hombres y mujeres**']},
 {q:'¿Qué dato del árbol descarta que esté ligada al X?',r:['Que un **padre** la pase a un **hijo varón**: de él recibe el **Y**, no el X']}]},
{t:5,e:'El aparato de Golgi y sus vesículas.',s:[
 {q:'Compara sus dos caras.',c:['Cis','Trans'],l:[['Otro nombre','de **formación**','de **maduración**'],['Mira hacia','el **RE**','la **membrana plasmática**'],['Vesículas','**recibe** las del RE','de ella **salen** las de secreción']]},
 {q:'¿A qué 3 destinos envía las proteínas?',r:['La **membrana plasmática**','El **exterior**, por exocitosis','Los **lisosomas**']},
 {q:'¿Qué trayecto hace cada vesícula revestida?',c:['Trayecto'],l:[['Clatrina','**endocitosis**, y del trans-Golgi a los endosomas'],['COP-II','del **RE al Golgi**'],['COP-I','entre cisternas y **de vuelta al RE**']]},
 {q:'¿Cómo encuentra la vesícula su membrana de destino?',r:['**Rab**: la primera aproximación','**SNARE**: el par v-SNARE / t-SNARE da la especificidad y la **fusión**','Antes tiene que **perder la cubierta**']},
 {q:'¿Sobre qué se desplazan las vesículas?',r:['Sobre el **citoesqueleto**: los **microtúbulos**']}]},
{t:8,e:'De la anafase a las dos células hijas.',s:[
 {q:'¿Qué 2 mecanismos separan los cromosomas en la anafase?',r:['Los microtúbulos **cinetocóricos se acortan**: llevan los cromosomas a los polos','Los microtúbulos **polares se alargan**: alejan los polos']},
 {q:'Compara el huso mitótico y el anillo contráctil.',c:['Huso mitótico','Anillo contráctil'],l:[['De qué está hecho','**microtúbulos**','**actina y miosina**'],['Qué hace','lleva los **cromosomas** a los polos','divide el **citoplasma**']]},
 {q:'Ordena la citocinesis.',r:['Aparece el **surco de división**, ya en la **anafase**','El **anillo contráctil** se cierra','Queda el **cuerpo medio**, que se estrecha hasta romperse']},
 {q:'¿Qué ocurre en la telofase?',r:['Se reconstruye la **envoltura nuclear** y reaparece el **nucléolo**','Los cromosomas se **descondensan** y se deshace el huso']},
 {q:'¿Cómo se reparten los orgánulos?',r:['El RE, el Golgi y la envoltura nuclear se **vesiculizan**','El resto se reparte **equitativamente**']}]},
{t:14,e:'Leer, silenciar y cortar genes.',s:[
 {q:'¿Para qué sirven los microarrays de expresión y en qué se basan?',r:['Para ver qué genes **se expresan** de forma diferente, por ejemplo en sanos y enfermos','En la **hibridación** con miles de sondas: la **fluorescencia** indica el nivel']},
 {q:'Explica el ARN de interferencia en 4 pasos.',r:['Se introduce ARN de **doble cadena**, homólogo al ARNm','**Dicer** lo corta en ARNsi','Los ARNsi forman el complejo **RISC**, que encuentra el ARNm','RISC **corta el ARNm**: no hay proteína']},
 {q:'Compara las dos herramientas.',c:['ARN de interferencia','CRISPR-Cas9'],l:[['Qué hace','**silencia** un gen','**corta** y edita un gen'],['Sobre qué actúa','el **ARNm**','el **ADN**'],['Quién corta','**RISC**','**Cas9**']]},
 {q:'¿Qué es CRISPR en una bacteria y quién lo descubrió?',r:['Su **defensa** contra los **virus**: guarda trozos de su ADN como **espaciadores**','**Francisco Mojica**, de la Universidad de Alicante']},
 {q:'¿Cómo funciona la secuenciación de Sanger?',r:['Cuando entra un **ddNTP**, la síntesis de la cadena **se detiene**','Quedan cadenas de todas las longitudes, que se leen por **electroforesis**']}]}
],
[ /* ——— examen 10 ——— */
{t:13,e:'Una mujer del grupo 0 y un hombre del grupo A (HH IA i) tienen un hijo del grupo AB y otro del grupo 0.',s:[
 {q:'Si la mujer fuera ii, ¿por qué sería imposible el hijo AB?',r:['Ese hijo necesita un alelo **IB**','No lo tienen ni un padre IA i ni una madre **ii**']},
 {q:'¿Qué fenotipo lo explica y qué genotipo tiene la mujer?',r:['El **fenotipo Bombay**','La mujer es **hh IB i**']},
 {q:'¿Por qué su grupo parece 0?',r:['Con **hh** no se fabrica el **antígeno H**','Sin H, el alelo **IB** no tiene nada que modificar']},
 {q:'Completa el cuadro del locus I con el grupo de los hijos.',c:['Gameto IB','Gameto i'],l:[['Gameto IA','**AB**','**A**'],['Gameto i','**B**','**0**']]},
 {q:'¿Por qué los hijos sí expresan A y B?',r:['Locus H: HH × hh → todos **Hh**','H es **dominante**: tienen antígeno H']},
 {q:'¿Por qué se dice que el locus I es polimórfico? ¿Cuántos genotipos da?',r:['Tiene **3 alelos**: IA, IB e i','Dan **6 genotipos** (y 4 grupos)']}]},
{t:10,e:'El genoma de las bacterias y la modificación de los genes.',s:[
 {q:'¿Qué es un operón y qué incluye?',r:['Una **unidad transcripcional única**: genes regulados juntos','Un **promotor**, un **operador** y los **genes estructurales** (Z, Y, A)']},
 {q:'¿Qué hace el gen regulador y qué hace falta para que se transcriba el operón?',r:['Codifica un **represor**, que impide la transcripción','Hace falta un **inductor** (dice el curso que inhibe el gen regulador; en realidad, inactiva el represor)']},
 {q:'Distingue OMG, transgénico y knock-out.',r:['OMG: su **material genético** se ha modificado en el laboratorio','Transgénico: recibe ADN de **otra especie**','Knock-out: tiene genes propios **inactivados** o eliminados']},
 {q:'¿Qué es la terapia génica y cuál es su forma más común?',r:['Usar **genes** para tratar o prevenir enfermedades','Insertar un **gen normal** que sustituye a uno anormal']},
 {q:'Compara los dos genomas.',c:['Bacteria','Ser humano'],l:[['Tamaño','**pequeño** (E. coli: 4 millones de nucleótidos)','**grande** (~3.200 millones)'],['ADN repetido o espaciador','**poco**: es compacto','**mucho**: ~50 % repetido'],['Genes con intrones','=no','**sí**']]}]},
{t:4,e:'La traducción, del ARNm a la proteína.',s:[
 {q:'¿Qué papel tiene cada ARN?',c:['Papel'],l:[['ARNm','lleva la **información** copiada del ADN'],['ARNt','trae el **aminoácido** y reconoce su codón'],['ARNr','forma el **ribosoma** y cataliza la síntesis']]},
 {q:'Ordena las 4 fases.',r:['**Activación** de los aminoácidos → **iniciación**','→ **elongación** → **terminación**']},
 {q:'¿Qué hay en los sitios A, P y E del ribosoma?',r:['A: entra el **aminoacil-ARNt**','P: la **cadena** que crece','E: **sale** el ARNt vacío']},
 {q:'¿Con qué codón empieza? ¿Cómo termina?',r:['Con **AUG**, que pone **metionina**','Con un **codón de parada**: lo reconoce un **factor de terminación**, no un ARNt']},
 {q:'La parte codificante de un ARNm mide 300 nucleótidos, del AUG al codón de parada incluido. ¿Cuántos aminoácidos se unen?',r:['300 / 3 = **100 codones**','El de parada no da aminoácido: **99 aminoácidos**']}]},
{t:6,e:'La mitocondria por dentro y su papel en la muerte celular.',s:[
 {q:'Compara sus dos membranas.',c:['Externa','Interna'],l:[['Proteínas','**60 %**','**80 %**'],['Permeabilidad','**muy permeable**','**casi impermeable**'],['Proteínas típicas','**porinas**','**cadena respiratoria** y **ATP sintasa**'],['Colesterol','**poco**','**nada**']]},
 {q:'¿Qué son las crestas? ¿De qué depende su número?',r:['**Pliegues** de la membrana interna','De las **necesidades de energía** de la célula']},
 {q:'¿Cómo participa la mitocondria en la apoptosis?',r:['Tras el estímulo, unas proteínas **pro-apoptósicas** se insertan en su membrana y forman **poros**','Sale el **citocromo c**','Empieza una **cascada** de reacciones que lleva a la apoptosis']},
 {q:'¿Cómo se forman las mitocondrias nuevas?',r:['**Nunca de novo**: crecen y se dividen en dos (**fisión**)']},
 {q:'¿Qué célula humana no tiene mitocondrias?',r:['El **eritrocito maduro**, que tampoco tiene núcleo']}]}
],
[ /* ——— examen 11: prácticas 1 a 4 ——— */
{t:'P1',e:'Práctica 1: el microscopio, las micropipetas y las diluciones.',s:[
 {q:'¿Para qué sirve cada parte del microscopio?',c:['Función'],l:[['Objetivo','junto a la muestra: da el **primer aumento**'],['Ocular','la lente por la que se **mira**: aumenta esa imagen'],['Condensador','**concentra** la luz sobre la muestra'],['Diafragma','regula **cuánta luz** pasa (el contraste)'],['Macrométrico','enfoque **grueso**, rápido'],['Micrométrico','enfoque **fino**']]},
 {q:'¿Cómo se enfoca, paso a paso?',r:['Primero el objetivo de **menor aumento**, con el **macrométrico**','Luego se sube de objetivo con el **revólver** y se afina solo con el **micrométrico**']},
 {q:'Ocular de 10X y objetivo de 40X: ¿cuántos aumentos hay?',r:['Ocular × objetivo = 10 × 40 = **400X**']},
 {q:'Tienes una P2, una P20, una P200 y una P1000. Elige para cada volumen.',c:['Micropipeta','Punta (color habitual)'],l:[['1,5 µl','**P2**','**blanca**'],['15 µl','**P20**','**amarilla**'],['150 µl','**P200**','**amarilla**'],['750 µl','**P1000**','**azul**']]},
 {q:'¿Cómo preparas 1 ml de una dilución 1:10? ¿Y qué queda si la repites 3 veces?',r:['**100 µl** de muestra + **900 µl** de disolvente','1:10 × 1:10 × 1:10 = **1:1000**']},
 {q:'Tienes una disolución 5 M y quieres 100 ml a 0,5 M. ¿Cuánto tomas?',r:['C₁ × V₁ = C₂ × V₂ → V₁ = (0,5 × 100) / 5 = **10 ml**','Se completa con **90 ml** de disolvente']}]},
{t:'P2',e:'Práctica 2: tiñes un frotis de la mejilla y lo observas.',s:[
 {q:'Ordena los pasos.',r:['**Extensión**: con un bastoncillo, una capa **fina** en el portaobjetos','**Fijación**, con calor o alcohol: conserva las células y las pega al vidrio','**Tinción** con el colorante, el tiempo indicado','**Lavado** con agua, secado y cubreobjetos']},
 {q:'¿Por qué se tiñe? ¿Qué parte tiñe más el azul de metileno?',r:['Las células son casi **transparentes**: el colorante da **contraste**','El **núcleo**: el colorante es **básico** y el ADN es **ácido**']},
 {q:'¿Cuándo usas el objetivo de 100X y para qué es el aceite de inmersión?',r:['Para lo más pequeño, como las **bacterias**: 1.000 aumentos','El aceite tiene un **índice de refracción** como el del vidrio: la luz **no se desvía** y la imagen es nítida']},
 {q:'¿Cómo reconoces cada célula?',c:['Tipo','Qué se ve'],l:[['De la mejilla','**eucariota** animal','plana, con un **núcleo** y sin pared'],['Bacteria','**procariota**','muy **pequeña**, sin núcleo'],['De la cebolla','**eucariota** vegetal','rectangular, con **pared celular**']]},
 {q:'¿Dónde tiras el bastoncillo usado y el colorante que sobra?',r:['El bastoncillo, al contenedor de residuos **biológicos**','El colorante, al de residuos **químicos**, nunca por el fregadero']}]},
{t:'P3',e:'Práctica 3: la mitosis en la punta de la raíz de la cebolla.',s:[
 {q:'¿Por qué se usa la punta de la raíz?',r:['Ahí está el **meristemo**: sus células se **dividen** sin parar y se ven todas las fases']},
 {q:'¿Para qué es cada paso?',c:['Finalidad'],l:[['Fijación, con alcohol y ácido acético','**detiene** la división y conserva las células'],['Hidrólisis, con ácido clorhídrico y calor','**ablanda** el tejido y separa las células'],['Tinción, con orceína o carmín acético','tiñe los **cromosomas**'],['Aplastamiento con el cubreobjetos','deja **una sola capa** de células']]},
 {q:'¿Qué fase es cada dibujo?',c:['Fase'],l:[['Núcleo entero, con nucléolo','**interfase**'],['Hilos gruesos y desordenados, sin nucléolo','**profase**'],['Cromosomas en fila, en el centro','**metafase**'],['Dos grupos que van a los polos','**anafase**'],['Dos núcleos en la misma célula','**telofase**']]},
 {q:'De 200 células, 190 están en interfase. Calcula el índice mitótico e interprétalo.',r:['Células en mitosis / total = 10 / 200 = **5 %**','La **interfase** es la fase más larga: el 95 % del ciclo']},
 {q:'Un tumor tiene un índice mitótico mucho más alto. ¿Qué significa?',r:['Más células se están **dividiendo**: crece **deprisa**']},
 {q:'¿Cómo se separan las dos células hijas? Compáralo con una célula animal.',r:['Vegetal: se forma una **placa celular** en el centro, la futura pared','Animal: las estrangula el **anillo contráctil** de actina y miosina']}]},
{t:'P4',e:'Práctica 4: extraes el ADN de unas células de la boca y lo mides. La muestra, diluida 1:20, da A260 = 0,25 y A280 = 0,14.',s:[
 {q:'¿Qué hace cada reactivo?',c:['Función'],l:[['Detergente (tampón de lisis)','**rompe las membranas**: disuelve los lípidos'],['Proteinasa K','**digiere las proteínas**'],['Etanol','**precipita** el ADN y lava las sales'],['Tampón de elución o agua','**redisuelve** el ADN limpio']]},
 {q:'Con un kit de columna, ¿dónde está el ADN en cada etapa?',c:['Dónde está'],l:[['Lisis','en el **lisado**, el líquido del tubo'],['Unión','pegado a la **membrana de sílice** de la columna'],['Lavado','sigue en la **membrana**; las impurezas pasan'],['Elución','en el **líquido** que se recoge']]},
 {q:'¿En qué se basa esta purificación?',r:['Con **mucha sal**, el ADN se une a la **sílice**; con **poca sal**, se suelta']},
 {q:'Calcula la concentración de ADN.',r:['A260 = 1 equivale a **50 µg/ml** de ADN de doble cadena','0,25 × 50 × 20 = **250 µg/ml**, igual que 250 ng/µl']},
 {q:'¿Es puro? Da las dos relaciones de pureza.',r:['A260/A280 = 0,25 / 0,14 = **1,79**: cerca de **1,8**, es puro','A260/A280 más baja: quedan **proteínas**','A260/A230 debe estar en **2,0-2,2**; más baja: quedan **sales** u otros restos']}]}
],
[ /* ——— examen 12: prácticas 5 y 6, y dos preguntas que las unen con la teoría ——— */
{t:'P5',e:'Práctica 5: amplificas por PCR un fragmento de 500 pb y lo separas en un gel de agarosa. Pocillos: 1 marcador, 2 control positivo, 3 control negativo, 4 paciente A, 5 paciente B. Hay una banda de 500 pb en el 2 y en el 4.',s:[
 {q:'¿Qué lleva el control negativo y para qué sirve?',r:['Todo menos el **ADN molde**: lleva agua en su lugar','Si diera banda, habría **contaminación**']},
 {q:'Interpreta el gel.',r:['La PCR ha **funcionado**: el control positivo da la banda esperada','No hay **contaminación**: el negativo está vacío','El paciente A **tiene** el fragmento; en el B **no se detecta**']},
 {q:'Si el control positivo no tuviera banda, ¿qué concluirías?',r:['**Nada**: la PCR ha fallado y hay que **repetirla**']},
 {q:'¿Hacia dónde corre el ADN y qué fragmentos llegan más lejos?',r:['Hacia el polo **positivo**: su carga es **negativa**, por los fosfatos','Los más **pequeños**: pasan mejor por los poros del gel']},
 {q:'¿Para qué es cada cosa?',c:['Para qué'],l:[['Tampón de carga','**hunde** la muestra en el pocillo y da **color** para seguirla'],['Marcador','bandas de **tamaño conocido**, para comparar'],['Colorante (bromuro de etidio, SYBR…)','se une al ADN y **brilla** con luz UV']]},
 {q:'¿Cuántas copias dan 30 ciclos a partir de 1 molécula?',r:['2ⁿ = **2³⁰**, unos **mil millones** de copias']}]},
{t:'P6',e:'Práctica 6: tres STR de una familia, en número de repeticiones. Madre: 8-11, 14-14 y 6-9. Hijo: 8-10, 14-16 y 9-9. Hombre 1: 10-12, 15-16 y 7-9. Hombre 2: 10-10, 14-17 y 6-8.',s:[
 {q:'¿Qué alelo del hijo viene de cada progenitor?',c:['De la madre','Del padre'],l:[['STR 1','**8**','**10**'],['STR 2','**14**','**16**'],['STR 3','**9**','**9**']]},
 {q:'¿Quién puede ser el padre? Justifícalo.',r:['El **hombre 1**: tiene el 10, el 16 y el 9','El hombre 2 queda **excluido**: le faltan el **16** y el **9**']},
 {q:'¿Cuántas bandas da el hijo en cada STR?',r:['STR 1 y STR 2: **dos**, es **heterocigoto**','STR 3: **una**, es **homocigoto**']},
 {q:'En el STR 1, ¿qué banda del hijo queda más abajo en el gel?',r:['La del **8**: con menos repeticiones, el fragmento es más **corto** y corre más']},
 {q:'¿Por qué se estudian varios STR y no uno solo?',r:['Con uno solo, otra persona puede coincidir por **azar**; cuantos más, más **seguro**']},
 {q:'En un árbol genealógico, ¿qué significa cada símbolo?',c:['Significado'],l:[['Cuadrado','**hombre**'],['Círculo','**mujer**'],['Relleno','**enfermo**'],['Tachado','**muerto**'],['Doble línea','matrimonio **consanguíneo**']]}]},
{t:8,e:'La mitosis, del laboratorio a la clínica: el cáncer de la boca.',s:[
 {q:'¿Por qué le importa el ciclo celular a un dentista?',r:['La mucosa de la boca es un epitelio de **recambio rápido**: sus células se **dividen** mucho','Al explorar la boca, puede ver una lesión **pronto**']},
 {q:'¿Qué falla en una célula tumoral?',r:['Mutaciones que **inactivan los puntos de control** e **impiden la muerte celular**','Un **protooncogén** alterado pasa a **oncogén**: la célula se divide sin la señal']},
 {q:'¿Cómo lo estudiarías en el laboratorio? Da 2 formas.',r:['Una **biopsia** teñida, al microscopio: se cuentan las **mitosis**','**Cariotipo** o FISH para los cromosomas; **PCR** y secuenciación para los genes']},
 {q:'¿Por qué frena el tumor un fármaco que bloquea los microtúbulos?',r:['Sin **huso mitótico** no se reparten los cromosomas: la célula se para en **metafase**','La **colchicina** hace lo mismo para obtener el cariograma']},
 {q:'¿Por qué esos tratamientos dan llagas en la boca?',r:['También frenan las células **sanas** que se dividen mucho, como las de la **mucosa**']}]},
{t:14,e:'Quieres saber si una bacteria de la periodontitis está en la encía de un paciente. Tienes una muestra tomada con un hisopo.',s:[
 {q:'Ordena el trabajo, de la muestra al resultado.',r:['**Extraer** el ADN: lisis y purificación','**Cuantificarlo** y ver si es puro, a 260 y 280 nm','**PCR** con cebadores de esa bacteria, y sus **controles**','**Electroforesis** en gel de agarosa y lectura de la banda']},
 {q:'¿Qué hace que la PCR busque solo esa bacteria?',r:['Los **cebadores**: son complementarios de una secuencia que solo tiene ella']},
 {q:'¿Y si quieres saber cuánta hay?',r:['**qPCR**, en tiempo real: la **fluorescencia** es proporcional al ADN formado']},
 {q:'¿Por qué no basta con el microscopio ni siempre se puede cultivar?',r:['Al microscopio se ve la **forma**, pero no la **especie**','Muchas bacterias de la boca son difíciles o imposibles de **cultivar**']},
 {q:'¿A qué contenedor va cada residuo?',c:['Contenedor'],l:[['El hisopo y las puntas usadas','**biológico**'],['El gel con bromuro de etidio','**químico**: es mutágeno'],['Una lanceta o una aguja','**punzantes**']]}]}
]
]};
