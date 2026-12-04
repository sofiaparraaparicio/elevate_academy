"""Comprueba que la entrega mínima está hecha: resultados calculados y ficha del modelo rellena."""
import json
from pathlib import Path

RAIZ = Path(__file__).resolve().parents[1]


def test_resultados():
    ruta = RAIZ / "resultados" / "metricas.json"
    assert ruta.exists(), "Falta resultados/metricas.json (lo genera tu código; ver README)"
    r = json.loads(ruta.read_text(encoding="utf-8"))
    for k in ["metrica", "mejor_es", "linea_base", "modelo", "intervalo_95", "metodo_intervalo", "decision"]:
        assert k in r, f"Falta la clave {k} en metricas.json"
    assert r["mejor_es"] in ("menor", "mayor")
    lo, hi = r["intervalo_95"]
    assert lo < hi, "El intervalo debe tener extremo inferior menor que el superior"
    if r["mejor_es"] == "menor":
        assert r["modelo"] < r["linea_base"], "El modelo no bate a la línea base"
    else:
        assert r["modelo"] > r["linea_base"], "El modelo no bate a la línea base"
    assert len(r["metodo_intervalo"]) > 10, "Explica cómo se calculó el intervalo (por bloques, backtesting...)"


def test_ficha_del_modelo_rellena():
    texto = (RAIZ / "informe" / "ficha_modelo.md").read_text(encoding="utf-8")
    assert "PENDIENTE" not in texto, "Quedan apartados PENDIENTE en informe/ficha_modelo.md"
    for apartado in ["## Uso previsto", "## Datos", "## Validación", "## Resultados", "## Límites y riesgos"]:
        assert apartado in texto, f"Falta el apartado {apartado} en la ficha"


def test_resumen_para_negocio():
    texto = (RAIZ / "informe" / "resumen_negocio.md").read_text(encoding="utf-8")
    assert "PENDIENTE" not in texto, "Quedan apartados PENDIENTE en informe/resumen_negocio.md"
    assert "€" in texto, "El resumen para negocio debe cuantificar el impacto en euros (o explicar por qué no)"
