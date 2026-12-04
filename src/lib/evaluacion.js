/* Evaluación verificable (v7), bajo demanda: examen final en el servidor, entrega y revisión de proyectos, certificados.
   Solo con cuenta propia (fuera de claude.ai). Las reglas están en evaluacion-reglas.js; la seguridad, en el servidor (RLS y
   funciones del esquema de supabase/migraciones/2026-12-04-evaluacion.sql). Este módulo habla con las RPC y traduce los
   errores al español. */
import {cuenta, cliente} from './cuenta.svelte.js';
export * from './evaluacion-reglas.js';

/** ¿Se puede usar el servidor? (cuenta propia con sesión; nunca dentro de claude.ai) */
export const servidorDisponible = () => !!(cuenta.disponible && cuenta.sesion);

/* errores del servidor (mensaje = clave; detalle = dato) → texto */
const ERR = {
  sin_sesion: 'Tu sesión ha terminado. Entra de nuevo con tu cuenta.',
  espera: 'Podrás repetir el examen pasadas 24 horas desde el último intento.',
  plazo: 'Se ha acabado el tiempo de este intento. Cuenta como no aprobado; podrás repetirlo pasadas 24 horas.',
  ya_enviado: 'Este intento ya se había enviado.',
  no_existe: 'No hemos encontrado ese elemento. Vuelve a cargar la página.',
  respuestas: 'Faltan respuestas en el envío. Vuelve a intentarlo.',
  sin_preguntas: 'El examen de este curso aún no está disponible en el servidor.',
  limite: 'Has hecho muchos intentos en poco tiempo. Prueba más tarde.',
  variante: 'Este examen no corresponde a tu ruta. Revisa tu ruta en el Programa.',
  url: 'El enlace debe empezar por https:// y tener como mucho 300 caracteres.',
  memoria: 'La memoria puede tener como mucho 4000 caracteres.',
  ya_aprobada: 'Tu entrega de este curso ya está aprobada.',
  sin_examen: 'Para revisar proyectos de este curso tienes que haber aprobado antes su examen final con tu cuenta.',
  no_admin: 'Esta acción es solo para quien gestiona el curso.',
  propia: 'No puedes revisar tu propia entrega.',
  cerrada: 'Esta entrega ya no necesita revisión.',
  no_asignada: 'Esta entrega no te ha sido asignada. Pide una nueva.',
  ya_revisada: 'Ya has revisado esta entrega.',
  niveles: 'Elige un nivel en cada criterio de la rúbrica.',
  comentario: 'El comentario necesita al menos 80 caracteres: di qué funciona y qué mejorarías.',
  sin_nombre: 'Para emitir un certificado necesitas un nombre en tu cuenta. Escríbelo en «Tu cuenta».',
  no_cumple: 'Todavía no cumples los requisitos de este certificado.',
  objetivo: 'Ese certificado no existe.',
  parametros: 'La petición no es válida. Vuelve a cargar la página.',
  curso: 'Ese curso no existe.'
};
export class ErrorEvaluacion extends Error {
  constructor(clave, dato = '', texto = '') {super(texto || ERR[clave] || 'No se ha podido completar. Comprueba la conexión y vuelve a intentarlo.'); this.clave = clave; this.dato = dato}
}
export const traducir = error => {
  if (error instanceof ErrorEvaluacion) return error;
  const clave = error && typeof error.message === 'string' && ERR[error.message] ? error.message : (error && /permission|JWT|42501/.test(`${error.code} ${error.message}`) ? 'sin_sesion' : 'red');
  return new ErrorEvaluacion(clave, (error && (error.details || error.detail)) || '');
};

/* llamada a una RPC: devuelve data o lanza ErrorEvaluacion */
const llamar = async (nombre, params = {}) => {
  let sb; try {sb = await cliente()} catch (e) {throw new ErrorEvaluacion('red')}
  let r; try {r = await sb.rpc(nombre, params)} catch (e) {throw new ErrorEvaluacion('red')}
  if (r.error) throw traducir(r.error);
  return r.data;
};

export const api = {
  estado: () => llamar('estado_evaluacion'),
  empezarExamen: (curso, variante, ruta, modo = 'examen') => llamar('empezar_examen', {p_curso: curso, p_variante: variante, p_ruta: ruta, p_modo: modo}),
  enviarExamen: (intento, respuestas) => llamar('enviar_examen', {p_intento: intento, p_respuestas: respuestas}),
  enviarEntrega: (curso, variante, {url_repo, url_demo, memoria}) => llamar('enviar_entrega', {p_curso: curso, p_variante: variante, p_url_repo: url_repo, p_url_demo: url_demo || null, p_memoria: memoria || ''}),
  miEntrega: curso => llamar('mi_entrega', {p_curso: curso}),
  pedirParaRevisar: (curso, entrega = null) => llamar('pedir_entrega_para_revisar', entrega ? {p_curso: curso, p_entrega: entrega} : {p_curso: curso}),
  enviarRevision: (entrega, niveles, comentario) => llamar('enviar_revision', {p_entrega: entrega, p_niveles: niveles, p_comentario: comentario}),
  emitirCertificado: (objetivo, variante = null) => llamar('emitir_certificado', variante ? {p_objetivo: objetivo, p_variante: variante} : {p_objetivo: objetivo}),
  revocarCertificado: codigo => llamar('revocar_certificado', {p_codigo: codigo}),
  verificar: codigo => llamar('verificar_certificado', {p_codigo: codigo}),
  adminResumen: () => llamar('admin_resumen')
};

