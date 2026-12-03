<!-- REPETIR: repasos espaciados (2, 7 y 30 días tras aprobar el examen final de un curso). Tres preguntas de memoria
     con corrección inmediata; la correcta en verde (--ok) con icono, distinta de la selección. Las preguntas necesitan los
     apuntes del curso: se cargan al empezar el repaso, con un esqueleto del mismo tamaño mientras llegan. -->
<script>
  import {se, qz, A, g, estado, datos, say, apuntes, cargarApuntes} from '../../lib/store.svelte.js';
  import {strip} from '../../lib/util.js';
  import {shortD} from '../../lib/fechas.js';
  import Button from '../ui/Button.svelte';
  import Skeleton from '../ui/Skeleton.svelte';

  const M = datos.M;
  let error = $state('');
  /* repasos abiertos (sesión en curso o terminada sin cerrar) y pendientes sin empezar */
  const abiertos = $derived(M.filter(m => {const S = qz.session('rev:' + m.id); return S && !S.shown}));
  const pendientes = $derived(se.dueReviews().filter(m => !qz.session('rev:' + m.id)));
  const hoy = $derived(se.doneToday().filter(m => !qz.session('rev:' + m.id)));

  const empezar = async m => {
    error = '';
    if (!A.revStart(m.id)) return;
    try {await cargarApuntes(m.id)} catch (e) {error = 'No se han podido cargar las preguntas. Comprueba la conexión y vuelve a intentarlo.'; A.revClose(m.id); return}
    say(`Repaso del curso ${M.indexOf(m) + 1}: 3 preguntas.`);
    queueMicrotask(() => document.getElementById('rv-' + m.id)?.focus());
  };
  const responder = (m, qid, k) => {const r = A.answer('rev:' + m.id, qid, k); if (r) say(r.text)};
  const cerrar = m => {A.revClose(m.id); say('Repaso cerrado.')};
  /* copia de la sesión en cada cambio: sus respuestas se guardan mutando un objeto que Svelte no observa */
  const sesion = m => {estado.rev; const S = qz.session('rev:' + m.id); return S ? {...S, ans: {...S.ans}} : {qids: [], ans: {}}};
  const proximo = m => {const r = g('rev:' + m.id); return r && r.step < 3 ? `El siguiente, el ${shortD(r.next)}.` : 'Ciclo de repasos terminado.'};
</script>

