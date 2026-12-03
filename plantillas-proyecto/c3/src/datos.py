"""Datos sintéticos para el proyecto (no hace falta modificarlo)."""
import numpy as np


def generar(n=200, semilla=0, escalas=(1.0, 1.0), ruido=0.5):
    """Devuelve X (con una primera columna de unos para el término independiente), y y los pesos reales.

    escalas controla la dispersión de cada variable: con escalas muy distintas, por ejemplo
    (1, 10), aparece el valle alargado y el descenso necesita una tasa mucho más pequeña.
    """
    rng = np.random.default_rng(semilla)
    Z = rng.normal(size=(n, len(escalas))) * np.asarray(escalas)
    X = np.c_[np.ones(n), Z]
    w_real = np.r_[1.0, rng.uniform(-2, 2, len(escalas))]
    y = X @ w_real + rng.normal(0, ruido, n)
    return X, y, w_real
