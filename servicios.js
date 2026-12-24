// Qué hago: con el scroll, cada servicio se muestra haciendo lo que dice. En el celular se pasan de costado y cada escena corre sola al llegar. Sin JS o con movimiento reducido queda la lista con enlaces.
(()=>{
  const paso=document.querySelector('.services-paso');
  if(!paso||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  const $=(q,d=paso)=>[...d.querySelectorAll(q)];
  const items=$('.services-list li'),mundos=$('.sm'),muestra=$('.services-muestra')[0];
  const piezas=$('.sm-piezas')[0],calcos=$('.sm-melvi i'),tira=$('.sm-tira')[0],vinetas=$('.sm-vinetas>div'),marco=$('.sm-marco')[0],formatos=$('.sm-marco img');
  const N=24,COLS=6,FILAS=4;
  const cuadro=(el,k)=>{el.style.backgroundPosition=`${k%COLS*100/(COLS-1)}% ${Math.floor(k/COLS)*100/(FILAS-1)}%`};
  for(let k=0;k<N;k++)cuadro(tira.appendChild(document.createElement('i')),k);
  // Página de historieta: cada viñeta es un polígono (en % de la muestra) y el lado desde el que se abre
  const PAGINA=[
    [[0,0],[39,0],[33,45],[0,49]],
    [[41,0],[100,0],[100,38],[35.5,44.6]],
    [[0,51],[47,46.2],[42,74],[0,72]],
    [[49,46],[100,40.4],[100,70],[44,74.3]],
    [[0,74],[30,75.4],[34,100],[0,100]],
    [[32,75.6],[100,72.3],[100,100],[36,100]]
  ];
  // Las piezas reales de la campaña: horizontal, story y pantalla de vía pública
  const FORMATOS=[1500/844,.7,478/596];
  const marcos=FORMATOS.map(()=>muestra.querySelector('.sm-formatos').insertBefore(document.createElement('b'),marco));
  vinetas.forEach((v,i)=>{
    const x=PAGINA[i].map(p=>p[0]),y=PAGINA[i].map(p=>p[1]),im=v.firstElementChild;
    const x0=Math.min(...x),y0=Math.min(...y);
    im.style.cssText=`left:${x0}%;top:${y0}%;width:${Math.max(...x)-x0}%;height:${Math.max(...y)-y0}%`;
  });
  paso.classList.add('is-live');
  const tope=v=>Math.min(1,Math.max(0,v)),suave=v=>v*v*(3-2*v),mezcla=(a,b,k)=>a+(b-a)*k;
  let pedido=0,activo=-1;
  // celular: la lista es la que se desliza; tiempo guarda cuánto corrió cada escena
  const lista=$('.services-list')[0],movil=matchMedia('(max-width:680px) and (orientation:portrait)'),tiempo=[0,0,0,0],DURA=[2200,3200,2600,4200];let ult=0;
  const caja=r=>{const w=muestra.offsetWidth*.82,h=muestra.offsetHeight*.84;return r>w/h?[w,w/r]:[h*r,h]};
  const pintar=ahora=>{
    pedido=0;
    const r=paso.getBoundingClientRect();
    if(r.top>innerHeight||r.bottom<0)return;
    const m=movil.matches,p=m?Math.min(3,Math.max(0,lista.scrollLeft/(items[1].offsetLeft-items[0].offsetLeft))):tope(-r.top/(r.height-innerHeight))*3.999,n=Math.floor(p+.004),q=Math.max(0,p-n);
    // el mundo siguiente sube sobre el anterior en el último tramo de cada paso
    const sube=n<3?(m?q:suave(tope((q-.86)/.14))):0;
    const visto=n+(sube>.5?1:0);
    if(visto!==activo){activo=visto;items.forEach((li,i)=>li.classList.toggle('is-on',i===visto))}
    mundos.forEach((mundo,i)=>{
      const k=i<=n?1:i===n+1?sube:0,tapa=((1-k)*100).toFixed(2)+'%';
      mundo.style.visibility=k?'visible':'hidden';
      mundo.style.clipPath=k<1?(m?`inset(0 0 0 ${tapa})`:`inset(${tapa} 0 0)`):'none';
    });
    if(m){
      const dt=ult?Math.min(50,ahora-ult):0,corre=r.top<innerHeight*.55&&tiempo[visto]<1;
      tiempo.forEach((_,i)=>{if(Math.abs(p-i)>=.99)tiempo[i]=0});   // al salir del todo, la escena vuelve a empezar
      if(corre){tiempo[visto]=Math.min(1,tiempo[visto]+dt/DURA[visto]);ult=ahora;pedir()}else ult=0;
    }
    const avance=i=>m?tiempo[i]:i<n?1:i>n?0:q;
    // 1. del logotipo solo a sus aplicaciones
    let k=suave(tope((avance(0)-.12)/.5));
    piezas.style.transform=`scale(${mezcla(2.08,1,k).toFixed(4)})`;
    // 2. el scroll es la línea de tiempo
    k=Math.round(tope(avance(1)/.78)*(N-1));
    calcos.forEach((c,i)=>cuadro(c,Math.max(0,k-(calcos.length-1-i)*3)));
    tira.style.setProperty('--k',k);
    [...tira.children].forEach((c,i)=>c.classList.toggle('is-on',i===k));
    // 3. las viñetas se abren en orden de lectura
    vinetas.forEach((v,i)=>{
      const a=suave(tope((avance(2)*1.35-i*.13+.05)/.26)),P=PAGINA[i],izq=i%2===0;
      const pts=[mezcla(izq?P[0][0]:P[1][0],P[0][0],a),P[0][1],mezcla(izq?P[0][0]:P[1][0],P[1][0],a),P[1][1],mezcla(izq?P[3][0]:P[2][0],P[2][0],a),P[2][1],mezcla(izq?P[3][0]:P[2][0],P[3][0],a),P[3][1]];
      v.style.clipPath=`polygon(${[0,2,4,6].map(j=>pts[j].toFixed(2)+'% '+pts[j+1].toFixed(2)+'%').join(',')})`;
      v.firstElementChild.style.transform=`scale(${mezcla(1.3,1.02,a).toFixed(4)})`;
    });
    // 4. la misma campaña cambia de formato
    const f=tope((avance(3)-.1)/.8)*2,j=Math.min(1,Math.floor(f)),c=suave(tope((f-j-.2)/.6)),A=caja(FORMATOS[j]),B=caja(FORMATOS[j+1]);
    marco.style.width=mezcla(A[0],B[0],c).toFixed(1)+'px';marco.style.height=mezcla(A[1],B[1],c).toFixed(1)+'px';
    formatos.forEach((im,i)=>{im.style.opacity=i<=j?1:i===j+1?tope((c-.3)/.4):0});
    marcos.forEach((b,i)=>{const t=caja(FORMATOS[i]);b.style.width=t[0].toFixed(1)+'px';b.style.height=t[1].toFixed(1)+'px'});
  };
  const pedir=()=>{if(!pedido)pedido=requestAnimationFrame(pintar)};
  addEventListener('scroll',pedir,{passive:true});addEventListener('resize',pedir);lista.addEventListener('scroll',pedir,{passive:true});
  // con teclado, el foco lleva la escena al servicio enfocado
  items.forEach((li,i)=>li.querySelector('a').addEventListener('focus',e=>{
    if(movil.matches||!e.target.matches(':focus-visible')||i===activo)return;
    const r=paso.getBoundingClientRect();scrollTo({top:scrollY+r.top+(r.height-innerHeight)*(i+.6)/4,behavior:'instant'});
  }));
  pedir();
})();
