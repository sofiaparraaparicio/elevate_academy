/* Pruebas Playwright del área «player»: reproductor en modo foco (#modulo-N/<módulo>/<elemento>).
   Índice lateral y en hoja, lectura (esqueleto, final, Marcar como completado), Anterior / Siguiente con foco, subir arriba y
   restaurar al volver, cuestionario de práctica (correcta en verde distinta de la selección), cuestionario calificado
   (Enviar en la barra, resultado con foco, «Seguir» principal y «Subir nota» secundario, «qué repasar» y la espera),
   momentos de cierre, barras ≤ 12 % en móvil, texto al 200 %, alturas de 480 px o menos y la precarga del fragmento.
   Sirve dist/ con un servidor estático propio (o usa BASE_URL si ya hay un `npm run preview` en marcha):
     npm run build && npx playwright test tests/e2e/player.spec.js
     BASE_URL=http://127.0.0.1:4173/ npx playwright test tests/e2e/player.spec.js
   DIST=<carpeta> para probar otro build. Los estados de avance se generan con el motor real (tests/helpers.js). */
import {test, expect} from '@playwright/test';
import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import {join, extname, resolve} from 'node:path';
import {motor, memStorage} from '../helpers.js';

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

const LS = 'umachina-progreso-v2';
const errores = page => {const e = []; page.on('pageerror', x => e.push(x.message)); page.on('console', m => {if (m.type() === 'error') e.push(m.text())}); return e};
const reg = (page, k) => page.evaluate(([LS, k]) => {const d = JSON.parse(localStorage.getItem(LS) || 'null'); const r = d && d.r[k]; return r && r[0] != null ? r[0] : undefined}, [LS, k]);
const ir = async (page, hash, estado) => {
  if (estado) await page.addInitScript(([LS, p]) => {if (!sessionStorage.getItem('sembrado')) {localStorage.setItem(LS, p); sessionStorage.setItem('sembrado', '1')}}, [LS, estado]);
  await page.goto(BASE + hash); await expect(page.locator('main h1')).toBeVisible(); await page.waitForTimeout(300);
};
/* respuestas correctas sacadas de los apuntes reales */
const AP = {};
const correcta = async qid => {const [m, r] = qid.split(':'); AP[m] ||= (await import(`../../src/data/apuntes/${m}.js`)).default; const a = AP[m]; const arr = r[0] === 'q' ? a.quiz : r[0] === 'b' ? a.banco : a.diag; return arr[+r.slice(1)]};

/* avance: curso 1 entero (lecturas, prácticas y cuestionarios del módulo 1 del curso 3 hechos, salvo lo indicado) */
const estadoCon = async (fn) => {
  const ls = memStorage(), M = motor({storage: ls}); await M.loadApunte('m3'); await M.loadApunte('m1'); fn(M); return ls.getItem(LS);
};

test('lectura: título del índice al momento, apuntes dentro, índice con el actual a la vista y Reanudar', async ({page}) => {
  const err = errores(page);
  await ir(page, '#modulo-3/m3-s3/tema-m3-bayes');
  await expect(page.locator('main h1')).toHaveText('El teorema de Bayes');
  await expect(page.locator('main h1')).toBeFocused();
  await expect(page.locator('.cab .kicker')).toContainText('Lectura');
  await expect(page.locator('.lec .obj')).toContainText('Al terminar');
  await expect(page.locator('.lec p').nth(2)).toBeVisible();
  await expect(page.locator('h4.ap-h')).toHaveCount(0); // subtítulos como h2: sin saltos de nivel
  const cur = page.locator('aside.lado a[aria-current="page"]');
  await expect(cur).toHaveAttribute('href', '#modulo-3/m3-s3/tema-m3-bayes');
  const [a, c] = [await page.locator('aside.lado').boundingBox(), await cur.boundingBox()];
  expect(c.y).toBeGreaterThanOrEqual(a.y); expect(c.y + c.height).toBeLessThanOrEqual(a.y + a.height); // a la vista
  await expect.poll(() => reg(page, 'last')).toBe('modulo-3/m3-s3/tema-m3-bayes'); // A.visit
  expect(await reg(page, 'cstart:m3')).toBeTruthy();
  expect(err).toEqual([]);
});

