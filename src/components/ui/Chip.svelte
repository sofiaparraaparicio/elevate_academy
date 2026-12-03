<!-- Chip: etiqueta estática (span) o conmutador pulsable si se pasa `pressed` u `onclick`.
     Props: pressed (bool, conmutador con aria-pressed), onclick, tone 'default' | 'accent' | 'ok' | 'warn' | 'dark', size 'sm' | 'md', class, children. -->
<script>
  let {pressed = undefined, onclick = undefined, tone = 'default', size = 'md', class: cls = '', children, ...rest} = $props();
  const button = $derived(pressed !== undefined || !!onclick);
</script>

{#if button}
  <button type="button" class="chip btn-chip {tone} {size} {cls}" aria-pressed={pressed === undefined ? undefined : !!pressed} {onclick} {...rest}>{@render children?.()}</button>
{:else}
  <span class="chip {tone} {size} {cls}" {...rest}>{@render children?.()}</span>
{/if}

<style>
  .chip{display:inline-flex;align-items:center;gap:6px;padding:4px 12px;border-radius:var(--r-pill);background:var(--tint);color:var(--ink);font:600 var(--fs-xs)/1.4 var(--font-text);white-space:nowrap;border:1px solid transparent;max-width:100%}
  @media (max-width:480px){.chip{white-space:normal}}
  .md{font-size:var(--fs-sm);padding:5px 14px}
  .accent{background:color-mix(in srgb,var(--accent-fill) 16%,transparent);color:var(--link-strong)}
  .ok{background:var(--ok-bg);color:var(--ok)}
  .warn{background:var(--warn-bg);color:var(--warn)}
  .dark{background:var(--ink);color:var(--bg)}
  .btn-chip{min-height:36px;cursor:pointer;background:var(--card);border:1.5px solid var(--rule-strong);transition:border-color var(--t-fast),background-color var(--t-fast)}
  .btn-chip:hover{border-color:var(--link)}
  .btn-chip[aria-pressed=true]{background:var(--sel-bg);border-color:var(--sel);color:var(--ink)}
  .btn-chip[aria-pressed=true]::before{content:"";width:9px;height:5px;border:solid currentColor;border-width:0 0 2px 2px;transform:translateY(-1px) rotate(-45deg);flex:none}
  @media (forced-colors:active){.chip{border:1px solid CanvasText}.btn-chip[aria-pressed=true]{outline:2px solid Highlight}}
</style>
