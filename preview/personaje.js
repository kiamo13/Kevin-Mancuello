/* Personaje del sitio : menú de 3 manos y Kevin caminando en Mi recorrido.
   Estilo flat: formas simples y redondas, colores planos, sin contornos. */
(()=>{
'use strict';
const C={hair:'#6A25A3',ink:'#2B1240',skin:'#F8A67D',skinD:'#ED8262',paper:'#F4F2ED',paperD:'#CFC8E8',violet:'#6E3FFF',violetD:'#4F2BC4',
 jeans:'#4639A8',jeansD:'#352A86',coral:'#FF5733',coralD:'#D8431F',lime:'#84FF00',plum:'#231F46'};
/* trazo de grosor parejo con puntas redondas: dedos, brazos y piernas */
const limb=(d,c,w)=>`<path d="${d}" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" fill="none"/>`;
/* muñeca + puño de la remera, desde (x,y) hacia el ángulo a: cierra la mano sin que quede cortada */
const wrist=(x,y,a)=>`<g transform="translate(${x} ${y}) rotate(${a})"><path d="M-22,-27 H58 V27 H-22 Z" fill="${C.skin}"/><rect x="44" y="-37" width="50" height="74" rx="14" fill="${C.paper}"/><path d="M62,-37 V37" stroke="${C.coral}" stroke-width="10"/></g>`;

/* ---------- MANO CON LÁPIZ (punta en 0,0) ---------- */
function svgPencilHand(){
 /* trípode: el índice arriba, el pulgar adelante y el mayor sostiene por debajo; anular y meñique plegados */
 return `${wrist(158,-34,22)}
 ${limb('M130,-14 C108,-1 90,-2 76,-10',C.skinD,28)}
 <path d="M104,-104 C124,-124 160,-112 176,-78 C188,-48 176,-6 142,-4 C112,-4 98,-22 98,-48 C98,-68 92,-90 104,-104 Z" fill="${C.skin}"/>
 ${limb('M112,-34 C92,-32 68,-28 48,-24',C.skinD,28)}
 ${limb('M118,-100 C94,-124 62,-126 46,-104 L30,-70',C.skin,28)}
 <g transform="rotate(32)">
  <path d="M0,0 L-13,-34 H13 Z" fill="${C.paper}"/><path d="M0,0 L-5,-13 H5 Z" fill="${C.plum}"/>
  <path d="M-13,-34 H13 V-206 H-13 Z" fill="${C.lime}"/><path d="M-13,-206 H13 V-222 H-13 Z" fill="${C.paper}"/>
  <path d="M-13,-222 H13 V-231 A13,13 0 0 0 -13,-231 Z" fill="${C.coral}"/></g>
 <path d="M51,-108 C49,-94 47,-82 44,-68 A14,14 0 0 1 16,-72 L36,-108 Z" fill="${C.skin}"/>
 ${limb('M124,-46 C104,-30 82,-34 50,-54',C.skin,30)}`;
}

/* ---------- MOUSE + MANO, de perfil (base del mouse en 0,0) ---------- */
function svgMouse(){
 return `<g class="led" stroke="${C.lime}" stroke-width="9" stroke-linecap="round" opacity="0"><path d="M-112,-62 L-132,-72 M-94,-84 L-106,-104 M-122,-36 L-144,-38"/></g>
 ${limb('M-100,-2 C-132,0 -136,20 -168,14',C.plum,8)}${limb('M-66,-38 L-54,-44',C.lime,20)}
 <path d="M-106,0 C-106,-32 -54,-58 8,-58 C64,-58 98,-38 98,0 Z" fill="${C.paper}"/>
 <path d="M-106,0 C-106,-5 -105,-9 -103,-13 H95 C97,-9 98,-5 98,0 A8,8 0 0 1 90,8 H-98 A8,8 0 0 1 -106,0 Z" fill="${C.paperD}"/>
 <path d="M-34,-54 C-30,-40 -28,-28 -28,-13" stroke="${C.paperD}" stroke-width="5" fill="none"/>`;
}
function svgMouseHand(){
 /* muñeca recta, palma apoyada en el lomo; índice sobre el botón, mayor detrás, pulgar al costado */
 return `${wrist(98,-74,-4)}
 ${limb('M22,-84 C-10,-98 -46,-92 -72,-58',C.skinD,28)}
 <path d="M-2,-68 C-4,-98 28,-114 62,-108 C96,-104 122,-98 122,-74 C122,-50 98,-46 70,-46 C40,-44 0,-40 -2,-68 Z" fill="${C.skin}"/>
 <g class="dedo">${limb('M16,-82 C-10,-94 -36,-86 -58,-52',C.skin,29)}</g>
 ${limb('M66,-62 C44,-46 24,-36 2,-30',C.skin,30)}
 ${limb('M32,-56 C42,-62 50,-70 52,-80',C.skinD,5)}`;
}

/* ---------- BOTÓN + MANO QUE LO OPRIME (centro de la tapa del botón en 0,0) ---------- */
function svgButton(){
 return `<g class="btnCap"><path d="M-70,40 V22 A22,22 0 0 1 -48,0 H48 A22,22 0 0 1 70,22 V40 Z" fill="${C.coral}"/>
  <path class="btnGlow" d="M-70,40 V22 A22,22 0 0 1 -48,0 H48 A22,22 0 0 1 70,22 V40 Z" fill="${C.lime}" opacity="0"/></g>
 <rect x="-108" y="34" width="216" height="32" rx="16" fill="${C.plum}"/>`;
}
function svgButtonHand(){                           // yema del índice en 0,0
 /* índice extendido; mayor, anular y meñique plegados, y el pulgar cruzado sobre ellos */
 return `${wrist(42,-186,-68)}
 <path d="M-15,-104 C-18,-150 -4,-196 40,-198 C84,-198 98,-150 92,-104 Z" fill="${C.skin}"/>
 ${limb('M81,-118 V-98',C.skin,22)}${limb('M57,-118 V-90',C.skin,26)}${limb('M31,-118 V-86',C.skin,28)}
 ${limb('M44,-108 V-86 M70,-110 V-92',C.skinD,5)}
 ${limb('M0,-15 V-108',C.skin,29)}${limb('M16,-104 V-84',C.skinD,5)}
 ${limb('M14,-126 C22,-118 34,-116 52,-118',C.skinD,30)}
 ${limb('M0,-150 C10,-128 26,-122 52,-124',C.skin,28)}`;
}

/* ---------- KEVIN CAMINANDO (cadera en 0,0, mira a la derecha) ----------
   Flat: un color por pieza. Proporción estilizada (cabeza grande), pero con las relaciones reales del cuerpo:
   piernas ≈ 60 % de lo que hay bajo el mentón, codo en la cintura, manos por debajo de la cadera.
   age: 0 estudiante, sin barba y con mochila · 1 hoy · 2 más adelante, con canas y anteojos. Suela en y=290. */
function svgWalker(age=1){
 const W=Object.assign({},C);
 if(age===2)W.hair='#CFC9DD';
 const top=[W.paper,W.paper,W.coral][age],sleeve=[W.paperD,W.violetD,W.coralD][age],sleeveB=[W.paperD,'#3C1F9C','#B93615'][age];
 const leg=(id,c,shoe)=>`<g class="${id}">
   <path d="M-36,-14 C-40,40 -28,90 -24,136 A24,24 0 0 0 24,136 C30,90 38,40 34,-14 Z" fill="${c}"/>
   <g class="${id}k" transform="translate(0,136)">
    <g class="${id}a" transform="translate(0,130)">
     <path d="M-20,-16 H16 C22,-2 52,-4 58,14 V18 H-24 C-28,6 -26,-6 -20,-16 Z" fill="${shoe}"/>
     <rect x="-28" y="14" width="90" height="10" rx="5" fill="${W.paper}"/>
    </g>
    <path d="M-24,0 A24,24 0 0 1 24,0 C25,40 20,80 20,116 H-20 C-24,84 -34,44 -24,0 Z" fill="${c}"/>
   </g></g>`;
 const arm=(id,skin,cloth)=>`<g class="${id}">
   <path d="M-20,0 L-15,84 A15,15 0 0 0 15,84 L20,0 Z" fill="${age===2?cloth:skin}"/>
   <g class="${id}e" transform="translate(0,84)">
    <path d="M-11,66 C-17,84 -14,106 -4,112 C6,117 15,108 15,96 L13,66 Z" fill="${skin}"/>${limb('M6,76 C14,80 18,86 18,94',skin,12)}
    <path d="M-15,0 A15,15 0 0 1 15,0 C17,26 13,50 12,74 H-11 C-12,50 -17,26 -15,0 Z" fill="${age===2?cloth:skin}"/>
   </g>
   <path d="M-24,0 A24,22 0 0 1 24,0 L${age===2?'16,84 H-16':'23,54 H-23'} Z" fill="${cloth}"/></g>`;
 const BODY='M-30,-190 C-56,-182 -64,-146 -60,-108 C-57,-76 -52,-62 -56,-34 C-59,-16 -58,0 -54,14 C-28,22 30,22 52,12 C64,-14 70,-48 65,-78 C60,-116 52,-176 24,-189 C10,-195 -16,-195 -30,-190 Z';
 const torso=`<g class="torso">
  ${age===0?`<rect x="-110" y="-180" width="76" height="142" rx="32" fill="${W.violet}"/><path d="M-110,-98 H-40 V-38 H-78 A32,32 0 0 1 -110,-70 Z" fill="${W.violetD}"/>`:''}
  <clipPath id="wk-torso"><path d="${BODY}"/></clipPath>
  <path d="${BODY}" fill="${top}"/>
  ${age===1?`<path clip-path="url(#wk-torso)" d="M-80,-148 H90 M-80,-98 H90 M-80,-48 H90 M-80,2 H90 M-80,12 H90" stroke="${W.violet}" stroke-width="25"/>`:''}
  ${age===0?`<path clip-path="url(#wk-torso)" d="M-14,-196 C40,-176 38,-94 -66,-80" stroke="${W.violetD}" stroke-width="14" fill="none"/>`:''}
 </g>`;
 const head=`<g class="head" transform="translate(8,40)">
  ${limb('M-12,-222 L-2,-262',W.skinD,52)}
  <path d="M-42,-322 C-42,-372 58,-374 61,-324 L62,-308 C75,-303 75,-286 63,-285 C68,-256 50,-232 20,-232 C-16,-232 -42,-262 -42,-322 Z" fill="${W.skin}"/>
  ${age===0?limb('M32,-263 C38,-255 48,-255 53,-262',W.ink,5):`
  <path d="M-24,-312 L-6,-312 C-6,-286 4,-272 20,-272 C32,-272 38,-283 52,-281 C62,-280 67,-274 67,-264 C67,-238 48,-220 22,-220 C-10,-220 -28,-250 -24,-312 Z" fill="${W.hair}"/>
  ${limb('M42,-258 C48,-252 55,-252 60,-257',age===2?W.ink:W.skin,5)}`}
  <circle cx="40" cy="-306" r="5.5" fill="${W.ink}"/>
  ${limb('M27,-326 C34,-333 44,-333 51,-328',age===2?'#A79FC0':W.hair,7)}
  <path d="M-6,-300 L-6,-322 C8,-324 20,-334 24,-348 C40,-338 60,-338 72,-347 C87,-358 82,-380 64,-383 C56,-403 30,-409 10,-400 C-36,-410 -71,-380 -71,-340 C-71,-312 -62,-286 -42,-264 L-28,-274 Z" fill="${W.hair}"/>
  <path d="M-36,-362 C-20,-380 -4,-364 14,-374 S42,-382 54,-370" stroke="#fff" stroke-width="4.5" fill="none" stroke-linecap="round"/>
  <ellipse cx="-17" cy="-300" rx="14" ry="18" fill="${W.skin}"/>${limb('M-20,-307 C-12,-309 -10,-298 -16,-293',W.skinD,4.5)}
  ${age===2?`<circle cx="42" cy="-306" r="15" fill="none" stroke="${W.violet}" stroke-width="5"/><path d="M27,-307 L-8,-306" stroke="${W.violet}" stroke-width="5"/>`:''}
 </g>`;
 return `
 <g class="armB" transform="translate(6,-152)">${arm('aB',W.skinD,sleeveB)}</g>
 <g class="legB">${leg('lB',W.jeansD,W.coralD)}</g>
 <g class="legF">${leg('lF',W.jeans,W.coral)}</g>
 ${torso}${head}
 <g class="armF" transform="translate(-8,-152)">${arm('aF',W.skin,sleeve)}</g>`;
}

const NS='http://www.w3.org/2000/svg';
const el=(tag,attrs,parent)=>{const e=document.createElementNS(NS,tag);for(const k in attrs)e.setAttribute(k,attrs[k]);if(parent)parent.appendChild(e);return e};
const reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- escenas de las 3 manos: 3 cuadros cada una ---------- */
function sceneIlu(S){                               // la mano dibuja un trazo
 const path=el('path',{d:'M50,250 C90,206 130,280 174,238 S228,230 262,248',fill:'none',stroke:C.lime,'stroke-width':8,'stroke-linecap':'round'},S);
 const L=path.getTotalLength();path.setAttribute('stroke-dasharray',L);
 const hand=el('g',{},S);hand.innerHTML=svgPencilHand();
 const U=[.3,.62,.8];
 return i=>{const u=U[i],q=path.getPointAtLength(L*u);
  path.setAttribute('stroke-dashoffset',L*(1-u));
  hand.setAttribute('transform',`translate(${q.x} ${q.y}) rotate(${[-3,3,0][i]}) scale(.88)`)};
}
function sceneClick(S){                             // el índice hace clic en el mouse
 const g=el('g',{transform:'translate(186 236) scale(1)'},S);g.innerHTML=svgMouse()+svgMouseHand();
 const finger=g.querySelector('.dedo'),led=g.querySelector('.led');
 return i=>{led.setAttribute('opacity',i===1?'1':'0');finger.setAttribute('transform',`rotate(${[9,0,9][i]} 16 -82)`)};
}
function sceneBtn(S){                               // la mano oprime el botón (play)
 const BX=190,BY=214,s=.88;
 const bg=el('g',{transform:`translate(${BX} ${BY}) scale(${s})`},S);bg.innerHTML=svgButton();
 const cap=bg.querySelector('.btnCap'),glow=bg.querySelector('.btnGlow');
 const hg=el('g',{},S);hg.innerHTML=svgButtonHand();
 const Y=[-26,18,-26];
 return i=>{const y=Y[i];
  cap.setAttribute('transform',`translate(0 ${Math.max(0,y)})`);
  glow.setAttribute('opacity',i===1?'1':'0');
  hg.setAttribute('transform',`translate(${BX} ${BY+y*s}) scale(${s})`)};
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
 // 8 poses: contacto, bajada, cruce y subida de cada pierna. Ángulos resueltos para que el pie de apoyo no se despegue del piso.
 // [altura, cadera, rodilla y tobillo de adelante, ídem de atrás, hombro y codo de adelante, ídem de atrás]
 const WP=[
  [9,-24,10,-4,-1,42,-17,24,-8,-24,-34],
  [15,-27,32,-6,-22,72,-2,26,-8,-26,-34],
  [3,-8,17,-9,-33,63,-6,4,-16,-4,-22],
  [0,3,15,-11,-26,24,-8,-14,-26,14,-12],
  [9,-1,42,-17,-24,10,-4,-24,-34,24,-8],
  [15,-22,72,-2,-27,32,-6,-26,-34,26,-8],
  [3,-33,63,-6,-8,17,-9,-4,-22,4,-16],
  [0,-26,24,-8,3,15,-11,14,-12,-14,-26]];
 const STAND=[0,0,0,0,0,0,0,0,-8,0,-8],N=steps.length,STRIDE=384; // STRIDE: lo que avanza un ciclo, en unidades del dibujo
 let age=-1,cur=-1,raf=0;
 const pose=([y,hF,kF,tF,hB,kB,tB,sF,eF,sB,eB])=>{const rot=(c,xy,a)=>wk.querySelector(c).setAttribute('transform',`translate(${xy}) rotate(${a})`);if(!wk.querySelector('.legF'))return;
  rot('.legF','0,0',hF);rot('.lFk','0,136',kF);rot('.lFa','0,130',tF);rot('.legB','0,0',hB);rot('.lBk','0,136',kB);rot('.lBa','0,130',tB);
  rot('.armF','-8,-152',sF);rot('.aFe','0,84',eF);rot('.armB','6,-152',sB);rot('.aBe','0,84',eB);
  wk.setAttribute('transform',`translate(0 ${y})`)};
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
  const track=Math.max(0,road.clientWidth-walker.offsetWidth);
  walker.style.transform=`translateX(${(p*track).toFixed(1)}px)`;
  // el paso sigue a lo que avanza, así los pies no patinan; en pantallas angostas, un ciclo cada 600 px de scroll como mucho
  const cycles=Math.max(track/(STRIDE*walker.offsetHeight/697),run/600);
  pose(reduced?STAND:WP[Math.floor(p*cycles*8)%8]);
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
