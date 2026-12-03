"""Bucle de entrenamiento, evaluación y puntos de control."""
import torch


def fijar_semilla(semilla):
    """Fija las semillas de random, numpy y torch."""
    raise NotImplementedError


def entrenar_epoca(modelo, cargador, optimizador, perdida_fn, dispositivo="cpu"):
    """Una época en modo train(); devuelve la pérdida media por ejemplo."""
    raise NotImplementedError


@torch.no_grad()
def evaluar(modelo, cargador, dispositivo="cpu"):
    """Modo eval(); devuelve (exactitud, etiquetas reales, predicciones) como (float, list, list)."""
    raise NotImplementedError


def guardar_control(ruta, modelo, optimizador, epoca):
    """Guarda pesos, estado del optimizador y época."""
    raise NotImplementedError


def cargar_control(ruta, modelo, optimizador):
    """Carga con weights_only=True y devuelve la época por la que seguir."""
    raise NotImplementedError


def matriz_confusion(reales, predichas, n_clases):
    """Lista de listas: fila = clase real, columna = clase predicha."""
    raise NotImplementedError
