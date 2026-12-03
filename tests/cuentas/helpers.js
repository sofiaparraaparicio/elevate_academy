/* Cuentas propias en Playwright con un doble de Supabase (tests/dobles/supabase-falso.js): el servidor vive en Node y lo
   comparten todos los contextos («dispositivos»); en cada página, window.__elevateSupabase sustituye a createClient. */
import {expect} from '@playwright/test';
import {crearServidor, clienteFalso} from '../dobles/supabase-falso.js';

export {expect};
export const LS = 'umachina-progreso-v2', LSN = 'umachina-notas-v2', SESION = 'elevate-sesion';

export function supabaseFalso(opts = {}) {
  const srv = crearServidor(opts), paginas = new Set();
  srv.oyentes.add((tabla, fila, tipo) => {
    for (const p of paginas) {if (p.isClosed()) {paginas.delete(p); continue} p.evaluate(([t, f, x]) => window.__sbAviso && window.__sbAviso(t, f, x), [tabla, fila, tipo]).catch(() => {})}
  });
  const src = clienteFalso.toString();
  async function attach(context) {
    await context.exposeBinding('__sbOp', async ({page}, nombre, args) => {paginas.add(page); return srv.op(nombre, args)});
    await context.addInitScript({content: `
      window.__sbClientes = [];
      window.__elevateSupabase = function (url, key, opciones) {
        window.__sbCreado = (window.__sbCreado || 0) + 1;
        const c = (${src})((n, a) => window.__sbOp(n, a), {storage: window.localStorage, win: window, opciones});
        window.__sbClientes.push(c); return c;
      };
      window.__sbAviso = (t, f, x) => window.__sbClientes.forEach(c => c.__aviso(t, f, x));`});
    return context;
  }
  /* un contexto nuevo («dispositivo») ya enchufado al servidor */
  const dispositivo = async (browser, extra = {}) => attach(await browser.newContext(extra));
  return {srv, attach, dispositivo};
}

export const v2 = (r, e = 0, t = 1000) => ({schema: 2, e, r: Object.fromEntries(Object.entries(r).map(([k, v]) => [k, Array.isArray(v) ? v : [v, t, 'seed']]))});
export const raw = (page, k = LS) => page.evaluate(k => JSON.parse(localStorage.getItem(k) || 'null'), k);
export const reg = async (page, key, k = LS) => {const d = await raw(page, k); const r = d && d.r && d.r[key]; return r && r[0] != null ? r[0] : undefined};
export const ready = page => expect(page.locator('main#view')).toHaveAttribute('aria-busy', 'false', {timeout: 15000});
export const go = async (page, hash) => {await page.goto('index.html#' + hash); await ready(page)};
export function errors(page) {const e = []; page.on('pageerror', x => e.push(x.message)); page.on('console', m => {if (m.type() === 'error' && !/Failed to load resource/.test(m.text())) e.push(m.text())}); return e}
export async function seed(context, items) {
  const p = await context.newPage(); await p.goto('img/favicon.svg');
  await p.evaluate(it => {for (const [k, v] of Object.entries(it)) localStorage.setItem(k, typeof v === 'string' ? v : JSON.stringify(v))}, items);
  await p.close();
}
/* abre una página y entra con email y contraseña desde #cuenta/entrar; espera a la recarga con la sesión */
export async function entrar(page, email, password) {
  await go(page, 'cuenta/entrar');
  await page.getByLabel('Email').fill(email);
  await page.getByLabel('Contraseña', {exact: true}).fill(password);
  await page.locator('form[aria-label="Entrar"] button[type=submit]').click();
  await expect(page.locator('header .cbt .ini')).toBeVisible({timeout: 15000});
  await ready(page);
}
/* espera hasta que la persistencia haya subido todo (texto de estado) */
export const subido = page => expect(page.locator('.sync')).toContainText('guardado en tu cuenta', {timeout: 15000});
