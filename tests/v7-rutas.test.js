// v7: alcance de las rutas (temas, proyectos, cuadernos, variante de negocio), «Solo recursos gratuitos», horas propias y
// externas, recursos con «reparto», bancos separados (práctica / calificado / examen) y migración del avance v6 → v7.
import {describe, it, expect} from 'vitest';
import {motor, memStorage, v2, D} from './helpers.js';
import {RUB_INSERT} from '../src/lib/migraciones.js';

const R = id => D.ROUTES.find(r => r.id === id);
const LS = 'umachina-progreso-v2';

describe('horas por ruta (una sola fuente) frente a las cifras de referencia de ROUTES', () => {
  it('propias, proyectos, externas gratis y de pago cuadran con la calculadora de rutas (±2 h)', () => {
    const m = motor();
    for (const r of D.ROUTES) {
      if (r.horasPropias == null) continue;
      const d = m.cu.horasDesglose(r, false);
      expect(Math.abs(d.propias - r.horasPropias), r.id + ' propias').toBeLessThanOrEqual(2);
      expect(Math.round(d.proyectos), r.id + ' proyectos').toBe(r.horasProyectos);
      expect(Math.round(d.gratis), r.id + ' gratis').toBe(r.horasExternasGratis);
      expect(Math.round(d.pago), r.id + ' pago').toBe(r.horasExternasPago);
      expect(Math.abs(m.cu.horasPrograma(r, false) - d.total)).toBeLessThan(.01);
      const g = m.cu.horasDesglose(r, true);
      expect(Math.round(g.pago), r.id + ' sin pago').toBe(0);
      expect(Math.abs(g.total - r.soloGratis.horasTotal), r.id + ' total solo gratis').toBeLessThanOrEqual(2);
    }
  });
  it('un curso fuera de tu ruta cuenta solo lo núcleo (no los opcionales)', () => {
    const m = motor(); m.A.setRoute('negocio');
    const st = m.cu.structOf(4), todo = st.els.reduce((s, e) => s + e.min, 0) / 60;
    expect(m.cu.horasCurso(4)).toBeLessThan(todo);
  });
});

describe('alcance de las rutas con temas y proyectos', () => {
  it('negocio: el curso 3 solo con la lectura de pruebas A/B; proyectos solo de la ruta', () => {
    const m = motor(); m.A.setRoute('negocio');
    expect(m.cu.routeMods()).toEqual([0, 2, 6, 7]);
    const s3 = m.cu.courseStat(2).scope.filter(e => e.type === 'lectura').map(e => e.T.t.id);
    expect(s3).toEqual(['m3-ab']);
    const pj7 = m.cu.structOf(6).els.find(e => e.type === 'proyecto');
    expect(pj7.pjs.map(it => it.id)).toEqual(['m7l']);
    expect(pj7.min).toBe(Math.round(m.cu.BYID.get('m7l').h * 60));
    expect(m.cu.rubOf(6).variante).toBe('negocio');
    expect(m.cu.rubOf(6).pre).toBe('rubn');
  });
  it('negocio: sin cuadernos en las horas y cuestionarios sin preguntas de código (salvo las de negocio)', () => {
    const m = motor(); m.A.setRoute('negocio');
    for (const mi of m.cu.routeMods()) {
      const c = m.cu.courseStat(mi);
      expect(c.scope.some(e => e.type === 'cuaderno')).toBe(false);
      for (const e of c.scope.filter(x => x.type === 'quiz')) expect(m.cu.quizPool(mi, e.mod).every(q => q.b || !q.c)).toBe(true);
    }
  });
  it('actualización: solo los cuadernos de la ruta, con sus minutos', () => {
    const m = motor(); m.A.setRoute('actualizacion');
    const nbs = m.cu.routeMods().flatMap(mi => m.cu.courseStat(mi).scope.filter(e => e.type === 'cuaderno').map(e => [e.mod, e.min]));
    expect(Object.fromEntries(nbs)).toEqual(R('actualizacion').cuadernos);
  });
  it('programa completo: un cuaderno por módulo que lo tiene, después de las lecturas y antes del calificado', () => {
    const m = motor(); m.A.setRoute('completo');
    const md = m.cu.structOf(1).mods[0], tipos = md.els.map(e => e.type), k = tipos.indexOf('cuaderno');
    expect(k).toBeGreaterThan(tipos.lastIndexOf('lectura'));
    if (tipos.includes('quiz')) expect(k).toBeLessThan(tipos.indexOf('quiz'));
    expect(md.els[k].nb.id).toBe('m2-s1');
    expect(m.cu.structOf(0).els.some(e => e.type === 'cuaderno')).toBe(false);   // el curso 1 no tiene código
  });
  it('recursos con «reparto»: cada parte en su módulo, y los opcionales no generan «Sigue con»', () => {
    const m = motor(); m.A.setRoute('completo'); m.A.setGratis(false);
    const st = m.cu.structOf(2), con = id => st.mods.filter(md => md.cont.some(c => c.e.it.id === id)).map(md => md.id);
    expect(con('m3a')).toEqual(['m3-s2', 'm3-s3']);
    expect(st.mods.find(md => md.id === 'm3-s4').cont.some(c => c.e.it.id === 'm3a')).toBe(false);
    const opc = m.cu.ALL.filter(it => !it.core && st.mods.some(md => md.recursos.includes(it)));
    for (const it of opc) expect(st.mods.some(md => md.cont.some(c => c.e.it === it))).toBe(false);
  });
});

