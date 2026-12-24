// Cajas de Argo en WebGL. La línea LED se ve con luz de día; al bajar, la cámara corre hacia la Vintage, se apaga la luz y se prenden los filamentos.
// Las caras son las del packaging real. No hay arte del dorso ni del costado derecho, por eso el giro tiene tope. Sin JS, sin WebGL o con movimiento reducido quedan los renders.
(()=>{
  const paso=document.querySelector('.ar');if(!paso||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  const R=new URL('../assets/muestra/3d/',document.querySelector('script[src*="argo.js"]').src).href;
  const {tope,tramo,pedirImagen,motor,camara}=window.Cajas3D;
  // n: archivo; w, h, d: medidas; x, z: lugar en el piso; g: giro de llegada y de salida; luz: centro y radio de la lámpara sobre el frente
  const S=84; // distancia entre las dos líneas
  const CAJAS=[
    {n:'b-4',w:12.4,h:22,d:12.2,x:-21,z:-7,g:[50,30],solapa:0},
    {n:'b-5',w:12.3,h:20.5,d:12.6,x:-1,z:-6,g:[50,24],solapa:4.25},
    {n:'b-3',w:7.9,h:20,d:7.9,x:17,z:-7,g:[46,20],solapa:3},
    {n:'b-1',w:10.3,h:11.5,d:10.2,x:-13,z:11,g:[44,22],solapa:3.4},
    {n:'b-2',w:9.9,h:11.5,d:10.2,x:9,z:11,g:[46,18],solapa:0},
    {n:'v-5',w:12.8,h:21,d:12.5,x:S-20,z:-5,g:[68,50],solapa:0,luz:[.52,.4,.33,.21],foco:1},
    {n:'v-3',w:4.9,h:27,d:6.9,x:S-5,z:-7,g:[58,24],solapa:0,luz:[.5,.42,.4,.3]},
    {n:'v-4',w:9,h:22,d:10,x:S+8,z:-4,g:[60,26],solapa:3.9,luz:[.5,.4,.36,.24]},
    {n:'v-2',w:11.6,h:19,d:11.7,x:S+25,z:-1,g:[64,50],solapa:0,luz:[.48,.41,.34,.22],foco:1}
  ];
  // foco: estas dos llevan una ventana troquelada en el costado y adentro se ve la lámpara
  const lienzo=document.createElement('canvas'),gl=lienzo.getContext('webgl2',{antialias:true,alpha:false});if(!gl)return;
  const N=CAJAS.length,{programa,textura}=motor(gl);
  // Fondo y piso: cada caja apoya su sombra y, de noche, deja un charco de luz adelante
  const V_FONDO=`out vec2 q;void main(){q=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(q*2.-1.,1.,1.);q=q*2.-1.;}`;
  const F_FONDO=`in vec2 q;out vec4 sale;uniform vec3 ojo;uniform vec2 mira,campo;uniform float noche;uniform vec4 pie[${N}];uniform vec4 giro[${N}];uniform float prende[${N}];
float caja(vec2 p,vec4 b,vec4 g){p-=b.xy;p=vec2(p.x*g.x-p.y*g.y,p.x*g.y+p.y*g.x);vec2 d=abs(p)-b.zw;return length(max(d,0.))+min(max(d.x,d.y),0.);}
float azar(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
void main(){
  vec3 r=normalize(vec3(q*campo,-1.));r=vec3(r.x,r.y*mira.x+r.z*mira.y,-r.y*mira.y+r.z*mira.x);
  vec3 dia=mix(vec3(.30,.60,.85),vec3(.47,.74,.95),smoothstep(-.9,.9,q.y));vec3 osc=mix(vec3(.055,.030,.026),vec3(.020,.013,.016),smoothstep(-.8,.7,q.y));
  float t=-ojo.y/min(r.y,-1e-4);vec2 p=ojo.xz+r.xz*t;float piso=smoothstep(-.02,-.12,r.y);
  float s=1.;vec3 calor=vec3(0.);
  if(r.y<0.)for(int i=0;i<${N};i++){
    float d=caja(p,pie[i],giro[i]);s*=1.-.55*exp(-max(d,0.)*.75);
    for(int k=1;k<5;k++){float a=float(k)*2.1;s*=1.-.12*(1.-smoothstep(-1.,1.5+a*.55,caja(p-vec2(.92,-.38)*a,pie[i],giro[i])));}
    vec2 e=p-pie[i].xy-vec2(giro[i].z,giro[i].w)*(length(pie[i].zw)*.75+3.);calor+=vec3(1.,.50,.16)*prende[i]*.42*exp(-dot(e,e)/110.);
  }
  dia*=mix(1.,s,piso);osc=osc*mix(1.,s,piso)+calor*piso;
  sale=vec4(mix(dia,osc,noche)+(azar(gl_FragCoord.xy)-.5)/200.,1.);
}`;
  const V_CARA=`layout(location=0) in vec3 a;layout(location=1) in vec2 b;uniform mat4 vp;uniform vec3 med,donde;uniform vec2 rot;uniform float espejo;uniform vec3 norma;out vec2 uv;out vec3 n,loc;out float alto;
vec3 g(vec3 v){return vec3(v.x*rot.x+v.z*rot.y,v.y,-v.x*rot.y+v.z*rot.x);}
void main(){loc=a*med;vec3 p=g(loc)+donde;alto=p.y;p.y*=espejo;uv=b;n=g(norma);gl_Position=vp*vec4(p,1.);}`;
  const F_CARA=`in vec2 uv;in vec3 n,loc;in float alto;out vec4 sale;uniform sampler2D foto,lampara;uniform vec3 ojo,med;uniform float foco,noche,prende,espejo,dorso;uniform vec4 luz;uniform vec2 tam;uniform vec3 liso;
// Mirada hacia adentro: paredes de cartón y la lámpara, siempre de cara al ojo y centrada en la ventana
vec4 adentro(){
  vec3 r=normalize(loc-ojo),lim=vec3(med.x*.5,med.y,med.z*.5),a=(vec3(-lim.x,0.,-lim.z)-loc)/r,b=(lim-loc)/r,m=max(a,b);float t=min(min(m.x,m.y),m.z);
  vec3 q=loc+r*t,c=vec3(0.,med.y*.55,0.);float cerca=1./(1.+dot(q-c,q-c)*.022),y=q.y/med.y;
  vec3 papel=vec3(.40,.37,.35)*(.55+.45*y);vec3 v=mix(papel*(.75+.3*cerca),vec3(.075,.06,.055)*(.6+.6*y)+prende*vec3(.80,.42,.16)*cerca*.62,noche);
  vec3 w=vec3(-med.x*.5,med.y*.51,0.),h=normalize(w-ojo),eje=w+h*min(4.4/max(h.x,.01),(med.z*.5-1.5)/max(abs(h.z),.01));vec2 f=normalize(ojo.xz);
  // medida: entra en el alto de la ventana y, si el giro la angosta, se achica para verse entera
  float largo=2.*(.293*med.y-.35)*.95,ancho=largo*.71,k=min(1.,3.67*abs(f.x)*.94/(.43*ancho));ancho*=k;largo*=mix(1.,k,.65);
  float s=dot(eje.xz-loc.xz,f)/dot(r.xz,f);vec3 p=loc+r*s-eje;vec2 e=vec2(dot(p.xz,vec2(f.y,-f.x))/ancho,-p.y/largo)+.5;
  if(s>0.&&s<t&&e.x>0.&&e.x<1.&&e.y>0.&&e.y<1.){
    vec4 l=textureLod(lampara,e,0.);float g=dot(l.rgb,vec3(.3,.6,.1)),globo=1.-smoothstep(.62,.72,e.y);
    vec3 luces=mix(l.rgb*1.02,l.rgb*(.36+prende*(.5+globo*(.02+.62*smoothstep(.55,1.,g)))),noche);v=mix(v,luces,l.a);
  }
  return vec4(v,1.);
}
void main(){
  vec4 c=texture(foto,uv);bool abre=false;float marco=0.;
  if(foco>0.){vec2 h=abs(uv-vec2(.488,.490))*tam-vec2(4.02,.293*tam.y)+.35;float d=length(max(h,0.))+min(max(h.x,h.y),0.)-.35;abre=d<0.;marco=smoothstep(-.55,0.,d);}if(liso.x>=0.)c=vec4(liso,1.);if(c.a<.5)discard;
  vec3 k=normalize(vec3(-.22,.60,.77));float d=max(dot(n,k),0.);
  vec2 m=min(uv,1.-uv)*tam;float filo=1.-smoothstep(0.,.16,min(m.x,m.y));
  vec3 dia=c.rgb*(.62+.52*d)+filo*.07;
  vec3 osc=c.rgb*(vec3(.26,.22,.22)+vec3(.52,.42,.37)*d)+filo*vec3(.05,.03,.02);
  vec2 e=(uv-luz.xy)/luz.zw;float dentro=1.-smoothstep(.55,1.25,length(e)),l=dot(c.rgb,vec3(.3,.6,.1));
  osc+=c.rgb*prende*(dentro*(.06+.62*smoothstep(.45,1.,l))+.26*exp(-dot(e,e)*.45));
  vec3 f=mix(dia,osc,noche);
  if(abre){f=adentro().rgb*(1.-.45*marco);if(marco>.72)f=mix(vec3(.62,.58,.54),vec3(.20,.13,.10)+prende*vec3(.28,.14,.05),noche);}
  sale=vec4(f,espejo<0.?.30*noche*exp(-alto*.16):1.);
}`;
  // Halo: la luz que se escapa del filamento
  const V_HALO=`uniform mat4 vp;uniform vec3 centro;uniform vec2 radio,lado;out vec2 q;void main(){q=vec2(gl_VertexID&1,gl_VertexID>>1)*2.-1.;vec4 p=vp*vec4(centro,1.);p.xy+=q*radio*lado;gl_Position=p;}`;
  const F_HALO=`in vec2 q;out vec4 sale;uniform float fuerza;void main(){float d=length(q);float f=pow(max(1.-d,0.),2.6);sale=vec4(vec3(1.,.55,.2)*f*fuerza,0.);}`;
  let fondo,cara,halo;try{fondo=programa(V_FONDO,F_FONDO);cara=programa(V_CARA,F_CARA);halo=programa(V_HALO,F_HALO)}catch(e){return}

  // Un cubo de base en el piso, cara por cara: frente, costado, tapa, derecho, dorso y solapa (de los dos lados)
  const caras=[
    {k:'frente',nm:[0,0,1],v:[[-.5,1,.5],[.5,1,.5],[.5,0,.5],[-.5,0,.5]]},
    {k:'lado',nm:[-1,0,0],v:[[-.5,1,-.5],[-.5,1,.5],[-.5,0,.5],[-.5,0,-.5]]},
    {k:'tapa',nm:[0,1,0],v:[[-.5,1,-.5],[.5,1,-.5],[.5,1,.5],[-.5,1,.5]]},
    {k:'',nm:[1,0,0],v:[[.5,1,.5],[.5,1,-.5],[.5,0,-.5],[.5,0,.5]]},
    {k:'solapa',nm:[0,0,1],v:[[-.5,1,-.49],[.5,1,-.49],[.5,0,-.49],[-.5,0,-.49]]}
  ];
  const datos=[];caras.forEach(c=>[0,1,2,0,2,3].forEach(i=>datos.push(...c.v[i],...[[0,0],[1,0],[1,1],[0,1]][i])));
  const vao=gl.createVertexArray();gl.bindVertexArray(vao);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(datos),gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,3,gl.FLOAT,false,20,0);gl.enableVertexAttribArray(1);gl.vertexAttribPointer(1,2,gl.FLOAT,false,20,12);
  const vacio=gl.createVertexArray();

  const armar=()=>{
    const escena=paso.querySelector('.ar-escena'),textos=[...paso.querySelectorAll('.ar-texto')],fijas=paso.querySelector('.ar-fijas');
    lienzo.setAttribute('role','img');lienzo.setAttribute('aria-label',fijas.getAttribute('aria-label'));lienzo.tabIndex=0;escena.prepend(lienzo);paso.classList.add('is-live');
    CAJAS.forEach(c=>{c.mano=0;c.giro=c.g[0]});
    let ancho=1,alto=1,pedido=0,vp=null,tomada=null,xPrevio=0;
    const medir=()=>{ancho=lienzo.clientWidth;alto=lienzo.clientHeight;const k=Math.min(devicePixelRatio||1,innerWidth<=680?1.5:2);lienzo.width=ancho*k;lienzo.height=alto*k;gl.viewport(0,0,lienzo.width,lienzo.height);pedir()};
    const pintar=()=>{
      pedido=0;const r=paso.getBoundingClientRect();if(r.top>innerHeight||r.bottom<0)return;
      const p=tope(-r.top/(r.height-innerHeight)),entra=tope(1-r.top/innerHeight),noche=tramo(p,.40,.58),pase=tramo(p,.36,.62),vertical=alto>ancho;
      // cámara: la línea entera en pantalla; si no entra, la recorre de izquierda a derecha
      const tan=Math.tan(8*Math.PI/180),aspecto=ancho/alto,apaisado=aspecto>1.9,aire=vertical?52:apaisado?47:Math.max(52,66/aspecto),dist=aire/(2*tan),visto=aire*aspecto,sobra=Math.max(0,62-visto)/2,corre=!apaisado?0:Math.min(13,Math.max(0,(visto-58)/2)); // en pantallas anchas deja lugar a la izquierda para el texto
      const cx=-corre+(1-pase)*(-2+sobra*(-1+2*tramo(p,.0,.36)))+pase*(S+2+sobra*(-1+2*tramo(p,.62,1))),baja=19*Math.PI/180,cen=vertical?14:apaisado?13.5:aire*.31;
      const {ojo,co,si,fx,fy,...lente}=camara({cx,cen,dist,baja,tan,aspecto});vp=lente.vp;
      let sigue=false;
      CAJAS.forEach((c,i)=>{
        const v=i<5?tramo(p,-.02,.40)*.8+entra*.2:tramo(p,.42,1),meta=tope(c.g[0]+(c.g[1]-c.g[0])*v+c.mano,4,80),falta=meta-c.giro;
        c.giro=Math.abs(falta)<.05?meta:c.giro+falta*.18;if(c.giro!==meta)sigue=true;
        const a=c.giro*Math.PI/180;c.co=Math.cos(a);c.si=Math.sin(a);
        const j=i-5,q=(p-(.56+j*.035))/.05;c.prende=i<5?0:q<=0?0:q>=1?1:q<.22?.7:q<.4?.08:q<.6?.85:q<.7?.3:.5+.5*q; // cada una parpadea antes de quedar prendida
      });
      gl.bindVertexArray(vacio);gl.disable(gl.DEPTH_TEST);gl.disable(gl.BLEND);gl.useProgram(fondo.p);
      gl.uniform3fv(fondo.u.ojo,ojo);gl.uniform2f(fondo.u.mira,co,si);gl.uniform2f(fondo.u.campo,tan*aspecto,tan);gl.uniform1f(fondo.u.noche,noche);
      gl.uniform4fv(fondo.u.pie,CAJAS.flatMap(c=>[c.x,c.z,c.w/2,c.d/2]));gl.uniform4fv(fondo.u.giro,CAJAS.flatMap(c=>[c.co,c.si,c.si,c.co]));gl.uniform1fv(fondo.u.prende,CAJAS.map(c=>c.prende));
      gl.drawArrays(gl.TRIANGLES,0,3);
      gl.enable(gl.DEPTH_TEST);gl.useProgram(cara.p);gl.bindVertexArray(vao);gl.uniformMatrix4fv(cara.u.vp,false,vp);gl.uniform1f(cara.u.noche,noche);gl.uniform1i(cara.u.lampara,1);
      const dibujar=espejo=>{
        gl.uniform1f(cara.u.espejo,espejo);
        CAJAS.forEach(c=>{
          if(Math.abs(c.x-cx)>visto/2+24)return;
          gl.uniform2f(cara.u.rot,c.co,c.si);gl.uniform1f(cara.u.prende,c.prende);
          caras.forEach((f,i)=>{
            const sol=f.k==='solapa';if(sol&&!c.solapa)return;
            gl.uniform3f(cara.u.med,c.w,sol?c.solapa:c.h,c.d);gl.uniform3f(cara.u.donde,c.x,sol?c.h:0,c.z);gl.uniform3fv(cara.u.norma,f.nm);
            gl.uniform2f(cara.u.tam,i===1||i===3?c.d:c.w,i===2?c.d:sol?99:c.h);
            const luz=c.luz&&i===0?c.luz:[9,9,.1,.1];gl.uniform4fv(cara.u.luz,luz);gl.uniform1f(cara.u.foco,c.foco&&i===1?1:0);
            if(c.foco&&i===1){gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,c.t.foco);gl.activeTexture(gl.TEXTURE0);const ex=ojo[0]-c.x,ez=ojo[2]-c.z;gl.uniform3f(cara.u.ojo,ex*c.co-ez*c.si,ojo[1]*espejo,ex*c.si+ez*c.co)}
            const t=c.t[f.k];gl.uniform3fv(cara.u.liso,t?[-1,0,0]:c.n[0]==='b'?[.95,.95,.95]:[.09,.05,.05]);if(t)gl.bindTexture(gl.TEXTURE_2D,t);
            gl.drawArrays(gl.TRIANGLES,i*6,6);
          });
        });
      };
      if(noche>0){gl.clear(gl.DEPTH_BUFFER_BIT);gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE);dibujar(-1);gl.disable(gl.BLEND)}
      gl.clear(gl.DEPTH_BUFFER_BIT);dibujar(1);
      if(noche>0){
        gl.useProgram(halo.p);gl.bindVertexArray(vacio);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE);gl.depthMask(false);gl.uniformMatrix4fv(halo.u.vp,false,vp);gl.uniform2f(halo.u.lado,fx,fy);
        CAJAS.forEach(c=>{
          if(!c.prende)return;const lx=(c.luz[0]-.5)*c.w,lz=c.d/2+1.5;
          gl.uniform3f(halo.u.centro,c.x+lx*c.co+lz*c.si,c.h*(1-c.luz[1]),c.z-lx*c.si+lz*c.co);gl.uniform2f(halo.u.radio,c.w*.9+5,c.h*c.luz[3]+8);gl.uniform1f(halo.u.fuerza,.24*c.prende*noche*c.co);
          gl.drawArrays(gl.TRIANGLE_STRIP,0,4);
        });
        gl.depthMask(true);gl.disable(gl.BLEND);
      }
      textos[0].style.opacity=1-tramo(p,.34,.42);textos[1].style.opacity=tramo(p,.56,.66);
      if(sigue)pedir();
    };
    const pedir=()=>{if(!pedido)pedido=requestAnimationFrame(pintar)};
    // se gira la caja más cercana al dedo o al cursor
    const cual=e=>{const b=lienzo.getBoundingClientRect(),x=(e.clientX-b.left)/b.width*2-1,y=1-(e.clientY-b.top)/b.height*2;let m=null,d=.35;
      CAJAS.forEach(c=>{const w=vp[7]*c.h/2+vp[11]*c.z+vp[15],px=(vp[0]*c.x+vp[12])/w,py=(vp[5]*c.h/2+vp[9]*c.z+vp[13])/w,l=Math.hypot(px-x,(py-y)*.5);if(l<d){d=l;m=c}});return m};
    const girar=(c,g)=>{const v=c.giro;c.mano=tope(c.mano+g,4-Math.max(...c.g),80-Math.min(...c.g));pedir();return v};
    lienzo.addEventListener('pointerdown',e=>{tomada=cual(e);xPrevio=e.clientX;if(tomada)lienzo.setPointerCapture(e.pointerId)});
    lienzo.addEventListener('pointermove',e=>{if(tomada){girar(tomada,(e.clientX-xPrevio)*.45);xPrevio=e.clientX}});
    ['pointerup','pointercancel'].forEach(t=>lienzo.addEventListener(t,()=>{tomada=null}));
    lienzo.addEventListener('keydown',e=>{const g={ArrowLeft:-8,ArrowRight:8}[e.key];if(g){e.preventDefault();CAJAS.forEach(c=>girar(c,g))}});
    lienzo.addEventListener('webglcontextlost',()=>{paso.classList.remove('is-live');lienzo.remove()});
    addEventListener('scroll',pedir,{passive:true});addEventListener('resize',medir);medir();
  };
  const cargar=()=>Promise.all(CAJAS.map(c=>Promise.all(['frente','lado','tapa',...(c.solapa?['solapa']:[]),...(c.foco?['foco']:[])].map(k=>pedirImagen(R+(k==='foco'?`foco-${c.n}`:`argo-${c.n}-${k}`)+'.webp').then(i=>[k,textura(i)]))).then(l=>{c.t=Object.fromEntries(l)}))).then(armar).catch(()=>{});
  if(!('IntersectionObserver' in window))return cargar();
  const io=new IntersectionObserver(e=>{if(e.some(x=>x.isIntersecting)){io.disconnect();cargar()}},{rootMargin:'200% 0px'});io.observe(paso);
})();
