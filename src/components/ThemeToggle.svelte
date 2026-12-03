<!-- Cambio de tema: claro → oscuro → automático (sigue al sistema). Se guarda solo en este dispositivo. -->
<script>
  import {estado, setTema} from '../lib/store.svelte.js';
  let {class: cls = ''} = $props();
  const NEXT = {auto: 'light', light: 'dark', dark: 'auto'};
  const NAME = {auto: 'automático', light: 'claro', dark: 'oscuro'};
</script>

<button type="button" class="tt {cls}" onclick={() => setTema(NEXT[estado.tema])} aria-label="Tema: {NAME[estado.tema]}. Cambiar a {NAME[NEXT[estado.tema]]}" title="Tema {NAME[estado.tema]}">
  <svg viewBox="0 0 24 24" aria-hidden="true">
    {#if estado.tema === 'light'}<circle cx="12" cy="12" r="4.5" /><path d="M12 2v2.5M12 19.5V22M2 12h2.5M19.5 12H22M4.9 4.9l1.8 1.8M17.3 17.3l1.8 1.8M4.9 19.1l1.8-1.8M17.3 6.7l1.8-1.8" />
    {:else if estado.tema === 'dark'}<path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5Z" />
    {:else}<circle cx="12" cy="12" r="8.5" /><path d="M12 3.5v17A8.5 8.5 0 0 0 12 3.5Z" class="f" />{/if}
  </svg>
</button>

<style>
  .tt{display:inline-grid;place-items:center;width:40px;height:40px;min-height:40px;padding:0;border-radius:var(--r-m);background:transparent;border:1px solid var(--rule-strong);color:var(--ink)}
  .tt:hover{background:color-mix(in srgb,var(--ink) 6%,transparent)}
  svg{width:20px;height:20px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}
  .f{fill:currentColor;stroke:none}
</style>
