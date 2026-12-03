import {describe, it, expect, vi, afterEach} from 'vitest';
import {motor, memStorage, brokenStorage, fakeCloud, flushPromises, v2} from './helpers.js';
import {LS_P, LS_N, LS_P1, LS_N1} from '../src/lib/persistencia.js';
import {setClock} from '../src/lib/fechas.js';

afterEach(() => {vi.useRealTimers(); setClock(null)});
const doc = (ls, k = LS_P) => JSON.parse(ls.getItem(k));

describe('localStorage', () => {
  it('lee el avance guardado con las mismas claves y lo conserva al escribir', () => {
    const ls = memStorage({[LS_P]: v2({'done:m1a': 1, pace: 6, route: 'datos'}), [LS_N]: v2({'n:m1': 'mis notas'})});
    const m = motor({storage: ls});
    expect(m.g('done:m1a')).toBe(1); expect(m.cu.pace()).toBe(6); expect(m.cu.ROUTE().id).toBe('datos'); expect(m.gn('n:m1')).toBe('mis notas');
    m.A.markItem('m1h', true);
    const d = doc(ls); expect(d.schema).toBe(2); expect(d.r['done:m1a'][0]).toBe(1); expect(d.r['done:m1h'][0]).toBe(1);
  });
  it('relee el disco antes de escribir: no pisa lo que guardó otra pestaña', () => {
    const ls = memStorage({[LS_P]: v2({pace: 6})});
    const m = motor({storage: ls});
    const other = doc(ls); other.r['done:m2a'] = [1, Date.now() + 5, 'otra']; ls.setItem(LS_P, JSON.stringify(other));
    m.A.markItem('m1a', true);
    const d = doc(ls); expect(d.r['done:m2a'][0]).toBe(1); expect(d.r['done:m1a'][0]).toBe(1);
  });
  it('evento storage: fusiona lo de otra pestaña y avisa; un borrado total vacía y fija la época', async () => {
    const ls = memStorage({[LS_P]: v2({pace: 6})}); const onChange = vi.fn();
    const m = motor({storage: ls, onChange});
    const d = doc(ls); d.r.route = ['negocio', Date.now() + 10, 'otra']; ls.setItem(LS_P, JSON.stringify(d));
    m.pe.handleStorage({key: LS_P, newValue: 'x'}); await flushPromises();
    expect(m.cu.ROUTE().id).toBe('negocio'); expect(onChange).toHaveBeenCalled();
    m.pe.handleStorage({key: LS_P, newValue: null});
    expect(Object.keys(m.pe.P.R)).toHaveLength(0); expect(m.pe.P.E).toBeGreaterThan(0);
  });
  it('migra el avance v1 del navegador y borra la clave antigua', () => {
    const v1 = {done: {m1a: true}, known: {m1b: true}, pace: 7, route: 'datos', passed: {m1: '2025-03-01'}, quiz: {m1: [0, 1, 2]}, labs: {temp: 1}, read: {m1: [0, 1]}, week: {'2025-W10': {lv: 'medio', ok: 1, acts: 3}}, last: 'modulo-1:t-2', name: 'Ana'};
    const ls = memStorage({[LS_P1]: v1, [LS_N1]: {m1: 'nota v1'}});
    const m = motor({storage: ls});
    expect(m.g('done:m1a')).toBe(1); expect(m.g('known:m1b')).toBe(1); expect(m.cu.pace()).toBe(7);
    expect(m.g('pass:m1')).toMatchObject({via: 'legacy', d: '2025-03-01'}); expect(m.g('att:m1:legacy')).toMatchObject({n: 3, mode: 'legacy'});
    expect(m.g('tc:m1:old0')).toMatchObject({read: 1}); expect(m.g('wk:2025-W10:ok')).toBe(1); expect(m.g('wk:2025-W10:la')).toBe(3);
    expect(m.g('last')).toBe('modulo-1/old1'); expect(m.gn('n:m1')).toBe('nota v1'); expect(m.g('mig:v1')).toBe(1);
    m.commit(); m.commit(m.pe.N);
    expect(ls.getItem(LS_P1)).toBeNull(); expect(ls.getItem(LS_N1)).toBeNull();
    /* la lectura migrada por posición cuenta como lectura hecha */
    const T0 = m.cu.temasOf('m1')[0]; expect(m.cu.lecDone('m1', T0)).toBe(true);
  });
  it('sin localStorage avisa y sigue funcionando en memoria', () => {
    const m = motor({storage: brokenStorage()});
    expect(m.pe.LSOK).toBe(false); m.A.markItem('m1a', true); expect(m.g('done:m1a')).toBe(1);
    expect(m.pe.syncText()).toMatch(/no deja guardar/);
  });
});

