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
