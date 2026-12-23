// Apertura: la portada arranca cubierta por la pintura verde del cierre. Escurre, descubre la cabeza que emerge y lo que queda
// se recoge hasta formar KEVIN. Sin WebGL2, con movimiento reducido o si la página abre más abajo, se ve la portada quieta.
(()=>{
  const hero=document.querySelector('.hero'),cara=document.getElementById('avatar-stage'),nombre=hero&&hero.querySelector('.hero-giant');
  if(!nombre||!cara)return;
  const fin=()=>hero.classList.add('ya-entro');
  if(matchMedia('(prefers-reduced-motion: reduce)').matches||document.documentElement.classList.contains('is-lite')||scrollY>innerHeight*.4){fin();return;}
  const FRAG=`#version 300 es
precision highp float;
uniform sampler2D nitido,campo;uniform vec2 tam;uniform float esc,t,baja,resta,blanco,brilla;uniform int capa;out vec4 sale;
float pliegue(vec2 p){
  p/=480.;p+=.35*vec2(sin(p.y*2.1+t*.9),cos(p.x*1.7-t*.8));p+=.22*vec2(sin(p.y*3.7-t+1.3),cos(p.x*3.1+t*.8));
  return sin(p.x*2.6+p.y*3.4+t*.7)*.5+sin(p.x*-2.2+p.y*4.6-t*.5+2.)*.32;
}
float olas(vec2 p){return sin(p.x*.011+t*2.1)*.5+sin(p.x*.023-p.y*.009+1.7-t*1.6)*.3+sin(p.y*.017+p.x*.006+t*1.9)*.4;}
// el borde de arriba baja en lomos redondos y anchos, cada uno a su ritmo
float lomos(float x){return sin(x*.0062+.9)*.5+sin(x*.0137+2.3+t*.5)*.3+sin(x*.0231+4.4-t*.7)*.14;}
// distancia (en px) hacia adentro de la pintura: positiva donde hay
float cuanto(vec2 p){
  if(capa==1)return p.y-(mix(-150.,tam.y+150.,baja)-lomos(p.x)*150.*smoothstep(0.,.3,baja));
  float d=texture(campo,p/tam).r;                     // distancia a las letras de KEVIN
  return resta+olas(p)*min(resta*.32,95.)-d;
}
void main(){
  vec2 p=vec2(gl_FragCoord.x,tam.y*esc-gl_FragCoord.y)/esc;
  float k=cuanto(p),e=mix(1.5,7.,brilla);vec2 g=vec2(cuanto(p+vec2(e,0.))-cuanto(p-vec2(e,0.)),cuanto(p+vec2(0.,e))-cuanto(p-vec2(0.,e)))/(2.*e);
  float hay=smoothstep(-.8,.8,k);
  vec4 n=texture(nitido,p/tam);
  if(capa==0)hay=max(hay,n.r*step(resta,60.));
  // borde grueso, como pintura con cuerpo
  float w=mix(9.,24.,brilla),q=clamp(k/w,0.,1.);
  vec2 s=-normalize(g+1e-5)*(1.-q)*(1.-q)*1.25;
  float f=pliegue(p);s+=vec2(pliegue(p+vec2(3.,0.))-f,pliegue(p+vec2(0.,3.))-f)/3.*78.;
  s*=brilla;
  vec3 N=normalize(vec3(s,1.));vec2 v=2.*N.z*N.xy;
  float luz=dot(N.xy,normalize(vec2(-.55,-.83)));
  vec3 c=vec3(.518,1.,0.);
  c=mix(c,vec3(.19,.62,.0),clamp(-luz*1.5,0.,.85));c=mix(c,vec3(.74,1.,.36),clamp(luz*1.3,0.,.7));
  vec2 b=mat2(.83,.55,-.55,.83)*v;
  float br=smoothstep(.27,.335,-b.y)*(1.-smoothstep(.36,.66,-b.y))*(1.-smoothstep(.35,.7,abs(b.x)));
  c=mix(c,vec3(.93,1.,.78),br*.92);
  if(capa==0){                                                     // MANCUELLO crece desde el centro de cada trazo
    float d=texture(campo,p/tam).g,m=n.g*smoothstep(-1.2,1.2,blanco-d);
    c=mix(c,vec3(.957,.949,.929),m);hay=max(hay,m);
  }
  sale=vec4(c*hay,hay);
}`;
  function capa(num,z){
    const c=document.createElement('canvas');c.className='apertura';c.style.zIndex=z;c.setAttribute('aria-hidden','true');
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
    const U={};for(const n of ['nitido','campo','tam','esc','t','baja','resta','blanco','brilla','capa'])U[n]=gl.getUniformLocation(prog,n);
    const tex=(i,fmt,w,h,tipo,src)=>{gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());
      for(const [k,v] of [[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,k,v);
      if(w)gl.texImage2D(gl.TEXTURE_2D,0,fmt,w,h,0,gl.RGBA,tipo,src);else gl.texImage2D(gl.TEXTURE_2D,0,fmt,gl.RGBA,tipo,src);};
    gl.uniform1i(U.nitido,0);gl.uniform1i(U.campo,1);gl.uniform1i(U.capa,num);
    return {c,gl,U,tex};
  }
  const fondo=capa(0,1),frente=fondo&&capa(1,10);
  if(!frente){fin();return;}
  const capas=[fondo,frente];
  const quitar=()=>{capas.forEach(k=>{k.c.remove();const x=k.gl.getExtension('WEBGL_lose_context');if(x)x.loseContext();});};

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
  let W=0,H=0,lejos=1;
  function preparar(){
    const caja=hero.getBoundingClientRect();W=Math.round(caja.width);H=Math.round(caja.height);lejos=2*Math.hypot(W,H);
    const esc=Math.min(devicePixelRatio||1,1.5,Math.sqrt(2.4e6/(W*H))),m=document.createElement('canvas');m.width=Math.round(W*esc);m.height=Math.round(H*esc);
    const x=m.getContext('2d');x.fillStyle='#000';x.fillRect(0,0,m.width,m.height);x.scale(m.width/W,m.height/H);x.globalCompositeOperation='lighter';
    [...nombre.children].forEach((s,i)=>{
      const est=getComputedStyle(s),nodo=s.firstChild,rg=document.createRange();x.font=est.fontWeight+' '+est.fontSize+' '+est.fontFamily;x.fillStyle=i?'#0f0':'#f00';
      const alza=x.measureText('H').fontBoundingBoxAscent;
      [...nodo.data].forEach((l,j)=>{rg.setStart(nodo,j);rg.setEnd(nodo,j+1);const r=rg.getBoundingClientRect();x.fillText(l,r.left-caja.left,r.top-caja.top+alza);});
    });
    const w=Math.min(760,Math.round(W/1.8)),h=Math.round(w*H/W),c=document.createElement('canvas');c.width=w;c.height=h;
    const y=c.getContext('2d',{willReadFrequently:true});y.imageSmoothingQuality='high';y.drawImage(m,0,0,w,h);
    const px=y.getImageData(0,0,w,h).data,datos=new Float32Array(w*h*4),paso=W/w;
    for(let k=0;k<2;k++){
      const den=new Float32Array(w*h),fue=new Float32Array(w*h);for(let i=0;i<den.length;i++){den[i]=px[i*4+k]/255;fue[i]=1-den[i];}
      const a=distancia(den,w,h),b=distancia(fue,w,h);for(let i=0;i<a.length;i++)datos[i*4+k]=(den[i]>.98?-b[i]:a[i])*paso;
    }
    for(const k of capas){
      k.c.width=m.width;k.c.height=m.height;k.gl.viewport(0,0,m.width,m.height);
      k.tex(0,k.gl.RGBA,0,0,k.gl.UNSIGNED_BYTE,m);k.tex(1,k.gl.RGBA16F,w,h,k.gl.FLOAT,datos);
      k.gl.uniform2f(k.U.tam,W,H);k.gl.uniform1f(k.U.esc,m.width/W);
    }
  }
  const entre=(a,b,t)=>Math.min(1,Math.max(0,(t-a)/(b-a))),suave=t=>t*t*(3-2*t);
  function pintar(t,s){ // s: segundos desde que empieza a escurrir
    const baja=Math.pow(entre(.05,.92,s),1.5),r=entre(.34,1.3,s),resta=lejos*.36*Math.pow(1-r,2.6)-2*suave(entre(1.1,1.4,s)),blanco=-46+48*(1-Math.pow(1-entre(.62,1.25,s),2.4)),brilla=1-suave(entre(1.05,1.55,s));
    capas.forEach((k,i)=>{
      if(i&&baja>=1){k.c.style.display='none';return;}
      const {gl,U}=k;gl.uniform1f(U.t,t);gl.uniform1f(U.baja,baja);gl.uniform1f(U.resta,resta);gl.uniform1f(U.blanco,s<.6?-1e4:blanco);gl.uniform1f(U.brilla,brilla);
      gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);gl.drawArrays(gl.TRIANGLES,0,3);
    });
  }
  const mirar=(x,y)=>document.dispatchEvent(new CustomEvent('km:mirar',{detail:{x,y}}));
  let t0=0,sale=0,miro=0,cancelado=false;
  function cuadro(ahora){
    if(cancelado)return;
    t0=t0||ahora;const t=(ahora-t0)/1000,listo=cara.classList.contains('avatar-ready');
    if(!sale&&(listo||t>2)){
      sale=ahora;
      // la cabeza emerge de abajo mientras la pintura le escurre
      cara.animate([{translate:'0 34%',scale:'1.04 .94',easing:'cubic-bezier(.2,.7,.3,1)'},{translate:'0 -2.2%',scale:'.985 1.02',offset:.62,easing:'ease-in-out'},{translate:'0 .5%',scale:'1.004 .996',offset:.82,easing:'ease-in-out'},{translate:'0 0',scale:'1 1'}],{duration:1350,fill:'backwards'});
      // los textos chicos aparecen cuando ya no hay pintura detrás
      hero.querySelectorAll('.hero-greeting,.hero-role').forEach(x=>x.animate([{opacity:0},{opacity:1}],{duration:320,delay:920,fill:'backwards'}));
    }
    const s=sale?(ahora-sale)/1000:0,h=hero.getBoundingClientRect();
    if(miro===0&&s>.45){miro=1;mirar(h.left+W*.08,h.top+H*.2);}      // sigue la pintura hacia KEVIN y vuelve a mirarte
    if(miro===1&&s>1.5){miro=2;mirar(h.left+W*.5,h.top+H*.55);}
    if(s>=1.56){terminar();return;}
    pintar(3+t,s);requestAnimationFrame(cuadro);
  }
  function terminar(){if(cancelado)return;cancelado=true;fin();requestAnimationFrame(quitar);}
  const tope=new Promise(r=>setTimeout(r,900));
  Promise.race([document.fonts.load('400 100px "Boldonse KM"','KEVIN'),tope]).then(()=>{
    if(scrollY>innerHeight*.4){quitar();fin();return;}
    preparar();pintar(3,0);hero.append(fondo.c,frente.c);hero.classList.add('entrando');requestAnimationFrame(cuadro);
    // si cambia el tamaño o alguien ya abrió el menú, se corta y queda la portada
    addEventListener('resize',terminar,{once:true});cara.addEventListener('click',terminar,{once:true});
  }).catch(fin);
})();
