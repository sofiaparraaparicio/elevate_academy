/* Pruebas Playwright del área «inicio»: Inicio (presentación y «Hola de nuevo»), «Tu semana», «Tu constancia», repasos,
   momentos de cierre y Mi progreso (#expediente).
   Sirve dist/ con un servidor estático propio (o usa BASE_URL si ya hay un `npm run preview` en marcha):
     npm run build && npx playwright test tests/e2e/inicio.spec.js
     BASE_URL=http://127.0.0.1:4173/ npx playwright test tests/e2e/inicio.spec.js
   DIST=<carpeta> sirve otra carpeta. Los estados de avance se generan con el motor real (tests/helpers.js). */
import {test, expect} from '@playwright/test';
import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import {join, extname, resolve} from 'node:path';
import {motor, memStorage} from '../helpers.js';
import {WK, wkAdd, TODAY, addDays} from '../../src/lib/fechas.js';

const DIST = resolve(process.env.DIST || new URL('../../dist', import.meta.url).pathname);
const MIME = {'.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.woff2': 'font/woff2', '.svg': 'image/svg+xml', '.png': 'image/png', '.json': 'application/json', '.ico': 'image/x-icon', '.webp': 'image/webp'};
let server, BASE = process.env.BASE_URL;
test.beforeAll(async () => {
  if (BASE) return;
  server = createServer(async (req, res) => {
    const p = decodeURIComponent(new URL(req.url, 'http://x').pathname), f = join(DIST, p === '/' ? 'index.html' : p);
    if (!f.startsWith(DIST)) {res.writeHead(403); return res.end()}
    try {const b = await readFile(f); res.writeHead(200, {'content-type': MIME[extname(f)] || 'application/octet-stream'}); res.end(b)} catch (e) {res.writeHead(404); res.end()}
  });
  await new Promise(r => server.listen(0, '127.0.0.1', r));
  BASE = `http://127.0.0.1:${server.address().port}/`;
});
test.afterAll(() => server && server.close());
test.use({locale: 'es-ES', timezoneId: 'Europe/Madrid', viewport: {width: 1280, height: 900}});

/* ---------- estados de avance generados con el motor ---------- */
const LOGROS = ['lectura', 'modulo', 'examen', 'domino', 'curso', 'mitad', 'ruta', 'sem4', 'sem12', 'racha8'];
function estado(kind, {visto = true} = {}) {
  const ls = memStorage(), m = motor({storage: ls}), {cu, s, D} = m, k0 = WK(), T0 = Date.now();
  const hecho = (mi, e) => {
    const mid = D.M[mi].id;
    if (e.type === 'lectura') s(`lec:${mid}:${e.T.tk}`, 1);
    else if (e.type === 'practica') s(`tc:${mid}:${e.T.tk}`, {d: TODAY(), ok: 3, n: 3, read: 0});
    else if (e.type === 'lab') s(`labc:${mid}:${e.lab}`, 1);
    else if (e.type === 'cuaderno') s(`nbc:${mid}:${e.mod}`, 1);
    else if (e.type === 'recurso') s('done:' + e.it.id, 1);
    else if (e.type === 'quiz') s(`mqa:${mid}:${e.mod}:a1`, {d: T0 - 864e5 * 20, ok: 5, n: 5, pass: true, q: [], r: []});
    else if (e.type === 'examen') s('pass:' + mid, {d: addDays(TODAY(), -9), via: 'dom', ok: 9, n: 10});
    else if (e.type === 'proyecto') s('v5ok:' + mid, 1);
  };
  if (kind === 'mitad') {
    /* cursos 1 y 2 aprobados, curso 3 a la mitad, 6 semanas cumplidas y un repaso pendiente del curso 1 */
    s('start', addDays(TODAY(), -42));
    for (const mi of [0, 1]) {s('cstart:' + D.M[mi].id, addDays(TODAY(), -40)); cu.courseStat(mi).scope.forEach(e => hecho(mi, e))}
    s('cstart:m3', addDays(TODAY(), -10));
    const c3 = cu.courseStat(2), mods = c3.st.mods.slice(0, 2).map(x => x.id);
    c3.scope.filter(e => mods.includes(e.mod)).forEach(e => hecho(2, e));
    const nx = cu.courseStat(2).next; s('last', `modulo-3/${nx.mod}/${nx.key}`); s('lastc:m3', `${nx.mod}/${nx.key}`);
    ['medio', 'completo', 'medio', 'minimo', 'medio', 'medio'].forEach((lv, i) => {const k = wkAdd(k0, i - 6); s(`wk:${k}:lv`, lv); s(`wk:${k}:ok`, 1)});
    s(`wk:${k0}:lv`, 'medio'); s(`act:${k0}:done:a`, 1);
    s('rev:m1', {step: 1, next: TODAY(), base: addDays(TODAY(), -9), last: addDays(TODAY(), -7)});
  }
  if (kind === 'reciente') {
    /* empezó hoy: una lectura del curso 1 */
    const c = cu.courseStat(0); s('cstart:m1', TODAY()); hecho(0, c.scope.find(e => e.type === 'lectura')); s('start', TODAY());
    const nx = cu.courseStat(0).next; s('last', `modulo-1/${nx.mod}/${nx.key}`); s('lastc:m1', `${nx.mod}/${nx.key}`);
  }
  if (visto) {LOGROS.forEach(id => s('cel:logro:' + id, T0 - 864e5)); D.M.forEach(x => s('cel:curso:' + x.id, T0 - 864e5)); s('cel:semana:' + k0, T0 - 864e5)}
  m.commit();
  return JSON.parse(ls.getItem('umachina-progreso-v2'));
}

