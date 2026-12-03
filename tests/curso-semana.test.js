import {describe, it, expect, afterEach} from 'vitest';
import {motor, memStorage, v2, D} from './helpers.js';
import {setClock, WK, wkAdd, TODAY} from '../src/lib/fechas.js';
import {LS_P} from '../src/lib/persistencia.js';

afterEach(() => setClock(null));
const at = (y, mo, d, h = 12) => setClock(() => new Date(y, mo - 1, d, h));

describe('estructura del curso', () => {
  it('cada tema aparece una vez y los elementos tienen enlace estable', () => {
    const m = motor();
    for (let mi = 0; mi < 8; mi++) {
      const st = m.cu.structOf(mi), lec = st.els.filter(e => e.type === 'lectura');
      expect(lec.length).toBe(m.cu.temasOf(D.M[mi].id).length);
      expect(new Set(st.els.map(e => e.mod + '/' + e.key)).size).toBe(st.els.length);
      expect(st.mods[st.mods.length - 1].id).toBe('final');
      st.mods.filter(md => !md.final).forEach(md => expect(md.pool.length >= 4 ? md.els.some(e => e.type === 'quiz') : true).toBe(true));
    }
    const e = m.cu.structOf(2).els[0]; expect(m.cu.elLink(2, e)).toMatch(/^#modulo-3\/m3-s1\/tema-/);
  });
  it('una sola fuente de horas: curso, programa, totales y rutas cuadran', () => {
    const m = motor();
    const sum = m.cu.routeMods().reduce((s, mi) => s + m.cu.horasCurso(mi), 0);
    expect(Math.round(m.cu.horasPrograma())).toBe(Math.round(sum));
    expect(m.cu.totals().H).toBe(Math.round(sum)); expect(m.cu.totals().hAll).toBe(m.cu.totals().H);
    m.A.setRoute('negocio');
    expect(m.cu.totals().H).toBe(Math.round(m.cu.horasPrograma(D.ROUTES.find(r => r.id === 'negocio'))));
    expect(m.cu.horasPago()).toBeLessThanOrEqual(m.cu.horasPrograma());
  });
});

describe('fase 1: laboratorio por curso y «en curso»', () => {
  it('tocar un laboratorio en la página Laboratorio no pone ningún curso en curso', () => {
    const m = motor();
    m.A.touchLab('temp');
    for (let mi = 0; mi < 8; mi++) {expect(m.cu.courseStat(mi).started).toBe(false); expect(m.cu.stateWord(mi)).toBe('Sin empezar')}
    expect(m.g('lab:temp')).toBe(1);
  });
  it('el laboratorio dentro de un curso cuenta solo en ese curso', () => {
    const m = motor(); const cs = m.cu.coursesOfLab('temp'); expect(cs.length).toBeGreaterThanOrEqual(1);
    const mi = cs[0], e = m.cu.structOf(mi).els.find(x => x.type === 'lab' && x.lab === 'temp');
    m.A.touchLab('temp', mi);
    expect(m.cu.eDone(mi, e)).toBe(true);
    for (const o of cs.slice(1)) expect(m.cu.eDone(o, m.cu.structOf(o).els.find(x => x.type === 'lab' && x.lab === 'temp'))).toBe(false);
  });
  it('abrir un elemento pone el curso en curso', () => {
    const m = motor(); const e = m.cu.structOf(3).els[0];
    m.A.visit(3, e); expect(m.cu.courseStat(3).started).toBe(true); expect(m.g('lastc:m4')).toBe(`${e.mod}/${e.key}`);
  });
  it('migración v6: las marcas antiguas lab:x pasan al curso solo si ya tenías avance en él', () => {
    const cs = motor().cu.coursesOfLab('temp'), [a, b] = [cs[0], cs[1] ?? cs[0]];
    const ida = D.M[a].id;
    const ls = memStorage({[LS_P]: v2({'lab:temp': 1, 'lab:gd': 1, [`cstart:${ida}`]: '2026-11-01', 'mig:v5': 1})});
    const m = motor({storage: ls});
    expect(m.g(`labc:${ida}:temp`)).toBe(1);
    if (b !== a) expect(m.g(`labc:${D.M[b].id}:temp`)).toBeUndefined();
    const gdc = m.cu.coursesOfLab('gd')[0]; expect(m.g(`labc:${D.M[gdc].id}:gd`)).toBeUndefined();
    expect(m.g('mig:v6')).toBe(1);
    /* si la desmarcas, no vuelve a aparecer */
    const e = m.cu.structOf(a).els.find(x => x.type === 'lab' && x.lab === 'temp'); m.A.markElement(a, e, false);
    expect(m.migrar()).toBe(0); expect(m.g(`labc:${ida}:temp`)).toBeUndefined();
  });
  it('migración v5: un curso completado en v4 sigue completado', () => {
    const ls = memStorage({[LS_P]: v2({...Object.fromEntries(D.M[0].items.filter(i => i.core).map(i => ['done:' + i.id, 1])), 'pass:m1': {d: '2026-01-02', via: 'dom', ok: 8, n: 10}})});
    const m = motor({storage: ls}); expect(m.g('v5ok:m1')).toBe(1);
    const c = m.cu.courseStat(0); expect(c.graded.find(x => x.e.type === 'proyecto').pass).toBe(true);
  });
});

describe('fase 1: nota provisional y pesos', () => {
  it('la nota se calcula sobre lo entregado y los pesos enteros suman 100', async () => {
    const m = motor(); await m.loadApunte('m1');
    const c0 = m.cu.courseStat(0); expect(c0.grade).toBeNull(); expect(c0.graded.reduce((s, x) => s + x.wInt, 0)).toBe(100);
    const md = m.cu.structOf(0).mods[0].id; m.A.mqStart(0, md);
    const cur = m.g(`mqc:m1:${md}`); cur.q.forEach(q => m.A.setMqDraft('m1', md, q, m.qz.qById(q).a)); expect(m.A.mqSend(0, md)).toBe('pass');
    const c = m.cu.courseStat(0); expect(c.grade).toBe(1); expect(c.delivered).toBe(1); expect(c.gradeProvisional).toBe(true);
    for (let mi = 0; mi < 8; mi++) expect(m.cu.courseStat(mi).graded.reduce((s, x) => s + x.wInt, 0)).toBe(100);
  });
  it('un intento flojo cuenta su porcentaje real, no diluido', async () => {
    const m = motor(); await m.loadApunte('m1');
    const md = m.cu.structOf(0).mods[0].id; m.A.mqStart(0, md);
    const cur = m.g(`mqc:m1:${md}`); cur.q.forEach((q, i) => m.A.setMqDraft('m1', md, q, i < 2 ? m.qz.qById(q).a : (m.qz.qById(q).a + 1) % m.qz.qById(q).o.length));
    expect(m.A.mqSend(0, md)).toBe('fail'); expect(m.cu.courseStat(0).grade).toBeCloseTo(.4);
  });
});

describe('fase 1: Reanudar', () => {
  it('lleva al último elemento visitado sin terminar; si ya está hecho, al siguiente pendiente', () => {
    const m = motor(); const els = m.cu.structOf(1).els, e3 = els.filter(e => e.type === 'lectura')[1];
    expect(m.cu.resumeOf(1)).toBe(m.cu.elLink(1, els[0]));
    m.A.visit(1, e3); expect(m.cu.resumeOf(1)).toBe(m.cu.elLink(1, e3)); expect(m.cu.activeIdx()).toBe(1);
    m.A.markElement(1, e3, true); expect(m.cu.resumeOf(1)).toBe(m.cu.elLink(1, els[0]));
    /* el último de otro curso no afecta a este */
    m.A.visit(4, m.cu.structOf(4).els[2]); expect(m.cu.resumeOf(1)).toBe(m.cu.elLink(1, els[0]));
  });
});

describe('fechas sugeridas', () => {
  it('se calculan desde el inicio del curso y se reajustan desde hoy', () => {
    at(2026, 12, 3); const m = motor(); m.A.visit(2, m.cu.structOf(2).els[0]);
    const dl = m.cu.deadlines(2), ids = m.cu.structOf(2).mods.map(x => x.id); expect(Object.keys(dl)).toEqual(ids);
    expect(ids.every((id, j) => !j || dl[id] >= dl[ids[j - 1]])).toBe(true);
    at(2027, 3, 1); expect(m.cu.behind(2)).toBe(true);
    m.A.readjust(2); expect(m.cu.behind(2)).toBe(false); expect(m.g('cdl:m3')).toEqual({from: '2027-03-01', k: 0});
  });
});

describe('semana, racha y comodín', () => {
  it('sin actividad no hay semanas ni cinta hacia atrás: empieza en tu primera semana', () => {
    at(2026, 12, 3); const m = motor();
    expect(m.se.weekStats().total).toBe(0); const r = m.se.ribbon(); expect(r).toHaveLength(1); expect(r[0]).toMatchObject({key: '2026-W49', now: true, state: 'current'});
    m.A.addWeekHours(2); expect(m.se.ribbon()).toHaveLength(1);
  });
  it('la cinta cubre desde la primera semana con actividad, como mucho 12', () => {
    at(2026, 12, 3); const m = motor();
    m.s('wk:2026-W46:ok', 1); m.commit();
    const r = m.se.ribbon(); expect(r.map(x => x.key)).toEqual(['2026-W46', '2026-W47', '2026-W48', '2026-W49']);
    expect(r[0].state).toBe('ok'); expect(r[1].state).toBe('joker'); expect(r[2].state).toBe('miss');
    m.s('wk:2025-W40:ok', 1); expect(m.se.ribbon()).toHaveLength(12);
  });
  it('la racha tolera una semana fallida (comodín) y se reinicia con dos seguidas', () => {
    at(2026, 12, 3); const m = motor(), cur = WK();
    for (const k of [-6, -5, -3, -2]) m.s(`wk:${wkAdd(cur, k)}:ok`, 1);
    let ws = m.se.weekStats(); expect(ws.total).toBe(4); expect(ws.weeks[wkAdd(cur, -4)]).toBe('joker'); expect(ws.weeks[wkAdd(cur, -1)]).toBe('miss'); expect(ws.streak).toBe(0); expect(ws.joker).toBe(true);
    m.s(`wk:${wkAdd(cur, -1)}:ok`, 1); ws = m.se.weekStats(); expect(ws.streak).toBe(5);
  });
  it('una semana se cumple por pasos, horas, cierre o marca, según el nivel', () => {
    at(2026, 12, 3); const m = motor(), k = WK();
    m.A.setLevel('minimo'); expect(m.se.wDone(k)).toBe(false);
    m.A.markItem('m1h', true); expect(m.se.wDone(k)).toBe(true);
    m.A.setLevel('completo'); expect(m.se.wDone(k)).toBe(false); m.A.setPace(4); m.A.addWeekHours(4); expect(m.se.wDone(k)).toBe(true);
    expect(m.g('start')).toBe(TODAY());
  });
  it('repasos a 2, 7 y 30 días tras aprobar el examen final', async () => {
    at(2026, 12, 1); const m = motor(); await m.loadApunte('m2');
    expect(m.A.startTest('m2', 'dom')).toBe(true); const cur = m.g('cur:m2'); cur.q.forEach(q => m.A.setDraft('m2', q, m.qz.qById(q).a));
    expect(m.A.submitTest('m2')).toBe('pass'); expect(m.g('rev:m2')).toMatchObject({step: 0, next: '2026-12-03'});
    expect(m.se.dueReviews()).toHaveLength(0); at(2026, 12, 3); expect(m.se.dueReviews().map(x => x.id)).toEqual(['m2']);
    const S = m.A.revStart('m2'); S.qids.forEach(q => m.A.answer('rev:m2', q, m.qz.qById(q).a));
    expect(m.g('rev:m2')).toMatchObject({step: 1, next: '2026-12-08', last: '2026-12-03'}); expect(m.se.dueReviews()).toHaveLength(0);
  });
});
