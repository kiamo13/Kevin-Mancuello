// Lo que comparten las escenas de cajas en WebGL (argo.js y huevos.js): programas, texturas y cámara.
window.Cajas3D=(()=>{
  const tope=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),tramo=(p,a,b)=>{const v=tope((p-a)/(b-a));return v*v*(3-2*v)};
  const pedirImagen=u=>new Promise((si,no)=>{const i=new Image();i.onload=()=>si(i);i.onerror=no;i.src=u});
  const motor=gl=>{
    const fino=gl.getExtension('EXT_texture_filter_anisotropic');
    const programa=(v,f)=>{
      const p=gl.createProgram();[[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f]].forEach(([t,s])=>{const o=gl.createShader(t);gl.shaderSource(o,`#version 300 es\nprecision highp float;\n${s}`);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(o));gl.attachShader(p,o)});
      gl.linkProgram(p);const u={};for(let i=0,n=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);i<n;i++){const a=gl.getActiveUniform(p,i).name;u[a.replace('[0]','')]=gl.getUniformLocation(p,a)}
      return{p,u};
    };
    const textura=i=>{
      const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,i);gl.generateMipmap(gl.TEXTURE_2D);
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);[gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T].forEach(w=>gl.texParameteri(gl.TEXTURE_2D,w,gl.CLAMP_TO_EDGE));
      if(fino)gl.texParameterf(gl.TEXTURE_2D,fino.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(8,gl.getParameter(fino.MAX_TEXTURE_MAX_ANISOTROPY_EXT)));return t;
    };
    return{programa,textura};
  };
  // La cámara mira a la altura «cen» y solo se inclina hacia abajo. Matriz de proyección por vista, en columnas
  const camara=({cx,cen,dist,baja,tan,aspecto})=>{
    const co=Math.cos(baja),si=Math.sin(baja),ojo=[cx,cen+dist*si,dist*co],ce=20,le=900,fx=1/(tan*aspecto),fy=1/tan;
    const pz=(le+ce)/(ce-le),pw=2*le*ce/(ce-le),tx=-ojo[0],ty=-(co*ojo[1]-si*ojo[2]),tz=-(si*ojo[1]+co*ojo[2]);
    return{ojo,co,si,fx,fy,vp:new Float32Array([fx,0,0,0, 0,fy*co,pz*si,-si, 0,-fy*si,pz*co,-co, fx*tx,fy*ty,pz*tz+pw,-tz])};
  };
  return{tope,tramo,pedirImagen,motor,camara};
})();
