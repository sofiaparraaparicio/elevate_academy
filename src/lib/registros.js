/* Modelo de datos guardados: registros [valor, marca de tiempo, dispositivo], igual que la v5.
   Cada dato es un registro independiente. Al fusionar dos copias gana, campo a campo, el registro con la marca
   más reciente; en empate, el id de dispositivo y después el valor (resultado determinista).
   Borrar es escribir null (lápida): el borrado viaja a los demás dispositivos.
   «e» es una época: los registros anteriores a ella se descartan (Borrar mi avance / Borrar todos mis datos). */
import {J, obj} from './util.js';

export const cmpReg = (a, b) => a[1] - b[1] || (a[2] < b[2] ? -1 : a[2] > b[2] ? 1 : 0) || (J(a[0]) < J(b[0]) ? -1 : J(a[0]) > J(b[0]) ? 1 : 0);

/* limpia un registro con la lista de validadores [regex, fn(valor, match) → valor | undefined]; null si no vale */
export const cleanReg = (vps, k, reg) => {
  if (!Array.isArray(reg) || reg.length < 2 || !Number.isFinite(reg[1]) || reg[1] <= 0) return null;
  const d = typeof reg[2] === 'string' ? reg[2].slice(0, 16) : '';
  for (const [re, fn] of vps) {
    const m = re.exec(k); if (!m) continue;
    if (reg[0] === null) return [null, reg[1], d];
    const v = fn(reg[0], m);
    return v === undefined ? null : [v, reg[1], d];
  }
  return null;
};

/* almacén en memoria: R (registros), E (época), CL (última copia confirmada en la nube) y estado de subida */
export const mkStore = (lsKey, vps, path, oldPath) => ({lsKey, vps, path, oldPath, R: {}, E: 0, CL: null, ref: null, ready: false, writing: false, again: false, timer: 0, retry: 0, err: false, okAt: 0, dirty: false});

/* documento {schema:2, e, r} → documento limpio o null (otro esquema) */
export const cleanDoc = (S, d) => {
  if (!obj(d) || d.schema !== 2) return null;
  const out = {e: Number.isFinite(d.e) && d.e > 0 ? d.e : 0, r: {}}, r = obj(d.r) ? d.r : {};
  for (const k of Object.keys(r).slice(0, 30000)) {const c = cleanReg(S.vps, k, r[k]); if (c) out.r[k] = c}
  return out;
};

/* fusiona un documento limpio en el almacén; devuelve true si algo ha cambiado */
export const absorb = (S, doc) => {
  let ch = false;
  if (doc.e > S.E) {S.E = doc.e; for (const k in S.R) if (S.R[k][1] < S.E) {delete S.R[k]; ch = true}}
  for (const k in doc.r) {const x = doc.r[k]; if (x[1] < S.E) continue; const y = S.R[k]; if (!y || cmpReg(x, y) > 0) {S.R[k] = x; ch = true}}
  return ch;
};

export const pack = S => ({schema: 2, e: S.E, r: S.R});
export const gv = (S, k) => {const r = S.R[k]; return r && r[0] != null ? r[0] : undefined};
/* escribe un valor (undefined o null = borrar); devuelve false si no cambia nada */
export const sv = (S, k, v, t, dev) => {const c = S.R[k], nv = v === undefined ? null : v; if (c ? J(c[0]) === J(nv) : nv === null) return false; S.R[k] = [nv, t, dev]; S.dirty = true; return true};
export const keysWith = (S, pre) => Object.keys(S.R).filter(k => k.startsWith(pre) && S.R[k][0] != null);
/* cambios que la nube aún no tiene */
export const pending = S => {if (!S.CL) return Object.keys(S.R).length; let n = 0; for (const k in S.R) {const c = S.CL.r[k]; if (!c || cmpReg(S.R[k], c) !== 0) n++} if (S.E > S.CL.e) n++; return n};

/* reloj monotónico: dos escrituras seguidas nunca comparten marca */
export const makeStamp = (nowMs = () => Date.now()) => {let last = 0; const f = () => (last = Math.max(nowMs(), last + 1)); f.last = () => last; return f};

/* importar es restaurar: la época del archivo no se aplica, y lo que es anterior a un borrado local entra como
   escritura nueva si no hay ya un valor para ese dato; si lo hay, gana el más reciente */
export const mergeImport = (S, d, stamp, dev) => {
  if (!d) return 0; let c = 0;
  for (const k in d.r) {
    const x = d.r[k], y = S.R[k];
    if (x[0] === null && !y) continue;
    if (x[1] < S.E) {if (!y && x[0] !== null) {S.R[k] = [x[0], stamp(), dev]; c++}}
    else if (!y || cmpReg(x, y) > 0) {S.R[k] = x; c++}
  }
  if (c) S.dirty = true;
  return c;
};
