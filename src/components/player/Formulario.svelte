<!-- Intento de un cuestionario calificado o del examen final: preguntas con opciones de radio, sin corrección hasta enviar.
     La selección usa --sel (azul); nada en verde hasta la corrección. «Enviar» vive en la barra inferior (un solo
     principal); aquí solo se cuenta lo respondido y se avisa si faltan respuestas.
     Props: qids, clave (orden estable de opciones), draft ({qid: opción}), need, warn (faltan respuestas y ya se pidió enviar),
            onelegir(qid, k), qById(qid). -->
<script>
  import {qz} from '../../lib/store.svelte.js';
  import {enunciado} from './util.js';
  let {qids, clave, draft = {}, need, warn = false, onelegir} = $props();
  const qs = $derived(qids.map(id => ({id, q: qz.qById(id)})).filter(x => x.q));
  const na = $derived(qids.filter(q => draft[q] != null).length);
  const pref = $derived(clave.replace(/[^\w-]/g, '-'));
</script>

<div class="frm">
  <p class="reglas">{qids.length} preguntas. No se corrige hasta que envíes. Necesitas {need} de {qids.length}. Puedes cambiar tus respuestas antes de enviar; si sales de la página, se conserva lo que lleves en esta pestaña.</p>
  <ol class="qs">
    {#each qs as x, i (x.id)}
      <li>
        <fieldset class="dq" class:resp={draft[x.id] != null}>
          <legend><span class="num">{i + 1}</span><span class="enun">{@html enunciado(x.q.q)}</span></legend>
          <div class="ops">
            {#each qz.optOrder(clave, x.id, x.q) as k (k)}
              <label class="op" class:sel={draft[x.id] === k}>
                <input type="radio" name="{pref}-{x.id}" value={k} checked={draft[x.id] === k} onchange={() => onelegir(x.id, k)} />
                <span>{@html x.q.o[k]}</span>
              </label>
            {/each}
          </div>
        </fieldset>
      </li>
    {/each}
  </ol>
  <p class="cuenta" aria-live="polite">{na} de {qids.length} respondidas</p>
  {#if warn}<p class="warn" id="{pref}-w" tabindex="-1" role="alert">Te {qids.length - na === 1 ? 'falta' : 'faltan'} {qids.length - na} sin responder: contarán como fallo. Si quieres, respóndelas; si no, vuelve a pulsar «Enviar» y se envía igualmente.</p>{/if}
</div>

<style>
  .reglas{color:var(--muted);font-size:var(--fs-sm);max-width:66ch;margin-bottom:var(--sp-5)}
  .qs{list-style:none;margin:0;padding:0;display:grid;gap:var(--sp-6)}
  .dq{border:0;margin:0;padding:0;min-width:0}
  legend{display:flex;gap:12px;align-items:flex-start;padding:0;margin-bottom:var(--sp-3);font-weight:600;line-height:1.5;width:100%}
  .num{flex:none;display:grid;place-items:center;width:28px;height:28px;border-radius:50%;background:var(--surf);border:1px solid var(--rule-strong);color:var(--ink-2);font:700 var(--fs-xs)/1 var(--font-disp)}
  .resp .num{background:var(--sel);border-color:var(--sel);color:var(--bg)}
  .enun{min-width:0}
  .enun :global(pre.q-code){margin:10px 0 0;padding:12px 14px;border-radius:var(--r-m);background:var(--code-bg);color:var(--code-ink);font:400 .875rem/1.55 var(--font-mono);overflow-x:auto;white-space:pre}
  .enun :global(pre.q-code code){background:none;color:inherit;padding:0;font-size:inherit}
  .ops{display:grid;gap:8px;padding-left:40px}
  .op{display:grid;grid-template-columns:22px minmax(0,1fr);gap:10px;align-items:start;min-height:48px;padding:11px 14px;border:1.5px solid var(--rule-strong);border-radius:var(--r-m);background:var(--card);cursor:pointer;line-height:1.45;transition:border-color var(--t-fast),background-color var(--t-fast)}
  .op:hover{border-color:var(--sel)}
  .op input{margin:2px 0 0;width:18px;height:18px;accent-color:var(--sel)}
  .op.sel{border:2px solid var(--sel);background:var(--sel-bg)}
  .op:has(input:focus-visible){outline:3px solid var(--focus);outline-offset:2px}
  .cuenta{margin-top:var(--sp-5);font-size:var(--fs-sm);color:var(--muted)}
  .warn{margin-top:var(--sp-3);padding:12px 14px;border-radius:var(--r-m);background:var(--warn-bg);border:1px solid color-mix(in srgb,var(--warn) 45%,transparent);color:var(--ink)}
  @media (max-width:520px){.ops{padding-left:0}}
  @media (forced-colors:active){.op{border:1px solid ButtonText}.op.sel{outline:3px solid Highlight}.resp .num{forced-color-adjust:none;background:Highlight;color:Canvas}}
</style>