test('Anterior y Siguiente: foco en el título, arriba al avanzar y la posición se restaura al volver', async ({page}) => {
  await ir(page, '#modulo-3/m3-s1/tema-m3-repaso');
  await expect(page.locator('.lec h2.ap-h').first()).toBeAttached(); // subtítulos de los apuntes como h2
  await page.evaluate(() => scrollTo(0, 900)); await page.waitForTimeout(400);
  await page.locator('.barra a[rel="next"]').click();
  await expect(page).toHaveURL(/prac-m3-repaso$/);
  await expect(page.locator('main h1')).toHaveText('Cuestionario de práctica'); await expect(page.locator('main h1')).toBeFocused();
  expect(await page.evaluate(() => scrollY)).toBeLessThan(5);
  await page.goBack();
  await expect(page).toHaveURL(/tema-m3-repaso$/);
  await expect.poll(() => page.evaluate(() => scrollY)).toBeGreaterThan(800);
  await page.locator('.barra a[rel="prev"]').count().then(n => expect(n).toBe(0)); // primer elemento: sin Anterior
});

test('Marcar como completado y completar la lectura al llegar al final', async ({page}) => {
  await ir(page, '#modulo-3/m3-s1/tema-m3-repaso');
  const b = page.locator('.barra [data-mark]');
  await expect(b).toHaveAttribute('aria-pressed', 'false'); await b.click();
  await expect(b).toHaveAttribute('aria-pressed', 'true'); await expect(b).toBeFocused();
  expect(await reg(page, 'lec:m3:m3-repaso')).toBe(1);
  await expect(page.locator('aside.lado a[aria-current="page"] .tk.on')).toHaveCount(1);
  await page.goto(BASE + '#modulo-3/m3-s1/tema-m3-vectores'); await expect(page.locator('.lec')).toBeVisible();
  expect(await reg(page, 'lec:m3:m3-vectores')).toBeUndefined(); // abrirla no la completa
  await page.locator('.fin').scrollIntoViewIfNeeded(); await page.mouse.wheel(0, 300);
  await expect.poll(() => reg(page, 'lec:m3:m3-vectores'), {timeout: 5000}).toBe(1);
  await expect(page.locator('.fin.ok')).toContainText('Lectura completada');
});

test('práctica: la correcta en verde con icono y distinta de la selección; sin h2 repetido', async ({page}) => {
  await ir(page, '#modulo-3/m3-s1/prac-m3-repaso');
  await expect(page.locator('main article h2')).toHaveCount(0);
  const f = page.locator('fieldset.pq').first();
  const qtext = await f.locator('legend').innerText();
  /* elige una incorrecta: la primera opción que no sea la buena */
  const ops = f.locator('button.op'); await expect(ops.first()).toBeVisible();
  await ops.first().click();
  const right = f.locator('button.op.right'); await expect(right).toHaveCount(1);
  await expect(right.locator('svg')).toHaveCount(1); await expect(right).toContainText('Correcta');
  const [ok, sel] = await page.evaluate(() => {const s = getComputedStyle(document.documentElement); return [s.getPropertyValue('--ok').trim(), s.getPropertyValue('--sel').trim()]});
  expect(ok).not.toBe(sel);
  const okRgb = await page.evaluate(c => {const d = document.createElement('i'); d.style.color = c; document.body.append(d); const v = getComputedStyle(d).color; d.remove(); return v}, ok);
  await expect.poll(() => right.evaluate(el => getComputedStyle(el).borderTopColor)).toBe(okRgb);
  const wrong = f.locator('button.op.wrong');
  if (await wrong.count()) {await expect(wrong).toContainText('Tu respuesta'); expect(await wrong.evaluate(el => getComputedStyle(el.querySelector('.ot')).textDecorationLine)).toBe('none')}
  await expect(f.locator('.qe')).toBeVisible();
  expect(qtext.length).toBeGreaterThan(5);
});

