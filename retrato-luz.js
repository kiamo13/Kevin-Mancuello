// v172 — Sobre mí: una luz violeta sigue el mouse y modela el retrato.
// El relieve (retrato-relieve.webp: normal X, normal Y y altura, apilados) permite calcular luz, brillo y sombra por píxel.
// En el celular la luz sigue el dedo y, al deslizar sin tocar el retrato, lo recorre sola. En modo liviano se dibuja con menos píxeles; con movimiento reducido queda la foto tal cual.
(()=>{
  const img=document.querySelector('.about-portrait[data-relieve]');
  const zone=document.getElementById('about');
  if(!img||!zone)return;
  if(window.matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  const VS='attribute vec2 p;varying vec2 v;void main(){v=p*.5+.5;v.y=1.-v.y;gl_Position=vec4(p,0,1);}';
  // Coordenadas en anchos de foto; z hacia quien mira.
  const FS=`precision highp float;varying vec2 v;uniform sampler2D foto,rel;uniform vec4 crop;uniform vec3 luz;uniform float k,asp;
  float plano(vec2 u,float i){return texture2D(rel,vec2(u.x,(clamp(u.y,.001,.999)+i)/3.)).r;}
  float alto(vec2 u){return plano(u,2.)*.42;}
  float ruido(vec2 c){return fract(52.9829189*fract(dot(c,vec2(.06711056,.00583715))));}
  void main(){
    vec2 u=crop.xy+v*crop.zw;vec4 t=texture2D(foto,u);
    if(t.a<.004){gl_FragColor=vec4(0.);return;}
    vec3 c=t.rgb/t.a,base=pow(c,vec3(2.2));
    vec3 n=vec3(plano(u,0.)*2.-1.,1.-plano(u,1.)*2.,0.);n.z=sqrt(max(.02,1.-dot(n.xy,n.xy)));n=normalize(n);
    vec3 pos=vec3(u.x,u.y*asp,alto(u)),d=luz-pos;float r2=dot(d,d);vec3 l=d/sqrt(r2);
    float lum=dot(base,vec3(.3,.59,.11));
    float piel=smoothstep(.02,.12,base.r-base.b);
    float dif=clamp((dot(n,l)+.12)/1.12,0.,1.);
    float s=1.,j=ruido(gl_FragCoord.xy);
    for(int i=0;i<18;i++){float q=(float(i)+j)/18.;q=q*q*.55+.006;vec3 w=pos+d*q;
      float h=alto(vec2(w.x,w.y/asp))-w.z;s=min(s,1.-smoothstep(.004,.05+.12*q,h));}
    vec3 h=normalize(l+vec3(0,0,1));float nh=max(dot(n,h),0.);
    float bri=pow(nh,26.)*.055*piel+pow(nh,9.)*.012*(1.-piel);
    float caida=1./(1.+r2*7.);
    vec3 alb=mix(base+vec3(.018,.016,.026),base*.8+lum*.2,piel);
    vec3 col=vec3(.25,.07,1.);
    vec3 suma=(alb*dif*6.4+bri*3.5*step(0.,dot(n,l)))*mix(.12,1.,s)*caida*col;
    vec3 o=base*mix(vec3(1.),vec3(.6,.55,.74),k)+suma*k*1.8;
    o=mix(o,1.-exp(-o*1.25),smoothstep(.35,1.,max(o.r,max(o.g,o.b)))*k);
    gl_FragColor=vec4(pow(clamp(o,0.,1.),vec3(1./2.2))*t.a,t.a);
  }`;
  let gl,cv,loc,ready=false,starting=false,raf=0,last=0,box=null,tope=document.documentElement.classList.contains('is-lite')?1:2,lentos=0;
  const to={x:.5,y:.4,k:0},now={x:.5,y:.4,k:0};
  const load=src=>new Promise((ok,no)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=no;i.src=src;});
  async function start(){
    starting=true;
    try{
      const [foto,rel]=await Promise.all([load(img.currentSrc||img.src),load(img.dataset.relieve)]);
      cv=document.createElement('canvas');cv.className='about-portrait about-luz';cv.setAttribute('aria-hidden','true');
      gl=cv.getContext('webgl',{alpha:true,premultipliedAlpha:true,antialias:false,powerPreference:'low-power'});
      if(!gl)return;
      const pr=gl.createProgram();
      [[gl.VERTEX_SHADER,VS],[gl.FRAGMENT_SHADER,FS]].forEach(([t,s])=>{const h=gl.createShader(t);gl.shaderSource(h,s);gl.compileShader(h);gl.attachShader(pr,h);});
      gl.linkProgram(pr);if(!gl.getProgramParameter(pr,gl.LINK_STATUS))return;
      gl.useProgram(pr);
      gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
      const a=gl.getAttribLocation(pr,'p');gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,2,gl.FLOAT,false,0,0);
      [[foto,'foto',true],[rel,'rel',false]].forEach(([i,name,pre],n)=>{
        gl.activeTexture(gl.TEXTURE0+n);gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());
        gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,pre);
        gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,i);
        [[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE],[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR]].forEach(q=>gl.texParameteri(gl.TEXTURE_2D,q[0],q[1]));
        gl.uniform1i(gl.getUniformLocation(pr,name),n);
      });
      loc={crop:gl.getUniformLocation(pr,'crop'),luz:gl.getUniformLocation(pr,'luz'),k:gl.getUniformLocation(pr,'k'),asp:gl.getUniformLocation(pr,'asp')};
      cv.addEventListener('webglcontextlost',()=>{ready=false;encender(false);cv.remove();img.style.opacity='';});
      img.after(cv);ready=true;fit();encender(!!to.k);
    }catch(e){/* sin relieve o sin WebGL queda la foto */}
  }
  // mismo recorte que object-fit:cover con object-position 50% 0
  function fit(){
    if(!ready)return;
    const w=img.offsetWidth,h=img.offsetHeight,W=img.naturalWidth,H=img.naturalHeight,s=Math.max(w/W,h/H),dpr=Math.min(tope,window.devicePixelRatio||1);
    cv.width=Math.round(w*dpr);cv.height=Math.round(h*dpr);gl.viewport(0,0,cv.width,cv.height);
    box={w:w/(W*s),h:h/(H*s),asp:H/W};box.x=(1-box.w)/2;
    gl.uniform4f(loc.crop,box.x,0,box.w,box.h);gl.uniform1f(loc.asp,box.asp);
    if(now.k>0)wake();
  }
  function draw(t){
    raf=0;
    // si el equipo no llega a unos 30 cuadros por segundo, se dibuja con menos píxeles
    if(tope>1&&t-last>34&&t-last<400){if(++lentos>10){lentos=0;tope=tope>1.5?1.4:1;fit();}}else if(lentos)lentos--;
    const dt=Math.min(.05,(t-last)/1000||.016);last=t;
    const f=1-Math.exp(-dt*9),g=1-Math.exp(-dt*(to.k?4.5:3));
    now.x+=(to.x-now.x)*f;now.y+=(to.y-now.y)*f;now.k+=(to.k-now.k)*g;
    const still=Math.abs(to.x-now.x)+Math.abs(to.y-now.y)<.0006&&Math.abs(to.k-now.k)<.004;
    if(still)now.k=to.k;
    gl.uniform3f(loc.luz,now.x,now.y*box.asp,.55);gl.uniform1f(loc.k,now.k);gl.drawArrays(gl.TRIANGLES,0,3);
    const on=now.k>0;cv.style.opacity=on?'1':'0';img.style.opacity=on?'0':'';
    if(!still)wake();
  }
  function wake(){if(ready&&!raf){if(!now.k)last=performance.now();raf=requestAnimationFrame(draw);}}
  function encender(on){to.k=on?1:0;document.documentElement.classList.toggle('luz-en-retrato',on&&ready);wake();}
  const seguir=(cx,cy)=>{
    if(!starting)start();
    const r=img.getBoundingClientRect(),x=(cx-r.left)/r.width,y=(cy-r.top)/r.height;
    // la estela y el retrato comparten la misma luz: lejos lo deja en penumbra, cerca lo modela
    const b=box||{x:0,w:1,h:1};to.x=b.x+x*b.w;to.y=y*b.h;if(now.k<.01){now.x=to.x;now.y=to.y;}
    encender(true);
  };
  if(window.matchMedia('(hover:hover) and (pointer:fine)').matches){
    zone.addEventListener('pointermove',e=>{if(e.pointerType!=='touch')seguir(e.clientX,e.clientY);},{passive:true});
    zone.addEventListener('pointerleave',()=>encender(false));
  }else{
    let apaga=0,dedo=0;
    const halo=document.createElement('i'),raiz=document.documentElement.classList;halo.className='about-halo';halo.setAttribute('aria-hidden','true');zone.prepend(halo);
    const luego=ms=>{clearTimeout(apaga);apaga=setTimeout(()=>{encender(false);raiz.remove('luz-pasa');},ms);};
    const tocar=e=>{const p=e.touches[0];dedo=performance.now();raiz.remove('luz-pasa');seguir(p.clientX,p.clientY);luego(2200);};
    zone.addEventListener('touchstart',tocar,{passive:true});zone.addEventListener('touchmove',tocar,{passive:true});
    // mientras el retrato pasa por la pantalla, la luz cruza de un lado al otro
    window.addEventListener('scroll',()=>{
      const r=img.getBoundingClientRect(),H=window.innerHeight;
      if(r.bottom<0||r.top>H||performance.now()-dedo<500)return;
      const q=Math.max(0,Math.min(1,(H-r.top)/(H+r.height)));
      const x=r.left+r.width*(1.15-1.3*q),y=r.top+r.height*(.18+.2*Math.sin(q*Math.PI)),z=zone.getBoundingClientRect();
      halo.style.transform=`translate(${(x-z.left).toFixed(1)}px,${(y-z.top).toFixed(1)}px)`;
      raiz.toggle('luz-pasa',r.top<H*.8&&r.bottom>H*.15);seguir(x,y);luego(1400);
    },{passive:true});
  }
  window.addEventListener('resize',fit,{passive:true});
})();
