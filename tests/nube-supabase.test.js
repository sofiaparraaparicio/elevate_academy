/* Adaptador de cuentas propias (src/lib/nube-supabase.js) con un doble del cliente de Supabase (tests/dobles/supabase-falso.js):
   misma interfaz que window.claude, RLS, Realtime, relectura y la fusión de persistencia al conectar. */
import {describe, it, expect, vi, afterEach} from 'vitest';
import {motor, memStorage, flushPromises, v2} from './helpers.js';
import {LS_P} from '../src/lib/persistencia.js';
import {crearNubeSupabase, rutaDe, errorNube} from '../src/lib/nube-supabase.js';
import {traducir, fuerza, borrarLocal, urlVuelta} from '../src/lib/cuenta-acciones.js';
import {crearServidor, clienteFalso} from './dobles/supabase-falso.js';

afterEach(() => {vi.useRealTimers()});
const espera = (ms = 20) => new Promise(r => setTimeout(r, ms));
const rapidos = {setTimeout: (f, ms) => setTimeout(f, Math.min(ms, 5)), clearTimeout: t => clearTimeout(t)};

/* un «dispositivo»: cliente falso conectado al servidor, con su sesión ya abierta */
async function dispositivo(srv, email, password = 'contraseña-1') {
  const cl = clienteFalso(srv.op, {storage: memStorage(), win: null, opciones: {auth: {storageKey: 'elevate-sesion'}}});
  srv.oyentes.add((t, f, tipo) => cl.__aviso(t, f, tipo));
  const {data, error} = await cl.auth.signInWithPassword({email, password});
  if (error) throw error;
  return {cl, user: data.session.user};
}
const preparar = async (opts = {}) => {
  const srv = crearServidor();
  const ana = srv.crearCuenta({email: 'ana@example.com', password: 'contraseña-1', nombre: 'Ana Pérez'});
  const bea = srv.crearCuenta({email: 'bea@example.com', password: 'contraseña-1', nombre: 'Bea'});
  const A = await dispositivo(srv, 'ana@example.com');
  const nube = crearNubeSupabase(A.cl, {user: A.user, win: null, timers: rapidos, ...opts});
  return {srv, ana, bea, A, nube};
};

describe('rutas de la nube', () => {
  it('mapea data/users/<uid>/<ruta> y equipo/<uid>; rechaza lo demás', () => {
    expect(rutaDe('data/users/u1/progreso')).toEqual({tabla: 'documentos', uid: 'u1', ruta: 'progreso'});
    expect(rutaDe('data/users/u1/notas-v2')).toEqual({tabla: 'documentos', uid: 'u1', ruta: 'notas-v2'});
    expect(rutaDe('data/users/u1/ruta').ruta).toBe('ruta');
    expect(rutaDe('data/users/u1/notas').ruta).toBe('notas');
    expect(rutaDe('equipo/u9')).toEqual({tabla: 'equipo', uid: 'u9', ruta: null});
    expect(rutaDe('data/users/u1/otra')).toBeNull();
    expect(rutaDe('cosas/u1')).toBeNull();
  });
  it('clasifica los errores de PostgREST para persistencia', () => {
    expect(errorNube({code: '23514'}).code).toBe('invalid_argument');
    expect(errorNube({code: '42501'}).code).toBe('permission_denied');
    expect(errorNube({message: 'Failed to fetch', code: ''}).code).toBe('unavailable');
  });
});

