import {describe, it, expect, afterEach} from 'vitest';
import {weekKey, wkAdd, wkMonday, iso, addDays, setClock, WK, TODAY} from '../src/lib/fechas.js';
import {cmpReg, cleanReg, cleanDoc, absorb, mkStore, pack, sv, gv, pending, makeStamp, mergeImport} from '../src/lib/registros.js';
import {crearValidadores} from '../src/lib/validar.js';
import {largestRemainder, numVal} from './util-reexport.js';
import {D} from './helpers.js';

afterEach(() => setClock(null));

describe('semana ISO', () => {
  it('casos límite de fin y principio de año', () => {
    expect(weekKey(new Date(2026, 11, 3))).toBe('2026-W49');
    expect(weekKey(new Date(2026, 11, 31))).toBe('2026-W53');
    expect(weekKey(new Date(2027, 0, 1))).toBe('2026-W53');
    expect(weekKey(new Date(2027, 0, 4))).toBe('2027-W01');
    expect(weekKey(new Date(2024, 11, 30))).toBe('2025-W01');
    expect(weekKey(new Date(2021, 0, 3))).toBe('2020-W53');
  });
  it('lunes y suma de semanas, también a través del cambio de año', () => {
    expect(iso(wkMonday('2026-W49'))).toBe('2026-11-30');
    expect(iso(wkMonday('2027-W01'))).toBe('2027-01-04');
    expect(wkAdd('2026-W52', 1)).toBe('2026-W53');
    expect(wkAdd('2026-W53', 1)).toBe('2027-W01');
    expect(wkAdd('2027-W01', -1)).toBe('2026-W53');
    expect(wkAdd('2026-W49', -12)).toBe('2026-W37');
  });
  it('el reloj se puede fijar y no se congela', () => {
    setClock(() => new Date(2026, 11, 31, 12));
    expect(TODAY()).toBe('2026-12-31'); expect(WK()).toBe('2026-W53');
    setClock(() => new Date(2027, 0, 4, 9));
    expect(WK()).toBe('2027-W01');
    expect(addDays('2026-12-31', 1)).toBe('2027-01-01');
    expect(addDays('2026-03-28', 2)).toBe('2026-03-30'); /* cambio de hora */
  });
});

