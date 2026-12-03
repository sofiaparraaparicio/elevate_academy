/* Generado por scripts/convertir.mjs a partir de la v5. No lo edites a mano: edita el origen y vuelve a convertir. */
/* eslint-disable */
/* Ilustraciones de los módulos y de las páginas: SVG planos, misma paleta en los dos temas */
(() => {
const B='#0066FF',L='#7ab8ff',C='#00D9FF',D='#0B1320',W='#ffffff',E='#e6f0ff',S='rgba(11,19,32,.16)';
const svg=(body,label)=>`<svg class="ill" viewBox="0 0 240 160" role="img" aria-label="${label}" preserveAspectRatio="xMidYMid meet">${body}</svg>`;
const sh=(cx,cy,rx)=>`<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="8" fill="${S}"/>`;
const line=(x1,y1,x2,y2,c,w,extra='')=>`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${c}" stroke-width="${w}" stroke-linecap="round" ${extra}/>`;
const bar=(x,y,w,c,h=6)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${h/2}" fill="${c}"/>`;
const arrow=(x1,y1,x2,y2,c)=>{const a=Math.atan2(y2-y1,x2-x1),l=9;const p=(t)=>`${x2-l*Math.cos(a+t)},${y2-l*Math.sin(a+t)}`;return line(x1,y1,x2-5*Math.cos(a),y2-5*Math.sin(a),c,3.5)+`<polygon points="${x2},${y2} ${p(.45)} ${p(-.45)}" fill="${c}"/>`};
const I={};

/* 1 · libro abierto con una red en la página */
{let net='';const n=[[142,62],[142,98],[168,52],[168,80],[168,108],[194,80]];
 for(const a of [0,1])for(const b of [2,3,4])net+=line(n[a][0],n[a][1],n[b][0],n[b][1],L,1.6);
 for(const b of [2,3,4])net+=line(n[b][0],n[b][1],n[5][0],n[5][1],L,1.6);
 net+=line(142,62,168,80,C,2.6)+line(168,80,194,80,C,2.6);
 n.forEach((p,i)=>net+=`<circle cx="${p[0]}" cy="${p[1]}" r="${i===5?6.5:5.5}" fill="${i===5?C:B}"/>`);
 I.m1=svg(sh(120,144,94)+`<path d="M20 44V136Q70 124 120 140Q170 124 220 136V44Q170 32 120 46Q70 32 20 44Z" fill="${D}"/><path d="M27 38Q72 26 117 40V131Q72 119 27 129Z" fill="${W}"/><path d="M123 40Q168 26 213 38V129Q168 119 123 131Z" fill="#f1f6ff"/><rect x="117" y="40" width="6" height="91" fill="${E}"/>`+bar(38,48,44,C,7)+[66,60,68,56,62,50].map((w,i)=>bar(38,63+i*10,w,'#cfe0ff',5)).join('')+net,'Libro abierto con una red neuronal dibujada');}

/* 2 · editor de código y gráfico de barras */
I.m2=svg(sh(118,148,90)+`<rect x="22" y="18" width="170" height="120" rx="12" fill="${D}"/><rect x="22" y="18" width="170" height="24" rx="12" fill="${B}"/><rect x="22" y="30" width="170" height="12" fill="${B}"/><circle cx="37" cy="30" r="4" fill="${C}"/><circle cx="50" cy="30" r="4" fill="${L}"/><circle cx="63" cy="30" r="4" fill="${W}"/>`
 +[[[36,22,C],[62,48,L]],[[48,30,W],[82,40,L]],[[48,58,E]],[[36,18,C],[58,64,L]],[[48,40,W]],[[48,26,L],[78,30,C]]].map((row,i)=>row.map(([x,w,c])=>bar(x,54+i*13,w,c)).join('')).join('')
 +`<rect x="152" y="82" width="74" height="64" rx="10" fill="${S}"/><rect x="148" y="76" width="74" height="64" rx="10" fill="${W}"/>`+[[158,20,B],[172,32,B],[186,24,B],[200,42,C]].map(([x,h,c])=>`<rect x="${x}" y="${130-h}" width="10" height="${h}" rx="2" fill="${c}"/>`).join('')+line(156,130,214,130,D,2),'Ventana de código con un gráfico de barras');

/* 3 · plano cartesiano, vectores y matriz */
{let g='';for(let x=36;x<=164;x+=16)g+=line(x,26,x,134,'#e8f0fb',1);for(let y=30;y<=134;y+=16)g+=line(24,y,164,y,'#e8f0fb',1);
 I.m3=svg(sh(120,148,92)+`<rect x="18" y="18" width="152" height="124" rx="10" fill="${W}"/>`+g+line(44,30,44,128,D,2)+line(30,116,160,116,D,2)+`<path d="M54 36Q98 172 142 36" fill="none" stroke="${C}" stroke-width="3.5" stroke-linecap="round"/>`+arrow(44,116,94,66,B)+arrow(44,116,126,96,L)
 +`<rect x="152" y="58" width="76" height="76" rx="10" fill="${S}"/><rect x="148" y="52" width="76" height="76" rx="10" fill="${B}"/><path d="M164 64h-6v52h6M208 64h6v52h-6" fill="none" stroke="${W}" stroke-width="3"/>`+[0,1,2].map(r=>[0,1,2].map(c=>`<circle cx="${172+c*14}" cy="${74+r*16}" r="4.2" fill="${r===c?C:W}"/>`).join('')).join(''),'Plano con una parábola, dos vectores y una matriz');}

/* 4 · nube de puntos separada y árbol de decisión */
{const pts=[[34,52,B],[48,44,B],[42,68,B],[60,58,B],[56,40,B],[70,48,B],[38,84,B],[90,104,C],[104,94,C],[112,112,C],[96,120,C],[82,116,C],[110,76,C],[66,98,B]];
 const node=(x,y,w,h,c)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="6" fill="${c}"/>`;
 I.m4=svg(sh(120,148,96)+`<rect x="16" y="28" width="114" height="108" rx="10" fill="${W}"/>`+line(24,124,124,40,D,2,'stroke-dasharray="5 5"')+pts.map(([x,y,c])=>`<circle cx="${x}" cy="${y}" r="4.6" fill="${c}"/>`).join('')
 +line(176,44,156,72,L,2.4)+line(176,44,204,72,L,2.4)+line(156,88,142,114,L,2.4)+line(156,88,170,114,L,2.4)+line(204,88,196,114,L,2.4)+line(204,88,222,114,L,2.4)
 +node(150,26,52,20,D)+node(136,70,40,18,B)+node(184,70,40,18,B)+node(130,112,24,16,C)+node(158,112,24,16,L)+node(184,112,24,16,C)+node(212,112,22,16,L),'Puntos de dos clases separados por una recta y un árbol de decisión');}

/* 5 · red neuronal por capas */
{const xs=[42,94,146,198],cnt=[3,4,4,2],pos=xs.map((x,l)=>Array.from({length:cnt[l]},(_,i)=>[x,80+(i-(cnt[l]-1)/2)*28]));let g='';
 for(let l=0;l<3;l++)for(const a of pos[l])for(const b of pos[l+1])g+=line(a[0],a[1],b[0],b[1],L,1.3,'opacity=".85"');
 const hp=[pos[0][1],pos[1][2],pos[2][1],pos[3][0]];for(let i=0;i<3;i++)g+=line(hp[i][0],hp[i][1],hp[i+1][0],hp[i+1][1],C,3.4);
 pos.forEach((col,l)=>col.forEach(([x,y])=>{g+=`<circle cx="${x}" cy="${y}" r="10" fill="${l===0?B:l===3?C:W}" stroke="${l===3?C:B}" stroke-width="3"/>`}));
 I.m5=svg(sh(120,148,90)+g,'Red neuronal de cuatro capas con un camino resaltado');}

/* 6 · tokens con arcos de atención */
{const xs=[18,62,106,150,194],tw=[5,1.6,3,1.2];let g='';
 [[20,18],[34,18],[48,18],[62,18]].forEach(([x],r)=>[0,1,2,3].forEach(c=>{g+=`<rect x="${x-2}" y="${14+c*13}" width="12" height="11" rx="2" fill="${B}" opacity="${[.9,.25,.5,.15,.35,.8,.2,.4,.15,.3,.85,.3,.6,.2,.25,.9][r*4+c]}"/>`}));
 xs.slice(0,4).forEach((x,i)=>{const x1=213,x2=x+19,mx=(x1+x2)/2,h=30+(4-i)*12;g+=`<path d="M${x1} 104Q${mx} ${104-h*1.6} ${x2} 104" fill="none" stroke="${C}" stroke-width="${tw[i]}" stroke-linecap="round" opacity=".95"/>`});
 xs.forEach((x,i)=>{g+=`<rect x="${x}" y="104" width="38" height="28" rx="14" fill="${i===4?C:B}"/>`+bar(x+10,115,18,W,6)});
 I.m6=svg(sh(120,148,100)+g,'Fila de tokens y arcos de atención desde el último');}

/* 7 · agente en bucle con herramientas */
{const badge=(x,y,icon)=>`<circle cx="${x}" cy="${y}" r="17" fill="${W}" stroke="${B}" stroke-width="3"/>${icon}`;
 const mag=`<circle cx="80" cy="40" r="6" fill="none" stroke="${D}" stroke-width="3"/>`+line(85,45,91,51,D,3);
 const doc=`<rect x="166" y="70" width="14" height="19" rx="2" fill="none" stroke="${D}" stroke-width="2.6"/>`+line(169,76,177,76,D,2)+line(169,81,177,81,D,2);
 const code=`<path d="M78 112l-6 6 6 6M90 112l6 6-6 6" fill="none" stroke="${D}" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/>`;
 I.m7=svg(sh(120,148,80)+`<circle cx="120" cy="80" r="54" fill="none" stroke="${L}" stroke-width="9"/><path d="M152 30l14 2-6 13z" fill="${L}"/><rect x="94" y="58" width="52" height="46" rx="13" fill="${D}"/><circle cx="109" cy="80" r="5.5" fill="${W}"/><circle cx="131" cy="80" r="5.5" fill="${W}"/>`+bar(108,92,24,C,5)+line(120,58,120,48,D,3)+`<circle cx="120" cy="45" r="5" fill="${C}"/>`+badge(84,44,mag)+badge(173,80,doc)+badge(84,118,code),'Agente en un bucle rodeado de herramientas');}

/* 8 · servidor, panel de monitorización y escudo */
I.m8=svg(sh(120,148,96)+`<rect x="22" y="32" width="72" height="110" rx="9" fill="${D}"/>`+[42,72,102].map((y,i)=>`<rect x="31" y="${y}" width="54" height="22" rx="4" fill="${B}"/>`+bar(37,y+8,24,L,5)+`<circle cx="76" cy="${y+11}" r="3.4" fill="${i===1?C:L}"/>`).join('')
 +`<rect x="108" y="28" width="112" height="72" rx="10" fill="${S}"/><rect x="104" y="22" width="112" height="72" rx="10" fill="${W}"/>`+line(114,46,206,46,C,1.6,'stroke-dasharray="4 4"')+`<polyline points="114,80 128,72 142,76 156,62 170,68 184,40 198,58 206,54" fill="none" stroke="${B}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/><circle cx="184" cy="40" r="5" fill="${C}"/>`
 +`<path d="M176 100l26 9v20c0 15-11 24-26 30-15-6-26-15-26-30v-20z" fill="${B}" stroke="${W}" stroke-width="3"/><path d="M165 128l8 8 15-16" fill="none" stroke="${W}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>`,'Servidor, gráfico de monitorización y escudo');


/* cabeceras de sección */
I.estado=svg(sh(120,148,92)+[[38,112,164,'#cfe0ff'],[48,92,144,L],[58,72,124,'#3388ff'],[68,52,104,B],[78,32,84,D]].map(([x,y,w,c])=>`<rect x="${x+4}" y="${y+6}" width="${w}" height="20" rx="8" fill="${S}"/><rect x="${x}" y="${y}" width="${w}" height="20" rx="8" fill="${c}"/>`).join('')+line(178,14,178,40,D,3)+`<path d="M179 14h26l-7 7 7 7h-26z" fill="${C}"/>`,'Capas apiladas con una bandera en la cima');
I.plan=svg(sh(120,148,86)+`<rect x="44" y="26" width="152" height="114" rx="12" fill="${S}"/><rect x="40" y="20" width="152" height="114" rx="12" fill="${W}"/><rect x="40" y="20" width="152" height="28" rx="12" fill="${B}"/><rect x="40" y="36" width="152" height="12" fill="${B}"/>`+[70,116,162].map(x=>`<rect x="${x-3}" y="12" width="6" height="18" rx="3" fill="${D}"/>`).join('')+[0,1,2,3].map(r=>[0,1,2,3,4].map(c=>{const k=r*5+c,on=[1,3,6,8,11,13,16].includes(k),x=52+c*27,y=58+r*18;return `<rect x="${x}" y="${y}" width="22" height="13" rx="3" fill="${on?C:k<6?L:E}"/>`}).join('')).join('')+`<circle cx="190" cy="124" r="20" fill="${D}"/><path d="M181 124l6 6 12-13" fill="none" stroke="${W}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>`,'Calendario con días de estudio marcados');
I.glosario=svg(sh(120,148,84)+`<g transform="rotate(-10 150 82)"><rect x="104" y="30" width="96" height="104" rx="12" fill="${C}"/></g><rect x="52" y="26" width="104" height="112" rx="12" fill="${S}"/><rect x="48" y="20" width="104" height="112" rx="12" fill="${W}"/><text x="100" y="86" text-anchor="middle" font-family="Space Grotesk,sans-serif" font-weight="700" font-size="58" fill="${B}">Aa</text>`+bar(64,102,72,'#cfe0ff',6)+bar(64,114,50,'#cfe0ff',6),'Ficha de diccionario con las letras Aa');
I.biblioteca=svg(sh(120,148,96)+[[34,60,18,B],[54,44,16,D],[72,66,20,C],[94,38,14,L],[110,52,18,B]].map(([x,y,w,c])=>`<rect x="${x}" y="${y}" width="${w}" height="${128-y}" rx="3" fill="${c}"/>`+bar(x+3,y+12,w-6,'rgba(255,255,255,.55)',4)).join('')+`<g transform="rotate(14 150 128)"><rect x="136" y="48" width="20" height="80" rx="3" fill="${D}"/></g><rect x="164" y="70" width="44" height="58" rx="4" fill="${W}" stroke="${L}" stroke-width="2"/>`+bar(172,82,28,'#cfe0ff',5)+bar(172,92,22,'#cfe0ff',5)+`<rect x="20" y="128" width="200" height="8" rx="3" fill="${D}"/>`,'Estantería con libros');
I.expediente=svg(sh(120,148,80)+`<rect x="64" y="20" width="116" height="124" rx="8" fill="${S}"/><rect x="60" y="14" width="116" height="124" rx="8" fill="${W}"/><circle cx="118" cy="38" r="12" fill="${B}"/>`+[62,74,86,98].map((y,i)=>bar(76,y,[84,70,80,60][i],'#cfe0ff',5)).join('')
 +`<rect x="84" y="110" width="76" height="20" rx="4" fill="${B}"/><path d="M95 115l-4 4 6 6 10-11-4-3-6 6z" fill="${C}"/>`+bar(112,117,40,W,6),'Documento de progreso con la insignia de completado');

/* laboratorio · matraz, panel con una curva y un deslizador */
I.laboratorio=svg(sh(120,148,98)
 +`<rect x="112" y="24" width="112" height="100" rx="10" fill="${S}"/><rect x="108" y="18" width="112" height="100" rx="10" fill="${W}"/>`
 +line(122,32,122,84,D,2)+line(122,84,208,84,D,2)
 +`<path d="M126 40C146 42 152 78 170 78S198 50 206 48" fill="none" stroke="${C}" stroke-width="3.5" stroke-linecap="round"/><circle cx="170" cy="78" r="5" fill="${B}"/>`
 +bar(122,100,86,'#cfe0ff',6)+bar(122,100,50,B,6)+`<circle cx="172" cy="103" r="8" fill="${W}" stroke="${B}" stroke-width="3"/>`
 +`<path d="M52 30H88V36H84V62L112 122Q115 132 104 132H36Q25 132 28 122L56 62V36H52Z" fill="${D}"/><path d="M60 64V40H80V64L105 118Q107 124 101 124H39Q33 124 35 118Z" fill="${E}"/><path d="M46 96H94L105 118Q107 124 101 124H39Q33 124 35 118Z" fill="${B}"/>`
 +`<circle cx="62" cy="108" r="5" fill="${C}"/><circle cx="76" cy="100" r="3.4" fill="${C}"/><circle cx="84" cy="114" r="4" fill="${L}"/><circle cx="70" cy="84" r="3" fill="${C}"/><circle cx="74" cy="72" r="2.2" fill="${L}"/>`,'Matraz de laboratorio junto a un panel con una curva y un deslizador');

window.ILLUS=I;
})();

export default window.ILLUS;
