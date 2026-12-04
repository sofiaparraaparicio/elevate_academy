/* Funde los textos largos (src/data/textos.js, bajo demanda) en los datos del núcleo: notas y enlaces de cada recurso en M,
   y los textos y cifras de referencia de cada ruta en ROUTES (soloGratis se completa, no se sustituye). Idempotente. */
export function fundirTextos(D, T) {
  const N = (T && T.NOTAS) || {}, R = (T && T.RUTAS) || {};
  for (const m of D.M) for (const it of m.items) if (N[it.id]) Object.assign(it, N[it.id]);
  for (const r of D.ROUTES) {
    const t = R[r.id]; if (!t) continue;
    const {soloGratis, ...resto} = t;
    Object.assign(r, resto);
    if (soloGratis) r.soloGratis = {...(r.soloGratis || {}), ...soloGratis};
  }
  return D;
}
