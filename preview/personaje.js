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
 return `${limb('M124,-22 C100,2 74,2 58,-12',C.skinD,30)}
 <g transform="rotate(32)">
  <path d="M0,0 L-14,-36 H14 Z" fill="${C.paper}"/><path d="M0,0 L-5.5,-14 H5.5 Z" fill="${C.plum}"/>
  <path d="M-14,-36 H14 V-196 H-14 Z" fill="${C.lime}"/><path d="M-14,-196 H14 V-212 H-14 Z" fill="${C.paper}"/>
  <path d="M-14,-212 H14 V-222 A14,14 0 0 0 -14,-222 Z" fill="${C.coral}"/></g>
 ${wrist(142,-40,24)}
 <path d="M52,-66 L96,-92 L110,-34 L60,-32 Z" fill="${C.skinD}"/>
 <path d="M84,-62 C84,-100 128,-112 156,-84 C184,-56 172,-8 134,-4 C104,-2 84,-24 84,-62 Z" fill="${C.skin}"/>
 ${limb('M126,-82 C96,-108 74,-104 60,-84 L42,-54',C.skin,30)}
 ${limb('M112,-34 C92,-20 74,-20 56,-34',C.skin,30)}`;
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
 return `${wrist(82,-78,-10)}
 <path d="M2,-66 C2,-100 40,-116 76,-110 C106,-104 112,-64 86,-52 C58,-42 2,-34 2,-66 Z" fill="${C.skin}"/>
 <g class="dedo">${limb('M34,-88 C4,-102 -44,-98 -82,-50',C.skin,30)}</g>
 ${limb('M46,-58 C28,-46 12,-38 -4,-34',C.skin,30)}
 ${limb('M20,-60 C32,-66 40,-74 42,-84',C.skinD,5)}`;
}

/* ---------- BOTÓN + MANO QUE LO OPRIME (centro de la tapa del botón en 0,0) ---------- */
function svgButton(){
 return `<g class="btnCap"><path d="M-70,40 V22 A22,22 0 0 1 -48,0 H48 A22,22 0 0 1 70,22 V40 Z" fill="${C.coral}"/>
  <path class="btnGlow" d="M-70,40 V22 A22,22 0 0 1 -48,0 H48 A22,22 0 0 1 70,22 V40 Z" fill="${C.lime}" opacity="0"/></g>
 <rect x="-108" y="34" width="216" height="32" rx="16" fill="${C.plum}"/>`;
}
function svgButtonHand(){                           // yema del índice en 0,0
 return `${wrist(44,-150,-62)}
 ${limb('M0,-15 V-96',C.skin,30)}
 <path d="M-15,-100 C-17,-146 14,-168 46,-164 C80,-160 94,-134 88,-104 C84,-80 60,-74 40,-76 C16,-78 -12,-80 -15,-100 Z" fill="${C.skin}"/>
 ${limb('M31,-104 V-84',C.skin,28)}${limb('M57,-106 V-88',C.skin,26)}
 ${limb('M16,-100 V-78 M44,-102 V-80',C.skinD,5)}
 ${limb('M70,-122 C50,-112 38,-114 26,-124',C.skinD,5)}`;
}

/* ---------- KEVIN CAMINANDO (cadera en 0,0, mira a la derecha) ----------
   Flat: formas redondas, un color por pieza y brazos y piernas de grosor parejo.
   age: 0 estudiante, sin barba y con mochila · 1 hoy · 2 más adelante, con canas y anteojos. Suela en y=258. */
