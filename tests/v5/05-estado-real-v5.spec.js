// Prueba clave de la migración: un estado guardado REAL de la v5 (fixtures/estado-v5.json, generado con
// fixtures/generar-estado-v5.mjs sobre la web v5) se abre en la v6 sin perder nada, desde localStorage y desde la nube.
import {test, expect} from '@playwright/test';
import fs from 'node:fs';
import {LS, LSN, raw, reg, seed, go, recurso, makeCloud} from './helpers.js';

const FX = JSON.parse(fs.readFileSync(new URL('./fixtures/estado-v5.json', import.meta.url), 'utf8'));
const P5 = FX.localStorage[LS], N5 = FX.localStorage[LSN];
test.beforeEach(async ({page}) => {await page.clock.install({time: new Date('2026-12-03T18:00:00+01:00')})});

/* todos los registros de la v5 siguen ahí, con el mismo valor y la misma marca de tiempo */
const sinPerdidas = (v6, v5) => {
  for (const [k, r] of Object.entries(v5.r)) {
    expect(v6.r[k], k).toBeDefined();
    expect(v6.r[k][0], k).toEqual(r[0]);
    expect(v6.r[k][1], k).toBe(r[1]);
  }
  expect(v6.e).toBe(v5.e);
};
const comprobarVista = async page => {
  await go(page, 'modulo-1/recursos');
  await expect(await recurso(page, 'm1a')).toBeChecked();
  await go(page, 'modulo-1/calificaciones');
  await expect(page.locator('.lista > li').first()).toContainText('Aprobado');
  await expect(page.locator('main')).toContainText('Nota provisional'); /* la v5 decía «Nota: 13 %» con el cuestionario al 100 % */
  await go(page, 'modulo-1/m1-s1/tema-m1-que-es');
  await expect(page.locator('[data-mark]')).toHaveAttribute('aria-pressed', 'true');
  await go(page, 'modulo-2/final/examen');
  await expect(page.locator('main')).toContainText('Aprobado');
  await go(page, 'modulo-3/notas');
  await expect(page.locator('#notas-m3')).toHaveValue(N5.r['n:m3'][0]);
  await go(page, 'plan');
  await expect(page.locator('dl.hechos')).toContainText('Ciencia de datos');
  await expect(page.locator('dl.hechos')).toContainText(`${P5.r.pace[0]} h por semana`);
  await go(page, 'expediente');
  await expect(page.locator('#doc-nombre')).toHaveValue(P5.r.name[0]);
  /* el laboratorio que se probó dentro del curso 5 cuenta para el curso 5 (marca migrada labc:m5:playground) */
  expect(await reg(page, 'labc:m5:playground')).toBe(1);
  await go(page, 'inicio');
  await expect(page.locator('#semana .seg button', {hasText: 'Completo'})).toHaveAttribute('aria-pressed', 'true');
};

test('estado real de la v5 en localStorage: se abre en la v6 sin perder nada', async ({page, context}) => {
  await seed(context, {[LS]: P5, [LSN]: N5});
  await comprobarVista(page);
  sinPerdidas(await raw(page), P5);
  sinPerdidas(await raw(page, LSN), N5);
  const nuevas = Object.keys((await raw(page)).r).filter(k => !(k in P5.r));
  for (const k of nuevas) expect(k).toMatch(/^(mig:v6|mig:v7|gratis$|pjok:|labc:|lastc:|cel:|last$|cstart:|act:)/);
});

test('estado real de la v5 en la nube: un dispositivo nuevo lo recupera entero, también lo compartido', async ({browser}) => {
  const cloud = makeCloud();
  for (const [k, v] of Object.entries(FX.nube)) cloud.store.set(k, v);
  const c = await browser.newContext(); await cloud.attach(c, {uid: FX.uid});
  const page = await c.newPage(); await page.clock.install({time: new Date('2026-12-03T18:00:00+01:00')});
  await go(page, 'expediente');
  await expect(page.getByRole('switch', {name: /Compartir mi avance/})).toBeChecked({timeout: 5000});
  await comprobarVista(page);
  sinPerdidas(await raw(page), FX.nube['data/users/u1/progreso']);
  sinPerdidas(await raw(page, LSN), FX.nube['data/users/u1/notas-v2']);
  /* y la nube conserva lo de la v5 al subir lo nuevo */
  await page.waitForTimeout(1500);
  sinPerdidas(cloud.store.get('data/users/u1/progreso'), FX.nube['data/users/u1/progreso']);
  expect(cloud.store.get('equipo/u1')).toMatchObject({schema: 2, route: 'datos'});
  await c.close();
});
