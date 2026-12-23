// Genera el CV del sitio en preview/assets/cv/. Necesita Playwright con Chromium.
// Uso: node cv/build.js      cv.html    -> CV_Kevin-Mancuello.pdf
//      node cv/build.js en   cv-en.html -> CV_Kevin-Mancuello_EN.pdf
const {chromium}=require('playwright'),path=require('path');
const en=process.argv[2]==='en';
const out=path.join(__dirname,`../preview/assets/cv/CV_Kevin-Mancuello${en?'_EN':''}.pdf`);

(async()=>{
 const b=await chromium.launch(),p=await b.newPage({viewport:{width:794,height:1123}});
 p.on('pageerror',e=>{console.error(e);process.exitCode=1});
 await p.goto('file://'+path.join(__dirname,en?'cv-en.html':'cv.html'));
 await p.evaluate(()=>document.fonts.ready.then(()=>{}));
 const alto=await p.evaluate(()=>[document.body.scrollHeight,document.body.clientHeight]);
 if(alto[0]>alto[1]+1){console.error('El contenido no entra en la página',alto);process.exitCode=1}
 await p.pdf({path:out,preferCSSPageSize:true,printBackground:true,tagged:true});
 await b.close();
})();
