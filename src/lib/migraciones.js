/* Migraciones del avance guardado: v1 → v4 (esquema 2), v4 → v5 y v5 → v6. El avance de quien ya usa la web no se pierde.
   - fromV1 / notesV1: estado de la versión 1 (umachina-ruta-v1, umachina-notas-v1 y los documentos «ruta» y «notas» de la cuenta).
   - migV5: un curso completado en v4 (recursos de la ruta y prueba de dominio aprobada) sigue completado (v5ok).
     Se ejecuta una vez (marca mig:v5).
   - migV6: la marca de laboratorio pasa a contar por curso. Cada marca antigua lab:<lab> se copia a labc:<curso>:<lab>
     en los cursos que contienen ese laboratorio y en los que ya tenías avance propio (lo abriste o hiciste algo).
     Así se conserva el avance real y desaparecen los cursos «en curso» por tocar un laboratorio en la página Laboratorio.
     Es idempotente y no usa marca: solo escribe si no existe ningún registro (ni siquiera un borrado) para esa clave,
     así que puede repetirse cada vez que llegan datos de otro dispositivo. */
import {obj} from './util.js';
import {parseD, isDate, WKRE} from './fechas.js';
import {cleanReg} from './registros.js';

/* ctx: {D:{M}, IDX, VP}; v: estado v1; t: marca de tiempo; uid: usuario (para «compartir») */
export const fromV1 = (ctx, v, t, uid) => {
  const {M} = ctx.D, r = {}, put = (k, val) => {const c = cleanReg(ctx.VP, k, [val, t, 'v1']); if (c && c[0] !== null) r[k] = c};
  if (!obj(v)) return r;
  for (const f of ['done', 'known']) if (obj(v[f])) for (const k in v[f]) if (v[f][k]) put(f + ':' + k, 1);
  put('pace', Math.round(+v.pace)); put('route', v.route); if (v.name) put('name', v.name); put('start', v.start);
  if (uid && v.share === true) put('share', {on: true, uid});
  for (const m of M) {
    const id = m.id, qa = ctx.IDX[id] && ctx.IDX[id].quizA;
    if (obj(v.passed) && isDate(v.passed[id])) put('pass:' + id, {d: v.passed[id], via: 'legacy', ok: 0, n: 0});
    const q = obj(v.quiz) && v.quiz[id];
    if (Array.isArray(q) && Array.isArray(qa)) {
      let ok = 0, n = 0; q.slice(0, qa.length).forEach((x, i) => {if (Number.isInteger(x)) {n++; if (qa[i] != null && x === qa[i]) ok++}});
      if (n) put(`att:${id}:legacy`, {d: obj(v.passed) && isDate(v.passed[id]) ? parseD(v.passed[id]).getTime() : 0, mode: 'legacy', ok, n, pass: !!(obj(v.passed) && v.passed[id]), q: [], r: []});
    }
    const rd = obj(v.read) && v.read[id]; if (Array.isArray(rd)) rd.forEach(k => {if (Number.isInteger(k) && k >= 0 && k < 60) put(`tc:${id}:old${k}`, {d: '', ok: 0, n: 0, read: 1})});
    const rv = obj(v.rev) && v.rev[id]; if (obj(rv)) put('rev:' + id, {step: rv.step, next: rv.next, base: '', last: ''});
  }
  if (obj(v.labs)) for (const k in v.labs) put('lab:' + k, 1);
  if (obj(v.week)) for (const k of Object.keys(v.week)) {if (!WKRE.test(k)) continue; const w = v.week[k]; if (!obj(w)) continue; put(`wk:${k}:lv`, w.lv); if (w.ok) put(`wk:${k}:ok`, 1); const a = Math.round(+w.acts); if (a > 0) put(`wk:${k}:la`, Math.min(999, a))}
  if (obj(v.plan)) for (const k of Object.keys(v.plan)) if (WKRE.test(k)) put('plan:' + k, v.plan[k]);
  const lm = typeof v.last === 'string' && /^modulo-(\d):t-(\d{1,2})$/.exec(v.last); if (lm && +lm[2] > 0) put('last', `modulo-${lm[1]}/old${+lm[2] - 1}`);
  return r;
};
export const notesV1 = (M, v, t) => {const r = {}; if (obj(v)) for (const m of M) if (typeof v[m.id] === 'string' && v[m.id]) r['n:' + m.id] = [v[m.id].slice(0, 20000), t, 'v1']; return r};

