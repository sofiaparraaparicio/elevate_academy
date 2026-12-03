"""Coste y latencia."""


def coste_por_1000(peticiones, precio_entrada, precio_salida):
    """Coste medio en euros por cada 1000 peticiones.

    peticiones: lista de dicts con tokens_entrada, tokens_salida y, opcional, tokens_pensamiento
    (que se facturan como salida). Precios en euros por millón de tokens.
    """
    raise NotImplementedError


def percentil(valores, q):
    """Percentil q (0-100) con interpolación lineal entre los valores ordenados (como numpy.percentile)."""
    raise NotImplementedError


def punto_equilibrio(coste_fijo, coste_por_1000_a, coste_por_1000_b):
    """Número de peticiones a partir del cual compensa el sistema A, que tiene un coste fijo (por ejemplo, el ajuste
    y la GPU) pero es más barato por petición que B. Devuelve float('inf') si A no es más barato por petición."""
    raise NotImplementedError
