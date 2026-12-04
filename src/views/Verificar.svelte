<!-- Verificar un certificado (#verificar/<código>), pública: llama a verificar_certificado (también sin sesión) y muestra
     de forma sobria quién, qué, cuándo y qué se comprobó; o «No existe o se ha revocado». Nada más. -->
<script>
  import Cabecera from '../components/referencia/Cabecera.svelte';
  import Card from '../components/ui/Card.svelte';
  import Button from '../components/ui/Button.svelte';
  import Skeleton from '../components/ui/Skeleton.svelte';
  import {datos, say} from '../lib/store.svelte.js';
  import {untrack} from 'svelte';
  let {ruta} = $props();
  let codigo = $state(untrack(() => decodeURIComponent(ruta.anchor || '').toUpperCase())), estado = $state(''), cert = $state(null), error = $state(''), ev = $state(null);
  const comprobar = async () => {
    const c = codigo.trim().toUpperCase(); if (!c) return;
    estado = 'cargando'; error = ''; cert = null;
    try {
      ev = ev || await import('../lib/evaluacion.js');
      if (!ev.CODIGO_RE.test(c)) {estado = 'no'; say('No existe o se ha revocado.'); return}
      cert = await ev.api.verificar(c);
      estado = cert ? 'si' : 'no';
      say(cert ? `Certificado válido a nombre de ${cert.nombre}.` : 'No existe o se ha revocado.');
      if (location.hash !== '#verificar/' + c) history.replaceState(history.state, '', '#verificar/' + c);
    } catch (x) {estado = 'error'; error = x.message || 'No se ha podido comprobar. Comprueba la conexión y vuelve a intentarlo.'}
  };
  untrack(() => {if (codigo) comprobar()});
  const enviar = e => {e.preventDefault(); comprobar()};
</script>

<Cabecera titulo="Verificar un certificado" lead="Escribe el código que aparece en el certificado (EA-XXXX-XXXX-XXXX-XXXX) para comprobar que existe, a nombre de quién está y qué se comprobó para emitirlo." kicker="Certificados de Elevate Academy" />

<section class="band">
  <div class="wrap read">
    <form class="frm" onsubmit={enviar} aria-label="Verificar un certificado">
      <label for="ver-cod">Código del certificado</label>
      <div class="f1">
        <input id="ver-cod" type="text" autocomplete="off" spellcheck="false" maxlength="40" placeholder="EA-0000-0000-0000-0000" bind:value={codigo} />
        <Button type="submit">Comprobar</Button>
      </div>
    </form>

    <div class="res" aria-live="polite">
      {#if estado === 'cargando'}
        <Skeleton variant="block" height="160px" />
      {:else if estado === 'si' && cert}
        {#await import('../lib/evaluacion.js') then e}
          <Card pad="lg" class="cert">
            <p class="ok"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>Certificado válido</p>
            <h2>{cert.nombre}</h2>
            <p class="que">{e.nombreObjetivo(cert, datos.M, datos.ROUTES)}{cert.variante === 'negocio' ? ' · variante sin código' : ''}</p>
            <dl>
              <div><dt>Emitido</dt><dd>{e.fechaLarga(cert.emitido)}</dd></div>
              <div><dt>Código</dt><dd class="mono">{cert.codigo}</dd></div>
            </dl>
            <h3>Qué se comprobó</h3>
            <ul>{#each e.comprobaciones(cert.detalle, datos.M) as x}<li>{x}.</li>{/each}</ul>
            <p class="fine">Elevate Academy no es un centro oficial: este certificado acredita lo indicado, no un título oficial.</p>
          </Card>
        {/await}
      {:else if estado === 'no'}
        <Card pad="lg"><h2 class="no">No existe o se ha revocado</h2><p>Revisa que el código esté bien escrito. Si lo está, ese certificado no existe o quien lo tenía lo ha revocado.</p></Card>
      {:else if estado === 'error'}
        <p class="aviso" role="alert">{error}</p>
      {/if}
    </div>
  </div>
</section>

<style>
  .frm{display:grid;gap:8px;max-width:560px}
  .frm label{font-weight:700}
  .f1{display:flex;flex-wrap:wrap;gap:8px}
  .f1 input{flex:1 1 260px;font:600 var(--fs-md)/1.4 var(--font-mono);padding:10px 12px;border:1.5px solid var(--rule-strong);border-radius:var(--r-m);background:var(--card);color:var(--ink);text-transform:uppercase}
  .res{margin-top:var(--sp-6);max-width:640px}
  .ok{display:inline-flex;align-items:center;gap:6px;font-weight:700;color:var(--ok)}
  .ok svg{width:18px;height:18px;fill:none;stroke:currentColor;stroke-width:3;stroke-linecap:round;stroke-linejoin:round}
  h2{font-size:var(--fs-2xl);margin-top:6px}
  .no{font-size:var(--fs-xl);margin:0 0 8px}
  .que{font-weight:600;color:var(--ink-2)}
  dl{display:flex;flex-wrap:wrap;gap:8px 32px;margin:var(--sp-4) 0}
  dt{font-size:var(--fs-xs);color:var(--muted);text-transform:uppercase;letter-spacing:.06em}
  dd{margin:0;font-weight:600}
  .mono{font-family:var(--font-mono)}
  h3{font-size:var(--fs-md);margin-top:var(--sp-4)}
  ul{padding-left:1.2em;display:grid;gap:4px;color:var(--ink-2)}
  .aviso{padding:var(--sp-4);border:1px solid var(--warn);background:var(--warn-bg);border-radius:var(--r-m)}
</style>
