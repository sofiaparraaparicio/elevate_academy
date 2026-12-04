// Migración v6 → v7: un estado guardado REAL de la v6 (fixtures/estado-v6.json, generado con fixtures/generar-estado-v6.mjs
// con la lógica y los datos de la v6) se abre en la v7 sin perder nada. El avance se identifica por id (temas, módulos,
// recursos, preguntas); los únicos datos guardados por posición (los niveles de la rúbrica de los cursos 5, 6 y 7, que
// ganaron un criterio) se desplazan a su criterio, y el proyecto aprobado con la rúbrica de la v6 sigue aprobado.
import {test, expect} from '@playwright/test';
import fs from 'node:fs';
import {LS, LSN, raw, reg, seed, go, recurso} from './helpers.js';
import {RUB_INSERT} from '../../src/lib/migraciones.js';

const FX = JSON.parse(fs.readFileSync(new URL('./fixtures/estado-v6.json', import.meta.url), 'utf8'));
const P6 = FX.localStorage[LS], N6 = FX.localStorage[LSN];
test.beforeEach(async ({page}) => {await page.clock.install({time: new Date('2026-12-04T18:00:00+01:00')})});

/* clave en la v7 de un registro de la v6 (los niveles de rúbrica insertados se desplazan una posición) */
const enV7 = k => {const m = /^rub:(m\d):(\d)$/.exec(k); if (!m || RUB_INSERT[m[1]] == null) return k; const j = +m[2]; return j >= RUB_INSERT[m[1]] ? `rub:${m[1]}:${j + 1}` : k};

test('estado real de la v6 en localStorage: se abre en la v7 sin perder nada', async ({page, context}) => {
  await seed(context, {[LS]: P6, [LSN]: N6});
  await go(page, 'inicio');
  /* Inicio celebra una vez los logros que la v6 no había mostrado: se cierra con Escape */
  const cierre = page.locator('dialog.closure[open]');
  if (await cierre.count() || await cierre.waitFor({timeout: 2500}).then(() => true, () => false)) {await page.keyboard.press('Escape'); await expect(cierre).toHaveCount(0)}
  const v7 = await raw(page);
  /* cada registro de la v6 sigue con el mismo valor (y, si no se ha movido, la misma marca de tiempo) */
  for (const [k, r] of Object.entries(P6.r)) {
    if (r[0] == null) continue;
    const k7 = enV7(k);
    expect(v7.r[k7], k).toBeDefined();
    expect(v7.r[k7][0], k).toEqual(r[0]);
    if (k7 === k) expect(v7.r[k][1], k).toBe(r[1]);
  }
  const nuevas = Object.keys(v7.r).filter(k => !(k in P6.r));
  for (const k of nuevas) expect(k).toMatch(/^(mig:v7|gratis|pjok:|rub:m[567]:\d|cel:|act:|last$|lastc:|cstart:)/);
  expect(v7.r['gratis'][0]).toBe(0);                      // quien ya tenía avance conserva sus recursos de pago
  expect(await reg(page, 'pjok:m5')).toBe(1);               // el proyecto del curso 5 estaba aprobado con la rúbrica de la v6
  expect(await reg(page, 'pjok:m6')).toBeUndefined();       // el del curso 6 tenía un criterio en «Por mejorar»
  expect((await raw(page, LSN)).r['n:m3'][0]).toBe(N6.r['n:m3'][0]);

  /* y se ve: recursos, cuestionario, examen, lectura, proyecto, notas, ruta, ritmo y nombre */
  await go(page, 'modulo-1/recursos');
  await expect(await recurso(page, 'm1h')).toBeChecked();
  await go(page, 'modulo-1/calificaciones');
  await expect(page.locator('.lista > li').first()).toContainText('Aprobado');
  await go(page, 'modulo-1/m1-s1/tema-m1-que-es');
  await expect(page.locator('[data-mark]')).toHaveAttribute('aria-pressed', 'true');
  await go(page, 'modulo-2/final/examen');
  await expect(page.locator('main')).toContainText('Aprobado');
  await go(page, 'modulo-5/final/proyecto');
  await expect(page.locator('main .estado')).toContainText('Aprobado');
  /* el primer nivel guardado (Destaca) sigue en «Datos y partición», que ahora es el segundo criterio */
  await expect(page.locator('fieldset.crit').nth(1).locator('label.op.sel')).toContainText('Destaca');
  await expect(page.locator('fieldset.crit').nth(0).locator('label.op.sel')).toHaveCount(0);
  await go(page, 'modulo-3/notas');
  await expect(page.locator('#notas-m3')).toHaveValue(N6.r['n:m3'][0]);
  await go(page, 'plan');
  await expect(page.locator('dl.hechos')).toContainText('Ciencia de datos');
  await expect(page.locator('dl.hechos')).toContainText(`${P6.r.pace[0]} h por semana`);
  await go(page, 'expediente');
  await expect(page.locator('#doc-nombre')).toHaveValue(P6.r.name[0]);
});
