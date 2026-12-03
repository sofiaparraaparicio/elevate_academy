"""Ejecuta el conjunto de evaluación y guarda las métricas de esta versión en evals/resultados/.
Uso: python evals/evaluar.py            (sin clave: generador simulado; con ANTHROPIC_API_KEY: modelo real)"""
import json
import sys
from pathlib import Path

RAIZ = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(RAIZ / "src"))

from asistente.config import cargar_config, cargar_jsonl  # noqa: E402
from asistente.generar import Asistente  # noqa: E402
from asistente.indexar import Indice  # noqa: E402
from asistente.metricas import docs_de, intervalo_wilson, rango_reciproco, recall_at_k  # noqa: E402
from asistente.recuperar import calibrar_umbral, recuperar, sin_tildes  # noqa: E402
from asistente.trazas import guardar  # noqa: E402


def acierta(respuesta, esperada):
    r = sin_tildes(respuesta.lower())
    return ("no lo se" in r) if esperada == "no lo sé" else sin_tildes(esperada.lower()) in r


def main():
    cfg = cargar_config()
    indice = Indice(cargar_jsonl(RAIZ / "datos" / "documentos.jsonl"), cfg)
    casos = cargar_jsonl(RAIZ / "evals" / "casos.jsonl")
    umbral = calibrar_umbral(indice, casos) if cfg["umbral"] == "calibrar" else float(cfg["umbral"])
    asistente = Asistente(indice, cfg, umbral)
    con = [c for c in casos if c["relevantes"]]
    rankings = [docs_de(recuperar(indice, c["pregunta"], c["grupos"], k=10), indice.por_id) for c in con]
    aciertos, coste = 0, 0.0
    salida_trazas = RAIZ / "evals" / "resultados" / "trazas.jsonl"
    for c in casos:
        resp, traza = asistente.responder(c["pregunta"], c["grupos"])
        aciertos += acierta(resp, c["esperada"])
        coste += traza["coste_usd"]
        guardar(traza, salida_trazas)
        if coste > cfg["max_coste_usd_por_ejecucion"]:
            sys.exit(f"Corto la evaluación: {coste:.2f} $ supera el tope de {cfg['max_coste_usd_por_ejecucion']} $.")
    res = {
        "version_prompt": cfg["version_prompt"], "generador": asistente.generador.nombre,
        "embeddings": indice.codificador.nombre, "casos": len(casos), "umbral": round(umbral, 4),
        "recall@1": round(sum(recall_at_k(r, c["relevantes"], 1) for r, c in zip(rankings, con)) / len(con), 3),
        "recall@3": round(sum(recall_at_k(r, c["relevantes"], 3) for r, c in zip(rankings, con)) / len(con), 3),
        "MRR": round(sum(rango_reciproco(r, c["relevantes"]) for r, c in zip(rankings, con)) / len(con), 3),
        "exactitud": round(aciertos / len(casos), 3), "intervalo_95": intervalo_wilson(aciertos, len(casos)),
        "coste_usd": round(coste, 4),
    }
    destino = RAIZ / "evals" / "resultados" / f"{cfg['version_prompt']}-{asistente.generador.nombre}.json"
    destino.write_text(json.dumps(res, ensure_ascii=False, indent=2), encoding="utf-8")
    print(json.dumps(res, ensure_ascii=False, indent=2))


if __name__ == "__main__":
    main()
