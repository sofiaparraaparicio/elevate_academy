// Accesibilidad (v5: experto-05), léxico, vistas sin errores y descargas (experto-03, experto-06), portado a la v6.
import {test, expect} from '@playwright/test';
import fs from 'node:fs';
import path from 'node:path';
import {execSync} from 'node:child_process';
import {errors, go, M, LS, v2, seed} from './helpers.js';
import * as D from '../../src/data/programa.js';

const VIEWS = ['inicio', 'estado', 'plan', 'laboratorio', 'lab-gd', 'lab-attn', 'glosario', 'biblioteca', 'expediente', 'accesibilidad', ...[1, 2, 3, 4, 5, 6, 7, 8].flatMap(i => ['modulo-' + i, `modulo-${i}/calificaciones`, `modulo-${i}/recursos`, `modulo-${i}/notas`, `modulo-${i}/m${i}-s1/quiz`, `modulo-${i}/final/examen`, `modulo-${i}/final/proyecto`]), 'modulo-3/m3-s2/tema-m3-derivadas', 'modulo-5/m5-s1/lab-playground', 'modulo-1/m1-s1/rec-m1a'];

for (const [w, h] of [[1280, 900], [960, 800], [390, 844]]) for (const theme of ['light', 'dark']) {
  test(`sin errores en consola en todas las vistas (${w} px, ${theme})`, async ({page}) => {
    test.setTimeout(120_000);
    await page.emulateMedia({colorScheme: theme}); await page.setViewportSize({width: w, height: h});
    const e = errors(page);
    for (const v of VIEWS) {await go(page, v); await page.waitForTimeout(100)}
    expect(e).toEqual([]);
  });
}

test('léxico: ni universidad ni asignaturas ni códigos IA-10x en el código ni en lo que se pinta', async ({page}) => {
  test.setTimeout(120_000);
  const walk = d => fs.readdirSync(d, {withFileTypes: true}).flatMap(x => x.isDirectory() ? walk(path.join(d, x.name)) : /\.(svelte|js)$/.test(x.name) ? [path.join(d, x.name)] : []);
  for (const f of [...walk('src/views'), ...walk('src/components'), ...walk('src/lib')]) expect(fs.readFileSync(f, 'utf8'), f).not.toMatch(/Universi|asignatura|Superad|convalid|IA-10\d|Plan de estudios|Guía docente|inaugural/i);
  for (const v of VIEWS) {
    await go(page, v);
    /* fuera de lo que viene de los datos y de los apuntes (nombres reales de universidades, textos de los recursos) */
    const t = await page.evaluate(() => {const c = document.querySelector('main').cloneNode(true); c.querySelectorAll('.blocks, .it, .by, .note, .rec, details, .info, .tema, .myths, .shelf').forEach(e => e.remove()); return c.innerText});
    expect(t, v).not.toMatch(/Universi|asignatura|Superad|convalid|IA-10\d|Expediente|Plan de estudios|Guía docente|inaugural/i);
  }
  await go(page, 'estado'); await expect(page.locator('main')).toContainText(/Lección de apertura · diciembre de 2026/);
});

test('[exp-05 h18] aria-current="page" en el menú', async ({page}) => {
  await go(page, 'modulo-2');
  await expect(page.locator('header a[aria-current="page"]').first()).toHaveAttribute('href', '#plan');
  await go(page, 'expediente'); await expect(page.locator('header a[aria-current="page"]').first()).toHaveAttribute('href', '#expediente');
});

test('[exp-05 h12] elegir una ruta no salta al h1, conserva el foco y lo anuncia', async ({page}) => {
  await go(page, 'plan/rutas');
  const b = page.locator('article.ruta', {has: page.locator('h3', {hasText: 'Ciencia de datos'})}).getByRole('button'); await b.click();
  await expect(b).toHaveAttribute('aria-pressed', 'true'); await expect(b).toBeFocused();
  await expect(page.locator('#app > div.sr[aria-live=polite]')).toContainText('Ciencia de datos');
  await expect(page.locator('main')).toContainText('Tu ruta');
  await expect(page.locator('main .sec-h .fine').first()).toContainText('Ciencia de datos');
});

