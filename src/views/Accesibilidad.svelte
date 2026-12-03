<!-- Declaración de accesibilidad (#accesibilidad), actualizada a la versión 6. Vista de herramienta: cabecera compacta sin
     ilustración, resumen en tres datos y la declaración en columna de lectura. -->
<script>
  import Cabecera from '../components/referencia/Cabecera.svelte';
  let {ruta} = $props();
  const RESUELTO = [
    ['Navegación', 'Enlace para saltar al contenido, un único título principal por página, título del documento por vista y foco en ese título al cambiar de página. «Atrás» conserva la posición y la pestaña elegida.'],
    ['Teclado', 'Todo se puede usar con teclado: menús, pestañas, hojas laterales, cuestionarios, laboratorios y gráficos. Los puntos de los gráficos se recorren con las flechas.'],
    ['Lectores de pantalla', 'Región viva para los avisos (guardado, correcciones, resultados de los laboratorios), estados con texto además de color, pestañas y grupos de opciones con sus roles, y la página actual marcada con aria-current.'],
    ['Gráficos', 'La línea temporal, el calendario del Reglamento y los gráficos de los laboratorios tienen tooltip al pasar el puntero o al enfocar, y una tabla o lista equivalente. En móvil, la línea temporal es vertical.'],
    ['Color y contraste', 'Texto a 4,5:1 o más en los dos temas; bordes, pistas de las barras y foco a 3:1 o más. La respuesta correcta y lo aprobado van en verde con icono, distinto de la selección y de la marca. Modo de colores forzados de Windows: progreso, pestaña activa y elemento actual siguen visibles.'],
    ['Ampliación y movimiento', 'Sin desplazamiento horizontal desde 320 px y con el texto al 200 %. Las transiciones se apagan si pides reducir el movimiento, y los momentos de cierre no tienen animaciones invasivas.'],
    ['Tamaño de los objetivos', 'Botones y enlaces de control de 44 px de alto (40 px en barras compactas) y, como mínimo, 24 × 24 px en enlaces dentro de tablas.']
  ];
  const LIMITES = [
    ['Laboratorios', 'La red neuronal en vivo dibuja sus regiones en un lienzo: se describen en texto por zonas, no punto a punto. En «Descenso de gradiente» elegir el punto de partida haciendo clic en la curva tiene su equivalente en un deslizador.'],
    ['Figuras de los apuntes', 'Algunas figuras de los apuntes solo tienen su pie como alternativa; las que muestran datos tienen tabla.'],
    ['Pruebas', 'Las preguntas son de opción múltiple y no tienen límite de tiempo. Los cuestionarios calificados y el examen final no se corrigen hasta enviarlos, así que no anuncian cada respuesta.'],
    ['Contenido de terceros', 'Los cursos, vídeos y documentos externos (Coursera, YouTube y otros) no dependen de nosotros y pueden no ser accesibles. Algunos vídeos solo tienen subtítulos en inglés.'],
    ['Descargas', 'El cuaderno de Colab se descarga comprimido en .zip y los apuntes en Markdown. El documento de progreso en .html no se ha revisado con lectores de pantalla.']
  ];
</script>

<Cabecera titulo="Declaración de accesibilidad" lead="Queremos que cualquier persona pueda estudiar en Elevate Academy, con o sin tecnologías de apoyo. Esto es lo que cumplimos y lo que todavía no." kicker="Versión 6 · diciembre de 2026" />

<section class="band">
  <div class="wrap">
    <dl class="res">
      <div><dt>Objetivo</dt><dd>WCAG 2.2, nivel AA, y EN 301 549</dd></div>
      <div><dt>Estado</dt><dd>Parcialmente conforme</dd></div>
      <div><dt>Última revisión</dt><dd><time datetime="2026-12-03">3 de diciembre de 2026</time></dd></div>
    </dl>
    <div class="read decl">
      <h2>Estado de cumplimiento</h2>
      <p><b>Parcialmente conforme.</b> La mayor parte del sitio cumple el nivel AA, pero quedan las barreras conocidas que se listan más abajo. La versión 6 rehízo la web completa (Svelte 5) y aplicó la revisión de cinco especialistas en experiencia de usuario, interfaz, visualización de datos, frontend y aprendizaje.</p>

      <h2>Qué mejora la versión 6</h2>
      <dl class="lst">{#each RESUELTO as [t, d]}<div><dt>{t}</dt><dd>{d}</dd></div>{/each}</dl>

      <h2>Limitaciones conocidas</h2>
      <dl class="lst lim">{#each LIMITES as [t, d]}<div><dt>{t}</dt><dd>{d}</dd></div>{/each}</dl>

      <h2>Cómo se ha evaluado</h2>
      <p>Revisión experta con pruebas automáticas y manuales: navegación solo con teclado, árbol de accesibilidad del navegador, modo de colores forzados, zoom y texto al 200 %, movimiento reducido, temas claro y oscuro y anchos de 320 a 1440 px.</p>

      <h2>Fecha</h2>
      <p>Declaración preparada el 3 de diciembre de 2026 para la versión 6. Se revisará cada vez que cambie el sitio de forma importante y, como mínimo, una vez al año.</p>

      <h2>Contacto</h2>
      <p>Si encuentras una barrera o necesitas un contenido en otro formato, podrás comunicarlo por el canal de contacto, <b>pendiente de publicar</b>. Mientras tanto, esta declaración recoge los problemas conocidos.</p>
    </div>
  </div>
</section>

<style>
  .res{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:var(--sp-4);margin:0 0 var(--sp-7)}
  .res div{padding:var(--sp-4) var(--sp-5);border-radius:var(--r-l);background:var(--surf);border:1px solid var(--rule)}
  .res dt{font-size:var(--fs-xs);font-weight:700;letter-spacing:.06em;text-transform:uppercase;color:var(--muted)}
  .res dd{margin:6px 0 0;font:700 var(--fs-lg)/1.3 var(--font-disp)}
  .decl h2{font-size:var(--fs-2xl);margin:var(--sp-7) 0 var(--sp-3)}
  .decl h2:first-child{margin-top:0}
  .decl p{color:var(--ink-2);max-width:68ch}
  .lst{margin:0;display:grid;gap:0}
  .lst div{padding:var(--sp-3) 0 var(--sp-3) var(--sp-4);border-left:3px solid var(--ok);margin-bottom:var(--sp-2)}
  .lim div{border-left-color:var(--warn)}
  .lst dt{font-weight:700}
  .lst dd{margin:4px 0 0;color:var(--ink-2);font-size:var(--fs-sm)}
  @media (max-width:700px){.res{grid-template-columns:minmax(0,1fr)}}
  @media (forced-colors:active){.lst div{border-left-color:CanvasText}.res div{border:1px solid CanvasText}}
</style>
