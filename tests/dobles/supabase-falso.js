/* Doble de Supabase para las pruebas (nunca se llama al Supabase real en las pruebas automáticas).
   - crearServidor(): el «servidor» en memoria (Node): usuarios, sesiones, tablas con las mismas reglas de RLS que el esquema
     real (documentos, equipo, admins, perfiles), RPC borrar_mi_cuenta, correos enviados (para leer los enlaces) y avisos de
     Realtime. Un mismo servidor puede servir a varios «dispositivos» (contextos de navegador o clientes de Vitest).
   - clienteFalso(op, entorno): cliente con la parte de la API de supabase-js v2 que usa la web. Es una función autocontenida
     (sin referencias externas) para poder inyectarla en el navegador con addInitScript; habla con el servidor por `op`. */

export function crearServidor({confirmar = true} = {}) {
  const usuarios = new Map(), porId = new Map(), sesiones = new Map(), docs = new Map(), equipo = new Map(), perfiles = new Map(), admins = new Set(), codigos = new Map();
  const correos = [], oyentes = new Set(), cfg = {confirmar, red: true, limite: false, lento: 0};
  let n = 0;
  const id = p => `${p}-${(++n).toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
  const copia = d => (d == null ? d : JSON.parse(JSON.stringify(d)));
  const err = (code, message, status = 400) => ({data: null, error: {code, message, status, name: 'AuthApiError'}});
  const pub = u => ({id: u.id, email: u.email, user_metadata: {nombre: u.nombre}, identities: [{id: u.id}], email_confirmed_at: u.confirmado ? '2026-12-01T00:00:00Z' : null});
  const sesion = u => {const t = id('tok'); sesiones.set(t, u.id); return {access_token: t, refresh_token: id('ref'), expires_in: 3600, expires_at: Math.floor(Date.now() / 1000) + 3600, token_type: 'bearer', user: pub(u)}};
  const quien = token => {const uid = sesiones.get(token); return uid && porId.has(uid) ? uid : null};
  const avisar = (tabla, fila, tipo) => {for (const f of oyentes) {try {f(tabla, copia(fila), tipo)} catch (e) {}}};
  const correo = (tipo, email, redirect, code) => {correos.push({tipo, email, redirect, code, url: code ? `${redirect.split('#')[0]}?code=${code}#${redirect.split('#')[1] || ''}` : null})};
  const esAdmin = uid => admins.has(uid);

  /* reglas de RLS (las del esquema real) */
  const puedeLeer = (tabla, uid, fila) => tabla === 'documentos' ? fila.user_id === uid : tabla === 'equipo' ? fila.user_id === uid || esAdmin(uid) : tabla === 'admins' ? fila.user_id === uid : tabla === 'perfiles' ? fila.user_id === uid || (esAdmin(uid) && equipo.has(fila.user_id)) : false;
  const filas = tabla => tabla === 'documentos' ? [...docs.entries()].map(([k, v]) => ({user_id: k.split('|')[0], ruta: k.split('|')[1], ...v}))
    : tabla === 'equipo' ? [...equipo.entries()].map(([k, v]) => ({user_id: k, ...v}))
    : tabla === 'admins' ? [...admins].map(u => ({user_id: u}))
    : tabla === 'perfiles' ? [...perfiles.entries()].map(([k, v]) => ({user_id: k, nombre: v})) : [];
  const cumple = (f, filtros) => filtros.every(([op, c, v]) => op === 'eq' ? f[c] === v : op === 'in' ? v.includes(f[c]) : true);
  const proyectar = (f, cols) => {if (!cols || cols === '*') return copia(f); const r = {}; for (const c of cols.split(',').map(x => x.trim())) r[c] = copia(f[c]); return r};

  async function op(nombre, a = {}) {
    if (cfg.lento) await new Promise(r => setTimeout(r, cfg.lento));
    if (!cfg.red) return {data: null, error: {message: 'Failed to fetch', name: nombre.startsWith('auth') ? 'AuthRetryableFetchError' : 'TypeError', status: 0, code: ''}};
    switch (nombre) {
      case 'auth.signUp': {
        if (cfg.limite) return err('over_email_send_rate_limit', 'email rate limit exceeded', 429);
        const email = String(a.email || '').toLowerCase();
        if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return err('email_address_invalid', 'Email address is invalid');
        if (String(a.password || '').length < 6) return err('weak_password', 'Password should be at least 6 characters.', 422);
        if (usuarios.has(email)) {
          const u = usuarios.get(email);
          /* como Supabase con confirmación activa: no revela si existe (usuario sin identidades) */
          if (cfg.confirmar && u.confirmado) return {data: {user: {id: id('falso'), email, identities: [], user_metadata: {}}, session: null}, error: null};
          if (!cfg.confirmar) return err('user_already_exists', 'User already registered', 422);
        }
        const u = {id: id('u'), email, password: a.password, nombre: String((a.data && a.data.nombre) || '').slice(0, 80), confirmado: !cfg.confirmar};
        usuarios.set(email, u); porId.set(u.id, u); perfiles.set(u.id, u.nombre);
        if (cfg.confirmar) {const c = id('conf'); codigos.set(c, {uid: u.id, tipo: 'signup'}); correo('signup', email, a.redirect, c); return {data: {user: pub(u), session: null}, error: null}}
        const s = sesion(u); return {data: {user: s.user, session: s}, error: null};
      }
      case 'auth.signIn': {
        if (cfg.limite) return err('over_request_rate_limit', 'Request rate limit reached', 429);
        const u = usuarios.get(String(a.email || '').toLowerCase());
        if (!u || u.password !== a.password) return err('invalid_credentials', 'Invalid login credentials');
        if (!u.confirmado) return err('email_not_confirmed', 'Email not confirmed');
        const s = sesion(u); return {data: {user: s.user, session: s}, error: null};
      }
      case 'auth.resend': {
        if (cfg.limite) return err('over_email_send_rate_limit', 'For security purposes, you can only request this after 60 seconds.', 429);
        const u = usuarios.get(String(a.email || '').toLowerCase());
        if (u && !u.confirmado) {const c = id('conf'); codigos.set(c, {uid: u.id, tipo: 'signup'}); correo('signup', u.email, a.redirect, c)}
        return {data: {}, error: null};
      }
      case 'auth.recover': {
        if (cfg.limite) return err('over_email_send_rate_limit', 'email rate limit exceeded', 429);
        const u = usuarios.get(String(a.email || '').toLowerCase());
        if (u) {const c = id('rec'); codigos.set(c, {uid: u.id, tipo: 'recovery'}); correo('recovery', u.email, a.redirect, c)}
        return {data: {}, error: null};
      }
      case 'auth.exchange': {
        const c = codigos.get(a.code); codigos.delete(a.code);
        if (!c || !porId.has(c.uid)) return err('flow_state_not_found', 'invalid flow state, no valid flow state found', 404);
        const u = porId.get(c.uid); u.confirmado = true;
        return {data: {session: sesion(u), tipo: c.tipo}, error: null};
      }
      case 'auth.update': {
        const uid = quien(a.token); if (!uid) return err('session_not_found', 'Session not found', 403);
        const u = porId.get(uid);
        if (a.cambios.password != null) {if (String(a.cambios.password).length < 6) return err('weak_password', 'Password should be at least 6 characters.', 422); if (a.cambios.password === u.password) return err('same_password', 'New password should be different from the old password.', 422); u.password = a.cambios.password}
        if (a.cambios.data && a.cambios.data.nombre != null) u.nombre = String(a.cambios.data.nombre).slice(0, 80);
        return {data: {user: pub(u)}, error: null};
      }
      case 'auth.signOut': {sesiones.delete(a.token); return {data: {}, error: null}}
      case 'rpc': {
        const uid = quien(a.token); if (!uid) return {data: null, error: {code: '42501', message: 'permission denied'}};
        if (a.nombre !== 'borrar_mi_cuenta') return {data: null, error: {code: 'PGRST202', message: 'function not found'}};
        const u = porId.get(uid); usuarios.delete(u.email); porId.delete(uid); perfiles.delete(uid); admins.delete(uid);
        for (const k of [...docs.keys()]) if (k.startsWith(uid + '|')) {docs.delete(k); avisar('documentos', {user_id: uid, ruta: k.split('|')[1]}, 'DELETE')}
        if (equipo.delete(uid)) avisar('equipo', {user_id: uid}, 'DELETE');
        for (const [t, v] of sesiones) if (v === uid) sesiones.delete(t);
        return {data: null, error: null};
      }
      case 'db': {
        const uid = quien(a.token);
        const {tabla, accion, filtros = [], cols, fila, valores, single} = a;
        if (!['documentos', 'equipo', 'admins', 'perfiles'].includes(tabla)) return {data: null, error: {code: '42P01', message: 'relation does not exist'}};
        if (accion === 'select') {
          const r = uid ? filas(tabla).filter(f => puedeLeer(tabla, uid, f) && cumple(f, filtros)).map(f => proyectar(f, cols)) : [];
          if (single) return r.length > 1 ? {data: null, error: {code: 'PGRST116', message: 'multiple rows'}} : {data: r[0] || null, error: null};
          return {data: r, error: null};
        }
        if (!uid) return {data: null, error: {code: '42501', message: 'new row violates row-level security policy'}};
        if (accion === 'upsert') {
          if (fila.user_id !== uid || !['documentos', 'equipo'].includes(tabla)) return {data: null, error: {code: '42501', message: 'new row violates row-level security policy'}};
          if (tabla === 'documentos') {if (!['progreso', 'notas-v2', 'ruta', 'notas'].includes(fila.ruta)) return {data: null, error: {code: '23514', message: 'check constraint'}}; const k = uid + '|' + fila.ruta, nuevo = !docs.has(k); docs.set(k, {datos: copia(fila.datos), actualizado: fila.actualizado}); avisar('documentos', {user_id: uid, ruta: fila.ruta, datos: fila.datos}, nuevo ? 'INSERT' : 'UPDATE')}
          else {const nuevo = !equipo.has(uid); equipo.set(uid, {datos: copia(fila.datos), actualizado: fila.actualizado}); avisar('equipo', {user_id: uid, datos: fila.datos}, nuevo ? 'INSERT' : 'UPDATE')}
          return {data: null, error: null};
        }
        if (accion === 'update') {
          if (tabla !== 'perfiles') return {data: null, error: {code: '42501', message: 'permission denied'}};
          if (cumple({user_id: uid}, filtros) && perfiles.has(uid)) {perfiles.set(uid, String(valores.nombre || '').slice(0, 80)); const u = porId.get(uid); if (u) u.nombre = perfiles.get(uid)}
          return {data: null, error: null};
        }
        if (accion === 'delete') {
          if (tabla === 'documentos') for (const f of filas('documentos')) {if (f.user_id === uid && cumple(f, filtros)) {docs.delete(uid + '|' + f.ruta); avisar('documentos', {user_id: uid, ruta: f.ruta}, 'DELETE')}}
          if (tabla === 'equipo' && cumple({user_id: uid}, filtros) && equipo.delete(uid)) avisar('equipo', {user_id: uid}, 'DELETE');
          return {data: null, error: null};
        }
        return {data: null, error: {code: 'PGRST100', message: 'bad request'}};
      }
    }
    return {data: null, error: {message: 'operación desconocida: ' + nombre}};
  }

  return {op, cfg, correos, oyentes, usuarios, docs, equipo, perfiles, admins, sesiones,
    ultimoCorreo: (email, tipo) => [...correos].reverse().find(c => c.email === String(email).toLowerCase() && (!tipo || c.tipo === tipo)),
    /* crea una cuenta ya confirmada (atajo de las pruebas) */
    crearCuenta({email, password, nombre = ''}) {const u = {id: id('u'), email: email.toLowerCase(), password, nombre, confirmado: true}; usuarios.set(u.email, u); porId.set(u.id, u); perfiles.set(u.id, nombre); return u.id},
    doc: (uid, ruta) => {const d = docs.get(uid + '|' + ruta); return d ? copia(d.datos) : null}};
}

