// Evaluación verificable (v7): reglas puras (selección de preguntas, corrección, estados de entrega, validaciones) y los
// recorridos del doble de Supabase con las mismas RPC que el servidor real (examen, espera, entrega, revisión, certificado).
import {describe, it, expect} from 'vitest';
import {elegirPreguntas, corregir, estadoEntrega, validarEntrega, validarRevision, necesarias, requisitosCurso, CODIGO_RE} from '../src/lib/evaluacion-reglas.js';
import {crearServidor, clienteFalso} from './dobles/supabase-falso.js';
import {memStorage} from './helpers.js';

/* banco falso: n preguntas por tema, la correcta siempre en la posición 0 salvo que se indique */
const banco = (curso, temas = 6, porTema = 4, negocio = i => i % 2 === 0) => {
  const out = []; let k = 0;
  for (let t = 0; t < temas; t++) for (let j = 0; j < porTema; j++, k++) out.push({id: `${curso}-${String(k).padStart(12, '0')}`, q: `Pregunta ${k}`, o: ['bien', 'mal', 'mal', 'mal'], a: 0, t, tema: `${curso}-t${t}`, negocio: negocio(k)});
  return out;
};
const azar = (s = 1) => () => {s = (s * 16807) % 2147483647; return s / 2147483647};

describe('selección de preguntas del examen', () => {
  it('10 preguntas de temas distintos mientras haya temas', () => {
    const b = banco('m1', 12, 4), ids = elegirPreguntas(b, {rnd: azar()});
    expect(ids).toHaveLength(10);
    expect(new Set(ids.map(id => b.find(q => q.id === id).t)).size).toBe(10);
  });
  it('evita las ya vistas mientras queden y después repite las menos recientes', () => {
    const b = banco('m1', 6, 3), vistas = new Set(elegirPreguntas(b, {rnd: azar(2)}));
    const segunda = elegirPreguntas(b, {vistas, rnd: azar(3)});
    expect(segunda.filter(id => vistas.has(id))).toHaveLength(2);   // 18 preguntas: 8 nuevas + 2 repetidas
    const tercera = elegirPreguntas(b, {vistas: new Set([...vistas, ...segunda]), rnd: azar(4)});
    expect(tercera).toHaveLength(10);
  });
  it('variante de negocio: solo preguntas de negocio', () => {
    const b = banco('m7', 6, 4), ids = elegirPreguntas(b, {variante: 'negocio', rnd: azar()});
    expect(ids.every(id => b.find(q => q.id === id).negocio)).toBe(true);
  });
  it('solo de los temas de la ruta; si no llegan a 8 preguntas, del curso entero', () => {
    const b = banco('m8', 6, 4);
    expect(elegirPreguntas(b, {temas: ['m8-t0', 'm8-t1', 'm8-t2'], rnd: azar()}).every(id => ['m8-t0', 'm8-t1', 'm8-t2'].includes(b.find(q => q.id === id).tema))).toBe(true);
    const pocos = elegirPreguntas(b, {temas: ['m8-t0'], rnd: azar()});
    expect(pocos).toHaveLength(10);
    expect(new Set(pocos.map(id => b.find(q => q.id === id).tema)).size).toBeGreaterThan(1);
  });
});

