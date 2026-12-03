<!-- Logotipo ELEVATE ACADEMY (símbolos #lk y #lk-s de la v5): ELEVATE con el triángulo cian y ACADEMY debajo.
     Por debajo de 240 px de ancho usa la versión reducida, con ACADEMY más grande y legible.
     Props: width (px, 160), label ('' = decorativo), accent (color del triángulo), academy (true), class. Hereda el color del texto. -->
<script>
  import {WM_PATHS, WM_ACCENT, ACADEMY_PATH, ACADEMY_S_PATH} from './logo-data.js';
  let {width = 160, label = '', accent = 'var(--wm-acc, #00D9FF)', academy = true, class: cls = ''} = $props();
  const small = $derived(width < 240);
  const vbH = $derived(!academy ? 64 : small ? 113 : 107);
</script>

<svg class="logo {cls}" viewBox="0 0 566 {vbH}" width={width} height={Math.round(width * vbH / 566)}
  role={label ? 'img' : undefined} aria-label={label || undefined} aria-hidden={label ? undefined : 'true'} focusable="false">
  <g fill="currentColor">{#each WM_PATHS as d}<path {d} />{/each}</g>
  <path d={WM_ACCENT} style="fill:{accent}" class="acc" />
  {#if academy}<path fill="currentColor" d={small ? ACADEMY_S_PATH : ACADEMY_PATH} />{/if}
</svg>

<style>
  .logo{display:block;flex:none}
  @media (forced-colors:active){.logo .acc{fill:CanvasText!important}}
</style>
