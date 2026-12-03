/* Fechas: se calculan en cada uso, nunca se congelan al cargar. El reloj se puede sustituir en las pruebas. */
let clock = () => new Date();
export const setClock = fn => {clock = fn || (() => new Date())};
export const now = () => clock();

export const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
export const TODAY = () => iso(now());
export const parseD = s => {const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d)};
export const addDays = (s, n) => {const d = parseD(s); d.setDate(d.getDate() + n); return iso(d)};
export const isDate = s => typeof s === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(s);

export const longDate = d => d.toLocaleDateString('es-ES', {day: 'numeric', month: 'long', year: 'numeric'});
export const monthYear = d => d.toLocaleDateString('es-ES', {month: 'long', year: 'numeric'});
export const shortD = s => parseD(s).toLocaleDateString('es-ES');
export const dateTime = t => new Date(t).toLocaleString('es-ES', {day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit'});
export const hhmm = t => new Date(t).toLocaleTimeString('es-ES', {hour: '2-digit', minute: '2-digit'});

/* semana ISO 8601: «2026-W49». La semana 1 es la que contiene el primer jueves del año. */
export const WKRE = /^\d{4}-W\d{2}$/;
export const weekKey = d => {const t = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate())); const day = t.getUTCDay() || 7; t.setUTCDate(t.getUTCDate() + 4 - day); const y = t.getUTCFullYear(); const w = Math.ceil(((t - Date.UTC(y, 0, 1)) / 864e5 + 1) / 7); return `${y}-W${String(w).padStart(2, '0')}`};
export const WK = () => weekKey(now());
/* lunes de una semana ISO (hora local) */
export const wkMonday = k => {const y = +k.slice(0, 4), w = +k.slice(6); const d = new Date(y, 0, 4); d.setDate(d.getDate() - ((d.getDay() || 7) - 1) + (w - 1) * 7); return d};
export const wkAdd = (k, n) => {const d = wkMonday(k); d.setDate(d.getDate() + 7 * n + 3); return weekKey(d)};
