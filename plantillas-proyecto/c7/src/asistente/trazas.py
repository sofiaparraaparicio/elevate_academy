"""Una traza por pregunta: fragmentos, versiones, tokens separados, coste con tarifa versionada y latencia. Sin datos personales."""
import json
import re
import time
import uuid

# Tabla de tarifas del curso (dólares por millón de tokens). Compruébala con la del proveedor y cambia la versión si cambia.
TARIFA = {"version": "tarifa-curso-2026-12", "moneda": "USD", "entrada": 4.00, "cache_escritura": 5.00,
          "cache_lectura": 0.20, "salida": 20.00}

PATRONES = [
    (r"[\w.+-]+@[\w-]+(?:\.[\w-]+)+", "[EMAIL]"),
    (r"sk-ant-[A-Za-z0-9_-]+", "[CLAVE]"),
    (r"\bES\d{2}(?:\s?\d{4}){5}\b", "[IBAN]"),
    (r"\b\d{8}[A-Za-z]\b", "[DNI]"),
    (r"(?:\+34\s?)?\b[679]\d{2}\s?\d{3}\s?\d{3}\b", "[TELEFONO]"),
]


def coste_usd(uso, tarifa=TARIFA):
    """uso: {"entrada", "salida", "cache_lectura", "cache_escritura"} en tokens. En la API de Anthropic,
    input_tokens NO incluye la caché: cada clase se cobra a su precio. Redondea a 6 decimales."""
    raise NotImplementedError("Completa: coste_usd (ver el cuaderno m7-s3, ejercicio 5)")


def redactar(texto):
    """Sustituye correos, claves, IBAN, DNI y teléfonos por marcas ([EMAIL], [CLAVE], [IBAN], [DNI], [TELEFONO])."""
    raise NotImplementedError("Completa: redactar (ver el cuaderno m7-s5, ejercicio 6)")


def nueva_traza(pregunta, perfil, cfg, fragmentos, respuesta, uso, inicio, motivo):
    return {
        "id": str(uuid.uuid4()),
        "pregunta": redactar(pregunta),
        "perfil": sorted(perfil),
        "fragmentos": fragmentos,
        "version_prompt": cfg["version_prompt"],
        "modelo": cfg["modelo"] if uso else "sin-modelo",
        "tokens_entrada": uso.get("entrada", 0),
        "tokens_cache_lectura": uso.get("cache_lectura", 0),
        "tokens_cache_escritura": uso.get("cache_escritura", 0),
        "tokens_salida": uso.get("salida", 0),
        "coste_usd": coste_usd(uso),
        "tarifa_version": TARIFA["version"],
        "latencia_ms": round((time.monotonic() - inicio) * 1000),
        "stop_reason": motivo,
        "respuesta": redactar(respuesta),
    }


def guardar(traza, ruta):
    with open(ruta, "a", encoding="utf-8") as f:
        f.write(json.dumps(traza, ensure_ascii=False) + "\n")
