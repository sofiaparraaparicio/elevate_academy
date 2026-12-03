// Guardado fiable (v5: experto-08), portado a la v6: pestañas, nube, consentimiento, fechas, almacenamiento y descargas.
import {test, expect} from '@playwright/test';
import fs from 'node:fs';
import {LS, LSN, LS1, raw, reg, keys, v2, seed, errors, makeCloud, go, ready, recurso, marcar} from './helpers.js';
const U = 'data/users/u1/';
const shareBox = p => p.getByRole('switch', {name: /Compartir mi avance/});
const toggleShare = async (p, on) => {const b = shareBox(p); if ((await b.isChecked()) !== on) await p.locator('#s-datos label.sw').click(); await expect(b).toBeChecked({checked: on})};

test('[F-01a] dos pestañas: tocar un laboratorio en la antigua no desmarca lo marcado en la nueva', async ({context}) => {
  const a = await context.newPage(); await go(a, 'modulo-1/recursos');
  const b = await context.newPage(); await go(b, 'modulo-1/recursos');
  await marcar(b, 'm1a');
  await a.bringToFront();
  await go(a, 'lab-temp'); await a.locator('.lab').first().click({position: {x: 20, y: 20}});
  await a.waitForTimeout(200);
  expect(await reg(a, 'done:m1a')).toBe(1);
  await go(a, 'modulo-1/recursos'); await expect(await recurso(a, 'm1a')).toBeChecked();
});

test('[F-01b] notas en dos pestañas: escribir en el curso 2 no borra las del curso 1', async ({context}) => {
  const a = await context.newPage(); await go(a, 'modulo-1/notas');
  const b = await context.newPage(); await go(b, 'modulo-2/notas');
  await a.locator('#notas-m1').fill('Notas del curso 1'); await a.waitForTimeout(600);
  await b.locator('#notas-m2').fill('Notas del curso 2'); await b.waitForTimeout(600);
  const n = await raw(a, LSN);
  expect(n.r['n:m1'][0]).toBe('Notas del curso 1');
  expect(n.r['n:m2'][0]).toBe('Notas del curso 2');
});

test('[F-01c] «Borrar mi avance» no se deshace por otra pestaña abierta', async ({context}) => {
  const a = await context.newPage(); await go(a, 'modulo-1/recursos');
  await marcar(a, 'm1a');
  const b = await context.newPage(); await go(b, 'expediente');
  await b.locator('#bt-av').click(); await b.getByRole('button', {name: 'Sí, borrar mi avance'}).click();
  await a.waitForTimeout(300);
  await marcar(a, 'm1b');
  await a.waitForTimeout(200);
  expect(await reg(a, 'done:m1a')).toBeUndefined();
  expect(await reg(a, 'done:m1b')).toBe(1);
  await expect(await recurso(a, 'm1a')).not.toBeChecked();
});

test('[F-02.1] marcar y cerrar la pestaña al momento no pierde el cambio', async ({browser}) => {
  const cloud = makeCloud();
  const c1 = await browser.newContext(); await cloud.attach(c1);
  const p = await c1.newPage(); await go(p, 'modulo-1/recursos'); await p.waitForTimeout(300);
  await marcar(p, 'm1a');
  await p.close({runBeforeUnload: true}); await new Promise(r => setTimeout(r, 300));
  await c1.close();
  const c2 = await browser.newContext(); await cloud.attach(c2);
  const q = await c2.newPage(); await go(q, 'modulo-1/recursos'); await q.waitForTimeout(500);
  await expect(await recurso(q, 'm1a')).toBeChecked();
  await c2.close();
});

test('[F-02.1b] la nube antigua no pisa un localStorage más reciente', async ({browser}) => {
  const cloud = makeCloud();
  cloud.store.set(U + 'progreso', v2({'done:m1b': [1, 1000, 'x']}));
  const c = await browser.newContext(); await seed(c, {[LS]: v2({'done:m1a': [1, Date.now(), 'loc']})}); await cloud.attach(c);
  const p = await c.newPage(); await go(p, 'modulo-1/recursos'); await p.waitForTimeout(800);
  await expect(await recurso(p, 'm1a')).toBeChecked(); await expect(await recurso(p, 'm1b')).toBeChecked();
  expect(cloud.reg(U + 'progreso', 'done:m1a')).toBe(1);
  await c.close();
});

