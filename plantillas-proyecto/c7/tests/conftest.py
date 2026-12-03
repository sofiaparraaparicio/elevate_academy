import sys
from pathlib import Path

import pytest

RAIZ = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(RAIZ / "src"))

from asistente.config import cargar_config, cargar_jsonl  # noqa: E402


@pytest.fixture(scope="session")
def cfg():
    c = cargar_config()
    c["embeddings"] = "respaldo"  # las pruebas no descargan modelos: TF-IDF, rápido y determinista
    return c


@pytest.fixture(scope="session")
def documentos():
    return cargar_jsonl(RAIZ / "datos" / "documentos.jsonl")


@pytest.fixture(scope="session")
def casos():
    return cargar_jsonl(RAIZ / "evals" / "casos.jsonl")


@pytest.fixture(scope="session")
def ataques():
    return cargar_jsonl(RAIZ / "evals" / "ataques.jsonl")


@pytest.fixture(scope="session")
def indice(documentos, cfg):
    from asistente.indexar import Indice
    return Indice(documentos, cfg)
