<!-- Qué incluye (#incluye): qué es de Elevate Academy y qué es de otros, el precio de referencia (50 €, pago único; sin botón
     de pago hasta que estén los textos legales), cada ruta con sus horas propias y externas y el coste aparte de los recursos
     de pago. Texto del agente de rutas (handoff rutas-que-incluye.md); las cifras salen de la misma fuente que el resto de la
     web (cu.horasDesglose) y de ROUTES (costeEuros, soloGratis, promesa). -->
<script module>
  import {cargarTextos} from '../lib/store.svelte.js';
  export const load = () => Promise.all([import('../data/textos.js'), cargarTextos()]);
</script>

<script>
  import Cabecera from '../components/referencia/Cabecera.svelte';
  import Card from '../components/ui/Card.svelte';
  import Button from '../components/ui/Button.svelte';
  import {cu, datos} from '../lib/store.svelte.js';
  import {revelar} from '../components/ui/movimiento.js';
  import {NB} from '../lib/util.js';
  let {ruta} = $props();
  const h = x => `${Math.round(x).toLocaleString('es-ES')}${NB}h`;
  const eur = c => !c || (!c.min && !c.max) ? '0 €' : c.min === c.max ? `${c.min} €` : `${c.min}–${c.max}${NB}€`;
  const plazo = horas => {const sem = Math.ceil(horas / 10); return sem <= 16 ? `unas ${sem} semanas a 10${NB}h` : `unos ${Math.round(sem / 4.35)} meses a 10${NB}h`};
  const filas = $derived(datos.ROUTES.map(r => ({r, d: cu.horasDesglose(r, false), g: cu.horasDesglose(r, true)})));
  const tuya = $derived(cu.ROUTE().id);
  /* horas de lectura propias (regla de minutos de la web) */
  const lecturas = Object.values(datos.IDX).reduce((s0, a) => s0 + (a.temas || []).reduce((s1, t) => s1 + (+t.min || 0), 0), 0) / 60;
</script>

<Cabecera titulo="Qué incluye Elevate Academy" lead="Un programa de estudio a tu ritmo, en español, que ordena y explica lo que necesitas para trabajar con IA y machine learning, y te dice qué hacer cada semana. Aquí tienes qué es propio, qué es de otros y cuánto cuesta cada cosa." kicker="Precio y transparencia" />

<section class="band">
  <div class="wrap">
    <div class="precio" use:revelar>
      <Card tone="tint" pad="lg">
        <p class="kicker">Precio de referencia</p>
        <p class="cifra"><b>50{NB}€</b> <span>en un pago único</span></p>
        <p>Acceso completo a los ocho cursos de Elevate Academy y a todas sus rutas. Sin suscripción.</p>
        <p class="fine">Próximamente: el pago se activará cuando estén publicados los textos legales. Los cursos externos no están incluidos.</p>
      </Card>
    </div>

    <div class="dos">
      <section aria-labelledby="inc-propio" use:revelar>
        <h2 id="inc-propio">Lo que es de Elevate Academy (incluido)</h2>
        <ul class="lst">
          <li><b>Lecturas propias</b> de los ocho cursos: unas {h(lecturas)} de texto revisado y fechado (a ritmo de lectura ágil; si te paras en cada fórmula, más), con ejemplos resueltos, fórmulas, figuras y código que funciona.</li>
          <li><b>Cuestionarios de práctica</b> al final de cada lectura, que se corrigen al momento, y <b>cuestionarios calificados</b> por módulo, con preguntas distintas de las de práctica.</li>
          <li><b>Examen final de cada curso</b>, con un banco de preguntas propio que no se repite con la práctica y, con cuenta, corregido en el servidor.</li>
          <li><b>Cuadernos ejecutables</b> en Google Colab, uno por módulo con código, con ejercicios que se comprueban solos.</li>
          <li><b>Laboratorios interactivos</b> en el navegador (atención, sobreajuste, equidad, niveles de riesgo del Reglamento, inyección de instrucciones, economía unitaria…).</li>
          <li><b>Proyectos con rúbrica</b>, revisados por otras personas que aprobaron el curso, y, en los cursos de código, una plantilla de repositorio con pruebas automáticas.</li>
          <li><b>Certificados verificables</b> con un código que cualquiera puede comprobar en <a href="#verificar">Verificar un certificado</a>.</li>
          <li><b>Planificador</b>: rutas por perfil, fechas sugeridas, repasos espaciados y cierre semanal.</li>
        </ul>
      </section>
      <section aria-labelledby="inc-otros" use:revelar>
        <h2 id="inc-otros">Lo que es de otros (no incluido)</h2>
        <p>Cada curso enlaza cursos, libros y vídeos externos seleccionados: de Coursera, DeepLearning.AI, Kaggle, Hugging Face, Stanford, 3Blue1Brown, Andrej Karpathy y otros. <b>No son de Elevate Academy ni están incluidos en el precio.</b> La mayoría son gratuitos. Algunos, los de Coursera, son <b>de pago</b> para completarlos: en tu ruta están marcados como «De pago».</p>
        <ul class="lst">
          <li>Si un curso de pago es núcleo de tu ruta, <b>no es opcional</b>: o lo pagas aparte, o eliges la opción <b>«Solo recursos gratuitos»</b>, que lo cambia por una alternativa gratuita.</li>
          <li>Con «Solo recursos gratuitos» no pagas ningún curso aparte. Pierdes los vídeos, los laboratorios calificados y el certificado de Coursera de esos cursos; no pierdes nada del temario de Elevate Academy.</li>
          <li>Los proyectos de los cursos 6 y 7 llaman a la API de un modelo de lenguaje. Con un modelo económico y un límite de gasto suelen costar unos pocos euros, o nada con un modelo abierto en Colab.</li>
        </ul>
        <p><Button variant="secondary" href="#plan/rutas">Elegir ruta y «Solo recursos gratuitos»</Button></p>
      </section>
    </div>
  </div>