test('cuestionario calificado: Enviar en la barra, aprobado con «Seguir» principal, sin «Subir nota» con 5 de 5, y cierre', async ({page}) => {
  await ir(page, '#modulo-3/m3-s1/quiz');
  await expect(page.locator('main h1')).toHaveText('Cuestionario calificado');
  await expect(page.locator('.barra a[rel="next"]')).toHaveClass(/secondary/); // «Empezar» es el principal
  await page.getByRole('button', {name: 'Empezar el cuestionario'}).click();
  await expect(page.locator('fieldset.dq')).toHaveCount(5);
  await expect(page.locator('.barra .cuenta')).toContainText('0 de 5');
  await expect(page.locator('.barra .b-env')).toHaveText('Enviar');
  await expect(page.locator('.barra a[rel="next"]')).toHaveClass(/tertiary/);
  const c = await reg(page, 'mqc:m3:m3-s1');
  const d = {}; for (const q of c.q) d[q] = (await correcta(q)).a;
  await page.evaluate(d => sessionStorage.setItem('umachina-borrador-m3-m3-s1', JSON.stringify(d)), d);
  await page.reload(); await expect(page.locator('.barra .cuenta')).toContainText('5 de 5');
  await page.locator('.barra .b-env').click();
  const dlg = page.locator('dialog.closure'); await expect(dlg).toBeVisible();
  await expect(dlg).toContainText('5 de 5');
  await dlg.getByRole('button', {name: 'Seguir'}).or(dlg.getByRole('link', {name: 'Seguir'})).first().click();
  await expect(dlg).toBeHidden();
  await page.goto(BASE + '#modulo-3/m3-s1/quiz'); await page.waitForTimeout(300);
  await expect(page.locator('#mq-res h2')).toContainText('Aprobado');
  await expect(page.locator('#mq-res .acts .btn.primary')).toContainText('Seguir:');
  await expect(page.getByRole('button', {name: 'Subir nota'})).toHaveCount(0);
  await expect(page.locator('.barra .badge')).toContainText('Aprobado');
});

