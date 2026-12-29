# 14 · Técnicas de análisis en genética humana

Hecha con las diapositivas de un curso anterior de la misma asignatura.

## 1. De la función alterada al gen

**La idea del tema:** el análisis genético de un **fenotipo o una función biológica alterada** permite **identificar los genes implicados**.

### Los 2 tipos de alteraciones

| | Cromosómicas | Génicas |
|---|---|---|
| Tamaño de la mutación | **grande** | **pequeña o puntual** |
| Qué cambia | alteración **numérica o estructural** | **un nucleótido**, dentro de un gen |
| Origen o consecuencia | errores al formar el **gameto** o en las **primeras divisiones celulares** | consecuencia sobre la **proteína** sintetizada |
| Con qué se detecta | **cariotipo** y **FISH** | **PCR**, **RT-PCR** y **secuenciación** |

### Qué técnica para qué (las preguntas abiertas del final del tema)

| Quiero… | Técnica |
|---|---|
| detectar una mutación **cromosómica** | **cariotipo** y **FISH** |
| detectar una mutación **génica** | **PCR**, **RT-PCR** y **secuenciación** |
| **amplificar** un segmento de ADN | **PCR** |
| estudiar **muchos ARNm a la vez** | **microarrays** de expresión |
| **silenciar** un gen | **ARN de interferencia** |
| **cortar** un gen | **CRISPR-Cas9** |

- **Genómica:** el estudio del conjunto de los genes. Su técnica principal es la **secuenciación**.

## 2. La FISH (hibridación fluorescente in situ)

**Qué es:** la detección de **secuencias específicas de ADN** con **sondas**: ADN de **una sola hebra**, marcado con **fluoróforos**.

- **Cómo se une la sonda:** por **complementariedad** de los nucleótidos.
- **Sus 2 rasgos:** alta **sensibilidad** y alta **especificidad**.
- **Qué permite:** ver y distinguir los cromosomas y encontrar sus anomalías, como las **aneuploidías** (cambios en el **número** de cromosomas).
- **Sobre qué cromosomas:** en **metafase** o en **interfase**.

### Los 3 tipos de sondas

| Sonda | A qué se une |
|---|---|
| **Específica de locus** | a **una región concreta** de un cromosoma |
| **Centromérica o telomérica** | a las **secuencias repetidas** de los centrómeros o telómeros |
| **De cromosomas completos** | colección de sondas, específicas de **cada cromosoma** → **cariotipo espectral** |

### Los pasos (figura)

1. **Preparar** los cromosomas metafásicos en un portaobjetos.
2. **Marcar** la sonda.
3. **Desnaturalizar** el ADN cromosómico.
4. **Hibridar** la sonda con él.
5. **Ver** el resultado en un **microscopio de fluorescencia**.

- (d) **Fotos:** cromosoma 8, translocación t(11;22), telómeros y centrómeros, cariotipo espectral.

### En odontología

- **Microbiota oral:** centenares de especies bacterianas que viven en **simbiosis** con el huésped; en determinadas condiciones, causan enfermedades.
- **Uso:** sobre todo en **investigación**, cuando los microorganismos son **difíciles o imposibles de cultivar** o el **material es insuficiente** (virus con pocas copias).
- (d) **Foto de una biopelícula de la lengua:** epitelio humano en el centro (gris), *Actinomyces* (rojo) cerca del centro y *Streptococcus* (verde) en la corteza exterior.

## 3. La PCR (reacción en cadena de la polimerasa)

**Qué es:** una técnica de hibridación que **amplifica un segmento de ADN** mediante **cebadores** (primers).

### Los 6 componentes

