<!-- Hoja superpuesta: en móvil sube desde abajo (o entra por un lado); en escritorio, panel lateral. Modal: atrapa el foco,
     se cierra con Escape, con el botón «Cerrar» o tocando fuera, y devuelve el foco a quien la abrió.
     Props: open (bindable), titulo, side 'bottom' | 'left' | 'right' ('bottom'), onclose, children, footer (snippet opcional). -->
<script>
  let {open = $bindable(false), titulo, side = 'bottom', onclose = undefined, class: cls = '', children, footer} = $props();
  let dlg = $state();
  const uid = $props.id();
  const hid = 'sh-' + uid;
  $effect(() => {if (!dlg) return; if (open && !dlg.open) {dlg.showModal(); document.documentElement.style.overflow = 'hidden'} else if (!open && dlg.open) dlg.close()});
  const closed = () => {document.documentElement.style.overflow = ''; if (open) {open = false} onclose?.()};
  const backdrop = e => {if (e.target === dlg) open = false};
</script>

<dialog bind:this={dlg} class="sheet {side} {cls}" aria-labelledby={hid} onclose={closed} onclick={backdrop}>
  <div class="in">
    <header><h2 id={hid}>{titulo}</h2><button type="button" class="x" onclick={() => (open = false)}><span aria-hidden="true">×</span><span class="sr">Cerrar</span></button></header>
    <div class="body">{@render children?.()}</div>
    {#if footer}<footer>{@render footer()}</footer>{/if}
  </div>
</dialog>

<style>
  dialog{padding:0;border:0;background:transparent;max-width:none;max-height:none;color:var(--ink)}
  dialog::backdrop{background:rgba(3,7,14,.55);backdrop-filter:blur(2px)}
  .in{display:flex;flex-direction:column;background:var(--card);box-shadow:var(--elev-3);border:1px solid var(--rule);overflow:hidden}
  header{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:12px 12px 12px 20px;border-bottom:1px solid var(--rule)}
  h2{font-size:var(--fs-lg)}
  .x{min-width:44px;min-height:44px;padding:0;font-size:1.5rem;line-height:1;background:transparent;border:1px solid var(--rule-strong);border-radius:var(--r-m)}
  .body{overflow:auto;padding:12px 16px 20px;overscroll-behavior:contain}
  footer{padding:12px 16px;border-top:1px solid var(--rule)}
  .bottom{margin:auto auto 0;width:100%}
  .bottom .in{max-height:min(85dvh,720px);border-radius:var(--r-xl) var(--r-xl) 0 0;padding-bottom:env(safe-area-inset-bottom,0)}
  .left{margin:0 auto 0 0;height:100%}.right{margin:0 0 0 auto;height:100%}
  .left .in,.right .in{height:100dvh;width:min(380px,92vw)}
  .bottom[open] .in{animation:up var(--t-med) var(--ease-out)}
  .left[open] .in{animation:fromL var(--t-med) var(--ease-out)}.right[open] .in{animation:fromR var(--t-med) var(--ease-out)}
  @keyframes up{from{transform:translateY(24px);opacity:.6}}@keyframes fromL{from{transform:translateX(-24px);opacity:.6}}@keyframes fromR{from{transform:translateX(24px);opacity:.6}}
  @media (min-width:900px){.bottom{margin:auto;width:min(640px,92vw)}.bottom .in{border-radius:var(--r-xl);max-height:80vh}}
  @media (forced-colors:active){.in{border:1px solid CanvasText}}
</style>
