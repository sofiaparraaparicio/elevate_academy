// «Tu semana», constancia sin culpa y evaluación (v5: experto-04 y experto-08 F-03), portado a la v6.
import {test, expect} from '@playwright/test';
import {LS, M, reg, keys, v2, seed, go, ready, recurso, responder, borrador} from './helpers.js';
test.beforeEach(async ({page}) => {await page.clock.install({time: new Date('2026-12-03T10:00:00+01:00')})});
const semana = p => p.locator('#semana');
const estadoSemana = p => p.locator('#semana .estado');
const verMas = async p => {const b = p.getByRole('button', {name: /Ver más de tu semana/}); if (await b.count()) await b.click()};

test('[exp-04 h1 / F-03] el panel se repinta tras cada clic y conserva el foco', async ({page}) => {
  await go(page, 'inicio/semana');
  const b = semana(page).locator('.seg button', {hasText: 'Mínimo'}); await b.click();
  await expect(estadoSemana(page)).toContainText('nivel Mínimo');
  await expect(b).toHaveAttribute('aria-pressed', 'true'); await expect(b).toBeFocused();
  await verMas(page);
  const mas = page.getByRole('button', {name: 'Media hora más'});
  for (let i = 0; i < 4; i++) await mas.click();
  await expect(mas).toBeFocused();
  await expect(estadoSemana(page)).toContainText('2 h');
  await expect(estadoSemana(page)).toContainText('Semana cumplida'); /* Mínimo a 10 h/semana: 1 paso o 2 h */
  await expect(semana(page).locator('.cst')).toContainText('1 semana cumplida');
});

test('[exp-04 h4] las horas de cursos externos cuentan; un laboratorio no', async ({page}) => {
  await go(page, 'inicio/semana'); await verMas(page);
  await page.locator('#wk-h').fill('6'); await page.locator('#wk-h').press('Tab'); await page.waitForTimeout(700);
  await expect(estadoSemana(page)).toContainText('Semana cumplida'); /* Medio a 10 h = 6 h */
  expect(await reg(page, 'wk:2026-W49:h')).toBe(6);
});

test('[exp-04 h5] constancia sin culpa: una semana sin entrar no pone la racha a 0', async ({page, context}) => {
  const ok = [1, 1000, 's'];
  await seed(context, {[LS]: v2({'wk:2026-W46:ok': ok, 'wk:2026-W47:ok': ok, 'wk:2026-W49:ok': ok})});
  await page.clock.setFixedTime(new Date('2026-12-10T10:00:00+01:00'));
  await go(page, 'inicio');
  const cst = semana(page).locator('.cst');
  await expect(cst).toContainText('3 semanas cumplidas');
  await expect(cst).toContainText('3 semanas de racha');
  await expect(cst).toContainText('comodín usado');
  await expect(cst.locator('ol.cinta li .sr').filter({hasText: 'comodín'})).toHaveCount(1);
});

test('[exp-04 h5] quien empieza no ve un 0 grande', async ({page}) => {
  await go(page, 'inicio/semana');
  await expect(semana(page).locator('.cst')).toContainText('Tu primera semana empieza hoy');
  await expect(semana(page).locator('.cst .stat')).toHaveCount(0);
});

test('[exp-04 h9] REVISAR es un cierre semanal que se guarda', async ({page}) => {
  await go(page, 'inicio/semana'); await verMas(page);
  await page.locator('#wk-goal').fill('Terminar el tema 1.2');
  await page.getByRole('button', {name: /Cerrar la semana/}).click();
  await page.locator('#cl-hice').fill('Leí dos temas'); await page.locator('#cl-costo').fill('La notación'); await page.locator('#cl-ajusto').fill('Empezar el lunes');
  await page.locator('label', {has: page.locator('input[name=wk-obj][value=si]')}).click(); await page.locator('#cl-next').selectOption('minimo'); await page.waitForTimeout(800);
  expect(await reg(page, 'wk:2026-W49:cl')).toEqual({obj: 'si', hice: 'Leí dos temas', costo: 'La notación', ajusto: 'Empezar el lunes'});
  expect(await reg(page, 'wk:2026-W50:lv')).toBe('minimo');
  expect(await reg(page, 'plan:2026-W49')).toMatchObject({goal: 'Terminar el tema 1.2'});
  await expect(estadoSemana(page)).toContainText('Semana cumplida');
});

test('[exp-04 h21] en móvil el orden es DECIDIR, CUMPLIR, REVISAR, REPETIR y después la constancia', async ({page}) => {
  await page.setViewportSize({width: 390, height: 844}); await go(page, 'inicio/semana');
  const t = (await semana(page).locator('.metodo > li:not(.sep)').allInnerTexts()).map(x => x.split(':')[0].trim().toUpperCase());
  expect(t).toEqual(['DECIDIR', 'CUMPLIR', 'REVISAR', 'REPETIR']);
  const ys = await page.evaluate(() => ['#dec-t', '#cum-t', '.cst'].map(s => document.querySelector('#semana ' + s).getBoundingClientRect().top));
  for (let i = 1; i < ys.length; i++) expect(ys[i]).toBeGreaterThan(ys[i - 1]);
});

