# ‹Título: la pregunta que respondes, por ejemplo «Qué tienda vende más y por qué»›

> **Plantilla del proyecto del curso 2 de Elevate Academy: «Análisis exploratorio de datos».**
> Copia esta carpeta en un repositorio nuevo de GitHub (o usa «Use this template»), sigue las instrucciones y, al terminar, borra este recuadro y la sección «Instrucciones».

## Instrucciones (borra esta sección al terminar)

**Qué entregas.** Un repositorio público con:

1. Un conjunto de datos público (Kaggle, datos.gob.es, INE…) cuya licencia hayas comprobado. Los datos completos **no** se suben: se enlazan.
2. `analisis.ipynb`, ejecutado de arriba abajo tras reiniciar el núcleo, con la limpieza documentada, al menos **tres consultas SQL** (en `src/consultas.py`), **cinco gráficos** con título, ejes y unidades, y **cinco conclusiones** numeradas apoyadas en cifras.
3. Las funciones de limpieza en `src/limpieza.py`, con sus pruebas.
4. Este README rellenado y un historial con varios commits pequeños.

**Cómo ejecutarlo en tu ordenador.**

    python3 -m venv .venv && source .venv/bin/activate     # en Windows: py -m venv .venv y .venv\Scripts\activate
    pip install -r requirements.txt
    python -m pytest                                          # al empezar, casi todas fallan: es lo esperado
    jupyter lab analisis.ipynb

**Las pruebas son el mínimo exigible.** `python -m pytest` comprueba que las funciones de limpieza hacen lo que dicen, que hay al menos tres consultas SQL que funcionan sobre `datos/muestra.csv`, que las versiones están fijadas, que no hay claves en el repositorio, que el cuaderno se ejecutó de arriba abajo con cinco gráficos y que hay cinco conclusiones. GitHub las ejecuta en cada `push` (`.github/workflows/ci.yml`): la marca verde en la pestaña *Actions* es tu primera evidencia de calidad. Que pasen no significa que el análisis sea bueno; eso lo dice la rúbrica.

**Rúbrica resumida** (la completa está en el curso):

| Criterio | Peso | Para «Cumple» |
|---|---|---|
| Pregunta y datos | 15 | Pregunta concreta; fuente, fecha de descarga y licencia; sin datos personales |
| Limpieza documentada | 20 | Tipos, perdidos, duplicados y valores imposibles revisados con código y cada decisión justificada |
| Gráficos | 20 | Cinco gráficos elegidos por la pregunta, con título, ejes y unidades; barras desde cero |
| Conclusiones razonadas | 20 | Cinco conclusiones con cifras que separan lo que muestran los datos de lo que se supone |
| Reproducibilidad y repositorio | 15 | Se ejecuta de arriba abajo; versiones fijadas; .gitignore; README con cómo instalarlo |
| Pruebas en integración continua | 10 | `python -m pytest` pasa en GitHub Actions (marca verde en el último commit) |

---

## Pregunta

‹Qué quieres averiguar y por qué importa, en dos o tres frases.›

## Datos

- Fuente: ‹nombre del conjunto y enlace›
- Licencia: ‹por ejemplo, CC BY 4.0›
- Descargados el ‹fecha›. No se incluyen en el repositorio: ver `datos/LEEME.md`.
- Limitaciones de los datos: ‹periodo, cobertura, cómo se recogieron›

## Cómo ejecutarlo

    python3 -m venv .venv && source .venv/bin/activate
    pip install -r requirements.txt
    python -m pytest
    jupyter lab analisis.ipynb

‹Indica dónde descargar los datos y en qué carpeta dejarlos.›

## Resultados principales

1. ‹Conclusión con su cifra›
2. ‹…›

## Limitaciones y próximos pasos

‹Qué no se puede concluir con estos datos y qué dato o experimento haría falta.›
