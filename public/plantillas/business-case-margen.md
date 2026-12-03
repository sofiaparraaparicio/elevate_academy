# Business case de una función con IA, con cálculo de margen

*Plantilla de Elevate Academy · Curso 1, módulo «Producto con IA» · Temas «Economía unitaria: del coste por tarea al margen» y «Decidir con un business case». Haz las cuentas con el laboratorio «Economía unitaria» o en una hoja de cálculo con las fórmulas de abajo.*

Regla de oro: cada cifra lleva al lado su **supuesto** y de dónde sale. Quien decide debe poder discutir los supuestos, no la conclusión.

---

## 1. Resumen para quien decide (rellénalo al final)

| Campo | Valor |
|---|---|
| Qué proponemos | |
| Decisión que se pide | *Aprobar un piloto de __ semanas con un coste de __ €* (no el despliegue completo) |
| Beneficio neto mensual esperado | € |
| Recuperación de la inversión | meses |
| Supuesto que más pesa y cómo lo mediremos | |
| Principal riesgo | |

## 2. Problema y coste actual

| Dato | Valor | Fuente |
|---|---|---|
| Volumen (tareas al mes) | | |
| Tiempo por tarea hoy (min) | | |
| Coste por hora (€) | | |
| Coste mensual actual = volumen × tiempo / 60 × coste por hora | € | |
| Errores o quejas actuales | | |

## 3. Opciones

| Opción | Descripción | Por qué sí | Por qué no |
|---|---|---|---|
| 0. No hacer nada | | | |
| 1. Alternativa sin IA | *(plantilla, formulario, regla)* | | |
| 2. Comprar una herramienta | | | |
| 3. Construir sobre una API | | | |

## 4. Beneficios (opción elegida)

| Supuesto | Valor | Fuente o justificación |
|---|---|---|
| Adopción: % de tareas en que se usa | | |
| Minutos ahorrados por tarea (incluida la revisión) | | |
| **Horas ahorradas al mes** = volumen × adopción × minutos / 60 | h | |
| **Beneficio mensual** = horas × coste por hora | € | |
| Qué se hará con ese tiempo | | *(si la respuesta es «nada», el beneficio no es dinero: mide calidad o satisfacción)* |
| Otros beneficios (ingresos, calidad, satisfacción) | | |

## 5. Costes

**Coste por tarea (economía unitaria)**

| Supuesto | Valor |
|---|---|
| Tokens de entrada por tarea | |
| % de la entrada leída de caché | |
| Tokens de salida por tarea (incluido el razonamiento) | |
| Precio de entrada / salida / lectura de caché tal como lo publica el proveedor (normalmente $ por millón, con fecha) | |
| Tipo de cambio usado ($ → €, fuente y fecha; por ejemplo, el de referencia del BCE) | |
| Precios en € = precio en $ × tipo de cambio | |
| Reintentos y regeneraciones (%) | |
| **Coste por tarea** = [entrada × ((1 − caché) × p_entrada + caché × p_caché) + salida × p_salida] / 1.000.000 × (1 + reintentos) | € |

**Costes recurrentes y de puesta en marcha**

| Concepto | Mensual | Inicial |
|---|---|---|
| Modelo = tareas generadas al mes × coste por tarea | € | |
| Revisión humana y muestreo de calidad | € | |
| Alojamiento, herramientas, búsqueda | € | |
| Mantenimiento y evaluación continua | € | |
| Desarrollo, integración, formación | | € |
| Cumplimiento (revisión legal, evaluación de impacto si aplica) | | € |
| **Total** | **€** | **€** |

## 6. Resultado

| Indicador | Fórmula | Valor |
|---|---|---|
| Neto mensual | beneficio mensual − costes mensuales | € |
| Recuperación | coste inicial / neto mensual | meses |
| Peso del modelo en el beneficio | coste del modelo / beneficio | % |

## 7. Si la función se vende a clientes: margen

| Dato | Valor |
|---|---|
| Precio por usuario y mes | € |
| Tareas por usuario y mes (media) | |
| Tareas del usuario más intensivo (percentil 90 o máximo esperado) | |
| Otros costes variables por usuario y mes | € |
| **Coste por usuario** = tareas × coste por tarea + otros costes | € |
| **Margen bruto** = (precio − coste por usuario) / precio | % |
| **Punto muerto** = (precio − otros costes) / coste por tarea | tareas por usuario y mes |
| **Tareas máximas para el margen objetivo** = (precio × (1 − margen objetivo) − otros costes) / coste por tarea | |
| Modelo de precio propuesto | *(incluido, suplemento, cupo con excedente, créditos, por resultado)* |

## 8. Sensibilidad

Repite la cuenta cambiando un supuesto cada vez. Marca el que más mueve el resultado: ese es el que el piloto debe medir.

| Escenario | Supuesto que cambia | Neto mensual | Recuperación | Margen (si aplica) |
|---|---|---|---|---|
| Base | — | | | |
| Ahorro a la mitad | minutos ahorrados × 0,5 | | | |
| Adopción baja | adopción − 30 puntos | | | |
| Coste del modelo × 2 | coste por tarea × 2 | | | |
| Uso intensivo | tareas por usuario × 2 | | | |
| Pesimista combinado | | | | |

## 9. Riesgos

| Riesgo | Tipo (calidad, datos, legal, proveedor, adopción) | Qué hacemos | Responsable |
|---|---|---|---|
| | | | |

## 10. Piloto

| Campo | Valor |
|---|---|
| Duración y alcance | *(4–6 semanas, uno o dos equipos)* |
| Grupo de comparación | |
| Métrica principal | |
| Guardarraíles | |
| **Umbral de parada (escrito antes de empezar)** | *«Si … o … , paramos»* |
| Cómo se medirá el supuesto que más pesa | |

## 11. Decisión tras el piloto

| Resultado | Seguir / Ajustar / Descartar | Motivo, con las cifras reales |
|---|---|---|
| | | |

---

## Ejemplo de referencia (del tema «Decidir con un business case»)

12.000 tickets al mes · 8 min por ticket · 25 €/h → 40.000 € al mes hoy. Adopción del 70 % y 3 min ahorrados → 420 h → 10.500 € al mes. Costes recurrentes: modelo 324 € (12.000 × 0,027 €; precios publicados en dólares y pasados a euros con el supuesto 1 $ ≈ 0,86 €), muestreo 500 €, herramientas 300 € → 1124 €. Inicial: 30.000 €. Neto: 9376 € al mes; recuperación ≈ 3,2 meses. Con 1,5 min ahorrados: neto 4126 € y 7,3 meses. El coste del modelo es alrededor del 3 % del beneficio: el supuesto que hay que medir es el tiempo ahorrado.