test('[exp-04 h2a] práctica al final del tema: 2 preguntas, corrección inmediata anunciada y foco conservado', async ({page}) => {
  await go(page, 'modulo-3/m3-s1/prac-m3-vectores');
  const box = page.locator('main');
  await expect(box.locator('fieldset.pq')).toHaveCount(2);
  const b = box.locator('fieldset.pq').first().locator('button.op').first(); await b.click();
  await expect(box.locator('.qe').first()).toBeVisible();
  await expect(page.locator('#app > div.sr[aria-live=polite]')).not.toBeEmpty();
  expect(await page.evaluate(() => document.activeElement.classList.contains('op'))).toBe(true);
  await box.locator('fieldset.pq').nth(1).locator('button.op').first().click();
  expect((await keys(page, 'tc:m3:')).length).toBe(1);
  expect((await keys(page, 'act:')).length).toBe(1);
  await expect(page.locator('nav.barra')).toContainText('Hecho');
  await expect(page.locator('.ind a.it.cur.done')).toHaveCount(1);
});

test('[exp-04 h2b] práctica libre: 8 preguntas al azar, sin límite, no completa el curso', async ({page}) => {
  await go(page, 'modulo-3/calificaciones');
  await page.getByRole('button', {name: /Empezar: 8 preguntas/}).click();
  const prac = page.locator('section.prac');
  await expect(prac.locator('fieldset.pq')).toHaveCount(8);
  await responder(page, prac, false);
  await expect(prac.locator('.prog')).toContainText('0 de 8');
  expect((await keys(page, 'wrong:')).length).toBe(8);
  await expect(page.getByRole('button', {name: /Repasar mis fallos/})).toContainText('(8)');
  expect(await reg(page, 'pass:m3')).toBeUndefined();
});

test('[exp-04 h2c] examen final: 10 preguntas, sin corrección hasta entregar, 24 h y otras preguntas al repetir', async ({page}) => {
  await go(page, 'modulo-3/s-dominio');
  await page.getByRole('button', {name: 'Empezar el examen final'}).click();
  await expect(page.locator('main fieldset.dq')).toHaveCount(10);
  await expect(page.locator('main .qe')).toHaveCount(0);
  const first = await reg(page, 'cur:m3');
  await borrador(page, 'umachina-borrador-m3', first.q, 0);
  await page.reload(); await ready(page);
  await page.locator('nav.barra .b-env').click();
  await expect(page.locator('#ex-res-h')).toContainText('0 de 10');
  await expect(page.locator('#ex-res')).toContainText('Qué repasar');
  await expect(page.locator('#ex-res-h')).toBeFocused();
  await expect(page.locator('#ex-res')).toContainText('Podrás volver a intentarlo');
  await expect(page.getByRole('button', {name: 'Empezar el examen final'})).toHaveCount(0);
  await page.clock.fastForward('25:00:00'); await page.reload(); await ready(page);
  await page.getByRole('button', {name: 'Volver a intentarlo'}).click();
  const second = await reg(page, 'cur:m3');
  expect(second.q.filter(x => first.q.includes(x)).length).toBe(0);
});

test('[exp-04 h2c] aprobar el examen final con 8 de 10 programa repasos y acredita los cuestionarios de módulo', async ({page, context}) => {
  await seed(context, {[LS]: v2(Object.fromEntries(['m1a', 'm1b', 'm1c', 'm1d', 'm1e', 'm1f', 'm1g', 'm1h', 'm1i'].map(x => ['done:' + x, 1])))});
  await go(page, 'modulo-1/s-dominio');
  await page.getByRole('button', {name: 'Empezar el examen final'}).click();
  const cur = await reg(page, 'cur:m1');
  await borrador(page, 'umachina-borrador-m1', cur.q, 8);
  await page.reload(); await ready(page); await page.locator('nav.barra .b-env').click();
  await expect(page.locator('#ex-res')).toContainText('8');
  expect(await reg(page, 'pass:m1')).toMatchObject({via: 'dom', ok: 8, n: 10});
  expect(await reg(page, 'rev:m1')).toMatchObject({step: 0, next: '2026-12-05'});
  await go(page, 'modulo-1/calificaciones');
  await expect(page.locator('main')).toContainText('Aprobado con el examen final');
  await expect(page.locator('.lista > li').filter({hasText: /Examen final/})).toContainText('Aprobado');
});

test('[exp-04 h2 / exp-09 h25] «Ya lo domino» exige 9 de 10 y marca como conocidos los recursos salvo el proyecto', async ({page}) => {
  await go(page, 'modulo-4/s-dominio');
  await page.getByRole('button', {name: /Ya lo domino: acreditarlo/}).click();
  const cur = await reg(page, 'cur:m4');
  await borrador(page, 'umachina-borrador-m4', cur.q, 9);
  await page.reload(); await ready(page); await page.locator('nav.barra .b-env').click();
  await expect.poll(() => reg(page, 'pass:m4')).toMatchObject({via: 'domino'});
  const kn = await page.evaluate(() => {const d = JSON.parse(localStorage.getItem('umachina-progreso-v2')).r; return Object.keys(d).filter(k => k.startsWith('known:') && d[k][0] === 'dom').map(k => k.slice(6))});
  const projects = M[3].items.filter(i => i.t === 'project').map(i => i.id);
  expect(kn.length).toBeGreaterThan(0); for (const p of projects) expect(kn).not.toContain(p);
});

