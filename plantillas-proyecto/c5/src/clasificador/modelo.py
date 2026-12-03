"""Los dos modelos que comparas."""
from torch import nn


class CNNDesdeCero(nn.Module):
    """Red convolucional para imágenes 3 × 64 × 64 que devuelve una puntuación (logit) por clase.

    Diseño libre (por ejemplo, tres bloques convolución-ReLU-MaxPool y una capa lineal), con menos de 2 millones de parámetros.
    No pongas softmax al final: nn.CrossEntropyLoss ya lo aplica.
    """

    def __init__(self, n_clases):
        super().__init__()
        raise NotImplementedError

    def forward(self, x):
        raise NotImplementedError


def crear_transfer(n_clases, pesos="DEFAULT", congelar=True):
    """ResNet-18 de torchvision con una cabeza nueva de n_clases salidas.

    Con congelar=True, solo se entrena la cabeza nueva. Con pesos=None no se descarga nada (lo usan las pruebas).
    """
    raise NotImplementedError


def contar_entrenables(modelo):
    """Número de parámetros con requires_grad=True."""
    raise NotImplementedError
