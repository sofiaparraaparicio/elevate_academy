import torch

from clasificador.modelo import CNNDesdeCero, contar_entrenables, crear_transfer


def test_cnn_forma_y_tamano():
    red = CNNDesdeCero(5)
    salida = red(torch.zeros(4, 3, 64, 64))
    assert salida.shape == (4, 5), "una puntuación por clase"
    assert contar_entrenables(red) < 2_000_000
    assert not isinstance(list(red.modules())[-1], torch.nn.Softmax), "sin softmax al final"


def test_transfer_congelado_sin_descargar():
    red = crear_transfer(5, pesos=None, congelar=True)
    assert red(torch.zeros(2, 3, 64, 64)).shape == (2, 5)
    assert contar_entrenables(red) == 512 * 5 + 5, "congelado: solo se entrena la cabeza nueva (512 · 5 + 5)"
    libre = crear_transfer(5, pesos=None, congelar=False)
    assert contar_entrenables(libre) > 11_000_000
