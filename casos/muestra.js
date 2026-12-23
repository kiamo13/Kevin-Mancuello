// Webs e impresos — la interfaz se recorre y la caja gira con el scroll. Sin JS o con movimiento reducido quedan quietas, completas y legibles.
(()=>{
  const piezas=[...document.querySelectorAll('.mu[data-mueve]')];
  if(!piezas.length||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  const tope=v=>Math.min(1,Math.max(0,v)),suave=v=>v*v*(3-2*v);
  const lista=piezas.map(el=>{
    const caja=el.querySelector('.mu-caja'),[a,b]=(el.dataset.mueve||'0 1').split(' ').map(Number);
    const o={el,caja,a,b,fija:el.classList.contains('mu-fija'),mano:0};
    if(caja&&o.fija){ // también se puede girar con el dedo o el mouse
      let x0=null,m0=0;
      caja.addEventListener('pointerdown',e=>{x0=e.clientX;m0=o.mano;caja.setPointerCapture(e.pointerId)});
      caja.addEventListener('pointermove',e=>{if(x0!==null){o.mano=m0+(e.clientX-x0)*.6;pedir()}});
      ['pointerup','pointercancel'].forEach(t=>caja.addEventListener(t,()=>{x0=null}));
    }
    return o;
  });
  let pedido=0;
  const pintar=()=>{
    pedido=0;
    const vh=innerHeight;
    lista.forEach(o=>{
      const r=o.el.getBoundingClientRect();
      if(!o.lista&&r.top<vh*3){o.lista=true;o.el.querySelectorAll('img').forEach(i=>{i.loading='eager'})} // las capturas llegan antes que la escena
      if(r.top>vh||r.bottom<0)return;
      let p=o.fija?tope((-r.top/(r.height-vh)-.06)/.86):tope((vh*.6-r.top)/(vh*.6+r.height*.4));
      if(o.caja){
        // en la escena fija descansa un momento en cada cara
        if(o.fija){const t=p*4,i=Math.min(3,Math.floor(t));p=(i+suave(tope((t-i-.15)/.7)))/4}
        o.caja.style.setProperty('--g',(o.a+(o.b-o.a)*p+o.mano).toFixed(2)+'deg');
      }else o.el.style.setProperty('--p',(o.a+(o.b-o.a)*(o.fija?p:suave(p))).toFixed(4));
    });
  };
  const pedir=()=>{if(!pedido)pedido=requestAnimationFrame(pintar)};
  addEventListener('scroll',pedir,{passive:true});addEventListener('resize',pedir,{passive:true});pintar();
})();
