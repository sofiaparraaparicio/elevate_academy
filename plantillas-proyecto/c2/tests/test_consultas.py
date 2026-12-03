"""Tus consultas SQL deben ejecutarse sobre la muestra y devolver algo."""
from pathlib import Path

import pandas as pd
import pytest

from consultas import CONSULTAS, cargar_en_sqlite, ejecutar

MUESTRA = Path(__file__).resolve().parents[1] / "datos" / "muestra.csv"


@pytest.fixture(scope="module")
def con():
    return cargar_en_sqlite(pd.read_csv(MUESTRA))


def test_hay_al_menos_tres_consultas():
    assert len(CONSULTAS) >= 3, "Escribe al menos tres consultas en src/consultas.py"


def test_alguna_agrupa():
    assert any("GROUP BY" in q.upper() for q in CONSULTAS.values()), "Al menos una consulta debe usar GROUP BY"


@pytest.mark.parametrize("nombre", sorted(CONSULTAS) or ["(ninguna)"])
def test_cada_consulta_devuelve_filas(con, nombre):
    assert nombre in CONSULTAS, "No hay consultas que probar"
    q = CONSULTAS[nombre].strip().upper()
    assert q.startswith(("SELECT", "WITH")), f"{nombre} debe ser una consulta de lectura (SELECT o WITH)"
    assert len(ejecutar(con, nombre)) > 0, f"{nombre} no devuelve ninguna fila con la muestra"
