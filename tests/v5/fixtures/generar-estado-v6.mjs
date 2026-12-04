/* Genera un estado guardado REAL de la v6 (la web publicada antes de la v7, commit 78bfb05): extrae de git su lógica y sus
   datos (src/lib, src/data) a una carpeta temporal y estudia con ellos como lo haría una persona (ruta, ritmo, recursos,
   «Ya lo domino», lecturas, práctica, cuestionario de módulo, examen final, rúbricas con enlace, laboratorio, semana,
   notas, nombre y «Reajustar mis fechas»), con las mismas acciones (A) que usan las vistas. Guarda localStorage en
   estado-v6.json. La prueba 06-estado-real-v6.spec.js lo abre en la v7.
   node tests/v5/fixtures/generar-estado-v6.mjs [commit] */
import {execSync} from 'node:child_process';
import {mkdtempSync, writeFileSync, rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join, dirname} from 'node:path';
import {fileURLToPath} from 'node:url';

const AQUI = dirname(fileURLToPath(import.meta.url)), RAIZ = join(AQUI, '../../..');
const COMMIT = process.argv[2] || '78bfb05';
const dir = mkdtempSync(join(tmpdir(), 'elevate-v6-'));
execSync(`git archive ${COMMIT} src/lib src/data | tar -x -C ${dir}`, {cwd: RAIZ});
const imp = f => import(join(dir, f));
const D = await imp('src/data/programa.js'), IDX = (await imp('src/data/indice.js')).default, EST = (await imp('src/data/estructura.js')).default;
const {crearMotor} = await imp('src/lib/motor.js');
const {setClock} = await imp('src/lib/fechas.js');

const mem = () => {const m = new Map(); return {getItem: k => m.has(k) ? m.get(k) : null, setItem: (k, v) => m.set(k, String(v)), removeItem: k => m.delete(k), get length() {return m.size}, map: m}};
const ls = mem();
let t = new Date('2026-11-02T10:00:00+01:00').getTime();
const avanza = (h = 1) => {t += h * 36e5};
setClock(() => new Date(t));
let s = 7; const rnd = () => {s = (s * 16807) % 2147483647; return s / 2147483647};
const m = crearMotor({D, IDX, EST, storage: ls, session: mem(), claude: null, nowMs: () => t, rnd, loadApunte: mid => import(join(dir, `src/data/apuntes/${mid}.js`)), timers: {setTimeout: (f) => {f(); return 0}, clearTimeout: () => {}}});
const A = m.A, cu = m.cu, qz = m.qz;
const correcta = qid => qz.qById(qid).a;
for (const mid of ['m1', 'm2', 'm5', 'm7', 'm8']) await m.loadApunte(mid);

A.setRoute('datos'); A.setPace(8);
A.setLevel('completo'); A.setWeekHours(6); A.setGoal('Terminar el módulo 1 del curso 1');
A.markItem('m1h', true); avanza(); A.markItem('m1c', true); A.toggleKnown('m1i');
const st1 = cu.structOf(0), lec = st1.els.find(e => e.type === 'lectura');
A.visit(0, lec); A.markElement(0, lec, true); avanza();
const T0 = lec.T, chk = qz.chkSession('m1', T0); for (const q of chk.qids) A.answer(`chk:m1:${T0.tk}`, q, correcta(q));
avanza(2);
A.mqStart(0, 'm1-s1'); for (const q of m.g('mqc:m1:m1-s1').q) A.setMqDraft('m1', 'm1-s1', q, correcta(q)); A.mqSend(0, 'm1-s1');
avanza(24);
A.startTest('m2', 'dom'); for (const q of m.g('cur:m2').q) A.setDraft('m2', q, correcta(q)); A.submitTest('m2');
avanza(3);
[2, 1, 1, 2, 1].forEach((v, j) => A.setRubric('m5', j, v)); A.setRubricUrl('m5', 'https://github.com/lucia/clasificador');
[1, 2, 1, 1, 1].forEach((v, j) => A.setRubric('m7', j, v));
[1, 0, 1].forEach((v, j) => A.setRubric('m6', j, v));
A.touchLab('playground', 4);
A.setNote('m3', 'Mis notas del curso 3: repasar la regla de la cadena.');
A.setName('Lucía Prueba');
const e8 = cu.structOf(7).els[0]; A.visit(7, e8); avanza(24 * 20); A.readjust(7);
avanza(); A.visit(3, cu.structOf(3).els[2]);
m.commit(); m.pe.flushAll && m.pe.flushAll();

const out = {generado: new Date().toISOString(), commit: COMMIT, localStorage: Object.fromEntries([...ls.map].filter(([k]) => /^umachina-(progreso|notas)-v2$/.test(k)).map(([k, v]) => [k, JSON.parse(v)]))};
writeFileSync(join(AQUI, 'estado-v6.json'), JSON.stringify(out, null, 1));
rmSync(dir, {recursive: true, force: true});
const r = out.localStorage['umachina-progreso-v2'].r;
console.log(`estado-v6.json: ${Object.keys(r).length} registros; cdl:m8 = ${JSON.stringify(r['cdl:m8'] && r['cdl:m8'][0])}`);
