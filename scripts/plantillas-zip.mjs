/* Plantillas de proyecto descargables: al construir, empaqueta cada plantillas-proyecto/c<N>/ en
   dist/plantillas-proyecto/c<N>.zip (sin dependencias: zip con deflate de node:zlib y CRC-32 propio).
   También se puede lanzar suelto: node scripts/plantillas-zip.mjs <carpeta-de-salida> */
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import {fileURLToPath} from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SRC = path.join(ROOT, 'plantillas-proyecto');
const IGNORAR = /(^|\/)(__pycache__|\.pytest_cache|\.ipynb_checkpoints|\.venv|node_modules|\.DS_Store)(\/|$)|\.pyc$/;

const TABLA = (() => {const t = new Uint32Array(256); for (let n = 0; n < 256; n++) {let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0} return t})();
const crc32 = buf => {let c = 0xffffffff; for (const b of buf) c = TABLA[(c ^ b) & 0xff] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0};

/* archivos: [{name, data: Buffer}] → Buffer del zip (fecha fija: el zip sale igual en cada build) */
export function zip(archivos) {
  const loc = [], cen = []; let off = 0;
  const DOS_T = 0, DOS_D = ((2026 - 1980) << 9) | (12 << 5) | 1;
  for (const f of archivos) {
    const name = Buffer.from(f.name, 'utf8'), raw = f.data, def = zlib.deflateRawSync(raw, {level: 9}), useDef = def.length < raw.length;
    const body = useDef ? def : raw, crc = crc32(raw);
    const h = Buffer.alloc(30); h.writeUInt32LE(0x04034b50, 0); h.writeUInt16LE(20, 4); h.writeUInt16LE(0x0800, 6); h.writeUInt16LE(useDef ? 8 : 0, 8);
    h.writeUInt16LE(DOS_T, 10); h.writeUInt16LE(DOS_D, 12); h.writeUInt32LE(crc, 14); h.writeUInt32LE(body.length, 18); h.writeUInt32LE(raw.length, 22); h.writeUInt16LE(name.length, 26);
    loc.push(h, name, body);
    const c = Buffer.alloc(46); c.writeUInt32LE(0x02014b50, 0); c.writeUInt16LE(20, 4); c.writeUInt16LE(20, 6); c.writeUInt16LE(0x0800, 8); c.writeUInt16LE(useDef ? 8 : 0, 10);
    c.writeUInt16LE(DOS_T, 12); c.writeUInt16LE(DOS_D, 14); c.writeUInt32LE(crc, 16); c.writeUInt32LE(body.length, 20); c.writeUInt32LE(raw.length, 24); c.writeUInt16LE(name.length, 28);
    c.writeUInt32LE(off, 42); cen.push(c, name);
    off += h.length + name.length + body.length;
  }
  const cd = Buffer.concat(cen), e = Buffer.alloc(22);
  e.writeUInt32LE(0x06054b50, 0); e.writeUInt16LE(archivos.length, 8); e.writeUInt16LE(archivos.length, 10); e.writeUInt32LE(cd.length, 12); e.writeUInt32LE(off, 16);
  return Buffer.concat([...loc, cd, e]);
}

const listar = (dir, base = '') => fs.readdirSync(dir, {withFileTypes: true}).sort((a, b) => a.name.localeCompare(b.name)).flatMap(d => {
  const rel = base ? base + '/' + d.name : d.name;
  if (IGNORAR.test(rel)) return [];
  return d.isDirectory() ? listar(path.join(dir, d.name), rel) : [rel];
});

/* escribe <salida>/c<N>.zip por cada plantilla; devuelve [{curso, archivo, bytes, n}] */
export function empaquetar(salida) {
  if (!fs.existsSync(SRC)) return [];
  fs.mkdirSync(salida, {recursive: true});
  return fs.readdirSync(SRC).filter(d => /^c\d$/.test(d) && fs.statSync(path.join(SRC, d)).isDirectory()).sort().map(d => {
    const files = listar(path.join(SRC, d));
    /* dentro del zip, todo va en una carpeta con el nombre del proyecto: al descomprimir no se mezcla con lo que haya */
    const buf = zip(files.map(f => ({name: `elevate-${d}/${f}`, data: fs.readFileSync(path.join(SRC, d, f))})));
    fs.writeFileSync(path.join(salida, d + '.zip'), buf);
    return {curso: d, archivo: d + '.zip', bytes: buf.length, n: files.length};
  });
}

/* plugin de Vite: al terminar el build */
export default function plantillasZip() {
  let outDir = 'dist';
  return {
    name: 'plantillas-zip', apply: 'build',
    configResolved(c) {outDir = path.resolve(c.root, c.build.outDir)},
    closeBundle() {const r = empaquetar(path.join(outDir, 'plantillas-proyecto')); if (r.length) console.log('plantillas-proyecto: ' + r.map(x => `${x.archivo} (${x.n} archivos, ${(x.bytes / 1024).toFixed(0)} KB)`).join(', '))}
  };
}

if (import.meta.url === `file://${process.argv[1]}`) console.log(empaquetar(path.resolve(process.argv[2] || path.join(ROOT, 'dist/plantillas-proyecto'))));