/* ctx: {D:{M}, g, s, cu} */
export const migV5 = ctx => {
  if (ctx.g('mig:v5')) return false;
  ctx.D.M.forEach(m => {const rs = ctx.cu.RS(), its = m.items.filter(it => rs.has(it.id)); if (its.length && its.every(it => ctx.cu.isDone(it.id)) && ctx.g('pass:' + m.id)) ctx.s('v5ok:' + m.id, 1)});
  ctx.s('mig:v5', 1); return true;
};

/* ¿hay avance propio de este curso (sin contar laboratorios)? */
export const ownProgress = (ctx, mi) => {
  const m = ctx.D.M[mi], mid = m.id, R = ctx.P.R, live = k => R[k] && R[k][0] != null;
  if (live('cstart:' + mid) || live('pass:' + mid) || live('v5ok:' + mid) || live('rubu:' + mid)) return true;
  for (const k in R) if (R[k][0] != null && (k.startsWith(`lec:${mid}:`) || k.startsWith(`tc:${mid}:`) || k.startsWith(`mqa:${mid}:`) || k.startsWith(`att:${mid}:`) || k.startsWith(`rub:${mid}:`))) return true;
  return m.items.some(it => live('done:' + it.id) || live('known:' + it.id) || Object.keys(R).some(k => k.startsWith(`part:${it.id}:`) && live(k)));
};
export const migV6 = ctx => {
  let n = 0; const R = ctx.P.R;
  for (const k of Object.keys(R)) {
    const m = /^lab:(\w+)$/.exec(k); if (!m || R[k][0] == null) continue;
    for (const mi of ctx.cu.coursesOfLab(m[1])) {const key = `labc:${ctx.D.M[mi].id}:${m[1]}`; if (!(key in R) && ownProgress(ctx, mi)) {ctx.s(key, 1); n++}}
  }
  if (!ctx.g('mig:v6')) {ctx.s('mig:v6', 1); n++}
  return n;
};

/* ---------- v6 → v7 ----------
   Las rúbricas de la v7 tienen criterios nuevos y el curso 8 un módulo nuevo en medio; el avance se identifica por id
   (temas, módulos, recursos y preguntas no cambian de id), salvo dos datos guardados por posición:
   - rub:<curso>:<j> (nivel de cada criterio): en m5 y m6 se añadió un criterio al principio, en m7 uno en la posición 4
     (en m2 y m3, al final). Se desplazan los niveles para que cada uno siga en su criterio. Si el proyecto estaba aprobado
     con la rúbrica de la v6 (todos los criterios valorados con «cumple» o más), se guarda pjok:<curso>: sigue aprobado.
   - cdl:<curso> ({from, k}: reajuste de fechas desde el módulo k): en m8, el módulo nuevo m8-s6 va en quinto lugar.
   - gratis («Solo recursos gratuitos»): activada por defecto para quien empieza; quien ya tiene avance conserva lo que tenía.
   Una vez (marca mig:v7). Con cuenta, espera a la primera copia de la nube (como la v5). */
export const RUB_V6 = {m1: 5, m2: 5, m3: 5, m4: 6, m5: 5, m6: 5, m7: 5, m8: 6};
export const RUB_INSERT = {m5: 0, m6: 0, m7: 4};   /* posición del criterio nuevo insertado (los añadidos al final no mueven nada) */
export const CDL_INSERT = {m8: 4};
export const migV7 = (ctx, nuevo) => {
  if (ctx.g('mig:v7')) return false;
  const R = ctx.P.R, live = k => R[k] && R[k][0] != null;
  for (const m of ctx.D.M) {
    const mid = m.id, n0 = RUB_V6[mid];
    if (!n0) continue;
    const lv = [...Array(n0)].map((_, j) => live(`rub:${mid}:${j}`) ? R[`rub:${mid}:${j}`][0] : null);
    if (lv.every(x => x != null && x >= 1) && !live('pjok:' + mid)) ctx.s('pjok:' + mid, 1);
    const at = RUB_INSERT[mid];
    if (at != null && lv.some(x => x != null)) {
      for (let j = n0 - 1; j >= at; j--) {if (live(`rub:${mid}:${j}`)) ctx.s(`rub:${mid}:${j + 1}`, R[`rub:${mid}:${j}`][0]); else ctx.s(`rub:${mid}:${j + 1}`, null)}
      ctx.s(`rub:${mid}:${at}`, null);
    }
    const ci = CDL_INSERT[mid], c = live('cdl:' + mid) ? R['cdl:' + mid][0] : null;
    if (ci != null && c && c.k >= ci) ctx.s('cdl:' + mid, {from: c.from, k: c.k + 1});
  }
  if (!(('gratis') in R)) ctx.s('gratis', nuevo ? 1 : 0);
  ctx.s('mig:v7', 1);
  return true;
};
