<!-- Con cuenta propia (fuera de claude.ai), el examen se hace y se corrige en el servidor (../eval/ExamenServidor.svelte, bajo
     demanda) y cuenta para el certificado. Sin cuenta o en claude.ai, el examen de práctica del navegador (este), con un aviso.
     Examen final del curso (y «Ya lo domino»): 10 preguntas de todos los temas, distintas del último intento; 8 de 10 para
     aprobar (9 de 10 con «Ya lo domino»); si no llegas, 24 h de espera. Mismo patrón que el cuestionario calificado:
     reglas → intento (Enviar en la barra) → resultado con foco, cierre al aprobar y «Seguir» como principal.
     Props: mi, e (elemento examen), r (lo compartido del reproductor: pl, cierreAprobado, IC), ap, fallo, reintentar(). -->
<script>
  import {onMount, tick, untrack} from 'svelte';
  import Button from '../ui/Button.svelte';
  import Skeleton from '../ui/Skeleton.svelte';
  import Formulario from './Formulario.svelte';
  import Resultado from './Resultado.svelte';
  import {A, cu, qz, g, datos, say} from '../../lib/store.svelte.js';
  import {NEED} from '../../lib/curso.js';
  import {shortD} from '../../lib/fechas.js';
  import {cuenta} from '../../lib/cuenta.svelte.js';
  let {mi, e, r, ap = null, fallo = '', reintentar} = $props();
  const conServidor = $derived(cuenta.disponible && !!cuenta.sesion);
  let Srv = $state(null);
  $effect(() => {if (conServidor && !Srv) import('../eval/ExamenServidor.svelte').then(m => {Srv = m.default})})
  const {pl, cierreAprobado} = $derived(r);
  const mid = untrack(() => datos.M[mi].id), clave = 'dom:' + mid;
  const n = untrack(() => Math.min(10, cu.examPool(mi).length));

  const ps = $derived(g('pass:' + mid));
  const cur = $derived(g('cur:' + mid));
  const l = $derived(cu.lastAtt(mid));
  let draft = $state(qz.draft(mid)), warn = $state(qz.warned(mid)), ahora = $state(Date.now());
  const lock = $derived(cu.lockUntil(mid));
  onMount(() => {const t = setInterval(() => (ahora = Date.now()), 30000); return () => clearInterval(t)});

  const sig = $derived.by(() => {const els = cu.structOf(mi).els, k = els.indexOf(e), c = cu.courseStat(mi); const x = els.slice(k + 1).find(y => c.scope.includes(y) && !cu.eDone(mi, y)) || els[k + 1]; return x ? {href: cu.elLink(mi, x), title: x.title} : {href: `#modulo-${mi + 1}/calificaciones`, title: 'Calificaciones'}});
  const nota = $derived(ps ? (ps.via === 'domino' ? `Acreditado con «Ya lo domino» el ${shortD(ps.d)}` : ps.via === 'legacy' ? `Autoevaluación aprobada el ${shortD(ps.d)}, antes de que existiera el examen final` : `Examen final aprobado el ${shortD(ps.d)}`) + (ps.n ? `, con ${ps.ok} de ${ps.n}.` : '.') : '');

  const enfocar = async sel => {await tick(); await new Promise(r => requestAnimationFrame(r)); const h = document.querySelector(sel); if (h) {h.scrollIntoView({block: 'start'}); h.focus({preventScroll: true})}};
  const empezar = mode => {if (A.startTest(mid, mode)) {draft = {}; warn = false; say(mode === 'domino' ? 'Ya lo domino: examen empezado.' : 'Examen final empezado.'); enfocar('#ex-form')}};
  const elegir = (qid, k) => {A.setDraft(mid, qid, k); draft = {...draft, [qid]: k}};
  const enviar = () => {
    const r = A.submitTest(mid);
    if (r === 'warn') {warn = true; enfocar(`#${clave.replace(/[^\w-]/g, '-')}-w`); return}
    if (!r) return;
    warn = false; draft = {};
    const x = cu.lastAtt(mid);
    say(r === 'pass' ? `Aprobado: ${x.ok} de ${x.n}.` : `Todavía no: ${x.ok} de ${x.n}. Necesitas ${NEED(x.mode, x.n)}.`);
    enfocar('#ex-res-h');
    if (r === 'pass') cierreAprobado(mi, e, 'examen', x.ok, x.n);
  };

  $effect(() => {
    if (conServidor || cuenta.comprobando) return;
    pl.intento = cur && ap ? {respondidas: cur.q.filter(q => draft[q] != null).length, total: cur.q.length, enviar, aviso: warn} : null;
    pl.propio = !cur && (!!ps || !l || !(lock > ahora) || qz.repasar(l.q, l.r).temas.length > 0);
  });
  $effect(() => () => {pl.intento = null; pl.propio = false});
</script>

