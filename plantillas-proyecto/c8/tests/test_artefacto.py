"""El artefacto del modelo existe y lleva sus metadatos (tema «Desplegar un modelo»)."""
import json
from pathlib import Path

import sklearn

from contrato import VERSION

MODELOS = Path("modelos")


def meta():
    ruta = MODELOS / f"{VERSION}.json"
    assert ruta.exists(), f"No encuentro {ruta}: ejecuta antes «python entrenar.py»."
    return json.loads(ruta.read_text(encoding="utf-8"))


def test_existe_el_artefacto_del_pipeline():
    assert (MODELOS / f"{VERSION}.joblib").exists(), "Falta el artefacto .joblib: guarda el pipeline completo con joblib.dump."


def test_metadatos_completos():
    m = meta()
    for clave in ("version", "fecha", "datos_sha256", "sklearn", "commit", "rangos_entrenamiento", "metrica_principal"):
        assert clave in m, f"Falta «{clave}» en los metadatos del modelo."
    assert m["version"] == VERSION
    assert m["sklearn"] == sklearn.__version__, "Carga el artefacto con la misma versión de scikit-learn con la que se entrenó."
    assert m["commit"] and "rev-parse" not in m["commit"], "Guarda el commit real (git rev-parse --short HEAD), no un texto fijo."


def test_la_metrica_principal_esta_bien_descrita():
    mp = meta()["metrica_principal"]
    for clave in ("nombre", "modelo", "linea_base", "mejor_si"):
        assert clave in mp, f"Falta «{clave}» en metrica_principal."
    assert mp["mejor_si"] in ("menor", "mayor")
