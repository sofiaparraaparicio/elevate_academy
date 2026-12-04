<!-- Reproductor en modo foco (#modulo-N/<módulo>/<elemento>): un elemento por pantalla, índice «Material del curso» a la
     izquierda (≥ 1000 px; por debajo, en una hoja que se abre desde la barra inferior) y barra inferior
     «Anterior · Marcar como completado · Siguiente».
     Carga: el antetítulo y el título salen del índice (sin esperar a nada); los apuntes del curso se piden en load() sin
     esperar y se pintan dentro (la lectura es el LCP). El índice, la barra y el cuerpo de los demás tipos son fragmentos
     aparte que se piden al montar y se precargan en reposo: no retrasan la lectura.
     Comportamiento: A.visit al abrir cada elemento (Reanudar), la lectura se completa al llegar al final, App sube arriba al
     pasar de elemento y restaura la posición al volver atrás, y los cierres (módulo y curso completados) con celebrar().
     El estilo va inyectado en el JS (css="injected"): una hoja aparte haría esperar al import() de la vista. -->
<svelte:options css="injected" />
<script module>
  import {cargarApuntes, datos} from '../lib/store.svelte.js';
  /* empieza a traer los apuntes del curso antes de montar la vista; no espera (App pinta ya el título) */
  export function load(r) {
    const p = cargarApuntes(datos.M[r.mi].id); p.catch(() => {});
    /* en una lectura, espera un poco a los apuntes (ya precargados): título y texto salen en el mismo pintado */
    if (r.el && r.el.type === 'lectura') return Promise.race([p.catch(() => {}), new Promise(res => setTimeout(res, 120))]);
  }
  const LAZY = {
    barra: () => import('../components/player/Barra.svelte'),
    indice: () => import('../components/player/Indice.svelte'),
    practica: () => import('../components/player/Practica.svelte'),
    quiz: () => import('../components/player/Calificado.svelte'),
    examen: () => import('../components/player/Examen.svelte'),
    lab: () => import('../components/player/LabEl.svelte'),
    cuaderno: () => import('../components/player/Cuaderno.svelte'),
    recurso: () => import('../components/player/Recurso.svelte'),
    proyecto: () => import('../components/player/Proyecto.svelte')
  };
  const CACHE = {}, PEND = {};
  const traer = n => CACHE[n] ? Promise.resolve(CACHE[n]) : PEND[n] || (PEND[n] = LAZY[n]().then(m => (CACHE[n] = m.default)).finally(() => {delete PEND[n]}));
</script>

<script>
  import {untrack} from 'svelte';
  import {A, apuntes, cu} from '../lib/store.svelte.js';
  import Lectura from '../components/player/Lectura.svelte';
  import Skeleton from '../components/ui/Skeleton.svelte';
  import {pl} from '../components/player/estado.svelte.js';
  import {IC, icoKey, vecinos, posEnModulo, modNombre, titulo} from '../components/player/nucleo.js';
  import {etype} from '../lib/curso.js';
  import {dur, strip} from '../lib/util.js';

  /* movimiento mínimo (el reproductor es para leer): al pasar de elemento, el nuevo sube un poco y aparece (Web Animations,
     sin tocar el DOM); el primero no se anima (es el LCP). Con movimiento reducido, nada. */
  let art = $state(), primero = true;
  $effect(() => {
    e;
    if (primero) {primero = false; return}
    const a = untrack(() => art);
    if (a && !matchMedia('(prefers-reduced-motion: reduce)').matches) a.animate([{opacity: 0, transform: 'translate3d(0,12px,0)'}, {opacity: 1, transform: 'none'}], {duration: 360, easing: 'cubic-bezier(.22,1,.36,1)'});
  });

  let {ruta} = $props();
  /* la vista se monta de nuevo al cambiar de curso (clave «player:N»): mi no cambia dentro */
  const mi = $derived(ruta.mi), mid = $derived(datos.M[mi].id);
  const e = $derived(ruta.el);
  /* lo que comparten las partes que se cargan aparte; va por props (r), no por import ni contexto: si esas partes
     importaran módulos de este fragmento (o «svelte»), Rollup los metería aquí y Player dejaría de ser la fachada de
     su fragmento, y la precarga de index.html no lo encontraría (ver nucleo.js) */
  /* los cierres (momentos de celebración) se cargan aparte: no hacen falta para el primer pintado */
  const cierres = () => import('../components/player/cierres.js');
  const r = {pl, IC, icoKey, modNombre, cierreAprobado: (...a) => cierres().then(c => c.cierreAprobado(...a))};

  /* fragmentos bajo demanda */
  let comps = $state.raw({...CACHE}), falloComp = $state('');
  const pedir = n => {if (comps[n]) return; traer(n).then(C => {comps = {...comps, [n]: C}}).catch(() => {falloComp = 'No se ha podido cargar esta parte. Comprueba la conexión y vuelve a intentarlo.'})};
  pedir('barra');
  $effect(() => {if (pl.escritorio) pedir('indice')});
  $effect(() => {const t = e.type; if (t !== 'lectura') pedir(t)});
  /* en reposo, el resto de partes: pasar de un tipo de elemento a otro no espera a la red */
  $effect(() => {
    const idle = window.requestIdleCallback || (f => setTimeout(f, 2000));
    const id = idle(() => {Object.keys(LAZY).forEach(n => traer(n).catch(() => {})); cierres().catch(() => {})});
    return () => (window.cancelIdleCallback || clearTimeout)(id);
  });

  /* apuntes del curso (texto de lecturas y preguntas, rúbrica) */
  let fallo = $state('');
  const cargar = () => {fallo = ''; cargarApuntes(datos.M[ruta.mi].id).catch(() => {fallo = 'No se han podido cargar los apuntes de este curso. Comprueba la conexión y vuelve a intentarlo.'})};
  cargar();
  const ap = $derived(apuntes(mid));

  /* abrir un elemento: el curso pasa a «en curso» y alimenta «Reanudar» */
  /* después del primer pintado: el cambio de avance repinta la vista y no debe retrasar el LCP */
  $effect(() => {const x = e, i = mi; let t = 0; const raf = requestAnimationFrame(() => {t = setTimeout(() => A.visit(i, x))}); return () => {cancelAnimationFrame(raf); clearTimeout(t)}});

  const v = $derived(vecinos(mi, e));
  const pos = $derived(posEnModulo(mi, e));
  const hecho = $derived(cu.eDone(mi, e));
  const t = $derived(titulo(mi, e));
  const kicker = $derived.by(() => {
    const p = pos, parts = [];
    if (p) parts.push(p.md.final ? 'Evaluación final' : `${modNombre(mi, p.md)}${e.type === 'quiz' ? ': ' + strip(p.md.t) : ''}`);
    if (p && !p.md.final) parts.push(`${p.k} de ${p.n}`);
    if (!['practica', 'quiz', 'examen'].includes(e.type)) parts.push(etype(e) + (e.type === 'cuaderno' ? ' ejecutable' : ''));
    if (e.type !== 'proyecto' && e.type !== 'examen') parts.push(dur(e.min));
    return parts.join(' · ');
  });

  /* cierres: módulo o curso que pasan a completados mientras estás aquí (los cuestionarios llaman a cierreAprobado) */
  let prev = null;
  $effect(() => {
    const c = cu.courseStat(mi);
    const now = c.st.mods.map(md => !md.final && md.els.some(x => c.scope.includes(x)) && cu.modDone(mi, md, c)), sup = c.sup;
    const antes = prev; prev = {mods: now, sup};
    if (!antes) return;
    const nuevos = c.st.mods.filter((md, j) => now[j] && !antes.mods[j]), i = mi, x = e, id = mid;
    if (sup && !antes.sup) cierres().then(k => {if (k.cierreCurso(i)) nuevos.forEach(md => A.celebrate(`modulo:${id}:${md.id}`))});
    else if (nuevos.length) cierres().then(k => nuevos.forEach(md => k.cierreModulo(i, md, x)));
  });

  /* impresión: soluciones desplegadas */
  $effect(() => {
    let opened = [];
    const before = () => {opened = [...document.querySelectorAll('.el details:not([open])')]; opened.forEach(d => d.open = true)};
    const after = () => {opened.forEach(d => d.open = false); opened = []};
    addEventListener('beforeprint', before); addEventListener('afterprint', after);
    return () => {removeEventListener('beforeprint', before); removeEventListener('afterprint', after)};
  });
</script>

<div class="pl" class:con-lado={pl.escritorio}>
  {#if pl.escritorio}
    <aside class="lado" aria-label="Material del curso" data-scroll>
      {#if comps.indice}{@const Indice = comps.indice}<Indice {mi} {r} actual={e} />
      {:else}<div class="lado-sk" aria-hidden="true"><Skeleton lines={2} /><Skeleton variant="block" height="64px" /><Skeleton lines={8} /></div>{/if}
    </aside>
  {/if}
  <div class="col">
    <article class="el" aria-labelledby="el-t" bind:this={art}>
      <header class="cab">
        <p class="kicker">
          <svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d={IC[icoKey(e)]} /></svg>
          <span>{kicker}</span>
          {#if hecho}<span class="ok"><svg viewBox="0 0 24 24" aria-hidden="true"><path d={IC.check} pathLength="1" /></svg>{e.type === 'quiz' || e.type === 'examen' || e.type === 'proyecto' ? 'Aprobado' : 'Completado'}</span>{/if}
        </p>
        <h1 id="el-t">{#if e.type === 'lectura'}{@html e.T.t.t}{:else}{t}{/if}</h1>
        {#if e.type === 'practica'}<p class="sub">Sobre la lectura «{strip(e.T.t.t)}». Sin nota: sirve para comprobar que lo has entendido.</p>{/if}
      </header>
      {#key e}
        {#if e.type === 'lectura'}
          <Lectura {mi} {e} {ap} {fallo} reintentar={cargar} />
        {:else if falloComp && !comps[e.type]}
          <p class="aviso" role="alert">{falloComp}</p>
        {:else if comps[e.type]}
          {@const C = comps[e.type]}<C {mi} {e} {r} {ap} {fallo} reintentar={cargar} />
        {:else}
          <div class="sk" aria-hidden="true"><Skeleton lines={3} /><Skeleton variant="block" height="220px" /></div>
        {/if}
      {/key}
    </article>
    {#if comps.barra}{@const Barra = comps.barra}<Barra {mi} {e} {r} prev={v.prev} next={v.next} {hecho} />
    {:else}<div class="barra-res" aria-hidden="true"></div>{/if}
  </div>
</div>

<style>
  .pl{display:grid;grid-template-columns:minmax(0,1fr);min-height:calc(100dvh - 48px)}
  .pl.con-lado{grid-template-columns:clamp(280px,24vw,340px) minmax(0,1fr)}
  .lado{position:sticky;top:48px;height:calc(100dvh - 48px);overflow:auto;overscroll-behavior:contain;background:var(--surf);border-right:1px solid var(--rule);scrollbar-width:thin}
  .lado-sk{display:grid;gap:var(--sp-5);padding:var(--sp-5)}
  .col{display:flex;flex-direction:column;min-width:0}
  .el{flex:1;width:100%;max-width:calc(760px + 2 * var(--gut));margin-inline:auto;padding:clamp(24px,4vw,48px) var(--gut) var(--sp-7)}
  .cab{margin-bottom:var(--sp-5)}
  .kicker{margin-bottom:var(--sp-3)}
  .kicker > *{vertical-align:middle}
  .ic{width:18px;height:18px;margin-right:6px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
  .ok{display:inline-flex;align-items:center;gap:4px;margin-left:10px;color:var(--ok);letter-spacing:.04em;white-space:nowrap}
  .ok svg{width:16px;height:16px;fill:none;stroke:currentColor;stroke-width:2.6;stroke-linecap:round;stroke-linejoin:round}
  .ok{animation:ok-sube .5s var(--ease-press) backwards}
  .ok path{stroke-dasharray:1;animation:ok-trazo .45s var(--ease-out) .12s backwards}
  @keyframes ok-sube{from{opacity:0;transform:translateY(6px) scale(.9)}}
  @keyframes ok-trazo{from{stroke-dashoffset:1}}
  @media (prefers-reduced-motion:reduce){.ok,.ok path{animation:none}}
  h1{font-size:var(--fs-2xl);line-height:var(--lh-snug);letter-spacing:-.015em;max-width:30ch;scroll-margin-top:64px}
  .sub{margin-top:var(--sp-3);color:var(--muted);max-width:62ch}
  .sk{display:grid;gap:var(--sp-5)}
  .aviso{padding:var(--sp-4);border:1px solid var(--warn);background:var(--warn-bg);border-radius:var(--r-m)}
  .barra-res{height:52px;flex:none}
  @media (min-width:1000px){.barra-res{height:64px}}
  @media (max-height:480px){.barra-res{height:0}}
  @media (forced-colors:active){.lado{border-right:1px solid CanvasText}}
  @media print{.lado,.barra-res{display:none}.pl,.pl.con-lado{display:block}.el{max-width:none;padding:0}}
</style>
