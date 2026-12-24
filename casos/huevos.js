// Cajas de huevos en WebGL: acostadas y cerradas, con un costado a la vista para ver las hileras. Giran con el scroll o al arrastrarlas.
// Sin JS, sin WebGL o con movimiento reducido quedan las dos cajas en tres cuartos.
(()=>{
  const paso=document.querySelector('.hu');if(!paso||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  const {tope,tramo,pedirImagen,motor,camara}=window.Cajas3D,R=new URL('../assets/muestra/3d/',document.querySelector('script[src*="huevos.js"]').src).href;
  // w: ancho, h: alto acostada, d: largo, en centímetros; cols y filas de huevos; r y l: radio y largo de cada huevo; abre: costados sin tapar
  const CAJAS=[
    {w:10,h:7.5,d:25,x:-25,z:2,g:[42,-52],cols:2,filas:6,r:2.02,l:5.3,abre:[1],tono:[.52,.70,.76],pinta:.10,liso:[.27,.41,.64],cara:{arriba:'huevo-frente',izquierda:'huevo-izquierda'}},
    {w:29.3,h:7,d:29.3,x:11,z:-2,g:[62,33],cols:5,filas:6,r:2.18,l:5.5,abre:[-1,1],tono:[.80,.55,.38],pinta:.22,liso:[.95,.76,.16],cara:{arriba:'ma-frente',cerca:'ma-lomo',lejos:'ma-lomo'}}
  ];
  const lienzo=document.createElement('canvas'),gl=lienzo.getContext('webgl2',{antialias:true,alpha:false});if(!gl)return;
  const {programa,textura}=motor(gl);
  const RUIDO=`float azar(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
float ruido(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(azar(i),azar(i+vec2(1,0)),f.x),mix(azar(i+vec2(0,1)),azar(i+vec2(1,1)),f.x),f.y);}
`;
  const V_FONDO=`out vec2 q;void main(){q=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(q*2.-1.,1.,1.);q=q*2.-1.;}`;
  const F_FONDO=`in vec2 q;out vec4 sale;uniform vec3 ojo;uniform vec2 mira,campo;uniform vec4 pie[2],giro[2];
${RUIDO}float caja(vec2 p,vec4 b,vec4 g){p-=b.xy;p=vec2(p.x*g.x-p.y*g.y,p.x*g.y+p.y*g.x);vec2 d=abs(p)-b.zw;return length(max(d,0.))+min(max(d.x,d.y),0.);}
void main(){
  vec3 r=normalize(vec3(q*campo,-1.));r=vec3(r.x,r.y*mira.x+r.z*mira.y,-r.y*mira.y+r.z*mira.x);vec2 p=ojo.xz+r.xz*(-ojo.y/min(r.y,-1e-4));
  vec3 c=mix(vec3(.98,.67,.24),vec3(1.,.80,.42),smoothstep(-1.,.9,q.y));float s=1.;
  for(int i=0;i<2;i++){s*=1.-.5*exp(-max(caja(p,pie[i],giro[i]),0.)*.9);for(int k=1;k<5;k++){float a=float(k)*1.25;s*=1.-.10*(1.-smoothstep(-1.,1.+a*.6,caja(p-vec2(.92,-.38)*a,pie[i],giro[i])));}}
  sale=vec4(c*mix(vec3(.45,.22,.10),vec3(1.),s)+(azar(gl_FragCoord.xy)-.5)/200.,1.);
}`;
  const GIRO=`uniform mat4 vp;uniform vec3 donde;uniform vec2 rot;vec3 g(vec3 v){return vec3(v.x*rot.x+v.z*rot.y,v.y,-v.x*rot.y+v.z*rot.x);}
`;
  const V_CARA=`layout(location=0) in vec3 a;layout(location=1) in vec2 b;${GIRO}uniform vec3 med,norma;out vec2 uv;out vec3 n,loc;void main(){loc=a*med;uv=b;n=g(norma);gl_Position=vp*vec4(g(loc)+donde,1.);}`;
  const F_CARA=`in vec2 uv;in vec3 n,loc;out vec4 sale;uniform sampler2D foto;uniform vec3 liso,med;uniform vec2 tam;uniform float maple,filas;
${RUIDO}void main(){
  vec4 c=liso.x>=0.?vec4(liso,1.):texture(foto,uv);
  if(maple>0.){ // la bandeja de pulpa: sube entre huevo y huevo
    float o=cos((loc.z/med.z+.5)*filas*6.2832),alto=1.9+.85*o;if(loc.y>alto)discard;
    float t=ruido(loc.zy*9.)*.5+ruido(loc.zy*23.)*.5;c.rgb=vec3(.60,.56,.51)*(.80+.28*t)*(.62+.30*loc.y/alto)*(1.+.12*o)+smoothstep(.22,.0,alto-loc.y)*.10;sale=vec4(c.rgb,1.);return;
  }
  vec3 k=normalize(vec3(-.25,.74,.62));
  if(!gl_FrontFacing){float hondo=min(med.x*.5-abs(loc.x),9.);sale=vec4(vec3(.72,.66,.58)*exp(-hondo*.26),1.);return;} // el cartón por adentro
  vec2 m=min(uv,1.-uv)*tam;float filo=1.-smoothstep(0.,.14,min(m.x,m.y));
  sale=vec4(c.rgb*(.58+.54*max(dot(n,k),0.))+filo*.08,1.);
}`;
  const V_HUEVO=`layout(location=0) in vec3 a;layout(location=1) in vec3 b;layout(location=2) in vec4 d;${GIRO}uniform vec3 forma;out vec3 n,loc,mundo,propio;out float suerte;
void main(){float c=cos(d.w*6.2832),s=sin(d.w*6.2832);vec3 v=vec3(a.x*c-a.z*s,a.y,a.x*s+a.z*c)*forma,m=vec3(b.x*c-b.z*s,b.y,b.x*s+b.z*c)/forma;propio=a;suerte=d.w;loc=v+d.xyz;n=g(normalize(m));mundo=g(loc)+donde;gl_Position=vp*vec4(mundo,1.);}`;
  const F_HUEVO=`in vec3 n,loc,mundo,propio;in float suerte;out vec4 sale;uniform vec3 tono,med,ojo;uniform float pinta,lados;
${RUIDO}void main(){
  vec3 m=normalize(n),v=normalize(ojo-mundo),k=normalize(vec3(-.30,.62,.72));
  float hondo=lados>1.?med.x*.5-abs(loc.x):med.x*.5-loc.x,luz=exp(-max(hondo-1.,0.)*.30);
  vec2 q=vec2(atan(propio.x,propio.z)*2.2,propio.y*4.)+suerte*40.;float p=smoothstep(.70,.86,ruido(q*5.))*.6+smoothstep(.62,.9,ruido(q*2.1))*.4;
  vec3 c=tono*(.92+.18*suerte)*(1.-pinta*p);
  float techo=smoothstep(med.y+.4,med.y-2.6,loc.y),d=.42+.62*max(dot(m,k),0.)+.14*max(dot(m,v),0.);
  c=c*d*mix(.55,1.,techo)*mix(.60,1.,smoothstep(.8,3.2,loc.y))+vec3(1.,.96,.9)*pow(max(dot(reflect(-k,m),v),0.),26.)*.20*techo;
  sale=vec4(c*luz,1.);
}`;
  let fondo,cara,huevo;try{fondo=programa(V_FONDO,F_FONDO);cara=programa(V_CARA,F_CARA);huevo=programa(V_HUEVO,F_HUEVO)}catch(e){return}
  const bufer=(vao,sitio,n,datos,cada,salto=0,uno=0)=>{gl.bindVertexArray(vao);gl.enableVertexAttribArray(sitio);gl.vertexAttribPointer(sitio,n,gl.FLOAT,false,cada,salto);if(uno)gl.vertexAttribDivisor(sitio,1)};
  const subir=(datos,tipo=gl.ARRAY_BUFFER)=>{gl.bindBuffer(tipo,gl.createBuffer());gl.bufferData(tipo,datos,gl.STATIC_DRAW)};

  // caras vistas desde afuera, en sentido antihorario; el arte queda con su parte de arriba hacia el fondo
  const caras=[
    {k:'arriba',nm:[0,1,0],v:[[-.5,1,-.5],[-.5,1,.5],[.5,1,.5],[.5,1,-.5]],t:[[0,0],[0,1],[1,1],[1,0]]},
    {k:'izquierda',nm:[-1,0,0],lado:-1,v:[[-.5,1,-.5],[-.5,0,-.5],[-.5,0,.5],[-.5,1,.5]],t:[[1,0],[0,0],[0,1],[1,1]]},
    {k:'derecha',nm:[1,0,0],lado:1,v:[[.5,1,.5],[.5,0,.5],[.5,0,-.5],[.5,1,-.5]],t:[[0,1],[1,1],[1,0],[0,0]]},
    {k:'cerca',nm:[0,0,1],v:[[-.5,1,.5],[-.5,0,.5],[.5,0,.5],[.5,1,.5]],t:[[0,0],[0,1],[1,1],[1,0]]},
    {k:'lejos',nm:[0,0,-1],v:[[.5,1,-.5],[.5,0,-.5],[-.5,0,-.5],[-.5,1,-.5]],t:[[0,0],[0,1],[1,1],[1,0]]},
    {k:'piso',nm:[0,-1,0],v:[[-.5,.004,.5],[-.5,.004,-.5],[.5,.004,-.5],[.5,.004,.5]],t:[[0,0],[0,1],[1,1],[1,0]]}
  ];
  const datos=[];caras.forEach(c=>[0,1,2,0,2,3].forEach(i=>datos.push(...c.v[i],...c.t[i])));
  const vaoCaja=gl.createVertexArray(),vacio=gl.createVertexArray();gl.bindVertexArray(vaoCaja);subir(new Float32Array(datos));bufer(vaoCaja,0,3,0,20);bufer(vaoCaja,1,2,0,20,12);
  // huevo de radio y alto 1: más ancho arriba, como van en la bandeja
  const malla=[],indices=[],A=28,B=20,perfil=t=>[Math.sin(t)*(1+.13*Math.cos(t)),Math.cos(t)];
  for(let j=0;j<=B;j++){const t=j/B*Math.PI,[r,y]=perfil(t),[r1,y1]=perfil(t-.001),[r2,y2]=perfil(t+.001),nr=-(y2-y1),ny=r2-r1,l=Math.hypot(nr,ny)||1;
    for(let i=0;i<=A;i++){const a=i/A*2*Math.PI;malla.push(Math.cos(a)*r,y,Math.sin(a)*r,Math.cos(a)*nr/l,ny/l,Math.sin(a)*nr/l);if(i<A&&j<B){const o=j*(A+1)+i;indices.push(o,o+1,o+A+1,o+1,o+A+2,o+A+1)}}}
  let semilla=11;const azar=()=>{semilla=(semilla*16807)%2147483647;return semilla/2147483647};
  CAJAS.forEach(c=>{
    c.vao=gl.createVertexArray();gl.bindVertexArray(c.vao);subir(new Float32Array(malla));bufer(c.vao,0,3,0,24);bufer(c.vao,1,3,0,24,12);subir(new Uint16Array(indices),gl.ELEMENT_ARRAY_BUFFER);
    const donde=[];for(let i=0;i<c.cols;i++)for(let j=0;j<c.filas;j++)donde.push(((i+.5)/c.cols-.5)*(c.w-.5),.75+c.l/2+azar()*.12,((j+.5)/c.filas-.5)*(c.d-.5),azar());
    subir(new Float32Array(donde));bufer(c.vao,2,4,0,16,0,1);c.n=c.cols*c.filas;
  });

  const armar=()=>{
    const escena=paso.querySelector('.hu-escena');
    lienzo.setAttribute('role','img');lienzo.setAttribute('aria-label',paso.dataset.alt);lienzo.tabIndex=0;escena.prepend(lienzo);paso.classList.add('is-live');
    CAJAS.forEach(c=>{c.mano=0;c.giro=c.g[0]});
    let ancho=1,alto=1,pedido=0,vp=null,tomada=null,xPrevio=0;
    const medir=()=>{ancho=lienzo.clientWidth;alto=lienzo.clientHeight;const k=Math.min(devicePixelRatio||1,innerWidth<=680?1.5:2);lienzo.width=ancho*k;lienzo.height=alto*k;gl.viewport(0,0,lienzo.width,lienzo.height);pedir()};
    const pintar=()=>{
      pedido=0;const r=paso.getBoundingClientRect();if(r.top>innerHeight||r.bottom<0)return;
      const p=r.height>innerHeight*1.5?tope(-r.top/(r.height-innerHeight)):tope((innerHeight*.75-r.top)/(innerHeight*1.5)),entra=tope(1-r.top/innerHeight),aspecto=ancho/alto,vertical=alto>ancho;
      const aire=vertical?86:Math.max(41,80/aspecto),visto=aire*aspecto,sobra=vertical?1:0,tan=Math.tan(8*Math.PI/180),dist=aire/(2*tan);
      const cx=sobra?-25+36*tramo(p,.42,.62):-3,{ojo,co,si,fx,fy,...lente}=camara({cx,cen:vertical?9:aire*.14,dist,baja:33*Math.PI/180,tan,aspecto});vp=lente.vp;
      let sigue=false;
      CAJAS.forEach((c,i)=>{
        const v=vertical?(i?tramo(p,.5,1):tramo(p,-.05,.42)):entra*.12+.88*tramo(p,0,.9),meta=c.g[0]+(c.g[1]-c.g[0])*v+c.mano,falta=meta-c.giro;
        c.giro=Math.abs(falta)<.05?meta:c.giro+falta*.16;if(c.giro!==meta)sigue=true;c.co=Math.cos(c.giro*Math.PI/180);c.si=Math.sin(c.giro*Math.PI/180);
      });
      gl.bindVertexArray(vacio);gl.disable(gl.DEPTH_TEST);gl.useProgram(fondo.p);
      gl.uniform3fv(fondo.u.ojo,ojo);gl.uniform2f(fondo.u.mira,co,si);gl.uniform2f(fondo.u.campo,tan*aspecto,tan);
      gl.uniform4fv(fondo.u.pie,CAJAS.flatMap(c=>[c.x,c.z,c.w/2,c.d/2]));gl.uniform4fv(fondo.u.giro,CAJAS.flatMap(c=>[c.co,c.si,0,0]));gl.drawArrays(gl.TRIANGLES,0,3);
      gl.enable(gl.DEPTH_TEST);gl.clear(gl.DEPTH_BUFFER_BIT);
      CAJAS.forEach(c=>{
        gl.useProgram(huevo.p);gl.bindVertexArray(c.vao);gl.uniformMatrix4fv(huevo.u.vp,false,vp);gl.uniform3f(huevo.u.donde,c.x,0,c.z);gl.uniform2f(huevo.u.rot,c.co,c.si);gl.uniform3f(huevo.u.forma,c.r,c.l/2,c.r);
        gl.uniform3fv(huevo.u.tono,c.tono);gl.uniform3f(huevo.u.med,c.w,c.h,c.d);gl.uniform3fv(huevo.u.ojo,ojo);gl.uniform1f(huevo.u.pinta,c.pinta);gl.uniform1f(huevo.u.lados,c.abre.length);
        gl.drawElementsInstanced(gl.TRIANGLES,indices.length,gl.UNSIGNED_SHORT,0,c.n);
        gl.useProgram(cara.p);gl.bindVertexArray(vaoCaja);gl.uniformMatrix4fv(cara.u.vp,false,vp);gl.uniform3f(cara.u.donde,c.x,0,c.z);gl.uniform2f(cara.u.rot,c.co,c.si);gl.uniform1f(cara.u.filas,c.filas);
        caras.forEach((f,i)=>{
          const abierta=c.abre.includes(f.lado),t=c.t[f.k];
          gl.uniform3f(cara.u.med,c.w-(abierta?.3:0),c.h,c.d);gl.uniform3fv(cara.u.norma,f.nm);gl.uniform1f(cara.u.maple,abierta?1:0);
          gl.uniform2f(cara.u.tam,f.lado?c.h:c.w,f.k==='arriba'||f.lado||f.k==='piso'?c.d:c.h);
          gl.uniform3fv(cara.u.liso,t&&!abierta?[-1,0,0]:c.liso);if(t)gl.bindTexture(gl.TEXTURE_2D,t);gl.drawArrays(gl.TRIANGLES,i*6,6);
        });
      });
      if(sigue)pedir();
    };
    const pedir=()=>{if(!pedido)pedido=requestAnimationFrame(pintar)};
    const cual=e=>{const b=lienzo.getBoundingClientRect(),x=(e.clientX-b.left)/b.width*2-1,l=CAJAS.map(c=>Math.abs((vp[0]*c.x+vp[12])/(vp[7]*3+vp[11]*c.z+vp[15])-x));return CAJAS[l[0]<l[1]?0:1]};
    const girar=(c,g)=>{c.mano+=g;pedir()};
    lienzo.addEventListener('pointerdown',e=>{tomada=cual(e);xPrevio=e.clientX;lienzo.setPointerCapture(e.pointerId)});
    lienzo.addEventListener('pointermove',e=>{if(tomada){girar(tomada,(e.clientX-xPrevio)*.45);xPrevio=e.clientX}});
    ['pointerup','pointercancel'].forEach(t=>lienzo.addEventListener(t,()=>{tomada=null}));
    lienzo.addEventListener('keydown',e=>{const g={ArrowLeft:-8,ArrowRight:8}[e.key];if(g){e.preventDefault();CAJAS.forEach(c=>girar(c,g))}});
    lienzo.addEventListener('webglcontextlost',()=>{paso.classList.remove('is-live');lienzo.remove()});
    addEventListener('scroll',pedir,{passive:true});addEventListener('resize',medir);medir();
  };
  const cargar=()=>Promise.all(CAJAS.map(c=>Promise.all(Object.entries(c.cara).map(([k,n])=>pedirImagen(R+n+'.webp').then(i=>[k,textura(i)]))).then(l=>{c.t=Object.fromEntries(l)}))).then(armar).catch(()=>{});
  if(!('IntersectionObserver' in window))return cargar();
  const io=new IntersectionObserver(e=>{if(e.some(x=>x.isIntersecting)){io.disconnect();cargar()}},{rootMargin:'200% 0px'});io.observe(paso);
})();
