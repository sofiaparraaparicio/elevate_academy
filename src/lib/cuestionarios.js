/* Cuestionarios: práctica al final de cada lectura, práctica libre, cuestionario calificado del módulo,
   examen final (y «Ya lo domino»), repasos espaciados, test de diagnóstico y preguntas falladas.
   Las sesiones sin nota (práctica, repaso, diagnóstico) viven en memoria (QS); los borradores de los exámenes en
   sessionStorage (se conservan al recargar la pestaña); los intentos entregados, en el progreso guardado.
   Las preguntas completas (texto, opciones, solución) necesitan los apuntes del curso cargados: qById() devuelve null si no. */
import {obj, list, rshuffle, seedPerm, strip} from './util.js';
import {TODAY, addDays} from './fechas.js';
import {NEED, MQNEED} from './curso.js';
import {REV} from './semana.js';

export const validQ = q => q && typeof q.q === 'string' && Array.isArray(q.o) && q.o.length >= 2 && Number.isInteger(q.a) && q.a >= 0 && q.a < q.o.length;
/* valor numérico de una opción («1.000», «0,5», «−3 %») o null */
export const numVal = o => {const t = strip(o).replace(/[\s %]/g, '').replace(/\.(?=\d{3}\b)/g, '').replace(',', '.'); return /^[-−]?\d+(\.\d+)?$/.test(t) ? +t.replace('−', '-') : null};

