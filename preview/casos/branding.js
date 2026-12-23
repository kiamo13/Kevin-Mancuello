// Identidades — la misma tinta pasa de una marca a la siguiente con el scroll y al final forma las seis. Sin JS o con movimiento reducido queda la grilla.
(()=>{
  const paso=document.querySelector('.tn-paso');
  if(!paso||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  const escena=paso.querySelector('.tn-escena'),grilla=paso.querySelector('.lf-grid'),fichas=[...grilla.querySelectorAll('.lf')];
  const rubros=fichas.map(f=>f.querySelector('figcaption span').textContent),TOTAL=4800,TINTA='#161617';
  const tope=v=>Math.min(1,Math.max(0,v)),suave=v=>v*v*(3-2*v);
  // Orden en Z: los puntos vecinos de una marca siguen siendo vecinos en la próxima, y la tinta viaja en manchas
  const zeta=(x,y)=>{let z=0;for(let b=0;b<9;b++)z+=((x>>b&1)+2*(y>>b&1))*4**b;return z};
  const leer=im=>{
    const w=360,h=Math.round(w*im.naturalHeight/im.naturalWidth),c=document.createElement('canvas');c.width=w;c.height=h;
    const g=c.getContext('2d',{willReadFrequently:true});g.drawImage(im,0,0,w,h);
    const d=g.getImageData(0,0,w,h).data,l=[];
    for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(d[(y*w+x)*4+3]>140)l.push([(x+.5)/w,(y+.5)/h,zeta(x,y)]);
    l.sort((a,b)=>a[2]-b[2]);
    return{im,r:im.naturalWidth/im.naturalHeight,area:l.length/(w*h),l};
  };
  const cargar=k=>new Promise((si,no)=>{const i=new Image();i.onload=()=>si(i);i.onerror=no;i.src=new URL(`../assets/casos/branding/marca-${k}.webp`,document.querySelector('script[src*="branding.js"]').src)});
  const armar=marcas=>{
    const lienzo=document.createElement('canvas'),g=lienzo.getContext('2d'),rubro=document.createElement('p');
    lienzo.setAttribute('aria-hidden','true');rubro.className='tn-rubro';rubro.setAttribute('aria-hidden','true');
    escena.prepend(lienzo);escena.append(rubro);paso.classList.add('is-live');
    let W,H,estados=[],pedido=0;
    const puntos=(m,x,y,w,n)=>{ // n puntos parejos dentro de la marca, ubicada en x, y con ancho w
      const h=w/m.r,P=new Float32Array(n*2);
      for(let i=0;i<n;i++){const q=m.l[Math.floor((i+.5)*m.l.length/n)];P[i*2]=x+q[0]*w;P[i*2+1]=y+q[1]*h}
      return{P,r:Math.sqrt(m.area*w*h/n/Math.PI)*1.3};
    };
    const medir=()=>{
      const e=Math.min(2,devicePixelRatio||1);W=escena.offsetWidth;H=escena.offsetHeight;lienzo.width=W*e;lienzo.height=H*e;g.setTransform(e,0,0,e,0,0);
      const R=Math.min(W,H)*.09,gota=new Float32Array(TOTAL*2);
      for(let i=0;i<TOTAL;i++){const a=i*2.39996,d=R*Math.sqrt((i+.5)/TOTAL);gota[i*2]=W/2+Math.cos(a)*d;gota[i*2+1]=H/2+Math.sin(a)*d}
      estados=[{P:gota,r:R/Math.sqrt(TOTAL)*1.5}];
      marcas.forEach(m=>{
        const w=Math.min(W*(W<H?.84:.56),H*.4*m.r),x=(W-w)/2,y=H/2-w/m.r/2;
        estados.push({...puntos(m,x,y,w,TOTAL),im:m.im,caja:[x,y,w,w/m.r]});
      });
      // último estado: las seis, cada una en su lugar de la grilla
      const b=escena.getBoundingClientRect(),n=TOTAL/6,P=new Float32Array(TOTAL*2),cajas=[];let r=0;
      marcas.forEach((m,k)=>{
        const i=fichas[k].querySelector('img').getBoundingClientRect(),c=m.caja;
        const x=i.left-b.left+c[0]*i.width,y=i.top-b.top+c[1]*i.height,w=c[2]*i.width,q=puntos(m,x,y,w,n);
        P.set(q.P,k*n*2);r=Math.max(r,q.r);cajas.push([m.im,x,y,w,w/m.r]);
      });
      estados.push({P,r,cajas});
      pintar();
    };
    const nitida=(s,a)=>{
      if(a<=0)return;g.globalAlpha=a;
      if(s.im)g.drawImage(s.im,...s.caja);else if(s.cajas)s.cajas.forEach(c=>g.drawImage(...c));
      g.globalAlpha=1;
    };
    const pintar=()=>{
      pedido=0;
      const r=paso.getBoundingClientRect();if(r.top>innerHeight||r.bottom<0)return;
      const M=estados.length-1,p=tope(-r.top/(r.height-innerHeight)/.95)*M,i=Math.min(M-1,Math.floor(p));
      // en cada tramo la tinta viaja primero y la marca descansa después
      const k=tope((p-i)/.56),A=estados[i],B=estados[i+1];
      g.clearRect(0,0,W,H);
      const cerca=B.im||B.cajas?tope((k-.93)/.07):0,lejos=A.im?1-tope(k/.05):0;
      if(cerca<1&&lejos<1){
        g.fillStyle=TINTA;g.beginPath();
        const rr=(A.r+(B.r-A.r)*k)*(1+.4*Math.sin(Math.PI*k)),amp=Math.min(W,H)*.055;
        for(let j=0;j<TOTAL;j++){
          const q=suave(tope(k*1.45-j/TOTAL*.45)),x0=A.P[j*2],y0=A.P[j*2+1],x1=B.P[j*2],y1=B.P[j*2+1],o=Math.sin(Math.PI*q)*amp*Math.sin(j*.013+i);
          const x=x0+(x1-x0)*q+o,y=y0+(y1-y0)*q+o*.6*Math.cos(j*.021);
          g.moveTo(x+rr,y);g.arc(x,y,rr,0,6.2832);
        }
        g.globalAlpha=Math.min(1,2-2*Math.max(cerca,lejos));g.fill();g.globalAlpha=1;
      }
      nitida(A,Math.min(1,lejos*2));nitida(B,Math.min(1,cerca*2)); // primero aparece la marca y después se va la tinta, sin pasar por gris
      const fin=i===M-1?tope((k-.93)/.07):0;grilla.style.opacity=Math.min(1,fin*2);lienzo.style.opacity=Math.min(1,2-2*fin);
      const visto=k>.75?i:k<.12?i-1:-1;rubro.textContent=visto>=0&&visto<6?rubros[visto]:'';
    };
    const pedir=()=>{if(!pedido)pedido=requestAnimationFrame(pintar)};
    // dónde cae cada marca dentro de las imágenes de la grilla (1920 × 900)
    marcas.forEach((m,k)=>{m.caja=CAJAS[k]});
    addEventListener('scroll',pedir,{passive:true});addEventListener('resize',medir);medir();
    grilla.querySelectorAll('img').forEach(i=>{i.loading='eager'});
  };
  const CAJAS=[[0.2609,0.47,0.4776],[0.2474,0.4422,0.5052],[0.1552,0.3511,0.6896],[0.2271,0.4511,0.5458],[0.1677,0.4022,0.6641],[0.2083,0.3978,0.5833]];
  Promise.all([1,2,3,4,5,6].map(cargar)).then(l=>armar(l.map(leer))).catch(()=>{});
})();
