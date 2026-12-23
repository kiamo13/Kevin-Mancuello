// Genera preview/assets/cv/CV_Kevin-Mancuello.pdf a partir de cv.html.
// Uso: node cv/build.js [salida.pdf]   (necesita Playwright con Chromium)
const {chromium}=require('playwright'),path=require('path');
const out=path.resolve(process.argv[2]||path.join(__dirname,'../preview/assets/cv/CV_Kevin-Mancuello.pdf'));

(async()=>{
 const b=await chromium.launch(),p=await b.newPage({viewport:{width:794,height:1123}});
 p.on('pageerror',e=>{console.error(e);process.exitCode=1});
 await p.goto('file://'+path.join(__dirname,'cv.html'));
 await p.evaluate(()=>document.fonts.ready.then(()=>{}));
 const alto=await p.evaluate(()=>[document.body.scrollHeight,document.body.clientHeight]);
 if(alto[0]>alto[1]+1){console.error('El contenido no entra en la página',alto);process.exitCode=1}
 await p.pdf({path:out,preferCSSPageSize:true,printBackground:true,tagged:true});
 await b.close();
})();