{#if cuenta.comprobando}
  <div class="sk" aria-hidden="true"><Skeleton lines={2} /><Skeleton variant="block" height="180px" /></div>
{:else if conServidor}
  {#if Srv}<Srv {mi} {e} {r} />{:else}<div class="sk" aria-hidden="true"><Skeleton lines={2} /><Skeleton variant="block" height="180px" /></div>{/if}
{:else if !n}
  <p>El examen final de este curso aún no está disponible.</p>
{:else if fallo}
  <div class="aviso" role="alert"><p>{fallo}</p><p><button type="button" onclick={reintentar}>Volver a intentarlo</button></p></div>
{:else if cur}
  {@render practica()}
  {#if !ap}
    <div class="sk" aria-hidden="true"><Skeleton lines={2} /><Skeleton variant="block" height="240px" /></div>
  {:else}
    <h2 id="ex-form" class="sr" tabindex="-1">{cur.mode === 'domino' ? 'Ya lo domino: preguntas del examen' : 'Preguntas del examen final'}</h2>
    {#if cur.mode === 'domino'}<p class="modo">Ya lo domino: el mismo examen, pero pide {NEED('domino', cur.q.length)} de {cur.q.length}.</p>{/if}
    <Formulario qids={cur.q} {clave} {draft} need={NEED(cur.mode, cur.q.length)} {warn} onelegir={elegir} />
  {/if}
{:else}
  {@render practica()}
  {#if ps || l}
    {#if !ap && l}
      <div class="sk" aria-hidden="true"><Skeleton variant="block" height="220px" /></div>
    {:else}
      <Resultado IC={r.IC} id="ex-res" pass={!!ps} best={ps && ps.n ? {ok: ps.ok, n: ps.n} : null} {nota} {l} need={l ? NEED(l.mode, l.n) : NEED('dom', n)} {lock} seguir={sig} reintentar={() => empezar('dom')} mejorar={false} {ahora} />
    {/if}
  {/if}
  {#if !ps && !(l && lock > ahora)}
    {#if !l}
      <p class="intro">{n} preguntas de todos los temas del curso. No se corrige hasta que entregas. Con {NEED('dom', n)} de {n} apruebas; al entregarlo te decimos qué lecturas repasar. Si no llegas, puedes repetirlo pasadas 24 horas, con otras preguntas.</p>
      <ul class="reglas">
        <li><b>{n}</b><span>preguntas de todo el curso</span></li>
        <li><b>{NEED('dom', n)} de {n}</b><span>para aprobar</span></li>
        <li><b>24 h</b><span>de espera si no llegas</span></li>
      </ul>
      <div class="acts"><Button onclick={() => empezar('dom')}>Empezar el examen final</Button></div>
    {/if}
    <div class="domino">
      <h2 class="dh">¿Llegas con experiencia?</h2>
      <p>«Ya lo domino» es el mismo examen, pero pide {NEED('domino', n)} de {n}. Si lo apruebas, los cuestionarios de módulo quedan acreditados y los recursos de tu ruta en este curso se marcan como conocidos, salvo el proyecto, que se entrega igualmente: con cuenta lo revisan otras personas con su rúbrica; sin cuenta, te autoevalúas.</p>
      <div class="acts"><Button variant="secondary" onclick={() => empezar('domino')}>Ya lo domino: acreditarlo ({NEED('domino', n)} de {n})</Button></div>
    </div>
  {/if}
{/if}

{#snippet practica()}
  <p class="practica">{#if cuenta.disponible}Este examen es de práctica: para que cuente para un certificado, <a href="#cuenta/crear">crea una cuenta</a> o <a href="#cuenta/entrar">entra con la tuya</a>.{:else}Este examen es de práctica: los certificados verificables se emiten con una cuenta de Elevate Academy en la web, fuera de claude.ai.{/if} Tu avance cuenta igual para tu nota y tu ruta.</p>
{/snippet}

<style>
  .practica{margin-bottom:var(--sp-5);padding:10px 14px;border-radius:var(--r-m);background:var(--surf);border:1px solid var(--rule);font-size:var(--fs-sm);max-width:66ch}
  .intro{color:var(--ink-2);max-width:62ch}
  .modo{margin-bottom:var(--sp-3);font-weight:600}
  .reglas{list-style:none;margin:var(--sp-5) 0;padding:0;display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,100px),1fr));gap:10px}
  .reglas li{display:grid;gap:2px;min-width:0;overflow-wrap:anywhere;padding:14px 16px;border-radius:var(--r-l);background:var(--surf);border:1px solid var(--rule)}
  .reglas b{font:700 var(--fs-xl)/1.1 var(--font-disp)}
  .reglas span{font-size:var(--fs-xs);color:var(--muted)}
  .acts{display:flex;flex-wrap:wrap;gap:10px}
  .domino{margin-top:var(--sp-7);padding-top:var(--sp-5);border-top:1px solid var(--rule);display:grid;gap:10px;max-width:66ch}
  .dh{font-size:var(--fs-lg)}
  .domino p{color:var(--muted);font-size:var(--fs-sm)}
  .sk{display:grid;gap:var(--sp-5)}
  .aviso{padding:var(--sp-4);border:1px solid var(--warn);background:var(--warn-bg);border-radius:var(--r-m)}
  @media (forced-colors:active){.reglas li{border:1px solid CanvasText}}
</style>
