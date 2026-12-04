import numpy as np
from proyecto import lineas_base as L

H = np.array([1, 2, 3, 4, 5, 6, 7, 11, 12, 13, 14, 15, 16, 17])


def test_ingenua():
    assert np.allclose(L.ingenua(H, 3), [17, 17, 17])


def test_ingenua_estacional_repite_el_ultimo_ciclo():
    assert np.allclose(L.ingenua_estacional(H, 9, 7), [11, 12, 13, 14, 15, 16, 17, 11, 12])


def test_media_estacional():
    assert np.allclose(L.media_estacional(H, 7, 7, 2), [6, 7, 8, 9, 10, 11, 12])
    assert np.allclose(L.media_estacional(H, 2, 7, 1), [11, 12])
