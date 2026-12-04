<!-- Rutas por perfil: cada ruta con su perfil, tres cifras grandes (horas · semanas a tu ritmo · de pago), los cursos que
     incluye (tira de 8) y los perfiles profesionales a los que prepara. Elegir una ruta la guarda (A.setRoute), lo anuncia
     y muestra el efecto en el acto. Props: roles (filas ROLES de los datos de Estado: [perfil, qué hace, cursos, cobertura, ruta]). -->
<script>
  import {datos, cu, elegirRuta, textos, cargarTextos} from '../../lib/store.svelte.js';
  cargarTextos();
  import {datosRuta, eurosRuta, hS} from './util.js';
  import {revelar, brillo} from '../ui/movimiento.js';
  let {roles = []} = $props();
  const actual = $derived(cu.ROUTE().id);
  const rutas = $derived(datos.ROUTES.map(r => ({r, d: datosRuta(r), perfiles: roles.filter(x => x[4] === r.id)})));
  const sinRuta = $derived(roles.filter(x => !x[4]));
  const COB = {alta: 'Te prepara bien', media: 'Te prepara en parte', baja: 'Solo la base'};
  let msg = $state('');
  const elegir = r => {
    if (r.id === actual) return;
    msg = elegirRuta(r.id);
  };
</script>

