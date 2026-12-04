// v7 sin cuenta: cuadernos ejecutables en el reproductor (enlace a Colab y casilla «Hecho»), plantillas de proyecto (zip),
// página «Qué incluye» (enlazada desde Inicio, el Programa y el pie), «Solo recursos gratuitos» y laboratorio nuevo.
import {test, expect} from '@playwright/test';
import {go, errors, reg} from '../v5/helpers.js';

test('cuaderno del módulo: elemento propio con «Abrir en Colab», soluciones, minutos y «Hecho»', async ({page}) => {
  const e = errors(page);
  await go(page, 'modulo-2/m2-s1/cuaderno');
  await expect(page.locator('main h1')).toContainText('Cuaderno');
  await expect(page.locator('.cab .kicker')).toContainText('Cuaderno ejecutable');
  const colab = page.getByRole('link', {name: /Abrir en Colab/});
  await expect(colab).toHaveAttribute('href', 'https://colab.research.google.com/github/sofiaparraaparicio/elevate_academy/blob/main/cuadernos/m2-s1.ipynb');
  await expect(colab).toHaveAttribute('target', '_blank');
  await expect(page.getByRole('link', {name: /Ver las soluciones/})).toHaveAttribute('href', /cuadernos\/soluciones\/m2-s1\.ipynb$/);
  await page.getByLabel('Hecho: he terminado el cuaderno').check();
  await expect.poll(() => reg(page, 'nbc:m2:m2-s1')).toBe(1);
  await expect(page.locator('.cab .ok')).toContainText('Completado');
  /* en el temario del curso aparece después de las lecturas del módulo */
  await go(page, 'modulo-2');
  const filas = page.locator('#md-m2-s1 .els a');
  const hrefs = await filas.evaluateAll(as => as.map(a => a.getAttribute('href')));
  expect(hrefs.indexOf('#modulo-2/m2-s1/cuaderno')).toBeGreaterThan(hrefs.findLastIndex(h => /tema-/.test(h)));
  /* el curso 1 no tiene código: sin cuadernos; en su lugar, plantillas de trabajo */
  await go(page, 'modulo-1');
  await page.locator('#md-m1-s4 > summary').click();
  await expect(page.locator('#md-m1-s4 .plant a[href="plantillas/prd-funcion-ia.md"]')).toBeVisible();
  expect(e).toEqual([]);
});

test('plantilla del proyecto: zip del build y enlace a GitHub', async ({page, request}) => {
  await go(page, 'modulo-4/final/proyecto');
  const zip = page.getByRole('link', {name: 'Descargar la plantilla (.zip)'});
  await expect(zip).toHaveAttribute('href', 'plantillas-proyecto/c4.zip');
  const r = await request.get('plantillas-proyecto/c4.zip');
  expect(r.ok()).toBe(true);
  expect((await r.body()).subarray(0, 2).toString()).toBe('PK');
  await expect(page.getByRole('link', {name: /Verla en GitHub/})).toHaveAttribute('href', /plantillas-proyecto\/c4$/);
});

test('«Qué incluye»: precio de referencia, propio frente a externo y horas y coste por ruta', async ({page}) => {
  const e = errors(page);
  await go(page, 'inicio');
  await page.locator('main').getByRole('link', {name: 'Qué incluye y qué cuesta'}).click();
  await expect(page.locator('h1')).toHaveText('Qué incluye Elevate Academy');
  await expect(page.locator('h1')).toBeFocused();
  await expect(page.locator('main')).toContainText('50');
  await expect(page.locator('main')).toContainText('Próximamente');
  await expect(page.locator('#inc-propio')).toBeVisible();
  await expect(page.locator('table.rutas tbody tr')).toHaveCount(6);
  await expect(page.locator('table.rutas tbody tr').first()).toContainText('171–710');
  await expect(page.locator('footer').getByRole('link', {name: 'Qué incluye'})).toHaveAttribute('href', '#incluye');
  await go(page, 'plan');
  await expect(page.locator('dl.hechos a[href="#incluye"]')).toBeVisible();
  expect(e).toEqual([]);
});

test('«Solo recursos gratuitos»: activada para quien empieza; el recurso de pago dice su alternativa', async ({page}) => {
  await go(page, 'plan/rutas');
  const sw = page.locator('label.gratis input');
  await expect(sw).toBeChecked();
  await go(page, 'modulo-1/m1-s1/rec-m1a');
  await expect(page.locator('main .tags')).toContainText('Sustituido en tu ruta');
  await expect(page.locator('main .alt')).toContainText('Lo sustituye');
  await go(page, 'plan/rutas');
  await page.locator('label.gratis input').uncheck();
  await expect.poll(() => reg(page, 'gratis')).toBe(0);
  await go(page, 'modulo-1/m1-s1/rec-m1a');
  await expect(page.locator('main .tags')).toContainText('De pago · núcleo de tu ruta');
  await expect(page.locator('main .alt')).toContainText('Alternativa gratuita');
});

test('laboratorio nuevo «Economía unitaria» en el índice de laboratorios y en el curso 1', async ({page}) => {
  const e = errors(page);
  await go(page, 'laboratorio');
  await expect(page.locator('main')).toContainText('Economía unitaria');
  await go(page, 'lab-economia');
  await expect(page.locator('main h1')).toContainText('Economía unitaria');
  await expect(page.locator('.lab [role=status]').first()).toBeAttached();
  expect(e).toEqual([]);
});
