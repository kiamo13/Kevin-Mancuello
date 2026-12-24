// Packaging en volumen. Las cajas giran con el scroll y también al arrastrarlas o con las flechas; el troquel se dobla hasta quedar armado.
// Sin JS o con movimiento reducido las cajas quedan quietas en tres cuartos y el troquel se ve desplegado.
(()=>{
  const tope=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),suave=v=>v*v*(3-2*v),tramo=(p,a,b)=>suave(tope((p-a)/(b-a)));
  const quieto=matchMedia('(prefers-reduced-motion: reduce)').matches;
  // luz desde el frente, apenas a la izquierda: cada cara se aclara o se apaga según hacia dónde mira
  const luz=giro=>(.6+.42*Math.max(0,Math.cos((giro+14)*Math.PI/180))).toFixed(3);
  const iluminar=(el,g)=>{el.style.setProperty('--lf',luz(g));el.style.setProperty('--ll',luz(g-90));el.style.setProperty('--lr',luz(g+90));el.style.setProperty('--lb',luz(g+180))};
  const cajas=[...document.querySelectorAll('.cj')].map(el=>{
    const [a,b]=el.dataset.gira.split(' ').map(Number),[min,max]=(el.dataset.tope||'-9999 9999').split(' ').map(Number);
    const o={el,a,b,min,max,mano:0,g:quieto?(a+b)/2:a,base:(a+b)/2};
    const girar=d=>{o.mano=tope(o.base+o.mano+d,min,max)-o.base;pedir()};
    let x=null;
    el.addEventListener('pointerdown',e=>{x=e.clientX;el.setPointerCapture(e.pointerId)});
    el.addEventListener('pointermove',e=>{if(x!==null){girar((e.clientX-x)*.5);x=e.clientX}});
    ['pointerup','pointercancel'].forEach(t=>el.addEventListener(t,()=>{x=null}));
    el.addEventListener('keydown',e=>{const d={ArrowLeft:-12,ArrowRight:12}[e.key];if(d){e.preventDefault();girar(d)}});
    return o;
  });
  let pedido=0;
  const pintar=()=>{
    pedido=0;let sigue=false;const vh=innerHeight;
    cajas.forEach(o=>{
      const r=o.el.parentElement.getBoundingClientRect();if(r.top>vh*1.2||r.bottom<-vh*.2)return;
      if(!quieto)o.base=o.a+(o.b-o.a)*tope((vh-r.top)/(vh+r.height));
      const meta=tope(o.base+o.mano,o.min,o.max),falta=meta-o.g;
      o.g=Math.abs(falta)<.05||quieto?meta:o.g+falta*.16;if(o.g!==meta)sigue=true;
      o.el.style.setProperty('--g',o.g.toFixed(2)+'deg');iluminar(o.el,o.g);
    });
    if(sigue)pedir();
  };
  const pedir=()=>{if(!pedido)pedido=requestAnimationFrame(pintar)};
  addEventListener('scroll',pedir,{passive:true});addEventListener('resize',pedir,{passive:true});pintar();

  // Troquel. Medidas en centímetros, tomadas del plano: frente 6,5 × 10 y fondo 3,5; 67,3 píxeles por centímetro
  const paso=document.querySelector('.dz');if(!paso||quieto)return;
  const escena=paso.querySelector('.dz-escena'),plano=escena.querySelector('img'),R=new URL('../assets/muestra/3d/',document.querySelector('script[src*="cajas.js"]').src).href;
  const NAR='#f3912c',W=6.5,H=10,D=3.5,mundo=document.createElement('div'),campo=document.createElement('div');
  campo.className='dz-campo';mundo.className='dz-mundo';mundo.setAttribute('role','img');mundo.setAttribute('aria-label',plano.alt);
  const u=n=>`calc(${n}*var(--u))`;
  const cara=(padre,x,y,w,h,origen,piel,corte)=>{ // x, y: esquina respecto de la cara que la sostiene
    const c=document.createElement('div');c.className='cara';c.style.cssText=`--x:${w};--y:${h};left:${u(x)};top:${u(y)};transform-origin:${origen}`;
    const f=document.createElement(piel[0]==='#'?'i':'img');f.className='fuera';if(piel[0]==='#')f.style.background=piel;else{f.src=R+piel;f.alt=''}
    const d=document.createElement('i');d.className='dentro';if(corte){f.style.clipPath=corte[0];d.style.clipPath=corte[1]||corte[0]}
    if(piel==='auto-solapa.webp')d.style.cssText=`background:url("${R+piel}") 0 0/100% 100%`;
    c.append(f,d);padre.append(c);return c;
  };
  const arriba=['polygon(0 100%,1% 77%,5% 70%,10% 0,90% 0,94% 88%,100% 100%)','polygon(100% 100%,99% 77%,95% 70%,90% 0,10% 0,6% 88%,0 100%)'];
  const abajo=['polygon(0 0,1% 23%,5% 30%,10% 100%,90% 100%,94% 12%,100% 0)','polygon(100% 0,99% 23%,95% 30%,90% 100%,10% 100%,6% 12%,0 0)'];
  const redonda=a=>[`inset(0 round ${a})`];
  const frente=cara(mundo,-W/2,-H/2,W,H,'50% 50%','auto-frente.webp');
  const marca=cara(frente,-D,0,D,H,'100% 50%','auto-marca.webp'),lado=cara(frente,W,0,D,H,'0 50%','auto-lado.webp');
  const dorso=cara(lado,D,0,W,H,'0 50%','auto-dorso.webp'),pega=cara(dorso,W,0,1,H,'0 50%','#fff',['polygon(0 0,100% 5%,100% 95%,0 100%)','polygon(100% 0,0 5%,0 95%,100% 100%)']);
  const tapa=cara(frente,0,-D,W,D,'50% 100%',NAR),lengua=cara(tapa,0,-1,W,1,'50% 100%',NAR,redonda('40% 40% 0 0/90% 90% 0 0'.replace(/40%/g,'9%')));
  const base=cara(dorso,0,H,W,D,'50% 0','auto-base.webp'),lengua2=cara(base,0,D,W,1,'50% 0',NAR,redonda('0 0 9% 9%/0 0 90% 90%'));
  const polvo=[[marca,'#fefefe',-1.7,arriba,'100%'],[lado,NAR,-1.7,arriba,'100%'],[marca,NAR,H,abajo,'0'],[lado,NAR,H,abajo,'0']].map(([p,c,y,k,o])=>[cara(p,.08,y,D-.16,1.7,'50% '+o,c,k),o==='0'?1:-1]);
  const cuelga=cara(dorso,.75,-2,5,2,'50% 100%','auto-solapa.webp'),cuelga2=cara(cuelga,0,-2,5,2,'50% 100%','auto-solapa.webp');
  cuelga2.querySelectorAll('*').forEach(e=>{e.style.transform=e.className==='fuera'?'scaleY(-1)':'rotateX(180deg)'});
  const cotas=plano.cloneNode();cotas.alt='';cotas.className='dz-plano';cotas.loading='eager'; // el plano original, encima y a la misma escala
  cotas.style.cssText=`width:${u(2000/67.3)};height:auto;left:${u(-748/67.3)};top:${u(-723.5/67.3)}`;
  const sombra=document.createElement('i');sombra.className='dz-sombra';sombra.style.cssText=`width:${u(13)};height:${u(13)};left:${u(-6.5)};top:${u(-6.5)}`;
  mundo.prepend(sombra);mundo.append(cotas);escena.prepend(campo);escena.append(mundo);paso.classList.add('is-live');
  const luces=[[frente,0],[marca,-90],[lado,90],[dorso,180],[pega,180]].map(([c,a])=>[c.querySelector('.fuera'),a]);
  let pedido2=0;
  const doblar=()=>{
    pedido2=0;const r=paso.getBoundingClientRect();if(r.top>innerHeight||r.bottom<0)return;
    const p=tope(-r.top/(r.height-innerHeight)),k=tramo(p,.14,.44),t=tramo(p,.36,.52),gira=tramo(p,.12,.4),vuelta=tramo(p,.5,.96),f=v=>`${(v*90).toFixed(2)}deg`;
    marca.style.transform=`rotateY(-${f(k)})`;lado.style.transform=`rotateY(${f(k)})`;dorso.style.transform=`rotateY(${f(k)})`;pega.style.transform=`rotateY(${f(k)})`;
    polvo.forEach(([c,s])=>{c.style.transform=`rotateX(${s<0?'':'-'}${f(tramo(p,.34,.44))})`;c.style.visibility=t===1?'hidden':''});
    tapa.style.transform=`rotateX(${f(t)})`;lengua.style.transform=`rotateX(${f(t*1.08)})`;
    base.style.transform=`rotateX(-${f(t)})`;lengua2.style.transform=`rotateX(-${f(t*1.08)})`;lengua.style.visibility=lengua2.style.visibility=t===1?'hidden':''; // ya quedaron adentro
    cuelga2.style.transform=`rotateX(-${(tramo(p,.3,.44)*179.4).toFixed(2)}deg)`;
    const g=gira*34+vuelta*-362,x=gira*-13,q=tramo(p,.12,.5),vertical=innerHeight>innerWidth;
    const escala=(vertical?.92:1)*(1+q*(vertical?.75:.34));
    mundo.style.transform=`perspective(${u(46)}) translate3d(${u((1-q)*-3.75)},${u((1-q)*.24+q*1)},0) scale(${escala.toFixed(3)}) rotateX(${x.toFixed(2)}deg) rotateY(${g.toFixed(2)}deg) translateZ(${u(D/2*k)})`;
    cotas.style.opacity=1-tramo(p,.05,.13);cotas.style.visibility=p>.13?'hidden':'';
    const noche=tramo(p,.16,.4);campo.style.opacity=noche;
    sombra.style.opacity=tramo(p,.44,.54);sombra.style.transform=`translateZ(${u(-D/2)}) rotateX(90deg) translateZ(${u(-H/2-.02)})`;
    luces.forEach(([el,a])=>{el.style.filter=k<.02?'':`brightness(${1+(luz(g+a*k)-1)*k})`});
  };
  const pedir2=()=>{if(!pedido2)pedido2=requestAnimationFrame(doblar)};
  addEventListener('scroll',pedir2,{passive:true});addEventListener('resize',pedir2,{passive:true});doblar();
})();
