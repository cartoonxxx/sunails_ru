(function(){
"use strict";
// Каталог работ: порядок = нумерация страниц
var works=[
  {href:'work-1.html',img:'images/nudoviy_nejno_rozoviy_foto.webp',alt:'Нюдовый нежно-розовый маникюр'},
  {href:'work-2.html',img:'images/manikur_nudoviy_rozoviy_c_dizaynom_foto.webp',alt:'Нюдовый розовый маникюр с дизайном'},
  {href:'work-3.html',img:'images/molochniy_ottenok_manikura_s_tsvetochnim_risunkom_foto.webp',alt:'Молочный маникюр со стемпингом'},
  {href:'work-4.html',img:'images/dlinnie_hernie_stileti_foto.webp',alt:'Длинные чёрные стилеты'},
  {href:'work-5.html',img:'images/skvo_oval_na_korotkie_nogti_plus_dizain_slaider_foto.webp',alt:'Скво овал на коротких ногтях со слайдером'},
  {href:'work-6.html',img:'images/chetkii_kvadrat_na_korotkie_nogti_plus_dizain_ruchnaya_rospis_foto.webp',alt:'Квадратные ногти с ручной росписью'},
  {href:'work-7.html',img:'images/sinie_vintajnie_stileti_foto.webp',alt:'Синие витражные стилеты'},
  {href:'work-8.html',img:'images/kvadrat_plus_gel_lak_s_blestkami_foto.webp',alt:'Красный гель-лак с блёстками'},
  {href:'work-9.html',img:'images/molochniy_na_korotkie_nogti_foto.webp',alt:'Молочный маникюр на коротких ногтях'},
  {href:'work-10.html',img:'images/2.jpg',alt:'Персиковый маникюр с цветочным дизайном'}
];
function shuffle(a){
  for(var i=a.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1)),t=a[i];a[i]=a[j];a[j]=t}
  return a;
}
// Меню-бургер
var b=document.querySelector('.burger'),m=document.querySelector('.menu');
if(b&&m){
 b.addEventListener('click',function(e){e.stopPropagation();m.classList.toggle('open');});
 document.addEventListener('click',function(e){if(!m.contains(e.target))m.classList.remove('open');});
}
// Лайтбокс: фото + подпись + кнопки «Хочу такой» и «Как это сделано»
var lb=document.createElement('div');lb.className='lb';
var im=document.createElement('img');im.alt='';
var cap=document.createElement('div');cap.className='lb-cap';
var act=document.createElement('div');act.className='lb-actions';
var orderBtn=document.createElement('a');orderBtn.className='lb-cta';orderBtn.textContent='Хочу такой';orderBtn.href='contacts.html';
var more=document.createElement('a');more.className='lb-more';more.textContent='Как это сделано';more.href='works.html';
act.appendChild(orderBtn);act.appendChild(more);
lb.appendChild(im);lb.appendChild(cap);lb.appendChild(act);document.body.appendChild(lb);
var lbOpen=false; // открыто ли сейчас фото и добавлена ли запись в историю
function closeLb(){
 if(!lbOpen)return;
 lb.classList.remove('open');im.src='';lbOpen=false;
}
function openLb(src,capText,workHref){
 im.src=src;cap.textContent=capText||'';
 more.setAttribute('href',workHref||'works.html');
 lb.classList.add('open');lbOpen=true;
 try{history.pushState({snPhoto:true},'');}catch(e){lbOpen=false;}
}
document.addEventListener('click',function(e){
 var t=e.target.closest('[data-full]');if(!t)return;
 e.preventDefault();
 if(!lbOpen){
  var c=t.querySelector('.cap');
  openLb(t.getAttribute('data-full'),c?c.textContent:'',t.getAttribute('data-work'));
 }
});
lb.addEventListener('click',function(e){
 if(e.target.closest('.lb-actions a'))return; // кнопкам даём работать как ссылкам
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
 var KEY='sn-tiles-order',ord=null;
 try{ord=JSON.parse(sessionStorage.getItem(KEY)||'null')}catch(e){ord=null}
 if(!ord||ord.length!==works.length){
  ord=shuffle(works.map(function(_,i){return i}));
  try{sessionStorage.setItem(KEY,JSON.stringify(ord))}catch(e){}
 }
 [].slice.call(box.querySelectorAll('.tile')).forEach(function(tile,n){
  var w=works[ord[n]];
  if(!w){tile.style.display='none';return}
  tile.href=w.href;
  var img=tile.querySelector('img');
  if(img){img.src=w.img;img.alt=w.alt;}
 });
}
// «Другие работы» на страницах работ: новая случайная четвёрка при каждой загрузке
var sim=document.querySelector('.similar .tiles');
if(sim){
 var cur=location.pathname.split('/').pop();
 var picked=shuffle(works.slice(0)).filter(function(w){return w.href!==cur}).slice(0,4);
 sim.innerHTML='';
 picked.forEach(function(w){
  var a=document.createElement('a');a.className='tile';a.href=w.href;
  var img2=document.createElement('img');img2.src=w.img;img2.alt=w.alt;img2.loading='lazy';img2.decoding='async';
  a.appendChild(img2);sim.appendChild(a);
 });
}
})();


