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
export const ETYPE = {lectura: 'Lectura', practica: 'Cuestionario de práctica', lab: 'Laboratorio', quiz: 'Cuestionario calificado', examen: 'Examen final', proyecto: 'Proyecto'};
export const recLabel = it => it.t === 'video' ? 'Vídeo' : it.t === 'course' ? 'Curso externo' : TL[it.t] || 'Recurso';
export const etype = e => e.type === 'recurso' ? recLabel(e.it) : ETYPE[e.type];
export const NIVEL = mi => mi < 2 ? 'Principiante' : mi < 5 ? 'Intermedio' : 'Avanzado';
export const PESOS = {quiz: 40, examen: 35, proyecto: 25};
export const MQNEED = n => Math.ceil(.8 * n);
export const NEED = (mode, n) => Math.ceil((mode === 'domino' ? .9 : .8) * n);

/* ctx: {D:{M,ROUTES,LABINFO}, IDX (indice), EST (estructura), g(k), keysWith(pre)} */
export function crearCurso(ctx) {
  const {D, IDX} = ctx, {M, ROUTES, LABINFO} = D, g = k => ctx.g(k);
  const ALL = M.flatMap(m => m.items), BYID = new Map(ALL.map(i => [i.id, i]));
  const EST = () => obj(ctx.EST) && obj(ctx.EST.cursos) ? ctx.EST : null;

  /* ---------- ruta ---------- */
  const ROUTE = () => ROUTES.find(r => r.id === g('route')) || ROUTES[0];
  const routeSetOf = r => new Set(r.items || ALL.filter(i => i.core).map(i => i.id));
  const RSC = new Map();
  const RS = (r = ROUTE()) => {if (!RSC.has(r.id)) RSC.set(r.id, routeSetOf(r)); return RSC.get(r.id)};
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
  const poolOf = mid => {if (!PCACHE.has(mid)) PCACHE.set(mid, list(IDX[mid] && IDX[mid].pool).map(([qid, t]) => ({qid, t}))); return PCACHE.get(mid)};
  const temaOfQid = qid => {const mid = qid.split(':')[0], p = poolOf(mid).find(x => x.qid === qid); if (!p || p.t < 0) return null; const T = temasOf(mid)[p.t]; return T ? {mid, T, mi: M.findIndex(m => m.id === mid)} : null};

  /* ---------- estructura: módulos y elementos ---------- */
  const SCACHE = new Map();
  const structOf = mi => {
    if (SCACHE.has(mi)) return SCACHE.get(mi);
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
    const st = {mi, id: m.id, nivel: e && typeof e.nivel === 'string' ? e.nivel : NIVEL(mi), habilidades: e ? list(e.habilidades).filter(v => typeof v === 'string') : [], mods, proyecto};
    const seenLab = new Set(), pool = poolOf(m.id);
    mods.forEach(md => {
      md.els = [];
      md.temas.forEach(x => {
        md.els.push({key: x.dom, type: 'lectura', T: x, title: strip(x.t.t), min: tminOf(x)});
        list(x.t.labs).filter(l => has(LABINFO, l) && !seenLab.has(l)).forEach(l => {seenLab.add(l); md.els.push({key: 'lab-' + l, type: 'lab', lab: l, T: x, title: LABINFO[l][0], min: 15})});
        if (pool.some(q => q.t === x.k)) md.els.push({key: 'prac-' + x.dom.slice(5), type: 'practica', T: x, title: 'Cuestionario de práctica: ' + strip(x.t.t), min: 5});
      });
      md.recursos.forEach(it => md.els.push({key: 'rec-' + it.id, type: 'recurso', it, title: it.title, min: Math.round(it.h * 60)}));
      md.pool = pool.filter(q => md.temas.some(y => y.k === q.t));
      if (md.pool.length >= 4) md.els.push({key: 'quiz', type: 'quiz', title: 'Cuestionario calificado: ' + strip(md.t), min: 15});
      md.els.forEach(x => {x.mod = md.id});
    });
    /* los recursos largos (8 h o más, o con partes) acompañan a varios módulos: sus partes y su carga se reparten
       desde el módulo donde empiezan hasta el final del curso */
    mods.forEach(md => {md.share = {}; md.cont = []});
    mods.forEach((md, j) => md.els.filter(e => e.type === 'recurso' && (e.it.h >= 8 || partsOf(e.it))).forEach(e => {
      const span = mods.length - j, ps = partsOf(e.it), n = ps ? ps.length : span; e.spread = true;
      for (let p = 0; p < n; p++) {const t = mods[j + Math.min(span - 1, Math.floor(p * span / n))]; t.share[e.it.id] = (t.share[e.it.id] || 0) + e.min / n; if (t !== md) {let c = t.cont.find(x => x.e === e); if (!c) t.cont.push(c = {e, parts: []}); if (ps) c.parts.push(p)}}
    }));
    const fin = {id: 'final', t: 'Evaluación final', desc: 'El examen final del curso y su proyecto. Al aprobar todo lo calificado, el curso queda completado.', aprenderas: [], temas: [], recursos: [], els: [], final: true, share: {}, cont: []};
    if (pool.length) fin.els.push({key: 'examen', type: 'examen', title: 'Examen final', min: 30, mod: 'final'});
    const rub = a && a.rubrica ? a.rubrica : null;
    if (proyecto.length || rub) fin.els.push({key: 'proyecto', type: 'proyecto', title: 'Proyecto: ' + (rub && rub.proyecto ? strip(rub.proyecto) : proyecto[0] ? proyecto[0].title : 'proyecto del curso'), min: Math.round(proyecto.reduce((s0, it) => s0 + it.h, 0) * 60) || 120, mod: 'final'});
    if (fin.els.length) mods.push(fin);
    st.els = mods.flatMap(md => md.els);
    SCACHE.set(mi, st); return st;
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
  const rubCrit = mi => {const r = IDX[M[mi].id] && IDX[M[mi].id].rubrica; return r ? list(r.criterios) : []};
  const projState = mi => {
    const m = M[mi], crit = rubCrit(mi), st = structOf(mi);
    if (g('v5ok:' + m.id)) return {pass: true, legacy: true, score: null, crit, lv: [], rated: 0};
    if (!crit.length) {const ok = st.proyecto.length > 0 && st.proyecto.every(it => isDone(it.id)); return {pass: ok, score: ok ? 1 : null, crit, lv: [], rated: 0}}
    const lv = crit.map((c, j) => g(`rub:${m.id}:${j}`)), rated = lv.filter(x => x != null).length, tw = crit.reduce((s0, c) => s0 + (+c.peso || 0), 0) || 1;
    return {pass: rated === crit.length && lv.every(x => x >= 1), score: rated === crit.length ? crit.reduce((s0, c, j) => s0 + (+c.peso || 0) * [.4, .8, 1][lv[j]], 0) / tw : null, crit, lv, rated};
  };
  const examBest = mid => {const ps = g('pass:' + mid); if (ps && ps.n) return ps.ok / ps.n; return attempts(mid).filter(x => x.n).reduce((b, x) => Math.max(b, x.ok / x.n), ps ? 1 : null)};

  /* ¿elemento completado? */
  const eDone = (mi, e) => {
    const mid = M[mi].id;
    switch (e.type) {
      case 'lectura': return lecDone(mid, e.T);
      case 'practica': {const t = temaState(mid, e.T); return !!(t && !t.read)}
      case 'lab': return !!g(`labc:${mid}:${e.lab}`);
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
     En el itinerario completo cuenta todo; en las demás rutas, los módulos con recursos de la ruta, los recursos de la
     ruta, el examen final y el proyecto si tiene recursos de la ruta. */
  const scopeOf = (mi, route = ROUTE()) => {
    const m = M[mi], st = structOf(mi), rs = RS(route), full = !route.items, inR = m.items.some(it => rs.has(it.id));
    const reqMods = st.mods.filter(md => !md.final && (full || md.recursos.some(it => rs.has(it.id))));
    const pjReq = full || st.proyecto.some(it => rs.has(it.id));
    const scope = st.els.filter(e => e.type === 'recurso' ? rs.has(e.it.id) : e.mod === 'final' ? (e.type === 'examen' || (e.type === 'proyecto' && pjReq)) : reqMods.some(md => md.id === e.mod));
    return {inR, scope, st};
  };
  const minOf = els => els.reduce((s0, e) => s0 + e.min, 0);

  /* ---------- UNA SOLA FUENTE DE HORAS ----------
     horasCurso(mi): minutos de los elementos del curso que cuentan en tu ruta (todos, si el curso no está en ella) / 60.
     horasPrograma(ruta): suma de horasCurso de los cursos de esa ruta. Todas las cifras de horas de la web salen de aquí. */
  const horasCurso = (mi, route = ROUTE()) => {const s = scopeOf(mi, route); return minOf(s.inR ? s.scope : s.st.els) / 60};
  const routeModsOf = route => M.map((m, i) => i).filter(i => M[i].items.some(it => RS(route).has(it.id)));
  const horasPrograma = (route = ROUTE()) => routeModsOf(route).reduce((s0, mi) => s0 + horasCurso(mi, route), 0);
  const horasPago = (route = ROUTE()) => routeModsOf(route).reduce((s0, mi) => s0 + minOf(scopeOf(mi, route).scope.filter(e => e.type === 'recurso' && e.it.pago)) / 60, 0);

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
    for (const it of ALL) {const inR = rs.has(it.id), sd = studied(it), k = g('known:' + it.id); if (inR) {if (k && sd < 1) {if (k === 'dom') acr += it.h * (1 - sd); else kn += it.h * (1 - sd)}} else opt += it.h * sd}
    const r1 = x => Math.round(x * 10) / 10;
    return {H: Math.round(H), cur: r1(cur), opt: r1(opt), kn: r1(kn), acr: r1(acr), rem: r1(rem), remAll: r1(rem), hAll: Math.round(H), pay: Math.round(horasPago()), sup, nmods: mods.length, pct: Wt ? Math.floor(100 * Pt / Wt) : 0};
  };
  const curIdx = () => {const i = routeMods().find(mi => !courseStat(mi).sup); return i === undefined ? -1 : i};
  const stateWord = mi => {const c = courseStat(mi); if (!c.inR) return 'Fuera de tu ruta'; return c.sup ? 'Completado' : c.started ? `En curso, ${c.pct}${NB}%` : 'Sin empezar'};

  /* ---------- fechas límite sugeridas: desde el inicio del curso y tu ritmo; «Reajustar» las recoloca desde hoy ---------- */
  const modMin = (md, c) => md.els.filter(e => c.scope.includes(e) && !e.spread).reduce((s0, e) => s0 + e.min, 0) + Object.entries(md.share || {}).reduce((s0, [id, v]) => s0 + (RS().has(id) ? v : 0), 0);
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

  /* resumen de un módulo: «3 lecturas · 1 laboratorio · 2 cuestionarios · 2,5 h» */
  const modCounts = md => {
    const n = t => md.els.filter(e => e.type === t).length, r = md.els.filter(e => e.type === 'recurso'), v = r.filter(e => e.it.t === 'video').length, cx = r.filter(e => e.it.t === 'course').length, le = n('lectura') + r.length - v - cx, q = n('practica') + n('quiz'), parts = [];
    if (le) parts.push(`${le} ${pl(le, 'lectura', 'lecturas')}`); if (v) parts.push(`${v} ${pl(v, 'vídeo', 'vídeos')}`); if (cx) parts.push(`${cx} ${pl(cx, 'curso externo', 'cursos externos')}`); if (n('lab')) parts.push(`${n('lab')} ${pl(n('lab'), 'laboratorio', 'laboratorios')}`); if (q) parts.push(`${q} ${pl(q, 'cuestionario', 'cuestionarios')}`); if (n('examen')) parts.push('examen final'); if (n('proyecto')) parts.push('proyecto');
    return {parts, min: md.els.filter(e => !e.spread).reduce((s0, e) => s0 + e.min, 0) + Object.values(md.share || {}).reduce((a, b) => a + b, 0)};
  };
  const labsSorted = () => Object.entries(LABINFO).map((e, i) => [e, i]).sort((a, b) => a[0][1][2] - b[0][1][2] || a[1] - b[1]).map(x => x[0]);
  /* cursos en los que aparece un laboratorio */
  const coursesOfLab = lab => M.map((m, i) => i).filter(mi => structOf(mi).els.some(e => e.type === 'lab' && e.lab === lab));

  return {ALL, BYID, ROUTE, RS, routeSetOf, pace, partsOf, partsDone, studied, isDone, frac, courseOfItem,
    temasOf, tminOf, temaState, lecDone, poolOf, temaOfQid, structOf, modOf, elOf, elLink, elsOfType,
    attempts, lastAtt, lockUntil, mqAtts, mqStatus, rubCrit, projState, examBest, eDone, eFrac, eStudied,
    scopeOf, horasCurso, horasPrograma, horasPago, routeModsOf, courseStat, routeMods, totals, curIdx, stateWord,
    modMin, deadlines, modDone, behind, readjustValues, lastOf, resumeEl, resumeOf, activeIdx, doneDate, modCounts, labsSorted, coursesOfLab};
}
