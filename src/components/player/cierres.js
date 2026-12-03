/* Momentos de cierre del reproductor (celebrar() del store; cada id se muestra una sola vez):
     mq:<curso>:<módulo>   cuestionario calificado aprobado
     examen:<curso>        examen final aprobado
     modulo:<curso>:<módulo>  módulo completado
     curso:<curso>         curso completado
   Si un mismo paso cierra varias cosas (aprobar el último cuestionario completa el módulo y el curso), se enseña solo la
   mayor y las demás se dan por mostradas. Voz de ELEVATE: sin exclamaciones y sin culpa. */
import {cu, datos, celebrar, A} from '../../lib/store.svelte.js';
import {strip, NB} from '../../lib/util.js';
/* (sin importar nucleo.js: este módulo se carga aparte y no debe compartir módulos con el fragmento de Player) */
const modNombre = (mi, md) => md.final ? 'Evaluación final' : `Módulo ${cu.structOf(mi).mods.indexOf(md) + 1}`;

const sigDe = (mi, e) => {const els = cu.structOf(mi).els, k = els.indexOf(e); const c = cu.courseStat(mi); return els.slice(k + 1).find(x => c.scope.includes(x) && !cu.eDone(mi, x)) || els[k + 1] || null};
const hrefSig = (mi, e) => {const n = sigDe(mi, e); return n ? cu.elLink(mi, n) : `#modulo-${mi + 1}/calificaciones`};

const curso = mi => {
  const m = datos.M[mi];
  const sig = mi + 1 < datos.M.length ? `#modulo-${mi + 2}` : '#expediente';
  return {id: 'curso:' + m.id, d: {titulo: `Curso ${mi + 1} completado`, cifra: `100${NB}%`, frase: `Has aprobado todo lo calificado de ${m.short}. Queda en tu expediente.`, href: sig, accion: 'Seguir'}};
};
const modulo = (mi, md, e) => {
  const m = datos.M[mi], n = md.els.length, ult = md.els[md.els.length - 1];
  return {id: `modulo:${m.id}:${md.id}`, d: {titulo: `${modNombre(mi, md)} completado`, cifra: `${n} de ${n}`, frase: `${strip(md.t)}: hecho. Un paso más en tu ruta.`, href: hrefSig(mi, e || ult), accion: 'Seguir'}};
};

/* tras un cambio de avance que completa un módulo o el curso (lo detecta el reproductor) */
export const cierreModulo = (mi, md, e) => {const x = modulo(mi, md, e); return celebrar(x.id, x.d)};
export const cierreCurso = mi => {const x = curso(mi); return celebrar(x.id, x.d)};

/* al aprobar un cuestionario calificado (tipo 'quiz') o el examen final ('examen') */
export const cierreAprobado = (mi, e, tipo, ok, n) => {
  const m = datos.M[mi], c = cu.courseStat(mi), md = cu.modOf(mi, e.mod);
  const propio = tipo === 'quiz'
    ? {id: `mq:${m.id}:${e.mod}`, d: {titulo: 'Cuestionario aprobado', cifra: `${ok} de ${n}`, frase: `${strip(md ? md.t : '')}: hecho. Lo que has repasado ya es tuyo.`, href: hrefSig(mi, e), accion: 'Seguir'}}
    : {id: 'examen:' + m.id, d: {titulo: 'Examen final aprobado', cifra: `${ok} de ${n}`, frase: `Lo que has estudiado en ${m.short} se sostiene.`, href: hrefSig(mi, e), accion: 'Seguir'}};
  const lista = [];
  if (c.sup) lista.push(curso(mi));
  if (md && !md.final && md.els.some(x => c.scope.includes(x)) && cu.modDone(mi, md, c)) {const x = modulo(mi, md, e); x.d.cifra = `${ok} de ${n}`; x.d.frase = `Cuestionario aprobado y ${modNombre(mi, md).toLowerCase()} hecho. Un paso más en tu ruta.`; lista.push(x)}
  lista.push(propio);
  let shown = false;
  for (const x of lista) {if (!shown) shown = celebrar(x.id, x.d); else A.celebrate(x.id)}
  return shown;
};
