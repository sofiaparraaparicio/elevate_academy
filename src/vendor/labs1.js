/* Generado por scripts/convertir.mjs a partir de la v5. No lo edites a mano: edita el origen y vuelve a convertir. */
/* eslint-disable */
/* v6 · arreglos de visualización (revisión visual-03) aplicados sobre el código convertido: ver «v6:» en los comentarios.
   Si se vuelve a ejecutar convertir.mjs, hay que reaplicarlos (parche en scratchpad/v6/referencia/vendor-v6.patch). */
import './figs.js';
/* Laboratorios interactivos (1 de 2): temp, gd, overfit, playground, attn, retrieval, economia.
   Interfaz con el resto de la web: window.LABS[nombre](el) monta el laboratorio en un <div class="lab" data-lab="nombre">.
   window.LABKIT reúne las piezas comunes que usa también labs2.js. */
(() => {
const LABS={};

/* ---------- piezas comunes ---------- */
const q=(el,s)=>el.querySelector(s);
const qa=(el,s)=>[...el.querySelectorAll(s)];
let uid=0;const nid=p=>`lb${++uid}${p?'-'+p:''}`;
const NB=' ';
/* número con coma decimal, signo menos tipográfico y sin «−0» */
const num=(n,d=2,fix=false)=>{if(!isFinite(n))return n>0?'∞':n<0?'−∞':'–';let s=n.toLocaleString('es-ES',{maximumFractionDigits:d,minimumFractionDigits:fix?d:0,useGrouping:false});if(/^-0([,.]0*)?$/.test(s))s=s.slice(1);return s.replace('-','−')};
const setHTML=(n,h)=>{if(n._h!==h){n._h=h;n.innerHTML=h}};
const pct=(x,d=0)=>num(x*100,d)+NB+'%';
/* v6: porcentaje con decimales fijos («14,0 %» junto a «34,4 %») */
const pctF=(x,d=1)=>num(x*100,d,true)+NB+'%';
/* v6: enteros que suman exactamente `total` (mayor resto): las filas de porcentajes suman 100 */
const LR=(vals,total=100)=>{const sum=vals.reduce((a,b)=>a+b,0);if(!sum)return vals.map(()=>0);const raw=vals.map(v=>v*total/sum),base=raw.map(Math.floor);let left=total-base.reduce((a,b)=>a+b,0);raw.map((v,i)=>[v-base[i],i]).sort((a,b)=>b[0]-a[0]||a[1]-b[1]).forEach(([,i])=>{if(left>0){base[i]++;left--}});return base};
/* v6: los campos numéricos son de texto con teclado decimal: aceptan coma y punto, y muestran coma */
const parseNum=v=>{const t=String(v).trim().replace(/\u2212/g,'-').replace(',','.');return t===''||t==='-'?NaN:Number(t)};
const tip=(box,pts,o)=>window.chartTip?window.chartTip(box,pts,o):{refresh(){},hide(){}};
const rand=seed=>()=>(seed=seed*16807%2147483647)/2147483647;
const gauss=r=>Math.sqrt(-2*Math.log(r()+1e-12))*Math.cos(2*Math.PI*r());
/* barajado sin sesgo (Fisher-Yates) */
const shuffle=(a,r=Math.random)=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const live=(host,draw)=>{if(window.live)return window.live(host,draw);const ro=new ResizeObserver(()=>{if(host.isConnected)draw()});ro.observe(host);return ro};
/* encabezado: h2 en la página del laboratorio (bajo el h1), h4 dentro de un tema (bajo el h3) */
const head=(el,t,n)=>{const lv=el.classList.contains('lab-xl')?'h2':'h4';return `<div class="lab-h"><span class="lab-k">Laboratorio</span><${lv} class="lab-t">${t}</${lv}>${n?`<p class="lab-n">${n}</p>`:''}</div>`};
/* deslizador con nombre accesible: la etiqueta apunta al input; el <output> es solo visual (el valor real va en aria-valuetext) */
const rng=(k,label,min,max,step,val)=>{const id=nid(k);return `<div class="lrng"><span class="lrng-l"><label for="${id}">${label}</label> <output data-o="${k}" for="${id}" aria-hidden="true"></output></span><input type="range" id="${id}" data-k="${k}" min="${min}" max="${max}" step="${step}" value="${val}"></div>`};
const setR=(el,k,txt,vt)=>{const o=q(el,`[data-o="${k}"]`),i=q(el,`input[data-k="${k}"]`);if(o)o.textContent=txt;if(i)i.setAttribute('aria-valuetext',vt||txt)};
/* grupo de opciones excluyentes: role=radiogroup con nombre, flechas para moverse */
const radios=(k,label,opts,cur,cls='lseg')=>`<div class="${cls}" role="radiogroup" aria-label="${label}" data-k="${k}">${opts.map(([v,l])=>`<button type="button" role="radio" data-v="${v}" aria-checked="${v===cur}" tabindex="${v===cur?0:-1}">${l}</button>`).join('')}</div>`;
const pickRadio=b=>{const g=b.closest('[role=radiogroup]');qa(g,'[role=radio]').forEach(x=>{const on=x===b;x.setAttribute('aria-checked',on);x.tabIndex=on?0:-1})};
const onRadio=(el,fn)=>{
 el.addEventListener('click',e=>{const b=e.target.closest('[role=radio]');if(!b||!el.contains(b))return;pickRadio(b);fn(b.closest('[role=radiogroup]').dataset.k,b.dataset.v,b)});
 el.addEventListener('keydown',e=>{const b=e.target.closest('[role=radio]');if(!b)return;const d={ArrowRight:1,ArrowDown:1,ArrowLeft:-1,ArrowUp:-1}[e.key];if(!d&&e.key!=='Home'&&e.key!=='End')return;e.preventDefault();const all=qa(b.closest('[role=radiogroup]'),'[role=radio]');let i=all.indexOf(b);i=e.key==='Home'?0:e.key==='End'?all.length-1:(i+d+all.length)%all.length;all[i].focus();all[i].click()})};
/* región viva discreta: anuncia el resultado una vez, cuando la persona deja de mover el control */
const sayer=el=>{const r=document.createElement('p');r.className='sr lab-live';r.setAttribute('role','status');r.setAttribute('aria-live','polite');let t=0;
 /* se crea al montar (después de pintar el laboratorio) para que exista antes del primer anuncio */
 setTimeout(()=>{if(!r.isConnected)el.appendChild(r)},0);
 return (msg,wait=700)=>{if(!r.isConnected)el.appendChild(r);clearTimeout(t);t=setTimeout(()=>{if(r.textContent===msg)r.textContent='';setTimeout(()=>{r.textContent=msg},40)},wait)}};
/* color real de una variable CSS (resuelve light-dark()) */
const colorOf=(el,v,fb)=>{const s=document.createElement('span');s.style.color=`var(${v},${fb})`;s.hidden=false;s.style.position='absolute';el.appendChild(s);const c=getComputedStyle(s).color;s.remove();return c||fb};
const css=`
.lab .lab-h :is(h2,h4){font-size:1.375rem;margin-top:8px}
.lab .lrng-l{display:flex;flex-wrap:wrap;gap:6px;align-items:baseline}
.lab .lseg button[aria-checked=true],.lab .rq button[aria-checked=true]{background:var(--blue);color:#fff;border-color:var(--blue)}
.lab button:disabled{opacity:.55;cursor:not-allowed}
.lab .lab-note{font-size:.875rem;color:var(--muted);margin-top:8px;max-width:75ch}
.lab .lab-warn{margin-top:12px;padding:10px 14px;border-left:4px solid var(--err,#d92d4a);background:color-mix(in srgb,var(--err,#d92d4a) 7%,var(--bg));border-radius:6px;font-size:.9375rem}
.lab .lab-ok{margin-top:12px;padding:10px 14px;border-left:4px solid var(--ink);background:var(--surf);border-radius:6px;font-size:.9375rem}
.lab details.lab-alt{margin-top:10px;font-size:.875rem}
.lab details.lab-alt summary{cursor:pointer;color:var(--link);font-weight:600;padding:8px 0}
.lab .lab-tbl{border-collapse:collapse;font-size:.8125rem;font-variant-numeric:tabular-nums;margin-top:4px}
.lab .lab-tbl th,.lab .lab-tbl td{padding:4px 10px;border-bottom:1px solid var(--rule);text-align:right}
.lab .lab-tbl th:first-child,.lab .lab-tbl td:first-child{text-align:left}
.lab .lab-tbl caption{text-align:left;color:var(--muted);padding-bottom:4px}
.lab .lab-f{font-family:var(--mono);font-size:.875rem;margin:6px 0 10px;color:var(--ink)}
.lab .lab-k2{display:inline-flex;align-items:center;gap:6px}
.lab .lab-k2 svg{flex:none}
.lab .lab-o:empty{display:none}
/* temperatura */
.lab .lt-t{width:100%;border-collapse:collapse;font-size:.9375rem}
.lab .lt-t th{font-size:.8125rem;color:var(--muted);text-align:left;font-weight:600;padding:4px 6px}
.lab .lt-t td{padding:3px 6px;vertical-align:middle}
.lab .lt-t input{width:5.2em;text-align:right;min-height:36px;font:inherit;font-variant-numeric:tabular-nums;padding:4px 6px;border:1px solid var(--muted);border-radius:8px;background:var(--bg);color:var(--ink)}
.lab .lt-b{display:grid;grid-template-columns:minmax(0,1fr) 4.6em;gap:8px;align-items:center}
.lab .lt-b div{height:14px;background:var(--data-track);border-radius:6px;overflow:hidden;border:1px solid var(--line)}
.lab .lt-b i{display:block;height:100%;background:var(--blue);border-radius:5px}
.lab .lt-b b{text-align:right;font-variant-numeric:tabular-nums;white-space:nowrap}
.lab .lt-t tr.out td{color:var(--muted)}
.lab .lt-t tr.out .lt-b i{background:var(--rule)}
.lab .lt-t .zt{color:var(--muted);font-variant-numeric:tabular-nums;white-space:nowrap}
.lab .lt-s{font-size:.9375rem;margin-top:8px}
@media(max-width:520px){.lab .lt-t .zt,.lab .lt-t th.zt{display:none}}
/* descenso de gradiente */
.lab .gd-c{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:12px 20px;margin-bottom:14px;align-items:end}
/* sobreajuste */
.lab .of-e .lte{stroke-dasharray:6 4}
.lab .of-k{margin-top:6px}
:root .lab .fit{stroke:var(--ink);stroke-width:2.6}
:root .lab .pte{fill:var(--bg);stroke:var(--cyan2);stroke-width:2}
:root .lab .k-fit{background:var(--ink)}
:root .lab .k-te{border:2px solid var(--cyan2);background:transparent}
.lab .of-lb{font:600 12px var(--font-text);paint-order:stroke;stroke:var(--bg);stroke-width:4px;stroke-linejoin:round}
.lab .of-lb.tr{fill:var(--blue)}.lab .of-lb.va{fill:var(--ink);}
.lab .of-lb.cu{fill:var(--ink);font-weight:700}
.lab .mini-ax{font:500 11px var(--font-mono);fill:var(--muted)}
.lab .mini-last{font:600 11px var(--font-mono);fill:var(--ink);paint-order:stroke;stroke:var(--bg);stroke-width:3px}
.lab .k-lvd{display:inline-block;width:22px;height:0;border-top:3px dashed var(--cyan2);vertical-align:middle}
.lab .k-ltd{display:inline-block;width:22px;height:0;border-top:3px solid var(--blue);vertical-align:middle}
.lab .k-fitl{display:inline-block;width:22px;height:0;border-top:3px solid var(--ink);vertical-align:middle}
.lab .k-tru{display:inline-block;width:22px;height:0;border-top:2px dashed var(--muted);vertical-align:middle}
/* red */
.lab .pg-st{grid-template-columns:repeat(2,minmax(0,1fr))}
.lab .pg-h{height:92px;min-height:92px}
@media(max-width:640px){:root .lab .pg{grid-template-columns:minmax(0,1fr)}}
@media(max-width:420px){:root .lab .at-mt{border-spacing:1px;font-size:.625rem}:root .lab .at-mt td{min-width:22px;height:24px;padding:0}:root .lab .at-mt tbody th{max-width:4.6em;overflow:hidden;text-overflow:ellipsis}:root .lab .at-mt th{padding:1px 2px}:root .lab .at-mt thead th{height:70px}}
.lab .pg-leg{display:flex;flex-wrap:wrap;gap:4px 14px;font-size:.8125rem;color:var(--muted);margin-top:8px}
/* atención */
.lab .tok[aria-pressed=true]{outline:3px solid var(--blue);outline-offset:1px;background:var(--bg)}
.lab .at-ed{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:6px;margin:8px 0}
.lab .at-ed .at-c{display:grid;grid-template-columns:minmax(0,1fr) 4.6em;gap:6px;align-items:center;padding:6px 8px;border:1px solid var(--rule);border-radius:10px;font-size:.875rem}
.lab .at-ed .at-c.msk{background:repeating-linear-gradient(45deg,var(--surf) 0 6px,transparent 6px 12px);color:var(--muted)}
.lab .at-ed input{width:100%;min-height:34px;font:inherit;font-variant-numeric:tabular-nums;padding:3px 6px;border:1px solid var(--muted);border-radius:8px;background:var(--bg);color:var(--ink)}
.lab .at-ed small{grid-column:1/-1;color:var(--muted);font-variant-numeric:tabular-nums}
.lab .at-mt{border-collapse:separate;border-spacing:2px;font-size:.75rem;font-variant-numeric:tabular-nums}
.lab .at-mt th{font-weight:600;padding:2px 4px;white-space:nowrap}
.lab .at-mt thead th{writing-mode:vertical-rl;transform:rotate(180deg);text-align:left;height:78px;vertical-align:bottom}
.lab .at-mt tbody th{text-align:right}
.lab .at-mt tbody tr.on th{color:var(--link)}
.lab .at-mt td{min-width:28px;height:28px;padding:0 2px;text-align:center;border-radius:4px;background:color-mix(in srgb,var(--blue) var(--w),var(--surf));color:var(--ink);cursor:pointer}
.lab .at-mt td.hi{color:#fff}
.lab .at-mt td.msk{background:repeating-linear-gradient(45deg,var(--surf) 0 4px,var(--bg) 4px 8px);color:var(--muted);cursor:default}
.lab .at-mt tr.on td:not(.msk){box-shadow:inset 0 0 0 2px var(--ink)}
.lab .at-hint{display:none;font-size:.8125rem;color:var(--muted)}
/* v6: la matriz cabe desde 352 px; solo por debajo hay que desplazarla */@media(max-width:340px){.lab .at-hint{display:block}}
/* recuperación */
.lab .rt-l li{grid-template-columns:24px minmax(0,1fr) 84px 44px}
.lab .rt-l li.rt-h{padding-block:0;font-size:.75rem;color:var(--muted);background:none}
.lab .rt-sc{position:relative;height:16px;font:500 .6875rem/16px var(--font-mono)}
.lab .rt-sc span{position:absolute;top:0;transform:translateX(-50%)}.lab .rt-sc span:first-child{transform:none;left:0}.lab .rt-sc span:last-child{transform:none;right:0}
.lab .rt-sc .u{left:50%;color:var(--ink);font-weight:600}
:root .lab .rb{position:relative;height:10px;background:var(--data-track);border-radius:3px;overflow:visible}
:root .lab .rb i{background:var(--line);border-radius:3px}
:root .lab .rt-l li.top .rb i{background:var(--accent-fill)}
.lab .rb::after{content:"";position:absolute;left:50%;top:-3px;bottom:-3px;width:1.5px;background:var(--ink)}
.lab .rt-l .rc{display:block;font-size:.8125rem;color:var(--muted)}
.lab .rt-l li.top .rc{color:var(--ink)}
.lab .rt-l em{font-style:normal;font-weight:700;color:var(--ink)}
.lab .rt-th{stroke:var(--muted);stroke-width:1.5;stroke-dasharray:4 4}
@media(max-width:600px){.lab .rt-l li{grid-template-columns:22px minmax(0,1fr) 64px 40px}.lab .rt-l li.rt-h .rx{visibility:hidden}}
/* economía unitaria */
.lab .ue-g{display:grid;grid-template-columns:repeat(auto-fit,minmax(230px,1fr));gap:12px 18px;margin:12px 0 4px}
.lab .ue-fs{border:1px solid var(--rule);border-radius:10px;padding:8px 12px 12px;margin:0;min-width:0}
.lab .ue-fs legend{font-size:.8125rem;font-weight:700;color:var(--muted);padding:0 4px}
.lab .ue-i{display:grid;gap:2px;margin-top:8px;font-size:.875rem}
.lab .ue-i label{font-weight:600}
.lab .ue-w{display:flex;flex-wrap:wrap;align-items:center;gap:4px 8px}
.lab .ue-w input{width:8.5em;min-height:40px;font:inherit;font-variant-numeric:tabular-nums;padding:4px 8px;border:1px solid var(--muted);border-radius:8px;background:var(--bg);color:var(--ink)}
.lab .ue-u{font-size:.8125rem;color:var(--muted)}
.lab .ue-st{grid-template-columns:repeat(3,minmax(0,1fr))}
@media(max-width:620px){.lab .ue-st{grid-template-columns:repeat(2,minmax(0,1fr))}}
.lab .ue-c{height:270px;margin-top:4px}
.lab .ue-rev{stroke:var(--ink);stroke-width:2.2}
.lab .ue-cost{stroke:var(--blue);stroke-width:3.2}
.lab .ue-goal{stroke:var(--muted);stroke-width:1.6;stroke-dasharray:7 5}
.lab .ue-loss{fill:var(--err,#c8243f);fill-opacity:.14;stroke:none}
.lab .ue-dot{fill:var(--blue);stroke:var(--bg);stroke-width:2}
.lab .ue-be{fill:var(--bg);stroke:var(--err,#c8243f);stroke-width:2.4}
.lab .ue-k{display:inline-block;width:24px;height:0;vertical-align:middle}
.lab .ue-kr{border-top:2px solid var(--ink)}.lab .ue-kc{border-top:4px solid var(--blue)}.lab .ue-kg{border-top:2px dashed var(--muted)}.lab .ue-kx{border-top:1px dashed var(--ink)}
@media(prefers-reduced-motion:reduce){.lab .ue *{transition:none!important;animation:none!important}}
`;
const addCSS=()=>{if(document.getElementById('labs-v4-css'))return;const s=document.createElement('style');s.id='labs-v4-css';s.textContent=css;document.head.appendChild(s)};
addCSS();
/* forma de una clase o categoría, para no depender solo del color */
const shape=(k,x,y,r,attrs)=>{if(k==='sq')return `<rect x="${x-r}" y="${y-r}" width="${2*r}" height="${2*r}" rx="1.5" ${attrs}/>`;if(k==='tri')return `<path d="M${x} ${y-r*1.2}L${x+r*1.1} ${y+r*.8}L${x-r*1.1} ${y+r*.8}Z" ${attrs}/>`;if(k==='dia')return `<path d="M${x} ${y-r*1.25}L${x+r*1.25} ${y}L${x} ${y+r*1.25}L${x-r*1.25} ${y}Z" ${attrs}/>`;return `<circle cx="${x}" cy="${y}" r="${r}" ${attrs}/>`};
const KIT={setHTML,q,qa,nid,num,pct,pctF,LR,parseNum,tip,rand,gauss,shuffle,live,head,rng,setR,radios,pickRadio,onRadio,sayer,colorOf,shape,NB};
window.LABKIT=KIT;

/* ---------- temperatura ---------- */
LABS.temp=el=>{
 const W0=[['practicar',3.1],['entender',2.6],['programar',2.2],['la',1.9],['tener',1.5],['estudiar',1.4],['paciencia',1],['un',.6]];
 let Z=W0.map(x=>x[1]),t=1,tp=1;const say=sayer(el);
 el.innerHTML=head(el,'Temperatura: cómo elige la siguiente palabra','Las puntuaciones son ilustrativas, no salen de un modelo real. El cálculo sí es el real: softmax con temperatura y recorte top-p.')+`<p class="lt-p">Para aprender machine learning lo más importante es <b class="lt-w">…</b></p>
 <div class="lab-c">${rng('t','Temperatura T',.1,2,.05,1)}${rng('p','Top-p (núcleo)',.1,1,.05,1)}</div>
 <p class="lab-f">p<sub>i</sub> = e<sup>z<sub>i</sub>/T</sup> / Σ<sub>j</sub> e<sup>z<sub>j</sub>/T</sup></p>
 <table class="lt-t"><caption class="sr">Logits editables y probabilidad resultante de cada palabra</caption><thead><tr><th scope="col">Palabra</th><th scope="col">Logit z</th><th scope="col" class="zt">z / T</th><th scope="col">Probabilidad</th></tr></thead><tbody>${W0.map(([w,z],i)=>`<tr data-i="${i}"><th scope="row">${w}</th><td><input type="text" inputmode="decimal" autocomplete="off" value="${num(z,1)}" data-z="${i}" aria-label="Logit de «${w}» (entre −10 y 10)"></td><td class="zt"></td><td><div class="lt-b"><div><i></i></div><b></b></div></td></tr>`).join('')}</tbody></table>
 <p class="lt-s"></p>
 <div class="lbtns" style="margin-top:12px"><button type="button" class="lb" data-a="one">Muestrear</button><button type="button" class="lb ghost" data-a="many">Muestrear 20 veces</button><button type="button" class="lb ghost" data-a="greedy">Elegir la más probable</button><button type="button" class="lb ghost" data-a="reset">Restablecer los logits</button></div>
 <p class="lab-o">Cambia la temperatura o escribe otros logits y mira cómo se reparte la probabilidad. Después, muestrea.</p>`;
 const P=()=>{const z=Z.map(v=>v/t),m=Math.max(...z),e=z.map(v=>Math.exp(v-m)),s=e.reduce((a,b)=>a+b);return e.map(v=>v/s)};
 /* núcleo top-p: las más probables hasta sumar tp; el resto queda fuera */
 const nucleus=p=>{const ord=p.map((v,i)=>[v,i]).sort((a,b)=>b[0]-a[0]);const keep=new Set();let acc=0;for(const [v,i] of ord){keep.add(i);acc+=v;if(acc>=tp-1e-9)break}return keep};
 const Pn=()=>{const p=P(),k=nucleus(p),s=[...k].reduce((a,i)=>a+p[i],0);return p.map((v,i)=>k.has(i)?v/s:0)};
 const H=p=>-p.reduce((a,v)=>a+(v>0?v*Math.log2(v):0),0);
 const summary=()=>{const p=P(),pn=Pn(),k=nucleus(p),top=pn.indexOf(Math.max(...pn));return `Con T = ${num(t)}${tp<1?` y top-p = ${num(tp)}`:''}, la más probable es «${W0[top][0]}» (${pctF(pn[top])}). ${tp<1?`El núcleo se queda con ${k.size} de 8 palabras; las demás no pueden salir. `:''}Entropía: ${num(H(pn),2)} bits (con 8 palabras, el máximo es 3).`};
 const draw=()=>{const p=P(),pn=Pn(),k=nucleus(p);setR(el,'t',num(t),'T = '+num(t));setR(el,'p',tp<1?num(tp):'1 (sin recorte)','top-p = '+num(tp));
  qa(el,'.lt-t tbody tr').forEach((tr,i)=>{tr.classList.toggle('out',!k.has(i));q(tr,'.zt').textContent=num(Z[i]/t,2);q(tr,'.lt-b i').style.width=(pn[i]*100).toFixed(1)+'%';q(tr,'.lt-b b').textContent=k.has(i)?pctF(pn[i]):'fuera'});
  q(el,'.lt-s').textContent=summary()};
 const pick=()=>{const p=Pn();let u=Math.random(),i=0;while(i<p.length-1&&(u-=p[i])>0)i++;while(p[i]===0&&i>0)i--;return i};
 el.addEventListener('input',e=>{const k=e.target.dataset.k;if(k==='t'){t=+e.target.value;draw();say(summary())}if(k==='p'){tp=+e.target.value;draw();say(summary())}
  if(e.target.dataset.z!=null){const v=parseNum(e.target.value);if(isFinite(v)){Z[+e.target.dataset.z]=Math.max(-10,Math.min(10,v));draw();say(summary(),1000)}}});
 el.addEventListener('click',e=>{const a=e.target.closest('[data-a]')?.dataset.a;if(!a)return;const o=q(el,'.lab-o'),pn=Pn();let msg;
  if(a==='one'){const i=pick();q(el,'.lt-w').textContent=W0[i][0];msg=`Ha salido «${W0[i][0]}», que tenía una probabilidad del ${pctF(pn[i])}.`}
  else if(a==='greedy'){const i=pn.indexOf(Math.max(...pn));q(el,'.lt-w').textContent=W0[i][0];msg=`Decodificación voraz: siempre «${W0[i][0]}» (${pctF(pn[i])}), sin azar. Es lo mismo que una temperatura muy cercana a 0.`}
  else if(a==='many'){const c=W0.map(()=>0);for(let k=0;k<20;k++)c[pick()]++;msg='En 20 muestras: '+W0.map((x,i)=>[x[0],c[i],pn[i]]).filter(x=>x[1]).sort((a,b)=>b[1]-a[1]).map(([w,n,p])=>`${w} ×${n} (esperado ${num(p*20,1)})`).join(', ')+'. Con pocas muestras, las frecuencias se separan de las probabilidades; con muchas, se acercan.'}
  else if(a==='reset'){Z=W0.map(x=>x[1]);qa(el,'[data-z]').forEach((inp,i)=>inp.value=num(Z[i],1));draw();msg='Logits restablecidos.'}
  o.textContent=msg;say(msg,150)});
 draw()};

/* ---------- descenso de gradiente ---------- */
LABS.gd=el=>{
 const two={f:w=>.05*w**4-.6*w**2+.3*w+3,g:w=>.2*w**3-1.2*w+.3,h:w=>.6*w*w-1.2};
 const newton=(c,w)=>{for(let i=0;i<80;i++)w-=c.g(w)/c.h(w);return w};
 const F={quad:{f:w=>(w-3)**2,g:w=>2*(w-3),h:()=>2,lo:-3,hi:9,ym:36,w0:-2,step:2,mins:[3],name:'Parábola L(w) = (w − 3)²'},
  two:{...two,lo:-4,hi:4,ym:8,w0:3.6,step:1,name:'Dos valles L(w) = 0,05w⁴ − 0,6w² + 0,3w + 3'}};
 F.two.mins=[newton(two,-2.6),newton(two,2.3)];F.two.top=newton(two,.25);F.two.glob=F.two.mins[0];
 const ETA=[.01,.02,.05,.1,.2,.3,.4,.5,.6,.8,.9,1,1.05],MAXIT=3000;
 let fn='quad',ei=4,w0=F.quad.w0,path=[w0],dead=false,conv=-1,timer=0;const say=sayer(el);
 el.innerHTML=head(el,'Descenso de gradiente','Elige el punto de partida con su control o haciendo clic en la curva. La bola da pasos w ← w − η · L′(w).')+`<div class="gd-c">${radios('f','Función de pérdida',[['quad','Parábola'],['two','Dos valles']],'quad')}${rng('e','Tasa de aprendizaje η',0,ETA.length-1,1,ei)}${rng('w','Punto de partida w₀',F.quad.lo,F.quad.hi,.1,w0)}</div>
 <div class="lbtns" style="margin-bottom:14px"><button type="button" class="lb" data-a="step">Un paso</button><button type="button" class="lb" data-a="play">Reproducir</button><button type="button" class="lb ghost" data-a="end">Saltar al final</button><button type="button" class="lb ghost" data-a="reset">Reiniciar</button></div>
 <div class="gd-g"><div class="fbox gd-m"><svg role="img" aria-label="Curva de pérdida"></svg></div><div><p class="mini-t">Pérdida en cada iteración</p><div class="fbox gd-s"><svg role="img" aria-label="Pérdida por iteración"></svg></div></div></div><p class="lab-o"></p>
 <details class="lab-alt"><summary>Ver las iteraciones en una tabla</summary><div class="gd-tb"></div></details>`;
 const sm=q(el,'.gd-m svg'),ss=q(el,'.gd-s svg'),C=()=>F[fn],eta=()=>ETA[ei];
 /* v6: tooltip y foco en las dos gráficas */
 let smP=[],ssP=[];const tM=tip(q(el,'.gd-m'),()=>smP,{mode:'xy',lim:30,label:'Curva de pérdida con el camino de la bola'}),tS=tip(q(el,'.gd-s'),()=>ssP,{label:'Pérdida por iteración'});
 const near=w=>{for(const m of C().mins)if(Math.abs(w-m)<.01&&Math.abs(1-eta()*C().h(m))<1)return m;return null};
 const n=()=>path.length-1;
 const cycle=()=>{const k=n();return k>=4&&Math.abs(path[k]-path[k-2])<1e-6&&Math.abs(path[k]-path[k-1])>1e-3};
 const still=()=>{const k=n();return k>=1&&Math.abs(path[k]-path[k-1])<1e-12};
 const stuckTop=()=>still()&&C().h(path[n()])<0;
 const stuckMin=()=>still()&&C().h(path[n()])>0&&conv<0;
 const finished=()=>dead||conv>=0||cycle()||still()||n()>=MAXIT;
 const restart=()=>{stop();dead=false;path=[w0];conv=near(w0)!=null?0:-1};
 const step1=()=>{if(dead)return;const w=path[n()],nw=w-eta()*C().g(w);path.push(nw);if(!isFinite(nw)||Math.abs(nw)>60){dead=true;return}if(conv<0&&near(nw)!=null)conv=n()};
 const side=w=>Math.sign(w-F.two.top);
 const W=w=>num(w,3),Lf=v=>num(v,v<.01&&v>0?6:3);
 const verdict=()=>{const c=C(),k=n(),w=path[k],e=num(eta());
  if(dead)return `Diverge: con η = ${e}, cada paso se pasa de largo más que el anterior y w se dispara (sale de la gráfica en la iteración ${k}). La pérdida crece sin control.`;
  if(k===0&&conv<0)return `Punto de partida: w₀ = ${W(w)}, L(w₀) = ${Lf(c.f(w))}. Pulsa «Un paso», «Reproducir» o «Saltar al final».`;
  if(conv>=0){const m=near(path[conv]);
   if(conv===0)return `Ya empiezas a menos de 0,01 del mínimo (w ≈ ${num(m,2)}): no hay nada que bajar.`;
   const pre=k>conv?` Ahora vas por la iteración ${k}: w = ${W(w)}.`:'';
   if(fn==='quad')return `Ha convergido: en la iteración ${conv}, w ya está a menos de 0,01 del mínimo (w = 3)${eta()>.5?', tras oscilar a un lado y otro':''}. L(w) = ${Lf(c.f(path[conv]))}.${pre}`;
   const jump=side(w0)!==side(m)?' Por el camino ha saltado de valle: con esta η, algún paso ha cruzado la colina.':'';
   return (Math.abs(m-F.two.glob)<1e-6?`Ha convergido al mínimo global (w ≈ ${num(m,2)}) en ${conv} iteraciones.`:`Ha convergido a un mínimo local (w ≈ ${num(m,2)}) en ${conv} iteraciones: el gradiente solo ve la pendiente de su valle y no sabe que hay otro más profundo (en w ≈ ${num(F.two.glob,2)}).`)+jump+pre}
  const L=c.f(w),L1=c.f(path[k-1]),out=w<c.lo||w>c.hi?' (fuera de la gráfica)':'',pre=`Iteración ${k}: w = ${W(w)}${out}, L(w) = ${Lf(L)}. `;
  if(stuckMin())return pre+`Estás exactamente en el mínimo: el gradiente vale 0 y no te mueves. Pero con η = ${e} este mínimo es inestable: cualquier desviación, por pequeña que sea, crecería en cada paso.`;
  if(fn==='quad'&&eta()===1)return pre+`Oscila sin converger: η está justo en el límite. El factor 1 − 2η vale −1, así que w rebota entre ${W(path[k-1])} y ${W(w)} con la misma pérdida en cada iteración.`;
  if(cycle())return pre+`No converge: w ha quedado rebotando entre ${W(path[k-1])} y ${W(w)} (un ciclo de dos puntos). Esta η es demasiado grande para la curvatura del valle.`;
  if(stuckTop())return pre+'Estás en lo alto de la colina, un máximo local: el gradiente vale casi 0 y no te mueves. No es un mínimo: con cualquier empujón caerías a uno de los dos valles.';
  if(k>=MAXIT){let down=true;for(let i=k-20;i<k;i++)if(c.f(path[i+1])>c.f(path[i]))down=false;return pre+(down?`Tras ${MAXIT} iteraciones sigue bajando, pero muy despacio: aún no está a menos de 0,01 de un mínimo.`:`Tras ${MAXIT} iteraciones no ha convergido ni se ha disparado: w sigue saltando sin asentarse. La η es demasiado grande para esta curva.`)}
  if(fn==='quad'){
   if(L>L1)return pre+'La pérdida sube: con η > 1, cada paso se pasa de largo más que el anterior. Va a divergir.';
   if(Math.sign(w-3)!==Math.sign(path[k-1]-3))return pre+'Oscila de un lado a otro del mínimo, pero la pérdida baja: con 0,5 < η < 1, el vaivén se va cerrando y acaba convergiendo.';
   return pre+`Baja sin oscilar: cada paso recorre el ${num(2*eta()*100,0)}${NB}% de la distancia que falta hasta w = 3.`}
  if(side(w)!==side(path[k-1]))return pre+'Este paso ha cruzado la colina: ha saltado al otro valle.';
  if(L>L1)return pre+'La pérdida sube en este paso: η es grande para la curvatura de esta zona. Puede oscilar, saltar de valle o dispararse.';
  return pre+'La pérdida baja en este paso.'};
 const draw=()=>{const c=C();
  {const Wd=sm.clientWidth,Hd=sm.clientHeight,ml=34,mr=12,mt=16,mb=28,X=w=>ml+(w-c.lo)/(c.hi-c.lo)*(Wd-ml-mr),Y=v=>Hd-mb-Math.min(v,c.ym)/c.ym*(Hd-mt-mb);let o='';
   for(let w=Math.ceil(c.lo);w<=c.hi;w+=c.step)o+=`<line x1="${X(w)}" x2="${X(w)}" y1="${Hd-mb}" y2="${Hd-mb+5}" class="ax"/><text x="${X(w)}" y="${Hd-8}" class="t s" text-anchor="middle">${num(w)}</text>`;
   o+=`<line x1="${ml}" x2="${Wd-mr}" y1="${Hd-mb}" y2="${Hd-mb}" class="ax"/><line x1="${ml}" x2="${ml}" y1="${mt}" y2="${Hd-mb}" class="ax"/><text x="${ml+6}" y="${mt+4}" class="t s">L(w)</text>`;
   let d='';for(let w=c.lo;w<=c.hi+1e-9;w+=(c.hi-c.lo)/200)d+=(d?'L':'M')+X(w).toFixed(1)+' '+Y(c.f(w)).toFixed(1);o+=`<path d="${d}" class="cv"/>`;
   const cl=w=>Math.max(c.lo,Math.min(c.hi,w)),s0=Math.max(0,path.length-300);
   for(let i=s0;i<path.length-1;i++){const a=path[i],b=path[i+1];if(!isFinite(b))break;o+=`<line x1="${X(cl(a))}" y1="${Y(c.f(a))}" x2="${X(cl(b))}" y2="${Y(c.f(b))}" class="pth"/>`}
   for(let i=s0;i<path.length-1;i++){const w=path[i];if(isFinite(w))o+=`<circle cx="${X(cl(w))}" cy="${Y(c.f(w))}" r="3.5" class="pdot"/>`}
   o+=`<circle cx="${X(cl(w0))}" cy="${Y(c.f(w0))}" r="6" fill="none" stroke="var(--ink)" stroke-width="1.5" stroke-dasharray="2 2"/>`;
   const w=path[n()];if(isFinite(w))o+=`<circle cx="${X(cl(w))}" cy="${Y(c.f(w))}" r="9" class="ball"/>`;
   smP=path.slice(s0).map((w,k)=>({w,i:s0+k})).filter(p=>isFinite(p.w)).map(p=>({x:X(cl(p.w)),y:Y(c.f(p.w)),t:`<b>Iteración ${p.i}</b><br>w = ${W(p.w)} · L(w) = ${Lf(c.f(p.w))}`}));
   sm.innerHTML=o;tM.refresh();sm.setAttribute('aria-label',`${c.name}. Punto de partida w₀ = ${W(w0)}; la bola está en w = ${isFinite(w)?W(w):'fuera'} tras ${n()} iteraciones.`);
   sm.onclick=e=>{const r=sm.getBoundingClientRect(),x=e.clientX-r.left;let w=c.lo+(x-ml)/(Wd-ml-mr)*(c.hi-c.lo);if(w<c.lo||w>c.hi)return;w=Math.round(w*10)/10;w0=w;q(el,'input[data-k=w]').value=w;restart();draw();say(verdict())}}
  {/* v6: eje y con mínimo y máximo rotulados, eje x con las iteraciones y el último valor al final */
   const Wd=ss.clientWidth,Hd=ss.clientHeight,ml=40,mr=14,mt=12,mb=24,m=10,N=Math.max(10,n()),L=path.map(w=>isFinite(w)?Math.min(c.f(w),c.ym):c.ym),X=i=>ml+i/N*(Wd-ml-mr),Y=v=>Hd-mb-v/c.ym*(Hd-mt-mb);
   let o=`<line x1="${ml}" x2="${Wd-mr}" y1="${Hd-mb}" y2="${Hd-mb}" class="ax"/><line x1="${ml}" x2="${ml}" y1="${mt}" y2="${Hd-mb}" class="ax"/><text x="${ml-5}" y="${Y(0)+4}" class="mini-ax" text-anchor="end">0</text><text x="${ml-5}" y="${Y(c.ym)+4}" class="mini-ax" text-anchor="end">${num(c.ym)}</text><text x="${ml}" y="${Hd-6}" class="mini-ax">0</text><text x="${Wd-mr}" y="${Hd-6}" class="mini-ax" text-anchor="end">${N} it.</text>`;
   if(n()>0){const lv=L[L.length-1];o+=`<text x="${Math.min(X(L.length-1)+4,Wd-mr)}" y="${Math.max(mt+10,Y(lv)-8)}" class="mini-last" text-anchor="${X(L.length-1)>Wd-70?'end':'start'}">${Lf(lv)}</text>`}
   ssP=L.map((v,i)=>({x:X(i),y:Y(v),t:`<b>Iteración ${i}</b><br>L(w) = ${isFinite(path[i])?Lf(c.f(path[i])):'fuera'}`}));if(L.length>200){const st=Math.ceil(L.length/200);ssP=ssP.filter((_,i)=>i%st===0||i===L.length-1)}o+=`<polyline points="${L.map((v,i)=>X(i).toFixed(1)+','+Y(v).toFixed(1)).join(' ')}" class="cv2"/>`+(L.length<=120?L.map((v,i)=>`<circle cx="${X(i)}" cy="${Y(v)}" r="2.6" class="pdot"/>`).join(''):[0,L.length-1].map(i=>`<circle cx="${X(i)}" cy="${Y(L[i])}" r="2.6" class="pdot"/>`).join(''));
   ss.innerHTML=o;tS.refresh();
   const lw=path[n()];ss.setAttribute('aria-label',`Pérdida por iteración: empezó en ${Lf(c.f(w0))} y, tras ${n()} iteraciones, ${dead?'se ha disparado':'vale '+Lf(c.f(lw))}.`)}
  setR(el,'e',num(eta()),'η = '+num(eta()));setR(el,'w',num(w0,1),'w₀ = '+num(w0,1));
  q(el,'.lab-o').textContent=verdict();
  const det=q(el,'details.lab-alt');if(det.open)tbl()};
 const tbl=()=>{const c=C(),s=Math.max(0,path.length-40);q(el,'.gd-tb').innerHTML=`<table class="lab-tbl"><caption>${path.length>40?'Últimas 40 iteraciones':'Todas las iteraciones'}</caption><thead><tr><th scope="col">Iteración</th><th scope="col">w</th><th scope="col">L(w)</th></tr></thead><tbody>${path.slice(s).map((w,i)=>`<tr><td>${s+i}</td><td>${isFinite(w)?W(w):'–'}</td><td>${isFinite(w)?Lf(c.f(w)):'–'}</td></tr>`).join('')}</tbody></table>`};
 q(el,'details.lab-alt').addEventListener('toggle',tbl);
 const stop=()=>{clearTimeout(timer);timer=0;const b=q(el,'[data-a=play]');if(b)b.textContent='Reproducir'};
 const tick=()=>{if(!el.isConnected){stop();return}const k=n(),per=k<40?1:k<200?3:12;for(let i=0;i<per&&!finished();i++)step1();draw();if(finished()){stop();say(verdict(),100);return}timer=setTimeout(tick,k<10?380:k<40?140:40)};
 el.addEventListener('input',e=>{const k=e.target.dataset.k;if(k==='e'){ei=+e.target.value;restart();draw();say(`η = ${num(eta())}. Vuelve a empezar desde w₀.`)}if(k==='w'){w0=+e.target.value;restart();draw();say(verdict())}});
 el.addEventListener('click',e=>{const a=e.target.closest('[data-a]')?.dataset.a;if(!a)return;
  if(a==='step'){stop();if(finished()&&!(conv>=0&&!dead))restart();step1();draw();say(verdict(),200)}
  if(a==='reset'){restart();draw();say(verdict(),200)}
  if(a==='end'){stop();if(finished())restart();while(!finished())step1();draw();say(verdict(),100)}
  if(a==='play'){if(timer){stop();say(verdict(),100);return}if(finished())restart();e.target.textContent='Pausar';tick()}});
 onRadio(el,(k,v)=>{if(k!=='f')return;fn=v;const c=C(),r=q(el,'input[data-k=w]');r.min=c.lo;r.max=c.hi;w0=c.w0;r.value=w0;restart();draw();say(verdict())});
 restart();live(q(el,'.gd-g'),draw)};

/* ---------- sobreajuste ---------- */
LABS.overfit=el=>{
 const LAM=[0,1e-4,1e-3,1e-2,1e-1,1],SEED=61;let seed=SEED,deg=3,li=0,tr=[],va=[],te=[],errs=[],tested=null;const say=sayer(el);
 el.innerHTML=head(el,'Sobreajuste: el grado del polinomio','Datos generados con una curva seno más ruido: 14 puntos para entrenar, 14 para validar y 60 de test guardados aparte. El grado se elige con la validación; el test se evalúa una sola vez, al final.')+`<div class="lab-c">${rng('d','Grado del polinomio',0,12,1,deg)}${rng('l','Regularización λ',0,5,1,li)}<div class="lbtns"><button type="button" class="lb ghost" data-a="new">Nuevos datos</button><button type="button" class="lb" data-a="test">Evaluar en test (una sola vez)</button></div></div>
 <div class="of-g"><div><p class="mini-t">Datos y polinomio ajustado</p><div class="fbox of-m"><svg role="img" aria-label="Ajuste del polinomio"></svg></div><div class="legend of-k" aria-hidden="true"><span><i class="k-tr"></i>Entrenamiento (14)</span><span><i class="k-te"></i>Validación (14)</span><span><span class="k-tru"></span>Función real (seno)</span><span><span class="k-fitl"></span>Polinomio ajustado</span></div></div><div><p class="mini-t">Error (RMSE) de entrenamiento y de validación según el grado</p><div class="fbox of-e"><svg role="img" aria-label="Error de entrenamiento y de validación por grado"></svg></div><div class="legend of-k" aria-hidden="true"><span><span class="k-ltd"></span>Entrenamiento</span><span><span class="k-lvd"></span>Validación</span></div></div></div>
 <p class="lab-o"></p><div class="of-t" aria-live="polite"></div>
 <p class="lab-note">Con solo 14 puntos de validación, la elección es ruidosa: pulsa «Nuevos datos» y verás que el mejor grado cambia de una muestra a otra. Con pocos datos, la validación cruzada da una elección más estable.</p>
 <details class="lab-alt"><summary>Ver los errores en una tabla</summary><div class="of-tb"></div></details>`;
 const gen=()=>{const r=rand(seed);const mk=n=>Array.from({length:n},(_,i)=>{const x=(i+.15+.7*r())/n;return[x,Math.sin(2*Math.PI*x)+.28*gauss(r)]});tr=mk(14);va=mk(14);te=Array.from({length:60},()=>{const x=r();return[x,Math.sin(2*Math.PI*x)+.28*gauss(r)]})};
 /* base de Legendre en t = 2x − 1 y mínimos cuadrados con QR (Householder): estable incluso en grado 12 */
 const ph=(x,d)=>{const t=2*x-1,v=[1];if(d>=1)v.push(t);for(let k=1;k<d;k++)v.push(((2*k+1)*t*v[k]-k*v[k-1])/(k+1));return v};
 const lsq=(A,b)=>{const m=A.length,nn=A[0].length;A=A.map(r=>r.slice());b=b.slice();for(let k=0;k<nn;k++){let nr=0;for(let i=k;i<m;i++)nr+=A[i][k]**2;nr=Math.sqrt(nr);if(nr<1e-300)continue;const s=A[k][k]>0?-nr:nr,v=Array(m).fill(0);v[k]=A[k][k]-s;for(let i=k+1;i<m;i++)v[i]=A[i][k];let vv=0;for(let i=k;i<m;i++)vv+=v[i]**2;if(vv<1e-300)continue;for(let j=k;j<nn;j++){let d=0;for(let i=k;i<m;i++)d+=v[i]*A[i][j];d*=2/vv;for(let i=k;i<m;i++)A[i][j]-=d*v[i]}let d=0;for(let i=k;i<m;i++)d+=v[i]*b[i];d*=2/vv;for(let i=k;i<m;i++)b[i]-=d*v[i]}const x=Array(nn).fill(0);for(let i=nn-1;i>=0;i--){let s=b[i];for(let j=i+1;j<nn;j++)s-=A[i][j]*x[j];x[i]=Math.abs(A[i][i])>1e-14?s/A[i][i]:0}return x};
 const fit=(d,lam)=>{const nn=d+1,A=tr.map(([x])=>ph(x,d)),b=tr.map(p=>p[1]);if(lam>0){const s=Math.sqrt(lam*tr.length);for(let i=1;i<nn;i++){const r=Array(nn).fill(0);r[i]=s;A.push(r);b.push(0)}}return lsq(A,b)};
 const pred=(w,x)=>{const v=ph(x,w.length-1);return v.reduce((s,a,i)=>s+a*w[i],0)};
 const rmse=(w,D)=>Math.sqrt(D.reduce((s,[x,y])=>s+(pred(w,x)-y)**2,0)/D.length);
 const calc=()=>{errs=[];for(let d=0;d<=12;d++){const w=fit(d,LAM[li]);errs.push([rmse(w,tr),rmse(w,va)])}};
 const lamTxt=()=>LAM[li]?num(LAM[li],4):'0';
 /* veredicto solo con entrenamiento y validación */
 const verdict=()=>{const [a,b]=errs[deg],best=Math.min(...errs.map(e=>e[1])),bd=errs.findIndex(e=>e[1]===best),abd=errs[bd][0];
  if(a>.42&&b>.42)return `Subajuste: el modelo es demasiado simple${LAM[li]>=.1?' o está demasiado regularizado':''} y falla incluso con los datos de entrenamiento (error ${num(a,2,true)}; el ruido de los datos es de 0,28).`;
  if(b<=best*1.1)return deg===bd?`Zona buena: este es el grado con menos error de validación (${num(b,2,true)}).`:`Zona buena: el error de validación (${num(b,2,true)}) está a menos de un 10${NB}% del mínimo, que se alcanza con grado ${bd} (${num(best,2,true)}).`;
  if(deg<bd)return `Todavía no es lo mejor: con grado ${bd} el error de validación es más bajo (${num(best,2,true)} frente a ${num(b,2,true)}).`;
  if(b>best*1.25&&b-a>.1)return `Sobreajuste: ${a<abd?`el error de entrenamiento es más bajo que con grado ${bd} (${num(a,2,true)} frente a ${num(abd,2,true)}), pero el de validación es mucho más alto (${num(b,2,true)} frente a ${num(best,2,true)})`:`el error de validación es mucho más alto que con grado ${bd} (${num(b,2,true)} frente a ${num(best,2,true)}) y muy superior al de entrenamiento`}. El polinomio memoriza el ruido y falla con datos que no ha visto.`;
  return `Algo peor que con grado ${bd} (${num(b,2,true)} frente a ${num(best,2,true)}): la diferencia es pequeña y, con 14 puntos de validación, puede ser ruido.`};
 const sm=q(el,'.of-m svg'),se=q(el,'.of-e svg');
 let seP=[];const tE=tip(q(el,'.of-e'),()=>seP,{label:'Error de entrenamiento y de validación por grado'});
 const testBox=()=>{const box=q(el,'.of-t'),btn=q(el,'[data-a=test]');btn.disabled=!!tested;btn.textContent=tested?'Test ya evaluado':'Evaluar en test (una sola vez)';
  if(!tested){setHTML(box,'');return}
  const changed=tested.deg!==deg||tested.li!==li;
  setHTML(box,`<p class="lab-ok"><b>Evaluación final en test:</b> RMSE = ${num(tested.te,2,true)} con grado ${tested.deg} y λ = ${tested.lt}, en 60 puntos que no se han usado ni para entrenar ni para elegir. Se mira una sola vez, con el modelo ya elegido por la validación: si después cambias el grado o λ por lo que ves aquí, el test pasa a ser otra validación y deja de medir de forma honesta cómo funcionará el modelo con datos nuevos.</p>${changed?`<p class="lab-warn">Has cambiado el modelo después de mirar el test: esa cifra ya no vale como estimación honesta para el modelo actual. Para volver a evaluar necesitas datos de test nuevos: pulsa «Nuevos datos».</p>`:''}`)};
 const draw=()=>{const w=fit(deg,LAM[li]);
  {/* v6: ejes con marcas (x de 0 a 1, y de −2 a 2) */const Wd=sm.clientWidth,Hd=sm.clientHeight,ml=30,mr=10,mt=10,mb=24,X=x=>ml+x*(Wd-ml-mr),Y=y=>mt+(2.4-y)/4.8*(Hd-mt-mb);let o=`<line x1="${ml}" x2="${Wd-mr}" y1="${Y(0)}" y2="${Y(0)}" class="gl"/><line x1="${ml}" x2="${Wd-mr}" y1="${Hd-mb}" y2="${Hd-mb}" class="ax"/><line x1="${ml}" x2="${ml}" y1="${mt}" y2="${Hd-mb}" class="ax"/>`;
   [-2,-1,0,1,2].forEach(v=>o+=`<text x="${ml-6}" y="${Y(v)+4}" class="t s" text-anchor="end">${num(v)}</text>`);[0,.5,1].forEach(v=>o+=`<text x="${X(v)}" y="${Hd-6}" class="t s" text-anchor="${v===0?'start':v===1?'end':'middle'}">x = ${num(v,1)}</text>`);
   let d='';for(let x=0;x<=1.0001;x+=.01)d+=(d?'L':'M')+X(x).toFixed(1)+' '+Y(Math.sin(2*Math.PI*x)).toFixed(1);o+=`<path d="${d}" class="truth"/>`;
   va.forEach(([x,y])=>o+=`<circle cx="${X(x)}" cy="${Y(y)}" r="4" class="pte"/>`);tr.forEach(([x,y])=>o+=`<circle cx="${X(x)}" cy="${Y(y)}" r="4.6" class="ptr"/>`);
   d='';let pen=false;for(let x=0;x<=1.0001;x+=.004){const y=pred(w,x);if(Math.abs(y)>2.4){pen=false;continue}d+=(pen?'L':'M')+X(x).toFixed(1)+' '+Y(y).toFixed(1);pen=true}o+=`<path d="${d}" class="fit"/>`;sm.innerHTML=o;
   let osc=0;for(let x=.02;x<.99;x+=.02){const a=pred(w,x-.02),b=pred(w,x),c=pred(w,x+.02);if((b-a)*(c-b)<0)osc++}
   sm.setAttribute('aria-label',`Datos y polinomio de grado ${deg}: la curva ajustada tiene ${osc} ${osc===1?'giro':'giros'} entre 0 y 1; la función real, un seno, tiene 2.`)}
  {const Wd=se.clientWidth,Hd=se.clientHeight,ml=34,mr=10,mt=12,mb=26,cap=1.2,X=d=>ml+d/12*(Wd-ml-mr),Y=v=>Hd-mb-Math.min(v,cap)/cap*(Hd-mt-mb);let o=`<line x1="${ml}" x2="${Wd-mr}" y1="${Hd-mb}" y2="${Hd-mb}" class="ax"/><line x1="${ml}" x2="${ml}" y1="${mt}" y2="${Hd-mb}" class="ax"/>`;
   for(let d=0;d<=12;d+=Wd<380?4:2)o+=`<text x="${X(d)}" y="${Hd-8}" class="t s" text-anchor="middle">${d}</text>`;
   [0,.5,1].forEach(v=>o+=`<text x="${ml-6}" y="${Y(v)+4}" class="t s" text-anchor="end">${num(v,1,true)}</text>`);o+=`<text x="${ml+4}" y="${mt+2}" class="t s">RMSE</text>`;
   o+=`<line x1="${X(deg)}" x2="${X(deg)}" y1="${mt+14}" y2="${Hd-mb}" class="cur"/><text x="${X(deg)}" y="${mt+8}" class="of-lb cu" text-anchor="${deg<3?'start':deg>9?'end':'middle'}">grado elegido: ${deg}</text>`;
   [[0,'ltr'],[1,'lte']].forEach(([k,c])=>{o+=`<polyline points="${errs.map((e,d)=>X(d)+','+Y(e[k])).join(' ')}" class="${c}"/>`+errs.map((e,d)=>k?`<rect x="${X(d)-(d===deg?4.5:3)}" y="${Y(e[k])-(d===deg?4.5:3)}" width="${d===deg?9:6}" height="${d===deg?9:6}" class="${c}d"/>`:`<circle cx="${X(d)}" cy="${Y(e[k])}" r="${d===deg?5:3}" class="${c}d"/>`).join('')});
   /* v6: rótulo directo al final de cada curva */const e12=errs[12],yt=Y(e12[0]),yv=Y(e12[1]),sep=Math.abs(yt-yv)<16?(yt>yv?8:-8):0;o+=`<text x="${X(12)-6}" y="${yt+16+Math.max(0,sep)}" class="of-lb tr" text-anchor="end">entrenamiento</text><text x="${X(12)-6}" y="${yv-10+Math.min(0,sep)}" class="of-lb va" text-anchor="end">validación</text>`;
   seP=errs.map((e,d)=>({x:X(d),y:Y(Math.min(e[1],e[0])),t:`<b>Grado ${d}</b><br>Entrenamiento: ${num(e[0],2,true)} · Validación: ${num(e[1],2,true)}`}));
   se.innerHTML=o;tE.refresh();
   const best=Math.min(...errs.map(e=>e[1])),bd=errs.findIndex(e=>e[1]===best);se.setAttribute('aria-label',`Error por grado con λ = ${lamTxt()}: el de entrenamiento baja de ${num(errs[0][0],2,true)} (grado 0) a ${num(errs[12][0],2,true)} (grado 12); el de validación es mínimo con grado ${bd} (${num(best,2,true)}) y vale ${num(errs[12][1],2,true)} con grado 12.`)}
  setR(el,'d',String(deg),'grado '+deg);setR(el,'l',lamTxt(),'λ = '+lamTxt());
  const [a,b]=errs[deg];q(el,'.lab-o').textContent=`Grado ${deg}, λ = ${lamTxt()}: error de entrenamiento ${num(a,2,true)}, error de validación ${num(b,2,true)}. ${verdict()}`;
  testBox();if(q(el,'details.lab-alt').open)tbl()};
 const tbl=()=>{q(el,'.of-tb').innerHTML=`<table class="lab-tbl"><caption>RMSE con λ = ${lamTxt()}</caption><thead><tr><th scope="col">Grado</th><th scope="col">Entrenamiento</th><th scope="col">Validación</th></tr></thead><tbody>${errs.map((e,d)=>`<tr${d===deg?' aria-current="true" style="font-weight:700"':''}><td>${d}</td><td>${num(e[0],3,true)}</td><td>${num(e[1],3,true)}</td></tr>`).join('')}</tbody></table>`};
 q(el,'details.lab-alt').addEventListener('toggle',tbl);
 const announce=()=>say(q(el,'.lab-o').textContent);
 el.addEventListener('input',e=>{const k=e.target.dataset.k;if(k==='d'){deg=+e.target.value;draw();announce()}if(k==='l'){li=+e.target.value;calc();draw();announce()}});
 el.addEventListener('click',e=>{const a=e.target.closest('[data-a]')?.dataset.a;
  if(a==='new'){seed=Math.floor(Math.random()*1e6)+1;tested=null;gen();calc();draw();say('Datos nuevos. '+q(el,'.lab-o').textContent,200)}
  if(a==='test'&&!tested){const w=fit(deg,LAM[li]);tested={deg,li,lt:lamTxt(),te:rmse(w,te)};draw();const bx=q(el,'.of-t .lab-ok');bx.tabIndex=-1;bx.focus();say(q(el,'.of-t').textContent,150)}});
 gen();calc();live(q(el,'.of-g'),draw)};

/* ---------- red neuronal en el navegador ---------- */
LABS.playground=el=>{
 const LR=[.003,.01,.03,.1,.3,1,3],MAXE=3000;let ds='circle',layers=1,neu=4,lri=4,run=false,epoch=0,net,data,hist=[],raf=0,dseed=5,tested=null,vis=true,stopMsg='';const say=sayer(el);
 const ZN=['arriba a la izquierda','arriba','arriba a la derecha','a la izquierda','en el centro','a la derecha','abajo a la izquierda','abajo','abajo a la derecha'];
 el.innerHTML=head(el,'Una red neuronal aprendiendo en tu navegador','Dos clases: A (cuadrados) y B (círculos). Los puntos rellenos son de entrenamiento; los huecos, de validación, que la red no usa para aprender. El test se guarda aparte y se mira una sola vez. El fondo es lo que predice la red.')+`<div class="pg"><div class="pg-cv"><canvas width="360" height="360" role="img" aria-label="Regiones de decisión de la red"></canvas><div class="pg-leg" aria-hidden="true"><span class="lab-k2"><svg width="14" height="14"><rect x="2" y="2" width="10" height="10" class="pgA"/></svg>Clase A, entrenamiento</span><span class="lab-k2"><svg width="14" height="14"><rect x="2.5" y="2.5" width="9" height="9" fill="none" stroke-width="2" class="pgAs"/></svg>Clase A, validación</span><span class="lab-k2"><svg width="14" height="14"><circle cx="7" cy="7" r="5" class="pgB"/></svg>Clase B, entrenamiento</span><span class="lab-k2"><svg width="14" height="14"><circle cx="7" cy="7" r="4.5" fill="none" stroke-width="2" class="pgBs"/></svg>Clase B, validación</span></div></div><div class="pg-ctl">
 <p class="mini-t" aria-hidden="true">Datos</p>${radios('ds','Datos',[['circle','Círculo'],['xor','XOR'],['spiral','Espiral']],ds)}
 <p class="mini-t" aria-hidden="true">Arquitectura</p>${radios('ly','Arquitectura',[['1','1 capa oculta'],['2','2 capas ocultas']],'1')}${rng('n','Neuronas por capa',1,16,1,neu)}${rng('lr','Tasa de aprendizaje',0,6,1,lri)}
 <div class="lbtns"><button type="button" class="lb" data-a="run">Entrenar</button><button type="button" class="lb ghost" data-a="reset">Reiniciar</button><button type="button" class="lb ghost" data-a="test" disabled>Evaluar en test (una sola vez)</button></div>
 <dl class="pg-st"><div><dt>Época</dt><dd data-s="e">0</dd></div><div><dt>Pérdida (entrenamiento)</dt><dd data-s="l">–</dd></div><div><dt>Exactitud (entrenamiento)</dt><dd data-s="a">–</dd></div><div><dt>Exactitud (validación)</dt><dd data-s="v">–</dd></div></dl>
 <p class="mini-t">Pérdida de entrenamiento por época</p><div class="fbox pg-h"><svg role="img" aria-label="Curva de pérdida"></svg></div><details class="lab-alt pg-alt"><summary>Ver la pérdida en una tabla</summary><div class="pg-tb"></div></details></div></div>
 <p class="lab-o pg-d"></p><div class="pg-t" aria-live="polite"></div><p class="lab-note">«Reiniciar» saca una muestra nueva de puntos y empieza con pesos nuevos. El entrenamiento se pausa solo cuando el laboratorio no está a la vista.</p>`;
 const cv=q(el,'canvas'),ctx=cv.getContext('2d'),sh=q(el,'.pg-h svg');
 let pgP=[],lastTbl=0;const now0=()=>performance.now();const tL=tip(q(el,'.pg-h'),()=>pgP,{label:'Pérdida de entrenamiento por época'});
 const pgTbl=()=>{const st=Math.max(1,Math.ceil(hist.length/20)),rows=hist.filter((_,i)=>i%st===0||i===hist.length-1);q(el,'.pg-tb').innerHTML=rows.length?`<table class="lab-tbl"><caption>Pérdida de entrenamiento${st>1?` (una de cada ${st} épocas registradas)`:''}</caption><thead><tr><th scope="col">Época</th><th scope="col">Pérdida</th></tr></thead><tbody>${rows.map(([e,l])=>`<tr><td>${e}</td><td>${num(l,3,true)}</td></tr>`).join('')}</tbody></table>`:'<p class="lab-note">Aún no hay épocas: pulsa «Entrenar».</p>'};
 q(el,'.pg-alt').addEventListener('toggle',pgTbl);
 /* split: 60 % entrenamiento, 20 % validación, 20 % test */
 const gen=()=>{const r=rand(dseed),P=[];
  if(ds==='circle')for(let i=0;i<300;i++){const x=r()*2-1,y=r()*2-1,d=Math.hypot(x,y);if(Math.abs(d-.55)<.06)continue;P.push([x,y,d<.55?1:0])}
  if(ds==='xor')for(let i=0;i<280;i++){let x=r()*2-1,y=r()*2-1;if(Math.abs(x)<.08)x+=Math.sign(x||1)*.1;if(Math.abs(y)<.08)y+=Math.sign(y||1)*.1;P.push([x,y,x*y>0?1:0])}
  if(ds==='spiral')for(let c=0;c<2;c++)for(let i=0;i<140;i++){const t=i/140,a=t*3*Math.PI+c*Math.PI,rr=.08+.82*t;P.push([rr*Math.cos(a)+.03*gauss(r),rr*Math.sin(a)+.03*gauss(r),c])}
  shuffle(P,r);P.forEach((p,i)=>p[3]=i%5===0?1:i%5===1?2:0);data=P};
 const init=()=>{const s=[2,...Array(layers).fill(neu),1];net=[];for(let l=0;l<s.length-1;l++){const W=[],sc=Math.sqrt(1/s[l]);for(let o=0;o<s[l+1];o++)W.push(Array.from({length:s[l]},()=>gauss(Math.random)*sc*1.2));net.push({W,b:Array(s[l+1]).fill(0)})}epoch=0;hist=[]};
 const fwd=(x,y)=>{const A=[[x,y]];net.forEach((L,l)=>{const a=A[l],last=l===net.length-1;A.push(L.W.map((w,o)=>{let z=L.b[o];for(let i=0;i<a.length;i++)z+=w[i]*a[i];return last?1/(1+Math.exp(-z)):Math.tanh(z)}))});return A};
 const trainIdx=()=>data.map((_,i)=>i).filter(i=>data[i][3]===0);
 const trainEpoch=()=>{const lr=LR[lri],idx=shuffle(trainIdx()),bs=16;
  for(let s=0;s<idx.length;s+=bs){const G=net.map(L=>({W:L.W.map(r=>r.map(()=>0)),b:L.b.map(()=>0)}));const B=idx.slice(s,s+bs);
   for(const i of B){const [x,y,t]=data[i],A=fwd(x,y);let dl=[A[A.length-1][0]-t];for(let l=net.length-1;l>=0;l--){const a=A[l],L=net[l];dl.forEach((d,o)=>{G[l].b[o]+=d;for(let k=0;k<a.length;k++)G[l].W[o][k]+=d*a[k]});if(l>0){dl=a.map((av,k)=>{let s2=0;dl.forEach((d,o)=>s2+=L.W[o][k]*d);return s2*(1-av*av)})}}}
   net.forEach((L,l)=>{L.b=L.b.map((v,o)=>v-lr*G[l].b[o]/B.length);L.W=L.W.map((r,o)=>r.map((v,k)=>v-lr*G[l].W[o][k]/B.length))})}epoch++};
 const stats=()=>{const S=[[0,0,0],[0,0,0],[0,0,0]];let ls=0;for(const [x,y,t,sp] of data){const p=Math.min(Math.max(fwd(x,y).at(-1)[0],1e-7),1-1e-7),hit=(p>.5)===(t===1);S[sp][0]++;S[sp][1]+=hit;if(sp===0)ls+=-(t*Math.log(p)+(1-t)*Math.log(1-p))}return{loss:ls/S[0][0],acc:S[0][1]/S[0][0],val:S[1][1]/S[1][0],test:S[2][1]/S[2][0],nT:S[2][0]}};
 const describe=()=>{const Z=Array(9).fill(0).map(()=>[0,0]);const N=30;for(let i=0;i<N;i++)for(let j=0;j<N;j++){const x=(i+.5)/N*2-1,y=1-(j+.5)/N*2,p=fwd(x,y).at(-1)[0],z=Math.floor(j/N*3)*3+Math.floor(i/N*3);Z[z][p>.5?1:0]++}
  const B=ZN.filter((_,k)=>Z[k][1]>Z[k][0]),A=ZN.filter((_,k)=>Z[k][1]<=Z[k][0]);const list=a=>a.length===9?'todo el plano':a.length?a.join(', '):'ninguna zona';
  return `Lo que dibuja la red (en cada zona del plano, la clase que predice en la mayor parte): clase B (círculos) ${list(B)}; clase A (cuadrados) ${list(A)}.`};
 let colA,colB,ink,bgc,cfr=0;const colors=(force)=>{if(!force&&colA&&++cfr%60)return;colA=colorOf(el,'--blue','#0066FF');colB=colorOf(el,'--cyan2','#0091b3');ink=colorOf(el,'--ink','#0B1320');bgc=colorOf(el,'--bg','#ffffff');el.style.setProperty('--pgA-c',colA);el.style.setProperty('--pgB-c',colB);qa(el,'.pgA').forEach(s=>s.setAttribute('fill',colA));qa(el,'.pgB').forEach(s=>s.setAttribute('fill',colB));qa(el,'.pgAs').forEach(s=>s.setAttribute('stroke',colA));qa(el,'.pgBs').forEach(s=>s.setAttribute('stroke',colB))};
 const rgbArr=c=>(c.match(/[\d.]+/g)||[255,255,255]).slice(0,3).map(Number);
 let lastDesc=0,frm=0;
 const draw=(full)=>{colors(full);const host=q(el,'.pg-cv'),S=Math.max(200,Math.min(host.clientWidth,400)),dpr=window.devicePixelRatio||1;if(cv.width!==Math.round(S*dpr)){cv.width=Math.round(S*dpr);cv.height=Math.round(S*dpr)}
  ctx.setTransform(cv.width/S,0,0,cv.width/S,0,0);const cA=rgbArr(colA),cB=rgbArr(colB),bg=rgbArr(bgc),N=S<300?30:40,c=S/N;
  for(let i=0;i<N;i++)for(let j=0;j<N;j++){const x=(i+.5)/N*2-1,y=1-(j+.5)/N*2,p=fwd(x,y).at(-1)[0],k=.08+.24*Math.abs(p-.5)*2,col=(p>.5?cB:cA).map((v,z)=>Math.round(bg[z]+(v-bg[z])*k));ctx.fillStyle=`rgb(${col})`;ctx.fillRect(i*c,j*c,c+1,c+1)}
  for(const [x,y,t,sp] of data){if(sp===2&&!tested)continue;const px=(x+1)/2*S,py=(1-y)/2*S,col=t?colB:colA;ctx.beginPath();if(t)ctx.arc(px,py,sp?4.3:4.2,0,7);else ctx.rect(px-3.9,py-3.9,7.8,7.8);
   if(sp){ctx.fillStyle=bgc;ctx.fill();ctx.lineWidth=2.4;ctx.strokeStyle=col;ctx.stroke()}else{ctx.fillStyle=col;ctx.fill();ctx.lineWidth=1.2;ctx.strokeStyle=ink;ctx.stroke()}}
  const st=stats();if(epoch&&(!hist.length||hist.at(-1)[0]!==epoch))hist.push([epoch,st.loss]);if(hist.length>300)hist.shift();
  q(el,'[data-s=e]').textContent=epoch;q(el,'[data-s=l]').textContent=epoch?num(st.loss,3):'–';q(el,'[data-s=a]').textContent=epoch?pct(st.acc):'–';q(el,'[data-s=v]').textContent=epoch?pct(st.val):'–';
  /* v6: minicurva con eje (0 y máximo), primera y última época y el último valor rotulado; tooltip por época */
  const Wd=sh.clientWidth,Hd=sh.clientHeight,ml=34,mr=8,mt=8,mb=16,mx=Math.max(.7,...hist.map(h=>h[1])),HX=i=>ml+i/Math.max(1,hist.length-1)*(Wd-ml-mr),HY=v=>Hd-mb-v/mx*(Hd-mt-mb);
  if(hist.length>1){const lv=hist.at(-1);sh.innerHTML=`<line x1="${ml}" x2="${ml}" y1="${mt}" y2="${Hd-mb}" class="ax"/><line x1="${ml}" x2="${Wd-mr}" y1="${Hd-mb}" y2="${Hd-mb}" class="ax"/><text x="${ml-4}" y="${HY(mx)+4}" class="mini-ax" text-anchor="end">${num(mx,1,true)}</text><text x="${ml-4}" y="${HY(0)+3}" class="mini-ax" text-anchor="end">0</text><text x="${ml}" y="${Hd-3}" class="mini-ax">época ${hist[0][0]}</text><text x="${Wd-mr}" y="${Hd-3}" class="mini-ax" text-anchor="end">${lv[0]}</text><polyline class="cv2" points="${hist.map((v,i)=>HX(i).toFixed(1)+','+HY(v[1]).toFixed(1)).join(' ')}"/><text x="${Wd-mr-2}" y="${Math.max(mt+9,HY(lv[1])-5)}" class="mini-last" text-anchor="end">${num(lv[1],3,true)}</text>`;
   const st=Math.max(1,Math.ceil(hist.length/120));pgP=hist.map((v,i)=>({x:HX(i),y:HY(v[1]),t:`<b>Época ${v[0]}</b><br>Pérdida: ${num(v[1],3,true)}`})).filter((_,i)=>i%st===0||i===hist.length-1);tL.refresh()}
  else{pgP=[];sh.innerHTML=`<text x="8" y="${Hd/2+4}" class="t s">Pulsa «Entrenar»</text>`}
  const det=q(el,'.pg-alt');if(det&&det.open&&(!run||now0()-lastTbl>1000)){lastTbl=now0();pgTbl()}
  sh.setAttribute('aria-label',hist.length>1?`Pérdida de entrenamiento: de ${num(hist[0][1],3)} a ${num(hist.at(-1)[1],3)} en ${epoch} épocas.`:'Aún no hay curva de pérdida.');
  const now=performance.now();if(full||!run||now-lastDesc>1500){lastDesc=now;const d=describe();q(el,'.pg-d').textContent=(epoch?`Época ${epoch}: exactitud ${pct(st.acc)} en entrenamiento y ${pct(st.val)} en validación. `:'Red sin entrenar. ')+d+(stopMsg?' '+stopMsg:'');cv.setAttribute('aria-label','Regiones de decisión de la red. '+d)}
  const tb=q(el,'[data-a=test]');tb.disabled=!epoch||!!tested;tb.textContent=tested?'Test ya evaluado':'Evaluar en test (una sola vez)';
  const box=q(el,'.pg-t');if(tested){const changed=tested.epoch!==epoch||tested.cfg!==cfg();setHTML(box,`<p class="lab-ok"><b>Exactitud en test: ${pct(tested.acc)}</b> (${tested.n} puntos que la red no ha usado ni para entrenar ni para elegir la configuración; ahora se ven en el dibujo). Se mira una sola vez, al final: si sigues ajustando la red mirando este número, deja de ser una medida honesta.</p>${changed?'<p class="lab-warn">Has seguido entrenando o has cambiado la red después de mirar el test: esa cifra ya no vale para el modelo actual. Pulsa «Reiniciar» para trabajar con datos nuevos.</p>':''}`)}else setHTML(box,'')};
 const cfg=()=>[ds,layers,neu,lri].join('|');
 const loop=()=>{raf=0;if(!el.isConnected){run=false;return}if(!run)return;if(!vis||document.hidden)return;stopMsg='';/* v6: hasta 2 épocas por fotograma, pero sin pasar de 8 ms (en móvil lento, 1), y redibuja uno de cada dos fotogramas: fluido también en móvil */const t0=performance.now();let ne=0;do{trainEpoch();ne++}while(ne<2&&performance.now()-t0<8&&epoch<MAXE);if(epoch>=MAXE){setRun(false,`Entrenamiento detenido en la época ${MAXE}: a partir de aquí apenas cambia. Pulsa «Entrenar» si quieres seguir.`);return}if((++frm&1)===0)draw();raf=requestAnimationFrame(loop)};
 const setRun=(v,msg)=>{run=v;stopMsg=msg||'';if(v&&epoch>=MAXE)stopMsg='';q(el,'[data-a=run]').textContent=v?'Pausar':'Entrenar';if(v&&!raf)raf=requestAnimationFrame(loop);if(!v){draw(true);say(q(el,'.pg-d').textContent,300)}};
 const io=new IntersectionObserver(es=>{for(const e of es){vis=e.isIntersecting;if(vis&&run&&!raf)raf=requestAnimationFrame(loop)}},{threshold:.05});io.observe(el);
 const onVis=()=>{if(!el.isConnected){document.removeEventListener('visibilitychange',onVis);io.disconnect();return}if(!document.hidden&&run&&!raf)raf=requestAnimationFrame(loop)};document.addEventListener('visibilitychange',onVis);
 const reset=newData=>{if(newData){dseed=(dseed*48271)%2147483647||5;tested=null}gen();init();stopMsg='';draw(true)};
 onRadio(el,(k,v)=>{if(k==='ds')ds=v;if(k==='ly')layers=+v;tested=null;reset(false);say(q(el,'.pg-d').textContent)});
 el.addEventListener('input',e=>{const k=e.target.dataset.k;if(k==='n'){neu=+e.target.value;setR(el,'n',String(neu),neu+(neu===1?' neurona':' neuronas'));reset(false);say(`${neu} ${neu===1?'neurona':'neuronas'} por capa. Red reiniciada.`)}if(k==='lr'){lri=+e.target.value;setR(el,'lr',num(LR[lri],3),'tasa '+num(LR[lri],3))}});
 el.addEventListener('click',e=>{const a=e.target.closest('[data-a]')?.dataset.a;if(a==='run')setRun(!run);if(a==='reset'){reset(true);say('Datos y pesos nuevos. '+q(el,'.pg-d').textContent)}
  if(a==='test'&&!tested&&epoch){if(run)setRun(false);const s=stats();tested={acc:s.test,n:s.nT,epoch,cfg:cfg()};draw(true);const bx=q(el,'.pg-t .lab-ok');bx.tabIndex=-1;bx.focus();say(q(el,'.pg-t').textContent,150)}});
 setR(el,'n',String(neu),neu+' neuronas');setR(el,'lr',num(LR[lri],3),'tasa '+num(LR[lri],3));
 reset(false);live(q(el,'.pg'),()=>draw(true))};

/* ---------- atención ---------- */
LABS.attn=el=>{
 const S={a:['La','gata','no','cruzó','la','calle','porque','estaba','cansada'],b:['La','gata','no','cruzó','la','calle','porque','era','demasiado','ancha']};
 const base={La:{gata:1.4},gata:{La:1.4,cruzó:.6},no:{cruzó:1.8},cruzó:{gata:2,calle:1.5,no:1},la:{calle:1.8},calle:{la:1.6,cruzó:1},porque:{cruzó:1.5}};
 const B={a:{...base,porque:{cruzó:1.5,estaba:1},estaba:{gata:2.4,cansada:1.3,calle:.4},cansada:{gata:3.2,estaba:1.3,calle:.6}},b:{...base,porque:{cruzó:1.5,era:1},era:{calle:2.4,ancha:1.3},demasiado:{ancha:2.2},ancha:{calle:3.2,demasiado:1.4,gata:.4}}};
 let s='a',h='coref',causal=true,sel=8,ov={};const say=sayer(el);
 el.innerHTML=head(el,'Atención: a qué palabras mira cada palabra','Las puntuaciones de partida están escritas a mano, no salen de un modelo real. Puedes cambiarlas: los pesos se calculan de verdad con softmax.')+`<div class="lab-c">${radios('s','Frase',[['a','…porque estaba cansada'],['b','…porque era demasiado ancha']],'a')}${radios('h','Cabeza de atención',[['coref','Cabeza 1: de quién se habla'],['loc','Cabeza 2: palabras vecinas']],'coref')}<button type="button" class="tgl" data-a="mask" aria-pressed="true"><i aria-hidden="true"></i>Máscara causal</button></div>
 <p class="mini-t" id="${nid('at')}">Pulsa una palabra para ver hacia dónde mira</p><div class="at-t" role="group" aria-label="Palabra que pregunta"></div><p class="lab-o"></p>
 <p class="mini-t">Puntuaciones de la palabra elegida con cada una de las demás (q · k / √d). Cámbialas y mira el reparto:</p>
 <p class="lab-f">peso<sub>j</sub> = e<sup>s<sub>j</sub></sup> / Σ<sub>k</sub> e<sup>s<sub>k</sub></sup> &nbsp;(solo entre las palabras que la máscara deja ver)</p>
 <div class="at-ed"></div><div class="lbtns"><button type="button" class="lb ghost" data-a="rs">Restablecer las puntuaciones</button></div>
 <p class="mini-t" style="margin-top:14px">Matriz de pesos en %: cada fila es una palabra que pregunta, cada columna una palabra que responde. Rayado: enmascarada.</p><p class="at-hint">Desliza la tabla hacia los lados para ver todas las columnas.</p><div class="scroll"><table class="at-mt"></table></div>
 <p class="lab-note">Los pesos de atención muestran dónde mira una cabeza, no por qué decide el modelo: no son una explicación fiel. Y en un modelo real hay decenas de cabezas por capa, mucho menos limpias que estas dos.</p>`;
 const key=(i,j)=>s+h+i+'-'+j;
 const score=(i,j)=>{const w=S[s],k=key(i,j);if(k in ov)return ov[k];if(h==='loc')return j===i?1.2:-1.4*Math.abs(i-j)+(Math.abs(i-j)===1?1.6:0);return (j===i?1:0)+((B[s][w[i]]||{})[w[j]]||0)};
 const row=i=>{const w=S[s],sc=w.map((_,j)=>causal&&j>i?-Infinity:score(i,j)),m=Math.max(...sc),e=sc.map(v=>v===-Infinity?0:Math.exp(v-m)),t=e.reduce((a,b)=>a+b);return e.map(v=>v/t)};
 const M=()=>S[s].map((_,i)=>row(i));
 const P=v=>Math.round(v*100);
 /* v6: porcentajes enteros por fila con mayor resto: cada fila suma 100, y fichas, editor y matriz dicen lo mismo */
 const RP=r=>LR(r.map(v=>v*100));
 const buildTokens=()=>{q(el,'.at-t').innerHTML=S[s].map((x,j)=>`<button type="button" class="tok" data-j="${j}" aria-pressed="${j===sel}"><span>${x}</span><small></small></button>`).join('')};
 const buildEditor=()=>{const w=S[s];q(el,'.at-ed').innerHTML=w.map((x,j)=>{const msk=causal&&j>sel;const id=nid('s');return msk?`<div class="at-c msk"><span>${x}</span><span aria-hidden="true">−∞</span><small data-pw="${j}"></small></div>`:`<label class="at-c" for="${id}"><span>${x}${j===sel?' (ella misma)':''}</span><input id="${id}" type="text" inputmode="decimal" autocomplete="off" value="${num(score(sel,j),2)}" data-sj="${j}" aria-label="Puntuación de «${w[sel]}» con «${x}» (posición ${j+1})"><small data-pw="${j}"></small></label>`}).join('')};
 const update=()=>{const w=S[s],A=M(),r=A[sel],RA=A.map(RP),rr=RA[sel];
  qa(el,'.at-t .tok').forEach((b,j)=>{b.setAttribute('aria-pressed',j===sel);b.classList.toggle('on',j===sel);b.style.setProperty('--w',Math.min(85,rr[j])+'%');q(b,'small').textContent=(j===sel?'pregunta · ':'')+(causal&&j>sel?'oculta':rr[j]+NB+'%')});
  qa(el,'[data-pw]').forEach(sm=>{const j=+sm.dataset.pw;sm.textContent=causal&&j>sel?'Enmascarada: peso 0 %':`peso ${rr[j]}${NB}%`});
  const top=r.map((v,j)=>[w[j],v,j]).filter(x=>x[2]!==sel).sort((a,b)=>b[1]-a[1]).slice(0,3).filter(x=>x[1]>.005);
  const msg=top.length?`«${w[sel]}» reparte su atención sobre todo entre ${top.map(([x,v,j])=>`«${x}» (${rr[j]}${NB}%)`).join(', ')}${r[sel]>.2?`, y se mira a sí misma (${rr[sel]}${NB}%)`:''}.`:`«${w[sel]}» es la primera palabra: con máscara causal solo puede mirarse a sí misma.`;
  q(el,'.lab-o').textContent=msg;
  q(el,'.at-mt').innerHTML=`<caption class="sr">Pesos de atención en porcentaje. Filas: palabra que pregunta. Columnas: palabra que responde.</caption><thead><tr><td></td>${w.map((x,j)=>`<th scope="col">${x}<span class="sr"> (${j+1})</span></th>`).join('')}</tr></thead><tbody>${A.map((rw,i)=>`<tr class="${i===sel?'on':''}" data-i="${i}"><th scope="row">${w[i]}<span class="sr"> (${i+1})</span></th>${rw.map((v,j)=>causal&&j>i?'<td class="msk"><span class="sr">enmascarada</span></td>':`<td style="--w:${RA[i][j]}%" class="${v>=.93?'hi':''}">${RA[i][j]}</td>`).join('')}</tr>`).join('')}</tbody>`;
  return msg};
 const full=()=>{if(sel>=S[s].length)sel=S[s].length-1;buildEditor();return update()};
 onRadio(el,(k,v)=>{if(k==='s'){s=v;sel=S[v].length-1;buildTokens()}if(k==='h')h=v;say(full())});
 el.addEventListener('input',e=>{const j=e.target.dataset.sj;if(j==null)return;const v=parseNum(e.target.value);if(!isFinite(v))return;ov[key(sel,+j)]=Math.max(-10,Math.min(10,v));say(update(),900)});
 el.addEventListener('click',e=>{const t=e.target.closest('.tok');if(t){sel=+t.dataset.j;say(full(),150);return}
  const c=e.target.closest('.at-mt tbody tr');if(c&&e.target.closest('td:not(.msk)')){sel=+c.dataset.i;say(full(),150);return}
  const a=e.target.closest('[data-a]')?.dataset.a;if(a==='mask'){causal=!causal;e.target.closest('[data-a]').setAttribute('aria-pressed',causal);say((causal?'Máscara causal activada. ':'Máscara causal desactivada: cada palabra ve también las siguientes. ')+full())}
  if(a==='rs'){for(const k in ov)if(k.startsWith(s+h+sel+'-'))delete ov[k];say('Puntuaciones restablecidas. '+full())}});
 buildTokens();full()};

/* ---------- búsqueda semántica ---------- */
LABS.retrieval=el=>{
 /* Vectores ilustrativos de 24 dimensiones: una componente común (como en los embeddings reales, que son anisótropos),
    una por tema, otras por subtema y un poco de ruido fijo. La similitud se calcula con los vectores completos. */
 let sd=7;const rr=()=>(sd=sd*16807%2147483647)/2147483647;const V=o=>{const v=Array(24).fill(0);for(const k in o)v[k]=o[k];for(let i=18;i<24;i++)v[i]=(rr()-.5)*.5;return v};const Bc=.62;
 const T={Cocina:['--rtc','#0091b3','circ','var(--rtt)'],'Fútbol':['--ink','#0B1320','sq','var(--bg)'],'Machine learning':['--blue','#0066FF','tri','#fff'],Viajes:['--muted','#64748B','dia','var(--rtt)']};
 /* [título, tema, vector, posición en el mapa (x, y entre −1 y 1)] */
 const D=[['Receta de tortilla de patatas con cebolla','Cocina',V({0:Bc,1:1,5:1.1}),[-.78,.55]],['Cómo hacer un buen sofrito para el arroz','Cocina',V({0:Bc,1:1,6:1}),[-.5,.78]],['Postres fáciles sin horno','Cocina',V({0:Bc,1:1,7:1.1,16:.3}),[-.42,.42]],
  ['Crónica del partido de fútbol del domingo','Fútbol',V({0:Bc,2:1,8:1}),[.5,.78]],['El fuera de juego explicado con ejemplos','Fútbol',V({0:Bc,2:1,9:1,16:.3}),[.76,.5]],
  ['Cómo entrenar una red neuronal con PyTorch','Machine learning',V({0:Bc,3:1,10:1.1,16:.2}),[-.5,-.5]],['Qué es el sobreajuste y cómo evitarlo','Machine learning',V({0:Bc,3:1,11:1.1}),[-.82,-.36]],['Introducción a los modelos de lenguaje','Machine learning',V({0:Bc,3:1,12:1,16:.6}),[-.36,-.82]],
  ['Qué ver en Lisboa en tres días','Viajes',V({0:Bc,4:1,13:1}),[.5,-.46]],['Viajar barato en tren por Europa','Viajes',V({0:Bc,4:1,14:1}),[.8,-.5]],['Qué llevar en la mochila para el Camino de Santiago','Viajes',V({0:Bc,4:1,15:1}),[.56,-.8]]];
 const Q=[['Mi modelo acierta con los datos de entrenamiento pero falla con datos nuevos',V({0:Bc,3:.8,11:1.2,10:.25})],['¿Qué puedo cocinar esta noche con huevos y patatas?',V({0:Bc,1:1,5:1})],['Planes para una escapada de fin de semana',V({0:Bc,4:1,13:.7,14:.3,15:.3})],['¿Por qué el árbitro anuló el gol?',V({0:Bc,2:1,9:.9,8:.4})],['Quiero aprender PyTorch desde cero',V({0:Bc,3:.8,10:1,16:.8})],['¿Qué tiempo hará mañana en Bilbao?',V({0:Bc,17:1.2,4:.25})]];
 const cos=(a,b)=>{let s=0,na=0,nb=0;for(let i=0;i<a.length;i++){s+=a[i]*b[i];na+=a[i]**2;nb+=b[i]**2}return s/Math.sqrt(na*nb)};
 const TH=.5,K=3;let qi=0;const say=sayer(el);
 el.innerHTML=head(el,'Búsqueda semántica: recuperar por significado','Vectores ilustrativos de 24 dimensiones; los embeddings reales tienen cientos o miles. El mapa es una proyección aproximada a 2D: las similitudes de la lista se calculan con los vectores completos.')+`<p class="mini-t" aria-hidden="true">Elige una pregunta</p>${radios('q','Pregunta',Q.map((x,i)=>[String(i),x[0]]),'0','rq')}<p class="lab-o rt-o"></p>
 <div class="rt-g"><div class="fbox rt-m"><svg role="img" aria-label="Mapa de los documentos"></svg></div><ol class="rt-l" aria-label="Documentos ordenados por similitud con la pregunta (de 0 a 1; se recuperan los que superan 0,5)"></ol></div><div class="legend">${Object.entries(T).map(([k,[v,fb,sh]])=>`<span class="lab-k2"><svg width="16" height="16" aria-hidden="true">${shape(sh,8,8,5,`style="fill:var(${v},${fb})"`)}</svg>${k}</span>`).join('')}<span class="lab-k2"><svg width="16" height="16" aria-hidden="true"><circle cx="8" cy="8" r="5.5" fill="none" stroke="var(--ink)" stroke-width="2.5"/><circle cx="8" cy="8" r="1.6" fill="var(--ink)"/></svg>Tu pregunta</span></div>
 <p class="lab-note">Recupera como mucho ${K} documentos, y solo los que superan una similitud de 0,5 (la raya vertical de cada barra; la barra azul es un documento recuperado). Fíjate en que los textos sin relación no dan 0: dan un valor bajo pero positivo (aquí, entre 0,1 y 0,3), porque los embeddings reales comparten una parte común. Ese valor de base depende del modelo, así que el umbral se calibra con tu modelo y tus datos.</p>`;
 el.style.setProperty('--rtc','var(--cyan2)');el.style.setProperty('--rtt','light-dark(#fff,#0B1320)');
 const sv=q(el,'.rt-m svg');
 let mapP=[];const tR=tip(q(el,'.rt-m'),()=>mapP,{mode:'xy',label:'Mapa de los documentos y de tu pregunta'});
 const sims=()=>D.map((d,i)=>[i,cos(Q[qi][1],d[2])]).sort((a,b)=>b[1]-a[1]);
 const f2=v=>num(v,2,true);
 const draw=()=>{const S=sims(),rank=new Map(S.map(([i],k)=>[i,k])),top=new Set(S.slice(0,K).filter(x=>x[1]>TH).map(x=>x[0])),sim=new Map(S);
  const Wd=sv.clientWidth,Hd=sv.clientHeight,cx=Wd/2,cy=Hd/2,R=Math.min(Wd,Hd)/2-18;
  if(R>10){const P=([x,y])=>[cx+R*x,cy-R*y];
   let o=`<line x1="${cx-R}" x2="${cx+R}" y1="${cy}" y2="${cy}" class="gl"/><line y1="${cy-R}" y2="${cy+R}" x1="${cx}" x2="${cx}" class="gl"/>`;
   /* la pregunta se sitúa cerca de los documentos más parecidos (media ponderada) */
   let wx=0,wy=0,ws=0;S.forEach(([i,v])=>{const w=Math.max(0,v)**6;wx+=w*D[i][3][0];wy+=w*D[i][3][1];ws+=w});
   /* sitio libre más cercano al objetivo, sin pisar ningún documento */
   const tx=wx/ws*.8,ty=wy/ws*.8,md=(x,y)=>Math.min(...D.map(d=>Math.hypot(d[3][0]-x,d[3][1]-y)));let bq=[0,0],bs=1e9;
   for(let gx=-1;gx<=1.001;gx+=.05)for(let gy=-1;gy<=1.001;gy+=.05){if(md(gx,gy)<.2)continue;const c=Math.hypot(gx-tx,gy-ty);if(c<bs){bs=c;bq=[gx,gy]}}
   const qp=P(bq);
   D.forEach((d,i)=>{if(top.has(i)){const [x,y]=P(d[3]);o+=`<line x1="${qp[0]}" y1="${qp[1]}" x2="${x}" y2="${y}" stroke="var(--ink)" stroke-width="1.6" stroke-dasharray="5 4"/>`}});
   D.forEach((d,i)=>{const [x,y]=P(d[3]),[v,fb,sh]=T[d[1]],on=top.has(i);o+=shape(sh,x,y,on?12:10,`style="fill:var(${v},${fb})" stroke="${on?'var(--ink)':'var(--bg)'}" stroke-width="${on?3:2}"`)+`<text x="${x}" y="${y+(sh==='tri'?6:4.5)}" text-anchor="middle" style="font-size:11px;font-weight:700;fill:${T[d[1]][3]}">${i+1}</text>`});
   o+=`<circle cx="${qp[0]}" cy="${qp[1]}" r="9" fill="var(--bg)" stroke="var(--ink)" stroke-width="3"/><circle cx="${qp[0]}" cy="${qp[1]}" r="2.6" fill="var(--ink)"/>`;
   sv.innerHTML=o;mapP=D.map((d,i)=>{const [x,y]=P(d[3]);return{x,y,t:`<b>${i+1}. ${d[0]}</b><br>${d[1]} · similitud ${f2(sim.get(i))}${top.has(i)?' · recuperado':''}`}});mapP.push({x:qp[0],y:qp[1],t:`<b>Tu pregunta</b><br>${Q[qi][0]}`});tR.refresh()}
  sv.setAttribute('aria-label',`Mapa aproximado: los documentos se agrupan por tema (cocina arriba a la izquierda, fútbol arriba a la derecha, machine learning abajo a la izquierda y viajes abajo a la derecha). La pregunta cae ${top.size?'junto a los documentos recuperados: '+[...top].map(i=>i+1).join(', '):'lejos de todos los grupos'}.`);
  q(el,'.rt-l').innerHTML=`<li class="rt-h" aria-hidden="true"><span></span><span class="rx">Documento</span><span class="rt-sc"><span>0</span><span class="u">0,5</span><span>1</span></span><span>Sim.</span></li>`+S.map(([i,v],k)=>{const on=top.has(i),cm=on?'Recuperado: está entre los 3 primeros y supera 0,5.':v>TH?'Supera 0,5, pero ya hay 3 por delante.':v>.35?'Por debajo del umbral, aunque es del mismo tema que algo relevante.':'Sin relación: similitud baja, pero no 0.';return `<li class="${on?'top':''}"><span class="rn">${i+1}</span><span class="rx">${D[i][0]}${on?' <em>· recuperado</em>':''}<span class="rc">${cm}</span></span><span class="rb" aria-hidden="true"><i style="width:${Math.max(0,v)*100}%"></i></span><b>${f2(v)}</b></li>`}).join('');
  const n=top.size,best=S[0];
  const msg=n?`Se ${n===1?'recupera 1 documento':'recuperan '+n+' documentos'}: de los ${K} más parecidos, ${n===K?'los 3 superan':'solo '+(n===1?'1 supera':n+' superan')} la similitud de 0,5. ${n<K?'Es mejor pasar menos contexto que meter ruido. ':''}El primero es «${D[best[0]][0]}» (${f2(best[1])}).`:`Ningún documento supera 0,5 (el más parecido da ${f2(best[1])}): el asistente debe decir que no tiene información sobre eso, en lugar de inventar.`;
  q(el,'.rt-o').textContent=msg;return msg};
 onRadio(el,(k,v)=>{if(k!=='q')return;qi=+v;say(draw(),150)});
 live(q(el,'.rt-g'),draw)};

/* ---------- economía unitaria ---------- */
/* Del coste por tarea al margen bruto de una suscripción. Precios por defecto: supuestos explícitos, tomados de la tarifa
   pública de Anthropic consultada el 3 de diciembre de 2026 (en dólares), pasados a euros con el supuesto 1 $ ≈ 0,86 €. */
LABS.economia=el=>{
 const F=[
  ['tin','Tokens de entrada por tarea','tokens',0,2000000,100,8000,0],
  ['tout','Tokens de salida por tarea','tokens (incluido el razonamiento)',0,200000,50,600,0],
  ['retry','Reintentos y regeneraciones','% de tareas extra',0,300,1,10,0],
  ['pin','Precio de entrada','€ por millón de tokens',0,1000,.001,3.44,1],
  ['pout','Precio de salida','€ por millón de tokens',0,1000,.001,17.2,1],
  ['cache','Entrada leída de caché','% de los tokens de entrada',0,100,1,50,1],
  ['pcache','Precio de la lectura de caché','% del precio de entrada',0,100,1,5,1],
  ['tasks','Tareas por usuario y mes','tareas',0,100000,10,400,2],
  ['price','Precio de la suscripción','€ por usuario y mes',0,100000,.5,30,2],
  ['other','Otros costes variables','€ por usuario y mes',0,100000,.5,3,2],
  ['goal','Margen bruto objetivo','%',0,99,1,70,2]];
 /* $ por millón (tarifa de Anthropic, 3-dic-2026) × 0,86 €/$ (supuesto) */
 const FX=.86,r4=x=>+x.toFixed(4),ESC={grande:[r4(4*FX),r4(20*FX),5],medio:[r4(2*FX),r4(10*FX),5],peq:[r4(.1*FX),r4(.5*FX),10]};
 const D=Object.fromEntries(F.map(f=>[f[0],f[6]]));let V={...D},esc='grande';const say=sayer(el);
 const G=['Lo que consume una tarea','Lo que cuesta el modelo','Lo que paga y usa un cliente'];
 const field=([k,l,u,mi,ma,st])=>{const id=nid(k);return `<div class="ue-i"><label for="${id}">${l}</label><span class="ue-w"><input type="number" id="${id}" data-k="${k}" min="${mi}" max="${ma}" step="${st}" value="${V[k]}" inputmode="decimal" aria-describedby="${id}-u"><span class="ue-u" id="${id}-u">${u}</span></span></div>`};
 el.innerHTML=head(el,'Economía unitaria: del coste por tarea al margen','Precios de partida: la tarifa pública de Anthropic del 3 de diciembre de 2026, que está en dólares, pasada a euros con un supuesto de 1 $ ≈ 0,86 € (tipo redondo, no verificado: usa el del día). Cambia cualquier cifra por la de tu caso.')+`<div class="ue">
 <p class="mini-t" aria-hidden="true">Escenario de modelo (tarifa en dólares por millón de tokens; los campos, en euros)</p>${radios('esc','Escenario de modelo, con la tarifa en dólares por millón de tokens',[['grande','Modelo grande (4 / 20 $)'],['medio','Intermedio (2 / 10 $)'],['peq','Pequeño (0,10 / 0,50 $)'],['propio','Mis precios']],esc)}
 <div class="ue-g">${G.map((g,i)=>`<fieldset class="ue-fs"><legend>${g}</legend>${F.filter(f=>f[7]===i).map(field).join('')}</fieldset>`).join('')}</div>
 <dl class="pg-st ue-st"><div><dt>Coste por tarea</dt><dd data-s="task">–</dd></div><div><dt>Coste por usuario y mes</dt><dd data-s="user">–</dd></div><div><dt>Margen bruto por usuario</dt><dd data-s="mar">–</dd></div><div><dt>Deja de ser rentable a partir de</dt><dd data-s="be">–</dd></div><div><dt>Margen objetivo hasta</dt><dd data-s="go">–</dd></div><div><dt>Peso de la entrada en el coste</dt><dd data-s="mix">–</dd></div></dl>
 <p class="mini-t">Ingreso y coste por usuario y mes según el uso</p><div class="fbox ue-c"><svg role="img" aria-label="Ingreso y coste por usuario según las tareas al mes"></svg></div>
 <div class="legend" aria-hidden="true"><span><span class="ue-k ue-kr"></span>Precio de la suscripción</span><span><span class="ue-k ue-kc"></span>Coste por usuario</span><span><span class="ue-k ue-kg"></span>Coste máximo para el margen objetivo</span><span><span class="ue-k ue-kx"></span>Uso actual</span></div>
 <p class="lab-o ue-o"></p>
 <div class="lbtns" style="margin-top:12px"><button type="button" class="lb ghost" data-a="reset">Restablecer los valores</button></div>
 <p class="lab-note">Simplificaciones: no cuenta la escritura en la caché (suele costar algo más que la entrada normal y se amortiza con las lecturas), ni impuestos, ni el coste fijo de desarrollar la función. «Otros costes variables» recoge lo que crece con cada cliente: alojamiento, búsqueda, soporte, pasarela de pago.</p>
 <details class="lab-alt"><summary>Ver los números en una tabla</summary><div class="ue-tb"></div></details></div>`;
 const eur=(x,d=2)=>num(x,d,true)+NB+'€';
 /* miles con espacio fino solo desde 5 cifras (norma de la RAE) */
 const big=n=>{const s=num(Math.floor(n),0);return s.length>4?s.replace(/\B(?=(\d{3})+(?!\d))/g,'\u202f'):s};
 const tasksTxt=n=>!isFinite(n)?'nunca':n<=0?'0 tareas':big(n)+NB+'tareas';
 const calc=(t=V.tasks)=>{const cin=V.tin*((1-V.cache/100)*V.pin+(V.cache/100)*V.pin*V.pcache/100)/1e6,cout=V.tout*V.pout/1e6,task=(cin+cout)*(1+V.retry/100),user=task*t+V.other,mar=V.price-user;
  const be=task>0?(V.price-V.other)/task:(V.price>=V.other?Infinity:0),go=task>0?(V.price*(1-V.goal/100)-V.other)/task:(V.price*(1-V.goal/100)>=V.other?Infinity:0);
  return {cin,cout,task,user,mar,pct:V.price>0?mar/V.price:NaN,be,go,mix:cin+cout>0?cin/(cin+cout):NaN}};
 const verdict=r=>{const p=isFinite(r.pct)?pct(r.pct,1):'–';
  if(V.price<=0)return 'Sin precio no hay margen: escribe el precio de la suscripción.';
  if(r.mar<0)return `Pierdes ${eur(-r.mar)} por usuario y mes: el coste (${eur(r.user)}) supera al precio. Con este uso, la función no es rentable; deja de serlo a partir de ${tasksTxt(r.be)} al mes.`;
  const lever=isFinite(r.mix)?(r.mix>=.5?` La entrada pesa el ${pct(r.mix,0)} del coste del modelo: la caché y recortar el contexto son tus palancas más directas.`:` La salida pesa el ${pct(1-r.mix,0)} del coste del modelo: limitar la longitud de la respuesta y el razonamiento es tu palanca más directa.`):'';
  if(r.pct<V.goal/100)return `Ganas ${eur(r.mar)} por usuario y mes, un margen del ${p}, por debajo de tu objetivo del ${num(V.goal,0)}${NB}%. El objetivo se cumple hasta ${tasksTxt(r.go)} al mes, y dejas de ganar dinero a partir de ${tasksTxt(r.be)}.${lever}`;
  return `Margen del ${p} (${eur(r.mar)} por usuario y mes), por encima de tu objetivo del ${num(V.goal,0)}${NB}%. Lo mantienes hasta ${tasksTxt(r.go)} al mes; un usuario intensivo con más de ${tasksTxt(r.be)} te haría perder dinero.${lever}`};
 const sv=q(el,'.ue-c svg');
 const nice=x=>{if(!(x>0))return 100;const p=10**Math.floor(Math.log10(x)),m=x/p;return (m<=1?1:m<=2?2:m<=2.5?2.5:m<=5?5:10)*p};
 const draw=()=>{const r=calc();
  q(el,'[data-s=task]').textContent=r.task<.01?eur(r.task,4):eur(r.task,3);
  q(el,'[data-s=user]').textContent=eur(r.user);
  q(el,'[data-s=mar]').textContent=V.price>0?`${eur(r.mar)} (${isFinite(r.pct)?pct(r.pct,1):'–'})`:'–';
  q(el,'[data-s=be]').textContent=V.price>0?tasksTxt(r.be)+(isFinite(r.be)?' al mes':''):'–';
  q(el,'[data-s=go]').textContent=V.price>0?tasksTxt(r.go)+(isFinite(r.go)&&r.go>0?' al mes':''):'–';
  q(el,'[data-s=mix]').textContent=isFinite(r.mix)?pct(r.mix,0):'–';
  /* gráfico: eje x = tareas por usuario y mes; eje y = € por usuario y mes */
  const W=sv.clientWidth,H=sv.clientHeight;if(W&&H){
   const cands=[V.tasks*1.6,isFinite(r.be)&&r.be>0?Math.min(r.be*1.25,Math.max(V.tasks,1)*5):0,10];const xm=nice(Math.max(...cands));
   const ymax=nice(Math.max(V.price*1.25,Math.min(r.task*xm+V.other,V.price*3+1),1));
   const ml=52,mr=14,mt=14,mb=34,X=t=>ml+t/xm*(W-ml-mr),Y=v=>H-mb-Math.max(0,Math.min(v,ymax))/ymax*(H-mt-mb);
   const cost=t=>r.task*t+V.other,cap=V.price*(1-V.goal/100);let o='';
   for(let i=0;i<=4;i++){const v=ymax*i/4;o+=`<line x1="${ml}" x2="${W-mr}" y1="${Y(v)}" y2="${Y(v)}" class="gl"/><text x="${ml-6}" y="${Y(v)+4}" class="t s" text-anchor="end">${num(v,v<10?1:0)} €</text>`}
   const nx=W<420?2:4;for(let i=0;i<=nx;i++){const t=xm*i/nx;o+=`<text x="${X(t)}" y="${H-mb+16}" class="t s" text-anchor="middle">${num(t,0)}</text>`}
   o+=`<text x="${W-mr}" y="${H-4}" class="t s" text-anchor="end">tareas por usuario y mes</text>`;
   o+=`<line x1="${ml}" x2="${W-mr}" y1="${H-mb}" y2="${H-mb}" class="ax"/><line x1="${ml}" x2="${ml}" y1="${mt}" y2="${H-mb}" class="ax"/>`;
   /* zona de pérdidas: entre el precio y el coste, a la derecha del punto muerto */
   if(isFinite(r.be)&&r.be<xm&&V.price>0){const b=Math.max(0,r.be);o+=`<path d="M${X(b)} ${Y(V.price)}L${X(xm)} ${Y(V.price)}L${X(xm)} ${Y(cost(xm))}L${X(b)} ${Y(cost(b))}Z" class="ue-loss"/>`;if(X(xm)-X(b)>90)o+=`<text x="${X(xm)-6}" y="${Y(V.price)-6}" class="t s" text-anchor="end">pérdidas</text>`}
   if(V.goal>0&&cap>0)o+=`<line x1="${ml}" x2="${W-mr}" y1="${Y(cap)}" y2="${Y(cap)}" class="ue-goal"/>`;
   o+=`<line x1="${ml}" x2="${W-mr}" y1="${Y(V.price)}" y2="${Y(V.price)}" class="ue-rev"/>`;
   o+=`<line x1="${X(0)}" x2="${X(xm)}" y1="${Y(cost(0))}" y2="${Y(cost(xm))}" class="ue-cost"/>`;
   const xt=Math.min(V.tasks,xm);o+=`<line x1="${X(xt)}" x2="${X(xt)}" y1="${mt}" y2="${H-mb}" class="cur"/><circle cx="${X(xt)}" cy="${Y(cost(xt))}" r="5.5" class="ue-dot"/>`;
   if(isFinite(r.be)&&r.be>0&&r.be<=xm){const cx=X(r.be),cy=Y(V.price);o+=`<path d="M${cx} ${cy-7}L${cx+7} ${cy}L${cx} ${cy+7}L${cx-7} ${cy}Z" class="ue-be"/>`}
   sv.innerHTML=o;
   sv.setAttribute('aria-label',`Gráfico de 0 a ${big(xm)} tareas por usuario y mes. El precio es una línea plana de ${eur(V.price)}; el coste sube en línea recta desde ${eur(V.other)} y gana ${eur(r.task*100)} cada 100 tareas. Con el uso actual (${big(V.tasks)} tareas) el coste es ${eur(r.user)}. ${isFinite(r.be)&&r.be>0?`Las dos líneas se cruzan en unas ${big(r.be)} tareas: a partir de ahí, pérdidas.`:'Las líneas no se cruzan en este tramo.'}`)}
  q(el,'.ue-o').textContent=verdict(r);
  if(q(el,'details.lab-alt').open)tbl();return r};
 const tbl=()=>{const r=calc(),pts=new Set([0,.25,.5,1,1.5,2].map(f=>Math.round(V.tasks*f)));if(isFinite(r.be)&&r.be>0)pts.add(Math.floor(r.be));if(isFinite(r.go)&&r.go>0)pts.add(Math.floor(r.go));
  const rows=[...pts].sort((a,b)=>a-b).map(t=>{const x=calc(t),tag=t===Math.round(V.tasks)?' (uso actual)':isFinite(r.be)&&t===Math.floor(r.be)?' (punto muerto)':isFinite(r.go)&&t===Math.floor(r.go)?' (límite del objetivo)':'';return `<tr${tag===' (uso actual)'?' aria-current="true" style="font-weight:700"':''}><td>${big(t)}${tag}</td><td>${eur(x.user)}</td><td>${eur(x.mar)}</td><td>${V.price>0?pct(x.pct,1):'–'}</td></tr>`}).join('');
  q(el,'.ue-tb').innerHTML=`<table class="lab-tbl"><caption>Coste y margen por usuario y mes, con un coste por tarea de ${eur(r.task,4)}</caption><thead><tr><th scope="col">Tareas por usuario y mes</th><th scope="col">Coste</th><th scope="col">Margen</th><th scope="col">Margen (%)</th></tr></thead><tbody>${rows}</tbody></table>`};
 q(el,'details.lab-alt').addEventListener('toggle',tbl);
 const setEsc=v=>{esc=v;const b=q(el,`[data-k=esc] [data-v="${v}"]`);if(b)pickRadio(b)};
 const sync=()=>qa(el,'input[data-k]').forEach(i=>{i.value=+V[i.dataset.k].toFixed(4)});
 onRadio(el,(k,v)=>{if(k!=='esc')return;esc=v;if(ESC[v]){[V.pin,V.pout,V.pcache]=ESC[v];sync()}const r=draw();say((ESC[v]?`Precios de entrada ${num(V.pin)} € y de salida ${num(V.pout)} € por millón. Coste por tarea ${eur(r.task,4)}. `:'')+verdict(r),300)});
 el.addEventListener('input',e=>{const k=e.target.dataset.k;if(!k||e.target.type!=='number')return;const f=F.find(x=>x[0]===k),v=e.target.valueAsNumber;if(!isFinite(v))return;
  V[k]=Math.max(f[3],Math.min(f[4],v));if(['pin','pout','pcache'].includes(k)&&esc!=='propio')setEsc('propio');say(verdict(draw()),1000)});
 el.addEventListener('change',e=>{const k=e.target.dataset.k;if(k&&e.target.type==='number'&&String(e.target.value)!==String(V[k]))e.target.value=V[k]});
 el.addEventListener('click',e=>{if(e.target.closest('[data-a=reset]')){V={...D};setEsc('grande');sync();say('Valores restablecidos. '+verdict(draw()),200)}});
 live(q(el,'.ue-c'),draw)};

window.LABS=LABS;
})();

export default window.LABS;
