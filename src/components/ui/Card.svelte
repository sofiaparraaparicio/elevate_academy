<!-- Tarjeta: superficie con borde suave y elevación (en oscuro, un nivel por encima del fondo).
     Props: as ('div' | 'article' | 'section' | 'li'), tone 'default' | 'tint' | 'dark' | 'flat', pad 'sm' | 'md' | 'lg',
            interactive (sombra al pasar; pon un enlace dentro con class="stretch" para que toda la tarjeta sea pulsable),
            labelledby (id del título), class, children. -->
<script>
  let {as = 'div', tone = 'default', pad = 'md', interactive = false, labelledby = undefined, class: cls = '', children, ...rest} = $props();
</script>

<svelte:element this={as} class="card {tone} p-{pad} {cls}" class:interactive aria-labelledby={labelledby} {...rest}>
  {@render children?.()}
</svelte:element>

<style>
  .card{position:relative;background:var(--card);border:1px solid var(--rule);border-radius:var(--r-l);box-shadow:var(--elev-1);color:var(--ink)}
  .p-sm{padding:var(--sp-4)}.p-md{padding:clamp(16px,2.4vw,24px)}.p-lg{padding:clamp(20px,3.4vw,36px)}
  .tint{background:var(--tint);border-color:transparent;box-shadow:none}
  .flat{box-shadow:none;background:transparent}
  .dark{background:var(--band);color:#fff;border-color:transparent;--focus:#00D9FF;--link:#7fd8ff;--ink:#f3f6fb;--muted:#b4c1d4;--btn-bg:#00D9FF;--btn-ink:#04101f;--btn-hover:#6ee8ff}
  .interactive{transition:box-shadow var(--t-med) var(--ease),border-color var(--t-med) var(--ease),transform var(--t-med) var(--ease)}
  .interactive:hover{box-shadow:var(--elev-2);border-color:var(--rule-strong)}
  .interactive :global(a.stretch::after){content:"";position:absolute;inset:0;border-radius:inherit}
  .interactive :global(a.stretch:focus-visible){outline:none}
  .interactive:has(:global(a.stretch:focus-visible)){outline:3px solid var(--focus);outline-offset:2px}
  @media (forced-colors:active){.card{border:1px solid CanvasText}}
</style>
