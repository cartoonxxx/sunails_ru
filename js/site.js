(function(){
"use strict";
// Меню-бургер
var b=document.querySelector('.burger'),m=document.querySelector('.menu');
if(b&&m){
 b.addEventListener('click',function(e){e.stopPropagation();m.classList.toggle('open');});
 document.addEventListener('click',function(e){if(!m.contains(e.target))m.classList.remove('open');});
}
// Лайтбокс для фотографий (+ системная кнопка «назад» закрывает фото)
var lb=document.createElement('div');lb.className='lb';
var im=document.createElement('img');im.alt='';
lb.appendChild(im);document.body.appendChild(lb);
var lbOpen=false; // открыто ли сейчас фото и добавлена ли запись в историю
function closeLb(){
 if(!lbOpen)return;
 lb.classList.remove('open');im.src='';lbOpen=false;
}
function openLb(src){
 im.src=src;lb.classList.add('open');lbOpen=true;
 try{history.pushState({snPhoto:true},'');}catch(e){lbOpen=false;}
}
document.addEventListener('click',function(e){
 var t=e.target.closest('[data-full]');if(!t)return;
 e.preventDefault();
 if(!lbOpen)openLb(t.getAttribute('data-full'));
});
lb.addEventListener('click',function(){
 if(lbOpen){closeLb();try{history.back();}catch(e){}}
});
document.addEventListener('keydown',function(e){
 if(e.key==='Escape'&&lbOpen){closeLb();try{history.back();}catch(e){}}
});
window.addEventListener('popstate',function(){closeLb();});
// Пагинация на works.html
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
// Случайные плитки на главной: новый набор при каждой новой сессии
var box=document.getElementById('random-tiles');
if(box){
 var works=[
  {href:'work-1.html',img:'images/2.jpg',alt:'Персиковый маникюр с цветочным дизайном'},
  {href:'work-2.html',img:'images/work-2-aquarelle.jpg',alt:'Акварельный пастельный дизайн ногтей'},
  {href:'work-3.html',img:'images/work-3-sakura.jpg',alt:'Маникюр с веточкой сакуры на молочном фоне'},
  {href:'work-4.html',img:'images/nudoviy_nejno_rozoviy_foto.jpeg',alt:'Нюдовый нежно-розовый маникюр'},
  {href:'work-5.html',img:'images/sinie_vintajnie_stileti_foto.jpeg',alt:'Синие витражные стилеты'},
  {href:'work-6.html',img:'images/kvadrat_plus_gel_lak_s_blestkami_foto.jpeg',alt:'Красный гель-лак с блёстками'},
  {href:'work-7.html',img:'images/molochniy_na_korotkie_nogti_foto.jpeg',alt:'Молочный маникюр на коротких ногтях'},
  {href:'work-8.html',img:'images/chetkii_kvadrat_na_korotkie_nogti_plus_dizain_ruchnaya_rospis_foto.jpeg',alt:'Квадратные ногти с ручной росписью'}
 ];
 var KEY='sn-tiles-order',order=null;
 try{order=JSON.parse(sessionStorage.getItem(KEY)||'null')}catch(e){order=null}
 if(!order||order.length!==works.length){
  order=works.map(function(_,i){return i});
  for(var i=order.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1)),t=order[i];order[i]=order[j];order[j]=t}
  try{sessionStorage.setItem(KEY,JSON.stringify(order))}catch(e){}
 }
 var tiles=[].slice.call(box.querySelectorAll('.tile'));
 tiles.forEach(function(tile,n){
  var w=works[order[n]];
  if(!w){tile.style.display='none';return}
  tile.href=w.href;
  var img=tile.querySelector('img');
  if(img){img.src=w.img;img.alt=w.alt;}
 });
}
})();

