// Identidades — la misma tinta forma una marca, el color la inunda desde el símbolo, se retira y la tinta sigue a la próxima. Al final arma las doce y el color entra en todas.
// Sin JS o con movimiento reducido quedan las seis en negro y las doce en color.
(()=>{
  const paso=document.querySelector('.tn-paso');
  if(!paso||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  const escena=paso.querySelector('.tn-escena'),fichas=[...paso.querySelectorAll('.lf')],mural=paso.querySelector('.co-grid');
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
  const base=new URL('../assets/casos/branding/',document.querySelector('script[src*="branding.js"]').src).href;
  const cargar=n=>new Promise((si,no)=>{const i=new Image();i.onload=()=>si(i);i.onerror=no;i.src=base+n+'.webp'});
  // logo, color del campo, desde dónde entra el color (parte del ancho y del alto del logo) y si el texto va en blanco
  const SEIS=[['player','#f4762c',.1,.5,0],['dipro','#ffd9d6',.1,.5,0],['estrella','#173f6b',.94,.14,1],['emecon','#e3342b',.1,.6,1],['proactiva','#c3cdf2',.16,.5,0],['todegol','#8fbdea',.5,.5,0]];
  const tramo=(v,a,b)=>suave(tope((v-a)/(b-a)));
  const armar=(marcas,colores,doce)=>{
    const lienzo=document.createElement('canvas'),g=lienzo.getContext('2d'),rubro=document.createElement('p'),negro=mural.cloneNode(true);
    lienzo.setAttribute('aria-hidden','true');rubro.className='tn-rubro';rubro.setAttribute('aria-hidden','true');
    negro.classList.add('tinta');negro.setAttribute('aria-hidden','true');negro.querySelectorAll('img').forEach((i,k)=>{i.src=doce[k].im.src;i.alt='';i.loading='eager'});
    mural.querySelectorAll('img').forEach(i=>{i.loading='eager'});
    escena.prepend(lienzo);mural.before(negro);escena.append(rubro);paso.classList.add('is-live');
    let W,H,estados=[],pedido=0;
    const puntos=(m,x,y,w,n)=>{ // n puntos parejos dentro de la marca, ubicada en x, y con ancho w
      const h=w/m.r,P=new Float32Array(n*2);
      for(let i=0;i<n;i++){const q=m.l[Math.floor((i+.5)*m.l.length/n)];P[i*2]=x+q[0]*w;P[i*2+1]=y+q[1]*h}
      return{P,r:Math.sqrt(m.area*w*h/n/Math.PI)*1.3};
    };
    const medir=()=>{
      const e=Math.min(innerWidth<=680?1.5:2,devicePixelRatio||1);W=escena.offsetWidth;H=escena.offsetHeight;lienzo.width=W*e;lienzo.height=H*e;g.setTransform(e,0,0,e,0,0);
      const R=Math.min(W,H)*.09,gota=new Float32Array(TOTAL*2);
      for(let i=0;i<TOTAL;i++){const a=i*2.39996,d=R*Math.sqrt((i+.5)/TOTAL);gota[i*2]=W/2+Math.cos(a)*d;gota[i*2+1]=H/2+Math.sin(a)*d}
      estados=[{P:gota,r:R/Math.sqrt(TOTAL)*1.5}];
      marcas.forEach((m,k)=>{
        const w=Math.min(W*(W<H?.84:.56),H*.4*m.r),x=(W-w)/2,y=H/2-w/m.r/2,c=colores[k],h=w*c.naturalHeight/c.naturalWidth,[,campo,fx,fy,claro]=SEIS[k];
        const cx=x+w*fx,cy=y+w/m.r*fy;
        estados.push({...puntos(m,x,y,w,TOTAL),im:m.im,caja:[x,y,w,w/m.r],color:c,cajaC:[x,H/2-h/2,w,h],campo,claro,cx,cy,R:Math.hypot(Math.max(cx,W-cx),Math.max(cy,H-cy))});
      });
      // último estado: las doce, cada una en su lugar del mural
      const b=escena.getBoundingClientRect(),n=TOTAL/12,P=new Float32Array(TOTAL*2),r=[];
      negro.querySelectorAll('img').forEach((im,k)=>{
        const i=im.getBoundingClientRect(),m=doce[k],w=Math.min(i.width,i.height*m.r),h=w/m.r;
        const q=puntos(m,i.left-b.left+(i.width-w)/2,i.top-b.top+(i.height-h)/2,w,n);P.set(q.P,k*n*2);r.push(q.r);
      });
      estados.push({P,r:r.sort((a,b)=>a-b)[6],mural:true});
      pintar();
    };
    const marca=(s,a,color)=>{ // la marca nítida, y su color dentro del círculo que se abre desde el símbolo
      if(a>0){g.globalAlpha=a;g.drawImage(s.im,...s.caja);g.globalAlpha=1}
      if(color<=0)return;
      g.save();g.beginPath();g.arc(s.cx,s.cy,s.R*color,0,6.2832);g.clip();g.fillStyle=s.campo;g.fillRect(0,0,W,H);g.drawImage(s.color,...s.cajaC);g.restore();
    };
    const COLA=.75; // el tramo final: el color entra en las doce
    const pintar=()=>{
      pedido=0;
      const r=paso.getBoundingClientRect();if(r.top>innerHeight||r.bottom<0)return;
      const M=estados.length-1,p=tope(-r.top/(r.height-innerHeight)/.96)*(M+COLA),i=Math.min(M-1,Math.floor(p)),f=p-i;
      // cada tramo: se retira el color anterior, viaja la tinta, descansa la marca en negro y entra su color
      const A=estados[i],B=estados[i+1],k=i?tope((f-.17)/.36):tope(f/.5);
      const seca=B.mural?1:tramo(f,.62,.84),moja=A.im?1-tramo(f,0,.17):0;
      g.clearRect(0,0,W,H);
      const cerca=tope((k-.93)/.07),lejos=A.im?1-tope(k/.05):0;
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
      if(A.im)marca(A,Math.min(1,lejos*2),moja);
      if(B.im)marca(B,Math.min(1,cerca*2),seca); // primero aparece la marca y después se va la tinta, sin pasar por gris
      const junta=B.mural?cerca:0,pleno=B.mural?tramo(f,.72,1.45):0;
      negro.style.visibility=junta>0?'visible':'';negro.style.opacity=Math.min(1,junta*2);lienzo.style.opacity=Math.min(1,2-2*junta);
      mural.style.visibility=pleno>0?'visible':'';mural.style.clipPath=pleno<1?`circle(${(pleno*Math.hypot(W,H)/2*1.03).toFixed(1)}px at 50% 50%)`:'';
      const visto=B.im&&k>.75?i:A.im&&f<.12?i-1:-1,s=visto===i?B:A;
      rubro.textContent=visto>=0?rubros[visto]:'';rubro.classList.toggle('claro',visto>=0&&!!s.claro&&(visto===i?seca:moja)>.72);
    };
    const pedir=()=>{if(!pedido)pedido=requestAnimationFrame(pintar)};
    addEventListener('scroll',pedir,{passive:true});addEventListener('resize',medir);medir();
  };
  const nombres=[...mural.querySelectorAll('img')].map(i=>i.getAttribute('src').match(/([\w-]+)\.webp/)[1].replace(/^c-/,''));
  Promise.all([Promise.all([1,2,3,4,5,6].map(k=>cargar('marca-'+k))),Promise.all(SEIS.map(m=>cargar('c-'+m[0]))),Promise.all(nombres.map(n=>cargar('n-'+n)))])
    .then(([m,c,d])=>armar(m.map(leer),c,d.map(leer))).catch(()=>{});
})();

// Las que no quedaron — cada propuesta es un papel en blanco y negro. Los descartes caen y se apilan al pie; el elegido toma color y sube.
// Sin JS o con movimiento reducido quedan las tres tablas.
(()=>{
  const paso=document.querySelector('.pr-paso');if(!paso||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  const tope=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),tramo=(p,a,b)=>{const v=tope((p-a)/(b-a));return v*v*(3-2*v)};
  let semilla=7;const azar=()=>{semilla=(semilla*16807)%2147483647;return semilla/2147483647}; // siempre la misma pila
  const mesa=document.createElement('div');mesa.className='pr-mesa';mesa.setAttribute('aria-hidden','true');
  const COLOR=['#f4762c','#fff','#fff'],actos=[...paso.querySelectorAll('figure')].map((f,a)=>{
    const dice=document.createElement('p');dice.className='pr-dice';dice.textContent=f.querySelector('figcaption').textContent;mesa.append(dice);
    const papeles=[...f.querySelectorAll('li')].map(li=>{
      const el=document.createElement('div'),va=li.classList.contains('si'),foto=()=>{const i=new Image();i.src=li.querySelector('img').src;i.alt='';return i};
      el.className='pr-papel'+(a?'':' es-p')+(va?' va':'');el.append(foto());
      if(va){const c=document.createElement('div');c.className='color';c.style.setProperty('--c',COLOR[a]);c.append(foto());el.append(c)}
      mesa.append(el);return{el,va,a:(azar()-.5)*3,cae:azar(),vuelta:(azar()-.5)*70,lugar:azar()};
    });
    if(a)papeles.splice(papeles.length>>1,0,papeles.shift()); // el elegido, mezclado entre los demás
    return{dice,papeles};
  });
  let ancho=0,alto=0,pedido=0;
  const medir=()=>{
    ancho=mesa.clientWidth;alto=mesa.clientHeight;const vertical=alto>ancho,suelo=new Float32Array(60).fill(alto+6);
    actos.forEach(({papeles},a)=>{
      const cols=a?(vertical?2:4):(vertical?4:7),filas=Math.ceil(papeles.length/cols),libre=alto-(vertical?(a?258:190):188)-alto*.2;
      const prop=a?1.55:1,w=Math.min(ancho*(vertical?.9:.72)/cols,libre/filas*prop)*.9,h=w/prop,paso=w/.9,fila=h+w*.1;
      papeles.forEach((o,i)=>{
        const f=Math.floor(i/cols),enFila=Math.min(cols,papeles.length-f*cols);
        o.w=w;o.h=h;o.x=ancho/2+(i%cols-(enFila-1)/2)*paso;o.y=(vertical?(a?248:180):178)+h/2+f*fila;o.el.style.width=w+'px';o.el.style.height=h+'px';
        if(o.va){const lado=Math.min(ancho*(vertical?.27:.2),alto*.3);o.fx=ancho/2+(a-1)*lado*(vertical?1.12:1.25);o.fe=lado/w;o.fy=alto*(vertical?.34:.38);o.pe=(vertical?58:ancho*.1)/w;o.px=vertical?ancho/2+(a-.5)*76:ancho*(a?.925:.075);o.py=vertical?204:alto*.38;return}
        // busca, entre algunos lugares del piso, el más bajo, y se apoya sobre lo que ya hay
        const e=vertical?.62:.72,ow=w*e,rad=Math.abs(o.vuelta)*Math.PI/180,bw=ow*Math.cos(rad)+h*e*Math.sin(rad),bh=ow*Math.sin(rad)+h*e*Math.cos(rad);let mejor=null;
        for(let k=0;k<6;k++){
          const x=bw*.4+((o.lugar+k*.618)%1)*(ancho-bw*.8),i0=Math.max(0,Math.floor((x-bw*.3)/ancho*60)),i1=Math.min(59,Math.floor((x+bw*.3)/ancho*60));
          let y=alto;for(let q=i0;q<=i1;q++)y=Math.min(y,suelo[q]);if(!mejor||y>mejor.y)mejor={x,y,i0,i1};
        }
        for(let q=mejor.i0;q<=mejor.i1;q++)suelo[q]=mejor.y-bh*.42;
        o.fx=mejor.x;o.fy=mejor.y-bh*.36;o.fe=e;
      });
    });
    pedir();
  };
  const pintar=()=>{
    pedido=0;const r=paso.getBoundingClientRect();if(r.top>innerHeight||r.bottom<0)return;
    const p=tope(-r.top/(r.height-innerHeight)),entra=tope(1-r.top/innerHeight),fin=tramo(p,.88,.95);
    actos.forEach(({dice,papeles},a)=>{
      const q=(p-a*.32)/.32; // cada marca ocupa un tercio: llegan, caen, queda una
      dice.style.opacity=(a?tramo(q,.04,.14):ancho<=680?tramo(entra,.86,1):1)*(1-(a<2?tramo(q,.9,.99):0));
      papeles.forEach((o,i)=>{
        const llega=a?tramo(q,.0+i*.012,.12+i*.012):tope(entra*1.6-.3);
        let x=o.x,y=o.y,g=o.a,e=1;
        if(!o.va){
          const t=tope((q-.28-o.cae*.3)/.24),baja=t*t; // cae acelerando
          x+=(o.fx-o.x)*t;y+=(o.fy-o.y)*baja-Math.sin(Math.min(1,t*3)*Math.PI)*8;g+=o.vuelta*t;e+=(o.fe-1)*t;
        }else{
          const c=tramo(q,.56,.72),s=tramo(q,.74,.94);o.el.style.setProperty('--f',(c*75).toFixed(1)+'%');
          x+=(ancho/2-o.x)*c;y+=(alto*.42-o.y)*c;e+=.5*c;if(a<2){x+=(o.px-x)*s;y+=(o.py-y)*s;e+=(o.pe-e)*s} // espera al costado mientras se decide la que sigue
          x+=(o.fx-x)*fin;y+=(o.fy-y)*fin;e+=(o.fe-e)*fin;g*=1-c;
        }
        y-=(1-llega)*(alto*.9+o.h);
        o.el.style.visibility=llega?'':'hidden';
        o.el.style.transform=`translate(${(x-o.w/2).toFixed(1)}px,${(y-o.h/2).toFixed(1)}px) rotate(${g.toFixed(2)}deg) scale(${e.toFixed(3)})`;
      });
    });
  };
  const pedir=()=>{if(!pedido)pedido=requestAnimationFrame(pintar)};
  paso.prepend(mesa);paso.classList.add('is-live');addEventListener('scroll',pedir,{passive:true});addEventListener('resize',medir);medir();
})();
