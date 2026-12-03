import json

import pytest

from proyecto.datos import cargar_jsonl, particionar


def _ejemplos(n, duplicados=0):
    ej = [{"texto": f"Reseña número {i}", "etiqueta": ["positiva", "negativa", "neutra"][i % 3]} for i in range(n)]
    ej += [{"texto": f"  reseña NÚMERO   {i} ", "etiqueta": "positiva"} for i in range(duplicados)]
    return ej


def test_cargar_jsonl(tmp_path):
    ruta = tmp_path / "d.jsonl"
    ruta.write_text('{"texto": "hola", "etiqueta": "neutra"}\n\n{"texto": "adiós ñ", "etiqueta": "negativa"}\n', encoding="utf-8")
    assert cargar_jsonl(ruta) == [{"texto": "hola", "etiqueta": "neutra"}, {"texto": "adiós ñ", "etiqueta": "negativa"}]


def test_sin_fugas_entre_particiones():
    tr, de, pr = particionar(_ejemplos(300, duplicados=40), n_prueba=60, n_desarrollo=40, semilla=0)
    assert len(pr) == 60 and len(de) == 40 and len(tr) == 200, "los duplicados se eliminan antes de partir"
    norm = lambda e: " ".join(e["texto"].lower().split())
    a, b, c = ({norm(e) for e in p} for p in (tr, de, pr))
    assert not (a & b or a & c or b & c), "ningún texto puede estar en dos particiones"


def test_reproducible():
    ej = _ejemplos(200)
    assert particionar(ej, 50, 30, semilla=7) == particionar(ej, 50, 30, semilla=7)
    assert particionar(ej, 50, 30, semilla=7) != particionar(ej, 50, 30, semilla=8)


def test_prueba_demasiado_pequena():
    with pytest.raises(ValueError):
        particionar(_ejemplos(200), n_prueba=30, n_desarrollo=30)
    with pytest.raises(ValueError):
        particionar(_ejemplos(80), n_prueba=60, n_desarrollo=40)
