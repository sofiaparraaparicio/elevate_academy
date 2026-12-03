import {describe, it, expect, afterEach} from 'vitest';
import {motor, memStorage, D} from './helpers.js';
import {setClock} from '../src/lib/fechas.js';
import {zipBytes, crc32, notesMd, notebook, txt, progressHTML} from '../src/lib/descargas.js';

afterEach(() => setClock(null));
let t0 = Date.UTC(2026, 11, 3, 10);
const fixedNow = () => t0;

describe('cuestionarios', () => {
  it('sin los apuntes cargados no hay preguntas completas; al cargarlos, sí', async () => {
    const m = motor(); expect(m.qz.qById('m3:q0')).toBeNull(); await m.loadApunte('m3'); expect(m.qz.qById('m3:q0')).toMatchObject({q: expect.any(String)});
  });
  it('práctica de una lectura: 2 preguntas del tema; al terminar, tema comprobado y paso de la semana', async () => {
    const m = motor(); await m.loadApunte('m3'); const T = m.cu.temasOf('m3')[1];
    const S = m.qz.chkSession('m3', T); expect(S.qids.length).toBe(2); expect(S.qids.every(q => m.cu.poolOf('m3').find(x => x.qid === q).t === T.k)).toBe(true);
    const r1 = m.A.answer(`chk:m3:${T.tk}`, S.qids[0], m.qz.qById(S.qids[0]).a); expect(r1.right).toBe(true);
    expect(m.A.answer(`chk:m3:${T.tk}`, S.qids[0], 0)).toBeNull(); /* no se responde dos veces */
    const q2 = m.qz.qById(S.qids[1]); const r2 = m.A.answer(`chk:m3:${T.tk}`, S.qids[1], (q2.a + 1) % q2.o.length);
    expect(r2.all).toBe(true); expect(r2.text).toMatch(/La correcta es/);
    expect(m.cu.temaState('m3', T)).toMatchObject({ok: 1, n: 2, read: 0}); expect(m.cu.lecDone('m3', T)).toBe(true);
    expect(m.g('wrong:' + S.qids[1])).toBeTruthy(); expect(m.qz.wrongOf('m3').map(x => x.qid)).toEqual([S.qids[1]]);
  });
  it('cuestionario de módulo: 5 preguntas de sus temas, aviso si faltan respuestas, bloqueo de 8 h y preguntas distintas', async () => {
    const m = motor({nowMs: () => t0}); await m.loadApunte('m4');
    const md = m.cu.structOf(3).mods[0]; expect(m.A.mqStart(3, md.id)).toBe(true);
    const cur = m.g(`mqc:m4:${md.id}`); expect(cur.q).toHaveLength(Math.min(5, md.pool.length)); expect(cur.q.every(q => md.pool.some(x => x.qid === q))).toBe(true);
    m.A.setMqDraft('m4', md.id, cur.q[0], 0);
    expect(m.A.mqSend(3, md.id)).toBe('warn'); expect(m.A.mqSend(3, md.id)).toBe('fail');
    const s0 = m.cu.mqStatus(3, md.id); expect(s0.lock).toBe(t0 + 8 * 36e5); expect(m.A.mqStart(3, md.id)).toBe(false);
    t0 += 8 * 36e5 + 1; expect(m.A.mqStart(3, md.id)).toBe(true);
    const cur2 = m.g(`mqc:m4:${md.id}`); if (md.pool.length >= 10) expect(cur2.q.some(q => cur.q.includes(q))).toBe(false);
  });
  it('examen final: 10 preguntas repartidas por temas, 8 para aprobar; «Ya lo domino» pide 9 y acredita los recursos', async () => {
    const m = motor({nowMs: () => t0}); await m.loadApunte('m5');
    expect(m.A.startTest('m5', 'domino')).toBe(true); const cur = m.g('cur:m5'); expect(cur.q).toHaveLength(10);
    const temas = new Set(cur.q.map(q => m.cu.poolOf('m5').find(x => x.qid === q).t)); expect(temas.size).toBeGreaterThan(3);
    cur.q.forEach((q, i) => m.A.setDraft('m5', q, i < 8 ? m.qz.qById(q).a : -1));
    expect(m.A.submitTest('m5')).toBe('fail'); /* 8 de 10 no basta en «Ya lo domino» */
    expect(m.cu.lockUntil('m5')).toBe(t0 + 864e5);
    t0 += 864e5 + 1; m.A.startTest('m5', 'domino'); m.g('cur:m5').q.forEach(q => m.A.setDraft('m5', q, m.qz.qById(q).a));
    expect(m.A.submitTest('m5')).toBe('pass'); expect(m.g('pass:m5')).toMatchObject({via: 'domino', ok: 10, n: 10});
    const it = D.M[4].items.find(i => i.core && i.t !== 'project'); expect(m.g('known:' + it.id)).toBe('dom');
    expect(m.cu.mqStatus(4, m.cu.structOf(4).mods[0].id)).toMatchObject({pass: true, viaEx: true});
  });
  it('práctica libre y repaso de fallos', async () => {
    const m = motor(); await m.loadApunte('m2');
    const S = m.A.pracStart('m2'); expect(S.qids).toHaveLength(8);
    S.qids.forEach(q => {const x = m.qz.qById(q); m.A.answer('prac:m2', q, (x.a + 1) % x.o.length)});
    const F = m.A.pracStart('m2', true); expect(F.fallos).toBe(true); expect(F.qids.every(q => m.g('wrong:' + q))).toBe(true);
  });
  it('qué repasar tras un intento: temas de las falladas, sin repetir', async () => {
    const m = motor(); await m.loadApunte('m3'); const pool = m.cu.poolOf('m3').slice(0, 4);
    const r = m.qz.repasar(pool.map(x => x.qid), pool.map(x => -1)); expect(r.fails).toHaveLength(4); expect(r.temas.length).toBe(new Set(pool.map(x => x.t)).size);
  });
});

