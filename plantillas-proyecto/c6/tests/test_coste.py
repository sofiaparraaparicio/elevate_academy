import math

import pytest

from proyecto.coste import coste_por_1000, percentil, punto_equilibrio
from proyecto.lora import params_lora


def test_coste_con_pensamiento():
    pet = [{"tokens_entrada": 2000, "tokens_salida": 400, "tokens_pensamiento": 6000},
           {"tokens_entrada": 2000, "tokens_salida": 400}]
    # 0,102 € y 0,012 €: media 0,057 € por petición, 57 € por cada 1000
    assert coste_por_1000(pet, 3, 15) == pytest.approx(57.0)


def test_percentiles():
    lat = [0.8, 1.0, 1.2, 1.1, 0.9, 5.0, 1.0, 0.95, 1.05, 1.15]
    assert percentil(lat, 50) == pytest.approx(1.025)
    assert percentil(lat, 95) == pytest.approx(3.29)
    assert percentil([3.0], 95) == 3.0


def test_punto_equilibrio():
    assert punto_equilibrio(50, 0.5, 3.0) == pytest.approx(20000)
    assert math.isinf(punto_equilibrio(50, 3.0, 3.0))


def test_params_lora_qwen3():
    assert params_lora(28, 8, [(1024, 2048), (1024, 1024)]) == 1_146_880
