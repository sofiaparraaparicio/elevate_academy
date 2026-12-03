<!-- Botón del sistema. Un solo primario por pantalla.
     Props: variant 'primary' | 'secondary' | 'tertiary' | 'icon' | 'danger' (primary)
            size 'md' | 'sm' · href (si se da, es un enlace) · type ('button') · pressed (conmutador: aria-pressed)
            block (ancho completo) · wrap (deja partir el texto en varias líneas: para textos largos en móvil; no aplica a 'icon') · label (nombre accesible; obligatorio en 'icon') · disabled · onclick · class
            children: contenido; icon: snippet opcional antes del texto.
     El texto no se parte en dos líneas: si no cabe, el contenedor debe envolver los botones (flex-wrap). -->
<script>
  let {variant = 'primary', size = 'md', href = undefined, type = 'button', pressed = undefined, block = false, wrap = false, label = undefined,
    disabled = false, class: cls = '', children, icon, ...rest} = $props();
</script>

{#if href}
  <a {href} class="btn {variant} {size} {cls}" class:block class:wrap={wrap && variant !== 'icon'} aria-label={label} aria-disabled={disabled || undefined} {...rest}>
    {#if icon}{@render icon()}{/if}{#if children}<span class="t">{@render children()}</span>{/if}
  </a>
{:else}
  <button {type} class="btn {variant} {size} {cls}" class:block class:wrap={wrap && variant !== 'icon'} aria-label={label} aria-pressed={pressed === undefined ? undefined : !!pressed} {disabled} {...rest}>
    {#if icon}{@render icon()}{/if}{#if children}<span class="t">{@render children()}</span>{/if}
  </button>
{/if}

<style>
  .btn{display:inline-flex;align-items:center;justify-content:center;gap:8px;min-height:44px;padding:10px 20px;border-radius:var(--r-m);
    font:700 var(--fs-sm)/1.2 var(--font-text);text-decoration:none;border:1.5px solid transparent;cursor:pointer;white-space:nowrap;
    transition:background-color var(--t-fast) var(--ease),border-color var(--t-fast) var(--ease),color var(--t-fast),box-shadow var(--t-fast),transform var(--t-fast);
    max-width:100%;-webkit-tap-highlight-color:transparent}
  .t{overflow:hidden;text-overflow:ellipsis}
  .btn:active{transform:translateY(1px) scale(.97)}
  .block{display:flex;width:100%}
  .wrap{white-space:normal;text-align:center}
  .wrap .t{overflow:visible;text-overflow:clip}
  .sm{min-height:36px;padding:6px 14px;font-size:var(--fs-xs)}
  .primary{background:var(--btn-bg);color:var(--btn-ink);border-color:var(--btn-bg);box-shadow:0 1px 0 rgba(255,255,255,.12) inset,0 6px 16px -10px color-mix(in srgb,var(--btn-bg) 80%,transparent)}
  .primary:hover{background:var(--btn-hover);border-color:var(--btn-hover);box-shadow:0 1px 0 rgba(255,255,255,.12) inset,0 10px 24px -10px color-mix(in srgb,var(--btn-bg) 90%,transparent)}
  /* destello que cruza el primario al pasar el puntero (solo transform) */
  .primary{position:relative;overflow:hidden;isolation:isolate}
  .primary::after{content:"";position:absolute;inset:-2px auto -2px 0;width:40%;z-index:-1;background:linear-gradient(100deg,transparent,rgba(255,255,255,.32),transparent);transform:translateX(-120%) skewX(-18deg);pointer-events:none}
  @media (hover:hover){.primary:hover::after{transform:translateX(320%) skewX(-18deg);transition:transform .7s var(--ease-out)}}
  .btn :global(.arr){display:inline-block;transition:transform var(--t-med) var(--ease-press)}
  .btn:hover :global(.arr){transform:translateX(4px)}
  .secondary{background:transparent;color:var(--ink);border-color:var(--line)}
  .secondary:hover{border-color:var(--ink);background:color-mix(in srgb,var(--ink) 5%,transparent)}
  .tertiary{background:none;border-color:transparent;padding-inline:4px;min-height:36px;color:var(--link);text-decoration:underline;text-underline-offset:3px;text-decoration-thickness:1px}
  .tertiary:hover{text-decoration-thickness:2px}
  .danger{background:var(--err);color:var(--on-accent);border-color:var(--err)}
  .icon{width:44px;height:44px;padding:0;background:transparent;border-color:var(--rule-strong);color:var(--ink)}
  .icon.sm{width:36px;height:36px}
  .icon:hover{background:color-mix(in srgb,var(--ink) 6%,transparent);border-color:var(--line)}
  .btn :global(svg){width:20px;height:20px;flex:none}
  .btn[aria-pressed=true]{background:var(--sel-bg);border-color:var(--sel);color:var(--ink)}
  @media (prefers-reduced-motion:reduce){.btn:active{transform:none}.primary::after{display:none}}
  .btn:disabled,.btn[aria-disabled=true]{opacity:.55;cursor:not-allowed;transform:none}
  @media (forced-colors:active){.btn{border:1px solid ButtonText}.btn[aria-pressed=true]{outline:2px solid Highlight}}
</style>
