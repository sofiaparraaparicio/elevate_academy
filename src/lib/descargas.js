/* Descargas: apuntes en Markdown, cuaderno de Colab (.ipynb dentro de un .zip sin compresión) y documento de progreso.
   Funciones puras: reciben los apuntes ya cargados y devuelven texto o un Blob. */
import {list, has, J, obj, esc, strip} from './util.js';

/* ---------- ZIP (método «stored», con CRC-32 y nombres UTF-8) ---------- */
const crcT = (() => {const t = new Uint32Array(256); for (let n = 0; n < 256; n++) {let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0} return t})();
export const crc32 = b => {let c = 0xFFFFFFFF; for (let i = 0; i < b.length; i++) c = crcT[(c ^ b[i]) & 255] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0};
/* devuelve los bytes; makeZip los envuelve en un Blob */
export const zipBytes = files => {
  const enc = new TextEncoder(), parts = [], cen = []; let off = 0;
  for (const f of files) {
    const nm = enc.encode(f.name), d = typeof f.text === 'string' ? enc.encode(f.text) : f.text, crc = crc32(d), lh = new DataView(new ArrayBuffer(30));
    [[0, 0x04034b50, 4], [4, 20, 2], [6, 0x0800, 2], [8, 0, 2], [10, 0, 2], [12, 0x21, 2], [14, crc, 4], [18, d.length, 4], [22, d.length, 4], [26, nm.length, 2], [28, 0, 2]].forEach(([o, v, sz]) => sz === 4 ? lh.setUint32(o, v, true) : lh.setUint16(o, v, true));
    parts.push(new Uint8Array(lh.buffer), nm, d); const ch = new DataView(new ArrayBuffer(46));
    [[0, 0x02014b50, 4], [4, 20, 2], [6, 20, 2], [8, 0x0800, 2], [10, 0, 2], [12, 0, 2], [14, 0x21, 2], [16, crc, 4], [20, d.length, 4], [24, d.length, 4], [28, nm.length, 2], [30, 0, 2], [32, 0, 2], [34, 0, 2], [36, 0, 2], [38, 0, 4], [42, off, 4]].forEach(([o, v, sz]) => sz === 4 ? ch.setUint32(o, v, true) : ch.setUint16(o, v, true));
    cen.push(new Uint8Array(ch.buffer), nm); off += 30 + nm.length + d.length;
  }
  const cs = cen.reduce((a, b) => a + b.length, 0), e = new DataView(new ArrayBuffer(22)); e.setUint32(0, 0x06054b50, true); e.setUint16(8, files.length, true); e.setUint16(10, files.length, true); e.setUint32(12, cs, true); e.setUint32(16, off, true);
  const all = [...parts, ...cen, new Uint8Array(e.buffer)], out = new Uint8Array(all.reduce((a, b) => a + b.length, 0)); let p = 0; for (const b of all) {out.set(b, p); p += b.length}
  return out;
};
export const makeZip = files => new Blob([zipBytes(files)], {type: 'application/zip'});