test('[F-02.2] si falla la escritura, reintenta con espera creciente y lo indica', async ({browser}) => {
  const cloud = makeCloud();
  const c = await browser.newContext(); await cloud.attach(c);
  const p = await c.newPage(); await go(p, 'modulo-1/recursos'); await p.waitForTimeout(400);
  cloud.cfg.failWrites = true;
  await marcar(p, 'm1a');
  await p.waitForTimeout(1600);
  const pill = p.locator('p.pill[role=status]');
  await expect(pill).toBeVisible({timeout: 6000});
  await expect(pill).toContainText('sin subir');
  cloud.cfg.failWrites = false;
  await expect.poll(() => cloud.reg(U + 'progreso', 'done:m1a'), {timeout: 8000}).toBe(1);
  await expect(pill).toBeHidden({timeout: 6000});
  await c.close();
});

test('[F-02.3] lo marcado mientras la cuenta conecta no se descarta con la primera instantánea', async ({browser}) => {
  const cloud = makeCloud(); cloud.store.set(U + 'progreso', v2({'done:m1b': [1, 1000, 'x']}));
  const c = await browser.newContext(); await cloud.attach(c, {useDelay: 1500});
  const p = await c.newPage(); await go(p, 'modulo-1/recursos');
  await marcar(p, 'm1a');
  await p.waitForTimeout(2600);
  await expect(await recurso(p, 'm1a')).toBeChecked(); await expect(await recurso(p, 'm1b')).toBeChecked();
  expect(cloud.reg(U + 'progreso', 'done:m1a')).toBe(1);
  await c.close();
});

test('[F-02.4] dos dispositivos que guardan casi a la vez: se fusionan los dos cambios', async ({browser}) => {
  const cloud = makeCloud();
  const c1 = await browser.newContext(); await cloud.attach(c1);
  const c2 = await browser.newContext(); await cloud.attach(c2);
  const a = await c1.newPage(), b = await c2.newPage();
  await go(a, 'modulo-1/recursos'); await go(b, 'modulo-1/recursos'); await a.waitForTimeout(400);
  const ia = await recurso(a, 'm1a'), ib = await recurso(b, 'm1b');
  cloud.cfg.latency = 300;
  await Promise.all([ia.click(), ib.click()]);
  await a.waitForTimeout(3000);
  for (const p of [a, b]) {await expect(await recurso(p, 'm1a')).toBeChecked(); await expect(await recurso(p, 'm1b')).toBeChecked()}
  expect(cloud.reg(U + 'progreso', 'done:m1a')).toBe(1); expect(cloud.reg(U + 'progreso', 'done:m1b')).toBe(1);
  await c1.close(); await c2.close();
});

test('[F-02] fusión determinista: desmarcar después gana a marcar antes, venga de donde venga', async ({browser}) => {
  const cloud = makeCloud(); const t = Date.now();
  cloud.store.set(U + 'progreso', v2({'done:m1a': [null, t + 10, 'b'], 'pace': [12, t, 'b']}));
  const c = await browser.newContext(); await seed(c, {[LS]: v2({'done:m1a': [1, t, 'a'], 'pace': [14, t, 'a']})}); await cloud.attach(c);
  const p = await c.newPage(); await go(p, 'modulo-1/recursos'); await p.waitForTimeout(700);
  await expect(await recurso(p, 'm1a')).not.toBeChecked();
  expect(await reg(p, 'pace')).toBe(12);
  await c.close();
});

test('[F-05a] la casilla «Compartir» refleja lo que dice la cuenta en un dispositivo nuevo', async ({browser}) => {
  const cloud = makeCloud(); cloud.store.set(U + 'progreso', v2({share: [{on: true, uid: 'u1'}, Date.now(), 'x']}));
  const c = await browser.newContext(); await cloud.attach(c);
  const p = await c.newPage(); await go(p, 'expediente');
  await expect(shareBox(p)).toBeChecked({timeout: 3000});
  await c.close();
});

