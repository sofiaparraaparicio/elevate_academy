/* Validadores de cada clave guardada. Un registro cuya clave o valor no encaja se descarta al leerlo
   (de localStorage, de la nube o de un archivo importado). Mismas reglas que la v5 más las claves nuevas de la v6:
   labc:<curso>:<lab>   laboratorio hecho dentro de ese curso (la marca de laboratorio cuenta por curso)
   lastc:<curso>        último elemento visitado de ese curso («módulo/elemento»), para «Reanudar»
   cel:<id>             momento de cierre ya mostrado (marca de tiempo), para no repetirlo
   Claves nuevas de la v7:
   gratis               «Solo recursos gratuitos» (1/0)
   nbc:<curso>:<módulo> cuaderno del módulo hecho
   rubn:<curso>:<j>     autoevaluación con la rúbrica sin código (rubrica.negocio)
   pjok:<curso>         proyecto aprobado con la rúbrica de la v6 (la v7 añadió criterios)
   entok:<curso>        entrega del proyecto aprobada en la revisión entre estudiantes (servidor)
   alfa                 datos del registro de alfabetización en IA (rol, herramientas, normas, fechas) */
import {has, obj} from './util.js';
import {isDate} from './fechas.js';

export const LV = {
  completo: {n: 'Completo', f: 1, acts: 6, l: 'C', d: 'Semana con tiempo y energía: curso, apuntes, práctica y proyecto.'},
  medio: {n: 'Medio', f: .6, acts: 3, l: 'M', d: 'Semana normal: curso y apuntes, y un poco de proyecto.'},
  minimo: {n: 'Mínimo', f: .2, acts: 1, l: 'm', d: 'Semana difícil: un tema con su comprobación o un vídeo. Mantiene tu constancia, sin culpa.'}
};

const int = (v, a, b) => Number.isInteger(v) && v >= a && v <= b ? v : undefined;
const str = (v, n) => typeof v === 'string' ? v.slice(0, n) : undefined;
const QIDRE = /^m\d{1,2}:[qbd]\d{1,3}$/;
const qidList = v => Array.isArray(v) && v.length <= 20 && v.every(x => typeof x === 'string' && QIDRE.test(x)) ? v.slice() : undefined;
const resp = v => Array.isArray(v) && v.length <= 20 && v.every(x => int(x, -1, 9) !== undefined) ? v.slice() : [];

