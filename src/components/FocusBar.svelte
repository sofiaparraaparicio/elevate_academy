<!-- Barra mínima del modo foco (reproductor): isotipo, miga «Curso N › Módulo» y «Salir». Sin menú global ni pie.
     Ocupa 48 px (≤ 12 % de la pantalla en móvil). Props: curso (índice), modulo (título), salir (href), children (extra a la derecha). -->
<script>
  import Isotipo from './Isotipo.svelte';
  import ThemeToggle from './ThemeToggle.svelte';
  import {datos} from '../lib/store.svelte.js';
  let {curso, modulo = '', salir, children} = $props();
</script>

<header class="fb">
  <a class="home" href="#inicio" aria-label="Elevate Academy, inicio"><Isotipo size={26} /></a>
  <nav class="crumb" aria-label="Miga de pan">
    <a href="#modulo-{curso + 1}"><span class="k">Curso {curso + 1}</span><span class="n">: {datos.M[curso].short}</span></a>
    {#if modulo}<span class="sep" aria-hidden="true">›</span><span class="mod" aria-current="location">{modulo}</span>{/if}
  </nav>
  <div class="r">{@render children?.()}<ThemeToggle /><a class="out" href={salir}>Salir<span class="sr"> del reproductor</span></a></div>
</header>

<style>
  .fb{position:sticky;top:0;z-index:40;display:flex;align-items:center;gap:12px;height:48px;padding-inline:max(12px,env(safe-area-inset-left,0px)) max(12px,env(safe-area-inset-right,0px));background:color-mix(in srgb,var(--bg) 90%,transparent);backdrop-filter:blur(12px);border-bottom:1px solid var(--rule)}
  .home{display:grid;place-items:center;width:40px;height:40px;border-radius:var(--r-m);flex:none}
  .crumb{display:flex;align-items:center;gap:8px;min-width:0;font-size:var(--fs-sm);white-space:nowrap}
  .crumb a{flex:none;color:var(--ink-2);text-decoration:none;font-weight:600}
  .crumb a:hover{color:var(--ink);text-decoration:underline}
  .sep{color:var(--muted)}
  .mod{overflow:hidden;text-overflow:ellipsis;color:var(--ink);font-weight:700}
  .r{display:flex;align-items:center;gap:8px;margin-left:auto;flex:none}
  .out{display:inline-flex;align-items:center;min-height:40px;padding:6px 14px;border-radius:var(--r-m);border:1px solid var(--rule-strong);color:var(--ink);font-weight:700;font-size:var(--fs-sm);text-decoration:none}
  .out:hover{border-color:var(--ink)}
  /* pantallas bajas (≤ 480 px de alto): la barra no se fija, para dejar sitio a la lectura */
  @media (max-height:480px){.fb{position:static}}
  @media print{.fb{display:none}}
  @media (max-width:640px){.n{display:none}.fb :global(.tt){display:none}}
  @media (max-width:420px){.mod{max-width:42vw}}
</style>
