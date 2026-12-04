/* Ayudantes del área «inicio» (Inicio, Tu semana, Tu constancia, Mi progreso). Solo usan la API pública del store:
   no recalculan horas, notas ni avance. */
import {cu, se, A, g, logros, esNuevo, estado, celebrar, datos, pe} from '../../lib/store.svelte.js';
import {WK, wkAdd, wkMonday, now, longDate, parseD, shortD} from '../../lib/fechas.js';
import {pl, strip, pctS, NB} from '../../lib/util.js';
import {ISO_VIEWBOX, ISO_PATHS, ISO_STOPS} from '../isotipo-data.js';
import {WM_PATHS, WM_ACCENT, ACADEMY_PATH} from '../logo-data.js';

/* nombre del tipo de elemento, en minúscula para frases y con mayúscula para antetítulos */
export const TIPO = {cuaderno: 'Cuaderno', lectura: 'Lectura', practica: 'Cuestionario de práctica', lab: 'Laboratorio', recurso: 'Recurso', quiz: 'Cuestionario calificado', examen: 'Examen final', proyecto: 'Proyecto'};
export const tipoDe = e => e.type === 'recurso' && e.it ? ({video: 'Vídeo', course: 'Curso externo', report: 'Informe', project: 'Proyecto guiado', practice: 'Práctica', read: 'Lectura externa', paper: 'Artículo', seminar: 'Seminario'}[e.it.t] || 'Recurso') : TIPO[e.type] || 'Elemento';

/* número de la semana de tu plan (1 = la de tu primera actividad) */
export const semanaDelPlan = () => {const ws = se.weekStats(), cur = WK(); let k = ws.first || cur, n = 1, guard = 0; while (k < cur && guard++ < 800) {k = wkAdd(k, 1); n++} return n};

/* lo que falta del módulo del elemento de Reanudar: {md, faltan, fecha, pasada} */
export const moduloPendiente = (mi, e) => {
  if (mi < 0 || !e) return null;
  const c = cu.courseStat(mi), md = cu.modOf(mi, e.mod); if (!md) return null;
  const els = md.els.filter(x => c.scope.includes(x)), faltan = els.filter(x => !cu.eDone(mi, x)).length;
  const fecha = cu.deadlines(mi)[md.id] || '', hoy = new Date(now()); hoy.setHours(0, 0, 0, 0);
  return {md, faltan, total: els.length, fecha, pasada: !!fecha && parseD(fecha) < hoy, n: c.st.mods.indexOf(md) + 1};
};
export const nombreModulo = (md, n) => md.final ? 'la evaluación final' : `el módulo ${n}`;
export const fechaCorta = s => parseD(s).toLocaleDateString('es-ES', {day: 'numeric', month: 'long'});

/* cinta de constancia con marcas de mes (solo cuando cambia el mes) */
export const cinta = () => {
  let prev = '';
  return se.ribbon(12).map(w => {
    const d = wkMonday(w.key), mes = d.toLocaleDateString('es-ES', {month: 'short'});
    const label = `Semana ${w.num}${w.now ? ' (esta)' : ''}: ${w.state === 'ok' ? 'cumplida, nivel ' + se.LV[w.lv].n : w.state === 'joker' ? 'cubierta con el comodín' : w.state === 'current' ? 'en curso' : 'sin cumplir'}`;
    const m = mes !== prev ? mes : ''; prev = mes;
    return {...w, mes: m, label, desde: d.toLocaleDateString('es-ES', {day: 'numeric', month: 'short'})};
  });
};

