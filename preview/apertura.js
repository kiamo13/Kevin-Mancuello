// Apertura: la cabeza cae desde arriba, se vuelca y vuelve a su eje. Con el golpe sale de atrás la pintura, que se junta en KEVIN y MANCUELLO.
// Sin WebGL2 el nombre sale de atrás sin pintura. Con movimiento reducido, o si la página abre más abajo, se ve la portada quieta.
(()=>{
  const hero=document.querySelector('.hero'),cara=document.getElementById('avatar-stage'),nombre=hero&&hero.querySelector('.hero-giant');
  if(!nombre||!cara)return;
  const fin=()=>{hero.classList.add('ya-entro');hero.classList.remove('entrando');};
  if(matchMedia('(prefers-reduced-motion: reduce)').matches||document.documentElement.classList.contains('is-lite')||scrollY>innerHeight*.4){fin();return;}
  const entre=(a,b,t)=>Math.min(1,Math.max(0,(t-a)/(b-a))),suave=t=>t*t*(3-2*t);
  const GOLPE=.36,TOTAL=1.95;
  let semilla=11;const azar=()=>(semilla=semilla*16807%2147483647)/2147483647;

  const FRAG=`#version 300 es
precision highp float;
uniform sampler2D gotas,nitido,campo;uniform vec2 tam;uniform float esc,t,resta,llena,brilla;out vec4 sale;
float pliegue(vec2 p){
  p/=300.;p+=.35*vec2(sin(p.y*2.1+t*.9),cos(p.x*1.7-t*.8));p+=.22*vec2(sin(p.y*3.7-t+1.3),cos(p.x*3.1+t*.8));
  return sin(p.x*2.6+p.y*3.4+t*.7)*.5+sin(p.x*-2.2+p.y*4.6-t*.5+2.)*.32;
}
float corta(float a,float b,float k){float h=clamp(.5+.5*(b-a)/k,0.,1.);return mix(b,a,h)-k*h*(1.-h);}
// px hacia adentro de la pintura, verde y blanca. En rojo y verde viene la que vuela; en azul, la que ya cayó en el nombre,
// que se recoge hasta el contorno de las letras
vec2 cuanto(vec2 p){
  vec3 g=(texture(gotas,p/tam).rgb-.38)*46.;vec2 d=texture(campo,p/tam).rg;float cayo=mix(g.b,60.,llena);
  return -vec2(corta(-g.r,-corta(cayo,resta-d.x,8.),6.),corta(-g.g,-corta(cayo,resta-d.y,8.),6.));
}
void main(){
  vec2 p=vec2(gl_FragCoord.x,tam.y*esc-gl_FragCoord.y)/esc,K=cuanto(p);
  float b=step(K.x,K.y+.6),e=mix(1.5,3.5,brilla),k=max(K.x,K.y);
  vec2 g=vec2(mix(cuanto(p+vec2(e,0.)).x,cuanto(p+vec2(e,0.)).y,b)-mix(cuanto(p-vec2(e,0.)).x,cuanto(p-vec2(e,0.)).y,b),
              mix(cuanto(p+vec2(0.,e)).x,cuanto(p+vec2(0.,e)).y,b)-mix(cuanto(p-vec2(0.,e)).x,cuanto(p-vec2(0.,e)).y,b))/(2.*e);
  vec4 n=texture(nitido,p/tam);
  vec3 cu=texture(gotas,p/tam).rgb-.3;
  float hay=mix(smoothstep(-.8,.8,k),max(n.r,n.g),llena*step(resta,.5)*step(max(cu.r,cu.g),0.));
  float q=clamp(k/mix(8.,16.,brilla),0.,1.);vec2 s=-normalize(g+1e-5)*(1.-q)*(1.-q)*1.25;
  float f=pliegue(p);s+=vec2(pliegue(p+vec2(3.,0.))-f,pliegue(p+vec2(0.,3.))-f)/3.*46.;s*=brilla;
  vec3 N=normalize(vec3(s,1.));vec2 v=2.*N.z*N.xy;float luz=dot(N.xy,normalize(vec2(-.55,-.83)));
  vec3 L=vec3(.518,1.,0.),B=vec3(.957,.949,.929);
  L=mix(L,vec3(.19,.62,0.),clamp(-luz*1.5,0.,.85));L=mix(L,vec3(.74,1.,.36),clamp(luz*1.3,0.,.7));
  B=mix(B,vec3(.62,.58,.76),clamp(-luz*1.5,0.,.85));B=mix(B,vec3(1.),clamp(luz*1.3,0.,.7));
  vec2 r=mat2(.83,.55,-.55,.83)*v;float br=smoothstep(.27,.335,-r.y)*(1.-smoothstep(.36,.66,-r.y))*(1.-smoothstep(.35,.7,abs(r.x)));
  vec3 c=mix(mix(L,vec3(.93,1.,.78),br*.92),mix(B,vec3(1.),br),b);
  sale=vec4(c*hay,hay);
}`;
  function pintor(){
    const c=document.createElement('canvas');c.className='apertura';c.setAttribute('aria-hidden','true');
    const gl=c.getContext('webgl2',{antialias:false,premultipliedAlpha:true,powerPreference:'high-performance'});if(!gl)return null;
    const prog=gl.createProgram();
    for(const [tipo,src] of [[gl.VERTEX_SHADER,'#version 300 es\nin vec2 a;void main(){gl_Position=vec4(a,0.,1.);}'],[gl.FRAGMENT_SHADER,FRAG]]){
      const s=gl.createShader(tipo);gl.shaderSource(s,src);gl.compileShader(s);
      if(!gl.getShaderParameter(s,gl.COMPILE_STATUS)){console.warn('sombreador',gl.getShaderInfoLog(s));return null;}
      gl.attachShader(prog,s);
    }
    gl.linkProgram(prog);if(!gl.getProgramParameter(prog,gl.LINK_STATUS))return null;gl.useProgram(prog);
    gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
    const a=gl.getAttribLocation(prog,'a');gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,2,gl.FLOAT,false,0,0);
    const U={};for(const n of ['gotas','nitido','campo','tam','esc','t','resta','llena','brilla'])U[n]=gl.getUniformLocation(prog,n);
    ['gotas','nitido','campo'].forEach((n,i)=>{gl.uniform1i(U[n],i);gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());
      for(const [k,v] of [[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,k,v);});
    return {c,gl,U};
  }
  // distancia al borde de una forma (Felzenszwalb), en celdas. Recuerda qué celda del borde es la más cercana y le suma
  // cuánto cubre la letra en ella: así los trazos inclinados salen lisos
  function distancia(cubre,w,h){
    const f=new Float32Array(w*h),de=new Int32Array(w*h),n=Math.max(w,h),v=new Int32Array(n),z=new Float32Array(n+1),a=new Float32Array(n),b=new Int32Array(n);
    for(let i=0;i<f.length;i++){f[i]=cubre[i]>.02?0:1e9;de[i]=i;}
    const pasa=(o,p,l)=>{for(let i=0;i<l;i++){a[i]=f[o+i*p];b[i]=de[o+i*p];}let k=0;v[0]=0;z[0]=-1e9;z[1]=1e9;
      for(let q=1;q<l;q++){let s;do{const r=v[k];s=(a[q]+q*q-a[r]-r*r)/(2*q-2*r);}while(s<=z[k]&&--k>-1);k++;v[k]=q;z[k]=s;z[k+1]=1e9;}
      k=0;for(let q=0;q<l;q++){while(z[k+1]<q)k++;f[o+q*p]=(q-v[k])*(q-v[k])+a[v[k]];de[o+q*p]=b[v[k]];}};
    for(let i=0;i<w;i++)pasa(i,w,h);for(let j=0;j<h;j++)pasa(j*w,1,w);
    for(let i=0;i<f.length;i++)f[i]=Math.sqrt(f[i])+.5-cubre[de[i]];
    return f;
  }

  let W=0,H=0,caja,cab,base,P=null;
  function medir(){
    caja=hero.getBoundingClientRect();W=Math.round(caja.width);H=Math.round(caja.height);
    const r=cara.querySelector('svg').getBoundingClientRect(),e=cara.getBoundingClientRect();
    cab={x:r.left-caja.left+r.width/2,y:r.top-caja.top,w:r.width,h:r.height};
    // apoya en la pera; en escritorio la pera queda debajo del borde de la portada, así que apoya en el borde
    base=Math.min(cab.y+cab.h*.96,H);
    cara.style.transformOrigin='50% '+(base-(e.top-caja.top)).toFixed(1)+'px';
  }
  // todo lo que la pintura necesita: letras nítidas, distancia a las letras y el recorrido de cada gota
  function preparar(){
    P=pintor();if(!P)return;
    const {gl,U,c}=P,movil=W<700,esc=Math.min(devicePixelRatio||1,1.5,Math.sqrt(2.4e6/(W*H))),m=document.createElement('canvas');m.width=Math.round(W*esc);m.height=Math.round(H*esc);
    const x=m.getContext('2d');x.fillStyle='#000';x.fillRect(0,0,m.width,m.height);x.scale(m.width/W,m.height/H);x.globalCompositeOperation='lighter';
    [...nombre.children].forEach((s,i)=>{
      const est=getComputedStyle(s),nodo=s.firstChild,rg=document.createRange();x.font=est.fontWeight+' '+est.fontSize+' '+est.fontFamily;x.fillStyle=i?'#0f0':'#f00';
      const alza=x.measureText('H').fontBoundingBoxAscent;
      [...nodo.data].forEach((l,j)=>{rg.setStart(nodo,j);rg.setEnd(nodo,j+1);const r=rg.getBoundingClientRect();x.fillText(l,r.left-caja.left,r.top-caja.top+alza);});
    });
    const w=Math.min(760,Math.round(W/1.8)),h=Math.round(w*H/W),l=document.createElement('canvas');l.width=w;l.height=h;
    const y=l.getContext('2d',{willReadFrequently:true});y.imageSmoothingQuality='high';y.drawImage(m,0,0,w,h);
    const px=y.getImageData(0,0,w,h).data,campo=new Float32Array(w*h*4);
    for(let k=0;k<2;k++){
      const den=new Float32Array(w*h),fue=new Float32Array(w*h);for(let i=0;i<den.length;i++){den[i]=px[i*4+k]/255;fue[i]=1-den[i];}
      const a=distancia(den,w,h),b=distancia(fue,w,h);for(let i=0;i<a.length;i++)campo[i*4+k]=(den[i]>.98?-b[i]:a[i])*W/w;
    }
    c.width=m.width;c.height=m.height;gl.viewport(0,0,c.width,c.height);
    gl.activeTexture(gl.TEXTURE1);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,m);
    gl.activeTexture(gl.TEXTURE2);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA16F,w,h,0,gl.RGBA,gl.FLOAT,campo);
    gl.uniform2f(U.tam,W,H);gl.uniform1f(U.esc,c.width/W);
    const q=movil?1:.6,d=document.createElement('canvas');d.width=Math.round(W*q);d.height=Math.round(H*q);P.d=d;P.x=d.getContext('2d');P.q=q;
    P.sello=[0,1,2].map(k=>{const s=document.createElement('canvas');s.width=s.height=128;const o=s.getContext('2d'),g=o.createRadialGradient(64,64,0,64,64,64);
      for(let i=0;i<=16;i++){const u=i/16;g.addColorStop(u,`rgba(${k?0:255},${k===1?255:0},${k===2?255:0},${(1-u*u)**2})`);}o.fillStyle=g;o.fillRect(0,0,128,128);return s;});
    // un punto cada tanto dentro de las letras: ahí llega una gota. Las más cercanas a la cabeza llegan primero
    P.gotas=[];
    for(let k=0;k<2;k++){
      const paso=movil?(k?20:30):(k?W*.036:W*.05);
      for(let b=0;b<H;b+=paso)for(let a=0;a<W;a+=paso){
        const X=a+(.5+(azar()-.5)*.5)*paso,Y=b+(.5+(azar()-.5)*.5)*paso,i=(Math.min(h-1,Math.floor(Y*h/H))*w+Math.min(w-1,Math.floor(X*w/W)))*4+k;
        if(!(campo[i]<paso*.12))continue;
        const lado=(X-cab.x)/W,lejos=Math.hypot(X-cab.x,Y-(cab.y+cab.h*.5))/W;
        P.gotas.push({k,x0:cab.x+cab.w*(Math.max(-.3,Math.min(.3,lado*.9))+(azar()-.5)*.2),y0:cab.y+cab.h*((k?.62:.42)+(azar()-.5)*.24),x1:X,y1:Y,
          t:GOLPE-.01+azar()*.07+lejos*.10,d:.24+lejos*.34+azar()*.07,r:paso*(.42+.3*azar()),R:paso*1.15,alto:H*(.05+.11*azar())});
      }
    }
    // la pintura del golpe: lóbulos desparejos alrededor de la cabeza, verde arriba y blanca a los costados de la pera
    P.golpe=Array.from({length:26},(_,i)=>{const k=i>15?1:0,l=cab.w*(k?.34+.2*azar():.36+.3*azar());
      return{k,x:cab.x,y:cab.y+cab.h*(k?.7:.45),a:k?(i%2?0:Math.PI)+(azar()-.5)*1.1:Math.PI*(1.04*(i/15)-1.02)+(azar()-.5)*.2,l,r:cab.w*(k?.2+.12*azar():.24+.14*azar())};});
    // la salpicadura que no forma letras: sube, cae y se va de la portada
    P.sueltas=Array.from({length:movil?18:24},(_,i)=>{const s=i%2?1:-1,a=(.18+.62*azar())*Math.PI/2,v=(movil?W*2.1:W*1.05)*(.65+.55*azar());
      return{k:i%5<2?1:0,x:cab.x+s*cab.w*.3,y:base-cab.h*(.18+.3*azar()),vx:s*Math.cos(a)*v,vy:-Math.sin(a)*v*.9-H*.7,r:cab.w*(.035+.06*azar()*azar()+.01),t:GOLPE+azar()*.05};});
  }
  const sello=(k,a,b,rx,ry=rx,g=0)=>{const x=P.x;x.save();x.translate(a,b);x.rotate(g);x.drawImage(P.sello[k],-rx,-ry,rx*2,ry*2);x.restore();};
  function pintar(s){
    const {x,d,gl,U,q}=P;
    x.setTransform(1,0,0,1,0,0);x.globalCompositeOperation='source-over';x.fillStyle='#000';x.fillRect(0,0,d.width,d.height);x.scale(q,q);x.globalCompositeOperation='lighter';
    // el golpe: la pintura revienta detrás de la cabeza y se vacía hacia los costados
    const b=entre(GOLPE-.03,GOLPE+.1,s),v=1-suave(entre(GOLPE+.12,GOLPE+.42,s));
    if(b>0&&v>0)for(const g of P.golpe){const o=(1-(1-b)**2)*g.l*(.35+.65*v),r=g.r*v*(.6+.4*b);sello(g.k,g.x+Math.cos(g.a)*o,g.y+Math.sin(g.a)*o,r);}
    for(const g of P.gotas){
      const u=(s-g.t)/g.d;if(u<=0)continue;
      if(u<1){
        const en=n=>{const o=1-(1-n)**1.8;return[g.x0+(g.x1-g.x0)*o,g.y0+(g.y1-g.y0)*o-4*g.alto*o*(1-o)];};
        const [a,c]=en(u),[a2,c2]=en(Math.max(0,u-.12)),l=Math.hypot(a-a2,c-c2),es=1+Math.min(1.8,l/g.r*.5);
        sello(g.k,a,c,g.r*1.5*es,g.r*1.5/Math.sqrt(es),Math.atan2(c-c2,a-a2));
      }else{const v=entre(0,.14,s-g.t-g.d);sello(2,g.x1,g.y1,g.r*1.5+(g.R*1.7-g.r*1.5)*(1-(1-v)**2));}
    }
    const G=H*5.4;
    for(const g of P.sueltas){const u=s-g.t;if(u<=0)continue;const X=g.x+g.vx*u,Y=g.y+g.vy*u+G*u*u*.5;if(Y>H+60)continue;
      const vy=g.vy+G*u,l=Math.hypot(g.vx,vy)/W,es=1+Math.min(.9,l*.4),r=g.r*1.9*Math.min(1,u*14);sello(g.k,X,Y,r*es,r/Math.sqrt(es),Math.atan2(vy,g.vx));}
    const resta=(W<700?7:13)*(1-suave(entre(.82,1.22,s))),llena=entre(1.08,1.22,s);
    gl.activeTexture(gl.TEXTURE0);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,d);
    gl.uniform1f(U.t,3+s);gl.uniform1f(U.resta,resta);gl.uniform1f(U.llena,llena);gl.uniform1f(U.brilla,1-suave(entre(1.3,1.7,s)));
    gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);gl.drawArrays(gl.TRIANGLES,0,3);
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
    if(P){const p=P;requestAnimationFrame(()=>{p.c.remove();const x=p.gl.getExtension('WEBGL_lose_context');if(x)x.loseContext();});}
  }
  function cuadro(ahora){
    if(listo)return;
    t0=t0||ahora;const s=(ahora-t0)/1000,p=pose(s);
    if(s>=TOTAL){terminar();return;}
    cara.style.transform=`translate(${p.x.toFixed(2)}px,${p.y.toFixed(2)}px) rotate(${p.g.toFixed(3)}deg) scale(${(1/Math.sqrt(p.e)).toFixed(4)},${p.e.toFixed(4)})`;
    cara.classList.toggle('ojos-cerrados',s>GOLPE-.02&&s<GOLPE+.17);
    while(i<OJOS.length&&s>=OJOS[i][0])OJOS[i++][1]();
    if(P)pintar(s);
    requestAnimationFrame(cuadro);
  }
  function arrancar(){
    if(scrollY>innerHeight*.4){fin();return;}
    medir();preparar();
    if(P){pintar(0);hero.append(P.c);}
    else{ // sin pintura: cada línea sale de atrás de la cabeza con el mismo golpe
      [...nombre.children].forEach((e,k)=>{const r=e.getBoundingClientRect(),x=cab.x+caja.left-(r.left+r.width/2),y=(cab.y+cab.h*.5+caja.top-(r.top+r.height/2))*.6,l=k?1:-1;
        e.animate([{opacity:0,transform:`translate(${x}px,${y}px) scale(.2,.5)`},{opacity:1,offset:.02,transform:`translate(${x}px,${y}px) scale(.2,.5)`,easing:'cubic-bezier(.16,.8,.3,1)'},{offset:.5,transform:`translateX(${l*W*.016}px) scale(1.08,.94)`,easing:'ease-in-out'},{offset:.76,transform:'scale(.985,1.015)',easing:'ease-in-out'},{opacity:1,transform:'none'}],{duration:680,delay:GOLPE*1000+k*50,fill:'backwards'});});
      nombre.style.visibility='visible';
    }
    hero.querySelectorAll('.hero-greeting,.hero-role,.hero-scroll,.hero-contact').forEach(x=>x.animate([{opacity:0},{opacity:1}],{duration:320,delay:1150,fill:'backwards'}));
    hero.classList.add('entrando');requestAnimationFrame(cuadro);
    // si cambia el tamaño o alguien ya abrió el menú, se corta y queda la portada
    addEventListener('resize',terminar,{once:true});cara.addEventListener('click',terminar,{once:true});
  }
  const cargada=new Promise(r=>{const n=()=>cara.classList.contains('avatar-ready')?r():cara.querySelector('.avatar-error')?r(1):requestAnimationFrame(n);n();});
  const tope=new Promise(r=>setTimeout(()=>r(1),2800));
  Promise.race([Promise.all([cargada,Promise.race([document.fonts.load('400 100px "Boldonse KM"','KEVIN'),new Promise(r=>setTimeout(r,900))])]).then(a=>a[0]),tope]).then(falla=>falla?fin():arrancar()).catch(e=>{console.warn(e);terminar();});
})();
