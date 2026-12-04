<!-- «Tus certificados» en Mi progreso (#expediente/certificados). Con cuenta: qué te falta en cada curso de tu ruta (examen
     final aprobado en el servidor y proyecto aprobado en la revisión entre estudiantes), emitir el certificado cuando se
     cumple, descargarlo como documento con el código y la URL de verificación, copiar el enlace y revocarlo. También el de
     la ruta completa. Sin cuenta o en claude.ai, explica cómo conseguirlos. -->
<script>
  import Button from '../ui/Button.svelte';
  import Badge from '../ui/Badge.svelte';
  import Skeleton from '../ui/Skeleton.svelte';
  import {cu, datos, pe, say} from '../../lib/store.svelte.js';
  import {cuenta} from '../../lib/cuenta.svelte.js';
  let ev = $state.raw(null), est = $state(null), error = $state(''), cargando = $state(true), ocupado = $state(''), revocando = $state(''), msg = $state('');
  const conCuenta = $derived(cuenta.disponible && !!cuenta.sesion);
  const cargar = async () => {
    cargando = true; error = '';
    try {ev = ev || await import('../../lib/evaluacion.js'); est = await ev.api.estado()} catch (x) {error = x.message}
    cargando = false;
  };
  $effect(() => {if (conCuenta) cargar(); else cargando = false});
  const ruta = $derived(cu.ROUTE());
  const filas = $derived(est && ev ? cu.routeMods().map(mi => {const m = datos.M[mi], r = ev.requisitosCurso(est, m.id); return {mi, m, ...r}}) : []);
  const certRuta = $derived(est ? est.certificados.find(c => c.objetivo === ruta.id) : null);
  const rutaLista = $derived(filas.length > 0 && filas.every(f => f.examen && (f.proyecto || !cu.courseStat(f.mi).scope.some(e => e.type === 'proyecto'))));
  const emitir = async objetivo => {
    ocupado = objetivo; msg = ''; error = '';
    try {const c = await ev.api.emitirCertificado(objetivo); msg = `Certificado emitido: ${c.codigo}.`; say(msg); await cargar()}
    catch (x) {error = x.clave === 'no_cumple' && x.dato ? `Todavía falta el curso ${datos.M.findIndex(m => m.id === x.dato) + 1} de tu ruta.` : x.message; say(error)}
    ocupado = '';
  };
  const descargar = async c => {const r = await pe.saveFile(`certificado-elevate-${c.codigo}.html`, ev.documentoCertificado(c, datos.M, datos.ROUTES, ev.urlVerificar(c.codigo)), 'text/html'); msg = r && r.msg ? r.msg : 'Certificado descargado.'; say(msg)};
  const copiar = async c => {try {await navigator.clipboard.writeText(ev.urlVerificar(c.codigo)); msg = 'Enlace de verificación copiado.'} catch (x) {msg = 'No se ha podido copiar: el enlace es ' + ev.urlVerificar(c.codigo)} say(msg)};
  const revocar = async c => {
    if (revocando !== c.codigo) {revocando = c.codigo; msg = 'Pulsa otra vez «Revocar» para confirmar: dejará de verificarse y no se puede deshacer.'; say(msg); return}
    ocupado = c.codigo;
    try {await ev.api.revocarCertificado(c.codigo); msg = `Certificado ${c.codigo} revocado.`; say(msg); revocando = ''; await cargar()} catch (x) {error = x.message}
    ocupado = '';
  };
</script>

