/* Estado reactivo de la aplicación (Svelte 5, runes).
   Envuelve el motor (src/lib/motor.js) para que las vistas se repinten solas cuando cambia el avance:
   cualquier función de `cu`, `se`, `qz` o `datos` leída dentro de una plantilla o de un $derived queda suscrita.

   Uso en una vista:
     import {cu, se, A, estado, say} from '../lib/store.svelte.js';
     const c = $derived(cu.courseStat(mi));        // se recalcula al cambiar el avance
     A.markItem('m1a', true);                       // acción: guarda, sube a la nube y repinta
*/
import {untrack} from 'svelte';
import {crearMotor} from './motor.js';
import * as D from '../data/programa.js';
import IDX from '../data/indice.js';
import EST from '../data/estructura.js';
import NB from '../data/cuadernos.js';
import {nubeInicial} from './cuenta.svelte.js';
import {fundirTextos} from './textos.js';

const APUNTES = import.meta.glob('../data/apuntes/*.js');
const safe = name => {try {const s = globalThis[name]; return s || null} catch (e) {return null}};

/* estado global reactivo */
export const estado = $state({
  rev: 0,            // sube con cada cambio del avance (no lo leas directamente: usa cu/se/qz)
  sync: '',          // texto del estado de guardado («Tu avance se guarda en este navegador.»)
  pill: '',          // aviso flotante de cambios sin subir ('' si no hay)
  noteState: '',     // estado de guardado de las notas
  lsWarn: false,     // el navegador no deja guardar
  cloud: 'off',      // off | connecting | ok | error
  uid: null,         // usuario de la plataforma (null fuera de ella)
  team: null,        // filas del panel de equipo (null si no eres editora)
  anuncio: '',       // región viva (role=status)
  cierre: null,      // momento de cierre abierto: {id, titulo, cifra, frase, accion, href}
  tema: 'auto'       // auto | light | dark
});

let m = null;
const status = () => {if (!m) return; estado.sync = m.pe.syncText(); estado.pill = m.pe.pillText(); estado.noteState = m.pe.noteState(); estado.lsWarn = !m.pe.LSOK || m.pe.lsBroken; estado.cloud = m.pe.cloud; estado.uid = m.pe.uid};
export const motor = crearMotor({
  D, IDX, EST, NB,
  storage: safe('localStorage'), session: safe('sessionStorage'),
  /* dentro de claude.ai, la nube de la plataforma; fuera, la de la cuenta propia si hay sesión (cuenta.svelte.js); si no, solo local */
  claude: typeof window !== 'undefined' ? window.claude || nubeInicial() : null,
  loadApunte: mid => {const f = APUNTES[`../data/apuntes/${mid}.js`]; return f ? f() : Promise.reject(new Error('Sin apuntes: ' + mid))},
  onChange: () => {if (m) untrack(() => {estado.rev++; status()})},
  onStatus: () => untrack(status)
});
m = motor;
m.pe.onTeam = () => {estado.team = m.pe.team ? m.pe.team.slice() : null};
if (typeof window !== 'undefined') {
  m.pe.attach(window);
  m.pe.start();
  setInterval(status, 4000);
  /* cambio de día con la pestaña abierta */
  let day = new Date().toDateString();
  const checkDay = () => {const d = new Date().toDateString(); if (d !== day) {day = d; untrack(() => estado.rev++)}};
  setInterval(checkDay, 60000);
  document.addEventListener('visibilitychange', () => {if (document.visibilityState === 'visible') checkDay()});
}
status();

/* envuelve un objeto de funciones para que cada llamada se suscriba a `estado.rev` */
const track = (o, copy = false) => new Proxy(o, {get(t, k) {const v = t[k]; return typeof v === 'function' ? (...a) => {estado.rev; const r = v.apply(t, a); return copy && r && Object.getPrototypeOf(r) === Object.prototype ? {...r} : r} : v}});
/* qz devuelve sesiones que se mutan (respuestas): cada lectura da una copia superficial nueva, así $derived ve el cambio.
   No modifiques la copia: cambia el estado con las acciones de A. */

