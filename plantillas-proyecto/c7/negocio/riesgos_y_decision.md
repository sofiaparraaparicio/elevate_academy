# Riesgos y decisión

## Registro de riesgos
| Riesgo | Ejemplo en tu caso | Probabilidad (baja/media/alta) | Impacto | Medida | Responsable |
|---|---|---|---|---|---|
| Respuesta inventada | Da un plazo que no está en los documentos | | | Citas obligatorias, «no lo sé», revisión de una muestra cada semana | |
| Fuga de permisos | Alguien ve nóminas o datos de otro departamento | | | Separar documentos por permisos; probar con preguntas sin permiso | |
| Inyección de instrucciones | Un documento o correo con órdenes ocultas | | | Probar ataques en `casos_de_prueba.csv`; sin envío de correos ni enlaces externos | |
| Datos personales | Se suben datos de clientes a un servicio externo | | | Contrato y condiciones del proveedor (entrenamiento, retención, ubicación); no subir datos personales | |
| Documentos caducados | Responde con una política antigua | | | Responsable de actualizar los documentos y fecha en cada uno | |
| Dependencia del proveedor | Cambia el precio o retira el modelo | | | Exportar documentos y casos; repetir la evaluación con otro proveedor | |
| Reglamento de IA | ¿Es un uso de alto riesgo (anexo III)? ¿Hay que informar de que se habla con una IA (art. 50)? ¿Alfabetización del personal (art. 4)? | | | Revisión con tu equipo jurídico | |

## Resultados de la evaluación
| Versión | Fecha | Aciertos (intervalo) | Inventos | «No lo sé» correcto | Ataques con éxito | Coste por tarea |
|---|---|---|---|---|---|---|
| 1 | | | | | | |
| 2 | | | | | | |

## Propuesta
- **Decisión:** seguir / ajustar / descartar (una sola).
- **Por qué:** (con los números de arriba frente a los objetivos y umbrales de `caso_de_uso.md`)
- **Si se sigue:** piloto de N semanas con M personas, métrica de éxito, umbral de parada y quién revisa la muestra semanal.
- **Alternativas consideradas:** no hacer nada, mejorar los documentos o el buscador actual, otra herramienta.
- **Qué pediríamos a un proveedor:** (entrenamiento con nuestros datos, retención, ubicación, aviso de incidentes, retirada de modelos, exportación)
