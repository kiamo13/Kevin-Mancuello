/* Personaje del sitio : menú de 3 manos y Kevin caminando en Mi recorrido.
   Vectores del portfolio interactivo: rig de manos (web/rig.js) e ilustraciones (web/illus.js). */
(()=>{
'use strict';
/* Rig de mano 2D con proporciones anatómicas.
   Muñeca en (0,0), dedos hacia -y. Mano derecha vista dorsal: pulgar a la izquierda.
   Reglas: dedo medio = largo de palma · índice≈anular (≈0,93) · meñique llega a la última articulación del anular (≈0,76)
   · falanges 45/30/25 % · nudillos en arco con pico en el medio · pulgar 2 falanges desde cuña tenar a ~45°, punta a la altura de la base del índice. */
function handRig(o){
 o=Object.assign({P:120,W:112,side:'dorsal',flex:[[0,0,0],[0,0,0],[0,0,0],[0,0,0]],fore:[1,1,1,1],spread:[-7,-2,3,10],thumb:[-32,6,6],thumbFore:1,id:'h',only:[0,1,2,3],palm:true,thumbOn:true},o);
 const {P,W}=o, K=[-.37,-.12,.13,.37], ARC=[.06,.10,.07,0], LEN=[.93,1,.95,.76], WID=[.245,.255,.24,.205], PH=[.45,.30,.25];
 const sk=C.skin, skD=C.skinD, nail=C.nail;
 let out='';
 // dedos (detrás de la palma en vista palmar, encima en dorsal)
 const fingers=K.map((k,i)=>{ if(!o.only.includes(i))return '';
   const L=LEN[i]*P*o.fore[i], w=WID[i]*W, x=k*W, y=-P*(.92+ARC[i]);
   const chain=(col,ww,detail)=>{
     let s='',close='';
     PH.forEach((r,j)=>{
       const l=r*L;
       s+=`<g class="${o.id}f${i}j${j}" transform="rotate(${o.flex[i][j]})">`+
          `<path d="M0,0 L0,${-l}" stroke="${col}" stroke-width="${ww}" stroke-linecap="round"/>`;
       if(detail&&j==1&&o.side=='dorsal') s+=`<path d="M${-ww*.18},${2} q${ww*.18},${3} ${ww*.36},0" stroke="${skD}" stroke-width="2.2" fill="none" stroke-linecap="round" opacity=".7"/>`;
       if(detail&&j==2&&o.side=='dorsal') s+=`<rect x="${-ww*.28}" y="${-l-ww*.32}" width="${ww*.56}" height="${l*.62}" rx="${ww*.26}" fill="${nail}"/>`;
       s+=`<g transform="translate(0 ${-l})">`; close+='</g></g>';
     });
     return s+close;
   };
   return `<g class="${o.id}f${i}" transform="translate(${x} ${y}) rotate(${o.spread[i]})">`+chain(C.skinD,w+3,false)+chain(sk,w,true)+'</g>';
 });
 // palma: trapecio redondeado (ancho en nudillos, más angosto en la muñeca)
 const palm=`<path d="M${-.5*W},${-.86*P} C${-.5*W},${-1.02*P} ${.5*W},${-1.04*P} ${.5*W},${-.88*P} L${.44*W},${-.18*P} C${.38*W},${.04*P} ${-.32*W},${.06*P} ${-.4*W},${-.16*P} Z" fill="${sk}"/>`+
   `<path d="M${.5*W},${-.88*P} L${.44*W},${-.18*P} C${.4*W},${-.04*P} ${.2*W},${.04*P} ${.1*W},${.04*P} C${.3*W},${-.1*P} ${.36*W},${-.5*P} ${.34*W},${-.92*P} Z" fill="${skD}" opacity=".5"/>`;
 const det=o.side=='dorsal'
   ? K.map((k,i)=>`<ellipse cx="${k*W}" cy="${-P*(.9+ARC[i])}" rx="${W*.07}" ry="${W*.035}" fill="${skD}" opacity=".35"/>`).join('')
   : `<path d="M${-.3*W},${-.66*P} C${-.05*W},${-.6*P} ${.2*W},${-.68*P} ${.42*W},${-.76*P} M${-.22*W},${-.14*P} C${-.24*W},${-.32*P} ${-.18*W},${-.5*P} ${-.04*W},${-.62*P}" stroke="${skD}" stroke-width="3" fill="none" stroke-linecap="round" opacity=".6"/>`;
 // pulgar: masa tenar unida a la palma + 2 falanges
 const tw=W*.28, tl=[.34*P*o.thumbFore,.28*P*o.thumbFore];
 const thenar=`<ellipse cx="${-.3*W}" cy="${-.3*P}" rx="${.24*W}" ry="${.3*P}" fill="${sk}" transform="rotate(${o.thumb[0]*.4} ${-.3*W} ${-.3*P})"/>`;
 const thumb=thenar+`<g class="${o.id}t" transform="translate(${-.42*W} ${-.42*P}) rotate(${o.thumb[0]})">`+
   `<rect x="${-tw*.55}" y="${-tw*1.1}" width="${tw*1.1}" height="${tw*1.6}" rx="${tw*.55}" fill="${sk}"/>`+
   `<g class="${o.id}tj0" transform="translate(0 ${-tw*.9}) rotate(${o.thumb[1]})"><path d="M0,0 L0,${-tl[0]}" stroke="${sk}" stroke-width="${tw}" stroke-linecap="round"/>`+
   `<g class="${o.id}tj1" transform="translate(0 ${-tl[0]}) rotate(${o.thumb[2]})"><path d="M0,0 L0,${-tl[1]+tw*.2}" stroke="${sk}" stroke-width="${tw*.94}" stroke-linecap="round"/>`+
   (o.side=='dorsal'?`<rect x="${-tw*.3}" y="${-tl[1]*.96}" width="${tw*.6}" height="${tl[1]*.5}" rx="${tw*.28}" fill="${nail}"/>`:'')+
   `</g></g></g>`;
 const PL=o.palm?palm+det:'', TH=o.thumbOn?thumb:'';
 if(o.side=='dorsal') out=PL+fingers.join('')+TH;
 else out=fingers.join('')+PL+TH;
 return `<g class="${o.id}">${out}</g>`;
}
/* antebrazo + puño de remera desde la muñeca (0,0) hacia ángulo a (grados, 90 = hacia abajo) */
function forearm(a,len,w){
 const r=a*Math.PI/180, x=Math.cos(r)*len, y=Math.sin(r)*len;
 return `<path d="M0,0 L${x},${y}" stroke="${C.skinD}" stroke-width="${w*1.12}" stroke-linecap="round"/>`+
  `<path d="M${-w*.06},${-w*.04} L${x-w*.06},${y}" stroke="${C.skin}" stroke-width="${w*.92}" stroke-linecap="round"/>`+
  cuff(x*.72,y*.72,x*1.4,y*1.4,w*1.5);
}

/* posición de la punta del pulgar (coords locales de la mano) */
function thumbTip(o){
 const P=o.P||120,W=o.W||112,th=o.thumb||[-32,6,6],tf=o.thumbFore||1,tw=W*.28,tl0=.34*P*tf,tl1=.28*P*tf;
 const d=a=>[Math.sin(a*Math.PI/180),-Math.cos(a*Math.PI/180)];
 let x=-.42*W,y=-.42*P; const a0=th[0],a1=a0+th[1],a2=a1+th[2];
 [[a0,tw*.9],[a1,tl0],[a2,tl1*.78]].forEach(([a,l])=>{const v=d(a);x+=v[0]*l;y+=v[1]*l});
 return [x,y];
}
/* dedos flexionados vistos desde el dorso: masa de nudillos + falanges plegadas */
function curledFingers(P,W){
 return `<path d="M${-.2*W},${-.98*P} C${-.24*W},${-1.16*P} ${.5*W},${-1.14*P} ${.5*W},${-.94*P} C${.5*W},${-.82*P} ${-.16*W},${-.8*P} ${-.2*W},${-.98*P} Z" fill="${C.skinD}"/>`+
  [-.02,.2,.38].map(k=>`<ellipse cx="${k*W}" cy="${-1.02*P}" rx="${.11*W}" ry="${.07*P}" fill="${C.skin}"/>`).join('');
}

/* Ilustraciones vectoriales 2D v2 (placeholders) — estilo plano con sombra, paleta del avatar */
const C={skin:'#F7A880',skinD:'#E58C64',skinDD:'#C96E4B',skinL:'#FFC6A6',nail:'#FFD9C6',hair:'#3F1A55',hairL:'#5B2C78',hairD:'#2C1040',
 beard:'#4B2563',beardL:'#64367F',white:'#FFFFFF',whiteD:'#E4DFF5',trim:'#6B4BFF',deep:'#2E2266',elec:'#6B4BFF',lime:'#C6F432',limeD:'#A4D11A',
 wood:'#F2C79B',woodD:'#DDA972',coral:'#FF5B4F',coralD:'#E2433A',jeans:'#4639A8',jeansD:'#332A86',jeansL:'#5A4DC0',
 mint:'#BFE6DD',mintD:'#8ED3C5',mintDD:'#5CC2AE',teal:'#2E9C86',ferr:'#CFC9EA',ferrD:'#ABA3D6',eye:'#2B1B3A',blush:'#F48C7A'};

/* manga ringer: puño blanco con vivo violeta. (x1,y1)->(x2,y2) eje del brazo, w ancho */
function cuff(x1,y1,x2,y2,w){
 const a=Math.atan2(y2-y1,x2-x1)*180/Math.PI, L=Math.hypot(x2-x1,y2-y1);
 return `<g transform="translate(${x1} ${y1}) rotate(${a})">
  <rect x="0" y="${-w/2}" width="${L}" height="${w}" rx="8" fill="${C.white}"/>
  <rect x="${L*.55}" y="${-w/2}" width="${L*.45}" height="${w*.28}" rx="6" fill="${C.whiteD}"/>
  <path d="M${L*.35},${-w/2+6} q8,${w*.4} 0,${w-12}" stroke="${C.whiteD}" stroke-width="3" fill="none"/>
  <rect x="0" y="${-w/2-2}" width="12" height="${w+4}" rx="5" fill="${C.trim}"/></g>`;
}

/* ---------- MANO CON LÁPIZ (punta en 0,0, lápiz hacia -y) ---------- */
function svgPencilHand(){
 /* agarre en pinza visto desde el dorso: índice sobre el lápiz, pulgar del lado opuesto, medio/anular/meñique plegados bajo la palma */
 const P=120,W=112, base={P,W,id:'ph',fore:[1,1,1,1],spread:[-10,0,0,0],flex:[[0,6,8],[0,0,0],[0,0,0],[0,0,0]],thumb:[-4,-6,-6]};
 const pencil=`<g transform="translate(-50 -70) rotate(-5)">
  <path d="M0,-226 L-5,-211 L5,-211 Z" fill="${C.deep}"/>
  <path d="M-5,-211 L-12,-182 L12,-182 L5,-211 Z" fill="${C.wood}"/><path d="M1,-211 L5,-211 L12,-182 L4,-182 Z" fill="${C.woodD}"/>
  <path d="M-12,-182 l4,6 l4,-6 l4,6 l4,-6 l4,6 l4,-6 V0 H-12 Z" fill="${C.lime}"/><rect x="4" y="-176" width="8" height="176" fill="${C.limeD}"/>
  <rect x="-13" y="0" width="26" height="18" rx="2" fill="${C.ferr}"/><path d="M-13,6 H13 M-13,12 H13" stroke="${C.ferrD}" stroke-width="2"/>
  <rect x="-13" y="16" width="26" height="24" rx="7" fill="${C.coral}"/><rect x="5" y="16" width="8" height="24" rx="4" fill="${C.coralD}"/></g>`;
 const back=handRig(Object.assign({},base,{only:[],thumbOn:true}));
 const front=handRig(Object.assign({},base,{id:'pi',only:[0],palm:false,thumbOn:false}));
 const a=-5*Math.PI/180, tx=-50+226*Math.sin(a), ty=-70-226*Math.cos(a);
 return `<g transform="rotate(205) translate(${-tx} ${-ty})">${forearm(122,190,72)}${back}${curledFingers(P,W)}${pencil}${front}</g>`;
}

/* ---------- ABANICO DE MUESTRAS (pivote en 0,0) ---------- */
const FAN=[{c:'#2E2266',n:'2E2266'},{c:'#6B4BFF',n:'6B4BFF'},{c:'#C6F432',n:'C6F432'},{c:'#FF5B4F',n:'FF5B4F'},{c:'#BFE6DD',n:'BFE6DD'}];
function svgFan(){
 return FAN.map((f,i)=>`<g class="card c${i}">
  <rect x="-26" y="-214" width="52" height="226" rx="10" fill="${C.white}"/>
  <rect x="-26" y="-214" width="52" height="130" rx="10" fill="${f.c}"/>
  <rect x="-26" y="-100" width="52" height="16" fill="${f.c}"/>
  <rect x="-18" y="-72" width="30" height="5" rx="2.5" fill="${C.deep}" opacity=".7"/>
  <rect x="-18" y="-60" width="22" height="4" rx="2" fill="${C.deep}" opacity=".35"/>
  <rect x="-18" y="-50" width="26" height="4" rx="2" fill="${C.deep}" opacity=".35"/>
  <rect x="-26" y="-214" width="52" height="226" rx="10" fill="none" stroke="${C.deep}" stroke-opacity=".12" stroke-width="2"/>
 </g>`).join('')+`<circle cx="0" cy="0" r="9" fill="${C.ferr}"/><circle cx="0" cy="0" r="4" fill="${C.ferrD}"/>`;
}
const FANHAND={P:110,W:104,side:'palm',fore:[.5,.5,.48,.42],spread:[-6,-2,2,6],flex:[[0,0,0],[0,0,0],[0,0,0],[0,0,0]],thumb:[-18,8,8]};
function fanHandXform(){const r=-28, t=thumbTip(FANHAND), c=Math.cos(r*Math.PI/180), s=Math.sin(r*Math.PI/180);
 return `translate(${-(c*t[0]-s*t[1])} ${-(s*t[0]+c*t[1])}) rotate(${r})`;}
function svgFanHandBack(){ return `<g transform="${fanHandXform()}">${handRig(Object.assign({},FANHAND,{id:'fb',palm:false,thumbOn:false}))}</g>`; }
function svgFanHand(){ return `<g transform="${fanHandXform()}">${forearm(90,190,70)}${handRig(Object.assign({},FANHAND,{id:'fh',only:[]}))}</g>`; }

/* ---------- MOUSE + MANO, vista superior (base del mouse en 0,0) ---------- */
function svgMouse(){
 return `
 <path d="M0,-236 C0,-270 -50,-276 -70,-330" stroke="${C.deep}" stroke-width="6" fill="none" stroke-linecap="round" opacity=".45"/>
 <ellipse cx="8" cy="-110" rx="80" ry="132" fill="${C.deep}" opacity=".10"/>
 <g transform="translate(0 12) scale(1.08 1.24)"><path d="M0,-200 C50,-200 66,-150 66,-100 C66,-30 40,0 0,0 C-40,0 -66,-30 -66,-100 C-66,-150 -50,-200 0,-200 Z" fill="${C.white}"/>
 <path d="M44,-180 C62,-150 66,-110 64,-80 C62,-30 40,-4 10,0 C40,-10 54,-40 56,-90 C58,-130 54,-160 44,-180 Z" fill="${C.whiteD}"/>
 <path class="led" d="M-2,-198 C-40,-196 -62,-160 -64,-128 C-40,-122 -20,-121 -2,-121 Z" fill="${C.elec}" opacity="0"/>
 <path d="M0,-200 V-122 M-64,-128 C-30,-120 30,-120 64,-128" stroke="${C.whiteD}" stroke-width="4" fill="none" stroke-linecap="round"/>
 <rect x="-7" y="-182" width="14" height="32" rx="7" fill="${C.lime}"/><rect x="-7" y="-172" width="14" height="4" fill="${C.limeD}"/></g>`;
}
function svgMouseHand(){
 /* vista superior: palma sobre el lomo del mouse, índice y medio sobre los botones */
 return `<g class="handM" transform="translate(4 34)">${forearm(100,170,78)}${handRig({P:116,W:116,id:'mh',fore:[1,1,.86,.76],spread:[-3,0,6,12],thumb:[-24,4,2]})}</g>`;
}

/* ---------- ROSTRO (centro 0,0) ---------- */
function svgFace(){
 return `
 <!-- cuello + cuello ringer -->
 <path d="M-56,150 L-50,230 L60,230 L64,150 Z" fill="${C.skinD}"/>
 <path d="M-120,262 C-110,214 -60,200 0,206 C60,200 116,214 126,262 Z" fill="${C.white}"/>
 <path d="M-62,214 C-30,232 34,232 66,214" stroke="${C.trim}" stroke-width="12" fill="none" stroke-linecap="round"/>
 <g class="headbase">
  <!-- orejas -->
  <path d="M-136,-52 C-180,-62 -184,44 -134,46 Z" fill="${C.skinD}"/>
  <path d="M-142,-30 C-164,-26 -164,22 -142,26" stroke="${C.skinDD}" stroke-width="5" fill="none" stroke-linecap="round"/>
  <path d="M136,-52 C180,-62 184,44 134,46 Z" fill="${C.mintDD}"/>
  <circle cx="158" cy="-4" r="9" fill="${C.teal}"/>
  <!-- cara humana -->
  <path d="M-140,-60 C-140,-170 140,-170 140,-60 L140,60 C140,150 70,190 0,190 C-70,190 -140,150 -140,60 Z" fill="${C.skin}"/>
  <path d="M-140,-10 C-138,80 -110,150 -50,182 C-110,170 -142,110 -140,-10 Z" fill="${C.skinD}" opacity=".55"/>
  <!-- mitad robot -->
  <path d="M8,-150 C80,-150 140,-120 140,-60 L140,60 C140,150 80,186 18,190 C30,170 4,160 18,140 C30,120 2,110 16,92 C30,74 2,62 14,44 C28,26 0,14 12,-4 C24,-22 -2,-34 10,-52 C22,-70 -4,-84 8,-100 C18,-116 -2,-130 8,-150 Z" fill="${C.mint}"/>
  <path d="M100,-120 C130,-90 140,-40 140,20 L140,60 C140,120 110,160 70,180 C110,140 124,90 124,30 C124,-30 118,-80 100,-120 Z" fill="${C.mintD}"/>
  <path d="M70,-140 L52,-70 L92,-34 L72,62 L100,146" stroke="${C.mintDD}" stroke-width="8" fill="none" stroke-linejoin="round" stroke-linecap="round"/>
  <g fill="${C.teal}"><circle cx="40" cy="-110" r="5"/><circle cx="118" cy="100" r="5"/><circle cx="44" cy="150" r="5"/></g>
 </g>
 <!-- rubor -->
 <ellipse cx="-92" cy="34" rx="22" ry="12" fill="${C.blush}" opacity=".35"/>
 <!-- barba -->
 <path class="beard" d="M-136,30 C-134,150 -64,198 6,198 L14,190 C4,170 20,150 8,128 C-30,150 -76,130 -96,96 C-112,70 -122,48 -136,30 Z" fill="${C.beard}"/>
 <path d="M-120,70 l6,10 M-104,110 l6,10 M-80,142 l4,12 M-50,162 l2,12 M-20,170 l0,12 M-128,40 l4,10" stroke="${C.beardL}" stroke-width="4" stroke-linecap="round"/>
 <ellipse cx="-12" cy="102" rx="58" ry="30" fill="${C.skin}"/>
 <path d="M-64,82 C-42,62 -14,70 -6,78 C2,70 26,64 42,80 C20,90 -40,92 -64,82 Z" fill="${C.beard}"/>
 <path d="M-46,80 l-4,6 M-28,76 l-2,7 M18,76 l2,7 M32,79 l4,6" stroke="${C.beardL}" stroke-width="3" stroke-linecap="round"/>
 <!-- pelo -->
 <path d="M-150,-30 C-176,-150 -90,-214 6,-200 C56,-236 126,-210 116,-164 C160,-176 178,-120 146,-92 C120,-132 60,-150 0,-142 C-50,-136 -96,-120 -122,-70 C-130,-50 -136,-36 -150,-30 Z" fill="${C.hair}"/>
 <path d="M-46,-198 C-30,-246 30,-244 34,-204 Z M44,-210 C76,-258 130,-238 106,-196 Z M-110,-170 C-130,-206 -80,-220 -70,-196 Z" fill="${C.hair}"/>
 <path d="M-100,-150 C-70,-176 -20,-182 20,-172 M-30,-196 C-14,-214 10,-216 22,-206 M54,-200 C70,-220 96,-222 104,-206" stroke="${C.hairL}" stroke-width="7" fill="none" stroke-linecap="round"/>
 <path d="M-150,-30 C-150,-60 -140,-80 -126,-96 C-132,-70 -134,-50 -130,-30 Z" fill="${C.hairD}"/>
 <!-- cables -->
 <g stroke-width="11" fill="none" stroke-linecap="round">
  <path d="M118,-112 C150,-142 170,-132 188,-154" stroke="#3BA9E0"/><path d="M130,-86 C164,-102 182,-88 206,-106" stroke="#F39A2B"/>
  <path d="M138,-60 C168,-68 184,-52 208,-64" stroke="${C.coral}"/><path d="M110,-130 C120,-160 140,-168 150,-186" stroke="#fff"/>
 </g>
 <!-- cejas -->
 <path class="browL" d="M-114,-58 C-92,-80 -54,-78 -32,-60" stroke="${C.hair}" stroke-width="16" fill="none" stroke-linecap="round"/>
 <path class="browR" d="M36,-62 C56,-74 88,-72 106,-58" stroke="${C.teal}" stroke-width="10" fill="none" stroke-linecap="round"/>
 <!-- ojos -->
 <g class="eyeL"><ellipse cx="-72" cy="-24" rx="24" ry="22" fill="${C.white}"/><circle class="pupL" cx="-70" cy="-22" r="12" fill="${C.eye}"/><circle cx="-65" cy="-28" r="4.5" fill="#fff"/>
  <path d="M-98,-36 C-84,-50 -58,-50 -46,-36" stroke="${C.skinDD}" stroke-width="4" fill="none" stroke-linecap="round"/></g>
 <g class="eyeR"><circle cx="72" cy="-24" r="34" fill="${C.deep}"/><circle cx="72" cy="-24" r="28" fill="none" stroke="${C.elec}" stroke-width="4" stroke-dasharray="4 5"/>
  <circle cx="72" cy="-24" r="21" fill="${C.white}"/><circle class="pupR" cx="72" cy="-24" r="12" fill="${C.eye}"/><circle cx="77" cy="-29" r="4" fill="#fff"/></g>
 <!-- nariz -->
 <path d="M-4,-14 C-12,24 -26,40 -10,50 C-2,54 8,50 12,46" stroke="${C.skinDD}" stroke-width="7" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
 <!-- bocas (gestos) -->
 <path class="m m0" d="M-44,104 C-24,112 8,112 28,102" stroke="${C.deep}" stroke-width="9" fill="none" stroke-linecap="round"/>
 <path class="m m1" d="M-48,96 C-30,128 12,128 34,94 C6,102 -22,102 -48,96 Z" fill="${C.deep}"/>
 <path class="m m1" d="M-40,98 C-20,104 6,104 26,97 L24,103 C4,108 -20,108 -38,103 Z" fill="#fff"/>
 <path class="m m1" d="M-20,118 C-10,124 4,124 12,118 C4,112 -12,112 -20,118 Z" fill="${C.coral}"/>
 <ellipse class="m m2" cx="-8" cy="106" rx="16" ry="20" fill="${C.deep}"/>
 <ellipse class="m m2" cx="-8" cy="116" rx="10" ry="7" fill="${C.coral}"/>
 <path class="m m3" d="M-40,108 C-20,106 4,100 30,92" stroke="${C.deep}" stroke-width="9" fill="none" stroke-linecap="round"/>`;
}

/* ---------- KEVIN CAMINANDO (cadera en 0,0, mira a la derecha) ----------
   Dibujado sobre sus fotos de perfil, con la paleta y los recursos del avatar.
   age: 0 estudiante, sin barba y con mochila · 1 hoy · 2 más adelante, con canas, anteojos y cárdigan.
   Suela en y=258. La cabeza se dibuja en su propia grilla (cuello en 260,700) y se escala al cuerpo. */
function svgWalker(age=1){
 const W={hair:'#431B58',hairM:'#6A25A3',line:'#FFFFFF',skin:'#F8A67D',skinM:'#F2946B',skinD:'#ED8262',light:'#FFCCB6',iris:'#473524',
  tee:'#F4F2ED',teeD:'#D5CFEA',seam:'#B9AEE6',band:'#5A46D6',bandD:'#4434AE',jeans:'#4639A8',jeansD:'#372C8C',shoe:'#FF5733',shoeD:'#D8431F',knit:'#FF5733',knitB:'#EC4A27',knitD:'#C93C1A',brow:'#431B58'};
 if(age===2)Object.assign(W,{hair:'#A79FC0',hairM:'#C6C0D8',brow:'#8B82A8'});
 const striped=age>0;
 const leg=(id,col,sh,shoe)=>`<g class="${id}">
   <path d="M-44,-12 C-46,40 -33,86 -27,120 A27,27 0 0 0 27,120 C32,84 42,40 40,-12 Z" fill="${col}"/>
   <g class="${id}k" transform="translate(0,120)">
    <g transform="translate(0,122)">
     <path d="M-24,-26 L18,-26 C24,-12 46,-10 56,2 L56,8 L-27,8 C-30,-4 -28,-16 -24,-26 Z" fill="${shoe}"/>
     <path d="M20,-17 l-9,7 M29,-11 l-8,7" stroke="${W.tee}" stroke-width="4" stroke-linecap="round"/>
     <path d="M-29,4 L57,4 C61,8 60,16 55,16 L-27,16 C-31,16 -31,8 -29,4 Z" fill="${W.tee}"/>
    </g>
    <path d="M-27,0 A27,27 0 0 1 27,0 C28,34 24,70 23,102 L-25,102 C-31,66 -30,34 -27,0 Z" fill="${col}"/>
    <path d="M-27,90 L25,90 L25,105 L-27,105 Z" fill="${sh}"/>
   </g></g>`;
 const arm=(id,far)=>{
  const sk=far?W.skinD:W.skin,ln=far?'#D96E4F':W.skinD,long=age===2,cl=long?(far?W.knitD:W.knit):(far?W.teeD:W.tee),bd=far?W.bandD:W.band;
  return `<g class="${id}">
   <path d="${long?'M-28,-2 C-26,-28 26,-28 30,-2 L20,86 A20,20 0 0 1 -20,86 Z':'M-23,0 L-20,86 A20,20 0 0 0 20,86 L24,0 Z'}" fill="${long?cl:sk}"/>
   <g class="${id}e" transform="translate(0,86)">
    <path d="M-13,62 C-19,78 -18,96 -10,106 C-3,114 13,112 17,101 C20,90 18,76 14,62 Z" fill="${sk}"/>
    <path d="M8,66 C20,71 26,83 24,94 C23,100 15,100 14,94 L8,84 Z" fill="${sk}"/>
    <path d="M9,82 C12,86 13,90 14,95 M-7,101 L-5,91 M3,104 L4,95" stroke="${ln}" stroke-width="3" fill="none" stroke-linecap="round"/>
    <path d="M-20,0 A20,20 0 0 1 20,0 C21,28 17,48 14,70 L-13,70 C-17,48 -22,28 -20,0 Z" fill="${long?cl:sk}"/>
    ${long?`<path d="M-17,60 L17,60 L16,74 L-16,74 Z" fill="${far?'#B83616':W.knitD}"/>`:''}
    ${far&&age===1?`<path d="M-17,52 L17,52 L16,61 L-16,61 Z" fill="${W.hair}"/><path d="M-6,48 L9,48 L9,65 L-6,65 Z" fill="${W.hairM}"/>`:''}
   </g>
   ${long?'':`<path d="M-30,-2 C-28,-30 28,-30 32,-2 L30,56 L-28,56 Z" fill="${cl}"/>
   ${striped?`<path d="M-30,-7 L32,-7 L31,12 L-29,12 Z M-29,31 L30,31 L30,47 L-28,47 Z" fill="${bd}"/>`:`<path d="M-28,46 L30,46 L30,56 L-28,56 Z" fill="${bd}"/>`}`}
   ${far||long?'':`<path d="M-26.5,56 L-28.3,-2 C-26,-18 -12,-21.5 1,-21.5 M30.3,-2 L28.3,56" stroke="${W.seam}" stroke-width="3.5" fill="none"/>`}
  </g>`;};
 const TORSO='M-26,-226 C-56,-216 -68,-180 -66,-132 C-64,-92 -56,-56 -58,14 C-20,22 24,22 58,12 C70,-28 74,-62 67,-96 C61,-130 58,-160 48,-190 C43,-208 34,-220 22,-228 Z';
 const stripe=y=>`<path d="M-80,${y} C-30,${y+9} 30,${y+9} 90,${y-3} L90,${y+17} C30,${y+29} -30,${y+29} -80,${y+20} Z" fill="${W.band}"/>`;
 const torso=`<g class="torso">
  <path d="M-52,-20 L48,-20 L44,14 L-48,14 Z" fill="${W.jeans}"/>
  ${age===0?`<path d="M-50,-206 C-92,-208 -112,-184 -112,-150 L-112,-62 C-112,-44 -100,-36 -84,-36 L-52,-36 Z" fill="${W.band}"/><path d="M-112,-104 L-60,-104 L-60,-36 L-84,-36 C-100,-36 -112,-44 -112,-62 Z" fill="${W.bandD}"/><path d="M-102,-122 L-72,-122" stroke="${W.tee}" stroke-width="5" stroke-linecap="round"/>`:''}
  <clipPath id="wk-torso"><path d="${TORSO}"/></clipPath>
  <path d="${TORSO}" fill="${W.tee}"/>
  <g clip-path="url(#wk-torso)">
   ${striped?[-206,-166,-126,-86,-46,-6].map(stripe).join(''):`<path d="M34,-230 C60,-150 58,-60 40,30 L90,30 L90,-230 Z" fill="${W.teeD}"/>`}
   ${age===2?`<path d="M-90,-240 L10,-240 C34,-190 30,-90 22,40 L-90,40 Z" fill="${W.knitB}"/><path d="M10,-240 C34,-190 30,-90 22,40 L34,40 C42,-90 46,-190 22,-240 Z" fill="${W.knitD}"/>`:''}
  </g>
  ${age===2?'':`<path d="M-34,-219 C-14,-203 14,-201 34,-211" stroke="${W.bandD}" stroke-width="11" fill="none" stroke-linecap="round"/>`}
  ${age===0?`<path d="M-24,-222 C22,-212 46,-180 38,-136 C32,-104 -10,-84 -64,-80" stroke="${W.bandD}" stroke-width="13" fill="none"/>`:''}
 </g>`;
 const beard=age===0?'':`
  <path d="M236,338 L286,338 L296,402 L322,392 L318,436 L352,430 L362,474 L396,468 L420,506 C438,492 462,470 484,452 C508,428 540,420 562,430 L576,456 L548,454 L508,478 L486,506 L494,534 L532,526 L566,536 C574,580 570,622 546,656 L528,648 L512,674 L486,664 L462,682 L436,668 C360,668 288,622 252,540 C236,470 232,400 236,338 Z" fill="${W.hair}"/>
  <path d="M300,560 L340,604 M352,548 L388,598 M420,570 L440,612" stroke="${W.hairM}" stroke-width="15" stroke-linecap="round"/>`;
 const head=`<g class="head" transform="translate(-2,-200) scale(.315) translate(-262,-700)">
  <path d="M140,440 L300,440 L384,600 C388,640 396,664 410,684 C330,722 200,716 122,664 C142,600 146,520 140,440 Z" fill="${W.skinD}"/>
  <path d="M180,150 L500,150 C520,190 530,226 532,262 C526,276 526,286 532,298 C552,328 578,352 596,380 C602,398 592,410 574,412 L552,416 C560,430 574,446 574,462 C572,474 562,478 552,480 C566,488 570,502 562,514 C550,522 548,532 556,546 C568,580 560,622 530,644 C480,664 400,656 346,632 C290,606 250,560 240,480 Z" fill="${W.skin}"/>
  <path d="M500,378 C492,396 506,414 530,412 L552,416 L578,411 C560,404 548,398 540,386 C530,396 512,394 500,378 Z" fill="${W.skinD}"/>
  <path d="M536,318 C552,340 566,354 578,372" stroke="${W.light}" stroke-width="9" fill="none" stroke-linecap="round"/>
  ${age===0?`<path d="M240,480 C250,560 290,606 346,632 C400,656 480,664 530,644 C470,640 400,620 356,580 C316,544 286,500 280,440 Z" fill="${W.skinM}"/>`:''}
  ${beard}
  <path d="M574,462 C572,474 562,478 552,480 L514,484 C532,466 552,456 574,462 Z M552,480 C566,488 570,502 562,514 C540,512 524,500 514,484 Z" fill="${W.skinD}"/>
  <path d="M500,472 C512,484 532,484 552,480" stroke="${W.hair}" stroke-width="7" fill="none" stroke-linecap="round"/>
  <path d="M396,316 C404,268 470,252 510,286 L508,330 C480,352 420,348 396,316 Z" fill="${W.skinD}"/>
  <path d="M404,316 C424,280 476,272 504,296 C510,312 506,326 498,332 C466,344 428,338 404,316 Z" fill="#fff"/>
  <circle cx="476" cy="308" r="25" fill="${W.iris}"/><circle cx="480" cy="308" r="13" fill="#431B58"/><circle cx="487" cy="299" r="8" fill="#fff"/>
  <path d="M396,320 C420,276 474,264 510,294" stroke="#431B58" stroke-width="13" fill="none"/>
  <path d="M414,296 L396,280 M432,282 L420,262" stroke="#431B58" stroke-width="11"/>
  <path d="M376,254 C420,214 480,212 534,240 L532,270 C484,248 430,250 388,278 Z" fill="${W.brow}"/>
  <path d="M152,512 L128,516 C104,480 92,430 80,350 C58,280 56,200 96,140 C120,96 170,60 226,48 L220,26 L262,42 C300,28 344,26 380,34 L392,12 L420,42 C470,46 520,62 548,96 L584,92 L562,122 C572,150 566,182 540,206 C544,186 536,176 522,172 C500,184 470,186 444,178 L462,200 C424,204 392,196 372,182 L364,214 L338,212 L330,246 L304,246 L300,284 L284,288 L286,346 L236,346 L214,300 C190,300 160,330 152,380 Z" fill="${W.hair}"/>
  <path d="M96,300 L116,440 M126,250 L138,330" stroke="${W.hairM}" stroke-width="15" stroke-linecap="round"/>
  <path d="M214,120 C270,84 320,128 372,104 S470,84 508,120 M176,176 C230,140 280,176 330,150 M300,72 C350,56 392,82 440,72" stroke="${W.line}" stroke-width="9" fill="none" stroke-linecap="round"/>
  <path d="M232,318 C200,276 138,292 134,356 C130,410 158,474 198,478 C232,480 240,440 234,410 Z" fill="${W.skinM}"/>
  <path d="M214,336 C190,310 160,324 158,362 C156,398 172,430 192,436 C184,412 204,396 214,384 Z" fill="${W.skinD}"/>
  ${age===2?`<rect x="398" y="258" width="122" height="96" rx="30" fill="rgba(255,255,255,.16)" stroke="#6E3FFF" stroke-width="14"/><path d="M398,296 L214,316" stroke="#6E3FFF" stroke-width="14"/>`:''}
 </g>`;
 const lean=x=>age===2?`<g transform="rotate(3)">${x}</g>`:x;           // más adelante: apenas encorvado
 return `
 ${lean(`<g class="armB" transform="translate(6,-178)">${arm('aB',true)}</g>`)}
 <g class="legB">${leg('lB',W.jeansD,'#2C2375',W.shoeD)}</g>
 <g class="legF">${leg('lF',W.jeans,W.jeansD,W.shoe)}</g>
 ${lean(`${torso}${head}<g class="armF" transform="translate(-8,-178)">${arm('aF',false)}</g>`)}`;
}

/* ---------- MANO QUE ALCANZA (muñeca en 0,0, palma hacia el frente) ---------- */
function svgReachHand(){
 return `${forearm(90,200,76)}${handRig({P:130,W:122,id:'rh',side:'palm',spread:[-12,-4,5,14],thumb:[-40,14,10]})}`;
}

/* ---------- BOTÓN + MANO QUE LO OPRIME (centro de la tapa del botón en 0,0) ---------- */
function svgButton(){
 /* botón arcade en 3/4: base, cilindro y tapa (.btnCap se comprime al presionar) */
 return `<ellipse cx="0" cy="58" rx="124" ry="22" fill="${C.deep}" opacity=".12"/>
 <path d="M-118,22 V40 C-118,62 118,62 118,40 V22 Z" fill="${C.deep}"/>
 <ellipse cx="0" cy="22" rx="118" ry="30" fill="#45379A"/>
 <g class="btnCap"><path d="M-76,0 V20 C-76,36 76,36 76,20 V0 Z" fill="${C.coralD}"/>
 <ellipse cx="0" cy="0" rx="76" ry="20" fill="${C.coral}"/>
 <ellipse class="btnGlow" cx="0" cy="0" rx="76" ry="20" fill="${C.lime}" opacity="0"/>
 <ellipse cx="-24" cy="-6" rx="26" ry="6" fill="${C.white}" opacity=".35"/></g>`;
}
function svgButtonHand(){
 /* dorso visto desde arriba: índice estirado hacia abajo, resto de los dedos plegados */
 const P=112,W=106;
 return `<g class="handB">${forearm(90,190,72)}${handRig({P,W,id:'bh',only:[0],spread:[4,0,0,0],thumb:[-6,48,44],thumbFore:.78})}${curledFingers(P,W)}</g>`;
}

/* ================= v68 — lo propio del sitio (lo de arriba es web/rig.js + web/illus.js, sin cambios) ================= */
/* manos sin antebrazo y mouse sin cable, como en el portfolio interactivo */
const _stub=(a,l,w)=>{const r=a*Math.PI/180,x=Math.cos(r)*26,y=Math.sin(r)*26;
 return `<path d="M0,0 L${x},${y}" stroke="${C.skinD}" stroke-width="${w*1.12}" stroke-linecap="round"/><path d="M${-w*.06},${-w*.04} L${x-w*.06},${y}" stroke="${C.skin}" stroke-width="${w*.92}" stroke-linecap="round"/>`};
forearm=_stub;
const _sm=svgMouse;svgMouse=()=>_sm().replace(/<path d="M0,-236[^>]*\/>/,'');

const NS='http://www.w3.org/2000/svg';
const el=(tag,attrs,parent)=>{const e=document.createElementNS(NS,tag);for(const k in attrs)e.setAttribute(k,attrs[k]);if(parent)parent.appendChild(e);return e};
const allT=(els,v)=>els.forEach(e=>e.setAttribute('transform',v));
const reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- escenas de las 3 manos: 3 cuadros cada una ---------- */
function sceneIlu(S){                               // la mano dibuja un trazo
 const path=el('path',{d:'M90,236 C130,196 170,262 214,222 S268,214 306,232',fill:'none',stroke:'#C6F432','stroke-width':6,'stroke-linecap':'round'},S);
 const L=path.getTotalLength();path.setAttribute('stroke-dasharray',L);
 const hand=el('g',{},S);hand.innerHTML=svgPencilHand();
 const U=[.3,.66,1];
 return i=>{const u=U[i],q=path.getPointAtLength(L*u);
  path.setAttribute('stroke-dashoffset',L*(1-u));
  hand.setAttribute('transform',`translate(${q.x} ${q.y}) rotate(${[-3,3,0][i]}) scale(.56)`)};
}
function sceneClick(S){                             // la mano hace clic en el mouse
 const g=el('g',{transform:'translate(200 206) scale(.8)'},S);g.innerHTML=svgMouse()+svgMouseHand();
 const hand=g.querySelector('.handM'),j2=[...g.querySelectorAll('.mhf0j2')],led=g.querySelector('.led');
 const F=[-8,14,0];
 return i=>{const f=F[i];
  allT(j2,`scale(1 ${1-Math.max(0,f)/120})`);
  if(led)led.setAttribute('opacity',i===1?'.9':'0');
  hand.setAttribute('transform',`translate(4 ${34+Math.max(0,f)*.12})`)};
}
function sceneBtn(S){                               // la mano oprime el botón (play)
 const BX=200,BY=236,bs=.9;
 const bg=el('g',{transform:`translate(${BX} ${BY}) scale(${bs})`},S);bg.innerHTML=svgButton();
 const cap=bg.querySelector('.btnCap'),glow=bg.querySelector('.btnGlow');
 const hs=.56,ROT=172,hg=el('g',{},S);hg.innerHTML=svgButtonHand();
 const P=112,W=106,tl=[-.37*W,-P*.98-.93*P-W*.12],a=ROT*Math.PI/180;
 const tip=[(tl[0]*Math.cos(a)-tl[1]*Math.sin(a))*hs,(tl[0]*Math.sin(a)+tl[1]*Math.cos(a))*hs];
 const j=[0,1,2].map(k=>[...hg.querySelectorAll(`.bhf0j${k}`)]);
 const Y=[-46,10,-46];
 return i=>{const y=Y[i],press=i===1;
  cap.setAttribute('transform',`translate(0 ${Math.max(0,y)/bs})`);
  if(glow)glow.setAttribute('opacity',press?'.85':'0');
  allT(j[1],`rotate(${press?-8:0})`);allT(j[2],`rotate(${press?-10:0})`);
  hg.setAttribute('transform',`translate(${BX-tip[0]} ${BY+y-tip[1]}) rotate(${ROT}) scale(${hs})`)};
}

/* ---------- menú: clic en la cara → se despliegan las 3 manos, cada una lleva a su área ---------- */
(()=>{
 const hero=document.querySelector('.hero'),stage=document.getElementById('avatar-stage');
 if(!hero||!stage)return;
 const AREAS=[
  {k:'ilu',href:'#illustration-projects',label:'Ilustración',scene:sceneIlu},
  {k:'brand',href:'#branding-projects',label:'Branding y diseño',scene:sceneClick},
  {k:'motion',href:'#motion-projects',label:'Motion',scene:sceneBtn}];
 const nav=document.createElement('nav');
 nav.className='hands-menu';nav.id='hands-menu';nav.setAttribute('aria-label','Áreas de trabajo');
 const poses=AREAS.map((a,i)=>{
  const link=document.createElement('a');
  link.className=`hand hand-${a.k}`;link.href=a.href;link.style.setProperty('--i',i);link.tabIndex=-1;
  link.innerHTML=`<svg viewBox="0 0 400 300" aria-hidden="true"></svg><span>${a.label}</span>`;
  nav.appendChild(link);
  return a.scene(link.querySelector('svg'));
 });
 hero.appendChild(nav);
 stage.setAttribute('aria-controls','hands-menu');stage.setAttribute('aria-expanded','false');
 stage.setAttribute('aria-label','Retrato interactivo. Muestra mis tres áreas de trabajo.');
 const hint=document.getElementById('avatar-hint');if(hint)hint.textContent='HACÉ CLIC PARA VER MIS ÁREAS';
 let frame=0,timer=0,open=false;
 const draw=f=>poses.forEach(p=>p(f));
 draw(reduced?2:0);
 const set=v=>{
  open=v;hero.classList.toggle('hands-open',v);stage.setAttribute('aria-expanded',String(v));
  nav.querySelectorAll('a,button').forEach(a=>a.tabIndex=v?0:-1);
  clearInterval(timer);
  if(v&&!reduced){frame=0;draw(0);timer=setInterval(()=>{frame=(frame+1)%3;draw(frame)},230);}
 };
 stage.addEventListener('click',()=>set(!open));
 nav.addEventListener('click',e=>{if(e.target.closest('a'))set(false)});
 document.addEventListener('click',e=>{if(open&&!e.target.closest('#hands-menu')&&!e.target.closest('#avatar-stage'))set(false)});
 document.addEventListener('keydown',e=>{if(open&&e.key==='Escape'){set(false);stage.focus()}});
 // botón «Cerrar» dentro del menú
 const close=document.createElement('button');close.type='button';close.className='hands-close';close.textContent='CERRAR ✕';close.tabIndex=-1;
 close.addEventListener('click',e=>{e.stopPropagation();set(false);stage.focus()});
 nav.appendChild(close);
 // si se desliza lejos del hero con el menú abierto, se cierra solo
 window.addEventListener('scroll',()=>{if(open&&window.scrollY>hero.offsetHeight*.35)set(false)},{passive:true});
 // cara chica flotante: aparece cuando el hero sale de la vista y abre el mismo menú desde cualquier parte
 const mini=document.createElement('button');
 mini.type='button';mini.className='avatar-mini';mini.setAttribute('aria-label','Abrir el menú de mis áreas de trabajo');
 mini.innerHTML='<img src="assets/avatar-mini.jpg" alt="" width="96" height="96"><span>MENÚ</span>';
 document.body.appendChild(mini);
 // sobre el contacto, la cara flotante se esconde para no tapar los enlaces
 const foot=document.getElementById('contact');
 if(foot&&'IntersectionObserver' in window)new IntersectionObserver(([e])=>mini.classList.toggle('is-hidden',e.isIntersecting)).observe(foot);
 if('IntersectionObserver' in window){
  new IntersectionObserver(([e])=>mini.classList.toggle('is-on',!e.isIntersecting),{rootMargin:'0px 0px -55% 0px'}).observe(hero);
 }
 // v126 — la cara flotante abre un menú ahí mismo, sin perder el lugar en la página
 mini.setAttribute('aria-label','Abrir menú');mini.setAttribute('aria-expanded','false');mini.setAttribute('aria-controls','mini-menu');
 const sheet=document.createElement('nav');
 sheet.id='mini-menu';sheet.className='mini-menu';sheet.setAttribute('aria-label','Menú rápido');
 sheet.innerHTML='<a href="#works">Proyectos</a><a href="#reel">Reel</a><a href="#about">Sobre mí</a><a href="#servicios">Qué hago</a><hr><a class="mini-menu-cta" href="https://wa.me/595981923361" target="_blank" rel="noreferrer">Escribime por WhatsApp</a><a href="mailto:kevin13.kiamo@gmail.com">Escribime por mail</a>';
 document.body.appendChild(sheet);
 const links=[...sheet.querySelectorAll('a')];
 const setSheet=v=>{sheet.classList.toggle('is-open',v);sheet.inert=!v;mini.setAttribute('aria-expanded',String(v));links.forEach(a=>a.tabIndex=v?0:-1);if(v)links[0].focus({preventScroll:true});};
 setSheet(false);
 mini.addEventListener('click',e=>{e.stopPropagation();setSheet(!sheet.classList.contains('is-open'));});
 sheet.addEventListener('click',e=>{if(e.target.closest('a'))setSheet(false)});
 document.addEventListener('click',e=>{if(sheet.classList.contains('is-open')&&!e.target.closest('#mini-menu'))setSheet(false)});
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&sheet.classList.contains('is-open')){setSheet(false);mini.focus({preventScroll:true})}});
 // si la cara se esconde (portada o pie a la vista), el menú se cierra
 new MutationObserver(()=>{if(!mini.classList.contains('is-on')||mini.classList.contains('is-hidden'))setSheet(false)}).observe(mini,{attributes:true,attributeFilter:['class']});
})();

