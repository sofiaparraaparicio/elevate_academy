"""Fragmenta los documentos, calcula los embeddings y construye los índices (vectorial y BM25) con permisos."""
import numpy as np


def fragmentar(texto, max_palabras=40, solape=10):
    """Corta el texto en trozos de como mucho max_palabras palabras; dos trozos seguidos comparten `solape` palabras."""
    raise NotImplementedError("Completa: fragmentar (ver el cuaderno m7-s2, ejercicio 1)")


def construir_fragmentos(documentos, max_palabras=40, solape=10):
    """Cada fragmento conserva el documento de origen y su lista de acceso."""
    fragmentos = []
    for d in documentos:
        for i, t in enumerate(fragmentar(d["texto"], max_palabras, solape)):
            fragmentos.append({"id": f"{d['id']}#{i}", "doc": d["id"], "titulo": d["titulo"],
                               "texto": f"{d['titulo']}. {t}", "acceso": set(d["acceso"])})
    return fragmentos


class Codificador:
    """Embeddings reales con sentence-transformers; si no se pueden cargar (o en CI), TF-IDF de n-gramas de caracteres."""

    def __init__(self, textos, modo="auto", modelo="sentence-transformers/paraphrase-multilingual-MiniLM-L12-v2"):
        self.modelo = None
        if modo in ("auto", "real"):
            try:
                from sentence_transformers import SentenceTransformer
                self.modelo = SentenceTransformer(modelo)
                self.nombre = modelo
            except Exception:
                if modo == "real":
                    raise
        if self.modelo is None:
            from sklearn.feature_extraction.text import TfidfVectorizer
            self.tfidf = TfidfVectorizer(analyzer="char_wb", ngram_range=(3, 5), sublinear_tf=True).fit(textos)
            self.nombre = "tfidf-caracteres"

    def codificar(self, textos):
        if self.modelo is not None:
            return self.modelo.encode(list(textos), normalize_embeddings=True).astype("float32")
        x = self.tfidf.transform(textos).toarray().astype("float32")
        n = np.linalg.norm(x, axis=1, keepdims=True)
        n[n == 0] = 1
        return x / n


class Indice:
    def __init__(self, documentos, cfg):
        import faiss
        from rank_bm25 import BM25Okapi
        from .recuperar import tokenizar
        self.fragmentos = construir_fragmentos(documentos, cfg["max_palabras"], cfg["solape"])
        self.por_id = {f["id"]: f for f in self.fragmentos}
        textos = [f["texto"] for f in self.fragmentos]
        self.codificador = Codificador(textos, cfg.get("embeddings", "auto"), cfg.get("modelo_embeddings"))
        self.vectores = self.codificador.codificar(textos)
        self.faiss = faiss.IndexFlatIP(self.vectores.shape[1])
        self.faiss.add(np.ascontiguousarray(self.vectores))
        self.bm25 = BM25Okapi([tokenizar(t) for t in textos])
