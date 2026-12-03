// Programa, cursos, módulos y elementos (v5), portado a la v6.
import {test, expect} from '@playwright/test';
import {LS, M, reg, v2, seed, errors, go, ready, borrador} from './helpers.js';
import * as D from '../../src/data/programa.js';
import IDX from '../../src/data/indice.js';
import {crearMotor} from '../../src/lib/motor.js';
test.beforeEach(async ({page}) => {await page.clock.install({time: new Date('2026-12-03T10:00:00+01:00')})});
const hash = page => page.evaluate(() => location.hash);
const cabBtn = p => p.locator('main .wrap').first().getByRole('link', {name: /Empezar el curso|Reanudar|Repasar el curso/}).first();

test('programa: cabecera con nivel, duración, ritmo y habilidades; 8 cursos con botón; rutas y calendario', async ({page}) => {
  await go(page, 'plan');
  const dl = page.locator('dl.hechos');
  await expect(dl).toContainText('De principiante a avanzado');
  await expect(dl).toContainText('10 h por semana');
  expect(await page.locator('.hab li').count()).toBeGreaterThanOrEqual(5);
  await expect(page.locator('ol.cursos > li')).toHaveCount(8);
  await expect(page.locator('ol.cursos > li').first()).toContainText('módulos');
  await expect(page.locator('ol.cursos > li').first().locator('.acc a')).toBeVisible();
  await expect(page.locator('#rutas article.ruta')).toHaveCount(4); await expect(page.locator('#calendario')).toBeVisible();
});

test('página del curso: información con módulos desplegables, recuentos y duración', async ({page}) => {
  await go(page, 'modulo-3');
  await expect(page.locator('main h1')).toContainText('Matemáticas');
  const mods = page.locator('details.mod[id^="md-"]'); expect(await mods.count()).toBeGreaterThanOrEqual(4);
  await expect(mods.first().locator(':scope > summary')).toContainText(/lecturas/);
  await expect(mods.first().locator(':scope > summary')).toContainText(/cuestionarios/);
  await expect(mods.last().locator(':scope > summary')).toContainText('Evaluación final');
  await expect(cabBtn(page)).toHaveText('Empezar el curso');
});

test('reproductor: Anterior y Siguiente recorren los elementos, con foco en el título y elemento actual resaltado', async ({page}) => {
  await go(page, 'modulo-1/m1-s1/tema-m1-que-es');
  await expect(page.locator('nav.barra a[rel=prev]')).toHaveCount(0);
  const first = await hash(page);
  await page.locator('nav.barra a[rel=next]').click(); await ready(page); await page.waitForTimeout(150);
  const second = await hash(page); expect(second).not.toBe(first);
  await expect(page.locator('main h1')).toBeFocused();
  await expect(page.locator('.ind a[aria-current="page"]')).toHaveAttribute('href', second);
  await page.locator('nav.barra a[rel=prev]').click(); await page.waitForTimeout(150);
  expect(await hash(page)).toBe(first);
});

test('Marcar como completado y al llegar al final de la lectura', async ({page}) => {
  await go(page, 'modulo-1/m1-s1/tema-m1-que-es');
  const b = page.locator('[data-mark]'); await b.click();
  await expect(b).toHaveAttribute('aria-pressed', 'true'); await expect(b).toBeFocused();
  expect(await reg(page, 'lec:m1:m1-que-es')).toBe(1);
  await expect(page.locator('.ind a.it.cur.done')).toHaveCount(1);
  await go(page, 'modulo-1/t-4'); await page.waitForTimeout(400); const tk = await page.evaluate(() => location.hash.split('/tema-')[1]);
  expect(await reg(page, 'lec:m1:' + tk)).toBeUndefined(); /* abrirla no la completa */
  await page.evaluate(() => document.querySelector('main .fin').scrollIntoView()); await page.waitForTimeout(200); await page.mouse.wheel(0, -100); await page.mouse.wheel(0, 200);
  await expect.poll(() => reg(page, 'lec:m1:' + tk), {timeout: 5000}).toBe(1);
});

