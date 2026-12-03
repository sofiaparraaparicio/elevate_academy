/* Movimiento de ELEVATE: acciones reutilizables (use:…) para que la web se sienta viva sin depender de la animación.
   Principio: «todo sube». Lo que entra, entra desde abajo; las cifras se construyen desde cero; nada se mueve de lado sin motivo.
   Reglas que cumplen todas:
   - Con «reducir movimiento» no hacen nada: el contenido está en su estado final desde el primer pintado.
   - Nunca ocultan contenido si el JS falla (las clases que esconden las pone el propio JS) ni lo que ya está en la primera
     pantalla al montar (no retrasan el LCP).
   - Solo animan transform / opacity (y un color en las cifras); el texto real sigue en el DOM para los lectores de pantalla.
   Acciones:
     use:revelar                 la pieza (o sus hijos, escalonados) sube y aparece al entrar en pantalla.
     use:revelar={{hijos: 'li'}} escalona los hijos que casan con el selector (60 ms entre uno y otro, hasta 8 pasos).
     use:contar                  la primera cifra del texto cuenta desde 0 al entrar en pantalla (y desde el valor anterior
                                 si cambia: pásale el valor, use:contar={valor}). Admite «72», «1.234», «3,5», «−47», «3/8».
     use:brillo={activo?}        luz suave que sigue al puntero sobre una tarjeta (variables --mx/--my; CSS en movimiento.css).
     use:enVista                 pone data-pausa mientras la pieza está fuera de pantalla o la pestaña oculta (fondos animados).
     use:alAparecer={fn}         llama a fn() una vez, la primera vez que la pieza se ve (lo usan Meter, Ring y Bullet).
   Utilidad: quieto() → true si hay que respetar «reducir movimiento» (o no hay IntersectionObserver). */

export const quieto = () => typeof window === 'undefined' || !('IntersectionObserver' in window) || matchMedia('(prefers-reduced-motion: reduce)').matches;

/* un observador compartido por umbral: barato con cientos de piezas */
const OBS = new Map();
const observar = (node, fn, margen = '0px 0px -8% 0px') => {
  let o = OBS.get(margen);
  if (!o) {
    const cbs = new WeakMap();
    o = {cbs, io: new IntersectionObserver(es => {for (const e of es) if (e.isIntersecting) {const f = cbs.get(e.target); if (f) {o.io.unobserve(e.target); cbs.delete(e.target); f()}}}, {rootMargin: margen})};
    OBS.set(margen, o);
  }
  o.cbs.set(node, fn); o.io.observe(node);
  return () => {o.io.unobserve(node); o.cbs.delete(node)};
};
const enPantalla = node => {const r = node.getBoundingClientRect(); return r.bottom > 0 && r.top < innerHeight && (r.width || r.height)};

export function alAparecer(node, fn) {
  if (quieto()) {fn?.(); return}
  if (enPantalla(node)) {requestAnimationFrame(() => fn?.()); return}
  const off = observar(node, () => fn?.(), '0px');
  return {destroy: off};
}

export function revelar(node, opts = {}) {
  if (quieto() || enPantalla(node)) return;
  const piezas = opts.hijos ? [...node.querySelectorAll(opts.hijos)] : [node];
  if (!piezas.length) return;
  piezas.forEach((p, i) => {p.classList.add('ea-rv'); p.style.setProperty('--rv-i', Math.min(i, 8))});
  let t = 0;
  const off = observar(node, () => {
    piezas.forEach(p => p.classList.add('ea-rv-in'));
    /* al terminar se quitan las clases: no estorban a los efectos al pasar el puntero */
    t = setTimeout(() => piezas.forEach(p => {p.classList.remove('ea-rv', 'ea-rv-in'); p.style.removeProperty('--rv-i')}), 1400);
  });
  return {destroy() {off(); clearTimeout(t)}};
}

/* cifras: el texto real no cambia (lectores de pantalla y pruebas leen el valor final); se pinta encima, con ::after */
const NUM = /[−-]?\d{1,3}(?:\.\d{3})+(?:,\d+)?|[−-]?\d+(?:,\d+)?/;
const leer = s => {
  const m = String(s).match(NUM); if (!m) return null;
  const t = m[0], dec = (t.split(',')[1] || '').length;
  return {pre: s.slice(0, m.index), post: s.slice(m.index + t.length), n: +t.replace(/−/, '-').replace(/\./g, '').replace(',', '.'), dec, grupos: t.includes('.')};
};
export function contar(node, _valor) {
  let raf = 0, previo = null, visto = false, off;
  const pinta = (desde) => {
    cancelAnimationFrame(raf);
    const p = leer(node.textContent); if (!p || quieto() || document.hidden) {node.classList.remove('ea-cuenta'); return}
    const a = desde ?? 0; if (a === p.n) return;
    const fmt = new Intl.NumberFormat('es-ES', {minimumFractionDigits: p.dec, maximumFractionDigits: p.dec, useGrouping: p.grupos ? 'always' : false});
    const dur = Math.min(1400, 700 + Math.abs(p.n - a) * 6), t0 = performance.now();
    node.style.setProperty('--cc', getComputedStyle(node).color);
    node.classList.add('ea-cuenta');
    const paso = now => {
      const k = Math.min(1, (now - t0) / dur), e = 1 - Math.pow(1 - k, 3), v = a + (p.n - a) * e;
      node.dataset.cuenta = p.pre + fmt.format(v).replace(/^-/, '−') + p.post;
      if (k < 1) raf = requestAnimationFrame(paso); else node.classList.remove('ea-cuenta');
    };
    raf = requestAnimationFrame(paso);
  };
  previo = leer(node.textContent)?.n ?? null;
  if (!quieto()) {
    if (enPantalla(node)) {visto = true; pinta(0)} else off = observar(node, () => {visto = true; pinta(0)}, '0px');
  }
  return {
    update() {queueMicrotask(() => {const ant = previo; previo = leer(node.textContent)?.n ?? null; if (visto && ant != null && previo != null && ant !== previo) pinta(ant)})},
    destroy() {cancelAnimationFrame(raf); off?.()}
  };
}

export function brillo(node, activo = true) {
  if (activo === false || typeof window === 'undefined' || !matchMedia('(hover: hover) and (pointer: fine)').matches) return;
  let raf = 0;
  const mueve = e => {cancelAnimationFrame(raf); raf = requestAnimationFrame(() => {const r = node.getBoundingClientRect(); node.style.setProperty('--mx', `${e.clientX - r.left}px`); node.style.setProperty('--my', `${e.clientY - r.top}px`)})};
  node.classList.add('ea-brillo');
  node.addEventListener('pointermove', mueve, {passive: true});
  return {destroy() {node.removeEventListener('pointermove', mueve); cancelAnimationFrame(raf)}};
}

export function enVista(node) {
  if (typeof window === 'undefined' || !('IntersectionObserver' in window)) return;
  let dentro = true;
  const pon = () => {if (!dentro || document.hidden) node.setAttribute('data-pausa', ''); else node.removeAttribute('data-pausa')};
  const io = new IntersectionObserver(([e]) => {dentro = e.isIntersecting; pon()});
  io.observe(node); document.addEventListener('visibilitychange', pon);
  return {destroy() {io.disconnect(); document.removeEventListener('visibilitychange', pon)}};
}
