"""Lo que se puede comprobar del repositorio sin ejecutar el modelo: versiones fijadas, secretos y contenedor."""
import re
from pathlib import Path

RAIZ = Path(__file__).resolve().parent.parent
PATRONES_SECRETOS = [r"sk-ant-[A-Za-z0-9_\-]{20,}", r"AKIA[0-9A-Z]{16}", r"-----BEGIN [A-Z ]*PRIVATE KEY-----", r"ghp_[A-Za-z0-9]{36}"]


def lineas_de_dependencias(nombre):
    return [l.split("#")[0].strip() for l in (RAIZ / nombre).read_text(encoding="utf-8").splitlines() if l.split("#")[0].strip()]


def test_dependencias_fijadas():
    for nombre in ("requirements.txt", "requirements-dev.txt"):
        for linea in lineas_de_dependencias(nombre):
            assert "==" in linea, f"{nombre}: fija la versión exacta de «{linea}» con ==."


def test_sin_secretos_en_el_codigo():
    for ruta in RAIZ.rglob("*"):
        if ruta.is_dir() or any(p in ruta.parts for p in (".git", ".venv", "venv", "site-packages", "node_modules", "modelos", "__pycache__", ".pytest_cache")):
            continue
        if ruta.suffix not in (".py", ".md", ".txt", ".yml", ".yaml", ".toml", ".ini", ".json", ".ipynb", ".env", "") and ruta.name != "Dockerfile":
            continue
        texto = ruta.read_text(encoding="utf-8", errors="ignore")
        for patron in PATRONES_SECRETOS:
            assert not re.search(patron, texto), f"Posible secreto en {ruta.relative_to(RAIZ)}: revócalo y sácalo del repositorio."


def test_env_fuera_de_git():
    assert ".env" in (RAIZ / ".gitignore").read_text(encoding="utf-8").split(), "Añade .env al .gitignore."


def test_contenedor_sin_root_y_con_healthcheck():
    df = (RAIZ / "Dockerfile").read_text(encoding="utf-8")
    assert re.search(r"^USER\s+(?!root)\S+", df, re.M), "El contenedor debe ejecutarse con un usuario sin privilegios (USER)."
    assert "HEALTHCHECK" in df and "/health" in df, "Declara un HEALTHCHECK que consulte /health."
    assert "COPY .env" not in df and not re.search(r"^ENV\s+\w*(KEY|TOKEN|SECRET)", df, re.M), "Las claves no van en la imagen."
