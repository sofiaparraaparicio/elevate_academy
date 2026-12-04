/* Pruebas Playwright del área «curso»: Programa (#plan: cursos, rutas por perfil, calendario, requisitos y coste) y página del
   curso (#modulo-N: cabecera, temario, pestañas, Calificaciones, Notas, Recursos y momento de cierre).
   Sirve dist/ con un servidor estático propio (o usa BASE_URL si ya hay un `npm run preview` o `npm run dev` en marcha):
     npm run build && npx playwright test tests/e2e/curso.spec.js
     BASE_URL=http://127.0.0.1:4173/ npx playwright test tests/e2e/curso.spec.js
   Los estados de avance se generan con el motor real (tests/helpers.js). */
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
function estado(kind) {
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
  if (kind === 'mitad' || kind === 'casi') {
    /* cursos 1 y 2 aprobados; curso 3 con los módulos 1 y 2 hechos y un intento no aprobado en el 3 */
    s('start', addDays(TODAY(), -42)); s('pace', 8);
    for (const mi of [0, 1]) {s('cstart:' + D.M[mi].id, addDays(TODAY(), -40)); cu.courseStat(mi).scope.forEach(e => hecho(mi, e))}
    s('cstart:m3', addDays(TODAY(), -10));
    const c3 = cu.courseStat(2), mods = c3.st.mods.slice(0, 2).map(x => x.id);
    c3.scope.filter(e => mods.includes(e.mod)).forEach(e => hecho(2, e));
    s(`mqa:m3:${c3.st.mods[2].id}:a2`, {d: T0 - 864e5, ok: 2, n: 5, pass: false, q: [], r: []});
    const nx = cu.courseStat(2).next; s('last', `modulo-3/${nx.mod}/${nx.key}`); s('lastc:m3', `${nx.mod}/${nx.key}`);
    s(`wk:${wkAdd(k0, -1)}:ok`, 1);
    D.M.forEach(x => s('cel:curso:' + x.id, T0 - 864e5));
  }
  if (kind === 'casi') {
    /* curso 4: todo hecho salvo el proyecto (el último criterio de la rúbrica sin valorar) */
    const c = cu.courseStat(3); s('cstart:m4', addDays(TODAY(), -20));
    c.scope.filter(e => e.type !== 'proyecto').forEach(e => hecho(3, e));
    cu.rubCrit(3).forEach((x, j) => {if (j) s(`rub:m4:${j}`, 2)});
    s('cel:curso:m4', null);
  }
  m.commit();
  return JSON.parse(ls.getItem('umachina-progreso-v2'));
}
const horas = kind => {const ls = memStorage(), m = motor({storage: ls}); return {prog: Math.round(m.cu.horasPrograma()), m3: Math.round(m.cu.horasCurso(2))}};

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
const reg = (page, k, key = 'umachina-progreso-v2') => page.evaluate(([k, key]) => {const d = JSON.parse(localStorage.getItem(key) || 'null'); const r = d && d.r[k]; return r && r[0] != null ? r[0] : undefined}, [k, key]);
const desborde = page => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);

