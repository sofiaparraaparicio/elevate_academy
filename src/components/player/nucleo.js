/* Ayudas del reproductor que van en el fragmento de la vista (Player, Lectura, cierres): iconos, vecinos, posición y
   títulos. Las partes que se cargan aparte (barra, índice, cuestionarios…) NO importan este módulo: lo reciben por el
   contexto «reproductor» que pone Player. Si lo importaran, Rollup metería este módulo en el fragmento de Player y lo
   exportaría a los demás; entonces Player dejaría de ser la «fachada» de su fragmento y la precarga de index.html
   (scripts/precarga-vista.js) no lo encontraría. Las ayudas de las partes aparte están en util.js. */
import {cu, datos} from '../../lib/store.svelte.js';

/* trazos de 24 × 24 (los mismos dibujos que la v5) */
export const IC = {
  lectura: 'M6 3h9l4 4v14H6zM14 3v5h5M9 13h7M9 17h5',
  practica: 'M4 6h2M4 12h2M4 18h2M9 6h11M9 12h11M9 18h11',
  lab: 'M9 3h6M10 3v6l-5 9a2 2 0 0 0 2 3h10a2 2 0 0 0 2-3l-5-9V3',
  cuaderno: 'M5 3h12a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5zM9 3v18M12 8l3 2.5-3 2.5M13 16h3',
  video: 'M8 5v14l11-7z',
  externo: 'M3 5h18v11H3zM8 20h8M12 16v4',
  libro: 'M4 4h6a3 3 0 0 1 3 3v13a2 2 0 0 0-2-2H4zM20 4h-5a2 2 0 0 0-2 2',
  quiz: 'M9 3h6v3H9zM7 5H5v16h14V5h-2M9 13l2 2 4-4',
  examen: 'M8 4h8v5a4 4 0 0 1-8 0zM12 13v4M8 21h8M8 6H5a3 3 0 0 0 3 4M16 6h3a3 3 0 0 1-3 4',
  proyecto: 'M3 6h6l2 2h10v11H3z',
  /* controles */
  prev: 'M15 5l-7 7 7 7',
  next: 'M9 5l7 7-7 7',
  check: 'M5 12.5l4.5 4.5L19 7.5',
  cross: 'M7 7l10 10M17 7L7 17',
  menu: 'M4 7h16M4 12h16M4 17h10',
  ext: 'M14 4h6v6M20 4l-9 9M18 14v6H4V6h6',
  reloj: 'M12 7v5l3 2M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z'
};
export const icoKey = e => e.type === 'recurso' ? (e.it.t === 'video' ? 'video' : e.it.t === 'course' ? 'externo' : 'libro') : e.type;

/* elemento anterior y siguiente dentro del curso */
export const vecinos = (mi, e) => {const els = cu.structOf(mi).els, k = els.indexOf(e); return {k, n: els.length, prev: els[k - 1] || null, next: els[k + 1] || null}};
/* posición dentro del módulo: «3 de 8» */
export const posEnModulo = (mi, e) => {const md = cu.modOf(mi, e.mod); if (!md) return null; return {md, j: cu.structOf(mi).mods.indexOf(md), k: md.els.indexOf(e) + 1, n: md.els.length}};
export const modNombre = (mi, md) => md.final ? 'Evaluación final' : `Módulo ${cu.structOf(mi).mods.indexOf(md) + 1}`;

/* títulos del elemento: el h1 es corto; el contexto va en el antetítulo */
export const titulo = (mi, e) => {
  switch (e.type) {
    case 'practica': return 'Cuestionario de práctica';
    case 'quiz': return 'Cuestionario calificado';
    case 'examen': return `Examen final del curso ${mi + 1}`;
    case 'lab': return datos.LABINFO[e.lab] ? datos.LABINFO[e.lab][0] : e.title;
    default: return e.title;
  }
};