test('[F-05b] desactivar en un dispositivo no se revierte cuando otro guarda después', async ({browser}) => {
  const cloud = makeCloud();
  const c1 = await browser.newContext(); await cloud.attach(c1);
  const c2 = await browser.newContext(); await cloud.attach(c2);
  const a = await c1.newPage(); await go(a, 'expediente'); await a.waitForTimeout(400);
  await toggleShare(a, true); await a.waitForTimeout(500);
  expect(cloud.store.has('equipo/u1')).toBe(true);
  const b = await c2.newPage(); await go(b, 'modulo-1/recursos'); await b.waitForTimeout(500);
  await toggleShare(a, false); await a.waitForTimeout(200);
  await marcar(b, 'm1a'); await b.waitForTimeout(1500);
  expect(cloud.reg(U + 'progreso', 'share').on).toBe(false);
  expect(cloud.store.has('equipo/u1')).toBe(false);
  await c1.close(); await c2.close();
});

test('[F-05c] sin cuenta, «Compartir» está desactivado y lo explica', async ({page}) => {
  await go(page, 'expediente');
  await expect(shareBox(page)).toBeDisabled();
  await expect(page.locator('#share-d')).toContainText('entrar con tu cuenta');
});

test('[F-06] el documento compartido contiene solo lo que dice el aviso', async ({browser}) => {
  const cloud = makeCloud();
  const c = await browser.newContext(); await cloud.attach(c);
  const p = await c.newPage(); await go(p, 'expediente'); await p.waitForTimeout(400);
  await p.locator('#doc-nombre').fill('Laura Pérez · DNI 12345678Z'); await toggleShare(p, true); await p.waitForTimeout(800);
  const d = cloud.store.get('equipo/u1');
  expect(Object.keys(d).sort()).toEqual(['mods', 'pct', 'route', 'schema', 'sup']);
  expect(JSON.stringify(d)).not.toContain('Laura');
  await c.close();
});

test('[exp-07 h5] panel de equipo: orden alfabético, sin racha ni última actividad, con finalidad, valores acotados', async ({browser}) => {
  const cloud = makeCloud();
  cloud.store.set('equipo/a', {route: 'completo', pct: 4000, sup: 99, mods: 8});
  cloud.store.set('equipo/b', {route: 'datos', pct: 10, sup: 1, mods: 4});
  const c = await browser.newContext(); await cloud.attach(c, {editor: true, profiles: {a: {name: 'Zoe'}, b: {name: 'Ana'}}});
  const p = await c.newPage(); await go(p, 'expediente');
  const team = p.locator('.team'), rows = team.locator('tbody tr'); await expect(rows).toHaveCount(2);
  await expect(rows.nth(0)).toContainText('Ana'); await expect(rows.nth(1)).toContainText('Zoe');
  await expect(rows.nth(1)).toContainText('100'); await expect(rows.nth(1)).toContainText('8 de 8');
  expect((await team.locator('th').allTextContents()).join('|')).not.toMatch(/Racha|actividad/i);
  await expect(team).toContainText('no se usa para evaluar el desempeño');
  await c.close();
});

test('[F-07] con la pestaña abierta de domingo a lunes, lo del lunes va a la semana nueva', async ({page}) => {
  await page.clock.install({time: new Date('2026-12-06T23:58:00+01:00')});
  await go(page, 'modulo-1/recursos');
  const cb = await recurso(page, 'm1a');
  await page.clock.fastForward('10:00');
  await cb.click();
  expect(await reg(page, 'act:2026-W50:done:m1a')).toBe(1);
});

test('[F-10] sin localStorage se avisa con la verdad', async ({browser}) => {
  const c = await browser.newContext();
  await c.addInitScript(() => {const f = () => {throw new DOMException('bloqueado', 'SecurityError')}; Object.defineProperty(window, 'localStorage', {get: f})});
  const p = await c.newPage(); const e = errors(p); await go(p, 'expediente');
  await expect(p.locator('.warn[role=alert]')).toBeVisible();
  await expect(p.locator('#s-datos')).toContainText('se perderá');
  expect(e).toEqual([]);
  await c.close();
});

