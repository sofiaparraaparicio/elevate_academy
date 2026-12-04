<!-- Recurso externo (vídeo, curso externo, libro, artículo…) dentro del curso: etiquetas (tipo, de pago, obligatorio u
     optativo, horas), autoría y nota, «Abrir en …» como acción principal, partes con casillas (el avance cuenta por
     partes) y «Ya lo domino». Se completa con «Marcar como completado» en la barra o al marcar todas las partes.
     Props: mi, e (elemento recurso), r (lo compartido del reproductor: pl, IC). -->
<script>
  import Button from '../ui/Button.svelte';
  import Chip from '../ui/Chip.svelte';
  import {A, cu, g, datos, say, textos, cargarTextos} from '../../lib/store.svelte.js';
  cargarTextos();
  import {recLabel} from '../../lib/curso.js';
  import {fmt, NB} from '../../lib/util.js';
  let {mi, e, r} = $props();
  const {pl, IC} = $derived(r);
  const it = $derived(e.it);
  const cs = $derived(!!it.url && it.url.includes('coursera.org'));
  const host = $derived.by(() => {try {return it.url ? new URL(it.url).hostname.replace(/^www\./, '') : ''} catch (er) {return ''}});
  const ps = $derived(cu.partsOf(it));
  const hechas = $derived(cu.partsDone(it));
  const er = $derived(cu.estadoRecurso(it));
  const req = $derived(er.req);
  const known = $derived(!!g('known:' + it.id) && cu.studied(it) < 1);
  const parte = (j, on) => {A.markPart(it.id, j, on); say(on ? `Parte ${j + 1} hecha.` : `Parte ${j + 1} pendiente.`)};
  $effect(() => {pl.propio = !!it.url; return () => {pl.propio = false}});
</script>

<div class="rec">
  <p class="tags">
    {#if cs}<Chip tone="accent">Curso en Coursera{it.pago ? ' · de pago' : ''}</Chip>{:else}<Chip>{recLabel(it)}</Chip>{#if it.pago}<Chip tone="warn">De pago</Chip>{/if}{/if}
    <Chip tone={req ? 'dark' : 'default'}>{er.etq}</Chip>
    <Chip>≈{NB}{fmt(it.h, 1)}{NB}h</Chip>
  </p>
  {#if er.alt}<p class="alt">{er.alt}</p>{/if}
  {#if it.by}<p class="by">{it.by}</p>{/if}
  {#if textos.cargados && it.note}<p class="note">{it.note}</p>{/if}
  {#if it.url}
    <div class="acts">
      <Button href={it.url} target="_blank" rel="noopener">
        Abrir en {host || 'la web'}<span class="sr"> (se abre en otra pestaña)</span>
        {#snippet icon()}<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d={IC.ext} /></svg>{/snippet}
      </Button>
    </div>
  {/if}
  {#if textos.cargados && it.links}<p class="xl">{#each it.links as [l, u]}<a href={u} target="_blank" rel="noopener">{l}<span class="sr"> (se abre en otra pestaña)</span></a>{/each}</p>{/if}

  {#if ps}
    <fieldset class="partes">
      <legend>Partes: {hechas} de {ps.length} hechas</legend>
      <ul>
        {#each ps as p, j}
          {@const on = !!(g(`part:${it.id}:${j}`) || g('done:' + it.id))}
          <li><label><input type="checkbox" checked={on} onchange={ev => parte(j, ev.currentTarget.checked)} /> <span>{p}</span></label></li>
        {/each}
      </ul>
    </fieldset>
  {/if}

  <div class="domino">
    <Button variant="secondary" size="sm" pressed={known} onclick={() => {A.toggleKnown(it.id); say(known ? 'Quitado «Ya lo domino».' : 'Marcado como «Ya lo domino».')}}>Ya lo domino</Button>
    <p class="fine">Si ya lo sabes: cuenta para tu progreso, pero no como horas cursadas.</p>
  </div>
  {#if it.pago && datos.AVISOS.coursera}<details class="pago"><summary>Qué significa «De pago»</summary><p>{@html datos.AVISOS.coursera}</p></details>{/if}
</div>

<style>
  .alt{font-size:var(--fs-sm);color:var(--ink-2);margin-top:6px}
  .rec{display:grid;gap:var(--sp-4);max-width:66ch}
  .tags{display:flex;flex-wrap:wrap;gap:8px}
  .by{font-weight:700;color:var(--ink-2)}
  .note{color:var(--ink-2)}
  .acts{display:flex;flex-wrap:wrap;gap:10px}
  .i{width:18px;height:18px;fill:none;stroke:currentColor;stroke-width:2.2;stroke-linecap:round;stroke-linejoin:round}
  .xl{display:flex;flex-wrap:wrap;gap:8px 18px;font-size:var(--fs-sm)}
  .partes{margin:0;padding:var(--sp-4) var(--sp-5);border:1px solid var(--rule);border-radius:var(--r-l);background:var(--card);box-shadow:var(--elev-1)}
  legend{padding:0 6px;font:700 var(--fs-sm)/1.3 var(--font-disp)}
  .partes ul{list-style:none;margin:6px 0 0;padding:0;display:grid;gap:2px}
  .partes label{display:flex;gap:12px;align-items:flex-start;min-height:44px;padding:10px 6px;border-radius:var(--r-s);cursor:pointer}
  .partes label:hover{background:color-mix(in srgb,var(--ink) 4%,transparent)}
  .partes input{margin-top:3px;width:20px;height:20px;accent-color:var(--ok)}
  .domino{display:flex;flex-wrap:wrap;align-items:center;gap:8px 14px}
  .pago summary{cursor:pointer;color:var(--link);font-weight:600;min-height:44px;display:flex;align-items:center}
  .pago p{font-size:var(--fs-sm);color:var(--ink-2)}
  @media (forced-colors:active){.partes{border:1px solid CanvasText}}
</style>
