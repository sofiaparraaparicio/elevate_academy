"""README completo, versiones fijadas y un informe ejecutado de arriba abajo con sus gráficos."""
import json
from pathlib import Path

RAIZ = Path(__file__).resolve().parents[1]


def test_readme_completo():
    texto = (RAIZ / "README.md").read_text(encoding="utf-8")
    for seccion in ("## Derivación", "## Cómo ejecutarlo", "## Resultados"):
        assert seccion in texto, f"Falta la sección «{seccion}» en el README"
    assert "‹" not in texto, "Quedan huecos ‹…› de la plantilla por rellenar en el README"


def test_versiones_fijadas():
    lineas = [l.strip() for l in (RAIZ / "requirements.txt").read_text().splitlines() if l.strip() and not l.startswith("#")]
    assert lineas and all("==" in l for l in lineas), "Fija todas las versiones con =="


def test_informe_ejecutado_con_graficos():
    nb = json.loads((RAIZ / "informe.ipynb").read_text(encoding="utf-8"))
    codigo = [c for c in nb["cells"] if c["cell_type"] == "code" and "".join(c["source"]).strip()]
    cuentas = [c.get("execution_count") for c in codigo]
    assert cuentas and cuentas == list(range(1, len(cuentas) + 1)), "Reinicia el núcleo y ejecuta todo el informe de arriba abajo antes de guardarlo"
    salidas = [o for c in codigo for o in c.get("outputs", [])]
    assert not any(o.get("output_type") == "error" for o in salidas), "Hay celdas que terminan en error"
    assert sum("image/png" in o.get("data", {}) for o in salidas) >= 2, "Incluye al menos dos gráficos: las curvas de pérdida con tres tasas y otro de tu elección"
