<!-- Logros de Mi progreso: los conseguidos destacados (con su fecha si se celebraron en la v6), después los dos más cercanos
     con su barra de avance y, al desplegar «Ver los 10 logros», el resto en una lista discreta. Sin recuadros discontinuos. -->
<script>
  import {logros} from '../../lib/store.svelte.js';
  import Card from '../ui/Card.svelte';
  import Meter from '../ui/Meter.svelte';
  import {avanceLogro, fechaLogro, COMO} from './util.js';

  let todos = $state(false);
  const L = $derived(logros());
  const hechos = $derived(L.filter(l => l.ok));
  const pend = $derived(L.filter(l => !l.ok).map(l => ({...l, av: avanceLogro(l.id)})).sort((a, b) => (b.av ? b.av.v / b.av.max : 0) - (a.av ? a.av.v / a.av.max : 0)));
  const proximos = $derived(pend.slice(0, 2));
  const resto = $derived(pend.slice(2));
</script>

<Card as="section" labelledby="lg-t" class="logros">
  <div class="hd"><h2 id="lg-t">Logros</h2><span class="cnt">{hechos.length} de {L.length}</span></div>
  {#if hechos.length}
    <ul class="lst">
      {#each hechos as l (l.id)}
        <li class="ok">
          <span class="ic" aria-hidden="true"><svg viewBox="0 0 16 16"><path d="m3.5 8.5 3 3 6-7" /></svg></span>
          <span class="tx"><b>{l.t}</b><span class="d">{fechaLogro(l.id) ? 'Conseguido el ' + fechaLogro(l.id) : l.d}</span></span>
        </li>
      {/each}
    </ul>
  {:else}
    <p class="vacio">El primero llega con tu primera lectura completada.</p>
  {/if}
  {#if proximos.length}
    <h3 class="kick">{hechos.length ? 'Los siguientes' : 'Para empezar'}</h3>
    <ul class="lst">
      {#each proximos as l (l.id)}
        <li class="pd">
          <span class="ic" aria-hidden="true"></span>
          <span class="tx"><b>{l.t}</b><span class="d">{l.av ? l.av.txt : COMO[l.id] || l.d}</span>{#if l.av}<Meter value={l.av.v} max={l.av.max} label="Avance hacia «{l.t}»" size="sm" />{/if}</span>
        </li>
      {/each}
    </ul>
  {/if}
  {#if resto.length}
    <button type="button" class="mas" aria-expanded={todos} aria-controls="lg-resto" onclick={() => (todos = !todos)}>{todos ? 'Ver menos' : `Ver los ${L.length} logros`}<svg viewBox="0 0 16 16" aria-hidden="true"><path d="m4 6 4 4 4-4" /></svg></button>
    {#if todos}
      <ul class="lst mini" id="lg-resto">
        {#each resto as l (l.id)}<li class="pd"><span class="ic" aria-hidden="true"></span><span class="tx"><b>{l.t}</b><span class="d">{COMO[l.id] || l.d}</span></span><span class="sr"> (pendiente)</span></li>{/each}
      </ul>
    {/if}
  {/if}
</Card>

<style>
  .hd{display:flex;align-items:baseline;justify-content:space-between;gap:12px;margin-bottom:12px}
  h2{font-size:var(--fs-xl)}
  .cnt{font:600 var(--fs-xs)/1 var(--font-text);color:var(--ink-2);background:var(--surf);border:1px solid var(--rule);border-radius:var(--r-pill);padding:5px 10px;font-variant-numeric:tabular-nums}
  .kick{font:700 var(--fs-xs)/1.3 var(--font-text);letter-spacing:.08em;text-transform:uppercase;color:var(--muted);margin:16px 0 4px}
  .lst{list-style:none;margin:0;padding:0}
  .lst li{display:grid;grid-template-columns:auto minmax(0,1fr) auto;gap:12px;align-items:start;padding:12px 0;border-top:1px solid var(--rule)}
  .lst li:first-child{border-top:0}
  .ic{display:grid;place-items:center;width:32px;height:32px;border-radius:50%}
  .ok .ic{background:var(--accent-fill);color:var(--on-accent);box-shadow:0 0 0 4px color-mix(in srgb,var(--accent-fill) 16%,transparent)}
  .ic svg{width:16px;height:16px;fill:none;stroke:currentColor;stroke-width:2.4;stroke-linecap:round;stroke-linejoin:round}
  .pd .ic{width:32px;height:32px;background:var(--surf);border:1.5px solid var(--rule-strong)}
  .tx{display:grid;gap:3px}
  .tx b{font-size:var(--fs-sm)}
  .pd .tx b{color:var(--ink-2);font-weight:600}
  .d{font-size:var(--fs-xs);color:var(--muted)}
  .tx :global(.meter){margin-top:6px}
  .mini li{padding:8px 0}
  .mini .ic{width:12px;height:12px;margin:4px 10px 0}
  .vacio{font-size:var(--fs-sm);color:var(--muted)}
  .mas{all:unset;box-sizing:border-box;display:inline-flex;align-items:center;gap:6px;min-height:44px;margin-top:6px;color:var(--link);font-weight:700;font-size:var(--fs-sm);cursor:pointer}
  .mas:focus-visible{outline:3px solid var(--focus);outline-offset:2px;border-radius:4px}
  .mas svg{width:16px;height:16px;fill:none;stroke:currentColor;stroke-width:2;transition:transform var(--t-fast)}
  .mas[aria-expanded=true] svg{transform:rotate(180deg)}
  @media (forced-colors:active){.ok .ic{background:Highlight;color:Canvas;forced-color-adjust:none}.pd .ic{border:1px solid CanvasText}}
</style>
