// v7: evaluación verificable con un doble de Supabase (mismas RPC y reglas que el servidor real): examen final corregido en
// el servidor (aprobado, y suspenso con espera de 24 h), entrega del proyecto, revisión por dos personas, certificado emitido,
// verificado en #verificar/… y revocado; modo práctica sin cuenta; cuadernos con su enlace a Colab; página «Qué incluye».
import {test} from '@playwright/test';
import {supabaseFalso, expect, go, ready, errors, entrar} from './helpers.js';
import IDX from '../../src/data/indice.js';

const PW = 'contraseña-segura-1';
const COMENTA = ['El planteamiento está claro y los datos están bien citados en la memoria.', 'Añadiría el coste de cada tipo de error y una conclusión con la decisión.'];
/* banco falso del curso 1: 4 preguntas por tema, la correcta en la posición 0 */
const T1 = IDX.m1.temas.map(t => t.id);
const banco = () => T1.flatMap((tema, t) => [0, 1, 2, 3].map(j => ({id: `m1-${String(t * 4 + j).padStart(12, '0')}`, q: `Pregunta ${t * 4 + j + 1} sobre ${tema}`, o: ['La correcta', 'Otra', 'Otra más', 'Ninguna'], a: 0, t, tema, negocio: true})));
const montar = () => {
  const f = supabaseFalso();
  f.srv.cargarBanco('m1', banco());
  f.srv.cargarRubricas({m1: {tecnica: IDX.m1.rubrica.criterios.length, negocio: IDX.m1.rubrica.criterios.length}});
  f.srv.cargarRutas([{ruta: 'completo', curso: 'm1', variante: 'tecnica', temas: null, proyecto: true}]);
  return f;
};
/* aprueba el examen del curso 1 en el servidor por debajo (atajo para quien revisa) */
const aprobarPorDebajo = (srv, uid) => srv.ev.intentos.push({id: 'int-' + uid, user_id: uid, curso: 'm1', variante: 'tecnica', ruta: 'completo', modo: 'examen', preguntas: [], respuestas: [], inicio: Date.now() - 6e5, limite: Date.now(), enviado: Date.now() - 6e4, aciertos: 9, total: 10, aprobado: true, repasar: []});
/* cierra el momento de cierre (logros, examen aprobado) si está abierto */
const cerrarCierre = async p => {const d = p.locator('dialog.closure[open]'); if (await d.count()) {await p.keyboard.press('Escape'); await expect(d).toHaveCount(0)}};
/* pulsa aunque aparezca un momento de cierre por encima (llegan con un pequeño retraso y bajo carga, más) */
const pulsar = async (p, loc) => {for (let i = 0; i < 8; i++) {await cerrarCierre(p); try {await loc.click({timeout: 2500}); return} catch (e) {if (i === 7) throw e}}};
const responder = async (p, srv, bien) => {
  await expect(p.locator('.reloj [role=timer]')).toContainText('Tiempo restante');
  const it = srv.ev.intentos.find(i => !i.enviado);
  for (const q of it.preguntas) await p.locator(`input[name="exs-${q}"][value="${bien ? 0 : 1}"]`).check();
  await p.locator('.b-env').click();
};

test('examen final en el servidor: aprobado; suspenso con temas a repasar y espera de 24 h', async ({browser}) => {
  const {srv, dispositivo} = montar();
  srv.crearCuenta({email: 'ana@example.com', password: PW, nombre: 'Ana'});
  srv.crearCuenta({email: 'beto@example.com', password: PW, nombre: 'Beto'});
  const c = await dispositivo(browser); const p = await c.newPage(); const e = errors(p);
  await entrar(p, 'ana@example.com', PW);
  await go(p, 'modulo-1/final/examen');
  await expect(p.locator('main .srv')).toContainText('corregido en el servidor');
  await p.getByRole('button', {name: 'Empezar el examen final'}).click();
  await expect(p.locator('main fieldset.dq')).toHaveCount(10);
  /* las preguntas llegan sin la respuesta correcta */
  expect(await p.evaluate(() => document.querySelector('main').innerHTML.includes('"a"'))).toBe(false);
  await responder(p, srv, true);
  await expect(p.locator('#exs-res-h')).toHaveText('Aprobado');
  await expect(p.locator('main .cifra')).toContainText('10 de 10');
  await expect.poll(() => p.evaluate(() => JSON.parse(localStorage.getItem('umachina-progreso-v2')).r['pass:m1'][0].ok)).toBe(10);
  expect(e).toEqual([]);
  await c.close();

  const c2 = await dispositivo(browser); const p2 = await c2.newPage();
  await entrar(p2, 'beto@example.com', PW);
  await go(p2, 'modulo-1/final/examen');
  await p2.getByRole('button', {name: 'Empezar el examen final'}).click();
  await responder(p2, srv, false);
  await expect(p2.locator('#exs-res-h')).toHaveText('Todavía no');
  await expect(p2.locator('main .rep li').first()).toBeVisible();
  await expect(p2.locator('main .espera')).toContainText('Podrás repetirlo');
  await p2.reload(); await ready(p2);
  await expect(p2.locator('main .espera')).toContainText('Podrás repetirlo');
  await expect(p2.getByRole('button', {name: 'Empezar el examen final'})).toHaveCount(0);
  await c2.close();
});

