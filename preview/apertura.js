// Apertura: la cabeza cae desde arriba, se vuelca y vuelve a su eje. Con el golpe salpica pintura plana y las letras del nombre
// salen enteras de atrás de la cabeza, una por una. Con movimiento reducido, o si la página abre más abajo, se ve la portada quieta.
(()=>{
  const hero=document.querySelector('.hero'),cara=document.getElementById('avatar-stage'),nombre=hero&&hero.querySelector('.hero-giant');
  if(!nombre||!cara)return;
  const fin=()=>{hero.classList.add('ya-entro');hero.classList.remove('entrando');};
  if(matchMedia('(prefers-reduced-motion: reduce)').matches||document.documentElement.classList.contains('is-lite')||scrollY>innerHeight*.4){fin();return;}
  const entre=(a,b,t)=>Math.min(1,Math.max(0,(t-a)/(b-a))),suave=t=>t*t*(3-2*t);
  const GOLPE=.36,TOTAL=1.95;
  let semilla=11;const azar=()=>(semilla=semilla*16807%2147483647)/2147483647;

  let W=0,H=0,caja,cab,base,P=null;
  const VIOLETA='#6E3FFF',LIMA='#84FF00',PAPEL='#F4F2ED';
  function medir(){
    caja=hero.getBoundingClientRect();W=Math.round(caja.width);H=Math.round(caja.height);
    const r=cara.querySelector('svg').getBoundingClientRect(),e=cara.getBoundingClientRect();
    cab={x:r.left-caja.left+r.width/2,y:r.top-caja.top,w:r.width,h:r.height};
    // apoya en la pera; en escritorio la pera queda debajo del borde de la portada, así que apoya en el borde
    base=Math.min(cab.y+cab.h*.96,H);
    cara.style.transformOrigin='50% '+(base-(e.top-caja.top)).toFixed(1)+'px';
  }
  function preparar(){
    const c=document.createElement('canvas'),x=c.getContext('2d'),esc=Math.min(devicePixelRatio||1,2,Math.sqrt(5e6/(W*H)));
    c.className='apertura';c.setAttribute('aria-hidden','true');c.width=Math.round(W*esc);c.height=Math.round(H*esc);
    P={c,x,esc,letras:[]};
    // cada letra, en el lugar exacto del texto real; salen primero las que quedan más cerca de la cabeza
    const cx=cab.x,cy=cab.y+cab.h*.45;
    [...nombre.children].forEach((s,k)=>{
      const est=getComputedStyle(s),nodo=s.firstChild,rg=document.createRange(),font=est.fontWeight+' '+est.fontSize+' '+est.fontFamily;x.font=font;
      const m=x.measureText('H'),alza=m.fontBoundingBoxAscent,alto=m.actualBoundingBoxAscent;
      [...nodo.data].forEach((l,j)=>{
        rg.setStart(nodo,j);rg.setEnd(nodo,j+1);const r=rg.getBoundingClientRect(),X=r.left-caja.left+x.measureText(l).width/2,Y=r.top-caja.top+alza-alto/2,lejos=Math.hypot(X-cx,Y-cy)/Math.hypot(W,H);
        P.letras.push({l,font,color:est.color,x:X,y:Y,dy:alto/2,cx:cx+(X-cx)*.06,cy:cy+(Y-cy)*.12,t:GOLPE+.01+lejos*.26+k*.045,d:.46+lejos*.25,g:(X<cx?-1:1)*(.35+.35*azar()),z:lejos+k*.01});
      });
    });
    // la salpicadura: una mancha plana de puntas desparejas y gotas sueltas
    P.puntas=Array.from({length:22},(_,i)=>({a:(i+(azar()-.5)*.55)/22*Math.PI*2,r:i%2?.58+.2*azar():.76+.56*azar()**1.6}));
    P.gotas=Array.from({length:W<700?16:22},(_,i)=>{const a=-Math.PI*(.04+.92*(i+azar()*.8)/(W<700?16:22)),v=cab.w*(2.5+2.2*azar());
      return{x:cx+Math.cos(a)*cab.w*.3,y:cy+cab.h*.1+Math.sin(a)*cab.h*.2,vx:Math.cos(a)*v,vy:Math.sin(a)*v-H*.25,r:cab.w*(.018+.05*azar()**2),c:[VIOLETA,VIOLETA,LIMA,PAPEL][i%4]};});
  }
  function mancha(s){
    const {x}=P,b=entre(GOLPE-.02,GOLPE+.13,s),v=entre(GOLPE+.2,GOLPE+.62,s);if(b<=0||v>=1)return;
    const R=cab.w*.74*(.45+.55*(1-(1-b)**3))*(1+.05*Math.sin(b*Math.PI))*(1-v**2.2),cx=cab.x,cy=cab.y+cab.h*.52;
    // al principio las puntas salen disparadas; al recogerse se redondea
    const p=P.puntas.map(q=>{const l=R*(.62+(q.r-.62)*(.4+.9*b)*(1-v));return[cx+Math.cos(q.a)*l,cy+Math.sin(q.a)*l*1.08];}),n=p.length;
    x.fillStyle=VIOLETA;x.beginPath();x.moveTo((p[n-1][0]+p[0][0])/2,(p[n-1][1]+p[0][1])/2);
    p.forEach((a,i)=>{const o=p[(i+1)%n];x.quadraticCurveTo(a[0],a[1],(a[0]+o[0])/2,(a[1]+o[1])/2);});x.fill();
  }
  function pintar(s){
    const {x,c,esc}=P;x.setTransform(1,0,0,1,0,0);x.clearRect(0,0,c.width,c.height);x.setTransform(c.width/W,0,0,c.height/H,0,0);
    mancha(s);
    const u=s-GOLPE;
    if(u>0)for(const g of P.gotas){const G=H*5.2,X=g.x+g.vx*u,Y=g.y+g.vy*u+G*u*u*.5,vy=g.vy+G*u,e=1+Math.min(.8,Math.hypot(g.vx,vy)/W*.35);
      r=g.r*(1-suave(entre(.42,.8,u)));
      if(Y>H+40||r<=0)continue;x.fillStyle=g.c;x.beginPath();x.ellipse(X,Y,r*e,r/Math.sqrt(e),Math.atan2(vy,g.vx),0,7);x.fill();}
    x.textAlign='center';
    for(const q of P.orden||(P.orden=[...P.letras].sort((a,b)=>b.z-a.z))){
      const n=(s-q.t)/q.d;if(n<=0)continue;
      // sale con fuerza, se pasa un poco del lugar y asienta. Crece, gira y viaja, pero nunca se deforma
      const m=Math.min(1,n),k=1+2.35*(m-1)**3+1.35*(m-1)**2,g=q.g*(1-m)**2*Math.cos(m*4.2),e=.32+.68*k;
      x.save();x.translate(q.cx+(q.x-q.cx)*k,q.cy+(q.y-q.cy)*k-Math.sin(Math.PI*m)*H*.045);x.rotate(g);x.scale(e,e);
      x.font=q.font;x.fillStyle=q.color;x.fillText(q.l,0,q.dy);x.restore();
    }
  }
  // la actuación: cae estirada, se aplasta con el golpe, se vuelca con todo el peso, queda colgando un instante y vuelve pasándose dos veces
  const curva=(s,k)=>{for(let i=1;i<k.length;i++)if(s<k[i][0]){const [a,v,e=0]=k[i-1],[b,w]=k[i];let u=(s-a)/(b-a);u=e===1?1-(1-u)**2.4:e===2?u*u:suave(u);return v+(w-v)*u;}return k[k.length-1][1];};
  const LADO=1;
  function pose(s){
    const cae=Math.min(1,s/GOLPE);
    const alto=s<GOLPE?-(base+cab.h*.02)*(1-cae**2):curva(s,[[GOLPE,0,1],[.50,-cab.h*.055,2],[.64,0]]);
    const estira=curva(s,[[0,1.1],[GOLPE-.02,1.15,1],[GOLPE+.045,.76,1],[.52,1.07],[.66,.95],[.82,1.015],[1,1]]);
    const giro=(W<700?.55:1)*LADO*curva(s,[[0,-7],[GOLPE,-4,1],[.44,-2],[.74,19,1],[.86,20.5],[1.14,-7.5],[1.38,3.2],[1.6,-1],[TOTAL-.1,0]]);
    // al volcarse rueda sobre la pera: el apoyo se corre hacia el mismo lado
    return{y:alto,g:giro,x:W<700?0:giro/20*cab.w*.10,e:estira};
  }
  const mirar=(x,y)=>document.dispatchEvent(new CustomEvent('km:mirar',{detail:{x:caja.left+x*W,y:caja.top+y*H}}));
  // qué hacen los ojos: miran abajo al caer, se cierran con el golpe, buscan el equilibrio y vuelven a vos
  const OJOS=[[0,()=>mirar(.5,1.3)],[.46,()=>mirar(LADO>0?.02:.98,.35)],[1.0,()=>mirar(LADO>0?.95:.05,.5)],[1.42,()=>mirar(.5,.6)]];
  let t0=0,i=0,listo=false;
  function terminar(){
    if(listo)return;listo=true;
    cara.classList.remove('ojos-cerrados');cara.style.transform=cara.style.transformOrigin='';fin();
    if(P){const c=P.c;requestAnimationFrame(()=>c.remove());}
  }
  function cuadro(ahora){
    if(listo)return;
    t0=t0||ahora;const s=(ahora-t0)/1000,p=pose(s);
    if(s>=TOTAL){terminar();return;}
    cara.style.transform=`translate(${p.x.toFixed(2)}px,${p.y.toFixed(2)}px) rotate(${p.g.toFixed(3)}deg) scale(${(1/Math.sqrt(p.e)).toFixed(4)},${p.e.toFixed(4)})`;
    cara.classList.toggle('ojos-cerrados',s>GOLPE-.02&&s<GOLPE+.17);
    while(i<OJOS.length&&s>=OJOS[i][0])OJOS[i++][1]();
    pintar(s);
    requestAnimationFrame(cuadro);
  }
  function arrancar(){
    if(scrollY>innerHeight*.4){fin();return;}
    medir();preparar();    pintar(0);hero.append(P.c);
    hero.querySelectorAll('.hero-greeting,.hero-role,.hero-scroll,.hero-contact').forEach(x=>x.animate([{opacity:0},{opacity:1}],{duration:320,delay:1050,fill:'backwards'}));
    hero.classList.add('entrando');requestAnimationFrame(cuadro);
    // si cambia el tamaño o alguien ya abrió el menú, se corta y queda la portada
    addEventListener('resize',terminar,{once:true});cara.addEventListener('click',terminar,{once:true});
  }
  const cargada=new Promise(r=>{const n=()=>cara.classList.contains('avatar-ready')?r():cara.querySelector('.avatar-error')?r(1):requestAnimationFrame(n);n();});
  const tope=new Promise(r=>setTimeout(()=>r(1),2800));
  Promise.race([Promise.all([cargada,Promise.race([document.fonts.load('400 100px "Boldonse KM"','KEVIN'),new Promise(r=>setTimeout(r,900))])]).then(a=>a[0]),tope]).then(falla=>falla?fin():arrancar()).catch(e=>{console.warn(e);terminar();});
})();