/* ctx: {D, g, s, act, ap(mid), session:{get,set}, rnd, nowMs, cu} */
export function crearCuestionarios(ctx) {
  const {D} = ctx, {M} = D, g = k => ctx.g(k), s = (k, v) => ctx.s(k, v), cu = ctx.cu, rnd = () => ctx.rnd();
  const QS = {}, ORD = {}, SEED = Math.floor(rnd() * 1e9).toString(36);
  const mIdx = mid => M.findIndex(m => m.id === mid);

  const qById = qid => {const m = /^(m\d{1,2}):([qbd])(\d+)$/.exec(qid); if (!m) return null; const a = ctx.ap(m[1]); if (!a) return null; const arr = m[2] === 'q' ? a.quiz : m[2] === 'b' ? a.banco : a.diag; const q = Array.isArray(arr) ? arr[+m[3]] : null; return validQ(q) ? q : null};
  /* orden de las opciones: numérico si todas son números; si no, barajado estable por sesión */
  const optOrder = (key, qid, q) => {const k = key + '|' + qid; if (ORD[k]) return ORD[k]; const nums = q.o.map(numVal); return ORD[k] = nums.every(x => x != null) ? [...q.o.keys()].sort((a, b) => nums[a] - nums[b]) : seedPerm(k + SEED, q.o.length)};
  const answered = S => S.qids.filter(q => S.ans[q] != null).length;
  const scoreOf = S => S.qids.filter(q => {const x = qById(q); return x && S.ans[q] === x.a}).length;
  const markWrong = (qid, right) => s('wrong:' + qid, right ? null : TODAY());
  const wrongOf = mid => cu.poolOf(mid).filter(x => g('wrong:' + x.qid));
  /* bancos separados (v7): la práctica usa las preguntas «práctica»; el calificado del módulo y el examen, las «calificadas»
     de los temas de tu ruta (sin código en la ruta de negocio). Sin marcas de uso en el curso, todas valen para todo. */
  /* elige n preguntas evitando las ya vistas (vistas: Set de qids) mientras queden; repartidas entre temas si porTema */
  const elegir = (all, vistas, n, porTema) => {
    let cand = rshuffle(all.filter(x => !vistas.has(x.qid)), rnd); if (cand.length < n) cand = cand.concat(rshuffle(all.filter(x => vistas.has(x.qid)), rnd).slice(0, n - cand.length));
    if (!porTema) return cand.slice(0, n).map(x => x.qid);
    const fresh = cand.filter(x => !vistas.has(x.qid)), old = cand.filter(x => vistas.has(x.qid)), out = [];
    for (const grupo of [fresh, old]) {
      const by = new Map(); grupo.forEach(x => {const t = Number.isInteger(x.t) ? x.t : -1; if (!by.has(t)) by.set(t, []); by.get(t).push(x)});
      const groups = rshuffle([...by.values()], rnd);
      while (out.length < n) {let any = false; for (const gq of groups) if (gq.length && out.length < n) {out.push(gq.shift()); any = true} if (!any) break}
    }
    return out.map(x => x.qid);
  };

  /* ---------- (a) práctica de una lectura: 2 preguntas del tema, corrección al momento ---------- */
  const chkQids = (mid, T, round) => {const qs = cu.practicaOf(mid).filter(x => x.t === T.k); if (!qs.length) return []; const n = Math.min(2, qs.length), st = (round * 2) % qs.length; return [...Array(n)].map((_, i) => qs[(st + i) % qs.length].qid)};
  const chkKey = (mid, T) => `chk:${mid}:${T.tk}`;
  const chkSession = (mid, T) => QS[chkKey(mid, T)] || (QS[chkKey(mid, T)] = {qids: chkQids(mid, T, 0), ans: {}, round: 0});
  const chkMore = (mid, T) => {const k = chkKey(mid, T), r = ((QS[k] && QS[k].round) || 0) + 1; return QS[k] = {qids: chkQids(mid, T, r), ans: {}, round: r}};
  /* «Marcar como leído» en temas sin preguntas */
  const markRead = (mid, T, on) => {if (on) s(`tc:${mid}:${T.tk}`, {d: '', ok: 0, n: 0, read: 1}); else {s(`tc:${mid}:${T.tk}`, null); if (T.alt) s(`tc:${mid}:${T.alt}`, null)}};

  /* ---------- (b) práctica libre ---------- */
  const pracStart = (mid, fallos = false) => {let qs = fallos ? cu.poolOf(mid).filter(x => g('wrong:' + x.qid)) : cu.practicaOf(mid); return QS['prac:' + mid] = {qids: rshuffle(qs, rnd).slice(0, 8).map(x => x.qid), ans: {}, fallos}};

  /* ---------- (c) test de diagnóstico ---------- */
  const diagSession = mid => {const ids = cu.temasOf(mid) && ctx.IDX[mid] && ctx.IDX[mid].diag; if (!ids) return null; return QS['diag:' + mid] || (QS['diag:' + mid] = {qids: ids.slice(), ans: {}})};

  /* respuesta a una pregunta de corrección inmediata. key: «chk:m3:tema», «prac:m3», «rev:m3» o «diag:m3» */
  const answer = (key, qid, k) => {
    const S = QS[key]; if (!S || S.ans[qid] != null) return null; const q = qById(qid); if (!q) return null;
    S.ans[qid] = k; const right = k === q.a;
    if (!key.startsWith('diag:')) markWrong(qid, right);
    const [kind, mid, tk] = key.split(':'), all = answered(S) === S.qids.length;
    if (kind === 'chk' && all) {const T = cu.temasOf(mid).find(x => x.tk === tk); if (T) {s(`tc:${mid}:${T.tk}`, {d: TODAY(), ok: scoreOf(S), n: S.qids.length, read: 0}); s(`lec:${mid}:${T.tk}`, 1); ctx.act(`tc:${mid}:${T.tk}`)}}
    if (kind === 'prac' && all) ctx.act(`prac:${mid}:${TODAY()}`);
    if (kind === 'rev' && all) revFinish(mid);
    return {right, q, all, score: scoreOf(S), n: S.qids.length, text: `${right ? 'Correcto.' : 'No es esta. La correcta es: ' + strip(q.o[q.a]) + '.'} ${strip(q.e || '')}${all ? ` Has terminado: ${scoreOf(S)} de ${S.qids.length}.` : ''}`};
  };

  /* ---------- (d) examen final y «Ya lo domino»: 10 preguntas de todos los temas, distintas del último intento ---------- */
  const makeForm = mid => {
    const mi = mIdx(mid), all = cu.examPool(mi), vistas = new Set(cu.attempts(mid).flatMap(a => a.q || []));
    return elegir(all, vistas, Math.min(10, all.length), true);
  };
  const draftKey = mid => 'umachina-borrador-' + mid;
  const draft = mid => {const d = ctx.session.get(draftKey(mid)); return obj(d) ? d : {}};
  const setDraft = (mid, qid, k) => {const d = draft(mid); d[qid] = k; ctx.session.set(draftKey(mid), d); return d};
  const startTest = (mid, mode) => {if (g('cur:' + mid) || cu.lockUntil(mid) > ctx.nowMs()) return false; const q = makeForm(mid); if (!q.length) return false; s('cur:' + mid, {mode, q, s: ctx.nowMs()}); ctx.session.set(draftKey(mid), null); delete QS['warn:' + mid]; return true};
  /* devuelve 'warn' (faltan respuestas: la segunda vez se entrega igualmente), 'pass' o 'fail' */
  const submitTest = mid => {
    const cur = g('cur:' + mid); if (!cur) return null; const d = draft(mid), na = cur.q.filter(q => d[q] != null).length;
    if (na < cur.q.length && !QS['warn:' + mid]) {QS['warn:' + mid] = 1; return 'warn'}
    delete QS['warn:' + mid];
    const r = cur.q.map(q => Number.isInteger(d[q]) ? d[q] : -1); let ok = 0;
    cur.q.forEach((q, i) => {const x = qById(q), right = !!x && r[i] === x.a; if (right) ok++; markWrong(q, right)});
    const n = cur.q.length, pass = ok >= NEED(cur.mode, n), aid = ctx.nowMs().toString(36);
    s(`att:${mid}:${aid}`, {d: ctx.nowMs(), mode: cur.mode, ok, n, pass, q: cur.q, r}); s('cur:' + mid, null); ctx.session.set(draftKey(mid), null); ctx.act(`dom:${mid}:${aid}`);
    if (pass) {
      if (!g('pass:' + mid)) s('pass:' + mid, {d: TODAY(), via: cur.mode, ok, n});
      scheduleRev(mid);
      if (cur.mode === 'domino') {const mi = mIdx(mid); M[mi].items.forEach(it => {if (cu.RS().has(it.id) && !cu.isDone(it.id) && it.t !== 'project') s('known:' + it.id, 'dom')})}
    }
    return pass ? 'pass' : 'fail';
  };
  const warned = mid => !!QS['warn:' + mid];

  /* ---------- (e) cuestionario calificado del módulo: 5 preguntas de sus temas, 80 %, 8 h entre intentos ---------- */
  const mqDraftKey = (mid, md) => `umachina-borrador-${mid}-${md}`;
  const mqDraft = (mid, md) => {const d = ctx.session.get(mqDraftKey(mid, md)); return obj(d) ? d : {}};
  const setMqDraft = (mid, md, qid, k) => {const d = mqDraft(mid, md); d[qid] = k; ctx.session.set(mqDraftKey(mid, md), d); return d};
  const mqForm = (mi, md) => {const all = cu.quizPool(mi, md), s0 = cu.mqStatus(mi, md), vistas = new Set(s0.at.flatMap(a => a.q || [])); return elegir(all, vistas, Math.min(5, all.length), false)};
  const mqStart = (mi, md) => {const mid = M[mi].id, s0 = cu.mqStatus(mi, md); if (s0.cur || s0.lock > ctx.nowMs()) return false; const q = mqForm(mi, md); if (!q.length) return false; s(`mqc:${mid}:${md}`, {q, s: ctx.nowMs()}); ctx.session.set(mqDraftKey(mid, md), null); delete QS[`warn:mq:${mid}|${md}`]; if (!g('cstart:' + mid)) s('cstart:' + mid, TODAY()); return true};
  const mqSend = (mi, md) => {
    const mid = M[mi].id, cur = g(`mqc:${mid}:${md}`), wk = `warn:mq:${mid}|${md}`; if (!cur) return null; const d = mqDraft(mid, md), na = cur.q.filter(q => d[q] != null).length;
    if (na < cur.q.length && !QS[wk]) {QS[wk] = 1; return 'warn'} delete QS[wk];
    const r = cur.q.map(q => Number.isInteger(d[q]) ? d[q] : -1); let ok = 0;
    cur.q.forEach((q, i) => {const x = qById(q), right = !!x && r[i] === x.a; if (right) ok++; markWrong(q, right)});
    const n = cur.q.length, pass = ok >= MQNEED(n), aid = ctx.nowMs().toString(36);
    s(`mqa:${mid}:${md}:${aid}`, {d: ctx.nowMs(), ok, n, pass, q: cur.q, r}); s(`mqc:${mid}:${md}`, null); ctx.session.set(mqDraftKey(mid, md), null); ctx.act(`mq:${mid}:${md}:${aid}`);
    return pass ? 'pass' : 'fail';
  };
  const mqWarned = (mid, md) => !!QS[`warn:mq:${mid}|${md}`];

  /* ---------- (f) REPETIR: repaso de 3 preguntas (primero las falladas); con 2 aciertos el siguiente se aleja ---------- */
  const scheduleRev = mid => {if (!g('rev:' + mid)) s('rev:' + mid, {step: 0, base: TODAY(), next: addDays(TODAY(), REV[0]), last: ''})};
  const revStart = mid => {const pool = cu.practicaOf(mid), w = rshuffle(pool.filter(x => g('wrong:' + x.qid)), rnd), rest = rshuffle(pool.filter(x => !g('wrong:' + x.qid)), rnd); return QS['rev:' + mid] = {qids: w.concat(rest).slice(0, 3).map(x => x.qid), ans: {}}};
  const revFinish = mid => {
    const S = QS['rev:' + mid], r = g('rev:' + mid); if (!S || !r) return null; const ok = scoreOf(S), n = S.qids.length, t = TODAY(), pass = ok >= Math.ceil(n * 2 / 3);
    let step = r.step, next = addDays(t, 1);
    if (pass) {step = r.step + 1; if (step < 3) {const base = r.base || t; next = addDays(base, REV[step]); if (next <= t) next = addDays(t, REV[step] - REV[step - 1])} else next = r.next}
    s('rev:' + mid, {step, base: r.base || t, next, last: t}); ctx.act(`rev:${mid}:${t}`); return S.result = {ok, n, pass, step};
  };
  const revClose = mid => {const S = QS['rev:' + mid]; if (S) S.shown = true; delete QS['rev:' + mid]};

  /* temas que repasar tras un intento: [{mid, T, mi}] sin repetir */
  const repasar = (q0, r0) => {const fails = q0.filter((qid, i) => {const x = qById(qid); return x && r0[i] !== x.a}); return {fails, temas: [...new Map(fails.map(cu.temaOfQid).filter(Boolean).map(x => [x.T.tk, x])).values()]}};
  /* corrección pregunta a pregunta de un intento */
  const correccion = (q0, r0) => q0.map((qid, i) => {const q = qById(qid); if (!q) return null; const r = r0[i]; return {qid, q, r, ok: r === q.a, answer: r >= 0 && q.o[r] != null ? q.o[r] : null, right: q.o[q.a]}}).filter(Boolean);

  /* al reiniciar una vista se olvidan las sesiones de examen (no las de práctica, repaso, comprobación ni diagnóstico) */
  const resetTransient = () => {for (const k in QS) if (!/^(prac|rev|chk|diag):/.test(k)) delete QS[k]};
  const clearAll = () => {for (const k in QS) delete QS[k]; M.forEach(m => ctx.session.set(draftKey(m.id), null))};

  return {QS, qById, optOrder, answered, scoreOf, markWrong, wrongOf, chkQids, chkSession, chkMore, markRead, pracStart, diagSession, answer,
    elegir, makeForm, draft, setDraft, startTest, submitTest, warned, mqForm, mqDraft, setMqDraft, mqStart, mqSend, mqWarned,
    scheduleRev, revStart, revFinish, revClose, repasar, correccion, resetTransient, clearAll, session: k => QS[k], list};
}
