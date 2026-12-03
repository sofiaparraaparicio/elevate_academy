/* Utilidades puras: texto, números, plurales y azar. Sin DOM ni estado. */
export const NB = ' ';
export const list = x => Array.isArray(x) ? x : [];
export const has = (o, k) => o != null && Object.prototype.hasOwnProperty.call(o, k);
export const obj = v => !!v && typeof v === 'object' && !Array.isArray(v);
export const pl = (n, a, b) => n === 1 ? a : b;
export const J = v => JSON.stringify(v);
export const esc = s => String(s).replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
export const strip = s => String(s).replace(/<[^>]+>/g, '');
export const domId = s => String(s).replace(/[^\w-]/g, '-');
export const norm = s => String(s).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
/* número en español: coma decimal; fmt(1.5, 1) → «1,5» */
export const fmt = (n, d = 2) => Number(n).toLocaleString('es-ES', {maximumFractionDigits: d, minimumFractionDigits: 0});
/* porcentaje de una fracción 0–1, o «–» si no hay dato */
export const pctS = x => x == null ? '–' : `${Math.round(100 * x)}${NB}%`;
/* duración legible: 45 min, 1,5 h */
export const dur = min => min >= 90 ? `${fmt(Math.round(min / 30) / 2, 1)}${NB}h` : `${Math.max(1, Math.round(min))}${NB}min`;
/* horas legibles: «unas 12 h» se escribe con horasS(12) */
export const horasS = h => `${fmt(Math.round(h), 0)}${NB}h`;

/* azar: barajado sin sesgo y permutación determinista a partir de una semilla de texto */
export const rshuffle = (a, rnd = Math.random) => {const b = a.slice(); for (let i = b.length - 1; i > 0; i--) {const j = Math.floor(rnd() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]} return b};
export const seedPerm = (s, n) => {let h = 0; for (const c of s) h = (h * 31 + c.charCodeAt(0)) >>> 0; const p = [...Array(n).keys()]; for (let i = n - 1; i > 0; i--) {h = (h * 1103515245 + 12345) >>> 0; const j = h % (i + 1); [p[i], p[j]] = [p[j], p[i]]} return p};

/* reparto de enteros que suma exactamente `total` (mayor resto): pesos 33,3 + 33,3 + 33,3 → 34 + 33 + 33 */
export const largestRemainder = (vals, total = 100) => {
  const sum = vals.reduce((a, b) => a + b, 0);
  if (!sum) return vals.map(() => 0);
  const raw = vals.map(v => v * total / sum), base = raw.map(Math.floor);
  let left = total - base.reduce((a, b) => a + b, 0);
  raw.map((v, i) => [v - base[i], i]).sort((a, b) => b[0] - a[0] || a[1] - b[1]).forEach(([, i]) => {if (left > 0) {base[i]++; left--}});
  return base;
};
