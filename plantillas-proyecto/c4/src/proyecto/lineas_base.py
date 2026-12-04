"""Líneas base de previsión. `historia` es un array o Series con los valores hasta el origen, en orden."""
import numpy as np


def ingenua(historia, h):
    """Repite el último valor h veces."""
    raise NotImplementedError


def ingenua_estacional(historia, h, m):
    """Repite el último ciclo de periodo m: el paso i (desde 1) vale historia[-m + (i - 1) % m]."""
    raise NotImplementedError


def media_estacional(historia, h, m, k):
    """Media de los k últimos ciclos completos de periodo m, repetida para h pasos."""
    raise NotImplementedError