test.describe('Programa', () => {
  test('cabecera compacta con una sola cifra de horas, 8 cursos y un único botón principal', async ({page}) => {
    const errs = await abrir(page, '#plan', estado('mitad'));
    await expect(page.locator('main h1')).toHaveCount(1);
    const h = horas();
    await expect(page.locator('.hechos')).toContainText(`unas ${h.prog} h`);
    /* la misma cifra en la tarjeta de la ruta y la del curso 3 en su fila */
    await expect(page.locator('.ruta.on .cifras')).toContainText(`${h.prog}`);
    await expect(page.locator('#cc-m3 .meta')).toContainText(`${h.m3} h`);
    await expect(page.locator('ol.cursos > li')).toHaveCount(8);
    await expect(page.locator('main .btn.primary')).toHaveCount(1);
    await expect(page.locator('#cc-m3 .btn.primary')).toHaveText('Reanudar');
    await expect(page.locator('#cc-m1 .badge')).toContainText('Completado');
    await expect(page.locator('#cc-m3 [role=progressbar]')).toHaveCount(1);
    expect(await page.locator('#cc-m3 .btn.primary').getAttribute('href')).toMatch(/^#modulo-3\/m3-s3\//);
    expect(errs).toEqual([]);
  });

  test('persona nueva: el único primario es «Empezar el curso 1»', async ({page}) => {
    await abrir(page, '#plan');
    await expect(page.locator('main .btn.primary')).toHaveCount(1);
    await expect(page.locator('main .btn.primary')).toHaveText('Empezar el curso 1');
  });

  test('elegir una ruta: se guarda, se marca, se anuncia y la lista lo refleja', async ({page}) => {
    await abrir(page, '#plan/rutas', estado('mitad'));
    await expect(page.locator('#rutas')).toBeInViewport();
    const b = page.locator('.ruta', {hasText: 'IA para negocio'}).getByRole('button');
    await b.click();
    await expect(b).toHaveAttribute('aria-pressed', 'true');
    expect(await reg(page, 'route')).toBe('negocio');
    await expect(page.locator('.rutas + .msg')).toContainText('IA para negocio y producto');
    await expect(page.locator('#cc-m4')).toContainText('Fuera de tu ruta');   // v7: la ruta de negocio incluye la prueba A/B del curso 3
    /* perfiles profesionales en cada ruta */
    await expect(page.locator('.ruta', {hasText: 'Ciencia de datos'}).locator('.perf')).toContainText('Análisis de datos');
  });

  test('calendario: ritmo, tooltip con el teclado y tabla alternativa; vertical en móvil', async ({page}) => {
    await abrir(page, '#plan/calendario', estado('mitad'));
    await expect(page.locator('#calendario')).toBeInViewport();
    const eta0 = await page.locator('.eta').textContent();
    await page.locator('#ritmo').fill('20');
    await expect(page.locator('.eta')).not.toHaveText(eta0);
    await expect.poll(() => reg(page, 'pace')).toBe(20);
    const barra = page.locator('.gantt .barra').first();
    await barra.focus();
    await expect(page.locator('.gantt [role=tooltip].open')).toContainText('te quedan');
    await page.getByText('Ver los datos en una tabla').click();
    await expect(page.locator('.datos tbody tr')).toHaveCount(8);
    await page.setViewportSize({width: 390, height: 844});
    await expect(page.locator('.gantt')).toBeHidden();
    await expect(page.locator('ol.vert > li')).toHaveCount(8);
    expect(await desborde(page)).toBeLessThanOrEqual(0);
  });

  test('sin desbordes ni errores de 360 a 1440, en claro y en oscuro', async ({page}) => {
    const errs = await abrir(page, '#plan', estado('mitad'), {ancho: 360});
    for (const w of [360, 390, 820, 1024, 1280, 1440]) for (const t of ['light', 'dark']) {
      await page.setViewportSize({width: w, height: 900}); await page.evaluate(t => {document.documentElement.dataset.theme = t}, t);
      expect(await desborde(page), `${w} ${t}`).toBeLessThanOrEqual(0);
    }
    expect(errs).toEqual([]);
  });
});

test.describe('Página del curso', () => {
  test('cabecera compacta, temario en la primera pantalla y el módulo actual abierto', async ({page}) => {
    for (const ancho of [390, 1280]) {
      const p = await page.context().newPage();
      const errs = await abrir(p, '#modulo-3', estado('mitad'), {ancho});
      await expect(p.locator('main h1')).toHaveCount(1);
      await expect(p.locator('main .btn.primary')).toHaveCount(1);
      await expect(p.locator('main .btn.primary')).toHaveText('Reanudar');
      const top = await p.locator('#md-m3-s1').evaluate(el => el.getBoundingClientRect().top);
      expect(top, `temario a ${ancho}`).toBeLessThan(ancho < 600 ? 844 : 600);
      await expect(p.locator('#md-m3-s3')).toHaveAttribute('open', '');
      await expect(p.locator('#md-m3-s3 .sig')).toContainText('Te toca');
      await expect(p.locator('.cab .est')).toContainText('Nota provisional');
      expect(errs).toEqual([]);
      await p.close();
    }
  });

  test('pestañas: URL sin entrada nueva, foco en la pestaña, teclado y panel a la vista', async ({page}) => {
    await abrir(page, '#modulo-3', estado('mitad'));
    const n = await page.evaluate(() => history.length);
    await page.mouse.wheel(0, 1600); await page.waitForTimeout(200);
    await page.locator('#ct-calificaciones').click();
    await expect(page).toHaveURL(/#modulo-3\/calificaciones$/);
    await expect(page.locator('#ct-calificaciones')).toBeFocused();
    const top = await page.locator('#ct-panel').evaluate(el => el.getBoundingClientRect().top);
    expect(top).toBeGreaterThanOrEqual(0); expect(top).toBeLessThan(300);
    await page.keyboard.press('ArrowRight');
    await expect(page).toHaveURL(/#modulo-3\/notas$/);
    await expect(page.locator('#ct-notas')).toBeFocused();
    expect(await page.evaluate(() => history.length)).toBe(n);
    /* un enlace a otra pestaña desde fuera también la abre */
    await page.goto(BASE + '#modulo-3/recursos');
    await expect(page.locator('#ct-recursos')).toHaveAttribute('aria-selected', 'true');
  });

  test('calificaciones: bala por elemento, pesos enteros que suman 100, nota provisional y reajuste', async ({page}) => {
    await abrir(page, '#modulo-3/calificaciones', estado('mitad'));
    await expect(page.locator('.resumen')).toContainText('Nota provisional');
    const filas = page.locator('.lista > li');
    const n = await filas.count(); expect(n).toBeGreaterThan(3);
    await expect(page.locator('.lista .bullet')).toHaveCount(n);
    const pesos = await page.locator('.lista .peso').allTextContents();
    expect(pesos.reduce((s0, t) => s0 + parseInt(t.replace(/\D/g, ''), 10), 0)).toBe(100);
    await expect(filas.first()).toContainText('Aprobado');
    await page.getByRole('button', {name: 'Reajustar mis fechas'}).click();
    await expect(page.locator('.adj [role=status]')).toContainText('Fechas reajustadas');
    expect(await reg(page, 'cdl:m3')).toBeTruthy();
    /* móvil: formato compacto */
    await page.setViewportSize({width: 360, height: 800});
    const alto = await filas.first().evaluate(el => el.getBoundingClientRect().height);
    expect(alto).toBeLessThan(140);
    expect(await desborde(page)).toBeLessThanOrEqual(0);
  });

  test('práctica libre: corrección al momento con la correcta en verde', async ({page}) => {
    await abrir(page, '#modulo-3/calificaciones', estado('mitad'));
    await page.getByRole('button', {name: /Empezar: 8 preguntas/}).click();
    const q = page.locator('.pq').first();
    await q.locator('.op').first().click();
    await expect(q.locator('.op.ok')).toHaveCount(1);
    await expect(q.locator('.op.ok .tag')).toHaveText('Correcta');
    await expect(page.locator('.prog')).toContainText('Llevas 1 de 8');
  });

  test('notas: se guardan solas', async ({page}) => {
    await abrir(page, '#modulo-3/notas', estado('mitad'));
    await page.locator('textarea').fill('Repasar Bayes antes del cuestionario');
    await expect.poll(() => reg(page, 'n:m3', 'umachina-notas-v2'), {timeout: 4000}).toBe('Repasar Bayes antes del cuestionario');
    await page.reload();
    await expect(page.locator('textarea')).toHaveValue('Repasar Bayes antes del cuestionario');
  });

  test('recursos: agrupados y plegados, filtro, marca de hecho y anclas antiguas', async ({page}) => {
    await abrir(page, '#modulo-3/recursos', estado('mitad'), {ancho: 390});
    const alto = await page.evaluate(() => document.querySelector('main').scrollHeight);
    expect(alto).toBeLessThan(844 * 6);
    await expect(page.locator('details.gr')).not.toHaveCount(0);
    await page.locator('.seg label', {hasText: 'Pendiente'}).click();
    const abierto = page.locator('details.gr[open]').first();
    const it = abierto.locator('li.it').first();
    const id = (await it.getAttribute('id')).slice(2);
    await it.locator('.ck input').click(); /* con «Pendiente», el recurso hecho sale de la lista */
    await expect.poll(() => reg(page, 'done:' + id)).toBe(1);
    /* #modulo-3/s-entre abre la preparación de entrevistas */
    await page.goto(BASE + '#modulo-3/s-entre');
    await expect(page.locator('#s-entre')).toHaveAttribute('open', '');
    await expect(page.locator('#s-entre .iv').first()).toBeVisible();
    /* filtro por tipo de pregunta */
    const tipos = page.locator('.ivf label');
    if (await tipos.count() > 2) {const tot = await page.locator('.iv').count(); await tipos.nth(1).click(); expect(await page.locator('.iv').count()).toBeLessThan(tot)}
    /* glosario del curso con buscador */
    await page.locator('#rec-gl > summary').click();
    await page.locator('#rec-gl input[type=search]').fill('bayes');
    expect(await page.locator('.gl > div').count()).toBeGreaterThan(0);
  });

  test('momento de cierre al completar el curso mientras estás en su página', async ({page}) => {
    await abrir(page, '#modulo-4/calificaciones', estado('casi'));
    await expect(page.locator('dialog[open]')).toHaveCount(0);
    /* el último criterio llega desde otra pestaña (evento storage) */
    await page.evaluate(() => {
      const k = 'umachina-progreso-v2', d = JSON.parse(localStorage.getItem(k)), old = localStorage.getItem(k);
      d.r['rub:m4:0'] = [2, Date.now(), 'otra']; const nw = JSON.stringify(d); localStorage.setItem(k, nw);
      window.dispatchEvent(new StorageEvent('storage', {key: k, oldValue: old, newValue: nw, storageArea: localStorage}));
    });
    await expect(page.locator('dialog[open]')).toContainText('Curso 4 completado');
    expect(await reg(page, 'cel:curso:m4')).toBeTruthy();
  });

  test('sin desbordes ni errores en las cuatro pestañas, de 360 a 1440, en claro y en oscuro', async ({page}) => {
    const errs = await abrir(page, '#modulo-3', estado('mitad'), {ancho: 360});
    for (const tab of ['', '/calificaciones', '/notas', '/recursos']) {
      await page.goto(BASE + '#modulo-3' + tab); await expect(page.locator('main h1')).toBeVisible();
      for (const w of [360, 390, 820, 1024, 1280, 1440]) for (const t of ['light', 'dark']) {
        await page.setViewportSize({width: w, height: 900}); await page.evaluate(t => {document.documentElement.dataset.theme = t}, t);
        expect(await desborde(page), `${tab} ${w} ${t}`).toBeLessThanOrEqual(0);
      }
    }
    expect(errs).toEqual([]);
  });
});
