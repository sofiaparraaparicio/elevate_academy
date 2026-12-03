<!-- Pregunta con corrección al momento (práctica libre y test de diagnóstico). La correcta, en verde (--ok) con icono;
     la elegida si falla, con ✕ y sin tachado; la selección pendiente usa --sel. Anuncia el resultado con say().
     Props: clave (sesión: «prac:m3», «diag:m3»), qid, n (número visible). -->
<script>
  import {qz, A, say} from '../../lib/store.svelte.js';
  let {clave, qid, n} = $props();
  const q = $derived(qz.qById(qid));
  const resp = $derived(qz.session(clave)?.ans?.[qid]);
  const orden = $derived(q ? qz.optOrder(clave, qid, q) : []);
  const uid = $props.id();
  const elegir = k => {if (resp != null) return; const r = A.answer(clave, qid, k); if (r) say(r.text)};
</script>

{#if q}
  <fieldset class="pq" aria-describedby={resp != null ? 'pe-' + uid : undefined}>
    <legend><span class="nn num-f">{n}</span><span class="qq">{@html q.q}</span></legend>
    <div class="ops">
      {#each orden as k}
        {@const ok = resp != null && k === q.a}
        {@const mal = resp != null && k === resp && k !== q.a}
        <button type="button" class="op" class:ok class:mal aria-pressed={resp === k} disabled={resp != null && !ok && !mal} aria-disabled={resp != null} onclick={() => elegir(k)}>
          <span class="mk" aria-hidden="true">{ok ? '✓' : mal ? '✕' : ''}</span>
          <span class="ot">{@html q.o[k]}</span>
          {#if ok}<span class="tag">Correcta</span>{:else if mal}<span class="tag">Tu respuesta</span>{/if}
        </button>
      {/each}
    </div>
    {#if resp != null}
      <p class="ex" id="pe-{uid}"><b>{resp === q.a ? 'Correcto.' : 'Todavía no.'}</b> {@html q.e || ''}</p>
    {/if}
  </fieldset>
{/if}

<style>
  .pq{border:0;margin:0 0 var(--sp-5);padding:0;min-width:0}
  legend{display:flex;gap:10px;padding:0;margin-bottom:10px;font-weight:600;line-height:var(--lh-snug)}
  .nn{flex:none;display:grid;place-items:center;width:26px;height:26px;border-radius:50%;background:var(--surf);border:1px solid var(--rule);font-size:var(--fs-xs)}
  .ops{display:grid;gap:8px}
  .op{display:grid;grid-template-columns:22px minmax(0,1fr) auto;align-items:center;gap:10px;text-align:left;font-weight:500;background:var(--card);border:1px solid var(--line);border-radius:var(--r-m);padding:10px 14px;white-space:normal}
  .op:hover:not([aria-disabled=true]){border-color:var(--sel);background:var(--sel-bg)}
  .op:disabled{opacity:.7}
  .op[aria-disabled=true]{cursor:default}
  .mk{font-weight:800;text-align:center}
  .ok{border:2px solid var(--ok);background:var(--ok-bg);opacity:1}
  .ok .mk,.ok .tag{color:var(--ok)}
  .mal{border:2px solid var(--err);background:var(--err-bg);opacity:1}
  .mal .mk,.mal .tag{color:var(--err)}
  .tag{font-size:var(--fs-xs);font-weight:700;white-space:nowrap}
  .ex{margin-top:10px;font-size:var(--fs-sm);color:var(--ink-2);padding:10px 14px;border-left:3px solid var(--rule-strong);background:var(--surf);border-radius:0 var(--r-s) var(--r-s) 0}
  @media (forced-colors:active){.ok,.mal{border:3px solid Highlight}}
</style>
