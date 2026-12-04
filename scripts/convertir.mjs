#!/usr/bin/env node
/* Conversión reproducible de los datos de la v5 (universitas-machina/js) a módulos ES de la v6.
 *
 *   node scripts/convertir.mjs [carpeta-js-de-la-v5]
 *
 * Por defecto lee /home/user/universitas-machina/js. No modifica el origen.
 * Escribe:
 *   src/data/programa.js     M, ROUTES, LABINFO, WEEK, METHODS, AVISOS (núcleo: se carga al arrancar)
 *   src/data/estructura.js   ESTRUCTURA (núcleo)
 *   src/data/indice.js       índice ligero de los apuntes (temas, minutos, laboratorios, preguntas por tema,
 *                            rúbricas): basta para calcular estructura, progreso y notas sin cargar los apuntes
 *   src/data/estado.js       textos de «Estado de la IA» (ERAS, MIL, STACK, TRENDS, ROLES, MYTHS, FACTS, IDEAS)
 *   src/data/biblioteca.js   BIBLIO
 *   src/data/glosario.js     glosario unificado de los 8 cursos (sin duplicados, ordenado)
 *   src/data/apuntes/mN.js   APUNTES.mN (un fragmento por curso, con import() dinámico)
 *   src/vendor/figs.js, illus.js, labs1.js, labs2.js   módulos que envuelven el código imperativo de la v5
 *   scripts/minutos.json     informe de la regla de minutos (antes y después, por tema)
 *
 * Cambios de contenido (los únicos):
 *  1. REGLA DE MINUTOS DE LECTURA (fase 1 del informe): el campo `min` de cada tema se recalcula así
 *       min = max(10, redondeo hacia arriba a múltiplo de 5 de ( ceil(palabras / 180) + práctica ))
 *     palabras: texto visible de todos los bloques salvo código y laboratorios (en las figuras, solo el pie).
 *     práctica: 5 min por ejercicio (bloque «ex» y ejercicios del banco con t = ese tema),
 *               3 min por ejemplo resuelto («ej»), 2 min por fórmula («f»), 1 min por figura («fig»),
 *               3 min por bloque de código + 1 min por cada 10 líneas (escribirlo y ejecutarlo).
 *     Los laboratorios (15 min) y los cuestionarios de práctica (5 min) son elementos aparte y no se suman aquí.
 *  2. FRACCIONES: el ayudante fr() de m3 y m4 escribía estilos en línea y la raya no cubría un numerador más ancho.
 *     Ahora emite <span class="frac"><span class="frac-n">a</span><span class="sr"> / </span><span class="frac-d">b</span></span>,
 *     que se dibuja con CSS (src/styles/content.css). Las líneas de fórmula sin corte usan class="f-line".
 */
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import {fileURLToPath} from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SRC = path.resolve(process.argv[2] || '/home/user/universitas-machina/js');
const OUT = path.join(ROOT, 'src/data');
const VEN = path.join(ROOT, 'src/vendor');
const read = f => fs.readFileSync(path.join(SRC, f), 'utf8');
const write = (f, s) => {fs.mkdirSync(path.dirname(f), {recursive: true}); fs.writeFileSync(f, s); console.log('  ' + path.relative(ROOT, f), (s.length / 1024).toFixed(1) + ' KB')};
const HEAD = '/* Generado por scripts/convertir.mjs a partir de la v5. No lo edites a mano: edita el origen y vuelve a convertir. */\n';
const lit = v => JSON.stringify(v);

/* ---------- 1. evaluar los datos en un contexto aislado ---------- */
const FR_NEW = "const fr = (a, b) => `<span class=\"frac\"><span class=\"frac-n\">${a}</span><span class=\"sr\"> / </span><span class=\"frac-d\">${b}</span></span>`;";
const fixApunte = src => src
  .replace(/^const fr = \(a, b\) => `[^\n]*`;$/m, FR_NEW)
  .replace(/<span style="white-space:nowrap">/g, '<span class="f-line">');
