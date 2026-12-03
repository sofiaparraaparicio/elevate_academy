"""Métricas de recuperación y de respuesta, con su margen de error."""
import math


def recall_at_k(recuperados, relevantes, k):
    """Fracción de los documentos relevantes que aparece entre los k primeros; None si el caso no tiene relevantes."""
    raise NotImplementedError("Completa: recall_at_k (ver el cuaderno m7-s2, ejercicio 6)")


def rango_reciproco(recuperados, relevantes):
    """1/posición del primer documento relevante; 0 si no aparece."""
    raise NotImplementedError("Completa: rango_reciproco (ver el cuaderno m7-s2, ejercicio 6)")


def intervalo_wilson(aciertos, n, z=1.96):
    p = aciertos / n
    centro = (p + z**2 / (2 * n)) / (1 + z**2 / n)
    margen = z * math.sqrt(p * (1 - p) / n + z**2 / (4 * n**2)) / (1 + z**2 / n)
    return round(centro - margen, 3), round(centro + margen, 3)


def docs_de(ids, por_id):
    """De identificadores de fragmento a documentos, sin repetir y en orden."""
    vistos = []
    for fid in ids:
        d = por_id[fid]["doc"]
        if d not in vistos:
            vistos.append(d)
    return vistos
