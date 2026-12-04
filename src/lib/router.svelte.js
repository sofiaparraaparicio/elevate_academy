/* Enrutado por hash, con las mismas rutas que la v5:
     #inicio (#inicio/semana, #semana)   #estado   #plan (#plan/rutas, #plan/calendario)   #laboratorio   #lab-<nombre>
     #glosario   #biblioteca   #expediente (#expediente/s-datos)   #accesibilidad   #ui (página interna de componentes)
     #cuenta (#cuenta/crear, #cuenta/entrar, #cuenta/recuperar, #cuenta/salir)   #privacidad
     v7: #incluye (qué incluye y qué cuesta)   #revisar (#revisar/<curso>[/<entrega>])   #verificar/<código>   #admin
     #modulo-N            página del curso (pestaña Información)
     #modulo-N/<pestaña>  calificaciones | notas | recursos
     #modulo-N/<módulo>/<elemento>   reproductor (modo foco)
   Redirecciones antiguas: #leccion, #caduca → #estado; #m1…#m8 → #modulo-N; #top → #inicio; #itinerario, #programa → #plan;
   en el curso: s-dominio, s-quiz, examen → examen final; s-proyecto, proyecto → proyecto; s-notas → notas;
   s-practica → calificaciones; s-recursos, s-entre, s-ejer, t-res, i-<recurso> → recursos (con ancla); t-N y ids de tema → lectura.
   La URL se corrige a la forma canónica con history.replaceState (no crea entradas nuevas). */
import {cu, datos} from './store.svelte.js';
import {has} from './util.js';

export const OLD = {leccion: 'estado', m1: 'modulo-1', m2: 'modulo-2', m3: 'modulo-3', m4: 'modulo-4', m5: 'modulo-5', m6: 'modulo-6', m7: 'modulo-7', m8: 'modulo-8', top: 'inicio', caduca: 'estado', itinerario: 'plan', programa: 'plan'};
export const VISTAS = ['inicio', 'estado', 'plan', 'laboratorio', 'glosario', 'biblioteca', 'expediente', 'accesibilidad', 'cuenta', 'privacidad', 'ui', 'incluye', 'revisar', 'verificar', 'admin'];
export const TITLES = {inicio: 'Inicio', estado: 'Estado de la IA', plan: 'Programa', laboratorio: 'Laboratorio', glosario: 'Glosario', biblioteca: 'Biblioteca', expediente: 'Mi progreso', accesibilidad: 'Declaración de accesibilidad', cuenta: 'Tu cuenta', privacidad: 'Privacidad', ui: 'Componentes', incluye: 'Qué incluye', revisar: 'Revisa proyectos', verificar: 'Verificar un certificado', admin: 'Panel de gestión'};
export const TABS = [['info', 'Información'], ['calificaciones', 'Calificaciones'], ['notas', 'Notas'], ['recursos', 'Recursos']];

/* subrutas del curso → {tab, anchor} o {el} */
export const courseSub = (mi, sub) => {
  const st = cu.structOf(mi), parts = sub.split('/').filter(Boolean), a = parts[0] || '';
  if (parts.length >= 2) {const e = cu.elOf(mi, parts[0], parts[1]) || st.els.find(x => x.key === parts[1]); return e ? {el: e} : {tab: 'info'}}
  if (!a || a === 'info') return {tab: 'info'};
  if (a === 'calificaciones' || a === 'notas' || a === 'recursos') return {tab: a};
  const find = t => st.els.find(x => x.type === t);
  if (a === 's-dominio' || a === 's-quiz' || a === 'examen') {const e = find('examen'); return e ? {el: e} : {tab: 'calificaciones'}}
  if (a === 's-proyecto' || a === 'proyecto') {const e = find('proyecto'); return e ? {el: e} : {tab: 'calificaciones'}}
  if (a === 's-notas') return {tab: 'notas'};
  if (a === 's-practica') return {tab: 'calificaciones'};
  if (/^(s-recursos|s-entre|s-ejer|t-res)$/.test(a)) return {tab: 'recursos', anchor: a === 's-entre' || a === 't-res' ? a : ''};
  if (/^i-/.test(a)) return {tab: 'recursos', anchor: a};
  const T = cu.temasOf(datos.M[mi].id), tm = /^t-(\d+)$/.exec(a), x = tm ? T[+tm[1] - 1] : T.find(y => y.dom === a || y.tk === a || y.alt === a || y.dom === 'tema-' + a);
  if (x) {const e = st.els.find(y => y.type === 'lectura' && y.T === x); if (e) return {el: e}}
  return {tab: 'info'};
};

