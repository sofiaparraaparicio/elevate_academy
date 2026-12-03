"""Consultas SQL del proyecto.

Las pruebas cargan datos/muestra.csv en una base SQLite como la tabla «datos» y
ejecutan cada consulta. Escribe al menos tres, sobre la tabla datos, que respondan
a tu pregunta; al menos una con GROUP BY. Si usas valores que pueden cambiar,
pásalos como parámetros (?) en lugar de pegarlos en el texto.
"""
import sqlite3

import pandas as pd

CONSULTAS = {
    # "nombre_corto": """SELECT ... FROM datos ...""",
}


def cargar_en_sqlite(df, tabla="datos"):
    """Crea una base SQLite en memoria con df como tabla y devuelve la conexión."""
    con = sqlite3.connect(":memory:")
    df.to_sql(tabla, con, index=False)
    return con


def ejecutar(con, nombre, params=()):
    """Ejecuta la consulta CONSULTAS[nombre] y devuelve un DataFrame."""
    return pd.read_sql(CONSULTAS[nombre], con, params=params)
