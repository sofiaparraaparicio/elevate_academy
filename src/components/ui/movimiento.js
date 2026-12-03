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
     use:revelar={{hijos: 'li', inverso: true}} escalona del último al primero (una pila que se construye desde abajo).
     use:contar                  la primera cifra del texto cuenta desde 0 al entrar en pantalla (y desde el valor anterior
                                 si cambia: pásale el valor, use:contar={valor}). Admite «72», «1.234», «3,5», «−47», «3/8».
     use:brillo={activo?}        luz suave que sigue al puntero sobre una tarjeta (variables --mx/--my; CSS en movimiento.css).
     use:enVista                 pone data-pausa mientras la pieza está fuera de pantalla o la pestaña oculta (fondos animados).
     use:alAparecer={fn}         llama a fn() una vez, la primera vez que la pieza se ve (lo usan Meter, Ring y Bullet).
   Utilidad: quieto() → true si hay que respetar «reducir movimiento» (o no hay IntersectionObserver). */

export const quieto = () => typeof window === 'undefined' || !('IntersectionObserver' in window) || matchMedia('(prefers-reduced-motion: reduce)').matches;

/* Nada de getBoundingClientRect al montar (forzaría maquetaciones en cadena mientras se construye la vista y retrasaría el
   primer pintado): el primer aviso de IntersectionObserver dice si la pieza ya se ve. */
const OBS = new Map();
const observar = (node, fn, margen = '0px') => {
  let o = OBS.get(margen);
  if (!o) {
    const cbs = new Map();
    o = {cbs, io: new IntersectionObserver(es => {for (const e of es) {const f = cbs.get(e.target); if (f && f(e.isIntersecting, e) === true) {o.io.unobserve(e.target); cbs.delete(e.target)}}}, {rootMargin: margen})};
    OBS.set(margen, o);
  }
  o.cbs.set(node, fn); o.io.observe(node);
  return () => {o.io.unobserve(node); o.cbs.delete(node)};
};

export function alAparecer(node, fn) {
  if (quieto()) {fn?.(); return}
  const off = observar(node, dentro => {if (!dentro) return false; fn?.(); return true});
  return {destroy: off};
}

export function revelar(node, opts = {}) {
  if (quieto()) return;
  const piezas = opts.hijos ? [...node.querySelectorAll(opts.hijos)] : [node];
  if (opts.inverso) piezas.reverse();
  if (!piezas.length) return;
  const visto = new WeakSet(), ts = [];
  /* un observador por grupo: las piezas que entran a la vez se escalonan entre sí (60 ms, hasta 8 pasos) */
  const io = new IntersectionObserver(es => {
    const entran = [];
    for (const e of es) {
      const p = e.target;
      if (!visto.has(p)) {
        visto.add(p);
        /* primer aviso: lo que ya se ve se queda quieto (se pinta ya); lo de abajo se esconde (fuera de pantalla, no se nota) */
        if (e.isIntersecting) {io.unobserve(p); continue}
        p.classList.add('ea-rv'); continue;
      }
      if (e.isIntersecting) entran.push(p);
    }
    entran.sort((a, b) => piezas.indexOf(a) - piezas.indexOf(b)).forEach((p, k) => {
      io.unobserve(p);
      p.style.setProperty('--rv-i', Math.min(k, 8));
      p.classList.add('ea-rv-in');
      /* al terminar se quitan las clases: no estorban a los efectos al pasar el puntero */
      ts.push(setTimeout(() => {p.classList.remove('ea-rv', 'ea-rv-in'); p.style.removeProperty('--rv-i')}, 1300));
    });
  }, {rootMargin: '0px 0px -6% 0px'});
  piezas.forEach(p => io.observe(p));
  return {destroy() {io.disconnect(); ts.forEach(clearTimeout)}};
}

/* cifras: el texto real no cambia (lectores de pantalla y pruebas leen el valor final); se pinta encima, con ::after.
   Desde el primer pintado la cifra muestra su punto de partida (0) y cuenta cuando se ve. */
const NUM = /[\u2212-]?\d{1,3}(?:\.\d{3})+(?:,\d+)?|[\u2212-]?\d+(?:,\d+)?/;
const leer = s => {
  const m = String(s).match(NUM); if (!m) return null;
  const t = m[0], dec = (t.split(',')[1] || '').length;
  return {pre: s.slice(0, m.index), post: s.slice(m.index + t.length), n: +t.replace(/\u2212/, '-').replace(/\./g, '').replace(',', '.'), dec, grupos: t.includes('.')};
};
export function contar(node, _valor) {
  if (quieto()) return;
  let raf = 0, previo = null, visto = false;
  const texto = (p, v) => p.pre + new Intl.NumberFormat('es-ES', {minimumFractionDigits: p.dec, maximumFractionDigits: p.dec, useGrouping: p.grupos ? 'always' : false}).format(v).replace(/^-/, '\u2212') + p.post;
  const pinta = desde => {
    cancelAnimationFrame(raf);
    const p = leer(node.textContent);
    if (!p || document.hidden || desde === p.n) {node.classList.remove('ea-cuenta'); return}
    const dur = Math.min(1400, 700 + Math.abs(p.n - desde) * 6);
    let t0 = 0;
    node.dataset.cuenta = texto(p, desde); node.classList.add('ea-cuenta');
    const paso = now => {
      t0 ||= now;
      const k = Math.min(1, (now - t0) / dur), e = 1 - Math.pow(1 - k, 3);
      node.dataset.cuenta = texto(p, desde + (p.n - desde) * e);
      if (k < 1) raf = requestAnimationFrame(paso); else node.classList.remove('ea-cuenta');
    };
    raf = requestAnimationFrame(paso);
  };
  const p0 = leer(node.textContent);
  previo = p0?.n ?? null;
  if (p0 && p0.n !== 0) {node.dataset.cuenta = texto(p0, 0); node.classList.add('ea-cuenta')}
  const off = observar(node, dentro => {if (!dentro) return false; visto = true; pinta(0); return true});
  return {
    update() {queueMicrotask(() => {const ant = previo; previo = leer(node.textContent)?.n ?? null; if (visto && ant != null && previo != null && ant !== previo) pinta(ant)})},
    destroy() {cancelAnimationFrame(raf); off()}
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
