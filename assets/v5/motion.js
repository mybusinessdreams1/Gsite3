(()=>{
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const canvas=document.querySelector('#wake'),ctx=canvas.getContext('2d');
const follower=document.querySelector('#pointer'),logo=follower.firstElementChild;
let w,h,x=0,y=0,tx=0,ty=0,started=false,running=false,particles=[],last=0;
const size=()=>{w=innerWidth;h=innerHeight;const r=Math.min(devicePixelRatio,1.5);canvas.width=w*r;canvas.height=h*r;ctx.setTransform(r,0,0,r,0,0)};
size();addEventListener('resize',size);
function run(){if(!running&&!reduced.matches){running=true;requestAnimationFrame(frame)}}
function frame(now){
 ctx.clearRect(0,0,w,h);
 x+=(tx-x)*.145;y+=(ty-y)*.145;
 follower.style.transform='translate3d('+x+'px,'+y+'px,0)';
 if(started){
 const glow=ctx.createRadialGradient(tx,ty,0,tx,ty,142);
 glow.addColorStop(0,'#347aff27');glow.addColorStop(1,'#3179ff00');
 ctx.fillStyle=glow;ctx.fillRect(tx-142,ty-142,284,284);
 }
 particles=particles.filter(p=>{
  const t=(now-p.b)/p.life;
  if(t<0)return true;
  if(t>=1)return false;
  const d=p.r*(1-(1-t)**1.65);
  const a=p.a+Math.sin(t*3.14)*.13;
  const px=p.x+Math.cos(a)*d,py=p.y+Math.sin(a)*d;
  ctx.globalAlpha=Math.min(1,t*13,3*(1-t))*.9;
  if(p.type===1&&logo.naturalWidth){
   const s=p.s*(.6+Math.sin(t*Math.PI)*.65);
   ctx.save();ctx.translate(px,py);ctx.rotate(t*2-.35);
   ctx.fillStyle='#f6faff';ctx.beginPath();ctx.arc(0,0,s*.6,0,7);ctx.fill();
   ctx.drawImage(logo,-s*.46,-s*.46,s*.92,s*.92);ctx.restore();
  }else if(p.type===2){
   ctx.strokeStyle='#61a3ff99';ctx.lineWidth=1;ctx.beginPath();ctx.arc(p.x,p.y,d,0,Math.PI*2);ctx.stroke();
  }else{ctx.fillStyle='#69beff';ctx.beginPath();ctx.arc(px,py,2.4*(1-t),0,7);ctx.fill()}
  ctx.globalAlpha=1;return true;
 });
 running=!reduced.matches&&(particles.length>0||Math.hypot(tx-x,ty-y)>.3);
 if(running)requestAnimationFrame(frame);
}
document.addEventListener('pointermove',e=>{
 if(e.pointerType==='touch'||reduced.matches)return;
 tx=e.clientX;ty=e.clientY;
 if(!started){x=tx;y=ty;started=true}
 follower.classList.add('visible');
 follower.classList.toggle('hot',!!e.target.closest('a,button,summary'));
 const n=performance.now();
 if(n-last>18){particles.push({x:tx,y:ty,b:n,life:430,r:20,a:Math.random()*7});last=n}
 run();
},{passive:true});
function hide(){started=false;follower.classList.remove('visible');run()}
document.addEventListener('pointerleave',hide);addEventListener('blur',hide);
document.addEventListener('click',e=>{
 if(reduced.matches||!e.detail)return;
 const n=performance.now(),count=w<700?14:24;
 particles=particles.slice(-90);
 for(let j=0;j<2;j++){
  for(let i=0;i<count;i++)particles.push({type:1,x:e.clientX,y:e.clientY,b:n+j*215,life:2090+j*280,r:Math.hypot(w,h)*(.87+Math.random()*.28),a:(i+j*.5)*Math.PI*2/count,s:11+Math.random()*9});
  particles.push({type:2,x:e.clientX,y:e.clientY,b:n+j*200,life:1370,r:Math.max(w,h)*.8,a:0});
 }
 run();
},true);
const net=navigator.connection;
const saver=net?.saveData||/2g|3g/.test(net?.effectiveType||'');
let paused=reduced.matches||saver, visible=true, watched;
const observer=new IntersectionObserver(entries=>{for(const e of entries)if(e.target===watched){visible=e.isIntersecting;videos()}});

function videos(){
 const hero=document.querySelector('main .hero');
 if(watched!==hero){observer.disconnect();watched=hero;visible=!!hero&&hero.getBoundingClientRect().bottom>0;if(hero)observer.observe(hero)}

 document.querySelectorAll('.reels video').forEach(v=>{
  v.muted=true;
  if(!paused&&visible&&!document.hidden&&!v.hasAttribute('src')){
 v.src=v.poster.replace(/studio-([ab])\.webp$/,(match,id)=>(matchMedia('(max-width:880px)').matches?'slim-':'studio-')+id+'.mp4');
 }
 if(paused||document.hidden||!visible)v.pause();
  else v.play().catch(()=>{});
 });
 const btn=document.querySelector('#reel-toggle');
 if(!btn)return;
 btn.setAttribute('aria-label',paused?'Play showreel':'Pause showreel');
 btn.querySelector('strong').textContent=paused?'Play':'Pause';
 btn.querySelector('path').setAttribute('d',paused?'M12 9L23 16L12 23Z':'M12 10h3v12h-3zM18 10h3v12h-3z');
 btn.onclick=()=>{paused=!paused;videos()};
}
document.addEventListener('visibilitychange',videos);
reduced.addEventListener('change',()=>{paused=reduced.matches||saver;videos();hide()});
function scrollEffect(){
 const reels=document.querySelector('.hero .reels');
 if(reels)reels.style.setProperty('--dy',(reduced.matches?0:Math.min(innerHeight,scrollY)*.16)+'px');
}
addEventListener('scroll',scrollEffect,{passive:true});
videos();scrollEffect();
let busy=false;
document.addEventListener('click',async e=>{
 const a=e.target.closest('a[href]');
 if(!a||a.target||a.download||e.defaultPrevented||e.ctrlKey||e.metaKey||e.altKey||e.shiftKey||e.button||a.origin!==location.origin||!/^https?:$/.test(a.protocol)||reduced.matches)return;
 if(a.pathname===location.pathname&&a.search===location.search)return;
 const url=new URL(a.href);
 if(!url.pathname.endsWith('/')&&!url.pathname.endsWith('index.html'))return;
 e.preventDefault();
 if(busy)return;
 busy=true;
 try{
  const r=await fetch(url,{signal:AbortSignal.timeout(4800)});
  if(!r.ok)throw Error();
  const markup=(await r.text()).replace(/(src|poster)="(\.{1,2}\/assets\/[^"]+)"/g,(_,attr,file)=>attr+'="'+new URL(file,url).href+'"');
  const next=new DOMParser().parseFromString(markup,'text/html');
  if(!next.querySelector('main#content'))throw Error();
  document.querySelector('dialog[open]')?.close();
  document.querySelector('nav').classList.remove('open');
  const old=document.createElement('div');
  old.id='old-view';old.inert=true;old.setAttribute('aria-hidden','true');
  const content=document.createElement('div');
  content.style.transform='translateY(-'+scrollY+'px)';
  for(const k of ['header','main','footer']){
   const current=document.querySelector(k);
   if(k==='header'){current.style.position='relative';current.style.top=scrollY+'px'}
   content.append(current);
   document.querySelector('.float').before(next.querySelector(k));
  }
  old.append(content);
  
  // Keep already loaded relative video sources stable while exiting.
  content.querySelectorAll('video').forEach(node=>{node.poster=node.poster});
  history.pushState(null,'',url);current=location.pathname+location.search;
  document.title=next.title;
  document.head.querySelectorAll('meta[name=description],meta[property],link[rel=canonical],script[type="application/ld+json"]').forEach(node=>node.remove());
  document.head.append(...next.head.querySelectorAll('meta[name=description],meta[property],link[rel=canonical],script[type="application/ld+json"]'));
  
  window.scrollTo({top:0,behavior:'instant'});
  window.initGSITE();
  videos();scrollEffect();
  document.body.append(old);
  if(url.hash)document.getElementById(url.hash.slice(1))?.scrollIntoView({behavior:'instant'});
  const main=document.querySelector('main');
  main.tabIndex=-1;main.focus({preventScroll:true});
  main.animate([{transform:'scale(.83)',opacity:.28},{transform:'scale(1)',opacity:1}],{duration:890,easing:'cubic-bezier(.15,.75,.1,1)'});
  const out=old.animate([{transform:'scale(1)',opacity:1},{offset:.34,transform:'scale(1.18)',opacity:.94},{transform:'scale(2.7)',opacity:0}],{duration:800,easing:'cubic-bezier(.48,.05,.35,1)'});
  await out.finished.catch(()=>{});old.remove();
 }catch{location.assign(url.href)}
 finally{busy=false}
});
let current=location.pathname+location.search;
window.addEventListener('popstate',()=>{if(current!==location.pathname+location.search)location.reload()});
})();