describe('corrección y estados', () => {
  const b = banco('m1', 3, 4), porId = new Map(b.map(q => [q.id, q])), ids = b.slice(0, 10).map(q => q.id);
  it('8 de 10 aprueba; 9 de 10 en «Ya lo domino»; temas a repasar sin respuestas', () => {
    const r8 = corregir(ids, ids.map((_, i) => i < 8 ? 0 : 1), porId);
    expect(r8).toMatchObject({aciertos: 8, total: 10, aprobado: true});
    expect(r8.repasar).toEqual(['m1-t2']);
    expect(corregir(ids, ids.map((_, i) => i < 8 ? 0 : 1), porId, 'domino').aprobado).toBe(false);
    expect(corregir(ids, ids.map(() => -1), porId).aprobado).toBe(false);
    expect(necesarias(10)).toBe(8); expect(necesarias(10, 'domino')).toBe(9); expect(necesarias(5)).toBe(4);
  });
  it('entrega: aprobada con dos revisiones sin ceros o con un admin; a mejorar con un cero', () => {
    expect(estadoEntrega([])).toBe('pendiente');
    expect(estadoEntrega([{niveles: [1, 2, 1]}])).toBe('pendiente');
    expect(estadoEntrega([{niveles: [1, 2, 1]}, {niveles: [1, 1, 1]}])).toBe('aprobada');
    expect(estadoEntrega([{niveles: [1, 2, 1]}, {niveles: [1, 0, 1]}])).toBe('a_mejorar');
    expect(estadoEntrega([{niveles: [1, 1, 1], admin: true}])).toBe('aprobada');
  });
  it('validaciones de entrega y revisión', () => {
    expect(validarEntrega({url_repo: 'https://github.com/a/b'})).toBeNull();
    expect(validarEntrega({url_repo: 'http://github.com/a/b'})).toBe('url');
    expect(validarEntrega({url_repo: 'https://github.com/a/b', url_demo: 'ftp://x'})).toBe('url');
    expect(validarEntrega({url_repo: 'https://github.com/a/b', memoria: 'x'.repeat(4001)})).toBe('memoria');
    const c = 'Qué funciona: el análisis es claro. Qué mejoraría: explicar mejor por qué eliges esa métrica.';
    expect(validarRevision([1, 2, 0], 3, c)).toBeNull();
    expect(validarRevision([1, 2], 3, c)).toBe('niveles');
    expect(validarRevision([1, 3, 1], 3, c)).toBe('niveles');
    expect(validarRevision([1, 1, 1], 3, 'Bien.')).toBe('comentario');
  });
  it('requisitos del certificado de un curso', () => {
    expect(requisitosCurso({examenes: {m1: {aprobado: true}}, entregas: {m1: {estado: 'pendiente'}}, certificados: []}, 'm1')).toMatchObject({examen: true, proyecto: false, puede: false});
    expect(requisitosCurso({examenes: {m1: {aprobado: true}}, entregas: {m1: {estado: 'aprobada'}}, certificados: []}, 'm1').puede).toBe(true);
  });
});

