// Ilustración — la máscara del Luisón se dibuja desde los ojos con el scroll. Sin JS o con movimiento reducido se ve la página terminada.
(()=>{
  const paso=document.querySelector('.lu-paso');
  if(!paso||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  const caja=paso.querySelector('.lu-mascara'),lienzo=document.createElement('canvas'),mapa=new Image();
  // El mapa trae dos imágenes apiladas: arriba, el trazo; abajo, en qué momento le llega la tinta a cada punto
  mapa.onload=()=>{
    const w=mapa.naturalWidth,h=mapa.naturalHeight/2;
    lienzo.width=w;lienzo.height=mapa.naturalHeight;
    let g=lienzo.getContext('2d',{willReadFrequently:true});g.drawImage(mapa,0,0);
    const d=g.getImageData(0,0,w,h*2).data,puntos=[],trazo=[],llega=[];
    for(let i=0,n=w*h;i<n;i++){const c=d[i*4];if(c>10){puntos.push(i);trazo.push(c);llega.push(d[(n+i)*4])}}
    const P=Uint32Array.from(puntos),T=Uint8Array.from(trazo),L=Uint8Array.from(llega);
    lienzo.height=h;g=lienzo.getContext('2d');
    const cuadro=g.createImageData(w,h),px=new Uint32Array(cuadro.data.buffer),color=new Uint32Array(256),opaco=new Uint8Array(256);
    const pagina=caja.querySelector('img');
    lienzo.setAttribute('role','img');lienzo.setAttribute('aria-label',pagina.alt);pagina.replaceWith(lienzo);
    paso.classList.add('is-live');
    let pedido=0,previo=-1;
    const pintar=()=>{
      pedido=0;
      const r=paso.getBoundingClientRect();
      if(r.top>innerHeight||r.bottom<0)return;
      // los ojos ya están abiertos cuando la escena entra en pantalla
      const entra=Math.min(1,Math.max(0,1-r.top/innerHeight)),p=Math.min(1,Math.max(0,-r.top/(r.height-innerHeight)/.86));
      const t=Math.round((entra*16+p*276)*4)/4;
      if(t===previo)return;previo=t;
      for(let v=0;v<256;v++){
        const e=t-v,k=Math.min(1,Math.max(0,e/26)); // la punta de la tinta va en verde y se seca en hueso
        opaco[v]=255*Math.min(1,Math.max(0,e/5));
        color[v]=(132+(236-132)*k)|(255+(233-255)*k)<<8|(226*k)<<16;
      }
      for(let i=0;i<P.length;i++){const v=L[i];px[P[i]]=color[v]|(T[i]*opaco[v]/255)<<24}
      g.putImageData(cuadro,0,0);
    };
    const pedir=()=>{if(!pedido)pedido=requestAnimationFrame(pintar)};
    addEventListener('scroll',pedir,{passive:true});addEventListener('resize',pedir);pintar();
  };
  // el mapa se baja recién cuando la escena está cerca
  const cargar=()=>{mapa.src=caja.dataset.mapa};
  if(!('IntersectionObserver' in window))return cargar();
  const io=new IntersectionObserver(e=>{if(e.some(x=>x.isIntersecting)){io.disconnect();cargar()}},{rootMargin:'250% 0px'});io.observe(paso);
})();
// Hecho a mano — la hoja arranca ampliada sobre el trazo y se aleja con el scroll. Sin JS o con movimiento reducido se ve entera desde el principio.
(()=>{
  const paso=document.querySelector('.ma-paso');
  if(!paso||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  const escena=paso.querySelector('.ma-escena'),hoja=paso.querySelector('.ma-hoja'),pista=document.createElement('div');
  pista.className='ma-pista';escena.before(pista);pista.append(escena);paso.classList.add('is-live');
  const FX=.7,FY=.36; // el punto del dibujo desde el que se aleja: la melena, al lado del ojo
  let g,pedido=0;
  const medir=()=>{
    hoja.style.transform='none';
    const e=escena.getBoundingClientRect(),b=hoja.getBoundingClientRect(),W=e.width,H=e.height,w=b.width,h=b.height;
    // la ampliación alcanza para que la hoja cubra toda la pantalla
    g={x:b.left-e.left,y:b.top-e.top,W,H,w,h,S:Math.max(3.4,W/2/(w*Math.min(FX,1-FX))*1.03,H/2/(h*Math.min(FY,1-FY))*1.03)};
    pintar();
  };
  const pintar=()=>{
    pedido=0;
    const r=pista.getBoundingClientRect();if(r.top>innerHeight||r.bottom<0)return;
    const p=Math.min(1,Math.max(0,(-r.top/(r.height-innerHeight)-.06)/.76)),q=p*p*(3-2*p),s=g.S**(1-q),k=(s-1)/(g.S-1);
    // el foco va del centro de la pantalla a su lugar en la hoja
    const cx=g.x+FX*g.w+(g.W/2-g.x-FX*g.w)*k,cy=g.y+FY*g.h+(g.H/2-g.y-FY*g.h)*k;
    hoja.style.transform=`translate(${(cx-g.x-FX*g.w*s).toFixed(2)}px,${(cy-g.y-FY*g.h*s).toFixed(2)}px) scale(${s.toFixed(4)})`;
  };
  const pedir=()=>{if(!pedido)pedido=requestAnimationFrame(pintar)};
  addEventListener('scroll',pedir,{passive:true});addEventListener('resize',medir);medir();
  document.fonts?.ready.then(medir);
})();
// Lupa — sigue al cursor; en pantallas táctiles aparece donde se toca y se va al tocar de nuevo o afuera.
(()=>{
  document.querySelectorAll('.ma-lupa').forEach(b=>{
    const im=b.querySelector('img'),l=document.createElement('span');l.className='ma-lente';l.setAttribute('aria-hidden','true');b.append(l);
    const ver=(x,y)=>{
      const w=im.offsetWidth,h=im.offsetHeight,z=Math.max(2.2,Math.min(4,im.naturalWidth/w)),d=l.offsetWidth/2;
      if(!l.style.backgroundImage)l.style.backgroundImage=`url("${im.currentSrc||im.src}")`;
      l.style.backgroundSize=`${w*z}px ${h*z}px`;l.style.backgroundPosition=`${d-x*z}px ${d-y*z}px`;
      l.style.transform=`translate(${x}px,${y}px)`;l.classList.add('is-on');
    };
    const no=()=>l.classList.remove('is-on'),en=e=>{const r=im.getBoundingClientRect();return[e.clientX-r.left,e.clientY-r.top]};
    let tactil=false;
    b.addEventListener('pointerdown',e=>{tactil=e.pointerType!=='mouse'});
    b.addEventListener('pointermove',e=>{if(e.pointerType==='mouse')ver(...en(e))});
    b.addEventListener('pointerleave',e=>{if(e.pointerType==='mouse')no()});
    b.addEventListener('click',e=>{
      if(!e.detail)l.classList.contains('is-on')?no():ver(im.offsetWidth/2,im.offsetHeight*.4); // con teclado
      else tactil&&l.classList.contains('is-on')?no():ver(...en(e));
    });
    b.addEventListener('blur',no);
    document.addEventListener('pointerdown',e=>{if(!b.contains(e.target))no()});
  });
})();
