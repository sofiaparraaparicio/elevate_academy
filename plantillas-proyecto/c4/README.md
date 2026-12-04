# Proyecto del curso 4: un modelo con datos reales y una decisión de negocio

Plantilla de partida del proyecto del curso 4 (Machine learning clásico) de Elevate Academy. Cópiala a un repositorio tuyo en GitHub, completa el código y la entrega, y deja la integración continua en verde.

## Qué entregar

1. **El problema y la decisión.** Quién usa el modelo, para qué, con qué horizonte y granularidad si es una previsión, y cuánto cuesta cada tipo de error.
2. **Los datos.** Reales, con su licencia comprobada (REData, datos.gob.es, la competición M5 de Walmart en Kaggle, datos de tu trabajo con permiso…). Nada de Titanic ni House Prices. Descríbelos en `datos/README.md`, sin subirlos.
3. **Validación sin fugas.** Partición temporal o backtesting por origen móvil si hay fechas; por grupos si hay varias filas por persona, tienda o cliente. Test apartado desde el principio y usado una vez.
4. **Línea base y al menos tres modelos** (uno lineal o estadístico), comparados con validación cruzada o backtesting.
5. **Incertidumbre y decisión.** Un intervalo apropiado (bootstrap de casos si son independientes; por bloques o la variación entre orígenes si son temporales) y una decisión por costes: un umbral en clasificación, un cuantil o una pérdida asimétrica en regresión.
6. **Análisis de errores, ficha del modelo y resumen para negocio** en `informe/`.
7. **`resultados/metricas.json`**, escrito por tu código (ver `resultados/README.md`).

## Estructura

```
src/proyecto/      funciones que completas y que comprueban las pruebas
  metricas.py      MAE, WAPE, sesgo, sMAPE, MASE, pérdida pinball
  lineas_base.py   ingenua, ingenua estacional, media de los últimos ciclos
  validacion.py    partición temporal, orígenes y backtesting por fecha, prueba de fugas
  incertidumbre.py bootstrap i.i.d. y por bloques
  decision.py      umbral por costes, cuantil crítico, coste de un pedido
tests/             pruebas del mínimo exigible (no las cambies; añade las tuyas)
cuadernos/         tu exploración y tu modelado
informe/           ficha del modelo y resumen para negocio
resultados/        metricas.json
.github/workflows/ integración continua: ejecuta las pruebas en cada push
```

## Cómo ejecutarlo

```bash
python -m venv .venv && source .venv/bin/activate     # en Windows: .venv\Scripts\activate
pip install -r requirements.txt
pytest
```

Con la plantilla recién copiada, las pruebas **fallan**: las funciones de `src/proyecto/` lanzan `NotImplementedError` y la ficha tiene apartados PENDIENTE. Cuando las completes, `pytest` pasará en tu ordenador y la integración continua de GitHub (pestaña *Actions*) se pondrá en verde. Esa marca verde es la primera evidencia de calidad de tu proyecto: enlázala en el README de tu repositorio.

Para usar las funciones desde un cuaderno de `cuadernos/`:

```python
import sys; sys.path.append("../src")
from proyecto.metricas import wape, mase
from proyecto.validacion import backtest, comprobar_sin_fugas
```

`comprobar_sin_fugas` ya está hecha: pásale tu función de crear variables y te dirá si alguna usa datos que no existirían en el momento de predecir.

## Rúbrica (resumen)

| Criterio | Peso | Cumple |
|---|---|---|
| Problema, datos y métrica | 15 | Usuario, decisión, origen y licencia de los datos; métrica según el coste de cada error (en series, WAPE o MASE y sesgo) |
| Partición y validación sin fugas | 25 | Temporal, por grupos o backtesting por origen móvil; retardos desplazados al menos el horizonte; preprocesado dentro de un Pipeline |
| Línea base y comparación | 15 | Línea base trivial o ingenua y al menos tres modelos comparados con validación cruzada o backtesting |
| Evaluación honesta e incertidumbre | 20 | Test una vez; intervalo apropiado (por bloques o backtesting si hay fechas); decisión por costes (umbral o cuantil) |
| Análisis de errores y ficha | 15 | Errores por segmento (y por horizonte y días especiales en series); ficha de una página |
| Reproducibilidad, pruebas y comunicación | 10 | Estas pruebas en verde en la integración continua, requisitos fijados, semilla, resumen para negocio |

La rúbrica completa, con los niveles «Por mejorar», «Cumple» y «Destaca», está en la página del proyecto del curso 4. El cuaderno del módulo 6 (`m4-s6`, proyecto guiado de previsión de demanda) es un buen punto de partida si eliges un problema de previsión.