test('[exp-05 h13] borrar: foco al abrir, al cancelar, con Esc y confirmación anunciada', async ({page}) => {
  await go(page, 'expediente');
  await page.locator('#bt-av').click(); await expect(page.locator('#cf-av-t')).toBeFocused();
  await page.getByRole('button', {name: 'Cancelar'}).click(); await expect(page.locator('#bt-av')).toBeFocused();
  await page.locator('#bt-av').click(); await page.keyboard.press('Tab'); await page.keyboard.press('Escape'); await expect(page.locator('#bt-av')).toBeFocused();
  await page.locator('#bt-av').click(); await page.getByRole('button', {name: 'Sí, borrar mi avance'}).click(); await expect(page.locator('#bt-av')).toBeFocused();
  await expect(page.locator('#s-datos .msg')).toContainText('borrado');
});

test('[exp-05 h14/h20/h17/h23] cinta en texto, mitos legibles, etiquetas visibles y nav con nombre', async ({page, context}) => {
  await seed(context, {[LS]: v2({'wk:2026-W40:ok': 1, 'done:m1a': 1})});
  await go(page, 'inicio');
  const n = await page.locator('ol.cinta[aria-label] li .sr').count(); expect(n).toBeGreaterThan(1); expect(n).toBeLessThanOrEqual(12);
  await page.getByRole('button', {name: /Ver más de tu semana/}).click();
  for (const id of ['wk-mod', 'wk-goal']) await expect(page.locator(`label[for="${id}"]`)).toBeVisible();
  await go(page, 'estado');
  await expect(page.locator('#mitos')).toContainText(/Mito/);
  await go(page, 'modulo-3');
  for (const nav of await page.locator('nav').all()) expect(await nav.getAttribute('aria-label') || await nav.getAttribute('aria-labelledby')).toBeTruthy();
});

test('[exp-06 h10] pestañas del curso: aria-selected, flechas del teclado y hash', async ({page}) => {
  await go(page, 'modulo-3/recursos');
  await expect(page.locator('#ct-recursos')).toHaveAttribute('aria-selected', 'true');
  await page.locator('#ct-recursos').focus(); await page.keyboard.press('ArrowRight');
  await expect(page.locator('#ct-info')).toBeFocused(); expect(await page.evaluate(() => location.hash)).toBe('#modulo-3');
  await page.keyboard.press('ArrowRight'); await expect(page.locator('#ct-calificaciones')).toHaveAttribute('aria-selected', 'true');
  expect(await page.evaluate(() => location.hash)).toBe('#modulo-3/calificaciones');
  await go(page, 'modulo-3/m3-s1/tema-m3-repaso'); await expect(page.locator('.ind a[aria-current="page"]')).toHaveCount(1);
});

test('[exp-05 h21] pantalla completa: botón de salida y foco dentro', async ({page}) => {
  await go(page, 'lab-temp');
  const b = page.getByRole('button', {name: 'Pantalla completa'});
  if (!(await b.count())) return; /* el navegador no ofrece pantalla completa: el botón no se muestra */
  await b.click(); await page.waitForTimeout(300);
  if (await page.evaluate(() => !!document.fullscreenElement)) {
    const x = page.getByRole('button', {name: 'Salir de pantalla completa'});
    await expect(x).toBeVisible();
    expect(await page.evaluate(() => document.fullscreenElement.contains(document.activeElement))).toBe(true);
    await x.click(); await page.waitForTimeout(300);
    await expect(b).toBeFocused();
  }
});

test('vista #accesibilidad: objetivo, estado, limitaciones, fecha y contacto pendiente', async ({page}) => {
  await go(page, 'accesibilidad');
  const t = await page.locator('main').innerText();
  for (const x of ['WCAG 2.2', 'AA', 'Parcialmente conforme', 'Limitaciones conocidas', '3 de diciembre de 2026', 'pendiente de publicar']) expect(t).toContain(x);
});

test('[exp-03 h1/h16/h17] cuadernos: nbformat 4.5 con id, versiones, y el del curso 7 con anthropic y Secretos de Colab', async ({page}, info) => {
  await go(page, 'modulo-7/recursos');
  await expect(page.locator('main')).toContainText('descomprímelo');
  const b = page.getByRole('button', {name: /Cuaderno para Colab/}); await expect(b).toBeEnabled();
  const [d] = await Promise.all([page.waitForEvent('download'), b.click()]);
  const dir = info.outputPath('nb'); fs.mkdirSync(dir, {recursive: true}); const zip = path.join(dir, 'm7.zip'); fs.copyFileSync(await d.path(), zip);
  const out = execSync(`cd ${dir} && unzip -o -q m7.zip && python3 -c "
import json,glob,re
d=json.load(open(glob.glob('*.ipynb')[0]))
assert d['nbformat']==4 and d['nbformat_minor']==5
ids=[c['id'] for c in d['cells']]
assert all(re.match(r'^[A-Za-z0-9_-]{1,64}$',i) for i in ids) and len(set(ids))==len(ids)
src=[''.join(c['source']) for c in d['cells']]
assert any('%pip install' in s and 'anthropic' in s for s in src)
assert any('md.version' in s for s in src)
assert any('from google.colab import userdata' in s for s in src)
assert not any(re.search(r'sk-ant', s) for s in src)
print('ok', len(ids))
"`).toString();
  expect(out).toContain('ok');
});

