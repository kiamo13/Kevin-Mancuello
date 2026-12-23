// Apertura: la cabeza baja desde arriba y queda flotando mientras el nombre entra desde los costados, KEVIN por la izquierda y
// MANCUELLO por la derecha. Es un solo movimiento: todo sale y se detiene junto (los trazos están en styles.css, «v195 — apertura»).
// Con movimiento reducido, o si la página abre más abajo, se ve la portada quieta.
(()=>{
  const hero=document.querySelector('.hero'),cara=document.getElementById('avatar-stage');
  if(!hero||!cara)return;
  let listo=false;
  const fin=()=>{if(listo)return;listo=true;hero.classList.add('ya-entro');hero.classList.remove('entrando');};
  if(matchMedia('(prefers-reduced-motion: reduce)').matches||document.documentElement.classList.contains('is-lite')||scrollY>innerHeight*.4){fin();return;}
  function arrancar(){
    if(listo)return;
    if(scrollY>innerHeight*.4){fin();return;}
    hero.classList.add('entrando');setTimeout(fin,1800);
    // si cambia el tamaño o alguien ya abrió el menú, se corta y queda la portada
    addEventListener('resize',fin,{once:true});cara.addEventListener('click',fin,{once:true,capture:true});
  }
  const cargada=new Promise(r=>{const n=()=>cara.classList.contains('avatar-ready')?r():cara.querySelector('.avatar-error')?r(1):requestAnimationFrame(n);n();});
  const letra=Promise.race([document.fonts.load('400 100px "Boldonse KM"','KEVIN'),new Promise(r=>setTimeout(r,900))]);
  setTimeout(()=>{if(!hero.classList.contains('entrando'))fin();},2800);
  Promise.all([cargada,letra]).then(([falla])=>falla?fin():arrancar()).catch(fin);
})();
