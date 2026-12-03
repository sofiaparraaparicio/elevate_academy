<!-- Laboratorio (#laboratorio): los diez laboratorios en una rejilla de tarjetas ordenada por curso.
     Cabecera compacta con ilustración propia. Cada tarjeta entera es un enlace a #lab-<nombre> (precarga el fragmento al
     pasar el puntero o enfocar); dice de qué curso es y si ya lo has probado (marca `lab:<nombre>`, solo «probado»). -->
<script>
  import {cu, g, datos} from '../lib/store.svelte.js';
  import {preloadLab} from '../lib/lab.js';
  import Cabecera from '../components/referencia/Cabecera.svelte';
  import Ilustracion from '../components/referencia/Ilustracion.svelte';
  import Card from '../components/ui/Card.svelte';
  import Badge from '../components/ui/Badge.svelte';
  import {revelar} from '../components/ui/movimiento.js';
  let {ruta} = $props();
  const labs = cu.labsSorted();
  const probados = $derived(labs.filter(([k]) => g('lab:' + k)).length);
</script>

<Cabecera titulo="Laboratorio" lead="Diez laboratorios interactivos, uno por idea clave, ordenados por curso. Ábrelos a pantalla completa para proyectarlos en clase; también están dentro de las lecturas de cada curso.">
  {#snippet kicker()}Practica con las manos{/snippet}
  {#snippet ilus()}<Ilustracion tipo="laboratorio" />{/snippet}
</Cabecera>

<section class="band" aria-labelledby="h-labs">
  <div class="wrap">
    <div class="sec-h">
      <h2 id="h-labs">Los diez laboratorios</h2>
      <p class="muted cnt" aria-live="polite">{probados ? `Has probado ${probados} de ${labs.length}` : 'Todavía no has probado ninguno: empieza por el primero'}</p>
    </div>
    <ol class="rej" use:revelar={{hijos: ':scope > li'}}>
      {#each labs as [k, [t, d, mi]]}
        <li>
          <Card interactive pad="md" class="lt">
            <p class="cur"><span class="n" aria-hidden="true">{mi + 1}</span><span>Curso {mi + 1} · {datos.M[mi].short}</span></p>
            <h3><a class="stretch" href="#lab-{k}" onpointerenter={() => preloadLab(k)} onfocus={() => preloadLab(k)}>{t}</a></h3>
            <p class="d">{d}</p>
            <p class="pie">{#if g('lab:' + k)}<Badge tone="ok">Probado</Badge>{:else}<span class="abrir">Abrir el laboratorio<span aria-hidden="true"> →</span></span>{/if}</p>
          </Card>
        </li>
      {/each}
    </ol>
  </div>
</section>

<style>
  .cnt{font-size:var(--fs-sm)}
  .rej{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,272px),1fr));gap:var(--sp-4)}
  .rej li{display:grid}
  .rej :global(.lt){display:grid;grid-template-rows:auto auto 1fr auto;gap:var(--sp-2);height:100%}
  .cur{display:flex;align-items:center;gap:10px;font:700 var(--fs-xs)/1.3 var(--font-text);letter-spacing:.06em;text-transform:uppercase;color:var(--muted)}
  .n{display:grid;place-items:center;width:28px;height:28px;border-radius:var(--r-s);background:var(--tint);color:var(--link-strong);font:600 var(--fs-sm)/1 var(--font-mono);letter-spacing:0}
  h3{font-size:var(--fs-lg);line-height:var(--lh-snug)}
  h3 a{color:var(--ink);text-decoration:none}
  h3 a:hover{color:var(--link)}
  .d{font-size:var(--fs-sm);color:var(--ink-2)}
  .pie{margin-top:var(--sp-2);min-height:28px;display:flex;align-items:center}
  .abrir{font-size:var(--fs-sm);font-weight:700;color:var(--link)}
  @media (forced-colors:active){.n{border:1px solid CanvasText}}
</style>