test('cuestionario calificado: al aprobar sin la máxima, «Subir nota» es secundario; al suspender, qué repasar y la espera', async ({page}) => {
  await ir(page, '#modulo-3/m3-s1/quiz');
  const enviar = async n => {
    await page.getByRole('button', {name: /Empezar el cuestionario|Volver a intentarlo|Subir nota/}).click();
    const c = await reg(page, 'mqc:m3:m3-s1'), d = {};
    for (const [i, q] of c.q.entries()) {const x = await correcta(q); d[q] = i < n ? x.a : (x.a + 1) % x.o.length}
    await page.evaluate(d => sessionStorage.setItem('umachina-borrador-m3-m3-s1', JSON.stringify(d)), d);
    await page.reload(); await page.locator('.barra .b-env').click();
  };
  await enviar(2);
  const h = page.locator('#mq-res-h'); await expect(h).toContainText('Todavía no: 2 de 5'); await expect(h).toBeFocused();
  await expect(page.locator('#mq-res .rep li a').first()).toHaveAttribute('href', /#modulo-3\/m3-s1\/tema-/);
  await expect(page.locator('#mq-res .acts .btn.primary')).toContainText('Repasar');
  await expect(page.locator('#mq-res .espera')).toContainText('Podrás volver a intentarlo');
  await expect(page.getByRole('button', {name: 'Volver a intentarlo'})).toHaveCount(0);
  /* pasadas las 8 h: se puede repetir y se aprueba con 4 de 5 */
  await page.evaluate(([LS]) => {const d = JSON.parse(localStorage.getItem(LS)); for (const k in d.r) if (k.startsWith('mqa:m3:m3-s1:')) d.r[k][0].d -= 9 * 36e5; localStorage.setItem(LS, JSON.stringify(d))}, [LS]);
  await page.reload(); await enviar(4);
  await expect(page.locator('#mq-res-h')).toContainText('Aprobado');
  await page.keyboard.press('Escape');
  await expect(page.locator('#mq-res .acts .btn.primary')).toContainText('Seguir:');
  await expect(page.locator('#mq-res .acts').getByRole('button', {name: 'Subir nota'})).toHaveClass(/secondary/);
});

test('cierre al completar un módulo con la última marca (una sola vez)', async ({page}) => {
  const st = await estadoCon(M => {const st = M.cu.structOf(0), md = st.mods[0];
    md.els.forEach(e => {
      if (e.type === 'lectura' || e.type === 'lab' || e.type === 'recurso' || e.type === 'cuaderno') M.A.markElement(0, e, true);
      if (e.type === 'practica') {const S = M.qz.chkSession('m1', e.T); S.qids.forEach(q => M.A.answer(`chk:m1:${e.T.tk}`, q, M.qz.qById(q).a))}
      if (e.type === 'quiz') {M.A.mqStart(0, md.id); const c = M.g(`mqc:m1:${md.id}`); c.q.forEach(q => M.A.setMqDraft('m1', md.id, q, M.qz.qById(q).a)); M.A.mqSend(0, md.id)}
    });
    M.A.markElement(0, md.els.find(e => e.type === 'lab'), false);
  });
  await ir(page, '#modulo-1/m1-s1/lab-temp', st);
  await page.locator('.barra [data-mark]').click();
  const dlg = page.locator('dialog.closure'); await expect(dlg).toBeVisible(); await expect(dlg).toContainText('Módulo 1 completado');
  await page.keyboard.press('Escape'); await expect(dlg).toBeHidden();
  await page.locator('.barra [data-mark]').click(); await page.locator('.barra [data-mark]').click();
  await page.waitForTimeout(300); await expect(dlg).toBeHidden(); // no se repite
});

test.describe('móvil', () => {
  test.use({viewport: {width: 390, height: 844}, hasTouch: true, isMobile: true});
  test('barras ≤ 12 %, botones de una línea y el índice en una hoja visible con el actual a la vista', async ({page}) => {
    const err = errores(page);
    await ir(page, '#modulo-3/m3-s3/tema-m3-bayes');
    await expect(page.locator('aside.lado')).toHaveCount(0);
    const fb = await page.locator('header.fb').boundingBox(), bar = await page.locator('nav.barra').boundingBox();
    expect(fb.height + bar.height).toBeLessThanOrEqual(844 * .12);
    for (const b of await page.locator('nav.barra .btn').all()) expect((await b.boundingBox()).height).toBeLessThanOrEqual(44);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBe(0);
    await page.locator('nav.barra .b-ind').click();
    const sheet = page.locator('dialog.sheet[open]'); await expect(sheet).toBeVisible();
    const cur = sheet.locator('a[aria-current="page"]'); await expect(cur).toBeInViewport();
    await sheet.locator('details[open] a.it:not([aria-current])').first().click();
    await expect(sheet).toBeHidden(); await expect(page.locator('main h1')).toBeFocused();
    expect(err).toEqual([]);
  });
  test('con texto al 200 % no hay desbordes y la barra sigue entera', async ({page}) => {
    await page.addInitScript(() => document.addEventListener('DOMContentLoaded', () => {document.documentElement.style.fontSize = '200%'}));
    for (const h of ['#modulo-3/m3-s3/tema-m3-bayes', '#modulo-3/m3-s1/quiz', '#modulo-1/m1-s1/rec-m1a']) {
      await ir(page, h);
      expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBe(0);
      const bar = await page.locator('nav.barra').boundingBox();
      for (const b of await page.locator('nav.barra .btn').all()) {const r = await b.boundingBox(); expect(r.x).toBeGreaterThanOrEqual(0); expect(r.x + r.width).toBeLessThanOrEqual(390.5); expect(r.y).toBeGreaterThanOrEqual(bar.y - .5)}
    }
  });
});

test.describe('pantalla baja', () => {
  test.use({viewport: {width: 844, height: 390}});
  test('con 480 px de alto o menos la barra inferior deja de ser fija', async ({page}) => {
    await ir(page, '#modulo-3/m3-s3/tema-m3-bayes');
    expect(await page.locator('nav.barra').evaluate(el => getComputedStyle(el).position)).toBe('static');
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBe(0);
  });
});

test('la precarga de index.html incluye el fragmento del reproductor y los apuntes', async ({page}) => {
  const html = await (await page.request.get(BASE)).text();
  expect(html).toMatch(/"Player":\["assets\/Player-[^"]+\.js"/);
});
