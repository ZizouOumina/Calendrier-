# 6 · Medidas de asociación y contraste de hipótesis

## 1. Los 3 tipos de medidas

| | De frecuencia | De asociación (o efecto) | De impacto |
|---|---|---|---|
| Qué cuantifica | la **ocurrencia** de un fenómeno de salud en una población | la **relación** entre la exposición (variable independiente) y la enfermedad o resultado (dependiente) | las **consecuencias** de exponerse a un factor de riesgo |
| Medidas | incidencia/prevalencia, incidencia acumulada, tasas de incidencia y de prevalencia | **RR** y **OR** (razón de momios) | **fracción o riesgo atribuible** |

- **Riesgo atribuible:** el **exceso de riesgo** de los expuestos frente a los no expuestos.

## 2. Las medidas de frecuencia

### La incidencia

**Qué es:** el n.º de **casos nuevos** de una enfermedad que se desarrollan en una población en un **período determinado**.

**2 medidas:** la **incidencia acumulada** (IA) y la **tasa o densidad de incidencia** (DI o TI).

### Incidencia acumulada (IA)

**Qué es:** la **proporción de individuos sanos** que desarrollan la enfermedad en un período concreto.

**IA = casos nuevos durante el seguimiento / población en riesgo al inicio**

**Ejemplo:** 431 varones sanos de 40-59 años, seguidos 6 años; 10 casos de cardiopatía isquémica.

- IA = 10 / 431 = 0,023 → **2,3 % en 6 años**.

### Tasa o densidad de incidencia (DI o TI)

**DI = casos nuevos en el seguimiento / suma de los tiempos individuales de observación**

- **Qué cambia respecto a la IA:** el denominador son **personas-tiempo**; la IA divide por la **población en riesgo**.

**Ejemplo con las 2 medidas:** 8 mujeres postmenopáusicas con tratamiento hormonal, seguidas hasta 20 años (A 20, B 10, C 15, D 15, E 4, F 6, G 7 y H 7 años); 3 casos de enfermedad coronaria (B, E y H).

1. IA = 3 / 8 = 0,375 → **37,5 % durante 20 años**.
2. Personas-tiempo = 20 + 10 + 2 × 15 + 4 + 6 + 2 × 7 = **84**.
3. DI = 3 / 84 = 0,035 → **3,6 casos nuevos por 100 personas-año**.

### Prevalencia (P)

**Qué es:** la **proporción** de individuos que **padecen** una enfermedad en un **momento o periodo determinado**.

**P = casos en un momento dado / población total en ese momento**

**Ejemplo:** 111 personas con obesidad (IMC ≥30) en una muestra aleatoria de 270 habitantes de 65 y más años.

- P = 111 / 270 = 0,411 → **41,1 %**.

## 3. Las medidas de asociación: RR y OR

### Qué mide cada una y en qué estudios se usa

| | Riesgo relativo (RR) | Odds ratio (OR) |
|---|---|---|
| Otro nombre | razón de riesgos o de incidencias acumuladas | **razón de posibilidades** o de momios |
| Qué mide | la **probabilidad de desarrollar la enfermedad** (incidencia) en **expuestos respecto a no expuestos**: cuánto más (o menos) riesgo tienen | las posibilidades («odds») de **haber estado expuesto** en el grupo **con la enfermedad frente al grupo sin ella** |
| Ejemplo del curso | fumadores: probabilidad **10 veces mayor** de cáncer de pulmón | con cáncer de pulmón: **10 veces más probable** ser fumador |
| Diseños | **cohortes** y **ensayos clínicos** (y transversales) | **casos y controles**; se usa si **no se puede calcular la incidencia** |
| Cómo se escogen los grupos | **por exposición** (expuestos / no expuestos), **seguidos en el tiempo** esperando el resultado | **por el resultado**: enfermos (casos) y sanos (controles), cuya **exposición se revisa** |

- En los estudios **transversales** sirven **los dos** (RR y OR).

### La tabla 2×2 y las fórmulas

| | Enfermos | No enfermos |
|---|---|---|
| Expuestos | **a** | **b** |
| No expuestos | **c** | **d** |

**RR = [a / (a + b)] / [c / (c + d)]**

- Es la **incidencia en expuestos** / **incidencia en no expuestos**.

**OR = (a × d) / (b × c)**

