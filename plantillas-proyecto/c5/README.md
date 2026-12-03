# Proyecto del curso 5: clasificador de imágenes, CNN desde cero frente a transfer learning

Plantilla de Elevate Academy. Copia esta carpeta en un repositorio tuyo de GitHub y complétala.

## Qué entregas

1. **Datos**: un conjunto de imágenes de 3 a 10 clases con licencia que permita usarlo (Hugging Face Hub, Kaggle o fotos tuyas). Explica de dónde salen y cuántas hay por clase.
2. **Código** en `src/clasificador/`: completa las funciones marcadas con `raise NotImplementedError`.
3. **Cuaderno o script de experimentos** (`experimentos.ipynb` o `experimentos.py`) que entrene los dos modelos con la misma partición y la misma métrica, con una línea base (la clase mayoritaria).
4. **Informe** en este README: curvas de entrenamiento y validación, exactitud en prueba de los dos modelos, matriz de confusión, ejemplos mal clasificados con una hipótesis sobre cada tipo de error, y limitaciones.
5. **Pesos** del mejor modelo en safetensors con su `.json` de clases y normalización (súbelos a una versión de GitHub o a Hugging Face, no al repositorio).

## Cómo ejecutar

```bash
python -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
pytest -q            # las pruebas fallan hasta que completes el código
```

En Colab: sube la carpeta o clónala, `pip install safetensors==0.8.0` (torch y torchvision ya vienen) y activa la GPU.

## Lo mínimo exigible (lo comprueban las pruebas y la integración continua)

- Partición estratificada, disjunta y reproducible; aumento de datos solo en entrenamiento.
- Una CNN propia de menos de 2 millones de parámetros, sin softmax final.
- ResNet-18 con cabeza nueva y el cuerpo congelado (solo 512·n + n parámetros entrenables).
- Bucle con `train()`/`eval()`, semilla fijada y puntos de control que guardan también el optimizador.
- Pesos en safetensors y predicción con la misma normalización que el entrenamiento.

La integración continua (`.github/workflows/ci.yml`) ejecuta `pytest` en cada `push`. **Un primer criterio de la rúbrica es que esté en verde.**

## Rúbrica resumida (la completa está en el curso)

| Criterio | Peso | Cumple |
|---|---|---|
| Pruebas de la plantilla en verde en CI | 10 | `pytest` pasa en GitHub Actions |
| Datos y partición | 15 | entrenamiento, validación y prueba separados; aumento solo en entrenamiento |
| Entrenamiento en PyTorch | 20 | bucle correcto, semilla, GPU si la hay, puntos de control |
| Comparación desde cero frente a transfer learning | 20 | misma partición, misma métrica y línea base |
| Diagnóstico y análisis de errores | 20 | curvas, matriz de confusión y errores comentados |
| Reproducibilidad y entrega | 15 | README con versiones, pesos en safetensors con clases y normalización |