describe('registros y fusión campo a campo', () => {
  const {VP} = crearValidadores(D);
  const S = () => mkStore('k', VP, 'progreso');
  it('gana la marca más reciente; en empate, el dispositivo y luego el valor', () => {
    expect(cmpReg([1, 2, 'a'], [1, 1, 'z'])).toBeGreaterThan(0);
    expect(cmpReg([1, 2, 'b'], [1, 2, 'a'])).toBeGreaterThan(0);
    expect(cmpReg([2, 2, 'a'], [1, 2, 'a'])).toBeGreaterThan(0);
    expect(cmpReg([1, 2, 'a'], [1, 2, 'a'])).toBe(0);
  });
  it('la fusión es conmutativa: dos dispositivos convergen', () => {
    const a = S(), b = S();
    absorb(a, {e: 0, r: {pace: [5, 10, 'a'], route: ['datos', 20, 'a']}});
    absorb(b, {e: 0, r: {pace: [7, 15, 'b'], route: ['negocio', 5, 'b']}});
    const a2 = S(), b2 = S();
    absorb(a2, pack(a)); absorb(a2, pack(b)); absorb(b2, pack(b)); absorb(b2, pack(a));
    expect(a2.R).toEqual(b2.R); expect(gv(a2, 'pace')).toBe(7); expect(gv(a2, 'route')).toBe('datos');
  });
  it('los borrados (lápidas) viajan y ganan si son más recientes', () => {
    const a = S(); absorb(a, {e: 0, r: {'done:m1a': [1, 10, 'a']}});
    absorb(a, {e: 0, r: {'done:m1a': [null, 20, 'b']}});
    expect(gv(a, 'done:m1a')).toBeUndefined(); expect(a.R['done:m1a'][0]).toBeNull();
    absorb(a, {e: 0, r: {'done:m1a': [1, 15, 'c']}}); /* uno antiguo no resucita */
    expect(gv(a, 'done:m1a')).toBeUndefined();
  });
  it('la época descarta todo lo anterior (borrar en todos los dispositivos)', () => {
    const a = S(); absorb(a, {e: 0, r: {'done:m1a': [1, 10, 'a'], pace: [5, 30, 'a']}});
    expect(absorb(a, {e: 20, r: {}})).toBe(true);
    expect(a.E).toBe(20); expect(gv(a, 'done:m1a')).toBeUndefined(); expect(gv(a, 'pace')).toBe(5);
    absorb(a, {e: 0, r: {'done:m1a': [1, 12, 'b']}}); expect(gv(a, 'done:m1a')).toBeUndefined();
  });
  it('los validadores descartan claves y valores inválidos', () => {
    const d = cleanDoc(S(), {schema: 2, e: -3, r: {'done:m1a': [1, 5, 'x'], 'done:nope': [1, 5, 'x'], pace: [99, 5, 'x'], 'wk:2026-W49:h': [3.3, 5, 'x'], route: ['xx', 5, 'x'], 'labc:m6:temp': [1, 5, 'x'], 'labc:m6:nada': [1, 5, 'x'], 'lastc:m3': ['m3-s1/quiz', 5, 'x'], 'cel:curso:m1': [123, 5, 'x'], basura: [1, 5, 'x'], 'mig:v6': [1, 0, 'x']}});
    expect(d.e).toBe(0);
    expect(Object.keys(d.r).sort()).toEqual(['cel:curso:m1', 'done:m1a', 'labc:m6:temp', 'lastc:m3', 'wk:2026-W49:h']);
    expect(d.r['wk:2026-W49:h'][0]).toBe(3.5);
    expect(cleanDoc(S(), {schema: 1, r: {}})).toBeNull();
    expect(cleanReg(VP, 'done:m1a', [null, 5, 'x'])).toEqual([null, 5, 'x']);
  });
  it('sv no escribe si no cambia y pending cuenta lo que falta por subir', () => {
    const a = S(), st = makeStamp(() => 100);
    expect(sv(a, 'pace', 5, st(), 'd')).toBe(true); expect(sv(a, 'pace', 5, st(), 'd')).toBe(false); expect(sv(a, 'route', undefined, st(), 'd')).toBe(false);
    expect(st()).toBeGreaterThan(101);
    expect(pending(a)).toBe(1); a.CL = {e: 0, r: {...a.R}}; expect(pending(a)).toBe(0); a.E = 5; expect(pending(a)).toBe(1);
  });
  it('importar restaura lo anterior a un borrado local sin pisar lo más reciente', () => {
    const a = S(); a.E = 100; absorb(a, {e: 0, r: {pace: [8, 150, 'a']}});
    let t = 200; const st = () => ++t;
    const n = mergeImport(a, {e: 0, r: {'done:m1a': [1, 50, 'x'], pace: [3, 60, 'x'], 'done:m1b': [null, 50, 'x']}}, st, 'd');
    expect(n).toBe(1); expect(gv(a, 'done:m1a')).toBe(1); expect(a.R['done:m1a'][1]).toBeGreaterThan(200); expect(gv(a, 'pace')).toBe(8);
  });
});

describe('utilidades numéricas', () => {
  it('los pesos enteros suman 100', () => {
    for (const vals of [[13.33, 13.33, 13.33, 35, 25], [8, 8, 8, 8, 8, 35, 25], [1, 1, 1], [50]]) expect(largestRemainder(vals).reduce((a, b) => a + b, 0)).toBe(100);
    expect(largestRemainder([0, 0])).toEqual([0, 0]);
  });
  it('lee números de las opciones', () => {
    expect(numVal('1.000')).toBe(1000); expect(numVal('0,5')).toBe(.5); expect(numVal('−3 %')).toBe(-3); expect(numVal('<b>x</b>')).toBeNull();
  });
});
