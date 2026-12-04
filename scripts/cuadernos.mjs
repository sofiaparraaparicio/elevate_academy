#!/usr/bin/env node
/* Índice de los cuadernos ejecutables (cuadernos/<id-módulo>.ipynb): solo aparecen en la web los que existen.
 *   node scripts/cuadernos.mjs        (lo lanzan `npm run convertir` y `npm run build`)
 * Escribe src/data/cuadernos.js: {idMódulo: {t, min, n, sol}}
 *   t: título (primer encabezado del cuaderno, sin «Curso N · Módulo M:»)
 *   min: duración estimada. La que da el handoff de cada curso (NB_MIN, la misma tabla que la calculadora de rutas)
 *        o 15 min por ejercicio «Tu código», entre 45 y 150
 *   n: ejercicios (celdas con la etiqueta «tu-codigo»)   sol: hay cuaderno de soluciones */
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DIR = path.join(ROOT, 'cuadernos');
export const NB_MIN = {'m7-s1': 90, 'm7-s2': 150, 'm7-s3': 120, 'm7-s4': 120, 'm7-s5': 120,
  'm5-s1': 60, 'm5-s2': 75, 'm5-s3': 75, 'm5-s4': 75, 'm5-s5': 75, 'm6-s1': 60, 'm6-s2': 150, 'm6-s3': 60, 'm6-s4': 90, 'm6-s5': 75, 'm6-s6': 90,
  'm8-s1': 60, 'm8-s2': 90, 'm8-s3': 60, 'm8-s4': 60, 'm8-s5': 60, 'm8-s6': 50};

const src = c => [].concat(c.source || []).join('');
export function indiceCuadernos(dir = DIR) {
  const out = {};
  if (!fs.existsSync(dir)) return out;
  for (const f of fs.readdirSync(dir).filter(x => /^m[1-8]-s\d{1,2}\.ipynb$/.test(x)).sort()) {
    const id = f.replace(/\.ipynb$/, '');
    let nb; try {nb = JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8'))} catch (e) {console.warn('  aviso: cuaderno ilegible', f); continue}
    const cells = Array.isArray(nb.cells) ? nb.cells : [];
    const md = cells.find(c => c.cell_type === 'markdown' && /^#\s/m.test(src(c)));
    const h = md ? (/^#\s+(.+)$/m.exec(src(md)) || [])[1] || '' : '';
    const t = h.replace(/^Curso\s+\d+\s*·\s*Módulo\s+\d+\s*:\s*/i, '').replace(/[*_`]/g, '').trim();
    const n = cells.filter(c => c.cell_type === 'code' && [].concat((c.metadata && c.metadata.tags) || []).includes('tu-codigo')).length
      || cells.filter(c => c.cell_type === 'code' && /NotImplementedError|^\s*\.\.\.\s*$|= \.\.\./m.test(src(c))).length;
    out[id] = {t: t ? t[0].toUpperCase() + t.slice(1) : 'Cuaderno del módulo', min: NB_MIN[id] || Math.min(150, Math.max(45, n * 15)), n, sol: fs.existsSync(path.join(dir, 'soluciones', f))};
  }
  return out;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const idx = indiceCuadernos();
  const f = path.join(ROOT, 'src/data/cuadernos.js');
  const s = '/* Generado por scripts/cuadernos.mjs a partir de la carpeta cuadernos/. No lo edites a mano. */\n'
    + '/* idMódulo → {t: título, min: minutos estimados, n: ejercicios, sol: hay soluciones} */\n'
    + `export default ${JSON.stringify(idx)};\n`;
  if (!fs.existsSync(f) || fs.readFileSync(f, 'utf8') !== s) fs.writeFileSync(f, s);
  console.log(`  src/data/cuadernos.js: ${Object.keys(idx).length} cuadernos`);
}
