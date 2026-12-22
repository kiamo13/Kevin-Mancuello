// Mariano: las quince formas caen sueltas y se ordenan en la grilla con el scroll. Sin JS o con movimiento reducido, ya está armada.
(()=>{
  const paso=document.querySelector('.ma-paso');
  if(!paso||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  const escena=paso.querySelector('.ma-escena'),grilla=paso.querySelector('.ma-grilla');
  const formas=[...grilla.querySelectorAll('.ma-forma')],fotos=[...grilla.querySelectorAll('.ma-foto')];
  paso.classList.add('is-live');

  const lim=v=>Math.min(1,Math.max(0,v)),suave=t=>1-Math.pow(1-t,3);
  // dónde queda cada pieza suelta: columna a lo ancho de la pantalla, altura del montón y giro en cuartos
  const sueltas=[[.04,0,1],[.18,.1,-1],[.33,0,1],[.47,.12,2],[.62,0,-1],[.77,.1,1],[.9,0,-2],[.11,.85,2],[.4,.95,-1],[.7,.9,1],[.97,.8,-1],[.26,.8,1],[.55,.85,-2],[.84,.95,2],[.02,1.05,-1]];
  let base=[],pedido=0;
  const medir=()=>{
    const g=grilla.getBoundingClientRect(),e=escena.getBoundingClientRect(),c=g.width/(innerWidth<=860&&innerHeight>innerWidth?3:5);
    base=formas.map((f,i)=>{
      const [x,y,q]=sueltas[i],giro=q*90+(i%2?14:-11);
      return{x:x*e.width-c/2-(g.left-e.left)-f.offsetX,y:e.height-c*(.62+y*.8)-(g.top-e.top)-f.offsetY,giro};
    });
  };
  // posición de cada celda, sin transform
  const celdas=()=>formas.forEach(f=>{const s=getComputedStyle(f);f.offsetX=parseFloat(s.left);f.offsetY=parseFloat(s.top)});
  const pintar=()=>{
    pedido=0;
    const r=paso.getBoundingClientRect();
    if(r.top>innerHeight||r.bottom<0)return;
    const p=lim(-r.top/(r.height-escena.offsetHeight));
    formas.forEach((f,i)=>{
      const e=suave(lim((p-.04-i*.026)/.26)),b=base[i],q=1-e;
      f.style.transform=`translate(${(b.x*q).toFixed(1)}px,${(b.y*q).toFixed(1)}px) rotate(${(b.giro*q).toFixed(1)}deg)`;
    });
    // los contenedores se extienden desde una celda, como en la presentación del sistema
    fotos.forEach((f,i)=>{
      const e=suave(lim((p-.7-i*.05)/.14)),q=((1-e)*100).toFixed(1);
      f.style.clipPath=f.dataset.lado==='x'?`inset(0 0 0 ${q}%)`:`inset(${q}% 0 0 0)`;
      f.style.visibility=e>0?'visible':'hidden';
      formas.forEach(s=>{if((f.dataset.tapa||'').split(' ').includes(s.dataset.n))s.style.opacity=e>.98?0:1});
    });
  };
  const pedir=()=>{if(!pedido)pedido=requestAnimationFrame(pintar)};
  const ajustar=()=>{celdas();medir();pedir()};
  addEventListener('scroll',pedir,{passive:true});addEventListener('resize',ajustar);addEventListener('load',ajustar);
  celdas();medir();pintar();
})();
