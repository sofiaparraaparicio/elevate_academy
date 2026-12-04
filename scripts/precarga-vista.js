/* Plugin de Vite: precarga desde index.html el fragmento de la vista pedida por el hash (y, en el reproductor, los apuntes
   del curso), en paralelo con el núcleo. Ahorra un viaje de red en la primera carga (LCP en 3G).
   No cambia nada si el hash no se reconoce: la vista se carga igual con import() dinámico. */
import path from 'node:path';

export default function precargaVista() {
  return {
    name: 'elevate-precarga-vista',
    apply: 'build',
    transformIndexHtml: {
      order: 'post',
      handler(html, ctx) {
        if (!ctx.bundle) return html;
        const chunks = Object.values(ctx.bundle).filter(c => c.type === 'chunk');
        const byFile = new Map(chunks.map(c => [c.fileName, c]));
        const deps = f => {const out = new Set(), st = [f]; while (st.length) {const x = st.pop(); if (out.has(x)) continue; out.add(x); const c = byFile.get(x); if (c) st.push(...c.imports); const css = c && c.viteMetadata && c.viteMetadata.importedCss; if (css) css.forEach(y => out.add(y))} return [...out]};
        const entry = chunks.find(c => c.isEntry), core = new Set(entry ? deps(entry.fileName) : []);
        const V = {}, AP = {};
        for (const c of chunks) {
          const id = c.facadeModuleId || '';
          let m = /src\/views\/(\w+)\.svelte$/.exec(id);
          /* la vista y, si los pide al cargarse, sus datos (estado, glosario, biblioteca; no los apuntes) */
          if (m) V[m[1]] = [...deps(c.fileName), ...c.dynamicImports.filter(f => /src\/data\/(?!apuntes)/.test(byFile.get(f)?.facadeModuleId || '')).flatMap(deps)].filter((f, i, a) => !core.has(f) && a.indexOf(f) === i);
          m = /src\/data\/apuntes\/(m\d+)\.js$/.exec(id); if (m) AP[m[1]] = [c.fileName];
        }
        const script = `<script>(function(){try{var V=${JSON.stringify(V)},A=${JSON.stringify(AP)},O={leccion:'Estado',caduca:'Estado',estado:'Estado',top:'Inicio',inicio:'Inicio',semana:'Inicio',itinerario:'Plan',programa:'Plan',plan:'Plan',laboratorio:'Laboratorio',glosario:'Glosario',biblioteca:'Biblioteca',expediente:'Expediente',accesibilidad:'Accesibilidad',ui:'UI',incluye:'Incluye',revisar:'Revisar',verificar:'Verificar',admin:'Admin'};
var h=decodeURIComponent(location.hash.slice(1)),p=h.split('/'),v=O[p[0]||'inicio'],f=[],m=/^(?:modulo-|m)(\\d)$/.exec(p[0]);
if(m){if(p.length>2||(p[1]&&!/^(info|calificaciones|notas|recursos|s-|i-)/.test(p[1]))){v='Player';f=f.concat(A['m'+m[1]]||[])}else v='Curso'}else if(/^lab-/.test(p[0]))v='Lab';
f=f.concat(V[v]||V.Inicio||[]);f.forEach(function(x){var l=document.createElement('link');if(/\\.css$/.test(x)){l.rel='preload';l.as='style'}else l.rel='modulepreload';l.crossOrigin='';l.href='./'+x;document.head.appendChild(l)})}catch(e){}})()</script>`;
        return html.replace('<script type="module"', script + '\n<script type="module"');
      }
    }
  };
}