test('[exp-03 h15] Markdown: la negrita de las fórmulas no se rompe', async ({page}) => {
  await go(page, 'modulo-3/recursos');
  const b = page.getByRole('button', {name: /Descargar apuntes/}); await expect(b).toBeEnabled();
  const [d] = await Promise.all([page.waitForEvent('download'), b.click()]);
  const md = fs.readFileSync(await d.path(), 'utf8');
  expect(md).not.toMatch(/\*\*[^*\n]*:\s\*\*/);
  expect(md).toMatch(/^> \*\*[^*]+:\*\* /m);
  expect(md).not.toMatch(/asignatura|University|<span/i);
});

test('[exp-06 h4] el documento de progreso usa el logo en trazados, no texto', async ({page}) => {
  await go(page, 'expediente');
  const [d] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', {name: 'Descargar', exact: true}).click()]);
  const html = fs.readFileSync(await d.path(), 'utf8');
  expect(html).toContain('aria-label="Elevate Academy"'); expect((html.match(/<path d=/g) || []).length).toBeGreaterThan(10);
  expect(html).not.toContain('<b>ELEVATE'); expect(html).toContain('Elevate Academy');
  expect(html).not.toMatch(/University|IA-10\d|Superada/);
});

test('[exp-09 h1/h8, exp-04 h12] calendario coherente con la semana tipo y texto honesto', async ({page}) => {
  await go(page, 'plan/calendario');
  await page.locator('#calendario details.calc summary').click();
  const t = await page.locator('#calendario').innerText();
  expect(t).toMatch(/Terminarías hacia/);
  expect(t).toMatch(/Medio o Mínimo, terminarías hacia/);
  expect(t).not.toMatch(/no mueve esta fecha/);
  const r = D.WEEK.completo, tot = r.reduce((a, x) => a + x[2], 0), res = r.filter(x => /curso|proyecto/i.test(x[1])).reduce((a, x) => a + x[2], 0);
  expect(res / tot).toBeGreaterThan(0.3); expect(res / tot).toBeLessThan(0.9);
});

test('recursos de pago: etiqueta y horas de pago por ruta', async ({page}) => {
  await go(page, 'modulo-3/recursos');
  await page.locator('details.gr > summary').first().click();
  await expect(page.locator('.tag.pago').first()).toContainText('De pago');
  await go(page, 'plan/rutas');
  /* v7: quien empieza tiene «Solo recursos gratuitos»: la ruta dice qué cuesta sin ella; al quitarla, las horas de pago */
  await expect(page.locator('article.ruta').first()).toContainText('Sin costes aparte');
  await page.locator('label.gratis input').uncheck();
  await expect(page.locator('article.ruta').first()).toContainText('de cursos de pago');
  await go(page, 'modulo-3/m3-s1/rec-m3a'); await expect(page.locator('main')).toContainText(/de pago/i);
});

test('[exp-06 h23] laboratorios ordenados por curso en #laboratorio', async ({page}) => {
  await go(page, 'laboratorio');
  const n = (await page.locator('main .cur').allTextContents()).map(t => parseInt(t.replace(/^\D*/, '')));
  expect(n.length).toBe(Object.keys(D.LABINFO).length);
  expect(n).toEqual([...n].sort((a, b) => a - b));
});

test('[exp-05 h16] línea temporal sin texto blanco sobre tramos claros', async ({page}) => {
  await go(page, 'estado'); await page.waitForTimeout(300);
  const bad = await page.evaluate(() => [...document.querySelectorAll('#historia svg text')].filter(t => /#fff\b|white/i.test((t.getAttribute('style') || '') + (t.getAttribute('fill') || '')) && !t.closest('.tl-era-s, [data-fuerte]')).length);
  expect(bad).toBe(0);
});

test('tablas apiladas con etiqueta en cada celda', async ({page}) => {
  for (const v of ['plan', 'expediente', 'estado']) {
    await go(page, v); await page.waitForTimeout(200);
    expect(await page.locator('.stack td:not([data-l]):not([colspan]), .stk td:not([data-l])').count(), v).toBe(0);
  }
});
