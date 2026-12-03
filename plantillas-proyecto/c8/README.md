# Plantilla del proyecto del curso 8: tu modelo en producción

Plantilla de Elevate Academy para el proyecto del curso 8 («tu modelo del curso 4 en producción») y base técnica del trabajo de fin de itinerario. Es el repositorio de la práctica guiada del curso, listo para copiar: con datos sintéticos de viviendas funciona desde el primer momento; después lo adaptas a tu modelo.

**Resultado:** sustituye esta línea por el tuyo, con la métrica frente a la línea base. Por ejemplo: «predice el precio con un error medio de 16 mil euros, frente a 86 mil si se predice siempre la media (línea base), con 120 viviendas de prueba».

## Qué tienes que entregar

1. `entrenar.py` completo: guarda el **pipeline** (con el preprocesado dentro) y sus **metadatos** (versión, fecha, huella de los datos, métrica frente a la línea base, rangos de entrenamiento, versión de scikit-learn y commit real).
2. `api.py` completo: carga el modelo al arrancar, valida entrada y salida, marca lo que no se parece al entrenamiento, devuelve la versión y un identificador de petición, y registra cada petición.
3. La **integración continua en verde** en GitHub (la pestaña Actions): pruebas del artefacto, de la API, de la evaluación y del repositorio, y la imagen de Docker construida.
4. `docs/ficha_modelo.md` y `docs/runbook.md` rellenos, y un informe de deriva semanal (PSI y KS por variable) cuando tengas datos de producción.

## Cómo ejecutarlo

```bash
python -m venv .venv && source .venv/bin/activate      # en Windows: .venv\Scripts\activate
pip install -r requirements.txt -r requirements-dev.txt
python entrenar.py          # crea modelos/precio-v1.joblib y modelos/precio-v1.json
python -m pytest -q         # todas las pruebas deben pasar
uvicorn api:app --port 8000 # y abre http://localhost:8000/docs
docker build -t servicio-modelo . && docker run --rm -p 8000:8000 servicio-modelo
```

En Colab: sube la carpeta o clona tu repositorio, instala con `%pip install -r requirements.txt -r requirements-dev.txt` y ejecuta `!python entrenar.py` y `!python -m pytest -q`.

Al principio, las pruebas **fallan**: `entrenar.py` y `api.py` tienen partes marcadas con `TODO`. Es lo esperado. Complétalas hasta que todo pase en local y en la integración continua.

## Usar tu propio modelo

1. Cambia `cargar_datos()` en `entrenar.py` (los datos no se suben: describe su origen y licencia en `datos/README.md`).
2. Cambia los campos de `Entrada` en `api.py`.
3. Adapta `tests/contrato.py`: ejemplo válido y su rango plausible, ejemplos inválidos, un ejemplo fuera de distribución y una prueba direccional. No cambies el resto de las pruebas: son el mínimo exigible.

## Qué comprueban las pruebas

| Archivo | Comprueba |
|---|---|
| `tests/test_artefacto.py` | El pipeline y sus metadatos existen, con la versión de scikit-learn y el commit reales |
| `tests/test_api.py` | `/health`, predicción válida con versión e identificador, 422 con entradas imposibles, marca de fuera de distribución y prueba direccional |
| `tests/test_evaluacion.py` | El modelo mejora su línea base en la métrica principal |
| `tests/test_repositorio.py` | Dependencias fijadas, sin secretos en el código, `.env` fuera de Git y contenedor sin root con `HEALTHCHECK` |

## Rúbrica resumida (la completa está en el curso 8)

| Criterio | Peso | Para «Cumple» |
|---|---|---|
| Planteamiento y datos | 15 % | Problema, usuarios, métrica y línea base justificados; datos con origen y licencia, sin fugas |
| Sistema y evaluación | 25 % | Evaluación separada, mejora sobre la línea base con intervalo de confianza y análisis de errores |
| Ingeniería y reproducibilidad | 20 % | **Las pruebas de esta plantilla y las tuyas pasan en la integración continua**; instalación en un paso; versiones fijadas; sin secretos en el historial |
| Operación | 15 % | Registros por petición, indicadores con umbrales (p95, deriva) y runbook con vuelta atrás |
| Seguridad y responsabilidad | 15 % | Modelo de amenazas, ficha del modelo y encaje en el RGPD y el Reglamento de IA |
| Comunicación | 10 % | Memoria de dos páginas y este README con el resultado en la primera frase |

La integración continua en verde es la primera evidencia que mira quien revisa tu proyecto. Pide además a dos personas que lo revisen con la rúbrica.
