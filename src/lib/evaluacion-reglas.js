/* Reglas de la evaluación verificable (v7), sin dependencias: las usan la interfaz (src/lib/evaluacion.js), el doble de
   Supabase de las pruebas (tests/dobles/supabase-falso.js) y Vitest. Son las MISMAS reglas que aplica el servidor en SQL
   (supabase/migraciones/2026-12-04-evaluacion.sql); si cambias una, cambia las dos.
   - Examen final: 10 preguntas del curso (en la variante de negocio, solo las de negocio), de los temas de la ruta (si la
     ruta toca tan pocos temas que no hay 8 preguntas, del curso entero), cubriendo temas distintos y evitando las ya vistas
     mientras queden. 60 minutos. Aprobado con 8 de 10 (9 de 10 en «Ya lo domino»). Si suspendes, 24 h de espera.
   - Entrega del proyecto: URL https, demo opcional, memoria de 4000 caracteres como mucho. Una activa por curso.
   - Revisión: un nivel por criterio (0 «aún no», 1 «cumple», 2 «destaca») y un comentario de al menos 80 caracteres.
     Aprobada con 2 revisiones sin ningún 0 o con la de un admin; «a mejorar» si alguna deja un criterio en 0. */

export const PREGUNTAS = 10, MIN_RUTA = 8, MINUTOS = 60, ESPERA_H = 24, MEMORIA_MAX = 4000, COMENTARIO_MIN = 80, COMENTARIO_MAX = 3000;
export const necesarias = (total, modo = 'examen') => Math.ceil((modo === 'domino' ? .9 : .8) * total);

/* banco: [{id, t, tema, negocio, activo}]; o: {variante, temas (array o null), vistas (Set|array), rnd} → ids elegidos */
export function elegirPreguntas(banco, {variante = 'tecnica', temas = null, vistas = [], rnd = Math.random, n = PREGUNTAS} = {}) {
  const vis = vistas instanceof Set ? vistas : new Set(vistas);
  const base = banco.filter(q => q.activo !== false && (variante === 'tecnica' || q.negocio));
  let cand = temas ? base.filter(q => temas.includes(q.tema)) : base;
  if (temas && cand.length < MIN_RUTA) cand = base;
  /* como el SQL: dentro de cada tema, primero las no vistas y al azar (rn); después, por (vista, rn, azar) */
  const porTema = new Map();
  for (const q of cand) {const k = q.t; if (!porTema.has(k)) porTema.set(k, []); porTema.get(k).push({q, visto: vis.has(q.id), r: rnd()})}
  const filas = [];
  for (const g of porTema.values()) g.sort((a, b) => a.visto - b.visto || a.r - b.r).forEach((x, i) => filas.push({...x, rn: i + 1, r2: rnd()}));
  filas.sort((a, b) => a.visto - b.visto || a.rn - b.rn || a.r2 - b.r2);
  return filas.slice(0, n).map(x => x.q.id);
}

/* corrige: preguntas (ids), respuestas (índices; -1 sin responder), banco por id → {aciertos, total, aprobado, repasar} */
export function corregir(preguntas, respuestas, porId, modo = 'examen') {
  let aciertos = 0; const repasar = new Set();
  preguntas.forEach((id, i) => {const q = porId.get ? porId.get(id) : porId[id]; if (!q) return; if (respuestas[i] === q.a) aciertos++; else if (q.tema) repasar.add(q.tema)});
  return {aciertos, total: preguntas.length, aprobado: aciertos >= necesarias(preguntas.length, modo), repasar: [...repasar]};
}

/* estado de una entrega según sus revisiones [{niveles, admin}] */
export function estadoEntrega(revisiones) {
  if (revisiones.some(r => r.niveles.some(x => x === 0))) return 'a_mejorar';
  if (revisiones.some(r => r.admin) || revisiones.length >= 2) return 'aprobada';
  return 'pendiente';
}

const HTTPS = /^https:\/\/\S{3,}$/;
/* valida una entrega; devuelve la clave del error o null */
export function validarEntrega({url_repo, url_demo, memoria} = {}) {
  const u = String(url_repo || '').trim(), d = String(url_demo || '').trim();
  if (!HTTPS.test(u) || u.length > 300) return 'url';
  if (d && (!HTTPS.test(d) || d.length > 300)) return 'url';
  if (String(memoria || '').length > MEMORIA_MAX) return 'memoria';
  return null;
}
/* valida una revisión; n: número de criterios de la rúbrica (o null si no se conoce) */
export function validarRevision(niveles, n, comentario) {
  if (!Array.isArray(niveles) || !niveles.length || niveles.length > 12 || (n && niveles.length !== n) || niveles.some(x => ![0, 1, 2].includes(x))) return 'niveles';
  const c = String(comentario || '');
  if (c.trim().length < COMENTARIO_MIN || c.length > COMENTARIO_MAX) return 'comentario';
  return null;
}

/* qué le falta a una persona para el certificado de un curso, a partir de estado_evaluacion() */
export function requisitosCurso(est, curso) {
  const ex = est && est.examenes && est.examenes[curso], en = est && est.entregas && est.entregas[curso];
  const examen = !!(ex && ex.aprobado), proyecto = !!(en && en.estado === 'aprobada');
  const cert = est && Array.isArray(est.certificados) ? est.certificados.find(c => c.objetivo === curso) : null;
  return {examen, proyecto, puede: examen && proyecto, cert: cert || null, entrega: en || null};
}

/* código de certificado: EA-XXXX-XXXX-XXXX-XXXX (16 dígitos hexadecimales, 64 bits aleatorios) */
export const CODIGO_RE = /^EA-[0-9A-F]{4}-[0-9A-F]{4}-[0-9A-F]{4}-[0-9A-F]{4}$/;
export const normalizarCodigo = s => String(s || '').trim().toUpperCase();
