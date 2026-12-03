/* Persistencia idéntica a la v5:
   - localStorage: umachina-progreso-v2 (progreso) y umachina-notas-v2 (notas), documentos {schema:2, e, r};
     umachina-dev (id del dispositivo); umachina-ruta-v1 / umachina-notas-v1 (v1, se migran y se borran).
   - nube (window.claude.use('db')): data/users/<uid>/progreso y data/users/<uid>/notas-v2; documentos antiguos
     data/users/<uid>/ruta y data/users/<uid>/notas (v1, se migran una vez); equipo/<uid> (lo compartido).
   - fusión campo a campo con marcas de tiempo; borrados que viajan; época para borrar en todos los dispositivos;
     evento storage (otras pestañas); guardado en pagehide y al ocultar la pestaña; reintentos con espera exponencial
     (hasta 60 s); compartir con el equipo; exportar, importar y borrar.
   Sin DOM: todo lo externo llega por parámetros, así se prueba con dobles. */
import {J, obj, pl} from './util.js';
import {hhmm} from './fechas.js';
import {mkStore, cleanDoc, absorb, pack, gv, sv, keysWith, pending, makeStamp, mergeImport} from './registros.js';

export const LS_P = 'umachina-progreso-v2', LS_N = 'umachina-notas-v2', LS_P1 = 'umachina-ruta-v1', LS_N1 = 'umachina-notas-v1', LS_DEV = 'umachina-dev';

/* opciones:
   storage, session   objetos tipo Storage (o null si el navegador no deja)
   claude             window.claude o null
   VP, VN             validadores (crearValidadores)
   v1                 {progress(v, t, uid) → registros, notes(v, t) → registros}
   onExternal()       algo ha cambiado desde fuera (otra pestaña, la nube, una importación): repintar
   onStatus()         ha cambiado el estado de guardado (indicador)
   teamDoc()          → {schema:2, route, pct, sup, mods} para compartir
   timers             {setTimeout, clearTimeout} (por defecto los globales)
   nowMs              reloj en ms */
