<!-- «Tu semana» resumida: el método DECIDIR → CUMPLIR → REVISAR → REPETIR como pasos, con la fase que toca resaltada.
     A la izquierda: nivel, los tres próximos pasos, el avance de la semana y el cierre (se despliega en el sitio).
     «Ver más de tu semana» despliega el curso y el objetivo, las horas externas y la semana tipo.
     A la derecha: «Tu constancia» y los repasos (REPETIR). Ancla: id="semana" (#inicio/semana). -->
<script>
  import {cu, se, A, datos, say} from '../../lib/store.svelte.js';
  import {WK, wkAdd} from '../../lib/fechas.js';
  import {g} from '../../lib/store.svelte.js';
  import {pl, fmt, strip} from '../../lib/util.js';
  import Card from '../ui/Card.svelte';
  import Button from '../ui/Button.svelte';
  import Meter from '../ui/Meter.svelte';
  import Constancia from './Constancia.svelte';
  import Repasos from './Repasos.svelte';
  import IconoElemento from './IconoElemento.svelte';
  import {tipoDe} from './util.js';

  const M = datos.M, LV = se.LV;
  const k = $derived(WK());
  const lv = $derived(se.wkLv(k));
  const elegido = $derived(!!g(`wk:${k}:lv`));
  const n = $derived(se.wkSteps(k));
  const h = $derived(se.wkHours(k));
  const hecha = $derived(se.wDone(k));
  const meta = $derived(LV[lv].acts);
  const cl = $derived(se.wkCl(k));
  const plan = $derived(se.planOf(k));
  const pc = $derived(cu.courseStat(plan.m));
  const siguientes = $derived(pc.scope.filter(e => !cu.eDone(plan.m, e)).slice(0, 3));
  const repasos = $derived(se.dueReviews().length);
  const proxLv = $derived(g(`wk:${wkAdd(k, 1)}:lv`) || '');
  /* fase actual del método */
  const fases = $derived([
    {id: 'decidir', t: 'Decidir', ok: elegido},
    {id: 'cumplir', t: 'Cumplir', ok: hecha},
    {id: 'revisar', t: 'Revisar', ok: !!cl.obj},
    {id: 'repetir', t: 'Repetir', ok: !repasos}
  ]);
  const actual = $derived((fases.find(f => !f.ok) || fases[3]).id);

  let cerrando = $state(false), mas = $state(false), horasTxt = $state('');
  $effect(() => {horasTxt = fmt(h, 1)});

  const nivel = key => {A.setLevel(key); say(`Nivel de esta semana: ${LV[key].n}, ${fmt(se.lvTarget(key), 1)} horas o ${LV[key].acts} ${pl(LV[key].acts, 'paso', 'pasos')}.`)};
  const horas = v => {const x = A.setWeekHours(v); horasTxt = fmt(x, 1); say(`${fmt(x, 1)} horas apuntadas esta semana.`)};
  const sumar = d => {const x = A.addWeekHours(d); horasTxt = fmt(x, 1); say(`${fmt(x, 1)} horas apuntadas esta semana.`)};
  const objetivo = v => {A.setWeekClose('obj', v); say(v === 'si' ? 'Objetivo cumplido. Semana cerrada.' : 'Cierre guardado.')};
</script>

<section class="band alt semana" id="semana" aria-labelledby="semana-t">
  <div class="wrap">
    <div class="sec-h">
      <h2 id="semana-t">Tu semana</h2>
      <ol class="metodo" aria-label="El método ELEVATE esta semana">
        {#each fases as f, i (f.id)}
          <li class:ok={f.ok} class:cur={f.id === actual} aria-current={f.id === actual ? 'step' : undefined}>
            <span class="pt" aria-hidden="true">{#if f.ok}<svg viewBox="0 0 16 16"><path d="m3.5 8.5 3 3 6-7" /></svg>{/if}</span>{f.t}<span class="sr">{f.ok ? ': hecho' : f.id === actual ? ': ahora' : ''}</span>
          </li>
          {#if i < 3}<li class="sep" aria-hidden="true">→</li>{/if}
        {/each}
      </ol>
    </div>

    <div class="grid">
      <Card class="izq" as="div">
        <h3 class="kick" id="dec-t">Decidir · nivel de esta semana</h3>
        <div class="seg" role="group" aria-labelledby="dec-t">
          {#each Object.entries(LV) as [key, v] (key)}
            <button type="button" aria-pressed={lv === key} onclick={() => nivel(key)}>{v.n}<span class="hh"><span class="hh-s">&nbsp;·&nbsp;</span>{fmt(se.lvTarget(key), 1)}&nbsp;h</span></button>
          {/each}
        </div>
        <p class="fine desc">{LV[lv].d}{elegido ? '' : ' Lo hemos dejado como la semana pasada; cámbialo si te viene mejor.'}</p>

        <div class="cum-h">
          <h3 class="kick" id="cum-t">Cumplir · próximos pasos</h3>
          <span class="cnt">{Math.min(n, meta)} de {meta} {pl(meta, 'paso', 'pasos')}</span>
        </div>
        <Meter value={Math.min(n, meta)} max={meta} label="Pasos de esta semana" tone={hecha ? 'ok' : 'accent'} size="sm" />
        {#if siguientes.length}
          <ul class="pasos" aria-labelledby="cum-t">
            {#each siguientes as e (e.mod + "/" + e.key)}
              <li>
                <span class="pi" aria-hidden="true"><IconoElemento tipo={e.type} size={18} /></span>
                <span class="pb"><a href={cu.elLink(plan.m, e)}>{e.title}</a><span class="pm">{tipoDe(e)} · Curso {plan.m + 1}</span></span>
                <span class="pd">{e.min}&nbsp;min</span>
              </li>
            {/each}
          </ul>
        {:else}
          <p class="vacio">Nada pendiente en el curso {plan.m + 1}. Elige otro curso para esta semana en «Ver más».</p>
        {/if}

        <div class="pie">
          <p class="estado" aria-live="polite">
            {#if hecha}<b class="okt">Semana cumplida</b> en nivel {LV[lv].n} · {n} {pl(n, 'paso', 'pasos')}{h ? ` y ${fmt(h, 1)} h` : ''}.
            {:else}<b>{n} {pl(n, 'paso', 'pasos')}</b>{h ? ` y ${fmt(h, 1)} h` : ''} esta semana. Cumples el nivel {LV[lv].n} con {meta} {pl(meta, 'paso', 'pasos')} o {fmt(se.lvTarget(lv), 1)} h.{/if}
          </p>
          <Button variant="secondary" size="sm" aria-expanded={cerrando} aria-controls="cierre" onclick={() => (cerrando = !cerrando)}>{cl.obj ? 'Revisar el cierre' : 'Cerrar la semana · 2 min'}</Button>
        </div>

        {#if cerrando}
          <div class="cierre" id="cierre" role="group" aria-labelledby="cierre-t">
            <h3 class="kick" id="cierre-t">Revisar · cierre de la semana</h3>
            {#if plan.goal}<p class="fine">Tu objetivo: «{plan.goal}».</p>{/if}
            <fieldset class="obj">
              <legend>¿Has cumplido tu objetivo?</legend>
              {#each [['si', 'Sí'], ['parte', 'En parte'], ['no', 'No']] as [v, t] (v)}
                <label><input type="radio" name="wk-obj" value={v} checked={cl.obj === v} onchange={() => objetivo(v)} /><span>{t}</span></label>
              {/each}
            </fieldset>
            <div class="campos">
              <label for="cl-hice">Qué he hecho</label><input id="cl-hice" type="text" maxlength="300" value={cl.hice} oninput={e => A.setWeekClose('hice', e.currentTarget.value)} />
              <label for="cl-costo">Qué me ha costado</label><input id="cl-costo" type="text" maxlength="300" value={cl.costo} oninput={e => A.setWeekClose('costo', e.currentTarget.value)} />
              <label for="cl-ajusto">Qué ajusto para la semana que viene</label><input id="cl-ajusto" type="text" maxlength="300" value={cl.ajusto} oninput={e => A.setWeekClose('ajusto', e.currentTarget.value)} />
              <label for="cl-next">Nivel de la semana que viene</label>
              <select id="cl-next" value={proxLv} onchange={e => {A.setNextLevel(e.currentTarget.value); say('Nivel de la semana que viene guardado.')}}>
                <option value="">El mismo que esta</option>
                {#each Object.entries(LV) as [key, v] (key)}<option value={key}>{v.n}</option>{/each}
              </select>
            </div>
            <p class="fine">Se guarda solo. Una semana en Mínimo también cuenta: lo que importa es no soltar el hilo.</p>
          </div>
        {/if}

        <button type="button" class="mas" aria-expanded={mas} aria-controls="semana-mas" onclick={() => (mas = !mas)}>
          <span>{mas ? 'Ver menos' : 'Ver más de tu semana'}</span><svg viewBox="0 0 16 16" aria-hidden="true"><path d="m4 6 4 4 4-4" /></svg>
        </button>
        {#if mas}
          <div class="extra" id="semana-mas">
            <div class="f2">
              <div><label for="wk-mod">Curso de la semana</label>
                <select id="wk-mod" value={String(plan.m)} onchange={e => {A.setPlanCourse(+e.currentTarget.value); say('Curso de la semana: ' + strip(M[+e.currentTarget.value].short) + '.')}}>
                  {#each M as m, j (m.id)}<option value={String(j)}>{j + 1}. {strip(m.short)}</option>{/each}
                </select></div>
              <div><label for="wk-goal">Tu objetivo</label>
                <input id="wk-goal" type="text" maxlength="200" placeholder="Por ejemplo: terminar el módulo 1 del curso {plan.m + 1}" value={plan.goal} oninput={e => A.setGoal(e.currentTarget.value)} /></div>
            </div>
            <div class="horas">
              <label for="wk-h">Horas de esta semana en cursos externos y en el proyecto</label>
              <div class="step">
                <button type="button" onclick={() => sumar(-0.5)} aria-label="Media hora menos">−</button>
                <input id="wk-h" type="text" inputmode="decimal" autocomplete="off" value={horasTxt} onchange={e => horas(e.currentTarget.value)} aria-describedby="wk-h-d" />
                <button type="button" onclick={() => sumar(0.5)} aria-label="Media hora más">+</button>
              </div>
              <p class="fine" id="wk-h-d">En horas, con coma o punto: 1,5 es hora y media.</p>
            </div>
            <p class="fine">Cuenta como paso: un cuestionario de práctica o calificado, terminar un recurso o una parte, una tanda de práctica libre, el examen final o un repaso.</p>
            <div class="tipo">
              <h3 class="kick">Semana tipo en nivel {LV[lv].n}</h3>
              <ul>{#each se.weekRows(lv) as [dia, que, hh] (dia + que)}<li><b>{dia}</b><span>{que}</span><span class="pd">{fmt(hh, 1)}&nbsp;h</span></li>{/each}</ul>
              <p class="fine">El nivel no cambia tu calendario, solo lo que te pides estos días. <a href="#plan/calendario">Ver el calendario</a></p>
            </div>
          </div>
        {/if}
      </Card>

      <div class="der">
        <Card as="div">
          <h3 class="kick">Tu constancia</h3>
          <Constancia />
        </Card>
        <Card as="div">
          <h3 class="kick">Repetir · repasos</h3>
          <Repasos />
        </Card>
      </div>
    </div>
  </div>
</section>

<style>
  .semana{scroll-margin-top:var(--nav-h)}
  .metodo{list-style:none;margin:0;padding:0;display:flex;flex-wrap:wrap;align-items:center;gap:6px 8px;font-size:var(--fs-sm);color:var(--muted)}
  .metodo li{display:inline-flex;align-items:center;gap:6px}
  .metodo .cur{color:var(--ink);font-weight:700}
  .metodo .ok{color:var(--ink-2)}
  .pt{display:inline-grid;place-items:center;width:16px;height:16px;border-radius:50%;border:1.5px solid var(--line)}
  .cur .pt{border-color:var(--accent-fill);box-shadow:inset 0 0 0 3px var(--card),inset 0 0 0 8px var(--accent-fill)}
  .ok .pt{background:var(--ok);border-color:var(--ok);color:var(--bg)}
  .pt svg{width:11px;height:11px;fill:none;stroke:currentColor;stroke-width:2.4;stroke-linecap:round;stroke-linejoin:round}
  .sep{color:var(--line)}
  .grid{display:grid;grid-template-columns:minmax(0,1.45fr) minmax(0,1fr);gap:clamp(16px,2.4vw,28px);align-items:start}
  .der{display:grid;gap:clamp(16px,2.4vw,28px)}
  .kick{font:700 var(--fs-xs)/1.3 var(--font-text);letter-spacing:.08em;text-transform:uppercase;color:var(--muted);margin:0 0 12px}
  .seg{display:inline-flex;flex-wrap:wrap;gap:4px;padding:4px;border-radius:var(--r-m);background:var(--surf);border:1px solid var(--rule)}
  .seg button{min-height:40px;border:1px solid transparent;background:transparent;border-radius:var(--r-s);padding:6px 14px;font-weight:600;color:var(--ink-2);white-space:nowrap}
  .seg button:hover{color:var(--ink)}
  .seg button[aria-pressed=true]{background:var(--card);border-color:var(--rule-strong);color:var(--ink);box-shadow:var(--elev-1)}
  .hh{color:var(--muted);font-weight:500}
  .desc{margin-top:8px}
  .cum-h{display:flex;flex-wrap:wrap;justify-content:space-between;align-items:baseline;gap:4px 12px;margin-top:var(--sp-5)}
  .cnt{font:600 var(--fs-xs)/1 var(--font-text);color:var(--ink-2);font-variant-numeric:tabular-nums;white-space:nowrap}
  .pasos{list-style:none;margin:12px 0 0;padding:0}
  .pasos li{display:grid;grid-template-columns:auto minmax(0,1fr) auto;gap:12px;align-items:center;padding:12px 0;border-top:1px solid var(--rule)}
  .pi{display:grid;place-items:center;width:34px;height:34px;border-radius:var(--r-s);background:var(--tint);color:var(--link)}
  .pb{display:grid;gap:2px}
  .pb a{font-weight:600;color:var(--ink);text-decoration:none}
  .pb a:hover{color:var(--link);text-decoration:underline}
  .pm{font-size:var(--fs-xs);color:var(--muted)}
  .pd{font:500 var(--fs-xs)/1 var(--font-text);color:var(--muted);white-space:nowrap;font-variant-numeric:tabular-nums}
  .vacio{margin-top:12px;color:var(--muted);font-size:var(--fs-sm)}
  .pie{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:12px;margin-top:4px;padding-top:14px;border-top:1px solid var(--rule)}
  .estado{font-size:var(--fs-sm);color:var(--muted);flex:1 1 260px}
  .estado b{color:var(--ink)}
  .okt{color:var(--ok)!important}
  .cierre,.extra{margin-top:16px;padding:16px;border-radius:var(--r-m);background:var(--surf);border:1px solid var(--rule);display:grid;gap:12px;animation:abre var(--t-med) var(--ease-out) both}
  .cierre .kick{margin:0}
  .obj{border:0;padding:0;margin:0;display:flex;flex-wrap:wrap;gap:8px}
  .obj legend{font-weight:600;font-size:var(--fs-sm);margin-bottom:8px;padding:0}
  .obj label{display:inline-flex;align-items:center;gap:8px;min-height:44px;padding:0 14px;border:1px solid var(--line);border-radius:var(--r-m);background:var(--card);cursor:pointer;font-size:var(--fs-sm);font-weight:600}
  .obj label:has(input:checked){border-color:var(--sel);background:var(--sel-bg)}
  .obj label:has(input:focus-visible){outline:3px solid var(--focus);outline-offset:2px}
  .campos{display:grid;gap:4px}
  .campos label,.f2 label,.horas label{font-size:var(--fs-sm);font-weight:600;margin-top:6px}
  .mas{all:unset;box-sizing:border-box;display:inline-flex;align-items:center;gap:6px;min-height:44px;margin-top:8px;color:var(--link);font-weight:700;font-size:var(--fs-sm);cursor:pointer}
  .mas:focus-visible{outline:3px solid var(--focus);outline-offset:2px;border-radius:4px}
  .mas svg{width:16px;height:16px;fill:none;stroke:currentColor;stroke-width:2;transition:transform var(--t-fast)}
  .mas[aria-expanded=true] svg{transform:rotate(180deg)}
  .f2{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.4fr);gap:12px}
  .f2>div{display:grid;gap:4px}
  .horas{display:grid;gap:4px}
  .step{display:flex;gap:8px;align-items:center}
  .step button{width:44px;padding:0;font-size:1.2rem;flex:none}
  .step input{width:7em;text-align:center;font-variant-numeric:tabular-nums}
  .tipo ul{list-style:none;margin:0 0 8px;padding:0}
  .tipo li{display:grid;grid-template-columns:6.5em minmax(0,1fr) auto;gap:10px;padding:6px 0;border-top:1px solid var(--rule);font-size:var(--fs-sm)}
  @keyframes abre{from{opacity:0;transform:translateY(-4px)}to{opacity:1;transform:none}}
  @media (max-width:900px){.grid{grid-template-columns:1fr}}
  @media (min-width:640px) and (max-width:900px){.der{grid-template-columns:repeat(2,minmax(0,1fr))}}
  @media (max-width:560px){.seg{display:grid;grid-template-columns:repeat(3,minmax(0,1fr))}.seg button{padding:6px 4px;display:grid;line-height:1.2}.hh{font-size:var(--fs-xs)}.hh-s{display:none}.metodo .sep{display:none}.f2{grid-template-columns:1fr}.tipo li{grid-template-columns:1fr auto}.tipo li b{grid-column:1/-1}.pie :global(.btn){width:100%}}
  @media (prefers-reduced-motion:reduce){.cierre,.extra{animation:none}}
  @media (forced-colors:active){.seg button[aria-pressed=true]{outline:2px solid Highlight}.cur .pt,.ok .pt{background:Highlight;forced-color-adjust:none}}
</style>
