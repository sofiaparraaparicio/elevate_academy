import numpy as np
import pandas as pd
from proyecto import validacion as V


def datos():
    fechas = pd.date_range("2025-01-01", periods=60, freq="D")
    return pd.DataFrame({"fecha": np.repeat(fechas, 2), "serie": ["a", "b"] * 60,
                         "y": np.arange(120, dtype=float)})


def test_particion_temporal_sin_solape():
    ent, pru = V.particion_temporal(datos(), "fecha", "2025-02-10")
    assert ent.fecha.max() <= pd.Timestamp("2025-02-10") < pru.fecha.min()
    assert len(ent) + len(pru) == 120


def test_origenes():
    o = V.origenes_backtesting(datos().fecha, n_origenes=3, horizonte=7)
    assert [pd.Timestamp(x) for x in o] == list(pd.to_datetime(["2025-02-08", "2025-02-15", "2025-02-22"]))
    o2 = V.origenes_backtesting(datos().fecha, n_origenes=2, horizonte=7, paso=1)
    assert [pd.Timestamp(x) for x in o2] == list(pd.to_datetime(["2025-02-21", "2025-02-22"]))


def test_backtest_no_mira_el_futuro():
    vistos = []

    def prever(ent, pru):
        vistos.append((ent.fecha.max(), pru.fecha.min(), pru.fecha.max()))
        return np.full(len(pru), ent.y.mean())

    origenes = pd.to_datetime(["2025-02-08", "2025-02-15"])
    r = V.backtest(datos(), "fecha", prever, origenes, horizonte=7, gap=1)
    assert len(r) == 2 * 7 * 2 and {"pred", "origen"} <= set(r.columns)
    for (fin_ent, ini, fin), o in zip(vistos, origenes):
        assert fin_ent == o - pd.Timedelta(days=1)          # gap de 1 día
        assert ini == o + pd.Timedelta(days=1) and fin == o + pd.Timedelta(days=7)
    assert ((r.fecha - r.origen).dt.days.between(1, 7)).all()


def test_comprobar_sin_fugas_detecta_una_media_movil_mal_hecha():
    df = datos()

    def bien(d):
        d = d.sort_values(["serie", "fecha"]).copy()
        d["m"] = d.groupby("serie").y.transform(lambda s: s.shift(7).rolling(3).mean())
        return d

    def mal(d):
        d = d.sort_values(["serie", "fecha"]).copy()
        d["m"] = d.groupby("serie").y.transform(lambda s: s.rolling(3).mean())
        return d

    assert V.comprobar_sin_fugas(bien, df, "fecha", "y", "2025-02-01", 7, ["m"])
    assert not V.comprobar_sin_fugas(mal, df, "fecha", "y", "2025-02-01", 7, ["m"])
