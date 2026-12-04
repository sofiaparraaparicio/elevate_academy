<!-- Barra inferior del reproductor: [Índice] · Anterior · Marcar como completado (o el estado) · Siguiente.
     - Durante un intento calificado: «3 de 5 respondidas · Enviar» (principal) y «Siguiente» pasa a terciario.
     - Si el contenido tiene su propio principal («Seguir», «Empezar…»), «Siguiente» pasa a secundario.
     - Botones de icono + texto corto que no se parten: con poco ancho (o texto al 200 %) los textos pasan a solo lectores
       de pantalla (@container en em) y la fila puede envolver.
     - Móvil: 52 px; con la barra de foco (48 px) suman ≤ 12 % de 844 px. Si la pantalla es más baja, la barra se esconde
       al bajar y vuelve al subir, al llegar al final o al enfocarla. Con 480 px de alto o menos deja de ser fija.
     - En móvil y tableta el índice es una hoja (Sheet) que entra por la izquierda con el elemento actual a la vista.
     Props: mi, e, prev, next, hecho, r (lo compartido del reproductor: pl, IC…). -->
<script>
  import {onMount} from 'svelte';
  import Button from '../ui/Button.svelte';
  import Badge from '../ui/Badge.svelte';
  import Sheet from '../ui/Sheet.svelte';
  import Indice from './Indice.svelte';
  import {A, cu, say} from '../../lib/store.svelte.js';
  let {mi, e, prev = null, next = null, hecho = false, r} = $props();
  const {pl, IC} = $derived(r);

  const manual = $derived(e.type === 'lectura' || e.type === 'lab' || e.type === 'recurso' || e.type === 'cuaderno');
  const marcar = () => {const on = !hecho; A.markElement(mi, e, on); say(on ? 'Marcado como completado.' : 'Marcado como pendiente.')};

  /* índice en hoja (móvil y tableta) */
  let abierto = $state(false), usado = $state(false);
  const abrir = () => {usado = true; abierto = true};
  $effect(() => {if (pl.escritorio) abierto = false});

  /* esconder al bajar solo cuando las barras fijas pasarían del 12 % de la pantalla */
  let nav = $state(), oculta = $state(false);
  onMount(() => {
    let last = scrollY;
    const bajo = matchMedia('(max-height: 480px)');
    const on = () => {
      const y = scrollY, need = !pl.escritorio && !bajo.matches && nav && (48 + nav.offsetHeight) > innerHeight * .12;
      if (!need || pl.intento || nav.contains(document.activeElement)) {oculta = false; last = y; return}
      const fin = y + innerHeight >= document.documentElement.scrollHeight - 96;
      if (fin || y < 64) oculta = false; else if (y > last + 8) oculta = true; else if (y < last - 8) oculta = false;
      if (Math.abs(y - last) > 8) last = y;
    };
    addEventListener('scroll', on, {passive: true}); addEventListener('resize', on, {passive: true});
    return () => {removeEventListener('scroll', on); removeEventListener('resize', on)};
  });
  /* al cambiar de elemento vuelve a verse */
  $effect(() => {e; oculta = false});
</script>

