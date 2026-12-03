"""Guardar el modelo con lo que necesita para predecir, y predecir."""


def guardar_modelo(modelo, ruta_base, clases, media, desv):
    """Guarda los pesos en `ruta_base + '.safetensors'` y en `ruta_base + '.json'` las clases, la media y la desviación."""
    raise NotImplementedError


def cargar_modelo(modelo_vacio, ruta_base):
    """Carga los pesos en `modelo_vacio` (misma arquitectura) y devuelve (modelo en eval(), metadatos)."""
    raise NotImplementedError


def predecir(modelo, metadatos, imagenes):
    """Recibe un tensor (B, 3, 64, 64) en [0, 1] SIN normalizar, aplica la misma normalización que en el
    entrenamiento y devuelve la lista de nombres de clase predichos."""
    raise NotImplementedError
