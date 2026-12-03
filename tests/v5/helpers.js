/* Utilidades de las pruebas de la v5 portadas a la v6: estado v2, semillas, doble de window.claude (el mismo de la v5)
   y respuestas de las preguntas leídas de los apuntes convertidos (en la v6 no hay variables globales APUNTES ni M). */
import {expect} from '@playwright/test';
import * as D from '../../src/data/programa.js';

export const LS = 'umachina-progreso-v2', LSN = 'umachina-notas-v2', LS1 = 'umachina-ruta-v1';
export const M = D.M;
const AP = {};
export const apuntes = async mid => AP[mid] || (AP[mid] = (await import(`../../src/data/apuntes/${mid}.js`)).default);
/* respuesta correcta de un qid («m3:b4») */
export const answerOf = async qid => {const [m, r] = qid.split(':'); const A = await apuntes(m); return (r[0] === 'q' ? A.quiz : r[0] === 'b' ? A.banco : A.diag)[+r.slice(1)].a};
export const optsOf = async qid => {const [m, r] = qid.split(':'); const A = await apuntes(m); return (r[0] === 'q' ? A.quiz : r[0] === 'b' ? A.banco : A.diag)[+r.slice(1)].o.length};

export const raw = (page, k = LS) => page.evaluate(k => JSON.parse(localStorage.getItem(k) || 'null'), k);
export const reg = async (page, key, k = LS) => {const d = await raw(page, k); const r = d && d.r && d.r[key]; return r && r[0] != null ? r[0] : undefined};
export const keys = async (page, pre, k = LS) => {const d = await raw(page, k); return d ? Object.keys(d.r).filter(x => x.startsWith(pre) && d.r[x][0] != null) : []};
export const v2 = (r, e = 0) => ({schema: 2, e, r: Object.fromEntries(Object.entries(r).map(([k, v]) => [k, Array.isArray(v) ? v : [v, 1000, 'seed']]))});
export async function seed(context, items) {
  const p = await context.newPage(); await p.goto('img/favicon.svg');
  await p.evaluate(it => {for (const [k, v] of Object.entries(it)) localStorage.setItem(k, typeof v === 'string' ? v : JSON.stringify(v))}, items);
  await p.close();
}
export function errors(page) {const e = []; page.on('pageerror', x => e.push(x.message)); page.on('console', m => {if (m.type() === 'error' && !/Failed to load resource/.test(m.text())) e.push(m.text())}); return e}
/* espera a que la vista esté pintada (App quita aria-busy) */
export const ready = page => expect(page.locator('main#view')).toHaveAttribute('aria-busy', 'false', {timeout: 15000});
export const go = async (page, hash) => {await page.goto('index.html#' + hash); await ready(page)};
/* recurso: abre su grupo (los grupos de Recursos van plegados) y pulsa su casilla */
export const recurso = async (page, id) => {
  const li = page.locator(`#i-${id}`);
  const det = page.locator('details.gr').filter({has: li}).last();
  if (await det.count() && !(await det.first().evaluate(d => d.open))) await det.first().locator(':scope > summary').click();
  return li.locator('label.ck input[type=checkbox]');
};
export const marcar = async (page, id) => (await recurso(page, id)).click();
export const live = page => page.locator('div.sr[role=status][aria-live=polite]').last();