/* hash (sin «#») → ruta */
export const parse = raw => {
  try {raw = decodeURIComponent(raw)} catch (e) {}
  const cut = raw.indexOf('/');
  let h = (cut >= 0 ? raw.slice(0, cut) : raw) || 'inicio', sub = cut >= 0 ? raw.slice(cut + 1) : '';
  if (h === 'semana') {h = 'inicio'; sub = 'semana'}
  if (has(OLD, h)) h = OLD[h];
  const M = datos.M, mm = /^modulo-(\d{1,2})$/.exec(h), okm = mm && +mm[1] >= 1 && +mm[1] <= M.length, lm0 = /^lab-([a-z]+)$/.exec(h), lm = lm0 && has(datos.LABINFO, lm0[1]) ? lm0[1] : null;
  if (lm0 && !lm) {h = 'laboratorio'; sub = ''}
  if (mm && !okm) {h = 'inicio'; sub = ''}
  if (okm) {
    const mi = +mm[1] - 1, r = courseSub(mi, sub);
    if (r.el) return {name: 'player', key: 'player:' + mi, mi, el: r.el, tab: null, anchor: '', focus: true, canon: `#modulo-${mi + 1}/${r.el.mod}/${r.el.key}`, title: `${r.el.title} · Curso ${mi + 1}`};
    return {name: 'curso', key: 'curso:' + mi, mi, el: null, tab: r.tab, anchor: r.anchor || '', focus: false, canon: `#modulo-${mi + 1}` + (r.tab !== 'info' ? '/' + r.tab : ''), title: `Curso ${mi + 1}. ${M[mi].short}`};
  }
  if (lm) return {name: 'lab', key: 'lab:' + lm, lab: lm, mi: -1, anchor: '', focus: false, canon: '#lab-' + lm, title: datos.LABINFO[lm][0]};
  if (!VISTAS.includes(h)) {h = 'inicio'; sub = ''}
  /* en #revisar y #verificar la subruta es parte de la vista (curso o código): cambiarla vuelve a montarla */
  return {name: h, key: h === 'revisar' || h === 'verificar' ? h + ':' + sub : h, mi: -1, anchor: sub, focus: false, canon: '#' + h + (sub ? '/' + sub : ''), title: TITLES[h] || 'Inicio'};
};

/* ruta actual (reactiva). seq sube con cada navegación; restoreY es la posición guardada al volver atrás. */
/* $state.raw: los elementos (ruta.el) son los mismos objetos que devuelve cu.structOf(), sin proxy (se comparan con ===). */
let cur = $state.raw({name: '', key: '', mi: -1, el: null, tab: null, lab: null, anchor: '', focus: false, canon: '', title: '', seq: 0, restoreY: null, sameView: false});
const RUTA_KEYS = ['name', 'key', 'mi', 'el', 'tab', 'lab', 'anchor', 'focus', 'canon', 'title', 'seq', 'restoreY', 'sameView'];
/* seq va en su propia señal: quien solo lee ruta.seq (App) no se entera de setTab(), que reasigna `cur` sin navegar */
let seqS = $state(0);
export const ruta = {};
for (const k of RUTA_KEYS) Object.defineProperty(ruta, k, {get: k === 'seq' ? () => seqS : () => cur[k], enumerable: true});

const SKIP = 'view';
let started = false;
const go = () => {
  const raw = location.hash.slice(1);
  if (raw === SKIP) return; /* el enlace de salto no cambia la vista */
  const r = parse(raw);
  const st = history.state && typeof history.state === 'object' ? history.state : null;
  if (location.hash !== r.canon) history.replaceState(st, '', r.canon);
  const same = r.key === cur.key;
  cur = {lab: null, el: null, tab: null, ...r, restoreY: st && typeof st.y === 'number' ? st.y : null, sameView: same, seq: cur.seq + 1};
  seqS = cur.seq;
  document.title = r.title + ' · Elevate Academy';
};
/* guarda la posición en la entrada actual del historial: al volver atrás se restaura */
let saveT = 0;
const saveY = () => {saveT = 0; try {const st = history.state && typeof history.state === 'object' ? history.state : {}; if (st.y !== scrollY) history.replaceState({...st, y: scrollY}, '')} catch (e) {}};
/** Arranca el enrutador (una vez). */
export const startRouter = () => {
  if (started) return; started = true;
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
  addEventListener('hashchange', go);
  addEventListener('scroll', () => {if (!saveT) saveT = setTimeout(saveY, 200)}, {passive: true});
  /* antes de seguir un enlace interno, guarda la posición de la página que se deja */
  document.addEventListener('click', e => {const a = e.target.closest && e.target.closest('a[href^="#"]'); if (a) {clearTimeout(saveT); saveY()}}, true);
  go();
};
/** Navega a un hash («#modulo-3/calificaciones»). Si ya estás ahí, vuelve a procesar la ruta (p. ej. para enfocar el h1). */
export const navegar = hash => {if (location.hash === hash) go(); else location.hash = hash};
/** Cambia la pestaña del curso sin crear una entrada en el historial. */
export const setTab = tab => {if (cur.name !== 'curso') return; const h = `#modulo-${cur.mi + 1}${tab === 'info' ? '' : '/' + tab}`; history.replaceState(history.state, '', h); cur = {...cur, tab, canon: h}};
/** ¿Está activo este enlace del menú? */
export const activo = href => {const t = href.replace(/^#/, ''); return t === ruta.name || (t === 'plan' && (ruta.name === 'curso' || ruta.name === 'player')) || (t === 'laboratorio' && ruta.name === 'lab')};
