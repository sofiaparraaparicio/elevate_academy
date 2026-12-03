<!-- Maquetación de la aplicación: enlace de salto, cabecera (o barra mínima en modo foco), vista cargada bajo demanda,
     pie (solo cuando la vista está lista), región viva, momento de cierre y avisos de guardado.
     Ciclo de cada navegación: esqueleto → import() de la vista → load(ruta) opcional → pintar → título, foco en el h1 y
     posición (la guardada al volver atrás, el ancla pedida o arriba).
     Transición entre vistas: si el navegador tiene View Transitions y no se pide movimiento reducido, el cambio de vista va
     dentro de document.startViewTransition (la vista vieja se funde y la nueva sube; grupo «vista», CSS en movimiento.css).
     Mientras se carga la vista nueva sigue la vieja (aria-busy=true) y, si tarda más de 180 ms, sale el esqueleto y la vista
     llega con un fundido CSS (.ea-vista-entra). La primera vista no se anima (no retrasa el LCP). -->
<script>
  import {tick, untrack} from 'svelte';
  import Header from './components/Header.svelte';
  import FocusBar from './components/FocusBar.svelte';
  import Footer from './components/Footer.svelte';
  import Skeleton from './components/ui/Skeleton.svelte';
  import Closure from './components/ui/Closure.svelte';
  import {ruta, startRouter} from './lib/router.svelte.js';
  import {estado, cerrarCierre, applyTema, cu} from './lib/store.svelte.js';
  import {strip} from './lib/util.js';
  import {VIEWS} from './views/index.js';

  let View = $state(null), loadedKey = $state(''), ready = $state(false), error = $state('');
  /* busy: aria-busy (cargando la vista nueva); entra: la vista llega con fundido CSS (sin View Transitions o tras el esqueleto) */
  let busy = $state(true), entra = $state(false);
  const reduce = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  /* la vista recibe una copia fija de la ruta: no ve la ruta siguiente mientras se carga otra vista */
  let vr = $state.raw(null);
  let main = $state();
  const cache = new Map();

  applyTema();
  startRouter();

  /* foco y posición después de pintar */
  const place = async (r) => {
    await tick();
    await new Promise(res => requestAnimationFrame(() => res()));
    const h1 = main?.querySelector('h1');
    if (h1) {if (!h1.hasAttribute('tabindex')) h1.setAttribute('tabindex', '-1'); h1.focus({preventScroll: true})}
    const anchor = r.anchor && document.getElementById(r.anchor);
    if (r.restoreY != null) {
      const y = r.restoreY; window.scrollTo({top: y, behavior: 'instant'});
      /* el contenido puede crecer al cargar figuras o datos: reintenta un poco */
      for (const ms of [120, 400]) setTimeout(() => {if (Math.abs(scrollY - y) > 4 && document.documentElement.scrollHeight > y + innerHeight / 2) window.scrollTo({top: y, behavior: 'instant'})}, ms);
    } else if (anchor) {
      anchor.scrollIntoView({block: 'start', behavior: 'instant'});
      const t = anchor.matches('h1,h2,h3,h4,a,button,input') ? anchor : anchor.querySelector('h2,h3,h4') || anchor;
      if (!t.matches('a,button,input') && !t.hasAttribute('tabindex')) t.setAttribute('tabindex', '-1');
      t.focus({preventScroll: true});
    } else if (!r.sameView || r.name === 'player') window.scrollTo({top: 0, behavior: 'instant'});
  };

  $effect(() => {
    /* solo depende de ruta.seq: setTab() cambia ruta.tab sin navegar y no debe volver a montar la vista */
    const seq = ruta.seq;
    if (!seq) return;
    const r = untrack(() => ({...ruta}));
    if (untrack(() => r.sameView && loadedKey === r.key && View)) {vr = r; place(r); return}
    let cancel = false;
    const primera = untrack(() => !View);
    busy = true; error = '';
    /* la vista vieja se queda mientras llega la nueva; si tarda, esqueleto */
    let esqueleto = primera;
    const tEsq = primera ? 0 : setTimeout(() => {if (!cancel) {esqueleto = true; ready = false}}, 180);
    if (primera) ready = false;
    (async () => {
      try {
        const load = VIEWS[r.name]; if (!load) throw new Error('Vista desconocida: ' + r.name);
        const mod = cache.get(r.name) || await load(); cache.set(r.name, mod);
        if (mod.load) await mod.load(r);
        if (cancel || seq !== ruta.seq) return;
        clearTimeout(tEsq);
        const pon = () => {vr = r; View = mod.default; loadedKey = r.key; ready = true; busy = false};
        if (!primera && !esqueleto && document.startViewTransition && !reduce() && document.visibilityState === 'visible') {
          entra = false;
          const vt = document.startViewTransition(async () => {pon(); await tick()});
          vt.ready.catch(() => {}); vt.finished.catch(() => {});
          await vt.updateCallbackDone.catch(() => {if (!ready) pon()});
        } else {entra = !primera && !reduce(); pon()}
        await place(r);
      } catch (e) {if (!cancel) {clearTimeout(tEsq); console.error(e); error = 'No se ha podido cargar esta página. Comprueba la conexión y vuelve a intentarlo.'; ready = true; busy = false}}
    })();
    return () => {cancel = true; clearTimeout(tEsq)};
  });

  const modTitle = $derived(ruta.name === 'player' && ruta.el ? (cu.modOf(ruta.mi, ruta.el.mod)?.final ? 'Evaluación final' : strip(cu.modOf(ruta.mi, ruta.el.mod)?.t || '')) : '');
  const skip = e => {e.preventDefault(); const h = main?.querySelector('h1') || main; if (h && !h.hasAttribute('tabindex')) h.setAttribute('tabindex', '-1'); h?.focus(); h?.scrollIntoView({block: 'start'})};