test('[F-11] fuera de la plataforma las tres descargas funcionan con un enlace Blob', async ({page}) => {
  await go(page, 'modulo-2/recursos');
  for (const [name, re] of [[/Descargar apuntes/, /\.md$/], [/Cuaderno para Colab/, /\.zip$/]]) {
    const b = page.getByRole('button', {name}); await expect(b).toBeEnabled();
    const [d] = await Promise.all([page.waitForEvent('download'), b.click()]);
    expect(d.suggestedFilename()).toMatch(re);
  }
  await go(page, 'expediente');
  const [d] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', {name: 'Descargar', exact: true}).click()]);
  expect(d.suggestedFilename()).toMatch(/\.html$/);
});

test('[F-12] cambiar el curso de la semana con el teclado no pierde el foco', async ({page, context}) => {
  await seed(context, {[LS]: v2({'done:m1a': 1})}); /* quien vuelve: «Tu semana» está en Inicio */
  await go(page, 'inicio');
  await page.getByRole('button', {name: /Ver más de tu semana/}).click();
  await page.locator('#wk-mod').focus(); await page.keyboard.press('ArrowDown'); await page.keyboard.press('ArrowDown');
  expect(await page.evaluate(() => document.activeElement.id)).toBe('wk-mod');
});

test('[F-13] marcar y desmarcar un recurso no infla los pasos', async ({page}) => {
  await go(page, 'modulo-1/recursos');
  const l = await recurso(page, 'm1a'); for (let i = 0; i < 12; i++) await l.click();
  expect((await keys(page, 'act:')).length).toBe(0);
  await l.click(); expect((await keys(page, 'act:')).length).toBe(1);
});

test('[F-16] tocar un laboratorio ya probado no escribe nada', async ({browser}) => {
  const cloud = makeCloud(); const c = await browser.newContext(); await cloud.attach(c);
  const p = await c.newPage(); await go(p, 'lab-temp'); await p.waitForTimeout(400);
  for (let i = 0; i < 6; i++) await p.locator('.lab').first().click({position: {x: 10, y: 10}});
  await p.waitForTimeout(1500);
  expect(cloud.writes.filter(x => x.path === U + 'progreso').length).toBeLessThanOrEqual(2);
  expect(await keys(p, 'act:')).toEqual([]);
  expect(await keys(p, 'labc:')).toEqual([]); /* v6: en la página Laboratorio no cuenta para ningún curso */
  await c.close();
});

test('[F-19] marcar recursos no programa repasos', async ({page}) => {
  await go(page, 'modulo-1/recursos'); await marcar(page, 'm1a');
  expect(await keys(page, 'rev:')).toEqual([]);
});

test('[F-04] «Saltar al contenido» lleva el foco al contenido sin cambiar de página', async ({page}) => {
  await go(page, 'modulo-3');
  await page.locator('a.skip').focus(); await page.keyboard.press('Enter');
  await page.waitForTimeout(200);
  expect(await page.title()).toMatch(/^Curso 3/);
  expect(await page.evaluate(() => document.querySelector('main').contains(document.activeElement))).toBe(true);
});

test('[F-09] claves heredadas en el hash o en el estado no rompen nada', async ({page, context}) => {
  const e = errors(page);
  await seed(context, {[LS]: v2({'wk:2026-W49:lv': ['constructor', 1000, 'x'], '__proto__': [1, 1000, 'x']})});
  for (const h of ['constructor', 'toString', '__proto__', 'modulo-99']) {await page.goto('index.html#' + h); await page.waitForTimeout(100)}
  await go(page, 'plan');
  expect(e).toEqual([]);
});