- Es (casos expuestos × controles no expuestos) / (controles expuestos × casos no expuestos).

### Cómo se lee el resultado

| Valor | Qué indica (RR u OR) | Ejemplo de RR | «Recuerda» para la OR |
|---|---|---|---|
| >1 | **factor de riesgo** | RR 2,00: el riesgo **se duplica** (100 % más) | la exposición es **mayor** en el grupo con la enfermedad |
| =1 | **no hay asociación** | RR 1,00: **mismo riesgo** | no hay asociación |
| <1 | **factor de protección** | RR 0,70: **30 % menos** riesgo | la exposición es **menor** en el grupo con la enfermedad |

### Ejercicios de RR resueltos

**Agua contaminada y diarrea:** comunidad de 1705 habitantes con 150 casos de diarrea: 127 entre los 805 que tomaron agua contaminada y 23 entre los 900 que no.

| | Con diarrea | Sanos | Total |
|---|---|---|---|
| Expuestos | 127 | 678 | **805** |
| No expuestos | 23 | 877 | **900** |
| Total | **150** | **1555** | **1705** |

- RR = (127 / 805) / (23 / 900) = **6,18** (el curso; exacto: 6,17).

**«Calcula RR», tabaco y enfermedad coronaria:** 84 enfermos de 3.000 fumadores y 87 de 5.000 no fumadores.

1. Fumadores: 84 / 3.000 = 0,028 → **28 por 1.000**.
2. No fumadores: 87 / 5.000 = 0,0174 → **17,4 por 1.000**.
3. RR = 28 / 17,4 = **1,61**.

### Ejercicios de OR resueltos

**Cáncer de pulmón y tabaco (casos y controles):**

| | Casos | Controles |
|---|---|---|
| Fumaban | 37 | 21 |
| No fumaban | 13 | 29 |
| Total | **50** | **50** |

- OR = (37 × 29) / (21 × 13) = **3,9** → estar expuesto a fumar es **3,9 veces más probable en los casos** que en los controles.

**«Calcula OR», estrógenos y cáncer de endometrio:**

| | Con cáncer | Sin cáncer |
|---|---|---|
| Usaban estrógenos | a = 55 | b = 19 |
| No los usaban | c = 128 | d = 164 |
| Total | **183** | **183** |

- OR = (55 × 164) / (19 × 128) = **3,71**.

### Resumen: la medida de asociación de cada diseño

| Diseño | Medidas de asociación |
|---|---|
| Cohortes y ensayos clínicos | **RR** y **razón de tasas** (de densidad de incidencias) |
| Transversales | **razón de prevalencias** y **razón de momios de prevalencia** |
| Casos y controles | **razón de momios** |

## 4. De la muestra a la población

### Por qué se trabaja con una muestra

- **No se puede estudiar a toda la población:** se analiza una **muestra representativa** (extraída **al azar**) para **inferir** lo que pasa en la población.
- **La estadística inferencial** no pretende demostrar verdades absolutas, sino **estimar con incertidumbre**.

### La significación estadística

**Para qué sirve:** para valorar si la **diferencia observada en la muestra** refleja una **diferencia real en la población** o se debe al **azar**.

- Aquí, **diferencia = asociación**: la diferencia de incidencia entre expuestos y no expuestos.
- **No implica importancia clínica:** dice que la diferencia probablemente no se debe al azar, no si importa clínicamente. Ej.: **RR = 1,02 con p < 0,001**, estadísticamente significativo, pero **clínicamente irrelevante**.

## 5. El contraste de hipótesis

### Los pasos, en orden

1. **Pregunta** de investigación.
2. Plantear **H0 y H1**.
3. Fijar el **nivel de significación** (antes del test).
4. Elegir el **test** según el tipo de variables.
5. El test **calcula p**.
6. **Decidir sobre H0** y concluir.

### Hipótesis nula e hipótesis alternativa

| | Hipótesis nula (H0) | Hipótesis alternativa (H1) |
|---|---|---|
| Qué dice | **no hay asociación** | **hay asociación** |
| Ejemplo: tabaco y cáncer de pulmón | fumar **NO** aumenta el riesgo | fumar **SÍ** lo aumenta |

- Son **excluyentes**: rechazar una implica aceptar la otra.

### El nivel o grado de significación

