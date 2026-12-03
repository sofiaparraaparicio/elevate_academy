/* Adaptador de la nube de cuentas propias (Supabase) con la misma interfaz que window.claude, solo en la parte que usa
   persistencia.js. Así la lógica de guardado (fusión campo a campo, reintentos, compartir, migraciones) no cambia ni se duplica.

   use('db')        → {doc(path), collection('equipo')}
                       data/users/<uid>/<ruta>  → fila de `documentos` (user_id, ruta, datos, actualizado)
                       equipo/<uid>             → fila de `equipo` (user_id, datos, actualizado)
                       doc().set(d) = upsert · doc().delete() · doc().onSnapshot(cb, err) → cancelar()
                       collection('equipo').onSnapshot(cb, err) → {docs:[{id, exists, data()}]} (panel de quien gestiona)
   use('user')      → {id(), canEdit() (= hay fila en admins), profiles(ids) → {id:{name}}, me() → {id, email, name}}
   use('downloads') → null (persistencia descarga con un enlace Blob)

   onSnapshot emite primero el valor del servidor ({exists, data(), metadata:{fromCache:false}}) y después los cambios que
   llegan por Realtime (postgres_changes filtrado por user_id): ante cada aviso relee la fila (los avisos grandes pueden llegar
   recortados y los de borrado no traen datos). Al volver la pestaña a primer plano o al recuperar la conexión, relee todo.
   Los fallos de red al leer se reintentan con espera creciente sin dar la nube por perdida; solo un error de permisos
   (sesión caducada o RLS) llama a err(). Sin DOM obligatorio: `win` puede ser null (pruebas). */

export const TABLA_DOCS = 'documentos', TABLA_EQUIPO = 'equipo';
const RUTAS = ['progreso', 'notas-v2', 'ruta', 'notas'];
const copia = d => (d == null ? undefined : JSON.parse(JSON.stringify(d)));
const snap = d => ({exists: d != null, data: () => copia(d), metadata: {fromCache: false}});

/* errores de PostgREST que no se arreglan reintentando (dato no válido) → persistencia deja de insistir */
const INVALIDO = new Set(['22P02', '23514', '23502', '22001', '22023', '23503', '42804']);
const PERMISO = new Set(['42501', 'PGRST301', 'PGRST302', '401', '403']);
export const errorNube = (error, op = 'nube') => {
  const e = new Error(`${op}: ${(error && error.message) || 'error'}`);
  const c = error && String(error.code || '');
  e.code = INVALIDO.has(c) ? 'invalid_argument' : PERMISO.has(c) ? 'permission_denied' : 'unavailable';
  e.cause = error;
  return e;
};

export const rutaDe = path => {
  let m = /^data\/users\/([^/]+)\/([^/]+)$/.exec(path);
  if (m && RUTAS.includes(m[2])) return {tabla: TABLA_DOCS, uid: m[1], ruta: m[2]};
  m = /^equipo\/([^/]+)$/.exec(path);
  if (m) return {tabla: TABLA_EQUIPO, uid: m[1], ruta: null};
  return null;
};

/* sb: cliente de supabase-js v2. opciones: user ({id, email, user_metadata}), win (ventana para visibilidad y conexión),
   timers ({setTimeout, clearTimeout}), ahora() → ISO */
