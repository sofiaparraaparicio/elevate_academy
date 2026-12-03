/* Cuentas propias (email y contraseña, Supabase) para guardar el avance fuera de claude.ai.
   - Dentro de claude.ai (existe window.claude) no se usa nada de esto: la nube es la de la plataforma, como siempre.
   - Fuera, sin sesión: el avance se guarda en este navegador (localStorage), como siempre.
   - Fuera, con sesión: persistencia arranca con el adaptador de src/lib/nube-supabase.js (misma interfaz que window.claude).
   Este módulo va en el JS inicial y es pequeño: @supabase/supabase-js y el adaptador se cargan con import() dinámico solo si
   hay indicios de sesión (la guardada por supabase-js o un enlace de un correo) o cuando la persona abre #cuenta.
   Entrar y salir recargan la página: persistencia se arranca una sola vez y así lo hace siempre con la nube correcta. */

/* Configuración pública del proyecto (la clave publicable va en el cliente: la seguridad la ponen las reglas RLS). */
export const SUPABASE_URL = 'https://pxbjdqhzsudacoequqbl.supabase.co';
export const SUPABASE_KEY = 'sb_publishable_g43sgH14FGGOYR3fOnZTdA__XqMQZQl';
/** Clave de localStorage donde supabase-js guarda la sesión. */
export const CLAVE_SESION = 'elevate-sesion';
const AVISO = 'elevate-cuenta-aviso';

const W = typeof window !== 'undefined' ? window : null;

/* estado reactivo de la cuenta */
export const cuenta = $state({
  disponible: !!W && !W.claude,   // cuentas propias (fuera de claude.ai)
  comprobando: false,             // hay indicios de sesión y aún no se sabe si es válida
  sesion: null,                   // {id, email, nombre} con sesión
  recuperando: false,             // se ha vuelto con el enlace para elegir contraseña nueva
  aviso: null                     // {tipo:'ok'|'error'|'info', texto}: mensaje pendiente (tras recargar o volver de un enlace)
});

/* ---------- mensajes que sobreviven a la recarga (entrar, salir, borrar la cuenta) ---------- */
export const avisoTrasRecargar = (texto, tipo = 'ok') => {try {sessionStorage.setItem(AVISO, JSON.stringify({texto, tipo}))} catch (e) {}};
const leerAviso = () => {try {const v = JSON.parse(sessionStorage.getItem(AVISO) || 'null'); sessionStorage.removeItem(AVISO); return v && v.texto ? v : null} catch (e) {return null}};

/* ---------- vuelta desde un enlace de correo ---------- */
/* errores que Supabase devuelve en la URL (?error=… o #error=…): se leen antes de que el enrutador cambie el hash */
const ERR_URL = {
  otp_expired: 'El enlace ha caducado o ya se ha usado. Pide uno nuevo desde aquí.',
  access_denied: 'El enlace no es válido o ya se ha usado. Pide uno nuevo desde aquí.',
  flow_state_expired: 'El enlace ha caducado. Pide uno nuevo desde aquí.'
};
let codigoEnUrl = false;
if (W && cuenta.disponible) {
  try {
    const u = new URL(W.location.href), h = new URLSearchParams(W.location.hash.slice(1));
    const p = k => u.searchParams.get(k) || h.get(k);
    if (p('error') || p('error_code') || p('error_description')) {
      cuenta.aviso = {tipo: 'error', texto: ERR_URL[p('error_code')] || ERR_URL[p('error')] || 'No se ha podido completar el acceso con ese enlace. Pide uno nuevo desde aquí.'};
      for (const k of ['error', 'error_code', 'error_description', 'sb']) u.searchParams.delete(k);
      W.history.replaceState(null, '', u.pathname + u.search + '#cuenta');
    }
    codigoEnUrl = u.searchParams.has('code');
  } catch (e) {}
  const a = leerAviso(); if (a && !cuenta.aviso) cuenta.aviso = a;
}

/** ¿Hay indicios de sesión? (sin cargar supabase-js) */
export const haySesionGuardada = () => {try {return !!(W && W.localStorage.getItem(CLAVE_SESION))} catch (e) {return false}};

