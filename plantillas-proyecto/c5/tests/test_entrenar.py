import torch
from torch.utils.data import DataLoader, TensorDataset

from clasificador.entrenar import (cargar_control, entrenar_epoca, evaluar, fijar_semilla,
                                   guardar_control, matriz_confusion)
from clasificador.modelo import CNNDesdeCero


def test_aprende_y_evalua(datos_sinteticos):
    x, y = datos_sinteticos
    fijar_semilla(0)
    red = CNNDesdeCero(2)
    opt = torch.optim.Adam(red.parameters(), lr=1e-3)
    cargador = DataLoader(TensorDataset(x, y), batch_size=32, shuffle=True)
    perdidas = [entrenar_epoca(red, cargador, opt, torch.nn.CrossEntropyLoss()) for _ in range(6)]
    assert perdidas[-1] < perdidas[0], "la pérdida debe bajar"
    exactitud, reales, predichas = evaluar(red, DataLoader(TensorDataset(x, y), batch_size=32))
    assert not red.training, "evaluar debe dejar el modelo en eval()"
    assert exactitud > 0.9 and len(reales) == len(predichas) == len(y)


def test_semilla_reproducible():
    fijar_semilla(3)
    a = CNNDesdeCero(2).state_dict()
    fijar_semilla(3)
    b = CNNDesdeCero(2).state_dict()
    assert all(torch.equal(a[k], b[k]) for k in a)


def test_punto_de_control(tmp_path):
    red = CNNDesdeCero(2)
    opt = torch.optim.Adam(red.parameters())
    red(torch.zeros(1, 3, 64, 64)).sum().backward()
    opt.step()
    guardar_control(tmp_path / "c.pt", red, opt, 4)
    otra = CNNDesdeCero(2)
    opt2 = torch.optim.Adam(otra.parameters())
    assert cargar_control(tmp_path / "c.pt", otra, opt2) == 5
    assert all(torch.equal(p, q) for p, q in zip(red.state_dict().values(), otra.state_dict().values()))
    assert opt2.state_dict()["state"], "el estado del optimizador también se guarda"


def test_matriz_confusion():
    m = matriz_confusion([0, 0, 1, 2, 2], [0, 1, 1, 2, 0], 3)
    assert m == [[1, 1, 0], [0, 1, 0], [1, 0, 1]]
