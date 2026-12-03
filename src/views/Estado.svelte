<!-- Estado de la IA (#estado): lección de apertura 2026.
     Cabecera con ilustración propia e índice de la página · tres cifras con su fuente (Stat) · la pila de la IA con rampa ordinal ·
     línea temporal (horizontal o vertical, con tooltip, foco y tablas) · ocho ideas · tendencias · calendario del Reglamento ·
     mitos legibles · perfiles con medidor de tres puntos · dónde invertir tu tiempo. Datos: src/data/estado.js (bajo demanda). -->
<script module>
  let D = null;
  export async function load() {D = D || await import('../data/estado.js')}
</script>

<script>
  import {datos} from '../lib/store.svelte.js';
  import {TODAY} from '../lib/fechas.js';
  import Cabecera from '../components/referencia/Cabecera.svelte';
  import Ilustracion from '../components/referencia/Ilustracion.svelte';
  import LineaTiempo from '../components/referencia/LineaTiempo.svelte';
  import Reglamento from '../components/referencia/Reglamento.svelte';
  import Stat from '../components/ui/Stat.svelte';
  import Card from '../components/ui/Card.svelte';
  import DataTable from '../components/ui/DataTable.svelte';
  import {revelar} from '../components/ui/movimiento.js';
  let {ruta} = $props();
  const {ERAS, MIL, STACK, TRENDS, ROLES, MYTHS, FACTS, IDEAS} = D;

  const hoyF = TODAY();
  const [hy, hm] = hoyF.split('-').map(Number);
  const hoy = hy + (hm - .5) / 12;
  const Y1 = Math.max(hoy, ...ERAS.map(e => +e[1]));
  const dl = ERAS.find(e => /deep learning/i.test(e[2]));
  const dlShare = Math.round(100 * (Y1 - (dl ? +dl[0] : 2012)) / (Y1 - 1950));

  const INDICE = [['cifras', 'En cifras'], ['pila', 'La pila'], ['historia', 'Historia'], ['ideas', 'Ocho ideas'], ['cambios', 'Qué cambia'], ['reglamento', 'Reglamento'], ['mitos', 'Mitos'], ['perfiles', 'Perfiles'], ['invertir', 'Dónde invertir']];
  const ir = (e, id) => {e.preventDefault(); const s = document.getElementById(id); if (!s) return; s.scrollIntoView({block: 'start'}); const h = s.querySelector('h2'); if (h) {h.setAttribute('tabindex', '-1'); h.focus({preventScroll: true})}};

  /* cifras de la lección, con fuente y fecha */
  const CIFRAS = [
    {v: '−47', u: '%', l: 'por trimestre', s: 'Coste de alcanzar una misma puntuación en pruebas de referencia, desde 2023. Epoch AI, septiembre de 2026.'},
    {v: '6', u: '', l: 'laboratorios a menos de 25 puntos', s: 'Los modelos punteros, casi empatados en la clasificación Arena: la competencia pasa al coste y la fiabilidad. AI Index 2026.'},
    {v: '35', u: 'M€', l: 'o el 7 % de la facturación mundial', s: 'Multa máxima por prácticas prohibidas en el Reglamento de IA; para pymes, la menor de las dos.'}
  ];

  const ROUTE = id => datos.ROUTES.find(x => x.id === id);
  const NIVEL = {baja: 1, media: 2, alta: 3};
  const perfiles = ROLES.map((r, i) => ({id: i, perfil: r[0], hace: r[1], cursos: r[2].split(',').map(s => +s.trim()).filter(Boolean), nivel: r[3], ruta: ROUTE(r[4])}));
  const COLS = [{key: 'perfil', label: 'Perfil'}, {key: 'hace', label: 'Qué hace'}, {key: 'cursos', label: 'Cursos clave'}, {key: 'nivel', label: 'Preparación'}, {key: 'ruta', label: 'Ruta'}];
  const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
</script>

<Cabecera size="lesson" titulo="La IA de 2026 es aprendizaje automático a gran escala, y sus fundamentos no han cambiado"
  lead="Lección de apertura de Elevate Academy: qué es hoy la inteligencia artificial, de dónde viene, hacia dónde se mueve y qué merece la pena aprender a fondo.">
  {#snippet kicker()}Lección de apertura · diciembre de 2026{/snippet}
  {#snippet ilus()}<Ilustracion tipo="estado" />{/snippet}
  <nav class="indice" aria-label="En esta página">
    {#each INDICE as [id, t]}<a href="#estado" onclick={e => ir(e, id)}>{t}</a>{/each}
  </nav>
</Cabecera>

<section class="band" id="cifras" aria-labelledby="h-cifras">
  <div class="wrap intro">
    <div class="txt">
      <h2 id="h-cifras" class="sr">La IA de 2026 en cifras</h2>
      <p class="lead2">Casi todo lo que hoy llamamos inteligencia artificial son redes neuronales, la mayoría Transformers, entrenadas con cantidades enormes de datos y de cómputo y después ajustadas para seguir instrucciones, razonar y usar herramientas.</p>
      <p>Los modelos y los productos cambian cada pocos meses; las ideas que los sostienen (aprender de datos minimizando un error, generalizar a casos nuevos, representar todo como vectores y medir con rigor) llevan décadas ahí. Por eso el itinerario completo dedica más de la mitad del tiempo a matemáticas, machine learning clásico y deep learning, y solo después llega a los modelos de lenguaje y a los agentes. Si tu objetivo es otro, en el <a href="#plan/rutas">programa</a> hay rutas más cortas.</p>
    </div>
    <aside class="facts" aria-labelledby="h-sit">
      <h3 id="h-sit" class="kicker">Para situarte</h3>
      {#each FACTS as [t, p, u]}
        <div class="fact"><p class="ft">{t}</p><p>{p}</p><a href={u} target="_blank" rel="noopener">Ver el informe<span class="sr"> (se abre en otra pestaña)</span></a></div>
      {/each}
    </aside>
  </div>
  <div class="wrap">
    <ul class="cifras" aria-label="La IA de 2026 en tres cifras" use:revelar={{hijos: ':scope > li'}}>
      {#each CIFRAS as c}
        <li><Card pad="md" class="cifra"><Stat value={c.v} unit={c.u} label={c.l} size="lg" /><p class="fuente">{c.s}</p></Card></li>
      {/each}
    </ul>
  </div>
</section>

<section class="band alt" id="pila" aria-labelledby="h-pila">
  <div class="wrap">
    <div class="sec-h"><h2 id="h-pila">La pila de la IA actual</h2></div>
    <p class="intro2">Un asistente o un agente moderno es una pila de capas. Cada una se estudia en un curso. Se lee de abajo arriba: así se construye.</p>
    <ol class="pila" reversed use:revelar={{hijos: ':scope > li', inverso: true}}>
      {#each STACK as [t, d, m], i}
        <li style="--k:{(STACK.length - i) / STACK.length}">
          <span class="nv" aria-hidden="true">{STACK.length - i}</span>
          <span class="pt"><b>{t}</b><span>{d}</span></span>
          <a class="cur" href="#modulo-{m}">Curso {m}<span class="sr">: {datos.M[m - 1]?.short || ''}</span></a>
        </li>
      {/each}
    </ol>
    <p class="fine pie">Del 1 (abajo, la base) al 8 (arriba, lo más cercano al producto). El tono más intenso marca las capas más altas.</p>
  </div>
</section>

<section class="band" id="historia" aria-labelledby="h-hist">
  <div class="wrap">
    <div class="sec-h"><h2 id="h-hist">Setenta y seis años de IA en una franja</h2></div>
    <p class="intro2">A escala real de tiempo. Todo el deep learning, de AlexNet a los agentes, cabe en el último {dlShare} % de la franja. Los inviernos fueron épocas de recortes y desencanto tras promesas incumplidas.</p>
    <LineaTiempo eras={ERAS} hitos={MIL} {hoy} />
  </div>
</section>

<section class="band alt" id="ideas" aria-labelledby="h-ideas">
  <div class="wrap">
    <div class="sec-h"><h2 id="h-ideas">Ocho ideas que sostienen todo lo demás</h2></div>
    <ol class="ideas" use:revelar={{hijos: ':scope > li'}}>
      {#each IDEAS as [h, p, m], i}
        <li><Card pad="md" class="idea"><span class="in" aria-hidden="true">{String(i + 1).padStart(2, '0')}</span><h3>{h}</h3><p>{p}</p><a href="#modulo-{m + 1}">Se estudia en el curso {m + 1}</a></Card></li>
      {/each}
    </ol>
  </div>
</section>

<section class="band" id="cambios" aria-labelledby="h-cambios">
  <div class="wrap">
    <div class="sec-h"><h2 id="h-cambios">Lo que está cambiando en 2025 y 2026</h2></div>
    <div class="trends">
      {#each TRENDS as [h, p]}<article><h3>{h}</h3><p>{p}</p></article>{/each}
    </div>
  </div>
</section>

<section class="band alt" id="reglamento" aria-labelledby="h-reg">
  <div class="wrap">
    <div class="sec-h"><h2 id="h-reg">El Reglamento europeo de IA, fecha a fecha</h2></div>
    <p class="intro2">Reglamento (UE) 2024/1689, modificado por el Reglamento (UE) 2026/1744. En España, la AESIA es la autoridad de referencia y la AEPD vigila los datos personales.</p>
    <Reglamento hoy={hoyF} />
    <p class="fine">Fechas contrastadas con fuentes secundarias en diciembre de 2026; comprueba el texto consolidado en EUR-Lex antes de tomar decisiones.</p>
  </div>
</section>

<section class="band" id="mitos" aria-labelledby="h-mitos">
  <div class="wrap">
    <div class="sec-h"><h2 id="h-mitos">Mitos frecuentes, y lo que pasa en realidad</h2></div>
    <ul class="myths">
      {#each MYTHS as [m, r]}
        <li>
          <p class="mt"><span class="tag ko"><svg viewBox="0 0 12 12" aria-hidden="true"><path d="M3 3l6 6M9 3l-6 6" /></svg>Mito</span><span class="mtx">{m}</span></p>
          <p class="rl"><span class="tag ok"><svg viewBox="0 0 12 12" aria-hidden="true"><path d="M2.5 6.5l2.5 2.5 4.5-6" /></svg>En realidad</span><span>{r}</span></p>
        </li>
      {/each}
    </ul>
  </div>
</section>

<section class="band alt" id="perfiles" aria-labelledby="h-perf">
  <div class="wrap">
    <div class="sec-h"><h2 id="h-perf">Perfiles profesionales y qué cursos pesan más</h2></div>
    <DataTable class="perf" caption="Perfiles profesionales: qué hacen, cursos clave, cuánto te prepara el programa (preparación) y ruta recomendada" captionHidden columns={COLS} rows={perfiles}>
      {#snippet cell(r, c)}
        {#if c.key === 'perfil'}<b>{r.perfil}</b>
        {:else if c.key === 'hace'}{r.hace}
        {:else if c.key === 'cursos'}<span class="cl">{#each r.cursos as m}<a href="#modulo-{m}" aria-label="Curso {m}: {datos.M[m - 1]?.short || ''}">{m}</a>{/each}</span>
        {:else if c.key === 'nivel'}
          {#if r.nivel}<span class="niv" title="{cap(r.nivel)}: {NIVEL[r.nivel]} de 3"><span class="dots" aria-hidden="true">{#each [1, 2, 3] as k}<i class:on={k <= NIVEL[r.nivel]}></i>{/each}</span>{cap(r.nivel)}</span>{:else}–{/if}
        {:else if c.key === 'ruta'}{#if r.ruta}<a href="#plan/rutas">{r.ruta.name}</a>{:else}<span class="muted">Ninguna lo cubre por completo</span>{/if}
        {/if}
      {/snippet}
    </DataTable>
    <p class="fine pie">Para seguir una ruta, elígela en el <a href="#plan/rutas">programa</a>.</p>
  </div>
</section>

<section class="band" id="invertir" aria-labelledby="h-inv">
  <div class="wrap">
    <div class="sec-h"><h2 id="h-inv">Dónde invertir tu tiempo: en lo que no caduca</h2></div>
    <p class="intro2">Aprende a fondo la columna de la izquierda. La de la derecha se aprende sobre la marcha, con la documentación delante, cuando la necesites.</p>
    <div class="cols">
      <Card pad="lg" class="dura"><h3>Lo que no caduca</h3><ul><li>Álgebra lineal, cálculo y probabilidad</li><li>Optimización por descenso de gradiente</li><li>Generalización: validación, sobreajuste y métricas</li><li>Representaciones y embeddings</li><li>Atención y Transformers, la arquitectura de la década</li><li>Diseñar evaluaciones y analizar errores</li><li>Trabajar con datos reales: limpiarlos, entenderlos y sospechar de ellos</li></ul></Card>
      <Card pad="lg" tone="flat" class="rapida"><h3>Lo que cambia cada pocos meses</h3><ul><li>Qué modelo es el mejor</li><li>Las clasificaciones de las pruebas de referencia</li><li>Los frameworks de agentes y las librerías de moda</li><li>Trucos concretos de prompting</li><li>Precios, límites y tamaños de contexto</li><li>Las herramientas de programación con IA</li></ul></Card>
    </div>
  </div>
</section>

<style>
  section[id]{scroll-margin-top:calc(var(--nav-h) + 8px)}
  .indice{display:flex;flex-wrap:wrap;gap:6px}
  .indice a{display:inline-flex;align-items:center;min-height:36px;padding:4px 12px;border-radius:var(--r-pill);border:1px solid rgba(255,255,255,.22);color:#dbe7f5;font:600 var(--fs-xs)/1 var(--font-text);text-decoration:none;transition:background-color var(--t-fast),border-color var(--t-fast)}
  .indice a:hover{background:rgba(255,255,255,.08);border-color:rgba(255,255,255,.5);color:#fff}

  .intro{display:grid;grid-template-columns:minmax(0,1.6fr) minmax(0,1fr);gap:var(--sp-7);align-items:start}
  .txt p{max-width:64ch;color:var(--ink-2)}
  .txt p+p{margin-top:var(--sp-4)}
  .lead2{font-size:var(--fs-lg);line-height:1.6;color:var(--ink)!important}
  .facts{border-top:2px solid var(--ink);padding-top:var(--sp-3)}
  .fact{padding:var(--sp-3) 0;border-bottom:1px solid var(--rule);font-size:var(--fs-sm)}
  .fact p{color:var(--ink-2)}
  .ft{font-weight:700;color:var(--ink)!important;margin-bottom:4px}
  .fact a{display:inline-flex;align-items:center;min-height:32px;font-weight:600}
  .cifras{list-style:none;margin:var(--sp-7) 0 0;padding:0;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:var(--sp-4)}
  .cifras li{display:grid}
  .cifras :global(.cifra){height:100%;display:grid;align-content:start;gap:var(--sp-3);border-top:3px solid var(--accent-fill)}
  .fuente{font-size:var(--fs-xs);color:var(--muted);line-height:1.5}

  .pila{list-style:none;margin:var(--sp-5) 0 0;padding:0;display:grid;gap:6px}
  .pila li{display:grid;grid-template-columns:44px minmax(0,1fr) auto;gap:var(--sp-4);align-items:center;padding:10px 16px 10px 8px;background:var(--card);border:1px solid var(--rule);border-radius:var(--r-m);box-shadow:inset 6px 0 0 color-mix(in srgb,var(--accent-fill) calc(15% + var(--k) * 85%),var(--card))}
  .nv{display:grid;place-items:center;font:600 var(--fs-sm) var(--font-mono);color:var(--muted)}
  .pt{display:grid;grid-template-columns:minmax(0,15em) minmax(0,1fr);gap:4px 20px;align-items:baseline}
  .pt b{font:700 var(--fs-md)/1.3 var(--font-disp)}
  .pt span{font-size:var(--fs-sm);color:var(--ink-2)}
  .cur{display:inline-flex;align-items:center;min-height:36px;padding:0 4px;font-size:var(--fs-sm);font-weight:600;white-space:nowrap}
  .pie{margin-top:var(--sp-3)}

  .ideas{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:repeat(auto-fill,minmax(260px,1fr));gap:var(--sp-4)}
  .ideas li{display:grid}
  .ideas :global(.idea){display:grid;align-content:start;gap:var(--sp-2);height:100%}
  .in{font:600 var(--fs-xs) var(--font-mono);color:var(--muted)}
  .ideas h3{font-size:var(--fs-lg)}
  .ideas p{font-size:var(--fs-sm);color:var(--ink-2)}
  .ideas a{font-size:var(--fs-sm);font-weight:600;margin-top:auto;display:inline-flex;min-height:32px;align-items:center}

  .trends{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:var(--sp-6) var(--sp-7)}
  .trends article{border-top:1px solid var(--rule-strong);padding-top:var(--sp-4)}
  .trends h3{font-size:var(--fs-lg);margin-bottom:var(--sp-2)}
  .trends p{font-size:var(--fs-sm);color:var(--ink-2);max-width:68ch}

  .myths{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:var(--sp-4)}
  .myths li{display:grid;gap:var(--sp-3);padding:var(--sp-5);background:var(--card);border:1px solid var(--rule);border-radius:var(--r-l);box-shadow:var(--elev-1)}
  .myths p{display:grid;gap:6px;justify-items:start}
  .mtx{font:600 var(--fs-lg)/1.4 var(--font-disp);color:var(--ink)}
  .rl{padding-top:var(--sp-3);border-top:1px dashed var(--rule-strong);font-size:var(--fs-sm);color:var(--ink-2)}
  .tag{display:inline-flex;align-items:center;gap:6px;font:700 var(--fs-xs)/1 var(--font-text);letter-spacing:.04em;text-transform:uppercase;padding:5px 9px;border-radius:var(--r-s)}
  .tag svg{width:12px;height:12px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
  .tag.ko{background:var(--err-bg);color:var(--err)}
  .tag.ok{background:var(--ok-bg);color:var(--ok)}

  :global(.perf) .cl{display:inline-flex;flex-wrap:wrap;gap:4px}
  .cl a{display:inline-grid;place-items:center;min-width:32px;min-height:32px;border-radius:var(--r-s);border:1px solid var(--rule-strong);font:600 var(--fs-sm) var(--font-mono);text-decoration:none}
  .cl a:hover{border-color:var(--link);background:var(--tint)}
  .niv{display:inline-flex;align-items:center;gap:8px;white-space:nowrap}
  .dots{display:inline-flex;gap:3px}
  .dots i{width:9px;height:9px;border-radius:50%;border:1.5px solid var(--ink-2)}
  .dots i.on{background:var(--ink-2)}

  .cols{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:var(--sp-4)}
  .cols h3{font-size:var(--fs-xl);margin-bottom:var(--sp-3)}
  .cols ul{margin:0;padding-left:20px;display:grid;gap:6px}
  .cols :global(.dura){border-top:3px solid var(--accent-fill)}
  .cols :global(.rapida){border:1px dashed var(--line)}
  .cols :global(.rapida li){color:var(--ink-2)}

  @media (max-width:900px){.intro{grid-template-columns:minmax(0,1fr);gap:var(--sp-5)}.cifras{grid-template-columns:minmax(0,1fr)}.trends,.myths,.cols{grid-template-columns:minmax(0,1fr)}}
  @media (max-width:700px){.pt{grid-template-columns:minmax(0,1fr)}.pila li{grid-template-columns:36px minmax(0,1fr);gap:var(--sp-3)}.cur{grid-column:2;justify-self:start;min-height:28px;padding:0}}
  @media (forced-colors:active){.pila li{border-left:4px solid CanvasText}.dots i{border-color:CanvasText}.dots i.on{background:CanvasText;forced-color-adjust:none}.tag{border:1px solid CanvasText}.indice a{border-color:CanvasText}}
  @media (max-width:640px){.indice{flex-wrap:nowrap;overflow-x:auto;scrollbar-width:none;margin-inline:calc(-1 * var(--gut));padding-inline:var(--gut);padding-block:2px}.indice>:global(*){flex:none}}
</style>
