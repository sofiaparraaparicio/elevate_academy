# Scorecard para comparar proveedores de modelos

*Plantilla de Elevate Academy · Curso 1, módulo «Producto con IA» · Tema «Construir o comprar, elegir modelo y no quedarte atrapado». Las preguntas de contrato y seguridad se amplían en el curso 8, «Guía para hablar con proveedores de IA».*

Cómo usarla:

1. Antes de hablar con nadie, fija los **requisitos eliminatorios** (sección 1): un candidato que no cumple uno queda fuera, aunque puntúe muy bien en lo demás.
2. Decide los **pesos** de la sección 2 con quien decide (deben sumar 100) y no los cambies después de ver los resultados.
3. Pasa **tu propio conjunto de evaluación** por cada candidato. Las clasificaciones públicas miden tareas generales; tu tarea no lo es.
4. Puntúa de 1 a 5 con evidencias (documento, prueba, respuesta por escrito), no con impresiones.

---

## Ficha de la evaluación

| Campo | Valor |
|---|---|
| Función o caso de uso | |
| Conjunto de evaluación usado (nº de casos, versión) | |
| Fecha de las pruebas y de los precios consultados | |
| Personas que puntúan | |

## 1. Requisitos eliminatorios (sí / no)

| Requisito | Candidato A | Candidato B | Candidato C |
|---|---|---|---|
| Contrato de encargo del tratamiento (art. 28 RGPD) si hay datos personales | | | |
| No usa tus datos para entrenar sus modelos (por contrato) | | | |
| Procesamiento y almacenamiento en la UE o con garantías para transferencias | | | |
| Calidad mínima en tu conjunto: ≥ __ % | | | |
| Latencia p95 ≤ __ s | | | |
| *(añade los tuyos)* | | | |

## 2. Criterios puntuados (1 = muy malo, 5 = excelente)

| Criterio | Peso | Cómo se mide | A | B | C |
|---|---|---|---|---|---|
| Calidad en tu conjunto de evaluación | 30 | % de casos correctos con la rúbrica; errores graves | | | |
| Coste por tarea | 20 | Tokens medidos en las pruebas × precio del día, con caché y reintentos | | | |
| Latencia | 10 | p95 en las pruebas | | | |
| Privacidad y seguridad | 15 | Retención, cifrado, certificaciones (ISO/IEC 27001, ISO/IEC 42001), aviso de incidentes compatible con las 72 h del RGPD | | | |
| Portabilidad y salida | 10 | Exportación de datos y registros, formatos estándar, preaviso de retirada de modelos | | | |
| Fiabilidad y soporte | 10 | Acuerdo de nivel de servicio, historial de caídas, soporte en tu zona horaria | | | |
| Encaje técnico | 5 | Integración con lo que ya tenéis, límites de uso, funciones necesarias | | | |
| **Total ponderado** | **100** | Σ (peso × nota) / 5 | | | |

> Con un conjunto pequeño, dos o tres puntos de diferencia en calidad pueden ser ruido. Si dos candidatos están empatados en calidad, decide por coste, latencia y salida.

## 3. Coste por tarea medido

| Concepto | A | B | C |
|---|---|---|---|
| Tokens de entrada por tarea (media de las pruebas) | | | |
| Tokens de salida por tarea, incluido el razonamiento | | | |
| % de entrada leída de caché | | | |
| Precio de entrada / salida / lectura de caché por millón, en la moneda que publica el proveedor (fecha) | | | |
| Tipo de cambio a euros (fuente y fecha) | | | |
| Reintentos (%) | | | |
| **Coste por tarea** | | | |
| **Coste mensual con el volumen previsto** | | | |

## 4. Dependencia y plan de salida

| Pregunta | A | B | C |
|---|---|---|---|
| ¿Qué funciones exclusivas usaríamos? | | | |
| ¿Habría que recalcular embeddings al cambiar? | | | |
| Preaviso de retirada de versiones del modelo | | | |
| Alternativa probada con nuestro conjunto y tiempo estimado para cambiar | | | |

## 5. Decisión

| Campo | Valor |
|---|---|
| Candidato elegido | |
| Motivo, en tres líneas | |
| Riesgos aceptados | |
| Fecha de la próxima revisión | |
| Firmas | |