export function crearNubeSupabase(sb, o = {}) {
  const user = o.user || {};
  const uid = user.id;
  const st = o.timers || {setTimeout: (f, ms) => setTimeout(f, ms), clearTimeout: t => clearTimeout(t)};
  const ahora = o.ahora || (() => new Date().toISOString());
  const win = o.win === undefined ? (typeof window !== 'undefined' ? window : null) : o.win;
  const subs = new Set();          // {tipo:'doc'|'col', ref, cb, err, vivo, t, intento}
  let canal = null, canalEquipo = null, cerrado = false;

  /* ---------- lectura ---------- */
  const leerDoc = async ref => {
    const q = ref.tabla === TABLA_DOCS
      ? sb.from(TABLA_DOCS).select('datos').eq('user_id', ref.uid).eq('ruta', ref.ruta).maybeSingle()
      : sb.from(TABLA_EQUIPO).select('datos').eq('user_id', ref.uid).maybeSingle();
    const {data, error} = await q;
    if (error) throw errorNube(error, 'leer');
    return data ? data.datos : null;
  };
  const leerEquipo = async () => {
    const {data, error} = await sb.from(TABLA_EQUIPO).select('user_id, datos');
    if (error) throw errorNube(error, 'leer equipo');
    return (data || []).map(f => ({id: f.user_id, exists: f.datos != null, data: () => copia(f.datos)}));
  };
  /* lee y emite; si falla por la red, reintenta (1 s, 2 s, 4 s… hasta 30 s) */
  const releer = async s => {
    if (!s.vivo || cerrado) return;
    st.clearTimeout(s.t); s.t = 0;
    const n = ++s.lect;
    try {
      const v = s.tipo === 'doc' ? snap(await leerDoc(s.ref)) : {docs: await leerEquipo()};
      if (!s.vivo || n !== s.lect) return;
      s.intento = 0; s.cb(v);
    } catch (e) {
      if (!s.vivo) return;
      if (e.code === 'permission_denied') {s.vivo = false; subs.delete(s); if (s.err) s.err(e); return}
      s.intento = Math.min(s.intento + 1, 5);
      s.t = st.setTimeout(() => releer(s), Math.min(30000, 1000 * 2 ** (s.intento - 1)));
    }
  };
  const releerTodo = filtro => {for (const s of subs) if (!filtro || filtro(s)) releer(s)};

  /* ---------- Realtime ---------- */
  const avisoDocs = p => {
    const fila = (p && (p.new && p.new.ruta ? p.new : p.old)) || {};
    releerTodo(s => s.tipo === 'doc' && s.ref.tabla === TABLA_DOCS && (!fila.ruta || s.ref.ruta === fila.ruta));
  };
  const abrirCanal = () => {
    if (canal || cerrado || !sb.channel) return;
    let previo = null;
    canal = sb.channel('elevate-docs-' + uid)
      .on('postgres_changes', {event: '*', schema: 'public', table: TABLA_DOCS, filter: 'user_id=eq.' + uid}, avisoDocs)
      .subscribe(estado => {
        /* al volver a suscribirse tras un corte, relee lo que se haya perdido */
        if (estado === 'SUBSCRIBED' && previo && previo !== 'SUBSCRIBED') releerTodo(s => s.tipo === 'doc');
        previo = estado;
      });
  };
  const abrirCanalEquipo = () => {
    if (canalEquipo || cerrado || !sb.channel) return;
    canalEquipo = sb.channel('elevate-equipo-' + uid)
      .on('postgres_changes', {event: '*', schema: 'public', table: TABLA_EQUIPO}, () => releerTodo(s => s.tipo === 'col'))
      .subscribe(() => {});
  };

  /* ---------- volver a primer plano o recuperar la conexión: relee ---------- */
  const visible = () => {if (win && win.document && win.document.visibilityState === 'visible') releerTodo()};
  const online = () => releerTodo();
  if (win && win.addEventListener) {
    win.addEventListener('online', online);
    if (win.document) win.document.addEventListener('visibilitychange', visible);
  }

  const suscribir = (tipo, ref, cb, err) => {
    const s = {tipo, ref, cb, err, vivo: true, t: 0, intento: 0, lect: 0};
    subs.add(s);
    if (tipo === 'doc' && ref.tabla === TABLA_DOCS) abrirCanal(); else abrirCanalEquipo();
    Promise.resolve().then(() => releer(s));
    return () => {s.vivo = false; st.clearTimeout(s.t); subs.delete(s)};
  };

  /* ---------- db ---------- */
  const doc = path => {
    const ref = rutaDe(path);
    const invalido = () => {const e = new Error('Ruta no admitida: ' + path); e.code = 'invalid_argument'; return e};
    return {
      async set(d) {
        if (!ref) throw invalido();
        const fila = ref.tabla === TABLA_DOCS ? {user_id: ref.uid, ruta: ref.ruta, datos: copia(d), actualizado: ahora()} : {user_id: ref.uid, datos: copia(d), actualizado: ahora()};
        const {error} = await sb.from(ref.tabla).upsert(fila, {onConflict: ref.tabla === TABLA_DOCS ? 'user_id,ruta' : 'user_id'});
        if (error) throw errorNube(error, 'guardar');
      },
      async delete() {
        if (!ref) throw invalido();
        let q = sb.from(ref.tabla).delete().eq('user_id', ref.uid);
        if (ref.tabla === TABLA_DOCS) q = q.eq('ruta', ref.ruta);
        const {error} = await q;
        if (error) throw errorNube(error, 'borrar');
      },
      onSnapshot(cb, err) {
        if (!ref) {Promise.resolve().then(() => err && err(invalido())); return () => {}}
        return suscribir('doc', ref, cb, err);
      }
    };
  };
  const collection = name => ({
    onSnapshot(cb, err) {
      if (name !== TABLA_EQUIPO) {Promise.resolve().then(() => err && err(Object.assign(new Error('Colección no admitida: ' + name), {code: 'invalid_argument'}))); return () => {}}
      return suscribir('col', {tabla: TABLA_EQUIPO}, cb, err);
    }
  });
  const db = {doc, collection};

  /* ---------- user ---------- */
  const usuario = {
    id: async () => uid || null,
    async canEdit() {
      const {data, error} = await sb.from('admins').select('user_id').eq('user_id', uid).maybeSingle();
      return !error && !!data;
    },
    async profiles(ids) {
      const lista = [...new Set((ids || []).filter(x => typeof x === 'string'))];
      if (!lista.length) return {};
      const {data, error} = await sb.from('perfiles').select('user_id, nombre').in('user_id', lista);
      if (error) return {};
      const r = {}; for (const f of data || []) r[f.user_id] = {name: f.nombre || ''};
      return r;
    },
    async me() {
      let name = (user.user_metadata && user.user_metadata.nombre) || '';
      try {const {data} = await sb.from('perfiles').select('nombre').eq('user_id', uid).maybeSingle(); if (data && data.nombre) name = data.nombre} catch (e) {}
      return {id: uid, email: user.email || '', name};
    }
  };

  return {
    use: async name => name === 'db' ? db : name === 'user' ? usuario : null,
    /* deja de escuchar (al salir) */
    cerrar() {
      cerrado = true;
      for (const s of subs) {s.vivo = false; st.clearTimeout(s.t)}
      subs.clear();
      for (const c of [canal, canalEquipo]) if (c) {try {sb.removeChannel(c)} catch (e) {}}
      canal = canalEquipo = null;
      if (win && win.removeEventListener) {win.removeEventListener('online', online); if (win.document) win.document.removeEventListener('visibilitychange', visible)}
    },
    get suscripciones() {return subs.size}
  };
}