</script>

<a class="skip" href="#view" onclick={skip}>Saltar al contenido</a>
{#if ruta.focus && ruta.name === 'player'}
  <FocusBar curso={ruta.mi} modulo={modTitle} salir="#modulo-{ruta.mi + 1}" />
{:else}
  <Header />
{/if}

{#if estado.lsWarn}
  <div class="warn" role="alert"><p><b>Tu avance no se puede guardar en este navegador.</b> El almacenamiento está bloqueado o lleno (modo privado, una política del navegador o una vista incrustada). Lo que hagas se perderá al cerrar la página salvo que tengas cuenta o <a href="#expediente/s-datos">exportes una copia</a>.</p></div>
{/if}

<main id="view" tabindex="-1" bind:this={main} class:focus={ruta.focus} aria-busy={busy || !ready}>
  {#if error}
    <section class="band"><div class="wrap"><h1>No se ha podido cargar</h1><p class="lead">{error}</p><p><a href={ruta.canon} onclick={() => location.reload()}>Volver a cargar</a></p></div></section>
  {:else if !ready || !View}
    <Skeleton variant="view" /><p class="sr" role="status">Cargando…</p>
  {:else}
    {#key loadedKey}<div class="vista" class:ea-vista-entra={entra}><View ruta={vr} /></div>{/key}
  {/if}
</main>

{#if ready && !ruta.focus}<Footer />{/if}

<div class="sr" role="status" aria-live="polite" aria-atomic="true">{estado.anuncio}</div>
{#if estado.pill}<p class="pill" role="status">{estado.pill}</p>{/if}
<Closure open={!!estado.cierre} titulo={estado.cierre?.titulo} cifra={estado.cierre?.cifra} frase={estado.cierre?.frase} accion={estado.cierre?.accion} href={estado.cierre?.href} onclose={cerrarCierre} />

<style>
  .skip{position:absolute;left:-999px;top:8px;z-index:99;background:var(--ink);color:var(--bg);padding:10px 14px;border-radius:var(--r-m);font-weight:700}
  .skip:focus{left:12px}
  main{display:block;min-height:calc(100vh - var(--nav-h));outline:none;view-transition-name:vista}
  main.focus{min-height:calc(100vh - 48px)}
  .warn{background:var(--warn-bg);color:var(--ink);border-bottom:1px solid var(--warn);padding:12px var(--gut);font-size:var(--fs-sm)}
  .pill{position:fixed;right:16px;bottom:16px;z-index:50;margin:0;padding:8px 14px;border-radius:var(--r-pill);background:var(--card-2);color:var(--ink);border:1px solid var(--rule-strong);box-shadow:var(--elev-2);font-size:var(--fs-xs);font-weight:600}
</style>
