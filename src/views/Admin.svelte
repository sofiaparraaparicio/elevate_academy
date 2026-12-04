<!-- Panel de gestión (#admin), solo para quien está en la tabla «admins»: cifras básicas y entregas pendientes que aún no
     tienen revisiones suficientes (anónimas). Desde aquí se revisa cualquiera (la revisión del equipo aprueba sola). -->
<script>
  import Cabecera from '../components/referencia/Cabecera.svelte';
  import Stat from '../components/ui/Stat.svelte';
  import Button from '../components/ui/Button.svelte';
  import Skeleton from '../components/ui/Skeleton.svelte';
  import {datos} from '../lib/store.svelte.js';
  import {cuenta} from '../lib/cuenta.svelte.js';
  let {ruta} = $props();
  let res = $state(null), error = $state(''), cargando = $state(true);
  const conCuenta = $derived(cuenta.disponible && !!cuenta.sesion);
  const cargar = async () => {
    cargando = true; error = '';
    try {const ev = await import('../lib/evaluacion.js'); res = await ev.api.adminResumen()} catch (x) {error = x.message}
    cargando = false;
  };
  $effect(() => {if (conCuenta) cargar(); else cargando = cuenta.comprobando});
  const curso = id => datos.M.findIndex(m => m.id === id) + 1;
  const dias = s => Math.max(0, Math.floor((Date.now() - new Date(s).getTime()) / 864e5));
  const CIFRAS = [['personas', 'personas con cuenta'], ['aprobados', 'exámenes aprobados'], ['entregas', 'entregas activas'], ['pendientes', 'pendientes de revisión'], ['aprobadas', 'entregas aprobadas'], ['revisiones', 'revisiones'], ['certificados', 'certificados vigentes']];
</script>

<Cabecera titulo="Panel de gestión" lead="Entregas que esperan revisión y cifras básicas de la evaluación. Tu revisión como equipo aprueba una entrega sin esperar a la segunda." kicker="Solo para quien gestiona el curso" />

<section class="band">
  <div class="wrap">
    {#if cargando}
      <div class="sk" aria-hidden="true"><Skeleton variant="block" height="96px" /><Skeleton variant="block" height="220px" /></div>
    {:else if !conCuenta}
      <p class="aviso">Entra con tu cuenta para ver el panel.</p>
    {:else if error}
      <p class="aviso" role="alert">{error}</p>
    {:else if res}
      <div class="cifras">{#each CIFRAS as [k, t]}<Stat value={res.cifras[k] ?? 0} label={t} />{/each}</div>
      <h2 class="h">Entregas pendientes ({res.pendientes.length})</h2>
      {#if !res.pendientes.length}
        <p>No hay entregas pendientes de revisión.</p>
      {:else}
        <!-- svelte-ignore a11y_no_noninteractive_tabindex -->
        <div class="scroll" tabindex="0" role="region" aria-labelledby="adm-cap">
          <table class="tbl">
            <caption id="adm-cap" class="sr">Entregas pendientes de revisión, de la más antigua a la más reciente</caption>
            <thead><tr><th scope="col">Curso</th><th scope="col">Variante</th><th scope="col" class="num">Versión</th><th scope="col" class="num">Esperando</th><th scope="col" class="num">Revisiones</th><th scope="col"><span class="sr">Acción</span></th></tr></thead>
            <tbody>
              {#each res.pendientes as p (p.id)}
                <tr class:vieja={dias(p.creado) >= 7}>
                  <td>Curso {curso(p.curso)}</td><td>{p.variante === 'negocio' ? 'Sin código' : 'Técnica'}</td><td class="num">{p.version}</td>
                  <td class="num">{dias(p.creado)} {dias(p.creado) === 1 ? 'día' : 'días'}</td><td class="num">{p.revisiones} de 2</td>
                  <td><Button size="sm" variant="secondary" href="#revisar/{p.curso}/{p.id}">Revisar<span class="sr"> la entrega del curso {curso(p.curso)}, versión {p.version}</span></Button></td>
                </tr>
              {/each}
            </tbody>
          </table>
        </div>
      {/if}
      <p class="fine pie">Para dar acceso a otra persona del equipo, añade su identificador de usuario a la tabla <code>admins</code> desde el panel de Supabase.</p>
    {/if}
  </div>
</section>

<style>
  .cifras{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,150px),1fr));gap:var(--sp-4);margin-bottom:var(--sp-6)}
  .h{font-size:var(--fs-xl);margin-bottom:var(--sp-3)}
  .tbl th,.tbl td{padding:8px 12px;vertical-align:middle}
  .num{text-align:right}
  tr.vieja td{background:var(--warn-bg)}
  .pie{margin-top:var(--sp-5)}
  .aviso{padding:var(--sp-4);border:1px solid var(--warn);background:var(--warn-bg);border-radius:var(--r-m)}
  .sk{display:grid;gap:var(--sp-4)}
</style>
