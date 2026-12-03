/* Utilidades de las partes del reproductor que se cargan aparte (barra, índice, cuestionarios…): enunciados con código,
   enlaces a lecturas y textos de tiempo («dentro de 7 h 40 min»). Solo API pública del store; sin estado propio.
   Los iconos y la posición del elemento llegan por el contexto «reproductor» (ver nucleo.js). */
import {cu} from '../../lib/store.svelte.js';
import {parseD} from '../../lib/fechas.js';
import {strip} from '../../lib/util.js';

/* Enunciados: la v5 escribe el código de varias líneas como <code>…</code><br><code>…</code>. Lo convierte en un
   bloque <pre><code> (hallazgo visual-05 #16). El resto del HTML no cambia. */
export const enunciado = html => String(html || '').replace(/(?:<br>\s*)?((?:<code>[^<]*<\/code>(?:<br>\s*|$)){2,})/g, (m, run) => {
  const lines = run.replace(/<br>\s*$/, '').split(/<br>\s*/).map(l => l.replace(/^<code>|<\/code>$/g, ''));
  return `<pre class="q-code"><code>${lines.join('\n')}</code></pre>`;
});

/* enlace a la lectura de un tema ({mi, T}) */
export const lecturaDe = x => {const e = cu.structOf(x.mi).els.find(y => y.type === 'lectura' && y.T.tk === x.T.tk); return e ? {href: cu.elLink(x.mi, e), title: e.title} : {href: `#modulo-${x.mi + 1}`, title: strip(x.T.t.t)}};

/* fechas y esperas */
export const diaCorto = s => parseD(s).toLocaleDateString('es-ES', {day: 'numeric', month: 'short'}).replace('.', '');
export const cuando = t => new Date(t).toLocaleString('es-ES', {weekday: 'long', day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit'});
export const falta = ms => {
  const min = Math.max(1, Math.ceil(ms / 6e4)), h = Math.floor(min / 60), m = min % 60;
  if (h >= 24) {const d = Math.floor(h / 24), hh = h % 24; return `${d} ${d === 1 ? 'día' : 'días'}${hh ? ` y ${hh} h` : ''}`}
  return h ? `${h} h${m ? ` ${m} min` : ''}` : `${m} min`;
};

