<!-- Página interna #ui: todos los componentes del sistema, en claro y en oscuro, uno junto al otro.
     Sirve de catálogo para los agentes de vistas y de banco de pruebas visual. No está en el menú. -->
<script>
  import Button from '../components/ui/Button.svelte';
  import Card from '../components/ui/Card.svelte';
  import Chip from '../components/ui/Chip.svelte';
  import Badge from '../components/ui/Badge.svelte';
  import Tabs from '../components/ui/Tabs.svelte';
  import Meter from '../components/ui/Meter.svelte';
  import Stat from '../components/ui/Stat.svelte';
  import Bullet from '../components/ui/Bullet.svelte';
  import Ring from '../components/ui/Ring.svelte';
  import Closure from '../components/ui/Closure.svelte';
  import Empty from '../components/ui/Empty.svelte';
  import Tooltip from '../components/ui/Tooltip.svelte';
  import Sheet from '../components/ui/Sheet.svelte';
  import Skeleton from '../components/ui/Skeleton.svelte';
  import DataTable from '../components/ui/DataTable.svelte';
  import Isotipo from '../components/Isotipo.svelte';
  import Logo from '../components/Logo.svelte';
  import Blocks from '../components/Blocks.svelte';
  import {lab} from '../lib/lab.js';
  import {celebrar} from '../lib/store.svelte.js';
  import FondoVivo from '../components/ui/FondoVivo.svelte';
  import Palabras from '../components/ui/Palabras.svelte';
  import {contar, revelar} from '../components/ui/movimiento.js';
  let hecho = $state(false), cifra = $state(42);
  let {ruta} = $props();

  const TABS = [{id: 'info', label: 'Información'}, {id: 'calificaciones', label: 'Calificaciones'}, {id: 'notas', label: 'Notas'}, {id: 'recursos', label: 'Recursos'}];
  let tab = $state({claro: 'info', oscuro: 'calificaciones'});
  let sheet = $state({claro: false, oscuro: false}), cierre = $state({claro: false, oscuro: false}), pressed = $state(true), showLab = $state(false);
  const filas = [
    {id: 1, el: 'Cuestionario del módulo 1', tipo: 'Cuestionario calificado', peso: '14 %', nota: '100 %'},
    {id: 2, el: 'Examen final', tipo: 'Examen final', peso: '35 %', nota: '–'},
    {id: 3, el: 'Proyecto', tipo: 'Proyecto', peso: '25 %', nota: '–'}
  ];
  const COLS = [{key: 'el', label: 'Elemento'}, {key: 'tipo', label: 'Tipo'}, {key: 'peso', label: 'Peso', num: true}, {key: 'nota', label: 'Nota', num: true}];
  const BLOQUES = [
    ['p', 'Bloques de los apuntes, con el mismo marcado que la v5. Las fracciones se dibujan con la raya del ancho del término mayor:'],
    ['f', 'P(<i>A</i> | <i>B</i>) = <span class="frac"><span class="frac-n">P(<i>B</i> | <i>A</i>) · P(<i>A</i>)</span><span class="sr"> / </span><span class="frac-d">P(<i>B</i>)</span></span> &nbsp; y &nbsp; <span class="frac"><span class="frac-n">d<i>L</i></span><span class="sr"> / </span><span class="frac-d">d<i>w</i> + λ</span></span>', 'Teorema de Bayes'],
    ['nota', 'Una fórmula larga no se parte: el recuadro se desplaza en horizontal.'],
    ['code', 'python', 'import numpy as np\n\n# media de un vector\nx = np.array([1, 2, 3])\nprint(x.mean())  # 2.0'],
    ['table', ['Modelo', 'Exactitud'], [['Árbol', '0,81'], ['Bosque', '0,87']], 'Tabla de los apuntes (se apila en móvil).']
  ];
</script>

