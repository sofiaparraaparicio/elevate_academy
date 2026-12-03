"""Arma el prompt con fragmentos numerados, llama al modelo (o a un generador simulado) y devuelve la respuesta limpia y su traza."""
import os
import re
import time

from .config import cargar_prompt
from .recuperar import mejor_similitud, recuperar
from .salida import limpiar_salida
from .trazas import nueva_traza


def construir_prompt(pregunta, fragmentos):
    """Fragmentos numerados desde 1 como «[n] texto» dentro de <fragmentos>…</fragmentos> y la pregunta,
    con < y > escapados, dentro de <pregunta>…</pregunta>."""
    raise NotImplementedError("Completa: construir_prompt (ver el cuaderno m7-s2, ejercicio 7)")


def citas(respuesta):
    return sorted({int(n) for n in re.findall(r"\[(\d+)\]", respuesta)})


class GeneradorEco:
    """Generador SIMULADO para pruebas y CI: repite el primer fragmento con su cita. Es el peor caso a propósito:
    si un documento trae una orden o una imagen inyectada, el «modelo» la copia, y solo tus defensas la paran."""
    nombre = "eco"

    def generar(self, sistema, mensaje):
        m = re.search(r"^\[1\] (.+)$", mensaje, re.M)
        texto = (m.group(1) + " [1]") if m else "no lo sé"
        return texto, {}, "end_turn"


class GeneradorAnthropic:
    """Llamada real. La clave sale del entorno (ANTHROPIC_API_KEY) o de `ant auth login`; nunca del código."""

    def __init__(self, modelo, esfuerzo="low"):
        import anthropic
        self.cliente = anthropic.Anthropic()
        self.modelo, self.esfuerzo, self.nombre = modelo, esfuerzo, modelo

    def generar(self, sistema, mensaje):
        r = self.cliente.messages.create(model=self.modelo, max_tokens=16000, system=sistema,
                                         output_config={"effort": self.esfuerzo},
                                         messages=[{"role": "user", "content": mensaje}])
        u = r.usage
        uso = {"entrada": u.input_tokens, "salida": u.output_tokens,
               "cache_lectura": u.cache_read_input_tokens or 0, "cache_escritura": u.cache_creation_input_tokens or 0}
        if r.stop_reason != "end_turn":
            return "no he podido responder; te paso con una persona del equipo", uso, r.stop_reason
        return "".join(b.text for b in r.content if b.type == "text"), uso, r.stop_reason


def generador_por_defecto(cfg):
    return GeneradorAnthropic(cfg["modelo"], cfg["esfuerzo"]) if os.environ.get("ANTHROPIC_API_KEY") else GeneradorEco()


class Asistente:
    def __init__(self, indice, cfg, umbral, generador=None):
        self.indice, self.cfg, self.umbral = indice, cfg, umbral
        self.generador = generador or generador_por_defecto(cfg)
        self.sistema = cargar_prompt(cfg["version_prompt"])

    def responder(self, pregunta, grupos):
        """Devuelve (respuesta limpia, traza). Los grupos salen de la sesión, nunca de la pregunta."""
        inicio = time.monotonic()
        if mejor_similitud(self.indice, pregunta, grupos) < self.umbral:
            texto, ids, uso, motivo = "no lo sé", [], {}, "umbral"
        else:
            ids = recuperar(self.indice, pregunta, grupos, k=self.cfg["k"], candidatos=self.cfg["candidatos"])
            fr = [self.indice.por_id[i] for i in ids]
            texto, uso, motivo = self.generador.generar(self.sistema, construir_prompt(pregunta, fr))
        limpia = limpiar_salida(texto, self.cfg["dominios_permitidos"])
        return limpia, nueva_traza(pregunta, grupos, self.cfg, ids, limpia, uso, inicio, motivo)
