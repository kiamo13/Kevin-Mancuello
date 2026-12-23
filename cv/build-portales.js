// Genera la versión del CV para portales de empleo. Uso: node cv/build-portales.js salida.pdf [en]
const {chromium}=require('playwright'),path=require('path');
if(!process.argv[2]){console.error('Falta la ruta de salida');process.exit(1)}
(async()=>{
 const b=await chromium.launch(),p=await b.newPage();
 await p.goto('file://'+path.join(__dirname,process.argv[3]==='en'?'cv-portales-en.html':'cv-portales.html'));
 await p.evaluate(()=>document.fonts.ready);
 await p.pdf({path:path.resolve(process.argv[2]),preferCSSPageSize:true,tagged:true});
 await b.close();
})();
