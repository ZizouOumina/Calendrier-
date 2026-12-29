/* Preguntas abiertas de Epidemiología: 11 exámenes de 4 preguntas (1,25 puntos cada una, 5 en total).
   Una pregunta = {t: tema, e: enunciado, s: apartados}. Un apartado = {q, r: [ideas que puntúan]} o {q, c: columnas, l: filas}.
   **negrita** = la palabra que hace falta · una casilla que empieza por «=» ya viene dada (no puntúa).
   Todo sale de las fiches/revision/epidemiologia/tema-<n>.md. */
(window.BANCO=window.BANCO||{}).epi={nom:'Epi',titre:'Epidemiología',fichier:'Fiches Epi',
tema:{1:['Salud y determinantes',2],2:['Demografía estática',7],3:['Demografía dinámica',12],4:['Información sanitaria',18],5:['Introducción a la estadística',22],6:['Asociación y contraste de hipótesis',27],7:['Epidemiología descriptiva',33],8:['Casos y controles',37],9:['Morbilidad y mortalidad',41],10:['Cohortes',46],11:['Ensayos clínicos',50],12:['Inmunización',55],13:['Enfermedades transmisibles',62],14:['Transmisión intestinal',67],15:['VIH',74],16:['Hepatitis',79],17:['Tuberculosis y gripe',84],18:['Estilos de vida y salud',108],19:['Cáncer',90],20:['Diabetes y obesidad',96],21:['Cardiovasculares y neurodegenerativas',103]},
ex:[
[ /* ——— examen 1 ——— */
{t:10,e:'Se sigue durante 10 años a 2.000 trabajadores sanos: 800 expuestos al amianto y 1.200 no expuestos. Al final hay 40 casos de cáncer de pulmón entre los expuestos y 15 entre los no expuestos.',s:[
 {q:'Plantea la hipótesis de trabajo y la hipótesis nula.',r:['De trabajo (H1): el amianto **sí se asocia** con el cáncer de pulmón','Nula (H0): **no hay asociación**, el riesgo es igual en expuestos y no expuestos']},
 {q:'¿Cuál es la variable independiente y cuál la dependiente?',r:['Independiente (la exposición): el **amianto**','Dependiente (el resultado): el **cáncer de pulmón**']},
 {q:'¿Qué tipo de estudio es? Justifícalo.',r:['Estudio de **cohortes** (prospectivo)','Los grupos se forman **por la exposición**, todos sanos, y se siguen **hacia delante**']},
 {q:'Completa la tabla cuadricelular.',c:['Enfermos','Sanos','Total'],l:[['Expuestos','**40**','**760**','=800'],['No expuestos','**15**','**1.185**','=1.200']]},
 {q:'Calcula la medida de asociación e interprétala.',r:['Ie = 40 / 800 = **0,05** · Io = 15 / 1.200 = **0,0125**','**RR** = 0,05 / 0,0125 = **4**','RR > 1, factor de riesgo: los expuestos tienen **4 veces más riesgo** que los no expuestos']},
 {q:'Cita 2 ventajas y 2 inconvenientes de este tipo de estudio.',r:['Una ventaja: **calcula la incidencia y el RR**','Otra: secuencia **causa-efecto** clara, menos sesgos al medir la exposición, o más evidencia','Un inconveniente: **caro y largo**, con pérdidas','Otro: **no sirve en enfermedades raras**, muestra grande, o pocos factores de riesgo']}]},
{t:1,e:'La definición de salud de la OMS (1946).',s:[
 {q:'Escríbela.',r:['«Un estado de **bienestar completo, físico, psíquico y social**','y no solamente la simple **ausencia de enfermedad**»']},
 {q:'Cita 2 aspectos positivos.',r:['Es la primera **en términos positivos**','Incluye por primera vez las áreas **mental y social**']},
 {q:'Cita los 4 aspectos negativos.',r:['**Equipara bienestar a salud**','Es más un **deseo** que una realidad (**utopía**)','Es **estática**: no hay grados de salud','Es **subjetiva**: solo habla del bienestar']},
 {q:'¿Qué cambia Terris en 1975?',r:['Quita la palabra **«completo»**: la salud no es un absoluto','Añade la **capacidad para funcionar**: un aspecto **objetivo**, que se puede medir']}]},
{t:12,e:'Los dos tipos de inmunización.',s:[
 {q:'Completa la tabla.',c:['Activa','Pasiva'],l:[['En qué consiste','el cuerpo forma **sus propios anticuerpos** o respuesta celular','recibe **inmunoglobulinas de otro huésped**'],['Protección','**intensa y prolongada**','**inmediata, pero corta**'],['¿Memoria inmunológica?','**sí**','**no**'],['Forma natural','la **infección**','la **leche materna**'],['Forma artificial','la **vacuna**','la **gammaglobulina** (sueros)']]},
 {q:'¿Cuándo se usa la pasiva?',r:['Ante **efectos muy graves**','o si **no existe vacuna**']}]},
{t:14,e:'Una pareja come judías en conserva hechas en casa. Al día siguiente los dos tienen visión borrosa, boca seca y dificultad para tragar. Están conscientes.',s:[
 {q:'¿Qué enfermedad sospechas y cuál es el agente?',r:['**Botulismo**','Agente: **Clostridium botulinum**']},
 {q:'¿Es una infección, una intoxicación o una infestación? ¿Por qué?',r:['Una **intoxicación**','Se ingieren **toxinas ya formadas** en el alimento: enferma la toxina, no la bacteria']},
 {q:'¿Por qué aparece en una conserva casera?',r:['Las **esporas** resisten el calor y están muy difundidas en el ambiente','**Sin oxígeno** germinan, crecen y producen la toxina']},
 {q:'¿Cómo evoluciona y cuál es el mayor peligro?',r:['**Parálisis flácida descendente**: cuello y brazos, después los músculos respiratorios','El peligro: la **insuficiencia respiratoria**']},
 {q:'¿Se contagia entre personas? Cita 2 medidas preventivas.',r:['**No** se transmite de persona a persona','Una medida: calentar a **90 ºC**, que destruye la toxina','Otra: **refrigeración**, acidificación o salazón']}]}
],
[ /* ——— examen 2 ——— */
{t:8,e:'Se comparan 200 pacientes con cáncer oral y 200 personas sin él. Habían fumado 120 de los enfermos y 60 de los sanos.',s:[
 {q:'Plantea la hipótesis de trabajo y la hipótesis nula.',r:['De trabajo (H1): fumar **sí se asocia** con el cáncer oral','Nula (H0): **no hay asociación** entre fumar y el cáncer oral']},
 {q:'¿Cuál es la variable independiente y cuál la dependiente?',r:['Independiente (la exposición): el **tabaco**','Dependiente (el resultado): el **cáncer oral**']},
 {q:'¿Qué tipo de estudio es? Justifícalo.',r:['**Casos y controles** (observacional, analítico)','Los grupos se forman **por la enfermedad** y se mira **hacia atrás** la exposición']},
 {q:'Completa la tabla cuadricelular.',c:['Casos','Controles'],l:[['Fumaban','**120**','**60**'],['No fumaban','**80**','**140**'],['Total','=200','=200']]},
 {q:'Calcula la medida de asociación e interprétala.',r:['La **OR**: aquí no se puede calcular la incidencia','OR = (a × d) / (b × c) = (120 × 140) / (60 × 80) = **3,5**','OR > 1, factor de riesgo: haber fumado es **3,5 veces más probable** en los casos que en los controles']},
 {q:'Cita 2 ventajas y 2 inconvenientes de este tipo de estudio.',r:['Una ventaja: sirve para enfermedades **poco frecuentes** o de **larga latencia**','Otra: es **corto**, con menos muestra, o estudia varios factores de riesgo','Un inconveniente: **sesgos** fáciles (selección, memoria)','Otro: **no da incidencia ni prevalencia**, o la secuencia temporal es difícil']}]},
{t:7,e:'Brote, epidemia, endemia, pandemia y ESPII no son lo mismo.',s:[
 {c:['Definición','Un ejemplo'],l:[['Brote','aumento **repentino** de casos en una **zona muy específica**','**dengue**'],['Epidemia','aumento **inesperado** de casos en una **región** determinada','**sarampión**'],['Endemia','casos de forma **regular** en una zona o región','**varicela**'],['Pandemia','la misma enfermedad a la vez en **más de dos continentes**','**influenza A(H1N1)**'],['ESPII','evento extraordinario, con riesgo de **propagarse a otros países**','**COVID-19**']]}]},
{t:15,e:'La infección por VIH sin tratamiento.',s:[
 {q:'Completa la tabla de las 3 fases.',c:['Cuándo','Qué pasa'],l:[['Infección aguda','**2-4 semanas** tras la infección','síntomas **gripales**; mucho virus, **alto riesgo de transmisión**'],['Infección crónica','tras la aguda, **10 años o más**','**sin síntomas** (latencia); el virus sigue multiplicándose poco'],['SIDA','la **fase final**','**infecciones oportunistas** y/o cáncer']]},
 {q:'¿Con qué criterios se diagnostica el SIDA?',r:['**CD4 < 200/mm³**','o ciertas **infecciones oportunistas**']},
 {q:'¿Qué es el periodo ventana y qué consecuencia tiene?',r:['El tiempo entre la **infección** y los **anticuerpos detectables** (suele ser de 2 a 8 semanas)','La prueba puede salir **negativa aunque haya infección**']}]},
{t:2,e:'Las pirámides de población.',s:[
 {q:'¿Qué es una pirámide y qué va en cada eje?',r:['La representación gráfica de una población por **edad y sexo**','Eje vertical: los **grupos de edad**, de 5 en 5 años','Eje horizontal: el n.º o el **% de personas**; **hombres a la izquierda**, mujeres a la derecha']},
 {q:'Completa la tabla de los 3 tipos.',c:['Progresiva','Estancada','Regresiva'],l:[['Otro nombre','**triangular** (pagoda)','**campana** (estacionaria)','**bulbo** (hucha)'],['Forma','**base ancha**, vértice afilado','base intermedia: **equilibrio** entre edades','**base estrecha**, más ancha arriba'],['Tendencia','**crecimiento**','hacia el **envejecimiento**','**descenso**'],['Países','**en vías de desarrollo**','**desarrollados**','**desarrollados**, con alto nivel']]}]}
],
[ /* ——— examen 3 ——— */
{t:9,e:'En una ciudad de 50.000 habitantes, el 1 de enero hay 400 personas con la enfermedad X. Durante el año aparecen 200 casos nuevos y mueren por ella 30 personas. En total, ese año mueren 450 personas en la ciudad.',s:[
 {q:'Calcula la prevalencia el 1 de enero.',r:['400 / 50.000 = 0,008 = **0,8 %**']},
 {q:'Calcula la incidencia acumulada del año.',r:['Población a riesgo: 50.000 − 400 = **49.600** (los enfermos ya no están a riesgo)','200 / 49.600 = 0,004 = **4 por 1.000**']},
 {q:'Calcula la mortalidad y la letalidad de la enfermedad X.',r:['Mortalidad: 30 / 50.000 = **6 por 10.000** habitantes','Enfermos del año: 400 + 200 = **600**','Letalidad: 30 / 600 = **5 %**']},
 {q:'Calcula la mortalidad proporcional. ¿Mide el riesgo de morir por X?',r:['30 / 450 = **6,7 %** de todas las muertes','**No**: solo dice cuánto pesa X entre todas las muertes']},
 {q:'Explica la diferencia entre mortalidad y letalidad.',r:['Mortalidad: muertos entre **toda la población**','Letalidad: muertos entre los **enfermos**']}]},
{t:5,e:'Variables y gráficos.',s:[
 {q:'Completa la tabla.',c:['Tipo de variable','Un gráfico adecuado'],l:[['Grupo sanguíneo','**cualitativa nominal**','**barras** o sectores'],['Intensidad del dolor (leve, moderado, intenso)','**cualitativa ordinal**','**barras**'],['Número de dientes con caries','**cuantitativa discreta**','**barras** o polígono de frecuencias'],['Presión intraocular','**cuantitativa continua**','**histograma**']]},
 {q:'¿Qué es una variable de confusión? Pon un ejemplo en el estudio del tabaco y el cáncer de pulmón.',r:['La que no se controla ni se elimina: **influye en el efecto sin ser la causa**','Ejemplo: el **alcohol**']},
 {q:'¿En qué se diferencian la estadística descriptiva y la inferencial?',r:['Descriptiva: **describe** los datos (media, mediana, moda, varianza…)','Inferencial: **saca conclusiones** más allá de los datos (t-test, ANOVA, regresión…)']}]},
{t:17,e:'El diagnóstico de la tuberculosis.',s:[
 {q:'Completa la tabla.',c:['Frotis (baciloscopia)','Cultivo'],l:[['Técnica','tinción de **Ziehl-Neelsen**, al microscopio','medio de **Loewenstein-Jensen**'],['Resultado','en **24-48 h**','en **30-40 días**'],['Por qué se usa','**sencillo, barato y rápido**','identifica la **cepa** y permite el **antibiograma**']]},
 {q:'¿Cómo se hace el Mantoux y cuándo se lee?',r:['**0,1 ml de PPD** por vía **intradérmica**','Se mide la **pápula** a las **24, 48 y 72 h**']},
 {q:'¿Por qué un Mantoux positivo no basta para el diagnóstico?',r:['Solo indica **contacto** con Mycobacterium o con la vacuna **BCG**','Se une a la **radiografía**, el frotis y el cultivo']},
 {q:'¿Cuándo deja de contagiar un paciente tratado?',r:['Tras **2-3 semanas** de tratamiento']}]},
{t:19,e:'La prevención del cáncer.',s:[
 {q:'Completa la tabla de los 3 niveles.',c:['En qué consiste','Un ejemplo'],l:[['Primaria','reducir o evitar los **factores de riesgo**','**no fumar**, vacuna del VPH, evitar el sol…'],['Secundaria','**diagnóstico precoz**, cribado','**mamografía**, citología, colonoscopia…'],['Terciaria','**tratamiento** + rehabilitación','**cirugía**, radioterapia, quimioterapia…']]},
 {q:'¿Qué prueba se usa para detectar pronto cada cáncer?',c:['Prueba'],l:[['Mama','**mamografía** (y autoexploración)'],['Cuello uterino','**citología**'],['Colon','**análisis de heces**, colonoscopia']]},
 {q:'Explica la relación entre tabaco y cáncer.',r:['Es el factor de riesgo **más importante**: ~**22 %** de las muertes por cáncer','Relación **lineal, sin umbral**','Al dejarlo el riesgo baja a los **10-15 años**, pero nunca iguala al de un no fumador']}]}
],
[ /* ——— examen 4 ——— */
{t:3,e:'Una provincia tiene 800.000 habitantes a 1 de julio. En el año hay 6.400 nacidos vivos y 7.600 defunciones; de ellas, 24 de menores de 1 año (16 antes del mes de vida). Llegan 9.000 inmigrantes y se van 4.000 personas.',s:[
 {q:'Calcula las tasas brutas de natalidad y de mortalidad.',r:['Natalidad: 6.400 / 800.000 × 1.000 = **8 ‰**','Mortalidad: 7.600 / 800.000 × 1.000 = **9,5 ‰**']},
 {q:'Calcula la mortalidad infantil, la neonatal y la postneonatal.',r:['Las tres se dividen entre los **nacidos vivos** del año','Infantil: 24 / 6.400 × 1.000 = **3,75 ‰**','Neonatal: 16 / 6.400 × 1.000 = **2,5 ‰**','Postneonatal: 8 / 6.400 × 1.000 = **1,25 ‰**']},
 {q:'Calcula el crecimiento natural, el saldo migratorio y el crecimiento total.',r:['Natural: 6.400 − 7.600 = **−1.200**','Saldo migratorio: 9.000 − 4.000 = **+5.000**','Total: −1.200 + 5.000 = **+3.800**']},
 {q:'Interprétalo.',r:['La población **crece solo por la inmigración**: hay más muertes que nacimientos']},
 {q:'¿Por qué tiene tanto valor la mortalidad infantil?',r:['Porque **refleja el nivel socioeconómico**']}]},
{t:11,e:'El enmascaramiento y el diseño de un ensayo clínico.',s:[
 {q:'¿Qué busca el enmascaramiento?',r:['Que no se conozcan hechos que puedan **sesgar** los resultados','**Repartir por igual el efecto placebo**']},
 {q:'Completa la tabla.',c:['Quién no sabe el tratamiento'],l:[['Abierto','**nadie**: todos lo saben'],['Simple ciego','normalmente, el **paciente**'],['Doble ciego','**pacientes e investigadores**'],['Triple ciego','además, otras personas, como el **analista de datos**']]},
 {q:'¿En qué se diferencian un ensayo en paralelo y uno cruzado?',r:['En paralelo: cada paciente recibe **una sola** alternativa','Cruzado: el **mismo sujeto recibe las dos**, con un periodo de **blanqueo** en medio']},
 {q:'Explica los 2 errores que hay que evitar.',r:['**Co-intervención**: un tratamiento adicional en uno de los grupos','**Contaminación**: dar por accidente las dos maniobras a algunos pacientes']}]},
{t:13,e:'La cadena epidemiológica.',s:[
 {q:'Nombra en orden los 6 eslabones.',r:['1. **Agente** · 2. **Reservorio** · 3. **Puerta de salida**','4. **Método de transmisión** · 5. **Puerta de entrada** · 6. **Huésped susceptible**']},
 {q:'Aplícala al dengue.',c:['En el dengue'],l:[['Agente','**virus del dengue**'],['Reservorio','**humanos** (y algunos animales)'],['Transmisión','picadura del mosquito **Aedes** (vector)'],['Puertas de salida y de entrada','la **piel**']]},
 {q:'¿Para qué sirve conocerla?',r:['Para saber **dónde aplicar la prevención y el control**']},
 {q:'¿Qué diferencia hay entre control y erradicación?',r:['Control: **reduce** la enfermedad hasta que no sea un problema sanitario; puede seguir la transmisión','Erradicación: **elimina** del todo la enfermedad y su transmisión']}]},
{t:20,e:'Mujer de 1,60 m y 80 kg. Cintura, 100 cm; cadera, 105 cm. Glucemia en ayunas, 118 mg/dl.',s:[
 {q:'Calcula el IMC y clasifícalo.',r:['80 / 1,60² = 80 / 2,56 = **31,25 kg/m²**','**Obesidad tipo I** (30-34,9)']},
 {q:'Calcula el índice cintura/cadera e interprétalo.',r:['100 / 105 = **0,95**','En la mujer, más de 0,9: **obesidad androide** (central), la de más riesgo **metabólico y cardiovascular**']},
 {q:'¿Qué indica su glucemia y qué prueba harías?',r:['Entre 100 y 126: **prediabetes**','**Curva de tolerancia**: 75 g de glucosa y glucemia a las **2 horas** (diabetes si es ≥ 200)']},
 {q:'Cita una limitación del IMC.',r:['No distingue la **masa magra** de la **masa grasa**']},
 {q:'Da 3 recomendaciones para prevenir la obesidad.',r:['Limitar la energía de **grasas y azúcares**','Más **frutas, verduras, legumbres**, cereales integrales y frutos secos','**Actividad física**: 150 min a la semana los adultos']}]}
],
[ /* ——— examen 5 ——— */
{t:6,e:'Un ensayo compara un barniz de flúor con un placebo en 1.000 niños. A los 2 años, para la aparición de caries: RR = 0,70 (IC 95 %: 0,52–0,94); p = 0,02.',s:[
 {q:'Escribe H0 y H1.',r:['H0: **no hay asociación**, el barniz no cambia el riesgo de caries','H1: **sí hay asociación**, el barniz cambia el riesgo de caries']},
 {q:'Interpreta el RR.',r:['RR < 1: el barniz es un **factor de protección**','El riesgo de caries es un **30 % menor**']},
 {q:'¿Es significativo? Razónalo con la p y con el IC.',r:['p = 0,02 es **menor de 0,05**: se **rechaza H0**','El IC 95 % **no incluye el 1**']},
 {q:'¿Qué añade el IC al valor p?',r:['La **magnitud** del efecto en la población: entre 0,52 y 0,94','La **precisión**: cuanto más estrecho, más preciso']},
 {q:'¿Y si el IC 95 % fuera 0,45–1,10?',r:['Incluye el 1: **no es significativo**, no se puede rechazar H0']},
 {q:'Define el error tipo I y el error tipo II.',r:['Tipo I (α): rechazar H0 **siendo cierta**, un **falso positivo**','Tipo II (β): no rechazar H0 **siendo falsa**, un **falso negativo**']}]},
{t:4,e:'La vigilancia epidemiológica y los brotes.',s:[
 {q:'Completa la tabla de la clasificación de caso.',c:['Qué cumple'],l:[['Sospechoso','compatible con la **clínica**'],['Probable','además, **relación epidemiológica** con un caso confirmado o zona endémica'],['Confirmado','clínica y **laboratorio**']]},
 {q:'Cita los 4 objetivos de la vigilancia epidemiológica.',r:['**Identificar** los problemas de salud','**Guiar** las intervenciones de salud pública','Sugerir **hipótesis** para investigar','**Planificar** y difundir la información']},
 {q:'¿Cuándo se habla de brote? Cita 2 supuestos.',r:['Un aumento **significativo** de casos frente a lo esperado','Otro: una zona hasta entonces **libre**, una **intoxicación** colectiva o una incidencia catastrófica']},
 {q:'¿Cuáles son los 2 primeros pasos para investigarlo?',r:['**Confirmar** que existe el brote','**Definir e identificar** los casos']}]},
{t:16,e:'Las hepatitis víricas.',s:[
 {q:'Completa la tabla.',c:['A','B','C'],l:[['Transmisión','**fecal-oral**','**sangre**, sexual y vertical','**sangre** (parenteral)'],['¿Se hace crónica?','**no**','**sí**, a veces','**sí**, en la mayoría'],['¿Hay vacuna?','**sí**','**sí**','**no**'],['Gravedad','**menos grave**','**grave**','**grave**']]},
 {q:'¿Por qué la hepatitis D solo aparece con la B? ¿Cómo se previene?',r:['No tiene **envoltura propia**: usa el **HBsAg** del virus B','Con la **vacuna de la hepatitis B**']},
 {q:'¿Cuál es la coinfección más grave?',r:['**B + D**: llega antes al carcinoma hepatocelular y a la muerte']}]},
{t:21,e:'Las enfermedades cardiovasculares (ECV).',s:[
 {q:'Clasifica los factores de riesgo.',c:['Cuáles son'],l:[['Mayores no modificables','**edad, sexo, antecedentes** personales y familiares'],['Mayores modificables','**tabaco, HTA, diabetes, dislipidemia**'],['Condicionantes','**obesidad, sedentarismo**, HDL bajo, triglicéridos altos']]},
 {q:'Completa la tabla de la prevención.',c:['En quién','Cómo'],l:[['Primaria','personas **sanas**','**dieta, ejercicio, peso, no fumar**'],['Secundaria','quienes **ya tienen una ECV**','**ácido acetilsalicílico**, betabloqueantes, IECA y estatinas']]},
 {q:'¿Cómo daña el tabaco?',r:['La **nicotina**: daña el endotelio, espasmo coronario, ↑ LDL y ↓ HDL','El **monóxido de carbono**: menos O₂ al miocardio y más agregación de las plaquetas']},
 {q:'¿Qué 4 factores forman el síndrome metabólico?',r:['**HTA, diabetes, obesidad e hiperlipidemia**']}]}
],
[ /* ——— examen 6 ——— */
{t:9,e:'Se sigue a 5 odontólogos sanos, hasta 10 años, para ver si aparece una dermatitis por los guantes. Ana: 10 años, sana. Beatriz: enferma a los 4 años. Carlos: deja el estudio a los 6 años, sano. David: enferma a los 8 años. Elena: 10 años, sana.',s:[
 {q:'Calcula la incidencia acumulada.',r:['2 casos nuevos / 5 personas a riesgo = **40 %** en 10 años']},
 {q:'Calcula la densidad de incidencia.',r:['Personas-tiempo: 10 + 4 + 6 + 8 + 10 = **38 años**','2 / 38 = 0,053 = **5,3 casos por 100 personas-año**']},
 {q:'¿Por qué es mejor aquí la densidad de incidencia?',r:['Porque **no se sigue a todos el mismo tiempo**: Carlos se va a los 6 años']},
 {q:'Completa la tabla.',c:['Prevalencia','Incidencia'],l:[['Qué casos cuenta','los **existentes** en un momento','los **nuevos** en un periodo'],['Denominador','**toda la población** en ese momento','la población **a riesgo**'],['Tipo de medida','**estática**','**dinámica**']]},
 {q:'Cita 2 situaciones que suben la prevalencia.',r:['Un tratamiento **paliativo** o menos mortalidad: los enfermos viven más','**Más incidencia** o la detección precoz']}]},
{t:8,e:'Los sesgos en los estudios de casos y controles.',s:[
 {q:'Completa la tabla.',c:['En qué consiste','Un ejemplo'],l:[['De selección','casos y controles **no son comparables** por cómo se eligen','controles de un **hospital**'],['De información','la exposición o el desenlace **se determinan mal**','sesgo de **memoria**'],['De confusión','una **variable extraña** explica el resultado','la **edad**, en tabaco y cáncer de pulmón']]},
 {q:'Explica la falacia de Berkson y la de Neyman.',r:['Berkson: con controles **hospitalizados**, porque los expuestos al factor **ingresan más**','Neyman: con una exposición ligada a la **supervivencia**: por las muertes precoces quedan los no expuestos']},
 {q:'¿Qué es el emparejamiento y qué consigue?',r:['Que casos y controles sean **homogéneos** (edad, sexo…) salvo en la exposición','Controla las **variables de confusión** conocidas']},
 {q:'¿Cuántos controles por caso?',r:['**1** si hay casos suficientes; más si hay pocos, hasta **4**']}]},
{t:12,e:'Los tipos de vacunas.',s:[
 {q:'Completa la tabla.',c:['Vivas atenuadas','Inactivadas'],l:[['Qué contienen','microorganismos **sin poder patógeno que se reproducen**','microorganismos **inactivados**, aún inmunogénicos'],['Respuesta','**humoral y celular**','**menos potente**'],['Dosis','suele bastar **1**','**varias**'],['¿Adyuvantes?','**no**','**sí**'],['Un ejemplo','**triple vírica**, varicela, polio oral, BCG…','**gripe**, rabia, polio inyectable, hepatitis A y B…']]},
 {q:'¿Cuál es el principal peligro de las vivas y a quién no se le ponen?',r:['Pueden **infectar al inmunodeprimido**','Contraindicadas en **inmunodeprimidos** y en el **embarazo**']},
 {q:'¿Qué es la cadena de frío y a qué temperatura se conservan las vacunas?',r:['Lo que garantiza la **potencia** de la vacuna desde la fabricación hasta la administración','Entre **2 y 8 ºC**, sin congelar']}]},
{t:14,e:'En una boda, 60 invitados comen tarta de crema: 45 de ellos tienen vómitos y calambres a las 3 horas, sin fiebre. De los 60 que no la comen, enferman 5.',s:[
 {q:'¿Es un brote de ETA? ¿Por qué?',r:['**Sí**: **dos o más personas** con una enfermedad semejante tras comer **el mismo alimento**']},
 {q:'¿Qué agente sospechas? Da 3 razones.',r:['**Staphylococcus aureus**','Incubación muy corta: **1-6 h**','**Sin fiebre**, con vómitos y calambres','Alimento típico: pastelería con **crema o nata**']},
 {q:'Calcula el RR de comer la tarta e interprétalo.',r:['Ie = 45 / 60 = **0,75** · Io = 5 / 60 = **0,083**','RR = 0,75 / 0,083 = **9**: **9 veces más riesgo** de enfermar si se come la tarta']},
 {q:'¿Bastaría con calentar el alimento? ¿Qué lo habría evitado?',r:['**No**: calentar **no destruye la toxina**','Una buena **refrigeración** y el control de los **manipuladores portadores**']}]}
],
[ /* ——— examen 7 ——— */
{t:9,e:'En una región hay 19.000 personas de 1 a 70 años. En un año mueren 3 por accidente de tráfico: a los 20, a los 35 y a los 60 años. El límite de edad que se usa es 70 años.',s:[
 {q:'¿Qué miden los años potenciales de vida perdidos (APVP)?',r:['La **mortalidad prematura**: los años que se **dejan de vivir** por cada causa, hasta un límite de edad']},
 {q:'Calcúlalos.',r:['70 − 20 = **50** · 70 − 35 = **35** · 70 − 60 = **10**','APVP = 50 + 35 + 10 = **95 años**']},
 {q:'Calcula la tasa de APVP.',r:['95 / 19.000 × 1.000 = **5 por 1.000**']},
 {q:'¿Para qué sirven?',r:['Para **planificar** y fijar **prioridades** en salud']},
 {q:'En la población A mueren 30 de cada 1.000 personas, el 10 % por cardiopatía. En la B, 15 de cada 1.000, el 20 % por cardiopatía. ¿Dónde es mayor el riesgo de morir por cardiopatía?',r:['A: 30 × 10 / 100 = **3 por 1.000**','B: 15 × 20 / 100 = **3 por 1.000**','El riesgo es **el mismo**: la mortalidad proporcional **no mide el riesgo**']}]},
{t:2,e:'El censo y el padrón municipal.',s:[
 {q:'Completa la tabla.',c:['Censo','Padrón municipal'],l:[['Qué es','los datos de **todos los habitantes de un país** en un momento','el **registro administrativo de los vecinos** del municipio'],['Responsable','el **Estado** (INE)','el **municipio**'],['Carácter','universal, obligatorio y **secreto**','universal, obligatorio y **público**'],['Para qué sirve','interés **estadístico**','**prueba la residencia** y el domicilio'],['Renovación','cada **10 años** (desde 2021, anual con registros)','**continua**']]},
 {q:'¿Qué diferencia hay entre población de hecho y de derecho?',r:['De hecho: la que **está presente** (residentes y transeúntes)','De derecho: la **empadronada** (residentes presentes y ausentes)']}]},
{t:10,e:'Compara los 3 diseños.',s:[
 {q:'Completa la tabla.',c:['Cohortes','Casos y controles','Ensayo clínico'],l:[['Los grupos se forman por','la **exposición**','la **enfermedad**','el **azar**'],['¿El investigador interviene?','**no**, observa','**no**, observa','**sí**, es experimental'],['Sentido','**hacia delante**','**hacia atrás**','**hacia delante**'],['Medida de asociación','**RR**','**OR**','**RR**']]},
 {q:'¿Cuál da la mejor evidencia de causa-efecto y por qué?',r:['El **ensayo clínico controlado**','La **asignación aleatoria** hace grupos comparables y reduce los sesgos']},
 {q:'¿Cuál elegirías para una enfermedad rara y por qué?',r:['**Casos y controles**','Se parte de los **enfermos**; una cohorte necesitaría una muestra enorme y muchos años']}]},
{t:20,e:'La diabetes mellitus.',s:[
 {q:'Completa la tabla.',c:['Tipo 1','Tipo 2'],l:[['Mecanismo','se destruyen las **células β** del páncreas','**resistencia a la insulina**'],['A quién afecta','**niños** y adultos jóvenes','**adultos**; mucho más frecuente'],['Tratamiento','dieta e **insulina**','**dieta**, a veces antidiabéticos orales o insulina'],['Prevención primaria','**ninguna** ha demostrado servir','cambiar el **estilo de vida**']]},
 {q:'¿Qué valores indican diabetes?',r:['Glucemia en ayunas **≥ 126 mg/dl**','A las 2 h de la curva de tolerancia **≥ 200 mg/dl**','HbA1c **> 6,5 %**']},
 {q:'Cita los 4 síntomas clásicos.',r:['**Poliuria** y **polidipsia**','**Polifagia** y **pérdida de peso**']},
 {q:'Cita 3 complicaciones crónicas.',r:['Dos, por ejemplo: **retinopatía** (ceguera) y **nefropatía** (diálisis)','Otra: **neuropatía**, arteriopatía periférica (amputación), ACV o cardiopatía isquémica']}]}
],
[ /* ——— examen 8 ——— */
{t:8,e:'Se quiere saber si usar hilo dental a diario protege de la periodontitis. Lo usaban 30 de 100 pacientes con periodontitis y 60 de 100 personas sanas.',s:[
 {q:'Plantea la hipótesis de trabajo y la hipótesis nula.',r:['De trabajo (H1): el hilo dental **sí se asocia** con menos periodontitis','Nula (H0): **no hay asociación**']},
 {q:'¿Qué tipo de estudio es? ¿Cuáles son las variables?',r:['**Casos y controles**: se parte de la enfermedad y se mira hacia atrás','Independiente: el **hilo dental** · dependiente: la **periodontitis**']},
 {q:'Completa la tabla cuadricelular.',c:['Casos','Controles'],l:[['Usaban hilo','**30**','**60**'],['No lo usaban','**70**','**40**'],['Total','=100','=100']]},
 {q:'Calcula la medida de asociación e interprétala.',r:['OR = (30 × 40) / (60 × 70) = 1.200 / 4.200 = **0,29**','OR < 1: usar hilo dental es un **factor de protección**']},
 {q:'¿Demuestra que el hilo dental evita la periodontitis? Razónalo.',r:['**No**: hay una **asociación**, pero falta asegurar que el hilo iba **antes** (secuencia temporal)','Puede haber **sesgos** (memoria) o **variables de confusión**, como el cepillado']}]},
{t:17,e:'La gripe.',s:[
 {q:'Completa la tabla de los 4 tipos de virus.',c:['Qué causa','¿Subtipos?'],l:[['A','**epidemias** casi cada invierno','**sí**'],['B','**epidemias** casi cada invierno','**no**'],['C','enfermedad **leve**, sin epidemias','**no**'],['D','infecta sobre todo al **ganado**','=—']]},
 {q:'¿Qué 2 proteínas dan nombre a los subtipos del A?',r:['**Hemaglutinina (H)** y **neuroaminidasa (N)**']},
 {q:'¿Cómo se transmite y cuánto dura la incubación?',r:['Por el aire: **gotitas de Flügge** al toser o estornudar, a 1-2 m','También por **superficies** contaminadas','Incubación: **1-5 días** (media 2)']},
 {q:'¿Cuál es la medida de elección para prevenirla y a quién se recomienda?',r:['La **vacuna anual**','**Embarazadas, niños de 6 meses a 5 años, mayores de 65, crónicos y sanitarios**']},
 {q:'¿Cómo se declara, comparada con la tuberculosis?',r:['Gripe: **numérica, agregada**, cada semana','Tuberculosis: **individual**']}]},
{t:3,e:'Los problemas de salud de una comunidad.',s:[
 {q:'Completa la tabla de las técnicas cualitativas.',c:['En qué consiste'],l:[['Informadores clave','cuestionarios y entrevistas a **personas que viven o trabajan en la comunidad**'],['Técnica Delphi','se **intercambian** los resultados de los cuestionarios hasta el **consenso**'],['Grupo nominal','en grupo, se **identifican y ordenan** los problemas'],['Brainstorming','se **generan ideas sin valorarlas**'],['Fórum comunitario','**asamblea abierta**']]},
 {q:'Explica las 3 etapas para abordar los problemas.',r:['A) **Describirlos**: población, estado de salud y determinantes','B) **Ordenarlos por prioridad**','C) **Programa de intervención** para cada uno']},
 {q:'¿Qué se valora para dar prioridad?',r:['Del problema: su **magnitud y severidad**','De la solución: pertinencia, **factibilidad económica**, aceptabilidad, recursos y legalidad']}]},
{t:21,e:'La demencia.',s:[
 {q:'Cita los 3 criterios.',r:['Alteración **adquirida y persistente en 2 o más esferas** (memoria, lenguaje, visuoespacial, ejecutiva, conducta)','**Interfiere con las actividades** habituales','**Conciencia normal**']},
 {q:'Nombra las 4 demencias.',r:['**Alzheimer** y **vascular**','**Cuerpos de Lewy** y **frontotemporal**']},
 {q:'¿Qué mecanismo comparten la mayoría de las enfermedades neurodegenerativas?',r:['**Agregados de proteínas mal plegadas** que llevan a la **muerte celular**']},
 {q:'Completa la tabla de la prevención.',c:['A quién','Qué se hace'],l:[['Primaria','población general **sin la enfermedad**','**actividad física, dieta sana, controlar la HTA**, no fumar'],['Secundaria','**deterioro cognitivo leve**','**diagnóstico temprano** y seguimiento'],['Terciaria','**demencia leve-moderada**','**rehabilitación y estimulación cognitiva**, ayuda a cuidadores']]}]}
],
[ /* ——— examen 9 ——— */
{t:2,e:'Población de una comarca por edades: 0-14 años, 12.000; 15-19, 4.000; 20-29, 10.000; 30-49, 32.000; 50-64, 20.000; 65 y más, 22.000. Total, 100.000.',s:[
 {q:'Calcula el índice de Friz e interprétalo.',r:['Menores de 20 / 30-49 años × 100 = 16.000 / 32.000 × 100 = **50**','Menos de 60: población **vieja**']},
 {q:'Calcula el índice de Sundbärg e interprétalo.',r:['La base, 15-49 años: 4.000 + 10.000 + 32.000 = **46.000**','X1 = 12.000 / 46.000 × 100 = **26,1** · X2 = 42.000 / 46.000 × 100 = **91,3**','X1 < X2: población **regresiva**']},
 {q:'Calcula la dependencia total.',r:['(12.000 + 22.000) / 66.000 × 100 = **51,5 %**']},
 {q:'Calcula el índice de vejez y el de envejecimiento.',r:['Vejez (mayores de 65 / **total**): 22.000 / 100.000 = **22 %**','Envejecimiento (mayores de 65 / **niños**): 22.000 / 12.000 = **183 %**']},
 {q:'¿Qué forma tendrá su pirámide?',r:['**Regresiva** (bulbo): base estrecha, más ancha arriba']}]},
{t:5,e:'El método y la muestra.',s:[
 {q:'Completa la tabla de los tipos de muestreo.',c:['Cómo se eligen'],l:[['Aleatorio simple','de una lista, **al azar**'],['Aleatorio sistemático','el primero al azar y el resto a **intervalos constantes**'],['Estratificado','se divide la población en **estratos** y se elige al azar en ellos'],['Por conglomerado','grupos **heterogéneos** divididos en grupos **homogéneos**'],['No aleatorio','**selección intencionada**: más sesgos']]},
 {q:'¿Qué diferencia hay entre población y muestra?',r:['Población: el conjunto sobre el que se quieren **sacar conclusiones**','Muestra: un **subconjunto** accesible, que debe ser **representativo**']},
 {q:'Ordena las etapas del método científico.',r:['**Problema** → **hipótesis** → **recogida y análisis** de los datos','→ **confrontarlos** con la hipótesis → **conclusiones** → nuevas predicciones']},
 {q:'¿En qué se diferencian la fase descriptiva y la analítica del método epidemiológico?',r:['Descriptiva: **tiempo, lugar y persona** (qué, quiénes, dónde, cuándo)','Analítica: **comprueba hipótesis** (cómo, por qué)']}]},
{t:13,e:'La transmisión de las enfermedades.',s:[
 {q:'Completa la tabla de la clasificación epidemiológica.',c:['Cómo se transmite','Un ejemplo'],l:[['Fecal-oral','**agua y alimentos** contaminados con **heces**','**hepatitis A**, salmonelosis…'],['Cutáneo-mucosa','**contacto directo** por la piel o las mucosas','**herpes**, hepatitis B, VIH…'],['Aerógena','sale y entra por las **vías respiratorias**','**neumococo**, meningococo…'],['Por artrópodo','un **vector** la transmite','**paludismo**, dengue, peste…']]},
 {q:'¿Qué 2 requisitos tiene la transmisión indirecta?',r:['Que el agente **sobreviva** un tiempo fuera del reservorio','Que haya un **vehículo o vector**']},
 {q:'¿Qué diferencia hay entre un vector mecánico y uno biológico?',r:['Mecánico: **solo transporta** el agente','Biológico: el agente **se reproduce dentro** del vector']},
 {q:'Define antroponosis y zoonosis.',r:['Antroponosis: de **humano a humano**','Zoonosis: de **animales a personas**, y viceversa']}]},
{t:15,e:'La transmisión y la prevención del VIH.',s:[
 {q:'¿Qué líquidos lo transmiten?',r:['**Sangre**, **semen** y líquido preseminal','Secreciones **vaginales** y rectales, y **leche materna**']},
 {q:'¿En qué 3 momentos pasa de madre a hijo?',r:['En el **embarazo** (placenta)','En el **parto**','Después, con la **lactancia**']},
 {q:'Cita 4 medidas para evitarlo.',r:['**Tratamiento antirretroviral** a la madre','**Cesárea** si hay más de 1.000 copias/ml','**Tratamiento al niño**','**No dar el pecho**']},
 {q:'¿Qué es la PrEP?',r:['**Profilaxis preexposición**: medicamentos que toman las personas en riesgo **para no contraerlo**']},
 {q:'¿Es lo mismo VIH que SIDA?',r:['**No**: el VIH es el **virus** y el SIDA la **fase final**, con manifestaciones clínicas','**No todos** los portadores del VIH desarrollan SIDA']}]}
],
[ /* ——— examen 10 ——— */
{t:11,e:'Se sortea a 200 pacientes con periodontitis: 100 usan un colutorio nuevo y 100 un placebo idéntico. Ni ellos ni los odontólogos saben qué recibe cada uno. A los 6 meses mejoran 60 con el colutorio y 40 con el placebo.',s:[
 {q:'¿Qué tipo de estudio es? Descríbelo con precisión.',r:['**Ensayo clínico controlado**, terapéutico','**Aleatorizado** y **en paralelo**','**Doble ciego**']},
 {q:'Calcula el RR de mejorar e interprétalo.',r:['0,60 / 0,40 = **1,5**','Con el colutorio la probabilidad de mejorar es un **50 % mayor**']},
 {q:'¿Qué debe saber el paciente para dar su consentimiento informado?',r:['Que es un **proyecto experimental**, con asignación **aleatoria**','Que ni él ni el médico **saben qué recibe**','Los **efectos secundarios**','Que puede **no participar o abandonar** en cualquier fase']},
 {q:'¿Quién lo aprueba antes de empezar y qué declaración fija los principios éticos?',r:['El **comité de ética**','La **Declaración de Helsinki**']},
 {q:'Cita 2 ventajas y 2 desventajas.',r:['Una ventaja: la **mejor evidencia** de causa-efecto','Otra: el azar **controla los factores** que influyen, examina efectos adversos, o es repetible','Una desventaja: **costoso** o con un seguimiento largo','Otra: **muestras muy seleccionadas**, cuestiones éticas o falta de adherencia']}]},
{t:7,e:'La causalidad en epidemiología.',s:[
 {q:'Cita y explica 5 criterios de causalidad.',r:['**Fuerza de asociación**: más incidencia en expuestos que en no expuestos','**Secuencia temporal**: la causa va **antes** que la enfermedad','**Dosis-respuesta**: a más exposición, más enfermedad','**Consistencia**: otros estudios y poblaciones dan resultados similares','**Plausibilidad biológica** (o coherencia, especificidad, experimentabilidad, analogía)']},
 {q:'¿Qué 3 condiciones debe cumplir un factor de riesgo?',r:['Estar **asociado estadísticamente** a la enfermedad','**Precederla**','Que la asociación **no se deba a un error**']},
 {q:'Completa la tabla.',c:['Descriptiva','Analítica'],l:[['Qué hace','mide la **frecuencia y la distribución** (tiempo, lugar, persona)','**explica la causa** y mide la asociación'],['Un estudio típico','**transversal**','**cohortes** o casos y controles']]}]},
{t:16,e:'Un odontólogo sin vacunar se pincha con la aguja de un portador de hepatitis B.',s:[
 {q:'¿En qué fluidos hay más virus?',r:['**Sangre, suero** y exudados de heridas']},
 {q:'Si se contagia, ¿cómo puede evolucionar la hepatitis aguda?',r:['**90 %**: curación','**1 %**: fulminante','**9 %**: HBsAg **más de 6 meses** (puede ser portador o tener hepatitis crónica)','La crónica puede llevar a **cirrosis y carcinoma**']},
 {q:'¿Qué vacuna le faltaba y cómo es?',r:['La de la **hepatitis B**: inactivada, intramuscular, **3 dosis**']},
 {q:'Cita 2 medidas más para evitar el contagio en la clínica.',r:['**Esterilizar** el material','Eliminar bien los **residuos punzocortantes**']},
 {q:'¿En qué se diferencian las hepatitis A y E de las B, C y D?',r:['A y E: **fecal-oral**, incubación corta, **no se hacen crónicas**','B, C y D: **parenteral**, incubación larga, **sí se hacen crónicas**']}]},
{t:1,e:'La prevención y los determinantes de la salud.',s:[
 {q:'Completa la tabla de los 3 niveles de prevención.',c:['Otro nombre','Estrategias'],l:[['Primaria','**universal**','**promoción, educación y protección** de la salud'],['Secundaria','**selectiva**','**detección temprana** e intervención breve'],['Terciaria','**indicada**','**tratamiento, rehabilitación** y prevención de secuelas']]},
 {q:'Cita los 4 determinantes de Lalonde.',r:['**Biología** y **medio ambiente**','**Sistema de salud** y **estilo de vida**']},
 {q:'¿Cuál pesa más y cuál se lleva casi todo el gasto?',r:['Pesa más el **estilo de vida**','Casi todo el gasto va al **sistema sanitario**, el que menos pesa']},
 {q:'¿Qué diferencia hay entre medicina preventiva y predictiva?',r:['Preventiva: **conservar y mejorar** la salud para no perderla','Predictiva: detecta la **predisposición genética** en la etapa **presintomática**']},
 {q:'¿Qué demostró John Snow?',r:['Que el **cólera** de Londres seguía al **agua**: las casas enfermas la recibían de la **desembocadura del Támesis**']}]}
],
[ /* ——— examen 11 ——— */
{t:18,e:'Los estilos de vida y la promoción de la salud.',s:[
 {q:'¿Qué es el estilo de vida, según la OMS?',r:['Una **forma general de vida**: la interacción entre las **condiciones de vida** y los **patrones individuales de conducta**','La determinan factores **socioculturales** y **características personales**']},
 {q:'¿Qué es la promoción de la salud y qué documento la definió?',r:['Dar a la gente los medios para **mejorar su salud** y tener más **control** sobre ella','La **Carta de Ottawa**, de **1986**']},
 {q:'Da las 4 características del estilo de vida.',r:['Es **conductual y observable**','Se **mantiene en el tiempo**: son hábitos','Es una **combinación de conductas**','Las conductas tienen algunas **causas en común**']},
 {q:'¿Sobre qué 6 cosas se interviene?',r:['**Actividad física** y sedentarismo, y **alimentación**','**Tabaquismo** y **alcohol**','**Lesiones no intencionales** y **bienestar emocional**']},
 {q:'¿Qué hacen los hidratos de carbono simples en la sangre? ¿Y en exceso?',r:['Se digieren rápido: **pico de glucosa** y liberación rápida de **insulina**','En exceso: **diabetes**, aterosclerosis y **obesidad**']},
 {q:'Compara las grasas.',c:['Saturadas','Insaturadas'],l:[['A temperatura ambiente','**sólidas**','**líquidas**'],['Origen, sobre todo','**animal**','**vegetal**']]}]},
{t:4,e:'Un equipo quiere conocer la salud bucodental de los mayores de una comunidad: les pasa un cuestionario y consulta los registros.',s:[
 {q:'¿Qué es un sistema de información sanitaria?',r:['Un sistema dinámico de **vigilancia continua** sobre mortalidad, morbilidad y factores de riesgo','Estima la **magnitud** y la **tendencia** de los problemas de salud']},
 {q:'Clasifica los sistemas según de dónde sale la información.',c:['De base poblacional','De los servicios sanitarios'],l:[['De quién sale','de **cada persona** o de una **muestra representativa**','de sus **usuarios**'],['Un registro','**mortalidad**, nacimientos…','conjunto mínimo de datos **hospitalarios**'],['Una notificación','**accidentes** de tráfico o laborales','**EDO**, toxicomanías…']]},
 {q:'¿Cómo deben ser las preguntas del cuestionario? Da 4 rasgos.',r:['**Cerradas**, con opciones excluyentes','**No ambiguas**','**Cortas**, sin juicios de valor','**Sencillas** y en orden lógico']},
 {q:'Distingue la fiabilidad y la validez.',r:['Fiabilidad: repite **los mismos resultados** si se aplica otra vez','Validez: mide **lo que se pretende medir**']},
 {q:'¿Para qué sirve una escala de Likert? Pon un ejemplo de odontología.',r:['Convierte algo **subjetivo** en un **número**','El **GOHAI**, el índice de salud oral geriátrico: de siempre = 1 a nunca = 5']},
 {q:'¿Con qué urgencia se declara cada enfermedad?',c:['Declaración'],l:[['Cólera, rabia','**urgente**'],['Hepatitis B','**no urgente**'],['Gripe, varicela','**semanal**']]}]},
{t:6,e:'En una residencia viven 200 mayores y 20 ya tienen caries de raíz. Se sigue a los demás durante 2 años y aparecen 27 casos nuevos: 20 entre los 80 que toman un fármaco que seca la boca y 7 entre los 100 que no lo toman.',s:[
 {q:'Calcula la prevalencia al inicio.',r:['Casos / población total = 20 / 200 = 0,10 → **10 %**']},
 {q:'Calcula la incidencia acumulada. ¿Por qué no se divide por 200?',r:['Casos nuevos / población en riesgo = 27 / 180 = 0,15 → **15 % en 2 años**','Los 20 que ya la tienen **no están en riesgo**: salen del denominador']},
 {q:'Completa la tabla 2×2.',c:['Con caries','Sin caries'],l:[['Con el fármaco','**20**','**60**'],['Sin el fármaco','**7**','**93**']]},
 {q:'Calcula el RR e interprétalo.',r:['RR = (20 / 80) / (7 / 100) = 0,25 / 0,07 = **3,57**','RR > 1: **factor de riesgo**, el riesgo es 3,57 veces mayor']},
 {q:'¿Qué diseño es y por qué no hace falta la OR?',r:['**Cohortes**: los grupos se forman por la **exposición** y se siguen en el tiempo','Aquí se puede calcular la **incidencia**; la OR es para **casos y controles**']},
 {q:'En otro grupo, 5 personas se siguen 2, 4, 6, 8 y 10 años y hay 3 casos nuevos. Calcula la densidad de incidencia.',r:['Suma de los tiempos: **30 personas-año**','3 / 30 = 0,1 → **10 casos por 100 personas-año**']}]},
{t:19,e:'Las causas del cáncer y su registro.',s:[
 {q:'¿Qué hace maligno a un tumor?',r:['**Invade** los órganos y tejidos','Se propaga a distancia: las **metástasis**, la principal causa de muerte por cáncer']},
 {q:'Da un ejemplo de cada tipo de carcinógeno.',c:['Ejemplo'],l:[['Físico','**rayos UV**, radiación ionizante'],['Químico','**amianto**, humo del tabaco, arsénico…'],['Biológico','**virus**, bacterias o parásitos']]},
 {q:'¿Qué cáncer causa cada agente?',c:['Cáncer'],l:[['VPH 16 y 18','**cuello uterino**, vulva, ano'],['VHB y VHC','**hígado**'],['VEB','**linfoma de Burkitt**, nasofaríngeo…'],['Helicobacter pylori','**estómago**']]},
 {q:'Un paciente fuma y bebe alcohol. ¿Qué cánceres le amenazan más y por qué?',r:['**Cavidad oral**, faringe, laringe y **esófago**','Hay **sinergismo**: el alcohol **multiplica** el efecto del tabaco']},
 {q:'¿Cómo se reconoce una forma hereditaria?',r:['**Agregación familiar** e **inicio precoz**','A menudo es **bilateral** o multifocal']},
 {q:'¿Para qué sirve un registro poblacional de cáncer y de dónde saca los datos?',r:['Para conocer la **incidencia**, la prevalencia, la **supervivencia** y la mortalidad','De **hospitales**, **laboratorios** y **certificados de defunción**']}]}
]
]};
