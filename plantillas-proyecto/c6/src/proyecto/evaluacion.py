"""Métricas con su incertidumbre."""
from math import comb, sqrt


def exactitud(predicciones, oro):
    raise NotImplementedError


def f1_macro(predicciones, oro, clases):
    """Media sin ponderar del F1 de cada clase (una clase sin predicciones ni ejemplos aporta 0)."""
    raise NotImplementedError


def wilson(aciertos, n, z=1.96):
    """Intervalo de Wilson (inferior, superior) para una proporción."""
    raise NotImplementedError


def mcnemar(pred_a, pred_b, oro):
    """Comparación pareada de dos sistemas sobre las mismas preguntas.

    Devuelve (b, c, p): b = casos que A acierta y B falla, c = al revés,
    p = p-valor bilateral exacto (binomial con p = 0,5 sobre b + c), sin pasar de 1.
    """
    raise NotImplementedError
