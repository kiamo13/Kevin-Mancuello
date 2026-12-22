// Genera preview/assets/cv/CV_Kevin-Mancuello.pdf a partir de cv.html.
// Uso: node cv/build.js [salida.pdf]   (necesita Playwright con Chromium)
const {chromium}=require('playwright'),fs=require('fs'),path=require('path');
const out=path.resolve(process.argv[2]||path.join(__dirname,'../preview/assets/cv/CV_Kevin-Mancuello.pdf'));

// El personaje se toma de personaje.js: si cambia en el sitio, cambia en el CV.
// PERSONAJE=ruta permite usar otra versión del archivo antes de que se publique.
const js=fs.readFileSync(process.env.PERSONAJE||path.join(__dirname,'../preview/personaje.js'),'utf8');
const dibujo=js.slice(js.indexOf('const C={'),js.indexOf("const NS='http"));

(async()=>{
 const b=await chromium.launch(),p=await b.newPage({viewport:{width:794,height:1123}});
 p.on('pageerror',e=>{console.error(e);process.exitCode=1});
 await p.goto('file://'+path.join(__dirname,'cv.html'));
 await p.addScriptTag({content:`(()=>{${dibujo};
  document.querySelectorAll('figure[data-etapa]').forEach(f=>{const n=+f.dataset.etapa;
   f.insertAdjacentHTML('afterbegin','<svg viewBox="-100 -345 205 233" aria-hidden="true">'+svgWalker(1,f.dataset.ropa,STAND,n).replaceAll('wk-torso','torso'+n)+'</svg>')})})()`});
 await p.evaluate(async()=>{await document.fonts.ready;await Promise.all([...document.images].map(i=>i.decode()))});
 const alto=await p.evaluate(()=>[document.body.scrollHeight,document.body.clientHeight]);
 if(alto[0]>alto[1]+1){console.error('El contenido no entra en la página',alto);process.exitCode=1}
 await p.pdf({path:out,preferCSSPageSize:true,printBackground:true,tagged:true});
 await b.close();
})();
