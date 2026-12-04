<!-- Programa (#plan, #plan/rutas, #plan/calendario): catálogo y plan. Aquí, y solo aquí, se listan los 8 cursos, se elige la
     ruta y se ajusta el ritmo con su calendario. Inicio dice qué toca hoy; Mi progreso, lo hecho. -->
<script module>
  import {cargarTextos} from '../lib/store.svelte.js';
  const DATOS = {roles: []};
  /* los perfiles profesionales viven en los datos de Estado de la IA (6 KB): se traen antes de pintar para no mover la página */
  export async function load() {
    /* el import directo hace que index.html precargue textos.js con la vista (scripts/precarga-vista.js) */
    const tx = Promise.all([import('../data/textos.js'), cargarTextos()]);
    if (DATOS.roles.length) return tx;
    try {const mod = await import('../data/estado.js'), E = mod.default || mod; DATOS.roles = Array.isArray(E.ROLES) ? E.ROLES : []} catch (e) {DATOS.roles = []}
    await tx;
  }
</script>

<script>
  import {datos, cu, se, A, say} from '../lib/store.svelte.js';
  import {WK} from '../lib/fechas.js';
  import {monthYear} from '../lib/fechas.js';
  import {fmt, NB} from '../lib/util.js';
  import FilaCurso from '../components/curso/FilaCurso.svelte';
  import Rutas from '../components/curso/Rutas.svelte';
  import Calendario from '../components/curso/Calendario.svelte';
  import {hS} from '../components/curso/util.js';
  import FondoVivo from '../components/ui/FondoVivo.svelte';
  import Palabras from '../components/ui/Palabras.svelte';
  import {revelar} from '../components/ui/movimiento.js';
  let {ruta} = $props();

  const E = datos.EST && datos.EST.programa ? datos.EST.programa : {};
  const titulo = E.t || 'Programa de IA y Machine Learning';
  const sub = E.sub || '';
  const hab0 = Array.isArray(E.habilidades) ? E.habilidades : [];
  const AV = datos.AVISOS || {};

  const R = $derived(cu.ROUTE());
  const horas = $derived(cu.horasPrograma());
  const enRuta = $derived(cu.routeMods());
  const activo = $derived(cu.activeIdx());
  const eta = $derived(se.eta());
  const pago = $derived(cu.horasPago());
  const dd = $derived(cu.horasDesglose());
  const dd0 = $derived(cu.horasDesglose(R, false));
  const gratis = $derived(cu.GRATIS());
  const hab = $derived(Array.isArray(R.habilidades) && R.habilidades.length ? R.habilidades : hab0);
  const eur = c => !c || !c.max ? '0' + NB + '€' : c.min === c.max ? c.min + NB + '€' : `${c.min}–${c.max}${NB}€`;
  const setGratis = on => {A.setGratis(on); say(on ? 'Solo recursos gratuitos: los cursos de pago de tu ruta se cambian por alternativas gratuitas.' : 'Incluyes los cursos externos de pago de tu ruta.')};
  const pace = $derived(cu.pace());

  let ritmo = $state(cu.pace());
  $effect(() => {ritmo = pace});
  let rT = 0;
  const cambiaRitmo = v => {ritmo = +v; A.setPace(v); clearTimeout(rT); rT = setTimeout(() => {const e = se.eta(); say(`Ritmo: ${ritmo} horas por semana.${e.done ? '' : ` Terminarías hacia ${monthYear(e.end)}.`}`)}, 500)};

  const metodo = [
    ['Decidir', 'Elige el nivel de la semana, el curso y un objetivo concreto.'],
    ['Cumplir', 'Avanza elemento a elemento: lectura, práctica, laboratorio y recurso.'],
    ['Revisar', 'Cierra la semana en dos minutos: qué has hecho, qué te ha costado y qué ajustas.'],
    ['Repetir', 'Repasa a los dos días, a la semana y al mes de aprobar cada examen final.']
  ];
  const semana = $derived(se.weekRows());
  const nivel = $derived(se.LV[se.wkLv(WK())]);
</script>

<!-- cabecera compacta -->
<section class="band on-dark cab">
  <FondoVivo isotipo />
  <div class="wrap in">
    <p class="kicker">Programa · {datos.M.length} cursos</p>
    <h1><Palabras texto={titulo} /></h1>
    {#if R.id !== 'completo' && R.promesa}<p class="sub">{R.promesa}</p>{:else if sub}<p class="sub">{sub}</p>{/if}
    <dl class="hechos">
      <div><dt>Nivel</dt><dd>De principiante a avanzado</dd></div>
      <div><dt>Duración</dt><dd>unas {hS(horas)} <span class="sec">en tu ruta: {hS(dd.propias)} propias y {hS(dd.gratis + dd.pago)} externas · <a href="#incluye">qué incluye</a></span></dd></div>
      <div><dt>Ritmo</dt><dd>{pace}{NB}h por semana · <a href="#plan/calendario">cambiar</a></dd></div>
      <div><dt>Tu ruta</dt><dd>{R.name} · <a href="#plan/rutas">cambiar</a></dd></div>
    </dl>
    {#if hab.length}
      <div class="hab"><h2 class="sr">Habilidades que obtendrás</h2>
        <ul aria-label="Habilidades que obtendrás">{#each hab as h, i}<li class="ea-sube" style="--rv-i:{Math.min(i, 12) + 4}">{h}</li>{/each}</ul>
      </div>
    {/if}
  </div>
</section>

<!-- los 8 cursos -->
<section class="band" aria-labelledby="cursosT">
  <div class="wrap">
    <div class="sec-h"><h2 id="cursosT">Los {datos.M.length} cursos</h2><span class="fine">{enRuta.length} en tu ruta · {R.name}</span></div>
    <ol class="cursos" use:revelar={{hijos: ':scope > li'}}>
      {#each datos.M as m, i (m.id)}<FilaCurso mi={i} activo={i === activo} />{/each}
    </ol>
    <p class="fine pie">Cada curso se completa al aprobar sus elementos calificados: los cuestionarios de cada módulo, el examen final y el proyecto. Las lecturas, los laboratorios y los recursos externos marcan tu progreso.</p>
  </div>
</section>

<!-- rutas por perfil -->
<section class="band alt" id="rutas" aria-labelledby="rutasT">
  <div class="wrap">
    <h2 id="rutasT">Elige tu ruta</h2>
    <p class="intro2">Cada ruta es un camino por el programa según tu perfil y tu objetivo. Puedes cambiarla cuando quieras: lo que ya has hecho se conserva. Con «Ya lo domino» marcas lo que ya sabes sin que cuente como horas cursadas.</p>
    <label class="gratis ck ea-check">
      <input type="checkbox" checked={gratis} onchange={e => setGratis(e.currentTarget.checked)} />
      <svg viewBox="0 0 24 24" aria-hidden="true"><path pathLength="1" d="M5 12.5l4.5 4.5L19 7.5" /></svg>
      <span><b>Solo recursos gratuitos</b>: cambia los cursos externos de pago de tu ruta por alternativas gratuitas. Pierdes sus vídeos, sus laboratorios calificados y su certificado; no pierdes nada del temario de Elevate Academy. Lo que ya has hecho se conserva.</span>
    </label>
    <div class="mt"><Rutas roles={DATOS.roles} /></div>
  </div>
</section>

<!-- calendario y ritmo -->
<section class="band" id="calendario" aria-labelledby="calT">
  <div class="wrap">
    <h2 id="calT">Tu calendario, a tu ritmo</h2>
    <div class="cal-g">
      <div class="ritmo">
        <label for="ritmo"><span>Ritmo habitual</span><output for="ritmo">{ritmo}{NB}h por semana</output></label>
        <input id="ritmo" type="range" min="2" max="25" step="1" value={ritmo} aria-valuetext="{ritmo} horas por semana" oninput={e => cambiaRitmo(e.currentTarget.value)} />
        {#if eta.done}
          <p class="eta">Has completado todo lo de tu ruta.</p>
        {:else}
          <p class="eta">Terminarías hacia <b>{monthYear(eta.end)}</b>, en unas {eta.weeks} semanas.</p>
          <details class="calc">
            <summary>Cómo se calcula</summary>
            <p>Te quedan unas {hS(eta.rem)} entre lecturas, laboratorios, cuestionarios, recursos externos y proyectos. El calendario las reparte curso a curso y en orden, a {pace}{NB}h por semana; si alternas semanas de nivel Medio o Mínimo, terminarías hacia {monthYear(eta.endSlow)}. Las mismas horas fijan las fechas límite sugeridas de cada módulo.</p>
            {#if AV.horas}<p>{AV.horas}</p>{/if}
          </details>
        {/if}
      </div>
      <Calendario />
    </div>
  </div>
</section>

<!-- cómo se estudia -->
<section class="band alt" aria-labelledby="metT">
  <div class="wrap">
    <div class="sec-h"><h2 id="metT">Cómo se estudia: el método ELEVATE</h2><a href="#inicio/semana">Tu semana, en Inicio</a></div>
    <ol class="metodo" use:revelar={{hijos: ':scope > li'}}>
      {#each metodo as [t, d], k}<li><span class="paso num-f" aria-hidden="true">{k + 1}</span><b>{t}</b><span>{d}</span></li>{/each}
    </ol>
    <p class="noguilt">¿Una semana sin estudiar? Es parte del proceso. Vuelve al mínimo, reajusta tus fechas y sigue: tu racha tiene un comodín y las semanas cumplidas no se pierden.</p>
    <div class="pleg">
      {#if datos.METHODS?.length}
        <details>
          <summary>Técnicas que funcionan</summary>
          <ol class="tec">{#each datos.METHODS as [t, d]}<li><b>{@html t}</b> <span>{@html d}</span></li>{/each}</ol>
        </details>
      {/if}
      {#if semana.length}
        <details>
          <summary>Una semana tipo ({nivel.n.toLowerCase()}, {fmt(se.lvTarget(se.wkLv(WK())), 1)}{NB}h)</summary>
          <p class="fine">Reparto orientativo del nivel de esta semana. Lo importante es la constancia, no el día concreto.</p>
          <ul class="dias">{#each semana as [d, a, h]}<li><b>{d}</b><span>{@html a}</span><span class="num-f">{fmt(h, 1)}{NB}h</span></li>{/each}</ul>
        </details>
      {/if}
    </div>
  </div>
</section>

<!-- requisitos y coste -->
<section class="band" aria-labelledby="reqT">
  <div class="wrap">
    <h2 id="reqT" class="sr">Requisitos y coste</h2>
    <div class="req">
      <div class="caja"><h3>Requisitos de acceso</h3><p>{AV.requisitos || 'Ninguno para empezar.'}</p></div>
      <div class="caja" id="s-coste"><h3>Sobre Coursera y el coste</h3>
        <p class="pago">En tu ruta: <b>{hS(dd.propias)} de Elevate Academy</b> (lecturas, cuestionarios, laboratorios, cuadernos y proyectos), {hS(dd.gratis)} de recursos externos gratuitos y {hS(dd.pago)} de recursos externos de pago{dd.pago ? `, que cuestan aparte unos ${eur(R.costeEuros)}` : ''}.{#if gratis && dd0.pago} Tienes activada «Solo recursos gratuitos»: sin ella serían {hS(dd0.pago)} de pago ({eur(R.costeEuros)}).{/if} <a href="#incluye">Qué incluye y qué cuesta</a>.</p>
        <details><summary>Qué significa «De pago»</summary><p>{AV.coursera || 'Algunos cursos son de pago para completarlos: llevan la etiqueta «De pago».'}</p></details>
      </div>
    </div>
  </div>
</section>

<style>
  .gratis{display:flex;gap:10px;align-items:flex-start;margin-top:var(--sp-4);max-width:80ch;cursor:pointer}
  .gratis input{flex:none;width:20px;height:20px;margin-top:2px;accent-color:var(--ok)}
  .cab{position:relative;overflow:hidden;background:var(--band);border-bottom:1px solid color-mix(in srgb,#00D9FF 18%,transparent);color:#fff;padding-block:clamp(28px,4vw,48px)}
  .in{position:relative}
  .cab .kicker{color:var(--cyan)}
  .cab h1{color:#fff;margin-top:6px;font-size:var(--fs-3xl)}
  .sub{margin-top:10px;max-width:72ch;color:#cbd5e1;font-size:var(--fs-md)}
  .hechos{display:grid;grid-template-columns:repeat(4,minmax(0,auto));justify-content:start;gap:12px 40px;margin:var(--sp-5) 0 0;padding-top:var(--sp-4);border-top:1px solid var(--rule)}
  .hechos dt{font-size:var(--fs-xs);font-weight:700;letter-spacing:.06em;text-transform:uppercase;color:var(--muted)}
  .hechos dd{margin:2px 0 0;font-weight:600;color:#fff}
  .hechos .sec{font-weight:400;color:var(--muted)}
  .hab ul{display:flex;flex-wrap:wrap;gap:6px;list-style:none;margin:var(--sp-4) 0 0;padding:0}
  .hab li{white-space:nowrap;flex:none}
  .hab li{padding:4px 10px;border-radius:var(--r-pill);border:1px solid var(--rule);font-size:var(--fs-xs);color:#dbe4f0;background:color-mix(in srgb,#0B1320 82%,transparent);transition:border-color var(--t-fast),color var(--t-fast)}
  .hab li:hover{border-color:color-mix(in srgb,#00D9FF 60%,transparent);color:#fff}
  .cursos{list-style:none;margin:0;padding:0;border:1px solid var(--rule);border-radius:var(--r-l);overflow:hidden;background:var(--card);box-shadow:var(--elev-1)}
  .cursos :global(li:last-child){border-bottom:0}
  .pie{margin-top:var(--sp-4);max-width:80ch}
  .mt{margin-top:var(--sp-5)}
  .cal-g{display:grid;grid-template-columns:280px minmax(0,1fr);gap:var(--sp-6);align-items:start;margin-top:var(--sp-5)}
  .ritmo label{display:flex;justify-content:space-between;gap:8px;font-weight:700;font-size:var(--fs-sm)}
  .ritmo output{font-weight:700;color:var(--link);font-variant-numeric:tabular-nums}
  .eta{margin-top:var(--sp-2);font-size:var(--fs-sm);color:var(--ink-2)}
  .calc{margin-top:var(--sp-3);font-size:var(--fs-sm);color:var(--ink-2)}
  .calc summary,.pleg summary,.caja summary{cursor:pointer;color:var(--link);font-weight:600;min-height:44px;display:flex;align-items:center}
  .calc p{margin-top:6px}
  .metodo{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:var(--sp-4)}
  .metodo li{display:flex;flex-direction:column;gap:4px;padding:var(--sp-4);border-radius:var(--r-l);background:var(--card);border:1px solid var(--rule)}
  .paso{display:grid;place-items:center;width:28px;height:28px;border-radius:50%;background:var(--tint);color:var(--link);font-weight:600;font-size:var(--fs-xs)}
  .metodo b{font-family:var(--font-disp);letter-spacing:.06em;text-transform:uppercase;font-size:var(--fs-sm)}
  .metodo span:last-child{font-size:var(--fs-sm);color:var(--ink-2)}
  .noguilt{margin-top:var(--sp-4);max-width:80ch;color:var(--ink-2);font-size:var(--fs-sm)}
  .pleg{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:0 var(--sp-6);margin-top:var(--sp-4)}
  .pleg details{border-top:1px solid var(--rule-strong)}
  .tec{margin:0 0 var(--sp-4);padding-left:1.2em;font-size:var(--fs-sm);color:var(--ink-2)}
  .tec li{margin-top:6px}
  .tec b{color:var(--ink)}
  .dias{list-style:none;margin:var(--sp-2) 0 var(--sp-4);padding:0;font-size:var(--fs-sm)}
  .dias li{display:grid;grid-template-columns:7ch minmax(0,1fr) auto;gap:12px;padding:8px 0;border-bottom:1px solid var(--rule)}
  .dias span:last-child{white-space:nowrap}
  .req{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:var(--sp-5)}
  .caja{padding:var(--sp-5);border-radius:var(--r-l);background:var(--surf);border:1px solid var(--rule)}
  .caja h3{font-size:var(--fs-lg);margin-bottom:var(--sp-2)}
  .caja p{font-size:var(--fs-sm);color:var(--ink-2)}
  .caja details p{margin-top:4px}
  .pago b{color:var(--ink)}
  @media (max-width:1023px){.hechos{grid-template-columns:repeat(2,minmax(0,auto))}.cal-g{grid-template-columns:1fr}.metodo{grid-template-columns:repeat(2,minmax(0,1fr))}}
  @media (max-width:640px){.hechos{grid-template-columns:repeat(2,minmax(0,1fr));gap:12px 16px}.hechos dd{font-size:var(--fs-sm)}.sub{font-size:var(--fs-sm)}
    .hab ul{flex-wrap:nowrap;overflow-x:auto;scrollbar-width:none;margin-inline:calc(-1 * var(--gut));padding-inline:var(--gut);mask-image:linear-gradient(90deg,transparent 0,#000 var(--gut),#000 calc(100% - 40px),transparent)}
    .metodo li{display:grid;grid-template-columns:28px minmax(0,1fr);column-gap:12px;padding:var(--sp-3) 0;background:none;border:0;border-bottom:1px solid var(--rule);border-radius:0}.metodo li span:last-child{grid-column:2}.metodo{gap:0}.metodo,.pleg,.req{grid-template-columns:1fr}.dias li{grid-template-columns:minmax(0,1fr) auto}.dias li b{grid-column:1/-1}}
</style>
