window.initGSITE=function(){
'use strict';
const el = s => document.querySelector(s);
const all = s => document.querySelectorAll(s);
const query = new URLSearchParams(location.search);
const menu=el('#menu');
function toggle(open){
  el('nav').classList.toggle('open',open);
  menu.setAttribute('aria-expanded',String(open));
}
menu.onclick=()=>toggle(!el('nav').classList.contains('open'));
document.onkeydown=e=>{if(e.key==='Escape')toggle(false)};
document.onclick=e=>{if(!e.target.closest('header'))toggle(false)};
function filters(attr,card,key,start){
 const buttons=all('['+attr+']');
 function show(value){
   buttons.forEach(b=>b.setAttribute('aria-pressed',String(b.getAttribute(attr)===value)));
   all(card).forEach(c=>c.hidden=value!=='-1'&&c.dataset[key]!==value);
 }
 buttons.forEach(b=>b.onclick=()=>show(b.getAttribute(attr)));
 show(start);
}
filters('data-kindfilter','.project','kind','-1');
filters('data-filter','.sample','group',['0','1','2','3'].includes(query.get('industry'))?query.get('industry'):'-1');
const dialog=el('dialog');
if(dialog){
 el('.close').onclick=()=>dialog.close();
 dialog.onclick=e=>{if(e.target===dialog)dialog.close()};
 all('.sample').forEach(b=>b.onclick=()=>{
  el('#preview').className=b.classList[1];
  el('#preview').replaceChildren(b.firstElementChild.cloneNode(true));
  el('dialog h2').textContent=b.dataset.design+' concept';
  el('dialog p').textContent=['Show your products, ordering details and collection times.','Introduce your team and help patients reach reception.','Compare batches and invite course enquiries.','Present photos, floor plans and viewing options.'][b.dataset.group];
  el('dialog a').search='design='+encodeURIComponent(b.dataset.design);
  dialog.showModal();
 });
}
const form=el('#lead');
if(form){
 if(query.has('plan')){
  el('#request').value=query.get('plan').endsWith('Design')?'Free demo':'Website quote';
  el('#brief').value='Interested in '+query.get('plan').slice(0,90);
 }
 if(query.has('design'))el('#brief').value='I like the '+query.get('design').slice(0,50)+' concept.';
 if(query.has('plan')||query.has('design'))el('#brief').defaultValue=el('#brief').value;
 form.onsubmit=async e=>{
  e.preventDefault();
  const fields=['person','business','request','brief','reply'];
  const lead=Object.fromEntries(fields.map(k=>[k,el('#'+k)?.value.trim()||'']));
  const status=el('[role=status]');
  if(!lead.person||!lead.business){status.textContent='Please enter your name and business.';return}
  const message='Hi GSITE, I would like a '+lead.request.toLowerCase()+'.\nName: '+lead.person+'\nBusiness: '+lead.business+'\n'+lead.brief;
  const href='https://wa.me/919130030227?text='+encodeURIComponent(message);
  location.assign(href);
 };
}
};window.initGSITE();