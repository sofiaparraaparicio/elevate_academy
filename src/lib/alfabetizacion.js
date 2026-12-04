/* Constancia de formación en IA (art. 4 del Reglamento (UE) 2024/1689, redacción del Reglamento (UE) 2026/1744): registro
   exportable en CSV y en documento imprimible desde Mi progreso (handoff c1, §5). Una fila por persona y una por elemento
   completado. Guardar constancia es una buena práctica, no una obligación; no es un título ni un certificado oficial.
   Lógica pura (sin DOM): se prueba con Vitest. */

export const ROLES_ALFA = {
  base: ['Base (usa asistentes de IA)', 3],
  direccion: ['Dirección', 5.5],
  negocio: ['Negocio y producto', 12.5],
  tecnico: ['Perfil técnico', 8.5],
  cumplimiento: ['Cumplimiento', 8.5],
  otro: ['Otro', 0]
};
export const CABECERA_ALFA = 'Constancia de formación en IA (art. 4 del Reglamento (UE) 2024/1689, redacción del Reglamento (UE) 2026/1744). Guardar constancia es una buena práctica, no una obligación. No es un título ni un certificado oficial.';
export const AVISO_DATOS = 'Contiene datos personales: guárdalo en un lugar seguro y compártelo solo con quien lo necesite.';
export const COLUMNAS = ['tipo', 'nombre', 'rol', 'herramientas_ia_que_usa', 'itinerario_asignado', 'fecha_inicio', 'fecha_ultima_actividad', 'horas_totales', 'normas_internas_aceptadas', 'proxima_revision',
  'curso', 'modulo_id', 'tema_id', 'titulo', 'fecha_completado', 'minutos', 'cuestionario_calificado', 'examen_final'];

