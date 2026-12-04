<!-- Constancia de formación en IA (art. 4): rol, herramientas, normas internas y próxima revisión, y la descarga del registro
     en CSV o en documento imprimible (src/lib/alfabetizacion.js). Para equipos: combinar varios CSV en uno. Todo en este
     navegador (o en tu cuenta): no se envía a nadie. -->
<script>
  import Button from '../ui/Button.svelte';
  import {A, cu, g, pe, datos, estado, say} from '../../lib/store.svelte.js';
  import {ROLES_ALFA, CABECERA_ALFA, AVISO_DATOS, registroAlfabetizacion, aCSV, aHTML, combinarCSV} from '../../lib/alfabetizacion.js';
  const alfa = $derived(g('alfa') || {});
  let msg = $state('');
  const reg = () => {estado.rev; return registroAlfabetizacion({M: datos.M, cu, g, R: pe.P.R, ruta: cu.ROUTE().name})};
  const hoy = () => new Date().toISOString().slice(0, 10);
  const guardar = async (nombre, texto, mime) => {const r = await pe.saveFile(nombre, texto, mime); msg = r && r.msg ? r.msg : 'Descargado.'; say(msg)};
  const csv = () => guardar(`constancia-formacion-ia-${hoy()}.csv`, aCSV(reg()), 'text/csv;charset=utf-8');
  const html = () => guardar(`constancia-formacion-ia-${hoy()}.html`, aHTML(reg()), 'text/html;charset=utf-8');
  const combinar = async e => {
    const fs = [...e.currentTarget.files]; if (!fs.length) return;
    const textos = await Promise.all(fs.map(f => f.text()));
    const t = combinarCSV(textos); e.currentTarget.value = '';
    if (!t) {msg = 'Esos archivos no tienen filas.'; say(msg); return}
    guardar(`constancia-formacion-ia-equipo-${hoy()}.csv`, t, 'text/csv;charset=utf-8');
  };
  const n = $derived(reg().elementos.length);
</script>

<section class="band alfa" id="alfabetizacion" aria-labelledby="alfa-h">
  <div class="wrap">
    <div class="sec-h"><h2 id="alfa-h">Constancia de formación en IA</h2></div>
    <p class="tx">{CABECERA_ALFA} Sirve para documentar la alfabetización en IA del artículo 4 en tu organización: tu rol, el itinerario que sigues y lo que has completado ({n} {n === 1 ? 'elemento' : 'elementos'} hasta hoy).</p>
    <div class="frm">
      <div class="f">
        <label for="alfa-rol">Tu rol</label>
        <select id="alfa-rol" value={alfa.rol || ''} onchange={e => A.setAlfa('rol', e.currentTarget.value)}>
          <option value="">Elige tu rol</option>
          {#each Object.entries(ROLES_ALFA) as [k, [t, h]]}<option value={k}>{t}{h ? ` (itinerario de unas ${String(h).replace('.', ',')} h)` : ''}</option>{/each}
        </select>
      </div>
      <div class="f">
        <label for="alfa-herr">Herramientas de IA que usas</label>
        <input id="alfa-herr" type="text" maxlength="300" value={alfa.herramientas || ''} oninput={e => A.setAlfa('herramientas', e.currentTarget.value)} placeholder="Por ejemplo, un asistente de chat y un transcriptor de reuniones" />
      </div>
      <div class="f">
        <label for="alfa-normas">Normas internas aceptadas (versión y fecha)</label>
        <input id="alfa-normas" type="text" maxlength="200" value={alfa.normas || ''} oninput={e => A.setAlfa('normas', e.currentTarget.value)} />
      </div>
      <div class="f">
        <label for="alfa-rev">Próxima revisión</label>
        <input id="alfa-rev" type="date" value={alfa.revision || ''} onchange={e => A.setAlfa('revision', e.currentTarget.value)} aria-describedby="alfa-rev-h" />
        <p class="fine" id="alfa-rev-h">Si la dejas vacía, un año después de hoy.</p>
      </div>
    </div>
    <p class="fine av">{AVISO_DATOS} El nombre es el de tu documento de progreso. Nunca decimos que tengas un «nivel suficiente»: decides tú, con tu organización.</p>
    <div class="acts">
      <Button variant="secondary" onclick={csv}>Descargar el registro (CSV)</Button>
      <Button variant="secondary" onclick={html}>Descargar el documento imprimible</Button>
      <label class="comb"><span>Combinar los CSV de tu equipo</span><input type="file" accept=".csv,text/csv" multiple onchange={combinar} /></label>
    </div>
    {#if msg}<p class="fine" role="status">{msg}</p>{/if}
  </div>
</section>

<style>
  .alfa{border-top:1px solid var(--rule)}
  .tx{max-width:80ch;color:var(--ink-2)}
  .frm{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,260px),1fr));gap:var(--sp-4);margin:var(--sp-5) 0 var(--sp-3);max-width:960px}
  .f{display:grid;gap:6px;align-content:start}
  .f label{font-weight:700;font-size:var(--fs-sm)}
  input,select{width:100%;min-height:44px;font:inherit;padding:8px 12px;border:1.5px solid var(--rule-strong);border-radius:var(--r-m);background:var(--card);color:var(--ink)}
  .av{max-width:80ch}
  .acts{display:flex;flex-wrap:wrap;gap:10px;align-items:center;margin-top:var(--sp-4)}
  .comb{display:inline-flex;flex-wrap:wrap;align-items:center;gap:8px;font-size:var(--fs-sm);font-weight:600}
  .comb input{width:auto;min-height:0;border:0;padding:0;background:none}
</style>
