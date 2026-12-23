// Cierre: una piscina de pintura verde y espesa, vista desde arriba. HABLEMOS flota acostado sobre la superficie: el volumen es del líquido y las
// letras quedan lisas. La pintura llega hasta el borde líquido de la sección (script.js), que se mueve. El cursor (o el dedo) abre un surco que se cierra despacio y arrastra las letras, que se corren y giran enteras.
// Se calcula en dos pasadas: la altura de la pintura, en chico, y la luz sobre ella, en grande.
// Sin WebGL2 quedan el fondo plano y el texto de siempre; con movimiento reducido, un cuadro quieto.
(()=>{
  const pie=document.querySelector('.footer'),palabra=pie&&pie.querySelector('.footer-email');
  if(!palabra)return;
  // con el mouse o el dedo el foco se suelta: si no, el recuadro aparece al volver de WhatsApp
  palabra.addEventListener('click',e=>{if(e.detail)palabra.blur();});
  const lienzo=document.createElement('canvas');lienzo.className='piscina';lienzo.setAttribute('aria-hidden','true');
  const gl=lienzo.getContext('webgl2',{alpha:true,antialias:false});
  if(!gl)return;
  const quieto=matchMedia('(prefers-reduced-motion: reduce)').matches,L=12;
  const VERT='#version 300 es\nin vec2 a;void main(){gl_Position=vec4(a,0.,1.);}';
  const COMUN=`#version 300 es
precision highp float;
uniform sampler2D letras,altura,lejos;uniform vec2 tam;uniform float esc,t,em,ola,flecha,borde;uniform vec2 letra[${L}];uniform vec3 mueve[${L}];out vec4 sale;
// lectura suave: sin esto, la luz muestra la grilla de la simulación
vec4 suave(sampler2D s,vec2 uv){
  vec2 n=vec2(textureSize(s,0)),q=uv*n-.5,f=fract(q),i=q-f;
  vec2 a=(1.-f)*(1.-f)*(1.-f)/6.,b=(4.-6.*f*f+3.*f*f*f)/6.,c=(1.+3.*f+3.*f*f-3.*f*f*f)/6.,d=f*f*f/6.,g=a+b,h=c+d;
  vec2 u=(i-.5+b/g)/n,v=(i+1.5+d/h)/n;
  return g.y*(g.x*texture(s,u)+h.x*texture(s,vec2(v.x,u.y)))+h.y*(g.x*texture(s,vec2(u.x,v.y))+h.x*texture(s,v));
}
// cada letra se corre y gira entera, sin deformarse. Las pares y las impares van en canales aparte, así dos vecinas no se cortan
vec2 llega(vec2 p,int par){
  int k=par;float c=1e6;for(int i=par;i<${L};i+=2){float e=abs(p.x-letra[i].x-mueve[i].x);if(e<c){c=e;k=i;}}
  vec2 q=p-letra[k]-mueve[k].xy;float g=mueve[k].z,co=cos(g),se=sin(g);return (vec2(co*q.x+se*q.y,co*q.y-se*q.x)+letra[k])/tam;
}
// la palabra desenfocada; radio en cuerpos de letra
float bruma(vec2 p,float radio){
  float l=log2(radio*em*esc*.62),s=0.,w=0.;vec2 A=llega(p,0),B=llega(p,1);
  for(int i=0;i<16;i++){float k=float(i)+.5,a=k*2.39996,q=sqrt(k/16.),z=exp(-q*q*1.4);vec2 o=vec2(cos(a),sin(a))*q*radio*em*1.25/tam;s+=z*(textureLod(letras,A+o,l).r+textureLod(letras,B+o,l).b);w+=z;}
  return s/w;
}
`;
  // la altura de la pintura, vista desde arriba: pliegues anchos y lentos, el borde que trepa por las letras y el surco del cursor
  const ALTURA=COMUN+`
uniform vec2 chico;uniform sampler2D surco;
void main(){
  vec2 p=gl_FragCoord.xy/chico*tam,q=p/ola;
  vec4 e=suave(lejos,(p+borde)/(tam+2.*borde));float d=e.x;
  vec2 w=q+.30*vec2(sin(q.y*2.1+t*.21),cos(q.x*1.7-t*.17));w+=.17*vec2(sin(w.y*4.3-t*.23+1.),cos(w.x*3.7+t*.19));w+=.07*vec2(sin(w.y*8.1+t*.2),cos(w.x*7.3-t*.26));
  float h=.060*sin(w.x*2.3+w.y*3.9)+.021*sin(w.x*5.6-w.y*4.4+2.);
  h+=.020*smoothstep(0.,.12,d)*exp(-d*2.4)*cos(6.2832*(d/.34-t*.13));
  float r=suave(surco,p/tam).r;h=h*(1.-.8*smoothstep(0.,.07,abs(r)))+r;          // donde pasó el cursor los pliegues se alisan
  h+=.050*bruma(p,.13);
  sale=vec4(h,e.y,bruma(p-em*vec2(.040,.060),.07),bruma(p,.10));
}`;
  const FRAG=COMUN+`
float H(vec2 p){return suave(altura,p/tam).r;}
// el borde de arriba: la misma cuerda de 41 puntos que mueve script.js, suavizada, con las esquinas redondeadas
uniform float orilla[41],alza,radio;
float sube(float x){float q=clamp(x/tam.x*40.,0.,40.),i=floor(q+.5),f=q-i;int k=int(i);
  return .5*(.5-f)*(.5-f)*orilla[max(k-1,0)]+(.75-f*f)*orilla[k]+.5*(.5+f)*(.5+f)*orilla[min(k+1,40)];}
void main(){
  vec2 p=vec2(gl_FragCoord.x,tam.y*esc-gl_FragCoord.y)/esc;
  float tapa=1.,filo=0.;vec2 fuera=vec2(0.,-1.);
  if(alza>0.){
    float y=p.y-alza+radio+sube(p.x);vec2 c=vec2(abs(p.x-tam.x*.5)-tam.x*.5+radio,radio-y);
    float d=y;if(c.x>0.&&c.y>0.){d=radio-length(c);fuera=vec2(sign(p.x-tam.x*.5)*c.x,-c.y)/length(c);}
    if(d<-3.){sale=vec4(0.);return;}
    tapa=clamp(.5+d*esc,0.,1.);filo=1.-clamp(d/min(ola*.13,radio),0.,1.);filo*=filo*max(-fuera.y,0.);
  }
  float k=ola*.012;vec2 u=vec2(k,0.);vec4 hm=suave(altura,p/tam);float h=hm.x,calma=mix(.36,1.,hm.y);
  vec2 g=vec2(H(p+u)-H(p-u),H(p+u.yx)-H(p-u.yx))/(2.*k/ola);
  vec3 n=normalize(vec3(-g*1.5*calma*(1.-filo)+fuera*filo*.6,1.)),l=normalize(vec3(-.55,-.72,.62)),v=vec3(0.,0.,1.);
  float lum=dot(n,l)-l.z,sombra=hm.z,cerca=hm.w;           // lum: 0 en lo llano, más en la cara que mira a la luz
  vec3 hondo=vec3(.09,.40,.0),medio=vec3(.32,.80,.0),lima=vec3(.518,1.,0.),claro=vec3(.74,1.,.30);
  float x=lum*1.35+.64+h*.6*(1.-filo);x=mix(.68+(x-.68)*.4,x,hm.y); // detrás de los textos chicos no se oscurece
  vec3 c=mix(hondo,medio,smoothstep(-.35,.36,x));c=mix(c,lima,smoothstep(.32,.64,x));c=mix(c,claro,smoothstep(.76,1.2,x)*.8);
  c=mix(c,vec3(.11,.40,0.),.80*smoothstep(.08,.85,sombra));
  // brillo: una ventana de luz reflejada, chica y de borde definido
  float limpio=(1.-smoothstep(.10,.45,cerca))*smoothstep(.25,.8,hm.y);
  float e=dot(n,normalize(l+v)),be=fwidth(e)*1.2+.002;
  // y el reflejo del cuarto: una luz larga al otro lado y el borde más oscuro
  vec2 R=reflect(-v,n).xy;float m=dot(R,normalize(vec2(.8,.6))),o=dot(R,normalize(vec2(-.6,.8)));
  c=mix(c,vec3(.08,.36,.02),.10*smoothstep(.45,.95,length(R))*smoothstep(.2,-.12,lum));
  c=mix(c,vec3(.80,1.,.45),.40*limpio*smoothstep(.05,.0,abs(m-.42)-.045)*smoothstep(.5,.3,abs(o)));
  c=mix(c,vec3(.72,1.,.25),.16*smoothstep(.12,.30,-m)*smoothstep(.62,.40,-m));
  c=mix(c,vec3(.93,1.,.74),smoothstep(.9925-be,.9925+be,e)*limpio);
  vec4 a=texture(letras,llega(p,0)),b=texture(letras,llega(p,1));
  c=mix(c,vec3(.137,.122,.275),max(a.r,b.b));c=mix(c,vec3(.431,.247,1.),mix(a.g,b.g,flecha));
  sale=vec4(c*tapa,tapa);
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
  const prog=armar(FRAG),relieve=armar(ALTURA);if(!prog||!relieve)return;
  gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);
  const U={},V={},NOM=['letras','altura','lejos','tam','esc','t','em','ola','flecha','borde','letra','mueve','chico','surco'];for(const n of NOM){U[n]=gl.getUniformLocation(prog,n);V[n]=gl.getUniformLocation(relieve,n);}
  const P={};for(const n of ['orilla','alza','radio'])P[n]=gl.getUniformLocation(prog,n);
  const ambos=f=>{gl.useProgram(relieve);f(V);gl.useProgram(prog);f(U);};
  gl.useProgram(prog);
  [0,1,2,3].forEach(i=>{gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());
    for(const [k,v] of [[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,k,v);});
  ambos(Z=>{gl.uniform1i(Z.letras,0);gl.uniform1i(Z.altura,1);gl.uniform1i(Z.lejos,2);gl.uniform1i(Z.surco,3);});

  const aparte=gl.getExtension('EXT_color_buffer_float')||gl.getExtension('EXT_color_buffer_half_float')?gl.createFramebuffer():null;

  let W=0,H=0,esc=1,tope=2,em=100,ola=170,S=0,cajas=[],listo=false,X=0,Y=0,A=0,B=0,h,v;
  // el lienzo sube S píxeles por encima del pie, para llegar al borde aunque el cursor lo estire
  const marco=()=>{const r=pie.getBoundingClientRect();return {left:r.left,top:r.top-S,width:r.width,height:r.height+S};};
  const cuerda=pie.kmBorde,plano=new Float32Array(41);
  function medir(){
    if(cuerda){S=Math.ceil(cuerda.reposo)+132;lienzo.style.top=-S+'px';lienzo.style.height='calc(100% + '+S+'px)';gl.uniform1f(P.alza,S);gl.uniform1f(P.radio,cuerda.reposo);}
    const caja=marco();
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
      if(l==='O'){o=r.left-caja.left+x.measureText('O').width/2;ambos(Z=>gl.uniform1f(Z.flecha,i%2));}
    });
    if(o){
      const a=em*.095,y=base-em*.35;x.globalCompositeOperation='source-over';x.strokeStyle='#0f0';x.lineWidth=em*.036;x.beginPath();
      x.moveTo(o-a,y+a);x.lineTo(o+a,y-a);x.moveTo(o-a*.55,y-a);x.lineTo(o+a,y-a);x.lineTo(o+a,y+a*.55);x.stroke();
    }
    gl.activeTexture(gl.TEXTURE0);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,m);
    gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
    ambos(Z=>{gl.uniform2f(Z.tam,W,H);gl.uniform1f(Z.esc,lienzo.width/W);gl.uniform1f(Z.em,em);gl.uniform1f(Z.ola,ola);});
    centros.fill(1e6);cajas.forEach((c,i)=>{if(i<L){centros[i*2]=(c[0]+c[1])/2;centros[i*2+1]=base-em*.35;}});ambos(Z=>gl.uniform2fv(Z.letra,centros));
    distancias(m,o,base-em*.35);
    // el surco se simula en una grilla de 256 casillas en el lado mayor
    const a=Math.round(W/Math.max(W,H)*256),b=Math.round(H/Math.max(W,H)*256);
    if(a!==A||b!==B){A=a;B=b;h=new Float32Array(A*B);v=new Float32Array(A*B);}
    X=Math.round(W/Math.max(W,H)*640);Y=Math.round(H/Math.max(W,H)*640);
    gl.activeTexture(gl.TEXTURE1);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA16F,X,Y,0,gl.RGBA,gl.FLOAT,null);
    if(aparte){gl.bindFramebuffer(gl.FRAMEBUFFER,aparte);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,gl.getParameter(gl.TEXTURE_BINDING_2D),0);gl.bindFramebuffer(gl.FRAMEBUFFER,null);}
    listo=true;
  }
  const centros=new Float32Array(L*2);
  // a qué distancia de la palabra queda cada punto, desenfocada para que las ondas salgan redondas
  // El segundo canal calma la pintura al llegar a los textos chicos, para que se lean limpios
  function distancias(m,o,yo){
    const borde=em*.5,A=W+2*borde,B=H+2*borde,e=Math.max(A,B)/360,a=Math.round(A/e),b=Math.round(B/e),n=a*b,c=document.createElement('canvas');c.width=a;c.height=b;
    const x=c.getContext('2d',{willReadFrequently:true});x.scale(a/A,b/B);x.translate(borde,borde);x.drawImage(m,0,0,W,H);
    if(o){x.fillStyle='#f00';x.beginPath();x.arc(o,yo,em*.22,0,7);x.fill();}
    const caja=marco();x.fillStyle='#0f0';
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
    const s=new Float32Array(n*2);for(let i=0;i<n;i++){const u=Math.min(1,f[i]*e/(ola*.42));s[i*2]=d[i]*e/ola;s[i*2+1]=u*u*(3-2*u);}
    ambos(Z=>gl.uniform1f(Z.borde,borde));
    gl.activeTexture(gl.TEXTURE2);gl.pixelStorei(gl.UNPACK_ALIGNMENT,1);gl.texImage2D(gl.TEXTURE_2D,0,gl.RG16F,a,b,0,gl.RG,gl.FLOAT,s);
  }
  // cuánto se corrió cada letra (x, y, giro) y a qué velocidad
  const corre=new Float32Array(L*3),vel=new Float32Array(L*3),mueve=new Float32Array(L*3);
  let meta=null,cur={x:0,y:0,vx:0,vy:0};
  // hunde la pintura en un punto y levanta un borde alrededor: lo que se saca de un lado se junta en el otro
  function hundir(x,y,cuanto){
    const kx=W/A,ky=H/B,q=ola*.088,x0=Math.max(1,Math.floor((x-q*4)/kx)),x1=Math.min(A-2,Math.ceil((x+q*4)/kx)),y0=Math.max(1,Math.floor((y-q*4)/ky)),y1=Math.min(B-2,Math.ceil((y+q*4)/ky));
    for(let j=y0;j<=y1;j++)for(let i=x0;i<=x1;i++){
      const u=((i+.5)*kx-x)/q,w=((j+.5)*ky-y)/q,r=(u*u+w*w)*.5,n=j*A+i,d=(1-r)*Math.exp(-r)*cuanto;
      h[n]-=d>0?d*Math.max(0,1+h[n]/.15):d*Math.max(0,1-h[n]/.08);
    }
  }
  function paso(){ // un sesentavo de segundo
    for(let j=1;j<B-1;j++)for(let i=j*A+1,f=i+A-2;i<f;i++)v[i]=(v[i]+.032*(h[i-1]+h[i+1]+h[i-A]+h[i+A]-4*h[i])-.0006*h[i])*.90;
    for(let i=0,n=A*B;i<n;i++)h[i]+=v[i];
    if(meta){
      const x=cur.x,y=cur.y;
      cur.vx=(cur.vx+(meta.x-cur.x)*.09)*.72;cur.vy=(cur.vy+(meta.y-cur.y)*.09)*.72;cur.x+=cur.vx;cur.y+=cur.vy;
      const l=Math.hypot(cur.vx,cur.vy),n=Math.ceil(l/(ola*.03));
      for(let i=1;i<=n;i++)hundir(x+cur.vx*i/n,y+cur.vy*i/n,l/n/ola*1.25);
    }
    // el cursor arrastra las letras que tiene cerca y un resorte blando las devuelve
    for(let i=0;i<cajas.length&&i<L;i++){
      const u=(cur.x-centros[i*2])/em,w=(cur.y-centros[i*2+1])/em,c=meta?Math.exp(-(u*u*7+w*w*4)):0,a=cur.vx/em,b=cur.vy/em,n=i*3;
      [a*c*.012,b*c*.03,c*(u*b-w*a)*.05].forEach((e,k)=>{vel[n+k]=(vel[n+k]+e-corre[n+k]*.005)*.94;corre[n+k]+=vel[n+k];});
    }
  }
  function pintar(t){
    const tapa=(x,m)=>m*Math.tanh(x/m);
    for(let i=0;i<L;i++){const n=i*3;
      mueve[n]=em*(tapa(corre[n],.022)+.006*Math.sin(t*.5+i*.9));
      mueve[n+1]=em*(tapa(corre[n+1],.09)+.016*Math.sin(t*.62+i*.75));
      mueve[n+2]=tapa(corre[n+2],.10)+.016*Math.sin(t*.47+i*1.7);}
    if(aparte){
      gl.activeTexture(gl.TEXTURE3);gl.pixelStorei(gl.UNPACK_ALIGNMENT,1);gl.texImage2D(gl.TEXTURE_2D,0,gl.R16F,A,B,0,gl.RED,gl.FLOAT,h);
      gl.bindFramebuffer(gl.FRAMEBUFFER,aparte);gl.viewport(0,0,X,Y);gl.useProgram(relieve);gl.activeTexture(gl.TEXTURE1);const q=gl.getParameter(gl.TEXTURE_BINDING_2D);
      gl.bindTexture(gl.TEXTURE_2D,null);
      gl.uniform2f(V.chico,X,Y);gl.uniform1f(V.t,t);gl.uniform3fv(V.mueve,mueve);gl.drawArrays(gl.TRIANGLES,0,3);
      gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.bindTexture(gl.TEXTURE_2D,q);gl.viewport(0,0,lienzo.width,lienzo.height);gl.useProgram(prog);
    }
    gl.uniform1fv(P.orilla,cuerda?cuerda.y:plano);gl.uniform3fv(U.mueve,mueve);gl.uniform1f(U.t,t);gl.drawArrays(gl.TRIANGLES,0,3);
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
    const r=marco(),a={x:x-r.left,y:y-r.top};
    if(cuerda?a.y<S-cuerda.reposo-ola*.5:a.y<0)return;   // el surco entra y sale cruzando el borde
    if(!meta||Math.hypot(a.x-cur.x,a.y-cur.y)>ola*2.5)cur={x:a.x,y:a.y,vx:0,vy:0};
    meta=a;
  };
  function vivir(){
    if(quieto){new ResizeObserver(()=>{medir();pintar(tiempo);}).observe(pie);return;}
    addEventListener('pointermove',e=>{if(e.pointerType!=='touch')mover(e.clientX,e.clientY)},{passive:true});
    addEventListener('touchmove',e=>mover(e.touches[0].clientX,e.touches[0].clientY),{passive:true});
    pie.addEventListener('pointerdown',e=>{mover(e.clientX,e.clientY);if(meta&&listo)hundir(meta.x,meta.y,.16);});
    new ResizeObserver(()=>{const r=marco();if(Math.round(r.width)!==W||Math.round(r.height)!==H){medir();pintar(tiempo);}}).observe(pie);
    new IntersectionObserver(e=>{visible=e[e.length-1].isIntersecting;if(visible&&!raf){ult=0;raf=requestAnimationFrame(cuadro);}},{rootMargin:'200px'}).observe(pie);
  }
  lienzo.addEventListener('webglcontextlost',()=>{visible=false;pie.classList.remove('con-piscina');lienzo.remove();});
  document.fonts.load('400 100px "Boldonse KM"').then(()=>{pie.prepend(lienzo);pie.classList.add('con-piscina');medir();pintar(tiempo);vivir();});
})();
