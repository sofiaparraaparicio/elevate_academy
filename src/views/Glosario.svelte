<!-- Glosario (#glosario). Cabecera compacta con el buscador dentro de la banda (con o sin tildes; resalta lo encontrado),
     índice A–Z fijo bajo la cabecera global, términos agrupados por letra («.gitignore» y similares van en «#»), cada uno con
     el curso donde se estudia, y un estado vacío diseñado cuando la búsqueda no encuentra nada. Datos: src/data/glosario.js. -->
<script module>
  let G = null;
  export async function load() {G = G || (await import('../data/glosario.js')).default}
</script>

<script>
  import {say} from '../lib/store.svelte.js';
  import {norm, letra, plano, resalta} from '../components/referencia/util.js';
  import Cabecera from '../components/referencia/Cabecera.svelte';
  import Empty from '../components/ui/Empty.svelte';
  import Button from '../components/ui/Button.svelte';
  let {ruta} = $props();

  const T = G.map(([t, d, c], i) => ({id: i, t, d, c, l: letra(t), s: norm(t + ' ' + plano(d)), st: norm(t).replace(/^[^a-z0-9ñ]+/, '')}))
    .sort((a, b) => (a.l === '#') - (b.l === '#') || a.st.localeCompare(b.st, 'es', {sensitivity: 'base'}));
  const LETRAS = [...new Set(T.map(x => x.l))];

  let q = $state(''), campo = $state();
  const k = $derived(norm(q.trim()));
  /* busca en el término y en el texto de la definición */
  const vis = $derived(k ? T.filter(x => x.s.includes(k)) : T);
  const grupos = $derived(LETRAS.map(l => ({l, xs: vis.filter(x => x.l === l)})).filter(g => g.xs.length));
  const conLetra = $derived(new Set(grupos.map(g => g.l)));

  let t0 = 0;
  $effect(() => {const n = vis.length, kk = k; clearTimeout(t0); if (!kk) return; t0 = setTimeout(() => say(n ? `${n} ${n === 1 ? 'término encontrado' : 'términos encontrados'}.` : 'Ningún término coincide con la búsqueda.'), 450); return () => clearTimeout(t0)});
  const ir = (e, l) => {e.preventDefault(); const s = document.getElementById('g-' + (l === '#' ? 'otros' : l)); if (!s) return; s.scrollIntoView({block: 'start'}); const h = s.querySelector('h2'); h?.setAttribute('tabindex', '-1'); h?.focus({preventScroll: true})};
  const borrar = () => {q = ''; campo?.focus(); say('Búsqueda borrada. Se ven los ' + T.length + ' términos.')};
</script>

<Cabecera titulo="Glosario" lead={`${T.length} términos esenciales del itinerario, cada uno con el curso donde se estudia.`}>
  {#snippet kicker()}Consulta rápida{/snippet}
  <form class="busca" role="search" onsubmit={e => e.preventDefault()}>
    <label for="gq">Buscar en el glosario <span class="hint">con o sin tildes</span></label>
    <div class="campo">
      <svg viewBox="0 0 20 20" aria-hidden="true"><circle cx="8.5" cy="8.5" r="5.5" /><path d="M13 13l4.5 4.5" /></svg>
      <input id="gq" type="search" bind:value={q} bind:this={campo} placeholder="Por ejemplo: embedding, sobreajuste, RAG" autocomplete="off" spellcheck="false" aria-describedby="gq-n" />
      {#if q}<button type="button" class="x" onclick={borrar} aria-label="Borrar la búsqueda">×</button>{/if}
    </div>
    <p id="gq-n" class="n">{k ? `${vis.length} de ${T.length} términos` : `${T.length} términos`}</p>
  </form>
</Cabecera>

<nav class="letras" aria-label="Letras del glosario">
  <div class="wrap fila">
    {#each LETRAS as l}
      {#if conLetra.has(l)}<a href="#glosario" onclick={e => ir(e, l)} aria-label={l === '#' ? 'Símbolos y números' : 'Letra ' + l}>{l}</a>
      {:else}<span aria-hidden="true">{l}</span>{/if}
    {/each}
  </div>
</nav>

<section class="band cuerpo" aria-label="Términos">
  <div class="wrap">
    {#if !grupos.length}
      <Empty titulo={`Ningún término coincide con «${q.trim()}»`}>
        Prueba con una palabra más corta, en inglés (muchos términos se usan así) o con su sigla. Si es una herramienta o un libro, quizá esté en la <a href="#biblioteca">biblioteca</a>.
        {#snippet action()}<Button variant="secondary" onclick={borrar}>Borrar la búsqueda</Button>{/snippet}
      </Empty>
    {/if}
    {#each grupos as gr (gr.l)}
      <section class="gr" id="g-{gr.l === '#' ? 'otros' : gr.l}" aria-labelledby="gh-{gr.l === '#' ? 'otros' : gr.l}">
        <h2 id="gh-{gr.l === '#' ? 'otros' : gr.l}"><span aria-hidden="true">{gr.l}</span><span class="sr">{gr.l === '#' ? 'Símbolos y números' : 'Letra ' + gr.l}</span></h2>
        <dl>
          {#each gr.xs as x (x.id)}
            <div class="it">
              <dt>{@html resalta(x.t, k)}</dt>
              <dd><span class="def">{@html x.d}</span> <a class="cu" href="#modulo-{x.c + 1}">Curso {x.c + 1}</a></dd>
            </div>
          {/each}
        </dl>
      </section>
    {/each}
  </div>
</section>

<style>
  .busca{max-width:640px}
  label{display:flex;flex-wrap:wrap;align-items:baseline;gap:4px 10px;font-weight:700;font-size:var(--fs-sm);color:#fff;margin-bottom:8px}
  .hint{font-weight:500;color:#b4c1d4;font-size:var(--fs-xs)}
  .campo{position:relative}
  .campo svg{position:absolute;left:14px;top:50%;width:20px;height:20px;transform:translateY(-50%);fill:none;stroke:#5b6b82;stroke-width:2;stroke-linecap:round;pointer-events:none}
  input{min-height:52px;padding-left:44px;padding-right:48px;font-size:var(--fs-lg);border-radius:var(--r-m);background:#fff;color:#0B1320;border:2px solid transparent;box-shadow:var(--elev-2)}
  input::placeholder{color:#5b6b82}
  input:hover{border-color:#7fd8ff}
  input:focus-visible{outline:3px solid #00D9FF;outline-offset:2px}
  input::-webkit-search-cancel-button{display:none}
  .x{position:absolute;right:4px;top:50%;transform:translateY(-50%);min-height:44px;width:44px;padding:0;border:0;background:none;color:#334155;font-size:1.5rem;line-height:1}
  .n{margin-top:8px;font:500 var(--fs-xs) var(--font-mono);color:#b4c1d4}

  .letras{position:sticky;top:var(--nav-h);z-index:20;background:color-mix(in srgb,var(--bg) 92%,transparent);backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);border-bottom:1px solid var(--rule);padding:6px max(var(--gut),env(safe-area-inset-left,0px))}
  .fila{display:flex;gap:2px;overflow-x:auto;scrollbar-width:none}
  .fila a,.fila span{flex:none;display:grid;place-items:center;min-width:32px;min-height:40px;border-radius:var(--r-s);font:600 var(--fs-sm) var(--font-mono);text-decoration:none}
  .fila a{color:var(--ink)}
  .fila a:hover{background:var(--tint);color:var(--link-strong)}
  .fila span{color:var(--rule-strong)}

  .cuerpo{padding-top:var(--sp-6)}
  .gr{scroll-margin-top:calc(var(--nav-h) + 60px);margin-bottom:var(--sp-6)}
  .gr h2{font:700 var(--fs-2xl)/1 var(--font-disp);color:var(--link-strong);padding-bottom:var(--sp-2);border-bottom:2px solid var(--ink);margin-bottom:var(--sp-2)}
  dl{margin:0;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:0 var(--sp-7)}
  .it{padding:var(--sp-3) 0;border-bottom:1px solid var(--rule);break-inside:avoid}
  dt{font:700 var(--fs-md)/1.35 var(--font-disp);color:var(--ink);overflow-wrap:anywhere}
  dd{margin:4px 0 0;font-size:var(--fs-sm);color:var(--ink-2)}
  .cu{display:inline-flex;align-items:center;min-height:28px;margin-left:2px;font-size:var(--fs-xs);font-weight:700;white-space:nowrap}
  :global(.cuerpo mark){background:color-mix(in srgb,var(--cyan) 35%,transparent);color:inherit;border-radius:2px;padding:0 1px}
  @media (max-width:800px){dl{grid-template-columns:minmax(0,1fr)}}
  @media (forced-colors:active){input{border:2px solid CanvasText}:global(.cuerpo mark){background:Highlight;color:HighlightText;forced-color-adjust:none}}
</style>
