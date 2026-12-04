#!/usr/bin/env node
/* Barrido de calidad sobre dist/ servido bajo una subruta: todas las rutas (incluido un elemento de cada tipo en el
   reproductor) a 360, 390, 820, 1024, 1280 y 1440 px, en claro y en oscuro, con alguien nuevo y alguien con avance
   (estado real de la v5 de tests/v5/fixtures). Cuenta errores de consola y desbordes horizontales; repite las vistas
   principales con texto al 200 % y con colores forzados. Guarda capturas en la carpeta indicada.
   node scripts/barrido.mjs [carpeta-capturas]   (con `node scripts/servir.mjs` en marcha) */
import {chromium} from 'playwright';
import fs from 'node:fs';
import * as D from '../src/data/programa.js';
import IDX from '../src/data/indice.js';
import EST from '../src/data/estructura.js';
import NB from '../src/data/cuadernos.js';
import {crearMotor} from '../src/lib/motor.js';

const BASE = process.env.BASE_URL || 'http://127.0.0.1:4174/publicado/elevate/';
const OUT = process.argv[2] || 'barrido'; fs.mkdirSync(OUT, {recursive: true});
const FX = JSON.parse(fs.readFileSync(new URL('../tests/v5/fixtures/estado-v5.json', import.meta.url), 'utf8'));
const mem = () => {const m = new Map(); return {getItem: k => m.get(k) ?? null, setItem: (k, v) => m.set(k, String(v)), removeItem: k => m.delete(k)}};
const mo = crearMotor({D, IDX, EST, NB, storage: mem(), session: mem(), claude: null});
const tipos = {};
for (let mi = 0; mi < 8; mi++) for (const e of mo.cu.structOf(mi).els) if (!tipos[e.type] || (mi === 2 && tipos[e.type].mi !== 2)) tipos[e.type] = {mi, h: mo.cu.elLink(mi, e).slice(1)};
const PLAYER = Object.values(tipos).map(x => x.h);
const RUTAS = ['inicio', 'inicio/semana', 'estado', 'plan', 'plan/rutas', 'plan/calendario', 'laboratorio', ...Object.keys(D.LABINFO).map(k => 'lab-' + k), 'glosario', 'biblioteca', 'expediente', 'expediente/s-datos', 'accesibilidad', 'ui', 'incluye', 'revisar', 'verificar', 'verificar/EA-0000-0000-0000-0000', 'admin', 'expediente/certificados',
  ...[1, 2, 3, 4, 5, 6, 7, 8].flatMap(i => ['modulo-' + i, `modulo-${i}/calificaciones`, `modulo-${i}/notas`, `modulo-${i}/recursos`]), ...PLAYER];
const PRINCIPALES = ['inicio', 'plan', 'incluye', 'modulo-3', 'modulo-3/calificaciones', 'modulo-3/recursos', 'expediente', 'estado', 'laboratorio', 'lab-attn', 'glosario', ...PLAYER];
const ANCHOS = [360, 390, 820, 1024, 1280, 1440];
const PERFILES = {nuevo: {}, avance: {'umachina-progreso-v2': FX.localStorage['umachina-progreso-v2'], 'umachina-notas-v2': FX.localStorage['umachina-notas-v2']}};

const browser = await chromium.launch();
const problemas = [];
const pasada = async ({w, theme, perfil, rutas, extra = '', forced = false, shots = false}) => {
  const ctx = await browser.newContext({viewport: {width: w, height: w < 500 ? 800 : 900}, colorScheme: theme, forcedColors: forced ? 'active' : 'none', timezoneId: 'Europe/Madrid', locale: 'es-ES'});
  await ctx.addInitScript(([items, css]) => {
    if (!sessionStorage.getItem('__sembrado')) {for (const [k, v] of Object.entries(items)) localStorage.setItem(k, JSON.stringify(v)); sessionStorage.setItem('__sembrado', '1')}
    if (css) addEventListener('DOMContentLoaded', () => {const s = document.createElement('style'); s.textContent = css; document.head.appendChild(s)});
  }, [PERFILES[perfil], extra]);
  const page = await ctx.newPage(); let errs = [];
  page.on('pageerror', e => errs.push(e.message)); page.on('console', m => {if (m.type() === 'error') errs.push(m.text())});
  for (const r of rutas) {
    errs = [];
    await page.goto(BASE + '#' + r);
    await page.waitForSelector('main#view[aria-busy=false]', {timeout: 20000}).catch(() => errs.push('no termina de cargar'));
    await page.waitForTimeout(250);
    const ov = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
    const tag = `${w}px ${theme} ${perfil}${extra ? ' texto200' : ''}${forced ? ' forced' : ''} #${r}`;
    if (ov > 1) problemas.push(`${tag}: desborda ${ov}px`);
    for (const e of errs) problemas.push(`${tag}: ${e}`);
    if (shots) {if (await page.locator('dialog[open]').count()) {await page.keyboard.press('Escape'); await page.waitForTimeout(150)} await page.screenshot({path: `${OUT}/${perfil}-${theme}-${w}${extra ? '-t200' : ''}${forced ? '-fc' : ''}-${r.replace(/\W+/g, '_')}.png`})}
  }
  await ctx.close();
};
let n = 0;
for (const w of ANCHOS) for (const theme of ['light', 'dark']) for (const perfil of ['nuevo', 'avance']) {
  await pasada({w, theme, perfil, rutas: RUTAS, shots: [360, 1280].includes(w) && perfil === 'avance'}); n += RUTAS.length;
}
for (const w of [390, 1280]) for (const perfil of ['nuevo', 'avance']) {
  await pasada({w, theme: 'light', perfil, rutas: PRINCIPALES, extra: 'html{font-size:200% !important}', shots: perfil === 'avance'}); n += PRINCIPALES.length;
  await pasada({w, theme: 'dark', perfil, rutas: PRINCIPALES, forced: true, shots: perfil === 'avance' && w === 1280}); n += PRINCIPALES.length;
}
await browser.close();
console.log(`${n} combinaciones de vista; reproductor: ${PLAYER.join(', ')}`);
console.log(problemas.length ? problemas.join('\n') : 'Sin errores de consola ni desbordes.');
process.exit(problemas.length ? 1 : 0);