describe('nube (window.claude)', () => {
  it('conecta, fusiona la copia de la cuenta y sube los cambios con espera', async () => {
    vi.useFakeTimers();
    const cl = fakeCloud(); cl.store.set('data/users/u1/progreso', v2({'done:m2a': 1}, 0, Date.now() - 1000));
    const ls = memStorage({[LS_P]: v2({'done:m1a': 1}, 0, Date.now() - 500)});
    const m = motor({storage: ls, claude: cl.claude});
    m.pe.start(); await vi.runAllTimersAsync();
    expect(m.pe.cloud).toBe('ok'); expect(m.g('done:m2a')).toBe(1); expect(m.g('done:m1a')).toBe(1);
    expect(cl.store.get('data/users/u1/progreso').r['done:m1a'][0]).toBe(1);
    m.A.markItem('m3a', true); expect(m.pe.pending()).toBeGreaterThan(0);
    await vi.advanceTimersByTimeAsync(800);
    expect(cl.store.get('data/users/u1/progreso').r['done:m3a'][0]).toBe(1); expect(m.pe.pending()).toBe(0);
    expect(m.pe.syncText()).toMatch(/guardado en tu cuenta/);
  });
  it('si falla la subida reintenta con espera creciente y sube al volver la conexión', async () => {
    vi.useFakeTimers();
    const cl = fakeCloud(); const m = motor({claude: cl.claude}); m.pe.start(); await vi.runAllTimersAsync();
    cl.cfg.fail = true; m.A.markItem('m1a', true); await vi.advanceTimersByTimeAsync(800);
    expect(m.pe.P.err).toBe(true); expect(m.pe.P.retry).toBe(1); expect(m.pe.syncText()).toMatch(/se reintentará/);
    await vi.advanceTimersByTimeAsync(2100); expect(m.pe.P.retry).toBe(2);
    cl.cfg.fail = false; m.pe.online(); await vi.advanceTimersByTimeAsync(10);
    expect(cl.store.get('data/users/u1/progreso').r['done:m1a'][0]).toBe(1); expect(m.pe.P.err).toBe(false);
  });
  it('pagehide guarda al momento lo que estaba en espera (notas incluidas)', async () => {
    vi.useFakeTimers();
    const cl = fakeCloud(), ls = memStorage(); const m = motor({storage: ls, claude: cl.claude}); m.pe.start(); await vi.runAllTimersAsync();
    m.A.setNote('m1', 'apunte rápido'); expect((doc(ls, LS_N) || {r: {}}).r['n:m1']).toBeUndefined();
    m.pe.flushAll(); await vi.advanceTimersByTimeAsync(1);
    expect(doc(ls, LS_N).r['n:m1'][0]).toBe('apunte rápido'); expect(cl.store.get('data/users/u1/notas-v2').r['n:m1'][0]).toBe('apunte rápido');
  });
  it('un cambio remoto llega a la vista y migra el documento v1 de la cuenta una vez', async () => {
    vi.useFakeTimers();
    const cl = fakeCloud(); cl.store.set('data/users/u1/ruta', {done: {m4a: true}, pace: 9});
    const onChange = vi.fn(); const m = motor({claude: cl.claude, onChange}); m.pe.start(); await vi.runAllTimersAsync();
    expect(m.g('done:m4a')).toBe(1); expect(m.g('mig:v1c')).toBe(1);
    cl.remoteSet('data/users/u1/progreso', v2({...Object.fromEntries(Object.entries(m.pe.P.R)), route: ['ingenieria', Date.now() + 99, 'otro']}));
    await vi.runAllTimersAsync(); expect(m.cu.ROUTE().id).toBe('ingenieria'); expect(onChange).toHaveBeenCalled();
  });
  it('compartir publica solo ruta, % y cursos; dejar de compartir borra el dato', async () => {
    vi.useFakeTimers();
    const cl = fakeCloud(); const m = motor({claude: cl.claude}); m.pe.start(); await vi.runAllTimersAsync();
    expect(m.A.setShare(true)).toBe(true); await vi.runAllTimersAsync();
    expect(cl.store.get('equipo/u1')).toEqual({schema: 2, route: 'completo', pct: 0, sup: 0, mods: 8});
    m.A.setShare(false); await vi.runAllTimersAsync(); expect(cl.store.has('equipo/u1')).toBe(false);
  });
  it('sin uid no se puede compartir', () => {const m = motor(); expect(m.A.setShare(true)).toBe(false); expect(m.g('share')).toBeUndefined()});
  it('una nueva instalación no marca mig:v5 hasta tener la copia de la nube', async () => {
    vi.useFakeTimers();
    const cl = fakeCloud(); cl.store.set('data/users/u1/progreso', v2({'done:m1a': 1, 'pass:m1': {d: '2026-01-01', via: 'dom', ok: 8, n: 10}}, 0, Date.now() - 1000));
    const m = motor({claude: cl.claude});
    expect(m.g('mig:v5')).toBeUndefined();
    m.pe.start(); await vi.runAllTimersAsync();
    expect(m.g('mig:v5')).toBe(1);
  });
});

