/* Acciones de la cuenta propia (Supabase): crear cuenta, entrar, recuperar la contraseña, cambiar nombre y contraseña, salir y
   borrar la cuenta. Se carga bajo demanda con la vista #cuenta. Todas devuelven {ok, msg?, campo?} con el mensaje ya en español:
   nunca se muestra el texto en inglés de Supabase. */
import {cliente, cuenta, avisoTrasRecargar, marcarSalida} from './cuenta.svelte.js';
import {LS_P, LS_N, LS_P1, LS_N1, LS_DEV} from './persistencia.js';

/** Dirección a la que vuelven los enlaces de los correos: la URL actual sin hash ni parámetros + #cuenta. */
export const urlVuelta = (loc = location) => loc.origin + loc.pathname + '#cuenta';

/* ---------- errores en español ---------- */
const POR_CODIGO = {
  invalid_credentials: 'El email o la contraseña no son correctos.',
  email_not_confirmed: 'Todavía no has confirmado tu email. Abre el enlace del correo que te enviamos o pide otro.',
  user_already_exists: 'Ya hay una cuenta con este email. Entra con tu contraseña o recupérala.',
  email_exists: 'Ya hay una cuenta con este email. Entra con tu contraseña o recupérala.',
  over_email_send_rate_limit: 'Se han enviado demasiados correos en poco tiempo. Espera unos minutos y vuelve a intentarlo.',
  over_request_rate_limit: 'Demasiados intentos seguidos. Espera unos minutos y vuelve a intentarlo.',
  over_sms_send_rate_limit: 'Demasiados intentos seguidos. Espera unos minutos y vuelve a intentarlo.',
  weak_password: 'La contraseña es demasiado débil: usa al menos 8 caracteres y mezcla letras y números.',
  same_password: 'La contraseña nueva tiene que ser distinta de la actual.',
  email_address_invalid: 'Ese email no parece válido. Revisa que esté bien escrito.',
  email_address_not_authorized: 'No se pueden enviar correos a ese email ahora mismo. Prueba con otro o vuelve a intentarlo más tarde.',
  signup_disabled: 'Ahora mismo no se pueden crear cuentas nuevas.',
  email_provider_disabled: 'Ahora mismo no se pueden crear cuentas nuevas.',
  validation_failed: 'Revisa los datos: falta alguno o no tiene el formato correcto.',
  otp_expired: 'El enlace ha caducado o ya se ha usado. Pide uno nuevo.',
  flow_state_not_found: 'El enlace ha caducado o ya se ha usado. Pide uno nuevo.',
  flow_state_expired: 'El enlace ha caducado. Pide uno nuevo.',
  session_not_found: 'Tu sesión ha caducado. Vuelve a entrar.',
  session_expired: 'Tu sesión ha caducado. Vuelve a entrar.',
  refresh_token_not_found: 'Tu sesión ha caducado. Vuelve a entrar.',
  user_not_found: 'No hay ninguna cuenta con esos datos.',
  reauthentication_needed: 'Por seguridad, vuelve a entrar antes de cambiar la contraseña.',
  request_timeout: 'El servidor ha tardado demasiado en responder. Vuelve a intentarlo.'
};
const SIN_RED = 'No hay conexión con el servidor de cuentas. Comprueba tu conexión y vuelve a intentarlo.';
/** Traduce un error de Supabase (auth, base de datos o red) a un texto claro en español. */
export const traducir = (e, nav = globalThis.navigator) => {
  if (!e) return '';
  const code = String(e.code || ''), msg = String(e.message || ''), st = +e.status || 0;
  if ((nav && nav.onLine === false) || e.name === 'AuthRetryableFetchError' || /failed to fetch|networkerror|load failed|network request failed/i.test(msg)) return SIN_RED;
  if (POR_CODIGO[code]) return POR_CODIGO[code];
  /* versiones o respuestas sin código: por el texto */
  if (/invalid login credentials/i.test(msg)) return POR_CODIGO.invalid_credentials;
  if (/email not confirmed/i.test(msg)) return POR_CODIGO.email_not_confirmed;
  if (/already (been )?registered|already exists/i.test(msg)) return POR_CODIGO.user_already_exists;
  if (/rate limit|too many|only request this after/i.test(msg) || st === 429) return POR_CODIGO.over_request_rate_limit;
  if (/password should|weak password|password is known/i.test(msg)) return POR_CODIGO.weak_password;
  if (/should be different/i.test(msg)) return POR_CODIGO.same_password;
  if (/invalid.*email|email.*invalid/i.test(msg)) return POR_CODIGO.email_address_invalid;
  if (/jwt|session/i.test(msg) || st === 401) return POR_CODIGO.session_expired;
  if (st >= 500) return 'El servidor de cuentas no responde ahora mismo. Vuelve a intentarlo en unos minutos.';
  return 'No se ha podido completar. Vuelve a intentarlo en unos minutos.';
};
const fallo = (e, campo) => ({ok: false, msg: traducir(e), campo});

