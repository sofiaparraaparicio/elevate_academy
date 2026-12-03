<!-- Cifra destacada (Space Grotesk). Una sola forma para todas las cifras grandes.
     Props: value (número o texto ya formateado), unit ('%', 'h'…), label (qué es), sub (detalle), size 'md' | 'lg' | 'xl', as ('div'), class.
     Lo lee el lector de pantalla como «72 % de tu ruta». La cifra cuenta desde 0 al aparecer (use:contar; el texto real es
     siempre el valor final) y, si cambia, desde el valor anterior. Con movimiento reducido, quieta. -->
<script>
  import {contar} from './movimiento.js';
  let {value, unit = '', label = '', sub = '', size = 'md', as = 'div', class: cls = ''} = $props();
  /* signo menos tipográfico (U+2212) en los negativos */
  const v = $derived(String(typeof value === 'number' ? value.toLocaleString('es-ES', {maximumFractionDigits: 1}) : value ?? '').replace(/^-(?=\d)/, '\u2212'));
</script>

<svelte:element this={as} class="stat {size} {cls}">
  <span class="v"><span class="n" use:contar={v}>{v}</span>{#if unit}<span class="u">{unit === '%' ? ' %' : ' ' + unit}</span>{/if}</span>
  {#if label}<span class="l">{label}</span>{/if}
  {#if sub}<span class="s">{sub}</span>{/if}
</svelte:element>

<style>
  .stat{display:grid;gap:2px;align-content:start}
  .v{font:700 clamp(1.75rem,1.3rem + 1.6vw,2.25rem)/1 var(--font-disp);letter-spacing:-.03em;font-variant-numeric:tabular-nums lining-nums;color:var(--ink)}
  .lg .v{font-size:clamp(2.25rem,1.6rem + 2.4vw,3rem)}.xl .v{font-size:var(--fs-num)}
  .u{font-size:.55em;font-weight:600;letter-spacing:0;color:var(--ink-2)}
  .l{font-size:var(--fs-sm);color:var(--ink-2);font-weight:600;margin-top:4px}
  .s{font-size:var(--fs-xs);color:var(--muted)}
</style>
