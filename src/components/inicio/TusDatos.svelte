<!-- «Tus datos» (id="s-datos", #expediente/s-datos): estado del guardado, compartir con quien gestiona el curso, exportar,
     importar y borrar (con confirmación en el sitio), y el panel de equipo si eres administradora (estado.team ≠ null). -->
<script>
  import {tick} from 'svelte';
  import {A, pe, estado, datos, say} from '../../lib/store.svelte.js';
  import {TODAY} from '../../lib/fechas.js';
  import Button from '../ui/Button.svelte';
  import DataTable from '../ui/DataTable.svelte';
  import {compartes} from './util.js';
  import {cuenta} from '../../lib/cuenta.svelte.js';

  let msg = $state(''), confirmar = $state(''), file = $state(), nombres = $state({});
  const on = $derived(compartes());
  const conCuenta = $derived(!!estado.uid);

  const avisar = t => {msg = t; say(t)};
  const exportar = async () => {const r = await pe.saveFile(`elevate-academy-avance-${TODAY()}.json`, pe.exportJSON(), 'application/json'); avisar(r.msg)};
  const importar = async e => {
    const f = e.currentTarget.files && e.currentTarget.files[0]; if (!f) return;
    if (f.size > 5e6) {avisar('El archivo es demasiado grande para ser una copia de Elevate Academy.'); return}
    try {const r = A.importJSON(await f.text()); avisar(r.msg)} catch (x) {avisar('No se ha podido leer el archivo.')}
    e.currentTarget.value = '';
  };
  const compartir = e => {
    const v = e.currentTarget.checked;
    if (!A.setShare(v)) {e.currentTarget.checked = false; return}
    avisar(v ? 'Compartes tu avance con quien gestiona el curso.' : 'Has dejado de compartir tu avance; el dato compartido se ha borrado.');
  };
  const abrir = async (k, btn) => {confirmar = confirmar === k ? '' : k; await tick(); document.getElementById('cf-' + k + '-t')?.focus()};
  const cancelar = async k => {confirmar = ''; await tick(); document.getElementById('bt-' + k)?.focus()};
  const borrar = async () => {A.resetProgress(); confirmar = ''; await tick(); document.getElementById('bt-av')?.focus(); avisar('Tu avance se ha borrado. Tus notas, tu ruta y tu ritmo se conservan.')};
  const borrarTodo = async () => {const ok = await A.resetAll(); confirmar = ''; await tick(); document.getElementById('bt-todo')?.focus(); avisar(ok ? 'Se han borrado todos tus datos de este navegador' + (estado.uid ? ' y de tu cuenta.' : '.') : 'Se han borrado tus datos de este navegador, pero no se ha podido completar el borrado en tu cuenta. Vuelve a intentarlo con conexión.')};
  const tecla = e => {if (e.key === 'Escape' && confirmar) {e.stopPropagation(); cancelar(confirmar)}};

  /* panel de equipo: nombres de cuenta (asíncrono) */
  $effect(() => {const t = estado.team; if (!t || !t.length) return; pe.profiles(t.map(x => x.id)).then(p => {nombres = p || {}})});
  const filas = $derived((estado.team || []).map(t => {const p = nombres[t.id], r = datos.ROUTES.find(x => x.id === t.route), mods = Math.max(0, Math.min(datos.M.length, Math.round(+t.mods) || 0));
    return {id: t.id, nm: p && typeof p.name === 'string' && p.name ? p.name : 'Persona sin nombre de cuenta', ruta: r ? r.name : '–', pct: Math.max(0, Math.min(100, Math.round(+t.pct) || 0)) + ' %', sup: `${Math.max(0, Math.min(mods, Math.round(+t.sup) || 0))} de ${mods}`}}).sort((a, b) => a.nm.localeCompare(b.nm, 'es', {sensitivity: 'base'})));
  const COLS = [{key: 'nm', label: 'Persona'}, {key: 'ruta', label: 'Ruta'}, {key: 'pct', label: 'Avance', num: true}, {key: 'sup', label: 'Cursos completados', num: true}];
</script>

<section class="band alt datos" id="s-datos" aria-labelledby="dat-t">
  <div class="wrap">
    <div class="cab">
      <div>
        <h2 id="dat-t">Tus datos</h2>
        <p class="tx">{estado.sync} Es tuyo: puedes llevártelo a otro navegador o borrarlo cuando quieras.</p>
        {#if cuenta.disponible && !cuenta.sesion && !cuenta.comprobando}<p class="tx cta-cuenta"><a href="#cuenta/crear">Crea una cuenta</a> para que tu avance te siga en cualquier dispositivo.</p>{/if}
      </div>
      <div class="acts">
        <Button variant="secondary" onclick={exportar}>Exportar (.json)</Button>
        <Button variant="secondary" onclick={() => file?.click()}>Importar</Button>
        <input type="file" accept=".json,application/json" hidden bind:this={file} onchange={importar} aria-label="Archivo de avance (.json)" />
      </div>
    </div>
    <p class="fine">Exportar guarda tu avance y tus notas en un archivo. Importar lo fusiona con lo que ya tienes: no sustituye nada más reciente.</p>

    <div class="share">
      <label class="sw">
        <input type="checkbox" role="switch" checked={on} disabled={!conCuenta} onchange={compartir} aria-describedby="share-d" />
        <span class="tr" aria-hidden="true"></span>
        <span>Compartir mi avance con quien gestiona este curso</span>
      </label>
      <p class="fine" id="share-d">{#if !conCuenta}<b>Para compartir tienes que entrar con tu cuenta {cuenta.disponible ? 'de Elevate Academy' : 'de la plataforma'};</b> sin cuenta no se comparte nada. {#if cuenta.disponible}<a href="#cuenta">Entra o crea tu cuenta</a>. {/if}{/if}Si lo activas, quien gestiona el curso verá solo {cuenta.disponible ? 'el nombre de tu cuenta de Elevate Academy' : 'tu nombre de cuenta'}, tu ruta, tu porcentaje de avance y cuántos cursos de tu ruta has completado. No ve tus notas, tus respuestas, tus horas, tu constancia, el nombre que escribas aquí ni cuándo entras. Sirve para acompañar la formación; no se usa para evaluar el desempeño. Puedes desactivarlo cuando quieras: el dato compartido se borra al momento.</p>
    </div>

    <div class="borrar" onkeydown={tecla} role="presentation">
      <Button variant="tertiary" size="sm" id="bt-av" aria-expanded={confirmar === 'av'} aria-controls="cf-av" onclick={() => abrir('av')}>Borrar mi avance</Button>
      <Button variant="tertiary" size="sm" id="bt-todo" aria-expanded={confirmar === 'todo'} aria-controls="cf-todo" onclick={() => abrir('todo')}>Borrar todos mis datos</Button>
      {#if confirmar === 'av'}
        <div class="conf" id="cf-av" role="group" aria-labelledby="cf-av-t">
          <p id="cf-av-t" tabindex="-1">Se borrarán lecturas, recursos, cuestionarios, exámenes, repasos y semanas en este navegador y en tu cuenta. Se conservan tus notas, tu nombre, tu ritmo y tu ruta.</p>
          <div class="acts"><Button variant="danger" onclick={borrar}>Sí, borrar mi avance</Button><Button variant="secondary" onclick={() => cancelar('av')}>Cancelar</Button></div>
        </div>
      {:else if confirmar === 'todo'}
        <div class="conf" id="cf-todo" role="group" aria-labelledby="cf-todo-t">
          <p id="cf-todo-t" tabindex="-1">Se borrará todo: avance, notas, nombre y preferencias en este navegador; y, si has entrado con tu cuenta, también en la cuenta y el dato compartido con el equipo. No se puede deshacer: exporta antes una copia si la quieres.</p>
          <div class="acts"><Button variant="danger" onclick={borrarTodo}>Sí, borrar todos mis datos</Button><Button variant="secondary" onclick={() => cancelar('todo')}>Cancelar</Button></div>
        </div>
      {/if}
    </div>
    <p class="msg" role="status">{msg}</p>

    {#if estado.team !== null}
      <div class="team">
        <h2>Panel de equipo</h2>
        <p class="tx">Avance de las personas que han decidido compartirlo contigo, en orden alfabético. Sirve para acompañar la formación; no se usa para evaluar el desempeño ni para comparar a las personas.</p>
        <DataTable columns={COLS} rows={filas} caption="Avance compartido por el equipo" captionHidden empty="Todavía nadie ha compartido su avance. Cada persona puede activarlo en Mi progreso." />
      </div>
    {/if}
  </div>
</section>

<style>
  .cab{display:flex;flex-wrap:wrap;align-items:flex-end;justify-content:space-between;gap:16px 32px}
  h2{font-size:var(--fs-2xl)}
  .tx{font-size:var(--fs-sm);color:var(--ink-2);margin-top:6px;max-width:62ch}
  .acts{display:flex;flex-wrap:wrap;gap:10px}
  .cab+.fine{margin-top:10px}
  .share{margin-top:var(--sp-5);padding-top:var(--sp-5);border-top:1px solid var(--rule)}
  .sw{display:inline-flex;align-items:center;gap:12px;min-height:44px;font-weight:600;cursor:pointer;position:relative}
  .sw input{position:absolute;opacity:0;width:44px;height:26px;margin:0;cursor:pointer}
  .tr{flex:none;width:44px;height:26px;border-radius:var(--r-pill);background:var(--data-track);border:1px solid var(--line);position:relative;transition:background-color var(--t-fast)}
  .tr::after{content:"";position:absolute;top:2px;left:2px;width:20px;height:20px;border-radius:50%;background:var(--card);box-shadow:var(--elev-1);transition:transform var(--t-fast) var(--ease)}
  .sw input:checked+.tr{background:var(--accent-fill);border-color:var(--accent-fill)}
  .sw input:checked+.tr::after{transform:translateX(18px)}
  .sw input:focus-visible+.tr{outline:3px solid var(--focus);outline-offset:2px}
  .sw input:disabled~span{opacity:.6;cursor:not-allowed}
  .share .fine{max-width:80ch;margin-top:4px}
  .borrar{display:flex;flex-wrap:wrap;gap:8px;margin-top:var(--sp-5);padding-top:var(--sp-4);border-top:1px solid var(--rule)}
  .conf{flex-basis:100%;display:grid;gap:12px;padding:16px;border-radius:var(--r-m);background:var(--err-bg);border:1px solid color-mix(in srgb,var(--err) 40%,transparent)}
  .conf p{font-size:var(--fs-sm);max-width:80ch}
  .msg{margin-top:10px;font-size:var(--fs-sm);color:var(--ink-2)}
  .msg:empty{display:none}
  .team{margin-top:var(--sp-7)}
  .team :global(.dt){margin-top:var(--sp-4)}
  @media (forced-colors:active){.tr{border:1px solid CanvasText}.sw input:checked+.tr{background:Highlight;forced-color-adjust:none}}
</style>
