/* Estructura del programa y progreso: cursos → módulos → elementos (como Coursera).
   Portado de app.js (v5) con los arreglos de la fase 1:
   - la marca de laboratorio cuenta por curso (labc:<curso>:<lab>); un curso solo está «en curso» si lo has abierto
     (cstart) o tiene progreso propio;
   - la nota es provisional: se calcula sobre lo entregado; los pesos enteros suman 100;
   - una sola fuente de horas: horasCurso() y horasPrograma() suman los minutos de los mismos elementos;
   - «Reanudar» lleva al último elemento visitado sin terminar del curso (lastc:<curso>).
   Todas las funciones leen el estado en el momento de la llamada: no guardan nada que dependa del avance. */
import {has, list, obj, strip, domId, NB, pl, largestRemainder} from './util.js';
import {TODAY, addDays} from './fechas.js';

export const TL = {course: 'Curso', video: 'Vídeo', read: 'Lectura', paper: 'Artículo', seminar: 'Seminario', report: 'Informe', practice: 'Práctica', project: 'Proyecto'};
export const ETYPE = {lectura: 'Lectura', practica: 'Cuestionario de práctica', lab: 'Laboratorio', cuaderno: 'Cuaderno', quiz: 'Cuestionario calificado', examen: 'Examen final', proyecto: 'Proyecto'};
/* enlaces de los cuadernos y las plantillas (repositorio público del curso) */
export const REPO = 'sofiaparraaparicio/elevate_academy';
export const colabUrl = (id, sol = false) => `https://colab.research.google.com/github/${REPO}/blob/main/cuadernos/${sol ? 'soluciones/' : ''}${id}.ipynb`;
export const plantillaUrl = n => `https://github.com/${REPO}/tree/main/plantillas-proyecto/c${n}`;
export const recLabel = it => it.t === 'video' ? 'Vídeo' : it.t === 'course' ? 'Curso externo' : TL[it.t] || 'Recurso';
export const etype = e => e.type === 'recurso' ? recLabel(e.it) : ETYPE[e.type];
export const NIVEL = mi => mi < 2 ? 'Principiante' : mi < 5 ? 'Intermedio' : 'Avanzado';
export const PESOS = {quiz: 40, examen: 35, proyecto: 25};
export const MQNEED = n => Math.ceil(.8 * n);
export const NEED = (mode, n) => Math.ceil((mode === 'domino' ? .9 : .8) * n);

