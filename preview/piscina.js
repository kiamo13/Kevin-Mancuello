// Cierre: una piscina de pintura espesa. HABLEMOS flota sobre pintura verde: el cursor (o el dedo) la arrastra con inercia, deja un surco
// que se cierra despacio y levanta la pintura delante,
// y las letras se mecen sin perder la forma. Sin WebGL2 quedan el fondo plano y el texto de siempre; con movimiento reducido, un cuadro quieto.
(()=>{
  const pie=document.querySelector('.footer'),palabra=pie&&pie.querySelector('.footer-email');
  if(!palabra)return;
  // con el mouse o el dedo el foco se suelta: si no, el recuadro aparece al volver de WhatsApp
  palabra.addEventListener('click',e=>{if(e.detail)palabra.blur();});
  const lienzo=document.createElement('canvas');lienzo.className='piscina';lienzo.setAttribute('aria-hidden','true');
  const gl=lienzo.getContext('webgl2',{alpha:false,antialias:false,powerPreference:'high-performance'});
  if(!gl)return;
  const quieto=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const VERT='#version 300 es\nin vec2 a;void main(){gl_Position=vec4(a,0.,1.);}';
  const FRAG=`#version 300 es
precision highp float;
uniform sampler2D campo,letras,volumen;uniform vec2 tam;uniform float esc,t,suelo,em;uniform vec2 malla;uniform vec4 frase;out vec4 sale;
// interpolación cúbica: la malla es gruesa y así no se le ven las celdas
vec4 suave(vec2 uv){
  vec2 x=uv*malla-.5,f=fract(x);x-=f;
  vec2 w0=f*f*f*-1./6.+f*f*.5-f*.5+1./6.,w1=f*f*f*.5-f*f+2./3.,w3=f*f*f/6.,w2=1.-w0-w1-w3;
  vec2 g0=w0+w1,g1=w2+w3,a=(x-.5+w1/g0)/malla,b=(x+1.5+w3/g1)/malla;
  return g0.y*(g0.x*texture(campo,a)+g1.x*texture(campo,vec2(b.x,a.y)))+g1.y*(g0.x*texture(campo,vec2(a.x,b.y))+g1.x*texture(campo,b));
}
float bulto(vec2 q){return texture(volumen,q/tam).r;}
// pliegues lentos de la pintura
float pliegue(vec2 p){
  p/=520.;p+=.35*vec2(sin(p.y*2.1+t*.21),cos(p.x*1.7-t*.17));
  p+=.22*vec2(sin(p.y*3.7-t*.26+1.3),cos(p.x*3.1+t*.19));
  return sin(p.x*2.6+p.y*3.4+t*.16)*.5+sin(p.x*-2.2+p.y*4.6-t*.12+2.)*.32;
}
void main(){
  vec2 p=vec2(gl_FragCoord.x,tam.y*esc-gl_FragCoord.y)/esc;
  vec4 s=suave(p/tam);
  vec2 q=p+s.zw;
  // la pintura verde se revuelve entera; las letras solo se mecen con la onda, con tope, para no perder la forma
  vec2 onda=s.xy*em*.16+em*.006*vec2(sin(p.y/em*2.3+t*.9),sin(p.x/em*1.7+t*1.1));
  vec2 r=p+onda*em*.014/(em*.014+length(onda));
  float borde=smoothstep(0.,110.,p.y),calma=mix(1.,.3,smoothstep(suelo-50.,suelo+30.,p.y));
  float e=3.,f0=pliegue(q),am=50.*borde*calma;
  vec2 g=s.xy*(.35+.65*borde)+vec2(pliegue(q+vec2(e,0.))-f0,pliegue(q+vec2(0.,e))-f0)/e*am*(1.-.8*texture(letras,r/tam).r);
  float u=em*.012+2.;
  vec2 rel=vec2(bulto(r+vec2(u,0.))-bulto(r-vec2(u,0.)),bulto(r+vec2(0.,u))-bulto(r-vec2(0.,u)));
  g-=rel*.42;
  vec3 n=normalize(vec3(-g,1.));vec2 v=2.*n.z*n.xy;
  // la pintura oscura se hunde antes de llegar a los textos: los enlaces y la frase siempre se leen
  vec2 c0=(frase.xy+frase.zw)*.5,mf=abs(p-c0)-(frase.zw-frase.xy)*.5;
  vec2 m=texture(letras,r/tam).rg*(1.-smoothstep(suelo-26.,suelo-4.,p.y))*smoothstep(2.,22.,max(mf.x,mf.y));
  float luz=dot(n.xy,normalize(vec2(-.55,-.83)));
  vec3 verde=vec3(.518,1.,0.),plum=vec3(.137,.122,.275);
  verde=mix(verde,vec3(.19,.62,.0),clamp(-luz*1.5,0.,.85));verde=mix(verde,vec3(.74,1.,.36),clamp(luz*1.3,0.,.7));
  plum=mix(plum,vec3(.07,.055,.17),clamp(-luz*1.1,0.,1.));plum=mix(plum,vec3(.27,.21,.62),clamp(luz*.75,0.,.6));
  vec3 c=mix(mix(verde,plum,m.r),vec3(.431,.247,1.),m.g);
  // reflejo de una ventana larga: es lo que hace que se lea como pintura fresca
  vec2 k=mat2(.83,.55,-.55,.83)*v;
  float brillo=smoothstep(.27,.335,-k.y)*(1.-smoothstep(.34,.60,-k.y))*(1.-smoothstep(.3,.6,abs(k.x)));
  brillo+=.3*smoothstep(.34,.39,k.y)*(1.-smoothstep(.4,.62,k.y))*(1.-smoothstep(.16,.36,abs(k.x)));
  c=mix(c,mix(vec3(.93,1.,.78),vec3(.72,.66,1.),m.r),brillo*mix(.92,.5,m.r)*calma);
  sale=vec4(c,1.);
}`;
  const prog=gl.createProgram();
  for(const [tipo,src] of [[gl.VERTEX_SHADER,VERT],[gl.FRAGMENT_SHADER,FRAG]]){
    const s=gl.createShader(tipo);gl.shaderSource(s,src);gl.compileShader(s);
    if(!gl.getShaderParameter(s,gl.COMPILE_STATUS)){console.warn('sombreador',gl.getShaderInfoLog(s));return;}
    gl.attachShader(prog,s);
  }
  gl.linkProgram(prog);if(!gl.getProgramParameter(prog,gl.LINK_STATUS))return;
  gl.useProgram(prog);
  gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
  const at=gl.getAttribLocation(prog,'a');gl.enableVertexAttribArray(at);gl.vertexAttribPointer(at,2,gl.FLOAT,false,0,0);
  const U={};for(const n of ['campo','letras','volumen','tam','esc','t','suelo','em','malla','frase'])U[n]=gl.getUniformLocation(prog,n);
  const textura=(i,min)=>{const x=gl.createTexture();gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,x);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,min);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);};
  textura(0,gl.LINEAR);textura(1,gl.LINEAR);textura(2,gl.LINEAR);gl.uniform1i(U.campo,0);gl.uniform1i(U.letras,1);gl.uniform1i(U.volumen,2);

  let W=0,H=0,esc=1,tope=2,C=8,X=0,Y=0,h,hv,vx,vy,dx,dy,nx,ny,ux,uy,paleta=null,datos,centro={x:0,y:0},em=100,listo=false;
  function medir(){
    const caja=pie.getBoundingClientRect();
    W=Math.round(caja.width);H=Math.round(caja.height);
    esc=Math.min(tope,devicePixelRatio||1,Math.sqrt(3.4e6/(W*H)));
    lienzo.width=Math.round(W*esc);lienzo.height=Math.round(H*esc);gl.viewport(0,0,lienzo.width,lienzo.height);
    C=Math.sqrt(W*H/15000);X=Math.ceil(W/C);Y=Math.ceil(H/C);
    const nuevo=()=>new Float32Array(X*Y);
    h=nuevo();hv=nuevo();vx=nuevo();vy=nuevo();dx=nuevo();dy=nuevo();nx=nuevo();ny=nuevo();ux=nuevo();uy=nuevo();datos=new Float32Array(X*Y*4);
    // la palabra se dibuja letra por letra en el mismo lugar que ocupa el texto real
    const m=document.createElement('canvas');m.width=lienzo.width;m.height=lienzo.height;
    const x=m.getContext('2d'),est=getComputedStyle(palabra),nodo=palabra.firstChild,rango=document.createRange();
    em=parseFloat(est.fontSize);
    x.fillStyle='#000';x.fillRect(0,0,m.width,m.height);x.scale(m.width/W,m.height/H);
    x.font=est.fontWeight+' '+em+'px '+est.fontFamily;x.fillStyle='#f00';
    const alza=x.measureText('H').fontBoundingBoxAscent;let o=null,base=0;
    [...nodo.data].forEach((l,i)=>{
      rango.setStart(nodo,i);rango.setEnd(nodo,i+1);const r=rango.getBoundingClientRect();
      base=r.top-caja.top+alza;x.fillText(l,r.left-caja.left,base);
      if(l==='O')o=r.left-caja.left+x.measureText('O').width/2;
    });
    centro={x:o||W/2,y:base-em*.35};
    if(o){
      const a=em*.095;x.strokeStyle='#0f0';x.lineWidth=em*.036;x.beginPath();
      x.moveTo(o-a,centro.y+a);x.lineTo(o+a,centro.y-a);x.moveTo(o-a*.55,centro.y-a);x.lineTo(o+a,centro.y-a);x.lineTo(o+a,centro.y+a*.55);x.stroke();
    }
    gl.activeTexture(gl.TEXTURE1);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,m);
    volumen(m);
    gl.uniform2f(U.tam,W,H);gl.uniform1f(U.esc,lienzo.width/W);gl.uniform1f(U.em,em);gl.uniform2f(U.malla,X,Y);
    gl.uniform1f(U.suelo,pie.querySelector('.footer-links').getBoundingClientRect().top-caja.top);
    const f=pie.querySelector('.footer-available'),rf=document.createRange();rf.selectNodeContents(f);const q=rf.getBoundingClientRect();
    gl.uniform4f(U.frase,q.left-caja.left,q.top-caja.top,q.right-caja.left,q.bottom-caja.top);
    listo=true;
  }
  // versión difusa de las letras: de su pendiente sale el espesor de la pintura
  function volumen(m){
    const w=Math.ceil(W/3),l=Math.ceil(H/3),c=document.createElement('canvas');c.width=w;c.height=l;
    const x=c.getContext('2d',{willReadFrequently:true});x.imageSmoothingQuality='high';x.drawImage(m,0,0,w,l);
    const px=x.getImageData(0,0,w,l).data,n=Math.max(1,Math.round(em*.0055));let a=new Float32Array(w*l),b=new Float32Array(w*l);
    for(let i=0;i<a.length;i++)a[i]=px[i*4]+px[i*4+1]*.6;
    const pasar=(o,d,largo,otro,p,q)=>{for(let j=0;j<otro;j++){let s=0;for(let i=-n;i<=n;i++)s+=o[j*q+Math.max(0,i)*p];
      for(let i=0;i<largo;i++){d[j*q+i*p]=s/(2*n+1);s+=o[j*q+Math.min(largo-1,i+n+1)*p]-o[j*q+Math.max(0,i-n)*p];}}};
    for(let k=0;k<2;k++){pasar(a,b,w,l,1,w);pasar(b,a,l,w,w,1);}
    gl.activeTexture(gl.TEXTURE2);gl.pixelStorei(gl.UNPACK_ALIGNMENT,1);
    gl.texImage2D(gl.TEXTURE_2D,0,gl.R16F,w,l,0,gl.RED,gl.FLOAT,a.map(v=>v/255));
  }
  const zona=(x,y,r,f)=>{ // recorre las celdas alrededor de un punto en px
    const a=x/C-.5,b=y/C-.5,q=r/C,n=Math.ceil(q*2.6);
    for(let j=Math.max(0,Math.floor(b-n));j<=Math.min(Y-1,b+n);j++)for(let i=Math.max(0,Math.floor(a-n));i<=Math.min(X-1,a+n);i++){
      const u=i-a,v=j-b;f(j*X+i,u/q,v/q,Math.exp(-(u*u+v*v)/(2*q*q)));
    }
  };
  const gota=(x,y,r,fuerza)=>zona(x,y,r,(k,u,v,g)=>{h[k]-=fuerza*g*(1-(u*u+v*v)*.5)});
  // empujar la pintura: la corriente vuelve por los costados, así se forman remolinos y no un simple estirón
  function empujar(x,y,mx,my){
    const r=Math.max(30,em*.2),s=Math.hypot(mx,my),lim=Math.min(1,34/(s||1));mx*=lim;my*=lim;
    zona(x,y,r,(k,u,v,g)=>{vx[k]+=g*(mx*(1-v*v)+my*u*v)*.17;vy[k]+=g*(my*(1-u*u)+mx*u*v)*.17;h[k]+=g*((mx*u+my*v)*.11-s*lim*.04);});
  }
  function remolino(x,y,r,ang){
    zona(x,y,r,(k,u,v,g)=>{const a=ang*g,c=Math.cos(a)-1,s=Math.sin(a);dx[k]+=(u*c-v*s)*r;dy[k]+=(u*s+v*c)*r;});
  }
  const leer=(A,x,y)=>{
    x=x<0?0:x>X-1.001?X-1.001:x;y=y<0?0:y>Y-1.001?Y-1.001:y;const i=x|0,j=y|0,f=x-i,g=y-j,k=j*X+i;
    return (A[k]*(1-f)+A[k+1]*f)*(1-g)+(A[k+X]*(1-f)+A[k+X+1]*f)*g;
  };
  function paso(){ // un sesentavo de segundo
    if(paleta){ // la paleta persigue al cursor con peso: arranca tarde y sigue de largo
      const p=paleta,ax=(p.tx-p.x)*.055,ay=(p.ty-p.y)*.055;p.vx=(p.vx+ax)*.80;p.vy=(p.vy+ay)*.80;
      const n=Math.min(4,Math.ceil(Math.hypot(p.vx,p.vy)/(em*.08+4)));
      for(let i=0;i<n;i++){p.x+=p.vx/n;p.y+=p.vy/n;empujar(p.x,p.y,p.vx/n,p.vy/n);}
      if(Math.hypot(p.vx,p.vy)<.05&&Math.hypot(p.tx-p.x,p.ty-p.y)<1)paleta=null;
    }
    // la superficie: casi sin rebote, un surco tarda unos tres segundos en cerrarse
    for(let j=0;j<Y;j++)for(let i=0;i<X;i++){
      const k=j*X+i,a=h[k];
      hv[k]=(hv[k]+.075*((i?h[k-1]:a)+(i<X-1?h[k+1]:a)+(j?h[k-X]:a)+(j<Y-1?h[k+X]:a)-4*a)-.0009*a)*.90;
    }
    for(let k=0;k<h.length;k++)h[k]+=hv[k];
    // la corriente se contagia a la pintura vecina y se apaga despacio; el dibujo de los pliegues casi no vuelve atrás
    for(let j=0;j<Y;j++)for(let i=0;i<X;i++){
      const k=j*X+i,o=i?k-1:k,e=i<X-1?k+1:k,n=j?k-X:k,s=j<Y-1?k+X:k,a=vx[k],b=vy[k];
      ux[k]=(a+(vx[o]+vx[e]+vx[n]+vx[s]-4*a)*.16)*.958;uy[k]=(b+(vy[o]+vy[e]+vy[n]+vy[s]-4*b)*.16)*.958;
      if(a*a+b*b>1e-4){const x=i-a/C,y=j-b/C;nx[k]=leer(dx,x,y)-a;ny[k]=leer(dy,x,y)-b;}else{nx[k]=dx[k];ny[k]=dy[k];}
      nx[k]=(nx[k]+(dx[o]+dx[e]+dx[n]+dx[s]-4*dx[k])*.05)*.994;ny[k]=(ny[k]+(dy[o]+dy[e]+dy[n]+dy[s]-4*dy[k])*.05)*.994;
    }
    [dx,nx]=[nx,dx];[dy,ny]=[ny,dy];[vx,ux]=[ux,vx];[vy,uy]=[uy,vy];
  }
  function pintar(t){
    for(let j=0;j<Y;j++)for(let i=0;i<X;i++){
      const k=j*X+i,q=k*4;
      datos[q]=(h[i<X-1?k+1:k]-h[i?k-1:k])*.5;datos[q+1]=(h[j<Y-1?k+X:k]-h[j?k-X:k])*.5;datos[q+2]=dx[k];datos[q+3]=dy[k];
    }
    gl.activeTexture(gl.TEXTURE0);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA16F,X,Y,0,gl.RGBA,gl.FLOAT,datos);
    gl.uniform1f(U.t,t);gl.drawArrays(gl.TRIANGLES,0,3);
  }

  let raf=0,ult=0,resto=0,visible=false,tiempo=20,arriba=null,puntero=null,proxima=0,entro=false,lentos=0;
  function cuadro(ahora){
    raf=visible?requestAnimationFrame(cuadro):0;
    const ms=ult?Math.max(0,Math.min(50,ahora-ult)):16;ult=ahora;
    // si la placa no llega, baja la resolución antes que la fluidez
    lentos=ms>26?lentos+1:Math.max(0,lentos-.5);
    if(lentos>24&&tope>.8){tope=Math.max(.75,esc*.75);lentos=0;const g=[h,hv,vx,vy,dx,dy];medir();[h,hv,vx,vy,dx,dy]=g;}
    const r=pie.getBoundingClientRect();
    if(arriba!==null){const s=Math.max(-60,Math.min(60,r.top-arriba));if(Math.abs(s)>1)for(let i=0;i<X;i++){const o=.6+.4*Math.sin(i/X*9+tiempo);for(let j=0;j<4;j++)h[j*X+i]+=s*.011*o;}}
    arriba=r.top;
    if(!entro&&r.top<innerHeight*.55){entro=true;const b=palabra.getBoundingClientRect(),y=centro.y;
      for(let i=0;i<5;i++)remolino(b.left-r.left+b.width*(.1+.2*i),y+(i%2?1:-1)*em*.12,Math.min(b.width*.13,em*.5),(i%2?-1:1)*1.5);
      proxima=ahora+2600;}
    if(entro&&ahora>proxima){gota(centro.x,centro.y,Math.max(11,em*.06),5);proxima=ahora+5200;}
    resto+=ms;let n=0;while(resto>=15&&n++<3){paso();resto-=16.667;}
    if(n>=3)resto=0;
    tiempo+=ms/1000;pintar(tiempo);
  }
  const mover=(x,y)=>{
    if(!visible||!listo)return;
    const r=pie.getBoundingClientRect(),a={x:x-r.left,y:y-r.top,t:performance.now()};
    if(a.y>0){
      if(!paleta||!puntero||a.t-puntero.t>400)paleta={x:a.x,y:a.y,vx:0,vy:0,tx:a.x,ty:a.y};
      else{paleta.tx=a.x;paleta.ty=a.y;}
    }
    puntero=a;
  };
  function vivir(){
    if(quieto){new ResizeObserver(()=>{medir();pintar(tiempo);}).observe(pie);return;}
    addEventListener('pointermove',e=>{if(e.pointerType!=='touch')mover(e.clientX,e.clientY)},{passive:true});
    addEventListener('touchmove',e=>mover(e.touches[0].clientX,e.touches[0].clientY),{passive:true});
    pie.addEventListener('pointerdown',e=>{const r=pie.getBoundingClientRect();gota(e.clientX-r.left,e.clientY-r.top,Math.max(16,em*.12),8);});
    new ResizeObserver(()=>{const r=pie.getBoundingClientRect();if(Math.round(r.width)!==W||Math.round(r.height)!==H){medir();pintar(tiempo);}}).observe(pie);
    new IntersectionObserver(e=>{visible=e[e.length-1].isIntersecting;arriba=null;if(visible&&!raf){ult=0;raf=requestAnimationFrame(cuadro);}},{rootMargin:'80px'}).observe(pie);
  }
  lienzo.addEventListener('webglcontextlost',()=>{visible=false;pie.classList.remove('con-piscina');lienzo.remove();});
  document.fonts.load('400 100px "Boldonse KM"').then(()=>{pie.prepend(lienzo);pie.classList.add('con-piscina');medir();pintar(tiempo);vivir();});
})();