describe('adaptador db', () => {
  it('use(): db, user y downloads = null', async () => {
    const {nube} = await preparar();
    const db = await nube.use('db'), u = await nube.use('user');
    expect(typeof db.doc).toBe('function'); expect(typeof db.collection).toBe('function');
    expect(typeof u.id).toBe('function'); expect(await nube.use('downloads')).toBeNull();
  });
  it('set = upsert; onSnapshot emite primero el valor del servidor y después los cambios por Realtime', async () => {
    const {srv, ana, A, nube} = await preparar();
    const db = await nube.use('db');
    const vistos = [];
    const un = db.doc(`data/users/${ana}/progreso`).onSnapshot(s => vistos.push({exists: s.exists, d: s.data(), cache: s.metadata.fromCache}));
    await espera();
    expect(vistos).toEqual([{exists: false, d: undefined, cache: false}]);
    await db.doc(`data/users/${ana}/progreso`).set(v2({'done:m1a': 1}));
    expect(srv.doc(ana, 'progreso').r['done:m1a'][0]).toBe(1);
    await espera();
    expect(vistos.at(-1)).toMatchObject({exists: true}); expect(vistos.at(-1).d.r['done:m1a'][0]).toBe(1);
    /* otro dispositivo de la misma cuenta escribe: llega por Realtime */
    const B = await dispositivo(srv, 'ana@example.com');
    const nubeB = crearNubeSupabase(B.cl, {user: B.user, win: null, timers: rapidos});
    await (await nubeB.use('db')).doc(`data/users/${ana}/progreso`).set(v2({'done:m2b': 1}));
    await espera();
    expect(vistos.at(-1).d.r['done:m2b'][0]).toBe(1);
    /* borrar: emite exists:false */
    await db.doc(`data/users/${ana}/progreso`).delete();
    await espera();
    expect(vistos.at(-1).exists).toBe(false);
    /* cancelar: no llegan más avisos */
    un(); const n = vistos.length;
    await db.doc(`data/users/${ana}/progreso`).set(v2({x: 1}));
    await espera(); expect(vistos).toHaveLength(n);
    expect(A.cl).toBeTruthy();
  });
  it('data() devuelve una copia (no se comparte el objeto)', async () => {
    const {ana, nube} = await preparar();
    const db = await nube.use('db');
    await db.doc(`data/users/${ana}/notas-v2`).set(v2({'n:m1': 'hola'}));
    let s1; db.doc(`data/users/${ana}/notas-v2`).onSnapshot(s => {s1 = s});
    await espera();
    const a = s1.data(); a.r['n:m1'][0] = 'cambiado';
    expect(s1.data().r['n:m1'][0]).toBe('hola');
  });
  it('RLS: no lee ni escribe documentos de otra persona', async () => {
    const {srv, bea, nube} = await preparar();
    srv.docs.set(bea + '|progreso', {datos: v2({'done:m1a': 1}), actualizado: 'x'});
    const db = await nube.use('db');
    let s; db.doc(`data/users/${bea}/progreso`).onSnapshot(x => {s = x});
    await espera(); expect(s.exists).toBe(false);
    await expect(db.doc(`data/users/${bea}/progreso`).set(v2({hack: 1}))).rejects.toMatchObject({code: 'permission_denied'});
    expect(srv.doc(bea, 'progreso').r.hack).toBeUndefined();
  });
  it('ruta no admitida → invalid_argument (persistencia deja de insistir)', async () => {
    const {nube} = await preparar();
    const db = await nube.use('db');
    await expect(db.doc('data/users/x/otra').set({})).rejects.toMatchObject({code: 'invalid_argument'});
    const err = vi.fn(); db.doc('otra/cosa').onSnapshot(() => {}, err); await espera(); expect(err).toHaveBeenCalled();
  });
  it('si la lectura falla por la red, reintenta y emite cuando vuelve', async () => {
    const {srv, ana, nube} = await preparar();
    srv.docs.set(ana + '|progreso', {datos: v2({'done:m1a': 1}), actualizado: 'x'});
    srv.cfg.red = false;
    const db = await nube.use('db'), cb = vi.fn(), err = vi.fn();
    db.doc(`data/users/${ana}/progreso`).onSnapshot(cb, err);
    await espera(30); expect(cb).not.toHaveBeenCalled(); expect(err).not.toHaveBeenCalled();
    srv.cfg.red = true; await espera(40);
    expect(cb).toHaveBeenCalled(); expect(cb.mock.calls.at(-1)[0].exists).toBe(true);
  });
  it('al volver la conexión o la pestaña a primer plano, relee', async () => {
    const ev = {}, win = {addEventListener: (k, f) => {ev[k] = f}, removeEventListener: () => {}, document: {visibilityState: 'visible', addEventListener: (k, f) => {ev[k] = f}, removeEventListener: () => {}}};
    const {ana, nube} = await preparar({win});
    const db = await nube.use('db'), cb = vi.fn();
    db.doc(`data/users/${ana}/progreso`).onSnapshot(cb);
    await espera(); const n = cb.mock.calls.length;
    ev.online(); await espera(); expect(cb.mock.calls.length).toBe(n + 1);
    ev.visibilitychange(); await espera(); expect(cb.mock.calls.length).toBe(n + 2);
    nube.cerrar(); expect(nube.suscripciones).toBe(0);
  });
});

