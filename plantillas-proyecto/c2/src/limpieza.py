"""Funciones de limpieza del proyecto.

Completa cada función (borra la línea raise NotImplementedError) y ejecuta
    python -m pytest
hasta que todas las pruebas de tests/test_limpieza.py pasen. Usa estas funciones
desde analisis.ipynb con:  from limpieza import a_numero, limpiar, unir_sin_inflar
"""
import pandas as pd


def a_numero(texto):
    """Convierte un importe escrito a la española ('1.234,50 €') en float (1234.5).

    Devuelve None si el texto es None, está vacío o no es un número.
    """
    raise NotImplementedError("Completa a_numero")


def normalizar_texto(serie):
    """Quita espacios sobrantes y pone la primera letra de cada palabra en mayúscula.

    Los valores perdidos se mantienen como perdidos.
    """
    raise NotImplementedError("Completa normalizar_texto")


def limpiar(df, columnas_texto=()):
    """Devuelve (df_limpio, informe).

    - Normaliza con normalizar_texto las columnas de columnas_texto.
    - Después elimina las filas duplicadas exactas.
    - No modifica el DataFrame que recibe.
    informe es un diccionario con las claves 'filas_antes', 'duplicados' y 'filas_despues'.
    """
    raise NotImplementedError("Completa limpiar")


def unir_sin_inflar(izquierda, derecha, clave):
    """Une izquierda con derecha por clave (how='left') sin multiplicar filas.

    Lanza ValueError si la clave no es única en la tabla derecha.
    El resultado tiene exactamente las mismas filas que izquierda.
    """
    raise NotImplementedError("Completa unir_sin_inflar")