<div class="rep">
  {#each hoy as m (m.id)}<p class="ok-line"><span aria-hidden="true">✓</span> Repaso del curso {M.indexOf(m) + 1} hecho hoy. {proximo(m)}</p>{/each}

  {#each abiertos as m (m.id)}
    {@const S = sesion(m)}
    {@const a = apuntes(m.id)}
    <div class="sesion">
      <h4 id="rv-{m.id}" tabindex="-1">Repaso del curso {M.indexOf(m) + 1}: {strip(m.short)}</h4>
      {#if !a}
        <Skeleton variant="block" height="220px" />
      {:else}
        <ol class="qs">
          {#each S.qids as qid, i (qid)}
            {@const q = qz.qById(qid)}
            {#if q}
              {@const r = S.ans[qid]}
              <li class="q">
                <fieldset>
                  <legend><span class="qn">{i + 1}.</span> {@html q.q}</legend>
                  <div class="ops">
                    {#each qz.optOrder('rev:' + m.id, qid, q) as k (k)}
                      {@const right = r != null && k === q.a}
                      {@const wrong = r != null && k === r && r !== q.a}
                      <button type="button" class="op" class:right class:wrong disabled={r != null} aria-pressed={r === k} onclick={() => responder(m, qid, k)}>
                        <span class="mk" aria-hidden="true">{#if right}<svg viewBox="0 0 16 16"><path d="m3.5 8.5 3 3 6-7" /></svg>{:else if wrong}<svg viewBox="0 0 16 16"><path d="m4.5 4.5 7 7m0-7-7 7" /></svg>{/if}</span>
                        <span class="ot">{@html q.o[k]}</span>
                        {#if right}<span class="sr"> (respuesta correcta)</span>{:else if wrong}<span class="sr"> (tu respuesta)</span>{/if}
                      </button>
                    {/each}
                  </div>
                  {#if r != null}
                    <p class="fb" class:bien={r === q.a}><b>{r === q.a ? 'Correcto.' : 'No es esta.'}</b> {@html q.e || ''}</p>
                  {/if}
                </fieldset>
              </li>
            {/if}
          {/each}
        </ol>
        {#if S.result}
          <div class="res" role="status">
            <p><b>{S.result.ok} de {S.result.n}.</b> {S.result.pass ? (S.result.step < 3 ? 'Bien: el siguiente repaso se aleja.' : 'Has terminado el ciclo de repasos de este curso.') : 'Mañana vuelve este repaso, con otras preguntas.'}</p>
            <Button variant="secondary" size="sm" onclick={() => cerrar(m)}>Cerrar</Button>
          </div>
        {/if}
      {/if}
    </div>
  {/each}

  {#if pendientes.length}
    <ul class="pend">
      {#each pendientes as m (m.id)}
        <li><span><b>Curso {M.indexOf(m) + 1}, {strip(m.short)}</b><span class="fine">3 preguntas · unos 3 min</span></span><Button variant="secondary" size="sm" onclick={() => empezar(m)}>Repasar ahora</Button></li>
      {/each}
    </ul>
  {/if}
  {#if error}<p class="fine err" role="alert">{error}</p>{/if}
  {#if !hoy.length && !abiertos.length && !pendientes.length}
    <p class="fine">Sin repasos pendientes. Aparecen 2 días, una semana y un mes después de aprobar el examen final de un curso: 3 preguntas de memoria.</p>
  {/if}
</div>

<style>
  .rep{display:grid;gap:12px}
  .ok-line{font-size:var(--fs-sm);color:var(--ok);font-weight:600}
  .sesion{border:1px solid var(--rule);border-radius:var(--r-m);padding:16px;background:var(--card-2)}
  h4{font:700 var(--fs-md)/1.3 var(--font-disp);margin-bottom:12px}
  .qs{list-style:none;margin:0;padding:0;display:grid;gap:18px}
  fieldset{border:0;margin:0;padding:0;min-width:0}
  legend{font-size:var(--fs-sm);font-weight:600;padding:0;margin-bottom:10px;line-height:1.5}
  .qn{color:var(--muted);font-variant-numeric:tabular-nums}
  .ops{display:grid;gap:8px}
  .op{display:flex;align-items:flex-start;gap:10px;text-align:left;width:100%;font-weight:500;background:var(--card);border:1.5px solid var(--rule-strong);border-radius:var(--r-m);padding:10px 12px;white-space:normal;transition:border-color var(--t-fast),background-color var(--t-fast)}
  .op:not(:disabled):hover{border-color:var(--sel)}
  .op:disabled{opacity:1;cursor:default}
  .op[aria-pressed=true]{border-color:var(--sel);background:var(--sel-bg)}
  .op.right{border:2px solid var(--ok);background:var(--ok-bg)}
  .op.wrong{border-color:var(--err);background:var(--err-bg)}
  .mk{flex:none;width:18px;height:18px;margin-top:2px;border-radius:50%;border:1.5px solid var(--line);display:grid;place-items:center}
  .right .mk{border-color:var(--ok);background:var(--ok);color:var(--bg)}
  .wrong .mk{border-color:var(--err);color:var(--err)}
  .mk svg{width:12px;height:12px;fill:none;stroke:currentColor;stroke-width:2.4;stroke-linecap:round;stroke-linejoin:round}
  .fb{margin-top:8px;font-size:var(--fs-sm);color:var(--ink-2)}
  .fb b{color:var(--err)}.fb.bien b{color:var(--ok)}
  .res{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:10px;margin-top:14px;padding-top:12px;border-top:1px solid var(--rule);font-size:var(--fs-sm)}
  .pend{list-style:none;margin:0;padding:0;display:grid;gap:8px}
  .pend li{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:8px 12px;padding:10px 12px;border-radius:var(--r-m);background:var(--tint)}
  .pend li>span{display:grid}
  .err{color:var(--err)}
  @media (forced-colors:active){.op.right{border:3px solid Highlight}.op.wrong{border:2px dashed CanvasText}}
</style>
