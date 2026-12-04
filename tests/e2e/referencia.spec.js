/* Pruebas Playwright del área «referencia»: Estado de la IA, Laboratorio, #lab-…, Glosario, Biblioteca, Accesibilidad
   y los arreglos de visualización de figuras y laboratorios (visual-03).
   Sirve dist/ con un servidor estático propio (o usa BASE_URL si ya hay un `npm run preview` en marcha):
     npm run build && npx playwright test tests/e2e/referencia.spec.js
     BASE_URL=http://127.0.0.1:4173/ npx playwright test tests/e2e/referencia.spec.js */
import {test, expect} from '@playwright/test';
import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import {join, extname, resolve} from 'node:path';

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

const errores = page => {const e = []; page.on('pageerror', x => e.push(String(x))); page.on('console', m => {if (m.type() === 'error') e.push(m.text())}); return e};
const ir = async (page, hash) => {await page.goto(BASE + '#' + hash); await expect(page.locator('main h1')).toHaveCount(1); await expect(page.locator('main')).toHaveAttribute('aria-busy', 'false')};
const desborde = page => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);

/* ---------- Estado de la IA ---------- */
test.describe('Estado de la IA', () => {
  test('cifras con Stat, pila ordinal, mitos legibles y perfiles con medidor de puntos', async ({page}) => {
    const err = errores(page);
    await ir(page, 'estado');
    await expect(page.locator('#cifras .stat')).toHaveCount(3);
    await expect(page.locator('#cifras .stat').first()).toContainText('47');
    await expect(page.locator('.pila li')).toHaveCount(8);
    await expect(page.locator('#mitos s')).toHaveCount(0);
    await expect(page.locator('#mitos .tag.ko').first()).toHaveText('Mito');
    await expect(page.locator('#perfiles .dots').first()).toBeVisible();
    await expect(page.locator('#reglamento li')).toHaveCount(6);
    expect(err).toEqual([]);
  });

  test('línea temporal horizontal: un solo eje, puntos con foco itinerante, tooltip y fila resaltada', async ({page}) => {
    await ir(page, 'estado');
    const pts = page.locator('.tl .pt');
    await expect(pts).toHaveCount(15);
    await expect(page.locator('.tl .pt[tabindex="0"]')).toHaveCount(1);
    await pts.first().focus();
    await expect(page.locator('.tl .tip')).toContainText('1950');
    await page.keyboard.press('ArrowRight');
    await expect(page.locator('.tl .tip')).toContainText('1956');
    await expect(page.locator('.tl .hs li.on')).toContainText('Dartmouth');
    await page.keyboard.press('End');
    await expect(page.locator('.tl .tip')).toContainText('2026');
    /* un único eje de años: sin décadas repetidas */
    const anios = await page.locator('.tl svg .yr').allTextContents();
    expect(new Set(anios).size).toBe(anios.length);
    await page.locator('.tl details summary').click();
    await expect(page.locator('.tl details table tbody tr')).toHaveCount(7);
  });

  test('línea temporal vertical en móvil, con todas las eras visibles', async ({page}) => {
    await page.setViewportSize({width: 390, height: 844});
    await ir(page, 'estado');
    await expect(page.locator('.tl .pts')).toHaveCount(0);
    await expect(page.locator('.tl .lista.vert')).toBeVisible();
    for (const n of ['IA simbólica', 'Sistemas expertos', 'ML estadístico', 'Deep learning', 'Transformers y LLM']) await expect(page.locator('.tl .g-t', {hasText: n})).toBeVisible();
    expect(await desborde(page)).toBeLessThanOrEqual(0);
  });

  test('en oscuro, eras contiguas distinguibles (relleno distinto y borde visible)', async ({page}) => {
    await ir(page, 'estado');
    await page.evaluate(() => document.documentElement.dataset.theme = 'dark');
    const f = await page.locator('.tl svg > rect').evaluateAll(r => r.map(x => getComputedStyle(x).fill));
    expect(f.length).toBe(7);
    for (let i = 1; i < f.length; i++) expect(f[i], `eras ${i - 1} y ${i}`).not.toBe(f[i - 1]);
    const stroke = await page.locator('.tl rect.era').first().evaluate(x => getComputedStyle(x).stroke);
    expect(stroke).not.toBe('none');
  });
});