export function makeCloud() {
  const store = new Map(), subs = [], writes = [], downloads = [];
  const cfg = {failWrites: false, latency: 0};
  const list = coll => [...store.entries()].filter(([p]) => p.startsWith(coll + '/') && !p.slice(coll.length + 1).includes('/')).map(([p, d]) => [p.slice(coll.length + 1), d]);
  async function notify(path) {
    await new Promise(r => setTimeout(r, 30));
    for (const s of subs) {
      if (s.page.isClosed()) continue;
      const hit = s.coll ? path.startsWith(s.path + '/') : s.path === path; if (!hit) continue;
      const payload = s.coll ? list(s.path) : (store.has(path) ? store.get(path) : null);
      s.page.evaluate(([sid, data, coll]) => window.__fakeNotify && window.__fakeNotify(sid, data, coll), [s.sid, payload, !!s.coll]).catch(() => {});
    }
  }
  async function attach(context, opts = {}) {
    const o = {uid: 'u1', editor: false, useDelay: 0, profiles: {}, downloads: true, ...opts};
    await context.exposeBinding('__dbOp', async ({page}, op, path, data, sid) => {
      if (op === 'set') {if (cfg.latency) await new Promise(r => setTimeout(r, cfg.latency)); if (cfg.failWrites) throw new Error('offline');
        store.set(path, data); writes.push({path, data, uid: o.uid, t: Date.now()}); notify(path); return true}
      if (op === 'del') {store.delete(path); writes.push({path, data: null, uid: o.uid, t: Date.now()}); notify(path); return true}
      if (op === 'sub') {subs.push({page, path, sid}); return store.has(path) ? store.get(path) : null}
      if (op === 'subColl') {subs.push({page, path, sid, coll: true}); return list(path)}
      if (op === 'download') {downloads.push({filename: path, ...data}); return true}
    });
    await context.addInitScript(o => {
      const cbs = {};
      const snap = d => ({exists: d != null, data: () => (d == null ? undefined : JSON.parse(JSON.stringify(d))), metadata: {fromCache: false}});
      const qs = l => ({docs: l.map(([id, d]) => ({id, exists: true, data: () => JSON.parse(JSON.stringify(d))}))});
      window.__fakeNotify = (sid, data, coll) => {const c = cbs[sid]; if (c) c(coll ? qs(data) : snap(data))};
      const wait = ms => new Promise(r => setTimeout(r, ms)), sid = () => Math.random().toString(36).slice(2);
      window.claude = {use: async name => {
        await wait(o.useDelay);
        if (name === 'db') return {
          doc: path => ({set: async d => {await window.__dbOp('set', path, JSON.parse(JSON.stringify(d)))}, delete: async () => {await window.__dbOp('del', path)},
            onSnapshot: cb => {const id = sid(); cbs[id] = cb; window.__dbOp('sub', path, null, id).then(d => cb(snap(d))); return () => delete cbs[id]}}),
          collection: path => ({onSnapshot: cb => {const id = sid(); cbs[id] = cb; window.__dbOp('subColl', path, null, id).then(l => cb(qs(l))); return () => delete cbs[id]}})};
        if (name === 'user') return {id: async () => o.uid, canEdit: async () => o.editor, profiles: async () => o.profiles};
        if (name === 'downloads') {if (!o.downloads) return null; return {save: async ({filename, data}) => {let text, b64 = null; if (typeof data === 'string') text = data; else {const u = new Uint8Array(await data.arrayBuffer()); let s = ''; u.forEach(x => s += String.fromCharCode(x)); b64 = btoa(s)} await window.__dbOp('download', filename, {text, b64})}}}
        return null}};
    }, o);
  }
  async function remoteSet(path, data) {store.set(path, data); writes.push({path, data, uid: 'remoto', t: Date.now()}); await notify(path)}
  const regC = (path, key) => {const d = store.get(path); const r = d && d.r && d.r[key]; return r && r[0] != null ? r[0] : undefined};
  return {store, writes, downloads, cfg, attach, remoteSet, reg: regC};
}

/* ---------- responder preguntas de corrección inmediata por su texto (los botones no llevan el qid) ---------- */
const ENT = {nbsp: ' ', lt: '<', gt: '>', amp: '&', quot: '"', '#39': "'", hellip: '…', minus: '−', middot: '·'};
export const norm = s => String(s).replace(/<[^>]*>/g, '').replace(/&(#?\w+);/g, (m, e) => ENT[e] ?? m).replace(/[\s ]+/g, ' ').trim();
let QIDX = null;
const indexQ = async () => {
  if (QIDX) return QIDX; QIDX = [];
  for (const m of M) {const A = await apuntes(m.id); for (const [arr, c] of [[A.quiz, 'q'], [A.banco, 'b'], [A.diag, 'd']]) (arr || []).forEach((q, i) => QIDX.push({qid: `${m.id}:${c}${i}`, t: norm(q.q), o: q.o.map(norm), a: q.a}))}
  return QIDX;
};
/* responde en `scope` todas las preguntas pendientes: la correcta (right=true) o una incorrecta */
export async function responder(page, scope, right = true) {
  const Q = await indexQ();
  /* las preguntas llegan con los apuntes del curso (import dinámico): espera a que haya alguna */
  await expect(scope.locator('fieldset button.op').first()).toBeVisible({timeout: 10000});
  for (let guard = 0; guard < 40; guard++) {
    const pend = scope.locator('fieldset:not(:has(.qe, p.ex, p.fb))').filter({has: page.locator('button.op')});
    if (!(await pend.count())) return;
    const f = pend.first(), leg = norm(await f.locator('legend').innerText());
    const cands = Q.filter(x => leg.includes(x.t.slice(0, 60)));
    const ops = (await f.locator('button.op .ot').allTextContents()).map(norm);
    const q = cands.find(x => ops.every(o => x.o.includes(o))) || cands[0];
    if (!q) throw new Error('Pregunta no encontrada: ' + leg.slice(0, 80));
    const target = right ? q.o[q.a] : q.o.find((o, i) => i !== q.a);
    await f.locator('button.op').nth(ops.indexOf(target)).click();
    await page.waitForTimeout(30);
  }
}
/* borrador de un examen o cuestionario en sessionStorage: `right` primeras correctas, el resto mal */
export async function borrador(page, key, qids, right) {
  const d = {}; for (const [i, id] of qids.entries()) {const a = await answerOf(id), n = await optsOf(id); d[id] = i < right ? a : (a + 1) % n}
  await page.evaluate(([k, d]) => sessionStorage.setItem(k, JSON.stringify(d)), [key, d]);
}