<div class="rutas" use:revelar={{hijos: ':scope > .ruta'}}>
  {#each rutas as {r, d, perfiles} (r.id)}
    {@const on = r.id === actual}
    <article class="ruta" class:on aria-labelledby="ru-{r.id}" use:brillo>
      <header>
        <h3 id="ru-{r.id}">{r.name}</h3>
        {#if on}<span class="tuya">Tu ruta</span>{/if}
      </header>
      <p class="who">{r.who}</p>
      {#if textos.cargados && r.promesa}<p class="prom">{r.promesa}</p>{/if}
      <p class="fine coste">{d.pago ? `${Math.round(d.pago)} h de cursos de pago: aparte ${eurosRuta(r)}, o 0 € con «Solo recursos gratuitos».` : 'Sin costes aparte en recursos externos.'}</p>
      <dl class="cifras">
        <div><dt>Duración</dt><dd><b>{Math.round(d.h)}</b> h</dd></div>
        <div><dt>A tu ritmo</dt><dd><b>{d.semanas}</b> sem.</dd></div>
        <div><dt>Propias</dt><dd><b>{Math.round(d.propias)}</b> h</dd></div>
      </dl>
      <div class="tira" role="img" aria-label="Incluye los cursos {d.cursos.map(i => i + 1).join(', ')}">
        {#each datos.M as m, i}<span class:in={d.cursos.includes(i)} title="Curso {i + 1}. {m.short}">{i + 1}</span>{/each}
      </div>
      {#if perfiles.length}
        <div class="perf"><p class="perf-h">Para perfiles de</p>
          <ul>{#each perfiles as p}<li><b>{p[0]}</b> <span class="cob">· {COB[p[3]] || ''}</span></li>{/each}</ul>
        </div>
      {/if}
      <details class="mas">
        <summary>Más detalles</summary>
        {#if textos.cargados && r.coste}<p><b>Coste.</b> {r.coste}</p>{/if}
        {#if textos.cargados && r.nota}<p>{r.nota}</p>{/if}
        <p class="fine">{hS(d.propias)} de Elevate Academy, {hS(d.gratis)} de recursos externos gratuitos y {hS(d.pago)} de pago.</p>
        {#if textos.cargados && r.costeEuros && r.costeEuros.max}<p class="fine">{r.costeEuros.nota}</p>{/if}
      </details>
      <button type="button" class="elegir" aria-pressed={on} aria-describedby="ru-{r.id}" onclick={() => elegir(r)}>{on ? 'Es tu ruta' : 'Elegir esta ruta'}</button>
    </article>
  {/each}
</div>
{#if msg}<p class="msg" role="status">{msg} <a href="#plan">Ver los cursos</a></p>{/if}
{#if sinRuta.length}
  <p class="fine nota">{#each sinRuta as x}{x[0]}: ninguna ruta lo cubre por completo; te sirven los cursos {x[2].replace(/, (\d+)$/, ' y $1')}. {/each}</p>
{/if}

<style>
  .prom{font-size:var(--fs-sm);color:var(--ink-2)}
  .coste{margin-top:-4px}
  .rutas{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,290px),1fr));gap:var(--sp-4)}
  @media (max-width:640px){.rutas{grid-template-columns:none;grid-auto-flow:column;grid-auto-columns:min(84%,320px);overflow-x:auto;scroll-snap-type:x mandatory;margin-inline:calc(-1 * var(--gut));padding:4px var(--gut) 12px;scroll-padding-inline:var(--gut)}.ruta{scroll-snap-align:start}}
  .ruta{position:relative;display:flex;flex-direction:column;gap:var(--sp-3);padding:var(--sp-5);border:1px solid var(--rule);border-radius:var(--r-l);background:var(--card);box-shadow:var(--elev-1);transition:border-color var(--t-fast),box-shadow var(--t-med) var(--ease),transform var(--t-med) var(--ease)}
  .ruta:hover{transform:translateY(-3px);box-shadow:var(--elev-2)}
  .ruta.on{border-color:var(--accent-fill);box-shadow:0 0 0 1px var(--accent-fill),var(--glow)}
  @media (prefers-reduced-motion:reduce){.ruta:hover{transform:none}}
  header{display:flex;flex-wrap:wrap;align-items:baseline;justify-content:space-between;gap:4px 10px}
  h3{font-size:var(--fs-lg);line-height:var(--lh-snug)}
  .tuya{font-size:var(--fs-xs);font-weight:700;color:var(--link);background:var(--sel-bg);padding:2px 8px;border-radius:var(--r-pill)}
  .who{font-size:var(--fs-sm);color:var(--ink-2)}
  .cifras{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;margin:0;padding:var(--sp-3) 0;border-block:1px solid var(--rule)}
  .cifras dt{font-size:var(--fs-xs);color:var(--muted)}
  .cifras dd{margin:0;font-size:var(--fs-xs);color:var(--ink-2);white-space:nowrap}
  .cifras b{font:600 var(--fs-xl)/1.1 var(--font-disp);color:var(--ink);font-variant-numeric:tabular-nums}
  .tira{display:flex;gap:4px}
  .tira span{flex:1;display:grid;place-items:center;height:24px;border-radius:5px;font:600 11px/1 var(--font-mono);color:var(--muted);border:1px dashed var(--line)}
  .tira span.in{background:var(--accent-fill);border:1px solid var(--accent-fill);color:var(--on-accent)}
  .perf{font-size:var(--fs-xs);color:var(--ink-2)}
  .perf-h{display:block;color:var(--muted);font-weight:700;letter-spacing:.04em;text-transform:uppercase;margin-bottom:2px}
  .perf ul{list-style:none;margin:0;padding:0;display:grid;gap:2px}
  .perf b{color:var(--ink)}
  .cob{font-weight:400;color:var(--muted)}
  .mas{font-size:var(--fs-sm);color:var(--ink-2)}
  .mas summary{cursor:pointer;color:var(--link);font-weight:600;min-height:36px;display:flex;align-items:center}
  .mas p{margin-top:6px}
  .elegir{margin-top:auto;font-weight:700;background:transparent;border:1.5px solid var(--line);color:var(--ink)}
  .elegir:hover{border-color:var(--ink)}
  .elegir[aria-pressed=true]{background:var(--sel-bg);border-color:var(--accent-fill);color:var(--link);cursor:default}
  .elegir[aria-pressed=true]::before{content:"✓ "}
  .msg{margin-top:var(--sp-4);padding:12px 16px;border-radius:var(--r-m);background:var(--ok-bg);color:var(--ink);font-size:var(--fs-sm)}
  .nota{margin-top:var(--sp-4);max-width:80ch}
  @media (forced-colors:active){.ruta.on{outline:3px solid Highlight}.tira span.in{background:Highlight;color:HighlightText;forced-color-adjust:none}}
</style>
