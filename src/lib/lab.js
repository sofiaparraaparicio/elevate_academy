/* Acción de Svelte que monta un laboratorio de la v5 bajo demanda:
     <div use:lab={'temp'}></div>                      página Laboratorio (marca «probado»)
     <div use:lab={{nombre: 'temp', curso: 5, grande: true}}></div>   dentro de un curso (la marca cuenta para ese curso)
   Carga el fragmento que define el laboratorio (labs1 o labs2) y sus estilos, y llama a LABS[nombre](el).
   Mientras carga, reserva altura (sin saltos de diseño). Al tocarlo (puntero, Intro o espacio) registra la marca. */
import LABIDX from '../vendor/labs-index.js';
import {A} from './store.svelte.js';

const LOADERS = {labs1: () => import('../vendor/labs1.js'), labs2: () => import('../vendor/labs2.js')};
let cssP = null;
export const loadContentCss = () => cssP || (cssP = import('../styles/content.css'));
/* precarga (por ejemplo, al pasar el puntero por un enlace a un laboratorio) */
export const preloadLab = nombre => {const f = LOADERS[LABIDX[nombre]]; return f ? Promise.all([loadContentCss(), f()]) : Promise.resolve()};

/* monta un laboratorio en un elemento; devuelve una promesa */
export async function mountLab(el, nombre) {
  if (!el || el.dataset.on === nombre) return;
  el.dataset.on = nombre; el.dataset.lab = nombre; el.classList.add('lab');
  const file = LABIDX[nombre];
  if (!file) {el.textContent = 'Este laboratorio no existe.'; return}
  if (!el.firstChild) el.innerHTML = '<p class="lab-loading" role="status">Cargando el laboratorio…</p>';
  try {
    const [, mod] = await Promise.all([loadContentCss(), LOADERS[file]()]);
    const L = mod.default || window.LABS;
    if (el.dataset.on !== nombre || !el.isConnected) return;
    el.innerHTML = '';
    L[nombre](el);
  } catch (e) {el.textContent = 'No se pudo cargar este laboratorio.'}
}

const norm = p => typeof p === 'string' ? {nombre: p, curso: -1, grande: false} : {curso: -1, grande: false, ...p};
export function lab(node, param) {
  let p = norm(param);
  const touch = () => A.touchLab(p.nombre, p.curso);
  const key = e => {if (e.key === 'Enter' || e.key === ' ') touch()};
  const run = () => {node.classList.toggle('lab-xl', !!p.grande); delete node.dataset.on; node.innerHTML = ''; mountLab(node, p.nombre)};
  node.addEventListener('pointerdown', touch); node.addEventListener('keydown', key);
  run();
  return {
    update(np) {const n = norm(np); const changed = n.nombre !== p.nombre || n.grande !== p.grande; p = n; if (changed) run()},
    destroy() {node.removeEventListener('pointerdown', touch); node.removeEventListener('keydown', key)}
  };
}
