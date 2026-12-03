<!-- Gráfico de bala: nota frente al aprobado. Para todas las calificaciones.
     Props: value (0–1, o null si no hay nota), target (0.8: marca del aprobado), label (qué se califica), compact, class.
     Se anuncia como «Nota 85 %; aprobado desde 80 %». -->
<script>
  import {alAparecer, quieto} from './movimiento.js';
  let {value = null, target = .8, label = 'Nota', compact = false, class: cls = ''} = $props();
  const p = $derived(value == null ? 0 : Math.max(0, Math.min(1, value)) * 100);
  const ok = $derived(value != null && value >= target - 1e-9);
  const txt = $derived(value == null ? 'sin nota' : `${Math.round(p)} %`);
  let visto = $state(quieto());
</script>

<div class="bullet {cls}" class:compact class:espera={!visto} use:alAparecer={() => (visto = true)} role="img" aria-label="{label}: {txt}; aprobado desde {Math.round(target * 100)} %">
  <div class="track" aria-hidden="true">
    <span class="zone" style="left:{target * 100}%"></span>
    {#if value != null}<i class:ok style="width:{p}%"></i>{/if}
    <b class="tgt" style="left:{target * 100}%"></b>
  </div>
  <span class="v" aria-hidden="true">{txt}</span>
</div>

<style>
  .bullet{display:flex;align-items:center;gap:12px;width:100%}
  .track{position:relative;flex:1;height:14px;background:var(--data-track);border-radius:3px}
  .compact .track{height:8px}
  .zone{position:absolute;top:0;bottom:0;right:0;background:color-mix(in srgb,var(--ok) 12%,transparent);border-radius:0 3px 3px 0}
  i{position:absolute;left:0;top:3px;bottom:3px;background:var(--ink-2);border-radius:2px;transform-origin:left;transition:width var(--t-slow) var(--ease-out),transform var(--t-draw) var(--ease-rise)}
  .espera i{transform:scaleX(0)}
  .tgt{transition:transform var(--t-med) var(--ease-press) .7s}
  .espera .tgt{transform:scaleY(.2)}
  @media (prefers-reduced-motion:reduce){.espera i,.espera .tgt{transform:none}}
  .compact i{top:2px;bottom:2px}
  i.ok{background:var(--data-fill)}
  .tgt{position:absolute;top:-4px;bottom:-4px;width:2px;margin-left:-1px;background:var(--data-target);border-radius:1px}
  .v{font:600 var(--fs-xs)/1 var(--font-mono);font-variant-numeric:tabular-nums;min-width:5.4em;text-align:right;color:var(--ink-2)}
  @media (forced-colors:active){.track{border:1px solid CanvasText}i{background:Highlight;forced-color-adjust:none}.tgt{background:CanvasText;forced-color-adjust:none}}
</style>