/* textos */
export const ESTADO_ENTREGA = {pendiente: 'En revisión', aprobada: 'Aprobada', a_mejorar: 'A mejorar', sustituida: 'Sustituida'};
export const NIVELES = ['Aún no', 'Cumple', 'Destaca'];
export const VARIANTE = {tecnica: 'técnica', negocio: 'sin código (negocio)'};
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
const fecha = s => {const d = new Date(String(s).length === 10 ? s + 'T12:00:00' : s); return isNaN(d) ? '' : d.toLocaleDateString('es-ES', {day: 'numeric', month: 'long', year: 'numeric'})};
export {fecha as fechaLarga};

/* nombre de lo certificado: «Curso 3. Matemáticas para el machine learning» o «Ruta «Ciencia de datos»» */
export const nombreObjetivo = (c, M, ROUTES) => {
  if (/^m\d$/.test(c.objetivo)) {const i = M.findIndex(m => m.id === c.objetivo); return i >= 0 ? `Curso ${i + 1}. ${M[i].short || M[i].title || ''}`.trim() : c.objetivo}
  const r = ROUTES.find(x => x.id === c.objetivo); return r ? (r.id === 'completo' ? 'Programa completo' : `Ruta «${r.name}»`) : c.objetivo;
};
/* qué se comprobó, en frases */
export const comprobaciones = (det, M) => {
  const uno = d => {
    const i = M.findIndex(m => m.id === d.curso), out = [];
    if (d.examen) out.push(`Examen final${i >= 0 ? ` del curso ${i + 1}` : ''} aprobado en el servidor con ${d.examen.aciertos} de ${d.examen.total} el ${fecha(d.examen.fecha)}`);
    if (d.proyecto) out.push(`proyecto revisado ${d.proyecto.admin ? 'por el equipo de Elevate Academy' : `por ${d.proyecto.revisiones} ${d.proyecto.revisiones === 1 ? 'persona' : 'personas'} que aprobaron el curso`} y aprobado con la rúbrica el ${fecha(d.proyecto.fecha)}`);
    return out.join('; ');
  };
  return det && Array.isArray(det.cursos) ? det.cursos.map(uno) : det ? [uno(det)] : [];
};
/* URL de verificación pública (misma página, #verificar/<código>) */
export const urlVerificar = codigo => {try {const u = new URL(location.href); u.hash = '#verificar/' + codigo; u.search = ''; return u.toString()} catch (e) {return '#verificar/' + codigo}};

/* documento descargable del certificado (HTML autocontenido, imprimible) */
export const documentoCertificado = (c, M, ROUTES, url) => `<!doctype html><html lang="es"><head><meta charset="utf-8"><title>Certificado ${esc(c.codigo)} · Elevate Academy</title>
<style>body{font:16px/1.55 Georgia,serif;color:#111;max-width:760px;margin:48px auto;padding:0 24px}h1{font:700 30px/1.2 system-ui,sans-serif;margin:0 0 8px}
.k{font:600 13px/1 system-ui,sans-serif;letter-spacing:.08em;text-transform:uppercase;color:#335}.n{font-size:28px;margin:24px 0 4px}.cod{font:600 18px/1.4 ui-monospace,monospace}
ul{padding-left:20px}.p{margin-top:32px;font-size:13px;color:#444;border-top:1px solid #ccc;padding-top:12px}@media print{body{margin:0 auto}}</style></head><body>
<p class="k">Elevate Academy · Certificado verificable</p>
<h1>${esc(nombreObjetivo(c, M, ROUTES))}</h1>
<p>Certifica que</p><p class="n"><b>${esc(c.nombre)}</b></p>
<p>ha completado ${c.tipo === 'ruta' ? 'todos los cursos de esta ruta' : 'este curso'}${c.variante === 'negocio' ? ' en su variante sin código' : ''}, con estas comprobaciones:</p>
<ul>${comprobaciones(c.detalle, M).map(x => `<li>${esc(x)}.</li>`).join('')}</ul>
<p>Emitido el ${esc(fecha(c.emitido))}.</p>
<p>Código de verificación: <span class="cod">${esc(c.codigo)}</span><br>Compruébalo en: ${esc(url)}</p>
<p class="p">Elevate Academy es un programa de estudio a tu ritmo. Este certificado acredita lo que se indica arriba; no es un título oficial ni da créditos académicos. Quien lo tiene puede revocarlo: si la verificación dice que no existe, ya no es válido.</p>
</body></html>`;
