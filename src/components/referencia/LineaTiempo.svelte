<!-- Línea temporal de la IA (Estado de la IA). Una sola fuente de datos (ERAS, MIL) y dos formas:
     · ancho ≥ 640 px: franja horizontal a escala real. Eras en dos grises alternos separados por un hueco y un borde
       (contraste entre eras contiguas en claro y en oscuro), inviernos rayados y solo la era actual en el acento.
       Un único eje: el de los hitos. Los años que no caben se leen en el tooltip de su punto.
       Puntos con zona activa amplia (puntero) y foco itinerante (Tab entra, flechas recorren, Intro lleva a su fila).
     · ancho < 640 px: franja vertical. La lista de hitos, agrupada por eras (corchete lateral), es el propio gráfico.
     En los dos casos la lista de hitos es la alternativa en texto, y las eras tienen su tabla en «Ver las eras en una tabla».
     Props: eras [[inicio, fin, nombre, peso (<0 = invierno)]], hitos [[año, texto]], hoy (año decimal). -->
<script>
  import DataTable from '../ui/DataTable.svelte';
  import {fmt} from '../../lib/util.js';
  let {eras, hitos, hoy = 2026.92} = $props();
  const uid = $props.id();

  let w = $state(0), act = $state(-1), foco = $state(0), flash = $state(-1), pts = $state();
  const Y0 = 1950, Y1 = $derived(Math.max(hoy, ...eras.map(e => +e[1])));
  const horizontal = $derived(w >= 640);
  const pad = 8;
  const X = $derived(y => pad + (y - Y0) / (Y1 - Y0) * (w - 2 * pad));
  const cur = $derived(eras.findIndex(e => hoy >= e[0] && hoy <= e[1] + .5 && e[3] >= 0));
  const eraDe = y => {const i = eras.findIndex((e, k) => y >= e[0] && (y < e[1] || k === eras.length - 1)); return i < 0 ? eras.length - 1 : i};

  /* rótulos de las eras: dentro si caben; si no, encima, en dos filas sin pisarse (los inviernos se leen en la leyenda) */
  const CH = 7.2;
  const rotulos = $derived.by(() => {
    if (!horizontal) return [];
    const filas = [-1e9, -1e9];
    return eras.map(([a, b, n, p], i) => {
      const xa = X(a), xb = X(b), wd = xb - xa, cx = xa + wd / 2, tw = n.length * CH + 14;
      if (p < 0) return null;
      if (tw < wd) return {i, x: cx, dentro: true, n};
      const ws = n.split(' '), lw = Math.max(...ws.map(s => s.length)) * CH + 12;
      if (ws.length > 1 && lw < wd && ws.length <= 3) return {i, x: cx, dentro: true, lineas: ws, n};
      const f = filas.findIndex(r => cx - tw / 2 > r + 6);
      const fila = f < 0 ? 1 : f; filas[fila] = cx + tw / 2;
      return {i, x: Math.min(Math.max(cx, tw / 2), w - tw / 2), xa: cx, dentro: false, fila, n};
    }).filter(Boolean);
  });
  const fuera = $derived(rotulos.some(r => !r.dentro));
  const TOP = $derived(fuera ? 40 : 6), BH = 46;
  const ejeY = $derived(TOP + BH + 22);

  /* puntos de los hitos: si dos quedan a menos de 12 px, el segundo baja a otra fila */
  const puntos = $derived.by(() => {
    if (!horizontal) return [];
    let last = -1e9, fila = 0;
    return hitos.map(([y, t], i) => {
      const x = X(y + .5);
      fila = x - last < 12 ? (fila + 1) % 3 : 0;
      last = x;
      return {i, x, y: ejeY + fila * 11, year: y, t};
    });
  });
  /* años rotulados en el eje: los que caben a 34 px o más del anterior y no pisan «Hoy» */
  const anios = $derived.by(() => {
    let last = -1e9; const out = [], xh = X(hoy);
    for (const p of puntos) if (p.x - last >= 34 && xh - p.x >= 30) {out.push(p); last = p.x}
    return out;
  });
  const H = $derived(ejeY + 2 * 11 + 30);

  const activo = $derived(act >= 0 ? puntos[act] : null);
  const tipX = $derived(activo ? Math.min(Math.max(activo.x, 140), w - 140) : 0);

  const mover = e => {
    if (!pts) return;
    const r = pts.getBoundingClientRect(), x = e.clientX - r.left;
    let best = -1, bd = 1e9;
    for (const p of puntos) {const d = Math.abs(p.x - x); if (d < bd) {bd = d; best = p.i}}
    act = bd <= 16 ? best : -1;
  };
  const tecla = e => {
    const d = {ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1}[e.key];
    if (d || e.key === 'Home' || e.key === 'End') {
      e.preventDefault();
      foco = e.key === 'Home' ? 0 : e.key === 'End' ? hitos.length - 1 : (foco + d + hitos.length) % hitos.length;
      act = foco;
      pts?.querySelector(`[data-i="${foco}"]`)?.focus();
    } else if (e.key === 'Enter' || e.key === ' ') {e.preventDefault(); irFila(foco)}
  };
  const irFila = i => {
    const li = document.getElementById(`${uid}-h${i}`);
    if (!li) return;
    li.scrollIntoView({block: 'center', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth'});
    flash = i; setTimeout(() => {if (flash === i) flash = -1}, 1600);
  };

  const grupos = $derived(eras.map((e, i) => ({e, i, hs: hitos.map((h, k) => [h, k]).filter(([h]) => eraDe(h[0]) === i)})));
  const filasEras = $derived(eras.map(([a, b, n, p], i) => ({id: i, n: p < 0 ? 'Invierno de la IA' : n, a, b: i === eras.length - 1 ? 'hoy' : b, d: fmt(Math.round((Math.min(b, hoy) - a)), 0) + ' años'})));
  const hl = i => act === i || flash === i;
</script>

<div class="tl" bind:clientWidth={w}>
  {#if horizontal && w}
    <div class="fig" style="height:{H}px">
      <svg width={w} height={H} aria-hidden="true">
        <defs>
          <pattern id="{uid}-rayas" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="7" height="7" class="inv-f" /><line x1="0" y1="0" x2="0" y2="7" class="inv-l" stroke-width="2" /></pattern>
        </defs>
        {#each eras as [a, b, n, p], i}
          {@const xa = X(a) + 1.5}
          {@const wd = Math.max(1, X(b) - X(a) - 3)}
          <rect x={xa} y={TOP} width={wd} height={BH} rx="4" class={p < 0 ? 'inv' : i === cur ? 'era act' : i % 2 ? 'era b' : 'era a'} fill={p < 0 ? `url(#${uid}-rayas)` : undefined}><title>{p < 0 ? 'Invierno de la IA' : n}: {a}–{i === eras.length - 1 ? 'hoy' : b}</title></rect>
        {/each}
        {#each rotulos as r}
          {#if r.dentro}
            {#if r.lineas}
              {#each r.lineas as l, k}<text x={r.x} y={TOP + BH / 2 + 4.5 + (k - (r.lineas.length - 1) / 2) * 14} text-anchor="middle" class="et" class:on={r.i === cur}>{l}</text>{/each}
            {:else}<text x={r.x} y={TOP + BH / 2 + 4.5} text-anchor="middle" class="et" class:on={r.i === cur}>{r.n}</text>{/if}
          {:else}
            <line x1={r.xa} x2={r.xa} y1={r.fila ? 22 : 8} y2={TOP - 2} class="lead" />
            <text x={r.x} y={r.fila ? 32 : 12} text-anchor="middle" class="et fx">{r.n}</text>
          {/if}
        {/each}
        <line x1={pad} x2={w - pad} y1={ejeY} y2={ejeY} class="eje" />
        <line x1={X(hoy)} x2={X(hoy)} y1={TOP - 4} y2={ejeY + 30} class="hoy" />
        <text x={X(hoy) - 4} y={H - 4} text-anchor="end" class="hoy-t">Hoy</text>
        {#each anios as p}<text x={p.x} y={H - 4} text-anchor="middle" class="yr">{p.year}</text>{/each}
      </svg>
      <!-- capa de puntos: enfocables (foco itinerante) y con zona activa de 32 px -->
      <div class="pts" bind:this={pts} role="group" aria-label="Hitos de la IA de 1950 a hoy. Flechas para recorrerlos; Intro lleva a su fila de la lista." onpointermove={mover} onpointerleave={() => (act = -1)}>
        {#each puntos as p}
          <button type="button" class="pt" class:on={hl(p.i)} data-i={p.i} style="left:{p.x}px;top:{p.y}px" tabindex={p.i === foco ? 0 : -1}
            aria-label="{p.year}: {p.t}" onfocus={() => {foco = p.i; act = p.i}} onblur={() => (act = -1)} onkeydown={tecla} onclick={() => irFila(p.i)}></button>
        {/each}
      </div>
      {#if activo}
        <div class="tip" style="left:{tipX}px;top:{activo.y + 16}px" aria-hidden="true"><b>{activo.year}</b> {activo.t}</div>
      {/if}
    </div>
    <p class="ley" aria-hidden="true"><span><i class="k inv-k"></i>Invierno: recortes y desencanto</span><span><i class="k act-k"></i>Era actual</span><span><i class="k pt-k"></i>Hito (pasa el puntero o usa las flechas)</span></p>
  {/if}

  <ol class="lista" class:vert={!horizontal} aria-label="Hitos por eras">
    {#each grupos as {e: [a, b, n, p], i, hs}}
      <li class="grupo" class:inv={p < 0} class:act={i === cur}>
        <p class="g-t"><b>{p < 0 ? 'Invierno de la IA' : n}</b> <span class="g-y">{a}–{i === eras.length - 1 ? 'hoy' : b}</span></p>
        {#if hs.length}
          <ol class="hs">
            {#each hs as [[y, t], k]}
              <li id="{uid}-h{k}" class:on={hl(k)}><span class="y">{y}</span><span class="d" aria-hidden="true"></span><span class="tx">{t}</span></li>
            {/each}
          </ol>
        {:else if p < 0}<p class="g-n">Menos financiación y menos interés tras promesas incumplidas.</p>{/if}
      </li>
    {/each}
  </ol>

  <details class="alt">
    <summary>Ver las eras en una tabla</summary>
    <DataTable caption="Eras de la IA, de 1950 a hoy" captionHidden columns={[{key: 'n', label: 'Era'}, {key: 'a', label: 'Desde', num: true}, {key: 'b', label: 'Hasta', num: true}, {key: 'd', label: 'Duración', num: true}]} rows={filasEras} />
  </details>
</div>

<style>
  .tl{--era-a:color-mix(in srgb,var(--ink) 6%,var(--bg));--era-b:color-mix(in srgb,var(--ink) 13%,var(--bg))}
  .fig{position:relative;margin-top:var(--sp-4)}
  svg{position:absolute;inset:0;overflow:visible}
  .era{stroke:var(--line);stroke-width:1}
  .era.a{fill:var(--era-a)}.era.b{fill:var(--era-b)}
  .era.act{fill:var(--accent-fill);stroke:var(--accent-fill)}
  .inv{stroke:var(--line);stroke-width:1}
  .inv-f{fill:var(--bg)}.inv-l{stroke:var(--line)}
  .et{font:600 13px var(--font-text);fill:var(--ink)}
  .et.on{fill:var(--on-accent)}
  .et.fx{font-size:12px;fill:var(--ink-2)}
  .lead{stroke:var(--line);stroke-width:1}
  .eje{stroke:var(--line);stroke-width:1.5}
  .hoy{stroke:var(--ink);stroke-width:1.5;stroke-dasharray:3 3}
  .hoy-t{font:700 12px var(--font-text);fill:var(--ink)}
  .yr{font:500 12px var(--font-mono);fill:var(--ink-2)}
  .pts{position:absolute;inset:0}
  .pt{position:absolute;width:32px;height:32px;min-height:0;margin:-16px 0 0 -16px;padding:0;border:0;background:none;border-radius:50%;cursor:pointer}
  .pt::after{content:"";position:absolute;left:50%;top:50%;width:9px;height:9px;margin:-4.5px 0 0 -4.5px;border-radius:50%;background:var(--ink);box-shadow:0 0 0 2px var(--bg);transition:transform var(--t-fast)}
  .pt.on::after{transform:scale(1.5);background:var(--accent-fill)}
  .pt:focus-visible{outline:3px solid var(--focus);outline-offset:-6px}
  .tip{position:absolute;z-index:3;transform:translateX(-50%);width:max-content;max-width:min(280px,90%);padding:8px 12px;border-radius:var(--r-m);background:var(--band);color:#fff;font:500 var(--fs-xs)/1.45 var(--font-text);box-shadow:var(--elev-2);pointer-events:none}
  .tip b{font-family:var(--font-mono);color:#7fd8ff;margin-right:4px}
  :global(:root[data-theme=dark]) .tip,:global(.tema-oscuro) .tip{background:var(--card-2);border:1px solid var(--rule-strong)}
  @media (prefers-color-scheme:dark){:global(:root:not([data-theme=light])) .tip{background:var(--card-2);border:1px solid var(--rule-strong)}}
  .ley{display:flex;flex-wrap:wrap;gap:6px 20px;margin-top:var(--sp-3);font-size:var(--fs-xs);color:var(--muted)}
  .ley span{display:inline-flex;align-items:center;gap:8px}
  .k{display:inline-block;width:18px;height:12px;border-radius:3px;border:1px solid var(--line)}
  .inv-k{background:repeating-linear-gradient(45deg,var(--line) 0 2px,var(--bg) 2px 5px)}
  .act-k{background:var(--accent-fill);border-color:var(--accent-fill)}
  .pt-k{width:9px;height:9px;border-radius:50%;background:var(--ink);border:0}

  /* lista de hitos: alternativa en texto (horizontal) y gráfico (vertical) */
  .lista{list-style:none;margin:var(--sp-6) 0 0;padding:0;columns:2 340px;column-gap:var(--sp-7)}
  .lista.vert{columns:auto}
  .grupo{break-inside:avoid;margin:0 0 var(--sp-5)}
  .g-t{display:flex;flex-wrap:wrap;align-items:baseline;gap:4px 10px;font-size:var(--fs-sm);padding-bottom:6px;border-bottom:1px solid var(--rule);margin-bottom:6px}
  .g-t b{font-family:var(--font-disp);font-size:var(--fs-md)}
  .g-y{font:500 var(--fs-xs) var(--font-mono);color:var(--muted)}
  .grupo.act .g-t{border-bottom:2px solid var(--accent-fill)}
  .g-n{font-size:var(--fs-sm);color:var(--muted)}
  .hs{list-style:none;margin:0;padding:0;display:grid;gap:2px}
  .hs li{display:grid;grid-template-columns:3.2em 0 minmax(0,1fr);gap:0 10px;padding:6px 8px;margin-inline:-8px;border-radius:var(--r-s);font-size:var(--fs-sm);transition:background-color var(--t-med)}
  .hs li.on{background:var(--sel-bg);box-shadow:inset 3px 0 0 var(--sel)}
  .y{font:600 var(--fs-sm)/1.55 var(--font-mono);color:var(--ink);min-width:0;overflow-wrap:anywhere}
  .hs .tx{overflow-wrap:break-word;hyphens:auto}
  .tx{color:var(--ink-2)}

  /* vertical (< 640 px): raíl con puntos y corchete de cada era */
  .vert{columns:auto;margin-top:var(--sp-4)}
  .vert .grupo{position:relative;margin:0;padding:0 0 var(--sp-4) 14px;border-left:3px solid var(--rule-strong)}
  .vert .grupo.act{border-left-color:var(--accent-fill)}
  .vert .grupo.inv{border-left:3px dashed var(--line);padding-bottom:var(--sp-3)}
  .vert .g-t{border:0;margin:0;padding:var(--sp-2) 0 4px}
  .vert .grupo.inv .g-t b{font-weight:600;color:var(--ink-2)}
  .vert .hs li{grid-template-columns:3.2em 12px minmax(0,1fr);margin-inline:0;padding-inline:0 6px}
  .vert .d{position:relative;align-self:stretch}
  .vert .d::before{content:"";position:absolute;left:5px;top:0;bottom:-4px;width:2px;background:var(--rule-strong)}
  .vert .d::after{content:"";position:absolute;left:1px;top:.55em;width:10px;height:10px;border-radius:50%;background:var(--ink);box-shadow:0 0 0 2px var(--bg)}
  .vert .hs li:last-child .d::before{bottom:auto;height:1em}
  .vert .grupo.act li:last-child .d::after{background:var(--accent-fill);width:12px;height:12px;left:0}

  .alt{margin-top:var(--sp-3);font-size:var(--fs-sm)}
  .alt summary{cursor:pointer;color:var(--link);font-weight:600;padding:10px 0;min-height:44px;display:flex;align-items:center}
  @media (forced-colors:active){
    .era,.inv{stroke:CanvasText}.era.act{fill:Highlight}.pt::after{background:CanvasText}.pt.on::after{background:Highlight}
    .hs li.on{outline:2px solid Highlight}.vert .d::after{background:CanvasText}.vert .grupo.act{border-left-color:Highlight}
    .et,.yr,.hoy-t{fill:CanvasText}.eje,.hoy{stroke:CanvasText}
  }
</style>