const ctx = {console};
ctx.window = ctx;
vm.createContext(ctx);
vm.runInContext(read('data.js'), ctx, {filename: 'data.js'});
for (let i = 1; i <= 8; i++) {
  const f = `apuntes/m${i}.js`;
  if (fs.existsSync(path.join(SRC, f))) vm.runInContext(fixApunte(read(f)), ctx, {filename: f});
}
vm.runInContext(read('estructura.js'), ctx, {filename: 'estructura.js'});
const W = JSON.parse(JSON.stringify({M: ctx.M, ROUTES: ctx.ROUTES, LABINFO: ctx.LABINFO, WEEK: ctx.WEEK, METHODS: ctx.METHODS, AVISOS: ctx.AVISOS,
  ERAS: ctx.ERAS, MIL: ctx.MIL, STACK: ctx.STACK, TRENDS: ctx.TRENDS, ROLES: ctx.ROLES, MYTHS: ctx.MYTHS, FACTS: ctx.FACTS, IDEAS: ctx.IDEAS,
  BIBLIO: ctx.BIBLIO, ESTRUCTURA: ctx.ESTRUCTURA, APUNTES: ctx.APUNTES}));
for (const s of JSON.stringify(W.APUNTES).match(/style=\\"[^"\\]*\\"/g) || []) console.warn('  aviso: estilo en línea que queda en los apuntes:', s);

/* ---------- 2. regla de minutos ---------- */
const plain = h => String(h).replace(/<[^>]*>/g, ' ').replace(/&[a-z]+;|&#\d+;/g, ' ');
const words = s => plain(s).split(/\s+/).filter(w => /[\p{L}\p{N}]/u.test(w)).length;
export const minutosTema = (t, k, ejercicios = []) => {
  let w = 0, p = 0;
  const walk = x => {if (typeof x === 'string') w += words(x); else if (Array.isArray(x)) x.forEach(walk)};
  for (const b of Array.isArray(t.b) ? t.b : []) {
    const ty = b[0];
    if (ty === 'code') {p += 3 + Math.floor(String(b[2]).split('\n').length / 10); continue}
    if (ty === 'lab') continue;
    walk(ty === 'fig' ? b[2] : b.slice(1));
    if (ty === 'ex') p += 5; else if (ty === 'ej') p += 3; else if (ty === 'f') p += 2; else if (ty === 'fig') p += 1;
  }
  p += 5 * ejercicios.filter(e => e && !Array.isArray(e) && e.t === k).length;
  return {palabras: w, practica: p, min: Math.max(10, Math.ceil((Math.ceil(w / 180) + p) / 5) * 5)};
};
const informe = {regla: 'min = max(10, múltiplo de 5 hacia arriba de ceil(palabras/180) + práctica)', cursos: {}};
for (const [mid, a] of Object.entries(W.APUNTES)) {
  const rows = [];
  (a.temas || []).forEach((t, k) => {const r = minutosTema(t, k, a.ejercicios || []); rows.push({id: t.id, antes: t.min, despues: r.min, palabras: r.palabras, practica: r.practica}); t.min = r.min});
  informe.cursos[mid] = {antes: rows.reduce((s, r) => s + (+r.antes || 0), 0), despues: rows.reduce((s, r) => s + r.despues, 0), temas: rows};
}

/* ---------- 3. índice ligero ---------- */
const validQ = q => q && typeof q.q === 'string' && Array.isArray(q.o) && q.o.length >= 2 && Number.isInteger(q.a) && q.a >= 0 && q.a < q.o.length;
const indice = {};
/* rúbrica del índice: criterios con su peso; la variante sin código (rubrica.negocio), si la hay, aparte */
const rub0 = r => ({proyecto: r.proyecto || '', criterios: (r.criterios || []).filter(c => c && typeof c.c === 'string' && Array.isArray(c.niveles)).map(c => ({c: c.c, peso: +c.peso || 0}))});
const rub = r => {const o = rub0(r); if (r.negocio && typeof r.negocio === 'object') o.negocio = rub0(r.negocio); return o};
for (const [mid, a] of Object.entries(W.APUNTES)) {
  const pool = [];
  /* [qid, tema, uso ('p' práctica, 'c' calificado, '' sin marcar), marcas ('n' numérica, 'c' código, 'b' válida para negocio)] */
  const entrada = (qid, q) => {const f = (q.num ? 'n' : '') + (q.codigo ? 'c' : '') + (q.negocio ? 'b' : ''); const u = q.uso === 'practica' ? 'p' : q.uso === 'calificado' ? 'c' : ''; const e = [qid, Number.isInteger(q.t) ? q.t : -1]; if (u || f) e.push(u); if (f) e.push(f); return e};
  (a.quiz || []).forEach((q, i) => {if (validQ(q)) pool.push(entrada(`${mid}:q${i}`, q))});
  (a.banco || []).forEach((q, i) => {if (validQ(q)) pool.push(entrada(`${mid}:b${i}`, q))});
  const diag = Array.isArray(a.diag) ? a.diag.map((q, i) => validQ(q) ? `${mid}:d${i}` : null).filter(Boolean) : null;
  const r = a.rubrica && typeof a.rubrica === 'object' ? a.rubrica : null;
  indice[mid] = {
    temas: (a.temas || []).map(t => {
      const o = {t: t.t, min: t.min, labs: (t.b || []).filter(b => b[0] === 'lab').map(b => b[1])};
      if (typeof t.id === 'string') o.id = t.id;
      if (t.nuevo) o.nuevo = true;
      return o;
    }),
    pool,
    diag,
    quizA: (a.quiz || []).map(q => q && Number.isInteger(q.a) ? q.a : null), /* respuestas de la forma A: solo para migrar el avance v1 */
    rubrica: r ? rub(r) : null,
    nEjercicios: (a.ejercicios || []).length,
    tieneResumen: Array.isArray(a.resumen) && a.resumen.length > 0
  };
}

/* ---------- 4. glosario unificado ---------- */
const norm = s => String(s).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
const G = [];
W.M.forEach((m, i) => {const a = W.APUNTES[m.id]; if (a) (a.glosario || []).forEach(([t, d]) => G.push([t, d, i]))});
const seen = new Set();
const GLOS = G.filter(x => {const k = norm(x[0]); if (seen.has(k)) return false; seen.add(k); return true}).sort((a, b) => a[0].localeCompare(b[0], 'es', {sensitivity: 'base'}));

/* ---------- 5. escribir los datos ---------- */
console.log('Datos:');
/* El JS inicial no lleva los textos largos (≤ 100 KB gzip): las notas y enlaces de cada recurso y los textos y cifras de
   referencia de las rutas van en textos.js, que store.svelte.js carga bajo demanda (cargarTextos) y funde en M y ROUTES. */
const NUCLEO_RUTA = ['id', 'name', 'who', 'items', 'temas', 'proyectos', 'variante', 'cuadernos', 'cuadernosOpcionales'];
const notas = {}, rutasTx = {};
const Mn = W.M.map(m => ({...m, items: m.items.map(it => {const {note, links, ...r} = it; if (note || links) notas[it.id] = {...(note ? {note} : {}), ...(links ? {links} : {})}; return r})}));
const Rn = W.ROUTES.map(r => {
  const o = {}, tx = {};
  for (const [k, v] of Object.entries(r)) (NUCLEO_RUTA.includes(k) ? o : tx)[k] = v;
  if (r.soloGratis) {o.soloGratis = {sustituye: r.soloGratis.sustituye || {}}; const {sustituye, ...resto} = r.soloGratis; tx.soloGratis = resto}
  rutasTx[r.id] = tx; return o;
});
write(path.join(OUT, 'programa.js'), HEAD + `/* Núcleo del programa: cursos y recursos (M, sin notas), rutas (lo que decide su alcance), laboratorios, semana tipo, técnicas y avisos.\n   Las notas de los recursos y los textos de las rutas están en textos.js (bajo demanda). */\n` +
  Object.entries({M: Mn, ROUTES: Rn, LABINFO: W.LABINFO, WEEK: W.WEEK, METHODS: W.METHODS, AVISOS: W.AVISOS}).map(([k, v]) => `export const ${k} = ${lit(v)};`).join('\n') + '\n');
write(path.join(OUT, 'textos.js'), HEAD + `/* Textos largos (bajo demanda): NOTAS[idRecurso] = {note, links}; RUTAS[idRuta] = promesa, habilidades, nota, coste, costeEuros,\n   cifras de referencia (horasPropias…, porCurso) y soloGratis.{horasExternasGratis, horasTotal, nota}. */\n` +
  `export const NOTAS = ${lit(notas)};\nexport const RUTAS = ${lit(rutasTx)};\n`);
write(path.join(OUT, 'estructura.js'), HEAD + `export default ${lit(W.ESTRUCTURA)};\n`);
write(path.join(OUT, 'indice.js'), HEAD + `/* Índice de los apuntes: lo justo para estructura, progreso y notas.\n   pool: [qid, índice del tema, uso (p|c), marcas (n numérica, c código, b negocio)]; diag: qids del test de diagnóstico; min: minutos con la regla de scripts/convertir.mjs. */\nexport default ${lit(indice)};\n`);
write(path.join(OUT, 'estado.js'), HEAD + ['ERAS', 'MIL', 'STACK', 'TRENDS', 'ROLES', 'MYTHS', 'FACTS', 'IDEAS'].map(k => `export const ${k} = ${lit(W[k])};`).join('\n') + '\n');
write(path.join(OUT, 'biblioteca.js'), HEAD + `export default ${lit(W.BIBLIO)};\n`);
write(path.join(OUT, 'glosario.js'), HEAD + `/* [término, definición (HTML), índice del curso] */\nexport default ${lit(GLOS)};\n`);
for (const [mid, a] of Object.entries(W.APUNTES)) write(path.join(OUT, 'apuntes', mid + '.js'), HEAD + `export default ${lit(a)};\n`);
fs.writeFileSync(path.join(ROOT, 'scripts/minutos.json'), JSON.stringify(informe, null, 1));

/* ---------- 6. envolver figs, illus y laboratorios ---------- */
console.log('Código imperativo:');
const VHEAD = HEAD + '/* eslint-disable */\n';
let figs = read('figs.js');
const cut = figs.indexOf('/* Cabecera (index.html)');
if (cut > 0) figs = figs.slice(0, cut); /* la cabecera es ahora un componente de Svelte */
write(path.join(VEN, 'figs.js'), VHEAD + figs +
  '\nexport const renderBlocks = window.renderBlocks, FIGS = window.FIGS, hlPy = window.hlPy, stkLabels = window.stkLabels, scrollRegions = window.scrollRegions, live = window.live;\n');
write(path.join(VEN, 'illus.js'), VHEAD + read('illus.js') + '\nexport default window.ILLUS;\n');
write(path.join(VEN, 'labs1.js'), VHEAD + "import './figs.js';\n" + read('labs.js') + '\nexport default window.LABS;\n');
write(path.join(VEN, 'labs2.js'), VHEAD + "import './labs1.js';\n" + read('labs2.js') + '\nexport default window.LABS;\n');
/* cambios de la v6 sobre el código de los laboratorios y las figuras (accesibilidad, formato, gráficos): se guardan como
   parche unificado en scripts/vendor-v6.patch y se aplican aquí, así volver a convertir no los pierde. Si un trozo no encaja
   (porque cambió el origen), la conversión se detiene y dice cuál. */
const applyPatch = (file, patchText) => {
  const sections = patchText.split(/^(?=--- )/m).filter(x => x.startsWith('--- '));
  const sec = sections.find(x => new RegExp(`^\\+\\+\\+ \\S*\\b${path.basename(file).replace('.', '\\.')}\\b`, 'm').test(x));
  if (!sec) return 0;
  let lines = fs.readFileSync(file, 'utf8').split('\n'), off = 0, n = 0;
  for (const h of sec.split(/^(?=@@ )/m).filter(x => x.startsWith('@@'))) {
    const m = /^@@ -(\d+)(?:,\d+)? \+\d+(?:,\d+)? @@/.exec(h), body = h.split('\n').slice(1);
    if (body.length && body[body.length - 1] === '') body.pop();
    const oldL = [], newL = [];
    for (const l of body) {if (l.startsWith('\\')) continue; const c = l[0], t = l.slice(1); if (c === ' ' || c === '-') oldL.push(t); if (c === ' ' || c === '+') newL.push(t)}
    const same = at => oldL.every((x, i) => lines[at + i] === x);
    let at = +m[1] - 1 + off;
    if (!same(at)) {at = -1; for (let d = 1; d < 400 && at < 0; d++) for (const c of [+m[1] - 1 + off - d, +m[1] - 1 + off + d]) if (c >= 0 && same(c)) {at = c; break}}
    if (at < 0) throw new Error(`El parche de ${path.basename(file)} no encaja en el trozo ${m[0]}`);
    lines.splice(at, oldL.length, ...newL); off += newL.length - oldL.length; n++;
  }
  fs.writeFileSync(file, lines.join('\n')); return n;
};
const PATCH = path.join(ROOT, 'scripts/vendor-v6.patch');
if (fs.existsSync(PATCH)) {const pt = fs.readFileSync(PATCH, 'utf8'); for (const f of ['figs.js', 'labs1.js', 'labs2.js']) console.log(`  parche v6 en ${f}: ${applyPatch(path.join(VEN, f), pt)} trozos`)}
/* qué archivo trae cada laboratorio */
const labFile = {};
for (const [f, name] of [['labs.js', 'labs1'], ['labs2.js', 'labs2']]) for (const m of read(f).matchAll(/LABS\.(\w+)\s*=/g)) labFile[m[1]] = name;
for (const m of read('labs2.js').matchAll(/\bL\.(\w+)\s*=/g)) labFile[m[1]] = 'labs2';
const missing = Object.keys(W.LABINFO).filter(k => !labFile[k]);
if (missing.length) console.warn('  aviso: laboratorios sin archivo:', missing.join(', '));
write(path.join(VEN, 'labs-index.js'), HEAD + `/* nombre del laboratorio → fragmento que lo define */\nexport default ${lit(labFile)};\n`);

const tot = Object.values(informe.cursos).reduce((s, c) => [s[0] + c.antes, s[1] + c.despues], [0, 0]);
console.log(`Minutos de lectura: ${tot[0]} → ${tot[1]} (${(tot[0] / 60).toFixed(1)} h → ${(tot[1] / 60).toFixed(1)} h). Detalle en scripts/minutos.json`);

/* ---------- 7. estilos de los bloques, figuras y laboratorios (de site.css de la v5) ----------
   Se copian tal cual las secciones «apuntes: bloques de figs.js» y «laboratorios», y las reglas de móvil que les afectan.
   Usan los mismos nombres de tokens, que src/styles/tokens.css mantiene. Los retoques de la v6 van en src/styles/content.css. */
{
  const css = fs.readFileSync(path.join(SRC, '../css/site.css'), 'utf8').split('\n');
  const from = css.findIndex(l => l.startsWith('/* ---------- apuntes: bloques de figs.js')), to = css.findIndex(l => l.startsWith('/* ---------- recursos ----------'));
  const mobile = css.filter(l => /^\s*\.(cmp|legend\.f3|mp-row|flow|loop|gd-|of-g|cm|ideas)/.test(l) && !/^\s*\.(ideas)/.test(l)).map(l => l.trim());
  const stk = css.slice(css.findIndex(l => l.includes('tablas apiladas: la etiqueta')) + 1).filter(l => /^\s*\.stk/.test(l)).slice(0, 10).map(l => l.trim());
  const out = '/* Generado por scripts/convertir.mjs desde universitas-machina/css/site.css (secciones de apuntes y laboratorios). No editar. */\n'
    + css.slice(from, to).join('\n').replace(/url\(\.\.\/fonts\//g, 'url(../assets/fonts/')
    + `\n@media (max-width:700px){\n${mobile.join('\n')}\n}\n@media (max-width:600px){\n${stk.join('\n')}\n}\n@media (max-width:380px){.stk td{padding-left:0;padding-top:1.5em}.stk td::before{width:auto;right:0}}\n`;
  write(path.join(ROOT, 'src/styles/content-v5.css'), out);
}