| Componente | Para qué |
|---|---|
| **ADN a amplificar** | es el molde |
| **Cebadores** (primers, iniciadores) | indican **el inicio de la síntesis** de la nueva cadena |
| **dNTP** | los 4 desoxinucleótidos trifosfato: los **monómeros** de las cadenas nuevas |
| **ADN polimerasa termostable** | sintetiza y **resiste temperaturas elevadas**: la **Taq polimerasa**, de la bacteria *Thermus aquaticus* |
| **Tampón** específico | — |
| **Agua** | — |

### Los 3 pasos de cada ciclo

| Paso | Temperatura (figura) | Qué ocurre |
|---|---|---|
| 1. **Desnaturalización** | **94-95 ºC** | se **separan las 2 hebras** del ADN |
| 2. **Alineamiento** | **55-65 ºC** | los **cebadores hibridan** con las cadenas |
| 3. **Polimerización** | **72 ºC** | los cebadores **se extienden** con los nucleótidos que dicta la cadena molde |

- **Cuántas veces:** hasta **30-35 ciclos**, automatizados en un **termociclador**.

### Una amplificación exponencial

**Copias tras n ciclos = 2ⁿ** (por cada molécula de partida)

- Tras 1, 2, 3 y 4 ciclos: **2, 4, 8 y 16** copias. Se obtienen millones.
- (d) La figura llega a 2³⁵ = «34 billones»; en español son unos 34.000 millones.

### Las 2 evoluciones de la técnica

| | RT-PCR | qPCR |
|---|---|---|
| Nombre | PCR de **transcripción inversa** | PCR **cuantitativa** o **en tiempo real** |
| Qué hace | parte del **ARNm**: lo retrotranscribe a **ADN complementario (ADNc)**, que se amplifica | **amplifica y detecta a la vez**, por fluorescencia |
| Para qué | estudiar la **expresión génica** | **medir la cantidad** de ADN en cada momento: la fluorescencia es **proporcional** al ADN formado |

- **Cómo detecta la qPCR:** con un colorante que se intercala en el ADN (**SYBR Green**) o con **sondas específicas** con colorante (**TaqMan**).
- (d) **Curva de la qPCR:** fase exponencial, fase lineal y meseta (plateau); el umbral corta la fase exponencial.
- **En odontología:** sobre todo en investigación y cada vez más en la clínica: casos **complejos de diagnosticar** y detección de **bacterias periodontales**.

## 4. Las técnicas ómicas

**Qué estudian:** la **totalidad** de los genes, ARNm, proteínas o metabolitos de un organismo o un ecosistema.

| | Genómica | Transcriptómica |
|---|---|---|
| Qué estudia | el **genoma**: el conjunto completo de las **secuencias de ADN** | el **transcriptoma**: el conjunto completo de los **genes expresados** |
| Qué alteraciones muestra | las de **los genes** | las de **su expresión** |
| Técnica | **secuenciación** | **microarrays** de expresión |

- **El transcriptoma varía** según las condiciones de la célula o del tejido.
- (d) Otras ómicas de la figura: proteómica, metabolómica, farmacogenómica y toxicogenómica.

## 5. La secuenciación del ADN

**Por qué es la reina:** es el análisis **más completo y directo** del ADN. Detecta **todas las variaciones** de un fragmento, **codificante o no**.

### El método de Sanger (o de los dideoxinucleótidos)

Es el más empleado tradicionalmente.

- **ddNTP:** nucleótido modificado al que le **faltan dos grupos -OH**.
- **Terminación de la cadena:** cuando entra un ddNTP, la ADN polimerasa **no puede enlazar más nucleótidos** y la síntesis se detiene.
- **Cómo se hace:** **4 reacciones separadas**, cada una con un ddNTP distinto → **PCR** → **electroforesis** → lectura.

### La secuenciación automática, paso a paso

Cada ddNTP lleva un **fluorocromo diferente**.

1. **PCR:** en cada tubo quedan tantas longitudes de cadena como posiciones donde entró el ddNTP.
2. **Electroforesis:** las 4 reacciones se mezclan en **un mismo pocillo** del gel.
3. **Detector láser:** mide la fluorescencia de las bandas.
4. **Perfil de fluorescencias:** da la secuencia del fragmento.

