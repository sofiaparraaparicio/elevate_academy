# ‹Título, por ejemplo «Descenso de gradiente a mano para la regresión lineal»›

> **Plantilla del proyecto del curso 3 de Elevate Academy: «Descenso de gradiente a mano».**
> Copia esta carpeta en un repositorio nuevo de GitHub (o usa «Use this template»), sigue las instrucciones y, al terminar, borra este recuadro y la sección «Instrucciones».

## Instrucciones (borra esta sección al terminar)

**Qué entregas.** Un repositorio con:

1. `src/gd.py` completo: error cuadrático medio, su gradiente en forma matricial, la comprobación numérica del gradiente, el descenso de gradiente y la tasa máxima 2/λ<sub>máx</sub>. Solo NumPy: nada de scikit-learn.
2. `informe.ipynb`, ejecutado de arriba abajo, con: la curva de pérdida por iteración para **tres tasas de aprendizaje** (una lenta, una buena y una que diverge), la comparación con `np.linalg.lstsq` y un experimento con dos variables en escalas muy distintas (`generar(escalas=(1, 10))`) antes y después de escalarlas.
3. Este README rellenado, con la derivación del gradiente y las conclusiones.

**Cómo ejecutarlo.**

    python3 -m venv .venv && source .venv/bin/activate     # en Windows: py -m venv .venv y .venv\Scripts\activate
    pip install -r requirements.txt
    python -m pytest                                          # al empezar fallan: es lo esperado
    jupyter lab informe.ipynb

**Las pruebas son el mínimo exigible.** `python -m pytest` comprueba que el gradiente coincide con el numérico, que no hay bucles en él ni bibliotecas de ML, que el descenso llega a la solución de `lstsq` con una diferencia menor que 10⁻⁶, que la tasa máxima separa la convergencia de la divergencia (un 5 % por debajo converge y un 5 % por encima diverge), que las versiones están fijadas y que el informe se ejecutó de arriba abajo con sus gráficos. GitHub las ejecuta en cada `push` (`.github/workflows/ci.yml`).

**Rúbrica resumida** (la completa está en el curso):

| Criterio | Peso | Para «Cumple» |
|---|---|---|
| Derivación del gradiente | 20 | ∇L = (2/n)Xᵀ(Xw − y) deducido paso a paso, eslabón a eslabón |
| Implementación y verificación | 20 | Código vectorizado que coincide con `lstsq` (< 10⁻⁶) y comprobación numérica del gradiente |
| Experimentos con la tasa de aprendizaje | 20 | Tres tasas (lenta, buena, divergente) y por qué se comporta así cada una |
| Visualización y lectura | 15 | Curvas con ejes, unidades y leyenda (escala logarítmica si hace falta) y un párrafo que las interpreta |
| Reproducibilidad y comunicación | 15 | Se ejecuta entero con semilla fija; README con cómo lanzarlo y qué se concluye |
| Pruebas en integración continua | 10 | `python -m pytest` pasa en GitHub Actions (marca verde en el último commit) |

---

## Derivación del gradiente

‹Escribe aquí, paso a paso, por qué ∇L = (2/n)Xᵀ(Xw − y): el residuo, su jacobiano y la regla de la cadena. Si llegas a la hessiana (2/n)XᵀX, deduce de ella η < 2/λmáx.›

## Cómo ejecutarlo

    python3 -m venv .venv && source .venv/bin/activate
    pip install -r requirements.txt
    python -m pytest
    jupyter lab informe.ipynb

## Resultados

‹Tres o cuatro frases con cifras: cuántos pasos necesita cada tasa, a partir de qué η diverge y cómo se compara con 2/λmáx, y qué cambia al escalar las variables.›