test('Reanudar lleva al siguiente elemento sin hacer (o al último visitado sin terminar)', async ({page}) => {
  await go(page, 'modulo-1/m1-s1/tema-m1-que-es'); await page.locator('[data-mark]').click();
  await go(page, 'modulo-1');
  await expect(cabBtn(page)).toHaveText('Reanudar');
  const href = await cabBtn(page).getAttribute('href');
  expect(href).not.toContain('tema-m1-que-es'); expect(href).toMatch(/^#modulo-1\/m1-s1\//);
  await go(page, 'inicio');
  await expect(page.locator('main').getByRole('link', {name: /^Reanudar/}).first()).toHaveAttribute('href', href);
});

test('cuestionario calificado del módulo: 5 preguntas, sin corrección hasta enviar, 80 %, 8 h de espera y otras preguntas', async ({page}) => {
  await go(page, 'modulo-3/m3-s1/quiz');
  await page.getByRole('button', {name: 'Empezar el cuestionario'}).click();
  await expect(page.locator('main fieldset.dq')).toHaveCount(5); await expect(page.locator('main .qe')).toHaveCount(0);
  const c1 = await reg(page, 'mqc:m3:m3-s1');
  await borrador(page, 'umachina-borrador-m3-m3-s1', c1.q, 3); await page.reload(); await ready(page);
  await page.locator('nav.barra .b-env').click();
  await expect(page.locator('#mq-res-h')).toContainText('3 de 5'); await expect(page.locator('#mq-res-h')).toBeFocused();
  await expect(page.locator('#mq-res')).toContainText('Podrás volver a intentarlo');
  await page.clock.fastForward('07:00:00'); await page.reload(); await ready(page);
  await expect(page.getByRole('button', {name: 'Volver a intentarlo'})).toHaveCount(0);
  await page.clock.fastForward('01:30:00'); await page.reload(); await ready(page);
  await page.getByRole('button', {name: 'Volver a intentarlo'}).click(); const c2 = await reg(page, 'mqc:m3:m3-s1');
  expect(c2.q.filter(x => c1.q.includes(x)).length).toBeLessThan(5);
  await borrador(page, 'umachina-borrador-m3-m3-s1', c2.q, 4); await page.reload(); await ready(page); await page.locator('nav.barra .b-env').click();
  await expect(page.locator('#mq-res')).toContainText('4');
  await expect(page.locator('nav.barra')).toContainText('Aprobado');
  await go(page, 'modulo-3/calificaciones');
  const row = page.locator('.lista > li').first(); await expect(row).toContainText('Aprobado'); await expect(row.locator('[role=img]')).toHaveAttribute('aria-label', /80 %/);
});

test('Calificaciones: pesos que suman 100 (40/35/25), fechas sugeridas y «Reajustar mis fechas»', async ({page}) => {
  await go(page, 'modulo-3/t-1'); await expect.poll(() => reg(page, 'cstart:m3')).toBe('2026-12-03');
  await go(page, 'modulo-3/calificaciones');
  const w = (await page.locator('.lista > li .peso').allTextContents()).map(x => parseFloat(x.replace(/\D+/, '')));
  expect(w.reduce((a, b) => a + b, 0)).toBe(100); expect(w[w.length - 1]).toBe(25); expect(w[w.length - 2]).toBe(35);
  const before = await page.locator('.lista > li').first().locator('.fecha').textContent();
  await page.clock.setFixedTime(new Date('2027-03-03T10:00:00+01:00')); await page.reload(); await ready(page);
  await expect(page.locator('.adj')).toHaveClass(/late/);
  await page.getByRole('button', {name: 'Reajustar mis fechas'}).click(); await expect(page.locator('.adj [role=status]')).toContainText(/reajust/i);
  const after = await page.locator('.lista > li').first().locator('.fecha').textContent();
  expect(after).not.toBe(before); expect(after).not.toContain('ya pasó');
});

test('en móvil, el índice del curso es una hoja superpuesta', async ({page}) => {
  await page.setViewportSize({width: 390, height: 844});
  await go(page, 'modulo-2/t-1');
  const b = page.locator('nav.barra').getByRole('button', {name: /Índice/}); await expect(b).toBeVisible();
  await b.click();
  const sheet = page.locator('dialog[open]'); await expect(sheet).toBeVisible(); await expect(b).toHaveAttribute('aria-expanded', 'true');
  await expect(sheet.locator('a[aria-current="page"]')).toBeInViewport();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(true);
});

test('migración v4 → v5: lo leído es lectura completada, la prueba de dominio es examen final y un curso completado sigue completado', async ({page, context}) => {
  const items = M[0].items.filter(i => i.core).map(i => i.id);
  await seed(context, {[LS]: v2({...Object.fromEntries(items.map(x => ['done:' + x, 1])), 'pass:m1': [{d: '2026-11-20', via: 'dom', ok: 9, n: 10}, 1000, 's'], 'tc:m1:m1-que-es': [{d: '2026-11-10', ok: 0, n: 0, read: 1}, 1000, 's'], 'tc:m2:old1': [{d: '', ok: 0, n: 0, read: 1}, 1000, 's']})});
  await go(page, 'modulo-1/calificaciones');
  expect(await reg(page, 'v5ok:m1')).toBe(1);
  await expect(page.locator('main')).toContainText('Curso completado');
  await expect(page.locator('main')).toContainText('Aprobado con el examen final');
  await go(page, 'modulo-1/m1-s1/tema-m1-que-es'); await expect(page.locator('[data-mark]')).toHaveAttribute('aria-pressed', 'true');
  const {default: A2} = await import('../../src/data/apuntes/m2.js');
  const T2 = A2.temas.filter(t => !t.nuevo)[1].id;
  await go(page, 'modulo-2/t-2');
  expect(await hash(page)).toContain('tema-' + T2);
  await expect(page.locator('[data-mark]')).toHaveAttribute('aria-pressed', 'true');
  await go(page, 'expediente'); await expect(page.locator('main')).toContainText('Primer examen final');
});

test('recursos largos: se muestran en su módulo de inicio y siguen en los siguientes, por partes', async ({page}) => {
  await go(page, 'modulo-3');
  await page.locator('details.mod[id^="md-"]').nth(1).locator(':scope > summary').click();
  await expect(page.locator('details.mod').nth(1)).toContainText('Sigue con');
  await go(page, 'modulo-3/m3-s1/rec-m3a');
  await expect(page.locator('main input[type=checkbox]')).not.toHaveCount(0);
});

test('proyecto: se aprueba con «Cumple» o más en todos los criterios', async ({page}) => {
  await go(page, 'modulo-2/final/proyecto');
  const fs = page.locator('fieldset.crit'); await expect(fs.first()).toBeVisible(); const n = await fs.count();
  for (let i = 0; i < n; i++) await fs.nth(i).locator('label').nth(1).click();
  await expect(page.locator('nav.barra')).toContainText('Aprobado');
  await go(page, 'modulo-2/calificaciones');
  await expect(page.locator('.lista > li').last()).toContainText('Aprobado');
});

test('sin ESTRUCTURA la web agrupa los temas de 3 en 3 y funciona', async ({page}) => {
  /* en la v6 la estructura va en el núcleo y no puede faltar en la red: se comprueba la lógica de reserva del motor */
  const mem = () => {const m = new Map(); return {getItem: k => m.get(k) ?? null, setItem: (k, v) => m.set(k, String(v)), removeItem: k => m.delete(k)}};
  const mo = crearMotor({D, IDX, EST: null, storage: mem(), session: mem(), claude: null});
  const st = mo.cu.structOf(2), nt = IDX.m3.temas.length;
  expect(st.mods.filter(x => !x.final).length).toBe(Math.min(6, Math.ceil(nt / 3)));
  expect(st.els.some(e => e.type === 'quiz')).toBe(true);
  expect(mo.cu.courseStat(2).scope.length).toBeGreaterThan(0);
  const e = errors(page); await go(page, 'modulo-3'); await go(page, 'modulo-3/m3-s1/quiz'); expect(e).toEqual([]);
});
