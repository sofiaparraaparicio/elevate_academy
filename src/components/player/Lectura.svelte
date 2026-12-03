<!-- Lectura en el reproductor: objetivo, apuntes (bloques con figuras y laboratorios), ejercicios del tema y final.
     El principio (texto sencillo) lo pinta Texto sin esperar a figs.js ni a content.css; el resto, Apuntes (aparte).
     Mientras llegan los apuntes del curso pinta un esqueleto del mismo tamaño aproximado (el título y los minutos ya
     están pintados por el reproductor con datos del índice: LCP rápido).
     Se completa sola al llegar al final después de desplazarse (como en la v5) y anuncia «Lectura completada».
     Publica el avance de lectura (pl.leido) para la raya de la barra inferior.
     Props: mi (curso), e (elemento lectura), ap (apuntes del curso o null), fallo (texto si no se han podido cargar), reintentar(). -->
<svelte:options css="injected" />
<script module>
  /* el resto de la lectura (y la hoja de los apuntes) se pide en cuanto se evalúa el reproductor, sin esperar */
  let AP = null;
  const pApuntes = typeof window === 'undefined' ? null : import('./Apuntes.svelte').then(m => (AP = m.default));
  pApuntes?.catch(() => {});
</script>

<script>
  import Texto, {corteTexto} from './Texto.svelte';
  import Skeleton from '../ui/Skeleton.svelte';
  import {A, cu, say} from '../../lib/store.svelte.js';
  import {pl} from './estado.svelte.js';
  import {IC} from './nucleo.js';
  let {mi, e, ap = null, fallo = '', reintentar} = $props();

  const tema = $derived(ap ? ap.temas[e.T.k] : null);
  const ej = $derived(ap && Array.isArray(ap.ejercicios) ? ap.ejercicios.map(z => Array.isArray(z) ? {q: z[0], s: z[1], t: null} : z && typeof z === 'object' ? z : null).filter(z => z && z.t === e.T.k) : []);
  const hecho = $derived(cu.eDone(mi, e));
  let art = $state(), fin = $state(), visto = false, listo = $state(false);
  let Apuntes = $state.raw(AP), falloAp = $state(false);
  if (!AP) pApuntes?.then(C => {Apuntes = C}).catch(() => {falloAp = true});
  const corte = $derived(tema ? corteTexto(tema.b) : 0);

  /* final de la lectura: se marca al verlo tras haberse desplazado (scrollY > 40) */
  const comprobar = () => {
    if (!visto || scrollY < 40) return;
    if (A.readToEnd(mi, e)) say('Lectura completada.');
  };
  $effect(() => {
    if (!fin || typeof IntersectionObserver === 'undefined') return;
    e; visto = false;
    const io = new IntersectionObserver(es => {visto = es.some(x => x.isIntersecting); comprobar()});
    io.observe(fin);
    return () => io.disconnect();
  });
  /* avance de lectura: de 0 (arriba del artículo) a 1 (final a la vista) */
  $effect(() => {
    if (!art) return;
    let raf = 0;
    const medir = () => {raf = 0; const r = art.getBoundingClientRect(), total = r.height - innerHeight * .6; pl.leido = total > 0 ? Math.max(0, Math.min(1, -r.top / total)) : 1; if (visto) comprobar()};
    const onScroll = () => {if (!raf) raf = requestAnimationFrame(medir)};
    raf = requestAnimationFrame(medir); addEventListener('scroll', onScroll, {passive: true}); addEventListener('resize', onScroll, {passive: true});
    return () => {removeEventListener('scroll', onScroll); removeEventListener('resize', onScroll); cancelAnimationFrame(raf); pl.leido = 0};
  });
</script>

{#if fallo}
  <div class="aviso" role="alert"><p>{fallo}</p><p><button type="button" class="reint" onclick={reintentar}>Volver a intentarlo</button></p></div>
{:else if !tema}
  <div class="sk" aria-hidden="true">
    <Skeleton lines={3} height="1.05em" />
    <Skeleton lines={7} height="1.05em" />
    <Skeleton variant="block" height="180px" />
    <Skeleton lines={6} height="1.05em" />
  </div>
  <p class="sr" role="status">Cargando los apuntes…</p>
{:else}
  <div class="lec" bind:this={art}>
    {#if tema.obj}<p class="obj"><span class="obj-k">Objetivo</span> {@html tema.obj}</p>{/if}
    <Texto blocks={tema.b.slice(0, corte)} />
    {#if Apuntes}<Apuntes blocks={tema.b.slice(corte)} curso={mi} class="v6-read" bind:listo />
    {:else if falloAp}<p class="aviso" role="alert">No se ha podido cargar el resto de la lectura. Comprueba la conexión y vuelve a cargar la página.</p>
    {:else if corte < tema.b.length}<div class="sk" aria-hidden="true"><Skeleton lines={6} height="1.05em" /><Skeleton variant="block" height="160px" /></div>{/if}
    {#if listo && ej.length}
      <section class="ejs" aria-labelledby="ej-h">
        <h2 id="ej-h" class="ap-h2">Ejercicios</h2>
        {#each ej as z, k}
          <div class="ex"><p><b>Ejercicio {k + 1}.</b> {@html z.q}</p><details><summary>Ver la solución</summary><div class="sol">{@html z.s}</div></details></div>
        {/each}
      </section>
    {/if}
  </div>
  {#if listo}
    <div class="fin" class:ok={hecho} bind:this={fin}>
      <svg viewBox="0 0 24 24" aria-hidden="true"><path d={hecho ? IC.check : IC.lectura} /></svg>
      <p>{#if hecho}<b>Lectura completada.</b> Sigue cuando quieras.{:else}<b>Final de la lectura.</b> Al llegar aquí se marca como completada.{/if}</p>
    </div>
  {/if}
{/if}

<style>
  .sk{display:grid;gap:var(--sp-6);margin-top:var(--sp-2)}
  .lec{max-width:68ch}
  .obj{margin:0 0 var(--sp-5);padding:var(--sp-3) var(--sp-4);border-left:3px solid var(--cyan2);background:var(--surf);border-radius:0 var(--r-m) var(--r-m) 0;color:var(--ink-2);font-size:var(--fs-md)}
  .obj-k{display:block;font:700 var(--fs-xs)/1.3 var(--font-text);letter-spacing:.08em;text-transform:uppercase;color:var(--muted);margin-bottom:2px}
  .ejs{margin-top:var(--sp-7)}
  .ap-h2{font-size:var(--fs-xl);line-height:var(--lh-snug);margin-bottom:var(--sp-3)}
  .fin{display:flex;align-items:center;gap:var(--sp-3);margin:var(--sp-7) 0 var(--sp-2);padding:var(--sp-4);border:1px dashed var(--rule-strong);border-radius:var(--r-l);color:var(--muted);font-size:var(--fs-sm);max-width:68ch}
  .fin b{color:var(--ink)}
  .fin svg{width:24px;height:24px;flex:none;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
  .fin.ok{border-style:solid;border-color:color-mix(in srgb,var(--ok) 40%,transparent);background:var(--ok-bg);color:var(--ink-2)}
  .fin.ok svg{color:var(--ok)}
  .aviso{padding:var(--sp-4);border:1px solid var(--warn);background:var(--warn-bg);border-radius:var(--r-m)}
  .aviso p+p{margin-top:var(--sp-3)}
  .reint{min-height:40px}
  @media (max-width:640px){.lec :global(.v6-read){font-size:1.0625rem}}
  @media (forced-colors:active){.obj,.fin{border:1px solid CanvasText}}
  @media print{.fin{display:none}}
</style>
