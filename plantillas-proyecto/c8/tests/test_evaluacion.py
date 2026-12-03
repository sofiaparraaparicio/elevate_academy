"""La evaluación como prueba: el modelo debe mejorar su línea base (tema «Práctica guiada»)."""
import json
from pathlib import Path

from contrato import VERSION


def test_el_modelo_mejora_la_linea_base():
    mp = json.loads(Path(f"modelos/{VERSION}.json").read_text(encoding="utf-8"))["metrica_principal"]
    if mp["mejor_si"] == "menor":
        assert mp["modelo"] < mp["linea_base"], f"El modelo ({mp['modelo']}) no mejora la línea base ({mp['linea_base']})."
    else:
        assert mp["modelo"] > mp["linea_base"], f"El modelo ({mp['modelo']}) no mejora la línea base ({mp['linea_base']})."