describe('recorridos con el doble del servidor', () => {
  const montar = () => {
    const srv = crearServidor({confirmar: false});
    srv.cargarBanco('m1', banco('m1', 12, 4));
    srv.cargarRubricas({m1: {tecnica: 3, negocio: 3}});
    srv.cargarRutas([{ruta: 'completo', curso: 'm1', variante: 'tecnica', temas: null, proyecto: true}]);
    const persona = async (email, nombre = 'Persona ' + email) => {
      srv.crearCuenta({email, password: 'clave-123456', nombre});
      const c = clienteFalso(srv.op, {storage: memStorage()});
      await c.auth.signInWithPassword({email, password: 'clave-123456'});
      const rpc = async (n, p) => {const r = await c.rpc(n, p); if (r.error) throw Object.assign(new Error(r.error.message), {detalle: r.error.details}); return r.data};
      return {c, rpc, uid: [...srv.usuarios.values()].find(u => u.email === email).id};
    };
    const aprobar = async p => {const j = await p.rpc('empezar_examen', {p_curso: 'm1'}); return p.rpc('enviar_examen', {p_intento: j.intento, p_respuestas: srv.respuestasCorrectas(j.intento)})};
    const comentario = 'Qué funciona: el planteamiento y los datos están claros. Qué mejoraría: añadir el coste de cada error y una conclusión.';
    return {srv, persona, aprobar, comentario};
  };

  it('examen: sin respuestas en lo que se envía, suspenso con temas a repasar y espera de 24 h', async () => {
    const {srv, persona} = montar(), a = await persona('a@x.es');
    const j = await a.rpc('empezar_examen', {p_curso: 'm1'});
    expect(j.preguntas).toHaveLength(10);
    expect(j.preguntas.every(q => !('a' in q) && !('e' in q))).toBe(true);
    expect((await a.rpc('empezar_examen', {p_curso: 'm1'})).intento).toBe(j.intento);
    const r = await a.rpc('enviar_examen', {p_intento: j.intento, p_respuestas: Array(10).fill(1)});
    expect(r).toMatchObject({aciertos: 0, aprobado: false});
    expect(r.repasar.length).toBeGreaterThan(0);
    await expect(a.rpc('empezar_examen', {p_curso: 'm1'})).rejects.toThrow('espera');
    srv.cfg.desfase = 25 * 36e5;
    const j2 = await a.rpc('empezar_examen', {p_curso: 'm1'});
    expect(j2.preguntas.filter(q => j.preguntas.some(x => x.id === q.id))).toHaveLength(0);
  });

  it('entrega, revisión por dos personas, certificado verificable y revocado', async () => {
    const {srv, persona, aprobar, comentario} = montar();
    const a = await persona('ana@x.es', 'Ana'), b = await persona('beto@x.es'), c = await persona('cris@x.es');
    await expect(a.rpc('enviar_entrega', {p_curso: 'm1', p_variante: 'tecnica', p_url_repo: 'http://x.es'})).rejects.toThrow('url');
    await a.rpc('enviar_entrega', {p_curso: 'm1', p_variante: 'tecnica', p_url_repo: 'https://github.com/ana/v1'});
    const e2 = await a.rpc('enviar_entrega', {p_curso: 'm1', p_variante: 'tecnica', p_url_repo: 'https://github.com/ana/v2', p_memoria: 'Mi memoria'});
    expect(e2.version).toBe(2);
    await expect(b.rpc('pedir_entrega_para_revisar', {p_curso: 'm1'})).rejects.toThrow('sin_examen');
    await aprobar(b); await aprobar(c);
    const asignada = await b.rpc('pedir_entrega_para_revisar', {p_curso: 'm1'});
    expect(asignada).toMatchObject({id: e2.id, criterios: 3, url_repo: 'https://github.com/ana/v2'});
    expect(asignada).not.toHaveProperty('user_id');
    await expect(b.rpc('enviar_revision', {p_entrega: e2.id, p_niveles: [1, 1], p_comentario: comentario})).rejects.toThrow('niveles');
    expect((await b.rpc('enviar_revision', {p_entrega: e2.id, p_niveles: [1, 2, 1], p_comentario: comentario})).estado_entrega).toBe('pendiente');
    await c.rpc('pedir_entrega_para_revisar', {p_curso: 'm1'});
    expect((await c.rpc('enviar_revision', {p_entrega: e2.id, p_niveles: [2, 1, 1], p_comentario: comentario})).estado_entrega).toBe('aprobada');
    const mia = await a.rpc('mi_entrega', {p_curso: 'm1'});
    expect(mia.estado).toBe('aprobada');
    expect(mia.revisiones.every(r => !('revisor' in r))).toBe(true);
    await expect(a.rpc('emitir_certificado', {p_objetivo: 'm1'})).rejects.toThrow('no_cumple');
    await aprobar(a);
    const cert = await a.rpc('emitir_certificado', {p_objetivo: 'm1'});
    expect(cert.codigo).toMatch(CODIGO_RE);
    expect((await a.rpc('emitir_certificado', {p_objetivo: 'm1'})).codigo).toBe(cert.codigo);
    const anon = clienteFalso(srv.op, {storage: memStorage()});
    const v = (await anon.rpc('verificar_certificado', {p_codigo: cert.codigo.toLowerCase()})).data;
    expect(v).toMatchObject({nombre: 'Ana', objetivo: 'm1', variante: 'tecnica', detalle: {examen: {total: 10}, proyecto: {revisiones: 2}}});
    expect(v).not.toHaveProperty('user_id');
    expect(await b.rpc('revocar_certificado', {p_codigo: cert.codigo})).toBe(false);
    expect(await a.rpc('revocar_certificado', {p_codigo: cert.codigo})).toBe(true);
    expect((await anon.rpc('verificar_certificado', {p_codigo: cert.codigo})).data).toBeNull();
  });

  it('una revisión con un criterio en 0 deja la entrega «a mejorar»; el admin revisa sin examen', async () => {
    const {srv, persona, aprobar, comentario} = montar();
    const a = await persona('a@x.es'), b = await persona('b@x.es'), adm = await persona('admin@x.es');
    srv.hacerAdmin(adm.uid);
    const e = await a.rpc('enviar_entrega', {p_curso: 'm1', p_variante: 'tecnica', p_url_repo: 'https://github.com/a/a'});
    await aprobar(b); await b.rpc('pedir_entrega_para_revisar', {p_curso: 'm1'});
    expect((await b.rpc('enviar_revision', {p_entrega: e.id, p_niveles: [1, 0, 1], p_comentario: comentario})).estado_entrega).toBe('a_mejorar');
    const e2 = await a.rpc('enviar_entrega', {p_curso: 'm1', p_variante: 'tecnica', p_url_repo: 'https://github.com/a/a2'});
    const res = await adm.rpc('admin_resumen');
    expect(res.pendientes.map(x => x.id)).toEqual([e2.id]);
    await expect(b.rpc('admin_resumen')).rejects.toThrow('no_admin');
    await adm.rpc('pedir_entrega_para_revisar', {p_curso: 'm1', p_entrega: e2.id});
    expect((await adm.rpc('enviar_revision', {p_entrega: e2.id, p_niveles: [1, 1, 1], p_comentario: comentario})).estado_entrega).toBe('aprobada');
  });
});