<section class="band certs" id="certificados" aria-labelledby="cert-h">
  <div class="wrap">
    <div class="sec-h"><h2 id="cert-h" tabindex="-1">Tus certificados</h2><p class="fine">Verificables por cualquiera con su código. Se emiten cuando el examen final está aprobado en el servidor y el proyecto, aprobado por la revisión entre estudiantes.</p></div>
    {#if !cuenta.disponible}
      <p>Los certificados verificables se emiten con una cuenta de Elevate Academy en la web, fuera de claude.ai.</p>
    {:else if !conCuenta && !cuenta.comprobando}
      <p>Para tener certificados verificables necesitas una cuenta: el examen final se hace y se corrige en el servidor y tu proyecto lo revisan otras personas.</p>
      <p class="acts"><Button variant="secondary" href="#cuenta/crear">Crear una cuenta</Button></p>
    {:else if cargando}
      <div aria-hidden="true"><Skeleton variant="block" height="160px" /></div>
    {:else}
      {#if error}<p class="aviso" role="alert">{error}{#if /nombre/.test(error)} <a href="#cuenta">Ir a tu cuenta</a>{/if}</p>{/if}
      {#if msg}<p class="msg" role="status">{msg}</p>{/if}
      {#if est && est.certificados.length}
        <ul class="lista">
          {#each est.certificados as c (c.codigo)}
            <li class="cert">
              <div>
                <p class="t">{ev.nombreObjetivo(c, datos.M, datos.ROUTES)}{c.variante === 'negocio' ? ' · sin código' : ''}</p>
                <p class="fine">Emitido el {ev.fechaLarga(c.emitido)} · <span class="mono">{c.codigo}</span> · <a href="#verificar/{c.codigo}">Ver la verificación</a></p>
              </div>
              <div class="acts">
                <Button size="sm" variant="secondary" onclick={() => descargar(c)}>Descargar</Button>
                <Button size="sm" variant="tertiary" onclick={() => copiar(c)}>Copiar enlace</Button>
                <Button size="sm" variant="danger" disabled={ocupado === c.codigo} onclick={() => revocar(c)}>{revocando === c.codigo ? 'Confirmar: revocar' : 'Revocar'}<span class="sr"> el certificado {c.codigo}</span></Button>
              </div>
            </li>
          {/each}
        </ul>
      {/if}
      <!-- svelte-ignore a11y_no_noninteractive_tabindex -->
      <div class="scroll" tabindex="0" role="region" aria-labelledby="cert-cap">
        <table class="tbl req">
          <caption id="cert-cap">Cursos de tu ruta («{ruta.name}»)</caption>
          <thead><tr><th scope="col">Curso</th><th scope="col">Examen final</th><th scope="col">Proyecto</th><th scope="col"><span class="sr">Certificado</span></th></tr></thead>
          <tbody>
            {#each filas as f (f.m.id)}
              <tr>
                <th scope="row">Curso {f.mi + 1}. {f.m.short}</th>
                <td>{#if f.examen}<Badge tone="ok">Aprobado</Badge>{:else}<a href="#modulo-{f.mi + 1}/examen">Pendiente</a>{/if}</td>
                <td>{#if f.proyecto}<Badge tone="ok">Aprobado</Badge>{:else if f.entrega}<a href="#modulo-{f.mi + 1}/proyecto">{f.entrega.estado === 'a_mejorar' ? 'A mejorar' : 'En revisión'}</a>{:else}<a href="#modulo-{f.mi + 1}/proyecto">Sin entregar</a>{/if}</td>
                <td>{#if f.cert}<span class="fine">Emitido</span>{:else if f.puede}<Button size="sm" disabled={ocupado === f.m.id} onclick={() => emitir(f.m.id)}>Emitir<span class="sr"> el certificado del curso {f.mi + 1}</span></Button>{:else}<span class="fine">Aún no</span>{/if}</td>
              </tr>
            {/each}
          </tbody>
        </table>
      </div>
      {#if est && Object.values(est.examenes || {}).some(x => x.aprobado)}<p class="ruta"><a href="#revisar">Revisa proyectos</a> de los cursos cuyo examen final has aprobado: ayudas a otras personas y aprendes aplicando la rúbrica.</p>{/if}
      <p class="ruta">{#if certRuta}Ya tienes el certificado de tu ruta.{:else if rutaLista}<Button variant="secondary" disabled={ocupado === ruta.id} onclick={() => emitir(ruta.id)}>Emitir el certificado de {ruta.id === 'completo' ? 'todo el programa' : `la ruta «${ruta.name}»`}</Button>{:else}<span class="fine">Cuando tengas todos los cursos de tu ruta, podrás emitir también el certificado de la ruta.</span>{/if}</p>
    {/if}
  </div>
</section>

<style>
  .certs{border-top:1px solid var(--rule)}
  .lista{list-style:none;margin:0 0 var(--sp-5);padding:0;display:grid;gap:10px}
  .cert{display:flex;flex-wrap:wrap;justify-content:space-between;gap:10px 20px;padding:var(--sp-4);border:1px solid var(--ok);border-radius:var(--r-l);background:var(--ok-bg)}
  .t{font-weight:700}
  .mono{font-family:var(--font-mono)}
  .acts{display:flex;flex-wrap:wrap;gap:8px;align-items:center}
  .req caption{text-align:left;font-weight:700;padding-bottom:8px}
  .req th,.req td{padding:8px 12px;vertical-align:middle}
  .ruta{margin-top:var(--sp-4)}
  .msg{padding:10px 14px;border-radius:var(--r-m);background:var(--surf);margin-bottom:var(--sp-4)}
  .aviso{padding:var(--sp-4);border:1px solid var(--warn);background:var(--warn-bg);border-radius:var(--r-m);margin-bottom:var(--sp-4)}
  @media (forced-colors:active){.cert{border:1px solid CanvasText}}
</style>
