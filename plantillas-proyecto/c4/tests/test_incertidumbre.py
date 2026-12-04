import numpy as np
from proyecto import incertidumbre as I


def ar1(n=365, phi=0.7, semilla=0):
    rng = np.random.default_rng(semilla)
    e = np.zeros(n)
    for t in range(1, n):
        e[t] = phi * e[t - 1] + rng.normal(0, 10)
    return e


def test_bootstrap_iid_contiene_la_media():
    v = np.random.default_rng(1).normal(5, 1, 400)
    lo, hi = I.bootstrap_iid(v)
    assert lo < v.mean() < hi and 0.1 < hi - lo < 0.3


def test_bootstrap_reproducible():
    v = np.arange(50.0)
    assert I.bootstrap_iid(v, semilla=3) == I.bootstrap_iid(v, semilla=3)


def test_bloques_mas_anchos_con_autocorrelacion():
    e = ar1()
    lo1, hi1 = I.bootstrap_bloques(e, 1)
    lo14, hi14 = I.bootstrap_bloques(e, 14)
    assert lo14 < e.mean() < hi14
    assert (hi14 - lo14) > 1.5 * (hi1 - lo1)


def test_otro_estadistico():
    v = np.random.default_rng(2).exponential(1, 300)
    lo, hi = I.bootstrap_bloques(v, 5, estadistico=np.median)
    assert lo < np.median(v) < hi
