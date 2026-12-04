/* Ayudas del área «curso» (Programa y página del curso). Solo leen la API pública del store: no recalculan horas ni notas. */
import {datos, cu} from '../../lib/store.svelte.js';
import {NB, pl} from '../../lib/util.js';
import {parseD} from '../../lib/fechas.js';

/** Fecha corta legible: «17 ene» (con el año si no es el actual). */
export const fechaCorta = (iso, conAnio = false) => {
  if (!iso) return '';
  const d = parseD(iso), y = new Date().getFullYear();
  return d.toLocaleDateString('es-ES', {day: 'numeric', month: 'short', ...(conAnio || d.getFullYear() !== y ? {year: 'numeric'} : {})}).replace('.', '');
};
/** Mes y año corto de una fecha: «abr 2027». */
export const mesAnio = d => d.toLocaleDateString('es-ES', {month: 'short', year: 'numeric'}).replace('.', '');

/** Horas redondeadas con espacio fino: «119 h». */
export const hS = h => `${Math.round(h).toLocaleString('es-ES')}${NB}h`;

/** Número de módulos de un curso (sin la evaluación final). */
export const nMods = mi => cu.structOf(mi).mods.filter(x => !x.final).length;

/** Estado de un curso para tarjetas y cabecera: clave, texto y acción única.
    activo: el curso de «Continuar» (lleva el único botón principal de la lista). */
export const estadoCurso = (mi, activo = false) => {
  const c = cu.courseStat(mi), n = mi + 1;
  if (!c.inR) return {key: 'out', c, texto: 'Fuera de tu ruta · optativo', accion: 'Ver el curso', href: `#modulo-${n}`, variant: 'tertiary'};
  if (c.sup) return {key: 'done', c, texto: 'Completado', accion: 'Ver el curso', href: `#modulo-${n}`, variant: 'tertiary'};
  if (c.started) return {key: 'started', c, texto: `En curso, ${c.pct}${NB}%`, accion: 'Reanudar', href: cu.resumeOf(mi), variant: activo ? 'primary' : 'tertiary'};
  return {key: 'new', c, texto: 'Sin empezar', accion: activo ? `Empezar el curso ${n}` : 'Ver el curso', href: activo ? cu.resumeOf(mi) : `#modulo-${n}`, variant: activo ? 'primary' : 'tertiary'};
};

/** «2 de 7 calificados aprobados» */
export const calificadosTxt = c => {const ok = c.graded.filter(x => x.pass).length; return `${ok} de ${c.graded.length} ${pl(c.graded.length, 'calificado aprobado', 'calificados aprobados')}`};

/* iconos de los elementos (trazos de 24 × 24, los de la v5) */
export const IC = {
  lectura: 'M6 3h9l4 4v14H6zM14 3v5h5M9 13h7M9 17h5', practica: 'M4 6h2M4 12h2M4 18h2M9 6h11M9 12h11M9 18h11', lab: 'M9 3h6M10 3v6l-5 9a2 2 0 0 0 2 3h10a2 2 0 0 0 2-3l-5-9V3', cuaderno: 'M5 3h12a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5zM9 3v18M12 8l3 2.5-3 2.5M13 16h3',
  video: 'M8 5v14l11-7z', externo: 'M3 5h18v11H3zM8 20h8M12 16v4', libro: 'M4 4h6a3 3 0 0 1 3 3v13a2 2 0 0 0-2-2H4zM20 4h-5a2 2 0 0 0-2 2', quiz: 'M9 3h6v3H9zM7 5H5v16h14V5h-2M9 13l2 2 4-4',
  examen: 'M8 4h8v5a4 4 0 0 1-8 0zM12 13v4M8 21h8M8 6H5a3 3 0 0 0 3 4M16 6h3a3 3 0 0 1-3 4', proyecto: 'M3 6h6l2 2h10v11H3z'
};
export const icoKey = e => e.type === 'recurso' ? (e.it.t === 'video' ? 'video' : e.it.t === 'course' ? 'externo' : 'libro') : e.type;

/** ¿Recurso de Coursera? */
export const esCoursera = it => !!(it.url && it.url.includes('coursera.org'));
export const host = url => {try {return new URL(url).hostname.replace(/^www\./, '')} catch (e) {return ''}};

/** Datos de la ruta para las tarjetas: horas (una sola fuente), de pago, cursos. */
export const datosRuta = r => {
  const d = cu.horasDesglose(r), h = d.total, pago = d.pago;
  return {h, pago, propias: d.propias, gratis: d.gratis, pct: h ? Math.round(100 * pago / h) : 0, cursos: cu.routeModsOf(r), semanas: Math.ceil(h / cu.pace())};
};
/** Coste aparte de una ruta: «171–710 €» o «0 €». */
export const eurosRuta = r => {const c = r.costeEuros; return !c || !c.max ? `0${NB}€` : c.min === c.max ? `${c.min}${NB}€` : `${c.min}–${c.max}${NB}€`};
