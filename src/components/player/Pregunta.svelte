<!-- Pregunta con corrección al momento (práctica de una lectura, práctica libre o repaso).
     Al responder: la correcta en verde (--ok) con icono de check y la etiqueta «Correcta»; tu respuesta, si falla, en rojo con
     una ✕ y sin tachar (se lee mejor la explicación). La selección pendiente usa --sel: son colores distintos.
     La corrección se anuncia con la región viva. Las opciones respondidas quedan con aria-disabled.
     Props: clave (sesión: «chk:m3:tema»), qid, n (número), ans (opción elegida o undefined), q (pregunta), IC (iconos), onrespondida(r). -->
<script>
  import {A, qz, say} from '../../lib/store.svelte.js';
  import {enunciado} from './util.js';
  let {clave, qid, n, ans = undefined, q, IC, onrespondida = undefined} = $props();
  const orden = $derived(qz.optOrder(clave, qid, q));
  const hecho = $derived(ans != null);
  const fid = $derived(('qe-' + clave + '-' + qid).replace(/[^\w-]/g, '-'));
  const elegir = k => {if (hecho) return; const r = A.answer(clave, qid, k); if (r) {say(r.text); onrespondida?.(r)}};
</script>

<fieldset class="pq" class:ok={hecho && ans === q.a} class:ko={hecho && ans !== q.a}>
  <legend><span class="num">{n}</span><span class="enun">{@html enunciado(q.q)}</span></legend>
  <div class="ops">
    {#each orden as k (k)}
      {@const right = hecho && k === q.a}
      {@const wrong = hecho && ans === k && k !== q.a}
      <button type="button" class="op" class:right class:wrong class:mine={hecho && ans === k} class:off={hecho && !right && !wrong}
        aria-disabled={hecho ? 'true' : undefined} aria-describedby={hecho && ans === k ? fid : undefined} onclick={() => elegir(k)}>
        <span class="mk" aria-hidden="true">{#if right}<svg viewBox="0 0 24 24"><path d={IC.check} /></svg>{:else if wrong}<svg viewBox="0 0 24 24"><path d={IC.cross} /></svg>{/if}</span>
        <span class="ot">{@html q.o[k]}</span>
        {#if right}<span class="tag">{ans === k ? 'Correcta: tu respuesta' : 'Correcta'}</span>{:else if wrong}<span class="tag">Tu respuesta</span>{/if}
        {#if hecho && ans === k}<span class="sr"> ({k === q.a ? 'tu respuesta, correcta' : 'tu respuesta, incorrecta'})</span>{:else if right}<span class="sr"> (respuesta correcta)</span>{/if}
      </button>
    {/each}
  </div>
  {#if hecho}<p class="qe" id={fid}><b>{ans === q.a ? 'Correcto.' : 'No es esta.'}</b> {@html q.e || ''}</p>{/if}
</fieldset>

<style>
  .pq{border:0;margin:0;padding:0;min-width:0}
  legend{display:flex;gap:12px;align-items:flex-start;padding:0;margin-bottom:var(--sp-3);font-weight:600;line-height:1.5;width:100%}
  .num{flex:none;display:grid;place-items:center;width:28px;height:28px;border-radius:50%;background:var(--tint);color:var(--link-strong);font:700 var(--fs-xs)/1 var(--font-disp)}
  .enun{min-width:0}
  .enun :global(pre.q-code){margin:10px 0 0;padding:12px 14px;border-radius:var(--r-m);background:var(--code-bg);color:var(--code-ink);font:400 .875rem/1.55 var(--font-mono);overflow-x:auto;white-space:pre}
  .enun :global(pre.q-code code){background:none;color:inherit;padding:0;font-size:inherit}
  .ops{display:grid;gap:8px;padding-left:40px}
  .op{display:grid;grid-template-columns:22px minmax(0,1fr);align-items:start;gap:4px 10px;width:100%;min-height:48px;padding:11px 14px;text-align:left;font:500 var(--fs-md)/1.45 var(--font-text);
    background:var(--card);border:1.5px solid var(--rule-strong);border-radius:var(--r-m);color:var(--ink);transition:border-color var(--t-fast),background-color var(--t-fast)}
  .op:hover:not([aria-disabled]){border-color:var(--sel);background:var(--sel-bg)}
  .op[aria-disabled]{cursor:default}
  .mk{width:22px;height:22px;border-radius:50%;border:1.5px solid var(--line);display:grid;place-items:center;margin-top:1px}
  .mk svg{width:14px;height:14px;fill:none;stroke:currentColor;stroke-width:3;stroke-linecap:round;stroke-linejoin:round}
  .ot{min-width:0}
  .tag{grid-column:2;font:700 var(--fs-xs)/1.2 var(--font-text);letter-spacing:.02em}
  .right{border:2px solid var(--ok);background:var(--ok-bg)}
  .right .mk{background:var(--ok);border-color:var(--ok);color:var(--bg)}
  .right .tag{color:var(--ok)}
  .wrong{border:2px solid var(--err);background:var(--err-bg)}
  .wrong .mk{border-color:var(--err);color:var(--err)}
  .wrong .tag{color:var(--err)}
  .off{opacity:.72}
  .qe{margin:var(--sp-3) 0 0 40px;padding:12px 14px;border-radius:var(--r-m);background:var(--surf);font-size:var(--fs-sm);color:var(--ink-2)}
  .ok .qe b{color:var(--ok)}.ko .qe b{color:var(--err)}
  @media (max-width:520px){.ops{padding-left:0}.qe{margin-left:0}}
  @media (forced-colors:active){
    .op{border:1px solid ButtonText}.right{border:3px solid Highlight}.wrong{border:3px dashed ButtonText}
    .right .mk{background:Highlight;color:Canvas;forced-color-adjust:none}
  }
</style>
