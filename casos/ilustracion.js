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
    let pedido=0,previo=-1,inicio=0;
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
    addEventListener('scroll',pedir,{passive:true});addEventListener('resize',pedir);pedir();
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
  const FX=.47,FY=.35; // el punto del dibujo desde el que se aleja: la mano con la guampa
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
// Portada — al entrar se dibuja el boceto, desde los ojos, y la hoja se inclina. Al bajar se abre en las capas del archivo original y se vuelve a juntar ya terminada.
// Sin JS o con movimiento reducido se ve el dibujo terminado.
(()=>{
  const paso=document.querySelector('.di-paso');
  if(!paso||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  const escena=paso.querySelector('.di-escena'),pila=paso.querySelector('.di-pila'),ruta=pila.dataset.boceto,foto=pila.querySelector('img');
  const pedirImagen=u=>new Promise((si,no)=>{const i=new Image();i.onload=()=>si(i);i.onerror=no;i.src=u});
  const tramo=(p,a,b)=>{const v=Math.min(1,Math.max(0,(p-a)/(b-a)));return v*v*(3-2*v)};
  const armar=([mapa,color2,linea,luces,final])=>{
    const w=mapa.naturalWidth,h=mapa.naturalHeight/2,lienzo=document.createElement('canvas');
    lienzo.width=w;lienzo.height=h*2;let g=lienzo.getContext('2d',{willReadFrequently:true});g.drawImage(mapa,0,0);
    const d=g.getImageData(0,0,w,h*2).data,puntos=[],trazo=[],llega=[];
    for(let i=0,n=w*h;i<n;i++){const c=d[i*4];if(c>10){puntos.push(i);trazo.push(c);llega.push(d[(n+i)*4])}}
    lienzo.height=h;g=lienzo.getContext('2d');lienzo.className='di-capa';
    const pintadas=[color2,linea,luces];
    const cuadro=g.createImageData(w,h),px=new Uint32Array(cuadro.data.buffer),color=new Uint32Array(256),opaco=new Uint8Array(256);
    const hoja=document.createElement('div');hoja.className='di-hoja';
    pintadas.forEach(i=>{i.alt='';i.className='di-capa'});
    pila.setAttribute('role','img');pila.setAttribute('aria-label',foto.alt);
    final.alt='';pila.replaceChildren(hoja,lienzo,...pintadas,final);
    const pista=document.createElement('div');pista.className='di-pista';escena.before(pista);pista.append(escena);paso.classList.add('is-live');
    let pedido=0,previo=-1,inicio=0;
    const trazar=t=>{
      if(t===previo)return;previo=t;
      for(let v=0;v<256;v++){
        const e=t-v,k=Math.min(1,Math.max(0,e/22)); // la punta va en verde y se seca en azul
        opaco[v]=255*Math.min(1,Math.max(0,e/4));
        color[v]=(132+(6-132)*k)|(255+(24-255)*k)<<8|(110*k)<<16;
      }
      for(let i=0;i<puntos.length;i++){const v=llega[i];px[puntos[i]]=color[v]|(trazo[i]*opaco[v]/255)<<24}
      g.putImageData(cuadro,0,0);
    };
    const capas=[lienzo,...pintadas,final];
    const pintar=ahora=>{
      pedido=0;if(!inicio)inicio=ahora;
      const s1=(ahora-inicio)/1000,q=.36*Math.min(1,s1/2.4)+.1*tramo(s1,2.4,3.6); // lo que avanza solo; el resto lo pone el scroll
      if(q<.46)pedir();
      const r=pista.getBoundingClientRect();if(r.bottom<0)return;
      const baja=Math.min(1,Math.max(0,-r.top/(r.height-innerHeight))),p=q+(1-q)*baja;
      trazar(Math.round(Math.min(1,p/.36)*280*2)/2);
      hoja.style.setProperty('--f',tramo(p,.42,.52));lienzo.style.opacity=1-tramo(p,.8,.9);final.style.opacity=tramo(p,.9,.94); // al cerrar, el boceto se apaga
      const inclina=tramo(p,.36,.52)*(1-tramo(p,.76,.94)),abre=tramo(p,.42,.6)*(1-tramo(p,.74,.92)),s=pila.offsetWidth,alto=innerHeight>innerWidth;
      pila.style.transform=`perspective(${s*3.4}px) translateY(${inclina*(.05+(alto?.15:.13)*abre)*s}px) scale(${1-inclina*(alto?.24:.2)}) rotateX(${inclina*58}deg) rotateZ(${inclina*-36}deg)`;
      capas.forEach((c,k)=>{
        const z=Math.min(k,3)+1;c.style.transform=`translateZ(${(z*.6+z*abre*s*.21).toFixed(1)}px)`;
        if(k&&k<4)c.style.opacity=tramo(p,.42+k*.04,.52+k*.04); // de abajo hacia arriba: color, línea y luces
        const marco=k<4?Math.min(1,abre*3):0;c.style.boxShadow=`0 0 0 1px rgba(255,255,255,${.6*marco})`;c.style.backgroundColor=`rgba(255,255,255,${.1*marco})`;
      });
    };
    const pedir=()=>{if(!pedido)pedido=requestAnimationFrame(pintar)};
    addEventListener('scroll',pedir,{passive:true});addEventListener('resize',pedir);pedir();
  };
  const cargar=()=>Promise.all(['boceto','color','linea','luces','final'].map(n=>pedirImagen(ruta.replace('boceto',n)))).then(armar).catch(()=>paso.classList.add('is-quieta'));
  cargar();
})();
// Muro — al pasar el cursor, el dibujo se acerca justo donde se mira.
document.querySelectorAll('.di-muro figure').forEach(f=>f.addEventListener('pointermove',e=>{
  if(e.pointerType!=='mouse')return;const r=f.getBoundingClientRect();
  f.style.setProperty('--ox',((e.clientX-r.left)/r.width*100).toFixed(1)+'%');f.style.setProperty('--oy',((e.clientY-r.top)/r.height*100).toFixed(1)+'%');
}));
