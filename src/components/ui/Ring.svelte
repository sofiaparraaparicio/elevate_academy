<!-- Anillo de progreso (Inicio «Hola de nuevo»). Props: value (0–100), size (px, 128), stroke (px, 10), label (nombre accesible),
     children: contenido del centro (por defecto el porcentaje). -->
<script>
  import {alAparecer, quieto, contar} from './movimiento.js';
  let {value = 0, size = 128, stroke = 10, label = 'Progreso', class: cls = '', children} = $props();
  const v = $derived(Math.max(0, Math.min(100, value)));
  const r = $derived((size - stroke) / 2);
  /* se dibuja desde 0 la primera vez que se ve; el nombre accesible lleva el valor final desde el principio */
  let visto = $state(quieto());
</script>

<div class="ring {cls}" use:alAparecer={() => (visto = true)} style="width:{size}px;height:{size}px" role="img" aria-label="{label}: {Math.round(v)} %">
  <svg viewBox="0 0 {size} {size}" width={size} height={size} aria-hidden="true">
    <circle class="trk" cx={size / 2} cy={size / 2} {r} stroke-width={stroke} />
    <circle class="fill" cx={size / 2} cy={size / 2} {r} stroke-width={stroke} pathLength="100" stroke-dasharray="{visto ? v : 0} 100" transform="rotate(-90 {size / 2} {size / 2})" />
  </svg>
  <div class="c" aria-hidden="true">{#if children}{@render children()}{:else}<b><span use:contar={v}>{Math.round(v)}</span><small>&nbsp;%</small></b>{/if}</div>
</div>

<style>
  .ring{position:relative;flex:none;display:grid;place-items:center}
  svg{position:absolute;inset:0}
  circle{fill:none}
  .trk{stroke:var(--data-track)}
  .fill{stroke:var(--data-fill);stroke-linecap:round;transition:stroke-dasharray var(--t-draw) var(--ease-rise)}
  /* halo cian en oscuro y en bandas navy: el anillo es de lo que más luce ahí */
  :global(:root[data-theme=dark]) .fill,:global(.on-dark) .fill,:global(.tema-oscuro) .fill{filter:drop-shadow(0 0 6px color-mix(in srgb,#00D9FF 55%,transparent))}
  @media (prefers-color-scheme:dark){:global(:root:not([data-theme=light])) .fill{filter:drop-shadow(0 0 6px color-mix(in srgb,#00D9FF 55%,transparent))}}
  .c{position:relative;text-align:center;line-height:1}
  b{font:700 clamp(1.5rem,1.1rem + 1.4vw,2rem)/1 var(--font-disp);letter-spacing:-.03em}
  small{font-size:.55em;color:var(--ink-2)}
  @media (forced-colors:active){.trk{stroke:GrayText}.fill{stroke:Highlight}}
</style>
