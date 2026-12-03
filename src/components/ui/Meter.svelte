<!-- Medidor (barra de progreso) con pista visible. Un solo componente para todas las barras de la web.
     Props: value (0–max), max (100), label (nombre accesible, obligatorio), showValue (muestra «72 %» a la derecha),
            size 'sm' | 'md' | 'lg', tone 'accent' | 'ok' | 'muted', class. Sin degradado en la marca de datos.
     La barra se llena desde 0 la primera vez que se ve (scaleX; el valor accesible es el final desde el principio) y
     un brillo recorre la parte llena una vez. Con movimiento reducido, quieta. -->
<script>
  import {alAparecer, quieto} from './movimiento.js';
  let {value = 0, max = 100, label, showValue = false, size = 'md', tone = 'accent', class: cls = ''} = $props();
  const pct = $derived(Math.max(0, Math.min(100, max ? (value / max) * 100 : 0)));
  const shown = $derived(`${Math.round(pct)} %`);
  let visto = $state(quieto());
</script>

<div class="meter {size} {tone} {cls}" class:espera={!visto} use:alAparecer={() => (visto = true)}>
  <div class="track" role="progressbar" aria-label={label} aria-valuemin="0" aria-valuemax={max} aria-valuenow={Math.round(value)} aria-valuetext={shown}>
    <i style="width:{pct}%"></i>
  </div>
  {#if showValue}<span class="v" aria-hidden="true">{shown}</span>{/if}
</div>

<style>
  .meter{display:flex;align-items:center;gap:10px;width:100%}
  .track{position:relative;flex:1;height:8px;border-radius:var(--r-pill);background:var(--data-track);overflow:hidden}
  .sm .track{height:4px}.lg .track{height:12px}
  i{position:absolute;inset:0 auto 0 0;border-radius:inherit;background:var(--data-fill);transform-origin:left;overflow:hidden;transition:width var(--t-slow) var(--ease-out),transform var(--t-draw) var(--ease-rise)}
  .espera i{transform:scaleX(0)}
  /* brillo que recorre la barra una vez al llenarse */
  i::after{content:"";position:absolute;inset:0;width:50%;background:linear-gradient(90deg,transparent,rgba(255,255,255,.45),transparent);transform:translateX(-100%);opacity:0}
  .meter:not(.espera) i::after{animation:barre 1.2s var(--ease-out) .5s}
  @keyframes barre{0%{opacity:1;transform:translateX(-100%)}100%{opacity:0;transform:translateX(260%)}}
  @media (prefers-reduced-motion:reduce){.espera i{transform:none}i::after{display:none}}
  .ok i{background:var(--ok)}.muted i{background:var(--line)}
  .v{font:600 var(--fs-xs)/1 var(--font-mono);font-variant-numeric:tabular-nums;color:var(--ink-2);min-width:3.4em;text-align:right}
  @media (forced-colors:active){.track{border:1px solid CanvasText;background:Canvas}i{background:Highlight;forced-color-adjust:none}}
</style>
