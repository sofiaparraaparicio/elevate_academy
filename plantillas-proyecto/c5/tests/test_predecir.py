import json

import torch

from clasificador.modelo import CNNDesdeCero
from clasificador.predecir import cargar_modelo, guardar_modelo, predecir


def test_guardar_cargar_predecir(tmp_path):
    torch.manual_seed(0)
    red = CNNDesdeCero(3).eval()
    clases = ["roble", "pino", "haya"]
    media, desv = (0.4, 0.5, 0.6), (0.2, 0.25, 0.3)
    guardar_modelo(red, str(tmp_path / "modelo"), clases, media, desv)
    assert (tmp_path / "modelo.safetensors").exists(), "los pesos van en safetensors, no en pickle"
    meta = json.loads((tmp_path / "modelo.json").read_text(encoding="utf-8"))
    assert meta["clases"] == clases
    cargado, meta2 = cargar_modelo(CNNDesdeCero(3), str(tmp_path / "modelo"))
    assert not cargado.training
    imgs = torch.rand(5, 3, 64, 64)
    esperado = red(((imgs - torch.tensor(media)[:, None, None]) / torch.tensor(desv)[:, None, None])).argmax(1)
    assert predecir(cargado, meta2, imgs) == [clases[i] for i in esperado], "predecir debe normalizar igual que en el entrenamiento"
