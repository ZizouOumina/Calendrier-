# 8 · Estudios de casos y controles

## 1. Qué son y para qué sirven

**Qué son:** diseños **observacionales analíticos** que comparan la **frecuencia de exposición previa** a un factor de riesgo entre dos grupos:

- **Casos:** con el **efecto o la enfermedad**.
- **Controles:** **en riesgo de enfermar**, pero **sin ella**.

**Dirección:** **no** siguen la dirección causal habitual. Desde el **presente** se mira **hacia atrás** la exposición de casos y controles.

**Por qué son «retrospectivos»:** porque empiezan cuando **ya han ocurrido la enfermedad y la exposición**, no porque se siga a los sujetos.

### Las 6 ventajas o usos

1. Enfermedades **poco frecuentes**.
2. Enfermedades de **larga latencia**.
3. **Exposiciones poco frecuentes**, siempre que estén asociadas a la enfermedad.
4. **Varios factores de riesgo** de **una sola enfermedad**.
5. Duración relativamente **corta**.
6. **Muestra menor**.

### Las 5 desventajas

1. **Errores sistemáticos** fáciles, en la selección y al recoger la información.
2. A veces, **secuencia temporal** difícil.
3. Malos para **varias enfermedades a la vez**.
4. **No dan incidencia ni prevalencia**.
5. A veces, **control adecuado** difícil.

## 2. Los casos

### Cómo se identifican

**Lo imprescindible:** un **criterio diagnóstico muy claro y preciso**.

| | Casos incidentes | Casos prevalentes |
|---|---|---|
| Qué son | **nuevos diagnósticos** desde el comienzo del estudio | **ya existían** al empezar |
| Carácter | **prospectivo** | **retrospectivo** |

- (d) **Todo el espectro de gravedad:** riesgo de **clasificar mal** (sanos como casos leves, y viceversa).
- (d) **Solo formas graves:** menos error, pero cuesta reunirlos y **limita la generalización**.
- (d) **Definición estándar:** siempre que exista y sea adecuada.

### De dónde salen

| | De hospitales o clínicas (hospital-based) | De población general (population-based) |
|---|---|---|
| Cómo | de **uno o muchos** hospitales | **muestra al azar** |
| A favor | **más fácil y barato** | refleja mejor la **prevalencia** y evita el sesgo de selección hospitalaria |
| En contra | **sesgo de selección** | **más caro y complicado** |

## 3. Los controles

### Qué son y qué deben cumplir

**Qué son:** sujetos **sin el problema investigado**.

**2 requisitos ideales:**

1. Exposición a factores de riesgo y de confusión **representativa** de quienes podrían ser casos.
2. Exposición **medible con precisión similar** a la de los casos.

**Por qué el grupo control es la clave:** debe ser **comparable a los casos** (misma probabilidad de exposición). Lo importante: que sea **representativo de la población de donde salen los casos**.

**A quién se excluye:** a quien **no puede enfermar** (ej.: ovarios extirpados, en un estudio de cáncer de ovario).

### De dónde salen

| | De población general | De población demandante (hospitales, ambulatorios) |
|---|---|---|
| Tiempo y dinero | **más** | menos |
| Sesgo de memoria | **más** | menos |
| Cooperación | **menos** cooperativos | más cooperativos |
| Ciego | **difícil** | más fácil |

- **El problema de la población demandante:** al **estar enfermos**, tienen más fácil algún **factor de riesgo** de la enfermedad.

### El emparejamiento (matching)

**Objetivo principal:** que casos y controles sean lo más **homogéneos** posible, **salvo en la exposición de interés**.

**3 beneficios:** controla las **variables confusas conocidas** · aumenta la **eficiencia estadística** · mejora la **validez de las comparaciones**.

**Ejemplo del curso, tabaco y cáncer de pulmón:** casos de **45-55 años** y controles de **25-35**.

- **Problema:** la **edad** sesgaría la probabilidad de diagnóstico (los mayores enferman más).
- **Solución:** **aparear por edad**; también por sexo biológico, antecedentes familiares o estilos de vida.

### Cuántos controles por caso

