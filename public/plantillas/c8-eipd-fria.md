# Evaluación de impacto combinada: protección de datos (RGPD, art. 35) y derechos fundamentales (Reglamento de IA, art. 27)

Plantilla de Elevate Academy, curso 8, módulo «Auditar y gobernar un sistema de IA».
Estado normativo a 3 de diciembre de 2026. La evaluación de impacto de protección de datos (EIPD) ya es exigible cuando un tratamiento puede entrañar un alto riesgo. La evaluación de impacto en los derechos fundamentales (en inglés, FRIA) del artículo 27 se exige desde el 2 de diciembre de 2027 a organismos públicos, entidades privadas que prestan servicios públicos y responsables del despliegue de sistemas de solvencia de personas físicas o de seguros de vida y salud (anexo III, puntos 5.b y 5.c). Según el artículo 27.4, la segunda complementa a la primera: este documento tiene una parte común y dos partes específicas. No es asesoramiento jurídico; consulta la guía de la AEPD sobre evaluaciones de impacto y el modelo de cuestionario que publique la Oficina de IA.

## 0. Control del documento

| Campo | Valor |
|---|---|
| Sistema (identificador del inventario) | |
| Responsable del tratamiento / responsable del despliegue | |
| Proveedor del sistema y versión | |
| Personas que han elaborado la evaluación | |
| Opinión del delegado de protección de datos (fecha y resumen) | |
| Fecha, versión y próxima revisión | |

## 1. Parte común: descripción del sistema y del tratamiento

1.1 **Finalidad y decisión que apoya.** ¿Qué hace el sistema, qué decide o recomienda y quién toma la decisión final?

1.2 **Procesos en los que se usa** (art. 27.1.a). Describe el proceso de principio a fin, con el lugar del sistema.

1.3 **Periodo y frecuencia de uso** (art. 27.1.b). Desde cuándo, cuántas decisiones al mes.

1.4 **Personas y colectivos afectados** (art. 27.1.c). Incluye colectivos vulnerables (menores, personas mayores, personas en situación económica difícil).

1.5 **Datos tratados.** Categorías de datos, origen, categorías especiales (art. 9 RGPD), base jurídica de cada tratamiento (art. 6 RGPD) y, si se tratan categorías especiales para detectar sesgos, cumplimiento del artículo 4 bis del Reglamento de IA.

1.6 **Flujo de datos y terceros.** Encargados (art. 28 RGPD), subencargados, ubicación y transferencias internacionales.

1.7 **Información del proveedor utilizada** (art. 26.9 RIA): instrucciones de uso, exactitud declarada, limitaciones, rendimiento por grupos.

## 2. Parte RGPD: necesidad, proporcionalidad y riesgos para los datos

2.1 **¿Por qué es obligatoria la EIPD?** Criterios del art. 35.3 y de la lista de la AEPD que se cumplen (con dos o más, hazla).

2.2 **Necesidad y proporcionalidad.** ¿Hay una alternativa menos intrusiva? ¿Se minimizan los datos? Plazos de conservación.

2.3 **Decisiones automatizadas (art. 22).** ¿La decisión es, en la práctica, solo automatizada? Excepción aplicable (contrato, ley o consentimiento explícito) y garantías del 22.3: intervención humana, punto de vista, impugnación. Información significativa sobre la lógica (arts. 13.2.f y 15.1.h).

2.4 **Derechos de las personas.** Cómo se atienden acceso, rectificación, supresión, oposición y limitación, también en índices, registros y modelos (ver Dictamen 28/2024 del CEPD).

2.5 **Riesgos para los derechos y libertades.**

| Riesgo | Probabilidad (baja, media, alta) | Impacto (bajo, medio, alto) | Medidas | Riesgo residual |
|---|---|---|---|---|
| Acceso indebido o brecha de datos | | | | |
| Inexactitud de los datos o de lo que genera el modelo | | | | |
| Reutilización de datos para entrenar sin base jurídica | | | | |
| Memorización y extracción de datos del modelo | | | | |
| Decisión automatizada sin garantías | | | | |

2.6 **Consulta previa (art. 36).** Si el riesgo residual sigue siendo alto, hay que consultar a la AEPD antes de empezar. Conclusión y motivo.

## 3. Parte Reglamento de IA: riesgos para los derechos fundamentales

3.1 **Riesgos de perjuicio específicos** (art. 27.1.d), teniendo en cuenta la información del proveedor.

| Derecho afectado | Cómo podría verse afectado | Grupo más expuesto | Medida | Indicador que lo vigila |
|---|---|---|---|---|
| No discriminación (Ley 15/2022, Carta de Derechos Fundamentales, art. 21) | | | | Métricas por grupo con intervalo |
| Acceso a servicios esenciales | | | | |
| Tutela judicial efectiva y derecho a explicación (art. 86 RIA) | | | | |
| Dignidad, intimidad y protección de datos | | | | |
| Otros (libertad de expresión, derechos laborales…) | | | | |

3.2 **Equidad.** Definición de equidad que se prioriza (paridad demográfica, igualdad de oportunidades, igualdad predictiva, calibración) y por qué; resultados por grupo con intervalos; limitaciones (etiquetas selectivas, variables sustitutas).

3.3 **Supervisión humana** (art. 27.1.e): quién supervisa, con qué información y autoridad; indicadores (tasa de anulación, tiempo de revisión, casos testigo).

3.4 **Si los riesgos se materializan** (art. 27.1.f): gobierno interno, suspensión del sistema, comunicación a las personas afectadas, mecanismos de reclamación y de revisión humana.

## 4. Conclusiones y plan de acción

| Medida | Responsable | Plazo | Estado |
|---|---|---|---|
| | | | |

**Decisión:** el tratamiento y el uso del sistema se aprueban / se aprueban con condiciones / no se aprueban.

**Comunicaciones:** resultados de la evaluación del art. 27 notificados a la autoridad de vigilancia del mercado (fecha); consulta previa a la AEPD, si procede (fecha).

**Revisión:** cuándo se revisará y qué cambios obligan a revisarla antes (nueva finalidad, nueva versión del modelo, nuevos colectivos afectados, incidentes).
