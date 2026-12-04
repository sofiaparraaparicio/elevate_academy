// Cuentas propias (email y contraseña) fuera de claude.ai, con un doble de Supabase: registro, entrar, fusión del avance local,
// segundo dispositivo, salir (borrar o dejar la copia), borrar la cuenta, errores en español y recuperación de contraseña.
// Y dentro de claude.ai (doble de window.claude) no aparece nada de esto.
import {test} from '@playwright/test';
import {supabaseFalso, expect, LS, SESION, v2, raw, reg, go, ready, errors, seed, entrar, subido} from './helpers.js';
import {makeCloud} from '../v5/helpers.js';

const PW = 'contraseña-segura-1';
const personales = d => d ? Object.keys(d.r).filter(k => !k.startsWith('mig:') && k !== 'gratis' && d.r[k][0] != null) : [];

test('sin sesión: «Entrar» en la cabecera, aviso discreto en Inicio y Tus datos, y supabase-js no se carga', async ({browser}) => {
  const {dispositivo} = supabaseFalso();
  const c = await dispositivo(browser); const p = await c.newPage(); const e = errors(p);
  const pedidas = []; p.on('request', r => pedidas.push(r.url()));
  await go(p, 'inicio');
  await expect(p.locator('header a.cbt.entrar')).toHaveAttribute('href', '#cuenta/entrar');
  await expect(p.locator('.cta-cuenta')).toContainText('Crea una cuenta para que tu avance te siga en cualquier dispositivo');
  await go(p, 'expediente/s-datos');
  await expect(p.locator('#s-datos .cta-cuenta')).toBeVisible();
  await expect(p.locator('#share-d')).toContainText('entrar con tu cuenta de Elevate Academy');
  expect(await p.evaluate(() => window.__sbCreado || 0)).toBe(0);
  expect(pedidas.filter(u => /nube-supabase|Cuenta-/.test(u))).toEqual([]);
  expect(e).toEqual([]);
  await c.close();
});

