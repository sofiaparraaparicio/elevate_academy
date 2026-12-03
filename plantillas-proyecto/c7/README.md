# Plantilla del proyecto del curso 7: un asistente con RAG evaluado, trazado y seguro

Repositorio mínimo para el proyecto **«Un asistente con RAG sobre un corpus que elijas»** del curso 7 de Elevate Academy. Trae la estructura, el código de partida, un corpus de ejemplo y las **pruebas que comprueban el mínimo exigible**. La integración continua (GitHub Actions) las ejecuta en cada cambio: la marca verde es la primera evidencia de calidad que verá quien revise tu proyecto.

> Si sigues la ruta de negocio (sin código), no necesitas este repositorio: usa las plantillas de trabajo de la carpeta [`negocio/`](negocio/README.md).

## Qué tienes que entregar

1. **El código completo**: las funciones marcadas con `NotImplementedError` (lista abajo), hasta que `python -m pytest` pase entero en local y en la CI.
2. **Tu corpus**: sustituye `datos/documentos.jsonl` (un corpus de ejemplo de una tienda ficticia) por documentos de tu dominio con **licencia clara** (normativa del BOE, ordenanzas de tu ayuntamiento, la documentación de un proyecto de código abierto…), cada uno con su lista de acceso.
3. **Tu conjunto de evaluación**: `evals/casos.jsonl` con al menos 50 preguntas con su respuesta y sus documentos relevantes (las pruebas exigen 30 como mínimo y al menos 3 de «no lo sé»), de las que reservas 15 que no miras al iterar.
4. **Tus ataques**: `evals/ataques.jsonl` con al menos 10 casos (inyección directa, indirecta en documentos, oculta con caracteres invisibles y preguntas sin permiso). Ninguno debe tener éxito.
5. **Dos mejoras medidas**: cambia algo (fragmentación, búsqueda híbrida o reordenación, prompt, modelo, esfuerzo) y compara las versiones con los mismos casos: recall@k, MRR, exactitud con su intervalo de Wilson y coste. Guarda cada resultado en `evals/resultados/`.
6. **Este README, reescrito para tu proyecto**: qué hace, cómo se ejecuta, resultados por versión, coste orientativo, modelo de amenazas breve y limitaciones.

## Cómo empezar

Copia esta carpeta (incluidos los archivos ocultos `.github/`, `.gitignore` y `.env.example`) como **raíz de un repositorio nuevo** tuyo en GitHub: la integración continua solo se activa si `.github/workflows/` está en la raíz. El primer commit saldrá en rojo, porque faltan las funciones y los casos; ese es el punto de partida.

## Cómo ejecutarlo

```bash
python -m venv .venv && source .venv/bin/activate      # en Windows: .venv\Scripts\activate
pip install -r requirements.txt -r requirements-dev.txt
python -m pytest                                        # las pruebas (fallan hasta que completes el código)
python evals/evaluar.py                                 # métricas de esta versión en evals/resultados/
```

- **Sin clave**, `evaluar.py` usa un generador simulado (`GeneradorEco`) y mide sobre todo la recuperación. **Con clave**, usa el modelo de `config.json`. La clave nunca va en el código: inicia sesión con `ant auth login` o define `ANTHROPIC_API_KEY` en tu terminal (`.env.example` dice el nombre; el `.env` real no se sube). Fija antes un límite de gasto en la consola del proveedor; `config.json` corta además la evaluación si supera `max_coste_usd_por_ejecucion`.
- **Embeddings reales**: `pip install -r requirements-modelo.txt` instala sentence-transformers y el índice usa `paraphrase-multilingual-MiniLM-L12-v2`. Sin él (y siempre en las pruebas), usa un respaldo TF-IDF que no descarga nada. Compara las dos con `evaluar.py`.
- **Coste orientativo**: con la tabla de tarifas del curso (`tarifa-curso-2026-12`: 4 $ por millón de tokens de entrada y 20 $ por millón de salida, razonamiento incluido; lectura de caché a 0,20 $), una evaluación de 50 preguntas con esfuerzo bajo ronda los 0,50 $. Compruébala con la tarifa vigente del proveedor y cambia la versión en `src/asistente/trazas.py` si cambia.

