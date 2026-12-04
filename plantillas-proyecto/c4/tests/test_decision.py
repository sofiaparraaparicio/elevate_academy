import numpy as np
import pytest
from proyecto import decision as D


def test_coste_clasificacion():
    prob = np.array([0.9, 0.2, 0.6, 0.05])
    y = np.array([1, 1, 0, 0])
    assert D.coste_clasificacion(prob, y, 0.5, coste_fp=20, coste_fn=500) == 20 + 500


def test_umbral_por_costes_baja_si_fallar_es_caro():
    rng = np.random.default_rng(0)
    p = rng.beta(0.3, 20, 20000)
    y = (rng.random(20000) < p).astype(int)
    u = D.umbral_por_costes(p, y, coste_fp=20, coste_fn=500)
    assert 0.01 <= u <= 0.1
    assert D.coste_clasificacion(p, y, u, 20, 500) < D.coste_clasificacion(p, y, 0.5, 20, 500)


def test_cuantil_critico_y_coste_pedido():
    assert D.cuantil_critico(3, 1) == pytest.approx(0.75)
    assert D.coste_pedido(np.array([10, 10]), np.array([12, 7]), cu=3, co=1) == pytest.approx(2 * 3 + 3 * 1)
