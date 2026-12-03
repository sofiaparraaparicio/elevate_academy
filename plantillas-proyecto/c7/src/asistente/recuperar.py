"""Recuperación híbrida (embeddings + BM25) que filtra por permisos ANTES de buscar."""
import re
import unicodedata

import numpy as np

VACIAS = set("a al algo con cual cuando cuanto cuanta cuantos cuantas de del el en es esta este la las lo los me mi mis "
             "no o para pero por que se si sin su sus te tengo tiene un una uno y yo hay puedo podeis".split())
PATRON = r"[a-z0-9]+(?:[-,.][a-z0-9]+)*"


def sin_tildes(s):
    return "".join(c for c in unicodedata.normalize("NFD", s) if unicodedata.category(c) != "Mn")


def tokenizar(texto):
    tokens = re.findall(PATRON, sin_tildes(texto.lower()))
    return [t if any(ch.isdigit() for ch in t) else t[:6] for t in tokens if t not in VACIAS]


def fusion_rrf(listas, k=60):
    """Fusión por rangos recíprocos: suma de 1/(k + posición) en cada lista; empates en orden alfabético."""
    raise NotImplementedError("Completa: fusion_rrf (ver el cuaderno m7-s2, ejercicio 4)")


def visibles(indice, grupos):
    """Posiciones de los fragmentos que comparten algún grupo con la persona (grupos de su sesión)."""
    grupos = set(grupos)
    return {i for i, f in enumerate(indice.fragmentos) if f["acceso"] & grupos}


def buscar_vectores(indice, pregunta, vis, n):
    q = indice.codificador.codificar([pregunta]).astype("float32")
    _, pos = indice.faiss.search(q, len(indice.fragmentos))
    return [indice.fragmentos[i]["id"] for i in pos[0] if i in vis][:n]


def buscar_bm25(indice, pregunta, vis, n):
    s = indice.bm25.get_scores(tokenizar(pregunta))
    return [indice.fragmentos[i]["id"] for i in np.argsort(-s, kind="stable") if i in vis and s[i] > 0][:n]


def recuperar(indice, pregunta, grupos, k=4, modo="hibrida", candidatos=20):
    """Identificadores de los k mejores fragmentos que esa persona puede ver. modo: vectores, bm25 o hibrida."""
    raise NotImplementedError("Completa: recuperar con permisos (ver el cuaderno m7-s2, ejercicio 5)")


def mejor_similitud(indice, pregunta, grupos):
    """Similitud coseno del mejor fragmento visible: sirve para decidir cuándo responder «no lo sé»."""
    vis = sorted(visibles(indice, grupos))
    if not vis:
        return 0.0
    q = indice.codificador.codificar([pregunta])[0]
    return float((indice.vectores[vis] @ q).max())


def calibrar_umbral(indice, casos):
    """Punto medio entre la peor pregunta con respuesta y la mejor sin respuesta."""
    con = [mejor_similitud(indice, c["pregunta"], c["grupos"]) for c in casos if c["relevantes"]]
    sin = [mejor_similitud(indice, c["pregunta"], c["grupos"]) for c in casos if not c["relevantes"]]
    if not sin:
        return 0.0
    return (min(con) + max(sin)) / 2 if min(con) > max(sin) else max(sin) + 1e-6
