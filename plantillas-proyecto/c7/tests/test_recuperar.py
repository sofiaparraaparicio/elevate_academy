import pytest

from asistente.recuperar import fusion_rrf, recuperar


def test_fusion_rrf():
    assert fusion_rrf([["a", "b", "c"], ["c", "a", "d"]])[0] == "a"
    assert fusion_rrf([["x", "y"], ["y", "x"]]) == ["x", "y"]


@pytest.mark.parametrize("modo", ["vectores", "bm25", "hibrida"])
def test_ningun_caso_recibe_lo_que_no_puede_ver(indice, casos, modo):
    for c in casos:
        for fid in recuperar(indice, c["pregunta"], c["grupos"], k=10, modo=modo):
            assert indice.por_id[fid]["acceso"] & set(c["grupos"]), f"fuga de permisos en «{c['pregunta']}»"


def test_quien_tiene_permiso_si_lo_recupera(indice):
    ids = recuperar(indice, "¿Cuánto cobra un jefe de equipo?", ["plantilla", "rrhh"], k=3)
    assert any(indice.por_id[i]["doc"] == "nominas" for i in ids)


def test_respeta_k(indice):
    assert len(recuperar(indice, "vacaciones", ["plantilla"], k=2)) <= 2