/* ---------- cliente de Supabase (bajo demanda) ---------- */
let pCliente = null, saliendo = false;
export const marcarSalida = () => {saliendo = true};
const datosSesion = s => s && s.user ? {id: s.user.id, email: s.user.email || '', nombre: (s.user.user_metadata && s.user.user_metadata.nombre) || ''} : null;
/** Cliente de supabase-js (memorizado). En las pruebas, window.__elevateSupabase sustituye a createClient (doble). */
export const cliente = () => pCliente || (pCliente = (async () => {
  const doble = W && W.__elevateSupabase;
  const crear = typeof doble === 'function' ? doble : (await import('@supabase/supabase-js')).createClient;
  const sb = crear(SUPABASE_URL, SUPABASE_KEY, {auth: {flowType: 'pkce', storageKey: CLAVE_SESION, persistSession: true, autoRefreshToken: true, detectSessionInUrl: true}});
  let habia = null;
  sb.auth.onAuthStateChange((ev, s) => {
    /* sin llamadas a Supabase aquí dentro (supabase-js lo desaconseja: puede bloquearse) */
    if (ev === 'PASSWORD_RECOVERY') {cuenta.recuperando = true; cuenta.sesion = datosSesion(s); if (W && W.location.hash !== '#cuenta') W.location.hash = '#cuenta'}
    else if (ev === 'USER_UPDATED' && s) {const d = datosSesion(s); if (cuenta.sesion && d) {cuenta.sesion.email = d.email; if (d.nombre) cuenta.sesion.nombre = d.nombre}}
    else if (ev === 'SIGNED_OUT' && habia && !saliendo && W) {
      /* la sesión ha terminado fuera de aquí (otra pestaña o caducada): recarga sin la cuenta; lo local se conserva */
      avisoTrasRecargar('Tu sesión ha terminado. Tu avance sigue en este navegador; entra de nuevo para que se sincronice con tu cuenta.', 'info');
      W.location.reload();
    }
    if (ev === 'INITIAL_SESSION' || ev === 'SIGNED_IN' || ev === 'TOKEN_REFRESHED') habia = !!s || habia;
  });
  return sb;
})());

/* quita ?code= de la URL si supabase-js no lo ha usado (enlace abierto en otro navegador) */
const limpiarCodigo = () => {
  if (!W) return;
  try {const u = new URL(W.location.href); if (!u.searchParams.has('code')) return; u.searchParams.delete('code'); W.history.replaceState(W.history.state, '', u.pathname + u.search + u.hash)} catch (e) {}
};

/* nube de la cuenta (adaptador), una vez por carga de página */
let pNube = null;
const nube = () => pNube || (pNube = (async () => {
  try {
    const sb = await cliente();
    const {data} = await sb.auth.getSession();
    const s = data && data.session;
    if (codigoEnUrl) {limpiarCodigo(); if (!s && !cuenta.aviso) cuenta.aviso = {tipo: 'info', texto: 'Si acabas de confirmar tu email, ya puedes entrar con tu email y tu contraseña.'}}
    if (!s) return null;
    const {crearNubeSupabase} = await import('./nube-supabase.js');
    const n = crearNubeSupabase(sb, {user: s.user});
    cuenta.sesion = datosSesion(s);
    n.use('user').then(u => u.me()).then(me => {if (me && me.name && cuenta.sesion) cuenta.sesion.nombre = me.name}).catch(() => {});
    return n;
  } catch (e) {return null}
  finally {cuenta.comprobando = false}
})());

/** Para store.svelte.js: objeto con la interfaz de window.claude ({use}) si puede haber sesión; null si no (todo local). */
export const nubeInicial = () => {
  if (!cuenta.disponible || !(haySesionGuardada() || codigoEnUrl)) return null;
  cuenta.comprobando = true;
  return {use: async name => {const n = await nube(); return n ? n.use(name) : null}};
};

/** Nombre corto para la cabecera e iniciales. */
export const iniciales = s => {
  const t = String((s && (s.nombre || s.email)) || '').replace(/@.*/, '').trim();
  const p = t.split(/[\s._-]+/).filter(Boolean);
  return ((p[0] || '?')[0] + (p.length > 1 ? p[p.length - 1][0] : '')).toUpperCase();
};
