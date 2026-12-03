<!-- Icono de un tipo de elemento (lectura, práctica, laboratorio, vídeo, curso externo, libro, cuestionario, examen, proyecto). -->
<script>
  import {IC, icoKey} from './util.js';
  let {e, size = 20} = $props();
</script>
<svg class="ico" width={size} height={size} viewBox="0 0 24 24" aria-hidden="true"><path d={IC[icoKey(e)] || IC.lectura} /></svg>
<style>
  .ico{flex:none;fill:none;stroke:currentColor;stroke-width:1.7;stroke-linecap:round;stroke-linejoin:round}
</style>