/* ---------- Laboratorio y #lab-… ---------- */
test.describe('Laboratorio', () => {
  test('rejilla de once tarjetas ordenada por curso, con «Probado» al tocar uno', async ({page}) => {
    const err = errores(page);
    await ir(page, 'laboratorio');
    const cards = page.locator('.rej li');
    await expect(cards).toHaveCount(11);   // v7: «Economía unitaria» (curso 1)
    const cursos = (await page.locator('.rej .cur .n').allTextContents()).map(Number);
    expect(cursos).toEqual([...cursos].sort((a, b) => a - b));
    await expect(page.locator('.rej .badge')).toHaveCount(0);
    await ir(page, 'lab-temp');
    await page.locator('.lab-host input[data-k=t]').click();
    await ir(page, 'laboratorio');
    await expect(page.locator('.rej li', {hasText: 'Temperatura'}).locator('.badge')).toHaveText(/Probado/);
    await expect(page.locator('.cnt')).toContainText('1 de 11');
    expect(err).toEqual([]);
  });

  test('cabecera compacta: el laboratorio empieza en la primera pantalla', async ({page}) => {
    for (const [w, h] of [[1440, 900], [390, 844]]) {
      await page.setViewportSize({width: w, height: h});
      await ir(page, 'lab-gd');
      const top = await page.locator('.lab-host').evaluate(e => e.getBoundingClientRect().top + scrollY);
      expect(top / h).toBeLessThan(w > 800 ? .45 : .75);
      const cab = await page.locator('.cab').evaluate(e => e.offsetHeight);
      expect(cab).toBeLessThan(w > 800 ? 300 : 420);
    }
    await expect(page.locator('main h1')).toHaveText('Descenso de gradiente');
    await expect(page.locator('nav[aria-label="Otros laboratorios"] a')).toHaveCount(3);
  });
});

/* ---------- Glosario y Biblioteca ---------- */
test.describe('Glosario', () => {
  test('busca sin tildes, cuenta, resalta y tiene estado vacío diseñado', async ({page}) => {
    const err = errores(page);
    await ir(page, 'glosario');
    await expect(page.locator('.gr h2').first()).toContainText('A');
    await page.fill('#gq', 'regresion');
    await expect(page.locator('.it').first()).toBeVisible();
    await expect(page.locator('.it mark').first()).toBeVisible();
    await expect(page.locator('#gq-n')).toContainText('de 352');
    await page.fill('#gq', 'zzzxq');
    await expect(page.locator('.empty')).toContainText('Ningún término');
    await page.getByRole('button', {name: 'Borrar la búsqueda'}).last().click();
    await expect(page.locator('.it')).toHaveCount(352);
    await expect(page.locator('#gq')).toBeFocused();
    expect(err).toEqual([]);
  });

  test('índice A–Z fijo que lleva a cada letra', async ({page}) => {
    await ir(page, 'glosario');
    await page.locator('.letras a', {hasText: /^R$/}).click();
    await expect(page.locator('#gh-R')).toBeFocused();
    const top = await page.locator('.letras').evaluate(e => e.getBoundingClientRect().top);
    expect(top).toBeGreaterThanOrEqual(0);
  });
});

test.describe('Biblioteca', () => {
  test('estantes, filtro, búsqueda y estado vacío', async ({page}) => {
    await ir(page, 'biblioteca');
    await expect(page.locator('.est')).toHaveCount(5);
    await page.getByRole('button', {name: /^Para estar al día/}).click();
    await expect(page.locator('.est')).toHaveCount(1);
    await page.fill('#bq', 'qqqzz');
    await expect(page.locator('.empty')).toBeVisible();
    await page.getByRole('button', {name: 'Ver toda la biblioteca'}).click();
    await expect(page.locator('.est')).toHaveCount(5);
    await expect(page.locator('.est a[target=_blank]').first()).toHaveAttribute('rel', /noopener/);
  });
});

test('Accesibilidad: declaración de la versión 6', async ({page}) => {
  await ir(page, 'accesibilidad');
  await expect(page.locator('main')).toContainText('versión 6');
  await expect(page.locator('main')).toContainText('Parcialmente conforme');
});