/** Datos estáticos del programa: M (cursos), ROUTES, LABINFO, WEEK, METHODS, AVISOS; IDX (índice de apuntes); EST (estructura). */
export const datos = {...D, IDX, EST, NB};
/** Estructura y progreso (src/lib/curso.js): courseStat, totals, structOf, eDone, resumeOf, horasCurso, horasPrograma… */
export const cu = track(m.cu);
/** Semana y constancia (src/lib/semana.js): weekStats, ribbon, wkLv, wDone, dueReviews, calendar, eta… */
export const se = track(m.se);
/** Cuestionarios (src/lib/cuestionarios.js): qById, optOrder, chkSession, session, repasar, correccion… */
export const qz = track(m.qz, true);
/** Acciones que cambian el avance (src/lib/motor.js → A): guardan, suben y repintan. */
export const A = m.A;
/** Valor guardado del progreso (reactivo). */
export const g = k => {estado.rev; return m.g(k)};
/** Nota de un curso (reactivo). */
export const nota = mid => {estado.rev; return m.gn('n:' + mid) || ''};
/** Logros [{id, ok, t, d}] (reactivo). */
export const logros = () => {estado.rev; return m.achievements()};
/** ¿Primera visita? (reactivo) */
export const esNuevo = () => {estado.rev; return m.isNewcomer()};
/** Apuntes de un curso si ya están cargados (reactivo); cargarApuntes(mid) los trae con import() dinámico. */
export const apuntes = mid => {estado.rev; return m.apunte(mid)};
export const cargarApuntes = mid => m.loadApunte(mid);
/** Persistencia: exportJSON, saveFile, profiles, shareOn, flushAll… */
export const pe = m.pe;

/* ---------- textos largos (notas de los recursos y textos de las rutas), bajo demanda ---------- */
/** textos.cargados: ya están fundidos en datos.M y datos.ROUTES (léelo en la plantilla antes de usar it.note, r.promesa…). */
export const textos = $state({cargados: false});
let pTx = null;
/** Carga src/data/textos.js y lo funde en datos.M (it.note, it.links) y datos.ROUTES (promesa, costeEuros, cifras…). */
export const cargarTextos = () => pTx || (pTx = import('../data/textos.js').then(T => {fundirTextos(D, T); textos.cargados = true; untrack(() => estado.rev++)}).catch(e => {pTx = null}));

/* ---------- región viva ---------- */
let sayT = 0;
/** Anuncia un texto a los lectores de pantalla (role=status, cortesía). */
export const say = t => {estado.anuncio = ''; clearTimeout(sayT); sayT = setTimeout(() => {estado.anuncio = t}, 60)};

/* ---------- momentos de cierre ---------- */
/** Abre el momento de cierre si no se ha mostrado antes para ese id (se guarda como cel:<id>).
    datos: {titulo, cifra?, frase, accion?:'Seguir', href?} → true si se abre. Usa force para mostrarlo siempre. */
export const celebrar = (id, datos, force = false) => {if (!force && !m.A.celebrate(id)) return false; estado.cierre = {id, accion: 'Seguir', ...datos}; return true};
export const cerrarCierre = () => {estado.cierre = null};

/* ---------- tema claro / oscuro ---------- */
const TEMA = 'elevate-tema';
try {estado.tema = localStorage.getItem(TEMA) || 'auto'} catch (e) {}
/** Cambia el tema: 'light' | 'dark' | 'auto' (sigue al sistema). Se guarda solo en este dispositivo. */
export const setTema = t => {estado.tema = t; try {t === 'auto' ? localStorage.removeItem(TEMA) : localStorage.setItem(TEMA, t)} catch (e) {} applyTema()};
export const applyTema = () => {if (typeof document === 'undefined') return; const r = document.documentElement; if (estado.tema === 'auto') r.removeAttribute('data-theme'); else r.setAttribute('data-theme', estado.tema)};
/** Tema efectivo ahora mismo ('light' | 'dark'). */
export const temaEfectivo = () => estado.tema !== 'auto' ? estado.tema : (typeof matchMedia !== 'undefined' && matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');

/* ---------- elegir ruta (Inicio para quien empieza y Programa usan la misma acción y el mismo texto) ---------- */
/** Guarda la ruta, la anuncia y devuelve el texto anunciado. */
export const elegirRuta = id => {
  const r = D.ROUTES.find(x => x.id === id); if (!r) return '';
  m.A.setRoute(id);
  const cursos = m.cu.routeModsOf(r), h = Math.round(m.cu.horasPrograma(r));
  const msg = `Tu ruta ahora es «${r.name}»: ${cursos.length} ${cursos.length === 1 ? 'curso' : 'cursos'} y unas ${h.toLocaleString('es-ES')} h. Empiezas por el curso ${(cursos[0] ?? 0) + 1}. Lo que ya has hecho se conserva.`;
  say(msg); return msg;
};