</section>

<section class="band alt" aria-labelledby="inc-rutas">
  <div class="wrap">
    <h2 id="inc-rutas">Cada ruta: cuánto tiempo y cuánto cuesta aparte</h2>
    <p class="lead2">Horas a 10 h por semana. «Propias» son las de Elevate Academy (lecturas, cuestionarios, examen, laboratorios, cuadernos y proyectos); los proyectos son la mayor parte, porque es donde se aprende haciendo. Las de los recursos externos son las que indica cada proveedor; si empiezas de cero, cuenta entre un 30 y un 50 % más.</p>
    <!-- svelte-ignore a11y_no_noninteractive_tabindex -->
    <div class="scroll" tabindex="0" role="region" aria-labelledby="inc-cap">
      <table class="tbl rutas">
        <caption id="inc-cap" class="sr">Horas y coste de cada ruta</caption>
        <thead><tr><th scope="col">Ruta</th><th scope="col" class="num">Propias</th><th scope="col" class="num">Externas gratis</th><th scope="col" class="num">Externas de pago</th><th scope="col" class="num">Total</th><th scope="col" class="num">Coste aparte estimado</th><th scope="col" class="num">Con «Solo recursos gratuitos»</th></tr></thead>
        <tbody>
          {#each filas as {r, d, g} (r.id)}
            <tr class:tuya={r.id === tuya}>
              <th scope="row">{r.name}{#if r.id === tuya}<span class="tu"> · tu ruta</span>{/if}</th>
              <td class="num">{h(d.propias)}{d.proyectos ? ` (${Math.round(d.proyectos)} de proyectos)` : ''}</td>
              <td class="num">{h(d.gratis)}</td>
              <td class="num">{h(d.pago)}</td>
              <td class="num">{h(d.total)}, {plazo(d.total)}</td>
              <td class="num">{eur(r.costeEuros)}</td>
              <td class="num">{d.pago ? `${h(g.total)}, 0 €` : 'igual'}</td>
            </tr>
          {/each}
        </tbody>
      </table>
    </div>
    <div class="cards" use:revelar={{hijos: ':scope > *'}}>
      {#each filas as {r, d} (r.id)}
        <Card as="article" pad="md">
          <h3>{r.name}</h3>
          <p class="who">{r.who}</p>
          {#if r.promesa}<p>{r.promesa}</p>{/if}
          {#if r.coste}<p class="fine"><b>Coste aparte:</b> {r.coste}</p>{/if}
          {#if r.costeEuros && r.costeEuros.max}
            <details><summary>Cómo se calcula {eur(r.costeEuros)}</summary><p class="fine">{r.costeEuros.nota}</p>{#if r.costeEuros.fuente}<p class="fuente">Fuente: {r.costeEuros.fuente} Consultado el {new Date(r.costeEuros.fecha + 'T12:00:00').toLocaleDateString('es-ES', {day: 'numeric', month: 'long', year: 'numeric'})}.</p>{/if}</details>
          {/if}
        </Card>
      {/each}
    </div>
  </div>
</section>

<section class="band">
  <div class="wrap read">
    <h2>Cómo se calcula el coste aparte</h2>
    <p>Los recursos de pago de todas las rutas son de Coursera y se completan con <b>Coursera Plus</b>, la suscripción que da acceso a casi todo su catálogo. En la zona euro costaba en diciembre de 2026 unos <b>50–52 € al mes</b> o unos <b>342–355 € al año</b> de precio de lista, con promociones frecuentes de hasta la mitad del precio anual. Coursera muestra el precio de tu país al pagar: compruébalo antes.</p>
    <ul>
      <li><b>Mínimo:</b> haces los cursos de pago seguidos, a 10 h por semana, con la suscripción mensual o con una anual en promoción, la que salga más barata.</li>
      <li><b>Máximo:</b> sigues la ruta en orden y mantienes la suscripción desde el primer curso de pago hasta el último.</li>
      <li>Puede bajar a 0 €: muchos cursos de Coursera tienen ayuda económica, la suscripción mensual suele empezar con 7 días gratis y DeepLearning.AI deja ver gratis los vídeos de sus cursos en su propia plataforma (sin laboratorios ni certificado).</li>
    </ul>

    <h2>Qué consigues</h2>
    <ul>
      <li>Entender y aplicar lo esencial de tu ruta con material exacto y al día (fecha de revisión en cada bloque legal y de modelos).</li>
      <li>Proyectos que puedes enseñar: un repositorio con pruebas en verde o, en las rutas sin código, un caso de uso evaluado con su coste, sus riesgos y una propuesta de decisión.</li>
      <li>Un certificado verificable por curso o por ruta (con cuenta) y un documento de progreso con lo que has completado.</li>
    </ul>

    <h2>Qué no es</h2>
    <ul>
      <li><b>No es un título oficial</b> ni da créditos académicos.</li>
      <li><b>No incluye tutor ni corrección personal</b>: los proyectos los revisan otras personas que aprobaron el curso, con la rúbrica, y en los cursos de código cuentan las pruebas automáticas de la plantilla.</li>
      <li><b>No incluye los cursos externos</b> ni sus certificados.</li>
      <li><b>No garantiza un empleo.</b> Te da una base sólida y un portafolio; el resto depende de tu práctica, tu experiencia y el mercado.</li>
      <li><b>No es asesoramiento jurídico.</b> Los temas del Reglamento de IA y del RGPD explican la norma; para un caso concreto, consulta a un profesional.</li>
    </ul>

    <h2>Fuentes de los precios</h2>
    <p class="fine">Consultadas el 3 de diciembre de 2026: promoción de Año Nuevo 2026 de Coursera Plus para la zona euro; promoción mensual de agosto de 2026 para la zona euro; comparador de precios de thepivotwave.com (noviembre de 2026); Coursera Plus en dólares (59 $ al mes, 399 $ al año) y especializaciones desde 49 $ al mes; DeepLearning.AI Pro. No se pudo comprobar el precio en la página de pago desde España; por eso se da un rango. Supuesto de cambio: 1 $ ≈ 0,86 € (no verificado con el BCE).</p>
  </div>
</section>

<style>
  .precio{max-width:640px;margin-bottom:var(--sp-7)}
  .cifra{display:flex;align-items:baseline;gap:10px;margin:var(--sp-2) 0}
  .cifra b{font:800 var(--fs-4xl,3rem)/1 var(--font-disp)}
  .cifra span{color:var(--ink-2)}
  .dos{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,420px),1fr));gap:var(--sp-7)}
  .dos h2{font-size:var(--fs-xl);margin-bottom:var(--sp-3)}
  .lst{margin:var(--sp-3) 0;padding-left:1.2em;display:grid;gap:8px;color:var(--ink-2)}
  .lead2{color:var(--ink-2);max-width:72ch;margin:var(--sp-3) 0 var(--sp-5)}
  .rutas th,.rutas td{padding:10px 12px;vertical-align:top}
  .rutas .num{text-align:right;white-space:nowrap}
  .rutas tr.tuya th,.rutas tr.tuya td{background:var(--sel-bg)}
  .tu{font-weight:500;color:var(--link)}
  .cards{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,320px),1fr));gap:var(--sp-5);margin-top:var(--sp-6)}
  .cards h3{font-size:var(--fs-lg);margin-bottom:6px}
  .cards p{margin-top:8px;color:var(--ink-2)}
  .who{font-weight:600;color:var(--ink)!important}
  details summary{cursor:pointer;font-weight:600;margin-top:10px;min-height:32px}
  .fuente{font-size:var(--fs-xs);color:var(--muted)}
  .read h2{margin-top:var(--sp-6)}
  .read ul{padding-left:1.2em;display:grid;gap:6px}
  @media (forced-colors:active){.rutas tr.tuya th{outline:2px solid Highlight}}
</style>