export function crearPersistencia(o) {
  const st = o.timers || {setTimeout: (f, ms) => setTimeout(f, ms), clearTimeout: t => clearTimeout(t)};
  const nowMs = o.nowMs || (() => Date.now());
  const noop = () => {};
  const onExternal = () => (o.onExternal || noop)(), onStatus = () => (o.onStatus || noop)();
  const LS = o.storage || null, SS = o.session || null;

  /* ---------- almacenamiento del navegador ---------- */
  const LSOK = (() => {if (!LS) return false; try {const k = 'umachina-prueba'; LS.setItem(k, '1'); LS.removeItem(k); return true} catch (e) {return false}})();
  let lsBroken = !LSOK;
  const lsRead = k => {if (!LSOK) return null; try {return JSON.parse(LS.getItem(k) || 'null')} catch (e) {return null}};
  const lsWrite = (k, v) => {if (!LSOK) return false; try {LS.setItem(k, J(v)); if (lsBroken) {lsBroken = false; onStatus()} return true} catch (e) {lsBroken = true; onStatus(); return false}};
  const lsDel = k => {try {LS && LS.removeItem(k)} catch (e) {}};
  const ssGet = k => {try {return JSON.parse((SS && SS.getItem(k)) || 'null')} catch (e) {return null}};
  const ssSet = (k, v) => {try {if (!SS) return; v == null ? SS.removeItem(k) : SS.setItem(k, J(v))} catch (e) {}};

  /* id de dispositivo: desempata registros con la misma marca de tiempo */
  const DEV = (() => {let d = ''; try {d = (LS && LS.getItem(LS_DEV)) || ''} catch (e) {} if (!/^[a-z0-9]{6,12}$/.test(d)) {d = (Math.random().toString(36).slice(2) + '00000000').slice(0, 8); try {LS && LS.setItem(LS_DEV, d)} catch (e) {}} return d})();
  const stamp = makeStamp(nowMs);
  const P = mkStore(LS_P, o.VP, 'progreso', 'ruta');
  const N = mkStore(LS_N, o.VN, 'notas-v2', 'notas');
  const g = k => gv(P, k), s = (k, v) => sv(P, k, v, stamp(), DEV);
  const gn = k => gv(N, k), sn = (k, v) => sv(N, k, v, stamp(), DEV);

  /* ---------- carga inicial (y migración v1 del navegador) ---------- */
  for (const S of [P, N]) {const d = cleanDoc(S, lsRead(S.lsKey)); if (d) absorb(S, d)}
  {const v1 = lsRead(LS_P1); if (v1 && !g('mig:v1') && o.v1) {absorb(P, {e: 0, r: o.v1.progress(v1, 1, null)}); s('mig:v1', 1)}
    const n1 = lsRead(LS_N1); if (n1 && !gn('mig:v1') && o.v1) {absorb(N, {e: 0, r: o.v1.notes(n1, 1)}); sn('mig:v1', 1)}}

  /* ---------- guardado ---------- */
  let uid = null, db = null, userNs = null, dl = null, tref = null, cloud = 'off', teamSent = null, connT = 0, team = null, onTeam = noop;
  let extT = 0; const extChanged = () => {st.clearTimeout(extT); extT = st.setTimeout(onExternal, 0)};
  /* antes de escribir se relee lo del disco: otra pestaña puede haber guardado entretanto */
  const persist = S => {
    if (!LSOK) return;
    const disk = cleanDoc(S, lsRead(S.lsKey)); if (disk && absorb(S, disk)) extChanged();
    lsWrite(S.lsKey, pack(S));
    if (S === P && g('mig:v1')) lsDel(LS_P1); if (S === N && gn('mig:v1')) lsDel(LS_N1);
  };
  const schedule = (S, ms) => {st.clearTimeout(S.timer); S.timer = st.setTimeout(() => flush(S), ms)};
  const commit = (S = P) => {if (!S.dirty) return false; S.dirty = false; persist(S); if (S.ref && S.ready) schedule(S, S === N ? 1200 : 700); onStatus(); return true};
  async function flush(S) {
    if (!S.ref || !S.ready) return;
    if (S.writing) {S.again = true; return}
    if (!pending(S)) return;
    S.writing = true; const doc = JSON.parse(J(pack(S)));
    try {await S.ref.set(doc); S.CL = {e: doc.e, r: doc.r}; S.retry = 0; S.err = false; S.okAt = nowMs(); if (S === P) syncTeam()}
    catch (e) {S.err = true; S.retry = Math.min(S.retry + 1, 6); if (e && e.code === 'invalid_argument') S.ref = null; else schedule(S, Math.min(60000, 1000 * 2 ** S.retry))}
    S.writing = false; onStatus();
    if (S.again || (!S.err && pending(S))) {S.again = false; if (!S.err) schedule(S, 300)}
  }
  const flushNow = S => {st.clearTimeout(S.timer); return flush(S)};
  /* escrituras con espera (notas, ritmo, textos): se agrupan y se guardan igualmente al salir */
  const DEB = {};
  const debounce = (key, fn, ms) => {if (DEB[key]) st.clearTimeout(DEB[key].t); DEB[key] = {fn, t: st.setTimeout(() => {delete DEB[key]; fn()}, ms)}};
  const runDebounced = () => {for (const k in DEB) {const f = DEB[k]; delete DEB[k]; st.clearTimeout(f.t); f.fn()}};
  const flushAll = () => {runDebounced(); for (const S of [P, N]) {if (S.dirty) commit(S); st.clearTimeout(S.timer); flush(S)}};
  const online = () => {P.retry = N.retry = 0; for (const S of [P, N]) {st.clearTimeout(S.timer); flush(S)}};
  /* otra pestaña ha escrito en localStorage (o lo ha borrado todo) */
  const handleStorage = e => {
    for (const S of [P, N]) {
      if (e.key !== S.lsKey && e.key !== null) continue;
      if (e.key === S.lsKey && e.newValue === null) {S.R = {}; S.E = nowMs(); S.dirty = false; extChanged(); continue}
      const d = cleanDoc(S, lsRead(S.lsKey)); if (d && absorb(S, d)) extChanged();
    }
  };

  /* ---------- equipo: compartir solo ruta, % y cursos completados ---------- */
  const shareOn = () => {const v = g('share'); return !!(uid && v && v.on && v.uid === uid)};
  const syncTeam = () => {
    if (!tref || !P.ready) return; const on = shareOn();
    if (on) {const d = o.teamDoc ? o.teamDoc() : null, k = J(d); if (d && teamSent !== k) {teamSent = k; tref.set(d).catch(() => {teamSent = null})}}
    else if (teamSent !== 'off') {teamSent = 'off'; tref.delete().catch(() => {teamSent = null})}
  };
  const setShare = on => {if (!uid) return false; s('share', {on: !!on, uid}); commit(P); flushNow(P); syncTeam(); return true};

  /* ---------- nube ---------- */
  let firstReady = null; const readyP = new Promise(r => {firstReady = r});
  const connect = (S, base, v1) => {
    S.ref = db.doc(base + S.path);
    S.ref.onSnapshot(sn => {
      if (sn.metadata && sn.metadata.fromCache && !S.ready) return;
      const d = sn.exists ? cleanDoc(S, sn.data()) : null;
      S.CL = d || {e: 0, r: {}};
      if (d && absorb(S, d)) {persist(S); extChanged()}
      S.ready = true; if (S === P) {cloud = 'ok'; st.clearTimeout(connT); syncTeam(); firstReady(true)}
      if (pending(S)) schedule(S, 0); onStatus();
    }, () => {S.ref = null; if (S === P) {cloud = 'error'; firstReady(false)} onStatus()});
    /* documento de la v1 en la cuenta: se convierte una vez */
    if (S.oldPath && !gv(S, 'mig:v1c') && v1) {
      let done = false, un = null;
      try {un = db.doc(base + S.oldPath).onSnapshot(sn => {
        if (done || (sn.metadata && sn.metadata.fromCache)) return; done = true;
        if (sn.exists) {const v = sn.data(); absorb(S, {e: 0, r: S === P ? v1.progress(v, 2, uid) : v1.notes(v, 2)})}
        sv(S, 'mig:v1c', 1, stamp(), DEV); commit(S); extChanged(); if (un) un();
      }, () => {})} catch (e) {}
      if (done && un) un();
    }
  };
  const start = async () => {
    const C = o.claude;
    if (!C || !C.use) {firstReady(false); return}
    C.use('downloads').then(x => {dl = x || null}).catch(() => {});
    try {
      const [d, u] = await Promise.all([C.use('db'), C.use('user')]); if (!d || !u) {firstReady(false); return}
      db = d; userNs = u; uid = await u.id(); if (!uid) {firstReady(false); return}
      cloud = 'connecting'; connT = st.setTimeout(() => {if (cloud === 'connecting') {cloud = 'error'; firstReady(false); onStatus()}}, 15000); onStatus();
      const base = 'data/users/' + uid + '/';
      connect(P, base, o.v1); connect(N, base, o.v1);
      try {tref = db.doc('equipo/' + uid)} catch (e) {tref = null}
      extChanged();
      let editor = false; try {editor = !!(await u.canEdit())} catch (e) {}
      if (editor) {team = []; onTeam(); db.collection('equipo').onSnapshot(qs => {team = qs.docs.filter(x => x.exists).map(x => ({id: x.id, ...x.data()})); onTeam()}, () => {team = null; onTeam()})}
    } catch (e) {cloud = 'error'; firstReady(false); onStatus()}
  };
  const profiles = async ids => {try {return userNs && userNs.profiles ? (await userNs.profiles(ids)) || {} : {}} catch (e) {return {}}};

  /* ---------- textos de estado ---------- */
  const syncText = () => {
    if (!LSOK || lsBroken) return cloud === 'ok' ? 'Este navegador no deja guardar datos: tu avance solo se guarda en tu cuenta. Si se corta la conexión, exporta una copia.' : 'Este navegador no deja guardar datos (modo privado o almacenamiento bloqueado o lleno): tu avance se perderá al cerrar la página. Exporta una copia desde Mi progreso.';
    if (cloud === 'off') return 'Tu avance se guarda en este navegador.';
    if (cloud === 'connecting') return 'Conectando con tu cuenta. Mientras, tu avance se guarda en este navegador.';
    if (cloud === 'error' && !P.ready) return 'No se ha podido conectar con tu cuenta: tu avance se guarda en este navegador y se subirá cuando vuelva la conexión.';
    const n = pending(P) + pending(N);
    if (n) return `${n} ${pl(n, 'cambio pendiente', 'cambios pendientes')} de subir a tu cuenta${P.err || N.err ? ': sin conexión, se reintentará solo' : ''}. Mientras, se guarda en este navegador.`;
    const t = Math.max(P.okAt, N.okAt);
    return `Tu avance está guardado en tu cuenta y te sigue en cualquier dispositivo${t ? ` (última subida a las ${hhmm(t)})` : ''}.`;
  };
  /* aviso discreto de cambios sin subir (solo si tarda o falla) */
  const pillText = () => {const n = cloud !== 'off' && P.ready ? pending(P) + pending(N) : 0, show = n > 0 && (P.err || N.err || P.writing || N.writing || nowMs() - stamp.last() > 1500); return show ? `${n} ${pl(n, 'cambio', 'cambios')} sin subir a tu cuenta${P.err || N.err ? ' · reintentando' : ''}` : ''};
  const noteState = () => !LSOK || lsBroken ? 'Sin guardar: este navegador no deja guardar datos' : N.ref && N.ready ? (pending(N) ? 'Pendiente de subir a tu cuenta' : 'Guardado en tu cuenta') : 'Guardado en este navegador';

  /* ---------- exportar, importar y borrar ---------- */
  const exportJSON = () => J({app: 'Elevate Academy', tipo: 'avance', schema: 2, fecha: new Date(nowMs()).toISOString(), progreso: pack(P), notas: pack(N)}, null, 1);
  const importJSON = text => {
    let v; try {v = JSON.parse(text)} catch (e) {return {ok: false, msg: 'El archivo no es un JSON válido.'}}
    if (!obj(v)) return {ok: false, msg: 'El archivo no tiene el formato de una copia de Elevate Academy.'};
    let p = null, n = null;
    if (v.schema === 2 && obj(v.progreso)) {p = cleanDoc(P, v.progreso); n = obj(v.notas) ? cleanDoc(N, v.notas) : null}
    else if ((obj(v.done) || obj(v.week) || obj(v.quiz)) && o.v1) p = {e: 0, r: o.v1.progress(v, 1, null)};
    if (!p) return {ok: false, msg: 'El archivo no tiene el formato de una copia de Elevate Academy.'};
    const a = mergeImport(P, p, stamp, DEV), b = mergeImport(N, n, stamp, DEV); commit(P); commit(N); extChanged();
    return {ok: true, a, b, msg: a + b ? `Importado: ${a} ${pl(a, 'dato', 'datos')} de avance y ${b} ${pl(b, 'nota', 'notas')} nuevos o más recientes.` : 'No había nada nuevo en el archivo: tu avance ya estaba al día.'};
  };
  /* Borrar mi avance: conserva ritmo, ruta, nombre, compartir y marcas de migración; la época borra en todos los dispositivos */
  const resetProgress = (drafts = []) => {
    const keep = {}; for (const k of ['pace', 'route', 'name', 'share']) if (g(k) !== undefined) keep[k] = g(k); keysWith(P, 'mig:').forEach(k => keep[k] = 1);
    P.E = stamp(); P.R = {}; for (const k in keep) s(k, keep[k]); P.dirty = true; drafts.forEach(k => ssSet(k, null)); commit(P); flushNow(P);
  };
  /* Borrar todos mis datos: navegador y cuenta (deja una marca de borrado con la fecha) */
  const resetAll = async (drafts = []) => {
    const E = stamp();
    for (const S of [P, N]) {S.E = E; S.R = {}; S.dirty = false}
    for (const k of [LS_P, LS_N, LS_P1, LS_N1, LS_DEV]) lsDel(k);
    drafts.forEach(k => ssSet(k, null));
    let cloudOk = true;
    if (db && uid) {
      const base = 'data/users/' + uid + '/';
      const jobs = [P, N].map(S => S.ref ? S.ref.set({schema: 2, e: E, r: {}}).then(() => {S.CL = {e: E, r: {}}}) : Promise.resolve());
      for (const old of ['ruta', 'notas']) {try {const r = db.doc(base + old); if (r.delete) jobs.push(r.delete())} catch (e) {}}
      if (tref) {teamSent = 'off'; jobs.push(tref.delete())}
      try {await Promise.all(jobs)} catch (e) {cloudOk = false}
    }
    onStatus(); return cloudOk;
  };

  /* descarga: plataforma (downloads.save) o Blob + enlace */
  const saveFile = async (filename, data, mime, doc = globalThis.document) => {
    if (dl) {try {await dl.save({filename, data}); return {ok: true, msg: 'Descargado: ' + filename}} catch (e) {if (e && e.code === 'declined') return {ok: false, msg: 'Descarga cancelada.'}}}
    try {
      const blob = data instanceof Blob ? data : new Blob([data], {type: mime}), url = URL.createObjectURL(blob), a = doc.createElement('a');
      a.href = url; a.download = filename; a.hidden = true; doc.body.appendChild(a); a.click(); a.remove(); st.setTimeout(() => URL.revokeObjectURL(url), 5000);
      return {ok: true, msg: 'Descargado: ' + filename};
    } catch (e) {return {ok: false, msg: 'No se ha podido descargar en este navegador.'}}
  };

  /* eventos de la ventana */
  const attach = win => {
    win.addEventListener('pagehide', flushAll);
    win.addEventListener('online', online);
    win.addEventListener('storage', handleStorage);
    if (win.document) win.document.addEventListener('visibilitychange', () => {if (win.document.visibilityState === 'hidden') flushAll()});
  };

  return {P, N, DEV, LSOK, get lsBroken() {return lsBroken}, stamp, g, s, gn, sn, keys: pre => keysWith(P, pre), commit, flush, flushNow, flushAll, debounce, online, handleStorage, attach, start, ready: readyP,
    get uid() {return uid}, get cloud() {return cloud}, get team() {return team}, set onTeam(f) {onTeam = f || noop}, profiles, shareOn, setShare, syncTeam,
    syncText, pillText, noteState, pending: () => pending(P) + pending(N), exportJSON, importJSON, resetProgress, resetAll, saveFile, ssGet, ssSet, lsRead};
}
