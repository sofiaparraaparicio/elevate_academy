<!-- Pestaña Recursos: recursos externos agrupados por módulo y plegados (filtro Todo · Pendiente · De mi ruta), descargas,
     «Para recordar», ejercicios, preparación de entrevistas filtrable y glosario del curso con buscador.
     Todo lo largo va plegado para que en móvil no ocupe pantallas y pantallas. Props: mi, anchor (i-<recurso>, s-entre, t-res). -->
<script>
  import {tick, untrack} from 'svelte';
  import {datos, cu, apuntes, cargarApuntes, pe, say} from '../../lib/store.svelte.js';
  import {strip, list, norm} from '../../lib/util.js';
  import {exNorm, ivNorm, IVT, notesMd, notebook, makeZip} from '../../lib/descargas.js';
  import Button from '../ui/Button.svelte';
  import Skeleton from '../ui/Skeleton.svelte';
  import RecursoItem from './RecursoItem.svelte';
  let {mi, anchor = ''} = $props();
  const m = $derived(datos.M[mi]);
  const st = $derived(cu.structOf(mi));
  $effect(() => {cargarApuntes(m.id)});
  const ap = $derived(apuntes(m.id));
  const AV = datos.AVISOS || {};

  /* grupos: un módulo por grupo y, al final, el proyecto */
  const grupos = $derived([...st.mods.filter(md => md.recursos.length).map((md, j) => ({id: md.id, t: strip(md.t), k: `Módulo ${st.mods.indexOf(md) + 1}`, its: md.recursos})),
    ...(st.proyecto.length ? [{id: 'proyecto', t: 'Proyecto del curso', k: 'Evaluación final', its: st.proyecto}] : [])]);
  let filtro = $state('all');
  const pasa = it => filtro === 'all' || (filtro === 'pend' ? !cu.isDone(it.id) : cu.RS().has(it.id));
  const primeroPend = () => {const gg = grupos.find(x => x.its.some(it => cu.RS().has(it.id) && !cu.isDone(it.id))); return gg ? gg.id : grupos[0]?.id};
  const grupoDe = id => grupos.find(x => x.its.some(it => 'i-' + it.id === id))?.id;
  let abiertos = $state(untrack(() => new Set([grupoDe(anchor) || primeroPend()].filter(Boolean))));
  let sec = $state(untrack(() => ({res: anchor === 't-res', ej: false, iv: anchor === 's-entre', gl: false})));
  const togG = (id, e) => {const n = new Set(abiertos); e.currentTarget.open ? n.add(id) : n.delete(id); abiertos = n};

  /* apuntes: resumen, errores, ejercicios sueltos, entrevistas y glosario */
  const T = $derived(cu.temasOf(m.id));
  const ex = $derived(ap ? list(ap.ejercicios).map(exNorm).filter(e => e && (e.t == null || !T[e.t])) : []);
  const iv = $derived(ap ? list(ap.entrevista).map(ivNorm).filter(Boolean) : []);
  const tipos = $derived([...new Set(iv.map(x => x.tipo).filter(t => IVT[t]))]);
  let ivf = $state('');
  const gl = $derived(ap ? list(ap.glosario).slice().sort((p, q) => String(p[0]).localeCompare(String(q[0]), 'es', {sensitivity: 'base'})) : []);
  let busca = $state('');
  const glF = $derived(busca.trim() ? gl.filter(([t, d]) => norm(strip(t + ' ' + d)).includes(norm(busca.trim()))) : gl);

  /* índice de la pestaña: abre y lleva a cada sección */
  const ir = async (id, k) => {if (k) sec[k] = true; await tick(); const el = document.getElementById(id); if (el) {el.scrollIntoView({block: 'start'}); (el.querySelector('summary') || el).focus()}};
  /* anclas (#modulo-N/s-entre, t-res, i-<recurso>): abren su sección, también si ya estabas en esta pestaña.
     El ancla puede estar en una parte que llega con los apuntes: se lleva a la vista cuando aparece. */
  let pendiente = '';
  const llevar = async a => {await tick(); const el = a && document.getElementById(a); if (!el) return false; const r = el.getBoundingClientRect(); if (r.top < 0 || r.top > innerHeight * .6) el.scrollIntoView({block: 'start'}); return true};
  $effect(() => {
    const a = anchor;
    untrack(() => {
      if (!a) return;
      if (a === 't-res') sec.res = true; else if (a === 's-entre') sec.iv = true;
      else {const gid = grupoDe(a); if (gid && !abiertos.has(gid)) abiertos = new Set([...abiertos, gid])}
      llevar(a).then(ok => {pendiente = ok ? '' : a});
    });
  });
  $effect(() => {if (ap && pendiente) {const a = pendiente; pendiente = ''; untrack(() => llevar(a))}});
  let dlMsg = $state('');
  const bajar = async tipo => {
    const a = apuntes(m.id); if (!a) return;
    const r = tipo === 'md' ? await pe.saveFile(`elevate-curso-${mi + 1}-apuntes.md`, notesMd(mi, m, a, datos.LABINFO), 'text/markdown;charset=utf-8')
      : await pe.saveFile(`elevate-curso-${mi + 1}-cuaderno.zip`, makeZip([{name: `elevate-curso-${mi + 1}.ipynb`, text: notebook(mi, m, a)}]), 'application/zip');
    dlMsg = r.msg; say(r.msg);
  };