describe('«Solo recursos gratuitos»', () => {
  it('cambia los recursos de pago por sus sustitutos; los ids de avance no cambian', () => {
    const m = motor(); m.A.setRoute('negocio');
    m.A.setGratis(true);
    expect(m.cu.RS().has('m1a')).toBe(false); expect(m.cu.RS().has('m1b')).toBe(true); expect(m.cu.RS().has('m1e')).toBe(false);
    expect(m.cu.horasPago()).toBe(0);
    m.A.markItem('m1b', true); m.A.setGratis(false);
    expect(m.cu.isDone('m1b')).toBe(true);
    expect(m.cu.sustitutosDe('m1a').map(it => it.id)).toEqual(['m1b']);
    expect(m.cu.sustitutosDe('m1e')).toEqual([]);
  });
  it('activada por defecto para quien empieza; quien ya tenía avance conserva lo que tenía', () => {
    expect(motor().g('gratis')).toBe(1);
    const m = motor({ls: {[LS]: JSON.stringify(v2({'done:m1a': 1, 'mig:v5': 1, 'mig:v6': 1}))}});
    expect(m.g('gratis')).toBe(0);
    expect(m.cu.RS().has('m1a')).toBe(true);
  });
});

describe('bancos separados', () => {
  it('práctica de la lectura solo con preguntas de práctica; calificado y examen solo con calificadas', async () => {
    const m = motor(); await m.loadApunte('m2');
    const T = m.cu.temasOf('m2')[0], chk = m.qz.chkSession('m2', T);
    expect(chk.qids.every(q => m.cu.poolOf('m2').find(x => x.qid === q).u === 'p')).toBe(true);
    m.A.mqStart(1, 'm2-s1');
    const cur = m.g('mqc:m2:m2-s1');
    expect(cur.q).toHaveLength(5);
    expect(cur.q.every(q => m.cu.poolOf('m2').find(x => x.qid === q).u === 'c')).toBe(true);
    expect(m.qz.makeForm('m2').every(q => m.cu.poolOf('m2').find(x => x.qid === q).u === 'c')).toBe(true);
  });
  it('el calificado no repite las preguntas de intentos anteriores mientras queden', async () => {
    const m = motor(); await m.loadApunte('m2');
    m.A.mqStart(1, 'm2-s1'); const q1 = m.g('mqc:m2:m2-s1').q;
    q1.forEach(q => m.A.setMqDraft('m2', 'm2-s1', q, 3)); m.A.mqSend(1, 'm2-s1');
    m.s('mqa:m2:m2-s1:x', {...m.g(m.ctx.keysWith('mqa:m2:m2-s1:')[0]), d: 1}); /* el bloqueo de 8 h no afecta a la elección */
    const q2 = m.qz.mqForm(1, 'm2-s1');
    expect(q2.filter(q => q1.includes(q))).toHaveLength(0);
  });
  it('examen del navegador en la ruta de negocio: sin preguntas de código', async () => {
    const m = motor(); m.A.setRoute('negocio'); await m.loadApunte('m7');
    const pool = m.cu.examPool(6);
    expect(pool.every(q => q.b || !q.c)).toBe(true);
    expect(pool.length).toBeGreaterThanOrEqual(10);
  });
});

describe('migración v6 → v7', () => {
  it('los niveles de la rúbrica siguen en su criterio, el proyecto aprobado sigue aprobado y las fechas del curso 8 en su módulo', () => {
    const rec = {'mig:v5': 1, 'mig:v6': 1, 'route': 'completo', 'cstart:m8': '2026-10-01', 'cdl:m8': {from: '2026-11-01', k: 4}};
    [2, 1, 1, 2, 1].forEach((v, j) => {rec[`rub:m5:${j}`] = v; rec[`rub:m7:${j}`] = v});
    [1, 0, 1, 1, 1].forEach((v, j) => {rec[`rub:m6:${j}`] = v});
    const m = motor({ls: {[LS]: JSON.stringify(v2(rec))}});
    expect(m.g('mig:v7')).toBe(1);
    expect(RUB_INSERT).toEqual({m5: 0, m6: 0, m7: 4});
    expect([0, 1, 2, 3, 4, 5].map(j => m.g(`rub:m5:${j}`))).toEqual([undefined, 2, 1, 1, 2, 1]);
    expect([0, 1, 2, 3, 4, 5].map(j => m.g(`rub:m7:${j}`))).toEqual([2, 1, 1, 2, undefined, 1]);
    expect(m.g('pjok:m5')).toBe(1); expect(m.g('pjok:m7')).toBe(1); expect(m.g('pjok:m6')).toBeUndefined();
    expect(m.cu.projState(4).pass).toBe(true); expect(m.cu.projState(5).pass).toBe(false);
    expect(m.g('cdl:m8')).toEqual({from: '2026-11-01', k: 5});
    expect(m.cu.structOf(7).mods[5].id).toBe('m8-s5');
    expect(m.g('gratis')).toBe(0);
  });
  it('es idempotente: volver a abrir no desplaza otra vez', () => {
    const storage = memStorage({[LS]: JSON.stringify(v2({'mig:v5': 1, 'mig:v6': 1, 'rub:m5:0': 2}))});
    motor({storage}); const m = motor({storage});
    expect(m.g('rub:m5:1')).toBe(2); expect(m.g('rub:m5:2')).toBeUndefined();
  });
});