/* ---------- validación local ---------- */
export const EMAIL_RE = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;
/** Fuerza de una contraseña: {nivel 0–3, texto}. Mínimo 8 caracteres. */
export const fuerza = (p = '') => {
  if (!p) return {nivel: 0, texto: 'Mínimo 8 caracteres.'};
  if (p.length < 8) return {nivel: 0, texto: `Muy corta: ${p.length} de 8 caracteres como mínimo.`};
  let v = 0; if (/[a-z]/.test(p) && /[A-Z]/.test(p)) v++; if (/\d/.test(p)) v++; if (/[^A-Za-z0-9]/.test(p)) v++; if (p.length >= 12) v++;
  return v >= 3 ? {nivel: 3, texto: 'Fuerte.'} : v >= 1 ? {nivel: 2, texto: 'Aceptable. Más larga o con números y símbolos sería más segura.'} : {nivel: 1, texto: 'Débil: añade números, símbolos o más caracteres.'};
};

/* ---------- acciones ---------- */
export async function registrar({nombre, email, password}) {
  try {
    const sb = await cliente();
    const {data, error} = await sb.auth.signUp({email: email.trim(), password, options: {data: {nombre: nombre.trim().slice(0, 80)}, emailRedirectTo: urlVuelta()}});
    if (error) return fallo(error, /password/i.test(String(error.code || error.message)) ? 'password' : 'email');
    /* con la confirmación activa, Supabase no dice si el email ya existía: devuelve un usuario sin identidades */
    if (data.user && Array.isArray(data.user.identities) && data.user.identities.length === 0) return {ok: false, msg: POR_CODIGO.user_already_exists, campo: 'email'};
    if (data.session) {avisoTrasRecargar('Tu cuenta está creada. Tu avance de este navegador ya se guarda también en tu cuenta.'); location.reload(); return {ok: true, sesion: true}}
    return {ok: true, confirmar: true};
  } catch (e) {return fallo(e)}
}
export async function reenviar(email) {
  try {
    const sb = await cliente();
    const {error} = await sb.auth.resend({type: 'signup', email: email.trim(), options: {emailRedirectTo: urlVuelta()}});
    return error ? fallo(error) : {ok: true, msg: 'Te hemos enviado otro correo. Puede tardar unos minutos; mira también en la carpeta de correo no deseado.'};
  } catch (e) {return fallo(e)}
}
export async function entrar({email, password}) {
  try {
    const sb = await cliente();
    const {error} = await sb.auth.signInWithPassword({email: email.trim(), password});
    if (error) return fallo(error, 'password');
    avisoTrasRecargar('Has entrado. Tu avance de este navegador se ha unido al de tu cuenta.');
    location.reload();
    return {ok: true};
  } catch (e) {return fallo(e)}
}
export async function recordar(email) {
  try {
    const sb = await cliente();
    const {error} = await sb.auth.resetPasswordForEmail(email.trim(), {redirectTo: urlVuelta()});
    /* no revela si el email tiene cuenta */
    return error ? fallo(error, 'email') : {ok: true, msg: 'Si hay una cuenta con ese email, te llegará un correo con un enlace para elegir una contraseña nueva. Puede tardar unos minutos; mira también en la carpeta de correo no deseado.'};
  } catch (e) {return fallo(e)}
}
export async function nuevaContrasena(password) {
  try {
    const sb = await cliente();
    const {error} = await sb.auth.updateUser({password});
    if (error) return fallo(error, 'password');
    cuenta.recuperando = false;
    return {ok: true, msg: 'Tu contraseña nueva está guardada.'};
  } catch (e) {return fallo(e)}
}
/** Cambiar la contraseña con la sesión abierta: comprueba antes la actual. */
export async function cambiarContrasena(actual, nueva) {
  try {
    const sb = await cliente();
    const email = cuenta.sesion && cuenta.sesion.email;
    const r = await sb.auth.signInWithPassword({email, password: actual});
    if (r.error) return {ok: false, msg: /invalid_credentials|invalid login/i.test(String(r.error.code || r.error.message)) ? 'La contraseña actual no es correcta.' : traducir(r.error), campo: 'actual'};
    const {error} = await sb.auth.updateUser({password: nueva});
    return error ? fallo(error, 'nueva') : {ok: true, msg: 'Tu contraseña se ha cambiado.'};
  } catch (e) {return fallo(e)}
}
export async function cambiarNombre(nombre) {
  try {
    const sb = await cliente(), n = nombre.trim().slice(0, 80);
    const {error} = await sb.from('perfiles').update({nombre: n}).eq('user_id', cuenta.sesion.id);
    if (error) return fallo(error);
    await sb.auth.updateUser({data: {nombre: n}});
    cuenta.sesion.nombre = n;
    return {ok: true, msg: 'Tu nombre se ha guardado.'};
  } catch (e) {return fallo(e)}
}

