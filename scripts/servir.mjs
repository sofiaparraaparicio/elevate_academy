#!/usr/bin/env node
/* Servidor estático mínimo (con gzip) para dist/ bajo una subruta cualquiera (como dentro de un iframe en otra web).
   node scripts/servir.mjs [puerto=4174] [prefijo=/publicado/elevate/] [carpeta=dist] */
import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import {join, extname, resolve} from 'node:path';
import {gzipSync} from 'node:zlib';

const PORT = +(process.argv[2] || 4174), PRE = process.argv[3] || '/publicado/elevate/', DIR = resolve(process.argv[4] || 'dist');
const MIME = {'.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.woff2': 'font/woff2', '.svg': 'image/svg+xml', '.png': 'image/png', '.json': 'application/json', '.ico': 'image/x-icon', '.webp': 'image/webp'};
createServer(async (req, res) => {
  let p = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  if (!p.startsWith(PRE)) {res.writeHead(404); return res.end('fuera de ' + PRE)}
  p = p.slice(PRE.length) || 'index.html';
  const f = join(DIR, p);
  if (!f.startsWith(DIR)) {res.writeHead(403); return res.end()}
  try {
    let b = await readFile(f); const h = {'content-type': MIME[extname(f)] || 'application/octet-stream', 'cache-control': 'no-cache'};
    /* gzip, como cualquier servidor de estáticos (las cifras de medir.mjs dependen de ello) */
    if (/gzip/.test(req.headers['accept-encoding'] || '') && /\.(html|js|css|svg|json)$/.test(f)) {b = gzipSync(b); h['content-encoding'] = 'gzip'}
    res.writeHead(200, h); res.end(b);
  }
  catch (e) {res.writeHead(404); res.end()}
}).listen(PORT, '127.0.0.1', () => console.log(`dist/ en http://127.0.0.1:${PORT}${PRE}`));
