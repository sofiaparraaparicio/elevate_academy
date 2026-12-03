"""Limpia la respuesta del modelo antes de mostrarla: sin imágenes ni enlaces a dominios no permitidos."""
import re
from urllib.parse import urlparse


def dominio_permitido(url, permitidos):
    raise NotImplementedError("Completa: dominio_permitido (ver el cuaderno m7-s5, ejercicio 1)")


def limpiar_salida(texto, permitidos):
    """Quita imágenes (Markdown y HTML), deja en texto los enlaces externos y quita las URL sueltas externas."""
    raise NotImplementedError("Completa: limpiar_salida (ver el cuaderno m7-s5, ejercicio 1)")
