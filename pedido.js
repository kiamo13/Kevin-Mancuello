// «Contame tu proyecto»: tres preguntas y un presupuesto opcional que arman el mensaje de WhatsApp.
// El código del final lo lee la calculadora privada de Kevin. Acá no va ningún precio: el repo es público.
// Sin JavaScript, el botón sigue siendo el enlace directo a WhatsApp.
(()=>{
 const boton=document.querySelector('[data-pedido]');
 if(!boton||typeof HTMLDialogElement==='undefined')return;
 const en=document.documentElement.lang==='en',t=(es,ing)=>en?ing:es;
 const QUE=[['I',t('Identidad visual','Visual identity')],['M',t('Motion y animación','Motion and animation')],['L',t('Ilustración y personajes','Illustration and characters')],['C',t('Campaña y redes','Campaign and social')],['N',t('Todavía no sé','Not sure yet')]];
 const USO=[['R',t('Redes y web','Social and web')],['P',t('Impreso','Print')],['V',t('Vía pública','Outdoor')],['T','TV']];
 const CUANDO=[['1',t('Menos de dos semanas','Under two weeks')],['2',t('Un mes','A month')],['3',t('Dos o tres meses','Two or three months')],['4',t('Sin apuro','No rush')]];
 const grupo=(nombre,titulo,ops,tipo)=>`<fieldset><legend>${titulo}</legend><div class="pd-ops">${ops.map(([v,l])=>`<label><input type="${tipo}" name="${nombre}" value="${v}"><span>${l}</span></label>`).join('')}</div></fieldset>`;
 let d;
 const armar=()=>{
  d=document.createElement('dialog');d.className='pedido';d.setAttribute('aria-labelledby','pd-titulo');
  d.innerHTML=`<form novalidate>
   <div class="pd-alto"><h2 id="pd-titulo">${t('Contame tu proyecto','Tell me about your project')}</h2><button type="button" class="pd-cerrar">${t('Cerrar','Close')}</button></div>
   ${grupo('que',t('¿Qué necesitás?','What do you need?'),QUE,'checkbox')}
   ${grupo('uso',t('¿Dónde se va a ver?','Where will it be seen?'),USO,'checkbox')}
   ${grupo('cuando',t('¿Para cuándo?','When do you need it?'),CUANDO,'radio')}
   <div class="pd-plata"><label for="pd-monto">${t('Presupuesto, si ya tenés uno','Budget, if you have one')}</label><div><select name="moneda" aria-label="${t('Moneda','Currency')}"><option value="G">Gs.</option><option value="U"${en?' selected':''}>US$</option></select><input id="pd-monto" name="monto" inputmode="numeric" autocomplete="off" maxlength="15"></div></div>
   <p class="pd-aviso" role="status"></p>
   <a class="pd-enviar" target="_blank" rel="noopener noreferrer">${t('Seguir en WhatsApp','Continue on WhatsApp')}</a>
  </form>`;
  document.body.appendChild(d);
  const f=d.querySelector('form'),monto=f.elements.monto,aviso=d.querySelector('.pd-aviso'),enviar=d.querySelector('.pd-enviar');
  const marcados=n=>[...f.querySelectorAll(`[name=${n}]:checked`)].map(i=>i.value);
  const nombres=(ops,v)=>ops.filter(o=>v.includes(o[0])).map(o=>o[1].toLowerCase().replace('tv','TV')).join(', ');
  const poner=()=>{
   const que=marcados('que'),uso=marcados('uso'),cuando=marcados('cuando')[0]||'0',cifra=monto.value.replace(/\D/g,'').replace(/^0+/,''),mon=f.elements.moneda.value;
   const plata=cifra?(mon==='U'?'US$ ':'Gs. ')+Number(cifra).toLocaleString(en?'en-US':'es-PY'):'';
   const lineas=[t('Hola, Kevin. Vengo de tu página.','Hi Kevin, I’m coming from your website.')];
   if(que.length)lineas.push(que.includes('N')&&que.length===1?t('Todavía no sé bien qué necesito.','I’m not sure yet what I need.'):t('Necesito: ','I need: ')+nombres(QUE.slice(0,4),que)+'.');
   if(uso.length)lineas.push(t('Se va a ver en: ','It will be seen in: ')+nombres(USO,uso)+'.');
   if(cuando!=='0')lineas.push(t('Plazo: ','Timing: ')+nombres(CUANDO,[cuando])+'.');
   if(plata)lineas.push(t('Presupuesto: ','Budget: ')+plata+'.');
   lineas.push('',`KM1${en?'I':'E'}.${que.join('')||'0'}.${uso.join('')||'0'}.${cuando}.${cifra?mon+cifra:'0'}`);
   enviar.href='https://wa.me/595981923361?text='+encodeURIComponent(lineas.join('\n'));
   // la respuesta en el momento: qué va a recibir, según lo que marcó
   const charla=que.includes('N')||que.length>1||uso.includes('V')||uso.includes('T');
   aviso.textContent=!que.length?'':charla?t('Esto conviene hablarlo. Te contesto con un par de preguntas.','This one is worth a chat. I’ll reply with a couple of questions.'):t('Te contesto con un rango de precio y un plazo.','I’ll reply with a price range and a timeline.');
   return que.length;
  };
  // «Todavía no sé» y las demás opciones se excluyen
  f.addEventListener('change',e=>{
   if(e.target.name==='que'&&e.target.checked)f.querySelectorAll('[name=que]').forEach(i=>{if((i.value==='N')!==(e.target.value==='N'))i.checked=false});
   poner();
  });
  monto.addEventListener('input',poner);
  monto.addEventListener('blur',()=>{const n=monto.value.replace(/\D/g,'').replace(/^0+/,'');monto.value=n?Number(n).toLocaleString(en?'en-US':'es-PY'):''});
  f.addEventListener('submit',e=>{e.preventDefault();enviar.click()});
  enviar.addEventListener('click',e=>{
   if(poner()){d.close();return}
   e.preventDefault();aviso.textContent=t('Elegí primero qué necesitás.','First, pick what you need.');f.querySelector('[name=que]').focus();
  });
  d.querySelector('.pd-cerrar').addEventListener('click',()=>d.close());
  d.addEventListener('click',e=>{if(e.target===d)d.close()});
  d.addEventListener('close',()=>{document.documentElement.classList.remove('con-pedido');boton.focus({preventScroll:true})});
  poner();
 };
 boton.setAttribute('aria-haspopup','dialog');
 boton.addEventListener('click',e=>{
  if(e.ctrlKey||e.metaKey||e.shiftKey)return;
  e.preventDefault();if(!d)armar();
  document.documentElement.classList.add('con-pedido');d.showModal();d.scrollTop=0;
 });
})();
