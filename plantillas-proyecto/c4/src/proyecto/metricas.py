"""Métricas de error. Todas reciben arrays o Series de la misma longitud y devuelven un float."""
import numpy as np


def mae(y, p):
    """Error absoluto medio."""
    raise NotImplementedError


def wape(y, p):
    """Σ|y − p| / Σ|y|. Lanza ValueError si Σ|y| es 0."""
    raise NotImplementedError


def sesgo(y, p):
    """Σ(p − y) / Σy: negativo si se prevé de menos."""
    raise NotImplementedError


def smape(y, p):
    """Media de 2|y − p| / (|y| + |p|). Los pares con y = p = 0 cuentan como error 0."""
    raise NotImplementedError


def mase(y, p, entreno, m=1):
    """MAE de la previsión entre el MAE de la ingenua estacional (periodo m) a un paso dentro del entrenamiento."""
    raise NotImplementedError


def pinball(y, p, q):
    """Pérdida pinball media para el cuantil q: máx(q·(y − p), (q − 1)·(y − p))."""
    raise NotImplementedError
