/* ===== Sun Nails: навигация, карусель сторис, вьювер ===== */
(function(){
"use strict";
var AUTO_SPEED=30;      /* пикселей в секунду */
var AUTO_PAUSE_MS=2500; /* пауза после касания */

/* ---------- Бургер-меню ---------- */
var burger=document.querySelector('.burger');
if(burger){
 var menu=document.getElementById('menu');
 burger.addEventListener('click',function(){
  var open=menu.classList.toggle('open');
  burger.setAttribute('aria-expanded',open?'true':'false');
 });
 document.addEventListener('click',function(e){
  if(menu.classList.contains('open')&&!menu.contains(e.target)&&e.target!==burger&&!burger.contains(e.target)){
   menu.classList.remove('open');burger.setAttribute('aria-expanded','false');
  }
 });
}

/* ---------- Карусель сторис: чистый transform, кольцо из клонов ---------- */
(function(){
 var root=document.getElementById('strip');
 if(!root)return;
 var vp=root.querySelector('.strip-vp'), track=root.querySelector('.strip-track');
 var orig=[].slice.call(track.children), N=orig.length;
 orig.forEach(function(t){var c=t.cloneNode(true);c.setAttribute('aria-hidden','true');track.insertBefore(c,track.firstChild);});
 orig.forEach(function(t){var c=t.cloneNode(true);c.setAttribute('aria-hidden','true');track.appendChild(c);});
 var step=216,p=N,anim=null,drag=null,pausedUntil=0,justDragged=0,lastT=0;

 function calcStep(){
  var r=track.children[0].getBoundingClientRect();
  var gap=parseFloat(getComputedStyle(track).gap)||16;
  step=(r.width+gap)||1;
 }
 function render(){track.style.transform='translate3d('+(-p*step).toFixed(2)+'px,0,0)';}
 function norm(){while(p>=2*N)p-=N;while(p<N)p+=N;}
 function save(){try{sessionStorage.setItem('sn_pos',String(((Math.round(p)%N)+N)%N));}catch(e){}}
 function animateTo(target){
  if(anim)cancelAnimationFrame(anim);
  var from=p,d=target-from,t0=performance.now(),dur=Math.min(650,240+Math.abs(d)*step*.9);
  function fr(now){
   var k=Math.min(1,(now-t0)/dur);
   p=from+d*(1-Math.pow(1-k,3));render();
   if(k<1)anim=requestAnimationFrame(fr);else{anim=null;save();}
  }
  anim=requestAnimationFrame(fr);
 }
 function go(dir){calcStep();animateTo(Math.round(p)+dir);}
 /* стартовая позиция: вернувшийся — с сохранённой, новый — случайная */
 calcStep();
 (function(){
  var saved=null;
  try{var v=sessionStorage.getItem('sn_pos');
   if(v!==null&&!isNaN(parseInt(v,10)))saved=((parseInt(v,10)%N)+N)%N;}catch(e){}
  p=(saved!==null)?N+saved:N+Math.floor(Math.random()*N);
  render();
 })();
 document.getElementById('sPrev').addEventListener('click',function(){go(-1);});
 document.getElementById('sNext').addEventListener('click',function(){go(1);});

 /* перетаскивание пальцем/мышью */
 var downX=0,downP=0,vel=0,lastX=0,lastT=0,moved=false;
 vp.addEventListener('pointerdown',function(e){
  calcStep();
  downX=e.clientX;downP=p;drag={id:e.pointerId};moved=false;vel=0;lastX=e.clientX;lastT=performance.now();
  if(anim){cancelAnimationFrame(anim);anim=null;}
  pausedUntil=performance.now()+AUTO_PAUSE_MS;
  try{vp.setPointerCapture(e.pointerId);}catch(err){}
 });
 vp.addEventListener('pointermove',function(e){
  if(!drag||e.pointerId!==drag.id)return;
  var dx=e.clientX-downX;
  if(Math.abs(dx)>8)moved=true;
  if(!moved)return;
  if(e.cancelable)e.preventDefault();
  p=downP-dx/step;
  norm();render();
  var now=performance.now();
  vel=(e.clientX-lastX)/Math.max(1,now-lastT);
  lastX=e.clientX;lastT=now;
 });
 function endDrag(e){
  if(!drag||e.pointerId!==drag.id)return;
  drag=null;
  pausedUntil=performance.now()+AUTO_PAUSE_MS;
  if(moved){
   justDragged=Date.now();
   var raw=p-vel*180/step;   /* инерция */
   animateTo(Math.round(raw));
  }
 }
 vp.addEventListener('pointerup',endDrag);
 vp.addEventListener('pointercancel',endDrag);
 vp.addEventListener('dragstart',function(e){e.preventDefault();});

 /* клик по плитке — открываем сторис (гасим, если только что тащили) */
 track.addEventListener('click',function(e){
  if(Date.now()-justDragged<350)return;
  var t=e.target.closest('.story-tile');
  if(!t)return;
  var idx=[].slice.call(track.children).indexOf(t);
  openStory(((idx%N)+N)%N,t);
 });

 /* автопрокрутка */
 function autoLoop(t){
  if(!lastAutoT)lastAutoT=t;
  var dt=t-lastAutoT;lastAutoT=t;
  if(!drag&&!anim&&performance.now()>=pausedUntil&&document.visibilityState==='visible'){
   p+=AUTO_SPEED*dt/1000/step;
   norm();render();
  }
  requestAnimationFrame(autoLoop);
 }
 var lastAutoT=0;
 requestAnimationFrame(autoLoop);
 window.addEventListener('resize',function(){calcStep();render();});
})();

/* ---------- Вьювер сторис: вертикальный свайп, прогресс, зум ---------- */
var so=document.getElementById('storyOvl');
if(so){
 var sv=so.querySelector('.viewer'), sl=so.querySelector('.slides'),
     fv=so.querySelector('.fv'), pg=so.querySelector('.prog'),
     cap=so.querySelector('.cap');
 var fIdx=0,fH=1,curStory=0,fP=null,overlayOpen=false,fsMode=false;

 function setLock(on){document.body.classList.toggle('lock',on);}
 function updSegs(){
  var segs=pg.children;
  for(var j=0;j<segs.length;j++)segs[j].className='seg'+(j<=fIdx?' done':'');
 }
 function renderF(){fv.style.transform='translateY('+(-fIdx*fH).toFixed(1)+'px)';}
 /* ПК: окно подстраивается под пропорции текущего кадра */
 function sizeViewerByAspect(aspect){
  if(window.innerWidth<=760)return;
  var vh=window.innerHeight;
  var H=Math.min(780,vh*.88), W=Math.min(460,H*aspect);
  if(W<280)W=280;
  H=W/aspect;
  if(H>vh*.88){H=vh*.88;W=H*aspect;}
  sv.style.width=W+'px';sv.style.height=H+'px';
  requestAnimationFrame(function(){fH=sl.clientHeight||1;renderF();});
 }
 function bindAspect(img){
  img.addEventListener('load',function(){
   var a=(img.naturalWidth&&img.naturalHeight)?img.naturalWidth/img.naturalHeight:0.5625;
   sizeViewerByAspect(a);
  });
 }
 function fGo(i){
  var n=STORIES[curStory].slides.length;
  fIdx=Math.max(0,Math.min(n-1,i));
  renderF();updSegs();
 }
 window.openStory=function(i,fromEl){
  overlayOpen=true;curStory=i;fIdx=0;
  setLock(true);
  fv.style.transform='';
  fv.innerHTML='';pg.innerHTML='';
  STORIES[i].slides.forEach(function(u){
   var d=document.createElement('div');d.className='slide';
   var img=document.createElement('img');
   img.src=u;img.alt=STORIES[i].title;
   img.decoding='async';
   d.appendChild(img);fv.appendChild(d);
   var s=document.createElement('div');s.className='seg';s.innerHTML='<b></b>';pg.appendChild(s);
   bindAspect(img);
  });
  /* одно фото — полоски прогресса нет */
  pg.style.display=STORIES[i].slides.length>1?'flex':'none';
  cap.textContent=STORIES[i].title+(STORIES[i].slides.length>1?' · свайп вверх/вниз':'');
  if(fromEl){
   var r=fromEl.getBoundingClientRect();
   var ox=Math.max(8,Math.min(92,(r.left+r.width/2)/window.innerWidth*100));
   var oy=Math.max(8,Math.min(92,(r.top+r.height/2)/window.innerHeight*100));
   sv.style.transformOrigin=ox+'% '+oy+'%';
  }
  so.classList.add('open');
  requestAnimationFrame(function(){requestAnimationFrame(function(){
   fH=sl.clientHeight||1;fGo(0);so.classList.add('show');
  });});
 }
 function closeStory(){};
  so.classList.remove('show');
  overlayOpen=false;setLock(false);
  setTimeout(function(){so.classList.remove('open');},320);
 }
 so.querySelector('.ovl-bg').addEventListener('click',closeStory);
 so.querySelector('.xbtn').addEventListener('click',closeStory);

 /* свайп/драг кадров по вертикали */
 sl.addEventListener('pointerdown',function(e){
  if(!so.classList.contains('show'))return;
  if(e.pointerType==='mouse'&&e.button!==0)return;
  e.preventDefault();
  fP={id:e.pointerId,y0:e.clientY,off0:fIdx*fH,locked:false,mode:'drag'};
  try{sl.setPointerCapture(e.pointerId);}catch(err){}
 });
 sl.addEventListener('pointermove',function(e){
  if(!fP||e.pointerId!==fP.id)return;
  var dy=e.clientY-fP.y0;
  if(!fP.locked){
   if(Math.abs(dy)<8)return;
   fP.locked=true;
  }
  var n=STORIES[curStory].slides.length;
  var off=-fP.off0+dy;
  var min=-(n-1)*fH;
  if(off>0)off*=.3;              /* резиновая отдача сверху */
  if(off<min)off=min+(off-min)*.3; /* и снизу */
  fv.style.transition='none';
  fv.style.transform='translateY('+off.toFixed(1)+'px)';
 });
  function fEnd(e,cancelled){
  if(!fP||e.pointerId!==fP.id)return;
  var p=fP;fP=null;
  if(p.locked)sl._wasDrag=true;   /* после драга гасим click */
  if(!p.locked||cancelled){if(cancelled&&p.locked)fGo(fIdx);return;}
  var dy=e.clientY-p.y0;
  fv.style.transition='transform .28s ease-out';
  if(dy<-60)fGo(fIdx+1);
  else if(dy>60)fGo(fIdx-1);
  else fGo(fIdx);
 }
 sl.addEventListener('pointerup',function(e){fEnd(e,false);});
 sl.addEventListener('pointercancel',function(e){fEnd(e,true);});
 /* тап по нижней половине — вперёд, по верхней — назад; после драга не срабатывает */
 sl.addEventListener('click',function(e){
  if(sl._wasDrag){sl._wasDrag=false;return;}
  if(!so.classList.contains('show'))return;
  var r=sl.getBoundingClientRect();
  var y=e.clientY-r.top;
  fGo(y>r.height/2?fIdx+1:fIdx-1);
 });

 /* колесо мыши */
 sl.addEventListener('wheel',function(e){
  if(!so.classList.contains('open'))return;
  e.preventDefault();
  if(Math.abs(e.deltaY)>40)fGo(fIdx+(e.deltaY>0?1:-1));
 },{passive:false});
 document.getElementById('storyCta').addEventListener('click',function(e){
  e.preventDefault();closeStory();
  setTimeout(function(){location.href='contacts.html';},300);
 });
 /* полноэкранный просмотр текущего кадра */
 document.getElementById('expStory').addEventListener('click',function(e){
  e.stopPropagation();
  var s=fv.children[fIdx];
  if(s)openFS(s.querySelector('img').src);
 });

 /* Esc и стрелки */
 window.addEventListener('keydown',function(e){
  if(fsO&&fsO.classList.contains('open')){
{if(e.key==='Escape')closeFS();return;}
  if(!so.classList.contains('open'))return;
  if(e.key==='Escape')closeStory();
  if(e.key==='ArrowDown'||e.key==='ArrowRight'){e.preventDefault();fGo(fIdx+1);}
  if(e.key==='ArrowUp'||e.key==='ArrowLeft'){e.preventDefault();fGo(fIdx-1);}
 });
 window.addEventListener('resize',function(){
  if(so.classList.contains('open')){fH=sl.clientHeight||1;renderF();}
 });
}

/* ---------- Полноэкранный просмотр фото ---------- */
var fsO=document.getElementById('fsOvl');
if(fsO){
 var fsImg=document.getElementById('fsImg');
 function openFS(src){if(!src)return;fsImg.src=src;fsO.classList.add('open');}
 function closeFS(){fsO.classList.remove('open');fsImg.src='';}
 document.getElementById('fsClose').addEventListener('click',closeFS);
 fsO.addEventListener('click',function(e){if(e.target===fsO)closeFS();});
}
})();