/* abre la web con un estado (una sola vez por contexto; las recargas conservan lo guardado) */
async function abrir(page, hash, doc = null, {ancho, tema} = {}) {
  const errs = [];
  page.on('pageerror', e => errs.push(e.message));
  page.on('console', m => {if (m.type() === 'error') errs.push(m.text())});
  if (ancho) await page.setViewportSize({width: ancho, height: ancho < 600 ? 844 : 900});
  await page.addInitScript(d => {if (!sessionStorage.getItem('sembrado')) {localStorage.clear(); if (d) localStorage.setItem('umachina-progreso-v2', JSON.stringify(d)); sessionStorage.setItem('sembrado', '1')}}, doc);
  await page.goto(BASE + hash);
  await expect(page.locator('main h1')).toBeVisible();
  if (tema) await page.evaluate(t => {document.documentElement.dataset.theme = t}, tema);
  return errs;
}
const reg = (page, k) => page.evaluate(k => {const d = JSON.parse(localStorage.getItem('umachina-progreso-v2') || 'null'); const r = d && d.r[k]; return r && r[0] != null ? r[0] : undefined}, k);
const desborde = page => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);

test.describe('Inicio para quien empieza', () => {
  test('presentación breve con un único primer paso y la elección de ruta', async ({page}) => {
    const errs = await abrir(page, '#inicio');
    await expect(page.locator('main h1')).toHaveText('Programa de Inteligencia Artificial y Machine Learning');
    await expect(page.locator('main h1')).toHaveCount(1);
    const prim = page.locator('main .btn.primary');
    await expect(prim).toHaveCount(1);
    await expect(prim).toContainText('Empezar por el curso 1');
    expect(await prim.getAttribute('href')).toMatch(/^#modulo-1\/[\w-]+\/[\w-]+$/);
    /* como mucho tres pantallas antes del pie */
    const alto = await page.evaluate(() => document.querySelector('main').scrollHeight);
    expect(alto).toBeLessThanOrEqual(900 * 3);
    /* cómo funciona: 8 cursos y el método */
    await expect(page.locator('.camino li')).toHaveCount(8);
    for (const p of ['DECIDIR', 'CUMPLIR', 'REVISAR', 'REPETIR']) await expect(page.locator('.metodo')).toContainText(p);
    /* elegir ruta: se guarda, se marca y no convierte la presentación en «Hola de nuevo» */
    await page.getByRole('button', {name: /IA para negocio/}).click();
    await expect(page.getByRole('button', {name: /IA para negocio/})).toHaveAttribute('aria-pressed', 'true');
    expect(await reg(page, 'route')).toBe('negocio');
    await expect(page.locator('main h1')).toHaveText('Programa de Inteligencia Artificial y Machine Learning');
    expect(errs).toEqual([]);
  });

  test('«Elige tu ruta» con ancla #inicio/ruta', async ({page}) => {
    await abrir(page, '#inicio/ruta');
    await expect(page.locator('#ruta')).toBeInViewport();
  });
});

test.describe('Inicio para quien vuelve', () => {
  test('«Hola de nuevo»: Reanudar en los primeros 400 px y lleva al último elemento visitado', async ({page}) => {
    const doc = estado('mitad');
    for (const ancho of [360, 390, 1280]) {
      await page.setViewportSize({width: ancho, height: ancho < 600 ? 844 : 900});
      if (ancho === 360) await abrir(page, '#inicio', doc); else await page.reload();
      await expect(page.locator('main h1')).toHaveText('Sigue donde lo dejaste');
      const btn = page.getByRole('link', {name: /^Reanudar/});
      await expect(btn).toHaveCount(1);
      const r = await btn.boundingBox();
      expect(r.y + r.height).toBeLessThanOrEqual(400);
      expect(await btn.getAttribute('href')).toBe('#' + doc.r.last[0]);
      expect(await desborde(page)).toBeLessThanOrEqual(0);
    }
    await expect(page.locator('main .btn.primary')).toHaveCount(1);
    /* anillo y tres cifras */
    await expect(page.locator('.side [role=img]')).toHaveAttribute('aria-label', /Tu ruta, Programa completo: \d+ %/);
    await expect(page.locator('.tres > div')).toHaveCount(3);
    /* sin el listado de cursos (está en Programa) */
    await expect(page.locator('main')).not.toContainText('Producción, responsabilidad');
  });

  test('«Tu semana»: nivel, tres próximos pasos, ver más y ancla #inicio/semana', async ({page}) => {
    await abrir(page, '#inicio/semana', estado('mitad'));
    await expect(page.locator('#semana')).toBeInViewport();
    await expect(page.locator('#semana-t')).toBeFocused();
    await expect(page.locator('.pasos li')).toHaveCount(3);
    await page.getByRole('button', {name: /^Completo/}).click();
    await expect(page.getByRole('button', {name: /^Completo/})).toHaveAttribute('aria-pressed', 'true');
    expect(await reg(page, `wk:${WK()}:lv`)).toBe('completo');
    const mas = page.getByRole('button', {name: 'Ver más de tu semana'});
    await mas.click();
    await expect(page.getByRole('button', {name: 'Ver menos'})).toHaveAttribute('aria-expanded', 'true');
    await page.getByLabel('Horas de esta semana').fill('1,5');
    await page.getByLabel('Horas de esta semana').press('Tab');
    await expect.poll(() => reg(page, `wk:${WK()}:h`)).toBe(1.5);
    await page.getByRole('button', {name: 'Media hora más'}).click();
    await expect.poll(() => reg(page, `wk:${WK()}:h`)).toBe(2);
  });

  test('«Tu constancia»: la cinta empieza en tu primera semana, sin letras ni casillas vacías', async ({page}) => {
    await abrir(page, '#inicio', estado('reciente'));
    await expect(page.locator('.cinta li')).toHaveCount(1);
    await expect(page.locator('.cinta li .sr')).toContainText('(esta)');
    await expect(page.locator('.cinta')).not.toContainText(/sin cumplir/);
  });

  test('constancia con avance: 7 semanas, leyenda de color y sin letras', async ({page}) => {
    await abrir(page, '#inicio', estado('mitad'));
    await expect(page.locator('.cinta li')).toHaveCount(7);
    expect(await page.locator('.cinta .cell').allInnerTexts()).toEqual(Array(7).fill(''));
    await expect(page.locator('.leyenda li')).toHaveCount(4);
  });

  test('cerrar la semana en el sitio abre el momento de cierre «Semana cumplida»', async ({page}) => {
    const doc = estado('mitad'); delete doc.r['cel:semana:' + WK()];
    /* sin pasos suficientes esta semana: se cumple al responder «Sí» en el cierre */
    for (const k of Object.keys(doc.r)) if (k.startsWith(`act:${WK()}`)) delete doc.r[k];
    await abrir(page, '#inicio', doc);
    await page.getByRole('button', {name: /Cerrar la semana/}).click();
    await expect(page.locator('#cierre')).toBeVisible();
    await page.getByText('Sí', {exact: true}).click();
    const dlg = page.getByRole('dialog', {name: 'Semana cumplida'});
    await expect(dlg).toBeVisible({timeout: 4000});
    await expect(dlg.getByRole('button', {name: 'Seguir'})).toBeFocused();
    await dlg.getByRole('button', {name: 'Seguir'}).click();
    await expect(dlg).toBeHidden();
    expect(await reg(page, 'cel:semana:' + WK())).toBeGreaterThan(0);
    /* no se repite al volver */
    await page.reload(); await page.waitForTimeout(900);
    await expect(page.getByRole('dialog')).toBeHidden();
  });

  test('logro nuevo: un solo momento de cierre por visita', async ({page}) => {
    await abrir(page, '#inicio', estado('reciente', {visto: false}));
    const dlg = page.getByRole('dialog', {name: /Logro nuevo: Primera lectura/});
    await expect(dlg).toBeVisible({timeout: 4000});
    await expect(dlg.getByRole('link', {name: 'Seguir'})).toHaveAttribute('href', '#expediente');
    expect(await reg(page, 'cel:logro:lectura')).toBeGreaterThan(0);
    await page.keyboard.press('Escape');
    await expect(dlg).toBeHidden();
  });

  test('repasos: tres preguntas con corrección inmediata y la correcta en verde con icono', async ({page}) => {
    await abrir(page, '#inicio', estado('mitad'));
    await page.getByRole('button', {name: 'Repasar ahora'}).click();
    const ses = page.locator('.sesion');
    await expect(ses.locator('.q')).toHaveCount(3, {timeout: 8000});
    for (let i = 0; i < 3; i++) {
      await ses.locator('.q').nth(i).locator('.op').first().click();
      await expect(ses.locator('.q').nth(i).locator('.op.right')).toHaveCount(1);
      await expect(ses.locator('.q').nth(i).locator('.op.right svg')).toHaveCount(1);
    }
    await expect(ses.locator('.res')).toContainText(/de 3/);
    expect((await reg(page, 'rev:m1')).last).toBe(TODAY());
    await ses.getByRole('button', {name: 'Cerrar', exact: true}).first().click();
    await expect(page.locator('.sesion')).toHaveCount(0);
    await expect(page.locator('.ok-line')).toContainText('Repaso del curso 1 hecho hoy');
  });
});

test.describe('Mi progreso', () => {
  test('4 cifras, tabla de cursos con nota provisional, logros y documento', async ({page}) => {
    const errs = await abrir(page, '#expediente', estado('mitad'));
    await expect(page.locator('main h1')).toHaveText('Mi progreso');
    await expect(page.locator('.cifras .stat')).toHaveCount(4);
    await expect(page.locator('.ea-tb-cursos tbody tr')).toHaveCount(8);
    await expect(page.locator('.ea-tb-cursos tbody tr').nth(2)).toContainText('48 %');
    await expect(page.locator('.ea-tb-cursos tbody tr').nth(2)).toContainText('entregados');
    await expect(page.locator('.ea-tb-cursos [role=progressbar]')).toHaveCount(8);
    await expect(page.locator('main .btn.primary')).toHaveCount(1);
    /* logros: conseguidos destacados, pendientes discretos y desplegables */
    await expect(page.locator('.logros .cnt')).toHaveText(/\d+ de 10/);
    await page.getByRole('button', {name: 'Ver los 10 logros'}).click();
    const total = await page.locator('.logros li').count();
    expect(total).toBe(10);
    const borde = await page.locator('.logros li.pd .ic').first().evaluate(e => getComputedStyle(e).borderTopStyle);
    expect(borde).not.toBe('dashed');
    /* documento de progreso */
    const dl = page.waitForEvent('download');
    await page.getByRole('button', {name: 'Descargar', exact: true}).click();
    expect((await dl).suggestedFilename()).toBe('mi-progreso-elevate-academy.html');
    expect(errs).toEqual([]);
  });

  test('tus datos: exportar, importar y borrar con confirmación', async ({page}) => {
    await abrir(page, '#expediente/s-datos', estado('mitad'));
    await expect(page.locator('#s-datos')).toBeInViewport();
    const dl = page.waitForEvent('download');
    await page.getByRole('button', {name: 'Exportar (.json)'}).click();
    const f = await dl; expect(f.suggestedFilename()).toMatch(/^elevate-academy-avance-\d{4}-\d{2}-\d{2}\.json$/);
    const ruta = await f.path();
    /* compartir sin cuenta: desactivado */
    await expect(page.getByRole('switch')).toBeDisabled();
    /* borrar mi avance */
    await page.getByRole('button', {name: 'Borrar mi avance'}).click();
    await expect(page.locator('#cf-av-t')).toBeFocused();
    await page.keyboard.press('Escape');
    await expect(page.locator('#cf-av')).toHaveCount(0);
    await page.getByRole('button', {name: 'Borrar mi avance'}).click();
    await page.getByRole('button', {name: 'Sí, borrar mi avance'}).click();
    await expect(page.locator('#s-datos .msg')).toContainText('Tu avance se ha borrado');
    expect(await reg(page, 'lastc:m3')).toBeUndefined();
    await expect(page.getByText('Aún no has empezado ningún curso')).toBeVisible();
    /* importar la copia exportada lo recupera */
    await page.locator('#s-datos input[type=file]').setInputFiles(ruta);
    await expect(page.locator('#s-datos .msg')).toContainText('Importado');
    await expect(page.locator('.ea-tb-cursos tbody tr')).toHaveCount(8);
  });

  test('sin avance: estado vacío con un primer paso claro', async ({page}) => {
    await abrir(page, '#expediente');
    await expect(page.getByText('Aún no has empezado ningún curso')).toBeVisible();
    await expect(page.locator('main .btn.primary')).toHaveCount(1);
    await expect(page.locator('main .btn.primary')).toHaveText('Empezar el curso 1');
  });
});

test.describe('Sin errores ni desbordes', () => {
  for (const tema of ['light', 'dark']) for (const [hash, perfil] of [['#inicio', null], ['#inicio', 'mitad'], ['#expediente', 'mitad'], ['#expediente', null]]) {
    test(`${hash} ${perfil || 'nuevo'} ${tema}`, async ({page}) => {
      const doc = perfil ? estado(perfil) : null;
      const errs = await abrir(page, hash, doc, {ancho: 360, tema});
      for (const ancho of [360, 390, 820, 1024, 1280, 1440]) {
        await page.setViewportSize({width: ancho, height: ancho < 600 ? 844 : 900});
        await page.waitForTimeout(80);
        expect(await desborde(page), `desborde a ${ancho}`).toBeLessThanOrEqual(0);
      }
      expect(errs).toEqual([]);
    });
  }
});
