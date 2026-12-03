from asistente.indexar import construir_fragmentos, fragmentar


def test_texto_corto_un_solo_trozo():
    assert fragmentar("una frase corta", 40, 10) == ["una frase corta"]


def test_trozos_con_solape_y_sin_trozo_sobrante():
    t = " ".join(f"p{i}" for i in range(100))
    f = fragmentar(t, 40, 10)
    assert all(len(x.split()) <= 40 for x in f)
    assert f[0].split()[-10:] == f[1].split()[:10], "dos trozos seguidos deben compartir `solape` palabras"
    assert f[-1].split()[-1] == "p99" and len(f) == 3


def test_cada_fragmento_conserva_su_acceso(documentos):
    frs = construir_fragmentos(documentos)
    acceso = {d["id"]: set(d["acceso"]) for d in documentos}
    assert frs and all(f["acceso"] == acceso[f["doc"]] for f in frs)
