import pytest

from proyecto.evaluacion import exactitud, f1_macro, mcnemar, wilson


def test_exactitud_y_f1():
    oro = ["a", "a", "b", "c"]
    pred = ["a", "b", "b", "b"]
    assert exactitud(pred, oro) == 0.5
    # F1: a = 2·1·0,5/1,5 = 0,667; b = 2·(1/3)·1/(4/3) = 0,5; c = 0
    assert f1_macro(pred, oro, ["a", "b", "c"]) == pytest.approx((2 / 3 + 0.5 + 0) / 3)


def test_wilson():
    assert wilson(120, 198) == pytest.approx((0.5366, 0.6715), abs=1e-4)
    lo, hi = wilson(0, 20)
    assert lo == pytest.approx(0, abs=1e-12) and hi == pytest.approx(0.1611, abs=1e-4)


def test_mcnemar():
    oro = [1] * 20
    a = [1] * 15 + [0] * 5
    b = [0] * 12 + [1] * 3 + [0] * 5
    bb, cc, p = mcnemar(a, b, oro)
    assert (bb, cc) == (12, 0)
    assert p == pytest.approx(2 / 2 ** 12)
    assert mcnemar(a, a, oro)[2] == 1.0
