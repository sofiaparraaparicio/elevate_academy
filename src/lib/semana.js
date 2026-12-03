/* «Tu semana»: niveles, pasos, horas, cierre, constancia (racha con comodín) y repasos espaciados.
   Arreglo de la fase 1: la cinta de constancia empieza en tu primera semana (ribbon()). */
import {has, list} from './util.js';
import {WK, wkAdd, TODAY, addDays, now, WKRE} from './fechas.js';
import {LV} from './validar.js';

export const REV = [2, 7, 30];
/* reparto entero (en medias horas) de un objetivo de horas entre las filas de la semana tipo */
export const alloc = (target, rows) => {const u = Math.round(target * 2), sw = rows.reduce((a, r) => a + r[2], 0) || 1, raw = rows.map(r => u * r[2] / sw), base = raw.map(Math.floor); let left = u - base.reduce((a, b) => a + b, 0); raw.map((v, i) => [v - base[i], i]).sort((a, b) => b[0] - a[0]).forEach(([, i]) => {if (left > 0) {base[i]++; left--}}); return rows.map((r, i) => [r[0], r[1], base[i] / 2]).filter(r => r[2] > 0)};

/* ctx: {D, g, keysWith, P (almacén de progreso), cu (crearCurso)} */
export function crearSemana(ctx) {
  const {D} = ctx, g = k => ctx.g(k), cu = ctx.cu;
  const lvTarget = lv => lv === 'completo' ? cu.pace() : Math.max(1, Math.round(cu.pace() * LV[lv].f * 2) / 2);
  /* nivel de una semana: el elegido o, si no, el de la última semana anterior con nivel; por defecto «medio» */
  const wkLv = k => {
    const v = g(`wk:${k}:lv`); if (has(LV, v)) return v; let best = null;
    for (const key in ctx.P.R) {const m = /^wk:(\d{4}-W\d{2}):lv$/.exec(key); if (m && m[1] < k && (!best || m[1] > best) && has(LV, g(key))) best = m[1]}
    return best ? g(`wk:${best}:lv`) : 'medio';
  };
  const wkSteps = k => ctx.keysWith(`act:${k}:`).length;
  const wkHours = k => +g(`wk:${k}:h`) || 0;
  const wkCl = k => g(`wk:${k}:cl`) || {obj: '', hice: '', costo: '', ajusto: ''};
  const wDone = k => {const lv = wkLv(k), t = LV[lv].acts; return wkCl(k).obj === 'si' || !!g(`wk:${k}:ok`) || wkSteps(k) >= t || (g(`wk:${k}:la`) || 0) >= t || wkHours(k) >= lvTarget(lv)};
  /* primera semana con actividad (o la actual, si aún no hay ninguna) */
  const firstWeek = () => {let first = null; for (const key in ctx.P.R) {const m = /^(?:wk|act|plan):(\d{4}-W\d{2})/.exec(key); if (m && ctx.P.R[key][0] != null && (!first || m[1] < first)) first = m[1]} const cur = WK(); return !first || first > cur ? cur : first};
  /* constancia sin culpa: semanas cumplidas en total y una racha que tolera una semana fallida (comodín, se recarga con 4 cumplidas) */
  const weekStats = () => {
    const cur = WK(), res = {total: 0, streak: 0, joker: true, weeks: {}, first: null};
    let any = false; for (const key in ctx.P.R) if (/^(?:wk|act|plan):\d{4}-W\d{2}/.test(key) && ctx.P.R[key][0] != null) {any = true; break}
    if (!any) return res;
    let k = firstWeek(), since = 0, guard = 0; res.first = k;
    while (k <= cur && guard++ < 800) {
      if (wDone(k)) {res.total++; res.streak++; since++; if (!res.joker && since >= 4) res.joker = true; res.weeks[k] = 'ok'}
      else if (k !== cur) {if (res.streak > 0 && res.joker) {res.joker = false; since = 0; res.weeks[k] = 'joker'} else {res.streak = 0; res.joker = true; since = 0; res.weeks[k] = 'miss'}}
      k = wkAdd(k, 1);
    }
    return res;
  };
  /* CINTA DE CONSTANCIA: de tu primera semana a la actual (como mucho `n`); nunca semanas anteriores a empezar */
  const ribbon = (n = 12) => {
    const ws = weekStats(), cur = WK(), first = ws.first || cur, out = [];
    let k = cur;
    for (let i = 0; i < n && k >= first; i++) {
      const st = ws.weeks[k], lv = wkLv(k), done = k === cur ? wDone(k) : st === 'ok';
      out.unshift({key: k, num: +k.slice(6), now: k === cur, state: done ? 'ok' : st === 'joker' ? 'joker' : k === cur ? 'current' : 'miss', lv: done ? lv : null, letter: done ? LV[lv].l : st === 'joker' ? '·' : ''});
      k = wkAdd(k, -1);
    }
    return out;
  };
  const planOf = k => g('plan:' + k) || {m: Math.max(0, cu.curIdx()), goal: ''};
  /* repasos a 2, 7 y 30 días de aprobar el examen final */
  const dueReviews = () => D.M.filter(m => {const r = g('rev:' + m.id); return r && r.step < 3 && r.next <= TODAY() && r.last !== TODAY() && cu.poolOf(m.id).length});
  const doneToday = () => D.M.filter(m => {const r = g('rev:' + m.id); return r && r.last === TODAY()});
  /* reparto de horas de la semana tipo y calendario */
  const resShare = () => {const rows = list((D.WEEK || {}).completo); const tot = rows.reduce((a, r) => a + (+r[2] || 0), 0), res = rows.filter(r => /curso|proyecto/i.test(r[1])).reduce((a, r) => a + (+r[2] || 0), 0); return tot && res ? res / tot : .6};
  const weekRows = (lv = wkLv(WK())) => alloc(lvTarget(lv), list((D.WEEK || {})[lv]));
  /* calendario: lo que queda, curso a curso, a tu ritmo (en semanas desde hoy) */
  const calendar = () => {const p = cu.pace(); let t = 0; const rows = cu.routeMods().map(i => {const c = cu.courseStat(i), len = c.rem / p, r = {mi: i, start: t, len, ok: c.sup || c.rem < .05}; t += len; return r}); return {rows, weeks: Math.max(t, 1)}};
  /* fecha estimada de fin con tu ritmo */
  const eta = () => {const tt = cu.totals(); if (tt.rem < .05) return {done: true}; const wk = Math.ceil(tt.rem / cu.pace()), hi = Math.ceil(wk * 1.3), e = new Date(now()), e2 = new Date(now()); e.setDate(e.getDate() + wk * 7); e2.setDate(e2.getDate() + hi * 7); return {done: false, rem: tt.rem, weeks: wk, end: e, endSlow: e2}};
  return {LV, REV, lvTarget, wkLv, wkSteps, wkHours, wkCl, wDone, firstWeek, weekStats, ribbon, planOf, dueReviews, doneToday, resShare, weekRows, calendar, eta, WKRE, wkAdd, addDays};
}