describe('adaptador user y equipo', () => {
  it('id, canEdit (fila en admins), profiles y me', async () => {
    const {srv, ana, bea, nube} = await preparar();
    const u = await nube.use('user');
    expect(await u.id()).toBe(ana);
    expect(await u.canEdit()).toBe(false);
    srv.admins.add(ana);
    expect(await u.canEdit()).toBe(true);
    expect(await u.me()).toEqual({id: ana, email: 'ana@example.com', name: 'Ana Pérez'});
    /* la admin lee el perfil de quien comparte */
    srv.equipo.set(bea, {datos: {schema: 2, route: 'datos', pct: 10, sup: 0, mods: 5}, actualizado: 'x'});
    expect(await u.profiles([bea])).toEqual({[bea]: {name: 'Bea'}});
    expect(await u.profiles([])).toEqual({});
  });
  it('collection("equipo").onSnapshot: la admin ve lo compartido y los cambios; quien no es admin solo lo suyo', async () => {
    const {srv, ana, bea, nube} = await preparar();
    srv.admins.add(ana);
    const filas = [];
    (await nube.use('db')).collection('equipo').onSnapshot(qs => filas.push(qs.docs.map(d => ({id: d.id, ...d.data()}))));
    await espera(); expect(filas.at(-1)).toEqual([]);
    const B = await dispositivo(srv, 'bea@example.com');
    const nubeB = crearNubeSupabase(B.cl, {user: B.user, win: null, timers: rapidos});
    const dbB = await nubeB.use('db');
    await dbB.doc(`equipo/${bea}`).set({schema: 2, route: 'datos', pct: 12, sup: 1, mods: 5});
    await espera(); expect(filas.at(-1)).toEqual([{id: bea, schema: 2, route: 'datos', pct: 12, sup: 1, mods: 5}]);
    /* Bea no es admin: solo ve su fila */
    let deB; dbB.collection('equipo').onSnapshot(qs => {deB = qs.docs.map(d => d.id)});
    await dbB.doc(`equipo/${ana}`).set({x: 1}).catch(() => {});
    await espera(); expect(deB).toEqual([bea]);
    await dbB.doc(`equipo/${bea}`).delete();
    await espera(); expect(filas.at(-1)).toEqual([]);
  });
});

describe('persistencia con la cuenta propia', () => {
  it('al entrar, el avance local se fusiona con el de la cuenta y otro dispositivo lo ve', async () => {
    const {srv, ana, nube} = await preparar();
    /* la cuenta ya tenía avance de otro dispositivo */
    srv.docs.set(ana + '|progreso', {datos: v2({'done:m2a': 1, pace: 8}, 0, Date.now() - 5000), actualizado: 'x'});
    /* este navegador tenía avance sin cuenta */
    const ls = memStorage({[LS_P]: v2({'done:m1a': 1, 'done:m1h': 1}, 0, Date.now() - 1000)});
    const m = motor({storage: ls, claude: nube});
    m.pe.start(); await espera(50);
    expect(m.pe.cloud).toBe('ok'); expect(m.pe.uid).toBe(ana);
    expect(m.g('done:m2a')).toBe(1); expect(m.g('done:m1a')).toBe(1); expect(m.cu.pace()).toBe(8);
    for (let i = 0; i < 40 && m.pe.pending(); i++) await espera(100); /* subidas con espera (700 ms) */
    const enCuenta = srv.doc(ana, 'progreso').r;
    expect(enCuenta['done:m1a'][0]).toBe(1); expect(enCuenta['done:m1h'][0]).toBe(1); expect(enCuenta['done:m2a'][0]).toBe(1);
    expect(m.pe.pending()).toBe(0);
    expect(m.pe.syncText()).toMatch(/guardado en tu cuenta/);
    /* segundo dispositivo, navegador vacío */
    const B = await dispositivo(srv, 'ana@example.com');
    const m2 = motor({storage: memStorage(), claude: crearNubeSupabase(B.cl, {user: B.user, win: null, timers: rapidos})});
    m2.pe.start(); await espera(50);
    expect(m2.g('done:m1a')).toBe(1); expect(m2.g('done:m2a')).toBe(1);
    /* lo que marca el segundo dispositivo llega al primero por Realtime */
    m2.A.markItem('m3a', true); await espera(900);
    expect(m.g('done:m3a')).toBe(1);
  });
  it('compartir escribe y borra equipo/<uid>; la admin lo ve en su panel', async () => {
    const {srv, ana, nube} = await preparar();
    const m = motor({storage: memStorage(), claude: nube});
    m.pe.start(); await espera(50);
    expect(m.A.setShare(true)).toBe(true); await espera(50);
    expect(srv.equipo.get(ana).datos).toMatchObject({schema: 2});
    m.A.setShare(false); await espera(50);
    expect(srv.equipo.has(ana)).toBe(false);
  });
  it('sin conexión los cambios quedan pendientes y se suben al volver', async () => {
    const {srv, ana, nube} = await preparar();
    const m = motor({storage: memStorage(), claude: nube});
    m.pe.start(); await espera(50);
    srv.cfg.red = false;
    m.A.markItem('m1a', true); await espera(900);
    expect(m.pe.pending()).toBeGreaterThan(0); expect(m.pe.syncText()).toMatch(/pendiente/);
    srv.cfg.red = true; m.pe.online(); await espera(100);
    expect(m.pe.pending()).toBe(0); expect(srv.doc(ana, 'progreso').r['done:m1a'][0]).toBe(1);
  });
  it('borrar todos mis datos vacía también la cuenta', async () => {
    const {srv, ana, nube} = await preparar();
    const m = motor({storage: memStorage(), claude: nube});
    m.pe.start(); await espera(50);
    m.A.markItem('m1a', true); await espera(900);
    expect(await m.A.resetAll()).toBe(true);
    expect(srv.doc(ana, 'progreso').r).toEqual({});
  });
});