/* ---------- Markdown ---------- */
export const txt = x => String(x).replace(/<br\s*\/?>/g, '\n').replace(/<span class="frac"><span class="frac-n">(.*?)<\/span><span class="sr"> \/ <\/span><span class="frac-d">(.*?)<\/span><\/span>/g, '($1) / ($2)').replace(/<\/?(b|strong)>/g, '**').replace(/<\/?(i|em)>/g, '*').replace(/<\/?code>/g, '`').replace(/<sub>(.*?)<\/sub>/g, '_$1').replace(/<sup>(.*?)<\/sup>/g, '^$1').replace(/<[^>]+>/g, '').replace(/&nbsp;/g, ' ').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
const bold = x => {const t = txt(x).trim(); return t ? `**${t}**` : ''};
export const exNorm = e => Array.isArray(e) ? {q: e[0], s: e[1], t: null} : obj(e) ? {q: e.q, s: e.s, t: Number.isInteger(e.t) ? e.t : null} : null;
export const ivNorm = e => Array.isArray(e) ? {q: e[0], a: e[1], tipo: ''} : obj(e) ? {q: e.q, a: e.a, tipo: typeof e.tipo === 'string' ? e.tipo : ''} : null;
export const IVT = {concepto: 'Concepto', codigo: 'Código en vivo', sql: 'SQL', sistema: 'Diseño de sistemas', caso: 'Caso o ejercicio para casa', conducta: 'Conducta (STAR)'};
export const blockMd = (b, LABINFO = {}) => {
  const t = b[0];
  if (t === 'p') return txt(b[1]); if (t === 'h') return '### ' + txt(b[1]); if (t === 'f') return '> ' + bold((b[2] ? txt(b[2]) : 'Fórmula') + ':') + ' ' + txt(b[1]);
  if (t === 'code') return '```' + (/^[\w+-]+$/.test(b[1] || '') ? b[1] : '') + '\n' + b[2] + '\n```'; if (t === 'ul') return list(b[1]).map(x => '- ' + txt(x)).join('\n'); if (t === 'ol') return list(b[1]).map((x, i) => `${i + 1}. ` + txt(x)).join('\n');
  if (t === 'nota') return '> **Idea clave.** ' + txt(b[1]); if (t === 'ej') return bold('Ejemplo resuelto: ' + txt(b[1])) + '\n\n' + txt(b[2]); if (t === 'ex') return '**Ejercicio.** ' + txt(b[1]) + '\n\n*Solución:* ' + txt(b[2]);
  if (t === 'flow' || t === 'loop' || t === 'stack') return list(b[1]).map((x, i) => `${i + 1}. ` + txt(String(x).replace('|', ': '))).join('\n') + (b[2] ? '\n\n*' + txt(b[2]).trim() + '*' : '');
  if (t === 'compare') return list(b[1]).map(([h, it]) => bold(h) + '\n' + list(it).map(x => '- ' + txt(x)).join('\n')).join('\n\n');
  if (t === 'table') return '| ' + b[1].map(txt).join(' | ') + ' |\n|' + b[1].map(() => ' --- |').join('') + '\n' + b[2].map(r => '| ' + r.map(c => txt(c).replace(/\|/g, '\\|')).join(' | ') + ' |').join('\n');
  if (t === 'fig') return '*(Figura en la web: ' + txt(b[2] || b[1]).trim() + ')*'; if (t === 'lab') return '*(Laboratorio interactivo en la web: ' + (LABINFO[b[1]] ? LABINFO[b[1]][0] : b[1]) + ')*'; return '';
};
/* apuntes de un curso en Markdown. m: curso de M; a: apuntes cargados */
export const notesMd = (i, m, a, LABINFO = {}) => {
  if (!a) return '';
  let o = `# Curso ${i + 1}. ${txt(m.title)}\n\nElevate Academy · PROGRESS IS BUILT.\n\n${txt(m.why)}\n\n*Apuntes elaborados con ayuda de Claude (Anthropic), diciembre de 2026.*\n\n`;
  list(a.temas).forEach((t, k) => {o += `## ${i + 1}.${k + 1} ${txt(t.t)}\n\n` + (t.obj ? `*Objetivo: ${txt(t.obj).trim()}*${t.min ? ` · ${t.min} min` : ''}\n\n` : '') + list(t.b).map(b => blockMd(b, LABINFO)).filter(Boolean).join('\n\n') + '\n\n'});
  o += '## Para recordar\n\n' + list(a.resumen).map(x => '- ' + txt(x)).join('\n') + '\n\n'; if (list(a.errores).length) o += '## Errores frecuentes\n\n' + a.errores.map(x => '- ' + txt(x)).join('\n') + '\n\n';
  const ex = list(a.ejercicios).map(exNorm).filter(Boolean); if (ex.length) o += '## Banco de ejercicios\n\n' + ex.map((e, k) => `**${k + 1}.** ${txt(e.q)}\n\n*Solución:* ${txt(e.s)}`).join('\n\n') + '\n\n';
  const r = a.rubrica; if (r && list(r.criterios).length) o += `## Rúbrica del proyecto${r.proyecto ? ': ' + txt(r.proyecto) : ''}\n\n| Criterio | Peso | Por mejorar | Cumple | Destaca |\n| --- | --- | --- | --- | --- |\n` + r.criterios.map(c => `| ${txt(c.c)} | ${+c.peso || 0} % | ${list(c.niveles).slice(0, 3).map(x => txt(x).replace(/\|/g, '\\|')).join(' | ')} |`).join('\n') + '\n\n';
  const iv = list(a.entrevista).map(ivNorm).filter(Boolean); if (iv.length) o += '## Preparación de entrevistas\n\n' + iv.map(e => `${bold(e.q)}${e.tipo && has(IVT, e.tipo) ? ` *(${IVT[e.tipo]})*` : ''}\n\n${txt(e.a)}`).join('\n\n') + '\n';
  return o;
};

