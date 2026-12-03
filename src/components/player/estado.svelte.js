/* Estado compartido entre el contenido del reproductor y su barra inferior (solo del reproductor).
   - intento: durante un cuestionario calificado o un examen, {respondidas, total, enviar(), aviso} → la barra muestra
     «3 de 5 respondidas · Enviar» y «Siguiente» pasa a terciario.
   - propio: el contenido tiene su propio botón principal («Seguir», «Empezar el cuestionario», «Abrir en…»): el
     «Siguiente» de la barra pasa a secundario (un solo primario por pantalla).
   - leido: avance de la lectura (0–1), raya fina en el borde de la barra.
   - escritorio: ancho con índice lateral fijo (≥ 1000 px); por debajo, el índice va en una hoja. */
export const ESCRITORIO = '(min-width: 1000px)';
export const pl = $state({intento: null, propio: false, leido: 0, escritorio: typeof matchMedia !== 'undefined' ? matchMedia(ESCRITORIO).matches : true});
if (typeof matchMedia !== 'undefined') matchMedia(ESCRITORIO).addEventListener('change', ev => {pl.escritorio = ev.matches});