/* ctx: {D:{M,ROUTES,LABINFO}, IDX (indice), EST (estructura), NB (índice de cuadernos), g(k), keysWith(pre)} */
export function crearCurso(ctx) {
  const {D, IDX} = ctx, {M, ROUTES, LABINFO} = D, g = k => ctx.g(k), NB = obj(ctx.NB) ? ctx.NB : {};
  const ALL = M.flatMap(m => m.items), BYID = new Map(ALL.map(i => [i.id, i]));
  const EST = () => obj(ctx.EST) && obj(ctx.EST.cursos) ? ctx.EST : null;

  /* ---------- ruta ----------
     Una ruta (ROUTES) tiene items (recursos externos; null = los core:1) y, desde la v7, opcionalmente:
     temas (ids de curso, módulo o tema que se leen), proyectos (ids de proyecto), variante ('negocio': sin código),
     cuadernos ({idMódulo: min}: solo cuentan esos) o cuadernosOpcionales, y soloGratis.sustituye ({idDePago: [ids gratis]}).
     «Solo recursos gratuitos» (registro `gratis`, por persona) quita los recursos de pago y pone sus sustitutos. */
  const ROUTE = () => ROUTES.find(r => r.id === g('route')) || ROUTES[0];
  const GRATIS = () => !!g('gratis');
  const FULL = ROUTES.find(r => !r.items && !r.temas && !r.proyectos) || {id: '_completo', items: null};
  const rkey = (r, gr) => r.id + (gr ? ':g' : '');
  const routeSetOf = (r, gr = GRATIS()) => {
    const set = new Set(r.items || ALL.filter(i => i.core).map(i => i.id));
    if (gr) {const sus = (r.soloGratis && obj(r.soloGratis.sustituye)) ? r.soloGratis.sustituye : {}; for (const id of [...set]) {const it = BYID.get(id); if (it && it.pago) {set.delete(id); list(sus[id]).forEach(x => {if (BYID.has(x)) set.add(x)})}}}
    return set;
  };
  const RSC = new Map();
  const RS = (r = ROUTE(), gr = GRATIS()) => {const k = rkey(r, gr); if (!RSC.has(k)) RSC.set(k, routeSetOf(r, gr)); return RSC.get(k)};
  /* sustitutos gratuitos de un recurso de pago en una ruta: [] = lo cubren los apuntes; null = no tiene */
  const sustitutosDe = (id, r = ROUTE()) => {const sus = r.soloGratis && obj(r.soloGratis.sustituye) ? r.soloGratis.sustituye : null; return sus && has(sus, id) ? list(sus[id]).map(x => BYID.get(x)).filter(Boolean) : null};
  /* etiqueta de un recurso en tu ruta: {etq, alt (texto de la alternativa o ''), req (cuenta en tu ruta), sust (sustituido)} */
  const estadoRecurso = (it, r = ROUTE()) => {
    const req = RS(r).has(it.id), sus = sustitutosDe(it.id, r), nombres = l => l.length ? l.map(x => x.title).join(' y ') : '';
    if (!req && GRATIS() && it.pago && RS(r, false).has(it.id)) return {req, sust: true, etq: 'Sustituido en tu ruta', alt: `${sus && sus.length ? `Lo sustituye ${nombres(sus)}` : 'Lo cubren los apuntes'}: no cuenta en tus horas porque tienes activada «Solo recursos gratuitos».`};
    if (req && it.pago) return {req, sust: false, etq: 'De pago · núcleo de tu ruta', alt: sus ? (sus.length ? `Alternativa gratuita: ${nombres(sus)}` : 'Alternativa gratuita: lo cubren los apuntes') : ''};
    return {req, sust: false, etq: req ? 'Obligatorio en tu ruta' : 'Optativo', alt: ''};
  };
  /* proyectos de la ruta (ids) */
  const projSet = (r, gr) => new Set(Array.isArray(r.proyectos) ? r.proyectos : [...RS(r, gr)].filter(id => BYID.get(id) && BYID.get(id).t === 'project'));
  /* temas de la ruta en un curso: Set de ids, o null si la ruta no tiene «temas» */
  const temasSet = (r, mi) => {
    if (!Array.isArray(r.temas)) return null;
    const m = M[mi], T = temasOf(m.id), E = EST(), e = E && obj(E.cursos[m.id]) ? E.cursos[m.id] : null, out = new Set();
    for (const x of r.temas) {
      if (x === m.id) T.forEach(y => y.t.id && out.add(y.t.id));
      else {const md = e && Array.isArray(e.modulos) ? e.modulos.find(d => obj(d) && d.id === x) : null; if (md) list(md.temas).forEach(id => out.add(id)); else if (T.some(y => y.t.id === x)) out.add(x)}
    }
    return out;
  };
  const sinCodigo = r => r.variante === 'negocio';
  const pace = () => g('pace') || 10;

  /* ---------- recursos ---------- */
  const partsOf = it => Array.isArray(it.partes) && it.partes.length ? it.partes : null;
  const partsDone = it => {const p = partsOf(it); if (!p) return 0; let n = 0; for (let k = 0; k < p.length; k++) if (g(`part:${it.id}:${k}`)) n++; return n};
  const studied = it => g('done:' + it.id) ? 1 : partsOf(it) ? partsDone(it) / partsOf(it).length : 0;
  const isDone = id => {const it = BYID.get(id); return !!it && (studied(it) >= 1 || !!g('known:' + id))};
  const frac = it => g('known:' + it.id) ? 1 : studied(it);
  const courseOfItem = id => M.findIndex(m => m.items.some(i => i.id === id));

  /* ---------- temas y preguntas (del índice: no hace falta cargar los apuntes) ---------- */
  const TCACHE = new Map();
  const temasOf = mid => {
    if (TCACHE.has(mid)) return TCACHE.get(mid);
    const a = IDX[mid]; let old = 0;
    const T = a && Array.isArray(a.temas) ? a.temas.map((t, k) => {
      const o = t.nuevo ? null : old++, okId = typeof t.id === 'string' && /^[\w-]{1,60}$/.test(t.id);
      return {t, k, o, tk: okId ? t.id : o != null ? 'old' + o : 'new' + k, alt: okId && o != null ? 'old' + o : null, dom: 'tema-' + domId(okId ? t.id : `${mid}-${k + 1}`)};
    }) : [];
    TCACHE.set(mid, T); return T;
  };
  const tminOf = T => +T.t.min > 0 ? +T.t.min : 30;
  const temaState = (mid, T) => g(`tc:${mid}:${T.tk}`) || (T.alt ? g(`tc:${mid}:${T.alt}`) : undefined);
  const lecDone = (mid, x) => !!(g(`lec:${mid}:${x.tk}`) || temaState(mid, x));
  const PCACHE = new Map();
  /* preguntas del curso: {qid, t (índice del tema), u ('p' práctica, 'c' calificado, '' sin marcar), n (numérica), c (código), b (negocio)} */
  const poolOf = mid => {if (!PCACHE.has(mid)) PCACHE.set(mid, list(IDX[mid] && IDX[mid].pool).map(([qid, t, u, f]) => ({qid, t, u: u || '', n: /n/.test(f || ''), c: /c/.test(f || ''), b: /b/.test(f || '')}))); return PCACHE.get(mid)};
  /* bancos separados (v7): sin marcas de uso en el curso, todas valen para todo (datos antiguos) */
  const conUso = mid => poolOf(mid).some(q => q.u);
  const practicaOf = mid => conUso(mid) ? poolOf(mid).filter(q => q.u === 'p') : poolOf(mid);
  const calificadasOf = mid => conUso(mid) ? poolOf(mid).filter(q => q.u === 'c') : poolOf(mid);
  /* filtro de ruta: temas de la ruta y, en la variante de negocio, sin preguntas de código (salvo las marcadas para negocio) */
  const filtroRuta = (mi, qs, r = ROUTE()) => {const T = temasOf(M[mi].id), ts = temasSet(r, mi); return qs.filter(q => (!ts || (T[q.t] && ts.has(T[q.t].t.id))) && (!sinCodigo(r) || q.b || !q.c))};
  const temaOfQid = qid => {const mid = qid.split(':')[0], p = poolOf(mid).find(x => x.qid === qid); if (!p || p.t < 0) return null; const T = temasOf(mid)[p.t]; return T ? {mid, T, mi: M.findIndex(m => m.id === mid)} : null};

  /* ---------- estructura: módulos y elementos ---------- */
  const SCACHE = new Map();
  /* la estructura depende de la ruta (duración del proyecto y de los cuadernos, recursos que se reparten): se guarda por ruta */
  const structOf = (mi, route = ROUTE(), gr = GRATIS()) => {
    const ck = mi + '|' + rkey(route, gr);
    if (SCACHE.has(ck)) return SCACHE.get(ck);
    const rs = RS(route, gr), inRuta = items0 => items0.some(it => rs.has(it.id));
    const m = M[mi], T = temasOf(m.id), E = EST(), e = E && obj(E.cursos[m.id]) ? E.cursos[m.id] : null, items = m.items, a = IDX[m.id];
    let mods = [], proyecto = [];
    if (e && Array.isArray(e.modulos) && e.modulos.some(obj)) {
      const usedT = new Set(), usedR = new Set(), ids = new Set();
      mods = e.modulos.filter(obj).map((x, j) => {
        const id = typeof x.id === 'string' && /^[\w-]{1,40}$/.test(x.id) && x.id !== 'final' && !ids.has(x.id) ? x.id : `${m.id}-s${j + 1}`; ids.add(id);
        const temas = list(x.temas).map(tid => T.find(y => y.t.id === tid)).filter(y => y && !usedT.has(y.tk) && usedT.add(y.tk));
        const recursos = list(x.recursos).map(r => BYID.get(r)).filter(it => it && items.includes(it) && !usedR.has(it.id) && usedR.add(it.id));
        return {id, t: typeof x.t === 'string' && x.t ? x.t : `Módulo ${j + 1}`, desc: typeof x.desc === 'string' ? x.desc : '', aprenderas: list(x.aprenderas).filter(v => typeof v === 'string'), temas, recursos};
      });
      const lost = T.filter(y => !usedT.has(y.tk)); if (lost.length) {const l = mods[mods.length - 1]; l.temas.push(...lost); l.temas.sort((p, q) => p.k - q.k)}
      proyecto = list(e.proyecto).map(r => BYID.get(r)).filter(it => it && items.includes(it) && !usedR.has(it.id) && usedR.add(it.id));
      items.filter(it => !usedR.has(it.id)).forEach(it => (it.t === 'project' ? proyecto : mods[0].recursos).push(it));
    } else {
      const nm = Math.max(1, Math.min(6, Math.ceil(T.length / 3))), per = Math.max(1, Math.ceil(T.length / nm));
      for (let j = 0; j < nm; j++) {const tt = T.slice(j * per, (j + 1) * per); if (tt.length || !j) mods.push({id: `${m.id}-s${j + 1}`, t: tt.length ? strip(tt[0].t.t) : `Módulo ${j + 1}`, desc: '', aprenderas: [], temas: tt, recursos: []})}
      const rec = items.filter(it => it.t !== 'project'); rec.forEach((it, j) => mods[Math.floor(j * mods.length / rec.length)].recursos.push(it));
      proyecto = items.filter(it => it.t === 'project');
    }
    const st = {mi, id: m.id, nivel: e && typeof e.nivel === 'string' ? e.nivel : NIVEL(mi), habilidades: e ? list(e.habilidades).filter(v => typeof v === 'string') : [], mods, proyecto, ruta: route.id};
    const seenLab = new Set(), pool = poolOf(m.id), prac = practicaOf(m.id), calif = calificadasOf(m.id);
    mods.forEach(md => {
      md.els = []; md.mi = mi;
      md.temas.forEach(x => {
        md.els.push({key: x.dom, type: 'lectura', T: x, title: strip(x.t.t), min: tminOf(x)});
        list(x.t.labs).filter(l => has(LABINFO, l) && !seenLab.has(l)).forEach(l => {seenLab.add(l); md.els.push({key: 'lab-' + l, type: 'lab', lab: l, T: x, title: LABINFO[l][0], min: 15})});
        if (prac.some(q => q.t === x.k)) md.els.push({key: 'prac-' + x.dom.slice(5), type: 'practica', T: x, title: 'Cuestionario de práctica: ' + strip(x.t.t), min: 5});
      });
      /* cuaderno ejecutable del módulo (solo si existe cuadernos/<id>.ipynb): después de las lecturas */
      const nb = has(NB, md.id) ? NB[md.id] : null;
      if (nb) md.els.push({key: 'cuaderno', type: 'cuaderno', nb: {id: md.id, ...nb}, title: 'Cuaderno: ' + nb.t, min: obj(route.cuadernos) && has(route.cuadernos, md.id) ? +route.cuadernos[md.id] || nb.min : nb.min});
      md.recursos.forEach(it => md.els.push({key: 'rec-' + it.id, type: 'recurso', it, title: it.title, min: Math.round(it.h * 60)}));
      md.poolAll = pool.filter(q => md.temas.some(y => y.k === q.t));
      md.pool = calif.filter(q => md.temas.some(y => y.k === q.t));
      if (md.pool.length >= 4) md.els.push({key: 'quiz', type: 'quiz', title: 'Cuestionario calificado: ' + strip(md.t), min: 15});
      md.els.forEach(x => {x.mod = md.id});
    });
    /* los recursos largos (8 h o más, o con partes) acompañan a varios módulos: sus partes y su carga se reparten
       desde el módulo donde empiezan hasta el final del curso, o según su campo «reparto» (módulo de cada parte).
       Solo los que cuentan (de la ruta; si el curso no está en ella, los núcleo): los opcionales no generan «Sigue con». */
    const cuenta = inRuta(items) || (Array.isArray(route.temas) && temasSet(route, mi).size > 0) ? it => rs.has(it.id) : it => !!it.core;
    mods.forEach(md => {md.share = {}; md.cont = []});
    mods.forEach((md, j) => md.els.filter(e => e.type === 'recurso' && (e.it.h >= 8 || partsOf(e.it)) && cuenta(e.it)).forEach(e => {
      const span = mods.length - j, ps = partsOf(e.it), n = ps ? ps.length : span, rep = Array.isArray(e.it.reparto) ? e.it.reparto : null; e.spread = true;
      for (let p = 0; p < n; p++) {
        const r0 = rep && typeof rep[p] === 'string' ? mods.find(x => x.id === rep[p]) : null;
        const t = r0 || mods[j + Math.min(span - 1, Math.floor(p * span / n))];
        t.share[e.it.id] = (t.share[e.it.id] || 0) + e.min / n;
        if (t !== md) {let c = t.cont.find(x => x.e === e); if (!c) t.cont.push(c = {e, parts: []}); if (ps) c.parts.push(p)}
      }
    }));
    const fin = {id: 'final', t: 'Evaluación final', desc: 'El examen final del curso y su proyecto. Al aprobar todo lo calificado, el curso queda completado.', aprenderas: [], temas: [], recursos: [], els: [], final: true, share: {}, cont: [], mi};
    if (pool.length) fin.els.push({key: 'examen', type: 'examen', title: 'Examen final', min: 30, mod: 'final'});
    const rb = rubOf(mi, route), ps = projSet(route, gr), pjs = proyecto.filter(it => ps.has(it.id));
    st.pjs = pjs.length ? pjs : proyecto;
    if (proyecto.length || rb) fin.els.push({key: 'proyecto', type: 'proyecto', title: 'Proyecto: ' + (rb && rb.proyecto ? strip(rb.proyecto) : st.pjs[0] ? st.pjs[0].title : 'proyecto del curso'), min: Math.round(st.pjs.reduce((s0, it) => s0 + it.h, 0) * 60) || 120, mod: 'final', pjs: st.pjs});
    if (fin.els.length) mods.push(fin);
    st.els = mods.flatMap(md => md.els);
    SCACHE.set(ck, st); return st;
  };
  /* rúbrica del proyecto según la ruta: la variante sin código (rubrica.negocio) si la ruta es de negocio y existe.
     {proyecto, criterios, variante: 'tecnica'|'negocio', pre: prefijo de las claves guardadas ('rub' o 'rubn')} */
  const rubOf = (mi, route = ROUTE()) => {
    const r = IDX[M[mi].id] && IDX[M[mi].id].rubrica; if (!r) return null;
    if (sinCodigo(route) && obj(r.negocio) && list(r.negocio.criterios).length) return {proyecto: r.negocio.proyecto || r.proyecto, criterios: list(r.negocio.criterios), variante: 'negocio', pre: 'rubn'};
    return {proyecto: r.proyecto, criterios: list(r.criterios), variante: sinCodigo(route) ? 'negocio' : 'tecnica', pre: 'rub'};
  };
  const modOf = (mi, id) => structOf(mi).mods.find(x => x.id === id);
  const elOf = (mi, mod, key) => structOf(mi).els.find(x => x.mod === mod && x.key === key);
  const elLink = (mi, e) => `#modulo-${mi + 1}/${e.mod}/${e.key}`;
  const elsOfType = (mi, type) => structOf(mi).els.filter(e => e.type === type);

  /* ---------- evaluación ---------- */
  const attempts = mid => ctx.keysWith(`att:${mid}:`).map(k => g(k)).sort((a, b) => a.d - b.d);
  const lastAtt = mid => {const a = attempts(mid).filter(x => x.mode !== 'legacy'); return a[a.length - 1] || null};
  const lockUntil = mid => {const l = lastAtt(mid); return l && !l.pass ? l.d + 864e5 : 0};
  const mqAtts = (mid, md) => ctx.keysWith(`mqa:${mid}:${md}:`).map(k => g(k)).sort((p, q) => p.d - q.d);
  const mqStatus = (mi, md) => {
    const mid = M[mi].id, at = mqAtts(mid, md), best = at.reduce((b, x) => !b || x.ok * b.n > b.ok * x.n ? x : b, null), passed = at.some(x => x.pass), ex = g('pass:' + mid), last = at[at.length - 1];
    return {at, best, pass: passed || !!ex, viaEx: !passed && !!ex, last, lock: !passed && last && !last.pass ? last.d + 8 * 36e5 : 0, cur: g(`mqc:${mid}:${md}`)};
  };
  const rubCrit = mi => {const r = rubOf(mi); return r ? r.criterios : []};
  /* estado del proyecto: autoevaluación con la rúbrica de la ruta; también cuenta como aprobado
     - v5ok:<curso> (curso completado en la v4/v5), pjok:<curso> (aprobado con la rúbrica de la v6, que tenía menos criterios)
     - entok:<curso> (entrega aprobada por la revisión entre estudiantes en el servidor) */
  const projState = mi => {
    const m = M[mi], rb = rubOf(mi), crit = rb ? rb.criterios : [], st = structOf(mi), pre = rb ? rb.pre : 'rub';
    if (g('v5ok:' + m.id)) return {pass: true, legacy: true, score: null, crit, lv: [], rated: 0, pre};
    const lv = crit.map((c, j) => g(`${pre}:${m.id}:${j}`)), rated = lv.filter(x => x != null).length, tw = crit.reduce((s0, c) => s0 + (+c.peso || 0), 0) || 1;
    const score = crit.length && rated === crit.length ? crit.reduce((s0, c, j) => s0 + (+c.peso || 0) * [.4, .8, 1][lv[j]], 0) / tw : null;
    if (g('entok:' + m.id)) return {pass: true, revisado: true, score: score ?? 1, crit, lv, rated, pre};
    if (g('pjok:' + m.id)) return {pass: true, legacy: true, score, crit, lv, rated, pre};
    if (!crit.length) {const ok = st.pjs.length > 0 && st.pjs.every(it => isDone(it.id)); return {pass: ok, score: ok ? 1 : null, crit, lv: [], rated: 0, pre}}
    return {pass: rated === crit.length && lv.every(x => x >= 1), score, crit, lv, rated, pre};
  };
  const examBest = mid => {const ps = g('pass:' + mid); if (ps && ps.n) return ps.ok / ps.n; return attempts(mid).filter(x => x.n).reduce((b, x) => Math.max(b, x.ok / x.n), ps ? 1 : null)};

  /* ¿elemento completado? */
  const eDone = (mi, e) => {
    const mid = M[mi].id;
    switch (e.type) {
      case 'lectura': return lecDone(mid, e.T);
      case 'practica': {const t = temaState(mid, e.T); return !!(t && !t.read)}
      case 'lab': return !!g(`labc:${mid}:${e.lab}`);
      case 'cuaderno': return !!g(`nbc:${mid}:${e.mod}`);
      case 'recurso': return isDone(e.it.id);
      case 'quiz': return mqStatus(mi, e.mod).pass;
      case 'examen': return !!g('pass:' + mid);
      case 'proyecto': return projState(mi).pass;
    }
    return false;
  };
  const eFrac = (mi, e) => e.type === 'recurso' ? frac(e.it) : eDone(mi, e) ? 1 : 0;
  /* horas cursadas: sin lo que se marca con «Ya lo domino» */
  const eStudied = (mi, e) => e.type === 'recurso' ? studied(e.it) : eDone(mi, e) ? 1 : 0;

  /* ---------- alcance de un curso en una ruta ----------
     Sin «temas» (regla v6): en el itinerario completo cuenta todo; en las demás rutas, los módulos con recursos de la ruta.
     Con «temas» (v7): los módulos con algún tema de la ruta y, dentro de ellos, solo las lecturas, prácticas y laboratorios
     de esos temas. Siempre: los recursos de la ruta, el cuestionario calificado de los módulos de la ruta (si hay al menos
     4 preguntas válidas para la ruta), el examen final y el proyecto si la ruta tiene alguno de este curso. Cuadernos: no en
     la variante de negocio ni con cuadernosOpcionales; con «cuadernos», solo esos módulos. Un curso está en la ruta si
     tiene algún recurso, tema o proyecto de la ruta. */
  const quizPool = (mi, md, route = ROUTE()) => {const mo = typeof md === 'string' ? structOf(mi, route).mods.find(x => x.id === md) : md; return mo ? filtroRuta(mi, mo.pool, route) : []};
  /* examen final (modo práctica del navegador): las calificadas de los temas de la ruta; si la ruta toca tan pocos temas del
     curso que no llegan a 8 preguntas, las de todo el curso en su variante (la misma regla que el servidor) */
  const examPool = (mi, route = ROUTE()) => {
    const all = calificadasOf(M[mi].id), p = filtroRuta(mi, all, route); if (p.length >= 8) return p;
    const v = sinCodigo(route) ? all.filter(q => q.b || !q.c) : all; return v.length >= 5 ? v : all.length ? all : poolOf(M[mi].id);
  };
  /* el alcance solo depende de los datos, la ruta y «Solo recursos gratuitos» (no del avance): se guarda */
  const SCOPEC = new Map(), HORASC = new Map();
  const scopeOf = (mi, route = ROUTE(), gr = GRATIS()) => {
    const ck = mi + '|' + rkey(route, gr); if (SCOPEC.has(ck)) return SCOPEC.get(ck);
    const m = M[mi], st = structOf(mi, route, gr), rs = RS(route, gr), ts = temasSet(route, mi), ps = projSet(route, gr), full = !route.items && !ts;
    const pjIn = st.proyecto.some(it => ps.has(it.id));
    const inR = m.items.some(it => rs.has(it.id)) || !!(ts && ts.size) || pjIn;
    const reqMods = new Set(st.mods.filter(md => !md.final && (ts ? md.temas.some(x => ts.has(x.t.id)) : full || md.recursos.some(it => rs.has(it.id)))).map(md => md.id));
    const pjReq = Array.isArray(route.proyectos) ? pjIn : full || pjIn;
    const nbOk = md => !sinCodigo(route) && !route.cuadernosOpcionales && (!obj(route.cuadernos) || has(route.cuadernos, md));
    const scope = st.els.filter(e => {
      if (e.type === 'recurso') return rs.has(e.it.id);
      if (e.mod === 'final') return e.type === 'examen' || (e.type === 'proyecto' && pjReq);
      if (!reqMods.has(e.mod)) return false;
      if (e.type === 'quiz') return quizPool(mi, e.mod, route).length >= 4;
      if (e.type === 'cuaderno') return nbOk(e.mod);
      return !ts || !e.T || ts.has(e.T.t.id);
    });
    const out = {inR, scope, st}; SCOPEC.set(ck, out); return out;
  };
  const minOf = els => els.reduce((s0, e) => s0 + e.min, 0);

  /* ---------- UNA SOLA FUENTE DE HORAS ----------
     horasCurso(mi): minutos de los elementos del curso que cuentan en tu ruta (todos, si el curso no está en ella) / 60.
     horasPrograma(ruta): suma de horasCurso de los cursos de esa ruta. Todas las cifras de horas de la web salen de aquí. */
  /* horasCurso de un curso fuera de tu ruta: lo que tendría en el programa completo (núcleo), sin los opcionales */
  const horasCurso = (mi, route = ROUTE(), gr = GRATIS()) => {const s = scopeOf(mi, route, gr); return minOf(s.inR ? s.scope : scopeOf(mi, FULL, gr).scope) / 60};
  const routeModsOf = (route, gr = GRATIS()) => M.map((m, i) => i).filter(i => scopeOf(i, route, gr).inR);
  const horasPrograma = (route = ROUTE(), gr = GRATIS()) => routeModsOf(route, gr).reduce((s0, mi) => s0 + horasCurso(mi, route, gr), 0);
  const horasPago = (route = ROUTE(), gr = GRATIS()) => routeModsOf(route, gr).reduce((s0, mi) => s0 + minOf(scopeOf(mi, route, gr).scope.filter(e => e.type === 'recurso' && e.it.pago)) / 60, 0);
  /* desglose de las horas de una ruta (misma base que horasPrograma): propias de Elevate Academy (lecturas, cuestionarios,
     examen, laboratorios, cuadernos y proyectos), de ellas los proyectos, y recursos externos gratuitos y de pago (en horas) */
  const horasDesglose = (route = ROUTE(), gr = GRATIS()) => {
    const ck = rkey(route, gr); if (HORASC.has(ck)) return HORASC.get(ck);
    let propias = 0, proyectos = 0, gratis = 0, pago = 0; const porCurso = {};
    for (const mi of routeModsOf(route, gr)) {
      const c = [0, 0, 0];
      for (const e of scopeOf(mi, route, gr).scope) {if (e.type === 'recurso') c[e.it.pago ? 2 : 1] += e.min; else {c[0] += e.min; if (e.type === 'proyecto') proyectos += e.min}}
      propias += c[0]; gratis += c[1]; pago += c[2]; porCurso[M[mi].id] = c.map(x => Math.round(x / 6) / 10);
    }
    const h = x => x / 60;
    const out = {propias: h(propias), proyectos: h(proyectos), gratis: h(gratis), pago: h(pago), total: h(propias + gratis + pago), porCurso};
    HORASC.set(ck, out); return out;
  };

  /* ---------- estado de un curso ---------- */
  const courseStat = mi => {
    const m = M[mi], {inR, scope, st} = scopeOf(mi), mid = m.id;
    const done = scope.reduce((s0, e) => s0 + eFrac(mi, e), 0);
    const qz = scope.filter(e => e.type === 'quiz'), ex = scope.find(e => e.type === 'examen'), pj = scope.find(e => e.type === 'proyecto');
    const wq = qz.length ? PESOS.quiz : 0, we = ex ? PESOS.examen : 0, wp = pj ? PESOS.proyecto : 0, tw = wq + we + wp || 1, graded = [];
    qz.forEach(e => {const s0 = mqStatus(mi, e.mod); graded.push({e, w: wq / qz.length * 100 / tw, pass: s0.pass, score: s0.best ? s0.best.ok / s0.best.n : s0.viaEx ? examBest(mid) : null, s0})});
    if (ex) graded.push({e: ex, w: we * 100 / tw, pass: !!g('pass:' + mid), score: examBest(mid)});
    if (pj) {const p = projState(mi); graded.push({e: pj, w: wp * 100 / tw, pass: p.pass, score: p.score, p})}
    /* pesos enteros que suman 100 exactamente (mayor resto) */
    const wInt = largestRemainder(graded.map(x => x.w), 100); graded.forEach((x, i) => {x.wInt = wInt[i]});
    /* NOTA PROVISIONAL: media ponderada de lo entregado (lo no entregado no cuenta como 0) */
    const deliv = graded.filter(x => x.score != null), dw = deliv.reduce((s0, x) => s0 + x.w, 0);
    const grade = dw ? deliv.reduce((s0, x) => s0 + x.w * x.score, 0) / dw : null;
    const sup = inR && graded.length > 0 && graded.every(x => x.pass);
    const pct = scope.length ? Math.floor(100 * done / scope.length) : 0;
    const T = temasOf(mid);
    return {mi, st, inR, scope, graded, grade, gradeProvisional: !sup, delivered: deliv.length, sup, pct: sup ? 100 : Math.min(99, pct),
      started: !!g('cstart:' + mid) || done > 0, next: scope.find(e => !eDone(mi, e)) || null, ps: g('pass:' + mid),
      nt: T.length, tdone: T.filter(x => lecDone(mid, x)).length,
      hours: minOf(scope) / 60, hoursDone: scope.reduce((s0, e) => s0 + e.min * eStudied(mi, e), 0) / 60,
      rem: scope.reduce((s0, e) => s0 + e.min * (1 - eFrac(mi, e)), 0) / 60};
  };
  const routeMods = () => routeModsOf(ROUTE());
  /* totales del programa en tu ruta. H: horas totales (la misma cifra que horasPrograma); cur: horas cursadas;
     kn/acr: horas de recursos marcados como «Ya lo domino» o acreditados; opt: horas de recursos optativos hechos */
  const totals = () => {
    const mods = routeMods(), rs = RS(); let Wt = 0, Pt = 0, sup = 0, rem = 0, H = 0, cur = 0;
    for (const mi of mods) {const c = courseStat(mi); Wt += c.scope.length; Pt += c.scope.length * c.pct / 100; if (c.sup) sup++; rem += c.rem; H += c.hours; cur += c.hoursDone}
    let opt = 0, kn = 0, acr = 0;
    for (const it of ALL) {const inR = rs.has(it.id), sd = studied(it), k = g('known:' + it.id); if (inR) {if (k && sd < 1) {if (k === 'dom') acr += it.h * (1 - sd); else kn += it.h * (1 - sd)}} else if (it.t !== 'project') opt += it.h * sd}
    const r1 = x => Math.round(x * 10) / 10;
    return {H: Math.round(H), cur: r1(cur), opt: r1(opt), kn: r1(kn), acr: r1(acr), rem: r1(rem), remAll: r1(rem), hAll: Math.round(H), pay: Math.round(horasPago()), sup, nmods: mods.length, pct: Wt ? Math.floor(100 * Pt / Wt) : 0};
  };
  const curIdx = () => {const i = routeMods().find(mi => !courseStat(mi).sup); return i === undefined ? -1 : i};
  const stateWord = mi => {const c = courseStat(mi); if (!c.inR) return 'Fuera de tu ruta'; return c.sup ? 'Completado' : c.started ? `En curso, ${c.pct}${NB}%` : 'Sin empezar'};

  /* ---------- fechas límite sugeridas: desde el inicio del curso y tu ritmo; «Reajustar» las recoloca desde hoy ---------- */
  const modMin = (md, c) => md.els.filter(e => c.scope.includes(e) && !e.spread).reduce((s0, e) => s0 + e.min, 0) + Object.values(md.share || {}).reduce((a, b) => a + b, 0);
  const deadlines = mi => {
    const m = M[mi], c = courseStat(mi), base = g('cstart:' + m.id) || TODAY(), adj = g('cdl:' + m.id), p = pace(), out = {};
    let acc = 0, from = base, acc0 = 0;
    c.st.mods.forEach((md, j) => {if (adj && j === adj.k) {from = adj.from; acc0 = acc} acc += modMin(md, c) / 60; out[md.id] = addDays(from, Math.max(1, Math.ceil((acc - acc0) / p * 7)))});
    return out;
  };
  const modDone = (mi, md, c = courseStat(mi)) => md.els.filter(e => c.scope.includes(e)).every(e => eDone(mi, e));
  const behind = mi => {const c = courseStat(mi), dl = deadlines(mi), t = TODAY(); return c.st.mods.some(md => md.els.some(e => c.scope.includes(e)) && !modDone(mi, md, c) && dl[md.id] < t)};
  /* valores que escribe «Reajustar mis fechas» */
  const readjustValues = mi => {const c = courseStat(mi), k = c.st.mods.findIndex(md => md.els.some(e => c.scope.includes(e)) && !modDone(mi, md, c)); return {cstart: g('cstart:' + M[mi].id) || TODAY(), cdl: {from: TODAY(), k: Math.max(0, k)}}};

  /* ---------- Reanudar: último elemento visitado sin terminar; si no, el siguiente pendiente ---------- */
  const lastOf = mi => {
    const mid = M[mi].id, out = [];
    const lc = g('lastc:' + mid); if (lc) out.push(lc);
    const l = /^modulo-(\d+)\/([\w-]+)\/([\w-]+)$/.exec(g('last') || ''); if (l && +l[1] - 1 === mi) out.push(l[2] + '/' + l[3]);
    for (const x of out) {const [md, key] = x.split('/'), e = elOf(mi, md, key); if (e) return e}
    return null;
  };
  const resumeEl = mi => {const c = courseStat(mi), l = lastOf(mi); if (l && !eDone(mi, l)) return l; return c.next};
  const resumeOf = mi => {const e = resumeEl(mi); return e ? elLink(mi, e) : `#modulo-${mi + 1}/calificaciones`};
  /* curso activo para «Continuar»: el del último elemento visitado si sigue sin completar; si no, el primero pendiente */
  const activeIdx = () => {const m = /^modulo-(\d+)\//.exec(g('last') || ''), i = m ? +m[1] - 1 : -1; return i >= 0 && M[i] && routeMods().includes(i) && !courseStat(i).sup ? i : curIdx()};
  const doneDate = mi => {const m = M[mi], c = courseStat(mi); if (!c.sup) return ''; const ds = [g('pass:' + m.id) && g('pass:' + m.id).d].concat(c.graded.flatMap(x => x.s0 && x.s0.at ? x.s0.at.filter(a => a.pass).map(a => {const d = new Date(a.d); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`}) : [])).filter(Boolean).sort(); return ds[ds.length - 1] || ''};

  /* resumen de un módulo: «3 lecturas · 1 laboratorio · 2 cuestionarios · 2,5 h». Cuenta lo de tu ruta (o, si el curso no está
     en ella, lo del programa completo); opt: elementos opcionales (fuera de tu ruta) que no suman en la duración */
  const modCounts = md => {
    const mi = Number.isInteger(md.mi) ? md.mi : -1, c = mi >= 0 ? courseStat(mi) : null, sc = c ? (c.inR ? c.scope : scopeOf(mi, FULL).scope) : md.els;
    const els = md.els.filter(e => sc.includes(e) || (c && !c.inR && sc.some(x => x.mod === e.mod && x.key === e.key)));
    const n = t => els.filter(e => e.type === t).length, r = els.filter(e => e.type === 'recurso'), v = r.filter(e => e.it.t === 'video').length, cx = r.filter(e => e.it.t === 'course').length, le = n('lectura') + r.length - v - cx, q = n('practica') + n('quiz'), parts = [];
    if (le) parts.push(`${le} ${pl(le, 'lectura', 'lecturas')}`); if (v) parts.push(`${v} ${pl(v, 'vídeo', 'vídeos')}`); if (cx) parts.push(`${cx} ${pl(cx, 'curso externo', 'cursos externos')}`); if (n('lab')) parts.push(`${n('lab')} ${pl(n('lab'), 'laboratorio', 'laboratorios')}`); if (n('cuaderno')) parts.push('cuaderno'); if (q) parts.push(`${q} ${pl(q, 'cuestionario', 'cuestionarios')}`); if (n('examen')) parts.push('examen final'); if (n('proyecto')) parts.push('proyecto');
    return {parts, min: els.filter(e => !e.spread).reduce((s0, e) => s0 + e.min, 0) + Object.values(md.share || {}).reduce((a, b) => a + b, 0), opt: md.els.length - els.length};
  };
  const labsSorted = () => Object.entries(LABINFO).map((e, i) => [e, i]).sort((a, b) => a[0][1][2] - b[0][1][2] || a[1] - b[1]).map(x => x[0]);
  /* cursos en los que aparece un laboratorio */
  const coursesOfLab = lab => M.map((m, i) => i).filter(mi => structOf(mi).els.some(e => e.type === 'lab' && e.lab === lab));

  return {ALL, BYID, ROUTE, RS, GRATIS, FULL, routeSetOf, sustitutosDe, estadoRecurso, projSet, temasSet, pace, partsOf, partsDone, studied, isDone, frac, courseOfItem,
    temasOf, tminOf, temaState, lecDone, poolOf, practicaOf, calificadasOf, filtroRuta, quizPool, examPool, temaOfQid, structOf, modOf, elOf, elLink, elsOfType,
    attempts, lastAtt, lockUntil, mqAtts, mqStatus, rubOf, rubCrit, projState, examBest, eDone, eFrac, eStudied,
    scopeOf, horasCurso, horasPrograma, horasPago, horasDesglose, routeModsOf, courseStat, routeMods, totals, curIdx, stateWord,
    modMin, deadlines, modDone, behind, readjustValues, lastOf, resumeEl, resumeOf, activeIdx, doneDate, modCounts, labsSorted, coursesOfLab};
}