test('[F-15] enlaces profundos antiguos se redirigen al elemento; volver atrás vuelve a él', async ({page}) => {
  await go(page, 'modulo-3/t-4');
  expect(await page.evaluate(() => location.hash)).toBe('#modulo-3/m3-s1/tema-m3-svd');
  await expect(page.locator('main h1')).toBeFocused();
  await go(page, 'modulo-4'); await page.goBack(); await ready(page);
  await expect(page.locator('main h1')).toContainText('SVD');
  for (const [from, re] of [['modulo-2/s-dominio', /^#modulo-2\/final\/examen$/], ['modulo-2/s-proyecto', /^#modulo-2\/final\/proyecto$/], ['modulo-2/s-notas', /^#modulo-2\/notas$/], ['modulo-2/s-recursos', /^#modulo-2\/recursos$/], ['modulo-2/i-m2a', /^#modulo-2\/recursos$/], ['modulo-2/t-3', /^#modulo-2\/m2-s\d\/tema-/]]) {
    await page.goto('index.html#' + from); await page.waitForTimeout(200); expect(await page.evaluate(() => location.hash)).toMatch(re);
  }
});

test('migración: el estado v1 conserva lo superado (quiz, passed, rev, read)', async ({page, context}) => {
  await seed(context, {[LS1]: {done: {m1a: 1}, known: {m1b: 1}, pace: 12, quiz: {m1: [0, 1, 2, 3, 0, 1, 2, 3]}, passed: {m1: '2026-11-20'}, rev: {m1: {step: 1, next: '2026-12-01'}}, read: {m1: [0, 1, 2]}, week: {'2026-W48': {lv: 'medio', ok: true, acts: 0}}, route: 'completo', last: 'modulo-1:t-4', share: true}});
  await go(page, 'modulo-1'); await page.waitForTimeout(300);
  expect(await reg(page, 'pass:m1')).toMatchObject({d: '2026-11-20', via: 'legacy'});
  expect(await reg(page, 'rev:m1')).toMatchObject({step: 1, next: '2026-12-01'});
  expect(await reg(page, 'tc:m1:old2')).toMatchObject({read: 1});
  expect(await reg(page, 'share')).toBeUndefined();
  expect(await reg(page, 'pace')).toBe(12);
  expect(await page.evaluate(() => localStorage.getItem('umachina-ruta-v1'))).toBeNull();
  await expect(page.locator('#md-m1-s1 a.done').first()).toBeAttached(); /* lo leído cuenta como lectura completada */
  await go(page, 'modulo-1/calificaciones'); await expect(page.locator('main')).toContainText('Aprobado con el examen final');
});

test('exportar e importar JSON; importar escapa y valida', async ({page}) => {
  await go(page, 'modulo-1/recursos'); await marcar(page, 'm1a');
  await go(page, 'expediente');
  const [d] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', {name: /Exportar/}).click()]);
  const json = JSON.parse(fs.readFileSync(await d.path(), 'utf8'));
  expect(json.progreso.r['done:m1a'][0]).toBe(1);
  await page.locator('#bt-todo').click(); await page.getByRole('button', {name: 'Sí, borrar todos mis datos'}).click(); await page.waitForTimeout(300);
  expect(await reg(page, 'done:m1a')).toBeUndefined();
  json.progreso.r['name'] = ['<img src=x onerror=alert(1)>', Date.now(), 'zz']; json.progreso.r['malo:1'] = [1, 5, 'x'];
  await page.locator('#s-datos input[type=file]').setInputFiles({name: 'a.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(json))});
  await expect(page.locator('#s-datos .msg')).toContainText('Importado');
  expect(await reg(page, 'done:m1a')).toBe(1);
  expect(await page.locator('main img').count()).toBe(0);
  expect((await raw(page)).r['malo:1']).toBeUndefined();
});

test('borrar todos mis datos también en la cuenta y en el equipo', async ({browser}) => {
  const cloud = makeCloud(); cloud.store.set(U + 'ruta', {done: {m1a: 1}}); cloud.store.set(U + 'notas', {m1: 'x'});
  const c = await browser.newContext(); await cloud.attach(c);
  const p = await c.newPage(); await go(p, 'expediente'); await p.waitForTimeout(500);
  await toggleShare(p, true); await p.waitForTimeout(500);
  await p.locator('#bt-todo').click(); await expect(p.locator('#cf-todo-t')).toBeFocused();
  await p.getByRole('button', {name: 'Sí, borrar todos mis datos'}).click(); await p.waitForTimeout(800);
  expect(cloud.store.has('equipo/u1')).toBe(false); expect(cloud.store.has(U + 'ruta')).toBe(false); expect(cloud.store.has(U + 'notas')).toBe(false);
  expect(Object.keys(cloud.store.get(U + 'progreso').r)).toEqual([]);
  expect(Object.keys(cloud.store.get(U + 'notas-v2').r)).toEqual([]);
  await expect(p.locator('#bt-todo')).toBeFocused();
  await c.close();
});
