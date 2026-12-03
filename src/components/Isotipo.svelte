<!-- Isotipo de ELEVATE (chevron doble). Decorativo por defecto; con `label` se anuncia como imagen.
     Props: size (alto en px, 40), mono (usa currentColor en lugar del degradado), label, class. -->
<script>
  import {ISO_VIEWBOX, ISO_PATHS, ISO_STOPS} from './isotipo-data.js';
  let {size = 40, mono = false, label = '', class: cls = ''} = $props();
  const uid = $props.id();
  const gid = `isoG-${uid}`;
</script>

<svg class="iso {cls}" viewBox={ISO_VIEWBOX} width={Math.round(size * 278 / 262)} height={size}
  role={label ? 'img' : undefined} aria-label={label || undefined} aria-hidden={label ? undefined : 'true'} focusable="false">
  {#if !mono}
    <defs>
      <linearGradient id={gid} x1="185" y1="285" x2="245" y2="30" gradientUnits="userSpaceOnUse">
        {#each ISO_STOPS as [o, c]}<stop offset={o} stop-color={c} />{/each}
      </linearGradient>
    </defs>
  {/if}
  {#each ISO_PATHS as d}<path {d} fill={mono ? 'currentColor' : `url(#${gid})`} />{/each}
</svg>

<style>
  .iso{display:block;flex:none}
  @media (forced-colors:active){.iso path{fill:CanvasText}}
</style>
