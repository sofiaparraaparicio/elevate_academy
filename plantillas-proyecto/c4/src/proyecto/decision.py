"""Decisiones con costes asimétricos."""
import numpy as np


def coste_clasificacion(prob, y, umbral, coste_fp, coste_fn):
    """Coste total de actuar cuando prob >= umbral: coste_fp por falso positivo y coste_fn por falso negativo."""
    raise NotImplementedError


def umbral_por_costes(prob, y, coste_fp, coste_fn, umbrales=None):
    """El umbral de `umbrales` (por defecto, 0,01 a 0,99 de 0,01 en 0,01) con menor coste_clasificacion.
    Elígelo en validación, nunca en test."""
    raise NotImplementedError


def cuantil_critico(cu, co):
    """Cuantil de la demanda que minimiza el coste esperado: cu / (cu + co)."""
    raise NotImplementedError


def coste_pedido(pedido, demanda, cu, co):
    """Coste total de pedir `pedido` frente a `demanda`: cu por unidad que falta y co por unidad que sobra."""
    raise NotImplementedError
