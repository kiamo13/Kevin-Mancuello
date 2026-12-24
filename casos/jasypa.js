// Jasypa — la cámara recorre una doble página con el scroll. Sin JS o con movimiento reducido se ve la página entera.
(()=>{
  const paso=document.querySelector('.js-paso');
  if(!paso||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  const escena=paso.querySelector('.js-escena'),lamina=paso.querySelector('.js-lamina'),leer=paso.querySelector('.js-leer');
  paso.classList.add('is-live');
  // Encuadres sobre la lámina de 1600 × 1000: x, y, ancho, alto
  const TOMAS=[[0,205,332,480],[332,100,378,340],[520,610,410,250],[1150,550,440,430]];
  const TOPE=2; // las páginas miden 800 px de ancho: más cerca, el trazo se ablanda
  const barra=document.querySelector('.cs-top');
  let pedido=0;
  const pintar=()=>{
    pedido=0;
    const r=paso.getBoundingClientRect(),w=escena.offsetWidth,h=escena.offsetHeight;
    if(r.top>innerHeight||r.bottom<0)return;
    const arriba=barra.offsetHeight,alto=h-arriba,angosto=w<h;
    const camara=([x,y,a,b],aire=0)=>{
      const util=alto-aire,s=Math.min(w/a,util/b,Math.max(TOPE,w/1600,util/1000));
      const lim=(centro,medio,total)=>total*s<=medio*2?total/2:Math.min(total-medio/s,Math.max(medio/s,centro));
      return{s,x:w/2-lim(x+a/2,w/2,1600)*s,y:arriba+util/2-(aire?y+b/2:lim(y+b/2,util/2,1000))*s};
    };
    const tomas=TOMAS.map(t=>camara(t));
    tomas.push(camara(angosto?[800,0,800,1000]:[0,0,1600,1000],88));
    const p=Math.min(1,Math.max(0,-r.top/(r.height-h)/.9))*(tomas.length-1),i=Math.min(tomas.length-2,Math.floor(p));
    let k=Math.min(1,Math.max(0,(p-i-.25)/.75));k=k*k*(3-2*k);
    const A=tomas[i],B=tomas[i+1],s=A.s*Math.pow(B.s/A.s,k),m=(a,b)=>a+(b-a)*k;
    // interpola el punto que queda en el centro, así el zoom no se desvía
    const cx=m((w/2-A.x)/A.s,(w/2-B.x)/B.s),cy=m((h/2-A.y)/A.s,(h/2-B.y)/B.s);
    lamina.style.transform=`translate(${(w/2-cx*s).toFixed(1)}px,${(h/2-cy*s).toFixed(1)}px) scale(${s.toFixed(4)})`;
    leer.classList.toggle('is-on',p>tomas.length-1.12);
  };
  const pedir=()=>{if(!pedido)pedido=requestAnimationFrame(pintar)};
  addEventListener('scroll',pedir,{passive:true});addEventListener('resize',pedir);pintar();
})();