{#snippet demo(k)}
  <div class="demo">
    <section><h2>Marca</h2>
      <div class="row"><Isotipo size={48} /><Logo width={200} /><Logo width={150} /><span class="mono"><Isotipo size={36} mono /></span></div>
    </section>

    <section><h2>Botones</h2>
      <div class="row">
        <Button>Primario</Button><Button variant="secondary">Secundario</Button><Button variant="tertiary">Terciario</Button>
        <Button variant="icon" label="Ajustes">{#snippet icon()}<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="3" /><path d="M12 2v3M12 19v3M2 12h3M19 12h3" /></svg>{/snippet}</Button>
        <Button size="sm" variant="secondary">Pequeño</Button><Button variant="secondary" pressed={pressed} onclick={() => (pressed = !pressed)}>Conmutador</Button>
        <Button variant="danger">Borrar</Button><Button disabled>Desactivado</Button><Button href="#ui">Enlace</Button>
      </div>
    </section>

    <section><h2>Tarjetas, chips e insignias</h2>
      <div class="grid2">
        <Card><p class="kicker">Curso 3 · Intermedio</p><h3>Matemáticas para ML</h3><p class="muted">Tarjeta normal.</p></Card>
        <Card interactive><p class="kicker">Interactiva</p><h3><a class="stretch" href="#ui">Toda la tarjeta es un enlace</a></h3></Card>
        <Card tone="tint"><h3>Tinte</h3><p class="muted">Para destacar sin peso.</p></Card>
        <Card tone="dark"><h3>Oscura</h3><p>Sobre la banda navy.</p><Button size="sm">Primario en banda</Button></Card>
      </div>
      <div class="row"><Chip>Python</Chip><Chip tone="accent">Ruta datos</Chip><Chip tone="ok">Al día</Chip><Chip tone="warn">Fecha pasada</Chip><Chip pressed={true}>Pulsado</Chip><Chip pressed={false}>Sin pulsar</Chip></div>
      <div class="row"><Badge /><Badge tone="neutral">Sin empezar</Badge><Badge tone="info">En curso</Badge><Badge tone="warn">Pendiente</Badge><Badge tone="provisional">Nota provisional</Badge></div>
    </section>

    <section><h2>Pestañas</h2>
      <Tabs tabs={TABS} bind:selected={tab[k]} label="Apartados del curso de ejemplo" idPrefix="ui-{k}">
        {#snippet children(id)}<p>Panel de <b>{TABS.find(t => t.id === id).label}</b>. Usa ← → para cambiar. En móvil, la fila se desplaza con una pista.</p>{/snippet}
      </Tabs>
    </section>

    <section><h2>Datos: medidor, cifras, bala y anillo</h2>
      <div class="stack">
        <Meter value={72} label="Progreso del curso 3" showValue />
        <Meter value={30} label="Progreso pequeño" size="sm" />
        <Meter value={100} label="Completado" tone="ok" showValue />
      </div>
      <div class="stats"><Stat value={72} unit="%" label="de tu ruta" /><Stat value="3 de 8" label="cursos completados" /><Stat value={146.5} unit="h" label="cursadas" sub="de 878" /><Stat value={5} label="semanas cumplidas" /></div>
      <div class="stack"><Bullet value={.92} label="Cuestionario 1" /><Bullet value={.6} label="Cuestionario 2" /><Bullet value={null} label="Examen final" /><Bullet value={.85} label="Compacta" compact /></div>
      <div class="row"><Ring value={42} label="Progreso de tu ruta" /><Ring value={100} size={88} stroke={8} label="Curso completado"><b class="ringc">8/8</b></Ring></div>
    </section>

    <section><h2>Momento de cierre y hoja</h2>
      <div class="row">
        <Button onclick={() => (cierre[k] = true)}>Ver un cierre</Button>
        <Button variant="secondary" onclick={() => celebrar('demo-ui', {titulo: 'Cuestionario aprobado', cifra: '5 de 5', frase: 'Un módulo menos. Lo que has entendido hoy ya es tuyo.'}, true)}>Cierre global (celebrar)</Button>
        <Button variant="secondary" onclick={() => (sheet[k] = true)}>Abrir hoja</Button>
      </div>
      <Closure bind:open={cierre[k]} titulo="Módulo completado" cifra="100 %" frase="Has terminado el módulo 2. El siguiente te espera cuando quieras." />
      <Sheet bind:open={sheet[k]} titulo="Material del curso">
        <p>Hoja superpuesta: en móvil sube desde abajo, atrapa el foco y se cierra con Escape.</p>
        <ul>{#each Array(6) as _, i}<li>Elemento {i + 1}</li>{/each}</ul>
      </Sheet>
    </section>

    <section><h2>Vacío, tooltip y esqueleto</h2>
      <Empty titulo="Todavía no has empezado ningún curso">Empieza por el curso 1: son 20 horas a tu ritmo.{#snippet action()}<Button href="#plan">Ver el programa</Button>{/snippet}</Empty>
      <div class="row"><Tooltip text="Semana 49: cumplida, nivel Medio"><button type="button" class="tip-t">Pasa el puntero o enfoca</button></Tooltip></div>
      <Skeleton lines={3} />
    </section>

    <section><h2>Tabla de datos</h2>
      <DataTable columns={COLS} rows={filas} caption="Calificaciones del curso (ejemplo)" />
    </section>

    <section><h2>Movimiento</h2>
      <p class="muted">Todo sube: FondoVivo, Palabras, use:revelar, use:contar, use:brillo (tarjetas interactivas), .ea-check y Card destacada. Con «reducir movimiento», quieto.</p>
      <div class="vivo on-dark"><FondoVivo /><div class="vivo-in"><p class="kicker">Portada</p><h3><Palabras texto="El progreso se construye" /></h3><p class="v-cifra"><span use:contar={cifra}>{cifra}</span>&nbsp;%</p></div></div>
      <div class="row"><Button variant="secondary" onclick={() => (cifra = cifra === 42 ? 87 : 42)}>Cambiar la cifra</Button><label class="ck ea-check"><input type="checkbox" bind:checked={hecho} /><svg viewBox="0 0 24 24" aria-hidden="true"><path pathLength="1" d="M5 12.5l4.5 4.5L19 7.5" /></svg><span class="sr">Hecho</span></label><span>{hecho ? 'Hecho' : 'Pendiente'}</span></div>
      <ul class="grid2 lista-rv" use:revelar={{hijos: ':scope > li'}}>
        <li><Card destacada><h3>Destacada</h3><p class="muted">Borde con luz: lo que importa ahora.</p></Card></li>
        <li><Card interactive><h3><a class="stretch" href="#ui">Interactiva con brillo</a></h3></Card></li>
      </ul>
    </section>

    <section><h2>Bloques de los apuntes</h2>
      <Blocks blocks={BLOQUES} />
    </section>
  </div>
{/snippet}

<section class="band tight"><div class="wrap">
  <p class="kicker">Página interna</p>
  <h1>Componentes de Elevate Academy</h1>
  <p class="lead">El sistema de diseño de la v6 en claro y en oscuro. Fuente: <code>src/components/ui/</code> y <code>src/styles/tokens.css</code>.</p>
  <p class="row"><Button variant="secondary" onclick={() => (showLab = !showLab)}>{showLab ? 'Quitar' : 'Montar'} un laboratorio (carga bajo demanda)</Button></p>
  {#if showLab}<div class="labdemo" use:lab={{nombre: 'temp', grande: true}}></div>{/if}
</div></section>
<div class="cols">
  <div class="tema-claro pane"><p class="tag">Claro</p>{@render demo('claro')}</div>
  <div class="tema-oscuro pane"><p class="tag">Oscuro</p>{@render demo('oscuro')}</div>
</div>

<style>
  .cols{display:grid;grid-template-columns:repeat(2,minmax(0,1fr))}
  .pane{padding:24px clamp(16px,3vw,40px) 48px;min-width:0}
  .tag{font:700 var(--fs-xs)/1 var(--font-text);letter-spacing:.1em;text-transform:uppercase;color:var(--muted);margin-bottom:16px}
  .demo{display:grid;gap:36px}
  .demo h2{font-size:var(--fs-xl);margin-bottom:14px}
  .row{display:flex;flex-wrap:wrap;gap:10px;align-items:center;margin-top:10px}
  .grid2{display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:14px}
  .stack{display:grid;gap:14px;margin-block:12px}
  .stats{display:grid;grid-template-columns:repeat(auto-fill,minmax(130px,1fr));gap:20px;margin-block:20px}
  .mono{color:var(--ink)}
  .ringc{font:700 1.25rem/1 var(--font-disp)}
  .tip-t{min-height:40px}
  .vivo{position:relative;overflow:hidden;border-radius:var(--r-l);background:var(--band);color:#fff;min-height:180px;margin-block:12px}
  .vivo-in{position:relative;padding:24px}
  .vivo h3{color:#fff;font-size:var(--fs-2xl)}
  .v-cifra{font:700 var(--fs-num)/1 var(--font-disp);font-variant-numeric:tabular-nums;margin-top:8px}
  .ck{display:grid;place-items:center;width:44px;height:44px;cursor:pointer}
  .lista-rv{list-style:none;margin:12px 0 0;padding:0}
  .labdemo{margin-top:16px;min-height:420px}
  @media (max-width:1100px){.cols{grid-template-columns:minmax(0,1fr)}}
</style>
