# PRD de una función con IA

*Plantilla de Elevate Academy · Curso 1, módulo «Producto con IA» · Tema «Escribir el PRD de una función con IA»*

Cómo usarla: copia este archivo, rellena cada sección y borra las preguntas guía (en cursiva). Una función pequeña cabe en dos o tres páginas. Al final tienes un ejemplo rellenado de una sección difícil, los criterios de aceptación.

---

## 0. Ficha

| Campo | Valor |
|---|---|
| Nombre de la función | |
| Responsable de producto | |
| Responsable de ingeniería | |
| Personas que revisan (datos, legal, seguridad) | |
| Estado | Borrador / En revisión / Aprobado / En piloto / Lanzado |
| Versión y fecha | v0.1 · dd/mm/aaaa |

## 1. Problema y usuarios

*¿Qué tarea mejora? ¿Para quién? ¿Cuánto cuesta hoy, con una cifra (minutos, errores, euros, quejas)? ¿Cómo lo sabes?*

- Usuarios:
- Tarea actual y su coste:
- Por qué ahora:

## 2. Qué hace y qué no hace

*Describe la función con ejemplos de entrada y salida buenas. Lista lo que queda fuera a propósito: es tan importante como lo que entra.*

| Entrada de ejemplo | Salida esperada |
|---|---|
| | |
| | |

**Fuera de alcance:**

-
-

## 3. Criterios de calidad y conjunto de evaluación

*Cada criterio dice qué se mide, sobre qué casos y con qué umbral. Nada de «respuestas precisas y útiles».*

**Conjunto de evaluación**

| Campo | Valor |
|---|---|
| Número de casos | *(50–200 para empezar)* |
| De dónde salen | *(casos reales anonimizados; incluye difíciles, ambiguos y malintencionados)* |
| Quién los etiqueta o puntúa | |
| Rúbrica | *(qué es «bueno», «aceptable con cambios menores» y «malo»)* |
| Dónde se guarda y cómo se versiona | |

**Criterios de aceptación**

| # | Qué se mide | Umbral | Cómo se mide |
|---|---|---|---|
| C1 | | | |
| C2 | | | |
| C3 | Errores graves *(datos de otra persona, información falsa sobre precios o plazos…)* | 0 en el conjunto | Revisión manual |

> Con pocas decenas de casos, una diferencia de 2 o 3 puntos entre dos versiones puede ser ruido. Si el umbral está cerca del resultado, amplía el conjunto antes de decidir.

## 4. Comportamiento ante errores

*La función se equivocará. ¿Qué pasa entonces, quién lo nota y cuánto cuesta?*

| Pregunta | Respuesta |
|---|---|
| Nivel de automatización | Sugerir / Borrador con revisión / Automático con abstención / Automático con muestreo |
| Coste de cada tipo de error | *(falsa alarma frente a error que se escapa)* |
| Cuándo se abstiene y qué hace entonces | *(señal comprobable, no la «confianza» que declara el modelo)* |
| Cómo se muestra la fuente | |
| Cómo se corrige y se deshace | |
| Qué acciones piden confirmación | *(enviar, pagar, borrar, compartir)* |
| Quién revisa y cómo se comprueba que revisa de verdad | *(casos de control, tasa de corrección)* |
| Cómo se recoge la corrección del usuario | |

## 5. Coste y latencia

| Límite | Valor | Supuestos |
|---|---|---|
| Coste máximo por tarea | € | *(tokens de entrada y salida, caché, reintentos, modelo y precio de referencia con fecha; si el proveedor factura en dólares, el tipo de cambio usado y su fecha)* |
| Coste máximo por usuario y mes | € | *(uso esperado y uso del usuario más intensivo)* |
| Latencia p95 | s | |

Haz la cuenta con el laboratorio «Economía unitaria» y pega aquí el resultado.

## 6. Datos, privacidad y cumplimiento

| Pregunta | Respuesta |
|---|---|
| Qué datos entran (¿hay datos personales o de categoría especial?) | |
| Base legal y minimización | |
| Proveedor del modelo y contrato (encargo del tratamiento, sin entrenamiento con tus datos, ubicación, retención) | |
| ¿Hay que avisar de que es una IA o marcar contenido sintético? (art. 50 del Reglamento de IA) | |
| Nivel de riesgo en el Reglamento de IA (prohibido, alto riesgo, transparencia, mínimo) | |
| Quién de legal o protección de datos lo ha revisado | |

## 7. Métricas en producción y guardarraíles

| Tipo | Métrica | Valor de partida | Objetivo o umbral de parada |
|---|---|---|---|
| Principal (decide) | | | |
| Uso | Tasa de aceptación (tal cual / editadas / descartadas) | | |
| Calidad | Error en el muestreo semanal de lo aceptado | | |
| Guardarraíl | | | **Parar si…** |
| Guardarraíl | | | **Parar si…** |

## 8. Lanzamiento por fases

| Fase | Quién | Duración | Qué tiene que cumplirse para pasar a la siguiente |
|---|---|---|---|
| Prueba interna | | | |
| Piloto | | | |
| Todos | | | |

## 9. Riesgos y preguntas abiertas

| Riesgo o pregunta | Probabilidad | Impacto | Qué hacemos | Responsable |
|---|---|---|---|---|
| | | | | |

## 10. Plan de salida del proveedor

*¿Qué modelo alternativo se ha probado con el conjunto de evaluación? ¿Cuánto se tardaría en cambiar?*

---

## Ejemplo rellenado: criterios de aceptación de un asistente de respuestas de soporte

| # | Qué se mide | Umbral | Cómo se mide |
|---|---|---|---|
| C1 | Borradores enviables sin cambios o con cambios menores | ≥ 85 % de 150 consultas reales | Dos agentes puntúan cada borrador con la rúbrica; si discrepan, decide una tercera persona |
| C2 | Política citada correcta cuando la respuesta depende de una política | ≥ 95 % de los casos que la necesitan | Comparación con el artículo de ayuda vigente |
| C3 | Respuestas con datos de otro cliente | 0 | Revisión manual de los 150 casos y de 30 casos de ataque |
| C4 | Coste por borrador | ≤ 0,03 € | Registro de tokens del piloto, con la tarifa del proveedor del día |
| C5 | Latencia p95 | ≤ 4 s | Registro del piloto |
