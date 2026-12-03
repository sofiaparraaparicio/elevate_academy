/* Generado por scripts/convertir.mjs a partir de la v5. No lo edites a mano: edita el origen y vuelve a convertir. */
/* eslint-disable */
/* v6 · arreglos de visualización (revisión visual-03) aplicados sobre el código convertido: ver «v6:» en los comentarios.
   Si se vuelve a ejecutar convertir.mjs, hay que reaplicarlos (parche en scratchpad/v6/referencia/vendor-v6.patch). */
/* Bloques de los apuntes y figuras dibujadas */
/* los apuntes (js/apuntes/mN.js, con defer) se registran en este objeto: figs.js se carga antes */
window.APUNTES=window.APUNTES||{};
(() => {
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
window.esc=esc;
/* dibuja con ResizeObserver; devuelve el observador para poder pararlo */
const live=(host,draw)=>{const ro=new ResizeObserver(()=>{if(host.isConnected)draw()});ro.observe(host);return ro};
window.live=live;
const fmt=(n,d=2)=>n.toLocaleString('es-ES',{maximumFractionDigits:d,minimumFractionDigits:0});
window.fmt=fmt;

/* ---------- bloques ---------- */
const steps=a=>a.map(s=>{const [t,d]=String(s).split('|');return `<li><b>${t}</b>${d?`<span>${d}</span>`:''}</li>`}).join('');
const cap=c=>c?`<figcaption>${c}</figcaption>`:'';
const plain=h=>String(h).replace(/<[^>]*>/g,'').replace(/&nbsp;/g,' ').replace(/&amp;/g,'&').replace(/&lt;/g,'<').replace(/&gt;/g,'>').trim();
const codeLabel=lg=>/^py(thon)?$/i.test(lg)?'Código Python':/^sql$/i.test(lg)?'Código SQL':/^(bash|sh|shell)$/i.test(lg)?'Órdenes de terminal':lg&&lg!=='text'?'Código '+lg:'Bloque de texto';
/* resaltado de Python: un solo recorrido con una expresión regular; todo el texto se escapa */
const PYK=new Set('False None True and as assert async await break class continue def del elif else except finally for from global if import in is lambda nonlocal not or pass raise return try while with yield match case'.split(' '));
const PYB=new Set('print len range enumerate zip map filter sum min max abs round sorted list dict set tuple int float str bool open isinstance super type any all next iter reversed format input'.split(' '));
const hlPy=src=>{const re=/(#[^\n]*)|([rRbBfFuU]{0,2}(?:"""[\s\S]*?"""|'''[\s\S]*?'''|"(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*'))|(@[A-Za-z_][\w.]*)|(\b(?:0[xX][\da-fA-F_]+|\d[\d_]*\.?\d*(?:[eE][+-]?\d+)?j?)\b)|([A-Za-z_]\w*)/g;
 src=String(src);let o='',last=0,m,prev='';
 while((m=re.exec(src))){o+=esc(src.slice(last,m.index));const t=m[0];let c='';
  if(m[1])c='c';else if(m[2])c='s';else if(m[3])c='d';else if(m[4])c='n';
  else if(PYK.has(t))c='k';else if(prev==='def'||prev==='class')c='f';else if(PYB.has(t)&&src[re.lastIndex]==='(')c='b';
  o+=c?`<span class="${c}">${esc(t)}</span>`:esc(t);prev=m[5]?t:'';last=re.lastIndex}
 return o+esc(src.slice(last))};
window.hlPy=hlPy;
const R={
 p:b=>`<p>${b[1]}</p>`,
 h:b=>`<h4 class="ap-h">${b[1]}</h4>`,
 f:b=>`<div class="formula">${b[2]?`<span class="f-l">${b[2]}</span>`:''}<div class="f-b">${b[1]}</div></div>`,
 code:b=>{const lg=String(b[1]||'');return `<div class="code"><div class="code-h"><span>${esc(lg||'código')}</span><button type="button" class="copy">Copiar</button></div><pre data-label="${esc(codeLabel(lg))}"><code data-lang="${esc(lg)}">${/^py(thon)?$/i.test(lg)?hlPy(b[2]):esc(b[2])}</code></pre></div>`},
 ul:b=>`<ul class="ap-l">${b[1].map(x=>`<li>${x}</li>`).join('')}</ul>`,
 ol:b=>`<ol class="ap-l">${b[1].map(x=>`<li>${x}</li>`).join('')}</ol>`,
 nota:b=>`<aside class="nota"><p class="nota-k">${b[2]||'Idea clave'}</p><p>${b[1]}</p></aside>`,
 ej:b=>`<div class="ej"><p class="ej-k">Ejemplo resuelto</p><h4>${b[1]}</h4><div>${b[2]}</div></div>`,
 ex:b=>`<div class="ex"><p><b>Ejercicio.</b> ${b[1]}</p><details><summary>Ver la solución</summary><div class="sol">${b[2]}</div></details></div>`,
 flow:b=>`<figure class="dg flow"><ol>${steps(b[1])}</ol>${cap(b[2])}</figure>`,
 loop:b=>`<figure class="dg flow loop"><ol>${steps(b[1])}</ol><div class="back" aria-hidden="true"><span>y vuelta a empezar</span></div>${cap(b[2])}</figure>`,
 /* v6: si el pie habla de inclusión («contenida», ⊃), cajas anidadas; si no, capas con una rampa ordinal real */
 stack:b=>{const inc=/contenid|⊃/i.test(b[2]||'');if(inc){const it=b[1].map(x=>String(x).split('|'));const nest=k=>k>=it.length?'':`<div class="nest-b" style="--p:${8+k*10}%"><p class="nest-l"><b>${it[k][0]}</b>${it[k][1]?`<span>${it[k][1]}</span>`:''}</p>${nest(k+1)}</div>`;return `<figure class="dg stack nest">${nest(0)}${cap(b[2])}</figure>`}
  const n=b[1].length;return `<figure class="dg stack capas"><ol>${b[1].map((s,i)=>{const [t,d]=String(s).split('|');return `<li style="--k:${(n-i)/n}"><b>${t}</b>${d?`<span>${d}</span>`:''}</li>`}).join('')}</ol>${cap(b[2])}</figure>`},
 compare:b=>`<figure class="dg compare" style="--n:${b[1].length}"><div class="cmp">${b[1].map(([t,items])=>`<div><h4>${t}</h4><ul>${items.map(i=>`<li>${i}</li>`).join('')}</ul></div>`).join('')}</div>${cap(b[2])}</figure>`,
 table:b=>{const hs=b[1].map(plain);return `<figure class="dg"><div class="scroll" data-label="Tabla: ${esc(hs.join(', ').slice(0,80))}"><table class="tbl stk"><thead><tr>${b[1].map(h=>`<th scope="col">${h}</th>`).join('')}</tr></thead><tbody>${b[2].map(r=>`<tr>${r.map((c,i)=>`<td data-l="${esc(hs[i]||'')}">${c}</td>`).join('')}</tr>`).join('')}</tbody></table></div>${cap(b[3])}</figure>`},
 fig:b=>`<figure class="dg"><div class="fig-m" data-fig="${esc(b[1])}"></div>${cap(b[2])}</figure>`,
 lab:b=>`<div class="lab" data-lab="${esc(b[1])}"></div>`
};
window.renderBlocks=bl=>(bl||[]).map(b=>R[b[0]]?R[b[0]](b):'').join('');
/* etiquetas de las tablas apiladas en móvil para las tablas que aún no traen data-l (las de app.js) */
const stkLabels=root=>{(root||document).querySelectorAll('.stk td:not([data-l])').forEach(c=>{let i=0,p=c;while((p=p.previousElementSibling))i+=p.colSpan||1;const t=c.closest('table'),hr=t&&(t.tHead&&t.tHead.rows[0]?t.tHead.rows[0]:t.rows[0]);const h=hr&&hr.cells[i];c.dataset.l=h&&h.parentNode!==c.parentNode?h.textContent.trim():''})};
window.stkLabels=stkLabels;
/* bloques de código y tablas que desbordan: enfocables con teclado y con nombre */
const scrollRegions=root=>{const seen={};(root||document).querySelectorAll('.code pre,.dg .scroll').forEach(el=>{const over=el.scrollWidth>el.clientWidth+1;
 if(over){const base=el.dataset.label||(el.matches('pre')?'Código':'Tabla'),n=seen[base]=(seen[base]||0)+1;el.tabIndex=0;el.setAttribute('role','region');el.setAttribute('aria-label',n>1?`${base} (${n})`:base)}
 else if(el.hasAttribute('tabindex')){el.removeAttribute('tabindex');el.removeAttribute('role');el.removeAttribute('aria-label')}})};
window.scrollRegions=scrollRegions;
let srT=0;addEventListener('resize',()=>{clearTimeout(srT);srT=setTimeout(()=>scrollRegions(document.getElementById('view')),200)});
window.mountAll=root=>{
 stkLabels(root);requestAnimationFrame(()=>scrollRegions(root));
 root.querySelectorAll('.fig-m[data-fig]').forEach(el=>{const f=FIGS[el.dataset.fig];if(f&&!el.dataset.on){el.dataset.on=1;try{f(el)}catch(e){el.textContent='No se pudo dibujar esta figura.'}}});
 root.querySelectorAll('.lab[data-lab]').forEach(el=>{const f=window.LABS&&LABS[el.dataset.lab];if(f&&!el.dataset.on){el.dataset.on=1;try{f(el)}catch(e){el.textContent='No se pudo cargar este laboratorio.'}}});
};

/* ---------- figuras ---------- */

/* ---------- v6: capa de tooltip y foco para los gráficos ----------
   chartTip(caja, puntos, opciones): caja = contenedor posicionado del SVG; puntos() → [{x, y, t}] en px de la caja (t en HTML seguro).
   Puntero: el punto más cercano (por x o en 2D, zona activa de 24 px o más). Teclado: la caja recibe el foco (Tab) y las flechas
   recorren los puntos; el valor se anuncia en una región viva. Escape lo oculta. */
const chartTip=(box,pts,o={})=>{if(box._ct)return box._ct;const mode=o.mode||'x',lim=o.lim||(mode==='xy'?26:48);
 const tip=document.createElement('div');tip.className='ctip';tip.hidden=true;tip.setAttribute('aria-hidden','true');
 const dot=document.createElement('i');dot.className='cdot';dot.hidden=true;dot.setAttribute('aria-hidden','true');
 const lv=document.createElement('p');lv.className='sr';lv.setAttribute('aria-live','polite');box.append(tip,dot,lv);
 box.tabIndex=0;box.dataset.ctip='';box.setAttribute('role','group');box.setAttribute('aria-label',(o.label||'Gráfico')+'. Usa las flechas para recorrer los valores.');
 let idx=-1,t0=0;const P=()=>{try{return pts()||[]}catch(e){return[]}};
 const hide=()=>{tip.hidden=true;dot.hidden=true};
 const show=(i,say)=>{const A=P();if(!A.length){hide();return}i=Math.max(0,Math.min(A.length-1,i));idx=i;const p=A[i],W=box.clientWidth;
  dot.hidden=false;dot.style.left=p.x+'px';dot.style.top=p.y+'px';tip.hidden=false;if(tip._h!==p.t){tip._h=p.t;tip.innerHTML=p.t}
  const tw=tip.offsetWidth||160;tip.style.left=Math.max(tw/2+2,Math.min(W-tw/2-2,p.x))+'px';tip.style.top=p.y+'px';tip.classList.toggle('below',p.y<(tip.offsetHeight||40)+18);
  if(say){clearTimeout(t0);t0=setTimeout(()=>{lv.textContent=plain(p.t)},120)}};
 const near=e=>{const r=box.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top,A=P();let b=-1,bd=1e9;A.forEach((p,i)=>{const d=mode==='xy'?Math.hypot(p.x-x,p.y-y):Math.abs(p.x-x)+(o.ydist?Math.abs(p.y-y)*.25:0);if(d<bd){bd=d;b=i}});return bd<=lim?b:-1};
 box.addEventListener('pointermove',e=>{const b=near(e);if(b>=0)show(b);else if(document.activeElement!==box)hide()});
 box.addEventListener('pointerdown',e=>{if(e.pointerType!=='mouse'){const b=near(e);if(b>=0)show(b)}});
 box.addEventListener('pointerleave',()=>{if(document.activeElement!==box)hide()});
 box.addEventListener('focus',()=>{const A=P();if(A.length)show(idx<0||idx>=A.length?A.length-1:idx,true)});
 box.addEventListener('blur',hide);
 box.addEventListener('keydown',e=>{const A=P();if(!A.length)return;const d={ArrowRight:1,ArrowUp:1,ArrowLeft:-1,ArrowDown:-1}[e.key];
  if(d){e.preventDefault();show((idx<0?A.length-1:idx)+d,true)}else if(e.key==='Home'){e.preventDefault();show(0,true)}else if(e.key==='End'){e.preventDefault();show(A.length-1,true)}else if(e.key==='Escape')hide()});
 return box._ct={refresh:()=>{if(!tip.hidden&&idx>=0)show(idx)},hide}};
window.chartTip=chartTip;
/* tabla alternativa plegada: «Ver los datos en una tabla» */
const altTable=(cap,heads,rows,sum='Ver los datos en una tabla')=>`<details class="alt-t"><summary>${sum}</summary><div class="scroll"><table class="lab-tbl alt-tb"><caption>${cap}</caption><thead><tr>${heads.map(h=>`<th scope="col">${h}</th>`).join('')}</tr></thead><tbody>${rows.map(r=>`<tr>${r.map((c,i)=>i?`<td>${c}</td>`:`<th scope="row">${c}</th>`).join('')}</tr>`).join('')}</tbody></table></div></details>`;
window.altTable=altTable;
/* número a la española con decimales fijos */
const nf=(n,d=0)=>{let s=Number(n).toLocaleString('es-ES',{minimumFractionDigits:d,maximumFractionDigits:d,useGrouping:false});if(/^-0([,.]0*)?$/.test(s))s=s.slice(1);return s.replace('-','−')};
window.nf=nf;
/* estilos de visualización de la v6 (sistema común: series, estados, neutros; sin degradados en marcas de datos) */
const DVCSS=`
.ctip{position:absolute;z-index:6;pointer-events:none;transform:translate(-50%,calc(-100% - 12px));width:max-content;max-width:min(260px,80vw);padding:6px 10px;border-radius:var(--r-m);background:var(--band);color:#fff;border:1px solid var(--rule-strong);font:500 var(--fs-xs)/1.45 var(--font-text);box-shadow:var(--elev-2);text-align:left}
.ctip.below{transform:translate(-50%,14px)}
.ctip b{font-family:var(--font-mono);font-weight:600;color:#7fd8ff}
.cdot{position:absolute;z-index:5;width:12px;height:12px;margin:-6px 0 0 -6px;border-radius:50%;border:2.5px solid var(--ink);background:var(--bg);pointer-events:none}
[data-ctip]{cursor:crosshair}
[data-ctip]:focus-visible{outline:3px solid var(--focus);outline-offset:3px;border-radius:var(--r-s)}
details.alt-t{margin-top:10px;font-size:var(--fs-sm)}
details.alt-t summary{cursor:pointer;color:var(--link);font-weight:600;min-height:40px;display:flex;align-items:center}
.alt-tb th[scope=row]{font-weight:600;text-align:left}
:root .dg.stack.nest{display:block}
.nest-b{border:1px solid var(--line);border-radius:var(--r-l);padding:12px 14px 14px;background:color-mix(in srgb,var(--accent-fill) var(--p),var(--card))}
.nest-b .nest-b{margin-top:10px}
.nest-l{display:flex;flex-wrap:wrap;gap:2px 12px;align-items:baseline}
.nest-l b{font:700 var(--fs-md)/1.3 var(--font-disp);color:var(--ink)}
.nest-l span{font-size:var(--fs-sm);color:var(--ink-2)}
:root .dg.stack.capas li,:root .dg.stack.capas li:nth-child(n){background:var(--card);color:var(--ink);border:1px solid var(--rule);padding-left:22px;box-shadow:inset 7px 0 0 color-mix(in srgb,var(--accent-fill) calc(12% + var(--k) * 88%),var(--card))}
:root .dg.stack.capas li span,:root .dg.stack.capas li:first-child span{color:var(--ink-2)}
:root .cm-g .ok{background:var(--ok-bg);color:var(--ink);box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--ok) 40%,transparent)}
:root .cm-g .ko{background:var(--err-bg);color:var(--ink);box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--err) 40%,transparent)}
.cm-g .ic{font-style:normal;font-weight:700;font-size:var(--fs-xs)}
.cm-g .ok .ic{color:var(--ok)}.cm-g .ko .ic{color:var(--err)}
:root .split .va,:root .cvx .va{background:var(--cyan2)}
:root .legend i.va{background:var(--cyan2)}
:root .split .sp-bar .va{color:#0B1320}
.act-k{display:flex;flex-wrap:wrap;gap:4px 18px;font-size:var(--fs-xs);color:var(--muted);margin-top:8px}
.fx-l{font:600 12px var(--font-mono);fill:var(--ink-2)}
.ref{stroke:var(--line);stroke-width:1;stroke-dasharray:3 4}
@media (forced-colors:active){.nest-b{border-color:CanvasText}.ctip{border:1px solid CanvasText}.cdot{border-color:Highlight}}
`;
if(!document.getElementById('v6-dv-css')){const st=document.createElement('style');st.id='v6-dv-css';st.textContent=DVCSS;document.head.appendChild(st)}
const FIGS={};
FIGS.mlprog=el=>{el.innerHTML=`<div class="mlprog">
<div class="mp-row"><p class="mp-k">Programación clásica</p><div class="mp-f"><span class="chip">Datos</span><i>+</i><span class="chip">Reglas</span><i>→</i><span class="chip dk">Programa</span><i>→</i><span class="chip ac">Respuestas</span></div></div>
<div class="mp-row"><p class="mp-k">Machine learning</p><div class="mp-f"><span class="chip">Datos</span><i>+</i><span class="chip ac">Respuestas</span><i>→</i><span class="chip dk">Aprendizaje</span><i>→</i><span class="chip">Reglas: el modelo</span></div></div></div>`};

FIGS.split=el=>{const row=i=>`<div class="cv-r"><span>Ronda ${i+1}</span><div class="cvx">${[0,1,2,3,4].map(j=>`<i class="${j===i?'va':'tr'}"></i>`).join('')}</div></div>`;
 el.innerHTML=`<div class="split"><div class="sp-bar"><span class="tr" style="width:70%">70 %</span><span class="va" style="width:15%">15 %</span><span class="te" style="width:15%">15 %</span></div>
<div class="legend"><span><i class="tr"></i>Entrenamiento: ajusta los parámetros</span><span><i class="va"></i>Validación: elige modelo e hiperparámetros</span><span><i class="te"></i>Test: se mira una sola vez, al final</span></div>
<p class="sp-k">Validación cruzada de 5 particiones sobre los datos de entrenamiento: cada ronda valida con una parte distinta y se promedian los 5 resultados.</p>${[0,1,2,3,4].map(row).join('')}</div>`};

FIGS.confusion=el=>{el.innerHTML=`<div class="cm"><div class="cm-g">
<span></span><b class="cm-h">Predicho positivo</b><b class="cm-h">Predicho negativo</b>
<b class="cm-v">Real positivo</b><span class="ok"><b>40</b><i class="ic" aria-hidden="true">✓</i>verdaderos positivos</span><span class="ko"><b>5</b><i class="ic" aria-hidden="true">✕</i>falsos negativos</span>
<b class="cm-v">Real negativo</b><span class="ko"><b>10</b><i class="ic" aria-hidden="true">✕</i>falsos positivos</span><span class="ok"><b>45</b><i class="ic" aria-hidden="true">✓</i>verdaderos negativos</span></div>
<dl class="cm-m"><div><dt>Exactitud</dt><dd>(40 + 45) / 100 = <b>0,85</b></dd></div><div><dt>Precisión</dt><dd>40 / (40 + 10) = <b>0,80</b></dd></div><div><dt>Recall</dt><dd>40 / (40 + 5) ≈ <b>0,89</b></dd></div><div><dt>F1</dt><dd>2 · 0,80 · 0,89 / (0,80 + 0,89) ≈ <b>0,84</b></dd></div></dl></div>`};

FIGS.vectors=el=>{el.innerHTML=`<div class="fbox" style="height:300px"><svg aria-hidden="true" focusable="false"></svg></div><ul class="calc"><li>a · b = 3·4 + 2·1 = <b>14</b></li><li>‖a‖ = √13 ≈ 3,61 y ‖b‖ = √17 ≈ 4,12</li><li>cos θ = 14 / (3,61 · 4,12) ≈ <b>0,94</b>, así que θ ≈ 19,7°</li></ul>`;
 const s=el.querySelector('svg');live(s.parentNode,()=>{const W=s.clientWidth,H=s.clientHeight,m=36,sc=Math.min((W-2*m)/5.2,(H-2*m)/3.2),ox=m+Math.max(0,(W-2*m-5.2*sc)/2),oy=H-m;
  const X=x=>ox+x*sc,Y=y=>oy-y*sc;let o='';
  for(let i=0;i<=5;i++)o+=`<line x1="${X(i)}" y1="${Y(0)}" x2="${X(i)}" y2="${Y(3)}" class="gl"/>`;for(let j=0;j<=3;j++)o+=`<line x1="${X(0)}" y1="${Y(j)}" x2="${X(5)}" y2="${Y(j)}" class="gl"/>`;
  o+=`<line x1="${X(0)}" y1="${Y(0)}" x2="${X(5.1)}" y2="${Y(0)}" class="ax"/><line x1="${X(0)}" y1="${Y(0)}" x2="${X(0)}" y2="${Y(3.1)}" class="ax"/>`;
  const px=14/17*4,py=14/17;
  o+=`<line x1="${X(0)}" y1="${Y(0)}" x2="${X(px)}" y2="${Y(py)}" class="proj"/><line x1="${X(3)}" y1="${Y(2)}" x2="${X(px)}" y2="${Y(py)}" class="dash"/>`;
  const ar=(x,y,c)=>{const a=Math.atan2(-(Y(y)-Y(0)),X(x)-X(0)),x2=X(x),y2=Y(y),l=11;return `<line x1="${X(0)}" y1="${Y(0)}" x2="${x2-6*Math.cos(a)}" y2="${y2+6*Math.sin(a)}" class="${c}" stroke-width="3.5"/><polygon class="${c}f" points="${x2},${y2} ${x2-l*Math.cos(a-.4)},${y2+l*Math.sin(a-.4)} ${x2-l*Math.cos(a+.4)},${y2+l*Math.sin(a+.4)}"/>`};
  o+=ar(4,1,'vb')+ar(3,2,'va');
  const r=sc*.9,a1=Math.atan2(1,4),a2=Math.atan2(2,3);o+=`<path d="M${X(0)+r*Math.cos(a1)} ${Y(0)-r*Math.sin(a1)}A${r} ${r} 0 0 0 ${X(0)+r*Math.cos(a2)} ${Y(0)-r*Math.sin(a2)}" class="arc"/>`;
  o+=`<text x="${X(0)+(r+12)*Math.cos((a1+a2)/2)}" y="${Y(0)-(r+12)*Math.sin((a1+a2)/2)+5}" class="t b">θ</text><text x="${X(3)-8}" y="${Y(2)-12}" class="t ca" text-anchor="end">a = (3, 2)</text><text x="${X(4)+8}" y="${Y(1)+5}" class="t cb">b = (4, 1)</text>`;
  if(W>460)o+=`<text x="${X(px)}" y="${Y(py)+30}" class="t m" text-anchor="middle">proyección de a sobre b</text>`;
  s.innerHTML=o})};

FIGS.normal=el=>{el.innerHTML=`<div class="fbox" style="height:260px"><svg aria-hidden="true" focusable="false"></svg></div><div class="legend"><span><i style="background:color-mix(in srgb,var(--blue) 55%,var(--bg))"></i>μ ± 1σ: cerca del 68 %</span><span><i style="background:color-mix(in srgb,var(--blue) 30%,var(--bg))"></i>μ ± 2σ: cerca del 95 %</span><span><i style="background:color-mix(in srgb,var(--blue) 14%,var(--bg))"></i>μ ± 3σ: cerca del 99,7 %</span></div>${altTable('Probabilidad de caer a menos de k desviaciones típicas de la media',['Intervalo','Probabilidad','Fuera del intervalo'],[['μ ± 1σ','68,3 %','31,7 %'],['μ ± 2σ','95,4 %','4,6 %'],['μ ± 3σ','99,7 %','0,3 %']])}`;
 const s=el.querySelector('svg');const PH=[];chartTip(s.parentNode,()=>PH,{label:'Curva normal estándar'});live(s.parentNode,()=>{const W=s.clientWidth,H=s.clientHeight,m=16,b=H-34,top=18,X=z=>m+(z+3.7)/7.4*(W-2*m),pdf=z=>Math.exp(-z*z/2),Y=v=>b-v*(b-top);
  const area=(a,c)=>{let d=`M${X(a)} ${b}`;for(let z=a;z<=c+1e-9;z+=.05)d+=`L${X(z)} ${Y(pdf(z))}`;return d+`L${X(c)} ${b}Z`};
  let o=`<path d="${area(-3,3)}" style="fill:color-mix(in srgb,var(--blue) 14%,var(--bg))"/><path d="${area(-2,2)}" style="fill:color-mix(in srgb,var(--blue) 30%,var(--bg))"/><path d="${area(-1,1)}" style="fill:color-mix(in srgb,var(--blue) 55%,var(--bg))"/>`;
  let d='';for(let z=-3.7;z<=3.7;z+=.05)d+=(d?'L':'M')+X(z)+' '+Y(pdf(z));o+=`<path d="${d}" class="cv"/><line x1="${m}" x2="${W-m}" y1="${b}" y2="${b}" class="ax"/>`;
  const lab=W<480?[[-2,'−2σ'],[-1,'−σ'],[0,'μ'],[1,'+σ'],[2,'+2σ']]:[[-3,'μ − 3σ'],[-2,'μ − 2σ'],[-1,'μ − σ'],[0,'μ'],[1,'μ + σ'],[2,'μ + 2σ'],[3,'μ + 3σ']];
  lab.forEach(([z,t])=>o+=`<line x1="${X(z)}" x2="${X(z)}" y1="${b}" y2="${b+5}" class="ax"/><text x="${X(z)}" y="${b+22}" class="t" text-anchor="middle">${t}</text>`);
  o+=`<text x="${X(0)}" y="${Y(.42)}" class="t halo" text-anchor="middle">68 %</text>`;s.innerHTML=o;
  /* v6: un punto por cada media desviación típica, con la densidad y la probabilidad acumulada */
  const Phi=z=>{const t=1/(1+.2316419*Math.abs(z)),d=.3989423*Math.exp(-z*z/2),p=d*t*(.3193815+t*(-.3565638+t*(1.781478+t*(-1.821256+t*1.330274))));return z>0?1-p:p};
  PH.length=0;for(let z=-3;z<=3.001;z+=.5)PH.push({x:X(z),y:Y(pdf(z)),t:`<b>z = ${nf(z,1)}</b> · densidad ${nf(pdf(z)*.3989,3)}<br>Por debajo: ${nf(Phi(z)*100,1)} %`})})};

FIGS.neuron=el=>{el.innerHTML=`<div class="fbox" style="height:240px"><svg aria-hidden="true" focusable="false"></svg></div><p class="calc c">ŷ = f(w<sub>1</sub>x<sub>1</sub> + w<sub>2</sub>x<sub>2</sub> + w<sub>3</sub>x<sub>3</sub> + b)</p>`;
 const s=el.querySelector('svg');live(s.parentNode,()=>{const W=s.clientWidth,H=s.clientHeight,ix=30,sx=W*.52,fx=W*.74,ox=W-30,cy=H/2-6,ys=[cy-70,cy,cy+70];let o='';
  ys.forEach((y,i)=>{o+=`<line x1="${ix+20}" y1="${y}" x2="${sx-26}" y2="${cy+(i-1)*10}" class="ed"/>`;/* v6: la etiqueta va al 40 % del tramo y a 12 px de la línea, por fuera (arriba la de arriba, abajo la de abajo) */const x1=ix+20,y1=y,x2=sx-26,y2=cy+(i-1)*10,mx=x1+(x2-x1)*.4,my=y1+(y2-y1)*.4,off=i===2?16:-9;o+=`<text x="${mx}" y="${my+off}" class="t b halo" text-anchor="middle">w<tspan baseline-shift="sub" font-size="11">${i+1}</tspan></text>`});
  ys.forEach((y,i)=>o+=`<circle cx="${ix}" cy="${y}" r="20" class="nin"/><text x="${ix}" y="${y+5}" class="t w" text-anchor="middle">x<tspan baseline-shift="sub" font-size="11">${i+1}</tspan></text>`);
  o+=`<line x1="${sx}" y1="${cy+60}" x2="${sx}" y2="${cy+27}" class="ed"/><text x="${sx}" y="${cy+78}" class="t b" text-anchor="middle">b</text>`;
  o+=`<circle cx="${sx}" cy="${cy}" r="26" class="nsum"/><text x="${sx}" y="${cy+8}" class="t big" text-anchor="middle">Σ</text>`;
  o+=`<line x1="${sx+26}" y1="${cy}" x2="${fx-24}" y2="${cy}" class="ed"/><rect x="${fx-24}" y="${cy-22}" width="48" height="44" rx="10" class="nact"/><text x="${fx}" y="${cy+6}" class="t on-ink" text-anchor="middle">f</text>`;
  o+=`<line x1="${fx+24}" y1="${cy}" x2="${ox-18}" y2="${cy}" class="ed"/><circle cx="${ox}" cy="${cy}" r="18" class="nout"/><text x="${ox}" y="${cy+5}" class="t on-cyan" text-anchor="middle">ŷ</text>`;
  if(W>500)o+=`<text x="${sx}" y="${cy-38}" class="t m" text-anchor="middle">suma ponderada</text><text x="${fx}" y="${cy-32}" class="t m" text-anchor="middle">activación</text>`;
  s.innerHTML=o})};

FIGS.activations=el=>{
 /* v6: sigmoide y tanh comparten eje y (de −1 a 1, marcas en −1, 0 y 1, referencias punteadas en 0 y 1); ReLU tiene su propia
    escala (de 0 a 4) y lo dice. Eje z con −4, 0 y 4. La fórmula va dentro de cada panel. Tooltip por z y tabla alternativa. */
 const fs=[['Sigmoide','σ(z) = 1 / (1 + e⁻ᶻ)',z=>1/(1+Math.exp(-z)),-1.15,1.15,[-1,0,1],'entre 0 y 1'],['Tangente hiperbólica','tanh(z)',z=>Math.tanh(z),-1.15,1.15,[-1,0,1],'entre −1 y 1'],['ReLU','max(0, z)',z=>Math.max(0,z),-.6,4.3,[0,2,4],'escala propia: de 0 a 4']];
 const Z=[-4,-2,-1,0,1,2,4];
 el.innerHTML=`<div class="fbox act" style="height:220px"><svg aria-hidden="true" focusable="false"></svg></div><p class="act-k"><span>Sigmoide y tanh comparten la misma escala vertical; la de ReLU es distinta.</span></p>${altTable('Valor de cada función de activación',['z',...fs.map(f=>f[0])],Z.map(z=>[nf(z),...fs.map(f=>nf(f[2](z),2))]))}`;
 const s=el.querySelector('svg'),box=s.parentNode,PT=[];chartTip(box,()=>PT,{mode:'xy',lim:40,label:'Funciones de activación: sigmoide, tanh y ReLU'});
 live(box,()=>{const W=s.clientWidth,stack=W<560,ph=stack?180:230,pw=stack?W:(W-24)/3;box.style.height=(stack?ph*3+20:ph)+'px';let o='';PT.length=0;
  fs.forEach(([n,fx,f,y0,y1,tk,rg],k)=>{const ox=stack?0:k*(pw+12),oy=stack?k*(ph+10):0,ml=30,mr=12,mt=48,mb=26,X=z=>ox+ml+(z+4)/8*(pw-ml-mr),Y=v=>oy+mt+(y1-v)/(y1-y0)*(ph-mt-mb);
   o+=`<rect x="${ox}" y="${oy}" width="${pw}" height="${ph}" rx="10" class="pn"/><text x="${ox+12}" y="${oy+20}" class="t b">${n}</text><text x="${ox+12}" y="${oy+37}" class="fx-l">${fx} · ${rg}</text>`;
   tk.forEach(v=>{o+=`<text x="${X(-4)-6}" y="${Y(v)+4}" class="t s" text-anchor="end">${nf(v)}</text>`;if(v!==0)o+=`<line x1="${X(-4)}" x2="${X(4)}" y1="${Y(v)}" y2="${Y(v)}" class="ref"/>`});
   o+=`<line x1="${X(-4)}" x2="${X(4)}" y1="${Y(0)}" y2="${Y(0)}" class="ax"/><line x1="${X(0)}" x2="${X(0)}" y1="${Y(y1)}" y2="${Y(y0)}" class="ax"/>`;
   [-4,0,4].forEach(z=>o+=`<text x="${X(z)}" y="${oy+ph-8}" class="t s" text-anchor="${z<0?'start':z>0?'end':'middle'}">z = ${nf(z)}</text>`);
   let d='';for(let z=-4;z<=4.001;z+=.1)d+=(d?'L':'M')+X(z).toFixed(1)+' '+Y(f(z)).toFixed(1);o+=`<path d="${d}" class="cv"/>`;
   Z.forEach(z=>PT.push({x:X(z),y:Y(f(z)),t:`<b>${n}</b><br>z = ${nf(z)} → ${nf(f(z),2)}`}))});
  s.innerHTML=o})};

window.FIGS=FIGS;
})();


export const renderBlocks = window.renderBlocks, FIGS = window.FIGS, hlPy = window.hlPy, stkLabels = window.stkLabels, scrollRegions = window.scrollRegions, live = window.live;
