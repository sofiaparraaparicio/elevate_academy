<!-- Insignia recta. tone 'ok' («Completado», con el chevron del isotipo), 'neutral', 'info', 'warn', 'provisional'.
     Props: tone, children (texto; por defecto «Completado» en ok), class. -->
<script>
  let {tone = 'ok', class: cls = '', children} = $props();
</script>

<span class="badge {tone} {cls}">{#if tone === 'ok'}<svg viewBox="18 16 278 262" aria-hidden="true"><path d="M290 22 205 66 258 67 259 92 143 230 60 133 22 133 143 275 291 100Z" fill="currentColor" /></svg>{/if}{#if children}{@render children()}{:else if tone === 'ok'}Completado{/if}</span>

<style>
  .badge{display:inline-flex;align-items:center;gap:6px;font:700 var(--fs-xs)/1 var(--font-disp);letter-spacing:.05em;text-transform:uppercase;padding:6px 10px;border-radius:var(--r-s);white-space:nowrap;border:1px solid transparent}
  svg{width:13px;height:12px;flex:none}
  .ok{background:var(--ok-bg);color:var(--ok);border-color:color-mix(in srgb,var(--ok) 35%,transparent)}
  .neutral{background:var(--surf);color:var(--ink-2);border-color:var(--rule)}
  .info{background:var(--info-bg);color:var(--info)}
  .warn{background:var(--warn-bg);color:var(--warn)}
  .provisional{background:transparent;color:var(--muted);border:1px dashed var(--line)}
  @media (forced-colors:active){.badge{border:1px solid CanvasText}}
</style>
