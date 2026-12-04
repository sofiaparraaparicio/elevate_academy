"""Intervalos por bootstrap. Devuelven una tupla (inferior, superior) con los percentiles 2,5 y 97,5 (o los de `nivel`)."""
import numpy as np


def bootstrap_iid(valores, estadistico=np.mean, B=2000, semilla=0, nivel=0.95):
    """Remuestrea valores sueltos con reemplazo. Solo para casos independientes."""
    raise NotImplementedError


def bootstrap_bloques(valores, tam_bloque, estadistico=np.mean, B=2000, semilla=0, nivel=0.95):
    """Remuestrea bloques de `tam_bloque` valores consecutivos (inicios al azar) hasta tener len(valores).
    Para errores autocorrelados (series temporales). Con tam_bloque = 1 equivale al i.i.d."""
    raise NotImplementedError
