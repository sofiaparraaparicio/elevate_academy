<!-- Titular que entra palabra a palabra: cada palabra sube desde abajo y se enfoca (desenfoque → nítido), escalonadas.
     Va DENTRO del h1/h2 (<h1><Palabras texto="…" /></h1>): el texto real y su nombre accesible no cambian (los espacios
     entre palabras son texto normal). Con movimiento reducido o en impresión, el titular está quieto desde el principio.
     Props: texto (solo texto, sin HTML), retraso (ms antes de la primera palabra, 0), paso (ms entre palabras, 45). -->
<script>
  let {texto = '', retraso = 0, paso = 45} = $props();
  const ps = $derived(String(texto).trim().split(/\s+/).filter(Boolean));
</script>

{#each ps as p, i}<span class="pw" style="animation-delay:{retraso + Math.min(i, 14) * paso}ms">{p}</span>{i < ps.length - 1 ? ' ' : ''}{/each}

<style>
  .pw{display:inline-block;animation:pw .9s var(--ease-rise) both}
  @keyframes pw{from{opacity:0;transform:translate3d(0,.42em,0);filter:blur(5px)}}
  @media (prefers-reduced-motion:reduce){.pw{animation:none}}
  @media print{.pw{animation:none}}
</style>
