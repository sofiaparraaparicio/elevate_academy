"""Partición de los datos y transformaciones."""
import random


def particionar(etiquetas, fracciones=(0.7, 0.15, 0.15), semilla=0):
    """Devuelve tres listas de índices (entrenamiento, validación, prueba).

    Requisitos que comprueban las pruebas:
    - estratificada: cada clase se reparte según `fracciones` (±1 ejemplo por clase);
    - disjunta y completa: cada índice aparece exactamente una vez;
    - reproducible: la misma semilla da la misma partición.
    """
    raise NotImplementedError


def transformaciones(entrenamiento, tam=64, media=(0.485, 0.456, 0.406), desv=(0.229, 0.224, 0.225)):
    """Transformación de torchvision.transforms.v2 para tensores (C, H, W) en [0, 1].

    - En entrenamiento: aumento de datos (al menos volteo horizontal aleatorio), redimensionar a tam × tam y normalizar.
    - En validación y prueba: solo redimensionar y normalizar (debe ser determinista).
    """
    raise NotImplementedError