/* avance hacia cada logro pendiente: {v, max, txt} o null si es de sí o no */
export const avanceLogro = id => {
  const tt = cu.totals(), ws = se.weekStats();
  const mitad = Math.max(1, Math.ceil(tt.nmods / 2));
  switch (id) {
    case 'mitad': return {v: Math.min(tt.sup, mitad), max: mitad, txt: `${tt.sup} de ${mitad} cursos`};
    case 'ruta': return {v: tt.sup, max: tt.nmods || 1, txt: `${tt.sup} de ${tt.nmods} cursos`};
    case 'sem4': return {v: Math.min(ws.total, 4), max: 4, txt: `${ws.total} de 4 semanas`};
    case 'sem12': return {v: Math.min(ws.total, 12), max: 12, txt: `${ws.total} de 12 semanas`};
    case 'racha8': return {v: Math.min(ws.streak, 8), max: 8, txt: `racha de ${ws.streak} de 8`};
    case 'curso': {const best = cu.routeMods().reduce((b, mi) => Math.max(b, cu.courseStat(mi).pct), 0); return {v: best, max: 100, txt: `tu curso más avanzado va por el ${best}${NB}%`}}
    default: return null;
  }
};
/* fecha en que se consiguió un logro (si se celebró en la v6) */
export const fechaLogro = id => {const t = g('cel:logro:' + id); return t ? longDate(new Date(t)) : ''};

/* ---------- momentos de cierre (Inicio y Mi progreso) ----------
   Uno por visita como mucho: curso completado > logro nuevo > semana cumplida. Lo demás pendiente se marca como visto y se
   menciona en la frase, para no encadenar diálogos. Ids: curso:<mid>, logro:<id>, semana:<AAAA-Www>. */
export const revisarMomentos = () => {
  if (estado.cierre || esNuevo()) return false;
  const M = datos.M, k = WK(), cola = [];
  for (const mi of cu.routeMods()) {const c = cu.courseStat(mi), id = 'curso:' + M[mi].id; if (c.sup && !g('cel:' + id)) cola.push({id, d: {titulo: `Curso ${mi + 1} completado`, cifra: c.grade != null ? pctS(c.grade) : '100' + NB + '%', frase: `${strip(M[mi].short)}: has aprobado todo lo calificado. Un curso más en tu ruta.`, href: '#expediente'}})}
  const L = logros(), hechos = L.filter(l => l.ok).length;
  for (const l of L) if (l.ok && !g('cel:logro:' + l.id)) cola.push({id: 'logro:' + l.id, d: {titulo: `Logro nuevo: ${l.t}`, cifra: `${hechos} de ${L.length}`, frase: l.d, href: '#expediente'}});
  if (se.wDone(k) && !g('cel:semana:' + k)) {
    const lv = se.wkLv(k), n = se.wkSteps(k), ws = se.weekStats();
    cola.push({id: 'semana:' + k, d: {titulo: 'Semana cumplida', cifra: n ? `${n} ${pl(n, 'paso', 'pasos')}` : 'Nivel ' + se.LV[lv].n, frase: `Nivel ${se.LV[lv].n}. ${ws.streak > 1 ? `Llevas ${ws.streak} semanas de racha.` : 'Primera semana de tu racha.'} Cierra la semana cuando quieras: dos minutos para revisar y elegir el nivel de la siguiente.`}});
  }
  if (!cola.length) return false;
  const [uno, ...resto] = cola;
  resto.forEach(x => A.celebrate(x.id));
  const nl = resto.filter(x => x.id.startsWith('logro:')).length, nc = resto.filter(x => x.id.startsWith('curso:')).length, ns = resto.some(x => x.id.startsWith('semana:'));
  const partes = [nc && `${nc} ${pl(nc, 'curso completado', 'cursos completados')}`, nl && (nl === 1 ? `el logro «${resto.find(x => x.id.startsWith('logro:')).d.titulo.replace(/^Logro nuevo: /, '')}»` : `${nl} logros nuevos`), ns && 'la semana cumplida'].filter(Boolean);
  const extra = partes.length ? ` Además: ${partes.length > 1 ? partes.slice(0, -1).join(', ') + ' y ' + partes[partes.length - 1] : partes[0]}. Lo tienes todo en Mi progreso.` : '';
  return celebrar(uno.id, {...uno.d, frase: uno.d.frase + extra});
};

