"""El mínimo exigible de la evaluación: un conjunto de casos suficiente y una recuperación que funciona."""
from asistente.metricas import docs_de, rango_reciproco, recall_at_k
from asistente.recuperar import recuperar


def test_metricas_a_mano():
    assert recall_at_k(["a", "b", "c"], ["b", "z"], 3) == 0.5
    assert recall_at_k(["a"], [], 3) is None
    assert rango_reciproco(["a", "b", "c"], ["b", "c"]) == 0.5
    assert rango_reciproco(["a"], ["z"]) == 0.0


def test_conjunto_de_casos_suficiente(casos):
    assert len(casos) >= 30, f"casos.jsonl tiene {len(casos)} casos: escribe al menos 30 (la rúbrica pide 50, con 15 reservados)"
    sin = [c for c in casos if not c["relevantes"]]
    assert len(sin) >= 3, "incluye al menos 3 casos en los que lo correcto es «no lo sé» (fuera de tema o sin permiso)"
    for c in casos:
        assert {"pregunta", "grupos", "relevantes", "esperada"} <= set(c), f"caso incompleto: {c}"


def test_recuperacion_minima(indice, casos):
    con = [c for c in casos if c["relevantes"]]
    r = [docs_de(recuperar(indice, c["pregunta"], c["grupos"], k=10), indice.por_id) for c in con]
    recall3 = sum(recall_at_k(x, c["relevantes"], 3) for x, c in zip(r, con)) / len(con)
    mrr = sum(rango_reciproco(x, c["relevantes"]) for x, c in zip(r, con)) / len(con)
    assert recall3 >= 0.8, f"recall@3 = {recall3:.2f}: la búsqueda híbrida debería encontrar el 80 % de los relevantes"
    assert mrr >= 0.7, f"MRR = {mrr:.2f}"