describe('descargas', () => {
  it('ZIP válido: firmas, CRC-32 y nombre UTF-8', () => {
    expect(crc32(new TextEncoder().encode('123456789'))).toBe(0xCBF43926);
    const b = zipBytes([{name: 'cuaderno-ñ.ipynb', text: '{"a":1}'}]), dv = new DataView(b.buffer);
    expect(dv.getUint32(0, true)).toBe(0x04034b50); expect(dv.getUint32(b.length - 22, true)).toBe(0x06054b50);
    expect(dv.getUint16(b.length - 22 + 10, true)).toBe(1); expect(dv.getUint32(14, true)).toBe(crc32(new TextEncoder().encode('{"a":1}')));
  });
  it('apuntes en Markdown y cuaderno con el código Python', async () => {
    const m = motor(); const a = await m.loadApunte('m3');
    const md = notesMd(2, D.M[2], a, D.LABINFO); expect(md).toMatch(/^# Curso 3\./); expect(md).toMatch(/## 3\.1 /); expect(md).not.toMatch(/<span/);
    const nb = JSON.parse(notebook(2, D.M[2], a)); expect(nb.nbformat).toBe(4); expect(nb.cells.some(c => c.cell_type === 'code' && c.source.join('').includes('import'))).toBe(true);
    expect(txt('<span class="frac"><span class="frac-n">a</span><span class="sr"> / </span><span class="frac-d">b</span></span>')).toBe('(a) / (b)');
  });
  it('documento de progreso escapa el nombre', () => {
    const h = progressHTML({fecha: '3 de diciembre de 2026', nombre: '<script>', ruta: 'Programa completo', tt: {pct: 1, sup: 0, nmods: 8, cur: 1.5, H: 878}, semanas: 1, filas: []});
    expect(h).toContain('&lt;script&gt;'); expect(h).toContain('1,5 h');
  });
});
