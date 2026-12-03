<!-- Estado vacío diseñado: isotipo en contorno, título, texto y, si hace falta, una acción (sin culpa: dice qué hacer).
     Props: titulo, children (texto), action (snippet: normalmente un <Button>), compact, class. -->
<script>
  let {titulo, compact = false, class: cls = '', children, action} = $props();
</script>

<div class="empty {cls}" class:compact>
  <svg viewBox="18 16 278 262" aria-hidden="true"><path d="M289.5 21.5 204.5 65.5 258 67 259 92 143 230 59.5 133 21.5 133 143 275 290.5 100.5Z" /><path d="M209.5 87 241 87 238 92 142 204.5 76 128.5 78 98 79 96.5 142 166.5Z" /></svg>
  <div>
    <p class="t">{titulo}</p>
    {#if children}<div class="d">{@render children()}</div>{/if}
    {#if action}<div class="a">{@render action()}</div>{/if}
  </div>
</div>

<style>
  .empty{display:flex;gap:18px;align-items:flex-start;padding:clamp(18px,3vw,28px);border-radius:var(--r-l);background:var(--grad-soft),var(--surf);border:1px solid var(--rule)}
  svg{width:44px;height:42px;flex:none;fill:none;stroke:var(--accent-fill);stroke-width:12;stroke-linejoin:round;opacity:.9}
  .compact{padding:14px 16px;gap:12px}.compact svg{width:28px;height:26px}
  .t{font:700 var(--fs-lg)/1.3 var(--font-disp);color:var(--ink)}
  .d{color:var(--muted);font-size:var(--fs-sm);margin-top:4px;max-width:60ch}
  .a{margin-top:14px;display:flex;flex-wrap:wrap;gap:10px}
  @media (forced-colors:active){.empty{border:1px dashed CanvasText}svg{stroke:CanvasText}}
</style>
