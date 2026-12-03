<!-- Inicio (#inicio, #inicio/semana, #semana, #inicio/ruta).
     Dos versiones según esNuevo(): presentación breve para quien empieza (Bienvenida) y «Hola de nuevo» para quien vuelve
     (Reanudar en los primeros 400 px, anillo con 3 cifras y «Tu semana» resumida debajo). El listado de cursos vive en Programa.
     Momentos de cierre: semana cumplida, logro nuevo y curso completado (revisarMomentos, uno por visita como mucho). -->
<script>
  import {esNuevo, estado} from '../lib/store.svelte.js';
  import Bienvenida from '../components/inicio/Bienvenida.svelte';
  import HolaDeNuevo from '../components/inicio/HolaDeNuevo.svelte';
  import TuSemana from '../components/inicio/TuSemana.svelte';
  import {revisarMomentos} from '../components/inicio/util.js';
  let {ruta} = $props();

  /* la versión se decide al llegar: si eliges ruta o nivel en la presentación no cambia de golpe bajo tus pies */
  const nuevo = esNuevo();
  const ahora = $derived(esNuevo());

  $effect(() => {
    estado.rev; /* se vuelve a mirar tras cada cambio del avance (p. ej. al cerrar la semana) */
    if (ahora) return;
    let t = setTimeout(() => {t = 0; revisarMomentos()}, 500);
    return () => {if (t) clearTimeout(t)};
  });
</script>

{#if nuevo}
  <Bienvenida />
  {#if ruta.anchor === 'semana'}<TuSemana />{/if}
{:else}
  <HolaDeNuevo />
  <TuSemana />
{/if}
