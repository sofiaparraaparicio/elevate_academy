"""Mínimo exigible del proyecto. No cambies estas pruebas: añade las tuyas en otro archivo."""
import inspect

import numpy as np
import pytest

import gd
from datos import generar


@pytest.fixture
def datos():
    return generar(n=200, semilla=1)


def test_mse(datos):
    X, y, _ = datos
    w = np.array([0.5, -1.0, 2.0])
    assert np.isclose(gd.mse(X, y, w), np.mean((X @ w - y) ** 2))


def test_gradiente_coincide_con_el_numerico(datos):
    X, y, _ = datos
    rng = np.random.default_rng(0)
    for _ in range(3):
        w = rng.normal(size=X.shape[1])
        num = gd.gradiente_numerico(lambda v: gd.mse(X, y, v), w)
        assert np.allclose(gd.gradiente(X, y, w), num, atol=1e-6)


def test_gradiente_sin_bucles():
    fuente = inspect.getsource(gd.gradiente)
    assert "for " not in fuente and "while " not in fuente, "El gradiente debe ir en forma matricial, sin bucles"


def test_sin_bibliotecas_de_ml():
    fuente = inspect.getsource(gd)
    for prohibida in ("sklearn", "torch", "tensorflow", "statsmodels", "lstsq", "linalg.solve", "linalg.inv"):
        assert prohibida not in fuente, f"No uses {prohibida} en gd.py: el ajuste tiene que ser tuyo"


def test_coincide_con_minimos_cuadrados(datos):
    X, y, _ = datos
    w, perdidas = gd.descenso(X, y, eta=0.9 * gd.eta_maxima(X), pasos=3000)
    w_ls = np.linalg.lstsq(X, y, rcond=None)[0]
    assert np.max(np.abs(w - w_ls)) < 1e-6
    assert len(perdidas) == 3001 and perdidas[-1] <= perdidas[0]


def test_eta_maxima_separa_convergencia_y_divergencia():
    X, y, _ = generar(n=200, semilla=2, escalas=(1.0, 5.0))
    em = gd.eta_maxima(X)
    H = 2 / len(X) * X.T @ X
    assert np.isclose(em, 2 / np.linalg.eigvalsh(H).max())
    _, p_abajo = gd.descenso(X, y, 0.95 * em, 2000)
    _, p_arriba = gd.descenso(X, y, 1.05 * em, 2000)
    assert np.isfinite(p_abajo[-1]) and p_abajo[-1] < p_abajo[0]
    assert (not np.isfinite(p_arriba[-1])) or p_arriba[-1] > 1e6 * p_arriba[0]