/* Cliente falso. op(nombre, args) → Promise<{data, error}>. entorno: {storage, win, opciones} (opciones de createClient).
   Autocontenido: se serializa con toString() para el navegador. */
export function clienteFalso(op, entorno) {
  const storage = entorno.storage, win = entorno.win || null, opts = (entorno.opciones && entorno.opciones.auth) || {};
  const KEY = opts.storageKey || 'sb-falso-auth-token';
  const oyentes = new Set(), canales = new Set();
  const leer = () => {try {return JSON.parse(storage.getItem(KEY) || 'null')} catch (e) {return null}};
  let sesion = leer();
  const guardar = s => {sesion = s; try {s ? storage.setItem(KEY, JSON.stringify(s)) : storage.removeItem(KEY)} catch (e) {}};
  const emitir = (ev, s) => {for (const f of [...oyentes]) {try {f(ev, s)} catch (e) {}}};
  const errorDe = e => {if (!e) return null; const x = new Error(e.message); x.code = e.code; x.status = e.status; x.name = e.name || 'AuthApiError'; return x};
  /* inicio: código de un enlace (?code=…) */
  const init = (async () => {
    if (!win || opts.detectSessionInUrl === false) return;
    const url = new URL(win.location.href), code = url.searchParams.get('code');
    if (!code) return;
    const r = await op('auth.exchange', {code});
    url.searchParams.delete('code'); win.history.replaceState(win.history.state, '', url.toString());
    if (r.error) return;
    guardar(r.data.session);
    setTimeout(() => emitir(r.data.tipo === 'recovery' ? 'PASSWORD_RECOVERY' : 'SIGNED_IN', sesion), 0);
  })();
  const token = () => (sesion && sesion.access_token) || null;

  const auth = {
    async getSession() {await init; return {data: {session: sesion}, error: null}},
    async getUser() {await init; return {data: {user: sesion ? sesion.user : null}, error: null}},
    onAuthStateChange(cb) {oyentes.add(cb); init.then(() => setTimeout(() => {if (oyentes.has(cb)) cb('INITIAL_SESSION', sesion)}, 0)); return {data: {subscription: {unsubscribe: () => oyentes.delete(cb)}}}},
    async signUp({email, password, options = {}}) {
      const r = await op('auth.signUp', {email, password, data: options.data, redirect: options.emailRedirectTo});
      if (r.error) return {data: {user: null, session: null}, error: errorDe(r.error)};
      if (r.data.session) {guardar(r.data.session); emitir('SIGNED_IN', sesion)}
      return {data: r.data, error: null};
    },
    async signInWithPassword({email, password}) {
      const r = await op('auth.signIn', {email, password});
      if (r.error) return {data: {user: null, session: null}, error: errorDe(r.error)};
      guardar(r.data.session); emitir('SIGNED_IN', sesion); return {data: r.data, error: null};
    },
    async signOut() {const t = token(); guardar(null); try {await op('auth.signOut', {token: t})} catch (e) {} emitir('SIGNED_OUT', null); return {error: null}},
    async resend({email, options = {}}) {const r = await op('auth.resend', {email, redirect: options.emailRedirectTo}); return {data: r.data, error: errorDe(r.error)}},
    async resetPasswordForEmail(email, options = {}) {const r = await op('auth.recover', {email, redirect: options.redirectTo}); return {data: r.data, error: errorDe(r.error)}},
    async updateUser(cambios) {
      const r = await op('auth.update', {token: token(), cambios});
      if (r.error) return {data: {user: null}, error: errorDe(r.error)};
      guardar({...sesion, user: r.data.user}); emitir('USER_UPDATED', sesion); return {data: r.data, error: null};
    }
  };
  const from = tabla => {
    const q = {tabla, accion: null, filtros: [], cols: null, fila: null, valores: null, single: false};
    const b = {
      select(cols = '*') {if (!q.accion) q.accion = 'select'; q.cols = cols; return b},
      eq(c, v) {q.filtros.push(['eq', c, v]); return b},
      in(c, v) {q.filtros.push(['in', c, v]); return b},
      maybeSingle() {q.single = true; return b},
      upsert(fila) {q.accion = 'upsert'; q.fila = fila; return b},
      update(valores) {q.accion = 'update'; q.valores = valores; return b},
      delete() {q.accion = 'delete'; return b},
      then(ok, ko) {return op('db', {...q, token: token()}).then(ok, ko)}
    };
    return b;
  };
  const rpc = async nombre => op('rpc', {nombre, token: token()});
  const channel = nombre => {
    const ch = {nombre, oyentes: [], on(tipo, filtro, f) {ch.oyentes.push({filtro, f}); return ch}, subscribe(cb) {canales.add(ch); setTimeout(() => cb && cb('SUBSCRIBED'), 0); return ch}};
    return ch;
  };
  const removeChannel = ch => {canales.delete(ch); return Promise.resolve('ok')};
  /* aviso de Realtime que llega del servidor: lo reparte entre los canales suscritos (filtro user_id=eq.X) */
  const aviso = (tabla, fila, tipo) => {
    if (!sesion) return;
    for (const ch of canales) for (const {filtro, f} of ch.oyentes) {
      if (filtro.table !== tabla) continue;
      const m = /^user_id=eq\.(.+)$/.exec(filtro.filter || ''); if (m && fila.user_id !== m[1]) continue;
      setTimeout(() => f({eventType: tipo, new: tipo === 'DELETE' ? {} : fila, old: tipo === 'DELETE' ? {user_id: fila.user_id, ruta: fila.ruta} : {}}), 0);
    }
  };
  return {auth, from, rpc, channel, removeChannel, __aviso: aviso};
}