- **Cuándo se fija:** **antes del test**.
- **Valor:** normalmente **0,05 (5 %)**.
- **Qué significa:** aceptamos como máximo un **5 % de probabilidad** de concluir que hay asociación cuando no existe, es decir, de **rechazar H0 siendo cierta**.

### El test estadístico

- Todos los test **parten de que H0 es cierta** y buscan evidencia suficiente para **rechazarla**.
- **Se elige según el tipo de variables:** en el ejemplo, 2 cualitativas (fumar sí/no, cáncer sí/no) → **χ² (chi cuadrado)**.

### El valor p (grado de significación estadística)

Cuanto **menor** es p, **menos probable** es que la diferencia se deba al **azar** (más evidencia de que es real).

| Resultado | Decisión |
|---|---|
| **p < 0,05** | **rechazamos H0** y aceptamos H1 (asociación **real**) |
| **p ≥ 0,05** | **no podemos rechazar H0** |

**Ejemplo paradigmático:** 2 cohortes de 1000 personas, seguidas 10 años; cáncer de pulmón en 60 fumadores y en 40 no fumadores.

1. RR = (60 / 1000) / (40 / 1000) = 0,06 / 0,04 = **1,50** → riesgo un **50 % mayor** en fumadores.
2. El test da p = 0,04 → p < 0,05 → **se rechaza H0**.
3. **Conclusión:** la asociación tabaco-cáncer es **estadísticamente significativa** (RR = 1,5).

### Los errores tipo I y tipo II

| | Error tipo I (α) | Error tipo II (β) |
|---|---|---|
| Qué es | **rechazar H0 siendo cierta** | **no rechazar H0 siendo falsa** |
| Resultado | **falso positivo** | **falso negativo** |
| Ejemplo: medicamentos A y B para bajar el colesterol | A = B, p = 0,03: decimos que A es mejor | A > B, p = 0,18: concluimos A = B |
| Probabilidad, por consenso | **α = 0,05** | **β = 0,2** |
| 1 menos esa probabilidad | **1 − α = nivel de confianza = 0,95 (95 %)** | **1 − β = potencia estadística = 0,8 (80 %)** |

## 6. El intervalo de confianza (IC)

### Qué es

**Definición:** **rango de valores** donde se estima que está la **verdadera magnitud** de una asociación, con un **nivel de confianza** (habitualmente **95 %**).

**Qué significa ese 95 %:** repitiendo el estudio muchas veces, **~95 % de los IC** incluirían el **verdadero valor**.

### «Idea clave»: qué dice p y qué dice el IC 95 %

| Valor p | IC 95 % (complementario a p) |
|---|---|
| **si existe asociación** (real o debida al azar) | la **magnitud** de la asociación o efecto en la población y la **precisión** de la estimación |

### Cómo se calcula

**IC = estimación puntual ± margen de error**

- **Estimación puntual:** lo obtenido en la muestra.
- **Margen de error:** depende del **error estándar** y del **nivel de confianza**.
- **Ejemplo:** 2,50 ± 0,40 → IC 95 % = **(2,10 ; 2,90)**.

**IC 95 % para una media = X̄ ± 1,96 × s / √n**

- **X̄:** media muestral · **s:** desviación estándar muestral · **n:** tamaño de la muestra.

### Los 3 factores de los que depende su amplitud

- **↑ tamaño muestral (n)** y **↓ variabilidad** → ↓ error estándar → IC **más estrecho** → **↑ precisión**.
- **↑ nivel de confianza** → ↑ margen de error: en anchura, IC 90 % < 95 % < 99 %.

### Cómo se interpreta

**Ejemplo tabaco-cáncer de pulmón: RR = 1,50 (IC 95 %: 1,02–2,22).**

- En la población, el riesgo en fumadores es **entre 1,02 y 2,22 veces mayor** que en no fumadores (95 % de confianza).
- Es **estadísticamente significativo**: el IC 95 % **no incluye el 1**, luego **p < 0,05**.

**La anchura indica la precisión.** Cuanto más **estrecho**, más precisión; cuanto más **amplio**, más incertidumbre.

| RR = 1,50 con IC 95 % | Anchura | Estimación |
|---|---|---|
| 1,40–1,60 | **muy estrecho** | **muy precisa** |
| 1,10–3,40 | **muy amplio** | **poco precisa** |