test('entrega, revisión por dos personas, certificado verificado en #verificar y revocado', async ({browser}) => {
  test.setTimeout(150_000);
  const {srv, dispositivo} = montar();
  const ana = srv.crearCuenta({email: 'ana@example.com', password: PW, nombre: 'Ana Pérez'});
  const beto = srv.crearCuenta({email: 'beto@example.com', password: PW, nombre: 'Beto'});
  const cris = srv.crearCuenta({email: 'cris@example.com', password: PW, nombre: 'Cris'});
  [beto, cris].forEach(u => aprobarPorDebajo(srv, u));
  /* Ana entrega su proyecto */
  const c = await dispositivo(browser); const p = await c.newPage(); const e = errors(p);
  await entrar(p, 'ana@example.com', PW);
  await go(p, 'modulo-1/final/proyecto');
  await p.locator('#en-repo').fill('http://inseguro.example');
  await p.getByRole('button', {name: 'Entregar el proyecto'}).click();
  await expect(p.locator('#en-repo')).toHaveAttribute('aria-invalid', 'true');
  await p.locator('#en-repo').fill('https://github.com/ana/proyecto-curso-1');
  await p.locator('#en-mem').fill('Tres problemas de mi trabajo planteados con IA, con su viabilidad y sus riesgos.');
  await p.getByRole('button', {name: 'Entregar el proyecto'}).click();
  await expect(p.locator('main .est')).toContainText('En revisión');
  /* Beto y Cris la revisan, sin saber de quién es */
  for (const [email, fin] of [['beto@example.com', 'falta otra revisión'], ['cris@example.com', 'queda aprobada']]) {
    const cx = await dispositivo(browser); const q = await cx.newPage(); const eq = errors(q);
    await entrar(q, email, PW);
    await go(q, 'revisar/m1');
    await expect(q.locator('h1')).toHaveText('Revisa proyectos');
    await expect(q.locator('.ent')).toContainText('Entrega del curso 1');
    await expect(q.locator('.ent')).not.toContainText('Ana');
    await expect(q.locator('.ent a[href="https://github.com/ana/proyecto-curso-1"]')).toBeVisible();
    await q.getByRole('button', {name: 'Enviar la revisión'}).click();
    await expect(q.locator('.ent .err').first()).toContainText('Elige un nivel');
    const n = await q.locator('fieldset.crit').count();
    for (let j = 0; j < n; j++) await q.locator(`input[name="rv-${j}"][value="${j === 0 ? 2 : 1}"]`).check();
    await q.locator('#rv-f').fill(COMENTA[0]); await q.locator('#rv-m').fill(COMENTA[1]);
    await q.getByRole('button', {name: 'Enviar la revisión'}).click();
    await expect(q.locator('#rv-hecho')).toContainText(fin);
    expect(eq).toEqual([]);
    await cx.close();
  }
  /* Ana ve las revisiones (anónimas), aprueba el examen y emite el certificado */
  await p.reload(); await ready(p);
  await expect(p.locator('main .est')).toContainText('Aprobada');
  await expect(p.locator('main .rev')).toHaveCount(2);
  await expect(p.locator('main .rev').first()).toContainText(COMENTA[0]);
  await expect(p.locator('main .rev').first()).not.toContainText('Beto');
  await go(p, 'modulo-1/final/examen');
  await p.getByRole('button', {name: 'Empezar el examen final'}).click();
  await responder(p, srv, true);
  await expect(p.locator('#exs-res-h')).toHaveText('Aprobado');
  await go(p, 'expediente/certificados');
  await pulsar(p, p.getByRole('button', {name: /Emitir el certificado del curso 1/}));
  await expect(p.locator('#certificados .cert')).toContainText('Curso 1');
  const codigo = (await p.locator('#certificados .cert .mono').textContent()).trim();
  expect(codigo).toMatch(/^EA-[0-9A-F]{4}-[0-9A-F]{4}-[0-9A-F]{4}-[0-9A-F]{4}$/);
  expect(e).toEqual([]);
  /* cualquiera lo verifica, sin cuenta */
  const anon = await dispositivo(browser); const v = await anon.newPage(); const ev = errors(v);
  await go(v, 'verificar/' + codigo);
  await expect(v.locator('h1')).toHaveText('Verificar un certificado');
  await expect(v.locator('main')).toContainText('Certificado válido');
  await expect(v.locator('main h2').first()).toHaveText('Ana Pérez');
  await expect(v.locator('main')).toContainText('revisado por 2 personas');
  await expect(v.locator('main')).not.toContainText('ana@example.com');
  /* Ana lo revoca (con confirmación) y deja de verificarse */
  await pulsar(p, p.locator('#certificados .cert').getByRole('button', {name: /Revocar/}));
  await pulsar(p, p.locator('#certificados .cert').getByRole('button', {name: /Confirmar: revocar/}));
  await expect(p.locator('#certificados .cert')).toHaveCount(0);
  await v.reload(); await ready(v);
  await expect(v.locator('main')).toContainText('No existe o se ha revocado');
  expect(ev).toEqual([]);
  await anon.close(); await c.close();
});

test('sin cuenta: el examen es de práctica, con aviso; el proyecto invita a crear una cuenta', async ({browser}) => {
  const {dispositivo} = montar();
  const c = await dispositivo(browser); const p = await c.newPage(); const e = errors(p);
  await go(p, 'modulo-1/final/examen');
  await expect(p.locator('main .practica')).toContainText('Este examen es de práctica: para que cuente para un certificado, crea una cuenta');
  await p.getByRole('button', {name: 'Empezar el examen final'}).click();
  await expect(p.locator('main fieldset.dq')).toHaveCount(10);
  await go(p, 'expediente/certificados');
  await expect(p.locator('#certificados')).toContainText('necesitas una cuenta');
  expect(await p.evaluate(() => window.__sbCreado || 0)).toBe(0);
  expect(e).toEqual([]);
  await c.close();
});
