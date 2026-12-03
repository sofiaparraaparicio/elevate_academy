import pytest

from proyecto.sft import construir_ejemplo


def test_enmascara_el_prompt():
    ej = construir_ejemplo([1, 2, 3, 4], [7, 8, 9], max_len=20)
    assert ej["input_ids"] == [1, 2, 3, 4, 7, 8, 9]
    assert ej["labels"] == [-100, -100, -100, -100, 7, 8, 9], "la pérdida solo cuenta la respuesta"
    assert ej["attention_mask"] == [1] * 7


def test_recorta_el_prompt_y_conserva_la_respuesta():
    ej = construir_ejemplo(list(range(10)), [50, 51], max_len=5)
    assert ej["input_ids"] == [7, 8, 9, 50, 51]
    assert ej["labels"] == [-100, -100, -100, 50, 51]
    with pytest.raises(ValueError):
        construir_ejemplo([1, 2], [5, 6, 7], max_len=2)