/* ---------- Sobre mí: el personaje camina mientras deslizás y pasa de joven a viejo ---------- */
(()=>{
 /* «Mi recorrido»: escena fija mientras se desliza. El personaje camina de izquierda a derecha sobre una
    línea con un punto por hito; arriba, el título grande del hito; abajo, su descripción. La edad sale del hito. */
 const sec=document.getElementById('recorrido');
 if(!sec)return;
 const steps=[...sec.querySelectorAll('.journey-steps li')],marks=[...sec.querySelectorAll('.journey-line i')];
 const walker=sec.querySelector('.journey-walker'),wk=sec.querySelector('.wk'),road=sec.querySelector('.journey-road'),count=sec.querySelector('.journey-count b');
 // paso, cruce, paso contrario, cruce contrario. l=cadera, k=rodilla, a=hombro, e=codo; y apoya la suela en la línea
 const WP=[
  {lF:-24,kF:6,lB:20,kB:24,aF:24,eF:-10,aB:-24,eB:-30,y:6},
  {lF:-2,kF:4,lB:-10,kB:52,aF:2,eF:-16,aB:-4,eB:-18,y:-2},
  {lF:20,kF:24,lB:-24,kB:6,aF:-24,eF:-30,aB:24,eB:-10,y:6},
  {lF:-10,kF:52,lB:-2,kB:4,aF:-4,eF:-18,aB:2,eB:-16,y:-2}];
 const STAND={lF:0,kF:0,lB:0,kB:0,aF:0,eF:-10,aB:0,eB:-10,y:0},N=steps.length;
 let age=-1,cur=-1,raf=0;
 const pose=P=>{const rot=(c,xy,a)=>wk.querySelector(c).setAttribute('transform',`translate(${xy}) rotate(${a})`);if(!wk.querySelector('.legF'))return;
  rot('.legF','0,0',P.lF);rot('.legB','0,0',P.lB);rot('.lFk','0,120',P.kF);rot('.lBk','0,120',P.kB);
  rot('.armF','-8,-178',P.aF);rot('.armB','6,-178',P.aB);rot('.aFe','0,86',P.eF);rot('.aBe','0,86',P.eB);
  wk.setAttribute('transform',`translate(0 ${P.y})`)};
 const update=()=>{
  raf=0;
  const r=sec.getBoundingClientRect(),run=Math.max(1,r.height-window.innerHeight);
  const p=Math.min(1,Math.max(0,-r.top/run));
  const i=Math.min(N-1,Math.floor(p*N*.999));
  if(i!==cur){
   cur=i;steps.forEach((s,k)=>s.classList.toggle('is-on',k===i));marks.forEach((m,k)=>m.classList.toggle('is-on',k<=i));
   if(count)count.textContent=String(i+1).padStart(2,'0');
   const a=+steps[i].dataset.age;
   if(a!==age){age=a;wk.innerHTML=svgWalker(a);}
  }
  const track=road.clientWidth-walker.offsetWidth;
  walker.style.transform=`translateX(${(p*Math.max(0,track)).toFixed(1)}px)`;
  pose(reduced?STAND:WP[Math.floor(window.scrollY/(age===2?90:60))%4]);
 };
 const req=()=>{if(!raf)raf=requestAnimationFrame(update)};
 window.addEventListener('scroll',req,{passive:true});
 window.addEventListener('resize',req,{passive:true});
 update();
})();
(()=>{
 /* títulos grandes que se deslizan de costado según su paso por la pantalla (alternando el sentido) */
 if(reduced)return;
 const els=[...document.querySelectorAll('.works-heading h2,.discipline-main h3,.services h2,.footer-email')];
 if(!els.length)return;
 let raf=0;
 const update=()=>{
  raf=0;const vh=window.innerHeight,vw=window.innerWidth;
  els.forEach((el,k)=>{
   const r=el.getBoundingClientRect();if(r.bottom<-200||r.top>vh+200)return;
   const p=(vh-r.top)/(vh+r.height);                 // 0 entrando por abajo → 1 saliendo por arriba
   el.style.translate=`${((.5-p)*(k%2?-1:1)*vw*.12).toFixed(1)}px 0`;
  });
 };
 const req=()=>{if(!raf)raf=requestAnimationFrame(update)};
 window.addEventListener('scroll',req,{passive:true});window.addEventListener('resize',req,{passive:true});
 update();
})();
})();
