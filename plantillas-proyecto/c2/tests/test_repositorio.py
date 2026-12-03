"""Lo que mira quien revisa un portafolio: README, versiones fijadas, nada secreto y un cuaderno que se ejecuta entero."""
import json
import re
import subprocess
from pathlib import Path

RAIZ = Path(__file__).resolve().parents[1]


def test_readme_completo():
    texto = (RAIZ / "README.md").read_text(encoding="utf-8")
    for seccion in ("## Datos", "## Cómo ejecutarlo", "## Resultados", "## Limitaciones"):
        assert seccion in texto, f"Falta la sección «{seccion}» en el README"
    assert "‹" not in texto, "Quedan huecos ‹…› de la plantilla por rellenar en el README"
    assert "licencia" in texto.lower(), "Di qué licencia tienen los datos"


def test_versiones_fijadas():
    lineas = [l.strip() for l in (RAIZ / "requirements.txt").read_text().splitlines() if l.strip() and not l.startswith("#")]
    assert lineas, "requirements.txt está vacío"
    for l in lineas:
        assert "==" in l, f"Fija la versión exacta con ==: {l}"


def test_sin_secretos():
    patrones = [r"sk-[A-Za-z0-9_-]{20,}", r"AKIA[0-9A-Z]{16}", r"ghp_[A-Za-z0-9]{30,}", r"(?i)(api[_-]?key|password|contraseña)\s*=\s*['\"][^'\"]{8,}"]
    try:
        archivos = subprocess.run(["git", "ls-files"], cwd=RAIZ, capture_output=True, text=True, check=True).stdout.split()
    except (OSError, subprocess.CalledProcessError):
        archivos = [str(p.relative_to(RAIZ)) for p in RAIZ.rglob("*") if p.is_file() and ".venv" not in p.parts and ".git" not in p.parts]
    assert ".env" not in archivos, "El archivo .env está en el repositorio: sácalo y revoca las claves"
    for nombre in archivos:
        p = RAIZ / nombre
        if p.suffix in {".py", ".ipynb", ".md", ".txt", ".toml", ".yml", ".csv", ".cfg", ".json"} and p.exists():
            contenido = p.read_text(encoding="utf-8", errors="ignore")
            for patron in patrones:
                assert not re.search(patron, contenido), f"Parece que hay una clave en {nombre}"


def test_cuaderno_ejecutado_de_arriba_abajo():
    nb = json.loads((RAIZ / "analisis.ipynb").read_text(encoding="utf-8"))
    codigo = [c for c in nb["cells"] if c["cell_type"] == "code" and "".join(c["source"]).strip()]
    cuentas = [c.get("execution_count") for c in codigo]
    assert cuentas and None not in cuentas, "Ejecuta todas las celdas de código antes de guardar el cuaderno"
    assert cuentas == list(range(1, len(cuentas) + 1)), "Reinicia el núcleo y ejecuta todo de arriba abajo antes de guardar (los contadores deben ir 1, 2, 3…)"
    salidas = [o for c in codigo for o in c.get("outputs", [])]
    assert not any(o.get("output_type") == "error" for o in salidas), "Hay celdas que terminan en error"
    imagenes = sum("image/png" in o.get("data", {}) for o in salidas)
    assert imagenes >= 5, f"Se piden al menos cinco gráficos; el cuaderno tiene {imagenes}"


def test_cinco_conclusiones():
    nb = json.loads((RAIZ / "analisis.ipynb").read_text(encoding="utf-8"))
    md = ["".join(c["source"]) for c in nb["cells"] if c["cell_type"] == "markdown"]
    bloque = next((t for t in md if re.search(r"(?im)^#+\s*conclusiones", t)), "")
    puntos = re.findall(r"(?m)^\s*\d+\.\s+\S", bloque)
    assert len(puntos) >= 5, f"La celda de «Conclusiones» debe tener al menos cinco conclusiones numeradas; tiene {len(puntos)}"
    assert "‹" not in bloque, "Rellena los huecos ‹…› de las conclusiones"