describe('exportar, importar y borrar', () => {
  it('exporta e importa (fusión) sin perder nada', () => {
    const a = motor(); a.A.markItem('m1a', true); a.A.setNote('m1', 'n'); a.pe.flushAll();
    const json = a.pe.exportJSON(); const p = JSON.parse(json); expect(p).toMatchObject({app: 'Elevate Academy', schema: 2});
    const b = motor(); b.A.markItem('m2a', true);
    const r = b.A.importJSON(json); expect(r.ok).toBe(true); expect(b.g('done:m1a')).toBe(1); expect(b.g('done:m2a')).toBe(1); expect(b.gn('n:m1')).toBe('n');
    expect(b.A.importJSON(json).msg).toMatch(/nada nuevo/);
    expect(b.A.importJSON('{x').ok).toBe(false); expect(b.A.importJSON('[]').ok).toBe(false);
  });
  it('importa un archivo de la v1', () => {const b = motor(); expect(b.A.importJSON(JSON.stringify({done: {m1a: true}, pace: 4})).ok).toBe(true); expect(b.g('done:m1a')).toBe(1)});
  it('Borrar mi avance conserva ritmo, ruta, nombre y notas', () => {
    const ls = memStorage(); const m = motor({storage: ls});
    m.A.setPace(5); m.A.setRoute('datos'); m.A.setName('Ana'); m.A.markItem('m1a', true); m.A.setNote('m1', 'n'); m.pe.flushAll();
    m.A.resetProgress();
    expect(m.g('done:m1a')).toBeUndefined(); expect(m.cu.pace()).toBe(5); expect(m.cu.ROUTE().id).toBe('datos'); expect(m.g('name')).toBe('Ana'); expect(m.gn('n:m1')).toBe('n');
    expect(doc(ls).e).toBeGreaterThan(0);
  });
  it('Borrar todos mis datos vacía el navegador y la cuenta con una época', async () => {
    vi.useFakeTimers();
    const cl = fakeCloud(), ls = memStorage(); const m = motor({storage: ls, claude: cl.claude}); m.pe.start(); await vi.runAllTimersAsync();
    m.A.markItem('m1a', true); await vi.advanceTimersByTimeAsync(800);
    const p = m.A.resetAll(); await vi.runAllTimersAsync(); expect(await p).toBe(true);
    expect(ls.getItem(LS_P)).toBeNull(); const c = cl.store.get('data/users/u1/progreso'); expect(c.r).toEqual({}); expect(c.e).toBeGreaterThan(0);
    expect(m.g('done:m1a')).toBeUndefined();
  });
});
