<!-- «Tu constancia»: semanas cumplidas y racha (cifra arriba, etiqueta debajo) y la cinta de semanas, que empieza en tu
     primera semana y crece hasta 12. Celdas de 30 px rellenas por nivel, sin letras, con leyenda de color y marcas de mes.
     Una semana sin cumplir es un punto neutro, nunca una casilla vacía: sin culpa. -->
<script>
  import {se} from '../../lib/store.svelte.js';
  import {pl} from '../../lib/util.js';
  import Stat from '../ui/Stat.svelte';
  import {cinta} from './util.js';

  const ws = $derived(se.weekStats());
  const semanas = $derived(cinta());
</script>

<div class="cst">
  {#if ws.total}
    <div class="cifras">
      <Stat value={ws.total} label={pl(ws.total, 'semana cumplida', 'semanas cumplidas')} />
      <Stat value={ws.streak} label={pl(ws.streak, 'semana de racha', 'semanas de racha')} sub={ws.joker ? 'comodín disponible' : 'comodín usado: vuelve con 4 semanas cumplidas'} />
    </div>
  {:else}
    <!-- quien empieza no ve un 0 grande -->
    <p class="primera">Tu primera semana empieza hoy.</p>
  {/if}

  <ol class="cinta" aria-label="Tus semanas desde que empezaste">
    {#each semanas as w (w.key)}
      <li class="w {w.state} {w.lv || ''}" class:now={w.now} title={w.label}>
        <span class="cell" aria-hidden="true">{#if w.state === 'joker'}<i class="jk"></i>{:else if w.state === 'miss'}<i class="dot"></i>{/if}</span>
        <span class="mes" aria-hidden="true">{w.mes}</span>
        <span class="sr">{w.label}</span>
      </li>
    {/each}
  </ol>
  {#if semanas.length === 1}<p class="fine first">Tu cinta empieza esta semana y crece contigo, una casilla por semana.</p>{/if}

  <ul class="leyenda" aria-label="Leyenda">
    <li><i class="sw completo" aria-hidden="true"></i>Completo</li>
    <li><i class="sw medio" aria-hidden="true"></i>Medio</li>
    <li><i class="sw minimo" aria-hidden="true"></i>Mínimo</li>
    <li><i class="sw joker" aria-hidden="true"><i class="jk"></i></i>Comodín</li>
  </ul>
  <p class="fine nota">Una semana sin cumplir no rompe la racha si te queda el comodín: solo se reinicia con dos seguidas.</p>
</div>

<style>
  .primera{font:700 var(--fs-lg)/1.3 var(--font-disp);margin-bottom:10px}
  .cifras{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:16px}
  .cifras :global(.l){font-weight:500}
  .cinta{list-style:none;margin:var(--sp-5) 0 0;padding:0;display:flex;flex-wrap:wrap;gap:6px 6px}
  .w{display:grid;gap:4px;justify-items:center;width:30px}
  .cell{display:grid;place-items:center;width:30px;height:30px;border-radius:var(--r-s);background:transparent;transition:background-color var(--t-med)}
  .ok.completo .cell{background:var(--data-fill)}
  .ok.medio .cell{background:color-mix(in srgb,var(--data-fill) 58%,var(--card))}
  .ok.minimo .cell{background:color-mix(in srgb,var(--data-fill) 26%,var(--card))}
  .current .cell{border:1.5px dashed var(--line)}
  .now .cell{box-shadow:0 0 0 2px var(--card),0 0 0 4px var(--ink)}
  .dot{display:block;width:6px;height:6px;border-radius:50%;background:var(--line);opacity:.7}
  .jk{display:block;width:12px;height:12px;border-radius:50%;border:2px solid var(--data-fill);background:transparent}
  .mes{font:600 11px/1 var(--font-text);color:var(--muted);height:11px;text-transform:lowercase}
  .first{margin-top:8px}
  .leyenda{list-style:none;padding:0;margin:var(--sp-4) 0 0;display:flex;flex-wrap:wrap;gap:6px 16px;font-size:var(--fs-xs);color:var(--muted)}
  .leyenda li{display:inline-flex;align-items:center;gap:6px}
  .sw{display:inline-grid;place-items:center;width:14px;height:14px;border-radius:3px}
  .sw.completo{background:var(--data-fill)}
  .sw.medio{background:color-mix(in srgb,var(--data-fill) 58%,var(--card))}
  .sw.minimo{background:color-mix(in srgb,var(--data-fill) 26%,var(--card))}
  .sw .jk{width:10px;height:10px;border-width:2px}
  .nota{margin-top:8px}
  @media (forced-colors:active){
    .cell{border:1px solid CanvasText;forced-color-adjust:none}
    .ok .cell,.sw.completo,.sw.medio,.sw.minimo{background:Highlight;forced-color-adjust:none}
    .now .cell{outline:2px solid CanvasText;outline-offset:2px}
  }
</style>