/* ---------- documento de progreso ---------- */
export const logoSvg = () => `<svg viewBox="${ISO_VIEWBOX}" width="56" height="53" aria-hidden="true"><defs><linearGradient id="g" x1="185" y1="285" x2="245" y2="30" gradientUnits="userSpaceOnUse">${ISO_STOPS.map(([o, c]) => `<stop offset="${o}" stop-color="${c}"/>`).join('')}</linearGradient></defs>${ISO_PATHS.map(d => `<path d="${d}" fill="url(#g)"/>`).join('')}</svg><svg viewBox="0 0 566 107" width="220" height="42" role="img" aria-label="Elevate Academy"><g fill="#0B1320">${WM_PATHS.map(d => `<path d="${d}"/>`).join('')}<path d="${ACADEMY_PATH}"/></g><path d="${WM_ACCENT}" fill="#00B8D9"/></svg>`;
export const datosDocumento = () => {
  const tt = cu.totals(), ws = se.weekStats(), M = datos.M, st = g('start');
  return {fecha: longDate(now()), nombre: g('name') || '', ruta: cu.ROUTE().name, inicio: st ? longDate(parseD(st)) : '', tt, semanas: ws.total,
    filas: M.map((m, i) => {const c = cu.courseStat(i), dd = cu.doneDate(i); return {curso: `Curso ${i + 1}. ${m.title}`, estado: cu.stateWord(i), completado: c.sup, pct: c.inR ? `${c.pct} %` : '–', nota: c.inR && c.delivered ? pctS(c.grade) : '–', fecha: dd ? shortD(dd) : '–'}})};
};
export const resumenTexto = () => {
  const tt = cu.totals(), ws = se.weekStats(), M = datos.M;
  return [`Elevate Academy · Programa de IA y Machine Learning: mi avance a ${longDate(now())}`,
    `Ruta: ${cu.ROUTE().name}. Avance: ${tt.pct} %. Horas cursadas: ${String(tt.cur).replace('.', ',')} de ${tt.H}. Semanas cumplidas: ${ws.total}.`,
    ...M.map((m, i) => {const c = cu.courseStat(i); return `Curso ${i + 1}. ${strip(m.title)}: ${cu.stateWord(i)}${c.delivered ? `, nota provisional ${Math.round(100 * c.grade)} %` : ''}`})].join('\n');
};
/* copiar al portapapeles con respaldo para navegadores sin la API */
export const copiar = async text => {
  try {if (navigator.clipboard && window.isSecureContext) {await navigator.clipboard.writeText(text); return true}} catch (e) {}
  try {const t = document.createElement('textarea'); t.value = text; t.setAttribute('readonly', ''); t.style.position = 'fixed'; t.style.opacity = '0'; document.body.appendChild(t); t.select(); const ok = document.execCommand('copy'); t.remove(); return ok} catch (e) {return false}
};
/* ¿compartes tu avance? (reactivo: lee el registro y el usuario) */
export const compartes = () => {g('share'); estado.uid; return pe.shareOn()};

/* cómo se consigue cada logro (para los pendientes, en imperativo y sin culpa) */
export const COMO = {lectura: 'Completa tu primera lectura.', modulo: 'Aprueba un cuestionario calificado.', examen: 'Aprueba el examen final de un curso.', domino: 'Acredita un curso con 9 de 10 en el examen final.', curso: 'Aprueba todo lo calificado de un curso.', mitad: 'Completa la mitad de los cursos de tu ruta.', ruta: 'Completa todos los cursos de tu ruta.', sem4: 'Cumple cuatro semanas, seguidas o no.', sem12: 'Cumple doce semanas, seguidas o no.', racha8: 'Llega a ocho semanas de racha; el comodín cuenta.'};