### El genoma entero

**No se puede secuenciar de una vez:** se leen **fragmentos cortos** (lecturas) y se **ensamblan** con herramientas **bioinformáticas**.

- **En odontología:** el **microbioma oral**, el conjunto de **genes** de los microorganismos de la boca, en **salud** y en **enfermedad** (caries, periodontitis).

## 6. Los microarrays de expresión

**Para qué:** ver qué genes **se expresan de forma diferente** en varias condiciones (sanos/enfermos, mutantes/salvajes, tratados/no tratados). Analizan **miles de ARN a la vez**.

- **Cómo son:** soportes de **nylon, vidrio o sílice** con muchas **sondas** (oligonucleótidos complementarios de los ARN buscados) en poca superficie.
- **En qué se basan:** en la **hibridación**: si hay complementariedad, **unión**; si no, no.
- **Cómo se leen:** la **fluorescencia** indica el nivel de hibridación; se mide por **análisis de imagen**.
- (d) «La sonda se marca con un fluoróforo (por ejemplo la biotina)», dice el curso; en realidad se marca el **ARN de la muestra**, como en la figura, y la biotina sirve para fijar el colorante.

## 7. Manipular los genes

| | ARN de interferencia | CRISPR-Cas9 |
|---|---|---|
| Qué hace | **silencia** un gen (**inactivación** génica) | **corta** el ADN (**edición** génica) |
| Sobre qué actúa | el **ARNm** | el **ADN** |
| Quién corta | el complejo **RISC** | la proteína **Cas9** |

### El ARN de interferencia, paso a paso

**Objetivo:** inhibir la síntesis de una **proteína** y prevenir así una enfermedad.

1. Se introduce ARN de **doble cadena**, homólogo al ARNm que se quiere silenciar.
2. **Dicer**, un complejo enzimático del citoplasma, lo corta en pequeños **ARNsi**.
3. Los ARNsi forman el complejo **RISC**, que los lleva hasta el **ARNm complementario**.
4. **RISC corta el ARNm**, que se degrada: no hay proteína.

### CRISPR-Cas: la defensa de las bacterias

- **Quién lo descubrió:** **Francisco Mojica** (Universidad de Alicante), entre 1993 y 2005, en arqueas de las salinas de **Santa Pola**.
- **Las siglas:** repeticiones **palindrómicas** cortas agrupadas y regularmente interespaciadas.

| Segmento | Qué es |
|---|---|
| **CRISPR** | secuencias **palindrómicas** que se repiten regularmente |
| **Espaciadoras** | ADN **único** entre las repeticiones, homólogo a **ADN vírico**: el recuerdo de infecciones pasadas |
| **Cas** | genes que codifican la proteína Cas, las **tijeras** que cortan el ADN del virus |

**Las 3 fases de la defensa:**

1. **Adquisición:** el ADN del virus se integra como **espaciador**.
2. **Expresión:** los espaciadores dan un precursor y luego ARN individuales (**crRNA**).
3. **Interferencia:** el crRNA se une a **Cas** y le indica **dónde cortar**.

- **Resultado:** las bacterias con esos espaciadores son **resistentes** al virus. Es una defensa **adaptativa**.

### CRISPR como herramienta

**Qué permite:** cortar y pegar segmentos de ADN **en cualquier célula** (edición genética).

- **5 campos:** industria **alimentaria** (agricultura transgénica) · cambios **ecológicos** (mosquitos y malaria) · **investigación** y biotecnología · **medicina** (terapia génica, cáncer) · **embriones humanos** (viable, pero no del todo segura y con conflictos éticos).
- (d) **Figura:** el ARN guía se une al ADN diana y Cas9 corta las 2 hebras. Sin molde de reparación, el gen queda inactivado; con molde, recupera la secuencia correcta.
