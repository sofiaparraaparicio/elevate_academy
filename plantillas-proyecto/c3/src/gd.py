"""Descenso de gradiente a mano para la regresión lineal, solo con NumPy.

Completa cada función (borra la línea raise NotImplementedError) y ejecuta
    python -m pytest
hasta que todas las pruebas pasen. No uses scikit-learn ni ninguna biblioteca de ML.
"""
import numpy as np


def mse(X, y, w):
    """Error cuadrático medio: (1/n)·‖Xw − y‖²."""
    raise NotImplementedError("Completa mse")


def gradiente(X, y, w):
    """Gradiente del error cuadrático medio respecto de w, en forma matricial y sin bucles."""
    raise NotImplementedError("Completa gradiente")


def gradiente_numerico(f, w, h=1e-6):
    """Aproxima el gradiente de f en w con diferencias centradas, componente a componente."""
    raise NotImplementedError("Completa gradiente_numerico")


def descenso(X, y, eta, pasos, w0=None):
    """Aplica w ← w − η·∇L(w) durante `pasos` pasos, empezando en w0 (ceros si es None).

    Devuelve (w_final, perdidas), donde perdidas es un array con la pérdida antes del primer
    paso y después de cada paso (longitud pasos + 1). Si la pérdida deja de ser finita, para y
    devuelve lo calculado hasta entonces.
    """
    raise NotImplementedError("Completa descenso")


def eta_maxima(X):
    """Tasa de aprendizaje a partir de la cual diverge: 2 / λmáx de la hessiana (2/n)·XᵀX."""
    raise NotImplementedError("Completa eta_maxima")