test('[exp-04 h2 / h3] un repaso son 3 preguntas, se hace una vez al día y si fallas vuelve antes', async ({page, context}) => {
  await seed(context, {[LS]: v2({'rev:m3': [{step: 0, next: '2026-12-02', base: '2026-11-30', last: ''}, 1000, 's'], 'pass:m3': [{d: '2026-11-30', via: 'dom', ok: 8, n: 10}, 1000, 's']})});
  await go(page, 'inicio');
  const rep = page.locator('#semana .rep');
  await rep.getByRole('button', {name: 'Repasar ahora'}).click();
  await expect(rep.locator('fieldset')).toHaveCount(3);
  await responder(page, rep, false);
  expect(await reg(page, 'rev:m3')).toMatchObject({step: 0, next: '2026-12-04', last: '2026-12-03'});
  await rep.getByRole('button', {name: 'Cerrar'}).click();
  await expect(rep.getByRole('button', {name: 'Repasar ahora'})).toHaveCount(0);
  await expect(rep).toContainText('hecho hoy');
  await page.clock.fastForward('24:00:00'); await page.reload(); await ready(page);
  await rep.getByRole('button', {name: 'Repasar ahora'}).click(); await expect(rep.locator('fieldset')).toHaveCount(3); await responder(page, rep, true);
  expect(await reg(page, 'rev:m3')).toMatchObject({step: 1, next: '2026-12-07'});
});

test('[F-19] los repasos solo se programan al aprobar el examen final', async ({page}) => {
  for (const k of ['m1-que-es', 'm1-tipos']) {await go(page, 'modulo-1/m1-s1/prac-' + k); await responder(page, page.locator('main'), true)}
  expect((await keys(page, 'tc:')).length).toBe(2);
  expect(await keys(page, 'rev:')).toEqual([]);
});

test('[exp-04 h6] partes de un recurso: una casilla por parte y el progreso cuenta la fracción', async ({page}) => {
  await go(page, 'modulo-5/recursos');
  const it = M[4].items.find(i => i.partes && i.core).id;
  await recurso(page, it); /* abre su grupo */
  const li = page.locator(`#i-${it}`); await li.locator('details.partes summary').click();
  await li.locator('details.partes input[type=checkbox]').first().check();
  await expect(li.locator('details.partes summary')).toContainText('1 de');
  expect(await reg(page, `part:${it}:0`)).toBe(1);
});

test('rúbrica: autoevaluación por criterio y enlace validado', async ({page}) => {
  await go(page, 'modulo-2/final/proyecto');
  const r = page.locator('fieldset.crit input[type=radio]'); await expect(r.first()).toBeAttached(); expect(await r.count()).toBeGreaterThan(3);
  await page.locator('fieldset.crit').first().locator('label').nth(1).click();
  await expect(page.locator('p.resumen')).toContainText('1 de');
  await page.locator('#pj-url').fill('javascript:alert(1)'); await page.getByRole('button', {name: 'Guardar enlace'}).click();
  await expect(page.locator('#pj-url-h')).toContainText('https://');
  await page.locator('#pj-url').fill('https://github.com/yo/proyecto'); await page.getByRole('button', {name: 'Guardar enlace'}).click();
  await expect.poll(() => reg(page, 'rubu:m2')).toBe('https://github.com/yo/proyecto');
});

test('entrevista: se filtra por tipo y los ejercicios de un tema van en su lectura', async ({page}) => {
  await go(page, 'modulo-1/s-entre');
  expect(await page.evaluate(() => location.hash)).toBe('#modulo-1/recursos');
  const iv = page.locator('#s-entre');
  await expect(iv).toBeVisible();
  const n = await iv.locator('details.iv, details').count(); expect(n).toBeGreaterThan(1);
  const tipos = iv.locator('[role=radiogroup] label');
  if (await tipos.count() > 1) {
    await tipos.nth(1).click(); await page.waitForTimeout(100);
    expect(await iv.locator('details:visible').count()).toBeLessThan(n);
  }
  const ap = (await import('../../src/data/apuntes/m1.js')).default;
  const T = ap.temas.findIndex((t, k) => (ap.ejercicios || []).some(e => e && !Array.isArray(e) && e.t === k));
  if (T >= 0) {
    await go(page, 'modulo-1/t-' + (T + 1));
    const ej = ap.ejercicios.find(e => e && !Array.isArray(e) && e.t === T);
    await expect(page.locator('main')).toContainText(ej.q.replace(/<[^>]+>/g, '').slice(0, 30));
  }
});
