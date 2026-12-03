<!-- Privacidad (#privacidad): qué guarda la web, dónde, para qué, cuánto tiempo y cómo borrarlo o exportarlo. Solo hechos.
     La identidad y el contacto de la responsable del tratamiento quedan pendientes (bloque .pendiente-legal): no se inventan. -->
<script>
  import Cabecera from '../components/referencia/Cabecera.svelte';
  import {cuenta} from '../lib/cuenta.svelte.js';
  let {ruta} = $props();

  const QUE = [
    ['Sin cuenta', 'Tu avance (lecturas, laboratorios, cuestionarios, exámenes, semanas, ruta y ritmo) y tus notas se guardan solo en este navegador (almacenamiento local). No salen de tu dispositivo.'],
    ['Con cuenta', 'Tu email, tu contraseña (cifrada: nadie puede leerla), el nombre que escribas, tu avance y tus notas.'],
    ['Si compartes tu avance', 'Solo si activas «Compartir mi avance»: tu nombre, tu ruta, tu porcentaje de avance y cuántos cursos de tu ruta has completado, para quien gestiona el curso. No ve tus notas, tus respuestas, tus horas ni cuándo entras. Al desactivarlo, se borra al momento.'],
    ['Preferencias', 'El tema claro u oscuro se guarda solo en este navegador.']
  ];
</script>

<Cabecera titulo="Privacidad" lead="Qué guarda Elevate Academy, dónde, para qué y cómo lo borras. Sin cookies de seguimiento ni analítica." kicker="Elevate Academy · Tus datos" />

<section class="band">
  <div class="wrap">
    <div class="read decl">
      <div class="pendiente-legal" role="note" aria-labelledby="pl-t">
        <p id="pl-t"><b>Pendiente: identidad y contacto de la responsable del tratamiento.</b></p>
        <p>Aquí irán el nombre, el NIF y la forma de contacto de quien es responsable de estos datos, la base jurídica del tratamiento y la dirección de la autoridad de control a la que puedes reclamar (en España, la Agencia Española de Protección de Datos).</p>
      </div>

      <h2>Qué se guarda</h2>
      <dl class="lst">{#each QUE as [t, d]}<div><dt>{t}</dt><dd>{d}</dd></div>{/each}</dl>

      <h2>Dónde</h2>
      <p>Las cuentas y lo que guardan están en <b>Supabase</b>, un servicio de base de datos y autenticación, en servidores de la <b>Unión Europea (Irlanda)</b>. Cada persona solo puede leer y cambiar sus propios datos: lo impiden las reglas de la propia base de datos, no solo la web. La web se sirve como archivos estáticos desde GitHub Pages.</p>
      <p>Dentro de claude.ai la web no usa estas cuentas: el avance se guarda con tu cuenta de la plataforma, según sus condiciones.</p>

      <h2>Para qué</h2>
      <ul>
        <li>Guardar tu avance y tus notas, y que te sigan en cualquier dispositivo en el que entres.</li>
        <li>Enviarte los correos de la cuenta: confirmar tu email y recuperar tu contraseña. No enviamos publicidad.</li>
        <li>Si lo activas, que quien gestiona el curso pueda acompañar tu formación. No se usa para evaluar el desempeño.</li>
      </ul>

      <h2>Cuánto tiempo</h2>
      <p>Hasta que borras tu cuenta. Lo que se guarda solo en este navegador se queda hasta que lo borras tú o lo borra el navegador.</p>

      <h2>Cómo exportarlo y borrarlo</h2>
      <ul>
        <li><b>Exportar:</b> en <a href="#expediente/s-datos">Mi progreso, «Tus datos»</a>{cuenta.disponible ? ' o en «Tu cuenta»' : ''}, descarga una copia de tu avance y tus notas en un archivo .json.</li>
        <li><b>Borrar tu avance:</b> en «Tus datos» puedes borrar tu avance o todos tus datos, en este navegador y en tu cuenta.</li>
        <li><b>Borrar tu cuenta:</b> en <a href="#cuenta">Tu cuenta</a>, «Borrar mi cuenta» elimina tu cuenta y, con ella, todo lo que guarda: avance, notas, nombre y lo compartido. No se puede deshacer.</li>
        <li><b>Al salir</b> de tu cuenta eliges si se borra la copia de este navegador (recomendado en ordenadores compartidos).</li>
      </ul>

      <h2>Cookies y analítica</h2>
      <p>No hay cookies de seguimiento, ni analítica, ni publicidad, ni recursos de terceros que te sigan. Para mantener tu sesión abierta se guarda una clave en el almacenamiento local de este navegador, que se borra al salir.</p>

      <h2>Tus derechos</h2>
      <p>Puedes acceder a tus datos, corregirlos, llevártelos y borrarlos desde la propia web, como se explica arriba. Para cualquier otra petición, usa el contacto de la responsable del tratamiento indicado al principio.</p>
    </div>
  </div>
</section>

<style>
  .decl h2{font-size:var(--fs-xl);margin:var(--sp-7) 0 var(--sp-3)}
  .decl p,.decl li{max-width:68ch}
  .decl p+p{margin-top:var(--sp-3)}
  .decl ul{display:grid;gap:8px;padding-left:1.2em}
  .lst{display:grid;gap:var(--sp-4)}
  .lst dt{font-weight:700}
  .lst dd{margin:2px 0 0;color:var(--ink-2)}
  .pendiente-legal{padding:16px 18px;border-radius:var(--r-m);border:2px dashed var(--warn);background:var(--warn-bg);color:var(--ink)}
  .pendiente-legal p+p{margin-top:6px;font-size:var(--fs-sm)}
  @media (forced-colors:active){.pendiente-legal{border:2px dashed CanvasText}}
</style>
