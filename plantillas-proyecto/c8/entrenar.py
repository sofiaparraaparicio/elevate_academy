"""Entrena, evalúa y guarda el pipeline completo con sus metadatos.

Completa los TODO. Cuando termines, «python entrenar.py» debe crear modelos/<VERSION>.joblib y modelos/<VERSION>.json
y «python -m pytest -q» debe pasar entero. Si usas tu modelo del curso 4, cambia cargar_datos() y tests/contrato.py.
"""
import hashlib
import json
import platform
import subprocess
from datetime import datetime, timezone
from pathlib import Path

import joblib
import numpy as np
import pandas as pd
import sklearn

VERSION = "precio-v1"


def cargar_datos():
    """Datos sintéticos de partida: precio (miles de euros) según metros y habitaciones. Sustitúyelos por los tuyos."""
    rng = np.random.default_rng(42)
    n = 600
    metros = rng.uniform(35, 160, n)
    habitaciones = np.clip(np.round(metros / 30 + rng.normal(0, 0.7, n)), 1, 6)
    precio = 2.7 * metros + 6 * habitaciones + rng.normal(0, 20, n)
    return pd.DataFrame({"metros": metros, "habitaciones": habitaciones}), precio


def main():
    X, y = cargar_datos()
    # TODO 1: separa entrenamiento y prueba (sin fugas: si hay fechas, separa por fecha).
    # TODO 2: entrena un PIPELINE con el preprocesado dentro (make_pipeline) y una línea base (por ejemplo, DummyRegressor).
    # TODO 3: calcula la métrica principal del modelo y de la línea base en prueba.
    # TODO 4: guarda el pipeline con joblib en modelos/{VERSION}.joblib y los metadatos en modelos/{VERSION}.json con:
    #         version, fecha, datos_sha256, metrica_principal {nombre, modelo, linea_base, mejor_si},
    #         rangos_entrenamiento {columna: [mín, máx]}, python, sklearn y commit (el real, con git rev-parse).
    raise NotImplementedError("Completa entrenar.py: los TODO 1 a 4")


if __name__ == "__main__":
    main()
