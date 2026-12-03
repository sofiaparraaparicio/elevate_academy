from collections import Counter

import torch

from clasificador.datos import particionar, transformaciones


def test_particion_disjunta_completa_y_reproducible():
    etiquetas = [i % 3 for i in range(300)]
    tr, va, te = particionar(etiquetas, semilla=1)
    todos = list(tr) + list(va) + list(te)
    assert sorted(todos) == list(range(300)), "cada índice debe aparecer exactamente una vez"
    assert particionar(etiquetas, semilla=1) == (tr, va, te), "la misma semilla debe dar la misma partición"
    assert particionar(etiquetas, semilla=2) != (tr, va, te), "otra semilla debería barajar distinto"


def test_particion_estratificada():
    etiquetas = [0] * 200 + [1] * 40
    tr, va, te = particionar(etiquetas, (0.7, 0.15, 0.15), semilla=0)
    for parte, frac in ((tr, 0.7), (va, 0.15), (te, 0.15)):
        c = Counter(etiquetas[i] for i in parte)
        assert abs(c[0] - 200 * frac) <= 1 and abs(c[1] - 40 * frac) <= 1, "cada clase debe repartirse en las mismas proporciones"


def test_aumento_solo_en_entrenamiento():
    img = torch.rand(3, 80, 80)
    t_va = transformaciones(entrenamiento=False)
    a, b = t_va(img), t_va(img)
    assert a.shape == (3, 64, 64)
    assert torch.equal(a, b), "la transformación de validación debe ser determinista (sin aumento de datos)"
    t_tr = transformaciones(entrenamiento=True)
    torch.manual_seed(0)
    salidas = [t_tr(img) for _ in range(8)]
    assert all(s.shape == (3, 64, 64) for s in salidas)
    assert any(not torch.equal(salidas[0], s) for s in salidas[1:]), "en entrenamiento debe haber aumento de datos aleatorio"


def test_normalizacion():
    t_va = transformaciones(entrenamiento=False, media=(0.5, 0.5, 0.5), desv=(0.5, 0.5, 0.5))
    salida = t_va(torch.ones(3, 64, 64))
    assert torch.allclose(salida, torch.ones(3, 64, 64)), "con media 0,5 y desviación 0,5, un píxel de valor 1 debe valer 1"
