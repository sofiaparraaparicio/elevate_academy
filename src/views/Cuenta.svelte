<!-- Tu cuenta (#cuenta): cuentas propias con email y contraseña para que el avance te siga entre dispositivos (fuera de claude.ai).
     Sin sesión: pestañas «Crear cuenta» y «Entrar» (con «He olvidado mi contraseña»); tras registrarse, «Revisa tu correo».
     Al volver con el enlace de recuperación: formulario de contraseña nueva. Con sesión: nombre, email, estado del guardado,
     cambiar contraseña, exportar una copia, salir (dejando o borrando la copia de este navegador) y borrar la cuenta.
     Subrutas: #cuenta/crear, #cuenta/entrar, #cuenta/recuperar, #cuenta/salir (abre la salida). -->
<script>
  import {tick} from 'svelte';
  import Cabecera from '../components/referencia/Cabecera.svelte';
  import Button from '../components/ui/Button.svelte';
  import Card from '../components/ui/Card.svelte';
  import Tabs from '../components/ui/Tabs.svelte';
  import Meter from '../components/ui/Meter.svelte';
  import Skeleton from '../components/ui/Skeleton.svelte';
  import {cuenta, cliente} from '../lib/cuenta.svelte.js';
  import {estado, pe, say} from '../lib/store.svelte.js';
  import {TODAY} from '../lib/fechas.js';
  import * as C from '../lib/cuenta-acciones.js';

  let {ruta} = $props();

  /* el cliente de Supabase se prepara al abrir la vista (import dinámico): así el envío del formulario no espera la descarga */
  if (cuenta.disponible) cliente().catch(() => {});

  const TABS = [{id: 'crear', label: 'Crear cuenta'}, {id: 'entrar', label: 'Entrar'}];
  let tab = $state('entrar'), olvido = $state(false), revisa = $state(''), ocupado = $state(false);
  $effect(() => {const a = ruta.anchor; if (a === 'crear' || a === 'entrar') {tab = a; olvido = false} else if (a === 'recuperar') {tab = 'entrar'; olvido = true}});

  /* aviso que llega de una recarga o de un enlace */
  let aviso = $state(cuenta.aviso);
  cuenta.aviso = null;
  $effect(() => {if (aviso) say(aviso.texto)});

  /* ---------- campos y errores ---------- */
  let f = $state({nombre: '', email: '', password: '', acepto: false, actual: '', nueva: '', confirmar: '', miNombre: ''});
  let err = $state({}), msg = $state({}), ver = $state({});
  const limpiar = () => {err = {}; msg = {}};
  const fallar = async (campos, foco) => {err = campos; say(Object.values(campos)[0]); await tick(); document.getElementById(foco || Object.keys(campos)[0])?.focus()};
  const pw = $derived(C.fuerza(f.password)), pwN = $derived(C.fuerza(f.nueva));
  const DESC_PW = ['muy débil', 'débil', 'aceptable', 'fuerte'];

  $effect(() => {if (cuenta.sesion && !f.miNombre) f.miNombre = cuenta.sesion.nombre || ''});

  /* ---------- crear cuenta ---------- */
  const crear = async e => {
    e.preventDefault(); limpiar();
    const x = {};
    if (!f.nombre.trim()) x['c-nombre'] = 'Escribe tu nombre.';
    if (!C.EMAIL_RE.test(f.email.trim())) x['c-email'] = f.email.trim() ? 'Ese email no parece válido. Revisa que esté bien escrito.' : 'Escribe tu email.';
    if (f.password.length < 8) x['c-password'] = 'La contraseña tiene que tener al menos 8 caracteres.';
    if (!f.acepto) x['c-acepto'] = 'Para crear la cuenta tienes que marcar que has leído la política de privacidad.';
    if (Object.keys(x).length) return fallar(x);
    ocupado = true;
    const r = await C.registrar({nombre: f.nombre, email: f.email, password: f.password});
    ocupado = false;
    if (!r.ok) return fallar({[r.campo === 'password' ? 'c-password' : r.campo === 'email' ? 'c-email' : 'c-form']: r.msg}, r.campo === 'password' ? 'c-password' : 'c-email');
    if (r.confirmar) {revisa = f.email.trim(); f.password = ''; await tick(); document.querySelector('main h1')?.focus(); say('Revisa tu correo: te hemos enviado un enlace para confirmar tu cuenta.')}
  };
  const reenviar = async () => {
    msg = {}; ocupado = true; const r = await C.reenviar(revisa); ocupado = false;
    msg = {revisa: r.msg}; err = r.ok ? {} : {revisa: r.msg}; say(r.msg);
  };

  /* ---------- entrar ---------- */
  const entrar = async e => {
    e.preventDefault(); limpiar();
    const x = {};
    if (!C.EMAIL_RE.test(f.email.trim())) x['e-email'] = f.email.trim() ? 'Ese email no parece válido. Revisa que esté bien escrito.' : 'Escribe tu email.';
    if (!f.password) x['e-password'] = 'Escribe tu contraseña.';
    if (Object.keys(x).length) return fallar(x);
    ocupado = true; say('Entrando…');
    const r = await C.entrar({email: f.email, password: f.password});
    if (!r.ok) {ocupado = false; return fallar({[r.campo === 'password' ? 'e-password' : 'e-form']: r.msg}, 'e-password')}
  };

  /* ---------- he olvidado mi contraseña ---------- */
  const abrirOlvido = async v => {olvido = v; limpiar(); await tick(); document.getElementById(v ? 'o-email' : 'e-email')?.focus()};
  const recordar = async e => {
    e.preventDefault(); limpiar();
    if (!C.EMAIL_RE.test(f.email.trim())) return fallar({'o-email': f.email.trim() ? 'Ese email no parece válido. Revisa que esté bien escrito.' : 'Escribe tu email.'});
    ocupado = true; const r = await C.recordar(f.email); ocupado = false;
    if (!r.ok) return fallar({'o-email': r.msg});
    msg = {olvido: r.msg}; say(r.msg);
  };

  /* ---------- contraseña nueva (vuelta del enlace) ---------- */
  const guardarNueva = async e => {
    e.preventDefault(); limpiar();
    if (f.nueva.length < 8) return fallar({'r-nueva': 'La contraseña tiene que tener al menos 8 caracteres.'});
    if (f.nueva !== f.confirmar) return fallar({'r-confirmar': 'Las dos contraseñas no coinciden.'});
    ocupado = true; const r = await C.nuevaContrasena(f.nueva); ocupado = false;
    if (!r.ok) return fallar({'r-nueva': r.msg});
    f.nueva = f.confirmar = ''; aviso = {tipo: 'ok', texto: r.msg + ' Ya has entrado en tu cuenta.'};
    await tick(); document.querySelector('main h1')?.focus();
  };

  /* ---------- con sesión ---------- */
  const guardarNombre = async e => {
    e.preventDefault(); limpiar();
    if (!f.miNombre.trim()) return fallar({'t-nombre': 'Escribe tu nombre.'});
    ocupado = true; const r = await C.cambiarNombre(f.miNombre); ocupado = false;
    if (!r.ok) return fallar({'t-nombre': r.msg});
    msg = {nombre: r.msg}; say(r.msg);
  };
  const cambiarPw = async e => {
    e.preventDefault(); limpiar();
    const x = {};
    if (!f.actual) x['t-actual'] = 'Escribe tu contraseña actual.';
    if (f.nueva.length < 8) x['t-nueva'] = 'La contraseña nueva tiene que tener al menos 8 caracteres.';
    if (Object.keys(x).length) return fallar(x);
    ocupado = true; const r = await C.cambiarContrasena(f.actual, f.nueva); ocupado = false;
    if (!r.ok) return fallar({[r.campo === 'actual' ? 't-actual' : 't-nueva']: r.msg});
    f.actual = f.nueva = ''; msg = {pw: r.msg}; say(r.msg);
  };
  const exportar = async () => {const r = await pe.saveFile(`elevate-academy-avance-${TODAY()}.json`, pe.exportJSON(), 'application/json'); msg = {exp: r.msg}; say(r.msg)};

  /* salir: elegir qué pasa con la copia de este navegador */
  let salida = $state(false), saliendo = $state(false);
  /* desde la ruta #cuenta/salir: App enfoca el h1 tras un fotograma; el foco va a la pregunta después */
  $effect(() => {if (ruta.anchor === 'salir' && cuenta.sesion) abrirSalida(true).then(() => requestAnimationFrame(() => requestAnimationFrame(() => document.getElementById('s-t')?.focus())))});
  const abrirSalida = async v => {salida = v; err = {}; msg = {}; await tick(); document.getElementById(v ? 's-t' : 'bt-salir')?.focus()};
  const salir = async conservar => {
    saliendo = true; msg = {}; say('Subiendo lo pendiente y saliendo…');
    const r = await C.salir(pe, {conservar});
    if (!r.ok) {saliendo = false; err = {salir: r.msg}; say(r.msg)}
  };

  /* borrar la cuenta: hay que escribir BORRAR */
  let borrar = $state(false), palabra = $state('');
  const abrirBorrar = async v => {borrar = v; palabra = ''; err = {}; await tick(); document.getElementById(v ? 'b-palabra' : 'bt-borrar')?.focus()};
  const borrarCuenta = async e => {
    e.preventDefault();
    if (palabra.trim() !== 'BORRAR') return fallar({'b-palabra': 'Escribe BORRAR, en mayúsculas, para confirmar.'});
    ocupado = true; say('Borrando tu cuenta…');
    const r = await C.borrarCuenta(pe);
    if (!r.ok) {ocupado = false; fallar({'b-palabra': r.msg})}
  };
  const tecla = e => {if (e.key !== 'Escape') return; if (salida && !saliendo) {e.stopPropagation(); abrirSalida(false)} else if (borrar) {e.stopPropagation(); abrirBorrar(false)}};

  const titulo = $derived(!cuenta.disponible ? 'Tu cuenta' : cuenta.comprobando ? 'Tu cuenta' : cuenta.recuperando ? 'Elige una contraseña nueva' : cuenta.sesion ? 'Tu cuenta' : revisa ? 'Revisa tu correo' : 'Guarda tu avance en una cuenta');
  const lead = $derived(!cuenta.disponible ? 'Dentro de claude.ai tu avance se guarda con tu cuenta de la plataforma.' : cuenta.sesion ? 'Tu avance, tus notas y lo que compartes se guardan en tu cuenta y te siguen en cualquier dispositivo.' : 'Con una cuenta de Elevate Academy tu avance te sigue en cualquier dispositivo. Sin cuenta, se guarda solo en este navegador.');
  const desc = (...ids) => ids.filter(Boolean).join(' ') || undefined;
</script>

{#snippet campo(id, etiqueta, tipo, ac, valor, set, extra = {})}
  <div class="campo">
    <label for={id}>{etiqueta}</label>
    {#if extra.ayuda}<p class="ayuda" id="{id}-a">{extra.ayuda}</p>{/if}
    <div class="ent" class:pw={tipo === 'password'}>
      <input {id} name={id} type={tipo === 'password' && ver[id] ? 'text' : tipo} autocomplete={ac} value={valor} oninput={e => set(e.currentTarget.value)}
        required aria-required="true" aria-invalid={err[id] ? 'true' : undefined} aria-describedby={desc(extra.ayuda && id + '-a', extra.desc, err[id] && id + '-e')}
        maxlength={extra.max} spellcheck={tipo === 'text' && ac === 'name' ? undefined : 'false'} autocapitalize={tipo === 'email' || tipo === 'password' ? 'none' : undefined} />
      {#if tipo === 'password'}<button type="button" class="ver" aria-pressed={!!ver[id]} aria-controls={id} onclick={() => (ver[id] = !ver[id])}>{ver[id] ? 'Ocultar' : 'Mostrar'}<span class="sr"> la contraseña</span></button>{/if}
    </div>
    {#if err[id]}<p class="err" id="{id}-e"><span aria-hidden="true">!</span> {err[id]}</p>{/if}
  </div>
{/snippet}

{#snippet medidor(id, r)}
  <div class="fuerza" data-nivel={r.nivel}>
    <Meter value={r.nivel} max={3} size="sm" tone={r.nivel >= 2 ? 'ok' : 'muted'} label="Fuerza de la contraseña: {DESC_PW[r.nivel]}" />
    <p class="fine" id={id}>{r.texto}</p>
  </div>
{/snippet}

<Cabecera titulo={titulo} {lead} kicker="Elevate Academy · Cuenta" />

<section class="band cuenta" onkeydown={tecla} role="presentation">
  <div class="wrap">
    {#if aviso}
      <p class="aviso {aviso.tipo}" role={aviso.tipo === 'error' ? 'alert' : 'status'}>{aviso.texto}</p>
    {/if}

    {#if !cuenta.disponible}
      <Card pad="lg" class="col">
        <h2>No necesitas otra cuenta</h2>
        <p>{estado.sync}</p>
        <p class="fine">Las cuentas con email y contraseña son para usar Elevate Academy fuera de claude.ai, en su web.</p>
        <p><a href="#expediente/s-datos">Ver tus datos en Mi progreso</a></p>
      </Card>

    {:else if cuenta.comprobando}
      <div class="col"><Skeleton variant="block" height="320px" /><p class="sr" role="status">Comprobando tu sesión…</p></div>

    {:else if cuenta.recuperando}
      <Card pad="lg" class="col">
        <form onsubmit={guardarNueva} novalidate aria-labelledby="r-t">
          <h2 id="r-t">Contraseña nueva</h2>
          <p class="fine">Has vuelto con el enlace del correo. Elige una contraseña nueva para tu cuenta{cuenta.sesion?.email ? ` (${cuenta.sesion.email})` : ''}.</p>
          {@render campo('r-nueva', 'Contraseña nueva', 'password', 'new-password', f.nueva, v => (f.nueva = v), {desc: 'r-fuerza'})}
          {@render medidor('r-fuerza', pwN)}
          {@render campo('r-confirmar', 'Repite la contraseña nueva', 'password', 'new-password', f.confirmar, v => (f.confirmar = v))}
          <Button type="submit" disabled={ocupado}>Guardar la contraseña nueva</Button>
        </form>
      </Card>

    {:else if cuenta.sesion}
      <div class="rejilla">
        <Card pad="lg" as="section" labelledby="d-t">
          <h2 id="d-t">Tus datos de cuenta</h2>
          <form onsubmit={guardarNombre} novalidate class="fila">
            {@render campo('t-nombre', 'Nombre', 'text', 'name', f.miNombre, v => (f.miNombre = v), {max: 80, ayuda: 'Si compartes tu avance, quien gestiona el curso verá este nombre.'})}
            <Button type="submit" variant="secondary" disabled={ocupado}>Guardar el nombre</Button>
          </form>
          {#if msg.nombre}<p class="ok" role="status">{msg.nombre}</p>{/if}
          <dl class="dl"><dt>Email</dt><dd>{cuenta.sesion.email}</dd></dl>
        </Card>

        <Card pad="lg" as="section" labelledby="g-t">
          <h2 id="g-t">Tu avance</h2>
          <p class="sync">{estado.sync}</p>
          <div class="acts">
            <Button variant="secondary" onclick={exportar}>Exportar una copia (.json)</Button>
            <Button variant="tertiary" href="#expediente">Ver Mi progreso</Button>
          </div>
          {#if msg.exp}<p class="ok" role="status">{msg.exp}</p>{/if}
        </Card>

        <Card pad="lg" as="section" labelledby="p-t">
          <h2 id="p-t">Cambiar la contraseña</h2>
          <form onsubmit={cambiarPw} novalidate>
            <input type="email" autocomplete="username" value={cuenta.sesion.email} hidden readonly aria-hidden="true" tabindex="-1" />
            {@render campo('t-actual', 'Contraseña actual', 'password', 'current-password', f.actual, v => (f.actual = v))}
            {@render campo('t-nueva', 'Contraseña nueva', 'password', 'new-password', f.nueva, v => (f.nueva = v), {desc: 't-fuerza'})}
            {@render medidor('t-fuerza', pwN)}
            <Button type="submit" variant="secondary" disabled={ocupado}>Cambiar la contraseña</Button>
          </form>
          {#if msg.pw}<p class="ok" role="status">{msg.pw}</p>{/if}
        </Card>

        <Card pad="lg" as="section" labelledby="x-t">
          <h2 id="x-t">Salir</h2>
          <p class="fine">Al salir se sube primero lo que quede pendiente. Después eliges qué pasa con la copia de tu avance en este navegador.</p>
          {#if !salida}
            <div class="acts"><Button variant="secondary" id="bt-salir" aria-expanded="false" aria-controls="salida" onclick={() => abrirSalida(true)}>Salir de mi cuenta</Button></div>
          {:else}
            <div class="conf" id="salida" role="group" aria-labelledby="s-t">
              <p id="s-t" tabindex="-1"><b>¿Qué hacemos con la copia de tu avance en este navegador?</b> En tu cuenta se queda todo igual.</p>
              <div class="opcion">
                <Button variant="danger" wrap disabled={saliendo} onclick={() => salir(false)} aria-describedby="s-borrar-d">Salir y borrar la copia de este navegador</Button>
                <p class="fine" id="s-borrar-d">Recomendado en ordenadores compartidos o públicos: quien use este navegador después no verá tu avance ni tus notas.</p>
              </div>
              <div class="opcion">
                <Button variant="secondary" wrap disabled={saliendo} onclick={() => salir(true)} aria-describedby="s-dejar-d">Salir y dejar una copia en este navegador</Button>
                <p class="fine" id="s-dejar-d">Para tu propio ordenador: puedes seguir estudiando aquí sin entrar; se unirá a tu cuenta cuando vuelvas a entrar.</p>
              </div>
              <div><Button variant="tertiary" disabled={saliendo} onclick={() => abrirSalida(false)}>Cancelar</Button></div>
              {#if err.salir}<p class="err" role="alert">{err.salir}</p>{/if}
            </div>
          {/if}
        </Card>

        <Card pad="lg" as="section" labelledby="b-t" class="peligro">
          <h2 id="b-t">Borrar mi cuenta</h2>
          <p class="fine">Se borran tu cuenta, tu avance, tus notas y lo que compartes, en el servidor y en este navegador. No se puede deshacer: exporta antes una copia si la quieres.</p>
          {#if !borrar}
            <div class="acts"><Button variant="tertiary" id="bt-borrar" aria-expanded="false" aria-controls="borrado" onclick={() => abrirBorrar(true)}>Borrar mi cuenta</Button></div>
          {:else}
            <form class="conf" id="borrado" onsubmit={borrarCuenta} novalidate aria-labelledby="b-t">
              {@render campo('b-palabra', 'Escribe BORRAR para confirmar', 'text', 'off', palabra, v => (palabra = v))}
              <div class="acts">
                <Button type="submit" variant="danger" disabled={ocupado || palabra.trim() !== 'BORRAR'}>Borrar mi cuenta para siempre</Button>
                <Button variant="secondary" onclick={() => abrirBorrar(false)}>Cancelar</Button>
              </div>
            </form>
          {/if}
        </Card>
      </div>

    {:else if revisa}
      <Card pad="lg" class="col">
        <h2>Te hemos enviado un enlace</h2>
        <p>Para terminar, abre el correo que te hemos enviado a <b class="nw">{revisa}</b> y pulsa el enlace de confirmación. Después podrás entrar desde cualquier dispositivo.</p>
        <p class="fine">Puede tardar unos minutos. Si no lo ves, mira en la carpeta de correo no deseado. Mientras, tu avance se sigue guardando en este navegador.</p>
        <div class="acts">
          <Button variant="secondary" disabled={ocupado} onclick={reenviar}>Reenviar el correo</Button>
          <Button variant="tertiary" onclick={async () => {revisa = ''; tab = 'entrar'; await tick(); document.getElementById('e-email')?.focus()}}>Ya lo he confirmado: entrar</Button>
        </div>
        {#if msg.revisa}<p class={err.revisa ? 'err' : 'ok'} role="status">{msg.revisa}</p>{/if}
      </Card>

    {:else}
      <div class="col">
        <Tabs tabs={TABS} bind:selected={tab} label="Cuenta" idPrefix="cta" onchange={() => {limpiar(); olvido = false}}>
          {#snippet children(id)}
            {#if id === 'crear'}
              <form onsubmit={crear} novalidate aria-label="Crear cuenta" class="form">
                <p class="fine">Todos los campos son obligatorios.</p>
                {@render campo('c-nombre', 'Nombre', 'text', 'name', f.nombre, v => (f.nombre = v), {max: 80})}
                {@render campo('c-email', 'Email', 'email', 'email', f.email, v => (f.email = v))}
                {@render campo('c-password', 'Contraseña', 'password', 'new-password', f.password, v => (f.password = v), {desc: 'c-fuerza'})}
                {@render medidor('c-fuerza', pw)}
                <div class="campo">
                  <label class="chk"><input id="c-acepto" type="checkbox" bind:checked={f.acepto} required aria-required="true" aria-invalid={err['c-acepto'] ? 'true' : undefined} aria-describedby={err['c-acepto'] ? 'c-acepto-e' : undefined} />
                    <span>He leído la <a href="#privacidad">política de privacidad</a></span></label>
                  {#if err['c-acepto']}<p class="err" id="c-acepto-e"><span aria-hidden="true">!</span> {err['c-acepto']}</p>{/if}
                </div>
                {#if err['c-form']}<p class="err" role="alert">{err['c-form']}</p>{/if}
                <Button type="submit" disabled={ocupado}>{ocupado ? 'Creando la cuenta…' : 'Crear cuenta'}</Button>
                <p class="fine">Si ya tienes avance en este navegador, se unirá a tu cuenta al entrar: no se pierde nada.</p>
              </form>
            {:else if !olvido}
              <form onsubmit={entrar} novalidate aria-label="Entrar" class="form">
                {@render campo('e-email', 'Email', 'email', 'email', f.email, v => (f.email = v))}
                {@render campo('e-password', 'Contraseña', 'password', 'current-password', f.password, v => (f.password = v))}
                {#if err['e-form']}<p class="err" role="alert">{err['e-form']}</p>{/if}
                <Button type="submit" disabled={ocupado}>{ocupado ? 'Entrando…' : 'Entrar'}</Button>
                <p><Button variant="tertiary" onclick={() => abrirOlvido(true)}>He olvidado mi contraseña</Button></p>
                <p class="fine">Al entrar, el avance que tengas en este navegador se une al de tu cuenta.</p>
              </form>
            {:else}
              <form onsubmit={recordar} novalidate aria-labelledby="o-t" class="form">
                <h2 id="o-t" class="h3">He olvidado mi contraseña</h2>
                <p class="fine">Escribe el email de tu cuenta y te enviaremos un enlace para elegir una contraseña nueva.</p>
                {@render campo('o-email', 'Email', 'email', 'email', f.email, v => (f.email = v))}
                <Button type="submit" disabled={ocupado}>Enviar el enlace</Button>
                {#if msg.olvido}<p class="ok" role="status">{msg.olvido}</p>{/if}
                <p><Button variant="tertiary" onclick={() => abrirOlvido(false)}>Volver a entrar</Button></p>
              </form>
            {/if}
          {/snippet}
        </Tabs>
        <p class="fine pie">Sin cuenta también puedes estudiar: tu avance se guarda en este navegador. Lee qué guardamos y dónde en <a href="#privacidad">Privacidad</a>.</p>
      </div>
    {/if}
  </div>
</section>

<style>
  .cuenta :global(.col){max-width:560px}
  .col{max-width:560px}
  h2{font-size:var(--fs-xl);margin-bottom:var(--sp-3)}
  .h3{font-size:var(--fs-lg)}
  .rejilla{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,420px),1fr));gap:var(--sp-5);align-items:start}
  .form,form{display:grid;gap:var(--sp-4);justify-items:start}
  .form{padding-top:var(--sp-5)}
  .campo{display:grid;gap:6px;width:100%}
  label{font-weight:700;font-size:var(--fs-sm)}
  .ayuda{font-size:var(--fs-xs);color:var(--muted)}
  .ent{display:flex;gap:8px;width:100%}
  input[type=password],.ent input{font:var(--fs-md)/1.5 var(--font-text);min-height:44px;padding:8px 12px;border-radius:var(--r-m);border:1px solid var(--line);background:var(--card);color:var(--ink);width:100%;min-width:0}
  .ent input[aria-invalid=true]{border-color:var(--err);box-shadow:0 0 0 1px var(--err)}
  .ver{flex:none;min-height:44px;padding:6px 12px;border-radius:var(--r-m);border:1px solid var(--line);background:transparent;color:var(--ink);font:600 var(--fs-xs)/1 var(--font-text);cursor:pointer}
  .ver:hover{border-color:var(--ink)}
  .chk{display:flex;align-items:flex-start;gap:10px;font-weight:600;min-height:44px;padding-top:10px;cursor:pointer}
  .chk input{flex:none;margin-top:3px}
  .err{color:var(--err);font-size:var(--fs-sm);font-weight:600}
  .err span{display:inline-grid;place-items:center;width:1.2em;height:1.2em;border-radius:50%;background:var(--err);color:var(--on-accent);font-size:.8em;margin-right:4px}
  .ok{color:var(--ink-2);font-size:var(--fs-sm);padding:8px 12px;border-left:3px solid var(--ok);background:var(--ok-bg);border-radius:var(--r-s)}
  .aviso{max-width:720px;margin-bottom:var(--sp-5);padding:12px 16px;border-radius:var(--r-m);font-size:var(--fs-sm);border:1px solid var(--rule-strong);background:var(--info-bg);color:var(--ink)}
  .aviso.ok{background:var(--ok-bg);border-color:color-mix(in srgb,var(--ok) 45%,transparent)}
  .aviso.error{background:var(--err-bg);border-color:color-mix(in srgb,var(--err) 45%,transparent)}
  .fuerza{display:grid;gap:4px;width:100%;margin-top:-6px}
  .acts{display:flex;flex-wrap:wrap;gap:10px;align-items:center}
  .fila{display:grid;gap:var(--sp-3)}
  .dl{margin-top:var(--sp-4);display:grid;gap:2px}
  .dl dt{font-weight:700;font-size:var(--fs-sm)}
  .dl dd{margin:0;overflow-wrap:anywhere}
  .sync{color:var(--ink-2);margin-bottom:var(--sp-4);max-width:60ch}
  .conf{display:grid;gap:12px;margin-top:var(--sp-3);padding:16px;border-radius:var(--r-m);background:var(--surf);border:1px solid var(--rule-strong)}
  .opcion{display:grid;gap:4px}
  .cuenta :global(.peligro){border-color:color-mix(in srgb,var(--err) 35%,var(--rule))}
  .pie{margin-top:var(--sp-5);max-width:560px}
  .nw{overflow-wrap:anywhere;white-space:normal}
  @media (forced-colors:active){.aviso,.ok,.conf{border:1px solid CanvasText}.ent input[aria-invalid=true]{border:2px solid CanvasText}}
</style>
