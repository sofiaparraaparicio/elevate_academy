/* Dobles para las pruebas: almacenamiento en memoria, nube falsa (window.claude) y un motor con los datos reales. */
import * as D from '../src/data/programa.js';
import IDX from '../src/data/indice.js';
import EST from '../src/data/estructura.js';
import NB from '../src/data/cuadernos.js';
import * as TX from '../src/data/textos.js';
import {fundirTextos} from '../src/lib/textos.js';
fundirTextos(D, TX);
import {crearMotor} from '../src/lib/motor.js';

export {D, IDX, EST};
export const memStorage = (init = {}) => {
  const m = new Map(Object.entries(init).map(([k, v]) => [k, typeof v === 'string' ? v : JSON.stringify(v)]));
  return {getItem: k => m.has(k) ? m.get(k) : null, setItem: (k, v) => m.set(k, String(v)), removeItem: k => m.delete(k), get length() {return m.size}, map: m};
};
export const brokenStorage = () => ({getItem: () => {throw new Error('no')}, setItem: () => {throw new Error('no')}, removeItem: () => {}});
export const loadApunte = mid => import(`../src/data/apuntes/${mid}.js`);
/* documento v2 a partir de {clave: valor} */
export const v2 = (r, e = 0, t = 1000) => ({schema: 2, e, r: Object.fromEntries(Object.entries(r).map(([k, v]) => [k, Array.isArray(v) ? v : [v, t, 'seed']]))});
export const motor = (opts = {}) => crearMotor({D, IDX, EST, NB, storage: opts.storage || memStorage(opts.ls || {}), session: opts.session || memStorage(), claude: opts.claude || null, loadApunte, ...opts});

/* nube falsa con la misma interfaz que window.claude: db.doc(path).set/delete/onSnapshot, db.collection().onSnapshot, user, downloads */
export function fakeCloud({uid = 'u1', editor = false, profiles = {}} = {}) {
  const store = new Map(), subs = new Map(), writes = []; const cfg = {fail: false, failCode: null};
  const snap = d => ({exists: d != null, data: () => (d == null ? undefined : JSON.parse(JSON.stringify(d))), metadata: {fromCache: false}});
  const notify = path => {for (const [cb, p] of subs) if (p === path) cb(snap(store.get(path)))};
  const db = {
    doc: path => ({
      set: async d => {if (cfg.fail) {const e = new Error('offline'); if (cfg.failCode) e.code = cfg.failCode; throw e} store.set(path, JSON.parse(JSON.stringify(d))); writes.push({path, d}); notify(path)},
      delete: async () => {store.delete(path); writes.push({path, d: null})},
      onSnapshot: (cb) => {subs.set(cb, path); Promise.resolve().then(() => cb(snap(store.get(path)))); return () => subs.delete(cb)}
    }),
    collection: path => ({onSnapshot: cb => {Promise.resolve().then(() => cb({docs: [...store.entries()].filter(([p]) => p.startsWith(path + '/')).map(([p, d]) => ({id: p.slice(path.length + 1), exists: true, data: () => d}))})); return () => {}}})
  };
  const downloads = [];
  const claude = {use: async name => name === 'db' ? db : name === 'user' ? {id: async () => uid, canEdit: async () => editor, profiles: async () => profiles} : name === 'downloads' ? {save: async x => {downloads.push(x)}} : null};
  const remoteSet = (path, d) => {store.set(path, JSON.parse(JSON.stringify(d))); notify(path)};
  return {claude, store, writes, cfg, remoteSet, downloads};
}
export const flushPromises = async (n = 5) => {for (let i = 0; i < n; i++) await new Promise(r => setTimeout(r, 0))};