describe('acciones de la cuenta', () => {
  it('traduce los errores de Supabase al español (nunca en inglés)', () => {
    const casos = [
      [{code: 'invalid_credentials', message: 'Invalid login credentials'}, /email o la contraseña no son correctos/],
      [{message: 'Invalid login credentials'}, /no son correctos/],
      [{code: 'email_not_confirmed'}, /no has confirmado tu email/],
      [{code: 'user_already_exists'}, /Ya hay una cuenta con este email/],
      [{message: 'User already registered'}, /Ya hay una cuenta/],
      [{code: 'over_email_send_rate_limit', status: 429}, /demasiados correos/],
      [{message: 'whatever', status: 429}, /Demasiados intentos/],
      [{name: 'AuthRetryableFetchError', message: 'Failed to fetch', status: 0}, /No hay conexión/],
      [{message: 'TypeError: Failed to fetch'}, /No hay conexión/],
      [{code: 'weak_password'}, /al menos 8 caracteres/],
      [{message: 'Something odd happened'}, /No se ha podido completar/]
    ];
    for (const [e, re] of casos) {const t = traducir(e, {onLine: true}); expect(t).toMatch(re); expect(t).not.toMatch(/Invalid|already|rate limit|Failed/)}
    expect(traducir({code: 'invalid_credentials'}, {onLine: false})).toMatch(/No hay conexión/);
  });
  it('fuerza de la contraseña: mínimo 8', () => {
    expect(fuerza('abc').nivel).toBe(0); expect(fuerza('abcdefgh').nivel).toBe(1);
    expect(fuerza('abcdefg1').nivel).toBe(2); expect(fuerza('Abcdefg1!xyz').nivel).toBe(3);
  });
  it('borrarLocal quita avance, notas, dispositivo y borradores; conserva el tema', () => {
    const ls = memStorage({[LS_P]: 'x', 'umachina-notas-v2': 'x', 'umachina-dev': 'abcdefgh', 'elevate-tema': 'dark'});
    const ssm = new Map([['umachina-borrador-m1', '{}'], ['otra', '1']]);
    const ss = {get length() {return ssm.size}, key: i => [...ssm.keys()][i], removeItem: k => ssm.delete(k)};
    borrarLocal(ls, ss);
    expect([...ls.map.keys()]).toEqual(['elevate-tema']); expect([...ssm.keys()]).toEqual(['otra']);
  });
  it('la vuelta de los correos es la URL sin hash ni parámetros + #cuenta', () => {
    expect(urlVuelta({origin: 'https://x.github.io', pathname: '/elevate-academy/'})).toBe('https://x.github.io/elevate-academy/#cuenta');
  });
});
