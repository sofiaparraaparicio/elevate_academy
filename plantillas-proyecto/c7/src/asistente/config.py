import json
from pathlib import Path

RAIZ = Path(__file__).resolve().parents[2]


def cargar_config(ruta=RAIZ / "config.json"):
    with open(ruta, encoding="utf-8") as f:
        return json.load(f)


def cargar_jsonl(ruta):
    with open(ruta, encoding="utf-8") as f:
        return [json.loads(linea) for linea in f if linea.strip()]


def cargar_prompt(version):
    return (RAIZ / "prompts" / f"{version}.txt").read_text(encoding="utf-8")
