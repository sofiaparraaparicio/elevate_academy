"""Carga y partición de los datos."""
import json


def cargar_jsonl(ruta):
    """Lista de diccionarios, uno por línea no vacía del archivo JSONL (UTF-8)."""
    raise NotImplementedError


def normalizar(texto):
    """Clave para detectar duplicados: minúsculas y espacios colapsados."""
    return " ".join(texto.lower().split())


def particionar(ejemplos, n_prueba, n_desarrollo, semilla=0):
    """Devuelve (entrenamiento, desarrollo, prueba) como listas de ejemplos.

    - Elimina duplicados (por `normalizar(ej["texto"])`) ANTES de partir: ningún texto puede caer en dos particiones.
    - Reproducible con la misma semilla.
    - Lanza ValueError si n_prueba < 50 (con menos, el intervalo de confianza no sirve para decidir)
      o si no hay ejemplos suficientes.
    """
    raise NotImplementedError
