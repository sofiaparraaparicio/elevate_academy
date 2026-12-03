# Coste por tarea

Calcula el coste **por tarea completa** (una consulta respondida, con sus reintentos), no por llamada. Usa la tabla de tarifas del curso o la vigente de tu proveedor, y anota la versión.

## Tabla de tarifas del curso (`tarifa-curso-2026-12`)
| Concepto | Modelo grande del curso (Claude Opus 5.5) | Modelo pequeño (Claude Haiku 5.5, peticiones de hasta 100 000 tokens) |
|---|---|---|
| Entrada | 4,00 $ por millón de tokens | 0,10 $ por millón |
| Salida (incluye el razonamiento) | 20,00 $ por millón | 0,50 $ por millón |
| Lectura de caché | 0,20 $ por millón | consulta la tarifa |
| Escritura en caché (5 minutos) | 5,00 $ por millón | consulta la tarifa |
| Cambio | supuesto común: 1 $ ≈ 0,86 € (3 de diciembre de 2026, no verificado con el BCE) | |

Precios por uso de la API publicados por Anthropic y consultados el 3 de diciembre de 2026. Una herramienta con suscripción (por persona y mes) se calcula igual que una licencia: precio por persona dividido entre las tareas que hace al mes.

## Supuestos (rellena)
| Supuesto | Valor | De dónde sale |
|---|---|---|
| Consultas al mes | | (registro actual de consultas) |
| Tokens de entrada por consulta (instrucciones + fragmentos + pregunta) | | (la herramienta lo muestra; si no, cuenta algo más de un token por palabra en español) |
| Tokens de salida por consulta (respuesta + razonamiento) | | |
| % de consultas con reintento | | |
| Minutos de una persona por consulta hoy | | |
| Coste por hora de esa persona | | |
| Minutos de revisión por consulta con el asistente | | |

## Cálculo
1. Coste de una llamada = entrada × precio de entrada + salida × precio de salida (por millón de tokens).
2. Coste por tarea = coste de una llamada × (1 + % de reintentos).
3. Coste al mes = coste por tarea × consultas al mes (+ licencias, si las hay).
4. Ahorro al mes = consultas × (minutos hoy − minutos de revisión) / 60 × coste por hora.

**Ejemplo** (modelo grande): 1500 tokens de entrada y 500 de salida → 1500 × 4 / 10⁶ + 500 × 20 / 10⁶ = 0,006 + 0,010 = 0,016 $ por llamada; con un 10 % de reintentos, 0,0176 $ (≈ 0,015 €) por tarea; 4000 consultas al mes, unos 70 $ (≈ 61 €).

## Sensibilidad
| Escenario | Qué cambia | Coste al mes | Ahorro al mes |
|---|---|---|---|
| Base | | | |
| Doble de uso | consultas × 2 | | |
| Respuestas más largas | salida × 2 | | |
| Modelo pequeño | precios del modelo pequeño, si tu evaluación lo permite | | |
| Más revisión | minutos de revisión × 2 | | |
