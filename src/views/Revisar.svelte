<!-- Revisa proyectos (#revisar, #revisar/<curso>, #revisar/<curso>/<entrega> para el equipo): para quien aprobó en el
     servidor el examen final de un curso. Recibe una entrega anónima, la valora con la rúbrica del curso y de su variante
     (0 «Aún no», 1 «Cumple», 2 «Destaca» por criterio) y deja un comentario guiado: qué funciona y qué mejorarías. -->
<script>
  import Cabecera from '../components/referencia/Cabecera.svelte';
  import Card from '../components/ui/Card.svelte';
  import Button from '../components/ui/Button.svelte';
  import Skeleton from '../components/ui/Skeleton.svelte';
  import {datos, cargarApuntes, say} from '../lib/store.svelte.js';
  import {cuenta} from '../lib/cuenta.svelte.js';
  import {navegar} from '../lib/router.svelte.js';
  import {strip} from '../lib/util.js';
  import {tick, untrack} from 'svelte';
  let {ruta} = $props();
  const [cursoSel, entregaSel] = untrack(() => (ruta.anchor || '').split('/'));
  const M = datos.M;
  let ev = $state.raw(null), est = $state(null), cargando = $state(true), error = $state(''), ent = $state(null), sinEnt = $state(false), rub = $state(null);
  let niveles = $state([]), funciona = $state(''), mejorar = $state(''), errores = $state({}), enviando = $state(false), hecho = $state('');
  const conCuenta = $derived(cuenta.disponible && !!cuenta.sesion);
  const aprobados = $derived(est ? M.map((m, i) => ({m, i, ok: !!(est.examenes[m.id] && est.examenes[m.id].aprobado), n: (est.revisadas || {})[m.id] || 0})).filter(x => x.ok || est.admin) : []);
  const comentario = $derived(`Qué funciona: ${funciona.trim()}\n\nQué mejoraría: ${mejorar.trim()}`);

  const cargar = async () => {
    cargando = true; error = '';
    try {
      ev = ev || await import('../lib/evaluacion.js');
      est = await ev.api.estado();
      if (/^m[1-8]$/.test(cursoSel || '')) await pedir();
    } catch (x) {error = x.message}
    cargando = false;
  };
  const pedir = async () => {
    ent = null; sinEnt = false; hecho = ''; errores = {}; funciona = ''; mejorar = '';
    const r = await ev.api.pedirParaRevisar(cursoSel, est && est.admin && entregaSel ? entregaSel : null);
    if (!r) {sinEnt = true; return}
    const ap = await cargarApuntes(r.curso);
    const rb = ap && ap.rubrica ? (r.variante === 'negocio' && ap.rubrica.negocio ? ap.rubrica.negocio : ap.rubrica) : null;
    rub = rb; ent = r; niveles = (rb ? rb.criterios : Array(r.criterios || 0).fill(null)).map(() => null);
  };
  $effect(() => {if (conCuenta) cargar(); else cargando = cuenta.comprobando});

  const enviar = async e => {
    e.preventDefault();
    const err = {};
    if (niveles.some(x => x == null)) err.niveles = 'Elige un nivel en cada criterio.';
    if (funciona.trim().length < 20) err.funciona = 'Cuenta qué funciona, con algún detalle concreto (al menos 20 caracteres).';
    if (mejorar.trim().length < 20) err.mejorar = 'Propón al menos una mejora concreta (al menos 20 caracteres).';
    if (!err.funciona && !err.mejorar && comentario.length < 80 + 30) err.mejorar = 'Desarrolla un poco más tus comentarios: entre los dos, al menos 80 caracteres.';
    errores = err;
    if (Object.keys(err).length) {say(Object.values(err)[0]); await tick(); document.querySelector('[aria-invalid=true], .crit.falta input')?.focus(); return}
    enviando = true;
    try {
      const r = await ev.api.enviarRevision(ent.id, niveles, comentario);
      hecho = r.estado_entrega === 'aprobada' ? 'Revisión enviada. Con ella, la entrega queda aprobada.' : r.estado_entrega === 'a_mejorar' ? 'Revisión enviada. La persona verá tus comentarios para mejorar su proyecto.' : 'Revisión enviada. Gracias: falta otra revisión para cerrar esta entrega.';
      say(hecho); ent = null; est = await ev.api.estado();
      await tick(); document.getElementById('rv-hecho')?.focus();
    } catch (x) {error = x.message; say(x.message)}
    enviando = false;
  };
</script>

<Cabecera titulo="Revisa proyectos" lead="Revisar el proyecto de otra persona con la rúbrica es una de las mejores formas de aprender: te obliga a aplicar los criterios, ves otras soluciones al mismo problema y detectas en su trabajo lo que también puedes mejorar en el tuyo." kicker="Revisión entre estudiantes" />

<section class="band">
  <div class="wrap">
    {#if !cuenta.disponible}
      <p class="aviso">La revisión entre estudiantes funciona con una cuenta de Elevate Academy en la web, fuera de claude.ai.</p>
    {:else if cargando}
      <div class="sk" aria-hidden="true"><Skeleton lines={2} /><Skeleton variant="block" height="200px" /></div>
    {:else if !conCuenta}
      <Card pad="lg"><h2 class="h">Necesitas una cuenta</h2><p>Para revisar proyectos tienes que haber aprobado con tu cuenta el examen final del curso. Así cada revisión la hace alguien que ya domina lo que evalúa.</p><p class="acts"><Button href="#cuenta/crear">Crear una cuenta</Button><Button variant="tertiary" href="#cuenta/entrar">Entrar</Button></p></Card>
    {:else}
      {#if error}<p class="aviso" role="alert">{error}</p>{/if}
      <div class="como">
        <h2 class="h">Cómo funciona</h2>
        <ol>
          <li>Pides una entrega de un curso cuyo examen final hayas aprobado. Es anónima: no sabes de quién es, ni esa persona sabrá que la has revisado tú.</li>
          <li>Abres el repositorio y la demo, lees la memoria y valoras cada criterio de la rúbrica: «Aún no», «Cumple» o «Destaca».</li>
          <li>Escribes qué funciona y qué mejorarías, con respeto y con ejemplos concretos. Una entrega se aprueba con dos revisiones sin ningún «Aún no».</li>
        </ol>
      </div>

      {#if !aprobados.length}
        <p class="vacio">Todavía no has aprobado con tu cuenta ningún examen final. Cuando lo hagas, podrás revisar proyectos de ese curso.</p>
      {:else}
        <nav class="cursos" aria-label="Cursos que puedes revisar">
          {#each aprobados as x (x.m.id)}
            <a href="#revisar/{x.m.id}" aria-current={x.m.id === cursoSel ? 'page' : undefined} onclick={e => {e.preventDefault(); navegar('#revisar/' + x.m.id)}}>Curso {x.i + 1}<span class="fine">{x.n ? ` · ${x.n} revisadas` : ''}</span></a>
          {/each}
          {#if est && est.admin}<a href="#admin">Panel de gestión</a>{/if}
        </nav>
      {/if}

      {#if hecho}
        <p id="rv-hecho" class="hecho" tabindex="-1">{hecho}</p>
        <p class="acts"><Button onclick={() => {cargando = true; pedir().catch(x => {error = x.message}).finally(() => {cargando = false})}}>Revisar otra entrega</Button></p>
      {:else if sinEnt}
        <p class="vacio">Ahora no hay entregas del curso {M.findIndex(m => m.id === cursoSel) + 1} pendientes de revisión. Vuelve más tarde.</p>
      {:else if ent}
        <article class="ent" aria-labelledby="rv-t">
          <h2 id="rv-t" class="h">Entrega del curso {M.findIndex(m => m.id === ent.curso) + 1}{ent.variante === 'negocio' ? ', variante sin código' : ''}</h2>
          <p class="fine">Versión {ent.version} · {ent.revisiones} {ent.revisiones === 1 ? 'revisión' : 'revisiones'} hasta ahora.{rub && rub.proyecto ? ` Proyecto: ${strip(rub.proyecto)}.` : ''}</p>
          <p class="links"><a href={ent.url_repo} target="_blank" rel="noopener nofollow">Abrir el repositorio<span class="sr"> (se abre en otra pestaña)</span></a>{#if ent.url_demo} · <a href={ent.url_demo} target="_blank" rel="noopener nofollow">Abrir la demo<span class="sr"> (se abre en otra pestaña)</span></a>{/if}</p>
          {#if ent.memoria}<h3>Memoria</h3><blockquote>{ent.memoria}</blockquote>{/if}
          <form class="frm" onsubmit={enviar} aria-label="Tu revisión" novalidate>
            <h3>Rúbrica</h3>
            {#if errores.niveles}<p class="err" role="alert">{errores.niveles}</p>{/if}
            {#each (rub ? rub.criterios : niveles.map((_, j) => ({c: `Criterio ${j + 1}`, niveles: ['Aún no', 'Cumple', 'Destaca']}))) as c, j}
              <fieldset class="crit" class:falta={!!errores.niveles && niveles[j] == null}>
                <legend>{@html c.c}{#if c.peso} <span class="peso">{c.peso} %</span>{/if}</legend>
                {#each [0, 1, 2] as k}
                  <label class="op" class:sel={niveles[j] === k}>
                    <input type="radio" name="rv-{j}" value={k} checked={niveles[j] === k} onchange={() => {niveles[j] = k}} />
                    <span><b>{['Aún no', 'Cumple', 'Destaca'][k]}.</b> {#if c.niveles && c.niveles[k]}{@html String(c.niveles[k]).replace(/^(Por mejorar|Cumple|Destaca):\s*/, '')}{/if}</span>
                  </label>
                {/each}
              </fieldset>
            {/each}
            <div class="f">
              <label for="rv-f">Qué funciona</label>
              <textarea id="rv-f" rows="4" maxlength="1400" bind:value={funciona} aria-invalid={!!errores.funciona} aria-describedby="rv-f-h"></textarea>
              <p class="fine" id="rv-f-h">{#if errores.funciona}<span class="err">{errores.funciona}</span>{:else}Lo que está bien resuelto y por qué, con algún ejemplo del proyecto.{/if}</p>
            </div>
            <div class="f">
              <label for="rv-m">Qué mejorarías</label>
              <textarea id="rv-m" rows="4" maxlength="1400" bind:value={mejorar} aria-invalid={!!errores.mejorar} aria-describedby="rv-m-h"></textarea>
              <p class="fine" id="rv-m-h">{#if errores.mejorar}<span class="err">{errores.mejorar}</span>{:else}Una o dos mejoras concretas y cómo hacerlas. Si pones «Aún no» en un criterio, explica qué falta para cumplirlo.{/if}</p>
            </div>
            <div><Button type="submit" disabled={enviando}>Enviar la revisión</Button></div>
          </form>
        </article>
      {:else if aprobados.length && !cursoSel}
        <p class="vacio">Elige un curso para recibir una entrega.</p>
      {/if}
    {/if}
  </div>
</section>

<style>
  .h{font-size:var(--fs-xl);margin-bottom:var(--sp-3)}
  .como{max-width:72ch;margin-bottom:var(--sp-5)}
  .como ol{padding-left:1.3em;display:grid;gap:6px;color:var(--ink-2)}
  .cursos{display:flex;flex-wrap:wrap;gap:8px;margin-bottom:var(--sp-5)}
  .cursos a{display:inline-flex;align-items:center;min-height:44px;padding:8px 14px;border:1.5px solid var(--rule-strong);border-radius:var(--r-m);font-weight:600;text-decoration:none;color:var(--ink)}
  .cursos a[aria-current=page]{border-color:var(--sel);background:var(--sel-bg)}
  .ent{max-width:760px;display:grid;gap:10px}
  .links{font-weight:600}
  blockquote{margin:0;padding:10px 14px;border-left:3px solid var(--rule-strong);background:var(--surf);white-space:pre-wrap;color:var(--ink-2)}
  h3{font-size:var(--fs-lg);margin-top:var(--sp-4)}
  .frm{display:grid;gap:var(--sp-4)}
  .crit{margin:0;padding:var(--sp-4);border:1px solid var(--rule);border-radius:var(--r-l);background:var(--card);display:grid;gap:8px}
  legend{padding:0 6px;font:700 var(--fs-md)/1.3 var(--font-disp)}
  .peso{font:600 var(--fs-xs)/1 var(--font-mono);color:var(--muted)}
  .op{display:grid;grid-template-columns:20px minmax(0,1fr);gap:10px;align-items:start;padding:10px 12px;border:1.5px solid var(--rule-strong);border-radius:var(--r-m);cursor:pointer;font-size:var(--fs-sm);line-height:1.45}
  .op input{margin:2px 0 0;accent-color:var(--sel)}
  .op.sel{border-color:var(--sel);background:var(--sel-bg)}
  .op:has(input:focus-visible){outline:3px solid var(--focus);outline-offset:2px}
  .f{display:grid;gap:6px}
  .f label{font-weight:700}
  textarea{width:100%;font:inherit;padding:10px 12px;border:1.5px solid var(--rule-strong);border-radius:var(--r-m);background:var(--card);color:var(--ink)}
  [aria-invalid=true],.crit.falta{border-color:var(--err)}
  .err{color:var(--err);font-weight:600}
  .hecho{padding:12px 14px;border-radius:var(--r-m);background:var(--ok-bg);font-weight:600}
  .vacio{color:var(--ink-2)}
  .acts{display:flex;flex-wrap:wrap;gap:10px;margin-top:var(--sp-3)}
  .aviso{padding:var(--sp-4);border:1px solid var(--warn);background:var(--warn-bg);border-radius:var(--r-m)}
  .sk{display:grid;gap:var(--sp-4)}
  @media (forced-colors:active){.crit{border:1px solid CanvasText}.op.sel{outline:3px solid Highlight}.cursos a[aria-current=page]{outline:2px solid Highlight}}
</style>
