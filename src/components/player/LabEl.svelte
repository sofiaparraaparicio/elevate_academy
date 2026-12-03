<!-- Laboratorio dentro del curso: descripción, el laboratorio a tamaño grande (se monta bajo demanda; tocarlo lo marca para
     este curso) y enlace al modo clase. Se completa con «Marcar como completado» o al usarlo.
     Props: mi, e (elemento lab). -->
<script>
  import {lab} from '../../lib/lab.js';
  import {datos} from '../../lib/store.svelte.js';
  let {mi, e} = $props();
  const info = $derived(datos.LABINFO[e.lab] || ['', '', mi]);
</script>

<p class="intro">{@html info[1]}</p>
<div class="caja" use:lab={{nombre: e.lab, curso: mi, grande: true}}></div>
<p class="fine pie"><a href="#lab-{e.lab}">Abrir en modo clase o a pantalla completa</a>. Al usarlo, cuenta como hecho en este curso.</p>

<style>
  .intro{color:var(--ink-2);max-width:62ch;margin-bottom:var(--sp-5)}
  .caja{min-height:320px}
  .pie{margin-top:var(--sp-4)}
</style>
