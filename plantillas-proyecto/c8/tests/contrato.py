"""Contrato de tu servicio: lo único que tienes que adaptar de las pruebas si usas tu propio modelo.

Los valores por defecto corresponden al ejemplo de la plantilla (precio de viviendas en miles de euros).
"""
VERSION = "precio-v1"                      # la misma que VERSION en entrenar.py y api.py

EJEMPLO_VALIDO = {"metros": 80, "habitaciones": 3}
RANGO_PLAUSIBLE = (150, 300)               # entre qué valores debe caer la predicción del ejemplo válido

EJEMPLOS_INVALIDOS = [                     # deben responder 422
    {"metros": -50, "habitaciones": 2},    # valor imposible
    {"metros": 80},                        # falta un campo
    {"metros": 80, "habitaciones": 2.5},   # tipo incorrecto
]

EJEMPLO_FUERA = {"metros": 450, "habitaciones": 10}   # válido, pero lejos de lo visto al entrenar

# Prueba direccional: al subir esta variable, con lo demás fijo, la predicción no debe bajar ("sube") o no debe subir ("baja")
DIRECCIONAL = {"base": {"metros": 50, "habitaciones": 2}, "variable": "metros", "valores": [50, 70, 90, 120], "sentido": "sube"}