test('crear cuenta: validación en español, «Revisa tu correo», reenviar y entrar con el enlace de confirmación', async ({browser}) => {
  const {srv, dispositivo} = supabaseFalso();
  const c = await dispositivo(browser); const p = await c.newPage(); const e = errors(p);
  await go(p, 'cuenta/crear');
  await expect(p.locator('h1')).toBeFocused();
  await expect(p.getByRole('tab', {name: 'Crear cuenta'})).toHaveAttribute('aria-selected', 'true');
  /* enviar vacío: errores en cada campo, foco en el primero */
  await p.getByRole('button', {name: 'Crear cuenta'}).click();
  await expect(p.locator('#c-nombre')).toBeFocused();
  await expect(p.locator('#c-nombre')).toHaveAttribute('aria-invalid', 'true');
  await expect(p.locator('#c-nombre')).toHaveAttribute('aria-describedby', /c-nombre-e/);
  await expect(p.locator('#c-nombre-e')).toHaveText(/Escribe tu nombre/);
  await expect(p.locator('#c-acepto-e')).toContainText('política de privacidad');
  /* autocomplete correctos */
  await expect(p.locator('#c-nombre')).toHaveAttribute('autocomplete', 'name');
  await expect(p.locator('#c-email')).toHaveAttribute('autocomplete', 'email');
  await expect(p.locator('#c-password')).toHaveAttribute('autocomplete', 'new-password');
  await p.locator('#c-nombre').fill('Ana Pérez');
  await p.locator('#c-email').fill('ana@example.com');
  await p.locator('#c-password').fill('corta');
  await expect(p.locator('#c-fuerza')).toContainText('Muy corta');
  await p.locator('#c-password').fill(PW);
  await expect(p.locator('#c-fuerza')).not.toContainText('Muy corta');
  await expect(p.locator('a[href="#privacidad"]').first()).toBeVisible();
  await p.locator('#c-acepto').check();
  await p.getByRole('button', {name: 'Crear cuenta'}).click();
  await expect(p.locator('h1')).toHaveText('Revisa tu correo');
  await expect(p.locator('main')).toContainText('ana@example.com');
  await p.getByRole('button', {name: 'Reenviar el correo'}).click();
  await expect(p.locator('main')).toContainText('Te hemos enviado otro correo');
  expect(srv.correos.filter(x => x.tipo === 'signup')).toHaveLength(2);
  /* la vuelta de los correos es la URL sin hash + #cuenta */
  expect(srv.correos[0].redirect).toMatch(/\/publicado\/elevate\/index\.html#cuenta$/);
  /* sin confirmar no se puede entrar */
  await p.reload(); await ready(p);
  await p.getByRole('tab', {name: 'Entrar'}).click();
  await p.locator('#e-email').fill('ana@example.com'); await p.locator('#e-password').fill(PW);
  await p.locator('form[aria-label="Entrar"] button[type=submit]').click();
  await expect(p.locator('#e-password-e')).toContainText('Todavía no has confirmado tu email');
  /* abre el enlace del último correo: entra */
  await p.goto(srv.ultimoCorreo('ana@example.com', 'signup').url);
  await expect(p.locator('header .cbt .ini')).toHaveText('AP', {timeout: 15000});
  await ready(p);
  await expect(p.locator('h1')).toHaveText('Tu cuenta');
  expect(new URL(p.url()).search).toBe('');
  await expect(p.locator('main')).toContainText('ana@example.com');
  expect(e).toEqual([]);
  await c.close();
});

test('entrar: el avance local se une al de la cuenta y un segundo dispositivo lo ve (también en directo)', async ({browser}) => {
  const {srv, dispositivo} = supabaseFalso();
  const uid = srv.crearCuenta({email: 'ana@example.com', password: PW, nombre: 'Ana'});
  srv.docs.set(uid + '|progreso', {datos: v2({'done:m2a': 1, route: 'datos'}, 0, Date.now() - 60000), actualizado: 'x'});
  const c1 = await dispositivo(browser);
  await seed(c1, {[LS]: v2({'done:m1a': 1, 'done:m1h': 1}, 0, Date.now() - 30000)});
  const p1 = await c1.newPage(); const e = errors(p1);
  await entrar(p1, 'ana@example.com', PW);
  await expect(p1.locator('.aviso')).toContainText('Has entrado');
  await go(p1, 'cuenta'); await subido(p1);
  expect(await reg(p1, 'done:m2a')).toBe(1); expect(await reg(p1, 'done:m1a')).toBe(1);
  const nube = srv.doc(uid, 'progreso').r;
  expect(nube['done:m1a'][0]).toBe(1); expect(nube['done:m1h'][0]).toBe(1); expect(nube['done:m2a'][0]).toBe(1);
  /* al recargar, la sesión se conecta sola */
  await p1.reload(); await expect(p1.locator('header .cbt .ini')).toHaveText('A');
  /* segundo dispositivo */
  const c2 = await dispositivo(browser); const p2 = await c2.newPage();
  await entrar(p2, 'ana@example.com', PW);
  await expect.poll(() => reg(p2, 'done:m1a')).toBe(1);
  await go(p2, 'modulo-1/recursos');
  /* lo que marca el primero llega al segundo sin recargar (Realtime) */
  await go(p1, 'modulo-2/recursos');
  const li = p1.locator('#i-m2b'); const det = p1.locator('details.gr').filter({has: li}).last();
  if (await det.count() && !(await det.first().evaluate(d => d.open))) await det.first().locator(':scope > summary').click();
  await li.locator('label.ck input[type=checkbox]').click();
  await expect.poll(() => reg(p2, 'done:m2b'), {timeout: 10000}).toBe(1);
  expect(e).toEqual([]);
  await c1.close(); await c2.close();
});

test('salir: subir lo pendiente y borrar la copia de este navegador o dejarla', async ({browser}) => {
  const {srv, dispositivo} = supabaseFalso();
  const uid = srv.crearCuenta({email: 'bea@example.com', password: PW, nombre: 'Bea Gil'});
  const c = await dispositivo(browser); const p = await c.newPage(); const e = errors(p);
  await entrar(p, 'bea@example.com', PW);
  await go(p, 'modulo-1/recursos');
  const li = p.locator('#i-m1a'); const det = p.locator('details.gr').filter({has: li}).last();
  if (await det.count() && !(await det.first().evaluate(d => d.open))) await det.first().locator(':scope > summary').click();
  await li.locator('label.ck input[type=checkbox]').click();
  /* menú de la cuenta en la cabecera */
  await p.locator('header .cbt').click();
  await expect(p.locator('#menu-cuenta')).toBeVisible();
  await expect(p.locator('#menu-cuenta a')).toHaveText(['Mi progreso', 'Tu cuenta', 'Salir']);
  await p.keyboard.press('Escape'); await expect(p.locator('#menu-cuenta')).toBeHidden();
  await expect(p.locator('header .cbt')).toBeFocused();
  await p.locator('header .cbt').click(); await p.locator('#menu-cuenta a', {hasText: 'Salir'}).click();
  await ready(p);
  await expect(p.locator('#s-t')).toBeFocused();
  /* opción 1: dejar la copia */
  await p.getByRole('button', {name: 'Salir y dejar una copia en este navegador'}).click();
  await expect(p.locator('header a.cbt.entrar')).toBeVisible({timeout: 15000});
  await ready(p);
  await expect(p.locator('.aviso')).toContainText('Tu avance sigue en este navegador');
  expect(srv.doc(uid, 'progreso').r['done:m1a'][0]).toBe(1); /* se subió antes de salir */
  expect(await reg(p, 'done:m1a')).toBe(1);
  expect(await p.evaluate(k => localStorage.getItem(k), SESION)).toBeNull();
  /* opción 2: borrar la copia (vuelve a entrar y sale borrando) */
  await entrar(p, 'bea@example.com', PW);
  await go(p, 'cuenta/salir');
  await p.getByRole('button', {name: 'Salir y borrar la copia de este navegador'}).click();
  await expect(p.locator('header a.cbt.entrar')).toBeVisible({timeout: 15000});
  await ready(p);
  await expect(p.locator('.aviso')).toContainText('se ha borrado la copia de este navegador');
  expect(personales(await raw(p))).toEqual([]); /* tras recargar solo quedan las marcas de migración de una visita nueva */
  expect(personales(await raw(p, 'umachina-notas-v2'))).toEqual([]);
  expect(srv.doc(uid, 'progreso').r['done:m1a'][0]).toBe(1); /* la cuenta lo conserva */
  expect(e).toEqual([]);
  await c.close();
});

test('salir sin conexión: no borra la copia local si quedan cambios sin subir', async ({browser}) => {
  const {srv, dispositivo} = supabaseFalso();
  srv.crearCuenta({email: 'eva@example.com', password: PW});
  const c = await dispositivo(browser); const p = await c.newPage();
  await entrar(p, 'eva@example.com', PW);
  await go(p, 'cuenta');
  srv.cfg.red = false;
  await go(p, 'modulo-1/recursos');
  const li = p.locator('#i-m1a'); const det = p.locator('details.gr').filter({has: li}).last();
  if (await det.count() && !(await det.first().evaluate(d => d.open))) await det.first().locator(':scope > summary').click();
  await li.locator('label.ck input[type=checkbox]').click();
  await go(p, 'cuenta/salir');
  await p.getByRole('button', {name: 'Salir y borrar la copia de este navegador'}).click();
  await expect(p.locator('#salida .err')).toContainText(/No se han? podido subir/, {timeout: 15000});
  expect(await reg(p, 'done:m1a')).toBe(1);
  await expect(p.locator('header .cbt .ini')).toBeVisible();
  await c.close();
});

test('borrar mi cuenta: hay que escribir BORRAR; borra el servidor y lo local', async ({browser}) => {
  const {srv, dispositivo} = supabaseFalso();
  const uid = srv.crearCuenta({email: 'cris@example.com', password: PW, nombre: 'Cris'});
  srv.docs.set(uid + '|progreso', {datos: v2({'done:m2a': 1}), actualizado: 'x'});
  const c = await dispositivo(browser); const p = await c.newPage(); const e = errors(p);
  await entrar(p, 'cris@example.com', PW);
  await go(p, 'cuenta'); await subido(p);
  await p.getByRole('button', {name: 'Borrar mi cuenta'}).click();
  await expect(p.locator('#b-palabra')).toBeFocused();
  const boton = p.getByRole('button', {name: 'Borrar mi cuenta para siempre'});
  await expect(boton).toBeDisabled();
  await p.locator('#b-palabra').fill('borrar'); await expect(boton).toBeDisabled();
  await p.locator('#b-palabra').fill('BORRAR'); await expect(boton).toBeEnabled();
  await boton.click();
  await expect(p.locator('header a.cbt.entrar')).toBeVisible({timeout: 15000});
  await ready(p);
  await expect(p.locator('.aviso')).toContainText('Tu cuenta y todos sus datos se han borrado');
  expect(srv.usuarios.has('cris@example.com')).toBe(false);
  expect(srv.doc(uid, 'progreso')).toBeNull();
  expect(personales(await raw(p))).toEqual([]);
  /* ya no se puede entrar */
  await go(p, 'cuenta/entrar');
  await p.locator('#e-email').fill('cris@example.com'); await p.locator('#e-password').fill(PW);
  await p.locator('form[aria-label="Entrar"] button[type=submit]').click();
  await expect(p.locator('#e-password-e')).toContainText('El email o la contraseña no son correctos');
  expect(e).toEqual([]);
  await c.close();
});

test('errores de Supabase en español: credenciales, email ya registrado, límite de intentos y sin conexión', async ({browser}) => {
  const {srv, dispositivo} = supabaseFalso();
  srv.crearCuenta({email: 'dani@example.com', password: PW});
  const c = await dispositivo(browser); const p = await c.newPage(); const e = errors(p);
  await go(p, 'cuenta/entrar');
  const enviar = () => p.locator('form[aria-label="Entrar"] button[type=submit]').click();
  await p.locator('#e-email').fill('dani@example.com'); await p.locator('#e-password').fill('mala-contraseña');
  await enviar();
  await expect(p.locator('#e-password-e')).toHaveText(/El email o la contraseña no son correctos/);
  await expect(p.locator('#e-password')).toHaveAttribute('aria-invalid', 'true');
  await expect(p.locator('#e-password')).toBeFocused();
  await expect(p.locator('div.sr[role=status]').last()).toContainText('no son correctos');
  srv.cfg.limite = true; await enviar();
  await expect(p.locator('#e-password-e')).toContainText('Demasiados intentos');
  srv.cfg.limite = false; srv.cfg.red = false; await enviar();
  await expect(p.locator('#e-password-e')).toContainText('No hay conexión con el servidor de cuentas');
  srv.cfg.red = true;
  /* email ya registrado (Supabase no lo dice: devuelve un usuario sin identidades) */
  await p.getByRole('tab', {name: 'Crear cuenta'}).click();
  await p.locator('#c-nombre').fill('Dani'); await p.locator('#c-email').fill('dani@example.com'); await p.locator('#c-password').fill(PW); await p.locator('#c-acepto').check();
  await p.getByRole('button', {name: 'Crear cuenta'}).click();
  await expect(p.locator('#c-email-e')).toContainText('Ya hay una cuenta con este email');
  /* email mal escrito */
  await p.locator('#c-email').fill('dani@'); await p.getByRole('button', {name: 'Crear cuenta'}).click();
  await expect(p.locator('#c-email-e')).toContainText('no parece válido');
  /* nunca en inglés */
  expect(await p.locator('main').innerText()).not.toMatch(/Invalid|credentials|rate limit|Failed to fetch|already registered/i);
  expect(e).toEqual([]);
  await c.close();
});

test('recuperar la contraseña: enlace por correo, contraseña nueva y entrar con ella', async ({browser}) => {
  const {srv, dispositivo} = supabaseFalso();
  srv.crearCuenta({email: 'eli@example.com', password: PW, nombre: 'Eli'});
  const c = await dispositivo(browser); const p = await c.newPage(); const e = errors(p);
  await go(p, 'cuenta/entrar');
  await p.getByRole('button', {name: 'He olvidado mi contraseña'}).click();
  await expect(p.locator('#o-email')).toBeFocused();
  await p.locator('#o-email').fill('eli@example.com');
  await p.getByRole('button', {name: 'Enviar el enlace'}).click();
  await expect(p.locator('main')).toContainText('te llegará un correo');
  const correo = srv.ultimoCorreo('eli@example.com', 'recovery');
  expect(correo.redirect).toMatch(/#cuenta$/);
  await p.goto(correo.url);
  await expect(p.locator('h1')).toHaveText('Elige una contraseña nueva', {timeout: 15000});
  await expect(p.locator('#r-nueva')).toHaveAttribute('autocomplete', 'new-password');
  await p.locator('#r-nueva').fill('nueva-clave-2026'); await p.locator('#r-confirmar').fill('otra-cosa-2026');
  await p.getByRole('button', {name: 'Guardar la contraseña nueva'}).click();
  await expect(p.locator('#r-confirmar-e')).toContainText('no coinciden');
  await p.locator('#r-confirmar').fill('nueva-clave-2026');
  await p.getByRole('button', {name: 'Guardar la contraseña nueva'}).click();
  await expect(p.locator('.aviso')).toContainText('Tu contraseña nueva está guardada');
  await expect(p.locator('h1')).toHaveText('Tu cuenta');
  expect(srv.usuarios.get('eli@example.com').password).toBe('nueva-clave-2026');
  /* un enlace caducado vuelve con el error en la URL: mensaje en español en #cuenta */
  await p.goto('about:blank'); /* la vuelta desde Supabase es una carga completa, no un cambio de hash */
  await p.goto('index.html#error=access_denied&error_code=otp_expired&error_description=Email+link+is+invalid+or+has+expired');
  await ready(p);
  await expect(p.locator('h1')).toBeVisible();
  expect(new URL(p.url()).hash).toBe('#cuenta');
  await expect(p.locator('.aviso')).toContainText('El enlace ha caducado o ya se ha usado');
  expect(e).toEqual([]);
  await c.close();
});

test('dentro de claude.ai (window.claude) todo sigue igual: sin «Entrar», sin avisos de cuenta y sin Supabase', async ({browser}) => {
  const cloud = makeCloud(); const {dispositivo} = supabaseFalso();
  const c = await dispositivo(browser); await cloud.attach(c);
  const p = await c.newPage(); const e = errors(p);
  await go(p, 'inicio');
  await expect(p.locator('header .cbt')).toHaveCount(0);
  await expect(p.locator('.cta-cuenta')).toHaveCount(0);
  await go(p, 'expediente/s-datos');
  await expect(p.locator('#s-datos .tx').first()).toContainText('guardado en tu cuenta', {timeout: 10000});
  await expect(p.locator('.cta-cuenta')).toHaveCount(0);
  await go(p, 'cuenta');
  await expect(p.locator('main')).toContainText('No necesitas otra cuenta');
  expect(await p.evaluate(() => window.__sbCreado || 0)).toBe(0);
  await expect(p.locator('footer a[href="#privacidad"]')).toBeVisible();
  expect(e).toEqual([]);
  await c.close();
});

test('#privacidad: hechos, bloque legal pendiente marcado y enlace en el pie', async ({page}) => {
  const e = errors(page);
  await go(page, 'privacidad');
  await expect(page.locator('h1')).toHaveText('Privacidad');
  await expect(page.locator('.pendiente-legal')).toContainText('Pendiente: identidad y contacto de la responsable del tratamiento');
  const t = await page.locator('main').innerText();
  for (const x of ['Supabase', 'Irlanda', 'Hasta que borras tu cuenta', 'No hay cookies de seguimiento', 'Exportar', 'Borrar tu cuenta']) expect(t).toContain(x);
  await expect(page.locator('footer a[href="#privacidad"]')).toHaveAttribute('aria-current', 'page');
  expect(e).toEqual([]);
});
