(function(){
"use strict";
/* Бургер-меню */
var b=document.querySelector('.burger'),m=document.querySelector('.menu');
if(b&&m){
 b.addEventListener('click',function(e){e.stopPropagation();m.classList.toggle('open');});
 document.addEventListener('click',function(e){if(!m.contains(e.target))m.classList.remove('open');});
}
/* Лайтбокс: клик по элементу с data-full открывает полное фото (влезает в экран) */
var lb=document.createElement('div');lb.className='lb';
var im=document.createElement('img');im.alt='';
lb.appendChild(im);document.body.appendChild(lb);
document.addEventListener('click',function(e){
 var t=e.target.closest('[data-full]');if(!t)return;
 e.preventDefault();im.src=t.getAttribute('data-full');lb.classList.add('open');
});
lb.addEventListener('click',function(){lb.classList.remove('open');im.src='';});
document.addEventListener('keydown',function(e){
 if(e.key==='Escape'&&lb.classList.contains('open')){lb.classList.remove('open');im.src='';}
});
/* Пагинация работ: 4/8/12 на страницу */
var g=document.getElementById('worksGrid');
if(g){
 var cards=[].slice.call(g.children),page=0;
 var sel=document.getElementById('perPage'),info=document.getElementById('pgInfo'),
     pv=document.getElementById('pgPrev'),nx=document.getElementById('pgNext');
 function render(){
  var per=+sel.value,pages=Math.ceil(cards.length/per);
  page=Math.min(page,pages-1);
  cards.forEach(function(c,i){c.style.display=(i>=page*per&&i<(page+1)*per)?'':'none';});
  info.textContent='Показаны '+(page*per+1)+'–'+Math.min(cards.length,(page+1)*per)+' из '+cards.length;
  pv.disabled=page===0;nx.disabled=page===pages-1;
 }
 sel.addEventListener('change',function(){page=0;render();});
 pv.addEventListener('click',function(){page--;render();});
 nx.addEventListener('click',function(){page++;render();});
 render();
}
})();