const dia = ms => {if (!ms) return ''; const d = new Date(ms); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`};
const masUnAnio = s => {if (!s) return ''; const d = new Date(s + 'T12:00:00'); d.setFullYear(d.getFullYear() + 1); return dia(d.getTime())};

/* o: {M, cu, g, R (registros {clave: [valor, marca, dispositivo]}), ruta (nombre), certificados ({curso: código})} → filas */
export function registroAlfabetizacion({M, cu, g, R, ruta = '', certificados = {}}) {
  const alfa = g('alfa') || {}, rol = ROLES_ALFA[alfa.rol] || null, marca = k => (R[k] && R[k][0] != null ? R[k][1] : 0);
  const elementos = []; let minutos = 0, ultima = 0;
  M.forEach((m, mi) => {
    const st = cu.structOf(mi), mid = m.id;
    for (const e of st.els) {
      if (!cu.eDone(mi, e) || !['lectura', 'cuaderno', 'lab', 'quiz', 'examen'].includes(e.type)) continue;
      let f = 0, q = '', ex = '';
      if (e.type === 'lectura') {const tc = g(`tc:${mid}:${e.T.tk}`); f = marca(`lec:${mid}:${e.T.tk}`) || marca(`tc:${mid}:${e.T.tk}`); if (tc && tc.d) f = f || new Date(tc.d + 'T12:00:00').getTime()}
      else if (e.type === 'cuaderno') f = marca(`nbc:${mid}:${e.mod}`);
      else if (e.type === 'lab') f = marca(`labc:${mid}:${e.lab}`);
      else if (e.type === 'quiz') {const s0 = cu.mqStatus(mi, e.mod), b = s0.best; if (b) {q = `${b.ok}/${b.n} el ${dia(b.d)}`; f = b.d}}
      else if (e.type === 'examen') {const ps = g('pass:' + mid); if (ps) {ex = `${ps.n ? `${ps.ok}/${ps.n} ` : ''}el ${ps.d}${certificados[mid] ? `; certificado ${certificados[mid]}` : ''}`; f = new Date(ps.d + 'T12:00:00').getTime()}}
      minutos += e.min; ultima = Math.max(ultima, f || 0);
      elementos.push({tipo: 'elemento', curso: `Curso ${mi + 1}`, modulo_id: e.mod, tema_id: e.T ? e.T.t.id || '' : '', titulo: e.title, fecha_completado: dia(f), minutos: e.min, cuestionario_calificado: q, examen_final: ex});
    }
  });
  /* recursos externos marcados como hechos */
  for (const it of cu.ALL) if (g('done:' + it.id)) {const f = marca('done:' + it.id); ultima = Math.max(ultima, f); minutos += Math.round(it.h * 60); elementos.push({tipo: 'elemento', curso: `Curso ${cu.courseOfItem(it.id) + 1}`, modulo_id: '', tema_id: it.id, titulo: it.title, fecha_completado: dia(f), minutos: Math.round(it.h * 60), cuestionario_calificado: '', examen_final: ''})}
  const inicio = alfa.inicio || g('start') || '';
  const persona = {tipo: 'persona', nombre: g('name') || '', rol: rol ? rol[0] : '', herramientas_ia_que_usa: alfa.herramientas || '',
    itinerario_asignado: [rol && rol[1] ? `Alfabetización en IA, rol ${rol[0].toLowerCase()} (≈ ${String(rol[1]).replace('.', ',')} h; tema «Alfabetización en IA» del curso 1)` : '', ruta ? `Ruta «${ruta}»` : ''].filter(Boolean).join('; '),
    fecha_inicio: inicio, fecha_ultima_actividad: dia(ultima), horas_totales: String(Math.round(minutos / 6) / 10).replace('.', ','), normas_internas_aceptadas: alfa.normas || '',
    proxima_revision: alfa.revision || masUnAnio(dia(Date.now()))};
  return {persona, elementos};
}

const celda = v => {const s = String(v ?? ''); return /[;"\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s};
/* CSV con punto y coma (Excel en español) y BOM; la primera línea es la cabecera de columnas */
export const aCSV = ({persona, elementos}) => '﻿' + [COLUMNAS, ...[persona, ...elementos].map(f => COLUMNAS.map(c => f[c] ?? ''))].map(r => r.map(celda).join(';')).join('\r\n') + '\r\n';
/* combina varios CSV del registro (equipos): una sola cabecera, todas las filas */
export const combinarCSV = textos => {
  const out = [];
  textos.forEach(t => {const ls = String(t).replace(/^﻿/, '').split(/\r?\n/).filter(l => l.trim()); if (!ls.length) return; if (!out.length) out.push(ls[0]); out.push(...ls.slice(1).filter(l => l !== ls[0]))});
  return out.length ? '﻿' + out.join('\r\n') + '\r\n' : '';
};
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'}[c]));
/* documento imprimible (HTML autocontenido) */
export const aHTML = ({persona, elementos}) => `<!doctype html><html lang="es"><head><meta charset="utf-8"><title>Constancia de formación en IA</title>
<style>body{font:15px/1.5 system-ui,sans-serif;color:#111;max-width:960px;margin:32px auto;padding:0 20px}h1{font-size:24px}table{border-collapse:collapse;width:100%;font-size:13px}th,td{border:1px solid #bbb;padding:4px 6px;text-align:left;vertical-align:top}.av{padding:8px 12px;background:#f3f3f3;border-left:4px solid #333}dl{display:grid;grid-template-columns:max-content 1fr;gap:4px 16px}dt{font-weight:700}</style></head><body>
<h1>Constancia de formación en IA</h1><p>${esc(CABECERA_ALFA)}</p><p class="av">${esc(AVISO_DATOS)}</p>
<dl>${[['Nombre', persona.nombre], ['Rol', persona.rol], ['Herramientas de IA que usa', persona.herramientas_ia_que_usa], ['Itinerario asignado', persona.itinerario_asignado], ['Fecha de inicio', persona.fecha_inicio], ['Última actividad', persona.fecha_ultima_actividad], ['Horas totales', persona.horas_totales], ['Normas internas aceptadas', persona.normas_internas_aceptadas], ['Próxima revisión', persona.proxima_revision]].map(([a, b]) => `<dt>${esc(a)}</dt><dd>${esc(b) || '—'}</dd>`).join('')}</dl>
<h2>Formación completada (${elementos.length})</h2><table><thead><tr><th>Curso</th><th>Módulo</th><th>Título</th><th>Fecha</th><th>Minutos</th><th>Cuestionario calificado</th><th>Examen final</th></tr></thead><tbody>
${elementos.map(e => `<tr><td>${esc(e.curso)}</td><td>${esc(e.modulo_id)}</td><td>${esc(e.titulo)}</td><td>${esc(e.fecha_completado)}</td><td>${esc(e.minutos)}</td><td>${esc(e.cuestionario_calificado)}</td><td>${esc(e.examen_final)}</td></tr>`).join('\n')}
</tbody></table><p>Generado por Elevate Academy el ${dia(Date.now())}.</p></body></html>`;