- **Si hay casos suficientes:** se suele elegir **1 por caso**.
- **Si hay pocos casos:** **más de 1** (↑ **potencia**; útil si el control es barato).
- **Por encima de 4:1:** la ganancia de potencia es **muy pequeña** para el coste.
- (d) **Dos grupos control:** sirven para valorar un **sesgo de selección**. Si ambos dan la **misma estimación**, se podría asumir que no lo hubo (salvo, remotamente, igual sesgo en ambos). Caro en tiempo y dinero.

## 4. Los sesgos

Casos y controles son **más vulnerables** a los sesgos que las cohortes. Hay **3 tipos**:

| Sesgo | Qué es |
|---|---|
| De selección | **falta de comparabilidad**: casos y controles difieren en sus **características basales** por cómo se eligen |
| De información (de observación, clasificación o medición) | **determinación incorrecta** de la exposición o del desenlace. Ej.: **sesgo de memoria** (los enfermos recuerdan sus experiencias de otra manera) |
| De análisis | ej.: el **sesgo de confusión**. Una **variable extraña** explica total o parcialmente el resultado aparente de una exposición, o **enmascara** una asociación verdadera |

### Las falacias de Berkson y de Neyman

| | Falacia de Berkson | Falacia de Neyman (de supervivencia) |
|---|---|---|
| Cuándo ocurre | con **controles hospitalizados** | con una **exposición ligada a la supervivencia** |
| Por qué | los **expuestos** al factor **ingresan más** | con **muertes precoces**, sobreviven y entran los **no expuestos**, que parecen **más prevalentes** |

## 5. La medida de asociación: la OR

### Por qué la OR y no el RR

- Parten de sujetos **ya enfermos**: **no se estima** la incidencia acumulada **ni el RR**.
- Usan la **OR** (razón de momios), **buen estimador del RR** cuando la **frecuencia de la enfermedad es baja** (se interpreta igual).

### Cómo se calcula

| | Casos | Controles |
|---|---|---|
| Expuestos | **a** | **b** |
| No expuestos | **c** | **d** |

**OR = (a / c) / (b / d) = (a × d) / (b × c)**

- Es la **odds de exposición en los casos** / **odds de exposición en los controles**.

### Cómo se lee

**Qué indica:** las veces que el suceso es **más probable en los casos** que en los controles.

| Valor | Qué significa |
|---|---|
| OR > 1 | **mayor riesgo** para los expuestos |
| OR = 1 | **no hay asociación** |
| OR < 1 | **menor riesgo**: factor **protector** |

### Ejercicio 1: dejar el tabaco y cáncer de faringe

728 pacientes; la exposición es **dejar de fumar**.

| | Casos | Controles | Total |
|---|---|---|---|
| Dejan el tabaco (expuestos) | 7 | 461 | **468** |
| Siguen fumando | 10 | 250 | **260** |
| Total | **17** | **711** | **728** |

1. Exposición en los casos: 7 / 17 ≈ **41 %**.
2. Exposición en los controles: 461 / 711 ≈ **65 %**.
3. OR = (A × D) / (C × B) = (7 × 250) / (10 × 461) = 1750 / 4610 = **0,38**.
4. OR < 1 → dejar de fumar es un **factor protector**.

### Ejercicio 3: fitoestrógenos y cáncer de mama

| | Casos | Controles |
|---|---|---|
| Dieta rica en fitoestrógenos | 36 | 86 |
| Dieta pobre | 22 | 7 |

- **Si la exposición es la dieta rica:** OR = (36 × 7) / (86 × 22) = **0,13** (IC 95 %: 0,05-0,33) → **factor de protección**.
- **Si la exposición es la dieta pobre:** OR = (22 × 86) / (7 × 36) = **7,5** (IC 95 %: 2,94-19,13) → **factor de riesgo**.

## 6. Casos y controles anidado o caso-cohorte

- (d) **De dónde salen los grupos:** de una **cohorte**. Casos, los que **enfermaron**; controles, un **subgrupo** de los que no.
- (d) **Ventajas:** **ahorra recursos** (mediciones en una muestra) y tiene **menos sesgos**: información mejor y equiparada, medida **antes de saber** quién será caso.
