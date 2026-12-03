/* Utilidades de las vistas de referencia (Estado, Laboratorio, Glosario, Biblioteca, Accesibilidad). Solo API pública. */
import {norm, NB} from '../../lib/util.js';

export {norm, NB};

/* letra de índice del glosario: los términos que no empiezan por letra («.gitignore», «3D»…) van en «#» */
export const letra = t => {const c = norm(t).replace(/^[^a-z0-9ñ]+/, '').charAt(0).toUpperCase(); return /[A-ZÑ]/.test(c) ? c : '#'};

/* texto plano sin etiquetas ni entidades, para buscar */
export const plano = h => String(h).replace(/<[^>]*>/g, ' ').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/\s+/g, ' ').trim();

/* resalta en HTML seguro las apariciones de q (sin tildes ni mayúsculas) en un texto plano */
export const resalta = (texto, q) => {
  const esc = s => s.replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
  if (!q) return esc(texto);
  const n = norm(texto), k = norm(q);
  let o = '', i = 0, j;
  while (k && (j = n.indexOf(k, i)) >= 0) {o += esc(texto.slice(i, j)) + '<mark>' + esc(texto.slice(j, j + k.length)) + '</mark>'; i = j + k.length}
  return o + esc(texto.slice(i));
};

/* año decimal → texto («2026») */
export const anyo = y => String(Math.floor(y));

/* fecha «AAAA-MM-DD» → «2 de agosto de 2026» */
export const fechaLarga = s => {const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d).toLocaleDateString('es-ES', {day: 'numeric', month: 'long', year: 'numeric'})};
/* fecha «AAAA-MM-DD» → «ago. 2026» (abreviatura con punto, de tres letras) */
const MES = ['ene.', 'feb.', 'mar.', 'abr.', 'may.', 'jun.', 'jul.', 'ago.', 'sep.', 'oct.', 'nov.', 'dic.'];
export const mesCorto = s => {const [y, m] = s.split('-').map(Number); return `${MES[m - 1]}${NB}${y}`};
