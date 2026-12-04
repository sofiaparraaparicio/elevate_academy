<!-- Tarjeta ligera de un curso en el Programa: número, nivel, horas, módulos, medidor y una sola acción según el estado.
     Toda la fila es pulsable (enlace estirado al curso); el botón lleva a «Reanudar» o «Empezar» cuando toca.
     Props: mi (0–7), activo (lleva el único botón principal de la lista). -->
<script>
  import {datos, cu} from '../../lib/store.svelte.js';
  import Meter from '../ui/Meter.svelte';
  import Badge from '../ui/Badge.svelte';
  import Button from '../ui/Button.svelte';
  import {estadoCurso, hS, nMods} from './util.js';
  let {mi, activo = false} = $props();
  const m = $derived(datos.M[mi]);
  const s = $derived(estadoCurso(mi, activo));
  const nm = $derived(nMods(mi));
  const tid = $derived('cc-t-' + m.id);
</script>

<li class="fila {s.key}" class:activo id="cc-{m.id}">
  <span class="n num-f" aria-hidden="true">{mi + 1}</span>
  <div class="cuerpo">
    <h3 class="t" id={tid}><a class="stretch" href="#modulo-{mi + 1}"><span class="sr">Curso {mi + 1}: </span>{@html m.title}</a></h3>
    <p class="meta">
      <span>{s.c.st.nivel}</span><span>{hS(cu.horasCurso(mi))}</span><span>{nm} {nm === 1 ? 'módulo' : 'módulos'}</span>
      {#if s.key === 'out'}<span class="op">Fuera de tu ruta · optativo</span>{/if}
    </p>
  </div>
  <div class="prog">
    {#if s.key === 'done'}
      <Badge tone="ok" />
    {:else if s.key === 'started'}
      <Meter value={s.c.pct} label="Progreso del curso {mi + 1}" size="sm" />
      <span class="st">{s.c.pct} %</span>
    {:else if s.key === 'new'}
      <span class="st nuevo">Sin empezar</span>
    {/if}
  </div>
  <div class="acc" class:sec={s.variant !== 'primary' && s.key !== 'started'}>
    <Button href={s.href} variant={s.variant} size={s.variant === 'primary' ? 'md' : 'sm'} aria-describedby={tid}>{s.accion}{#if s.variant === 'tertiary' && s.key === 'started'}<span aria-hidden="true">&nbsp;→</span>{/if}</Button>
  </div>
</li>

<style>
  .fila{position:relative;display:grid;grid-template-columns:40px minmax(0,1fr) minmax(140px,220px) minmax(168px,max-content);align-items:center;gap:var(--sp-2) var(--sp-5);
    padding:14px var(--sp-4);border-bottom:1px solid var(--rule);transition:background-color var(--t-fast)}
  /* barra de acento que sube al pasar el puntero (y fija en el curso activo) */
  .fila::before{content:"";position:absolute;left:0;top:8px;bottom:8px;width:3px;border-radius:0 3px 3px 0;background:linear-gradient(0deg,#0066FF,#00D9FF);transform:scaleY(0);transform-origin:bottom;transition:transform var(--t-med) var(--ease-rise);pointer-events:none}
  .fila:hover::before,.activo::before{transform:none}
  .n{transition:transform var(--t-med) var(--ease-press)}
  .fila:hover .n{transform:translateY(-2px)}
  @media (forced-colors:active){.fila::before{display:none}}
  .fila:hover{background:color-mix(in srgb,var(--tint) 55%,transparent)}
  .fila:has(a.stretch:focus-visible){outline:3px solid var(--focus);outline-offset:-3px}
  .activo{background:color-mix(in srgb,var(--tint) 70%,transparent)}
  .n{display:grid;place-items:center;width:40px;height:40px;border-radius:var(--r-m);background:var(--surf);border:1px solid var(--rule);color:var(--muted);font-weight:600}
  .activo .n,.started .n{background:var(--band);border-color:var(--band);color:#fff}
  .done .n{background:var(--ok-bg);border-color:transparent;color:var(--ok)}
  .t{font-size:var(--fs-md);line-height:var(--lh-snug);letter-spacing:-.01em}
  .t a{color:var(--ink);text-decoration:none}
  .t a:hover{text-decoration:underline}
  .stretch::after{content:"";position:absolute;inset:0}
  .stretch:focus-visible{outline:none}
  .meta{display:flex;flex-wrap:wrap;gap:2px 0;margin-top:2px;font-size:var(--fs-xs);color:var(--muted)}
  .meta span+span::before{content:"·";margin:0 6px}
  .op{color:var(--ink-2)}
  .prog{display:grid;grid-template-columns:minmax(0,1fr) 7.5ch;align-items:center;gap:10px;font-size:var(--fs-xs);color:var(--ink-2)}
  .prog :global(.badge){grid-column:1/-1;justify-self:start}
  .st{font-weight:600;font-variant-numeric:tabular-nums;text-align:right;white-space:nowrap}
  .st.nuevo{grid-column:1/-1;text-align:left;font-weight:500;color:var(--muted)}
  .acc{position:relative;z-index:1;display:flex;justify-content:flex-end}
  .out{opacity:.92}
  .out .t a{color:var(--ink-2)}
  @media (max-width:820px){
    .fila{grid-template-columns:40px minmax(0,1fr);row-gap:var(--sp-2)}
    .prog,.acc{grid-column:2}
    .acc{justify-content:flex-start}
    .prog{max-width:360px}
    .acc.sec{display:none}
    .fila{padding:12px var(--sp-3)}
  }
  @media (forced-colors:active){.activo{outline:2px solid Highlight;outline-offset:-2px}.n{border:1px solid CanvasText}}
</style>
