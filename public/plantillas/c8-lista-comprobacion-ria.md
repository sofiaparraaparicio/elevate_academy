# Lista de comprobación del Reglamento de IA para sistemas de alto riesgo

Plantilla de Elevate Academy, curso 8, módulo «Auditar y gobernar un sistema de IA».
Estado normativo a 3 de diciembre de 2026: Reglamento (UE) 2024/1689, modificado por el Reglamento (UE) 2026/1744 (DO L de 24 de julio de 2026). Las obligaciones de alto riesgo se aplican desde el 2 de diciembre de 2027 (anexo III) y el 2 de agosto de 2028 (anexo I). Comprueba siempre el texto consolidado. No es asesoramiento jurídico.

**Cómo usarla.** Una copia por sistema. Para cada fila, anota si existe la evidencia (Sí, Parcial, No), dónde está y quién la custodia. Lo que no tiene evidencia escrita y fechada cuenta como «No».

## Datos del sistema

| Campo | Valor |
|---|---|
| Identificador en el inventario | |
| Nombre y finalidad | |
| Papel de la organización (proveedor, responsable del despliegue o ambos) | |
| Clasificación y apartado del anexo (y si perfila) | |
| Dueño de negocio | |
| Fecha de la revisión y quién la hace | |

## A. Si eres proveedor (artículos 9 a 17 y 43 a 73)

| Artículo | Pregunta de auditoría | Evidencia que pides | ¿Existe? | Dónde / quién | Observaciones |
|---|---|---|---|---|---|
| 9. Gestión de riesgos | ¿Qué riesgos para la salud, la seguridad y los derechos se identificaron, incluido el uso indebido previsible? ¿Con qué umbrales previos se probó y quién aceptó el riesgo residual? | Registro de riesgos fechado; plan e informes de prueba; aprobación | | | |
| 10. Datos y gobernanza | ¿De dónde salen los datos de entrenamiento, validación y prueba, a quién representan y qué sesgos se examinaron? Si se tratan categorías especiales para detectar sesgos, ¿se cumplen las condiciones del artículo 4 bis? | Hoja de datos (origen, periodo, base jurídica); análisis por grupo; registro de las condiciones del 4 bis | | | |
| 11. Documentación técnica | ¿Existe la documentación del anexo IV, actualizada y enlazada a la versión en producción? | Documentación técnica versionada | | | |
| 12. Registros | ¿Se puede reconstruir una decisión concreta: entrada, versión, salida y quién intervino? | Traza de una decisión real, de principio a fin | | | |
| 13. Instrucciones de uso | ¿Declaran finalidad, exactitud con sus métricas, limitaciones, rendimiento por grupos, datos de entrada y supervisión humana? | Instrucciones entregadas al responsable del despliegue | | | |
| 14. Supervisión humana | ¿Qué ve quien supervisa, puede no usar, anular o detener el sistema, y está advertido del sesgo de automatización? | Diseño de la pantalla o flujo; procedimiento de anulación y parada | | | |
| 15. Exactitud, robustez y ciberseguridad | ¿Qué niveles se declararon, cómo se vigilan y qué ataques se probaron (envenenamiento, ejemplos adversarios, inyección)? | Métricas declaradas frente a observadas; pruebas de ataque | | | |
| 17. Gestión de la calidad | ¿Hay un sistema de gestión de la calidad? En entidades financieras, ¿se integra en el gobierno interno (17.4), con seguimiento, incidentes y comunicación con autoridades montados aparte? | Manual o procedimientos; mapa de integración | | | |
| 43, 47, 48. Conformidad | ¿Se hizo la evaluación de la conformidad, la declaración UE y el marcado CE? | Documentación de la evaluación; declaración | | | |
| 49. Registro | ¿Está registrado en la base de datos de la UE? Si se alegó una excepción del 6.3, ¿se documentó y registró (6.4 y 49.2)? | Justificante de registro; evaluación de la excepción | | | |
| 72. Seguimiento poscomercialización | ¿Hay un plan que recoge datos de funcionamiento real y los analiza? | Plan e informes | | | |
| 73. Incidentes graves | ¿Hay un procedimiento con los plazos (15 días; 2 si es generalizado o afecta a infraestructura crítica; 10 si hay una muerte)? | Procedimiento; registro de incidentes | | | |