function svgWalker(age=1){
 const W=Object.assign({},C);
 if(age===2)W.hair='#CFC9DD';
 const top=[W.paper,W.paper,W.coral][age],sleeve=[W.paperD,W.violetD,W.coralD][age],sleeveB=[W.paperD,'#3C1F9C','#B93615'][age];
 const leg=(id,c,shoe)=>`<g class="${id}">${limb('M0,0 V120',c,54)}
   <g class="${id}k" transform="translate(0,120)">
    <path d="M-23,114 C-23,96 14,96 20,106 C28,118 54,118 54,138 H-23 Z" fill="${shoe}"/>
    <path d="M-27,132 H55 a5,5 0 0 1 0,10 H-27 a5,5 0 0 1 0,-10 Z" transform="translate(0,-4)" fill="${W.paper}"/>
    <path d="M-27,0 A27,27 0 0 1 27,0 L23,108 H-24 Z" fill="${c}"/>
   </g></g>`;
 const arm=(id,skin,cloth)=>`<g class="${id}">${limb('M0,0 V82',age===2?cloth:skin,age===2?40:32)}
   <g class="${id}e" transform="translate(0,82)"><circle cx="2" cy="78" r="18" fill="${skin}"/>${age===2?`<path d="M-20,0 A20,20 0 0 1 20,0 L17,66 H-16 Z" fill="${cloth}"/>`:limb('M0,0 V70',skin,32)}</g>
   ${age===2?'':`<path d="M-23,0 A23,23 0 0 1 23,0 L25,52 H-25 Z" fill="${cloth}"/>`}</g>`;
 const BODY='M-28,-214 C-58,-206 -64,-160 -62,-110 C-61,-60 -58,-30 -56,8 C-30,18 36,18 58,8 C68,-28 72,-68 65,-108 C58,-150 54,-204 26,-214 C10,-219 -14,-219 -28,-214 Z';
 const torso=`<g class="torso">
  ${age===0?`<rect x="-112" y="-200" width="76" height="152" rx="34" fill="${W.violet}"/><path d="M-112,-112 H-40 V-48 H-78 A34,34 0 0 1 -112,-82 Z" fill="${W.violetD}"/>`:''}
  <clipPath id="wk-torso"><path d="${BODY}"/></clipPath>
  <path d="${BODY}" fill="${top}"/>
  ${age===1?`<path clip-path="url(#wk-torso)" d="M-80,-168 H90 M-80,-112 H90 M-80,-56 H90 M-80,2 H90" stroke="${W.violet}" stroke-width="28"/>`:''}
  ${age===0?`<path d="M-14,-218 C42,-196 40,-112 -62,-96" stroke="${W.violetD}" stroke-width="14" fill="none"/>`:''}
 </g>`;
 const head=`<g class="head" transform="translate(2,13)">
  ${limb('M-4,-262 V-222',W.skinD,54)}
  <path d="M-42,-322 C-42,-372 58,-374 61,-324 L62,-308 C75,-303 75,-286 63,-285 C68,-256 50,-232 20,-232 C-16,-232 -42,-262 -42,-322 Z" fill="${W.skin}"/>
  ${age===0?limb('M32,-263 C38,-255 48,-255 53,-262',W.ink,5):`
  <path d="M-24,-312 L-6,-312 C-6,-286 4,-272 20,-272 C32,-272 38,-283 52,-281 C62,-280 67,-274 67,-264 C67,-238 48,-220 22,-220 C-10,-220 -28,-250 -24,-312 Z" fill="${W.hair}"/>
  ${limb('M42,-258 C48,-252 55,-252 60,-257',age===2?W.ink:W.skin,5)}`}
  <circle cx="40" cy="-304" r="5.5" fill="${W.ink}"/>
  ${limb('M27,-324 C34,-331 44,-331 51,-326',age===2?'#A79FC0':W.hair,7)}
  <path d="M-6,-300 L-6,-322 C8,-324 20,-334 24,-348 C40,-338 60,-338 72,-347 C87,-358 82,-380 64,-383 C56,-403 30,-409 10,-400 C-34,-410 -65,-380 -64,-340 C-64,-312 -58,-286 -40,-266 L-28,-274 Z" fill="${W.hair}"/>
  <path d="M-36,-362 C-20,-380 -4,-364 14,-374 S42,-382 54,-370" stroke="#fff" stroke-width="4.5" fill="none" stroke-linecap="round"/>
  <circle cx="-16" cy="-296" r="15" fill="${W.skin}"/>${limb('M-19,-302 C-11,-304 -9,-294 -15,-290',W.skinD,4.5)}
  ${age===2?`<circle cx="42" cy="-304" r="15" fill="none" stroke="${W.violet}" stroke-width="5"/><path d="M27,-305 L-8,-302" stroke="${W.violet}" stroke-width="5"/>`:''}
 </g>`;
 return `
 <g class="armB" transform="translate(8,-178)">${arm('aB',W.skinD,sleeveB)}</g>
 <g class="legB">${leg('lB',W.jeansD,W.coralD)}</g>
 <g class="legF">${leg('lF',W.jeans,W.coral)}</g>
 ${torso}${head}
 <g class="armF" transform="translate(-6,-178)">${arm('aF',W.skin,sleeve)}</g>`;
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
  hand.setAttribute('transform',`translate(${q.x} ${q.y}) rotate(${[-3,3,0][i]}) scale(.86)`)};
}
function sceneClick(S){                             // el índice hace clic en el mouse
 const g=el('g',{transform:'translate(196 236) scale(1.02)'},S);g.innerHTML=svgMouse()+svgMouseHand();
 const finger=g.querySelector('.dedo'),led=g.querySelector('.led');
 return i=>{led.setAttribute('opacity',i===1?'1':'0');finger.setAttribute('transform',`rotate(${[13,0,13][i]} 34 -88)`)};
}
function sceneBtn(S){                               // la mano oprime el botón (play)
 const BX=190,BY=206,s=.94;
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
  rot('.armF','-6,-178',P.aF);rot('.armB','8,-178',P.aB);rot('.aFe','0,82',P.eF);rot('.aBe','0,82',P.eB);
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
