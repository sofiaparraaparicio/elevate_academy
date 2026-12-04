import numpy as np
import pytest
from proyecto import metricas as M

Y = np.array([12, 12, 13, 14, 21, 27, 11])
P = np.array([11, 13, 12, 13, 21, 25, 10])
ENT = np.array([10, 12, 11, 13, 20, 26, 9, 11, 13, 12, 14, 22, 25, 10])


def test_mae_y_wape():
    assert M.mae(Y, P) == pytest.approx(1.0)
    assert M.wape(Y, P) == pytest.approx(7 / 110)


def test_wape_sin_ventas_da_error():
    with pytest.raises(ValueError):
        M.wape(np.zeros(3), np.ones(3))


def test_sesgo_signo():
    assert M.sesgo(Y, P) == pytest.approx(-5 / 110)
    assert M.sesgo(Y, Y + 1) > 0


def test_mase_usa_la_ingenua_estacional_del_entrenamiento():
    assert M.mase(Y, P, ENT, m=7) == pytest.approx(0.875)
    assert M.mase(Y, P, ENT, m=1) == pytest.approx(1 / np.mean(np.abs(np.diff(ENT))))


def test_smape_con_ceros():
    assert M.smape(np.array([0, 4]), np.array([0, 2])) == pytest.approx((0 + 2 * 2 / 6) / 2)
    assert M.smape(Y, P) == pytest.approx(np.mean(2 * np.abs(Y - P) / (Y + P)))


def test_pinball_asimetrica():
    assert M.pinball(np.array([50]), np.array([40]), 0.8) == pytest.approx(8)
    assert M.pinball(np.array([50]), np.array([60]), 0.8) == pytest.approx(2)


def test_aceptan_series_de_pandas():
    import pandas as pd
    assert M.wape(pd.Series(Y), pd.Series(P)) == pytest.approx(7 / 110)
