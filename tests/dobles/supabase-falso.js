/* Doble de Supabase para las pruebas (nunca se llama al Supabase real en las pruebas automáticas).
   v7: también la evaluación verificable (banco de examen, intentos, entregas, revisiones, certificados) con las mismas
   reglas que el SQL (src/lib/evaluacion-reglas.js): ver evaluacion() más abajo.
   - crearServidor(): el «servidor» en memoria (Node): usuarios, sesiones, tablas con las mismas reglas de RLS que el esquema
     real (documentos, equipo, admins, perfiles), RPC borrar_mi_cuenta, correos enviados (para leer los enlaces) y avisos de
     Realtime. Un mismo servidor puede servir a varios «dispositivos» (contextos de navegador o clientes de Vitest).
   - clienteFalso(op, entorno): cliente con la parte de la API de supabase-js v2 que usa la web. Es una función autocontenida
     (sin referencias externas) para poder inyectarla en el navegador con addInitScript; habla con el servidor por `op`. */

import {elegirPreguntas, corregir, estadoEntrega, validarEntrega, validarRevision, necesarias, MINUTOS, ESPERA_H} from '../../src/lib/evaluacion-reglas.js';

export function crearServidor({confirmar = true} = {}) {
  const usuarios = new Map(), porId = new Map(), sesiones = new Map(), docs = new Map(), equipo = new Map(), perfiles = new Map(), admins = new Set(), codigos = new Map();
  const correos = [], oyentes = new Set(), cfg = {confirmar, red: true, limite: false, lento: 0, desfase: 0};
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
        const uid = quien(a.token);
        if (a.nombre === 'verificar_certificado') return ev.rpc(uid, a.nombre, a.params || {});
        if (!uid) return {data: null, error: {code: '42501', message: 'permission denied'}};
        if (ev.RPC.includes(a.nombre)) return ev.rpc(uid, a.nombre, a.params || {});
        if (a.nombre !== 'borrar_mi_cuenta') return {data: null, error: {code: 'PGRST202', message: 'function not found'}};
        const u = porId.get(uid); usuarios.delete(u.email); porId.delete(uid); perfiles.delete(uid); admins.delete(uid); ev.borrar(uid);
        for (const k of [...docs.keys()]) if (k.startsWith(uid + '|')) {docs.delete(k); avisar('documentos', {user_id: uid, ruta: k.split('|')[1]}, 'DELETE')}
        if (equipo.delete(uid)) avisar('equipo', {user_id: uid}, 'DELETE');
        for (const [t, v] of sesiones) if (v === uid) sesiones.delete(t);
        return {data: null, error: null};
      }
      case 'db': {
        const uid = quien(a.token);
        const {tabla, accion, filtros = [], cols, fila, valores, single} = a;
        if (['banco_examen', 'revisiones', 'asignaciones'].includes(tabla)) return {data: null, error: {code: '42501', message: 'permission denied for table ' + tabla}};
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

  /* ---------- evaluación verificable (mismas reglas que el SQL) ---------- */
  const ev = (() => {
    const banco = new Map(), intentos = [], entregas = [], revisiones = [], asignaciones = [], certificados = [], rutasCursos = [], rubricas = {};
    const ahora = () => Date.now() + cfg.desfase, iso = t => new Date(t).toISOString();
    const fallo = (message, details = '') => ({data: null, error: {code: 'P0001', message, details, hint: null}});
    const ok = data => ({data: copia(data), error: null});
    const esAdm = uid => admins.has(uid);
    const cerrar = uid => intentos.filter(i => i.user_id === uid && !i.enviado && i.limite + 120000 < ahora()).forEach(i => {i.enviado = i.limite; i.aciertos = 0; i.aprobado = false; i.respuestas = []});
    const aprobo = (uid, c) => intentos.some(i => i.user_id === uid && i.curso === c && i.aprobado);
    const recalcular = en => {const est = estadoEntrega(revisiones.filter(r => r.entrega_id === en.id)); if (en.estado !== 'sustituida' && en.estado !== est) {en.estado = est; en.resuelto = est === 'pendiente' ? null : ahora()} return est};
    const dia = t => iso(t).slice(0, 10);
    const detalleCurso = (uid, c, v, rutas = null, pideProyecto = true) => {
      const ex = intentos.filter(i => i.user_id === uid && i.curso === c && i.aprobado && (v === 'negocio' || i.variante === 'tecnica') && (!rutas || rutas.includes(i.ruta)))
        .sort((a, b) => (b.variante === 'tecnica') - (a.variante === 'tecnica') || b.aciertos - a.aciertos || b.enviado - a.enviado)[0];
      if (!ex) return null;
      let pj = null;
      if (pideProyecto) {
        const en = entregas.filter(e => e.user_id === uid && e.curso === c && e.estado === 'aprobada' && (v === 'negocio' || e.variante === 'tecnica')).sort((a, b) => b.resuelto - a.resuelto)[0];
        if (!en) return null;
        const rs = revisiones.filter(r => r.entrega_id === en.id);
        pj = {revisiones: rs.length, admin: rs.some(r => r.admin), fecha: dia(en.resuelto), variante: en.variante};
      }
      return {curso: c, examen: {aciertos: ex.aciertos, total: ex.total, fecha: dia(ex.enviado), ruta: ex.ruta, variante: ex.variante}, proyecto: pj};
    };
    const certPub = c => {const {user_id, ...r} = c; return {...r, emitido: iso(c.emitido)}};
    const RPC = ['empezar_examen', 'enviar_examen', 'enviar_entrega', 'mi_entrega', 'pedir_entrega_para_revisar', 'enviar_revision', 'emitir_certificado', 'revocar_certificado', 'estado_evaluacion', 'admin_resumen'];
    function rpc(uid, nombre, p) {
      switch (nombre) {
        case 'empezar_examen': {
          const c = p.p_curso, v = p.p_variante || 'tecnica', ruta = p.p_ruta || 'completo', modo = p.p_modo || 'examen';
          if (!/^m[1-8]$/.test(c)) return fallo('curso');
          cerrar(uid);
          let it = intentos.filter(i => i.user_id === uid && i.curso === c && !i.enviado).sort((a, b) => b.inicio - a.inicio)[0];
          if (!it) {
            const ult = intentos.filter(i => i.user_id === uid && i.curso === c && i.enviado).sort((a, b) => b.enviado - a.enviado)[0];
            if (ult && !ult.aprobado && ult.enviado > ahora() - ESPERA_H * 36e5) return fallo('espera', iso(ult.enviado + ESPERA_H * 36e5).replace(/\.\d{3}Z$/, 'Z'));
            const rc = rutasCursos.find(x => x.ruta === ruta && x.curso === c);
            if (rc && rc.variante !== v) return fallo('variante');
            const vistas = intentos.filter(i => i.user_id === uid && i.curso === c).flatMap(i => i.preguntas);
            const ids = elegirPreguntas([...banco.values()].filter(q => q.curso === c), {variante: v, temas: rc ? rc.temas : null, vistas});
            if (ids.length < 5) return fallo('sin_preguntas');
            it = {id: id('int'), user_id: uid, curso: c, variante: v, ruta, modo, preguntas: ids, respuestas: null, inicio: ahora(), limite: ahora() + MINUTOS * 6e4, enviado: null, aciertos: null, total: ids.length, aprobado: null, repasar: null};
            intentos.push(it);
          }
          return ok({intento: it.id, curso: c, variante: it.variante, modo: it.modo, inicio: iso(it.inicio), limite: iso(it.limite), necesarias: necesarias(it.total, it.modo),
            preguntas: it.preguntas.map(qid => {const q = banco.get(qid); return {id: q.id, q: q.q, o: q.o, tema: q.tema, codigo: !!q.codigo, num: !!q.num}})});
        }
        case 'enviar_examen': {
          const it = intentos.find(i => i.id === p.p_intento && i.user_id === uid);
          if (!it) return fallo('no_existe');
          if (it.enviado) return fallo('ya_enviado');
          if (ahora() > it.limite + 120000) {cerrar(uid); return fallo('plazo')}
          const r = p.p_respuestas; if (!Array.isArray(r) || r.length !== it.total) return fallo('respuestas');
          const k = corregir(it.preguntas, r, banco, it.modo);
          Object.assign(it, {respuestas: r.slice(), enviado: ahora(), aciertos: k.aciertos, aprobado: k.aprobado, repasar: k.repasar});
          return ok({aciertos: k.aciertos, total: k.total, aprobado: k.aprobado, modo: it.modo, repasar: k.repasar, repetir_desde: k.aprobado ? null : iso(ahora() + ESPERA_H * 36e5)});
        }
        case 'enviar_entrega': {
          const c = p.p_curso, v = p.p_variante;
          if (!/^m[1-8]$/.test(c) || !['tecnica', 'negocio'].includes(v)) return fallo('parametros');
          const e0 = validarEntrega({url_repo: p.p_url_repo, url_demo: p.p_url_demo, memoria: p.p_memoria}); if (e0) return fallo(e0);
          const act = entregas.find(e => e.user_id === uid && e.curso === c && e.estado !== 'sustituida');
          if (act && act.estado === 'aprobada' && act.variante === v) return fallo('ya_aprobada');
          if (act) act.estado = 'sustituida';
          const nueva = {id: id('ent'), user_id: uid, curso: c, variante: v, version: (act ? act.version : 0) + 1, url_repo: String(p.p_url_repo).trim(), url_demo: String(p.p_url_demo || '').trim() || null, memoria: p.p_memoria || '', creado: ahora(), estado: 'pendiente', resuelto: null};
          entregas.push(nueva);
          return ok({id: nueva.id, version: nueva.version, estado: nueva.estado, creado: iso(nueva.creado)});
        }
        case 'mi_entrega': {
          const en = entregas.find(e => e.user_id === uid && e.curso === p.p_curso && e.estado !== 'sustituida');
          if (!en) return ok(null);
          const {user_id, ...r} = en;
          return ok({...r, creado: iso(en.creado), resuelto: en.resuelto ? iso(en.resuelto) : null, revisiones: revisiones.filter(x => x.entrega_id === en.id).sort((a, b) => a.creado - b.creado).map(x => ({niveles: x.niveles, comentario: x.comentario, admin: x.admin, fecha: iso(x.creado)}))});
        }
        case 'pedir_entrega_para_revisar': {
          const c = p.p_curso, adm = esAdm(uid);
          if (!adm && !aprobo(uid, c)) return fallo('sin_examen');
          const revisada = e => revisiones.some(r => r.entrega_id === e.id && r.revisor === uid);
          let en;
          if (p.p_entrega) {if (!adm) return fallo('no_admin'); en = entregas.find(e => e.id === p.p_entrega && e.curso === c && e.estado === 'pendiente' && e.user_id !== uid && !revisada(e))}
          else {
            const abierta = asignaciones.filter(a => a.revisor === uid).sort((a, b) => b.creado - a.creado).map(a => entregas.find(e => e.id === a.entrega_id)).find(e => e && e.curso === c && e.estado === 'pendiente' && !revisada(e));
            en = abierta || entregas.filter(e => e.curso === c && e.estado === 'pendiente' && e.user_id !== uid && !revisada(e) && !asignaciones.some(a => a.entrega_id === e.id && a.revisor === uid))
              .sort((a, b) => (revisiones.filter(r => r.entrega_id === a.id).length - revisiones.filter(r => r.entrega_id === b.id).length) || a.creado - b.creado)[0];
          }
          if (!en) return ok(null);
          if (!asignaciones.some(a => a.entrega_id === en.id && a.revisor === uid)) asignaciones.push({entrega_id: en.id, revisor: uid, creado: ahora()});
          return ok({id: en.id, curso: en.curso, variante: en.variante, version: en.version, url_repo: en.url_repo, url_demo: en.url_demo, memoria: en.memoria, creado: iso(en.creado),
            criterios: (rubricas[en.curso] || {})[en.variante] ?? null, revisiones: revisiones.filter(r => r.entrega_id === en.id).length});
        }
        case 'enviar_revision': {
          const en = entregas.find(e => e.id === p.p_entrega), adm = esAdm(uid);
          if (!en) return fallo('no_existe');
          if (en.user_id === uid) return fallo('propia');
          if (en.estado !== 'pendiente') return fallo('cerrada');
          if (!adm) {if (!aprobo(uid, en.curso)) return fallo('sin_examen'); if (!asignaciones.some(a => a.entrega_id === en.id && a.revisor === uid)) return fallo('no_asignada')}
          if (revisiones.some(r => r.entrega_id === en.id && r.revisor === uid)) return fallo('ya_revisada');
          const e0 = validarRevision(p.p_niveles, (rubricas[en.curso] || {})[en.variante] || null, p.p_comentario); if (e0) return fallo(e0);
          revisiones.push({id: id('rev'), entrega_id: en.id, revisor: uid, niveles: p.p_niveles.slice(), comentario: String(p.p_comentario).trim(), admin: adm, creado: ahora()});
          return ok({estado_entrega: recalcular(en)});
        }
        case 'emitir_certificado': {
          const nom = String(perfiles.get(uid) || '').trim(); if (!nom) return fallo('sin_nombre');
          const o = p.p_objetivo; let v, det, tipo;
          if (/^m[1-8]$/.test(o)) {
            tipo = 'curso';
            if (p.p_variante) {v = p.p_variante; det = detalleCurso(uid, o, v)} else {v = 'tecnica'; det = detalleCurso(uid, o, 'tecnica'); if (!det) {v = 'negocio'; det = detalleCurso(uid, o, 'negocio')}}
            if (!det) return fallo('no_cumple');
          } else if (rutasCursos.some(x => x.ruta === o)) {
            tipo = 'ruta'; const cursos = [];
            for (const rc of rutasCursos.filter(x => x.ruta === o).sort((a, b) => a.curso < b.curso ? -1 : 1)) {v = rc.variante; const d = detalleCurso(uid, rc.curso, rc.variante, [o, 'completo'], rc.proyecto); if (!d) return fallo('no_cumple', rc.curso); cursos.push(d)}
            det = {cursos};
          } else return fallo('objetivo');
          const ya = certificados.find(x => x.user_id === uid && x.objetivo === o && x.variante === v && !x.revocado);
          if (ya) return ok(certPub(ya));
          const h = Array.from({length: 16}, () => '0123456789ABCDEF'[Math.floor(Math.random() * 16)]).join('');
          const cert = {codigo: `EA-${h.slice(0, 4)}-${h.slice(4, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}`, user_id: uid, objetivo: o, tipo, variante: v, nombre: nom, emitido: ahora(), detalle: det, revocado: null};
          certificados.push(cert);
          return ok(certPub(cert));
        }
        case 'revocar_certificado': {
          const c = certificados.find(x => x.codigo === p.p_codigo && x.user_id === uid && !x.revocado);
          if (c) c.revocado = ahora();
          return ok(!!c);
        }
        case 'verificar_certificado': {
          const cod = String(p.p_codigo || '').trim().toUpperCase(), c = certificados.find(x => x.codigo === cod && !x.revocado);
          return ok(c ? {codigo: c.codigo, nombre: c.nombre, objetivo: c.objetivo, tipo: c.tipo, variante: c.variante, emitido: dia(c.emitido), detalle: c.detalle} : null);
        }
        case 'estado_evaluacion': {
          cerrar(uid);
          const mios = intentos.filter(i => i.user_id === uid), examenes = {};
          for (const c of [...new Set(mios.map(i => i.curso))]) {
            const xs = mios.filter(i => i.curso === c), ap = xs.filter(i => i.aprobado), env = xs.filter(i => i.enviado).sort((a, b) => b.enviado - a.enviado), l = env[0];
            examenes[c] = {aprobado: ap.length > 0, mejor: ap.length ? Math.max(...ap.map(i => i.aciertos)) : null, total: Math.max(...xs.map(i => i.total)), fecha: ap.length ? iso(Math.max(...ap.map(i => i.enviado))) : null,
              variantes: [...new Set(ap.map(i => i.variante))], abierto: (xs.find(i => !i.enviado) || {}).id || null,
              espera: l && !l.aprobado && l.enviado > ahora() - ESPERA_H * 36e5 ? iso(l.enviado + ESPERA_H * 36e5) : null,
              ultimo: l ? {aciertos: l.aciertos, total: l.total, aprobado: l.aprobado, fecha: iso(l.enviado), repasar: l.repasar, modo: l.modo} : null};
          }
          const ents = {}; entregas.filter(e => e.user_id === uid && e.estado !== 'sustituida').forEach(e => {ents[e.curso] = {id: e.id, estado: e.estado, variante: e.variante, version: e.version, revisiones: revisiones.filter(r => r.entrega_id === e.id).length}});
          const revisadas = {}; revisiones.filter(r => r.revisor === uid).forEach(r => {const e = entregas.find(x => x.id === r.entrega_id); if (e) revisadas[e.curso] = (revisadas[e.curso] || 0) + 1});
          return ok({admin: esAdm(uid), examenes, entregas: ents, revisadas, certificados: certificados.filter(c => c.user_id === uid && !c.revocado).sort((a, b) => a.emitido - b.emitido).map(certPub)});
        }
        case 'admin_resumen': {
          if (!esAdm(uid)) return fallo('no_admin');
          const pend = entregas.filter(e => e.estado === 'pendiente').sort((a, b) => a.creado - b.creado);
          return ok({pendientes: pend.map(e => ({id: e.id, curso: e.curso, variante: e.variante, version: e.version, creado: iso(e.creado), revisiones: revisiones.filter(r => r.entrega_id === e.id).length})),
            cifras: {personas: perfiles.size, intentos: intentos.filter(i => i.enviado).length, aprobados: intentos.filter(i => i.aprobado).length, entregas: entregas.filter(e => e.estado !== 'sustituida').length,
              pendientes: pend.length, aprobadas: entregas.filter(e => e.estado === 'aprobada').length, a_mejorar: entregas.filter(e => e.estado === 'a_mejorar').length, revisiones: revisiones.length, certificados: certificados.filter(c => !c.revocado).length}});
        }
      }
      return {data: null, error: {code: 'PGRST202', message: 'function not found'}};
    }
    const borrar = uid => {
      for (const arr of [intentos, certificados, asignaciones]) for (let i = arr.length - 1; i >= 0; i--) if ((arr[i].user_id || arr[i].revisor) === uid) arr.splice(i, 1);
      for (let i = entregas.length - 1; i >= 0; i--) if (entregas[i].user_id === uid) {const eid = entregas[i].id; for (let j = revisiones.length - 1; j >= 0; j--) if (revisiones[j].entrega_id === eid) revisiones.splice(j, 1); entregas.splice(i, 1)}
      revisiones.forEach(r => {if (r.revisor === uid) r.revisor = null});
    };
    return {RPC, rpc, borrar, banco, intentos, entregas, revisiones, asignaciones, certificados, rutasCursos, rubricas};
  })();

  return {op, cfg, correos, oyentes, usuarios, docs, equipo, perfiles, admins, sesiones, ev,
    /* evaluación: carga un banco de examen falso ([{id?, q, o, a, t, tema, negocio?, codigo?, num?}]), rutas y rúbricas */
    cargarBanco(curso, preguntas) {preguntas.forEach((q, i) => ev.banco.set(q.id || `${curso}-${String(i).padStart(12, '0')}`, {activo: true, ...q, id: q.id || `${curso}-${String(i).padStart(12, '0')}`, curso}))},
    cargarRutas(filas) {ev.rutasCursos.splice(0, ev.rutasCursos.length, ...filas)},
    cargarRubricas(r) {Object.assign(ev.rubricas, r)},
    respuestasCorrectas(intento) {const it = ev.intentos.find(i => i.id === intento); return it ? it.preguntas.map(q => ev.banco.get(q).a) : null},
    hacerAdmin(uid) {admins.add(uid)},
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
  const rpc = async (nombre, params) => op('rpc', {nombre, params: params || {}, token: token()});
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
