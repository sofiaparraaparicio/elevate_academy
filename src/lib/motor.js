/* Motor de Elevate Academy: une persistencia, estructura del curso, semana y cuestionarios, y define las acciones
   (lo que antes hacían los manejadores de eventos de app.js). No depende de Svelte ni del DOM: se prueba con Vitest.
   store.svelte.js lo envuelve en estado reactivo. */
import {crearValidadores, LV} from './validar.js';
import {crearPersistencia} from './persistencia.js';
import {crearCurso} from './curso.js';
import {crearSemana} from './semana.js';
import {crearCuestionarios} from './cuestionarios.js';
import {fromV1, notesV1, migV5, migV6, migV7} from './migraciones.js';
import {WK, wkAdd, TODAY} from './fechas.js';
import {keysWith} from './registros.js';

/* opciones: {D:{M,ROUTES,LABINFO,WEEK,…}, IDX, EST, NB (índice de cuadernos), storage, session, claude, nowMs, rnd, loadApunte(mid) → Promise<apuntes>, onChange(), onStatus(), timers} */
export function crearMotor(o) {
  const {D, IDX, EST} = o, NB = o.NB || {}, {M} = D;
  const {VP, VN} = crearValidadores(D);
  const rnd = o.rnd || Math.random, nowMs = o.nowMs || (() => Date.now());
  let ver = 0; const listeners = new Set();
  const changed = () => {ver++; MEMO.clear(); listeners.forEach(f => f()); if (o.onChange) o.onChange()};
  const ctx = {D, IDX, EST, NB, VP, VN, rnd, nowMs};
  const v1 = {progress: (v, t, uid) => fromV1(ctx, v, t, uid), notes: (v, t) => notesV1(M, v, t)};
  const pe = crearPersistencia({storage: o.storage, session: o.session, claude: o.claude, VP, VN, v1, nowMs, timers: o.timers,
    onExternal: () => {migrar(); changed()}, onStatus: () => {if (o.onStatus) o.onStatus()}, teamDoc: () => {const t = cu.totals(); return {schema: 2, route: cu.ROUTE().id, pct: t.pct, sup: t.sup, mods: t.nmods}}});
  ctx.P = pe.P; ctx.N = pe.N;
  ctx.g = pe.g;
  ctx.s = (k, v) => {const ch = pe.s(k, v); if (ch) {ver++; MEMO.clear()} return ch};
  ctx.keysWith = pre => keysWith(pe.P, pre);
  ctx.session = {get: pe.ssGet, set: pe.ssSet};
  /* apuntes cargados bajo demanda */
  const AP = {}, loading = {};
  ctx.ap = mid => AP[mid];
  const loadApunte = mid => {
    if (AP[mid]) return Promise.resolve(AP[mid]);
    if (!o.loadApunte) return Promise.resolve(null);
    return loading[mid] || (loading[mid] = o.loadApunte(mid).then(a => {AP[mid] = a && a.default ? a.default : a; delete loading[mid]; changed(); return AP[mid]}).catch(e => {delete loading[mid]; throw e}));
  };
  const cu = crearCurso(ctx); ctx.cu = cu;
  /* memo: courseStat y totals se piden muchas veces por pintado; se recalculan al cambiar el estado */
  const MEMO = new Map();
  const memo = (key, f) => {const k = key + '@' + ver; if (!MEMO.has(k)) MEMO.set(k, f()); return MEMO.get(k)};
  const courseStat0 = cu.courseStat, totals0 = cu.totals;
  cu.courseStat = mi => memo('cs' + mi, () => courseStat0(mi));
  cu.totals = () => memo('tt', totals0);
  const se = crearSemana(ctx); ctx.se = se;
  const qz = crearCuestionarios(ctx); ctx.qz = qz;

  const g = pe.g, s = ctx.s;
  const commit = (S = pe.P) => pe.commit(S);
  /* registra un paso de la semana (cuenta para cumplirla) */
  const act = key => {s(`act:${WK()}:${key}`, 1); if (!g('start')) s('start', TODAY())};
  const unact = key => {const k = `act:${WK()}:${key}`; if (g(k)) s(k, null)};
  ctx.act = act;
  /* tras una acción: guardar y avisar a la interfaz */
  const done = (S) => {commit(S); changed()};

  /* ---------- migraciones ---------- */
  let migratedV5 = false;
  const migrar = () => {
    let n = 0;
    if (!migratedV5 && !g('mig:v5')) {migV5(ctx); migratedV5 = true; n++}
    n += migV6(ctx);
    if (!g('mig:v7') && migV7(ctx, isNewcomer())) n++;
    if (n) commit();
    return n;
  };
  /* con cuenta, la migración v5 espera a la primera copia de la nube (si no, un dispositivo nuevo marcaría mig:v5 sin datos) */
  const hasLocal = Object.keys(pe.P.R).some(k => !k.startsWith('mig:') && k !== 'gratis');
  if (!o.claude || hasLocal || g('mig:v5')) migrar();
  pe.ready.then(() => {migrar(); changed()});

  /* ---------- acciones ---------- */
  const A = {
    /* recurso hecho entero (casilla) */
    markItem(id, on) {
      const it = cu.BYID.get(id); if (!it) return; const ps = cu.partsOf(it), mi = cu.courseOfItem(id);
      if (on) {s('done:' + id, 1); if (g('known:' + id)) s('known:' + id, null); act('done:' + id); if (mi >= 0 && !g('cstart:' + M[mi].id)) s('cstart:' + M[mi].id, TODAY())}
      else {s('done:' + id, null); unact('done:' + id); if (ps) ps.forEach((_, k) => {s(`part:${id}:${k}`, null); unact(`part:${id}:${k}`)})}
      done();
    },
    markPart(id, k, on) {
      const it = cu.BYID.get(id); if (!it || !cu.partsOf(it)) return;
      if (on) {s(`part:${id}:${k}`, 1); act(`part:${id}:${k}`)}
      else {if (g('done:' + id)) {s('done:' + id, null); cu.partsOf(it).forEach((_, j) => {if (j !== k) s(`part:${id}:${j}`, 1)})} s(`part:${id}:${k}`, null); unact(`part:${id}:${k}`); unact('done:' + id)}
      done();
    },
    toggleKnown(id) {if (g('known:' + id)) s('known:' + id, null); else {s('known:' + id, 1); s('done:' + id, null)} done()},
    /* «Marcar como completado» en el reproductor (lectura, laboratorio o recurso) */
    markElement(mi, e, on) {
      const mid = M[mi].id;
      if (e.type === 'cuaderno') s(`nbc:${mid}:${e.mod}`, on ? 1 : null);
      else if (e.type === 'lectura') {s(`lec:${mid}:${e.T.tk}`, on ? 1 : null); if (!on) {const tc = cu.temaState(mid, e.T); if (tc && tc.read) {s(`tc:${mid}:${e.T.tk}`, null); if (e.T.alt) s(`tc:${mid}:${e.T.alt}`, null)}}}
      else if (e.type === 'lab') s(`labc:${mid}:${e.lab}`, on ? 1 : null);
      else if (e.type === 'recurso') {const id = e.it.id; if (on) {s('done:' + id, 1); act('done:' + id)} else {s('done:' + id, null); s('known:' + id, null); unact('done:' + id); (cu.partsOf(e.it) || []).forEach((_, k) => s(`part:${id}:${k}`, null))}}
      done();
    },
    /* lectura completada al llegar a su final (tras desplazarse) */
    readToEnd(mi, e) {if (e.type !== 'lectura' || cu.eDone(mi, e)) return false; s(`lec:${M[mi].id}:${e.T.tk}`, 1); done(); return true},
    /* tocar un laboratorio: dentro de un curso cuenta para ese curso; en la página Laboratorio solo lo marca como probado */
    touchLab(lab, mi = -1) {const k = mi >= 0 ? `labc:${M[mi].id}:${lab}` : 'lab:' + lab; if (!g(k)) {s(k, 1); done()}},
    /* abrir un elemento: el curso pasa a «en curso» y se recuerda para «Reanudar» */
    visit(mi, e) {const mid = M[mi].id; if (!g('cstart:' + mid)) s('cstart:' + mid, TODAY()); s('last', `modulo-${mi + 1}/${e.mod}/${e.key}`); s('lastc:' + mid, `${e.mod}/${e.key}`); done()},
    setRoute(id) {s('route', id); done()},
    setPace(v) {s('pace', Math.max(2, Math.min(25, Math.round(+v)))); changed(); pe.debounce('pace', () => commit(), 400)},
    setLevel(lv, k = WK()) {s(`wk:${k}:lv`, lv); done()},
    setNextLevel(lv) {s(`wk:${wkAdd(WK(), 1)}:lv`, lv || null); done()},
    setWeekHours(v) {const k = WK(), x = Math.max(0, Math.min(100, Math.round((+String(v).replace(',', '.') || 0) * 2) / 2)); s(`wk:${k}:h`, x || null); if (x && !g('start')) s('start', TODAY()); changed(); pe.debounce('wkh', () => commit(), 500); return x},
    addWeekHours(delta) {const k = WK(), x = Math.max(0, Math.min(100, se.wkHours(k) + delta)); s(`wk:${k}:h`, x || null); if (x && !g('start')) s('start', TODAY()); done(); return x},
    setPlanCourse(mi) {const k = WK(); s('plan:' + k, {m: +mi, goal: se.planOf(k).goal}); done()},
    setGoal(text) {const k = WK(); s('plan:' + k, {m: se.planOf(k).m, goal: String(text).slice(0, 200)}); changed(); pe.debounce('goal', () => commit(), 600)},
    setWeekClose(field, val) {const k = WK(); s(`wk:${k}:cl`, {...se.wkCl(k), [field]: field === 'obj' ? val : String(val).slice(0, 300)}); changed(); if (field === 'obj') commit(); else pe.debounce('cl', () => commit(), 600)},
    setName(text) {s('name', String(text).slice(0, 80)); changed(); pe.debounce('name', () => commit(), 600)},
    setNote(mid, text) {pe.sn('n:' + mid, String(text).slice(0, 20000)); changed(); pe.debounce('notas', () => commit(pe.N), 400)},
    setRubric(mid, j, v) {const mi = M.findIndex(m => m.id === mid), rb = mi >= 0 ? cu.rubOf(mi) : null; s(`${rb ? rb.pre : 'rub'}:${mid}:${j}`, +v); done()},
    /* «Solo recursos gratuitos» */
    setGratis(on) {s('gratis', on ? 1 : 0); done()},
    /* cuaderno del módulo hecho */
    markNotebook(mi, md, on) {const mid = M[mi].id; s(`nbc:${mid}:${md}`, on ? 1 : null); if (on) {act(`nb:${mid}:${md}`); if (!g('cstart:' + mid)) s('cstart:' + mid, TODAY())} done()},
    /* resultado del examen final corregido en el servidor (con cuenta): se guarda también en el avance para la nota y el curso */
    examenServidor(mid, r) {
      const ok = Math.max(0, Math.min(20, r.aciertos | 0)), n = Math.max(1, Math.min(20, r.total | 0)), mode = r.modo === 'domino' ? 'domino' : 'dom', aid = nowMs().toString(36);
      s(`att:${mid}:${aid}`, {d: nowMs(), mode, ok, n, pass: !!r.aprobado, q: [], r: []}); act(`dom:${mid}:${aid}`);
      if (r.aprobado) {
        if (!g('pass:' + mid)) s('pass:' + mid, {d: TODAY(), via: mode, ok, n});
        qz.scheduleRev(mid);
        if (mode === 'domino') {const mi = M.findIndex(m => m.id === mid); M[mi].items.forEach(it => {if (cu.RS().has(it.id) && !cu.isDone(it.id) && it.t !== 'project') s('known:' + it.id, 'dom')})}
      }
      done();
    },
    /* entrega aprobada en el servidor */
    entregaAprobada(mid, on = true) {if (!!g('entok:' + mid) !== on) {s('entok:' + mid, on ? 1 : null); done()}},
    setAlfa(campo, valor) {const v = {rol: '', herramientas: '', normas: '', inicio: '', revision: '', ...(g('alfa') || {})}; v[campo] = String(valor || ''); s('alfa', v); changed(); pe.debounce('alfa', () => commit(), 500)},
    setRubricUrl(mid, url) {const v = String(url || '').trim(); if (v && !/^https?:\/\/\S{3,300}$/.test(v)) return false; s('rubu:' + mid, v || null); if (v) act('proj:' + mid); done(); return true},
    readjust(mi) {const r = cu.readjustValues(mi), mid = M[mi].id; if (!g('cstart:' + mid)) s('cstart:' + mid, r.cstart); s('cdl:' + mid, r.cdl); done()},
    setShare(on) {const r = pe.setShare(on); changed(); return r},
    /* cuestionarios */
    answer(key, qid, k) {const r = qz.answer(key, qid, k); if (r) done(); return r},
    markRead(mi, T, on) {qz.markRead(M[mi].id, T, on); done()},
    startTest(mid, mode) {const r = qz.startTest(mid, mode); if (r) done(); return r},
    setDraft(mid, qid, k) {return qz.setDraft(mid, qid, k)},
    submitTest(mid) {const r = qz.submitTest(mid); changed(); if (r && r !== 'warn') commit(); return r},
    mqStart(mi, md) {const r = qz.mqStart(mi, md); if (r) done(); return r},
    setMqDraft(mid, md, qid, k) {return qz.setMqDraft(mid, md, qid, k)},
    mqSend(mi, md) {const r = qz.mqSend(mi, md); changed(); if (r && r !== 'warn') commit(); return r},
    pracStart(mid, fallos) {const r = qz.pracStart(mid, fallos); changed(); return r},
    revStart(mid) {if (!se.dueReviews().some(m => m.id === mid)) return null; const r = qz.revStart(mid); changed(); return r},
    revClose(mid) {qz.revClose(mid); changed()},
    chkMore(mid, T) {const r = qz.chkMore(mid, T); changed(); return r},
    /* momentos de cierre: true la primera vez que se pide para ese id */
    celebrate(id) {const k = 'cel:' + id; if (g(k)) return false; s(k, nowMs()); done(); return true},
    /* datos */
    importJSON(text) {return pe.importJSON(text)},
    resetProgress() {qz.clearAll(); pe.resetProgress(M.map(m => 'umachina-borrador-' + m.id)); changed()},
    async resetAll() {qz.clearAll(); const ok = await pe.resetAll(M.map(m => 'umachina-borrador-' + m.id)); changed(); return ok}
  };

  /* ---------- logros ---------- */
  const achievements = () => {
    const cs = M.map((m, i) => cu.courseStat(i)), ws = se.weekStats(), tt = cu.totals(), any = pre => ctx.keysWith(pre).length > 0;
    return [
      ['lectura', any('lec:') || any('tc:'), 'Primera lectura', 'Has completado tu primera lectura.'],
      ['modulo', ctx.keysWith('mqa:').some(k => g(k).pass), 'Primer módulo aprobado', 'Has aprobado tu primer cuestionario calificado.'],
      ['examen', ctx.keysWith('pass:').length > 0, 'Primer examen final', 'Has aprobado el examen final de un curso.'],
      ['domino', ctx.keysWith('pass:').some(k => g(k).via === 'domino'), 'Ya lo domino', 'Has acreditado un curso con 9 de 10 en el examen final.'],
      ['curso', cs.some(c => c.sup), 'Primer curso completado', 'Has aprobado todo lo calificado de un curso.'],
      ['mitad', tt.nmods > 0 && tt.sup * 2 >= tt.nmods, 'Mitad del camino', 'Has completado la mitad de los cursos de tu ruta.'],
      ['ruta', tt.nmods > 0 && tt.sup === tt.nmods, 'Ruta completada', 'Has completado todos los cursos de tu ruta.'],
      ['sem4', ws.total >= 4, 'Cuatro semanas', 'Has cumplido cuatro semanas, seguidas o no.'],
      ['sem12', ws.total >= 12, 'Doce semanas', 'Has cumplido doce semanas: la constancia ya es un hábito.'],
      ['racha8', ws.streak >= 8, 'Racha de ocho', 'Ocho semanas de racha, comodín incluido.']].map(([id, ok, t, d]) => ({id, ok: !!ok, t, d}));
  };
  /* ¿es la primera visita? (para el Inicio de presentación o «Hola de nuevo») */
  function isNewcomer() {return !Object.keys(pe.P.R).some(k => pe.P.R[k][0] != null && !/^(mig|pace|route|name|share|cel|gratis):?/.test(k))}

  return {D, IDX, EST, LV, ctx, pe, cu, se, qz, A, g, gn: pe.gn, s, act, unact, commit, changed, migrar, achievements, isNewcomer,
    loadApunte, apunte: mid => AP[mid], get ver() {return ver}, subscribe: f => {listeners.add(f); return () => listeners.delete(f)}};
}
