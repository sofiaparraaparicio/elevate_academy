<!-- Pestañas accesibles (patrón ARIA tabs, activación automática).
     Props: tabs [{id, label}], selected (bindable), label (aria-label del grupo), idPrefix ('tab'), onchange(id), sticky (se pega bajo la cabecera),
            children(id): snippet con el contenido del panel activo.
     Teclado: ← → Inicio Fin. En móvil, si no caben, la fila se desplaza en horizontal con una pista (degradado y sombra) y la
     pestaña elegida se centra a la vista. Al cambiar desde abajo, el panel nuevo vuelve a quedar a la vista (no se ve el pie). -->
<script>
  import {tick} from 'svelte';
  let {tabs, selected = $bindable(tabs[0]?.id), label, idPrefix = 'tab', onchange = undefined, sticky = false, class: cls = '', children} = $props();
  let list = $state(), panel = $state(), over = $state({left: false, right: false});
  const measure = () => {if (!list) return; const {scrollLeft: l, scrollWidth: w, clientWidth: c} = list; over = {left: l > 2, right: l + c < w - 2}};
  const choose = async (id, focus = false) => {
    if (id === selected) return;
    selected = id; onchange?.(id); await tick();
    const b = list?.querySelector(`[aria-selected=true]`); b?.scrollIntoView({block: 'nearest', inline: 'center', behavior: 'smooth'});
    if (focus) b?.focus();
    /* si el panel nuevo queda por encima de la pantalla, vuelve a él */
    const top = panel?.getBoundingClientRect().top ?? 0, off = (parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--nav-h')) || 64) + (list?.offsetHeight || 0) + 8;
    if (top < off - 1 && panel) window.scrollTo({top: scrollY + top - off, behavior: 'instant'});
  };
  const key = e => {
    const i = tabs.findIndex(t => t.id === selected);
    const n = e.key === 'ArrowRight' ? i + 1 : e.key === 'ArrowLeft' ? i - 1 : e.key === 'Home' ? 0 : e.key === 'End' ? tabs.length - 1 : null;
    if (n == null) return; e.preventDefault(); choose(tabs[(n + tabs.length) % tabs.length].id, true);
  };
  $effect(() => {measure(); const ro = new ResizeObserver(measure); if (list) ro.observe(list); return () => ro.disconnect()});
</script>

<div class="tabs {cls}" class:sticky>
  <div class="row" class:l={over.left} class:r={over.right}>
    <div class="list" role="tablist" aria-label={label} bind:this={list} onscroll={measure} onkeydown={key} tabindex="-1">
      {#each tabs as t (t.id)}
        <button type="button" role="tab" id="{idPrefix}-{t.id}" aria-controls="{idPrefix}-panel" aria-selected={t.id === selected} tabindex={t.id === selected ? 0 : -1} onclick={() => choose(t.id)}>{t.label}</button>
      {/each}
    </div>
  </div>
  <div class="panel" role="tabpanel" id="{idPrefix}-panel" aria-labelledby="{idPrefix}-{selected}" tabindex="0" bind:this={panel}>
    {@render children?.(selected)}
  </div>
</div>

<style>
  .row{position:relative;border-bottom:1px solid var(--rule)}
  .sticky .row{position:sticky;top:var(--nav-h);z-index:5;background:color-mix(in srgb,var(--bg) 92%,transparent);backdrop-filter:blur(10px)}
  .list{display:flex;gap:4px;overflow-x:auto;scrollbar-width:none;scroll-snap-type:x proximity;outline:none}
  .list::-webkit-scrollbar{display:none}
  .row::before,.row::after{content:"";position:absolute;top:0;bottom:1px;width:36px;pointer-events:none;opacity:0;transition:opacity var(--t-fast)}
  .row::before{left:0;background:linear-gradient(90deg,var(--bg),transparent)}
  .row::after{right:0;background:linear-gradient(270deg,var(--bg),transparent)}
  .row.l::before,.row.r::after{opacity:1}
  .row.r::after{box-shadow:inset -10px 0 8px -10px color-mix(in srgb,var(--ink) 40%,transparent)}
  [role=tab]{flex:none;scroll-snap-align:center;min-height:48px;padding:10px 16px;background:none;border:0;border-bottom:3px solid transparent;border-radius:var(--r-s) var(--r-s) 0 0;color:var(--muted);font:700 var(--fs-sm)/1.2 var(--font-text);white-space:nowrap;margin-bottom:-1px;transition:color var(--t-fast),border-color var(--t-fast)}
  [role=tab]:hover{color:var(--ink)}
  [role=tab][aria-selected=true]{color:var(--ink);border-bottom-color:var(--accent-fill)}
  [role=tab]:focus-visible{outline-offset:-3px}
  @media (max-width:440px){[role=tab]{padding:10px 11px;font-size:var(--fs-xs)}}
  .panel{padding-top:var(--sp-5);outline:none}
  .panel:focus-visible{outline:3px solid var(--focus);outline-offset:4px}
  @media (forced-colors:active){[role=tab][aria-selected=true]{border-bottom-color:Highlight;outline:2px solid Highlight;outline-offset:-2px}}
</style>
