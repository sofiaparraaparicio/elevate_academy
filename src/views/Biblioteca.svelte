<!-- Biblioteca (#biblioteca). Cabecera compacta con buscador y filtro por estante dentro de la banda, estantes con las
     fichas de cada recurso (título, sitio y para qué sirve; enlaces externos en otra pestaña) y estado vacío diseñado.
     Los recursos de cada curso están en su propia página. Datos: src/data/biblioteca.js. -->
<script module>
  let B = null;
  export async function load() {B = B || (await import('../data/biblioteca.js')).default}
</script>

<script>
  import {say} from '../lib/store.svelte.js';
  import {norm, plano, resalta} from '../components/referencia/util.js';
  import Cabecera from '../components/referencia/Cabecera.svelte';
  import Empty from '../components/ui/Empty.svelte';
  import Button from '../components/ui/Button.svelte';
  import Chip from '../components/ui/Chip.svelte';
  let {ruta} = $props();

  const host = u => {try {return new URL(u).hostname.replace(/^www\./, '')} catch (e) {return ''}};
  const E = B.map(([h, l], i) => ({i, h, id: 'b-' + i, xs: l.map(([t, u, d], j) => ({id: i + '-' + j, t, u, d, host: host(u), s: norm(t + ' ' + plano(d) + ' ' + host(u))}))}));
  const total = E.reduce((a, e) => a + e.xs.length, 0);

  let q = $state(''), est = $state(-1), campo = $state();
  const k = $derived(norm(q.trim()));
  const vis = $derived(E.filter(e => est < 0 || e.i === est).map(e => ({...e, xs: k ? e.xs.filter(x => x.s.includes(k)) : e.xs})).filter(e => e.xs.length));
  const n = $derived(vis.reduce((a, e) => a + e.xs.length, 0));
  let t0 = 0;
  $effect(() => {const m = n, kk = k, ee = est; clearTimeout(t0); if (!kk && ee < 0) return; t0 = setTimeout(() => say(m ? `${m} ${m === 1 ? 'recurso' : 'recursos'}.` : 'Ningún recurso coincide.'), 450); return () => clearTimeout(t0)});
  const borrar = () => {q = ''; est = -1; campo?.focus(); say(`Se ven los ${total} recursos.`)};
</script>

<Cabecera titulo="Biblioteca" lead="Libros de consulta gratuitos, fuentes para estar al día, herramientas de trabajo y recursos en español. Los recursos de cada curso están en su propia página.">
  {#snippet kicker()}Para seguir aprendiendo{/snippet}
  <form class="busca" role="search" onsubmit={e => e.preventDefault()}>
    <label for="bq">Buscar en la biblioteca</label>
    <div class="campo">
      <svg viewBox="0 0 20 20" aria-hidden="true"><circle cx="8.5" cy="8.5" r="5.5" /><path d="M13 13l4.5 4.5" /></svg>
      <input id="bq" type="search" bind:value={q} bind:this={campo} placeholder="Por ejemplo: PyTorch, boletín, español" autocomplete="off" spellcheck="false" />
      {#if q}<button type="button" class="x" onclick={() => {q = ''; campo?.focus()}} aria-label="Borrar la búsqueda">×</button>{/if}
    </div>
  </form>
</Cabecera>

<section class="band cuerpo" aria-label="Estantes">
  <div class="wrap">
    <div class="filtros" role="group" aria-label="Estantes">
      <Chip pressed={est < 0} onclick={() => (est = -1)}>Todo · {total}</Chip>
      {#each E as e}<Chip pressed={est === e.i} onclick={() => (est = est === e.i ? -1 : e.i)}>{e.h} · {e.xs.length}</Chip>{/each}
    </div>
    {#if !vis.length}
      <Empty titulo={k ? `Nada en la biblioteca coincide con «${q.trim()}»` : 'Este estante está vacío'}>
        Prueba con otra palabra o busca en todos los estantes. Las definiciones de los términos están en el <a href="#glosario">glosario</a>.
        {#snippet action()}<Button variant="secondary" onclick={borrar}>Ver toda la biblioteca</Button>{/snippet}
      </Empty>
    {/if}
    {#each vis as e (e.i)}
      <section class="est" aria-labelledby={e.id}>
        <h2 id={e.id}>{e.h} <span class="c">{e.xs.length}</span></h2>
        <ul>
          {#each e.xs as x (x.id)}
            <li>
              <a href={x.u} target="_blank" rel="noopener"><span class="t">{@html resalta(x.t, k)}</span><span class="sr"> (se abre en otra pestaña)</span><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M6 3h7v7M13 3 4 12" /></svg></a>
              {#if x.host}<span class="h">{x.host}</span>{/if}
              <p>{@html x.d}</p>
            </li>
          {/each}
        </ul>
      </section>
    {/each}
  </div>
</section>

<style>
  .busca{max-width:560px}
  label{display:block;font-weight:700;font-size:var(--fs-sm);color:#fff;margin-bottom:8px}
  .campo{position:relative}
  .campo svg{position:absolute;left:14px;top:50%;width:20px;height:20px;transform:translateY(-50%);fill:none;stroke:#5b6b82;stroke-width:2;stroke-linecap:round;pointer-events:none}
  input{min-height:52px;padding-left:44px;padding-right:48px;font-size:var(--fs-lg);background:#fff;color:#0B1320;border:2px solid transparent;box-shadow:var(--elev-2)}
  input::placeholder{color:#5b6b82}
  input:hover{border-color:#7fd8ff}
  input:focus-visible{outline:3px solid #00D9FF;outline-offset:2px}
  input::-webkit-search-cancel-button{display:none}
  .x{position:absolute;right:4px;top:50%;transform:translateY(-50%);min-height:44px;width:44px;padding:0;border:0;background:none;color:#334155;font-size:1.5rem;line-height:1}
  .cuerpo{padding-top:var(--sp-6)}
  .filtros{display:flex;flex-wrap:wrap;gap:8px;margin-bottom:var(--sp-6)}
  .est{margin-bottom:var(--sp-7)}
  h2{font-size:var(--fs-2xl);display:flex;align-items:baseline;gap:10px;padding-bottom:var(--sp-3);border-bottom:2px solid var(--ink);margin-bottom:var(--sp-4)}
  .c{font:500 var(--fs-sm) var(--font-mono);color:var(--muted)}
  ul{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,300px),1fr));gap:var(--sp-4)}
  li{display:grid;align-content:start;gap:4px;padding:var(--sp-4) var(--sp-5);background:var(--card);border:1px solid var(--rule);border-radius:var(--r-l);box-shadow:var(--elev-1);transition:border-color var(--t-fast),box-shadow var(--t-med)}
  li:hover{border-color:var(--rule-strong);box-shadow:var(--elev-2)}
  li a{display:inline-flex;align-items:flex-start;gap:6px;font:700 var(--fs-md)/1.35 var(--font-disp);color:var(--ink);text-decoration:none;min-height:24px}
  li a:hover .t{color:var(--link);text-decoration:underline;text-underline-offset:3px}
  li a svg{flex:none;width:14px;height:14px;margin-top:4px;fill:none;stroke:var(--muted);stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}
  .h{font:500 var(--fs-xs) var(--font-mono);color:var(--muted)}
  li p{font-size:var(--fs-sm);color:var(--ink-2);margin-top:4px}
  :global(.cuerpo mark){background:color-mix(in srgb,var(--cyan) 35%,transparent);color:inherit;border-radius:2px;padding:0 1px}
  @media (forced-colors:active){input{border:2px solid CanvasText}li{border:1px solid CanvasText}}
  @media (max-width:640px){.filtros{flex-wrap:nowrap;overflow-x:auto;scrollbar-width:none;margin-inline:calc(-1 * var(--gut));padding-inline:var(--gut);padding-block:2px}.filtros>:global(*){flex:none}}
</style>
