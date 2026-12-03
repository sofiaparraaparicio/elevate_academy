"""La API valida la entrada, marca lo que no se parece al entrenamiento y responde con su versión."""
from fastapi.testclient import TestClient

from api import app
from contrato import (DIRECCIONAL, EJEMPLO_FUERA, EJEMPLO_VALIDO, EJEMPLOS_INVALIDOS,
                      RANGO_PLAUSIBLE, VERSION)


def test_health_con_el_modelo_cargado():
    with TestClient(app) as cliente:   # «with» ejecuta el lifespan: carga el modelo
        cuerpo = cliente.get("/health").json()
        assert cuerpo["modelo_cargado"] is True
        assert cuerpo["version_modelo"] == VERSION


def test_prediccion_valida():
    with TestClient(app) as cliente:
        r = cliente.post("/predecir", json=EJEMPLO_VALIDO)
        assert r.status_code == 200
        cuerpo = r.json()
        lo, hi = RANGO_PLAUSIBLE
        assert lo < cuerpo["prediccion"] < hi
        assert cuerpo["version_modelo"] == VERSION
        assert cuerpo["fuera_de_distribucion"] is False
        assert cuerpo["peticion_id"], "Cada respuesta debe llevar un identificador de petición."


def test_rechaza_entradas_imposibles():
    with TestClient(app) as cliente:
        for ejemplo in EJEMPLOS_INVALIDOS:
            assert cliente.post("/predecir", json=ejemplo).status_code == 422, f"Debería rechazar {ejemplo}"


def test_marca_lo_que_no_se_parece_al_entrenamiento():
    with TestClient(app) as cliente:
        r = cliente.post("/predecir", json=EJEMPLO_FUERA)
        assert r.status_code == 200 and r.json()["fuera_de_distribucion"] is True


def test_direccional():
    with TestClient(app) as cliente:
        preds = [cliente.post("/predecir", json={**DIRECCIONAL["base"], DIRECCIONAL["variable"]: v}).json()["prediccion"]
                 for v in DIRECCIONAL["valores"]]
        esperado = sorted(preds) if DIRECCIONAL["sentido"] == "sube" else sorted(preds, reverse=True)
        assert preds == esperado, f"La predicción no se mueve en el sentido esperado: {preds}"
