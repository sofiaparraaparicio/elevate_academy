/* Genera un estado guardado REAL de la v5: abre /home/user/universitas-machina (sin tocarla) con Chromium, estudia como lo
   haría una persona (recursos, partes, lecturas, práctica, cuestionario de módulo, examen final, laboratorio, semana, notas,
   nombre, ruta, ritmo) con la cuenta simulada, y guarda localStorage y los documentos de la nube en estado-v5.json.
   node tests/v5/fixtures/generar-estado-v5.mjs */
import {chromium} from 'playwright';
import {createServer} from 'node:http';
import {readFile, writeFile} from 'node:fs/promises';
import {join, extname} from 'node:path';
import {makeCloud} from '../helpers.js';

const V5 = '/home/user/universitas-machina';
const MIME = {'.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.woff2': 'font/woff2', '.svg': 'image/svg+xml', '.png': 'image/png'};
const srv = createServer(async (q, r) => {const p = decodeURIComponent(new URL(q.url, 'http://x').pathname); try {const b = await readFile(join(V5, p === '/' ? 'index.html' : p)); r.writeHead(200, {'content-type': MIME[extname(p)] || 'application/octet-stream'}); r.end(b)} catch (e) {r.writeHead(404); r.end()}});
await new Promise(r => srv.listen(0, '127.0.0.1', r));
const BASE = `http://127.0.0.1:${srv.address().port}/`;
const cloud = makeCloud();
const b = await chromium.launch(), ctx = await b.newContext({baseURL: BASE, timezoneId: 'Europe/Madrid', locale: 'es-ES'});
await cloud.attach(ctx);
const p = await ctx.newPage();
const go = async h => {await p.goto('index.html#' + h); await p.waitForTimeout(500)};
const ans = (qid) => p.evaluate(q => {const [m, r] = q.split(':'); const A = APUNTES[m]; return (r[0] === 'q' ? A.quiz : r[0] === 'b' ? A.banco : A.diag)[+r.slice(1)].a}, qid);
await go('plan'); await p.locator('[data-route="datos"]').click(); await p.waitForTimeout(200);
await p.locator('#pace2').fill('8'); await p.waitForTimeout(600);
await go('modulo-1/recursos'); await p.locator('label[for="c-m1a"]').click(); await p.locator('label[for="c-m1h"]').click();
await p.locator('#tp-recursos [data-known]').nth(3).click();
await go('modulo-1/m1-s1/tema-m1-que-es'); await p.locator('[data-mark]').click();
await go('modulo-1/m1-s1/prac-m1-que-es');
for (let i = 0; i < 2; i++) {const f = p.locator('.tchk fieldset.qz').nth(i); const qid = await f.locator('.qopt').first().getAttribute('data-qid'); await f.locator(`.qopt[data-o="${await ans(qid)}"]`).click()}
await go('modulo-1/m1-s1/quiz'); await p.locator('[data-mqstart]').click(); await p.waitForTimeout(200);
const c = await p.evaluate(() => JSON.parse(localStorage.getItem('umachina-progreso-v2')).r['mqc:m1:m1-s1'][0]);
const d = {}; for (const q of c.q) d[q] = await ans(q);
await p.evaluate(d => sessionStorage.setItem('umachina-borrador-m1-m1-s1', JSON.stringify(d)), d); await p.reload(); await p.waitForTimeout(400);
await p.locator('[data-mqsend]').click(); await p.waitForTimeout(300);
await go('modulo-2/s-dominio'); await p.locator('[data-start="m2|dom"]').click(); await p.waitForTimeout(200);
const e = await p.evaluate(() => JSON.parse(localStorage.getItem('umachina-progreso-v2')).r['cur:m2'][0]);
const d2 = {}; for (const q of e.q) d2[q] = await ans(q);
await p.evaluate(d => sessionStorage.setItem('umachina-borrador-m2', JSON.stringify(d)), d2); await p.reload(); await p.waitForTimeout(400);
await p.locator('[data-submit="m2"]').click(); await p.waitForTimeout(300);
await go('modulo-5/m5-s1/lab-playground'); await p.locator('.lab').first().click({position: {x: 20, y: 20}});
await go('modulo-4/recursos'); const part = p.locator('input[data-part]').first(); if (await part.count()) await part.check();
await go('modulo-3/notas'); await p.locator('#notas').fill('Mis notas de matemáticas: repasar la regla de la cadena.'); await p.waitForTimeout(700);
await go('inicio'); await p.locator('#wkBox [data-lv="completo"]').click(); await p.locator('#wkGoal').fill('Terminar el módulo 1'); await p.locator('#wkH').fill('3.5'); await p.waitForTimeout(800);
await go('expediente'); await p.locator('#exName').fill('Ana'); await p.waitForTimeout(800); await p.locator('#share').check(); await p.waitForTimeout(1500);
const ls = await p.evaluate(() => ({p: localStorage.getItem('umachina-progreso-v2'), n: localStorage.getItem('umachina-notas-v2')}));
const vista = await p.evaluate(() => ({pct: document.getElementById('pct') ? document.getElementById('pct').textContent : null}));
await go('modulo-1'); const curso1 = await p.locator('#mhS').innerText();
await b.close(); srv.close();
const out = {generado: new Date().toISOString(), uid: 'u1', localStorage: {'umachina-progreso-v2': JSON.parse(ls.p), 'umachina-notas-v2': JSON.parse(ls.n)},
  nube: Object.fromEntries([...cloud.store.entries()]), v5: {curso1, ...vista}};
await writeFile(new URL('./estado-v5.json', import.meta.url), JSON.stringify(out, null, 1));
console.log('claves de progreso:', Object.keys(out.localStorage['umachina-progreso-v2'].r).length, '· nube:', Object.keys(out.nube).join(', '));
