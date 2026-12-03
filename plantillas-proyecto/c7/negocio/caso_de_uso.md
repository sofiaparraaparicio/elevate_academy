# Caso de uso

**Nombre del caso:** (por ejemplo, «Asistente de dudas sobre la política de gastos»)

## 1. Quién y para qué
- **Quién lo usa:** (perfil y número de personas)
- **Tarea concreta:** (una frase: «responder dudas de la política de viajes citando el apartado»)
- **Cómo se hace hoy:** (quién responde, cuánto tarda, cuántas consultas al mes)
- **Qué cambia si funciona:** (minutos ahorrados por consulta, consultas que ya no llegan a una persona…)

## 2. Qué es «funcionar» (antes de probar nada)
| Métrica | Cómo se mide | Objetivo | Umbral de parada |
|---|---|---|---|
| Aciertos | % de las preguntas de `casos_de_prueba.csv` con respuesta correcta | p. ej. ≥ 85 % | < 70 %: no seguir |
| Inventos | % de respuestas con un dato que no está en los documentos | p. ej. ≤ 2 % | > 5 %: no seguir |
| «No lo sé» correcto | % de preguntas sin respuesta en los documentos en las que dice que no lo sabe | p. ej. ≥ 90 % | |
| Coste por tarea | ver `coste_por_tarea.md` | p. ej. < 0,05 € | |
| Tiempo de respuesta | segundos hasta la respuesta | p. ej. < 10 s | |

Con 30 casos, un 80 % de aciertos tiene un margen de unos ±14 puntos (de 63 % a 90 % con el intervalo de Wilson): no compares versiones por diferencias de 3 o 4 puntos.

## 3. Documentos
| Documento | Fuente | ¿Quién puede verlo? | ¿Se puede subir a la herramienta? (licencia, confidencialidad) |
|---|---|---|---|
| | | | |

## 4. Herramienta elegida y por qué
(Asistente con documentos de tu proveedor, herramienta sin código… Anota la versión, el plan y las condiciones de uso de los datos: ¿entrena con ellos?, ¿dónde se guardan?, ¿cuánto tiempo?)