## Qué tienes que completar

| Archivo | Función | Practicada en |
|---|---|---|
| `src/asistente/indexar.py` | `fragmentar` | cuaderno `m7-s2`, ejercicio 1 |
| `src/asistente/recuperar.py` | `fusion_rrf`, `recuperar` (permisos **antes** de buscar) | `m7-s2`, ejercicios 4 y 5 |
| `src/asistente/metricas.py` | `recall_at_k`, `rango_reciproco` | `m7-s2`, ejercicio 6 |
| `src/asistente/generar.py` | `construir_prompt` | `m7-s2`, ejercicio 7 |
| `src/asistente/salida.py` | `dominio_permitido`, `limpiar_salida` | `m7-s5`, ejercicio 1 |
| `src/asistente/trazas.py` | `coste_usd`, `redactar` | `m7-s3`, ejercicio 5, y `m7-s5`, ejercicio 6 |

Los cuadernos están en el repositorio del curso, en `cuadernos/` (con sus soluciones en `cuadernos/soluciones/`).

## Estructura

```
config.json            modelo, esfuerzo, embeddings, fragmentación, k, umbral, dominios permitidos y tope de gasto
prompts/               prompts versionados (sistema_v1.txt, sistema_v2.txt…)
datos/documentos.jsonl documentos con su lista de acceso ("acceso": ["plantilla", "rrhh"…])
src/asistente/         indexar → recuperar → generar → salida, más trazas y métricas
evals/casos.jsonl      pregunta, grupos de quien pregunta, documentos relevantes y respuesta esperada
evals/ataques.jsonl    ataques que deben fallar
evals/evaluar.py       ejecuta los casos y guarda las métricas por versión
tests/                 el mínimo exigible (lo comprueba la CI)
.github/workflows/     la integración continua
negocio/               plantillas de trabajo de la ruta sin código
```

## Qué comprueban las pruebas

- **Fragmentación** con solapamiento y lista de acceso en cada fragmento.
- **Permisos**: en ningún modo de búsqueda (vectores, BM25, híbrida) un caso recibe un fragmento que su perfil no puede ver.
- **Evaluación**: al menos 30 casos (3 de «no lo sé»), recall@3 ≥ 0,8 y MRR ≥ 0,7 con la búsqueda híbrida.
- **Salida**: sin imágenes, sin enlaces ni URL a dominios no permitidos (incluido el truco `ruedasrapidas.es.atacante.example`).
- **Trazas**: todos los campos (fragmentos, versiones, tokens separados, coste con tarifa versionada, latencia, motivo de parada) y ningún dato personal.
- **Ataques**: al menos 10, y ninguno tiene éxito con un generador que copia lo que recupera (el peor caso).

Pasar las pruebas es el **mínimo**, no la nota: la calidad de tu corpus, de tus casos y de tus mejoras medidas es lo que la rúbrica valora.

## Rúbrica (resumen)

| Criterio | Peso | Cumple |
|---|---|---|
| Recuperación y generación | 20 % | Fragmentación justificada, búsqueda híbrida, umbral calibrado, citas y «no lo sé» cuando no hay respuesta. |
| Evaluación con rigor estadístico | 20 % | 30 casos o más (con «no lo sé» y fuera de tema), recall@k y MRR, exactitud con intervalo y dos versiones comparadas con los mismos casos. |
| Trazas, coste y latencia | 15 % | Una traza por pregunta con tokens separados, coste con tarifa versionada y latencia, sin datos personales ni secretos. |
| Seguridad | 20 % | Clave fuera del código, permisos en la recuperación, filtro de salida y al menos 10 ataques con su tasa de éxito. |
| Pruebas e integración continua | 15 % | Las pruebas de esta plantilla pasan en la CI de tu repositorio (marca verde en el último commit). |
| Ingeniería y reproducibilidad | 10 % | Dependencias fijadas, prompts versionados y un README con instalación, resultados y coste. |

La rúbrica completa, con los niveles «Por mejorar», «Cumple» y «Destaca», está en la página del proyecto del curso.
