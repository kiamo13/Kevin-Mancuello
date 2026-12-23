// Cierre: una piscina de pintura plana, vista desde arriba. HABLEMOS flota acostado sobre la superficie, con su sombra al lado, y de la palabra
// salen ondas de línea. El cursor (o el dedo) surca la pintura, espesa: abre ondas alrededor y las letras se corren con la corriente, enteras.
// Sin WebGL2 quedan el fondo plano y el texto de siempre; con movimiento reducido, un cuadro quieto.
(()=>{
  const pie=document.querySelector('.footer'),palabra=pie&&pie.querySelector('.footer-email');
  if(!palabra)return;
  // con el mouse o el dedo el foco se suelta: si no, el recuadro aparece al volver de WhatsApp
  palabra.addEventListener('click',e=>{if(e.detail)palabra.blur();});
  const lienzo=document.createElement('canvas');lienzo.className='piscina';lienzo.setAttribute('aria-hidden','true');
  const gl=lienzo.getContext('webgl2',{alpha:false,antialias:false});
  if(!gl)return;
  const quieto=matchMedia('(prefers-reduced-motion: reduce)').matches,L=12,N=40;
  const VERT='#version 300 es\nin vec2 a;void main(){gl_Position=vec4(a,0.,1.);}';
  const FRAG=`#version 300 es
precision highp float;
uniform sampler2D letras,estela,lejos;uniform vec2 tam;uniform float esc,t,em,ola,flecha,borde;uniform vec2 letra[${L}];uniform vec3 mueve[${L}];out vec4 sale;
// lectura suave: sin esto, las líneas muestran la grilla de la simulación
vec2 suave(sampler2D s,vec2 uv){
  vec2 n=vec2(textureSize(s,0)),q=uv*n-.5,f=fract(q),i=q-f;
  vec2 a=(1.-f)*(1.-f)*(1.-f)/6.,b=(4.-6.*f*f+3.*f*f*f)/6.,c=(1.+3.*f+3.*f*f-3.*f*f*f)/6.,d=f*f*f/6.,g=a+b,h=c+d;
  vec2 u=(i-.5+b/g)/n,v=(i+1.5+d/h)/n;
  return g.y*(g.x*texture(s,u).rg+h.x*texture(s,vec2(v.x,u.y)).rg)+h.y*(g.x*texture(s,vec2(u.x,v.y)).rg+h.x*texture(s,v).rg);
}
// cada letra se corre y gira entera, sin deformarse. Las pares y las impares van en canales aparte, así dos vecinas no se cortan
vec2 llega(vec2 p,int par){
  int k=par;float c=1e6;for(int i=par;i<${L};i+=2){float e=abs(p.x-letra[i].x-mueve[i].x);if(e<c){c=e;k=i;}}
  vec2 q=p-letra[k]-mueve[k].xy;float g=mueve[k].z,co=cos(g),se=sin(g);return (vec2(co*q.x+se*q.y,co*q.y-se*q.x)+letra[k])/tam;
}
void main(){
  vec2 p=vec2(gl_FragCoord.x,tam.y*esc-gl_FragCoord.y)/esc;
  vec2 e=suave(lejos,(p+borde)/(tam+2.*borde));float d=e.x;
  vec2 g=suave(estela,p/tam);float x=1./ola/esc;
  // ondas que nacen en el borde de la palabra y se afinan al alejarse; la estela del cursor las corta y, al apagarse, vuelven
  float f=e.y*smoothstep(.03,.10,d)*exp(-d*2.1)*mix(1.,smoothstep(0.,.10,g.x),smoothstep(0.,.35,g.y)),fase=abs(fract(d/.17-t*.16)-.5)*.17;
  float linea=clamp((f*.036-.010-fase)/x,0.,1.);
  float z=g.y*e.y;for(int i=0;i<3;i++)linea=max(linea,clamp((z*(.036-.011*float(i))-.003-abs(g.x+.105*float(i)))/x,0.,1.));
  vec3 c=mix(vec3(.518,1.,0.),vec3(.337,.82,0.),linea);
  vec2 s=p-em*vec2(.03,.045);
  c=mix(c,vec3(.243,.643,.0),max(texture(letras,llega(s,0)).r,texture(letras,llega(s,1)).b));
  vec4 a=texture(letras,llega(p,0)),b=texture(letras,llega(p,1));
  c=mix(c,vec3(.137,.122,.275),max(a.r,b.b));c=mix(c,vec3(.431,.247,1.),mix(a.g,b.g,flecha));
  sale=vec4(c,1.);
}`;
  // la estela del cursor: gotas que se abren y se funden en un solo contorno. r: distancia a ese contorno; g: cuánta fuerza le queda
  const ESTELA=`#version 300 es
precision highp float;
uniform vec2 tam,chico;uniform float em;uniform vec4 gotas[${N}];out vec4 sale;
void main(){
  vec2 p=gl_FragCoord.xy/chico*tam;float s=1e-9,w=0.;
  for(int i=0;i<${N};i++)if(gotas[i].w>0.){float e=exp(-16.*(length(p-gotas[i].xy)/em-gotas[i].z));s+=e;w+=e*gotas[i].w;}
  sale=vec4(min(1.,-log(s)/16.),w/s,0.,1.);
}`;
  const armar=frag=>{
    const g=gl.createProgram();gl.bindAttribLocation(g,0,'a');
    for(const [tipo,src] of [[gl.VERTEX_SHADER,VERT],[gl.FRAGMENT_SHADER,frag]]){
      const s=gl.createShader(tipo);gl.shaderSource(s,src);gl.compileShader(s);
      if(!gl.getShaderParameter(s,gl.COMPILE_STATUS)){console.warn('sombreador',gl.getShaderInfoLog(s));return null;}
      gl.attachShader(g,s);
    }
    gl.linkProgram(g);return gl.getProgramParameter(g,gl.LINK_STATUS)?g:null;
  };
  const prog=armar(FRAG),surco=armar(ESTELA);if(!prog||!surco)return;
  gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);
  const U={},V={};for(const n of ['letras','estela','lejos','tam','esc','t','em','ola','flecha','borde','letra','mueve'])U[n]=gl.getUniformLocation(prog,n);
  for(const n of ['tam','chico','em','gotas'])V[n]=gl.getUniformLocation(surco,n);
  gl.useProgram(prog);
  [0,1,2].forEach(i=>{gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());
    for(const [k,v] of [[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,k,v);});
  gl.uniform1i(U.letras,0);gl.uniform1i(U.estela,1);gl.uniform1i(U.lejos,2);

  const aparte=gl.getExtension('EXT_color_buffer_float')||gl.getExtension('EXT_color_buffer_half_float')?gl.createFramebuffer():null;

  let W=0,H=0,esc=1,tope=2,em=100,ola=170,cajas=[],listo=false,X=0,Y=0;
  function medir(){
    const caja=pie.getBoundingClientRect();
    W=Math.round(caja.width);H=Math.round(caja.height);
    esc=Math.min(tope,devicePixelRatio||1,Math.sqrt(3.4e6/(W*H)));
    lienzo.width=Math.round(W*esc);lienzo.height=Math.round(H*esc);gl.viewport(0,0,lienzo.width,lienzo.height);
    // la palabra se dibuja letra por letra en el mismo lugar que ocupa el texto real
    const m=document.createElement('canvas');m.width=lienzo.width;m.height=lienzo.height;
    const x=m.getContext('2d'),est=getComputedStyle(palabra),nodo=palabra.firstChild,rango=document.createRange();
    em=parseFloat(est.fontSize);ola=Math.max(em,170); // las ondas no se achican tanto como la letra en el celular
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
    gl.uniform2f(U.tam,W,H);gl.uniform1f(U.esc,lienzo.width/W);gl.uniform1f(U.em,em);gl.uniform1f(U.ola,ola);
    centros.fill(1e6);cajas.forEach((c,i)=>{if(i<L){centros[i*2]=(c[0]+c[1])/2;centros[i*2+1]=base-em*.35;}});gl.uniform2fv(U.letra,centros);
    distancias(m,o,base-em*.35);
    X=Math.round(W/Math.max(W,H)*320);Y=Math.round(H/Math.max(W,H)*320);
    gl.activeTexture(gl.TEXTURE1);gl.texImage2D(gl.TEXTURE_2D,0,gl.RG16F,X,Y,0,gl.RG,gl.FLOAT,new Float32Array(X*Y*2).fill(1).map((x,i)=>i%2?0:1));
    if(aparte){gl.bindFramebuffer(gl.FRAMEBUFFER,aparte);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,gl.getParameter(gl.TEXTURE_BINDING_2D),0);gl.bindFramebuffer(gl.FRAMEBUFFER,null);}
    listo=true;
  }
  const centros=new Float32Array(L*2);
  // a qué distancia de la palabra queda cada punto, desenfocada para que las ondas salgan redondas.
  // El segundo canal apaga las ondas de la palabra al llegar a los textos chicos, para que se lean limpios
  function distancias(m,o,yo){
    const borde=em*.5,A=W+2*borde,B=H+2*borde,e=Math.max(A,B)/360,a=Math.round(A/e),b=Math.round(B/e),n=a*b,c=document.createElement('canvas');c.width=a;c.height=b;
    const x=c.getContext('2d',{willReadFrequently:true});x.scale(a/A,b/B);x.translate(borde,borde);x.drawImage(m,0,0,W,H);
    if(o){x.fillStyle='#f00';x.beginPath();x.arc(o,yo,em*.22,0,7);x.fill();}
    const caja=pie.getBoundingClientRect();x.fillStyle='#0f0';
    pie.querySelectorAll('.footer-available,.footer-links,.footer-copyright').forEach(k=>{const r=k.getBoundingClientRect();x.fillRect(r.left-caja.left-4,r.top-caja.top-2,r.width+8,r.height+4);});
    const q=x.getImageData(0,0,a,b).data,D=Math.SQRT2;
    const [d,f]=[i=>q[i*4]+q[i*4+2]>110,i=>q[i*4+1]>110].map((hay,cual)=>{
      let d=new Float32Array(n);for(let i=0;i<n;i++)d[i]=hay(i)?0:1e4;
      const mira=(i,j,k)=>{if(d[j]+k<d[i])d[i]=d[j]+k;};
      for(let y=0;y<b;y++)for(let i=y*a,x=0;x<a;x++,i++){if(x)mira(i,i-1,1);if(y){mira(i,i-a,1);if(x)mira(i,i-a-1,D);if(x<a-1)mira(i,i-a+1,D);}}
      for(let y=b-1;y>=0;y--)for(let i=y*a+a-1,x=a-1;x>=0;x--,i--){if(x<a-1)mira(i,i+1,1);if(y<b-1){mira(i,i+a,1);if(x<a-1)mira(i,i+a+1,D);if(x)mira(i,i+a-1,D);}}
      const R=Math.max(1,Math.round((cual?ola*.02:em*.05)/e));
      for(let z=0;z<3;z++)for(const [paso,largo,otro,salto] of [[1,a,b,a],[a,b,a,1]]){
        const s=new Float32Array(n);
        for(let k=0;k<otro;k++){let t=0;const en=i=>d[k*salto+Math.max(0,Math.min(largo-1,i))*paso];
          for(let i=-R;i<=R;i++)t+=en(i);for(let i=0;i<largo;i++){s[k*salto+i*paso]=t/(2*R+1);t+=en(i+R+1)-en(i-R);}}
        d=s;
      }
      return d;
    });
    const s=new Float32Array(n*2);for(let i=0;i<n;i++){const u=Math.min(1,f[i]*e/(ola*.09));s[i*2]=d[i]*e/ola;s[i*2+1]=u*u*(3-2*u);}
    gl.uniform1f(U.borde,borde);
    gl.activeTexture(gl.TEXTURE2);gl.pixelStorei(gl.UNPACK_ALIGNMENT,1);gl.texImage2D(gl.TEXTURE_2D,0,gl.RG16F,a,b,0,gl.RG,gl.FLOAT,s);
  }
  // cuánto se corrió cada letra (x, y, giro) y a qué velocidad
  const corre=new Float32Array(L*3),vel=new Float32Array(L*3),mueve=new Float32Array(L*3);
  // las gotas de la estela: dónde cayó cada una, hace cuánto y con qué fuerza
  const gotas=Array.from({length:N},()=>({x:0,y:0,edad:9,peso:0})),plano=new Float32Array(N*4);
  let meta=null,cur={x:0,y:0,vx:0,vy:0},ultima=null,turno=0;
  const soltar=(x,y,peso)=>{Object.assign(gotas[turno++%N],{x,y,edad:0,peso});};
  function paso(){ // un sesentavo de segundo
    gotas.forEach(g=>{g.edad+=1/60;});
    if(meta){
      cur.vx=(cur.vx+(meta.x-cur.x)*.09)*.72;cur.vy=(cur.vy+(meta.y-cur.y)*.09)*.72;cur.x+=cur.vx;cur.y+=cur.vy;
      const r=Math.hypot(cur.vx,cur.vy)/ola;
      if(!ultima||Math.hypot(cur.x-ultima.x,cur.y-ultima.y)>ola*Math.max(.08,r*3)){if(r>.002)soltar(cur.x,cur.y,Math.min(1,.45+r*14));ultima={x:cur.x,y:cur.y};}
    }
    // el cursor arrastra las letras que tiene cerca y un resorte blando las devuelve
    for(let i=0;i<cajas.length&&i<L;i++){
      const u=(cur.x-centros[i*2])/em,w=(cur.y-centros[i*2+1])/em,c=meta?Math.exp(-(u*u*7+w*w*4)):0,a=cur.vx/em,b=cur.vy/em,n=i*3;
      [a*c*.012,b*c*.03,c*(u*b-w*a)*.05].forEach((e,k)=>{vel[n+k]=(vel[n+k]+e-corre[n+k]*.005)*.94;corre[n+k]+=vel[n+k];});
    }
  }
  function pintar(t){
    if(aparte){
      gotas.forEach((g,i)=>{const v=Math.max(0,1-g.edad/2.4);plano.set([g.x,g.y,.07+.37*(1-Math.exp(-g.edad*1.5)),g.peso*v*Math.min(1,g.edad*7)],i*4);});
      gl.bindFramebuffer(gl.FRAMEBUFFER,aparte);gl.viewport(0,0,X,Y);gl.useProgram(surco);gl.activeTexture(gl.TEXTURE1);const q=gl.getParameter(gl.TEXTURE_BINDING_2D);
      gl.bindTexture(gl.TEXTURE_2D,null);
      gl.uniform2f(V.tam,W,H);gl.uniform2f(V.chico,X,Y);gl.uniform1f(V.em,ola);gl.uniform4fv(V.gotas,plano);gl.drawArrays(gl.TRIANGLES,0,3);
      gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.bindTexture(gl.TEXTURE_2D,q);gl.viewport(0,0,lienzo.width,lienzo.height);gl.useProgram(prog);
    }
    const tapa=(x,m)=>m*Math.tanh(x/m);
    for(let i=0;i<L;i++){const n=i*3;
      mueve[n]=em*(tapa(corre[n],.022)+.006*Math.sin(t*.5+i*.9));
      mueve[n+1]=em*(tapa(corre[n+1],.09)+.016*Math.sin(t*.62+i*.75));
      mueve[n+2]=tapa(corre[n+2],.10)+.016*Math.sin(t*.47+i*1.7);}
    gl.uniform3fv(U.mueve,mueve);gl.uniform1f(U.t,t);gl.drawArrays(gl.TRIANGLES,0,3);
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
    if(!meta||Math.hypot(a.x-cur.x,a.y-cur.y)>ola*2.5)cur={x:a.x,y:a.y,vx:0,vy:0};
    meta=a;
  };
  function vivir(){
    if(quieto){new ResizeObserver(()=>{medir();pintar(tiempo);}).observe(pie);return;}
    addEventListener('pointermove',e=>{if(e.pointerType!=='touch')mover(e.clientX,e.clientY)},{passive:true});
    addEventListener('touchmove',e=>mover(e.touches[0].clientX,e.touches[0].clientY),{passive:true});
    pie.addEventListener('pointerdown',e=>{mover(e.clientX,e.clientY);if(meta&&listo)soltar(meta.x,meta.y,1.5);});
    new ResizeObserver(()=>{const r=pie.getBoundingClientRect();if(Math.round(r.width)!==W||Math.round(r.height)!==H){medir();pintar(tiempo);}}).observe(pie);
    new IntersectionObserver(e=>{visible=e[e.length-1].isIntersecting;if(visible&&!raf){ult=0;raf=requestAnimationFrame(cuadro);}},{rootMargin:'80px'}).observe(pie);
  }
  lienzo.addEventListener('webglcontextlost',()=>{visible=false;pie.classList.remove('con-piscina');lienzo.remove();});
  document.fonts.load('400 100px "Boldonse KM"').then(()=>{pie.prepend(lienzo);pie.classList.add('con-piscina');medir();pintar(tiempo);vivir();});
})();
