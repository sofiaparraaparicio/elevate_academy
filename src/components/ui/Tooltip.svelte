<!-- Tooltip accesible: aparece al pasar el puntero o al enfocar el disparador, se cierra con Escape.
     Props: text (texto plano o HTML seguro si html=true), html, placement 'top' | 'bottom', children: el disparador (debe ser enfocable:
     un botón, un enlace o un elemento con tabindex="0"). El texto se asocia con aria-describedby. -->
<script>
  let {text, html = false, placement = 'top', class: cls = '', children} = $props();
  const uid = $props.id();
  const id = 'tt-' + uid;
  let open = $state(false), host = $state(), flip = $state(false);
  const show = () => {open = true; const r = host?.getBoundingClientRect(); flip = placement === 'top' ? (r && r.top < 80) : (r && innerHeight - r.bottom < 80)};
  const hide = () => {open = false};
  $effect(() => {const t = host?.querySelector('a,button,input,select,textarea,[tabindex]'); if (t) {const prev = t.getAttribute('aria-describedby'); t.setAttribute('aria-describedby', [prev, id].filter(Boolean).join(' ')); return () => {if (prev) t.setAttribute('aria-describedby', prev); else t.removeAttribute('aria-describedby')}}});
  const key = e => {if (e.key === 'Escape' && open) {hide(); e.stopPropagation()}};
</script>

<span class="tt {cls}" bind:this={host} onpointerenter={show} onpointerleave={hide} onfocusin={show} onfocusout={hide} onkeydown={key} role="presentation">
  {@render children?.()}
  <span {id} role="tooltip" class="tip {(placement === 'top') !== flip ? 'top' : 'bottom'}" class:open>{#if html}{@html text}{:else}{text}{/if}</span>
</span>

<style>
  .tt{position:relative;display:inline-flex}
  .tip{position:absolute;left:50%;z-index:30;width:max-content;max-width:min(300px,80vw);padding:8px 12px;border-radius:var(--r-m);background:var(--band);color:#fff;font:500 var(--fs-xs)/1.45 var(--font-text);box-shadow:var(--elev-2);pointer-events:none;opacity:0;visibility:hidden;transform:translate(-50%,4px);transition:opacity var(--t-fast),transform var(--t-fast),visibility var(--t-fast)}
  :global(:root[data-theme=dark]) .tip,:global(.tema-oscuro) .tip{background:var(--card-2);border:1px solid var(--rule-strong)}
  @media (prefers-color-scheme:dark){:global(:root:not([data-theme=light])) .tip{background:var(--card-2);border:1px solid var(--rule-strong)}}
  .top{bottom:calc(100% + 8px)}.bottom{top:calc(100% + 8px)}
  .open{opacity:1;visibility:visible;transform:translate(-50%,0)}
  @media (forced-colors:active){.tip{border:1px solid CanvasText}}
</style>
