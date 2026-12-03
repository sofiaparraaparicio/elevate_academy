<!-- Anillo de progreso (Inicio «Hola de nuevo»). Props: value (0–100), size (px, 128), stroke (px, 10), label (nombre accesible),
     children: contenido del centro (por defecto el porcentaje). -->
<script>
  let {value = 0, size = 128, stroke = 10, label = 'Progreso', class: cls = '', children} = $props();
  const v = $derived(Math.max(0, Math.min(100, value)));
  const r = $derived((size - stroke) / 2);
</script>

<div class="ring {cls}" style="width:{size}px;height:{size}px" role="img" aria-label="{label}: {Math.round(v)} %">
  <svg viewBox="0 0 {size} {size}" width={size} height={size} aria-hidden="true">
    <circle class="trk" cx={size / 2} cy={size / 2} {r} stroke-width={stroke} />
    <circle class="fill" cx={size / 2} cy={size / 2} {r} stroke-width={stroke} pathLength="100" stroke-dasharray="{v} 100" transform="rotate(-90 {size / 2} {size / 2})" />
  </svg>
  <div class="c" aria-hidden="true">{#if children}{@render children()}{:else}<b>{Math.round(v)}<small>&nbsp;%</small></b>{/if}</div>
</div>

<style>
  .ring{position:relative;flex:none;display:grid;place-items:center}
  svg{position:absolute;inset:0}
  circle{fill:none}
  .trk{stroke:var(--data-track)}
  .fill{stroke:var(--data-fill);stroke-linecap:round;transition:stroke-dasharray var(--t-slow) var(--ease-out)}
  .c{position:relative;text-align:center;line-height:1}
  b{font:700 clamp(1.5rem,1.1rem + 1.4vw,2rem)/1 var(--font-disp);letter-spacing:-.03em}
  small{font-size:.55em;color:var(--ink-2)}
  @media (forced-colors:active){.trk{stroke:GrayText}.fill{stroke:Highlight}}
</style>