</script>

<div class="rec">
  <nav class="indice" aria-label="Secciones de Recursos">
    <a href="#rec-ext" onclick={e => {e.preventDefault(); ir('rec-ext')}}>Recursos externos</a>
    <a href="#rec-dl" onclick={e => {e.preventDefault(); ir('rec-dl')}}>Descargas</a>
    {#if !ap || list(ap.resumen).length}<a href="#t-res" onclick={e => {e.preventDefault(); ir('t-res', 'res')}}>Para recordar</a>{/if}
    {#if !ap || ex.length}<a href="#rec-ej" onclick={e => {e.preventDefault(); ir('rec-ej', 'ej')}}>Ejercicios</a>{/if}
    <a href="#s-entre" onclick={e => {e.preventDefault(); ir('s-entre', 'iv')}}>Entrevistas</a>
    {#if !ap || gl.length}<a href="#rec-gl" onclick={e => {e.preventDefault(); ir('rec-gl', 'gl')}}>Glosario</a>{/if}
  </nav>

  <section id="rec-ext" aria-labelledby="recT">
    <div class="sec-h"><h2 id="recT" tabindex="-1">Recursos externos</h2>
      <div class="seg" role="radiogroup" aria-label="Filtrar recursos">
        {#each [['all', 'Todo'], ['pend', 'Pendiente'], ['core', 'De mi ruta']] as [v, t]}
          <label><input type="radio" name="f-{m.id}" value={v} bind:group={filtro} /><span>{t}</span></label>
        {/each}
      </div>
    </div>
    <p class="intro2">Cursos, vídeos y lecturas externas. Márcalos al terminar; en los largos puedes marcar parte a parte. Si algo ya lo dominas, pulsa «Ya lo domino»: cuenta para tu progreso, pero no como horas cursadas.</p>
    {#if m.items.some(it => it.pago) && AV.coursera}
      <details class="pago"><summary>Qué significa «De pago»</summary><p>{AV.coursera}</p>{#if AV.horas}<p>{AV.horas}</p>{/if}</details>
    {/if}
    <div class="grupos">
      {#each grupos as gr (gr.id)}
        {@const vis = gr.its.filter(pasa)}
        {@const hechos = gr.its.filter(it => cu.isDone(it.id)).length}
        <details class="gr" open={abiertos.has(gr.id)} ontoggle={e => togG(gr.id, e)}>
          <summary><span class="k">{gr.k}</span><span class="t">{gr.t}</span><span class="n">{hechos} de {gr.its.length} {gr.its.length === 1 ? 'hecho' : 'hechos'}</span><span class="chev" aria-hidden="true"></span></summary>
          {#if vis.length}
            <ul class="its">{#each vis as it (it.id)}<RecursoItem {it} />{/each}</ul>
          {:else}
            <p class="fine vacio">{filtro === 'pend' ? 'Nada pendiente en este módulo.' : 'Ninguno de tu ruta en este módulo.'}</p>
          {/if}
        </details>
      {/each}
    </div>
  </section>

  <section id="rec-dl" class="dl" aria-labelledby="dlT">
    <h2 id="dlT" tabindex="-1">Descargas</h2>
    <p class="fine">Los apuntes del curso en Markdown y su código como cuaderno de Colab. El cuaderno viene en un .zip: descomprímelo y sube el .ipynb a Colab (Archivo &gt; Subir cuaderno).</p>
    <div class="acts">
      <Button variant="secondary" size="sm" onclick={() => bajar('md')} disabled={!ap}>Descargar apuntes (.md)</Button>
      <Button variant="secondary" size="sm" onclick={() => bajar('nb')} disabled={!ap}>Cuaderno para Colab (.zip)</Button>
    </div>
    <p class="fine" role="status">{dlMsg}</p>
  </section>

  {#if !ap}
    <Skeleton variant="block" height="220px" />
  {:else}
    <div class="pleg">
      {#if list(ap.resumen).length}
        <details id="t-res" bind:open={sec.res}>
          <summary><h2>Para recordar</h2><span class="n">{ap.resumen.length} ideas{list(ap.errores).length ? ` · ${ap.errores.length} errores frecuentes` : ''}</span><span class="chev" aria-hidden="true"></span></summary>
          <ul class="chk">{#each ap.resumen as x}<li>{@html x}</li>{/each}</ul>
          {#if list(ap.errores).length}<h3>Errores frecuentes</h3><ul class="err">{#each ap.errores as x}<li>{@html x}</li>{/each}</ul>{/if}
        </details>
      {/if}
      {#if ex.length}
        <details id="rec-ej" bind:open={sec.ej}>
          <summary><h2>Más ejercicios</h2><span class="n">{ex.length} con solución</span><span class="chev" aria-hidden="true"></span></summary>
          {#each ex as e, k}<div class="ex"><p><b>Ejercicio {k + 1}.</b> {@html e.q}</p><details class="sol"><summary>Ver la solución</summary><div>{@html e.s}</div></details></div>{/each}
        </details>
      {/if}
      <details id="s-entre" bind:open={sec.iv}>
        <summary><h2>Preparación de entrevistas</h2><span class="n">{iv.length} preguntas</span><span class="chev" aria-hidden="true"></span></summary>
        <p class="fine">Preguntas que te pueden hacer sobre este curso en una entrevista o una reunión de trabajo. Responde en voz alta antes de leer la respuesta modelo.</p>
        {#if tipos.length > 1}
          <div class="seg ivf" role="radiogroup" aria-label="Filtrar por tipo de pregunta">
            <label><input type="radio" name="ivf-{m.id}" value="" bind:group={ivf} /><span>Todas</span></label>
            {#each tipos as t}<label><input type="radio" name="ivf-{m.id}" value={t} bind:group={ivf} /><span>{IVT[t]}</span></label>{/each}
          </div>
        {/if}
        {#if iv.length}
          <div class="ivs">{#each iv.filter(x => !ivf || x.tipo === ivf) as e}<details class="iv"><summary>{#if IVT[e.tipo]}<span class="tg">{IVT[e.tipo]}</span>{/if}<span>{@html e.q}</span></summary><div>{@html e.a}</div></details>{/each}</div>
        {:else}<p class="muted">Pronto.</p>{/if}
      </details>
      {#if gl.length}
        <details id="rec-gl" bind:open={sec.gl}>
          <summary><h2>Glosario del curso</h2><span class="n">{gl.length} términos</span><span class="chev" aria-hidden="true"></span></summary>
          <label class="bus"><span class="sr">Buscar en el glosario del curso</span><input type="search" bind:value={busca} placeholder="Buscar un término" /></label>
          <p class="fine" aria-live="polite">{busca.trim() ? `${glF.length} ${glF.length === 1 ? 'término' : 'términos'}` : ''}</p>
          <dl class="gl">{#each glF as [t, d]}<div><dt>{@html t}</dt><dd>{@html d}</dd></div>{/each}</dl>
          <p class="fine"><a href="#glosario">Glosario completo del programa</a></p>
        </details>
      {/if}
    </div>
  {/if}
</div>

<style>
  .indice{display:flex;gap:6px;overflow-x:auto;scrollbar-width:none;margin-bottom:var(--sp-5);padding-bottom:2px}
  .indice a{flex:none;padding:6px 12px;border-radius:var(--r-pill);border:1px solid var(--rule-strong);font-size:var(--fs-xs);font-weight:700;color:var(--ink-2);text-decoration:none;min-height:36px;display:flex;align-items:center}
  .indice a:hover{border-color:var(--ink);color:var(--ink)}
  h2{font-size:var(--fs-2xl)}
  .sec-h{margin-bottom:0}
  .seg{display:inline-flex;flex-wrap:wrap;gap:4px;padding:3px;border-radius:var(--r-m);background:var(--surf);border:1px solid var(--rule)}
  .seg label{position:relative;cursor:pointer}
  .seg input{position:absolute;opacity:0;inset:0;width:100%;height:100%;margin:0;cursor:pointer}
  .seg span{display:flex;align-items:center;min-height:36px;padding:4px 12px;border-radius:7px;font-size:var(--fs-xs);font-weight:700;color:var(--ink-2)}
  .seg input:checked+span{background:var(--card);color:var(--ink);box-shadow:var(--elev-1)}
  .seg input:focus-visible+span{outline:3px solid var(--focus);outline-offset:1px}
  .pago{margin-top:var(--sp-3);font-size:var(--fs-sm);color:var(--ink-2)}
  .pago summary{cursor:pointer;color:var(--link);font-weight:600;min-height:40px;display:flex;align-items:center}
  .pago p{margin-top:4px;max-width:75ch}
  .grupos{margin-top:var(--sp-4);border:1px solid var(--rule);border-radius:var(--r-l);background:var(--card);box-shadow:var(--elev-1);overflow:hidden}
  .gr+.gr{border-top:1px solid var(--rule)}
  .gr>summary,.pleg>details>summary{position:relative;display:grid;grid-template-columns:minmax(0,1fr) auto 24px;align-items:center;gap:2px 12px;padding:14px 20px;cursor:pointer;list-style:none}
  .gr>summary::-webkit-details-marker,.pleg summary::-webkit-details-marker{display:none}
  .gr>summary:hover,.pleg>details>summary:hover{background:var(--surf)}
  .k{grid-column:1;font:700 var(--fs-xs)/1.3 var(--font-text);letter-spacing:.08em;text-transform:uppercase;color:var(--muted)}
  .gr .t{grid-column:1;font:700 var(--fs-md)/var(--lh-snug) var(--font-disp)}
  .n{grid-column:2;grid-row:1/span 2;font-size:var(--fs-xs);color:var(--muted);white-space:nowrap}
  @media (max-width:480px){.n{white-space:normal}}
  .chev{grid-column:3;grid-row:1/span 2;width:10px;height:10px;border-right:2px solid var(--muted);border-bottom:2px solid var(--muted);transform:rotate(45deg);transition:transform var(--t-fast)}
  details[open]>summary>.chev{transform:rotate(-135deg)}
  .its{list-style:none;margin:0;padding:0 20px 8px}
  .vacio{padding:0 20px 16px}
  .dl{margin-top:var(--sp-6);padding:var(--sp-4) var(--sp-5);border-radius:var(--r-l);background:var(--surf);border:1px solid var(--rule)}
  .dl h2{font-size:var(--fs-lg)}
  .dl .fine{margin-top:4px;max-width:75ch}
  .acts{display:flex;flex-wrap:wrap;gap:8px;margin-top:var(--sp-3)}
  .pleg{margin-top:var(--sp-6);border-top:1px solid var(--rule-strong)}
  .pleg>details{border-bottom:1px solid var(--rule-strong)}
  .pleg>details>summary{padding-inline:4px}
  .pleg>details>summary h2{grid-column:1;grid-row:1/span 2;font-size:var(--fs-xl)}
  .pleg>details>:not(summary){margin-inline:4px}
  .pleg>details[open]{padding-bottom:var(--sp-5)}
  .chk,.err{margin:var(--sp-2) 0 0;padding-left:1.2em;font-size:var(--fs-sm);color:var(--ink-2);max-width:78ch}
  .chk li,.err li{margin-top:6px}
  .pleg h3{font-size:var(--fs-md);margin-top:var(--sp-4)}
  .ex{padding:var(--sp-3) 0;border-top:1px solid var(--rule);font-size:var(--fs-sm);max-width:78ch}
  .sol summary,.iv summary{cursor:pointer;color:var(--link);font-weight:600;min-height:40px;display:flex;align-items:center;gap:8px}
  .sol div{padding:8px 12px;background:var(--surf);border-radius:var(--r-s)}
  .ivf{margin-top:var(--sp-3)}
  .ivs{margin-top:var(--sp-3)}
  .iv{border-top:1px solid var(--rule);font-size:var(--fs-sm)}
  .iv summary{color:var(--ink);font-weight:600;padding:8px 0}
  .iv>div{padding:0 0 12px;color:var(--ink-2);max-width:78ch}
  .tg{flex:none;font-size:11px;font-weight:700;padding:2px 8px;border-radius:var(--r-s);background:var(--tint);color:var(--link)}
  .bus{display:block;margin-top:var(--sp-3);max-width:360px}
  .gl{margin:var(--sp-2) 0 var(--sp-3);display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,320px),1fr));gap:0 var(--sp-6)}
  .gl div{padding:10px 0;border-top:1px solid var(--rule)}
  .gl dt{font-weight:700}
  .gl dd{margin:2px 0 0;font-size:var(--fs-sm);color:var(--ink-2)}
  @media (max-width:640px){.pleg>details>summary h2{font-size:var(--fs-lg)}.its{padding:0 12px 6px}.gr>summary{padding:12px 14px}.seg{width:100%}.seg label{flex:1}.seg span{justify-content:center}}
</style>
