# Proyecto del curso 6: ajuste fino con LoRA frente a prompting

Plantilla de Elevate Academy. Copia esta carpeta en un repositorio tuyo de GitHub y complétala.

## Qué entregas

1. **Tarea y datos**: una tarea en español (por ejemplo, clasificar reseñas o correos) con al menos 300 ejemplos etiquetados en `datos/` (formato JSONL como `datos/ejemplo.jsonl`), su licencia o su origen, y sin datos personales.
2. **Código** en `src/proyecto/`: completa las funciones marcadas con `raise NotImplementedError`.
3. **Línea base con instrucciones**: un modelo grande bien instruido, iterado sobre el conjunto de desarrollo (nunca sobre el de prueba).
4. **Ajuste con LoRA** de un modelo abierto pequeño con `scripts/entrenar_lora.py` (Colab con GPU), con la pérdida solo sobre la respuesta.
5. **Informe** en este README: exactitud y F1 macro con intervalo de Wilson, comparación pareada (McNemar), coste por 1000 peticiones (con los tokens de pensamiento), latencia p50 y p95, punto de equilibrio y una recomendación con sus limitaciones y la licencia del modelo.

## Cómo ejecutar

```bash
python -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
pytest -q                          # las pruebas fallan hasta que completes el código
# en Colab, para el ajuste:
pip install -r requirements-lora.txt
python scripts/entrenar_lora.py --datos datos/entreno.jsonl
```

## Lo mínimo exigible (lo comprueban las pruebas y la integración continua)

- Partición reproducible, sin duplicados entre particiones y con al menos 50 casos de prueba.
- Ejemplos de SFT con la parte del prompt a −100 y la respuesta completa.
- Métricas con intervalo de Wilson y comparación pareada exacta.
- Coste por 1000 peticiones que incluye los tokens de pensamiento, percentiles de latencia y punto de equilibrio.

La integración continua (`.github/workflows/ci.yml`) ejecuta `pytest` en cada `push`. **Un primer criterio de la rúbrica es que esté en verde.**

## Rúbrica resumida (la completa está en el curso)

| Criterio | Peso | Cumple |
|---|---|---|
| Pruebas de la plantilla en verde en CI | 10 | `pytest` pasa en GitHub Actions |
| Tarea y conjunto de evaluación | 15 | prueba reservada de 50 casos o más, sin fugas, métrica justificada |
| Línea base con instrucciones | 15 | iterada sobre desarrollo, no sobre prueba |
| Ajuste con LoRA | 20 | plantilla de chat, pérdida solo sobre la respuesta, antes y después |
| Calidad, coste y latencia | 25 | intervalos, McNemar, coste por 1000 peticiones, p50 y p95 |
| Conclusión y responsabilidad | 15 | recomendación con cifras, limitaciones y licencia |
