// Ilustración: el cursor es un pincel. Garabatea sobre el título y la tarjeta sin boceto; en las otras dos siguen los rayos X.
// La franja ocupa todo el ancho, desde 60 px arriba del título hasta el final de la sección: el trazo se levanta, no se corta.
// Los trazos van por debajo de los textos, no reciben clics y se borran solos desde el principio del trazo.
(()=>{
  const cabeza=document.querySelector('.discipline-illustration'),estante=document.getElementById('illustration-projects');
  if(!cabeza||!estante||matchMedia('(prefers-reduced-motion: reduce)').matches||document.documentElement.classList.contains('is-lite'))return;
  const seccion=cabeza.parentElement,titulo=cabeza.querySelector('h3'),lienzo=document.createElement('canvas'),x=lienzo.getContext('2d');
  lienzo.className='pincel-lienzo';lienzo.setAttribute('aria-hidden','true');
  const icono=document.createElement('div');icono.className='pincel-icono';icono.setAttribute('aria-hidden','true');
  // punta en 0,0; mismos planos rectos y colores que el lápiz del menú
  icono.innerHTML='<svg viewBox="-4 -120 84 124" width="84" height="124"><g transform="rotate(32)"><path d="M0 0L-9-17-8-31H8L9-17Z" class="cerda"/><path d="M-8-31H8V-47H-8Z" fill="#F4F2ED"/><path d="M-8-38H8V-42H-8Z" fill="#CFC6EA"/><path d="M-8-47H8L5-118H-3Z" fill="#231F46"/></g></svg>';
  seccion.append(lienzo,icono);cabeza.classList.add('con-pincel');estante.classList.add('con-pincel');
  const COLORES=['#6E3FFF','#FF5533','#84FF00'],CERDAS=11,VIDA=1700,BORRA=650,FILO=[Math.cos(-.62),Math.sin(-.62)];
  // cada cerda tiene su lugar, su grosor y el punto donde se queda sin pintura
  const cerdas=Array.from({length:CERDAS},(_,i)=>{const r=n=>{const v=Math.sin(i*n+4.7)*43758.5;return v-Math.floor(v)};return{o:(i/(CERDAS-1)-.5)*1.9+(r(12.9)-.5)*.12,g:.75+r(7.3)*.6,seco:r(3.1),fase:r(5.7)*9}});
  const FRANJA=60;   // igual que en script.js
  let W=0,H=0,dpr=1,arriba=0,trazos=[],actual=null,raf=0,color=0,mano=null,meta=null,sucio=null,fin=0;
  function medir(){
    const s=seccion.getBoundingClientRect(),a=Math.max(0,cabeza.getBoundingClientRect().top-s.top-FRANJA-90),b=s.height;
    const w=Math.round(s.width),h=Math.round(b-a);
    if(w===W&&h===H&&a===arriba)return;
    W=w;H=h;arriba=a;dpr=Math.min(devicePixelRatio||1,1.5,Math.sqrt(4e6/(W*H)));
    lienzo.width=W*dpr;lienzo.height=H*dpr;lienzo.style.cssText=`top:${a}px;width:${W}px;height:${H}px`;sucio=null;
  }
  const base=()=>Math.max(20,Math.min(44,innerWidth*.028));
  function punto(px,py,t){
    if(!actual){actual={c:COLORES[color++%3],p:[],l:0};trazos.push(actual);}
    const p=actual.p,u=p[p.length-1];
    if(!u){p.push({x:px,y:py,w:base()*.35,t,l:0});return;}
    const d=Math.hypot(px-u.x,py-u.y);if(d<2.5)return;
    const v=d/Math.max(8,t-u.t),w=base()*Math.max(.42,1.15-v*.22);      // rápido: más fino y más seco
    actual.l+=d;p.push({x:px,y:py,w:u.w+(w-u.w)*.3,t,l:actual.l,v});
  }
  const soltar=()=>{actual=null;mano=null;meta=null;};
  function dibujar(ahora){
    raf=0;
    if(meta&&mano){mano.x+=(meta.x-mano.x)*.42;mano.y+=(meta.y-mano.y)*.42;punto(mano.x,mano.y,ahora);if(ahora-fin>380)soltar();}
    x.setTransform(dpr,0,0,dpr,0,0);
    if(sucio)x.clearRect(sucio[0],sucio[1],sucio[2]-sucio[0],sucio[3]-sucio[1]);
    sucio=null;x.lineCap='round';x.lineJoin='round';
    trazos=trazos.filter(s=>{
      while(s.p.length&&ahora-s.p[0].t>VIDA+BORRA)s.p.shift();
      return s.p.length>1||s===actual;
    });
    for(const s of trazos){
      const p=s.p,n=p.length;if(n<2)continue;
      s.w=p.map(q=>{const e=(ahora-q.t-VIDA)/BORRA;return q.w*(e>0?1-e*e:1)});
      x.strokeStyle=s.c;
      for(const c of cerdas){
        x.lineWidth=Math.max(.6,base()*.2*c.g);x.beginPath();let baja=false;
        for(let i=0;i<n;i++){
          const q=p[i],w=s.w[i],seco=Math.sin(q.l*.021+c.fase)*.5+.5;
          if(w<1.2||(c.seco>.42&&seco*c.seco>.86-(q.v||0)*.17)||(q.l<c.seco*16&&p[0].l===0)){baja=false;continue;}
          const X=q.x+FILO[0]*c.o*w*.62,Y=q.y+FILO[1]*c.o*w*.62;
          if(!baja){x.moveTo(X,Y);baja=true;}
          else{const o=p[i-1],k=s.w[i-1],A=o.x+FILO[0]*c.o*k*.62,B=o.y+FILO[1]*c.o*k*.62;x.quadraticCurveTo(A,B,(A+X)/2,(B+Y)/2);}
        }
        x.stroke();
      }
      for(const q of p){const m=base()*1.6;sucio=sucio?[Math.min(sucio[0],q.x-m),Math.min(sucio[1],q.y-m),Math.max(sucio[2],q.x+m),Math.max(sucio[3],q.y+m)]:[q.x-m,q.y-m,q.x+m,q.y+m];}
    }
    if(solo)solo(ahora);
    if(trazos.length||meta||solo)raf=requestAnimationFrame(dibujar);
  }
  const andar=()=>{if(!raf)raf=requestAnimationFrame(dibujar)};
  function mover(cx,cy){
    const s=seccion.getBoundingClientRect(),X=cx-s.left,Y=cy-s.top-arriba;
    meta={x:X,y:Y};fin=performance.now();if(!mano){mano={x:X,y:Y};actual=null;}
    andar();
  }
  // al llegar a la sección, el pincel garabatea una vez por debajo del título: es la pista, y en el celular es el efecto
  let solo=null;
  function garabato(){
    medir();const s=seccion.getBoundingClientRect(),r=titulo.getBoundingClientRect(),rg=document.createRange();rg.selectNodeContents(titulo);
    const a=rg.getBoundingClientRect(),x0=a.left-s.left,an=a.width,y0=r.top-s.top-arriba+r.height*.5,al=r.height*.36;
    let t0=0,ult=0;actual=null;
    solo=t=>{
      if(!t0){t0=t;ult=0;}
      const k=Math.min(1,(t-t0)/1150);
      for(let q=ult;q<=k;q+=.006){const e=q*q*(3-2*q),f=e*Math.PI*2*6.5;punto(x0+an*(e*.94+.03)+Math.sin(f*.5)*an*.012,y0+Math.sin(f)*al*(.75+.25*Math.sin(q*9)),t0+q*1150);ult=q+.006;}
      if(k===1){solo=null;actual=null;}
    };
    andar();
  }
  const dentro=y=>y>cabeza.getBoundingClientRect().top-FRANJA;
  const salir=()=>{icono.classList.remove('is-on');seccion.classList.remove('pincel-en-mano');soltar();};
  seccion.addEventListener('pointermove',e=>{
    if(e.pointerType==='touch')return;
    if(!dentro(e.clientY)||e.target.closest('.motion-reel')){if(mano||icono.classList.contains('is-on'))salir();return;}
    medir();const en=e.target.closest('a,button,[data-boceto]');
    seccion.classList.add('pincel-en-mano');icono.classList.toggle('is-on',!en);
    const s=seccion.getBoundingClientRect(),dx=meta?e.clientX-s.left-meta.x:0;
    icono.style.transform=`translate(${(e.clientX-s.left).toFixed(1)}px,${(e.clientY-s.top).toFixed(1)}px) rotate(${Math.max(-16,Math.min(16,dx*.7)).toFixed(1)}deg)`;
    icono.style.setProperty('--c',actual?actual.c:COLORES[color%3]);
    if(solo){solo=null;actual=null;}
    mover(e.clientX,e.clientY);
  },{passive:true});
  seccion.addEventListener('pointerleave',salir);
  seccion.addEventListener('touchmove',e=>{const t=e.touches[0];if(!solo&&dentro(t.clientY)){medir();mover(t.clientX,t.clientY);}},{passive:true});
  seccion.addEventListener('touchend',soltar,{passive:true});
  let visto=false;
  new IntersectionObserver(([e])=>{if(e.isIntersecting&&!visto){visto=true;setTimeout(garabato,250);}else if(!e.isIntersecting)visto=false;},{threshold:.9}).observe(titulo);
  addEventListener('scroll',()=>{icono.classList.remove('is-on')},{passive:true});
})();