{#snippet ico(d, cls = '')}<svg class="i {cls}" viewBox="0 0 24 24" aria-hidden="true"><path {d} pathLength={cls === 'chk' ? 1 : undefined} /></svg>{/snippet}

<nav class="barra" class:oculta class:intento={!!pl.intento} bind:this={nav} aria-label="Navegación entre elementos" onfocusin={() => (oculta = false)}>
  {#if e.type === 'lectura'}<i class="leido" class:vacio={pl.leido <= 0} style="width:{Math.round(pl.leido * 1000) / 10}%" aria-hidden="true"></i>{/if}
  <div class="fila">
    {#if !pl.escritorio}
      <Button variant="secondary" class="b-ind" onclick={abrir} aria-haspopup="dialog" aria-expanded={abierto}>
        {#snippet icon()}{@render ico(IC.menu)}{/snippet}<span class="l2">Índice</span><span class="sr"> del curso: material del curso</span>
      </Button>
    {/if}
    {#if prev}
      <Button variant="secondary" href={cu.elLink(mi, prev)} class="b-prev" rel="prev">
        {#snippet icon()}{@render ico(IC.prev)}{/snippet}<span class="l1">Anterior</span><span class="sr">: {prev.title}</span>
      </Button>
    {:else}<span class="hueco" aria-hidden="true"></span>{/if}

    <div class="centro">
      {#if pl.intento}
        <p class="cuenta" aria-live="off"><b>{pl.intento.respondidas}</b> de {pl.intento.total}<span class="l1"> respondidas</span></p>
      {:else if manual}
        <Button variant="secondary" pressed={hecho} onclick={marcar} class="b-marca" data-mark>
          {#snippet icon()}{@render ico(IC.check, 'chk')}{/snippet}{#if hecho}Completado{:else}<span class="l3">Marcar como completado</span><span class="l3c" aria-hidden="true">Completar</span>{/if}
        </Button>
      {:else if hecho}
        <Badge tone="ok">{e.type === 'practica' ? 'Hecho' : 'Aprobado'}</Badge>
      {:else}
        <p class="estado"><span class="e1">{e.type === 'practica' ? 'Se completa al responder' : 'Se completa al aprobar'}</span><span class="e2">{e.type === 'practica' ? 'Al responder' : 'Al aprobar'}</span></p>
      {/if}
    </div>

    {#if pl.intento}
      {#if next}
        <Button variant="tertiary" href={cu.elLink(mi, next)} class="b-next" rel="next">
          <span class="l1">Siguiente</span><span class="sr">: {next.title}. Tu intento queda guardado sin enviar</span>{@render ico(IC.next)}
        </Button>
      {/if}
      <Button onclick={() => pl.intento?.enviar()} class="b-env">Enviar{#if pl.intento.aviso}<span class="l1"> igualmente</span>{/if}</Button>
    {:else if next}
      <Button variant={pl.propio ? 'secondary' : 'primary'} href={cu.elLink(mi, next)} class="b-next" rel="next">
        <span class="l0">Siguiente</span><span class="sr">: {next.title}</span>{@render ico(IC.next)}
      </Button>
    {:else}
      <Button variant={pl.propio ? 'secondary' : 'primary'} href="#modulo-{mi + 1}/calificaciones" class="b-next">
        <span class="l0">Calificaciones</span><span class="sr"> del curso</span>{@render ico(IC.next)}
      </Button>
    {/if}
  </div>
</nav>

{#if usado}
  <Sheet bind:open={abierto} titulo="Material del curso" side="left">
    <Indice {mi} {r} actual={e} enHoja visible={abierto} onnavega={() => (abierto = false)} />
  </Sheet>
{/if}

<style>
  .barra{position:sticky;bottom:0;z-index:30;container-type:inline-size;background:color-mix(in srgb,var(--bg) 94%,transparent);border-top:1px solid var(--rule);
    padding:6px max(12px,env(safe-area-inset-right,0px)) calc(6px + env(safe-area-inset-bottom,0px)) max(12px,env(safe-area-inset-left,0px));
    transition:transform var(--t-med) var(--ease-out);box-shadow:0 -8px 24px -18px rgba(11,19,32,.35)}
  .barra.oculta{transform:translateY(calc(100% + 2px))}
  .leido{position:absolute;left:0;top:-1px;height:2px;background:linear-gradient(90deg,#0066FF,#00D9FF);transition:width var(--t-fast) linear}
  /* punta luminosa: la barra de lectura está viva */
  .leido::after{content:"";position:absolute;right:-3px;top:-2px;width:6px;height:6px;border-radius:50%;background:#00D9FF;box-shadow:0 0 10px 2px color-mix(in srgb,#00D9FF 70%,transparent)}
  .leido.vacio::after{display:none}
  /* «Completado»: el check se dibuja y el botón da un pequeño salto */
  .barra :global(.b-marca[aria-pressed=true]){animation:marca .4s var(--ease-press)}
  .barra :global(.b-marca[aria-pressed=true] .chk path){stroke-dasharray:1;animation:trazo .45s var(--ease-out) .05s backwards}
  @keyframes marca{50%{transform:scale(1.05)}}
  @keyframes trazo{from{stroke-dashoffset:1}}
  @media (prefers-reduced-motion:reduce){.barra :global(.b-marca[aria-pressed=true]),.barra :global(.b-marca[aria-pressed=true] .chk path){animation:none}}
  .fila{display:flex;flex-wrap:nowrap;align-items:center;gap:8px;max-width:calc(760px + 2 * var(--gut));margin-inline:auto}
  .centro{flex:1 1 auto;display:flex;justify-content:center;min-width:0}
  .hueco{width:40px;flex:none}
  .i{width:20px;height:20px;fill:none;stroke:currentColor;stroke-width:2.2;stroke-linecap:round;stroke-linejoin:round}
  .cuenta{font-size:var(--fs-sm);color:var(--ink-2);white-space:nowrap;font-variant-numeric:tabular-nums}
  .cuenta b{font-family:var(--font-disp);font-size:var(--fs-lg);color:var(--ink)}
  .estado{font-size:var(--fs-xs);color:var(--muted);text-align:center;line-height:1.3}
  .l3c,.e2{display:none}
  /* botones compactos: 40 px (objetivo táctil de barra compacta) */
  .barra :global(.btn){min-height:40px;padding:6px 14px}
  .barra :global(.b-marca[aria-pressed=true]){background:var(--ok-bg);border-color:color-mix(in srgb,var(--ok) 55%,transparent);color:var(--ok)}
  .barra :global(.b-next .t){display:inline-flex;align-items:center;gap:6px}
  .barra :global(.b-env){min-width:96px}
  @media (min-width:1000px){.barra{padding-block:10px}.barra :global(.btn){min-height:44px;padding-inline:18px}.hueco{width:44px}}
  /* ancho del contenedor en em: con texto grande los textos pasan antes a solo icono */
  @container (max-width:44em){.l2{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}.barra :global(.b-ind){padding-inline:10px}}
  @container (max-width:36em){.l3{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}.l3c,.e2{display:inline}.e1{display:none}}
  @container (max-width:30em){
    .l1{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}
    .fila{gap:6px}
    .barra :global(.btn){padding-inline:10px}
    .barra :global(.b-prev),.barra :global(.b-ind){padding-inline:9px}
  }
  @container (max-width:21em){.l3c{display:none}.barra :global(.b-marca){padding-inline:9px}}
  @container (max-width:14em){.fila{flex-wrap:wrap}.l0{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}}
  @media (max-height:480px){.barra{position:static;transform:none;box-shadow:none}}
  @media (forced-colors:active){.barra{border-top:1px solid CanvasText}.leido{background:Highlight;forced-color-adjust:none}}
  @media print{.barra{display:none}}
</style>
