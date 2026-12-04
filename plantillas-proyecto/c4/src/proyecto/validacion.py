"""Particiones temporales y backtesting por origen móvil, por fecha (vale para formato largo: varias series por fecha)."""
import numpy as np
import pandas as pd


def particion_temporal(df, col_fecha, fecha_corte):
    """Devuelve (entreno, prueba): entreno con fecha <= fecha_corte y prueba con fecha > fecha_corte."""
    raise NotImplementedError


def origenes_backtesting(fechas, n_origenes, horizonte, paso=None):
    """Los n_origenes últimos orígenes (Timestamps), separados `paso` días (por defecto, `horizonte`),
    de forma que el último origen + horizonte días coincida con la última fecha. En orden creciente."""
    raise NotImplementedError


def backtest(df, col_fecha, prever, origenes, horizonte, gap=0):
    """Para cada origen o: entreno = filas con fecha <= o − gap días; prueba = filas con o < fecha <= o + horizonte días.
    Llama a prever(entreno, prueba), que devuelve una previsión por fila de prueba, y devuelve la concatenación
    de las pruebas con dos columnas nuevas: `pred` y `origen`."""
    raise NotImplementedError


def comprobar_sin_fugas(crear_variables, df, col_fecha, col_objetivo, fecha, horizonte, columnas):
    """Prueba de fugas (ya hecha: úsala con tus propias variables).
    Cambia el objetivo desde `fecha` en adelante y comprueba que las `columnas` que devuelve
    crear_variables(df) no cambian en las filas de [fecha, fecha + horizonte). True si no hay fuga."""
    fecha = pd.Timestamp(fecha)
    a = crear_variables(df.copy())
    alterado = df.copy()
    alterado[col_objetivo] = alterado[col_objetivo].where(alterado[col_fecha] < fecha, alterado[col_objetivo] * 7 + 1000)
    b = crear_variables(alterado)
    ventana = lambda x: x[(x[col_fecha] >= fecha) & (x[col_fecha] < fecha + pd.Timedelta(days=horizonte))]
    va, vb = ventana(a)[columnas].to_numpy(float), ventana(b)[columnas].to_numpy(float)
    return bool(np.allclose(va, vb, equal_nan=True))
