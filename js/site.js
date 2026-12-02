/* Sun Nails — единственный скрипт: меню, лайтбокс, пагинация */
(function(){
"use strict";

/* 1. Бургер-меню */
var burger=document.querySelector('.burger'),menu=document.querySelector('.menu');
if(burger&&menu){
 burger.addEventListener('click',function(e){
  e.stopPropagation();
  menu.classList.toggle('open');
  burger.setAttribute('aria-expanded',menu.classList.contains('open'));
 });
 document.addEventListener('click',function(e){
  if(!menu.contains(e.target))menu.classList.remove('open');
 });
}

/* 2. Лайтбокс: любой элемент с data-full открывает полноразмерную картинку.
   Картинка влезает в экран (object-fit:contain), закрытие — клик или Esc */
var lb=document.createElement('div');lb.className='lb';
var lbImg=document.createElement('img');lbImg.alt='';
lb.appendChild(lbImg);document.body.appendChild(lb);
document.addEventListener('click',function(e){
 var t=e.target.closest('[data-full]');
 if(!t)return;
 e.preventDefault();
 lbImg.src=t.getAttribute('data-full');
 lb.classList.add('open');
});
lb.addEventListener('click',function(){lb.classList.remove('open');lbImg.src='';});
document.addEventListener('keydown',function(e){
 if(e.key==='Escape'&&lb.classList.contains('open')){lb.classList.remove('open');lbImg.src='';}
});

/* 3. Пагинация работ (works.html): 4/8/12 статей на страницу */
var grid=document.getElementById('worksGrid');
if(grid){
 var cards=[].slice.call(grid.children),page=0;
 var sel=document.getElementById('perPage'),info=document.getElementById('pgInfo'),
     prev=document.getElementById('pgPrev'),next=document.getElementById('pgNext');
 function render(){
  var per=+sel.value,total=cards.length,pages=Math.ceil(total/per);
  page=Math.min(page,pages-1);
  cards.forEach(function(c,i){
   c.style.display=(i>=page*per&&i<(page+1)*per)?'':'none';
  });
  info.textContent='Показаны '+(page*per+1)+'–'+Math.min(total,(page+1)*per)+' из '+total;
  prev.disabled=page===0;next.disabled=page===pages-1;
 }
 sel.addEventListener('change',function(){page=0;render();});
 prev.addEventListener('click',function(){page--;render();});
 next.addEventListener('click',function(){page++;render();});
 render();
}
})();