## B. Si eres responsable del despliegue (artículos 4, 26, 27 y 86)

| Artículo | Pregunta de auditoría | Evidencia que pides | ¿Existe? | Dónde / quién | Observaciones |
|---|---|---|---|---|---|
| 4. Alfabetización | ¿Qué medidas de formación hay para quien usa el sistema, según su papel? | Plan y registro de formación | | | |
| 26.1 Uso conforme | ¿Quién leyó las instrucciones del proveedor y dónde se reflejan en el procedimiento interno? | Procedimiento interno | | | |
| 26.2 Supervisión humana | ¿Quién supervisa, con qué formación y autoridad? ¿Tasa de anulación, tiempo de revisión y resultado de casos testigo? | Nombramientos; indicadores trimestrales | | | |
| 26.4 Datos de entrada | ¿Los datos que introduces son pertinentes y suficientemente representativos? | Controles de calidad de datos | | | |
| 26.5 Vigilancia | ¿Quién vigila el funcionamiento y cuándo se suspende y se avisa al proveedor y a la autoridad? En entidades financieras, ¿cómo se integra en el gobierno interno? | Procedimiento de vigilancia y suspensión | | | |
| 26.6 Registros | ¿Se conservan al menos seis meses los registros bajo tu control? | Política de conservación; muestra | | | |
| 26.7 Plantilla | Si se usa en el trabajo, ¿se informó antes a la representación legal y a las personas afectadas? (También art. 64.4.d del Estatuto de los Trabajadores, ya aplicable.) | Comunicación fechada | | | |
| 26.9 Protección de datos | ¿Se usó la información del proveedor en la evaluación de impacto del artículo 35 del RGPD? | EIPD | | | |
| 26.11 Información a las personas | ¿Se informa a las personas sobre las que se decide de que interviene el sistema? | Texto del aviso y dónde aparece | | | |
| 27. Evaluación de impacto en derechos fundamentales | Si eres organismo público, entidad privada que presta servicios públicos o despliegas solvencia o seguros de vida y salud: ¿está hecha antes del primer uso y notificada? | Evaluación (plantilla c8-eipd-fria.md); notificación | | | |
| 86. Explicación | ¿Puede la persona afectada obtener una explicación clara del papel del sistema y de los principales elementos de la decisión? | Procedimiento y modelo de respuesta | | | |

## C. Lo que ya se aplica hoy (sin esperar a 2027)

| Norma | Pregunta | ¿Existe? | Observaciones |
|---|---|---|---|
| RGPD, art. 22 | Si la decisión es en la práctica automatizada, ¿hay intervención humana real, derecho a expresar el punto de vista e impugnar? | | |
| RGPD, arts. 13.2.f y 15.1.h | ¿Se da información significativa sobre la lógica aplicada? | | |
| RGPD, art. 35 | ¿Hay evaluación de impacto si el tratamiento es de alto riesgo? | | |
| RGPD, art. 28 | ¿Hay contrato de encargo con el proveedor y su lista de subencargados? | | |
| Ley 15/2022 | ¿Se han medido diferencias por motivos protegidos y se ha justificado cualquier diferencia de trato? | | |
| DORA (entidades financieras) | ¿El servicio está en el registro de información de TIC y el contrato tiene las cláusulas del artículo 30? | | |

## D. Supervisión humana: indicadores

| Indicador | Valor del periodo | Umbral de alerta | Comentario |
|---|---|---|---|
| Recomendaciones revisadas | | | |
| Tasa de anulación | | Cercana a 0&nbsp;% durante meses | |
| Mediana del tiempo de revisión | | Pocos segundos | |
| Casos testigo detectados / introducidos | | Menos del 80&nbsp;% | |

## E. Hallazgos

| N.º | Hallazgo | Gravedad (alta, media, baja) | Recomendación | Responsable | Plazo |
|---|---|---|---|---|---|
| 1 | | | | | |
| 2 | | | | | |
| 3 | | | | | |
