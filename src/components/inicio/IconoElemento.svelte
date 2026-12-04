<!-- Icono del tipo de elemento (lectura, práctica, laboratorio, recurso, cuestionario, examen, proyecto). Decorativo.
     Props: tipo (e.type), size (px, 20). Trazo de 2 px en currentColor. -->
<script>
  let {tipo = 'lectura', size = 20} = $props();
</script>

<svg class="ico" viewBox="0 0 24 24" width={size} height={size} aria-hidden="true" focusable="false">
  {#if tipo === 'lectura'}
    <path d="M4 5.5A1.5 1.5 0 0 1 5.5 4H11v16H5.5A1.5 1.5 0 0 1 4 18.5Z" /><path d="M20 5.5A1.5 1.5 0 0 0 18.5 4H13v16h5.5a1.5 1.5 0 0 0 1.5-1.5Z" />
  {:else if tipo === 'practica'}
    <circle cx="12" cy="12" r="8.5" /><path d="m8.5 12.2 2.4 2.4 4.6-5" />
  {:else if tipo === 'lab'}
    <path d="M9.5 3.5h5M10.5 3.5v5.2L5.3 18a1.6 1.6 0 0 0 1.4 2.4h10.6a1.6 1.6 0 0 0 1.4-2.4l-5.2-9.3V3.5" /><path d="M7.8 14.5h8.4" />
  {:else if tipo === 'recurso'}
    <rect x="3.5" y="5.5" width="17" height="13" rx="2" /><path d="m10.5 9.5 4 2.5-4 2.5Z" />
  {:else if tipo === 'cuaderno'}
    <path d="M5 3.5h12a2 2 0 0 1 2 2v13a2 2 0 0 1-2 2H5Z" /><path d="M9 3.5v17M12 8.5l3 2.5-3 2.5M13 16.5h3" />
  {:else if tipo === 'quiz'}
    <path d="M9 6.5h10M9 12h10M9 17.5h10" /><path d="m4 6.5 1 1 2-2M4 12l1 1 2-2M4 17.5l1 1 2-2" />
  {:else if tipo === 'examen'}
    <circle cx="12" cy="9.5" r="5.5" /><path d="m8.8 14 -1.3 6.5 4.5-2.3 4.5 2.3-1.3-6.5" />
  {:else}
    <path d="M3.5 7.5A1.5 1.5 0 0 1 5 6h4.2l2 2.2H19a1.5 1.5 0 0 1 1.5 1.5v8.8A1.5 1.5 0 0 1 19 20H5a1.5 1.5 0 0 1-1.5-1.5Z" />
  {/if}
</svg>

<style>
  .ico{display:block;flex:none;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}
</style>