/* ---------- visualización de datos en los laboratorios (visual-03) ---------- */
test.describe('Laboratorios: visualización', () => {
  test('recuperación: umbral 0,5 dibujado, escala 0–1, barras planas y mapa con tooltip', async ({page}) => {
    await ir(page, 'lab-retrieval');
    await expect(page.locator('.rt-sc .u')).toHaveText('0,5');
    const bg = await page.locator('.rt-l li.top .rb i').first().evaluate(e => getComputedStyle(e).backgroundImage);
    expect(bg).toBe('none');
    await page.locator('.rt-m').focus();
    await expect(page.locator('.rt-m .ctip')).toBeVisible();
  });

  test('bucle del agente: barra apilada con instrucciones, pregunta e historial', async ({page}) => {
    await ir(page, 'lab-agentloop');
    await page.click('[data-a=all]');
    await expect(page.locator('.ag-t')).toHaveCount(3);
    await expect(page.locator('.ag-t').last().locator('i')).toHaveCount(3);
    await expect(page.locator('.ag-n').last()).toContainText('tokens');
    await page.click('.tgl[data-t=cache]');
    await expect(page.locator('.ag-sys.cache')).not.toHaveCount(0);
  });

  test('equidad (v7): métricas con intervalo de confianza, cinco definiciones y modo «Tus datos» con CSV', async ({page}) => {
    await ir(page, 'lab-fairness');
    await expect(page.locator('.fr tbody tr').first()).toContainText(',');
    await expect(page.locator('.fr .ci').first()).toBeVisible();
    await expect(page.locator('.checks [role=listitem]')).toHaveCount(5);
    await expect(page.locator('.lab textarea, .lab input[type=file]').first()).toBeAttached();
  });

  test('sobreajuste: polinomio en tinta, «grado elegido», leyenda por panel y tooltip con teclado', async ({page}) => {
    await ir(page, 'lab-overfit');
    await expect(page.locator('.of-e svg')).toContainText('grado elegido: 3');
    await expect(page.locator('.of-k')).toHaveCount(2);
    const fit = await page.locator('.of-m .fit').evaluate(e => getComputedStyle(e).stroke);
    const ink = await page.evaluate(() => getComputedStyle(document.body).color);
    expect(fit).toBe(ink);
    await page.locator('.of-e').focus();
    await page.keyboard.press('Home');
    await expect(page.locator('.of-e .ctip')).toContainText('Grado 0');
  });

  test('atención: cada fila suma 100 y la matriz cabe a 360 px', async ({page}) => {
    await page.setViewportSize({width: 360, height: 800});
    await ir(page, 'lab-attn');
    const sumas = await page.locator('.at-mt tbody tr').evaluateAll(rs => rs.map(r => [...r.querySelectorAll('td:not(.msk)')].reduce((a, td) => a + Number(td.textContent), 0)));
    expect(sumas.every(s => s === 100)).toBe(true);
    const [sw, cw] = await page.locator('.at-mt').evaluate(t => [t.parentElement.scrollWidth, t.parentElement.clientWidth]);
    expect(sw).toBeLessThanOrEqual(cw);
  });

  test('temperatura: logits con coma decimal y probabilidades con un decimal fijo', async ({page}) => {
    await ir(page, 'lab-temp');
    await expect(page.locator('[data-z="0"]')).toHaveValue('3,1');
    await page.fill('[data-z="0"]', '5,5');
    await expect(page.locator('.lt-t tbody tr').first().locator('.lt-b b')).toHaveText(/^\d+,\d\s%$/);
    await expect(page.locator('.lt-t tbody tr').nth(2).locator('.lt-b b')).toHaveText(/^\d+,\d\s%$/);
  });

  test('red neuronal: curva de pérdida con eje y tabla; entrena sin errores', async ({page}) => {
    const err = errores(page);
    await ir(page, 'lab-playground');
    await page.click('[data-a=run]');
    await page.waitForTimeout(1200);
    await page.click('[data-a=run]');
    await expect(page.locator('.pg-h .mini-ax').first()).toBeVisible();
    await page.getByText('Ver la pérdida en una tabla').click();
    await expect(page.locator('.pg-tb tbody tr').first()).toBeVisible();
    expect(err).toEqual([]);
  });
});

/* ---------- barrido: anchos, temas, errores y desbordes ---------- */
test('barrido de las vistas de referencia: 6 anchos × 2 temas sin errores ni desbordes', async ({page}) => {
  test.setTimeout(240_000);
  const err = errores(page);
  for (const w of [360, 390, 820, 1024, 1280, 1440]) {
    await page.setViewportSize({width: w, height: 900});
    for (const v of ['estado', 'laboratorio', 'lab-fairness', 'lab-retrieval', 'glosario', 'biblioteca', 'accesibilidad']) {
      for (const tema of ['light', 'dark']) {
        await ir(page, v);
        await page.evaluate(t => document.documentElement.dataset.theme = t, tema);
        await page.waitForTimeout(150);
        expect(await desborde(page), `${v} a ${w} px en ${tema}`).toBeLessThanOrEqual(0);
      }
    }
  }
  expect(err).toEqual([]);
});
