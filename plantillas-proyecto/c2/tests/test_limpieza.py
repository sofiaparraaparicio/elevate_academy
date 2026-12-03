"""Mínimo exigible de las funciones de limpieza. No cambies estas pruebas: añade las tuyas en otro archivo."""
import pandas as pd
import pytest

from limpieza import a_numero, limpiar, normalizar_texto, unir_sin_inflar


@pytest.mark.parametrize("texto, esperado", [
    ("12,50 €", 12.5),
    ("1.234,50", 1234.5),
    ("  7 ", 7.0),
    ("0", 0.0),
    ("", None),
    ("n/d", None),
    (None, None),
])
def test_a_numero(texto, esperado):
    assert a_numero(texto) == esperado


def test_normalizar_texto_mantiene_perdidos():
    s = pd.Series([" lugo", "VIGO ", None, "a coruña"])
    r = normalizar_texto(s)
    assert r.tolist()[:2] == ["Lugo", "Vigo"]
    assert r.tolist()[3] == "A Coruña"
    assert pd.isna(r.iloc[2])


def test_limpiar_quita_duplicados_e_informa():
    df = pd.DataFrame({"ciudad": ["Lugo", "lugo ", "Vigo", "Vigo"], "gasto": [10.0, 10.0, 5.0, 5.0]})
    limpio, informe = limpiar(df, columnas_texto=["ciudad"])
    assert informe["filas_antes"] == 4
    assert informe["duplicados"] == 2          # tras normalizar, «lugo » y «Lugo» también son la misma fila
    assert informe["filas_despues"] == len(limpio)
    assert set(limpio["ciudad"]) == {"Lugo", "Vigo"}
    assert len(df) == 4 and df["ciudad"].tolist()[1] == "lugo ", "limpiar no debe modificar la tabla original"


def test_unir_sin_inflar():
    ventas = pd.DataFrame({"tienda": ["A", "B", "C", "A"], "importe": [1, 2, 3, 4]})
    tiendas = pd.DataFrame({"tienda": ["A", "B"], "ciudad": ["Lugo", "Vigo"]})
    r = unir_sin_inflar(ventas, tiendas, "tienda")
    assert len(r) == len(ventas)
    assert r["ciudad"].isna().sum() == 1


def test_unir_detecta_clave_repetida():
    ventas = pd.DataFrame({"tienda": ["A"], "importe": [1]})
    tiendas = pd.DataFrame({"tienda": ["A", "A"], "ciudad": ["Lugo", "Lugo"]})
    with pytest.raises(ValueError):
        unir_sin_inflar(ventas, tiendas, "tienda")
