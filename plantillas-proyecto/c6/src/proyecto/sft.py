"""Preparar un ejemplo de ajuste supervisado."""


def construir_ejemplo(ids_prompt, ids_respuesta, max_len):
    """Concatena prompt y respuesta y devuelve {"input_ids", "labels", "attention_mask"}.

    - labels vale -100 en las posiciones del prompt (la pérdida solo cuenta la respuesta) y copia los ids en la respuesta.
    - Si no cabe, recorta el PROMPT por la izquierda (se conserva la respuesta entera); si ni la respuesta cabe, ValueError.
    - attention_mask es una lista de unos de la misma longitud.
    """
    raise NotImplementedError