/* ---------- salir y borrar ---------- */
/** Borra la copia de este navegador (avance, notas, id de dispositivo y borradores). El tema se conserva. */
export const borrarLocal = (ls = globalThis.localStorage, ss = globalThis.sessionStorage) => {
  for (const k of [LS_P, LS_N, LS_P1, LS_N1, LS_DEV]) {try {ls.removeItem(k)} catch (e) {}}
  try {for (let i = ss.length - 1; i >= 0; i--) {const k = ss.key(i); if (k && k.startsWith('umachina-borrador-')) ss.removeItem(k)}} catch (e) {}
};
/** Espera a que se suba lo pendiente (como mucho `ms`). pe: persistencia. → número de cambios que quedan sin subir. */
export async function subirPendiente(pe, ms = 8000) {
  pe.flushAll();
  const fin = Date.now() + ms;
  const t0 = Date.now();
  while (pe.pending() > 0 && pe.cloud === 'ok' && Date.now() < fin) {
    /* sin conexión: tras un par de reintentos fallidos no tiene sentido seguir esperando */
    if ((pe.P.err || pe.N.err) && Date.now() - t0 > 2500) break;
    await new Promise(r => setTimeout(r, 150));
  }
  return pe.pending();
}
/** Salir: sube lo pendiente, cierra la sesión (solo en este navegador) y conserva o borra la copia local. Recarga la página. */
export async function salir(pe, {conservar}) {
  const quedan = await subirPendiente(pe);
  if (quedan > 0 && !conservar) return {ok: false, msg: `No se ${quedan === 1 ? 'ha' : 'han'} podido subir ${quedan} ${quedan === 1 ? 'cambio' : 'cambios'} a tu cuenta. Comprueba la conexión y vuelve a intentarlo, o sal dejando una copia en este navegador para no perderlos.`};
  marcarSalida();
  try {const sb = await cliente(); await sb.auth.signOut({scope: 'local'})} catch (e) {}
  if (!conservar) borrarLocal();
  avisoTrasRecargar(conservar ? 'Has salido de tu cuenta. Tu avance sigue en este navegador; se guarda solo aquí hasta que vuelvas a entrar.' : 'Has salido de tu cuenta y se ha borrado la copia de este navegador. Tu avance sigue en tu cuenta.');
  location.hash = '#cuenta';
  location.reload();
  return {ok: true};
}
/** Borrar la cuenta: borra el usuario y en cascada todos sus datos en el servidor, limpia lo local y cierra la sesión. */
export async function borrarCuenta(pe) {
  try {
    const sb = await cliente();
    if (pe) pe.flushAll(); /* lo que esté esperando se escribe ahora: así no vuelve a localStorage al recargar */
    const {error} = await sb.rpc('borrar_mi_cuenta');
    if (error) return fallo(error);
    marcarSalida();
    borrarLocal();
    try {await sb.auth.signOut({scope: 'local'})} catch (e) {}
    avisoTrasRecargar('Tu cuenta y todos sus datos se han borrado, también la copia de este navegador.');
    location.hash = '#cuenta';
    location.reload();
    return {ok: true};
  } catch (e) {return fallo(e)}
}
