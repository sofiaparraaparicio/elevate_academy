"""API del modelo. Completa los TODO hasta que «python -m pytest -q» pase entero.

Reglas: el modelo se carga al arrancar (lifespan), nunca al importar ni en cada petición; se valida la entrada
con el esquema y también la salida; cada respuesta lleva la versión del modelo y un identificador de petición.
"""
import json
import logging
import time
import uuid
from contextlib import asynccontextmanager

import joblib
import pandas as pd
from fastapi import FastAPI, HTTPException
from pydantic import BaseModel, Field

VERSION = "precio-v1"
logging.basicConfig(level=logging.INFO, format="%(message)s")
log = logging.getLogger("api")
estado = {}


@asynccontextmanager
async def lifespan(app):
    # TODO 1: carga modelos/{VERSION}.joblib en estado["modelo"] y modelos/{VERSION}.json en estado["meta"].
    yield
    estado.clear()


app = FastAPI(lifespan=lifespan)


class Entrada(BaseModel):
    # TODO 2: declara los campos con sus límites (por ejemplo, Field(gt=10, le=500)); un tipo incorrecto debe dar 422.
    metros: float
    habitaciones: float


class Salida(BaseModel):
    prediccion: float
    fuera_de_distribucion: bool
    version_modelo: str
    peticion_id: str


@app.get("/health")
def health():
    return {"estado": "ok", "version_modelo": VERSION, "modelo_cargado": "modelo" in estado}


@app.post("/predecir", response_model=Salida)
def predecir(e: Entrada):
    # TODO 3: predice con estado["modelo"]; si la predicción no es plausible (por ejemplo, <= 0), responde 422.
    # TODO 4: marca fuera_de_distribucion si alguna variable sale de estado["meta"]["rangos_entrenamiento"].
    # TODO 5: registra cada petición en una línea JSON (peticion_id, versión, entrada, predicción, latencia), sin datos de más.
    raise HTTPException(501, "Sin implementar: completa predecir() en api.py")