/* datos: {M, ROUTES, LABINFO}; devuelve {VP, VN} (progreso y notas) */
export function crearValidadores({M, ROUTES, LABINFO}) {
  const BYID = new Set(M.flatMap(m => m.items.map(i => i.id))), MIDS = new Set(M.map(m => m.id));
  const VP = [
    [/^done:(.+)$/, (v, m) => BYID.has(m[1]) && v === 1 ? 1 : undefined],
    [/^known:(.+)$/, (v, m) => BYID.has(m[1]) && (v === 1 || v === 'dom') ? v : undefined],
    [/^part:(.+):(\d{1,2})$/, (v, m) => BYID.has(m[1]) && v === 1 ? 1 : undefined],
    [/^pace$/, v => int(v, 2, 25)],
    [/^route$/, v => ROUTES.some(r => r.id === v) ? v : undefined],
    [/^name$/, v => str(v, 80)],
    [/^share$/, v => obj(v) && typeof v.on === 'boolean' && typeof v.uid === 'string' ? {on: v.on, uid: v.uid.slice(0, 128)} : undefined],
    [/^start$/, v => isDate(v) ? v : undefined],
    [/^last$/, v => typeof v === 'string' && /^modulo-\d{1,2}(\/[\w-]{1,80}){1,2}$/.test(v) ? v : undefined],
    [/^lastc:(m\d{1,2})$/, (v, m) => MIDS.has(m[1]) && typeof v === 'string' && /^[\w-]{1,80}\/[\w-]{1,80}$/.test(v) ? v : undefined],
    [/^lec:(m\d{1,2}):[\w-]{1,60}$/, (v, m) => MIDS.has(m[1]) && v === 1 ? 1 : undefined],
    [/^mqa:(m\d{1,2}):[\w-]{1,40}:\w{1,20}$/, (v, m) => MIDS.has(m[1]) && obj(v) && Number.isFinite(v.d) && v.d >= 0 ? {d: v.d, ok: int(v.ok, 0, 20) ?? 0, n: int(v.n, 1, 20) ?? 1, pass: !!v.pass, q: qidList(v.q) || [], r: resp(v.r)} : undefined],
    [/^mqc:(m\d{1,2}):[\w-]{1,40}$/, (v, m) => MIDS.has(m[1]) && obj(v) && qidList(v.q) && Number.isFinite(v.s) ? {q: v.q.slice(), s: v.s} : undefined],
    [/^cstart:(m\d{1,2})$/, (v, m) => MIDS.has(m[1]) && isDate(v) ? v : undefined],
    [/^cdl:(m\d{1,2})$/, (v, m) => MIDS.has(m[1]) && obj(v) && isDate(v.from) && int(v.k, 0, 20) !== undefined ? {from: v.from, k: v.k} : undefined],
    [/^v5ok:(m\d{1,2})$/, (v, m) => MIDS.has(m[1]) && v === 1 ? 1 : undefined],
    [/^lab:(\w+)$/, (v, m) => has(LABINFO, m[1]) && v === 1 ? 1 : undefined],
    [/^labc:(m\d{1,2}):(\w+)$/, (v, m) => MIDS.has(m[1]) && has(LABINFO, m[2]) && v === 1 ? 1 : undefined],
    [/^tc:(m\d{1,2}):[\w-]{1,60}$/, (v, m) => MIDS.has(m[1]) && obj(v) && (v.d === '' || isDate(v.d)) ? {d: v.d, ok: int(v.ok, 0, 9) ?? 0, n: int(v.n, 0, 9) ?? 0, read: v.read ? 1 : 0} : undefined],
    [/^pass:(m\d{1,2})$/, (v, m) => MIDS.has(m[1]) && obj(v) && isDate(v.d) && ['dom', 'domino', 'legacy'].includes(v.via) ? {d: v.d, via: v.via, ok: int(v.ok, 0, 20) ?? 0, n: int(v.n, 0, 20) ?? 0} : undefined],
    [/^att:(m\d{1,2}):\w{1,20}$/, (v, m) => MIDS.has(m[1]) && obj(v) && Number.isFinite(v.d) && v.d >= 0 && ['dom', 'domino', 'legacy'].includes(v.mode) ? {d: v.d, mode: v.mode, ok: int(v.ok, 0, 20) ?? 0, n: int(v.n, 0, 20) ?? 0, pass: !!v.pass, q: qidList(v.q) || [], r: resp(v.r)} : undefined],
    [/^cur:(m\d{1,2})$/, (v, m) => MIDS.has(m[1]) && obj(v) && ['dom', 'domino'].includes(v.mode) && qidList(v.q) && Number.isFinite(v.s) ? {mode: v.mode, q: v.q.slice(), s: v.s} : undefined],
    [/^rev:(m\d{1,2})$/, (v, m) => MIDS.has(m[1]) && obj(v) && int(v.step, 0, 3) !== undefined && isDate(v.next) ? {step: v.step, next: v.next, base: isDate(v.base) ? v.base : '', last: isDate(v.last) ? v.last : ''} : undefined],
    [/^wrong:m\d{1,2}:[qbd]\d{1,3}$/, v => isDate(v) ? v : undefined],
    [/^wk:(\d{4}-W\d{2}):lv$/, v => has(LV, v) ? v : undefined],
    [/^wk:(\d{4}-W\d{2}):h$/, v => typeof v === 'number' && v >= 0 && v <= 100 ? Math.round(v * 2) / 2 : undefined],
    [/^wk:(\d{4}-W\d{2}):ok$/, v => v === 1 ? 1 : undefined],
    [/^wk:(\d{4}-W\d{2}):la$/, v => int(v, 0, 999)],
    [/^wk:(\d{4}-W\d{2}):cl$/, v => obj(v) ? {obj: ['si', 'parte', 'no'].includes(v.obj) ? v.obj : '', hice: str(v.hice, 300) || '', costo: str(v.costo, 300) || '', ajusto: str(v.ajusto, 300) || ''} : undefined],
    [/^act:(\d{4}-W\d{2}):[\w:.-]{1,80}$/, v => v === 1 ? 1 : undefined],
    [/^plan:(\d{4}-W\d{2})$/, v => obj(v) && int(v.m, 0, M.length - 1) !== undefined ? {m: v.m, goal: str(v.goal, 200) || ''} : undefined],
    [/^rub:(m\d{1,2}):\d$/, (v, m) => MIDS.has(m[1]) ? int(v, 0, 2) : undefined],
    /* v7 */
    [/^rubn:(m\d{1,2}):\d$/, (v, m) => MIDS.has(m[1]) ? int(v, 0, 2) : undefined],
    [/^gratis$/, v => v === 1 || v === 0 ? v : undefined],
    [/^nbc:(m\d{1,2}):[\w-]{1,40}$/, (v, m) => MIDS.has(m[1]) && v === 1 ? 1 : undefined],
    [/^(pjok|entok):(m\d{1,2})$/, (v, m) => MIDS.has(m[2]) && v === 1 ? 1 : undefined],
    [/^alfa$/, v => obj(v) ? {rol: str(v.rol, 30) || '', herramientas: str(v.herramientas, 300) || '', normas: str(v.normas, 200) || '', inicio: isDate(v.inicio) ? v.inicio : '', revision: isDate(v.revision) ? v.revision : ''} : undefined],
    [/^rubu:(m\d{1,2})$/, (v, m) => MIDS.has(m[1]) && typeof v === 'string' && /^https?:\/\/\S{3,300}$/.test(v) ? v : undefined],
    [/^cel:[\w:.-]{1,80}$/, v => Number.isFinite(v) && v > 0 ? v : undefined],
    [/^mig:\w{1,20}$/, v => v === 1 ? 1 : undefined]];
  const VN = [
    [/^n:(m\d{1,2})$/, (v, m) => MIDS.has(m[1]) ? str(v, 20000) : undefined],
    [/^mig:\w{1,20}$/, v => v === 1 ? 1 : undefined]];
  return {VP, VN};
}