/* ---------- cuaderno de Colab ---------- */
export const notebook = (i, m, a) => {
  const cells = [], lines = x => x.split('\n').map((l, k, A) => k < A.length - 1 ? l + '\n' : l);
  const add = (type, src) => cells.push(type === 'code' ? {cell_type: 'code', id: `${m.id}-c${String(cells.length + 1).padStart(2, '0')}`, execution_count: null, metadata: {}, outputs: [], source: lines(src)} : {cell_type: 'markdown', id: `${m.id}-c${String(cells.length + 1).padStart(2, '0')}`, metadata: {}, source: lines(src)});
  const codes = a ? list(a.temas).flatMap(t => list(t.b).filter(b => b[0] === 'code').map(b => String(b[2]))) : [], needsAnth = codes.some(c => /\banthropic\b/.test(c));
  const pk = ['numpy', 'pandas', 'matplotlib', 'seaborn', 'scikit-learn', 'scipy'].concat(needsAnth ? ['anthropic'] : []);
  add('markdown', `# Curso ${i + 1}. ${txt(m.title)}\n\nCuaderno de Elevate Academy con el código de los apuntes. Ábrelo en Google Colab (Archivo > Subir cuaderno) y ejecuta cada celda en orden.\n\n*Elaborado con ayuda de Claude (Anthropic), diciembre de 2026.*`);
  add('code', `%pip install -q ${pk.join(' ')}`);
  add('code', `# Versiones con las que se ejecuta este cuaderno (útil si algo falla)\nimport sys, importlib.metadata as md\nprint("Python", sys.version.split()[0])\nfor p in ${J(pk)}:\n    try:\n        print(p, md.version(p))\n    except md.PackageNotFoundError:\n        print(p, "no instalado")`);
  if (needsAnth) {
    add('markdown', '## Tu clave de la API, sin pegarla en el código\n\nEn Colab, abre el panel **Secretos** (el icono de la llave), añade un secreto llamado `ANTHROPIC_API_KEY` con tu clave y activa el acceso de este cuaderno. Fuera de Colab, define la variable de entorno `ANTHROPIC_API_KEY` antes de abrir el cuaderno. Nunca escribas la clave en una celda: el cuaderno puede acabar en Drive o en GitHub.\n\nAntes de ejecutar el bucle del agente, fija un límite de gasto en la consola del proveedor.');
    add('code', `import os\ntry:\n    from google.colab import userdata  # solo existe en Colab\n    try:\n        os.environ["ANTHROPIC_API_KEY"] = userdata.get("ANTHROPIC_API_KEY")\n    except Exception as e:\n        print("No se ha podido leer el secreto ANTHROPIC_API_KEY de Colab:", type(e).__name__)\nexcept ImportError:\n    pass  # fuera de Colab se usa la variable de entorno\nif not os.environ.get("ANTHROPIC_API_KEY"):\n    print("Falta ANTHROPIC_API_KEY: añádela en Secretos de Colab o como variable de entorno.")\nelse:\n    print("Clave cargada desde el entorno.")`);
  }
  if (a) list(a.temas).forEach((t, k) => {
    const cs = list(t.b).filter(b => b[0] === 'code'); if (!cs.length) return; add('markdown', `## ${i + 1}.${k + 1} ${txt(t.t)}`);
    cs.forEach(b => {
      const lang = String(b[1] || '');
      if (lang === 'python') add('code', String(b[2]).replace(/^\s*#\s*pip install .*$/gm, l => l + '  (ya instalado al principio del cuaderno)'));
      else if (/^\.?[\w-]+(\.[\w-]+)*$/.test(lang) && /\.|^dockerfile$/i.test(lang) && !/^(text|json|yaml|markdown)$/i.test(lang)) add('code', `%%writefile ${/^dockerfile$/i.test(lang) ? 'Dockerfile' : lang}\n` + b[2]);
      else if (/^(bash|sh|shell|terminal)( · uv)?$/i.test(lang) && !String(b[2]).split('\n').some(l => /^\s*(source|cd|deactivate|docker|uvicorn|code|open|git|\.\\)\b|venv|activate/.test(l))) add('code', String(b[2]).split('\n').filter(l => l.trim() && !l.trim().startsWith('#')).map(l => /^\s*pip3? install/.test(l) ? '%' + l.trim().replace(/^pip3?/, 'pip') : '!' + l).join('\n'));
      else add('markdown', '```' + (/^[\w+-]+$/.test(lang) ? lang : '') + '\n' + b[2] + '\n```');
    });
  });
  return J({cells, metadata: {kernelspec: {display_name: 'Python 3', language: 'python', name: 'python3'}, language_info: {name: 'python'}}, nbformat: 4, nbformat_minor: 5}, null, 1);
};

/* ---------- documento de progreso (.html autónomo) ----------
   d: {fecha, nombre, ruta, inicio, tt (totals), semanas, filas:[{curso, estado, completado, pct, nota, fecha}]};
   logo: SVG del isotipo y del logotipo (trazados, no texto): lo da logoSvg() de components/inicio/util.js */
export const progressHTML = (d, logo = '') => `<!DOCTYPE html><html lang="es"><head><meta charset="utf-8"><title>Mi progreso · Elevate Academy</title><style>body{font:15px/1.5 Manrope,"Segoe UI",system-ui,sans-serif;color:#0B1320;max-width:900px;margin:40px auto;padding:0 24px}h1{font:700 26px/1.2 "Space Grotesk",Manrope,system-ui,sans-serif;margin:18px 0 4px}.b{display:flex;gap:14px;align-items:center;border-bottom:2px solid #0B1320;padding-bottom:14px;color:#0B1320}.b span{display:block;font:600 12px "Space Grotesk",system-ui,sans-serif;letter-spacing:.42em;color:#64748B;margin-top:6px}table{width:100%;border-collapse:collapse;margin-top:18px}th,td{text-align:left;padding:8px;border-bottom:1px solid #e2e8f0}th{font-size:12px;color:#64748B}.s{display:flex;flex-wrap:wrap;gap:24px;margin:16px 0}.s div{border-left:3px solid #0066FF;padding-left:10px}.s b{display:block;font-size:22px}small{color:#64748B}.bd{display:inline-block;font-weight:700;color:#0B1320;background:#e6f0ff;border:1px solid #0066FF;border-radius:6px;padding:0 8px}</style></head><body>
<div class="b">${logo}<div><span class="sr" style="position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)">Elevate Academy</span><span lang="en">PROGRESS IS BUILT.</span></div></div>
<h1>Mi progreso: Programa de Inteligencia Artificial y Machine Learning</h1><p>${d.nombre ? 'Nombre: <b>' + esc(d.nombre) + '</b> · ' : ''}Ruta: <b>${esc(d.ruta)}</b>${d.inicio ? ' · Inicio: ' + esc(d.inicio) : ''} · Fecha: ${esc(d.fecha)}</p>
<div class="s"><div><b>${d.tt.pct} %</b>de la ruta</div><div><b>${d.tt.sup} de ${d.tt.nmods}</b>cursos completados</div><div><b>${String(d.tt.cur).replace('.', ',')} h</b>cursadas de ${d.tt.H}</div><div><b>${d.semanas}</b>${d.semanas === 1 ? 'semana cumplida' : 'semanas cumplidas'}</div></div>
<table><thead><tr><th>Curso</th><th>Estado</th><th>Progreso</th><th>Nota provisional</th><th>Completado el</th></tr></thead><tbody>${d.filas.map(f => `<tr><td>${esc(strip(f.curso))}</td><td>${f.completado ? '<span class="bd">Completado</span>' : esc(f.estado)}</td><td>${esc(f.pct)}</td><td>${esc(f.nota)}</td><td>${esc(f.fecha)}</td></tr>`).join('')}</tbody></table><p><small>Elevate Academy es un programa de formación de ELEVATE. No es un centro oficial ni expide títulos oficiales. Este documento registra un avance personal: no es un título ni un certificado.</small></p></body></html>`;
