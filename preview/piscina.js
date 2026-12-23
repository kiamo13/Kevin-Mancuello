// Cierre: una piscina de pintura plana, vista de frente. HABLEMOS flota entero encima y se refleja en ella; cada letra sube y baja con la onda.
// El cursor (o el dedo) empuja la pintura, espesa: la levanta por delante, se le pega y vuelve despacio.
// Sin WebGL2 quedan el fondo plano y el texto de siempre; con movimiento reducido, un cuadro quieto.
(()=>{
  const pie=document.querySelector('.footer'),palabra=pie&&pie.querySelector('.footer-email');
  if(!palabra)return;
  // con el mouse o el dedo el foco se suelta: si no, el recuadro aparece al volver de WhatsApp
  palabra.addEventListener('click',e=>{if(e.detail)palabra.blur();});
  const lienzo=document.createElement('canvas');lienzo.className='piscina';lienzo.setAttribute('aria-hidden','true');
  const gl=lienzo.getContext('webgl2',{alpha:false,antialias:false});
  if(!gl)return;
  const quieto=matchMedia('(prefers-reduced-motion: reduce)').matches,N=6,X=256,L=12;
  const VERT='#version 300 es\nin vec2 a;void main(){gl_Position=vec4(a,0.,1.);}';
  const FRAG=`#version 300 es
precision highp float;
uniform sampler2D letras,nivel;uniform vec2 tam;uniform float esc,t,em,base,fondo,flecha;uniform vec4 gotas[${N}];uniform vec2 letra[${L}];out vec4 sale;
float une(float a,float b,float k){float h=max(k-abs(a-b),0.)/k;return min(a,b)-h*h*k*.25;}
// cuánto sube cada letra: se mueve entera, sin deformarse. Las pares y las impares van en canales aparte, así dos vecinas no se cortan
float sube(float x,int par){float s=0.,c=1e6;for(int i=par;i<${L};i+=2){float e=abs(x-letra[i].x);if(e<c){c=e;s=letra[i].y;}}return s;}
void main(){
  vec2 p=vec2(gl_FragCoord.x,tam.y*esc-gl_FragCoord.y)/esc;
  float sup=texture(nivel,vec2(p.x/tam.x,.5)).r,d=sup-p.y;                  // d: distancia a la superficie, negativa adentro
  for(int i=0;i<${N};i++)if(gotas[i].z>0.)d=une(d,length(p-gotas[i].xy)-gotas[i].z,em*.3);
  float w=max(fwidth(d),1e-3)*.75,hondo=smoothstep(w,-w,d);
  vec3 lima=vec3(.518,1.,0.),verde=vec3(.337,.82,0.);
  vec3 c=mix(lima,verde,hondo);
  // el reflejo: la misma palabra dada vuelta y aplastada, cortada por la onda
  float y=p.y-sup,onda=sin(y/em*34.-t*1.5)*em*.012*smoothstep(0.,em*.12,y),x=p.x+onda+em*.01*sin(t*.6);
  float eco=y>0.?dot(texture(letras,vec2(x,base-em*.03-y*em*.70/fondo)/tam).rb,vec2(1.)):0.;
  c=mix(c,vec3(.243,.643,.0),min(eco,1.)*hondo);
  vec4 a=texture(letras,(p+vec2(0.,sube(p.x,0)))/tam),b=texture(letras,(p+vec2(0.,sube(p.x,1)))/tam);
  c=mix(c,vec3(.137,.122,.275),max(a.r,b.b));c=mix(c,vec3(.431,.247,1.),mix(a.g,b.g,flecha));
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
  const U={};for(const n of ['letras','nivel','tam','esc','t','em','base','fondo','flecha','gotas','letra'])U[n]=gl.getUniformLocation(prog,n);
  [0,1].forEach(i=>{gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());
    for(const [k,v] of [[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,k,v);});
  gl.uniform1i(U.letras,0);gl.uniform1i(U.nivel,1);

  let W=0,H=0,esc=1,tope=2,em=100,linea=0,cajas=[],listo=false;
  function medir(){
    const caja=pie.getBoundingClientRect();
    W=Math.round(caja.width);H=Math.round(caja.height);
    esc=Math.min(tope,devicePixelRatio||1,Math.sqrt(3.4e6/(W*H)));
    lienzo.width=Math.round(W*esc);lienzo.height=Math.round(H*esc);gl.viewport(0,0,lienzo.width,lienzo.height);
    // la palabra se dibuja letra por letra en el mismo lugar que ocupa el texto real
    const m=document.createElement('canvas');m.width=lienzo.width;m.height=lienzo.height;
    const x=m.getContext('2d'),est=getComputedStyle(palabra),nodo=palabra.firstChild,rango=document.createRange();
    em=parseFloat(est.fontSize);
    x.fillStyle='#000';x.fillRect(0,0,m.width,m.height);x.scale(m.width/W,m.height/H);
    x.font=est.fontWeight+' '+em+'px '+est.fontFamily;x.globalCompositeOperation='lighter';
    const alza=x.measureText('H').fontBoundingBoxAscent;let o=null,base=0;cajas=[];
    [...nodo.data].forEach((l,i)=>{
      rango.setStart(nodo,i);rango.setEnd(nodo,i+1);const r=rango.getBoundingClientRect();
      base=r.top-caja.top+alza;x.fillStyle=i%2?'#00f':'#f00';x.fillText(l,r.left-caja.left,base);cajas.push([r.left-caja.left,r.right-caja.left]);
      if(l==='O'){o=r.left-caja.left+x.measureText('O').width/2;gl.uniform1f(U.flecha,i%2);}
    });
    if(o){
      const a=em*.095,y=base-em*.35;x.globalCompositeOperation='source-over';x.strokeStyle='#0f0';x.lineWidth=em*.036;x.beginPath();
      x.moveTo(o-a,y+a);x.lineTo(o+a,y-a);x.moveTo(o-a*.55,y-a);x.lineTo(o+a,y-a);x.lineTo(o+a,y+a*.55);x.stroke();
    }
    gl.activeTexture(gl.TEXTURE0);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,m);
    gl.uniform2f(U.tam,W,H);gl.uniform1f(U.esc,lienzo.width/W);gl.uniform1f(U.em,em);
    linea=base-em*.03;gl.uniform1f(U.base,base);
    // el reflejo entra entero entre la palabra y los enlaces
    gl.uniform1f(U.fondo,Math.min(em*.34,Math.max(em*.12,pie.querySelector('.footer-links').getBoundingClientRect().top-caja.top-base-em*.04)));
    listo=true;
  }
  // la superficie: una fila de columnas espesas. h es cuánto sube cada una, en partes del cuerpo de la letra
  const letras=new Float32Array(L*2),h=new Float32Array(X),v=new Float32Array(X),nivel=new Float32Array(X);
  // la pintura pegada al cursor: una cadena de puntos con peso; el primero lo persigue y cada uno sigue al anterior
  const cola=Array.from({length:N},()=>({x:0,y:0,vx:0,vy:0,r:0})),plano=new Float32Array(N*4);
  let meta=null,carga=0;
  function paso(){ // un sesentavo de segundo
    for(let i=0;i<X;i++)v[i]=(v[i]+.16*((i?h[i-1]:h[i])+(i<X-1?h[i+1]:h[i])-2*h[i])-.0022*h[i])*.965;
    for(let i=0;i<X;i++)h[i]+=v[i];
    if(!meta)return;
    carga*=.975;
    cola.forEach((c,i)=>{
      const a=i?cola[i-1]:meta,f=i?.2:.07,r=i?.6:.80;
      c.vx=(c.vx+(a.x-c.x)*f)*r;c.vy=(c.vy+(a.y-c.y)*f)*r;c.x+=c.vx;c.y+=c.vy;
      c.r=em*(.075-.006*i)*Math.min(1,carga*1.6);
    });
    const c=cola[0],cerca=Math.exp(-(((c.y-linea)/(em*.55))**2)),s=c.vx/em,q=c.vy/em;
    for(let i=0;i<X;i++){const u=((i+.5)/X*W-c.x)/(em*.3),g=Math.exp(-u*u*.5)*cerca;v[i]+=g*Math.max(-.02,Math.min(.02,u*s*.16-q*.12));}
    if(carga<.03)meta=null;
  }
  function pintar(t){
    for(let i=0;i<X;i++){const x=(i+.5)/X*W/em;nivel[i]=linea-em*(h[i]+.03*Math.sin(x*1.5+t*.7)+.018*Math.sin(x*2.9-t*.5+1.));}
    gl.activeTexture(gl.TEXTURE1);gl.texImage2D(gl.TEXTURE_2D,0,gl.R16F,X,1,0,gl.RED,gl.FLOAT,nivel);
    // cada letra descansa sobre el promedio de la onda que tiene debajo
    for(let i=0;i<L;i++){const c=cajas[i];if(!c){letras[i*2]=1e6;continue;}
      const a=Math.max(0,Math.floor(c[0]/W*X)),b=Math.min(X-1,Math.ceil(c[1]/W*X));let s=0;for(let k=a;k<=b;k++)s+=nivel[k];
      letras[i*2]=(c[0]+c[1])/2;letras[i*2+1]=linea-s/(b-a+1);}
    gl.uniform2fv(U.letra,letras);
    cola.forEach((c,i)=>{plano[i*4]=c.x;plano[i*4+1]=c.y;plano[i*4+2]=meta?c.r:0;});
    gl.uniform4fv(U.gotas,plano);gl.uniform1f(U.t,t);gl.drawArrays(gl.TRIANGLES,0,3);
  }

  let raf=0,ult=0,resto=0,visible=false,tiempo=20,lentos=0;
  function cuadro(ahora){
    raf=visible?requestAnimationFrame(cuadro):0;
    const ms=ult?Math.max(0,Math.min(50,ahora-ult)):16;ult=ahora;
    // si la placa no llega, baja la resolución antes que la fluidez
    lentos=ms>26?lentos+1:Math.max(0,lentos-.5);
    if(lentos>24&&tope>.8){tope=Math.max(.75,esc*.75);lentos=0;medir();}
    resto+=ms;let n=0;while(resto>=15&&n++<3){paso();resto-=16.667;}
    if(n>=3)resto=0;
    tiempo+=ms/1000;pintar(tiempo);
  }
  const mover=(x,y)=>{
    if(!visible||!listo)return;
    const r=pie.getBoundingClientRect(),a={x:x-r.left,y:y-r.top};
    if(a.y<0)return;
    if(!meta)cola.forEach(c=>{c.x=a.x;c.y=a.y;c.vx=c.vy=0;});
    else carga=Math.min(1,carga+Math.hypot(a.x-meta.x,a.y-meta.y)/(em*.6));
    meta=a;
  };
  function vivir(){
    if(quieto){new ResizeObserver(()=>{medir();pintar(tiempo);}).observe(pie);return;}
    addEventListener('pointermove',e=>{if(e.pointerType!=='touch')mover(e.clientX,e.clientY)},{passive:true});
    addEventListener('touchmove',e=>mover(e.touches[0].clientX,e.touches[0].clientY),{passive:true});
    pie.addEventListener('pointerdown',e=>{mover(e.clientX,e.clientY);carga=1;});
    new ResizeObserver(()=>{const r=pie.getBoundingClientRect();if(Math.round(r.width)!==W||Math.round(r.height)!==H){medir();pintar(tiempo);}}).observe(pie);
    new IntersectionObserver(e=>{visible=e[e.length-1].isIntersecting;if(visible&&!raf){ult=0;raf=requestAnimationFrame(cuadro);}},{rootMargin:'80px'}).observe(pie);
  }
  lienzo.addEventListener('webglcontextlost',()=>{visible=false;pie.classList.remove('con-piscina');lienzo.remove();});
  document.fonts.load('400 100px "Boldonse KM"').then(()=>{pie.prepend(lienzo);pie.classList.add('con-piscina');medir();pintar(tiempo);vivir();});
})();
